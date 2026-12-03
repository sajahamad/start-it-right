// معدلات القبول: الرقمين بـ admission هم معدل الطلاب ومعدل الطالبات (مش نطاق)،
// أو معدل لكل فرع (ratesByTrack) لما المعدل بيختلف حسب الفرع.

export function formatGenderRates({ male, female }) {
  if (male == null) return `طالبات ${female}%`;
  if (female == null || male === female) return `${male}%`;
  return `طلاب ${male}% · طالبات ${female}%`;
}

export function formatTrackRates(byTrack) {
  return Object.entries(byTrack)
    .map(([track, rate]) => `${track} ${rate}%`)
    .join(' · ');
}

// نص معدل عنصر admission واحد (جامعة وحدة)
export function formatEntryRates(entry) {
  if (entry.ratesByTrack) {
    const text = formatTrackRates(entry.ratesByTrack);
    return entry.femaleOnly ? `طالبات فقط: ${text}` : text;
  }
  if (entry.femaleOnly) return `طالبات فقط: ${entry.minGpaFemale}%`;
  return formatGenderRates({ male: entry.minGpaMale, female: entry.minGpaFemale });
}

// نص ملخص المعدل للتخصص كامل (ناتج rateSummary)
export function formatRateSummary(summary) {
  if (summary.kind === 'track') {
    const text = formatTrackRates(summary.byTrack);
    return summary.femaleOnly ? `طالبات فقط: ${text}` : text;
  }
  if (summary.male == null) return `طالبات فقط: ${summary.female}%`;
  return formatGenderRates(summary);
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
