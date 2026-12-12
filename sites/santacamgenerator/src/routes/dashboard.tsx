import { createFileRoute, getRouteApi, Link } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { authClient } from '~/lib/auth';
import { notifyAccountRefresh, useViewerAccount } from '~/lib/studio-state';
import { track, trackOutcome } from '~/lib/track';
import { EmailSignIn } from '~/site/email-sign-in';
import { DEFAULT_TIER, findScene } from '~/site/santa-config';
import { CONTACT_EMAIL, formatMoney, siteHead } from '~/site/seo';
import site from '../../site.config';

const root = getRouteApi('__root__');

type Task = {
  id: string;
  scene: string;
  status: string;
  costCredits: number;
  refundedCredits: number;
  seconds: number;
  deleted: boolean;
  downloads: string[];
  downloadUntil: number | null;
};

export const Route = createFileRoute('/dashboard')({
  validateSearch: (search: Record<string, unknown>) => ({
    job: typeof search.job === 'string' ? search.job : undefined,
  }),
  head: () =>
    siteHead({
      title: `Dashboard | ${site.name}`,
      description: 'Track active Santa Cam videos, download finished MP4 clips, or delete media immediately.',
      path: '/dashboard',
      noindex: true,
    }),
  component: DashboardPage,
});

function statusClass(status: string) {
  if (status === 'succeeded') return 'status-pill status-succeeded';
  if (status === 'failed' || status === 'canceled') return 'status-pill status-failed';
  return 'status-pill status-queued';
}

function statusLabel(status: string) {
  switch (status) {
    case 'queued':
      return 'Queued';
    case 'submitted':
      return 'Generating…';
    case 'succeeded':
      return 'Ready';
    case 'failed':
      return 'Failed';
    case 'canceled':
      return 'Canceled';
    default:
      return status;
  }
}

function DashboardPage() {
  const auth = authClient(root.useLoaderData().googleClientId);
  const session = auth.useSession();
  const viewer = session.data?.user;
  const viewerId = viewer?.id;
  const account = useViewerAccount(viewerId);
  const remainingClips = Math.floor((account.data?.balance.available ?? 0) / DEFAULT_TIER.credits);
  const lowCredits = account.data !== null && account.data.balance.available < DEFAULT_TIER.credits;
  const { job } = Route.useSearch();
  const [snapshot, setSnapshot] = useState<{ userId: string; tasks: Task[] } | null>(null);
  const tasks = snapshot?.userId === viewerId ? (snapshot?.tasks ?? null) : null;
  const [error, setError] = useState('');
  const mediaRevision = useRef(0);
  const focusedJob = useRef('');
  const [removing, setRemoving] = useState('');

  useEffect(() => {
    if (!viewerId) return;
    const userId = viewerId;
    const pending = new Set<string>();
    let current = true;
    let timer: ReturnType<typeof setTimeout>;
    async function load() {
      let delay = 15_000;
      try {
        if (document.hidden) return;
        const revision = mediaRevision.current;
        const response = await fetch('/api/jobs');
        if (!response.ok) throw new Error('Could not load your tasks.');
        const payload = (await response.json()) as { tasks: Task[] };
        if (current && revision === mediaRevision.current) {
          for (const task of payload.tasks) {
            if (task.status === 'queued' || task.status === 'submitted') {
              pending.add(task.id);
              continue;
            }
            const wasPending = pending.delete(task.id);
            if (wasPending && task.refundedCredits > 0) notifyAccountRefresh();
            if (task.status === 'succeeded' && task.downloads.length && (wasPending || task.id === job)) {
              trackOutcome('result_ready', task.id, { scene: task.scene });
            }
          }
          setSnapshot({ userId, tasks: payload.tasks });
          if (payload.tasks.some((task) => task.status === 'queued' || task.status === 'submitted')) {
            delay = 4000;
          }
          setError((value) => (value === 'Could not load your tasks.' ? '' : value));
        }
      } catch {
        if (current) setError('Could not load your tasks.');
      } finally {
        if (current) timer = setTimeout(load, delay);
      }
    }
    void load();
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [viewerId, job]);

  useEffect(() => {
    if (!job || focusedJob.current === job || !tasks?.some((task) => task.id === job)) return;
    focusedJob.current = job;
    document.getElementById(job)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [job, tasks]);

  async function remove(task: Task) {
    const prompt =
      task.status === 'submitted'
        ? 'Remove media access for this generating task? Access and notifications stop immediately, but credits are only returned if generation fails.'
        : 'Remove the photo and finished video for this task? A task still waiting in the queue will be canceled and refunded.';
    if (!window.confirm(prompt)) return;
    setRemoving(task.id);
    setError('');
    try {
      const response = await fetch(`/api/jobs/${task.id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Could not delete the media.');
      // The job may have started while the confirmation dialog was open.
      mediaRevision.current++;
      const status = response.headers.get('X-Task-Status') ?? 'removed';
      notifyAccountRefresh();
      setSnapshot((current) =>
        current && current.userId === viewerId
          ? {
              ...current,
              tasks: current.tasks.map((item) =>
                item.id === task.id
                  ? { ...item, status, deleted: true, downloads: [], downloadUntil: null }
                  : item,
              ),
            }
          : current,
      );
    } catch {
      setError('Could not delete the media. Try again.');
    } finally {
      setRemoving('');
    }
  }

  return (
    <div className="narrow stack">
      <header className="hero-head">
        <p className="kicker">Account</p>
        <h1>Your Santa Cam Dashboard</h1>
        <p className="lead">
          Track active clips, download watermark-free MP4 videos within seven days, or revoke access
          immediately.
        </p>
      </header>
      {session.isPending ? (
        <p className="muted">Checking session…</p>
      ) : !viewer ? (
        <div className="panel narrow-panel">
          <h2>Sign in to view your videos</h2>
          <EmailSignIn />
        </div>
      ) : (
        <>
          <div className="account-bar">
            <div className="account-bar-info">
              <span>{viewer.email}</span>
              {account.data && (
                <span className={lowCredits ? 'balance-pill balance-pill-low' : 'balance-pill'}>
                  {account.data.balance.available} credits · {remainingClips}{' '}
                  {remainingClips === 1 ? 'clip' : 'clips'}
                </span>
              )}
            </div>
            <div className="studio-actions" style={{ marginTop: 0 }}>
              <Link
                to="/pricing"
                search={{ return: '/?resume=1#generator' }}
                className={lowCredits ? 'button' : 'button button-secondary'}
              >
                {lowCredits ? 'Buy credit pack' : 'Credit packs'}
              </Link>
              <button
                type="button"
                className="button button-secondary"
                onClick={() => {
                  setSnapshot(null);
                  void auth.signOut();
                }}
              >
                Sign out
              </button>
            </div>
          </div>

          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}

          <section className="panel order-history">
            <details>
              <summary>Recent payments & receipts</summary>
              {!account.data ? (
                account.loading ? (
                  <p>Loading payments…</p>
                ) : (
                  <button type="button" className="text-action" onClick={() => void account.refresh()}>
                    Reload payments
                  </button>
                )
              ) : account.data.orders.length === 0 ? (
                <p>No paid orders yet.</p>
              ) : (
                account.data.orders.map((order) => (
                  <div className="order-row" key={order.id}>
                    <div>
                      <strong>
                        {site.products.find((pack) => pack.id === order.productId)?.name ?? order.productId} ·{' '}
                        {formatMoney(order.amountPaid, order.currency)}
                      </strong>
                      <p>
                        {new Date(order.createdAt).toLocaleDateString('en-US')} ·{' '}
                        {order.amountRefunded > 0
                          ? `Refunded ${formatMoney(order.amountRefunded, order.currency)}`
                          : 'Paid'}
                        {order.dispute && ` · Dispute ${order.dispute}`}
                      </p>
                      <span className="mono">Order ID {order.id}</span>
                    </div>
                    <a
                      className="button button-secondary"
                      target="_blank"
                      rel="noreferrer"
                      href={`/api/billing/receipt?order=${encodeURIComponent(order.id)}`}
                    >
                      View receipt
                    </a>
                  </div>
                ))
              )}
            </details>
          </section>
          <div className="task-card-head">
            <h2>My videos</h2>
            <Link to="/" hash="generator" className="button button-secondary">
              Create another video
            </Link>
          </div>
          {tasks?.some(
            (task) => !task.deleted && (task.status === 'queued' || task.status === 'submitted'),
          ) && (
            <p className="notice-box" role="status">
              This list updates automatically while you’re here. You can close the page. We’ll email you when
              your video is ready or if generation fails.
            </p>
          )}
          {tasks === null ? (
            <p className="muted">Loading your tasks…</p>
          ) : tasks.length === 0 ? (
            <div className="panel">
              <h3>No Santa Cam videos yet</h3>
              <p className="muted">
                Choose a living room, doorbell, or indoor security camera preset to preview your photo and
                create your first clip.
              </p>
              <Link to="/" className="button">
                Open Santa Cam Generator
              </Link>
            </div>
          ) : (
            <ul className="task-list">
              {tasks.map((task) => {
                const downloadActive =
                  task.downloads.length > 0 && task.downloadUntil !== null && task.downloadUntil > Date.now();
                const downloadExpired =
                  task.status === 'succeeded' && !task.deleted && task.downloads.length === 0;
                const sceneInfo = findScene(task.scene);
                return (
                  <li className="task-card" key={task.id} data-selected={task.id === job} id={task.id}>
                    <div className="task-card-head">
                      <strong>{sceneInfo ? `Santa Cam · ${sceneInfo.label}` : task.scene}</strong>
                      <span className={statusClass(task.status)}>
                        {task.deleted && task.status !== 'canceled' && task.status !== 'failed'
                          ? 'Removed'
                          : statusLabel(task.status)}
                      </span>
                    </div>
                    <p className="mono muted">
                      {task.seconds}s · {task.costCredits} credits
                      {task.refundedCredits > 0 ? ` · ${task.refundedCredits} returned` : ''}
                    </p>
                    {task.deleted ? (
                      <p className="muted">Media removed.</p>
                    ) : (
                      <>
                        {downloadActive && task.downloads[0] && (
                          // biome-ignore lint/a11y/useMediaCaption: Private generated clips do not have a caption track.
                          <video
                            className="result-player"
                            aria-label="Your generated Santa video"
                            controls
                            playsInline
                            preload="none"
                            src={`${task.downloads[0]}?play=1`}
                          />
                        )}
                        {downloadActive && task.downloadUntil !== null && (
                          <p className="muted">
                            Download available until{' '}
                            <span className="mono">
                              {new Date(task.downloadUntil).toISOString().slice(0, 16).replace('T', ' ')} UTC
                            </span>
                            .
                          </p>
                        )}
                        {downloadExpired && <p className="muted">Download window expired.</p>}
                        <div className="studio-actions">
                          {downloadActive &&
                            task.downloads.map((url, index) => (
                              <a
                                key={url}
                                href={url}
                                className={index === 0 ? 'button' : 'button button-secondary'}
                                onClick={() =>
                                  track('result_download', {
                                    scene: task.scene,
                                    kind: index === 0 ? 'video' : 'extra',
                                  })
                                }
                              >
                                {index === 0 ? 'Download MP4 video' : `Download file ${index + 1}`}
                              </a>
                            ))}
                          {task.status === 'succeeded' && (
                            <details>
                              <summary>Request a remake</summary>
                              <p>
                                Duo and Family Pack include one free remake per pack for pronunciation or
                                quality issues. A change of scene alone doesn’t qualify. Support checks
                                eligibility before remaking your clip at no credit cost.
                              </p>
                              <a
                                href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Remake request for ${task.id}`)}&body=${encodeURIComponent(`Video ID: ${task.id}\nOrder ID: \nPronunciation or quality issue: `)}`}
                              >
                                Email {CONTACT_EMAIL}
                              </a>
                            </details>
                          )}
                          <button
                            type="button"
                            className="button button-danger"
                            disabled={!!removing}
                            onClick={() => void remove(task)}
                          >
                            {removing === task.id ? 'Removing…' : 'Delete media'}
                          </button>
                        </div>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
