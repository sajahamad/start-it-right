import { Scale } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCompare } from '../context/CompareContext.jsx';
import { formatArabicCount } from '../utils/format.js';

function CompareBar() {
  const { selectedIds, clear } = useCompare();

  if (selectedIds.length === 0) return null;

  const countLabel = formatArabicCount(selectedIds.length, 'تخصص');

  return (
    <>
      {/* الجوال: زر دائري صغير برقم العدد بدل شريط بياخد جزء كبير من الشاشة */}
      <Link
        to="/compare"
        aria-label={`افتح المقارنة (${countLabel})`}
        className="fixed bottom-4 left-4 z-30 flex aspect-square h-14 w-14 shrink-0 items-center justify-center rounded-[9999px] bg-ink text-white shadow-lg transition hover:bg-ink/90 sm:hidden print:hidden"
      >
        <Scale className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
        <span className="absolute -top-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold ring-2 ring-white">
          {selectedIds.length}
        </span>
      </Link>

      <div className="fixed inset-x-0 bottom-4 z-30 hidden justify-center px-4 sm:flex print:hidden">
        <div className="flex w-full max-w-md items-center justify-between gap-4 rounded-xl bg-ink px-5 py-3.5 text-white shadow-lg">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-sm font-bold">
              {selectedIds.length}
            </span>
            <span className="text-sm font-bold">المقارنة النشطة</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={clear}
              aria-label="تفريغ الاختيار"
              className="text-sm text-white/70 hover:text-white"
            >
              تفريغ
            </button>
            <Link
              to="/compare"
              className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-white transition hover:bg-primary-hover"
            >
              افتح المقارنة
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

export default CompareBar;
