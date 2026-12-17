/**
 * In the desktop app, web links (target="_blank") open in the user's browser.
 * The webview can't open new windows by itself, so without this they do nothing.
 * In the browser the normal link behaviour is kept.
 */
import { isDesktop } from './save-file';

if (isDesktop()) {
  document.addEventListener('click', (e) => {
    const a = (e.target as Element | null)?.closest?.('a[href]');
    if (!(a instanceof HTMLAnchorElement)) return;
    if (!/^https?:\/\//i.test(a.href) || a.origin === location.origin) return;
    e.preventDefault();
    import('@tauri-apps/plugin-opener')
      .then(({ openUrl }) => openUrl(a.href))
      .catch((err) => console.error('Could not open link', err));
  });
}
