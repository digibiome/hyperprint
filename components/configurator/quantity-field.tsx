import { describeQuantity } from "@/lib/catalogue/selection";
import type { QuantityRule } from "@/lib/catalogue/types";

/**
 * A dropdown for a fixed list of quantities, a number box for a range.
 * While the box is empty or half typed, `onChange` gets NaN or a quantity that isn't allowed.
 */
export default function QuantityField({
  rule,
  value,
  onChange,
}: {
  rule: QuantityRule;
  value: number;
  onChange: (quantity: number) => void;
}) {
  if ("choices" in rule) {
    return (
      <label className="grid gap-1">
        Quantity
        <select name="quantity" value={value} onChange={(e) => onChange(Number(e.target.value))}>
          {rule.choices.map((quantity) => (
            <option key={quantity} value={quantity}>
              {quantity}
            </option>
          ))}
        </select>
      </label>
    );
  }

  return (
    <label className="grid gap-1">
      Quantity ({describeQuantity(rule)}){/* Uncontrolled, so clearing the box to type a new number works. */}
      <input
        name="quantity"
        type="number"
        required
        min={rule.min}
        max={rule.max}
        step={rule.step}
        defaultValue={value}
        onChange={(e) => onChange(e.target.valueAsNumber)}
        className="min-w-0 border px-2"
      />
    </label>
  );
}
