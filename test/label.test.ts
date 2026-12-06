// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// The browser APIs a test page lacks: observers that never fire by themselves,
// and frames that run on the next tick.
class IO {
  static last: IO | undefined;
  observed = new Set<Element>();
  constructor(public cb: IntersectionObserverCallback) {
    IO.last = this;
  }
  observe(el: Element) {
    this.observed.add(el);
  }
  unobserve(el: Element) {
    this.observed.delete(el);
  }
  disconnect() {
    this.observed.clear();
  }
}
class RO {
  observe() {}
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal("IntersectionObserver", IO);
vi.stubGlobal("ResizeObserver", RO);

const api = await import("../src/index");
const { TIMING } = await import("../src/label");

const host = (el: Element) => api.labels().get(el)!.host;
const shadow = (el: Element) => host(el).shadowRoot!;
const flush = () => new Promise((r) => setTimeout(r, 30));

beforeEach(() => {
  api.stop();
  document.documentElement.lang = "en";
  document.body.innerHTML = "";
});
afterEach(() => {
  api.stop();
  vi.useRealTimers();
});

describe("finding the elements", () => {
  it("labels every element with data-ai, once, and a picture through its image", () => {
    document.body.innerHTML = `
      <figure><img id="a" data-ai src="a.png" alt=""></figure>
      <img id="plain" src="b.png" alt="">
      <picture id="p" data-ai><source srcset="c.avif"><img id="pi" src="c.png" alt=""></picture>
      <div id="d" data-ai="modified"></div>`;
    api.start();
    const found = [...api.labels().keys()].map((e) => e.id).sort();
    expect(found).toEqual(["a", "d", "p"]);
  });

  it("puts the label beside the element, never inside a link, and makes its container positioned", () => {
    document.body.innerHTML = `<div id="card"><a id="link" href="/post"><img id="a" data-ai src="a.png" alt=""></a></div>`;
    api.start();
    const card = document.getElementById("card")!;
    const link = document.getElementById("link")!;
    const h = host(document.getElementById("a")!);
    expect(h.parentElement).toBe(card);
    expect(h.previousElementSibling).toBe(link);
    expect(link.contains(h)).toBe(false);
    expect(card.style.position).toBe("relative");
    api.stop();
    expect(card.style.position).toBe("");
    expect(document.querySelector("widar-ai-label")).toBeNull();
  });

  it("keeps a container's own position", () => {
    document.body.innerHTML = `<div id="c" style="position: absolute"><img id="a" data-ai src="a.png" alt=""></div>`;
    api.start();
    expect(document.getElementById("c")!.style.position).toBe("absolute");
  });

  it("follows the page: new elements get a label, removed ones lose it", async () => {
    api.start();
    const img = document.createElement("img");
    img.setAttribute("data-ai", "");
    document.body.append(img);
    await flush();
    expect(api.labels().has(img)).toBe(true);
    img.remove();
    await flush();
    expect(api.labels().has(img)).toBe(false);
    expect(document.querySelector("widar-ai-label")).toBeNull();
  });

  it("drops the label when data-ai is removed", async () => {
    document.body.innerHTML = `<img id="a" data-ai src="a.png" alt="">`;
    api.start();
    const a = document.getElementById("a")!;
    a.removeAttribute("data-ai");
    await flush();
    expect(api.labels().has(a)).toBe(false);
  });
});

describe("what the label says", () => {
  it("says generated for an image, in the page's language", () => {
    document.documentElement.lang = "sv";
    document.body.innerHTML = `<img id="a" data-ai src="a.png" alt="">`;
    api.start();
    const root = shadow(document.getElementById("a")!);
    expect(root.querySelector(".word")!.textContent).toBe("GENERERAD");
    expect(root.querySelector(".pill")!.getAttribute("aria-label")).toBe("Den här bilden har genererats med AI.");
    expect(root.querySelector(".card p")!.textContent).toBe("Den här bilden har genererats med AI.");
    expect(root.querySelector(".label")!.getAttribute("lang")).toBe("sv");
  });

  it("says modified, and content for an element that is not an image", () => {
    document.body.innerHTML = `<div id="d" data-ai="modified"></div>`;
    api.start();
    const root = shadow(document.getElementById("d")!);
    expect(root.querySelector(".word")!.textContent).toBe("MODIFIED");
    expect(root.querySelector(".pill")!.getAttribute("aria-label")).toBe("This content was partly modified with AI.");
  });

  it("changes when the attributes change", async () => {
    document.body.innerHTML = `<img id="a" data-ai src="a.png" alt="">`;
    api.start();
    const a = document.getElementById("a")!;
    a.setAttribute("data-ai", "modified");
    a.setAttribute("data-ai-lang", "de");
    await flush();
    expect(shadow(a).querySelector(".word")!.textContent).toBe("VERÄNDERT");
  });

  it("draws the Commission's icon in its own colours", () => {
    document.body.innerHTML = `<img id="a" data-ai src="a.png" alt=""><img id="b" data-ai data-ai-tone="white" src="b.png" alt="">`;
    api.start();
    const fills = (id: string) => [...shadow(document.getElementById(id)!).querySelectorAll("path")].map((p) => p.getAttribute("fill"));
    expect(fills("a")).toEqual(["#000000", "#ffffff", "#ffffff"]);
    expect(fills("b")).toEqual(["#ffffff", "#1d1d1b", "#1d1d1b"]);
  });

  it("links to a check page only over https", () => {
    document.body.innerHTML = `
      <img id="a" data-ai data-ai-verify="https://widar.com/verify/example" src="a.png" alt="">
      <img id="b" data-ai data-ai-verify="javascript:alert(1)" src="b.png" alt="">
      <img id="c" data-ai data-ai-verify="http://example.com/check" src="c.png" alt="">`;
    api.start();
    const link = (id: string) => shadow(document.getElementById(id)!).querySelector("a")!;
    expect(link("a").href).toBe("https://widar.com/verify/example");
    expect(link("a").textContent).toBe("Check this image");
    expect(link("a").rel).toBe("noopener noreferrer");
    expect(link("b").hasAttribute("href")).toBe(false);
    expect(link("b").hidden).toBe(true);
    expect(link("c").hasAttribute("href")).toBe(false);
  });

  it("takes a corner from data-ai-position", () => {
    document.body.innerHTML = `<img id="a" data-ai data-ai-position="bottom-right" src="a.png" alt=""><img id="b" data-ai data-ai-position="nowhere" src="b.png" alt="">`;
    api.start();
    expect(shadow(document.getElementById("a")!).querySelector<HTMLElement>(".label")!.dataset.pos).toBe("br");
    expect(shadow(document.getElementById("b")!).querySelector<HTMLElement>(".label")!.dataset.pos).toBe("tl");
  });
});

describe("the timeline", () => {
  it("shows the icon, opens the word for 4 seconds, closes it, then rests", () => {
    vi.useFakeTimers();
    document.body.innerHTML = `<img id="a" data-ai src="a.png" alt="">`;
    api.start();
    const label = api.labels().get(document.getElementById("a")!)!;
    expect(label.current).toBe("hidden");
    label.reveal();
    expect(label.current).toBe("shown");
    vi.advanceTimersByTime(TIMING.open);
    expect(label.current).toBe("expanded");
    vi.advanceTimersByTime(TIMING.expand + TIMING.hold - 1);
    expect(label.current).toBe("expanded");
    vi.advanceTimersByTime(1);
    expect(label.current).toBe("collapsed");
    vi.advanceTimersByTime(TIMING.collapse + TIMING.rest);
    expect(label.current).toBe("resting");
    label.reveal();
    expect(label.current).toBe("resting");
  });

  it("rests at the chosen opacity, never below 25%", () => {
    document.body.innerHTML = `<img id="a" data-ai src="a.png" alt="">`;
    api.start({ restingOpacity: 0.1 });
    const frame = shadow(document.getElementById("a")!).querySelector<HTMLElement>(".label")!;
    expect(frame.style.getPropertyValue("--rest")).toBe("0.25");
    api.start({ restingOpacity: 0.6 });
    expect(frame.style.getPropertyValue("--rest")).toBe("0.6");
  });

  it("holds the word as long as asked, within 3 to 15 seconds", () => {
    vi.useFakeTimers();
    document.body.innerHTML = `<img id="a" data-ai src="a.png" alt="">`;
    api.start({ hold: 60000 });
    const label = api.labels().get(document.getElementById("a")!)!;
    label.reveal();
    vi.advanceTimersByTime(TIMING.open + TIMING.expand + 15000);
    expect(label.current).toBe("collapsed");
  });
});

describe("the second layer", () => {
  it("opens on a tap and closes on Escape, without following the link around the image", () => {
    document.body.innerHTML = `<a id="link" href="#post"><img id="a" data-ai src="a.png" alt=""></a>`;
    api.start();
    const root = shadow(document.getElementById("a")!);
    const pill = root.querySelector<HTMLButtonElement>(".pill")!;
    let followed = false;
    document.getElementById("link")!.addEventListener("click", () => (followed = true));
    pill.click();
    expect(pill.getAttribute("aria-expanded")).toBe("true");
    expect(followed).toBe(false);
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(pill.getAttribute("aria-expanded")).toBe("false");
  });
});
