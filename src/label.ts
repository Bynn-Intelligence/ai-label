import { ICON_COLOURS, ICON_CIRCLE, ICON_LETTERS, ICON_VIEWBOX } from "./icon";
import { languageFor, STRINGS, type Kind } from "./i18n";
import { CSS } from "./styles";

export type Position = "tl" | "tr" | "bl" | "br";
export type Tone = "black" | "white";
export type State = "hidden" | "shown" | "expanded" | "collapsed" | "resting";

/** The timeline after an element first comes into view, in milliseconds. */
export const TIMING = {
  /** The icon fades in; then the word opens. */
  open: 300,
  /** The word opens. */
  expand: 420,
  /** How long the word stays. */
  hold: 4000,
  /** The word closes. */
  collapse: 360,
  /** After the word has closed, before the icon fades. */
  rest: 1000,
} as const;

export interface Settings {
  lang?: string;
  hold: number;
  rest: number;
}

const POSITIONS: Record<string, Position> = {
  "top-left": "tl",
  "top-right": "tr",
  "bottom-left": "bl",
  "bottom-right": "br",
};

const SVG = "http://www.w3.org/2000/svg";

const HOST_STYLE: Array<[string, string]> = [
  ["position", "absolute"],
  ["display", "block"],
  ["width", "0"],
  ["height", "0"],
  ["margin", "0"],
  ["padding", "0"],
  ["border", "0"],
  ["z-index", "1"],
  ["pointer-events", "none"],
  ["transform", "none"],
  ["float", "none"],
];
export const TAG = "widar-ai-label";

let sheet: CSSStyleSheet | null | undefined;
const styleSheet = (): CSSStyleSheet | null => {
  if (sheet !== undefined) return sheet;
  try {
    const s = new CSSStyleSheet();
    s.replaceSync(CSS);
    sheet = s;
  } catch {
    sheet = null;
  }
  return sheet;
};

let seq = 0;

export const kindOf = (el: Element): Kind => (el.getAttribute("data-ai")?.trim().toLowerCase() === "modified" ? "modified" : "generated");
export const positionOf = (el: Element): Position => POSITIONS[el.getAttribute("data-ai-position")?.trim().toLowerCase() ?? ""] ?? "tl";
export const toneOf = (el: Element): Tone => (el.getAttribute("data-ai-tone")?.trim().toLowerCase() === "white" ? "white" : "black");

/** The publisher's link to a page where anyone can check the file: https only. */
export const verifyOf = (el: Element): string | undefined => {
  const raw = el.getAttribute("data-ai-verify")?.trim();
  if (!raw) return undefined;
  try {
    const url = new URL(raw, el.ownerDocument.baseURI);
    return url.protocol === "https:" ? url.href : undefined;
  } catch {
    return undefined;
  }
};

/** The element whose box the label sits on: a picture's image, or the element itself. */
export const boxOf = (el: Element): Element => (el.localName === "picture" ? el.querySelector("img") ?? el : el);

const isImage = (el: Element) => el.localName === "img" || el.localName === "picture" || el.localName === "svg";

/** The icon's size for an element of a given width, in CSS pixels. */
export const sizeFor = (width: number): number => (width < 120 ? 18 : width < 280 ? 20 : width < 640 ? 24 : 28);

/** How far the icon sits from the corner, allowing for a rounded corner. */
export const insetFor = (size: number, radius: number): number => Math.round(size * 0.4 + radius * 0.29);

/**
 * One label: the Commission's icon over a corner of one element, opening
 * to its word on first view, then resting faintly; its second layer on
 * hover, focus or tap.
 */
export class Label {
  readonly target: Element;
  readonly host: HTMLElement;
  private readonly root: ShadowRoot;
  private readonly frame: HTMLDivElement;
  private readonly pill: HTMLButtonElement;
  private readonly word: HTMLSpanElement;
  private readonly card: HTMLDivElement;
  private readonly text: HTMLParagraphElement;
  private readonly link: HTMLAnchorElement;
  private readonly popover: boolean;
  private state: State = "hidden";
  private timer: ReturnType<typeof setTimeout> | undefined;
  private hoverTimer: ReturnType<typeof setTimeout> | undefined;
  private pinned = false;
  private hovering = false;
  private x = 0;
  private y = 0;
  private settings: Settings;
  private readonly cleanup: Array<() => void> = [];

  constructor(target: Element, settings: Settings) {
    this.target = target;
    this.settings = settings;
    const doc = target.ownerDocument;
    this.host = doc.createElement(TAG);
    this.host.setAttribute("data-widar-ai-label", "");
    // Inline, so a page's own CSS for unknown elements cannot move or hide it.
    for (const [k, v] of HOST_STYLE) this.host.style.setProperty(k, v, "important");
    this.root = this.host.attachShadow({ mode: "open" });
    const s = styleSheet();
    if (s && "adoptedStyleSheets" in this.root) this.root.adoptedStyleSheets = [s];
    else {
      const style = doc.createElement("style");
      style.textContent = CSS;
      this.root.append(style);
    }
    const id = `widar-ai-label-${++seq}`;
    this.frame = doc.createElement("div");
    this.frame.className = "label";
    this.frame.dataset.state = "hidden";

    this.pill = doc.createElement("button");
    this.pill.type = "button";
    this.pill.className = "pill";
    this.pill.setAttribute("aria-expanded", "false");
    this.pill.setAttribute("aria-controls", id);
    const svg = doc.createElementNS(SVG, "svg");
    svg.setAttribute("class", "dot");
    svg.setAttribute("viewBox", ICON_VIEWBOX);
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    const circle = doc.createElementNS(SVG, "path");
    circle.setAttribute("d", ICON_CIRCLE);
    circle.setAttribute("fill-rule", "evenodd");
    svg.append(circle);
    for (const d of ICON_LETTERS) {
      const p = doc.createElementNS(SVG, "path");
      p.setAttribute("d", d);
      svg.append(p);
    }
    this.word = doc.createElement("span");
    this.word.className = "word";
    this.word.setAttribute("aria-hidden", "true");
    this.pill.append(svg, this.word);

    this.card = doc.createElement("div");
    this.card.className = "card";
    this.card.id = id;
    this.popover = typeof (this.card as HTMLElement & { showPopover?: unknown }).showPopover === "function";
    if (this.popover) this.card.setAttribute("popover", "manual");
    else {
      this.card.classList.add("inline");
      this.card.hidden = true;
    }
    this.text = doc.createElement("p");
    this.link = doc.createElement("a");
    this.link.target = "_blank";
    this.link.rel = "noopener noreferrer";
    this.card.append(this.text, this.link);
    this.frame.append(this.pill, this.card);
    this.root.append(this.frame);

    this.wire();
    this.update();
  }

  /** Reads the element's attributes and the page's language again. */
  update(settings: Settings = this.settings): void {
    this.settings = settings;
    const el = this.target;
    const kind = kindOf(el);
    const browser = typeof navigator === "undefined" ? [] : navigator.languages ?? [navigator.language];
    const lang = languageFor(el, settings.lang, browser);
    const t = STRINGS[lang] ?? STRINGS.en!;
    const image = isImage(el);
    const sentence = kind === "modified" ? (image ? t.imageModified : t.contentModified) : image ? t.imageGenerated : t.contentGenerated;
    this.frame.lang = lang;
    this.frame.dataset.pos = positionOf(el);
    this.frame.dataset.tone = toneOf(el);
    this.frame.style.setProperty("--rest", String(settings.rest));
    this.word.textContent = (kind === "modified" ? t.modified : t.generated).toLocaleUpperCase(lang);
    this.pill.setAttribute("aria-label", sentence);
    const colours = ICON_COLOURS[toneOf(el)];
    const [circle, ...letters] = Array.from(this.pill.querySelectorAll("path"));
    circle?.setAttribute("fill", colours.circle);
    for (const l of letters) l.setAttribute("fill", colours.letters);
    this.text.textContent = sentence;
    const verify = verifyOf(el);
    if (verify) {
      this.link.href = verify;
      this.link.textContent = image ? t.checkImage : t.checkContent;
      this.link.hidden = false;
    } else {
      this.link.removeAttribute("href");
      this.link.textContent = "";
      this.link.hidden = true;
    }
    this.place();
  }

  /** Puts the label on the element's corner. Hidden while the element has no size. */
  place(): void {
    const box = boxOf(this.target).getBoundingClientRect();
    if (box.width < 1 || box.height < 1 || !this.host.isConnected) {
      this.host.style.setProperty("display", "none", "important");
      return;
    }
    this.host.style.setProperty("display", "block", "important");
    const d = sizeFor(box.width);
    const radius = parseFloat(getComputedStyle(boxOf(this.target)).borderTopLeftRadius) || 0;
    const m = insetFor(d, Math.min(radius, box.width / 2, box.height / 2));
    this.frame.style.setProperty("--d", `${d}px`);
    this.frame.style.setProperty("--w", `${this.pill.offsetWidth || d}px`);
    const pos = this.frame.dataset.pos as Position;
    // The host's own box sits at its containing block's origin plus (x, y),
    // whatever that containing block is: measure it, then move by the gap.
    const at = this.host.getBoundingClientRect();
    const ox = at.left - this.x;
    const oy = at.top - this.y;
    const cx = pos === "tr" || pos === "br" ? box.right - m : box.left + m;
    const cy = pos === "bl" || pos === "br" ? box.bottom - m : box.top + m;
    this.x = Math.round((cx - ox) * 100) / 100;
    this.y = Math.round((cy - oy) * 100) / 100;
    this.host.style.setProperty("left", `${this.x}px`, "important");
    this.host.style.setProperty("top", `${this.y}px`, "important");
    if (this.isOpen()) this.placeCard();
  }

  get current(): State {
    return this.state;
  }

  /** The element came into view for the first time: play the timeline once. */
  reveal(): void {
    if (this.state !== "hidden") return;
    this.set("shown");
    this.after(TIMING.open, () => this.expand());
  }

  private expand(): void {
    this.set("expanded");
    this.after(TIMING.expand + this.settings.hold, () => this.collapse());
  }

  private collapse(): void {
    // Not while someone is reading it.
    if (this.hovering || this.isOpen()) {
      this.after(500, () => this.collapse());
      return;
    }
    this.set("collapsed");
    this.after(TIMING.collapse + TIMING.rest, () => this.set("resting"));
  }

  private set(state: State): void {
    this.state = state;
    this.frame.dataset.state = state;
  }

  private after(ms: number, fn: () => void): void {
    clearTimeout(this.timer);
    this.timer = setTimeout(fn, ms);
  }

  private isOpen(): boolean {
    return this.popover ? this.card.matches(":popover-open") : !this.card.hidden;
  }

  private open(pinned: boolean): void {
    clearTimeout(this.hoverTimer);
    this.pinned = this.pinned || pinned;
    this.frame.setAttribute("data-active", "");
    if (this.state === "hidden") this.reveal();
    if (this.isOpen()) return;
    if (this.popover) (this.card as HTMLElement & { showPopover(): void }).showPopover();
    else this.card.hidden = false;
    this.pill.setAttribute("aria-expanded", "true");
    this.placeCard();
    const doc = this.target.ownerDocument;
    const view = doc.defaultView;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        this.close();
        this.pill.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      if (!e.composedPath().includes(this.host)) this.close();
    };
    const onMove = () => this.placeCard();
    doc.addEventListener("keydown", onKey, true);
    doc.addEventListener("pointerdown", onDown, true);
    view?.addEventListener("scroll", onMove, { capture: true, passive: true });
    view?.addEventListener("resize", onMove, { passive: true });
    this.closeListeners = () => {
      doc.removeEventListener("keydown", onKey, true);
      doc.removeEventListener("pointerdown", onDown, true);
      view?.removeEventListener("scroll", onMove, { capture: true });
      view?.removeEventListener("resize", onMove);
    };
  }

  private closeListeners: (() => void) | undefined;

  close(): void {
    clearTimeout(this.hoverTimer);
    this.pinned = false;
    if (!this.hovering) this.frame.removeAttribute("data-active");
    this.closeListeners?.();
    this.closeListeners = undefined;
    if (!this.isOpen()) return;
    if (this.popover) (this.card as HTMLElement & { hidePopover(): void }).hidePopover();
    else this.card.hidden = true;
    this.pill.setAttribute("aria-expanded", "false");
  }

  /** The second layer below the icon, or above it when there is no room below. */
  private placeCard(): void {
    if (!this.popover) return;
    const view = this.target.ownerDocument.defaultView;
    if (!view) return;
    const r = this.pill.getBoundingClientRect();
    const d = r.height;
    const pos = this.frame.dataset.pos as Position;
    const right = pos === "tr" || pos === "br";
    // the icon's own circle, not the clipped pill
    const iconLeft = right ? r.right - d : r.left;
    const c = this.card.getBoundingClientRect();
    const vw = view.innerWidth;
    const vh = view.innerHeight;
    let top = r.bottom + 6;
    let originY = "top";
    if (top + c.height > vh - 8 && r.top - 6 - c.height >= 8) {
      top = r.top - 6 - c.height;
      originY = "bottom";
    }
    let left = right ? iconLeft + d - c.width : iconLeft;
    left = Math.max(8, Math.min(left, vw - c.width - 8));
    this.card.style.setProperty("top", `${Math.round(top)}px`);
    this.card.style.setProperty("left", `${Math.round(left)}px`);
    this.card.style.setProperty("--origin", `${originY} ${right ? "right" : "left"}`);
  }

  private wire(): void {
    const on = <K extends keyof HTMLElementEventMap>(el: HTMLElement, type: K, fn: (e: HTMLElementEventMap[K]) => void) => {
      el.addEventListener(type, fn as EventListener);
      this.cleanup.push(() => el.removeEventListener(type, fn as EventListener));
    };
    const enter = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      this.hovering = true;
      this.frame.setAttribute("data-active", "");
      clearTimeout(this.hoverTimer);
      if (!this.isOpen()) this.hoverTimer = setTimeout(() => this.open(false), 120);
    };
    const leave = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      this.hovering = false;
      clearTimeout(this.hoverTimer);
      this.hoverTimer = setTimeout(() => {
        if (this.pinned) return;
        this.close();
        this.frame.removeAttribute("data-active");
      }, 180);
    };
    on(this.pill, "pointerenter", enter);
    on(this.pill, "pointerleave", leave);
    on(this.card, "pointerenter", enter);
    on(this.card, "pointerleave", leave);
    on(this.pill, "click", (e) => {
      // never the click of a link or button the image sits in
      e.preventDefault();
      e.stopPropagation();
      if (this.isOpen() && this.pinned) this.close();
      else this.open(true);
    });
    on(this.pill, "focus", () => {
      if (this.pill.matches(":focus-visible")) this.open(false);
    });
    on(this.card, "click", (e) => e.stopPropagation());
    on(this.frame, "focusout", (e) => {
      const next = e.relatedTarget as Node | null;
      if (next && (this.frame.contains(next) || this.card.contains(next))) return;
      if (!this.hovering) this.close();
    });
  }

  destroy(): void {
    clearTimeout(this.timer);
    clearTimeout(this.hoverTimer);
    this.close();
    for (const c of this.cleanup.splice(0)) c();
    this.host.remove();
  }
}
