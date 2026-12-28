import { useSyncExternalStore } from "react";

/**
 * A value kept in this browser (localStorage), shared by every component and tab that uses it.
 * `parse` gets whatever was stored, or null, and must always return something usable.
 * Where storage is blocked, the value lasts until the page is reloaded.
 */
export function createBrowserStore<T>(key: string, parse: (stored: unknown) => T) {
  const listeners = new Set<() => void>();
  let raw: string | null | undefined;
  let value: T;
  let blocked = false;

  function get(): T {
    const next = blocked ? raw : readStorage();
    if (raw === undefined || next !== raw) {
      raw = next ?? null;
      value = parse(parseJson(raw));
    }
    return value;
  }

  function set(next: T) {
    raw = JSON.stringify(next);
    value = next;
    try {
      localStorage.setItem(key, raw);
    } catch {
      blocked = true;
    }
    listeners.forEach((listener) => listener());
  }

  function readStorage(): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      blocked = true;
      return raw ?? null;
    }
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    window.addEventListener("storage", listener);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", listener);
    };
  }

  return {
    get,
    set,
    /** The value, or undefined while the page is still the server's HTML. */
    useValue: (): T | undefined => useSyncExternalStore<T | undefined>(subscribe, get, () => undefined),
  };
}

function parseJson(text: string | null): unknown {
  try {
    return text === null ? null : JSON.parse(text);
  } catch {
    return null;
  }
}
