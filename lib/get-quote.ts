"use server";

import type { Selection } from "./catalogue/types";
import { quoteFor, type QuoteResult } from "./pricing";

/** The price for what's picked on the product page. Runs on the server, so the price rules stay there. */
export async function getQuote(slug: string, selection: Selection): Promise<QuoteResult> {
  return quoteFor(slug, selection);
}
