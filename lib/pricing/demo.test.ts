import assert from "node:assert/strict";
import { test } from "node:test";
import { CATALOGUE } from "../catalogue/index.ts";
import { defaultSelection } from "../catalogue/selection.ts";
import { quoteFor } from "./index.ts";

/** The totals agreed on 28 December 2026, in ringgit. Options that aren't named are the defaults. */
const AGREED: [slug: string, options: Record<string, string>, quantity: number, ringgit: number][] = [
  ["flyer", {}, 100, 54],
  ["flyer", {}, 250, 83],
  ["flyer", {}, 500, 130],
  ["flyer", {}, 1000, 232],
  ["flyer", {}, 2000, 449],
  ["flyer", {}, 5000, 1100],
  ["name-card", {}, 100, 28],
  ["name-card", {}, 200, 41],
  ["name-card", {}, 300, 54],
  ["name-card", {}, 500, 80],
  ["name-card", {}, 1000, 144],
  ["name-card", {}, 2000, 273],
  ["sticker", {}, 50, 18],
  ["sticker", {}, 100, 23],
  ["sticker", {}, 250, 33],
  ["sticker", {}, 500, 49],
  ["sticker", {}, 1000, 76],
  ["sticker", {}, 5000, 322],
  ["banner", { size: "2x4ft" }, 1, 26],
  ["banner", { size: "3x6ft" }, 1, 43],
  ["banner", { size: "3x10ft" }, 1, 63],
  ["banner", { size: "4x10ft" }, 1, 80],
  ["banner", { size: "3x10ft" }, 10, 482],
  ["bunting", { size: "2x5ft" }, 1, 27],
  ["bunting", { size: "2x6ft" }, 1, 30],
  ["bunting", { size: "3x6ft" }, 1, 36],
  ["bunting", { size: "2x5ft" }, 10, 162],
  ["bunting", { size: "2x5ft" }, 50, 742],
  ["wall-sticker", { size: "90x120cm" }, 1, 47],
  ["wall-sticker", { size: "4x10ft" }, 1, 132],
  ["wall-sticker", { size: "8x10ft" }, 1, 252],
  ["corporate-profile", { pages: "16" }, 10, 154],
  ["corporate-profile", { pages: "16" }, 20, 266],
  ["corporate-profile", { pages: "16" }, 50, 572],
  ["corporate-profile", { pages: "16" }, 100, 992],
  ["corporate-profile", { pages: "32" }, 50, 842],
  ["invitation-card", {}, 50, 57],
  ["invitation-card", {}, 100, 102],
  ["invitation-card", {}, 200, 157],
  ["invitation-card", {}, 300, 212],
  ["invitation-card", {}, 500, 292],
  ["invitation-card", {}, 1000, 492],
  ["guest-book", {}, 1, 58],
  ["guest-book", {}, 5, 234],
  ["guest-book", {}, 20, 796],
  ["brochure", {}, 50, 62],
  ["brochure", {}, 100, 112],
  ["brochure", {}, 300, 249],
  ["brochure", {}, 500, 405],
  ["brochure", {}, 1000, 796],
  ["brochure", {}, 3000, 2357],
  ["booklet", { pages: "16" }, 10, 112],
  ["booklet", { pages: "16" }, 20, 184],
  ["booklet", { pages: "16" }, 50, 368],
  ["booklet", { pages: "16" }, 100, 640],
  ["booklet", { pages: "32" }, 50, 540],
  ["book", { pages: "100" }, 10, 217],
  ["book", { pages: "100" }, 50, 757],
  ["book", { pages: "80" }, 100, 1072],
  ["book", { pages: "160" }, 100, 1312],
];

function totalSen(slug: string, options: Record<string, string>, quantity?: number): number {
  const start = defaultSelection(CATALOGUE.find((entry) => entry.slug === slug)!);
  const result = quoteFor(slug, {
    options: { ...start.options, ...options },
    quantity: quantity ?? start.quantity,
  });
  assert.ok(result.ok, `${slug} × ${quantity}`);
  return result.quote.totalSen;
}

for (const { slug } of CATALOGUE) {
  test(`${slug}: the demo gives the agreed totals`, () => {
    const agreed = AGREED.filter((row) => row[0] === slug);
    assert.ok(agreed.length > 0);
    for (const [, options, quantity, ringgit] of agreed) {
      assert.equal(totalSen(slug, options, quantity), ringgit * 100, `${JSON.stringify(options)} × ${quantity}`);
    }
  });
}

test("a bigger order never costs less than a smaller one", () => {
  for (const { slug, options, quantity } of CATALOGUE) {
    const quantities =
      "choices" in quantity
        ? quantity.choices
        : Array.from({ length: quantity.max - quantity.min + 1 }, (_, i) => quantity.min + i);
    for (const group of options) {
      for (const choice of group.choices) {
        const totals = quantities.map((n) => totalSen(slug, { [group.id]: choice.id }, n));
        assert.deepEqual(
          totals,
          totals.toSorted((a, b) => a - b),
          `${slug} ${group.id} ${choice.id}`,
        );
      }
    }
  }
});

test("demo add-ons: a percentage, a charge per piece, and one per order", () => {
  // 250 flyers are RM 83, RM 71 of it without the job fee. A4 adds 65% of that.
  assert.equal(totalSen("flyer", { size: "a4" }, 250), 130_00);
  // 10 buntings are RM 162, and each T-stand is RM 35.
  assert.equal(totalSen("bunting", { stand: "t-stand" }, 10), 512_00);
  // 100 name cards are RM 28. Spot UV is RM 20 and 2 sen a card.
  assert.equal(totalSen("name-card", { finishing: "matt-spot-uv" }, 100), 50_00);
});
