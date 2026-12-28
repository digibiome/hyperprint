import assert from "node:assert/strict";
import { test } from "node:test";
import { addLine, changeLine, MAX_LINES, parseBag, removeLines, tickAll } from "./bag.ts";
import type { BagLine } from "./types.ts";

const line = (id: string, change: Partial<BagLine> = {}): BagLine => ({
  id,
  slug: "flyer",
  name: "Flyer",
  selection: { options: { size: "a5" }, quantity: 100 },
  ticked: true,
  ...change,
});
const ids = (bag: BagLine[]) => bag.map((l) => l.id);

test("lines are added at the end, and the same product twice stays two lines", () => {
  assert.deepEqual(ids(addLine(addLine([], line("1")), line("2"))), ["1", "2"]);
});

test("changing, ticking and removing touch only the lines they name", () => {
  const bag = [line("1"), line("2")];
  assert.deepEqual(changeLine(bag, "2", { name: "Promo" }), [line("1"), line("2", { name: "Promo" })]);
  assert.deepEqual(changeLine(bag, "3", { name: "Promo" }), bag);
  assert.deepEqual(tickAll(bag, false), [line("1", { ticked: false }), line("2", { ticked: false })]);
  assert.deepEqual(ids(removeLines(bag, ["1", "3"])), ["2"]);
  assert.deepEqual(bag, [line("1"), line("2")], "the original is untouched");
});

test("a stored bag comes back the same", () => {
  const bag = [line("1"), line("2", { ticked: false })];
  assert.deepEqual(parseBag(JSON.parse(JSON.stringify(bag))), bag);
});

test("anything in storage that isn't a bag line is dropped, not thrown on", () => {
  for (const junk of [null, undefined, "x", 1, {}, [null], [[]], [{ id: "1" }]]) assert.deepEqual(parseBag(junk), []);
  const bad = [
    { ...line("1"), selection: { options: { size: 5 }, quantity: 100 } },
    { ...line("2"), selection: { options: {}, quantity: "100" } },
    { ...line("3"), ticked: "yes" },
  ];
  assert.deepEqual(ids(parseBag([...bad, line("4"), line("4", { name: "Again" })])), ["4"]);
});

test("a bag has a limit", () => {
  const many = Array.from({ length: MAX_LINES + 5 }, (_, i) => line(String(i)));
  assert.equal(parseBag(many).length, MAX_LINES);
  assert.equal(addLine(parseBag(many), line("new")).at(-1)?.id, "new");
});
