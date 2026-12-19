import { pageHead } from '@shipwords/core/seo';
import { createFileRoute, Link } from '@tanstack/react-router';
import { GuidePage, Table } from '~/site/guide';
import { breadcrumbs, firstVideoPrice, freeConditions } from '~/site/product';
import { realExample } from '~/site/video';
import site from '../../site.config';

const PATH = '/baby-dance-example';
export const Route = createFileRoute('/baby-dance-example')({
  head: () =>
    pageHead(site, {
      path: PATH,
      title: realExample.name,
      description: realExample.description,
      image: realExample.thumbnailUrl,
      jsonLd: [realExample, breadcrumbs(PATH, realExample.name)],
    }),
  component: ExamplePage,
});
function ExamplePage() {
  return (
    <GuidePage
      path={PATH}
      title={realExample.name}
      intro={
        <p className="lead">
          Press play to see the hands-on-cheeks part of the Bonito Bonito routine in an unedited 5-second AI
          baby dance output. Turn on sound to check how the motion lines up with the beat.
        </p>
      }
    >
      <video
        className="watch-video"
        src={realExample.contentUrl}
        poster={realExample.thumbnailUrl}
        width={720}
        height={1280}
        controls
        muted
        playsInline
        preload="metadata"
        aria-label={realExample.name}
      />
      <p>
        The file was inspected on 1 November 2026. It is one generated example, and results depend on the
        input photo.
      </p>
      <h2>Verified file details</h2>
      <Table
        head={['Property', 'This example']}
        rows={[
          ['Duration', '5.000 seconds'],
          ['Frame size', '720 × 1280 pixels'],
          ['Frame rate', '30 fps'],
          ['Encoding', 'H.264 in an MP4 container'],
          ['Audio', 'AAC, stereo, 44.1 kHz — the song is already mixed in.'],
          ['File size', '1,751,006 bytes'],
        ]}
      />
      <p>
        This is a straight download of the 5-second preview: the face swap rendered at 720 × 1280 and 30 fps,
        then the song mixed in. Nothing was re-cut, graded or re-encoded by hand afterwards.
      </p>
      <h2>What to check in your preview</h2>
      <ul>
        <li>
          Pause on a close-up and check that the face looks consistent as the hands move near the cheeks.
        </li>
        <li>
          Listen through once to check that the song, the gesture and the video ending match your
          expectations.
        </li>
        <li>Check the MP4 plays on your phone before sharing; it should be vertical with no watermark.</li>
      </ul>
      <p>
        {freeConditions()} If the preview looks right, the 12-second video starts at {firstVideoPrice()}. If
        the face looks distorted, try a different photo using the{' '}
        <Link to="/baby-dance-photo-guide">photo and privacy guide</Link>.
      </p>
    </GuidePage>
  );
}
