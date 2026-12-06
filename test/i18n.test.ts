// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { languageFor, LANGUAGES, STRINGS, supported } from "../src/i18n";

const KEYS = ["generated", "modified", "imageGenerated", "imageModified", "contentGenerated", "contentModified", "checkImage", "checkContent"] as const;

describe("the label's words", () => {
  it("cover the 24 official languages of the EU and Norwegian", () => {
    const eu = ["bg", "cs", "da", "de", "el", "en", "es", "et", "fi", "fr", "ga", "hr", "hu", "it", "lt", "lv", "mt", "nl", "pl", "pt", "ro", "sk", "sl", "sv"];
    for (const l of eu) expect(LANGUAGES).toContain(l);
    expect(LANGUAGES).toContain("nb");
  });

  it.each(LANGUAGES)("%s has every string, plain, without dashes", (lang) => {
    const t = STRINGS[lang]!;
    for (const k of KEYS) {
      const v = t[k];
      expect(v, `${lang}.${k}`).toBeTruthy();
      expect(v).toBe(v.trim());
      expect(v).not.toMatch(/[\u2013\u2014]|\s{2}/);
    }
    for (const k of ["imageGenerated", "imageModified", "contentGenerated", "contentModified"] as const) expect(t[k]).toMatch(/\.$/);
    expect(t.generated).not.toBe(t.modified);
    expect(t.imageGenerated).not.toBe(t.contentGenerated);
  });
});

describe("the language", () => {
  it("matches a tag to its base language", () => {
    expect(supported("de-AT")).toBe("de");
    expect(supported("pt_BR")).toBe("pt");
    expect(supported("SV")).toBe("sv");
    expect(supported("no")).toBe("nb");
    expect(supported("nn-NO")).toBe("nb");
    expect(supported("xx")).toBeUndefined();
    expect(supported("")).toBeUndefined();
    expect(supported(null)).toBeUndefined();
  });

  it("prefers the element's own, then the option, then the nearest lang, then the browser, then English", () => {
    document.body.innerHTML = `<div lang="fr"><img id="a" data-ai><img id="b" data-ai data-ai-lang="de"></div><img id="c" data-ai>`;
    document.documentElement.removeAttribute("lang");
    const a = document.getElementById("a")!;
    const b = document.getElementById("b")!;
    const c = document.getElementById("c")!;
    expect(languageFor(b, "sv")).toBe("de");
    expect(languageFor(a, "sv")).toBe("sv");
    expect(languageFor(a)).toBe("fr");
    expect(languageFor(c, undefined, ["zz", "fi-FI"])).toBe("fi");
    expect(languageFor(c, undefined, ["zz"])).toBe("en");
  });
});
