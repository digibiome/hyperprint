import { getCatalogueEntry } from "@/lib/catalogue";
import { defaultSelection } from "@/lib/catalogue/selection";
import { quoteFor } from "@/lib/pricing";
import ConfiguratorForm from "./form";
import SpecList from "./spec-list";

/**
 * PLACEHOLDER, unstyled: the design is DIGI-53. Everything to pick for one product.
 * Renders nothing for a product that can't be ordered.
 */
export default function Configurator({ slug }: { slug: string }) {
  const entry = getCatalogueEntry(slug);
  if (!entry) return null;

  return (
    <div className="grid gap-4">
      <p>Placeholder options and prices. Nothing here is real yet.</p>
      {/* The key restarts the form from the new product's defaults when the product changes. */}
      <ConfiguratorForm key={slug} entry={entry} initialQuote={quoteFor(slug, defaultSelection(entry))} />
      <SpecList specs={entry.specs} />
    </div>
  );
}
