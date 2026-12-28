import { formatSen } from "@/lib/pricing/money";

/** Always in view. `sen` is undefined while a price is on its way. */
export default function OrderTotal({ sen }: { sen?: number }) {
  return (
    <p className="flex flex-wrap justify-between gap-x-4">
      {/* Placeholder: pick-up or delivery is still to be decided (DIGI-55). */}
      <span>Pick-up</span>
      <span role="status">Total: {sen === undefined ? "working it out…" : formatSen(sen)}</span>
    </p>
  );
}
