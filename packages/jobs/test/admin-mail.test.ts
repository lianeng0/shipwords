import { env } from 'cloudflare:test';
import { createDb } from '@shipwords/core/db/client';
import { payments, user } from '@shipwords/core/db/schema';
import { expect, it, vi } from 'vitest';
import { sendAdminAlerts } from '../src/admin-mail.server';
import { jobs } from '../src/schema';
import type { JobsEnv } from '../src/workflow';

const site = { name: 'Demo', url: 'https://demo.test' };
const db = createDb(env.DB);
function setup() {
  const send = vi.fn(async (_message: EmailMessageBuilder) => ({ messageId: 'test' }));
  const worker = {
    DB: env.DB,
    OUTPUTS: env.OUTPUTS,
    EMAIL: { send },
    EMAIL_FROM: 'sender@example.com',
    ADMIN_EMAIL: 'owner@example.com',
  } as unknown as JobsEnv;
  return { send, run: (problem?: string) => sendAdminAlerts(worker, site, problem) };
}

it('sends only one digest on overlap and detects refunds, disputes and repeat failures', async () => {
  const { send, run } = setup();
  const time = Date.now() - 5000;
  await db.insert(user).values({ id: 'buyer', email: 'buyer@example.com', name: 'buyer' });
  await db.insert(payments).values({
    id: 'payment',
    provider: 'stripe',
    paymentRef: 'pi_test',
    userId: 'buyer',
    productId: 'pack',
    amount: 899,
    currency: 'usd',
    createdAt: time,
    updatedAt: time,
  });
  for (const i of [1, 2])
    await db.insert(jobs).values({
      id: `job${i}`,
      userId: 'buyer',
      kind: 'video',
      modelId: 'model',
      status: 'failed',
      prompt: 'private',
      inputJson: '{}',
      upstream: 'demo',
      createdAt: time + i,
      finishedAt: time + i + 100,
      errorCode: 'timeout',
    });
  await Promise.all([run(), run()]);
  await run();
  expect(send).toHaveBeenCalledTimes(1);
  const text = send.mock.calls[0]![0].text!;
  expect(text).toContain('$8.99');
  expect(text).toContain('连续生成失败');
  expect(text).not.toContain('buyer@example.com');
  expect(text).not.toContain('private');
  await db.update(payments).set({ amountRefunded: 499, disputeStatus: 'open' });
  await run('H3');
  await run('H3');
  expect(send).toHaveBeenCalledTimes(2);
  expect(send.mock.calls[1]![0].subject).toContain('退款、付款争议、生成配置异常');
  expect(send.mock.calls[1]![0].text).toContain('$4.99');
  await run();
  expect(send.mock.calls[2]![0].subject).toContain('配置检查已恢复');
});

it('retries an unacknowledged first email after the lease expires', async () => {
  await env.OUTPUTS.delete('private/admin-mail/v1.json');
  const { send, run } = setup();
  send.mockRejectedValueOnce(new Error('offline'));
  const now = Date.now();
  const clock = vi.spyOn(Date, 'now').mockReturnValue(now);
  try {
    await expect(run()).rejects.toThrow('offline');
    clock.mockReturnValue(now + 180000);
    await run();
    expect(send).toHaveBeenCalledTimes(2);
    expect(send.mock.calls[1]![0].subject).toContain('管理员通知已启用');
  } finally {
    clock.mockRestore();
  }
});
