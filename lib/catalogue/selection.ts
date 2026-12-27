import type { CatalogueEntry, QuantityRule, Selection } from "./types.ts";

/** What the page starts on: the first choice of every group, and the smallest quantity. */
export function defaultSelection(entry: CatalogueEntry): Selection {
  return {
    options: Object.fromEntries(entry.options.map((group) => [group.id, group.choices[0].id])),
    quantity: "choices" in entry.quantity ? Math.min(...entry.quantity.choices) : entry.quantity.min,
  };
}

export function isQuantityAllowed(rule: QuantityRule, quantity: number): boolean {
  if (!Number.isSafeInteger(quantity)) return false;
  if ("choices" in rule) return rule.choices.includes(quantity);
  return quantity >= rule.min && quantity <= rule.max && (quantity - rule.min) % rule.step === 0;
}

export type ParsedSelection = { ok: true; selection: Selection } | { ok: false; problems: string[] };

/**
 * Check a selection that came from the browser. Every group needs one of its own choices,
 * nothing extra is allowed, and the quantity has to be one the product is sold in.
 */
export function parseSelection(entry: CatalogueEntry, input: unknown): ParsedSelection {
  if (!isRecord(input) || !isRecord(input.options)) return { ok: false, problems: ["Nothing selected"] };
  const given = input.options;
  const problems: string[] = [];
  const options: Record<string, string> = {};

  for (const group of entry.options) {
    const choice = group.choices.find((c) => Object.hasOwn(given, group.id) && c.id === given[group.id]);
    if (choice) options[group.id] = choice.id;
    else problems.push(`Pick one: ${group.label}`);
  }
  for (const id of Object.keys(given)) {
    if (!entry.options.some((group) => group.id === id)) problems.push(`Unknown option: ${id}`);
  }

  const quantity = input.quantity;
  if (typeof quantity !== "number" || !isQuantityAllowed(entry.quantity, quantity)) {
    problems.push(`Quantity: ${describeQuantity(entry.quantity)}`);
    return { ok: false, problems };
  }
  return problems.length > 0 ? { ok: false, problems } : { ok: true, selection: { options, quantity } };
}

export function describeQuantity(rule: QuantityRule): string {
  if ("choices" in rule) return `one of ${rule.choices.join(", ")}`;
  return `${rule.min} to ${rule.max}${rule.step > 1 ? `, in steps of ${rule.step}` : ""}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
