// The label's words, in the 24 official languages of the European Union and
// Norwegian. "generated" and "modified" follow the Commission's two variants
// of its icon ("fully AI-generated", "partly AI-modified"). The icon itself
// always reads "AI", as the Commission publishes it.

export type Kind = "generated" | "modified";

export interface Strings {
  /** The word the label opens to, beside the icon. Shown in capitals. */
  generated: string;
  modified: string;
  /** The second layer, for an image. */
  imageGenerated: string;
  imageModified: string;
  /** The second layer, for anything else (a video, a canvas, an element with a background). */
  contentGenerated: string;
  contentModified: string;
  /** The link to a page where anyone can check the file, when the publisher gives one. */
  checkImage: string;
  checkContent: string;
}

export const STRINGS: Record<string, Strings> = {
  bg: {
    generated: "генерирано",
    modified: "променено",
    imageGenerated: "Това изображение е генерирано с изкуствен интелект.",
    imageModified: "Това изображение е частично променено с изкуствен интелект.",
    contentGenerated: "Това съдържание е генерирано с изкуствен интелект.",
    contentModified: "Това съдържание е частично променено с изкуствен интелект.",
    checkImage: "Проверете това изображение",
    checkContent: "Проверете това съдържание",
  },
  cs: {
    generated: "vygenerováno",
    modified: "upraveno",
    imageGenerated: "Tento obrázek byl vygenerován pomocí umělé inteligence.",
    imageModified: "Tento obrázek byl částečně upraven pomocí umělé inteligence.",
    contentGenerated: "Tento obsah byl vygenerován pomocí umělé inteligence.",
    contentModified: "Tento obsah byl částečně upraven pomocí umělé inteligence.",
    checkImage: "Ověřit tento obrázek",
    checkContent: "Ověřit tento obsah",
  },
  da: {
    generated: "genereret",
    modified: "ændret",
    imageGenerated: "Dette billede er genereret med AI.",
    imageModified: "Dette billede er delvist ændret med AI.",
    contentGenerated: "Dette indhold er genereret med AI.",
    contentModified: "Dette indhold er delvist ændret med AI.",
    checkImage: "Tjek dette billede",
    checkContent: "Tjek dette indhold",
  },
  de: {
    generated: "generiert",
    modified: "verändert",
    imageGenerated: "Dieses Bild wurde mit KI erzeugt.",
    imageModified: "Dieses Bild wurde teilweise mit KI verändert.",
    contentGenerated: "Dieser Inhalt wurde mit KI erzeugt.",
    contentModified: "Dieser Inhalt wurde teilweise mit KI verändert.",
    checkImage: "Dieses Bild prüfen",
    checkContent: "Diesen Inhalt prüfen",
  },
  el: {
    generated: "δημιουργημένο",
    modified: "τροποποιημένο",
    imageGenerated: "Αυτή η εικόνα δημιουργήθηκε με τεχνητή νοημοσύνη.",
    imageModified: "Αυτή η εικόνα τροποποιήθηκε εν μέρει με τεχνητή νοημοσύνη.",
    contentGenerated: "Αυτό το περιεχόμενο δημιουργήθηκε με τεχνητή νοημοσύνη.",
    contentModified: "Αυτό το περιεχόμενο τροποποιήθηκε εν μέρει με τεχνητή νοημοσύνη.",
    checkImage: "Ελέγξτε αυτή την εικόνα",
    checkContent: "Ελέγξτε αυτό το περιεχόμενο",
  },
  en: {
    generated: "generated",
    modified: "modified",
    imageGenerated: "This image was generated with AI.",
    imageModified: "This image was partly modified with AI.",
    contentGenerated: "This content was generated with AI.",
    contentModified: "This content was partly modified with AI.",
    checkImage: "Check this image",
    checkContent: "Check this content",
  },
  es: {
    generated: "generado",
    modified: "modificado",
    imageGenerated: "Esta imagen se ha generado con IA.",
    imageModified: "Esta imagen se ha modificado parcialmente con IA.",
    contentGenerated: "Este contenido se ha generado con IA.",
    contentModified: "Este contenido se ha modificado parcialmente con IA.",
    checkImage: "Comprobar esta imagen",
    checkContent: "Comprobar este contenido",
  },
  et: {
    generated: "loodud",
    modified: "muudetud",
    imageGenerated: "See pilt on loodud tehisintellektiga.",
    imageModified: "Seda pilti on osaliselt muudetud tehisintellektiga.",
    contentGenerated: "See sisu on loodud tehisintellektiga.",
    contentModified: "Seda sisu on osaliselt muudetud tehisintellektiga.",
    checkImage: "Kontrolli seda pilti",
    checkContent: "Kontrolli seda sisu",
  },
  fi: {
    generated: "luotu",
    modified: "muokattu",
    imageGenerated: "Tämä kuva on luotu tekoälyllä.",
    imageModified: "Tätä kuvaa on osittain muokattu tekoälyllä.",
    contentGenerated: "Tämä sisältö on luotu tekoälyllä.",
    contentModified: "Tätä sisältöä on osittain muokattu tekoälyllä.",
    checkImage: "Tarkista tämä kuva",
    checkContent: "Tarkista tämä sisältö",
  },
  fr: {
    generated: "généré",
    modified: "modifié",
    imageGenerated: "Cette image a été générée avec l’IA.",
    imageModified: "Cette image a été partiellement modifiée avec l’IA.",
    contentGenerated: "Ce contenu a été généré avec l’IA.",
    contentModified: "Ce contenu a été partiellement modifié avec l’IA.",
    checkImage: "Vérifier cette image",
    checkContent: "Vérifier ce contenu",
  },
  ga: {
    generated: "ginte",
    modified: "athraithe",
    imageGenerated: "Gineadh an íomhá seo le hintleacht shaorga.",
    imageModified: "Athraíodh an íomhá seo go páirteach le hintleacht shaorga.",
    contentGenerated: "Gineadh an t-ábhar seo le hintleacht shaorga.",
    contentModified: "Athraíodh an t-ábhar seo go páirteach le hintleacht shaorga.",
    checkImage: "Seiceáil an íomhá seo",
    checkContent: "Seiceáil an t-ábhar seo",
  },
  hr: {
    generated: "generirano",
    modified: "izmijenjeno",
    imageGenerated: "Ova je slika generirana umjetnom inteligencijom.",
    imageModified: "Ova je slika djelomično izmijenjena umjetnom inteligencijom.",
    contentGenerated: "Ovaj je sadržaj generiran umjetnom inteligencijom.",
    contentModified: "Ovaj je sadržaj djelomično izmijenjen umjetnom inteligencijom.",
    checkImage: "Provjerite ovu sliku",
    checkContent: "Provjerite ovaj sadržaj",
  },
  hu: {
    generated: "generált",
    modified: "módosított",
    imageGenerated: "Ezt a képet mesterséges intelligencia hozta létre.",
    imageModified: "Ezt a képet részben mesterséges intelligenciával módosították.",
    contentGenerated: "Ezt a tartalmat mesterséges intelligencia hozta létre.",
    contentModified: "Ezt a tartalmat részben mesterséges intelligenciával módosították.",
    checkImage: "A kép ellenőrzése",
    checkContent: "A tartalom ellenőrzése",
  },
  it: {
    generated: "generato",
    modified: "modificato",
    imageGenerated: "Questa immagine è stata generata con l’IA.",
    imageModified: "Questa immagine è stata modificata in parte con l’IA.",
    contentGenerated: "Questo contenuto è stato generato con l’IA.",
    contentModified: "Questo contenuto è stato modificato in parte con l’IA.",
    checkImage: "Verifica questa immagine",
    checkContent: "Verifica questo contenuto",
  },
  lt: {
    generated: "sugeneruota",
    modified: "pakeista",
    imageGenerated: "Šis vaizdas sugeneruotas dirbtiniu intelektu.",
    imageModified: "Šis vaizdas iš dalies pakeistas dirbtiniu intelektu.",
    contentGenerated: "Šis turinys sugeneruotas dirbtiniu intelektu.",
    contentModified: "Šis turinys iš dalies pakeistas dirbtiniu intelektu.",
    checkImage: "Patikrinti šį vaizdą",
    checkContent: "Patikrinti šį turinį",
  },
  lv: {
    generated: "ģenerēts",
    modified: "mainīts",
    imageGenerated: "Šis attēls ir ģenerēts ar mākslīgo intelektu.",
    imageModified: "Šis attēls ir daļēji mainīts ar mākslīgo intelektu.",
    contentGenerated: "Šis saturs ir ģenerēts ar mākslīgo intelektu.",
    contentModified: "Šis saturs ir daļēji mainīts ar mākslīgo intelektu.",
    checkImage: "Pārbaudīt šo attēlu",
    checkContent: "Pārbaudīt šo saturu",
  },
  mt: {
    generated: "iġġenerat",
    modified: "modifikat",
    imageGenerated: "Din l-immaġni ġiet iġġenerata bl-intelliġenza artifiċjali.",
    imageModified: "Din l-immaġni ġiet modifikata parzjalment bl-intelliġenza artifiċjali.",
    contentGenerated: "Dan il-kontenut ġie ġġenerat bl-intelliġenza artifiċjali.",
    contentModified: "Dan il-kontenut ġie modifikat parzjalment bl-intelliġenza artifiċjali.",
    checkImage: "Iċċekkja din l-immaġni",
    checkContent: "Iċċekkja dan il-kontenut",
  },
  nb: {
    generated: "generert",
    modified: "endret",
    imageGenerated: "Dette bildet er generert med KI.",
    imageModified: "Dette bildet er delvis endret med KI.",
    contentGenerated: "Dette innholdet er generert med KI.",
    contentModified: "Dette innholdet er delvis endret med KI.",
    checkImage: "Sjekk dette bildet",
    checkContent: "Sjekk dette innholdet",
  },
  nl: {
    generated: "gegenereerd",
    modified: "bewerkt",
    imageGenerated: "Deze afbeelding is gegenereerd met AI.",
    imageModified: "Deze afbeelding is deels bewerkt met AI.",
    contentGenerated: "Deze inhoud is gegenereerd met AI.",
    contentModified: "Deze inhoud is deels bewerkt met AI.",
    checkImage: "Deze afbeelding controleren",
    checkContent: "Deze inhoud controleren",
  },
  pl: {
    generated: "wygenerowano",
    modified: "zmieniono",
    imageGenerated: "Ten obraz został wygenerowany przy użyciu AI.",
    imageModified: "Ten obraz został częściowo zmieniony przy użyciu AI.",
    contentGenerated: "Ta treść została wygenerowana przy użyciu AI.",
    contentModified: "Ta treść została częściowo zmieniona przy użyciu AI.",
    checkImage: "Sprawdź ten obraz",
    checkContent: "Sprawdź tę treść",
  },
  pt: {
    generated: "gerado",
    modified: "modificado",
    imageGenerated: "Esta imagem foi gerada com IA.",
    imageModified: "Esta imagem foi parcialmente modificada com IA.",
    contentGenerated: "Este conteúdo foi gerado com IA.",
    contentModified: "Este conteúdo foi parcialmente modificado com IA.",
    checkImage: "Verificar esta imagem",
    checkContent: "Verificar este conteúdo",
  },
  ro: {
    generated: "generat",
    modified: "modificat",
    imageGenerated: "Această imagine a fost generată cu IA.",
    imageModified: "Această imagine a fost modificată parțial cu IA.",
    contentGenerated: "Acest conținut a fost generat cu IA.",
    contentModified: "Acest conținut a fost modificat parțial cu IA.",
    checkImage: "Verifică această imagine",
    checkContent: "Verifică acest conținut",
  },
  sk: {
    generated: "vygenerované",
    modified: "upravené",
    imageGenerated: "Tento obrázok bol vygenerovaný pomocou umelej inteligencie.",
    imageModified: "Tento obrázok bol čiastočne upravený pomocou umelej inteligencie.",
    contentGenerated: "Tento obsah bol vygenerovaný pomocou umelej inteligencie.",
    contentModified: "Tento obsah bol čiastočne upravený pomocou umelej inteligencie.",
    checkImage: "Overiť tento obrázok",
    checkContent: "Overiť tento obsah",
  },
  sl: {
    generated: "ustvarjeno",
    modified: "spremenjeno",
    imageGenerated: "Ta slika je bila ustvarjena z umetno inteligenco.",
    imageModified: "Ta slika je bila delno spremenjena z umetno inteligenco.",
    contentGenerated: "Ta vsebina je bila ustvarjena z umetno inteligenco.",
    contentModified: "Ta vsebina je bila delno spremenjena z umetno inteligenco.",
    checkImage: "Preverite to sliko",
    checkContent: "Preverite to vsebino",
  },
  sv: {
    generated: "genererad",
    modified: "ändrad",
    imageGenerated: "Den här bilden har genererats med AI.",
    imageModified: "Den här bilden har delvis ändrats med AI.",
    contentGenerated: "Det här innehållet har genererats med AI.",
    contentModified: "Det här innehållet har delvis ändrats med AI.",
    checkImage: "Kontrollera bilden",
    checkContent: "Kontrollera innehållet",
  },
};

export const LANGUAGES = Object.keys(STRINGS);

const ALIASES: Record<string, string> = { no: "nb", nn: "nb" };

/** The best supported language for a BCP 47 tag ("de-AT" is "de"), or undefined. */
export const supported = (tag: string | null | undefined): string | undefined => {
  if (!tag) return undefined;
  const base = tag.trim().toLowerCase().split(/[-_]/)[0] ?? "";
  const code = ALIASES[base] ?? base;
  return code in STRINGS ? code : undefined;
};

/**
 * The language for an element: its own data-ai-lang, the nearest lang
 * attribute, the page's, then the reader's browser, then English.
 */
export const languageFor = (el: Element, forced?: string, browser: readonly string[] = []): string => {
  const own = supported(el.getAttribute("data-ai-lang"));
  if (own) return own;
  const pinned = supported(forced);
  if (pinned) return pinned;
  const near = supported(el.closest("[lang]")?.getAttribute("lang"));
  if (near) return near;
  for (const tag of browser) {
    const b = supported(tag);
    if (b) return b;
  }
  return "en";
};
