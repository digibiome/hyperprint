/** Ticks or unticks every line. Shows a dash while only some are ticked. */
export default function TickAll({
  ticked,
  of,
  onChange,
}: {
  ticked: number;
  of: number;
  onChange: (ticked: boolean) => void;
}) {
  return (
    <input
      type="checkbox"
      aria-label="Check out everything"
      disabled={of === 0}
      checked={of > 0 && ticked === of}
      ref={(input) => {
        if (input) input.indeterminate = ticked > 0 && ticked < of;
      }}
      onChange={(e) => onChange(e.target.checked)}
    />
  );
}
