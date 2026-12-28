import type { Status } from "./types.ts";

/*
 * PLACEHOLDER DATA. The statuses a customer sees are still to be decided (DIGI-56).
 * An order starts on the first one.
 */
export const STATUSES: Status[] = [
  { id: "sample-received", label: "Sample status: received", next: ["sample-working", "sample-stopped"] },
  { id: "sample-working", label: "Sample status: in progress", next: ["sample-done", "sample-stopped"] },
  { id: "sample-done", label: "Sample status: done", next: [] },
  { id: "sample-stopped", label: "Sample status: stopped", next: [] },
];

/** Find mistakes in the status list, in plain words. The tests run this on the list above. */
export function checkStatuses(statuses: Status[]): string[] {
  if (statuses.length === 0) return ["There are no statuses"];
  const ids = statuses.map((s) => s.id);
  const reachable = new Set([ids[0]]);
  // A Set visits what's added while looping, so this follows every path from the first status.
  for (const id of reachable) statuses.find((s) => s.id === id)?.next.forEach((next) => reachable.add(next));

  return [
    ...ids.filter((id, i) => ids.indexOf(id) !== i).map((id) => `"${id}" is listed more than once`),
    ...statuses.flatMap((s) =>
      s.next.filter((n) => !ids.includes(n)).map((n) => `"${s.id}" leads to "${n}", which doesn't exist`),
    ),
    ...[...new Set(ids)].filter((id) => !reachable.has(id)).map((id) => `No order can get to "${id}"`),
  ];
}
