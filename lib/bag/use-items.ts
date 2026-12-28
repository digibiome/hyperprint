import { useEffect, useState } from "react";
import { getItems } from "../get-items";
import type { ItemResult } from "../orders/item-for";
import type { BagLine } from "./types";

const keyOf = ({ slug, selection }: BagLine) => JSON.stringify({ slug, selection });

/**
 * The details and price of each bag line, from the server. A line is only asked for once,
 * so ticking, naming or removing lines never makes a total wait.
 */
export function useItems(lines: BagLine[]) {
  const [known, setKnown] = useState<Record<string, ItemResult>>({});
  const [failed, setFailed] = useState(false);
  const missing = JSON.stringify([...new Set(lines.map(keyOf))].filter((key) => !(key in known)));

  useEffect(() => {
    const keys: string[] = JSON.parse(missing);
    if (keys.length === 0 || failed) return;
    let stale = false;
    getItems(keys.map((key) => JSON.parse(key))).then(
      (items) =>
        !stale && setKnown((old) => ({ ...old, ...Object.fromEntries(keys.map((key, i) => [key, items[i]])) })),
      () => !stale && setFailed(true),
    );
    return () => {
      stale = true;
    };
  }, [missing, failed]);

  return {
    /** Undefined while it's on its way. */
    itemOf: (line: BagLine): ItemResult | undefined => known[keyOf(line)],
    failed,
    retry: () => setFailed(false),
  };
}
