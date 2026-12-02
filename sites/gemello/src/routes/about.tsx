import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/about')({
  head: () => ({ meta: [{ title: 'About Gemello' }] }),
  component: () => (
    <section className="content">
      <h1>About Gemello</h1>
      <p>
        Gemello is a photo-to-video effects site in development. Its first planned effect turns a single
        portrait into a vertical dance clip.
      </p>
    </section>
  ),
});
