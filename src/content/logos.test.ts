import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { cv } from './cv.ts';
import { ICON_IDS } from './icons.ts';
import { logos } from './logos.ts';
import { projects } from './projects.ts';
import { LOCALES, type OrgUrl } from './types.ts';

const dir = fileURLToPath(new URL('../../public/logos/', import.meta.url));

function urls(url: OrgUrl): string[] {
  return typeof url === 'string' ? [url] : LOCALES.map((locale) => url[locale]);
}

test('every logo file exists, has a size and is listed in SOURCES.md', () => {
  const sources = readFileSync(`${dir}SOURCES.md`, 'utf8');
  for (const [id, logo] of Object.entries(logos)) {
    assert.match(logo.file, /^[a-z0-9-]+\.(svg|png|webp)$/, `${id} file name`);
    assert.ok(existsSync(dir + logo.file), `${id}: public/logos/${logo.file} is missing`);
    assert.ok(logo.width > 0 && logo.height > 0, `${id} size`);
    assert.ok(sources.includes(logo.file), `${id}: ${logo.file} has no entry in SOURCES.md`);
  }
});

test('no logo file lies around unused', () => {
  const known = new Set<string>(Object.values(logos).map((logo) => logo.file));
  for (const file of readdirSync(dir)) {
    if (file === 'SOURCES.md') continue;
    assert.ok(known.has(file), `public/logos/${file} is not in logos.ts`);
  }
});

test('svg logos carry no script, handler, external reference or font', () => {
  for (const logo of Object.values(logos)) {
    if (!logo.file.endsWith('.svg')) continue;
    const svg = readFileSync(dir + logo.file, 'utf8');
    assert.doesNotMatch(svg, /<script|<foreignObject|<style|@font-face|\son[a-z]+\s*=/i, logo.file);
    assert.doesNotMatch(svg, /(href|src)\s*=\s*["'](?!#)/i, `${logo.file} external reference`);
    assert.doesNotMatch(svg, /url\(\s*["']?(?!#)/i, `${logo.file} external url()`);
  }
});

test('organisation links are absolute https urls in every locale', () => {
  const all = [
    ...cv.flatMap((entry) => (entry.orgUrl ? [[entry.id, entry.orgUrl] as const] : [])),
    ...projects.flatMap((project) => (project.org ? [[project.id, project.org.url] as const] : [])),
  ];
  assert.ok(all.length > 0);
  for (const [id, url] of all) {
    for (const href of urls(url)) assert.equal(new URL(href).protocol, 'https:', id);
  }
});

test('a cv logo comes with a link, and every logo is a known one', () => {
  for (const entry of cv) {
    if (entry.logo === undefined) continue;
    assert.ok(entry.orgUrl, `${entry.id} has a logo but no orgUrl`);
    assert.ok(entry.logo in logos, `${entry.id} unknown logo`);
  }
  for (const project of projects) {
    if (!project.org) continue;
    assert.ok(project.org.logo in logos, `${project.id} unknown logo`);
    assert.ok(project.org.name.trim().length > 0, `${project.id} org name`);
  }
});

test('every logo in the registry is used', () => {
  const used = new Set<string>([
    ...cv.flatMap((entry) => (entry.logo ? [entry.logo] : [])),
    ...projects.flatMap((project) => (project.org ? [project.org.logo] : [])),
  ]);
  for (const id of Object.keys(logos)) assert.ok(used.has(id), `${id} is unused`);
});

test('every cv entry has a drawn icon, so the icons-only variant is complete', () => {
  assert.equal(new Set(ICON_IDS).size, ICON_IDS.length, 'duplicate icon id');
  for (const entry of cv) assert.ok(ICON_IDS.includes(entry.icon), `${entry.id} icon`);
});
