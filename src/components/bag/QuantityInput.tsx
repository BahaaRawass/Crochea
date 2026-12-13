import { useState } from "react";

type QuantityInputProps = {
  name: string;
  quantity: number;
  max: number;
  onCommit: (quantity: number) => void;
};

export default function QuantityInput({ name, quantity, max, onCommit }: QuantityInputProps) {
  // Keep partial edits local so typing two digits only saves once.
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <input
      className="quantity-input"
      type="number"
      inputMode="numeric"
      aria-label={`Quantity of ${name}`}
      min={1}
      max={max}
      value={draft ?? quantity}
      onFocus={(event) => event.currentTarget.select()}
      onChange={(event) => setDraft(event.currentTarget.value)}
      onKeyDown={(event) => {
        if (event.key === "Enter") event.currentTarget.blur();
        if (event.key === "Escape") setDraft(null);
      }}
      onBlur={(event) => {
        const value = event.currentTarget.valueAsNumber;
        setDraft(null);
        if (!Number.isInteger(value)) return;
        const next = Math.min(max, Math.max(1, value));
        if (next !== quantity) onCommit(next);
      }}
    />
  );
}
