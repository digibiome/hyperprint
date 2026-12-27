"use client";

import { useState } from "react";
import { defaultSelection } from "@/lib/catalogue/selection";
import type { CatalogueEntry } from "@/lib/catalogue/types";
import OptionField from "./option-field";
import QuantityField from "./quantity-field";

/** Common options first, advanced ones behind "More options". */
export default function ConfiguratorForm({ entry }: { entry: CatalogueEntry }) {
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
  );
}
