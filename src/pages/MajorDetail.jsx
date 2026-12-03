import { Link, useParams } from 'react-router-dom';
import AdmissionSourceNote from '../components/AdmissionSourceNote.jsx';
import ApproxBadge from '../components/ApproxBadge.jsx';
import Button from '../components/Button.jsx';
import CompareBar from '../components/CompareBar.jsx';
import CompareToggle from '../components/CompareToggle.jsx';
import MajorCard from '../components/MajorCard.jsx';
import RatesNote from '../components/RatesNote.jsx';
import majors from '../data/majors.json';
import RateText from '../components/RateText.jsx';
import { formatMajorRates } from '../utils/format.js';
import { getMajorById, getMajorUniversities, entryDisplay, getRelatedMajors, trackLabel } from '../utils/majors.js';
import { universitySlug } from '../utils/universities.js';
import PageMeta from '../components/PageMeta.jsx';

const TH_CLASS = 'border-b border-border bg-surface px-4 py-3.5 text-right text-xs text-ink';
const TD_CLASS = 'border-b border-border px-4 py-3.5 text-right text-[15px]';

// خانتي "الطلاب" و"الطالبات" لعنصر admission واحد
function RateCells({ entry }) {
  if (entry.ratesByTrack) {
    return (
      <td colSpan={2} className={TD_CLASS}>
        <RateText display={{ prefix: '', parts: entryDisplay(entry).parts }} />
        <span className="mr-1.5 text-xs text-muted">
          {entry.femaleOnly ? '(للطالبات فقط، حسب الفرع)' : '(حسب الفرع)'}
        </span>
      </td>
    );
  }
  return (
    <>
      <td className={TD_CLASS}>
        {entry.femaleOnly ? <span className="text-muted">للطالبات فقط</span> : `${entry.minGpaMale}%`}
      </td>
      <td className={TD_CLASS}>{entry.minGpaFemale}%</td>
    </>
  );
}

function MajorDetail() {
  const { id } = useParams();
  const major = getMajorById(majors, id);

  if (!major) {
    return (
      <section className="px-6 py-16">
        <PageMeta title="التخصص غير موجود" noIndex />
        <div className="mx-auto w-full max-w-6xl py-10 text-center">
          <h2 className="mb-3 text-3xl font-bold text-ink">ما لقينا هاد التخصص</h2>
          <p className="mb-6 text-muted">يمكن الرابط غلط أو التخصص انحذف.</p>
          <Button to="/majors">ارجع لكل التخصصات</Button>
        </div>
      </section>
    );
  }

  const related = getRelatedMajors(majors, major);
  const metaDescription = `معدل القبول في ${major.name}: ${formatMajorRates(major)} في ${getMajorUniversities(major).join(' و')}. مدة الدراسة ${major.duration}، المهارات المطلوبة وفرص العمل بعد التخرج.`;

  return (
    <>
      <PageMeta title={`${major.name} – معدلات القبول ومدة الدراسة`} description={metaDescription} />
      <section className="bg-ink pb-12 pt-10 text-white">
        <div className="mx-auto w-full max-w-6xl px-6">
          <Link to="/majors" className="mb-4 inline-block text-sm text-white/70 hover:text-white">
            ← كل التخصصات
          </Link>
          <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-bold text-white">
            {trackLabel(major)}
          </span>
          <h1 className="mt-3 mb-1.5 text-3xl font-extrabold text-white md:text-4xl">
            {major.name}
          </h1>
          <p className="m-0 text-white/75">
            {major.faculty} · مدة الدراسة {major.duration}
          </p>
          <CompareToggle
            majorId={major.id}
            majorName={major.name}
            idleLabel="أضف للمقارنة"
            className="mt-5 inline-flex"
          />
        </div>
      </section>

      <section className="px-6 py-16">
        <div className="mx-auto w-full max-w-6xl">
          {major.description && (
            <div className="mb-10">
              <h2 className="mb-2 text-2xl font-bold text-ink">شو يعني هاد التخصص؟</h2>
              <p className="m-0 max-w-3xl text-[17px] leading-relaxed text-ink">{major.description}</p>
            </div>
          )}

          <div className="mb-10">
            <h2 className="mb-2 text-2xl font-bold text-ink">معدلات القبول حسب الجامعة</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse overflow-hidden rounded-2xl border border-border bg-white">
                <caption className="sr-only">معدلات القبول ورسوم الساعة لتخصص {major.name} حسب الجامعة</caption>
                <thead>
                  <tr>
                    <th scope="col" className={TH_CLASS}>الجامعة</th>
                    <th scope="col" className={TH_CLASS}>السنة</th>
                    <th scope="col" className={TH_CLASS}>الطلاب</th>
                    <th scope="col" className={TH_CLASS}>الطالبات</th>
                    <th scope="col" className={TH_CLASS}>رسوم الساعة</th>
                  </tr>
                </thead>
                <tbody>
                  {major.admission.map((entry) => (
                    <tr key={`${entry.university}-${entry.year}`} className="last:[&>*]:border-b-0">
                      <th scope="row" className="border-b border-border px-4 py-3.5 text-right text-[15px] font-normal">
                        <Link
                          to={`/universities/${universitySlug(entry.university)}`}
                          className="font-bold text-primary hover:underline"
                        >
                          {entry.university}
                        </Link>
                        {entry.verified === false && <ApproxBadge />}
                      </th>
                      <td className="border-b border-border px-4 py-3.5 text-[15px]">
                        {entry.year}
                      </td>
                      <RateCells entry={entry} />
                      <td className="border-b border-border px-4 py-3.5 text-[15px]">
                        {entry.feePerCreditHour ? `${entry.feePerCreditHour} دينار` : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <RatesNote entries={major.admission} />
            <AdmissionSourceNote admission={major.admission} />
          </div>

          <div className="mb-10 grid grid-cols-1 gap-8 sm:grid-cols-2">
            <div>
              <h2 className="mb-2 text-2xl font-bold text-ink">المهارات المطلوبة</h2>
              <ul className="mt-4 flex flex-col gap-2.5">
                {major.skillsNeeded.map((skill) => (
                  <li key={skill} className="relative pr-5.5 text-[15px] before:absolute before:right-0 before:top-2 before:h-2 before:w-2 before:rounded-full before:bg-ink">
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="mb-2 text-2xl font-bold text-ink">ابدأ تتعلمها من هلق</h2>
              <ul className="mt-4 flex flex-col gap-2.5">
                {major.skillsToLearnNow.map((skill) => (
                  <li key={skill} className="relative pr-5.5 text-[15px] before:absolute before:right-0 before:top-2 before:h-2 before:w-2 before:rounded-full before:bg-primary">
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div>
            <h2 className="mb-2 text-2xl font-bold text-ink">فرص العمل بعد التخرج</h2>
            <ul className="mt-4 flex flex-wrap gap-2.5">
              {major.careers.map((career) => (
                <li
                  key={career}
                  className="rounded-full border border-border bg-surface px-4 py-2 text-sm text-ink"
                >
                  {career}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {related.length > 0 && (
          <div className="mx-auto mt-10 w-full max-w-6xl">
            <h2 className="mb-2 text-2xl font-bold text-ink">تخصصات قريبة</h2>
            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((relatedMajor) => (
                <MajorCard key={relatedMajor.id} major={relatedMajor} />
              ))}
            </div>
          </div>
        )}
      </section>

      <CompareBar />
    </>
  );
}

export default MajorDetail;
