/** Opens the "About Stanza" dialog (components/AboutStanza.astro). */
import { t } from './i18n';

let wired = false;

function wireLicenses(dlg: HTMLDialogElement) {
  if (wired) return;
  wired = true;
  const details = dlg.querySelector<HTMLDetailsElement>('#as-licenses');
  const pre = dlg.querySelector<HTMLPreElement>('.as-pre');
  if (!details || !pre) return;
  let loaded = false;
  details.addEventListener('toggle', async () => {
    if (!details.open || loaded) return;
    loaded = true;
    pre.textContent = t('ab.loading');
    try {
      const res = await fetch('/licenses.txt');
      if (!res.ok) throw new Error(String(res.status));
      pre.textContent = await res.text();
    } catch {
      loaded = false;
      pre.textContent = t('ab.loadFail');
    }
  });
}

export function openAbout(donate = false) {
  const dlg = document.querySelector<HTMLDialogElement>('#dlg-stanza');
  if (!dlg) return;
  wireLicenses(dlg);
  if (!dlg.open) dlg.showModal();
  const target = donate ? dlg.querySelector<HTMLElement>('#as-donate') : null;
  if (target) target.scrollIntoView({ block: 'nearest' });
  else dlg.scrollTop = 0;
}
