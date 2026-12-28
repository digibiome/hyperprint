"use client";

import { useSyncExternalStore } from "react";
import { bagStore } from "@/lib/bag/store";
import type { CatalogueEntry } from "@/lib/catalogue/types";
import type { QuoteResult } from "@/lib/pricing";
import ConfiguratorForm from "./form";

const subscribe = () => () => {};

/** The form for a new product, or for the bag line that "Edit order" names in the address (?line=). */
export default function Editor({ entry, initialQuote }: { entry: CatalogueEntry; initialQuote: QuoteResult }) {
  // Not useSearchParams: that would take the form out of the prebuilt page.
  const lineId = useSyncExternalStore(
    subscribe,
    () => new URLSearchParams(window.location.search).get("line"),
    () => null,
  );
  const line = bagStore.useValue()?.find((l) => l.id === lineId && l.slug === entry.slug);

  // The key restarts the form when the product or the line changes.
  return <ConfiguratorForm key={line?.id ?? entry.slug} entry={entry} initialQuote={initialQuote} line={line} />;
}
