import type { CatalogueEntry, Selection } from "../catalogue/types.ts";
import { parseRinggit, toSen } from "./money.ts";
import type { BasePrice, Extra, PriceRule, Quote, QuoteLine } from "./types.ts";

/**
 * Work out the price of a selection that `parseSelection` accepted.
 * Lines drop anything under a sen and the total is rounded up, with the difference
 * on a line of its own, so the breakdown always adds up to the total shown.
 */
export function calculateQuote(entry: CatalogueEntry, rule: PriceRule, selection: Selection): Quote {
  const jobFee = parseRinggit(rule.jobFee);
  const base = basePrice(rule, selection, jobFee);
  const amounts = [
    { label: "Base price", amount: base },
    { label: "Job fee", amount: jobFee },
  ];
  for (const group of entry.options) {
    const choice = group.choices.find((c) => c.id === selection.options[group.id]);
    const extra = choice && rule.extras[group.id]?.[choice.id];
    if (extra) {
      const amount = extraPrice(extra, base, selection.quantity);
      amounts.push({ label: `${group.label}: ${choice.label}`, amount });
    }
  }

  const step = parseRinggit(rule.roundUpTo);
  const exact = amounts.reduce((sum, { amount }) => sum + amount, 0);
  const totalSen = toSen(Math.ceil(exact / step) * step);

  const lines: QuoteLine[] = amounts.map(({ label, amount }) => ({ label, sen: toSen(amount) }));
  lines.push({ label: "Rounding", sen: totalSen - lines.reduce((sum, line) => sum + line.sen, 0) });
  return { slug: entry.slug, selection, lines: lines.filter((line) => line.sen !== 0), totalSen };
}

/** The price of the pieces themselves, without the job fee, so percentages don't apply to the fee. */
function basePrice({ slug, base }: PriceRule, { options, quantity }: Selection, jobFee: number): number {
  if (base.kind === "list") {
    const row = base.by === undefined ? "all" : options[base.by];
    const total = base.totals[row]?.[quantity];
    if (total === undefined) throw new Error(`${slug}: no price for ${row} × ${quantity}`);
    return parseRinggit(total) - jobFee;
  }

  const perPiece = base.units ? base.units.count[options[base.units.by]] : 1;
  if (perPiece === undefined) throw new Error(`${slug}: no units for ${options[base.units!.by]}`);
  return parseRinggit(base.perPiece ?? "0") * quantity + bandedPrice(base.bands, perPiece * quantity);
}

/** Each band's rate, for only the units between its own step and the next. */
function bandedPrice(bands: Extract<BasePrice, { kind: "rate" }>["bands"], units: number): number {
  const price = bands.reduce((sum, { above, rate }, i) => {
    const top = Math.min(units, bands[i + 1]?.above ?? units);
    return sum + Math.max(0, top - above) * parseRinggit(rate);
  }, 0);
  return Math.round(price);
}

function extraPrice({ once = "0", each = "0", percent = 0 }: Extra, base: number, quantity: number): number {
  return parseRinggit(once) + parseRinggit(each) * quantity + Math.round((base * percent) / 100);
}
