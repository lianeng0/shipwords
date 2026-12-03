import { pageHead } from '@shipwords/core/seo';
import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { effectDraft, effects } from '~/site/effect-draft';
import site from '../../site.config';

const privacy = {
  slug: 'photo-privacy',
  title: 'Photo privacy guide',
  paragraphs: [
    'The preview reads the photo on your device. A photo is uploaded when you start a generation task.',
    'Original photos stop being available within 24 hours of upload. Finished videos are available for seven days. Use Delete media in your dashboard to remove access sooner.',
    'Use a photo you have permission to use. Ask a parent or guardian before using a child’s photo.',
  ],
};

export const Route = createFileRoute('/guides/$slug')({
  loader: ({ params }) => {
    const effect = effects.find((entry) => entry.guide?.slug === params.slug);
    if (params.slug === privacy.slug) {
      return {
        guide: privacy,
        effectSlug: (effects.find((entry) => entry.launched) ?? effectDraft).slug,
        published: effects.some((entry) => entry.launched),
      };
    }
    if (!effect?.guide) throw notFound();
    return { guide: effect.guide, effectSlug: effect.slug, published: effect.launched };
  },
  head: ({ loaderData }) =>
    loaderData
      ? pageHead(site, {
          title: `${loaderData.guide.title} | AIEffectBox`,
          description: loaderData.guide.paragraphs[0] ?? '',
          path: `/guides/${loaderData.guide.slug}`,
          noindex: !loaderData.published,
        })
      : {},
  component: Guide,
});

function Guide() {
  const { guide, effectSlug } = Route.useLoaderData();
  return (
    <section className="content">
      <h1>{guide.title}</h1>
      {guide.paragraphs.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      <Link to="/effects/$slug" params={{ slug: effectSlug }}>
        Open the effect
      </Link>
    </section>
  );
}
