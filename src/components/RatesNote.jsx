import { hasGenderDifference } from '../utils/majors.js';

// سطر توضيحي تحت جداول المعدلات.
// "المعدلات تختلف بين الطلاب والطالبات" بيظهر بس لو في جامعة وحدة على الأقل معدل
// الطلاب فيها غير معدل الطالبات — وأبداً مش لتخصص للطالبات فقط.
function RatesNote({ entries }) {
  const showGenderNote = hasGenderDifference(entries);
  const hasApproximate = entries.some((entry) => entry.verified === false);
  if (!showGenderNote && !hasApproximate) return null;

  return (
    <div className="mt-3 flex flex-col gap-1 text-xs text-muted">
      {showGenderNote && <p className="m-0">المعدلات تختلف بين الطلاب والطالبات.</p>}
      {hasApproximate && <p className="m-0">المعدلات المعلّمة بـ "تقريبي" لسا مش مؤكدة من مصدر رسمي.</p>}
    </div>
  );
}

export default RatesNote;
