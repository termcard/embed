<div align="center">

<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/aepasahan/termcard/main/docs/logo-dark.png">
    <img src="https://raw.githubusercontent.com/aepasahan/termcard/main/docs/logo-light.png" alt="Termcard" width="318" height="80">
  </picture>
</h1>

**Termcard embed: your terminal business card on any web page.**

One tag, and visitors to your site get the same card as `npx yourname`: email you, save your contact,
scan a QR code, switch language.

[![Add it to your site](https://img.shields.io/badge/Add%20it%20to%20your%20site-D7AF5F?style=for-the-badge&logo=html5&logoColor=0A0A0B)](#quick-start)
[![Make your card](https://img.shields.io/badge/Make%20your%20card-0A0A0B?style=for-the-badge&logo=googlechrome&logoColor=D7AF5F)](https://termcard.dev/build)

[![CI](https://github.com/termcard/embed/actions/workflows/ci.yml/badge.svg)](https://github.com/termcard/embed/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/@termcard/embed?color=87afd7&label=npm)](https://www.npmjs.com/package/@termcard/embed)
[![Size](https://img.shields.io/badge/gzip-42%20kB-D7AF5F)](#good-to-know)
[![Web component](https://img.shields.io/badge/web%20component-any%20framework-8A63D2)](#use-it-anywhere)
[![Languages](https://img.shields.io/badge/languages-32-D7AF5F)](https://termcard.dev/docs/configuration#languages)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](https://github.com/termcard/embed/blob/main/LICENSE)

<img src="https://raw.githubusercontent.com/termcard/embed/main/docs/preview.png" width="860" alt="A personal website with a Termcard card on the right: the name, title, status and contact details, and a menu with Get in touch, Save contact, Show QR code and Language">

</div>

## Quick start

Paste this where the card should appear. That's all.

```html
<script type="module" src="https://termcard.dev/embed.js"></script>
<termcard-card name="yourname"></termcard-card>
```

`name` is your card's name: the npm package people run with `npx`, or your
[Termcard Pro](https://termcard.dev/pricing) handle. No card yet? [Make one in two minutes](https://termcard.dev/build).

## What visitors get

| | |
|:-:|---|
| ✉️ | **Get in touch** opens a new email to you |
| 📇 | **Save contact** downloads your vCard, ready for their address book |
| 📱 | **Show QR code** to scan your contact or website with a phone |
| 🔗 | **Your website and profiles**, one click away |
| 🌍 | **Their language**, picked from the browser (32 built in), switchable from the menu |
| ⌨️ | **Keyboard friendly**: arrow keys, <kbd>Enter</kbd>, <kbd>Esc</kbd> |

The card is drawn by [Termcard](https://www.npmjs.com/package/termcard) itself, so it matches your terminal card
character for character, with your theme, layout and icons. On small screens it scales down to fit.

## Options

| Attribute | What it does | Example |
|---|---|---|
| `name` | Loads a published card (npm or Termcard Pro) | `name="aepasahan"` |
| `src` | Loads your own `card.config.json` from a URL instead | `src="/card.config.json"` |
| `lang` | Shows one language instead of the visitor's | `lang="tr"` |
| `menu` | `"false"` shows the card without its menu | `menu="false"` |
| `appearance` | `"dark"` (default), `"light"` for light pages, or `"transparent"` | `appearance="light"` |
| `command` | The card's command, for `src` and inline cards (used for the contact QR code) | `command="npx janedoe"` |

Or put the config right in the page:

```html
<termcard-card command="npx janedoe">
  <script type="application/json">{ "name": "Jane Doe", "email": "jane@example.com" }</script>
</termcard-card>
```

### Styling

The card keeps its own theme. To fit it into your page, set CSS variables or style its parts:

```css
termcard-card {
  --termcard-font-size: 13px;
  --termcard-font: "Berkeley Mono", monospace;
  --termcard-radius: 8px;
  --termcard-background: #0b0b0c;
}
termcard-card::part(card) { box-shadow: none; }
```

### Events

`termcard-load` fires when the card is drawn (`detail: { name, command }`), and `termcard-error` when it can't be
loaded (`detail: { message }`).

## Use it anywhere

It's a standard web component, so it works in plain HTML, WordPress, Webflow, Framer (custom code), Astro, Next.js,
Vue, Svelte and the rest. With a bundler:

```bash
npm install @termcard/embed
```

```js
import { define } from '@termcard/embed';

define(); // registers <termcard-card>
```

## Good to know

> 🔒 **Private by default.** The card loads from `termcard.dev/api/embed`, which only serves what you already
> published, through a CDN cache. No cookies, no tracking, and nothing about your visitors is stored.

- **One file, no dependencies** in the page: about 42 kB gzipped, loaded as a module, rendered in a shadow root, so
  your styles and the card's never collide.
- **Your edits show up on their own**: publish a new version of your card and every embed follows within minutes.
- **Made with Termcard**: cards that keep the credit line link back to termcard.dev. Turn it off with
  `"credit": false` in your config.

## Develop

```bash
npm install
npm run build      # dist/termcard-embed.js
npm test
```

Open `demo/index.html` through any local web server to try it.

---

<div align="center">

Part of **[Termcard](https://termcard.dev)** · [Engine](https://github.com/aepasahan/termcard) ·
[Card template](https://github.com/termcard/card-template) · [Awesome Termcard](https://github.com/termcard/awesome-termcard)

Made by **[Ahmet Erkan Paşahan](https://github.com/aepasahan)** at **[Creetivelab](https://www.creetivelab.com)** · MIT License

</div>
