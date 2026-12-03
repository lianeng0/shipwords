import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/about')({
  head: () => ({ meta: [{ title: 'About AIEffectBox' }] }),
  component: () => (
    <section className="content">
      <h1>About AIEffectBox</h1>
      <p>
        AIEffectBox turns photos into short AI videos. Its first planned effect uses a room photo to create a
        fictional Christmas Eve clip where Santa says up to three children’s first names.
      </p>
    </section>
  ),
});
