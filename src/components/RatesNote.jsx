// سطر توضيحي تحت جداول المعدلات
function RatesNote({ entries }) {
  const hasApproximate = entries.some((entry) => entry.verified === false);
  return (
    <div className="mt-3 flex flex-col gap-1 text-xs text-muted">
      <p className="m-0">المعدلات تختلف بين الطلاب والطالبات.</p>
      {hasApproximate && <p className="m-0">المعدلات المعلّمة بـ "تقريبي" لسا مش مؤكدة من مصدر رسمي.</p>}
    </div>
  );
}

export default RatesNote;
