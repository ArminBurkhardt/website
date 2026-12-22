import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { getDict } from '@/content/site';

export const dynamic = 'force-static';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'Armin Burkhardt';

// The paper theme, as in src/app/globals.css. next/og cannot read CSS variables.
const PAPER = '#f5f2ec';
const INK = '#1c1a24';
const MUTED = '#55505c';
const FAINT = '#625c68';
const RULE = 'rgba(28, 26, 36, 0.34)';
const EOSIN = '#ad2f57';
const HEMATOXYLIN = '#3a3888';

// next/og takes neither next/font nor woff2, so the two faces come from static woff files.
const font = (name: string) => readFile(join(process.cwd(), 'node_modules/@fontsource', name));

export default async function Image() {
  const dict = getDict('en');
  const [display, mono] = await Promise.all([
    font('newsreader/files/newsreader-latin-400-normal.woff'),
    font('azeret-mono/files/azeret-mono-latin-500-normal.woff'),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          background: PAPER,
          color: INK,
          padding: 72,
          fontFamily: 'Newsreader',
        }}
      >
        {/* Three pathways of the routing diagram, one of them carrying a signal. */}
        <svg
          width="1200"
          height="630"
          viewBox="0 0 1200 630"
          style={{ position: 'absolute', top: 0, left: 0 }}
        >
          <g fill="none" stroke={FAINT} strokeOpacity="0.3" strokeWidth="1.5">
            <path d="M72 64 C 360 64, 360 138, 640 138 S 900 72, 1128 72" />
            <path d="M72 150 C 330 150, 380 80, 640 80 S 920 150, 1128 150" />
            <path d="M72 150 C 300 150, 400 138, 640 138" />
          </g>
          <path
            d="M800 103 C 830 98, 850 95, 868 91 C 880 88, 884 68, 892 68 C 902 68, 904 87, 914 84"
            fill="none"
            stroke={HEMATOXYLIN}
            strokeWidth="2"
          />
          <g fill={PAPER} stroke={FAINT} strokeOpacity="0.6" strokeWidth="1.5">
            <circle cx="72" cy="64" r="5" />
            <circle cx="72" cy="150" r="5" />
            <circle cx="640" cy="138" r="5" />
            <circle cx="640" cy="80" r="5" />
            <circle cx="1128" cy="72" r="7" />
            <circle cx="1128" cy="150" r="7" />
          </g>
        </svg>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            fontFamily: 'Azeret Mono',
            fontSize: 20,
            letterSpacing: 3,
            color: FAINT,
            textTransform: 'uppercase',
          }}
        >
          <div style={{ width: 10, height: 10, borderRadius: 5, background: EOSIN, marginRight: 16 }} />
          {dict.hero.kicker}
        </div>
        <div style={{ fontSize: 132, letterSpacing: -4.5, lineHeight: 1, marginTop: 14 }}>
          {dict.hero.name}
        </div>
        <div
          style={{ fontSize: 34, lineHeight: 1.35, color: MUTED, marginTop: 26, maxWidth: 940, whiteSpace: 'pre-line' }}
        >
          {dict.hero.positioning}
        </div>
        <div style={{ height: 1, width: '100%', background: RULE, marginTop: 40 }} />
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: 'Newsreader', data: display, weight: 400, style: 'normal' },
        { name: 'Azeret Mono', data: mono, weight: 500, style: 'normal' },
      ],
    },
  );
}
