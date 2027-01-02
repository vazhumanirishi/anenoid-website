/* Shared by every page: sending forms to /api/submit, the phone menu, and analytics only after consent. */
{
const t0 = Date.now();
const $ = (s, r = document) => r.querySelector(s);

/* Send one form. Resolves to { ok, error, field }. */
async function send(kind, data) {
  try {
    const r = await fetch('/api/submit/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind, page: location.pathname, elapsed: Date.now() - t0, ...data }) });
    const j = await r.json().catch(() => ({}));
    return r.ok && j.ok ? { ok: true, already: j.already } : { ok: false, error: j.error || 'Something went wrong. Please try again, or write to info@anenoid.com.', field: j.field };
  } catch { return { ok: false, error: 'No connection. Please check your internet and try again.' }; }
}
window.anenoidSend = send;

const okEmail = (v) => /^\S+@\S+\.\S{2,}$/.test(v.trim());

/* The data request form: on /your-data/ and in the policy window on the home page */
document.addEventListener('submit', async (e) => {
  const f = e.target;
  if (f.id !== 'dataForm' && f.id !== 'contactForm') return;
  e.preventDefault();
  const status = f.id === 'dataForm' ? $('#dataSent') : $('.status', f), button = $('button[type=submit]', f);
  const email = f.elements.email; email.removeAttribute('aria-invalid');
  [...f.querySelectorAll('[aria-invalid]')].forEach((x) => x.removeAttribute('aria-invalid'));
  const need = [...f.querySelectorAll('[required]')].find((x) => !x.value.trim() || (x.type === 'email' && !okEmail(x.value)));
  if (need) { need.setAttribute('aria-invalid', 'true'); status.textContent = need.type === 'email' ? 'Please enter a complete email address.' : 'Please fill in this field.'; return need.focus(); }
  if (button.disabled) return;
  button.disabled = true; const label = button.textContent; button.textContent = 'Sending'; status.textContent = '';
  const data = Object.fromEntries(new FormData(f));
  const r = await send(f.id === 'dataForm' ? 'data' : 'contact', data);
  button.disabled = false; button.textContent = label;
  if (r.ok) {
    status.textContent = f.id === 'dataForm' ? 'Thank you. Your request has been received, and we will complete it within 30 days.' : 'Thank you. Your message has been sent, and a person will reply.';
    f.reset(); f.classList.add('sent');
  } else {
    status.textContent = r.error;
    const bad = r.field && f.elements[r.field]; if (bad) { bad.setAttribute('aria-invalid', 'true'); bad.focus(); }
  }
});

/* Phone menu: the main links, opened from a button in the header */
const menu = $('#menuButton'), links = $('#menu');
if (menu && links) {
  const set = (open) => { menu.setAttribute('aria-expanded', open); links.hidden = !open; document.documentElement.classList.toggle('menu-open', open); };
  menu.addEventListener('click', () => set(menu.getAttribute('aria-expanded') !== 'true'));
  links.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { set(false); menu.focus(); } });
  matchMedia('(min-width: 821px)').addEventListener('change', (m) => { if (m.matches) set(false); });
}

/* Analytics: loaded only when an ID is set in content/site.mjs and the visitor chose "Allow analytics" */
const ga = document.querySelector('meta[name="anenoid-ga4"]')?.content;
function analytics() {
  let c = null; try { c = localStorage.getItem('anenoid-consent'); } catch {}
  if (!ga || c !== 'counts' || window.gtag) return;
  const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ga); document.head.append(s);
  window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); };
  gtag('js', new Date()); gtag('config', ga, { anonymize_ip: true });
}
/* Vercel Web Analytics and Speed Insights: cookieless page counts and load speed, served from this site (/_vercel/...),
   loaded only for visitors who chose "Allow analytics", as the privacy policy says */
function vercelAnalytics() {
  let c = null; try { c = localStorage.getItem('anenoid-consent'); } catch {}
  if (c !== 'counts' || window.va || /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;
  window.va = function () { (window.vaq = window.vaq || []).push(arguments); };
  window.si = function () { (window.siq = window.siq || []).push(arguments); };
  for (const src of ['/_vercel/insights/script.js', '/_vercel/speed-insights/script.js']) { const s = document.createElement('script'); s.defer = true; s.src = src; document.head.append(s); }
}
analytics(); vercelAnalytics();
document.addEventListener('click', (e) => { if (e.target.closest('[data-consent="counts"]')) setTimeout(() => { analytics(); vercelAnalytics(); }, 0); });
}
