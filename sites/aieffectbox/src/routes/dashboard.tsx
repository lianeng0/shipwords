import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { auth } from '~/lib/auth';
import { findEffect } from '~/site/effect-draft';
import { EmailSignIn } from '~/site/email-sign-in';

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
  head: () => ({ meta: [{ title: 'Dashboard | AIEffectBox' }, { name: 'robots', content: 'noindex' }] }),
  component: Dashboard,
});

function Dashboard() {
  const session = auth.useSession();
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

  async function remove(task: Task) {
    if (!window.confirm('Remove the photo and videos for this task? A task in progress will be canceled.'))
      return;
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
      <h1>Dashboard</h1>
      {session.isPending ? (
        <p>Checking session…</p>
      ) : !viewer ? (
        <EmailSignIn />
      ) : (
        <>
          <p>
            {viewer.email} ·{' '}
            <button
              type="button"
              onClick={() => {
                setSnapshot(null);
                void auth.signOut();
              }}
            >
              Sign out
            </button>
          </p>
          <p>
            <Link to="/pricing">View credit packs</Link>
          </p>
          {error && <p role="alert">{error}</p>}
          {tasks === null ? (
            <p>Loading your tasks…</p>
          ) : tasks.length === 0 ? (
            <p>No video tasks yet.</p>
          ) : (
            <ul className="task-list">
              {tasks.map((task) => (
                <li className="task-card" key={task.id} data-selected={task.id === job} id={task.id}>
                  <strong>{findEffect(task.slug)?.name ?? task.slug}</strong>
                  <p>
                    {task.seconds}s · {task.status} · {task.costCredits} credits · {task.refundedCredits}{' '}
                    returned
                  </p>
                  {task.deleted ? (
                    <p>Media removed.</p>
                  ) : (
                    <>
                      {task.downloadUntil !== null && (
                        <p>
                          Download until{' '}
                          {new Date(task.downloadUntil).toISOString().slice(0, 16).replace('T', ' ')} UTC.
                        </p>
                      )}
                      <div className="task-actions">
                        {task.downloads.map((url, index) => (
                          <a key={url} href={url}>
                            {index === 0 ? 'Download video' : 'Download silent video'}
                          </a>
                        ))}
                        <button type="button" disabled={!!removing} onClick={() => void remove(task)}>
                          Delete media
                        </button>
                      </div>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
