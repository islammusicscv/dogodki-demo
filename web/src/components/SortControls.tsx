export type SortKey = 'date' | 'price' | 'seats';

const LABELS: Record<SortKey, string> = {
  date: 'Datum',
  price: 'Cena',
  seats: 'Prosta mesta',
};

// SortControls OWNS no state. It shows the value it gets and reports clicks
// upwards through a callback prop. The parent decides what happens.
interface SortControlsProps {
  value: SortKey;
  onChange: (key: SortKey) => void;
}

export function SortControls({ value, onChange }: SortControlsProps) {
  return (
    <div className="sort" role="group" aria-label="Razvrsti">
      <span className="muted">Razvrsti:</span>
      {(Object.keys(LABELS) as SortKey[]).map((key) => (
        <button
          key={key}
          type="button"
          aria-pressed={key === value}
          onClick={() => onChange(key)}
        >
          {LABELS[key]}
        </button>
      ))}
    </div>
  );
}
