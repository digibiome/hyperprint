"use client";

import { useRef, useState } from "react";
import { defaultSelection, parseSelection } from "@/lib/catalogue/selection";
import type { CatalogueEntry, Selection } from "@/lib/catalogue/types";
import { getQuote } from "@/lib/get-quote";
import type { QuoteResult } from "@/lib/pricing";
import OptionField from "./option-field";
import QuantityField from "./quantity-field";
import Total from "./total";

/**
 * Common options first, advanced ones behind "More options", and the total for what's picked.
 * `initialQuote` is the price of the defaults, so the page never opens without a total.
 */
export default function ConfiguratorForm({
  entry,
  initialQuote,
}: {
  entry: CatalogueEntry;
  initialQuote: QuoteResult;
}) {
  const [selection, setSelection] = useState(() => defaultSelection(entry));
  const [result, setResult] = useState<QuoteResult | "failed" | undefined>(initialQuote);
  // Counts price requests, so a slow answer to an earlier pick can't replace a newer one.
  const latest = useRef(0);

  async function change(next: Selection) {
    setSelection(next);
    const request = ++latest.current;
    // The server checks again; this only saves a request while a quantity is half typed.
    const parsed = parseSelection(entry, next);
    if (!parsed.ok) return setResult(parsed);

    setResult(undefined);
    const answer = await getQuote(entry.slug, next).catch(() => "failed" as const);
    if (request === latest.current) setResult(answer);
  }

  const common = entry.options.filter((group) => !group.advanced);
  const advanced = entry.options.filter((group) => group.advanced);

  const field = (group: CatalogueEntry["options"][number]) => (
    <OptionField
      key={group.id}
      group={group}
      value={selection.options[group.id]}
      onChange={(id) => change({ ...selection, options: { ...selection.options, [group.id]: id } })}
    />
  );

  return (
    <form onSubmit={(e) => e.preventDefault()} className="grid gap-4">
      {common.map(field)}
      <QuantityField
        rule={entry.quantity}
        value={selection.quantity}
        onChange={(quantity) => change({ ...selection, quantity })}
      />
      {advanced.length > 0 && (
        <details>
          <summary>More options</summary>
          <div className="grid gap-4">{advanced.map(field)}</div>
        </details>
      )}
      <Total result={result} onRetry={() => change(selection)} />
    </form>
  );
}
