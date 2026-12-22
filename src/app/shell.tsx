import { Newsreader, Instrument_Sans, Azeret_Mono } from 'next/font/google';
import { DEFAULT_THEME } from '@/config/site';
import './globals.css';

// Three roles, one variable each. To swap a face, change the import and the call here - the
// --display / --sans / --mono tokens in globals.css pick the new family up everywhere.

// Headings, the hero and the lead paragraph. The optical-size axis is what lets one family
// carry both the 8rem name and a 1.2rem abstract without looking spindly or clumsy.
const display = Newsreader({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  axes: ['opsz'],
  display: 'swap',
  variable: '--font-display',
});

const sans = Instrument_Sans({ subsets: ['latin'], display: 'swap', variable: '--font-sans' });

// Carries every section mark, label, date, status and chip - see `.mono` in globals.css.
const mono = Azeret_Mono({ subsets: ['latin'], display: 'swap', variable: '--font-mono' });

const themeScript = `(function(){try{var t=localStorage.getItem('theme');document.documentElement.setAttribute('data-theme',t==='light'||t==='dark'?t:'${DEFAULT_THEME}');}catch(e){document.documentElement.setAttribute('data-theme','${DEFAULT_THEME}');}})();`;

export function Shell({ lang, children }: { lang: 'de' | 'en'; children: React.ReactNode }) {
  return (
    <html
      lang={lang}
      suppressHydrationWarning
      className={`${display.variable} ${sans.variable} ${mono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
