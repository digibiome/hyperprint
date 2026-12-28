import { changeLine, MAX_NAME_LENGTH, removeLines } from "@/lib/bag/bag";
import { bagStore } from "@/lib/bag/store";
import type { BagLine } from "@/lib/bag/types";

/** What can be done with an open line: name it, remove it, or change what was picked. */
export default function BagActions({ line }: { line: BagLine }) {
  return (
    <>
      <label className="flex gap-2">
        Name
        <input
          value={line.name}
          maxLength={MAX_NAME_LENGTH}
          onChange={(e) => bagStore.set(changeLine(bagStore.get(), line.id, { name: e.target.value }))}
          className="min-w-0 flex-1 border px-2"
        />
      </label>
      <div className="flex gap-6">
        <button type="button" onClick={() => bagStore.set(removeLines(bagStore.get(), [line.id]))}>
          Remove order
        </button>
        {/* Loads the page, so the form there always opens on this line. */}
        <button
          type="button"
          onClick={() => window.location.assign(`/products/${line.slug}?line=${encodeURIComponent(line.id)}`)}
        >
          Edit order
        </button>
      </div>
    </>
  );
}
