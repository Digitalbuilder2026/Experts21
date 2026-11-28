export type Tab = "neighbors" | "compare" | "analogy" | "map" | "lab" | "characters" | "emotion" | "about";
export const TABS: Tab[] = ["neighbors", "compare", "analogy", "map", "lab", "characters", "emotion", "about"];

export interface UrlState {
  tab: Tab;
  model: "classroom" | "cleaned";
  w: string;
  a: string;
  b: string;
  c: string;
  cmp: string;
  set: string;
  book: number;
}

export const DEFAULTS: UrlState = {
  tab: "neighbors",
  model: "classroom",
  w: "love",
  a: "man",
  b: "king",
  c: "woman",
  cmp: "war,peace",
  set: "war,army,battle,soldier;love,happiness,pity,friendship;prince,princess,count,emperor",
  book: 11,
};

const clip = (s: string | null, max = 400) => (s ?? "").slice(0, max);

export function readUrl(search = window.location.search): UrlState {
  const q = new URLSearchParams(search);
  const tab = q.get("tab") as Tab;
  const model = q.get("model");
  const book = Number(q.get("book"));
  return {
    tab: TABS.includes(tab) ? tab : DEFAULTS.tab,
    model: model === "cleaned" ? "cleaned" : "classroom",
    w: clip(q.get("w"), 40) || DEFAULTS.w,
    a: clip(q.get("a"), 40) || DEFAULTS.a,
    b: clip(q.get("b"), 40) || DEFAULTS.b,
    c: clip(q.get("c"), 40) || DEFAULTS.c,
    cmp: clip(q.get("cmp"), 81) || DEFAULTS.cmp,
    set: clip(q.get("set")) || DEFAULTS.set,
    book: Number.isInteger(book) && book >= 1 && book <= 17 ? book : DEFAULTS.book,
  };
}

/** Write only what differs from the defaults, so shared links stay short. */
export function writeUrl(s: UrlState): void {
  const q = new URLSearchParams();
  (Object.keys(s) as (keyof UrlState)[]).forEach((k) => {
    if (s[k] !== DEFAULTS[k]) q.set(k, String(s[k]));
  });
  const url = `${window.location.pathname}${q.toString() ? `?${q}` : ""}`;
  window.history.replaceState(null, "", url);
}
