/**
 * CSS written at run time (paper size, custom element formats, the theme reveal).
 *
 * The Content Security Policy only lets <style> elements through whose text was
 * there at build time (it lists their hashes), so changing a <style>'s text from
 * JavaScript is blocked. A constructed stylesheet added to
 * document.adoptedStyleSheets is not subject to that rule, and it comes after the
 * page's own stylesheets, so its rules win over the static defaults.
 */
const sheets = new Map<string, CSSStyleSheet>();

/** Replace the CSS of the run-time stylesheet `id` (creating it the first time). */
export function setDynamicStyle(id: string, css: string) {
  let sheet = sheets.get(id);
  if (!sheet) {
    sheet = new CSSStyleSheet();
    sheets.set(id, sheet);
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  }
  sheet.replaceSync(css);
}
