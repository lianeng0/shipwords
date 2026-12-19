import { createFileRoute, Link } from '@tanstack/react-router';
import { track } from '~/lib/track';
import { Breadcrumbs, SampleVideoCard } from '~/site/product-facts';
import { SANTA_SAMPLES, SITE_LAUNCHED } from '~/site/santa-config';
import { breadcrumbJsonLd, sampleListJsonLd, siteHead } from '~/site/seo';
import site from '../../site.config';

export const Route = createFileRoute('/samples')({
  head: () =>
    siteHead({
      title: `Verified Santa Caught on Camera Samples | ${site.name}`,
      description:
        'Watch unedited 8-second AI Santa caught on camera sample videos with spoken English greetings, captions, and measured file specs.',
      path: '/samples',
      noindex: !SITE_LAUNCHED,
      jsonLd: [
        breadcrumbJsonLd([
          { name: site.name, path: '/' },
          { name: 'Samples', path: '/samples' },
        ]),
        ...(SITE_LAUNCHED ? [sampleListJsonLd()] : []),
      ],
    }),
  component: SamplesPage,
});

function SamplesPage() {
  return (
    <div className="stack">
      <Breadcrumbs
        items={[
          { name: site.name, path: '/' },
          { name: 'Verified Samples', path: '/samples' },
        ]}
      />
      <header className="hero-head">
        <p className="kicker">Verified outputs</p>
        <h1>Real AI Santa Cam Sample Videos</h1>
        <p className="lead">
          Every clip below is an unedited 8-second output generated from a single empty room or entryway photo
          with native spoken English greetings and closed captions. Turn sound on to hear the spoken names.
        </p>
      </header>

      <div className="sample-grid">
        {SANTA_SAMPLES.map((sample) => (
          <SampleVideoCard key={sample.id} sample={sample} />
        ))}
      </div>

      <section className="closer">
        <p className="kicker">Try your own room</p>
        <h2>Ready to make your own Santa Cam clip?</h2>
        <p>Preview your room or front-porch angle free on-device before signing in.</p>
        <div className="studio-actions" style={{ justifyContent: 'center' }}>
          <Link
            to="/"
            hash="generator"
            className="button"
            onClick={() =>
              track('sample_generator_click', { scene: 'living-room', ui_location: 'samples_footer' })
            }
          >
            Living Room Generator
          </Link>
          <Link
            to="/santa-doorbell-camera"
            hash="generator"
            className="button button-secondary"
            onClick={() =>
              track('sample_generator_click', { scene: 'doorbell-camera', ui_location: 'samples_footer' })
            }
          >
            Santa Doorbell Camera
          </Link>
          <Link
            to="/santa-security-camera"
            hash="generator"
            className="button button-secondary"
            onClick={() =>
              track('sample_generator_click', { scene: 'security-camera', ui_location: 'samples_footer' })
            }
          >
            Santa Security Camera
          </Link>
        </div>
      </section>
    </div>
  );
}
