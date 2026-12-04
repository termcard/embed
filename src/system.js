/**
 * What the card's menu needs from its host, for a web page: open links and mail, hand over a vCard,
 * copy to the clipboard. Termcard's menu calls these exactly as it does in a terminal.
 */
export function browserSystem(win = globalThis.window) {
  const files = new Map(); // blob URL → file name
  return {
    async openExternal(url) {
      try {
        if (files.has(url)) {
          const a = Object.assign(win.document.createElement('a'), { href: url, download: files.get(url) });
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 60_000);
          return true;
        }
        const { protocol } = new URL(url);
        if (protocol === 'mailto:' || protocol === 'tel:') { win.location.href = url; return true; }
        if (protocol === 'http:' || protocol === 'https:') { win.open(url, '_blank', 'noopener,noreferrer'); return true; }
        return false;
      } catch {
        return false;
      }
    },
    async copyToClipboard(text) {
      try {
        await win.navigator.clipboard.writeText(text);
        return true;
      } catch {
        return false;
      }
    },
    writeTempFile(name, content) {
      const url = URL.createObjectURL(new Blob([content], { type: 'text/vcard;charset=utf-8' }));
      files.set(url, name);
      return url;
    },
  };
}
