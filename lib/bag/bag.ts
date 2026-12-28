import type { BagLine } from "./types.ts";

/** More than anyone needs, and a limit on how many prices one request can ask for. */
export const MAX_LINES = 100;
export const MAX_NAME_LENGTH = 60;

export function addLine(bag: BagLine[], line: BagLine): BagLine[] {
  return [...bag, line].slice(-MAX_LINES);
}

export function changeLine(bag: BagLine[], id: string, change: Partial<Omit<BagLine, "id" | "slug">>): BagLine[] {
  return bag.map((line) => (line.id === id ? { ...line, ...change } : line));
}

export function removeLines(bag: BagLine[], ids: string[]): BagLine[] {
  return bag.filter((line) => !ids.includes(line.id));
}

export function tickAll(bag: BagLine[], ticked: boolean): BagLine[] {
  return bag.map((line) => ({ ...line, ticked }));
}

/** What the browser had stored, without anything that isn't a bag line. The server checks the options themselves. */
export function parseBag(stored: unknown): BagLine[] {
  if (!Array.isArray(stored)) return [];
  const lines = stored.filter(isBagLine);
  return lines.filter((line, i) => lines.findIndex((l) => l.id === line.id) === i).slice(-MAX_LINES);
}

function isBagLine(value: unknown): value is BagLine {
  if (!isRecord(value) || !isRecord(value.selection) || !isRecord(value.selection.options)) return false;
  return (
    typeof value.id === "string" &&
    typeof value.slug === "string" &&
    typeof value.name === "string" &&
    typeof value.ticked === "boolean" &&
    typeof value.selection.quantity === "number" &&
    Object.values(value.selection.options).every((choice) => typeof choice === "string")
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
