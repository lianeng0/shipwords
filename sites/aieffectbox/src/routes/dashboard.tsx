import { useAccount } from '@shipwords/core/react/account';
import { createFileRoute, getRouteApi, Link } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { authClient } from '~/lib/auth';
import { track } from '~/lib/track';
import { findEffect, launchEffect } from '~/site/effect-draft';
import { EmailSignIn } from '~/site/email-sign-in';
import { siteHead } from '~/site/seo';

const root = getRouteApi('__root__');

type Task = {
  id: string;
  slug: string;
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
      title: 'Dashboard | AIEffectBox',
      description: 'Check generation status, download finished clips, and delete task media.',
      path: '/dashboard',
      noindex: true,
    }),
  component: Dashboard,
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

function Dashboard() {
  const auth = authClient(root.useLoaderData().googleClientId);
  const session = auth.useSession();
  const account = useAccount();
  const viewer = session.data?.user;
  const viewerId = viewer?.id;
  const { job } = Route.useSearch();
  const [snapshot, setSnapshot] = useState<{ userId: string; tasks: Task[] } | null>(null);
  const tasks = snapshot?.userId === viewerId ? (snapshot?.tasks ?? null) : null;
  const [error, setError] = useState('');
  const [removing, setRemoving] = useState('');

  useEffect(() => {
    if (!viewerId) return;
    const userId = viewerId;
    let current = true;
    let timer: ReturnType<typeof setTimeout>;
    async function load() {
      let delay = 15_000;
      try {
        if (document.hidden) return;
        const response = await fetch('/api/jobs');
        if (!response.ok) throw new Error('Could not load your tasks.');
        const payload = (await response.json()) as { tasks: Task[] };
        if (current) {
          setSnapshot({ userId, tasks: payload.tasks });
          if (payload.tasks.some((task) => task.status === 'queued' || task.status === 'submitted'))
            delay = 4000;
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
  }, [viewerId]);

  useEffect(() => {
    if (!job || !tasks?.some((task) => task.id === job)) return;
    document.getElementById(job)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [job, tasks]);

  async function remove(task: Task) {
    const prompt =
      task.status === 'submitted'
        ? 'Remove media access for this generating task? Access and notifications stop immediately, but credits are only returned if generation fails.'
        : 'Remove the photo and videos for this task? A task still waiting in the queue will be canceled and refunded.';
    if (!window.confirm(prompt)) return;
    setRemoving(task.id);
    setError('');
    try {
      const response = await fetch(`/api/jobs/${task.id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Could not delete the media.');
      setSnapshot((current) =>
        current && current.userId === viewerId
          ? {
              ...current,
              tasks: current.tasks.map((item) =>
                item.id === task.id ? { ...item, deleted: true, downloads: [] } : item,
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
    <section className="content">
      <header className="effect-header">
        <p className="kicker">Account</p>
        <h1>Dashboard</h1>
        <p className="lead">
          Track active tasks, download completed videos within seven days, or revoke access immediately.
        </p>
      </header>
      {session.isPending ? (
        <p className="muted">Checking session…</p>
      ) : !viewer ? (
        <div className="task-card login">
          <h2>Sign in to view your tasks</h2>
          <EmailSignIn />
        </div>
      ) : (
        <>
          <div className="account-bar">
            <div className="account-bar-info">
              <span>{viewer.email}</span>
              {account.data && <span className="balance-pill">{account.data.balance.available} credits</span>}
            </div>
            <div className="task-actions" style={{ marginTop: 0 }}>
              <Link to="/pricing" className="button button-secondary">
                Credit packs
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

          {tasks === null ? (
            <p className="muted">Loading your tasks…</p>
          ) : tasks.length === 0 ? (
            <div className="task-card">
              <h3>No video tasks yet</h3>
              <p className="muted">
                Start from an effect page to preview a photo and create your first clip.
              </p>
              <Link to="/effects/$slug" params={{ slug: launchEffect.slug }} className="button">
                Open {launchEffect.name}
              </Link>
            </div>
          ) : (
            <ul className="task-list">
              {tasks.map((task) => {
                const downloadActive =
                  task.downloads.length > 0 && task.downloadUntil !== null && task.downloadUntil > Date.now();
                const downloadExpired =
                  task.status === 'succeeded' && !task.deleted && task.downloads.length === 0;
                return (
                  <li className="task-card" key={task.id} data-selected={task.id === job} id={task.id}>
                    <div className="task-card-head">
                      <strong>{findEffect(task.slug)?.name ?? task.slug}</strong>
                      <span className={statusClass(task.status)}>{statusLabel(task.status)}</span>
                    </div>
                    <p className="mono muted">
                      {task.seconds}s · {task.costCredits} credits
                      {task.refundedCredits > 0 ? ` · ${task.refundedCredits} returned` : ''}
                    </p>
                    {task.deleted ? (
                      <p className="muted">Media removed.</p>
                    ) : (
                      <>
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
                        <div className="task-actions">
                          {task.downloads.map((url, index) => (
                            <a
                              key={url}
                              href={url}
                              className={index === 0 ? 'button' : 'button button-secondary'}
                              onClick={() =>
                                track('result_download', {
                                  slug: task.slug,
                                  kind: index === 0 ? 'video' : 'silent',
                                })
                              }
                            >
                              {index === 0 ? 'Download video' : 'Download silent video'}
                            </a>
                          ))}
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
    </section>
  );
}
