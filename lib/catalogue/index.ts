import { SAMPLE_CATALOGUE } from "./sample.ts";
import type { CatalogueEntry } from "./types.ts";

/**
 * The products that can be ordered. A product that isn't listed keeps its bare page.
 * Swap the sample for the real catalogue here once DIGI-53 settles it.
 */
export const CATALOGUE: CatalogueEntry[] = SAMPLE_CATALOGUE;

/**
 * The catalogue is sample data, so the live site must not show it.
 * Remove this check together with the sample.
 */
const isLiveSite = process.env.VERCEL_ENV === "production";

/** The order details for a product, or undefined when it can't be ordered (yet). */
export function getCatalogueEntry(slug: string): CatalogueEntry | undefined {
  if (isLiveSite) return undefined;
  return CATALOGUE.find((entry) => entry.slug === slug);
}
