// شارة "تقريبي" لمعدل لسا مش مؤكد من مصدر رسمي (admission[].verified === false)
function ApproxBadge() {
  return (
    <span
      title="هاد المعدل لسا مش مؤكد من مصدر رسمي"
      className="mr-1.5 inline-flex rounded-full border border-border bg-surface px-2 py-0.5 align-middle text-[11px] font-bold text-muted"
    >
      تقريبي
    </span>
  );
}

export default ApproxBadge;
