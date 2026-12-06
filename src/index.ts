import { boxOf, Label, TAG, TIMING, type Settings } from "./label";

export { LANGUAGES, STRINGS, supported as supportedLanguage } from "./i18n";
export type { Kind, Strings } from "./i18n";
export type { Position, State, Tone } from "./label";
export { TIMING };

export const VERSION = "1.0.0";

export interface Options {
  /** The language of every label, instead of the page's. A label's own data-ai-lang still wins. */
  lang?: string;
  /** How long the word stays open on first view, in milliseconds: 3000 to 15000. Default 4000. */
  hold?: number;
  /** The icon's opacity at rest: 0.25 to 1. Default 0.25. */
  restingOpacity?: number;
}

/** Every element that asks for a label. */
export const SELECTOR = "[data-ai]";
const WATCHED = ["data-ai", "data-ai-lang", "data-ai-position", "data-ai-tone", "data-ai-verify", "lang"];
/** Climbed through when choosing where the label goes: never inside a link, a button or a picture. */
const CLIMB = new Set(["a", "button", "label", "summary", "picture"]);

const clamp = (n: number, lo: number, hi: number) => (Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo);

interface Entry {
  label: Label;
  visible: boolean;
  /** A container we made positioned, so the label moves with the element; restored on stop. */
  container?: HTMLElement;
}

const entries = new Map<Element, Entry>();
const changed = new Map<HTMLElement, string>();
let settings: Settings = { hold: TIMING.hold, rest: 0.25 };
let running = false;
let io: IntersectionObserver | undefined;
let ro: ResizeObserver | undefined;
let mo: MutationObserver | undefined;
let pendingScan = 0;
let pendingPlace = 0;

const browser = () => typeof window !== "undefined" && typeof document !== "undefined";

const define = () => {
  if (typeof customElements !== "undefined" && !customElements.get(TAG)) {
    customElements.define(TAG, class extends HTMLElement {});
  }
};

/** Whether an element asks for a label of its own (an image inside a labelled picture does not). */
const wanted = (el: Element) => {
  if (el.localName === TAG || el.closest(TAG)) return false;
  if (el.localName === "img" && el.parentElement?.localName === "picture" && el.parentElement.hasAttribute("data-ai")) return false;
  if (el.localName === "source") return false;
  return true;
};

/** Where the label goes: beside the element, outside any inline wrapper, link or button. */
const anchorOf = (el: Element): { anchor: Element; parent: HTMLElement } | undefined => {
  let anchor: Element = el.localName === "img" && el.parentElement?.localName === "picture" ? el.parentElement : el;
  let parent = anchor.parentElement;
  while (parent && parent !== parent.ownerDocument.body) {
    const display = getComputedStyle(parent).display;
    if (display !== "inline" && display !== "contents" && !CLIMB.has(parent.localName)) break;
    anchor = parent;
    parent = parent.parentElement;
  }
  return parent ? { anchor, parent } : undefined;
};

const ready = (el: Element) => {
  const box = boxOf(el);
  if (box instanceof HTMLImageElement && (!box.complete || box.naturalWidth === 0)) return false;
  const r = box.getBoundingClientRect();
  return r.width >= 1 && r.height >= 1;
};

const tryReveal = (el: Element, entry: Entry) => {
  if (!entry.visible || document.visibilityState === "hidden" || !ready(el)) return;
  entry.label.place();
  entry.label.reveal();
};

const add = (el: Element) => {
  const spot = anchorOf(el);
  if (!spot) return;
  const label = new Label(el, settings);
  spot.anchor.after(label.host);
  const entry: Entry = { label, visible: false };
  const { parent } = spot;
  const doc = el.ownerDocument;
  if (parent !== doc.body && parent !== doc.documentElement && ["static", ""].includes(getComputedStyle(parent).position)) {
    if (!changed.has(parent)) changed.set(parent, parent.style.getPropertyValue("position"));
    parent.style.setProperty("position", "relative");
    entry.container = parent;
  }
  entries.set(el, entry);
  label.place();
  io?.observe(el);
  ro?.observe(boxOf(el));
  ro?.observe(parent);
  const box = boxOf(el);
  if (box instanceof HTMLImageElement) {
    const onLoad = () => {
      schedulePlace();
      tryReveal(el, entry);
    };
    box.addEventListener("load", onLoad);
    const destroy = label.destroy.bind(label);
    label.destroy = () => {
      box.removeEventListener("load", onLoad);
      destroy();
    };
  }
};

const remove = (el: Element) => {
  const entry = entries.get(el);
  if (!entry) return;
  io?.unobserve(el);
  ro?.unobserve(boxOf(el));
  entry.label.destroy();
  entries.delete(el);
  const c = entry.container;
  if (c && ![...entries.values()].some((e) => e.container === c)) {
    const before = changed.get(c) ?? "";
    if (before) c.style.setProperty("position", before);
    else c.style.removeProperty("position");
    changed.delete(c);
  }
};

const scan = () => {
  pendingScan = 0;
  if (!running) return;
  const found = new Set<Element>();
  for (const el of document.querySelectorAll(SELECTOR)) if (wanted(el)) found.add(el);
  for (const el of [...entries.keys()]) if (!found.has(el) || !el.isConnected) remove(el);
  for (const el of found) if (!entries.has(el)) add(el);
};

const scheduleScan = () => {
  if (!pendingScan) pendingScan = requestAnimationFrame(scan);
};

const placeAll = () => {
  pendingPlace = 0;
  for (const [el, entry] of entries) {
    if (entry.visible || entry.label.current !== "hidden") entry.label.place();
    else if (!ready(el)) entry.label.place();
  }
};

const schedulePlace = () => {
  if (!pendingPlace) pendingPlace = requestAnimationFrame(placeAll);
};

const onVisibility = () => {
  if (document.visibilityState !== "visible") return;
  for (const [el, entry] of entries) tryReveal(el, entry);
};

/**
 * Starts labelling: every element with a data-ai attribute, now and as the
 * page changes. Runs by itself when the script loads; call it again to
 * change the options.
 */
export function start(options: Options = {}): void {
  if (!browser()) return;
  settings = {
    lang: options.lang,
    hold: clamp(options.hold ?? TIMING.hold, 3000, 15000),
    rest: clamp(options.restingOpacity ?? 0.25, 0.25, 1),
  };
  if (running) {
    scan();
    for (const e of entries.values()) e.label.update(settings);
    return;
  }
  if (document.readyState === "loading") {
    if (!waiting) {
      waiting = true;
      document.addEventListener("DOMContentLoaded", () => {
        waiting = false;
        if (!running) init();
      }, { once: true });
    }
    return;
  }
  init();
}

let waiting = false;

const init = () => {
  running = true;
  define();
  io = new IntersectionObserver(
    (list) => {
      for (const e of list) {
        const entry = entries.get(e.target);
        if (!entry) continue;
        entry.visible = e.isIntersecting;
        if (e.isIntersecting) tryReveal(e.target, entry);
      }
    },
    { rootMargin: "0px 0px -12% 0px", threshold: 0 },
  );
  ro = new ResizeObserver(schedulePlace);
  ro.observe(document.documentElement);
  mo = new MutationObserver((records) => {
    for (const r of records) {
      if (r.type === "attributes") {
        if (r.attributeName === "lang") {
          for (const e of entries.values()) e.label.update(settings);
          continue;
        }
        const el = r.target as Element;
        const entry = entries.get(el);
        if (entry && el.hasAttribute("data-ai")) entry.label.update(settings);
        else scheduleScan();
      } else scheduleScan();
    }
  });
  mo.observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: WATCHED });
  document.addEventListener("visibilitychange", onVisibility);
  scan();
};

/** Stops labelling and removes every label. */
export function stop(): void {
  if (!running) return;
  running = false;
  for (const el of [...entries.keys()]) remove(el);
  io?.disconnect();
  ro?.disconnect();
  mo?.disconnect();
  io = ro = mo = undefined;
  document.removeEventListener("visibilitychange", onVisibility);
  if (pendingScan) cancelAnimationFrame(pendingScan);
  if (pendingPlace) cancelAnimationFrame(pendingPlace);
  pendingScan = pendingPlace = 0;
}

/** Looks for new or removed labelled elements now, instead of on the next frame. */
export function refresh(): void {
  if (running) scan();
}

/** The labels on the page, for tests and tools. */
export function labels(): ReadonlyMap<Element, Label> {
  return new Map([...entries].map(([el, e]) => [el, e.label]));
}

// Runs by itself on import or from a script tag; start() again changes the options.
if (browser() && !running && !waiting) start();
