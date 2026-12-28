"use client";

import { useState } from "react";
import type { ItemResult } from "@/lib/orders/item-for";
import ItemRow from "./item-row";

export type Line = { id: string; name: string; result?: ItemResult };

/**
 * The customised products as a table that opens per line, or all at once. The bag adds
 * a tick box to every row and actions to every open line; at checkout it's read-only.
 */
export default function ItemTable<T extends Line>({
  lines,
  tickAll,
  tick,
  actions,
}: {
  lines: T[];
  tickAll?: React.ReactNode;
  tick?: (line: T) => React.ReactNode;
  actions?: (line: T) => React.ReactNode;
}) {
  const [open, setOpen] = useState<string[]>([]);

  return (
    <div className="grid gap-2">
      <div className="flex justify-end gap-4">
        <button type="button" onClick={() => setOpen([])}>
          Collapse all
        </button>
        <button type="button" onClick={() => setOpen(lines.map((line) => line.id))}>
          Expand all
        </button>
      </div>
      <table className="w-full text-left [&_:is(td,th)]:py-1 [&_:is(td,th)]:pr-3 [&_:is(td,th)]:align-top">
        <thead>
          <tr>
            <th scope="col">Details</th>
            <th scope="col">Qty</th>
            <th scope="col">Total</th>
            {tick && <th scope="col">{tickAll}</th>}
          </tr>
        </thead>
        <tbody>
          {lines.map((line) => (
            <ItemRow
              key={line.id}
              name={line.name}
              result={line.result}
              isOpen={open.includes(line.id)}
              onToggle={() =>
                setOpen(open.includes(line.id) ? open.filter((id) => id !== line.id) : [...open, line.id])
              }
              tick={tick?.(line)}
              actions={actions?.(line)}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
