import type { CatalogueEntry, Choice, OptionGroup, Specs } from "./types.ts";

/*
 * DEMO DATA, agreed on 28 December 2026: the sizes, materials and quantities that the demo
 * prices cover. What the shop really offers is still to be decided (DIGI-53).
 *
 * The specs aren't covered by the demo yet, so they stay placeholders.
 */

const SPECS: Specs = {
  function: "Placeholder",
  safeArea: "Placeholder",
  bleed: "Placeholder",
  artwork: "Placeholder",
  leadTime: "Placeholder",
};

const choice = (id: string, label: string): Choice => ({ id, label });

/** The first choice is the default, and the one the base price is for. */
const group = (id: string, label: string, ...choices: Choice[]): OptionGroup => ({ id, label, choices });

/** The same, kept behind "More options". */
const more = (id: string, label: string, ...choices: Choice[]): OptionGroup => ({
  ...group(id, label, ...choices),
  advanced: true,
});

const TARPAULIN = more("material", "Material", choice("tarpaulin-380gsm", "Tarpaulin, 380gsm"));
const CARD_COVER = more("cover", "Cover", choice("card-260gsm", "Card, 260gsm"));
const STAPLED = more("binding", "Binding", choice("stapled", "Stapled"));

export const DEMO_CATALOGUE: CatalogueEntry[] = [
  {
    slug: "flyer",
    options: [
      group("size", "Size", choice("a5", "A5"), choice("a4", "A4")),
      group("sides", "Printed sides", choice("one", "One side"), choice("two", "Both sides")),
      group(
        "material",
        "Material",
        choice("art-128gsm", "Art paper, 128gsm"),
        choice("art-157gsm", "Art paper, 157gsm"),
      ),
    ],
    quantity: { choices: [100, 250, 500, 1000, 2000, 5000] },
    specs: SPECS,
  },
  {
    slug: "name-card",
    options: [
      group("size", "Size", choice("90x54mm", "90 × 54 mm")),
      group("material", "Material", choice("card-260gsm", "Card, 260gsm"), choice("card-310gsm", "Card, 310gsm")),
      more(
        "finishing",
        "Finishing",
        choice("matt", "Matt lamination"),
        choice("matt-spot-uv", "Matt lamination, spot UV on the front"),
      ),
      more("corners", "Corners", choice("square", "Square"), choice("rounded", "Rounded")),
    ],
    quantity: { choices: [100, 200, 300, 500, 1000, 2000] },
    specs: SPECS,
  },
  {
    slug: "sticker",
    options: [
      group("size", "Size", choice("50x50mm", "50 × 50 mm"), choice("100x100mm", "100 × 100 mm")),
      group("material", "Material", choice("white", "White sticker, kiss cut")),
      more("finishing", "Finishing", choice("none", "None"), choice("laminated", "Lamination")),
    ],
    quantity: { choices: [50, 100, 250, 500, 1000, 5000] },
    specs: SPECS,
  },
  {
    slug: "banner",
    options: [
      group(
        "size",
        "Size",
        choice("2x4ft", "2 × 4 ft"),
        choice("3x6ft", "3 × 6 ft"),
        choice("3x10ft", "3 × 10 ft"),
        choice("4x10ft", "4 × 10 ft"),
      ),
      TARPAULIN,
      more("finishing", "Finishing", choice("hem-eyelets", "Hem and eyelets")),
    ],
    quantity: { min: 1, max: 12, step: 1 },
    specs: SPECS,
  },
  {
    slug: "bunting",
    options: [
      group("size", "Size", choice("2x5ft", "2 × 5 ft"), choice("2x6ft", "2 × 6 ft"), choice("3x6ft", "3 × 6 ft")),
      group("stand", "Stand", choice("none", "No stand"), choice("t-stand", "T-stand")),
      TARPAULIN,
      more("finishing", "Finishing", choice("pipes-rope", "Pipes and rope")),
    ],
    quantity: { min: 1, max: 50, step: 1 },
    specs: SPECS,
  },
  {
    slug: "wall-sticker",
    options: [
      group(
        "size",
        "Size",
        choice("90x120cm", "90 × 120 cm"),
        choice("4x10ft", "4 × 10 ft"),
        choice("8x10ft", "8 × 10 ft"),
      ),
      group(
        "material",
        "Material",
        choice("vinyl", "White vinyl"),
        choice("vinyl-removable", "White vinyl, removable"),
      ),
    ],
    quantity: { min: 1, max: 6, step: 1 },
    specs: SPECS,
  },
  {
    slug: "corporate-profile",
    options: [
      group("size", "Size", choice("a4", "A4")),
      group("pages", "Pages", choice("16", "16 pages"), choice("32", "32 pages")),
      group("material", "Inside pages", choice("art-128gsm", "Art paper, 128gsm")),
      CARD_COVER,
      STAPLED,
    ],
    quantity: { min: 1, max: 100, step: 1 },
    specs: SPECS,
  },
  {
    slug: "invitation-card",
    options: [
      group("size", "Size", choice("a6", "A6"), choice("5x7in", "5 × 7 in")),
      group("material", "Material", choice("card-260gsm", "Card, 260gsm")),
      more("envelope", "Envelope", choice("included", "Included")),
    ],
    quantity: { choices: [50, 100, 200, 300, 500, 1000] },
    specs: SPECS,
  },
  {
    slug: "guest-book",
    options: [
      group("size", "Size", choice("a4", "A4")),
      group("pages", "Pages", choice("30-sheets", "30 sheets")),
      more("cover", "Cover", choice("hard", "Custom hard cover")),
      more("binding", "Binding", choice("spiral", "Spiral bound")),
    ],
    quantity: { min: 1, max: 20, step: 1 },
    specs: SPECS,
  },
  {
    slug: "brochure",
    options: [
      group("size", "Size", choice("a4", "A4 when open")),
      group("fold", "Fold", choice("once", "Folded once"), choice("three", "Folded in three")),
      group("material", "Material", choice("art-128gsm", "Art paper, 128gsm")),
    ],
    quantity: { choices: [50, 100, 300, 500, 1000, 3000] },
    specs: SPECS,
  },
  {
    slug: "booklet",
    options: [
      group("size", "Size", choice("a5", "A5")),
      group("pages", "Pages", choice("16", "16 pages"), choice("32", "32 pages")),
      group(
        "material",
        "Inside pages",
        choice("art-128gsm", "Art paper, 128gsm"),
        choice("art-157gsm", "Art paper, 157gsm"),
      ),
      CARD_COVER,
      STAPLED,
    ],
    quantity: { min: 1, max: 200, step: 1 },
    specs: SPECS,
  },
  {
    slug: "book",
    options: [
      group("size", "Size", choice("a5", "A5")),
      group("pages", "Pages", choice("80", "80 pages"), choice("100", "100 pages"), choice("160", "160 pages")),
      group("material", "Inside pages", choice("plain-80gsm", "Plain paper, 80gsm, black print")),
      more("cover", "Cover", choice("colour", "Colour cover")),
      more("binding", "Binding", choice("perfect", "Perfect bound")),
    ],
    quantity: { min: 1, max: 100, step: 1 },
    specs: SPECS,
  },
];
