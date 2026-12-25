/* =====================================================================
   0. INSTALACIJA I RAD BEZ INTERNETA
   Radi samo na https adresi. Iz fajla na disku igra radi isto, bez ovoga.
   ===================================================================== */
const PWA = (() => {
  const web = document.querySelector('link[rel=manifest]') && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol);
  let ask = null; const P = { get ready() { return !!ask; }, install() { if (!ask) return; const q = ask; ask = null; try { q.prompt(); } catch (e) { /* korisnik je odustao */ } refresh(); } };
  const refresh = () => { if (typeof GAME !== 'undefined' && GAME.G.state === 'title') GAME.title(); };
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; refresh(); });
  addEventListener('appinstalled', () => { ask = null; refresh(); });
  if (web) addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => { /* igra radi i bez toga */ }));
  return P;
})();
