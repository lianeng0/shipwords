import type { SiteConfig } from '@shipwords/core/site';
import type { JobsEnv } from './workflow';

const stateKey = 'private/admin-mail/v1.json';
const minute = 60_000;

interface Progress {
  initialized?: boolean;
  lastMessageId?: string;
  until: number;
  recent: string[];
  adjustments: Record<string, { refund: number; dispute: string | null }>;
  problem?: string;
  leaseUntil?: number;
}

interface Payment {
  id: string;
  payment_ref: string;
  provider: string;
  amount: number;
  currency: string;
  amount_refunded: number;
  dispute_status: string | null;
  created_at: number;
  customer: string;
}

interface Failure {
  id: string;
  model_id: string;
  error_code: string | null;
  finished_at: number;
  customer: string;
  consecutive: number;
  balance: number;
  payment_ref: string;
}

function money(amount: number, currency: string) {
  const format = new Intl.NumberFormat('en-US', { style: 'currency', currency });
  return format.format(amount / 10 ** (format.resolvedOptions().maximumFractionDigits ?? 2));
}

// Keep the last minute in both scans to include writes that commit while the queries run.
async function collect(db: D1Database, state: Progress, until: number, problem?: string) {
  const since = state.until - minute;
  const payments = await db
    .prepare(`
    select p.id,p.payment_ref,p.provider,p.amount,p.currency,p.amount_refunded,p.dispute_status,p.created_at,
      coalesce(substr(u.email,1,2)||'***'||substr(u.email,instr(u.email,'@')), '账户已删除') customer
    from payments p left join user u on u.id=p.user_id
    where (p.updated_at >= ? or p.created_at >= ?) and p.created_at < ? order by p.created_at
  `)
    .bind(since, since, until)
    .all<Payment>();
  const failures = await db
    .prepare(`
    select j.id,j.model_id,j.error_code,j.finished_at,
      substr(u.email,1,2)||'***'||substr(u.email,instr(u.email,'@')) customer,
      (select count(*) from (select prior.status from jobs prior
        where prior.user_id=j.user_id and prior.status in ('succeeded','failed')
        and (prior.finished_at,prior.id)<=(j.finished_at,j.id)
        order by prior.finished_at desc,prior.id desc limit 2) where status='failed') consecutive,
      (select coalesce(sum(remaining),0) from credit_lots where user_id=j.user_id
        and (expires_at is null or expires_at>?)) balance,
      (select payment_ref from payments where user_id=j.user_id and created_at<=j.created_at
        order by created_at desc limit 1) payment_ref
    from jobs j join user u on u.id=j.user_id
    where j.status='failed' and j.finished_at>=? and j.finished_at<? and payment_ref is not null
    order by j.finished_at,j.id
  `)
    .bind(until, since, until)
    .all<Failure>();

  const titles = new Set<string>();
  const lines: string[] = [];
  const recent: string[] = [];
  function fresh(id: string, at: number) {
    if (at >= until - minute) recent.push(id);
    return at >= since && !state.recent.includes(id);
  }
  function report(title: string, details: string) {
    titles.add(title);
    lines.push(`${title}　${details}`);
  }
  for (const p of payments.results) {
    const ref = `${p.customer} · ${p.provider} ${p.payment_ref}`;
    if (fresh(p.id, p.created_at)) report('收款', `${money(p.amount, p.currency)} · ${ref}`);
    const previous = state.adjustments[p.id];
    if (p.amount_refunded > (previous?.refund ?? 0))
      report('退款', `累计 ${money(p.amount_refunded, p.currency)} · ${ref}`);
    if (p.dispute_status && p.dispute_status !== previous?.dispute)
      report('付款争议', `${p.dispute_status} · ${money(p.amount, p.currency)} · ${ref}`);
    if (p.amount_refunded || p.dispute_status)
      state.adjustments[p.id] = { refund: p.amount_refunded, dispute: p.dispute_status };
  }
  for (const job of failures.results) {
    if (!fresh(job.id, job.finished_at)) continue;
    report(
      job.consecutive === 2 ? '连续生成失败' : '生成失败',
      `${job.customer} · ${job.model_id} · ${job.error_code ?? 'unknown'} · 余额 ${job.balance} 积分\n任务 ${job.id} · 最近付款 ${job.payment_ref}`,
    );
  }
  if (problem && problem !== state.problem) report('生成配置异常', problem);
  if (!problem && state.problem) report('配置检查已恢复', state.problem);
  return { titles, lines, next: { until, recent, adjustments: state.adjustments, problem } };
}

export async function sendAdminAlerts(
  env: JobsEnv & { ADMIN_EMAIL?: string },
  site: Pick<SiteConfig, 'name' | 'url'>,
  problem?: string,
) {
  const to = env.ADMIN_EMAIL?.trim();
  if (!to || env.UPSTREAM_MOCK) return;
  if (!env.EMAIL || !env.EMAIL_FROM) throw new Error('Admin email sender missing');
  const now = Date.now();
  const saved = await env.OUTPUTS.get(stateKey);
  const state: Progress = saved
    ? await saved.json<Progress>()
    : { until: now - 15 * minute, recent: [], adjustments: {} };
  if ((state.leaseUntil ?? 0) > now) return;
  const lock = await env.OUTPUTS.put(stateKey, JSON.stringify({ ...state, leaseUntil: now + 2 * minute }), {
    onlyIf: saved ? { etagMatches: saved.etag } : new Headers({ 'If-None-Match': '*' }),
  });
  if (!lock) return;
  const { titles, lines, next } = await collect(env.DB, state, now, problem);
  if (!state.initialized) {
    titles.add('管理员通知已启用');
    lines.unshift('这是一封测试邮件。后续有收款、退款、争议、付费客户生成失败或配置异常时会收到提醒。');
  }
  let lastMessageId = state.lastMessageId;
  if (lines.length) {
    const result = await env.EMAIL.send({
      from: { email: env.EMAIL_FROM, name: site.name },
      to,
      subject: `[${site.name}] ${[...titles].join('、')}`,
      text: [site.url, new Date(now).toISOString(), ...lines].join('\n\n'),
    });
    lastMessageId = result.messageId;
    console.log('Admin notification accepted', lastMessageId);
  }
  const updated = await env.OUTPUTS.put(
    stateKey,
    JSON.stringify({ ...next, initialized: true, lastMessageId }),
    {
      onlyIf: { etagMatches: lock.etag },
    },
  );
  if (!updated) throw new Error('Admin notification lease expired');
}
