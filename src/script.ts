// The script-tag build: labels the page when it loads, and exposes the API
// as window.widarAiLabel. Options may sit on the script tag itself:
// <script src="..." data-lang="sv" data-hold="5000" data-resting-opacity="0.4"></script>
import * as api from "./index";

declare global {
  interface Window {
    widarAiLabel?: typeof api;
  }
}

if (typeof window !== "undefined") {
  window.widarAiLabel = api;
  const tag = document.currentScript as HTMLScriptElement | null;
  const d = tag?.dataset;
  if (d && (d.lang || d.hold || d.restingOpacity)) {
    api.start({
      lang: d.lang || undefined,
      hold: d.hold ? Number(d.hold) : undefined,
      restingOpacity: d.restingOpacity ? Number(d.restingOpacity) : undefined,
    });
  }
}
