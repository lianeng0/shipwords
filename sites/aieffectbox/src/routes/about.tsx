import { createFileRoute, Link } from '@tanstack/react-router';
import { getAvailability } from '~/lib/availability';

import { SUPPORT_EMAIL } from '~/site/legal';
import { formatReviewDate, pageModified } from '~/site/page-dates';
import { Breadcrumbs } from '~/site/product-facts';
import { breadcrumbJsonLd, officialProfiles, organizationJsonLd, siteHead, siteIsLive } from '~/site/seo';
import site from '../../site.config';

export const Route = createFileRoute('/about')({
  loader: () => getAvailability(),
  head: () =>
    siteHead({
      title: 'About AIEffectBox — Editorial Standards, Privacy & Contact',
      description:
        'What AIEffectBox builds, how specifications and sample videos are verified, our AI-fiction disclosure policy, and how to contact support.',
      path: '/about',
      noindex: !siteIsLive,
      jsonLd: [
        organizationJsonLd(),
        breadcrumbJsonLd([
          { name: site.name, path: '/' },
          { name: 'About', path: '/about' },
        ]),
      ],
    }),
  component: AboutPage,
});

function AboutPage() {
  const availability = Route.useLoaderData();

  return (
    <div className="content">
      <Breadcrumbs
        items={[
          { name: site.name, path: '/' },
          { name: 'About', path: '/about' },
        ]}
      />
      <article className="sheet guide-article">
        <p className="kicker">About</p>
        <h1>About AIEffectBox</h1>
        <p className="mono muted">Last reviewed {formatReviewDate(pageModified('/about'))}</p>

        <div className="direct-answer">
          <strong>What we build</strong>
          <p>
            AIEffectBox is a browser-based photo-to-video effects studio at aieffectbox.com. Our effects use
            your photos to make short fictional scenes with sound. Browse the catalog for current options and
            verified clips.{' '}
            {!availability.fullPricePaused && (
              <>
                Our phone-store celebration turns two or three photos into a voiced skit with an optional
                caption. Use photos with permission from everyone pictured.{' '}
              </>
            )}{' '}
            <Link to="/" hash="effects">
              Browse effects
            </Link>
            .
          </p>
        </div>

        <h2>How we verify specifications, pricing, and samples</h2>
        <p>
          Credit pack prices, clip lengths, and credit costs displayed across our pages come directly from the
          same configuration used by checkout and generation jobs. Before any effect goes live, we verify real
          output clips against its stated duration, resolution, audio track, and caption requirements rather
          than publishing invented statistics or stock testimonials.
        </p>
        <p>
          Some samples are reframed and compressed for web playback with the original scenes and sound intact.
          Illustrations used during preview are clearly labeled as illustrations of the intended effect, never
          presented as live customer outputs.
        </p>

        <h2>AI disclosure and family safety</h2>
        <p>
          Every clip created on AIEffectBox is fictional AI-generated video. For single-photo adult portrait
          effects (such as Leaving My Old Self in 2026, Stepping Into 2027, Rainbow Breath, and JT DOD Dance),
          only upload photos of yourself or adults who gave permission—never celebrities, public figures, or
          anyone under 18. For the Santa Caught on Camera Generator, upload an empty room photo without people
          and provide only first names with parent or guardian permission. When sharing finished clips where
          viewers could mistake them for real footage, label them clearly as AI-generated.
        </p>

        <h2>Privacy and automatic cleanup</h2>
        <p>
          Photo selection previews locally in your browser. Once you start a task, your source photo stops
          being accessible through AIEffectBox within 24 hours, finished videos remain behind your signed-in
          account for seven days, and clicking Delete media in your dashboard revokes access immediately.
        </p>

        {officialProfiles.length > 0 && (
          <>
            <h2>Official profiles</h2>
            <ul>
              {officialProfiles.map((url) => (
                <li key={url}>
                  <a href={url} rel="me">
                    {url}
                  </a>
                </li>
              ))}
            </ul>
          </>
        )}
        <h2>Contact and corrections</h2>
        <p>
          Email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> for customer support, factual
          corrections, refund requests, or privacy and takedown inquiries. Include the page URL or order ID
          without attaching anyone’s personal documents or child photos.
        </p>

        <div className="guide-cta">
          <Link to="/" hash="effects" className="button">
            Explore effects
          </Link>
          <span className="muted">
            <Link to="/guides">Guides</Link> · <Link to="/privacy">Privacy policy</Link> ·{' '}
            <Link to="/refunds">Refund policy</Link> · <Link to="/dmca">DMCA</Link>
          </span>
        </div>
      </article>
    </div>
  );
}
