import assert from "node:assert/strict";
import { test } from "node:test";
import { MAX_NAME_LENGTH } from "../bag/bag.ts";
import { CATALOGUE } from "../catalogue/index.ts";
import { defaultSelection } from "../catalogue/selection.ts";
import { quoteFor } from "../pricing/index.ts";
import { itemFor } from "./item-for.ts";

const entry = CATALOGUE.find((e) => e.slug === "name-card")!;
const selection = defaultSelection(entry);

test("a bag line becomes an order item at the server's price", () => {
  const result = itemFor({ slug: "name-card", selection: { ...selection, totalSen: 1 }, name: "Team cards" });
  const quote = quoteFor("name-card", selection);
  assert.ok(result.ok && quote.ok);
  assert.equal(result.item.product, "Name card");
  assert.equal(result.item.name, "Team cards");
  assert.deepEqual(result.item.quote, quote.quote);
  assert.equal(result.item.options.length, entry.options.length);
});

test("a name is trimmed and cut, and falls back to the product's", () => {
  const nameOf = (name: unknown) => {
    const result = itemFor({ slug: "name-card", selection, name: name as string });
    return result.ok && result.item.name;
  };
  assert.equal(nameOf("  Team  "), "Team");
  for (const none of ["", "   ", undefined, 5]) assert.equal(nameOf(none), "Name card");
  assert.equal(nameOf("x".repeat(500)), "x".repeat(MAX_NAME_LENGTH));
});

test("a product or option that isn't offered is refused", () => {
  assert.equal(itemFor({ slug: "mug", selection }).ok, false);
  assert.equal(itemFor({ slug: "name-card", selection: { ...selection, quantity: 7 } }).ok, false);
  assert.equal(itemFor({ slug: "name-card", selection: null }).ok, false);
});
