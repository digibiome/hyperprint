import type { Specs } from "@/lib/catalogue/types";

const LABELS: Record<keyof Specs, string> = {
  function: "Good for",
  safeArea: "Safe area",
  bleed: "Bleed",
  artwork: "Artwork",
  leadTime: "Lead time",
};

/** The product facts that aren't options. */
export default function SpecList({ specs }: { specs: Specs }) {
  return (
    <dl>
      {(Object.keys(LABELS) as (keyof Specs)[]).map((key) => (
        <div key={key} className="grid grid-flow-col justify-start gap-2">
          <dt>{LABELS[key]}</dt>
          <dd>{specs[key]}</dd>
        </div>
      ))}
    </dl>
  );
}
