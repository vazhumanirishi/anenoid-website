/* Inner pages: the cookie choice, the same as on the home page, and the controls on the cookie policy page. */
{
const $ = (s) => document.querySelector(s), bar = $('#cookie');
const store = { get: () => { try { return localStorage.getItem('anenoid-consent'); } catch { return null; } }, set: (v) => { try { localStorage.setItem('anenoid-consent', v); } catch {} } };
function banner(on) { bar.hidden = !on; document.documentElement.style.setProperty('--cb', on ? bar.offsetHeight + 'px' : '0px'); }
function tell() { const n = $('#consentNow'); if (n) n.textContent = { essential: 'Current preference: Essential only.', counts: 'Current preference: Allow analytics.' }[store.get()] || 'No preference selected.'; }
document.addEventListener('click', (e) => {
  const pick = e.target.closest('[data-consent]');
  if (pick) { store.set(pick.dataset.consent); banner(false); tell(); }
  if (e.target.id === 'forget') { try { localStorage.removeItem('anenoid-consent'); localStorage.removeItem('halowing-heart'); } catch {} tell(); $('#forgot').textContent = 'Stored data has been cleared.'; banner(true); }
});
banner(!store.get()); tell();
addEventListener('resize', () => { if (!bar.hidden) banner(true); });
}
