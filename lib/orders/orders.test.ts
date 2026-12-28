import assert from "node:assert/strict";
import { test } from "node:test";
import type { CatalogueEntry } from "../catalogue/types.ts";
import type { Quote } from "../pricing/types.ts";
import { createItem, createOrder, currentStatus, moveOrder, orderTotalSen } from "./order.ts";
import { SAMPLE_ORDERS } from "./sample.ts";
import { checkStatuses, STATUSES } from "./statuses.ts";
import type { Status } from "./types.ts";

const statuses: Status[] = [
  { id: "new", label: "New", next: ["printing"] },
  { id: "printing", label: "Printing", next: ["ready"] },
  { id: "ready", label: "Ready", next: [] },
];
const entry: CatalogueEntry = {
  slug: "flyer",
  options: [{ id: "size", label: "Size", choices: [{ id: "a5", label: "A5" }] }],
  quantity: { choices: [100] },
  specs: { function: "", safeArea: "", bleed: "", artwork: "", leadTime: "" },
};
const quote: Quote = {
  slug: "flyer",
  selection: { options: { size: "a5" }, quantity: 100 },
  lines: [{ label: "Base price", sen: 3500 }],
  totalSen: 3500,
};
const day1 = new Date("2026-01-01T00:00:00Z");
const day2 = new Date("2026-01-02T00:00:00Z");

test("the statuses the site uses have no mistakes", () => {
  assert.deepEqual(checkStatuses(STATUSES), []);
});

test("mistakes in the status list are named", () => {
  assert.deepEqual(checkStatuses([]), ["There are no statuses"]);
  assert.deepEqual(
    checkStatuses([
      { id: "new", label: "New", next: ["printed"] },
      { id: "ready", label: "Ready", next: [] },
      { id: "ready", label: "Ready", next: [] },
    ]),
    [
      '"ready" is listed more than once',
      '"new" leads to "printed", which doesn\'t exist',
      'No order can get to "ready"',
    ],
  );
});

test("an item keeps the names it was ordered with", () => {
  const item = createItem("Flyer", entry, quote);
  assert.deepEqual(item.options, [{ label: "Size", choice: "A5" }]);
  const gone = { ...quote, selection: { options: { size: "a9" }, quantity: 100 } };
  assert.throws(() => createItem("Flyer", entry, gone), /no known choice for Size/);
});

test("an order starts on the first status and adds up its items", () => {
  const item = createItem("Flyer", entry, quote);
  const order = createOrder("1", [item, item], statuses, day1);
  assert.deepEqual(order.history, [{ status: "new", at: "2026-01-01T00:00:00.000Z" }]);
  assert.equal(orderTotalSen(order), 7000);
  assert.throws(() => createOrder("2", [], statuses, day1), /at least one item/);
});

test("an order moves only along the listed steps, and keeps its history", () => {
  const order = createOrder("1", [createItem("Flyer", entry, quote)], statuses, day1);
  const moved = moveOrder(order, "printing", statuses, day2);
  assert.equal(currentStatus(moved), "printing");
  assert.deepEqual(
    moved.history.map((h) => h.status),
    ["new", "printing"],
  );
  assert.equal(currentStatus(order), "new", "the original is untouched");

  assert.throws(() => moveOrder(order, "ready", statuses, day2), /can't go from new to ready/);
  assert.throws(() => moveOrder(moved, "new", statuses, day2), /can't go/);
  const finished = moveOrder(moved, "ready", statuses, day2);
  assert.throws(() => moveOrder(finished, "printing", statuses, day2), /can't go/);
});

test("the sample orders cover the open and finished cases", () => {
  assert.deepEqual(SAMPLE_ORDERS.map(currentStatus), ["sample-received", "sample-working", "sample-done"]);
  assert.ok(SAMPLE_ORDERS.every((order) => orderTotalSen(order) > 0));
});
