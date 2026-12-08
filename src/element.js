/**
 * <termcard-card>: a Termcard business card on any web page, with the same layout, menu and languages as
 * `npx <name>` in a terminal.
 *
 *   <termcard-card name="aepasahan"></termcard-card>            a card on npm or termcard.dev
 *   <termcard-card src="/card.config.json"></termcard-card>     your own config file
 *   <termcard-card><script type="application/json">{ … }</script></termcard-card>
 *
 * Attributes: name, src, lang ("auto" by default), menu ("false" hides it), api (data endpoint).
 * Everything renders in a shadow root, so the page's styles don't leak in and the card's don't leak out.
 */
import {
  normalizeConfig, layoutCard, layoutHeader, toHtml, webIconSet, buildMenu, createTranslator,
  languageName, textDirection, CREDIT_TEXT,
} from 'termcard/browser';
import { STYLE } from './style.js';
import { browserSystem } from './system.js';
import { pickLanguage, qrSvg } from './util.js';

export const DEFAULT_API = 'https://termcard.dev/api/embed';

function appendAll(node, children) {
  for (const child of [].concat(children)) if (child != null && child !== false) node.append(child);
  return node;
}

/** Loads a raw card config from the element's attributes: inline JSON, a URL, or a name. */
export async function loadCard(element, { fetch: get = globalThis.fetch } = {}) {
  const inline = element.querySelector(':scope > script[type="application/json"]');
  if (inline) return { config: JSON.parse(inline.textContent), command: element.getAttribute('command') ?? '' };
  const src = element.getAttribute('src');
  if (src) {
    const res = await get(new URL(src, document.baseURI), { credentials: 'omit' });
    if (!res.ok) throw new Error(`Could not load ${src} (${res.status}).`);
    return { config: await res.json(), command: element.getAttribute('command') ?? '' };
  }
  const name = element.getAttribute('name')?.trim();
  if (!name) throw new Error('Add a name: <termcard-card name="yourname">.');
  const api = element.getAttribute('api') || DEFAULT_API;
  const res = await get(`${api}?name=${encodeURIComponent(name)}`, { credentials: 'omit' });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || `Could not load the card ${name}.`);
  return { config: body.config, command: body.command ?? `npx ${name}` };
}

export class TermcardCard extends HTMLElement {
  static observedAttributes = ['name', 'src', 'lang', 'menu', 'api', 'appearance'];

  #root = this.attachShadow({ mode: 'open' });
  #config = null;
  #command = '';
  #lang = null;
  #stack = [];      // open views: [{ title, text, items }]
  #selected = 0;
  #status = null;
  #loading = 0;

  connectedCallback() {
    // Just the card and its menu: no window chrome around it.
    if (!this.#root.firstChild) this.#root.innerHTML = `<style>${STYLE}</style><div class="term" part="card"><div class="body" part="body" tabindex="0" role="group" aria-label="Business card"><div class="sk" aria-hidden="true"><i></i><i></i><i></i><i></i></div></div></div>`;
    this.#root.querySelector('.body').addEventListener('keydown', (e) => this.#key(e));
    new ResizeObserver(() => this.#fit()).observe(this);
    this.load();
  }

  attributeChangedCallback(attr, before, after) {
    if (before === after || !this.isConnected || !this.#root.firstChild) return;
    if (attr === 'lang' && this.#config) { this.#lang = pickLanguage(this.#config, after); this.#stack = []; this.render(); return; }
    if ((attr === 'menu' || attr === 'appearance') && this.#config) { this.render(); return; }
    this.load();
  }

  /** Fetches the card again (after a name or src change). */
  async load() {
    const ticket = ++this.#loading;
    try {
      const { config, command } = await loadCard(this);
      if (ticket !== this.#loading) return;
      this.#config = normalizeConfig(config);
      this.#command = command;
      this.#lang = pickLanguage(this.#config, this.getAttribute('lang'));
      this.#stack = [];
      this.#selected = 0;
      this.render();
      this.dispatchEvent(new CustomEvent('termcard-load', { detail: { name: this.#config.name, command } }));
    } catch (error) {
      if (ticket !== this.#loading) return;
      this.#root.querySelector('.body').replaceChildren(appendAll(document.createElement('p'), [Object.assign(document.createElement('span'), { className: 'err', textContent: error.message })]));
      this.dispatchEvent(new CustomEvent('termcard-error', { detail: { message: error.message } }));
    }
  }

  get config() { return this.#config; }

  render() {
    const config = this.#config;
    const lang = this.#lang;
    const t = createTranslator(lang, config.strings);
    const theme = config.theme;
    const term = this.#root.querySelector('.term');
    const background = Array.isArray(theme.background) || (theme.background && theme.background !== 'default');
    const vars = {
      '--card-text': theme.text === 'default' ? 'var(--default-text)' : theme.text,
      '--menu-text': background || theme.text === 'default' ? 'var(--default-text)' : theme.text,
      '--card-muted': theme.muted, '--card-faint': theme.faint, '--card-accent': theme.accent,
      '--card-bg': Array.isArray(theme.background) ? `linear-gradient(90deg, ${theme.background.join(', ')})` : background ? theme.background : 'transparent',
    };
    for (const [k, v] of Object.entries(vars)) term.style.setProperty(k, v);


    const body = this.#root.querySelector('.body');
    body.dir = textDirection(lang, config.strings);
    body.lang = lang;
    const iconSet = webIconSet(config.icons);
    const nodes = [];
    const view = this.#stack.at(-1);

    if (!view) {
      const card = document.createElement('div');
      if (config.card.enabled) {
        card.className = `card b-${config.card.border}`;
        card.innerHTML = toHtml(layoutCard(config, lang, { iconSet })); // escaped by Termcard
      } else {
        card.className = 'card header';
        card.innerHTML = toHtml([[], ...layoutHeader(config, lang), []]);
      }
      nodes.push(card);
    } else {
      nodes.push(Object.assign(document.createElement('div'), { className: 'view-title', textContent: view.title }));
      if (view.qr) {
        const box = Object.assign(document.createElement('div'), { className: 'qr' });
        box.innerHTML = view.qr; // generated SVG, no user text
        nodes.push(box);
      }
      if (view.segments?.length) {
        // Styled lines (job details): the engine's own segments, rendered and escaped by Termcard.
        const block = Object.assign(document.createElement('div'), { className: 'view-text styled' });
        block.innerHTML = toHtml(view.segments);
        nodes.push(block);
      } else {
        for (const line of view.text ?? []) nodes.push(Object.assign(document.createElement('div'), { className: 'view-text', textContent: line }));
      }
    }

    const showMenu = config.menu.enabled && this.getAttribute('menu') !== 'false';
    if (showMenu) {
      const entries = this.#entries(t, iconSet);
      this.#selected = Math.min(this.#selected, entries.length - 1);
      const list = Object.assign(document.createElement('ul'), { className: 'menu', role: 'menu' });
      entries.forEach((entry, i) => {
        const li = Object.assign(document.createElement('li'), { role: 'menuitem', className: [i === this.#selected && 'on', entry.highlight && 'cta'].filter(Boolean).join(' ') });
        if (entry.icon) li.append(Object.assign(document.createElement('span'), { className: 'ic', textContent: `${entry.icon} ` }));
        li.append(entry.label);
        li.addEventListener('pointerenter', () => this.#select(i));
        li.addEventListener('click', () => { this.#select(i); this.#run(entries[i]); });
        list.append(li);
      });
      const hint = Object.assign(document.createElement('div'), { className: 'hint' });
      const keys = `↑↓ ${t('keys.navigate')}  ·  enter ${t('keys.select')}${this.#stack.length ? `  ·  esc ${t('keys.back')}` : ''}`;
      hint.textContent = `${this.#status ?? entries[this.#selected]?.hint ?? ''}\n${keys}`;
      nodes.push(list, hint);
      this.#entriesCache = entries;
    }
    if (config.credit && !view) {
      nodes.push(appendAll(Object.assign(document.createElement('a'), { className: 'credit', href: 'https://termcard.dev', target: '_blank', rel: 'noopener' }), [CREDIT_TEXT]));
    }
    body.replaceChildren(...nodes);
    // Menus and QR views are narrower than the card: keep the card's width so the box doesn't jump.
    // Views take the card's width exactly: long lines (job descriptions) wrap instead of widening the box.
    if (!view) { term.style.minWidth = ''; term.style.width = ''; }
    else if (this.#cardWidth) { const w = `${Math.min(this.#cardWidth, this.offsetWidth)}px`; term.style.minWidth = w; term.style.width = w; }
    this.#fit();
    if (!view) this.#cardWidth = term.offsetWidth;
  }

  #entriesCache = [];
  #cardWidth = 0;

  #entries(t, iconSet) {
    const view = this.#stack.at(-1);
    const back = { icon: '←', label: t('action.back'), hint: t('hint.back'), back: true };
    if (view) return [...(view.items ?? []), back];
    const sys = browserSystem();
    // The contact QR code opens the card's contact page: termcard.dev/<handle> for Pro cards, /c/<package> for npm.
    const hosted = this.#command.match(/^npx termcard (\S+)$/)?.[1];
    const pkg = !hosted && this.#command.match(/^npx (\S+)$/)?.[1];
    return buildMenu({ ...this.#config, icons: iconSet }, this.#lang, t, sys, hosted ? { contactUrl: `https://termcard.dev/${hosted}` } : { packageName: pkg || undefined })
      .filter((entry) => entry.id !== 'exit');
  }

  #select(i) {
    if (i === this.#selected) return;
    this.#selected = i;
    this.#status = null;
    const items = this.#root.querySelectorAll('.menu li');
    items.forEach((li, j) => li.classList.toggle('on', i === j));
    const hint = this.#root.querySelector('.hint');
    if (hint) hint.textContent = `${this.#entriesCache[i]?.hint ?? ''}\n${hint.textContent.split('\n').at(-1)}`;
  }

  async #run(entry) {
    if (!entry) return;
    if (entry.back) { this.#stack.pop(); this.#selected = 0; this.#status = null; this.render(); return; }
    if (!entry.run) return;
    const result = await entry.run();
    const t = createTranslator(this.#lang, this.#config.strings);
    if (result?.view?.kind === 'language') {
      this.#stack.push({
        title: t('action.language'),
        items: this.#config.language.available.map((code) => ({
          label: `${languageName(code, this.#config.strings)}${code === this.#lang ? '  ✓' : ''}`,
          hint: t('hint.language'),
          run: async () => { this.#lang = code; this.#stack = []; this.#selected = 0; return { rendered: true }; },
        })),
      });
    } else if (result?.view?.kind === 'qr') {
      this.#stack.push({ title: result.view.title, qr: qrSvg(result.view.modules), text: [result.view.hint] });
    } else if (result?.view?.kind === 'list') {
      this.#stack.push({ title: result.view.title, text: result.view.text, segments: result.view.segments, items: result.view.items });
    } else if (result && 'status' in result) {
      this.#status = result.status;
    }
    if (!result?.view) this.#selected = Math.min(this.#selected, Math.max(0, this.#entriesCache.length - 1));
    else this.#selected = 0;
    this.render();
  }

  #key(e) {
    const n = this.#entriesCache.length;
    if (!n) return;
    if (e.key === 'ArrowDown' || e.key === 'j') { e.preventDefault(); this.#select((this.#selected + 1) % n); }
    else if (e.key === 'ArrowUp' || e.key === 'k') { e.preventDefault(); this.#select((this.#selected - 1 + n) % n); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.#run(this.#entriesCache[this.#selected]); }
    else if ((e.key === 'Escape' || e.key === 'Backspace') && this.#stack.length) { e.preventDefault(); this.#stack.pop(); this.#selected = 0; this.render(); }
  }

  /** Shrinks the font until the card fits the element's width, like a terminal that is just wide enough. */
  #fit() {
    const body = this.#root.querySelector('.body');
    const card = this.#root.querySelector('.card, .view-title');
    if (!body || !card) return;
    body.style.fontSize = '';
    const max = parseFloat(getComputedStyle(body).fontSize);
    const avail = body.clientWidth - parseFloat(getComputedStyle(body).paddingLeft) - parseFloat(getComputedStyle(body).paddingRight);
    const need = Math.max(...[...body.children].map((c) => c.scrollWidth));
    if (need > avail && need > 0) body.style.fontSize = `${Math.max(7, Math.floor((max * avail) / need * 10) / 10)}px`;
  }
}

/** Registers <termcard-card> (or another tag name) once. */
export function define(tag = 'termcard-card') {
  if (!customElements.get(tag)) customElements.define(tag, class extends TermcardCard {});
  return customElements.get(tag);
}
