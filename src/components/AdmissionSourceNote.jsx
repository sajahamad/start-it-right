// سطر "المصدر · آخر تحديث" تحت جدول القبول. القيم بتيجي من admission[].source/updatedAt
// (بتتعبّى بـ scripts/build_majors.py → ADMISSION_SOURCES). لو أي جامعة ناقصها مصدر،
// بنعرض تنبيه إنه المعلومات تقريبية.
function AdmissionSourceNote({ admission }) {
  const withSource = admission.filter((entry) => entry.source);
  const hasMissing = withSource.length < admission.length;

  return (
    <div className="mt-3 flex flex-col gap-1 text-xs text-muted">
      {withSource.map((entry) => (
        <p key={entry.university} className="m-0">
          {admission.length > 1 && <span className="font-bold">{entry.university}: </span>}
          المصدر:{' '}
          <a
            href={entry.source}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline-offset-2 hover:underline"
          >
            إعلان القبول الرسمي
          </a>
          {entry.updatedAt && <> · آخر تحديث: {entry.updatedAt}</>}
        </p>
      ))}
      {hasMissing && (
        <p className="m-0">المعلومات تقريبية — تأكد من دليل القبول الرسمي للجامعة.</p>
      )}
    </div>
  );
}

export default AdmissionSourceNote;
