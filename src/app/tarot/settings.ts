import { useSyncExternalStore } from "react";

export const LANGS = ["vi", "en"] as const;
export const TABLES = ["wood", "felt", "velvet", "stone"] as const;
export const DECK_IDS = ["rws", "marseille", "office"] as const;

export type Lang = (typeof LANGS)[number];
export type TableId = (typeof TABLES)[number];
export type DeckId = (typeof DECK_IDS)[number];
export type Settings = { lang: Lang; table: TableId; deck: DeckId };

const KEY = "tarot-settings";
/** Bản dựng tĩnh luôn dùng giá trị này; trình duyệt đọc lựa chọn đã lưu sau đó. */
const DEFAULTS: Settings = { lang: "vi", table: "wood", deck: "rws" };

const listeners = new Set<() => void>();
let current: Settings | null = null;

function oneOf<T extends string>(all: readonly T[], v: unknown, or: T): T {
  return all.includes(v as T) ? (v as T) : or;
}

/** Lựa chọn hiện tại (chỉ gọi ở trình duyệt). */
export function getSettings(): Settings {
  if (current) return current;
  let saved: Partial<Record<keyof Settings, unknown>> = {};
  try {
    saved = JSON.parse(localStorage.getItem(KEY) ?? "{}") ?? {};
  } catch {
    // Bộ nhớ bị chặn hoặc dữ liệu hỏng: dùng mặc định.
  }
  const browserLang = navigator.language.startsWith("vi") ? "vi" : "en";
  current = {
    lang: oneOf(LANGS, saved.lang, browserLang),
    table: oneOf(TABLES, saved.table, DEFAULTS.table),
    deck: oneOf(DECK_IDS, saved.deck, DEFAULTS.deck),
  };
  return current;
}

export function saveSettings(patch: Partial<Settings>) {
  current = { ...getSettings(), ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    // Không lưu được thì vẫn dùng cho lần này.
  }
  listeners.forEach((fn) => fn());
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export const useSettings = () =>
  useSyncExternalStore(subscribe, getSettings, () => DEFAULTS);
