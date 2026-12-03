// يولّد public/sitemap.xml من بيانات التخصصات والجامعات. بيشتغل تلقائياً قبل البناء
// (npm run build → prebuild). تشغيل يدوي: node scripts/generate-sitemap.js
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getUniversities } from '../src/utils/universities.js';
import { SITE_URL } from '../src/utils/site.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const majors = JSON.parse(readFileSync(resolve(root, 'src/data/majors.json'), 'utf8'));
const today = new Date().toISOString().slice(0, 10);

const staticPages = [
  { path: '/', priority: '1.0', changefreq: 'weekly' },
  { path: '/majors', priority: '0.9', changefreq: 'weekly' },
  { path: '/universities', priority: '0.8', changefreq: 'monthly' },
  { path: '/compare', priority: '0.6', changefreq: 'monthly' },
  { path: '/guide', priority: '0.7', changefreq: 'monthly' },
  { path: '/resources', priority: '0.6', changefreq: 'monthly' },
];

const entries = [
  ...staticPages,
  ...getUniversities(majors).map((university) => ({
    path: `/universities/${encodeURIComponent(university.id)}`,
    priority: '0.7',
    changefreq: 'monthly',
  })),
  ...majors.map((major) => ({
    path: `/majors/${encodeURIComponent(major.id)}`,
    priority: '0.8',
    changefreq: 'monthly',
  })),
];

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    ({ path, priority, changefreq }) => `  <url>
    <loc>${SITE_URL}${path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>
`;

writeFileSync(resolve(root, 'public/sitemap.xml'), xml, 'utf8');
console.log(`✓ sitemap.xml: ${entries.length} رابط`);
