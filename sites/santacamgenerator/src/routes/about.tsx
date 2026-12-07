import { createFileRoute, Link } from '@tanstack/react-router';
import { SUPPORT_EMAIL } from '~/site/legal';
import { formatReviewDate, pageModified } from '~/site/page-dates';
import { Breadcrumbs } from '~/site/product-facts';
import { DEFAULT_TIER } from '~/site/santa-config';
import { breadcrumbJsonLd, organizationJsonLd, siteHead, siteIsLive } from '~/site/seo';
import site from '../../site.config';

export const Route = createFileRoute('/about')({
  head: () =>
    siteHead({
      title: `About ${site.name} — Honest AI Disclosure, Privacy & Contact`,
      description:
        'What SantaCamGenerator builds, how sample clips and specs are verified, our AI holiday fiction disclosure policy, and support contact.',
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
  return (
    <div className="narrow">
      <Breadcrumbs
        items={[
          { name: site.name, path: '/' },
          { name: 'About', path: '/about' },
        ]}
      />
      <article className="panel article">
        <p className="kicker">About</p>
        <h1>About SantaCamGenerator</h1>
        <p className="mono muted">Last reviewed {formatReviewDate(pageModified('/about'))}</p>

        <div className="direct-answer">
          <strong>What we build</strong>
          <p>
            SantaCamGenerator (santacamgenerator.com) is a dedicated browser-based AI Santa Caught on Camera
            video generator. From one empty photo of your living room, front porch, or hallway, it generates
            an {DEFAULT_TIER.seconds}-second fictional Christmas Eve security-camera clip with spoken English
            greetings for one to three children’s first names.
          </p>
        </div>

        <h2>Verified specs, real samples, and honest previews</h2>
        <p>
          Credit pack prices, clip lengths, and credit costs across every page come directly from the live
          checkout and generation configuration. Every sample video on our site is an unedited real output
          with measured duration, resolution, frame rate, and English captions. Our free on-device viewfinder
          preview lets you check your room framing and spoken line before uploading anything.
        </p>

        <h2>Clear AI-generated holiday disclosure</h2>
        <p>
          Every clip created on SantaCamGenerator is fictional AI-generated video — never genuine security or
          doorbell surveillance footage. We instruct parents to upload empty room or porch photos without
          people or address numbers, and to label clips clearly as AI-generated when posting publicly on
          TikTok, Reels, or YouTube.
        </p>

        <h2>Privacy-first media lifecycle</h2>
        <p>
          Photo framing previews stay locally in your browser. On upload, EXIF and GPS metadata is stripped,
          source photos expire automatically within 24 hours, finished MP4 clips remain behind your signed-in
          account for seven days, and clicking Delete media in your dashboard revokes access immediately.
        </p>

        <h2>Contact & support</h2>
        <p>
          Email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> for support, refund questions, privacy
          or takedown inquiries, or factual corrections. Include your order ID or page URL without attaching
          personal documents or photos of children.
        </p>

        <div className="article-cta">
          <Link to="/" className="button">
            Open Santa Cam Generator
          </Link>
          <span className="muted">
            <Link to="/privacy">Privacy</Link> · <Link to="/refunds">Refunds</Link> ·{' '}
            <Link to="/terms">Terms</Link> · <Link to="/dmca">DMCA</Link>
          </span>
        </div>
      </article>
    </div>
  );
}
