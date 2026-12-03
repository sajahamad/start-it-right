import { Building2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { entryDisplay, getMajorUniversities, majorDisplay, trackLabel } from '../utils/majors.js';
import { universitySlug } from '../utils/universities.js';
import ApproxBadge from './ApproxBadge.jsx';
import CompareToggle from './CompareToggle.jsx';
import RateText from './RateText.jsx';

// universityId (اختياري): بصفحة الجامعة بنعرض معدل هاي الجامعة بس بدل ملخص كل الجامعات
function MajorCard({ major, showCompareToggle = false, universityId }) {
  const universities = getMajorUniversities(major);
  const universityEntry = universityId
    ? major.admission.find((entry) => universitySlug(entry.university) === universityId)
    : undefined;
  const display = universityEntry ? entryDisplay(universityEntry) : majorDisplay(major);
  const isApproximate = universityEntry ? universityEntry.verified === false : false;
  const showVaries = !universityEntry && display.varies;

  return (
    <div className="relative flex h-full flex-col gap-3.5 rounded-2xl border border-border bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <Link to={`/majors/${major.id}`} className="absolute inset-0 z-0 rounded-2xl" aria-label={major.name} />

      <div className="pointer-events-none relative z-1">
        <span className="inline-flex rounded-full border border-border bg-surface px-3 py-1 text-xs font-bold text-ink">
          {trackLabel(major)}
        </span>
        <h3 className="mt-2.5 mb-1 text-xl font-bold text-ink">{major.name}</h3>
        <p className="m-0 text-sm text-muted">{major.faculty}</p>
        <p className="m-0 mt-1.5 flex items-start gap-1.5 text-xs text-muted">
          <Building2 className="mt-px h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>{universities.join(' · ')}</span>
        </p>
      </div>

      <dl className="pointer-events-none relative z-1 mt-auto grid grid-cols-2 gap-3 border-t border-border pt-3.5">
        <div>
          <dt className="mb-1 text-xs text-muted">مدة الدراسة</dt>
          <dd className="m-0 text-[15px] font-bold text-ink">{major.duration}</dd>
        </div>
        <div>
          <dt className="mb-1 text-xs text-muted">معدل القبول</dt>
          <dd className="m-0 text-[15px] font-bold text-ink">
            <RateText display={display} />
            {isApproximate && <ApproxBadge />}
          </dd>
          {showVaries && <dd className="m-0 mt-0.5 text-xs text-muted">أقل معدل، بيختلف حسب الجامعة</dd>}
        </div>
      </dl>

      {showCompareToggle && <CompareToggle majorId={major.id} majorName={major.name} />}
    </div>
  );
}

export default MajorCard;
