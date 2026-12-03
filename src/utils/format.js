import { entryDisplay, majorDisplay } from './majors.js';

// معدلات القبول: الرقمين بـ admission هم معدل الطلاب ومعدل الطالبات (مش نطاق)،
// أو معدل لكل فرع (ratesByTrack). الشكل { prefix, parts } بيجي من majors.js.

export function formatRatePart({ label, value }) {
  return label ? `${label} ${value}%` : `${value}%`;
}

// نص عادي (للوصف والعناوين). بالواجهة استخدم <RateText> عشان كل زوج ما ينكسر.
export function formatRateDisplay({ prefix, parts }) {
  const text = parts.map(formatRatePart).join(' · ');
  return prefix ? `${prefix}: ${text}` : text;
}

export function formatEntryRates(entry) {
  return formatRateDisplay(entryDisplay(entry));
}

export function formatMajorRates(major) {
  return formatRateDisplay(majorDisplay(major));
}

// ربط اسم بحرف الجر "ب": "بالجامعة الإسلامية بغزة"، "بجامعة الأزهر".
// لو أكتر من اسم: "بالجامعة الإسلامية بغزة وجامعة الأزهر".
export function withBi(names) {
  const list = Array.isArray(names) ? names : [names];
  return `ب${list.join(' و')}`;
}

// قائمة أسماء بالعربي: "أ"، "أ وب"، "أ، ب وج"
export function joinArabic(names) {
  if (names.length <= 1) return names.join('');
  return `${names.slice(0, -1).join('، ')} و${names[names.length - 1]}`;
}

// أدنى وأعلى معدل بين مجموعة تخصصات (صفحة الجامعات). بدون "من … إلى" عشان ما
// تنقرأ كنطاق لتخصص واحد.
export function formatGpaBounds({ min, max }) {
  return min === max ? `${min}%` : `أدنى ${min}% · أعلى ${max}%`;
}

// صيغ العدد بالعربي لكل كلمة: مفرد، مثنى، جمع (3-10)، تمييز منصوب (11-99).
const COUNT_FORMS = {
  تخصص: { one: 'تخصص واحد', two: 'تخصصان', few: 'تخصصات', many: 'تخصصًا', zero: 'لا توجد تخصصات' },
  جامعة: { one: 'جامعة واحدة', two: 'جامعتان', few: 'جامعات', many: 'جامعةً', zero: 'لا توجد جامعات' },
  مصدر: { one: 'مصدر واحد', two: 'مصدران', few: 'مصادر', many: 'مصدرًا', zero: 'لا توجد مصادر' },
};

/**
 * formatArabicCount(0, 'تخصص')   → "لا توجد تخصصات"
 * formatArabicCount(1, 'تخصص')   → "تخصص واحد"
 * formatArabicCount(2, 'تخصص')   → "تخصصان"
 * formatArabicCount(7, 'تخصص')   → "7 تخصصات"
 * formatArabicCount(135, 'تخصص') → "135 تخصصًا"
 * formatArabicCount(100, 'تخصص') → "100 تخصص"
 */
export function formatArabicCount(n, word) {
  const forms = COUNT_FORMS[word];
  if (!forms) return `${n} ${word}`;
  if (n === 0) return forms.zero;
  if (n === 1) return forms.one;
  if (n === 2) return forms.two;

  const lastTwo = n % 100;
  if (lastTwo >= 3 && lastTwo <= 10) return `${n} ${forms.few}`;
  if (lastTwo >= 11 && lastTwo <= 99) return `${n} ${forms.many}`;
  // 100، 101، 102، 200... بتاخد المفرد
  return `${n} ${word}`;
}

export function formatFeeRange({ min, max }) {
  return min === max ? `${min} دينار` : `من ${min} إلى ${max} دينار`;
}
