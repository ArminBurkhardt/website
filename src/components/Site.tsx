import type { Locale } from '@/content/types';
import { getDict } from '@/content/site';
import { Chrome } from './Chrome';
import { Hero } from './Hero';
import { Intro } from './Intro';
import { Cv } from './Cv';
import { Projects } from './Projects';
import { Skills } from './Skills';
import { Links } from './Links';
import { Footer } from './Footer';
import { Stained } from './ColorField/Stains';
import styles from './Site.module.css';

export function Site({ locale }: { locale: Locale }) {
  const dict = getDict(locale);
  return (
    <>
      <a className={styles.skip} href="#start">
        {dict.a11y.skipToContent}
      </a>
      <Chrome dict={dict} locale={locale} />
      <main className={styles.main}>
        <Hero dict={dict} />
        <Stained band="intro">
          <Intro dict={dict} />
        </Stained>
        <Stained band="projects">
          <Projects dict={dict} locale={locale} />
        </Stained>
        <Stained band="cv">
          <Cv dict={dict} locale={locale} />
        </Stained>
        <Stained band="skills">
          <Skills dict={dict} />
        </Stained>
        <Stained band="links">
          <Links dict={dict} />
        </Stained>
      </main>
      <Footer dict={dict} />
    </>
  );
}
