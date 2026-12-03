import { Check, Plus } from 'lucide-react';
import { useCompare } from '../context/CompareContext.jsx';

function CompareToggle({ majorId, majorName, idleLabel = 'قارن', className = '' }) {
  const { selectedIds, toggleMajor, maxSelection } = useCompare();
  const isSelected = selectedIds.includes(majorId);
  const isDisabled = !isSelected && selectedIds.length >= maxSelection;

  return (
    <button
      type="button"
      disabled={isDisabled}
      aria-pressed={isSelected}
      title={isDisabled ? `وصلت للحد الأقصى (${maxSelection} تخصصات)` : undefined}
      onClick={(event) => {
        event.preventDefault();
        toggleMajor(majorId);
      }}
      className={`relative z-1 flex items-center justify-center gap-1.5 rounded-full border px-4 py-2 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-40 ${
        isSelected ? 'border-primary bg-primary text-white' : 'border-border bg-white text-ink hover:border-primary'
      } ${className}`}
    >
      {isSelected ? (
        <>
          <Check className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />
          تم الاختيار
          <span className="sr-only"> ({majorName})</span>
        </>
      ) : (
        <>
          <Plus className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />
          {idleLabel}
          <span className="sr-only"> ({majorName})</span>
        </>
      )}
    </button>
  );
}

export default CompareToggle;
