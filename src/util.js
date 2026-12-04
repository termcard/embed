// Helpers that need no browser: language choice and QR drawing.
import { languageFromHeader } from 'termcard/browser';

/** The visitor's language among the card's, unless the element asks for one. */
export function pickLanguage(config, asked, navigatorLanguages = globalThis.navigator?.languages ?? []) {
  const available = config.language.available;
  if (asked && asked !== 'auto' && available.includes(asked)) return asked;
  if (config.language.default !== 'auto' && available.includes(config.language.default)) return config.language.default;
  return languageFromHeader(navigatorLanguages.join(','), available);
}

/** A QR code as SVG: dark modules on white, with the quiet zone scanners need. */
export function qrSvg(modules) {
  const size = modules.length;
  const quiet = 4;
  let path = '';
  modules.forEach((row, y) => row.forEach((on, x) => { if (on) path += `M${x + quiet} ${y + quiet}h1v1h-1z`; }));
  const n = size + quiet * 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="QR code"><rect width="${n}" height="${n}" fill="#fff"/><path d="${path}" fill="#000"/></svg>`;
}
