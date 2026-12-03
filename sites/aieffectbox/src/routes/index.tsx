import { pageHead } from '@shipwords/core/seo';
import { createFileRoute, Link } from '@tanstack/react-router';
import { effects, launchEffect } from '~/site/effect-draft';
import site from '../../site.config';

const published = effects.filter((effect) => effect.launched);
const featured =
  published.find((effect) => effect.slug === launchEffect.slug) ?? published[0] ?? launchEffect;

export const Route = createFileRoute('/')({
  head: () =>
    pageHead(site, {
      title: 'AIEffectBox | Photo to video effects',
      description: featured.description,
      path: '/',
      noindex: published.length === 0,
    }),
  component: Home,
});

function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <h1>
            Still photo.
            <br />
            <em>New moves.</em>
          </h1>
          <p>{featured.description}</p>
          <Link to="/effects/$slug" params={{ slug: featured.slug }} className="button">
            Explore {featured.name}
          </Link>
        </div>
        <div className="studio-board" aria-hidden="true">
          <div className="studio-card studio-photo">
            <span>Source photo</span>
          </div>
          <div className="studio-card studio-video">
            <span>Generated video</span>
          </div>
        </div>
      </section>
      {published.length > 1 && (
        <section className="home-details">
          <h2>Video effects</h2>
          <ul className="task-list">
            {published.map((effect) => (
              <li key={effect.slug} className="task-card">
                <Link to="/effects/$slug" params={{ slug: effect.slug }}>
                  {effect.name}
                </Link>
                <p>{effect.description}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className="home-details">
        <h2>Start with one clear photo</h2>
        <p>Try the photo preview to check framing on your device.</p>
        <Link to="/guides/$slug" params={{ slug: 'photo-privacy' }}>
          Read the photo privacy guide
        </Link>
      </section>
    </>
  );
}
