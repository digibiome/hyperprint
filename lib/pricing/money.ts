/*
 * Money is counted in whole numbers, so sums never drift by a sen.
 * Prices are worked out in hundredths of a sen, because a rate per sticker or
 * page can be less than a sen. Only what is shown and charged is in whole sen.
 */

const PER_RINGGIT = 10_000;
const PER_SEN = 100;

/** Read a price from the price data: ringgit as text, with up to 4 decimals ("12.50", "0.0550"). */
export function parseRinggit(text: string): number {
  const match = /^(\d{1,7})(?:\.(\d{1,4}))?$/.exec(text);
  if (!match) throw new Error(`"${text}" isn't a price in ringgit, like "12.50"`);
  return Number(match[1]) * PER_RINGGIT + Number((match[2] ?? "").padEnd(4, "0"));
}

/** Hundredths of a sen to whole sen, dropping the rest. */
export function toSen(amount: number): number {
  return Math.floor(amount / PER_SEN);
}

const ringgit = new Intl.NumberFormat("en-MY", { minimumFractionDigits: 2 });

/** Whole sen as text for the page, e.g. "RM 12.50". */
export function formatSen(sen: number): string {
  return `RM ${ringgit.format(sen / 100)}`;
}

const perPiece = new Intl.NumberFormat("en-MY", { minimumFractionDigits: 2, maximumFractionDigits: 3 });

/** A total shared over its pieces, to a tenth of a sen: a sticker can cost less than a sen. */
export function formatEach(totalSen: number, quantity: number): string {
  return `RM ${perPiece.format(totalSen / quantity / 100)}`;
}
