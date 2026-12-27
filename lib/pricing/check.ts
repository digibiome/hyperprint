import type { CatalogueEntry } from "../catalogue/types.ts";
import { parseRinggit } from "./money.ts";
import type { PriceRule } from "./types.ts";

/**
 * Find mistakes in the price data, in plain words: a product without a price, a gap in a
 * price list, a typo in an id or an amount. The tests run this on the prices the site uses.
 */
export function checkPrices(rules: PriceRule[], entries: CatalogueEntry[]): string[] {
  const problems: string[] = [];

  for (const entry of entries) {
    const count = rules.filter((r) => r.slug === entry.slug).length;
    if (count !== 1) problems.push(`${entry.slug}: ${count === 0 ? "has no prices" : "is priced more than once"}`);
  }
  for (const rule of rules) {
    const entry = entries.find((e) => e.slug === rule.slug);
    if (!entry) problems.push(`${rule.slug}: has prices but isn't in the catalogue`);
    else problems.push(...checkBase(rule, entry), ...checkExtras(rule, entry));
  }
  return problems;
}

function checkBase({ slug, base }: PriceRule, entry: CatalogueEntry): string[] {
  if (base.kind === "list") {
    const group = entry.options.find((g) => g.id === base.by);
    if (!group) return [`${slug}: the price list goes by "${base.by}", which isn't an option group`];
    if (!("choices" in entry.quantity)) return [`${slug}: a price list needs a fixed list of quantities`];

    const quantities = entry.quantity.choices;
    return [
      ...group.choices.flatMap((choice) =>
        quantities.flatMap((quantity) => {
          const total = base.totals[choice.id]?.[quantity];
          const at = `${slug}: ${choice.id} × ${quantity}`;
          return total === undefined ? [`${at} has no price`] : checkAmount(at, total);
        }),
      ),
      ...Object.entries(base.totals).flatMap(([choiceId, totals]) => {
        if (!group.choices.some((c) => c.id === choiceId))
          return [`${slug}: "${choiceId}" isn't a choice in ${base.by}`];
        return Object.keys(totals)
          .filter((quantity) => !quantities.includes(Number(quantity)))
          .map((quantity) => `${slug}: ${choiceId} has a price for ${quantity}, which isn't sold`);
      }),
    ];
  }

  const smallest = "choices" in entry.quantity ? Math.min(...entry.quantity.choices) : entry.quantity.min;
  const problems = checkAmount(`${slug}: setup`, base.setup);
  if (!(base.bands[0]?.from <= smallest)) problems.push(`${slug}: no price band covers ${smallest}`);
  base.bands.forEach((band, i) => {
    problems.push(...checkAmount(`${slug}: from ${band.from}`, band.each));
    if (i > 0 && band.from <= base.bands[i - 1].from) problems.push(`${slug}: price bands must go from small to large`);
  });
  return problems;
}

function checkExtras({ slug, extras }: PriceRule, entry: CatalogueEntry): string[] {
  return Object.entries(extras).flatMap(([groupId, choices]) => {
    const group = entry.options.find((g) => g.id === groupId);
    if (!group) return [`${slug}: extras for "${groupId}", which isn't an option group`];
    return Object.entries(choices).flatMap(([choiceId, extra]) => {
      const at = `${slug}: ${groupId} ${choiceId}`;
      if (!group.choices.some((c) => c.id === choiceId)) return [`${slug}: "${choiceId}" isn't a choice in ${groupId}`];
      return [
        ...(extra.once === undefined ? [] : checkAmount(at, extra.once)),
        ...(extra.each === undefined ? [] : checkAmount(at, extra.each)),
        ...(extra.percent === undefined || (Number.isInteger(extra.percent) && extra.percent >= 0)
          ? []
          : [`${at}: the percentage must be a whole number, 0 or more`]),
      ];
    });
  });
}

function checkAmount(at: string, text: string): string[] {
  try {
    parseRinggit(text);
    return [];
  } catch (error) {
    return [`${at}: ${(error as Error).message}`];
  }
}
