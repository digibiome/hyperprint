"use client";

import { useState } from "react";
import { defaultSelection } from "@/lib/catalogue/selection";
import type { CatalogueEntry } from "@/lib/catalogue/types";
import OptionField from "./option-field";
import QuantityField from "./quantity-field";
import SpecList from "./spec-list";

/**
 * PLACEHOLDER, unstyled: the design is DIGI-53. Common options first, advanced
 * ones behind "More options". Give it `key={slug}`, so that switching product
 * starts again from that product's defaults.
 */
export default function Configurator({ entry }: { entry: CatalogueEntry }) {
  const [selection, setSelection] = useState(() => defaultSelection(entry));

  const common = entry.options.filter((group) => !group.advanced);
  const advanced = entry.options.filter((group) => group.advanced);

  const field = (group: CatalogueEntry["options"][number]) => (
    <OptionField
      key={group.id}
      group={group}
      value={selection.options[group.id]}
      onChange={(id) => setSelection((s) => ({ ...s, options: { ...s.options, [group.id]: id } }))}
    />
  );

  return (
    <div className="grid gap-4">
      <p>Placeholder options. Nothing here is a real product yet.</p>
      <form onSubmit={(e) => e.preventDefault()} className="grid gap-4">
        {common.map(field)}
        <QuantityField
          rule={entry.quantity}
          value={selection.quantity}
          onChange={(quantity) => setSelection((s) => ({ ...s, quantity }))}
        />
        {advanced.length > 0 && (
          <details>
            <summary>More options</summary>
            <div className="grid gap-4">{advanced.map(field)}</div>
          </details>
        )}
      </form>
      <SpecList specs={entry.specs} />
    </div>
  );
}
