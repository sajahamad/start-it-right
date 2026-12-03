// صف أزرار فلترة (الفروع، الكليات...). تحت 640px بيصير صف واحد قابل للتمرير الأفقي
// بدل ما يلتف على كذا سطر.
function FilterPills({ options, value, onChange, label, centered = false, className = '' }) {
  return (
    <div
      role="group"
      aria-label={label}
      className={`-mx-6 flex gap-2.5 overflow-x-auto px-6 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0 ${
        centered ? 'sm:justify-center' : ''
      } ${className}`}
    >
      {options.map((option) => {
        const isActive = value === option.value;
        return (
          <button
            key={option.value || 'all'}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(option.value)}
            className={`shrink-0 whitespace-nowrap rounded-full border px-4.5 py-2 font-semibold transition ${
              isActive
                ? 'border-primary bg-primary text-white'
                : 'border-border bg-white text-ink hover:border-primary'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export default FilterPills;
