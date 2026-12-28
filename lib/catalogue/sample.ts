import type { CatalogueEntry, OptionGroup, QuantityRule, Specs } from "./types.ts";

/*
 * PLACEHOLDER DATA. All 12 products can be ordered at launch, but every option,
 * quantity and spec here is made up. The real ones are still to be decided (DIGI-53).
 *
 * Products only come in two sample shapes, flat and multipage, so nothing here
 * suggests what a product really offers. Give a product its own entry as it's settled.
 */

const SPECS: Specs = {
  function: "Placeholder",
  safeArea: "Placeholder",
  bleed: "Placeholder",
  artwork: "Placeholder",
  leadTime: "Placeholder",
};

/** Sold in fixed quantities, or in any quantity: which product does what is made up too. */
const FIXED: QuantityRule = { choices: [100, 250, 500] };
const ANY: QuantityRule = { min: 1, max: 5000, step: 1 };

/** An option group with two made-up choices. */
const group = (id: string, label: string, advanced = false): OptionGroup => ({
  id,
  label,
  advanced,
  choices: [1, 2].map((n) => ({ id: `${id}-${n}`, label: `Sample ${label.toLowerCase()} ${n}` })),
});

const flat = (slug: string, quantity: QuantityRule): CatalogueEntry => ({
  slug,
  options: [group("size", "Size"), group("material", "Material"), group("finishing", "Finishing", true)],
  quantity,
  specs: SPECS,
});

const multipage = (slug: string): CatalogueEntry => ({
  slug,
  options: [
    group("size", "Size"),
    group("pages", "Pages"),
    group("material", "Material"),
    group("cover", "Cover", true),
    group("binding", "Binding", true),
    group("finishing", "Finishing", true),
  ],
  quantity: ANY,
  specs: SPECS,
});

export const SAMPLE_CATALOGUE: CatalogueEntry[] = [
  flat("flyer", FIXED),
  flat("name-card", FIXED),
  flat("sticker", ANY),
  flat("banner", ANY),
  flat("bunting", ANY),
  flat("wall-sticker", ANY),
  multipage("corporate-profile"),
  flat("invitation-card", FIXED),
  multipage("guest-book"),
  flat("brochure", FIXED),
  multipage("booklet"),
  multipage("book"),
];
