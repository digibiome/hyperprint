import type { CatalogueEntry, QuantityRule } from "./types.ts";

/**
 * Find mistakes in the catalogue data, in plain words. The tests run this on the
 * catalogue the site uses, so a slip while filling in real values fails there.
 */
export function checkCatalogue(entries: CatalogueEntry[], productSlugs: string[]): string[] {
  const problems: string[] = [];

  for (const slug of repeated(entries.map((e) => e.slug))) problems.push(`${slug}: listed more than once`);

  for (const entry of entries) {
    const at = entry.slug;
    if (!productSlugs.includes(entry.slug)) problems.push(`${at}: not a product in lib/products.ts`);

    for (const id of repeated(entry.options.map((g) => g.id))) problems.push(`${at}: two option groups called "${id}"`);
    for (const group of entry.options) {
      if (group.choices.length === 0) problems.push(`${at}: "${group.id}" has no choices`);
      for (const id of repeated(group.choices.map((c) => c.id))) {
        problems.push(`${at}: "${group.id}" has two choices called "${id}"`);
      }
    }

    if (!isQuantityRuleValid(entry.quantity)) problems.push(`${at}: the quantity rule can't be met`);
  }
  return problems;
}

function isQuantityRuleValid(rule: QuantityRule): boolean {
  const isCount = (n: number) => Number.isSafeInteger(n) && n > 0;
  if ("choices" in rule)
    return rule.choices.length > 0 && rule.choices.every(isCount) && repeated(rule.choices).length === 0;
  return (
    isCount(rule.min) &&
    isCount(rule.max) &&
    isCount(rule.step) &&
    rule.max >= rule.min &&
    (rule.max - rule.min) % rule.step === 0
  );
}

function repeated<T>(values: T[]): T[] {
  return [...new Set(values.filter((v, i) => values.indexOf(v) !== i))];
}
