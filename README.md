# widar AI Label

A visible label for AI-generated images on your website. When a tagged image first comes into view, the European Commission's "AI" icon appears in its corner and opens to "AI generated" for a few seconds. Then it closes and stays in the corner, faint, until someone points at it.

It runs entirely in the reader's browser. It makes no network requests, sets no cookies and stores nothing.

<p>
  <img src="media/opened.png" width="310" alt="The label opened: a black pill reading AI GENERATED in the top-left corner of an image">
  <img src="media/resting.png" width="310" alt="The label at rest: a faint AI icon in the corner of the image">
</p>
<p>
  <img src="media/second-layer.png" width="310" alt="The second layer: This image was generated with AI. Check this image.">
</p>

## Add it to your site

With a script tag:

```html
<script src="https://cdn.jsdelivr.net/npm/@widar.com/ai-label@1/dist/ai-label.min.js" defer></script>
```

To pin an exact version with Subresource Integrity, use a full version number, such as `@1.0.0`, with the `integrity` hash jsDelivr shows for that file.

Or from npm:

```sh
npm install @widar.com/ai-label
```

```js
import "@widar.com/ai-label";
```

Then tag each AI-generated image:

```html
<img src="sunset.jpg" alt="A sunset over the bay" data-ai>
```

That's all. Images added later, by a framework or by infinite scroll, are labelled as they appear.

## What a reader sees

1. The image comes into view: the "AI" icon fades in at its top-left corner.
2. The icon opens to "AI generated" and stays open for 4 seconds.
3. It closes back to "AI", and a second later fades to 25% opacity.
4. Pointing at the icon, focusing it with the keyboard or tapping it brings it back to full strength and shows a short explanation: "This image was generated with AI."

The label plays once per image per page view.

## Tag options

| Attribute | Values | Default |
|---|---|---|
| `data-ai` | `generated`, or `modified` for an image partly changed with AI | `generated` |
| `data-ai-position` | `top-left`, `top-right`, `bottom-left`, `bottom-right` | `top-left` |
| `data-ai-tone` | `black` (white "AI" on a black circle), or `white` for dark images | `black` |
| `data-ai-lang` | A language code, such as `de` or `sv` | The page's language |
| `data-ai-verify` | An https link to a page where anyone can check the image | None |

`data-ai` works on an `<img>`, a `<picture>`, a `<video>`, or any element that shows an image, such as one with a background image.

With `data-ai-verify`, the explanation adds a link, "Check this image", that opens in a new tab.

```html
<img src="portrait.webp" alt="A portrait in oil" data-ai="modified" data-ai-position="top-right" data-ai-tone="white">
```

## Languages

The label speaks the page's language: the nearest `lang` attribute, then the reader's browser language, then English. It covers all 24 official languages of the European Union, and Norwegian:

Bulgarian, Croatian, Czech, Danish, Dutch, English, Estonian, Finnish, French, German, Greek, Hungarian, Irish, Italian, Latvian, Lithuanian, Maltese, Norwegian, Polish, Portuguese, Romanian, Slovak, Slovenian, Spanish and Swedish.

The icon itself always reads "AI", as the Commission publishes it. The word beside it and the explanation are translated.

## JavaScript

The label starts by itself. To change its settings, call `start` again:

```js
import { start, stop, refresh } from "@widar.com/ai-label";

start({
  lang: "fr",            // every label in French, unless an image sets data-ai-lang
  hold: 5000,            // how long "AI generated" stays open, 3000 to 15000 ms
  restingOpacity: 0.4,   // how faint the icon gets at rest, 0.25 to 1
});

stop();     // removes every label
refresh();  // looks for new tagged images now, instead of on the next frame
```

With the script tag, the same settings go on the tag itself, and the functions are on `window.widarAiLabel`:

```html
<script src="https://cdn.jsdelivr.net/npm/@widar.com/ai-label@1/dist/ai-label.min.js" data-lang="fr" data-hold="5000" defer></script>
```

### React, Vue, Svelte and server rendering

Import the package once, anywhere in your app, and add `data-ai` to your images as an ordinary attribute:

```jsx
import "@widar.com/ai-label";

export function Hero() {
  return <img src="/hero.jpg" alt="A city at night" data-ai />;
}
```

The import does nothing on the server, so it is safe in Next.js, Nuxt, SvelteKit and other server-rendered apps.

## How it fits into your page

- The label is drawn inside its own shadow root, so your CSS cannot change it and its CSS cannot change your page.
- It is placed right after the image, outside any link or button around it. Tapping the label never follows the image's link.
- If the image's container has no position of its own, the label gives it `position: relative`, so the label moves with the image. It removes this again on `stop()`.
- The label is an element of its own (`<widar-ai-label>`). A CSS rule that counts children, such as `:nth-child`, counts it too.

## Accessibility

- The icon is a button. Screen readers announce the full sentence, such as "This image was generated with AI."
- The explanation opens on hover, keyboard focus and tap, and closes with Escape.
- With reduced motion turned on, the label fades instead of moving.
- In Windows high contrast mode the icon keeps its own colours.
- When printed, the label prints at full strength.

## About the EU icons

The "AI" icon is one of the European Commission's icons for labelling AI-generated content. The Commission makes them "publicly available for everyone to use freely, without the need for attribution". Using them is optional, and the Commission notes that using them "does not establish legal compliance by itself". This package draws the Commission's icon unaltered, in its black or its white version.

Under Article 50(4) of the EU AI Act, whoever publishes a deep fake must disclose that it was generated or manipulated with AI. This label can show that disclosure. Whether a given image needs one is the publisher's decision.

The label is visible only on your page. If the label must stay on the image when it is downloaded or shared, it has to be in the image file itself.

## Browser support

Current versions of Chrome, Edge, Firefox and Safari. In an older browser without the Popover API, the explanation opens inside the image instead of above the page.

## From widar

widar marks AI-generated images, video, audio and text with an invisible watermark and a signed C2PA credential, so anyone can check where a file came from. Learn more at [widar.com](https://widar.com).

## Licence

Apache License 2.0, see [LICENSE](LICENSE). The EU icon is the European Commission's, free to use without attribution.
