import type { CatalogueEntry, Selection } from "../catalogue/types.ts";
import { parseRinggit, toSen } from "./money.ts";
import type { Extra, PriceRule, Quote, QuoteLine } from "./types.ts";

/**
 * Work out the price of a selection that `parseSelection` accepted.
 * Each line is rounded to a whole sen and the total is their sum, so the
 * breakdown always adds up to the total shown.
 */
export function calculateQuote(entry: CatalogueEntry, rule: PriceRule, selection: Selection): Quote {
  const base = basePrice(rule, selection);
  const lines: QuoteLine[] = [{ label: "Base price", sen: toSen(base.price) }];
  if (base.setup > 0) lines.push({ label: "Setup", sen: toSen(base.setup) });

  for (const group of entry.options) {
    const choice = group.choices.find((c) => c.id === selection.options[group.id]);
    const extra = choice && rule.extras[group.id]?.[choice.id];
    if (!extra) continue;
    const sen = toSen(extraPrice(extra, base.price, selection.quantity));
    if (sen !== 0) lines.push({ label: `${group.label}: ${choice.label}`, sen });
  }

  return { slug: entry.slug, selection, lines, totalSen: lines.reduce((sum, line) => sum + line.sen, 0) };
}

/** The base price, with the setup charge apart so that percentages don't apply to it. */
function basePrice({ slug, base }: PriceRule, { options, quantity }: Selection): { price: number; setup: number } {
  if (base.kind === "list") {
    const total = base.totals[options[base.by]]?.[quantity];
    if (total === undefined) throw new Error(`${slug}: no price for ${options[base.by]} × ${quantity}`);
    return { price: parseRinggit(total), setup: 0 };
  }

  const band = base.bands.findLast((b) => quantity >= b.from);
  if (!band) throw new Error(`${slug}: no price band for ${quantity}`);
  return { price: parseRinggit(band.each) * quantity, setup: parseRinggit(base.setup) };
}

function extraPrice({ once = "0", each = "0", percent = 0 }: Extra, base: number, quantity: number): number {
  return parseRinggit(once) + parseRinggit(each) * quantity + (base * percent) / 100;
}
