import { formatRatePart } from '../utils/format.js';

// عرض المعدل بحيث كل زوج (التسمية + الرقم) ما ينفصل، والسطر بينكسر بس عند "·"
function RateText({ display }) {
  return (
    <>
      {display.prefix && <span className="whitespace-nowrap">{display.prefix}: </span>}
      {display.parts.map((part, index) => (
        <span key={`${part.label}-${index}`}>
          {index > 0 && ' · '}
          <span className="whitespace-nowrap">{formatRatePart(part)}</span>
        </span>
      ))}
    </>
  );
}

export default RateText;
