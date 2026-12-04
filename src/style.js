// The terminal window's look, kept inside the shadow root. Override from the page with CSS variables
// (--termcard-font-size, --termcard-font, --termcard-radius, --termcard-background) or ::part(window|bar|body).
export const STYLE = `
:host { display: block; max-width: 100%; min-width: 0; contain: inline-size; color-scheme: dark; }
:host([hidden]) { display: none; }
.term { --card-text: #ececec; --card-muted: #8a8a8a; --card-faint: #6c6c6c; --card-accent: #87afd7; --line: rgba(255,255,255,.09);
  background: var(--termcard-background, #111113); border: 1px solid var(--line); border-radius: var(--termcard-radius, 14px); overflow: hidden;
  box-shadow: 0 24px 60px rgba(0,0,0,.35), 0 0 60px color-mix(in srgb, var(--card-accent) 10%, transparent); }
.bar { display: flex; align-items: center; gap: 10px; padding: 9px 12px; border-bottom: 1px solid var(--line);
  font: 500 12px/1 var(--termcard-font, "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace); color: #6c6c6c; }
.dots { display: flex; gap: 6px; } .dots i { width: 10px; height: 10px; border-radius: 50%; background: #2a2a2e; }
.dots i:nth-child(1) { background: #ff5f57; } .dots i:nth-child(2) { background: #febc2e; } .dots i:nth-child(3) { background: #28c840; }
.title { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tabs { display: flex; gap: 2px; flex-wrap: wrap; justify-content: flex-end; }
.tabs button { appearance: none; border: 0; background: transparent; color: #6c6c6c; font: 600 11px/1 inherit; font-family: inherit; padding: 5px 6px; border-radius: 5px; cursor: pointer; }
.tabs button:hover { color: #ececec; background: #1f1f23; }
.tabs button[aria-pressed="true"] { color: var(--card-accent); background: color-mix(in srgb, var(--card-accent) 14%, transparent); }
.brand { color: #6c6c6c; text-decoration: none; font-weight: 600; } .brand:hover { color: #d7af5f; }
.body { position: relative; padding: 16px 18px 18px; overflow: hidden; outline: none;
  font: var(--termcard-font-size, 14px)/1.45 var(--termcard-font, "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace); color: #ececec; }
.body:focus-visible { box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--card-accent) 60%, transparent); }
.card { display: inline-block; white-space: pre; border: 1px solid var(--card-faint); padding: 1.1em 1.8em; border-radius: 9px; color: var(--card-text); background: var(--card-bg, transparent); }
.card.b-square { border-radius: 0; } .card.b-double { border: 3px double var(--card-faint); border-radius: 0; }
.card.b-heavy { border-width: 2px; border-radius: 0; } .card.b-none { border-color: transparent; padding-left: 0; padding-right: 0; }
.card.header { border-color: transparent; padding: 0; }
.card .art { display: inline-block; transform: scaleY(1.1); -webkit-text-stroke: .05em currentColor; }
.card a { color: inherit; text-decoration: none; } .card a:hover span { text-decoration: underline; text-underline-offset: 3px; }
.name { color: var(--card-text); font-weight: 700; } .text { color: var(--card-text); }
.muted { color: var(--card-muted); } .faint { color: var(--card-faint); } .accent { color: var(--card-accent); }
.view-title { color: var(--card-accent); font-weight: 700; white-space: pre; }
.view-text { color: var(--card-muted); white-space: pre-wrap; margin-top: 6px; }
.qr { width: 11em; max-width: 100%; margin: 10px 0 4px; border-radius: 6px; overflow: hidden; } .qr svg { display: block; width: 100%; height: auto; }
.menu { list-style: none; margin: 12px 0 0; padding: 0; white-space: pre; color: var(--card-muted); }
.menu li { padding-left: 1.3em; position: relative; cursor: pointer; }
.menu li.on { color: var(--menu-text, var(--card-text)); font-weight: 700; }
.menu li.on::before { content: "›"; position: absolute; left: 0; color: var(--card-accent); }
.menu .ic { color: var(--card-accent); }
.hint { margin-top: 10px; padding-top: 8px; border-top: 1px solid var(--line); color: var(--card-faint); white-space: pre-wrap; font-size: .92em; }
.credit { display: inline-block; margin-top: 8px; color: var(--card-faint); font-size: .9em; text-decoration: none; } .credit:hover { color: var(--card-accent); }
.err { color: #e0a06b; }
.sk i { display: block; height: .8em; margin: .55em 0; border-radius: 4px; background: linear-gradient(90deg, #1b1b1f, #26262b, #1b1b1f); background-size: 200% 100%; animation: sk 1.4s infinite linear; }
.sk i:nth-child(1) { width: 30%; } .sk i:nth-child(2) { width: 55%; } .sk i:nth-child(3) { width: 45%; } .sk i:nth-child(4) { width: 35%; }
@keyframes sk { to { background-position: -200% 0; } }
@media (prefers-reduced-motion: reduce) { .sk i { animation: none; } }
`;
