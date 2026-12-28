import type { CatalogueEntry } from "../catalogue/types.ts";
import { parseRinggit } from "./money.ts";
import type { BasePrice, PriceRule, Units } from "./types.ts";

type Kind<K extends BasePrice["kind"]> = Extract<BasePrice, { kind: K }>;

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

function checkBase(rule: PriceRule, entry: CatalogueEntry): string[] {
  const { slug, base } = rule;
  const problems = [
    ...checkAmount(`${slug}: job fee`, rule.jobFee),
    ...checkAmount(`${slug}: rounding`, rule.roundUpTo),
  ];
  if (problems.length > 0) return problems;
  if (parseRinggit(rule.roundUpTo) < parseRinggit("0.01")) problems.push(`${slug}: totals must round to a sen or more`);
  return [...problems, ...(base.kind === "list" ? checkList(rule, base, entry) : checkRate(slug, base, entry))];
}

function checkList({ slug, jobFee }: PriceRule, base: Kind<"list">, entry: CatalogueEntry): string[] {
  const group = entry.options.find((g) => g.id === base.by);
  if (base.by !== undefined && !group)
    return [`${slug}: the price list goes by "${base.by}", which isn't an option group`];
  if (!("choices" in entry.quantity)) return [`${slug}: a price list needs a fixed list of quantities`];

  const rows = group ? group.choices.map((c) => c.id) : ["all"];
  const quantities = entry.quantity.choices;
  return [
    ...rows.flatMap((row) =>
      quantities.flatMap((quantity) => {
        const total = base.totals[row]?.[quantity];
        const at = `${slug}: ${row} × ${quantity}`;
        if (total === undefined) return [`${at} has no price`];
        const problems = checkAmount(at, total);
        if (problems.length === 0 && parseRinggit(total) < parseRinggit(jobFee))
          return [`${at} is less than the job fee`];
        return problems;
      }),
    ),
    ...Object.entries(base.totals).flatMap(([row, totals]) => {
      if (!rows.includes(row)) return [`${slug}: "${row}" isn't a row of this price list`];
      return Object.keys(totals)
        .filter((quantity) => !quantities.includes(Number(quantity)))
        .map((quantity) => `${slug}: ${row} has a price for ${quantity}, which isn't sold`);
    }),
  ];
}

function checkRate(slug: string, base: Kind<"rate">, entry: CatalogueEntry): string[] {
  const problems = base.perPiece === undefined ? [] : checkAmount(`${slug}: per piece`, base.perPiece);
  if (base.bands[0]?.above !== 0) problems.push(`${slug}: the first rate must be for units above 0`);
  base.bands.forEach((band, i) => {
    problems.push(...checkAmount(`${slug}: above ${band.above}`, band.rate));
    if (i > 0 && band.above <= base.bands[i - 1].above) problems.push(`${slug}: rates must go from small to large`);
  });
  return base.units ? [...problems, ...checkUnits(slug, base.units, entry)] : problems;
}

function checkUnits(slug: string, { by, count }: Units, entry: CatalogueEntry): string[] {
  const group = entry.options.find((g) => g.id === by);
  if (!group) return [`${slug}: units go by "${by}", which isn't an option group`];
  return [
    ...group.choices
      .filter((c) => !(count[c.id] > 0 && Number(count[c.id].toFixed(2)) === count[c.id]))
      .map((c) => `${slug}: ${c.id} needs its units, with up to 2 decimals`),
    ...Object.keys(count)
      .filter((id) => !group.choices.some((c) => c.id === id))
      .map((id) => `${slug}: "${id}" isn't a choice in ${by}`),
  ];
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
