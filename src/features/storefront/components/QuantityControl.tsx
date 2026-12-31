"use client";

interface Props {
  quantity: number;
  unit: string;
  onDecrease: () => void;
  onIncrease: () => void;
  disabled?: boolean;
}

export default function QuantityControl({
  quantity,
  unit,
  onDecrease,
  onIncrease,
  disabled = false,
}: Props) {
  return (
    <div className="quantity-control">
      <button
        type="button"
        onClick={onDecrease}
        disabled={disabled}
        aria-label="Decrease quantity"
      >
        −
      </button>

      <span>
        {quantity} {unit}
      </span>

      <button
        type="button"
        onClick={onIncrease}
        disabled={disabled}
        aria-label="Increase quantity"
      >
        +
      </button>
    </div>
  );
}