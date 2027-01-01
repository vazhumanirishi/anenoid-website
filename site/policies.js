/* The policy window. The policies themselves come from policies-data.js, which the build makes from content/policies.mjs. */
{
const $ = (s) => document.querySelector(s), box = $('#policy'), body = $('#policyBody'), tabs = $('#policyTabs');
const store = { get: () => { try { return localStorage.getItem('anenoid-consent'); } catch { return null; } }, set: (v) => { try { localStorage.setItem('anenoid-consent', v); } catch {} } };
POLICIES.forEach((p) => { const a = document.createElement('button'); a.type = 'button'; a.textContent = p.name; a.dataset.policy = p.id; tabs.append(a); });
function show(id) {
  const p = POLICIES.find((x) => x.id === id); if (!p) return;
  body.innerHTML = `<h2 id="policyTitle" tabindex="-1">${p.title}</h2><p class="date">Updated 1 January 2027</p>${p.body}`;
  [...tabs.children].forEach((t) => { if (t.dataset.policy === id) { t.setAttribute('aria-current', 'page'); t.scrollIntoView({ block: 'nearest', inline: 'center' }); } else t.removeAttribute('aria-current'); });
  if (!box.open) box.showModal(); box.scrollTop = 0; $('#policyTitle').focus({ preventScroll: true }); tell();
}
document.addEventListener('click', (e) => {
  const link = e.target.closest('[data-policy]'), pick = e.target.closest('[data-consent]');
  if (link) { e.preventDefault(); show(link.dataset.policy); }
  if (pick) { store.set(pick.dataset.consent); banner(false); tell(); }
  if (e.target.id === 'forget') { try { localStorage.removeItem('anenoid-consent'); localStorage.removeItem('halowing-heart'); } catch {} $('#heart')?.setAttribute('aria-pressed', 'false'); tell(); $('#forgot').textContent = 'Stored data has been cleared.'; banner(true); }
  if (e.target === box || e.target.closest('#policyClose')) box.close();
});
function tell() { const n = $('#consentNow'); if (n) n.textContent = { essential: 'Current preference: Essential only.', counts: 'Current preference: Allow analytics.' }[store.get()] || 'No preference selected.'; }
/* The cookie choice takes its own strip of the screen, so it never covers words */
const bar = $('#cookie');
function banner(on) { bar.hidden = !on; document.documentElement.style.setProperty('--cb', on ? bar.offsetHeight + 'px' : '0px'); dispatchEvent(new Event('strip')); }
banner(!store.get()); addEventListener('resize', () => { if (!bar.hidden) banner(true); }); document.fonts?.ready.then(() => { if (!bar.hidden) banner(true); });
if (POLICIES.some((p) => '#' + p.id === location.hash)) show(location.hash.slice(1));
addEventListener('hashchange', () => { if (POLICIES.some((p) => '#' + p.id === location.hash)) show(location.hash.slice(1)); });
}
