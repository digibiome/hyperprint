import type { OptionGroup } from "@/lib/catalogue/types";

/** One option group as a dropdown. */
export default function OptionField({
  group,
  value,
  onChange,
}: {
  group: OptionGroup;
  value: string;
  onChange: (choiceId: string) => void;
}) {
  return (
    <label className="grid gap-1">
      {group.label}
      <select name={group.id} value={value} onChange={(e) => onChange(e.target.value)}>
        {group.choices.map((choice) => (
          <option key={choice.id} value={choice.id}>
            {choice.label}
          </option>
        ))}
      </select>
    </label>
  );
}
