import { Minus, Plus } from "lucide-react";

type QuantityStepperProps = {
  value: number;
  onChange: (qty: number) => void;
  min?: number;
  max?: number;
  size?: "sm" | "md";
};

const QuantityStepper = ({ value, onChange, min = 1, max = 99, size = "md" }: QuantityStepperProps) => {
  const h = size === "sm" ? "h-8" : "h-11";
  const w = size === "sm" ? "w-8" : "w-11";
  return (
    <div className={`inline-flex items-center rounded-full border border-border bg-white ${h}`}>
      <button
        type="button"
        className={`${w} ${h} inline-flex items-center justify-center rounded-full text-foreground/70 transition hover:text-foreground disabled:opacity-30`}
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label="Decrease quantity"
      >
        <Minus size={size === "sm" ? 14 : 16} />
      </button>
      <span className={`min-w-[2ch] text-center tabular-nums ${size === "sm" ? "text-sm" : "text-base"} font-medium`} aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className={`${w} ${h} inline-flex items-center justify-center rounded-full text-foreground/70 transition hover:text-foreground disabled:opacity-30`}
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label="Increase quantity"
      >
        <Plus size={size === "sm" ? 14 : 16} />
      </button>
    </div>
  );
};

export default QuantityStepper;
