import OrderSteps from "@/components/order-steps";
import { getCatalogueEntry } from "@/lib/catalogue";
import { defaultSelection } from "@/lib/catalogue/selection";
import { quoteFor } from "@/lib/pricing";
import Editor from "./editor";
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
      <OrderSteps current="Customize" />
      <p>Demo options and prices. Nothing you order here is real.</p>
      <Editor entry={entry} initialQuote={quoteFor(slug, defaultSelection(entry))} />
      <SpecList specs={entry.specs} />
    </div>
  );
}
