import { getCatalogueEntry } from "../catalogue/index.ts";
import { parseSelection } from "../catalogue/selection.ts";
import { calculateQuote } from "./calculate.ts";
import { DEMO_PRICES } from "./demo.ts";
import type { PriceRule, Quote } from "./types.ts";

/** Swap the demo prices for the real ones here once DIGI-54 settles them. */
export const PRICES: PriceRule[] = DEMO_PRICES;

export type QuoteResult = { ok: true; quote: Quote } | { ok: false; problems: string[] };

/** Check a selection from the browser and work out its price. Never trusts a price that was sent along. */
export function quoteFor(slug: string, input: unknown): QuoteResult {
  const entry = getCatalogueEntry(slug);
  const rule = PRICES.find((r) => r.slug === slug);
  if (!entry || !rule) return { ok: false, problems: ["This product can't be ordered online"] };

  const parsed = parseSelection(entry, input);
  if (!parsed.ok) return parsed;
  return { ok: true, quote: calculateQuote(entry, rule, parsed.selection) };
}
