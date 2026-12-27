import type { CatalogueEntry, Specs } from "./types.ts";

/*
 * PLACEHOLDER DATA. Every value here is made up to exercise the page.
 * The real launch range and options are still to be decided (DIGI-53).
 *
 * Three products, picked because they behave differently, not as a launch range:
 *   flyer    a fixed list of quantities
 *   booklet  a multipage product, with more options to reveal
 *   sticker  any quantity in a range
 */

const SAMPLE_SPECS: Specs = {
  function: "Placeholder",
  safeArea: "Placeholder",
  bleed: "Placeholder",
  artwork: "Placeholder",
  leadTime: "Placeholder",
};

export const SAMPLE_CATALOGUE: CatalogueEntry[] = [
  {
    slug: "flyer",
    options: [
      {
        id: "size",
        label: "Size",
        choices: [
          { id: "a5", label: "Sample size A5" },
          { id: "a4", label: "Sample size A4" },
        ],
      },
      {
        id: "material",
        label: "Material",
        choices: [
          { id: "paper-1", label: "Sample paper 1" },
          { id: "paper-2", label: "Sample paper 2" },
        ],
      },
      {
        id: "finishing",
        label: "Finishing",
        advanced: true,
        choices: [
          { id: "none", label: "None" },
          { id: "finish-1", label: "Sample finish 1" },
        ],
      },
    ],
    quantity: { choices: [100, 250, 500] },
    specs: SAMPLE_SPECS,
  },
  {
    slug: "booklet",
    options: [
      {
        id: "size",
        label: "Size",
        choices: [
          { id: "a5", label: "Sample size A5" },
          { id: "a4", label: "Sample size A4" },
        ],
      },
      {
        id: "pages",
        label: "Pages",
        choices: [
          { id: "8", label: "8 pages" },
          { id: "16", label: "16 pages" },
        ],
      },
      {
        id: "material",
        label: "Material",
        choices: [
          { id: "paper-1", label: "Sample paper 1" },
          { id: "paper-2", label: "Sample paper 2" },
        ],
      },
      {
        id: "cover",
        label: "Cover",
        advanced: true,
        choices: [
          { id: "same", label: "Same as inside" },
          { id: "cover-1", label: "Sample cover 1" },
        ],
      },
      {
        id: "binding",
        label: "Binding",
        advanced: true,
        choices: [
          { id: "binding-1", label: "Sample binding 1" },
          { id: "binding-2", label: "Sample binding 2" },
        ],
      },
    ],
    quantity: { min: 10, max: 1000, step: 10 },
    specs: SAMPLE_SPECS,
  },
  {
    slug: "sticker",
    options: [
      {
        id: "size",
        label: "Size",
        choices: [
          { id: "small", label: "Sample size small" },
          { id: "large", label: "Sample size large" },
        ],
      },
      {
        id: "material",
        label: "Material",
        choices: [
          { id: "material-1", label: "Sample material 1" },
          { id: "material-2", label: "Sample material 2" },
        ],
      },
    ],
    quantity: { min: 1, max: 5000, step: 1 },
    specs: SAMPLE_SPECS,
  },
];
