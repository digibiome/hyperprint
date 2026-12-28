"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { addLine, changeLine } from "@/lib/bag/bag";
import { bagStore } from "@/lib/bag/store";
import type { BagLine } from "@/lib/bag/types";
import { defaultSelection, parseSelection } from "@/lib/catalogue/selection";
import type { CatalogueEntry, Selection } from "@/lib/catalogue/types";
import { getQuote } from "@/lib/get-quote";
import type { QuoteResult } from "@/lib/pricing";
import { getProduct } from "@/lib/products";
import OptionField from "./option-field";
import QuantityField from "./quantity-field";
import Total from "./total";

/**
 * Common options first, advanced ones behind "More options", and the total for what's picked.
 * `initialQuote` is the price of the defaults, so the page never opens without a total.
 * With `line` it changes that bag line instead of adding a new one.
 */
export default function ConfiguratorForm({
  entry,
  initialQuote,
  line,
}: {
  entry: CatalogueEntry;
  initialQuote: QuoteResult;
  line?: BagLine;
}) {
  const router = useRouter();
  const [selection, setSelection] = useState(() => startSelection(entry, line));
  const [result, setResult] = useState<QuoteResult | "failed" | undefined>(line ? undefined : initialQuote);
  // Counts price requests, so a slow answer to an earlier pick can't replace a newer one.
  const latest = useRef(0);

  async function price(next: Selection) {
    const request = ++latest.current;
    const answer = await getQuote(entry.slug, next).catch(() => "failed" as const);
    if (request === latest.current) setResult(answer);
  }

  const isEditing = line !== undefined;
  useEffect(() => {
    if (isEditing) price(selection);
    // Only for the total the form opens with: `change` prices every pick after that.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function change(next: Selection) {
    setSelection(next);
    // The server checks again; this only saves a request while a quantity is half typed.
    const parsed = parseSelection(entry, next);
    if (!parsed.ok) {
      latest.current++;
      return setResult(parsed);
    }
    setResult(undefined);
    price(next);
  }

  function save() {
    const bag = bagStore.get();
    bagStore.set(
      line
        ? changeLine(bag, line.id, { selection })
        : addLine(bag, {
            id: crypto.randomUUID(),
            slug: entry.slug,
            name: getProduct(entry.slug)!.label.replace("\n", " "),
            selection,
            ticked: true,
          }),
    );
    router.push("/order/bag", { scroll: false });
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
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      className="grid gap-4"
    >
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
      <Total result={result} onRetry={() => change(selection)}>
        <button
          type="submit"
          disabled={typeof result !== "object" || !result.ok}
          className="border px-3 py-1 disabled:opacity-50"
        >
          {line ? "Save changes" : "Add to bag"}
        </button>
      </Total>
    </form>
  );
}

/** The line's own picks, unless one of them isn't offered any more. */
function startSelection(entry: CatalogueEntry, line?: BagLine): Selection {
  const parsed = line && parseSelection(entry, line.selection);
  return parsed?.ok ? parsed.selection : defaultSelection(entry);
}
