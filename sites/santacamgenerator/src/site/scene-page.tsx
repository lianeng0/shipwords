import { Link } from '@tanstack/react-router';
import site from '../../site.config';
import { visibleGuides } from './guides';
import { Breadcrumbs, FactTable, FaqSection, SampleVideoCard, SantaFactsTable } from './product-facts';
import { SANTA_SAMPLES, type SceneId } from './santa-config';
import { SantaStudio } from './santa-studio';

export interface ScenePageContent {
  sceneId: SceneId;
  path: '/santa-doorbell-camera' | '/santa-security-camera';
  kicker: string;
  h1: string;
  lead: string;
  breadcrumbLabel: string;
  framingTitle: string;
  framingIntro: string;
  framingRows: readonly (readonly [string, string, string])[];
  otherScenePath: '/santa-doorbell-camera' | '/santa-security-camera';
  otherSceneTitle: string;
  otherSceneDesc: string;
  faqTitle: string;
  faq: readonly { question: string; answer: string }[];
}

export function SceneLandingView({
  content,
  available,
  checkout,
  test,
}: {
  content: ScenePageContent;
  available: boolean;
  checkout: boolean;
  test: boolean;
}) {
  const orderedSamples = [
    ...SANTA_SAMPLES.filter((sample) => sample.sceneId === content.sceneId),
    ...SANTA_SAMPLES.filter((sample) => sample.sceneId !== content.sceneId),
  ];
  const guides = visibleGuides();

  return (
    <div className="stack">
      <Breadcrumbs
        items={[
          { name: site.name, path: '/' },
          { name: content.breadcrumbLabel, path: content.path },
        ]}
      />

      <div className="festive-hero">
        <header className="hero-head">
          <p className="kicker">✦ {content.kicker}</p>
          <h1>{content.h1}</h1>
          <p className="lead">{content.lead}</p>
          <ul className="trust-pills">
            <li>Free on-device frame preview</li>
            <li>Speaks 1–3 children’s first names</li>
            <li>No watermark · 24h photo auto-delete</li>
          </ul>
        </header>

        <SantaStudio initialScene={content.sceneId} available={available} test={test} checkout={checkout} />
      </div>

      <section className="panel">
        <p className="kicker">Camera framing tips</p>
        <h2>{content.framingTitle}</h2>
        <p className="section-intro">{content.framingIntro}</p>
        <FactTable head={['Detail', 'Works best', 'Avoid']} rows={content.framingRows} />
      </section>

      <section className="section">
        <div className="section-head">
          <p className="kicker">Verified unedited outputs</p>
          <h2>Real AI Santa Cam sample clips</h2>
          <p>
            Every sample below is an unedited 8-second clip with native spoken audio.{' '}
            <Link to="/samples">View technical specs & captions →</Link>
          </p>
        </div>
        <div className="sample-grid">
          {orderedSamples.map((sample) => (
            <SampleVideoCard key={sample.id} sample={sample} />
          ))}
        </div>
      </section>

      <section className="panel">
        <p className="kicker">Specifications</p>
        <h2>What you get in every Santa Cam video</h2>
        <SantaFactsTable />
      </section>

      <section className="section">
        <div className="section-head">
          <p className="kicker">More camera angles & guides</p>
          <h2>Try another camera view or read our tips</h2>
        </div>
        <ul className="card-grid">
          <li className="link-card">
            <span className="card-tag">Camera preset</span>
            <h3>{content.otherSceneTitle}</h3>
            <p>{content.otherSceneDesc}</p>
            <Link to={content.otherScenePath} className="card-link">
              Switch camera view →
            </Link>
          </li>
          {guides.slice(0, 2).map((guide) => (
            <li key={guide.slug} className="link-card">
              <span className="card-tag">{guide.kicker}</span>
              <h3>{guide.title}</h3>
              <p>{guide.description}</p>
              <Link to="/guides/$slug" params={{ slug: guide.slug }} className="card-link">
                Read guide →
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <FaqSection title={content.faqTitle} items={content.faq} />
    </div>
  );
}
