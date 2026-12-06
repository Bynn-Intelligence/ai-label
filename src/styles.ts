// The label's styles, inside its shadow root so a page's CSS cannot change
// it. Motion: ease-out for what enters, ease-in-out for what moves on
// screen, and only opacity, transform and clip-path are animated.

export const CSS: string = /* css */ `
:host {
  all: initial;
  position: absolute;
  top: 0;
  left: 0;
  z-index: 1;
  display: block;
  width: 0;
  height: 0;
  pointer-events: none;
  contain: layout style;
}

.label {
  --d: 24px;
  --rest: 0.25;
  --enter: cubic-bezier(0.23, 1, 0.32, 1);
  --move: cubic-bezier(0.77, 0, 0.175, 1);
  position: absolute;
  top: 0;
  left: 0;
  display: block;
  opacity: 0;
  transform: scale(0.9);
  transform-origin: top left;
  transition: opacity 240ms var(--enter), transform 240ms var(--enter);
  font: 700 calc(var(--d) * 0.42) / 1 system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
}
.label[data-pos="tr"] { transform-origin: top right; translate: -100% 0; }
.label[data-pos="bl"] { transform-origin: bottom left; translate: 0 -100%; }
.label[data-pos="br"] { transform-origin: bottom right; translate: -100% -100%; }

.label[data-state="shown"],
.label[data-state="expanded"],
.label[data-state="collapsed"] { opacity: 1; transform: none; }
.label[data-state="resting"] { opacity: var(--rest); transform: none; transition: opacity 700ms ease; }
.label[data-state="resting"][data-active],
.label[data-state="resting"]:focus-within { opacity: 1; transition: opacity 150ms ease; }

.pill {
  all: unset;
  box-sizing: border-box;
  position: relative;
  display: flex;
  align-items: center;
  height: var(--d);
  border-radius: calc(var(--d) / 2);
  background: var(--bg);
  color: var(--fg);
  cursor: pointer;
  pointer-events: auto;
  white-space: nowrap;
  forced-color-adjust: none;
  -webkit-tap-highlight-color: transparent;
  clip-path: inset(0 calc(100% - var(--d)) 0 0 round calc(var(--d) / 2));
  transition: clip-path 360ms var(--move);
}
/* In a right corner the label still reads "AI" then the word: closed, the
   icon sits at the corner; opening, it slides left as the word appears. */
.label[data-pos="tr"] .pill,
.label[data-pos="br"] .pill {
  clip-path: inset(0 0 0 calc(100% - var(--d)) round calc(var(--d) / 2));
}
.label[data-pos="tr"] .dot,
.label[data-pos="br"] .dot {
  translate: calc(var(--w, var(--d)) - var(--d)) 0;
  transition: translate 360ms var(--move);
}
.label[data-pos="tr"][data-state="expanded"] .dot,
.label[data-pos="br"][data-state="expanded"] .dot,
.label[data-pos="tr"] .pill:focus-visible .dot,
.label[data-pos="br"] .pill:focus-visible .dot {
  translate: 0 0;
  transition: translate 420ms var(--enter);
}
.label[data-tone="black"] { --bg: #000000; --fg: #ffffff; }
.label[data-tone="white"] { --bg: #ffffff; --fg: #1d1d1b; }

.dot { display: block; flex: none; width: var(--d); height: var(--d); }
/* Nothing moves while the label is still hidden: its first frame is its resting shape. */
.label[data-state="hidden"] .pill,
.label[data-state="hidden"] .dot,
.label[data-state="hidden"] .word { transition: none !important; }

.word {
  display: block;
  padding: 0 calc(var(--d) * 0.46) 0 calc(var(--d) * 0.12);
  letter-spacing: 0.05em;
  text-transform: uppercase;
  opacity: 0;
  translate: calc(var(--d) * -0.18) 0;
  transition: opacity 160ms ease, translate 360ms var(--move);
}

.label[data-state="expanded"] .pill,
.pill:focus-visible {
  clip-path: inset(0 0 0 0 round calc(var(--d) / 2));
  transition: clip-path 420ms var(--enter);
}
.label[data-state="expanded"] .word,
.pill:focus-visible .word {
  opacity: 1;
  translate: 0 0;
  transition: opacity 260ms ease 90ms, translate 420ms var(--enter);
}
.pill:focus-visible {
  clip-path: inset(-5px round calc(var(--d) / 2 + 5px));
  box-shadow: 0 0 0 2px #ffffff, 0 0 0 4px #000000;
}

.card {
  box-sizing: border-box;
  position: fixed;
  inset: auto;
  margin: 0;
  max-width: min(272px, calc(100vw - 16px));
  padding: 8px 11px 9px;
  border: 0;
  border-radius: 8px;
  background: #1d1d1b;
  color: #ffffff;
  font: 400 13px / 1.45 system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  letter-spacing: normal;
  text-transform: none;
  text-align: start;
  white-space: normal;
  box-shadow: 0 6px 20px rgb(0 0 0 / 0.28);
  pointer-events: auto;
  forced-color-adjust: none;
  opacity: 1;
  transform: none;
  transform-origin: var(--origin, top left);
  transition: opacity 140ms var(--enter), transform 140ms var(--enter), display 140ms allow-discrete, overlay 140ms allow-discrete;
}
.card:not(:popover-open) { display: none; opacity: 0; transform: scale(0.97); }
@starting-style { .card:popover-open { opacity: 0; transform: scale(0.97); } }
.card.inline { position: absolute; top: calc(var(--d) + 6px); left: 0; width: max-content; }
.card.inline[hidden] { display: none; }
.card p { margin: 0; }
.card a {
  display: inline-block;
  margin-top: 5px;
  color: #ffffff;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 2px;
  border-radius: 3px;
}
.card a:focus-visible { outline: 2px solid #ffffff; outline-offset: 2px; }

@media (prefers-reduced-motion: reduce) {
  .label { transform: none; transition: opacity 200ms ease; }
  .pill, .label[data-state="expanded"] .pill, .pill:focus-visible, .dot { transition: none !important; }
  .word, .label[data-state="expanded"] .word, .pill:focus-visible .word { translate: 0 0; transition: opacity 200ms ease; }
  .card, .card:not(:popover-open) { transform: none; }
  @starting-style { .card:popover-open { transform: none; } }
}
@media print {
  .label { opacity: 1 !important; transform: none !important; }
}
`;
