// توحيد النص العربي للبحث: "اسنان" = "أسنان"، "هندسه" = "هندسة"، "مستشفى" = "مستشفي".
const DIACRITICS = /[ؐ-ًؚ-ٰٟۖ-ۭ]/g; // التشكيل وعلامات القرآن
const TATWEEL = /ـ/g;
const ALEF_VARIANTS = /[أإآٱ]/g;

export function normalizeArabic(text = '') {
  return String(text)
    .replace(DIACRITICS, '')
    .replace(TATWEEL, '')
    .replace(ALEF_VARIANTS, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export function matchesQuery(query, ...fields) {
  const normalizedQuery = normalizeArabic(query);
  if (!normalizedQuery) return true;
  return fields.some((field) => field && normalizeArabic(field).includes(normalizedQuery));
}
