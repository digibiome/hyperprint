import { createBrowserStore } from "../browser-store";
import { parseBag } from "./bag";

/** The bag lives in the customer's browser, so it needs no account. */
export const bagStore = createBrowserStore("hyperprint-bag", parseBag);
