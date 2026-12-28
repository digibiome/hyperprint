import { DEMO_CATALOGUE } from "./demo.ts";
import type { CatalogueEntry } from "./types.ts";

/**
 * The products that can be ordered. A product that isn't listed keeps its bare page.
 * Swap the demo for the real catalogue here once DIGI-53 settles it.
 */
export const CATALOGUE: CatalogueEntry[] = DEMO_CATALOGUE;

/**
 * The catalogue is demo data, so the live site must not show it.
 * Remove this check together with the demo.
 */
const isLiveSite = process.env.VERCEL_ENV === "production";

/** The order details for a product, or undefined when it can't be ordered (yet). */
export function getCatalogueEntry(slug: string): CatalogueEntry | undefined {
  if (isLiveSite) return undefined;
  return CATALOGUE.find((entry) => entry.slug === slug);
}
