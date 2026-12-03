// بيانات الموقع العامة — بتستخدمها PageMeta وسكربت scripts/generate-sitemap.js
export const SITE_URL = 'https://start-it-right1.vercel.app';
export const SITE_NAME = 'ابدأها صح';
export const DEFAULT_DESCRIPTION =
  'ابدأها صح - منصة تساعد طلاب فلسطين بعد التوجيهي يختاروا تخصصهم الجامعي ويعرفوا معدلات القبول ويبلشوا أول سنة صح';

export function pageTitle(title) {
  return title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} | Ibdaha Sah`;
}
