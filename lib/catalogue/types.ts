/** One pick in an option group, e.g. "A5" in Size. */
export type Choice = { id: string; label: string };

/** One section of options, e.g. Size, Material or Finishing. */
export type OptionGroup = {
  id: string;
  label: string;
  /** The first choice is the default. */
  choices: Choice[];
  /** Kept behind "More options" until the customer opens it. */
  advanced?: boolean;
};

/** Either a fixed list of quantities, or any quantity in a range. */
export type QuantityRule = { choices: number[] } | { min: number; max: number; step: number };

/** What the catalogue spec lists per product, besides its options. */
export type Specs = {
  function: string;
  safeArea: string;
  bleed: string;
  artwork: string;
  leadTime: string;
};

/** Everything needed to order one product. `slug` matches a product in lib/products.ts. */
export type CatalogueEntry = {
  slug: string;
  options: OptionGroup[];
  quantity: QuantityRule;
  specs: Specs;
};

/** What a customer picked: one choice id per option group, and how many. */
export type Selection = { options: Record<string, string>; quantity: number };
