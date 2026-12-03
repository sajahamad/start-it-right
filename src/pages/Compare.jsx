import { Check, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import PageMeta from '../components/PageMeta.jsx';
import SectionHeader from '../components/SectionHeader.jsx';
import ApproxBadge from '../components/ApproxBadge.jsx';
import RatesNote from '../components/RatesNote.jsx';
import RateText from '../components/RateText.jsx';
import { formatEntryRates, formatFeeRange, joinArabic, withBi } from '../utils/format.js';
import { useCompare } from '../context/CompareContext.jsx';
import majors from '../data/majors.json';
import {
  durationYears,
  filterMajors,
  getFeeRange,
  getMajorById,
  getMajorUniversities,
  entryDisplay,
  entryRates,
  gpaBounds,
  majorDisplay,
  trackLabel,
} from '../utils/majors.js';

const SUGGESTION_COUNT = 6;

function CompareRow({ label, rowMajors, render }) {
  return (
    <tr>
      <th
        scope="row"
        className="sticky right-0 z-1 min-w-28 border-b border-l border-border bg-surface px-3 py-4 text-right align-top text-sm text-ink sm:min-w-35 sm:whitespace-nowrap sm:border-l-0 sm:px-4.5"
      >
        {label}
      </th>
      {rowMajors.map((major) => (
        <td key={major.id} className="min-w-44 border-b border-border px-3 py-4 text-right align-top sm:min-w-45 sm:px-4.5">
          {render(major)}
        </td>
      ))}
    </tr>
  );
}

function Compare() {
  const { selectedIds, toggleMajor, clear, setSelection, maxSelection } = useCompare();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [copyStatus, setCopyStatus] = useState('idle');
  const [isHydrated, setIsHydrated] = useState(false);

  // استيراد المقارنة من رابط مشارك (?ids=a,b,c) مرة وحدة لما تفتح الصفحة — الرابط بيغلب
  // على الاختيار المحفوظ بالمتصفح، عشان فتح رابط مشارك أو F5 يعرض نفس المقارنة.
  useEffect(() => {
    const idsParam = searchParams.get('ids');
    const idsFromUrl = idsParam ? idsParam.split(',').filter((id) => getMajorById(majors, id)) : [];
    if (idsFromUrl.length > 0) setSelection(idsFromUrl);
    setIsHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- قراءة لمرة وحدة عند فتح الصفحة بس
  }, []);

  // خلي رابط الصفحة يعكس المقارنة الحالية دايماً عشان زر "مشاركة" ينسخ رابط صحيح.
  // ما بنلمس الرابط قبل ما نقرأه أول مرة، وإلا بنمسح ?ids قبل ما يتطبق.
  useEffect(() => {
    if (!isHydrated) return;
    if (selectedIds.length === 0) {
      if (searchParams.has('ids')) setSearchParams({}, { replace: true });
      return;
    }
    setSearchParams({ ids: selectedIds.join(',') }, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedIds, isHydrated]);

  const selectedMajors = selectedIds.map((id) => getMajorById(majors, id)).filter(Boolean);
  const isFull = selectedIds.length >= maxSelection;

  const suggestions = useMemo(() => {
    const pool = query.trim() ? filterMajors(majors, { search: query }) : majors;
    return pool.filter((major) => !selectedIds.includes(major.id)).slice(0, SUGGESTION_COUNT);
  }, [query, selectedIds]);

  // كل التخصصات اللي عندها أعلى قيمة (ممكن أكتر من واحد لو متساويين)
  function idsWithBest(list, valueOf, pickLowest = false) {
    if (list.length < 2) return [];
    const values = list.map(valueOf);
    const best = pickLowest ? Math.min(...values) : Math.max(...values);
    return list.filter((_, index) => values[index] === best).map((major) => major.id);
  }

  const bestGpaIds = idsWithBest(selectedMajors, (major) => gpaBounds(major).max);
  const shortestDurationIds = idsWithBest(selectedMajors, durationYears, true);
  const feeEntries = selectedMajors
    .map((m) => ({ id: m.id, range: getFeeRange(m) }))
    .filter((entry) => entry.range);
  const cheapestFeeId =
    feeEntries.length > 1
      ? feeEntries.reduce((best, entry) => (entry.range.min < best.range.min ? entry : best)).id
      : null;

  const summaryLines = [];
  if (bestGpaIds.length > 0) {
    const parts = bestGpaIds.map((id) => {
      const major = getMajorById(majors, id);
      // كل الجامعات اللي فيها أعلى معدل لهاد التخصص، مع رقمي الطلاب والطالبات
      const top = Math.max(...major.admission.flatMap(entryRates));
      const topEntries = major.admission.filter((entry) => Math.max(...entryRates(entry)) === top);
      const rateTexts = [...new Set(topEntries.map(formatEntryRates))];
      const universities = withBi(topEntries.map((entry) => entry.university));
      return rateTexts.length === 1
        ? `${major.name} (${rateTexts[0]} ${universities})`
        : `${major.name} (${topEntries.map((entry) => `${formatEntryRates(entry)} ${withBi(entry.university)}`).join('، ')})`;
    });
    summaryLines.push(`أعلى معدل قبول مطلوب بين المقارنة: ${parts.join('، ')}.`);
  }
  if (shortestDurationIds.length > 0) {
    const shortest = shortestDurationIds.map((id) => getMajorById(majors, id));
    summaryLines.push(
      `أقصر مدة دراسة: ${joinArabic(shortest.map((major) => major.name))} (${shortest[0].duration}).`,
    );
  }
  if (cheapestFeeId) {
    const major = getMajorById(majors, cheapestFeeId);
    summaryLines.push(`أقل رسوم ساعة معلنة: ${major.name} (${formatFeeRange(getFeeRange(major))}).`);
  }

  function handleShare() {
    navigator.clipboard
      .writeText(window.location.href)
      .then(() => {
        setCopyStatus('copied');
        setTimeout(() => setCopyStatus('idle'), 2000);
      })
      .catch(() => setCopyStatus('error'));
  }

  return (
    <section className="px-6 py-16">
      <PageMeta
        title="قارن بين التخصصات الجامعية"
        description="قارن لغاية 3 تخصصات جامعية جنب بعض: معدل القبول، مدة الدراسة، الجامعات، رسوم الساعة، وفرص العمل."
      />
      <div className="mx-auto w-full max-w-6xl">
        <SectionHeader
          eyebrow="قارن بين تخصصات"
          title={`اختار لغاية ${maxSelection} تخصصات وشوفهم جنب بعض`}
          description="بيساعدك تقرر أسرع لما تشوف الفروقات الأساسية بجدول واحد."
        />

        {selectedMajors.length > 0 && (
          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {selectedMajors.map((major) => {
              return (
                <div key={major.id} className="relative rounded-2xl border border-border bg-white p-5 shadow-sm">
                  <button
                    type="button"
                    onClick={() => toggleMajor(major.id)}
                    aria-label={`إزالة ${major.name} من المقارنة`}
                    className="absolute left-4 top-4 flex h-6 w-6 items-center justify-center rounded-full text-muted hover:bg-surface hover:text-ink"
                  >
                    <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                  <span className="inline-flex rounded-full border border-border bg-surface px-3 py-1 text-xs font-bold text-ink">
                    {trackLabel(major)}
                  </span>
                  <h3 className="mt-2.5 mb-1 pl-8 text-lg font-bold text-ink">{major.name}</h3>
                  <p className="m-0 text-sm text-muted">{major.faculty}</p>
                  <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-sm">
                    <span className="text-muted">{major.duration}</span>
                    <span className="text-left font-bold text-primary">
                      <RateText display={majorDisplay(major)} />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="mb-10 rounded-2xl border border-border bg-white p-5 print:hidden">
          <label htmlFor="compare-add" className="mb-2 block text-sm font-bold text-ink">
            {isFull
              ? `وصلت للحد الأقصى (${maxSelection} تخصصات) — احذف واحد عشان تضيف غيره`
              : 'أضف تخصص للمقارنة'}
          </label>
          <input
            id="compare-add"
            type="search"
            disabled={isFull}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="دور باسم التخصص أو الكلية..."
            className="w-full rounded-lg border border-border px-4 py-2.5 text-ink outline-none focus:border-primary disabled:bg-surface disabled:text-muted"
          />
          {!isFull && suggestions.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {suggestions.map((major) => (
                <button
                  key={major.id}
                  type="button"
                  onClick={() => {
                    toggleMajor(major.id);
                    setQuery('');
                  }}
                  className="rounded-full border border-border bg-white px-3.5 py-1.5 text-sm text-ink transition hover:border-primary"
                >
                  + {major.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {selectedMajors.length === 0 ? (
          <div className="py-10 text-center">
            <p className="mb-4 text-muted">اختار تخصص أو أكتر من فوق عشان تبدأ المقارنة.</p>
            <Link to="/majors" className="font-bold text-primary hover:underline">
              تصفح التخصصات لاختيار ما تريد مقارنته ←
            </Link>
          </div>
        ) : (
          <>
            {selectedMajors.length > 1 && (
              <p className="mb-2 text-xs text-muted sm:hidden">← اسحب الجدول لتشوف باقي التخصصات</p>
            )}
            <div className="overflow-x-auto rounded-2xl border border-border">
              <table className="w-full border-collapse bg-white sm:min-w-160">
                <caption className="sr-only">
                  مقارنة بين {selectedMajors.map((major) => major.name).join('، ')}
                </caption>
                <tbody>
                  <CompareRow
                    label="التخصص"
                    rowMajors={selectedMajors}
                    render={(major) => (
                      <Link to={`/majors/${major.id}`} className="font-bold text-primary hover:underline">
                        {major.name}
                      </Link>
                    )}
                  />
                  <CompareRow label="الفرع" rowMajors={selectedMajors} render={(major) => trackLabel(major)} />
                  <CompareRow
                    label="مدة الدراسة"
                    rowMajors={selectedMajors}
                    render={(major) => (
                      <span className={shortestDurationIds.includes(major.id) ? 'font-bold text-primary' : ''}>
                        {major.duration}
                      </span>
                    )}
                  />
                  <CompareRow
                    label="معدل القبول"
                    rowMajors={selectedMajors}
                    render={(major) => (
                      <ul className={`flex flex-col gap-1.5 text-sm ${bestGpaIds.includes(major.id) ? 'font-bold text-primary' : ''}`}>
                        {major.admission.map((entry) => (
                          <li key={entry.university}>
                            <span className="block text-xs font-normal text-muted">{entry.university}</span>
                            <RateText display={entryDisplay(entry)} />
                            {entry.verified === false && <ApproxBadge />}
                          </li>
                        ))}
                      </ul>
                    )}
                  />
                  <CompareRow
                    label="أبرز الجامعات التي تطرحه"
                    rowMajors={selectedMajors}
                    render={(major) => (
                      <ul className="flex flex-col gap-1 text-sm">
                        {getMajorUniversities(major).map((university) => (
                          <li key={university}>{university}</li>
                        ))}
                      </ul>
                    )}
                  />
                  <CompareRow
                    label="رسوم الساعة الدراسية"
                    rowMajors={selectedMajors}
                    render={(major) => (
                      <ul className={`flex flex-col gap-1 text-sm ${major.id === cheapestFeeId ? 'font-bold text-primary' : ''}`}>
                        {major.admission.map((entry) => (
                          <li key={entry.university}>
                            <span className="text-muted">{entry.university}:</span>{' '}
                            {entry.feePerCreditHour != null ? (
                              `${entry.feePerCreditHour} دينار`
                            ) : (
                              <span className="font-normal text-muted">غير متوفر</span>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  />
                  <CompareRow
                    label="أبرز المسميات ومجالات العمل"
                    rowMajors={selectedMajors}
                    render={(major) => (
                      <ul className="flex flex-col gap-1.5 text-sm">
                        {major.careers.map((career) => (
                          <li key={career}>{career}</li>
                        ))}
                      </ul>
                    )}
                  />
                </tbody>
              </table>
            </div>
            <RatesNote entries={selectedMajors.flatMap((major) => major.admission)} />

            {summaryLines.length > 0 && (
              <div className="mt-6 rounded-2xl border border-border bg-surface p-5">
                <h3 className="mb-2 text-sm font-bold text-ink">ملخص المقارنة</h3>
                <ul className="flex flex-col gap-1 text-sm text-muted">
                  {summaryLines.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
                <p className="m-0 mt-2 text-xs text-muted">مبني على الأرقام المعروضة فوق بس، مش توصية شخصية.</p>
              </div>
            )}

            <div className="mt-8 flex flex-wrap items-center justify-end gap-3 rounded-2xl border border-border bg-white p-5 print:hidden">
              <button type="button" onClick={clear} className="text-sm text-muted hover:text-ink">
                إعادة ضبط الخيارات
              </button>
              <button
                type="button"
                onClick={handleShare}
                className="flex items-center gap-1.5 rounded-lg border border-border px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-primary"
              >
                {copyStatus === 'copied' ? (
                  <>
                    <Check className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />
                    تم نسخ الرابط
                  </>
                ) : (
                  'مشاركة رابط المقارنة'
                )}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-white transition hover:bg-primary-hover"
              >
                تحميل المقارنة PDF
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export default Compare;
