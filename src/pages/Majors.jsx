import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import CompareBar from '../components/CompareBar.jsx';
import FilterPills from '../components/FilterPills.jsx';
import MajorCard from '../components/MajorCard.jsx';
import Reveal from '../components/Reveal.jsx';
import SectionHeader from '../components/SectionHeader.jsx';
import majors from '../data/majors.json';
import { formatArabicCount } from '../utils/format.js';
import { filterMajors, getTracks, sortMajors } from '../utils/majors.js';
import PageMeta from '../components/PageMeta.jsx';

const URL_SYNC_DELAY_MS = 250;

const SORT_OPTIONS = [
  { value: 'gpa-desc', label: 'حسب معدل القبول (الأعلى أولاً)' },
  { value: 'gpa-asc', label: 'حسب معدل القبول (الأقل أولاً)' },
  { value: 'alpha', label: 'أبجدي (أ - ي)' },
  { value: 'duration', label: 'مدة الدراسة (الأقصر أولاً)' },
];

function Majors() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryParam = searchParams.get('q') ?? '';

  // الحقل state محلي (الكتابة السريعة ما بتضيّع حروف)، والرابط ?q= بيتحدّث بعد ما يوقف
  // المستخدم عن الكتابة. لو ?q تغيّر من برا (بحث الهيدر)، بنعبّي الحقل فيه.
  const [search, setSearch] = useState(queryParam);
  const [seenQueryParam, setSeenQueryParam] = useState(queryParam); // آخر قيمة شفناها بالرابط
  const [writtenQuery, setWrittenQuery] = useState(queryParam); // آخر قيمة كتبناها إحنا بالرابط
  if (queryParam !== seenQueryParam) {
    setSeenQueryParam(queryParam);
    // تغيير من برا (مش من كتابتنا) → بنعبّي الحقل فيه
    if (queryParam !== writtenQuery) {
      setWrittenQuery(queryParam);
      setSearch(queryParam);
    }
  }

  useEffect(() => {
    if (search === writtenQuery) return undefined;
    const timer = setTimeout(() => {
      setWrittenQuery(search);
      setSearchParams(search ? { q: search } : {}, { replace: true });
    }, URL_SYNC_DELAY_MS);
    return () => clearTimeout(timer);
  }, [search, writtenQuery, setSearchParams]);

  // الفلترة على نسخة مؤجلة من النص عشان الحقل يضل سريع والقائمة تلحقه
  const deferredSearch = useDeferredValue(search);
  const [track, setTrack] = useState('');
  const [sortKey, setSortKey] = useState('gpa-desc');

  function handleSearchChange(value) {
    setSearch(value);
  }

  const trackOptions = useMemo(
    () => [{ value: '', label: 'الكل' }, ...getTracks(majors).map((item) => ({ value: item, label: item }))],
    [],
  );
  const filtered = useMemo(() => {
    const matched = filterMajors(majors, { search: deferredSearch, track });
    return sortMajors(matched, sortKey);
  }, [deferredSearch, track, sortKey]);

  function resetFilters() {
    handleSearchChange('');
    setTrack('');
  }

  return (
    <>
      <PageMeta
        title="التخصصات الجامعية في غزة – معدلات القبول ومدة الدراسة"
        description={`تصفح ${majors.length} تخصصًا جامعيًا في جامعات غزة مع معدلات القبول ومدة الدراسة ورسوم الساعة، وفلترها حسب فرعك في التوجيهي.`}
      />
      <section className="px-6 py-16">
        <div className="mx-auto w-full max-w-6xl">
          <Reveal>
            <SectionHeader
              eyebrow="التخصصات"
              title="دور على تخصصك الجامعي"
              description="ابحث بالاسم أو فلتر حسب الفرع عشان توصل للتخصص المناسب إلك."
            />
          </Reveal>

          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <select
              aria-label="ترتيب النتائج"
              value={sortKey}
              onChange={(event) => setSortKey(event.target.value)}
              className="w-full rounded-lg border border-border bg-white px-4 py-2.5 text-sm text-ink outline-none focus:border-primary sm:w-auto"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  ترتيب النتائج: {option.label}
                </option>
              ))}
            </select>

            <input
              type="search"
              aria-label="ابحث عن تخصص"
              placeholder="دور باسم التخصص أو الكلية..."
              value={search}
              onChange={(event) => handleSearchChange(event.target.value)}
              className="w-full rounded-lg border border-border bg-white px-4.5 py-3 text-ink outline-none focus:border-primary sm:min-w-70 sm:flex-1"
            />
          </div>

          <FilterPills
            label="فلترة حسب الفرع"
            options={trackOptions}
            value={track}
            onChange={setTrack}
            className="mb-4"
          />

          <p className="mb-8 text-sm text-muted" aria-live="polite">
            المعروض: {formatArabicCount(filtered.length, 'تخصص')}
          </p>

          {filtered.length === 0 ? (
            <div className="py-10 text-center">
              <p className="mb-4 text-muted">ما في تخصصات مطابقة لبحثك، جرب كلمة أو فلاتر مختلفة.</p>
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-lg border border-border bg-white px-5 py-2.5 font-semibold text-ink hover:border-primary"
              >
                إعادة تعيين الفلاتر
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((major, index) => (
                <Reveal key={major.id} delay={Math.min(index * 60, 300)} className="h-full">
                  <MajorCard major={major} showCompareToggle />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <CompareBar />
    </>
  );
}

export default Majors;
