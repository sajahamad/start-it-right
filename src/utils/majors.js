import { matchesQuery } from './normalizeArabic.js';

// ترتيب ثابت لفلاتر الفروع. "جميع الفروع" مش فلتر لحاله — التخصصات اللي عليها
// allBranches: true بتظهر تحت أي فرع.
export const TRACKS = ['علمي', 'أدبي', 'صناعي', 'زراعي', 'شرعي'];
export const ALL_BRANCHES_LABEL = 'جميع الفروع';

// كل عنصر admission إما فيه معدلين حسب الجنس (minGpaMale / minGpaFemale)، أو
// ratesByTrack لما المعدل بيختلف حسب الفرع ونفسه للطلاب والطالبات.
// femaleOnly: التخصص للطالبات بس. verified: false = معدل لسا مش مؤكد.

export function entryRates(entry) {
  if (entry.ratesByTrack) return Object.values(entry.ratesByTrack);
  return entry.femaleOnly ? [entry.minGpaFemale] : [entry.minGpaMale, entry.minGpaFemale];
}

// أقل وأعلى رقم بكل معدلات التخصص (طلاب وطالبات وكل الفروع وكل الجامعات)
export function gpaBounds(major) {
  const rates = major.admission.flatMap(entryRates);
  return { min: Math.min(...rates), max: Math.max(...rates) };
}

// ملخص للبطاقة: أقل معدل للطلاب وأقل معدل للطالبات بين كل الجامعات.
// لو كل الجامعات معدلها حسب الفرع بنرجع byTrack بدل الطلاب/الطالبات.
export function rateSummary(major) {
  const entries = major.admission;
  const varies = new Set(entries.map((entry) => JSON.stringify(entryRates(entry)))).size > 1;
  const approximate = entries.some((entry) => entry.verified === false);

  if (entries.every((entry) => entry.ratesByTrack)) {
    const byTrack = {};
    for (const entry of entries) {
      for (const [track, rate] of Object.entries(entry.ratesByTrack)) {
        byTrack[track] = Math.min(byTrack[track] ?? Number.POSITIVE_INFINITY, rate);
      }
    }
    return { kind: 'track', byTrack, femaleOnly: entries.every((entry) => entry.femaleOnly), varies, approximate };
  }

  let male = null;
  let female = null;
  for (const entry of entries) {
    const trackMin = entry.ratesByTrack ? Math.min(...Object.values(entry.ratesByTrack)) : null;
    const entryMale = entry.femaleOnly ? null : (trackMin ?? entry.minGpaMale);
    const entryFemale = trackMin ?? entry.minGpaFemale;
    if (entryMale != null) male = male == null ? entryMale : Math.min(male, entryMale);
    if (entryFemale != null) female = female == null ? entryFemale : Math.min(female, entryFemale);
  }
  return { kind: 'gender', male, female, varies, approximate };
}

export function getMajorById(majors, id) {
  return majors.find((major) => major.id === id);
}

export function getRelatedMajors(majors, major) {
  return major.relatedMajors
    .map((id) => getMajorById(majors, id))
    .filter(Boolean);
}

export function majorHasTrack(major, track) {
  return major.allBranches || major.track.includes(track);
}

export function getTracks(majors) {
  return TRACKS.filter((track) => majors.some((major) => majorHasTrack(major, track)));
}

export function trackLabel(major) {
  return major.allBranches ? ALL_BRANCHES_LABEL : major.track.join(' / ');
}

export function filterMajors(majors, { search = '', track = '' } = {}) {
  return majors.filter((major) => {
    const matchesSearch = matchesQuery(search, major.name, major.faculty, major.nameEn);
    const matchesTrack = !track || majorHasTrack(major, track);
    return matchesSearch && matchesTrack;
  });
}

export function durationYears(major) {
  return major.durationYears ?? Number.POSITIVE_INFINITY;
}

export function getFeeRange(major) {
  const fees = major.admission.map((entry) => entry.feePerCreditHour).filter((fee) => fee != null);
  if (fees.length === 0) return null;
  return { min: Math.min(...fees), max: Math.max(...fees) };
}

export function getMajorUniversities(major) {
  return [...new Set(major.admission.map((entry) => entry.university))];
}

// ترتيب المعدل: المفتاح الأساسي هو أعلى رقم بين معدلات التخصص (طلاب أو طالبات)،
// ولو تساووا بنرتب حسب أقل رقم بنفس الاتجاه، وبعدين أبجدياً عشان الترتيب يضل ثابت.
function compareByGpa(a, b, direction) {
  const gpaA = gpaBounds(a);
  const gpaB = gpaBounds(b);
  return (
    direction * (gpaA.max - gpaB.max) ||
    direction * (gpaA.min - gpaB.min) ||
    a.name.localeCompare(b.name, 'ar')
  );
}

export function sortMajors(majors, sortKey = 'gpa-desc') {
  const sorted = [...majors];
  switch (sortKey) {
    case 'gpa-desc':
      return sorted.sort((a, b) => compareByGpa(a, b, -1));
    case 'gpa-asc':
      return sorted.sort((a, b) => compareByGpa(a, b, 1));
    case 'alpha':
      return sorted.sort((a, b) => a.name.localeCompare(b.name, 'ar'));
    case 'duration':
      return sorted.sort(
        (a, b) => durationYears(a) - durationYears(b) || a.name.localeCompare(b.name, 'ar'),
      );
    default:
      return sorted;
  }
}
