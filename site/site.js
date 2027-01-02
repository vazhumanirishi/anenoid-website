{
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], root = document.documentElement;
const less = matchMedia('(prefers-reduced-motion: reduce)'), calm = { paused: false, get matches() { return less.matches || this.paused; } };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t);

/* Light colours: three for the ceiling wash, looped round the ring */
const LIGHTS = [
  { name: 'Aurora', c: ['#6FD8E8', '#A9A0FF', '#FF7FC4'], ring: ['#7FC4FF', '#9A8CFF', '#FF86CF', '#FF7558', '#F2C878', '#8FE388'] },
  { name: 'Sunset', c: ['#FFB04A', '#FF6A3D', '#FF3B6B'] },
  { name: 'Ocean', c: ['#3FE0FF', '#2E8BFF', '#4B4DFF'] },
  { name: 'Forest', c: ['#B4F05A', '#2FD675', '#10B7A0'] },
  { name: 'Rose', c: ['#FFA3CB', '#FF4F9E', '#B65CFF'] },
  { name: 'Warm white', c: ['#FFD9A6', '#FFC988', '#FFB970'] }];
let glowRGB = '127,227,212', target = 'Both', top_ = LIGHTS[0], ring = LIGHTS[0], fan = null;
const loop6 = (l) => l.ring || [l.c[0], l.c[1], l.c[2], l.c[2], l.c[1], l.c[0]];
function readable(hex) { // lighten until dark text reads well on it
  let v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const lum = (a) => a.map((x) => (x /= 255) <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4).reduce((s, x, i) => s + x * [.2126, .7152, .0722][i], 0);
  while (lum(v) < .36) v = v.map((x) => Math.min(255, Math.round(x + (255 - x) * .12) + 1));
  return '#' + v.map((x) => x.toString(16).padStart(2, '0')).join('');
}
let chosen = false;
function paint(l) { chosen = true; if (target !== 'Ring') top_ = l; if (target !== 'Ceiling') ring = l; showLights(); }
function showLights() {
  const now = target === 'Ring' ? ring : top_;
  const g = readable(top_.c[0]); root.style.setProperty('--glow', g); glowRGB = [1, 3, 5].map((i) => parseInt(g.slice(i, i + 2), 16)).join();
  $$('#targets button').forEach((b) => b.setAttribute('aria-pressed', b.textContent === target));
  slide($('#targets'));
  $$('#swatches button').forEach((b, i) => b.setAttribute('aria-pressed', LIGHTS[i] === now));
}
/* Sliding tabs: a pill that glides to the pressed button */
function slide(host) { const on = host.querySelector('[aria-pressed=true]'); if (!on) return; let i = host.querySelector('i'); if (!i) host.prepend(i = document.createElement('i')); i.style.setProperty('--x', on.offsetLeft + 'px'); i.style.setProperty('--w', on.offsetWidth + 'px'); }
const press = (host, b) => { host.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b)); if (host.classList.contains('seg')) slide(host); };
const button = (host, text, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.setAttribute('aria-pressed', 'false'); b.onclick = () => fn(b); host.append(b); return b; };
['Both', 'Ceiling', 'Ring'].forEach((t) => button($('#targets'), t, () => { target = t; showLights(); }));
LIGHTS.forEach((l) => { const b = button($('#swatches'), '', () => paint(l)); b.setAttribute('aria-label', l.name); b.title = l.name; b.style.background = `linear-gradient(135deg,${l.c})`; });
$('#custom').addEventListener('input', (e) => { const v = e.target.value; paint({ name: 'Own', c: [v, v, v] }); });

/* Finish, favourite and basket */
const BK = ['#1B1B1C', .1, .5], WH = ['#ECE8E0', 0, .5], CH = ['#C3A67E', .75, .36];
const FINISHES = [
  { id: 'black', name: 'Midnight Black', parts: 'Matte black throughout', body: BK, blade: BK, line: 'A uniform matte finish, from canopy to blade tip.', pairs: 'grey, sand and off-white interiors with dark metal accents.' },
  { id: 'walnut', name: 'Walnut & Black', parts: 'Walnut woodgrain blades, matte black body', body: BK, blade: ['#80512F', 0, .48], grain: 1, line: 'Woodgrain-finish blades with a matte black housing.', pairs: 'timber panelling, leather and cream upholstery.' },
  { id: 'graphite', name: 'Graphite & Black', parts: 'Graphite metallic blades, matte black body', body: BK, blade: ['#7A7E87', .7, .38], line: 'Metallic graphite blades with a matte black housing.', pairs: 'concrete, slate, steel and light timber.' },
  { id: 'white', name: 'Chalk White', parts: 'Soft matte white throughout', body: WH, blade: WH, line: 'A soft matte finish that blends with light ceilings.', pairs: 'sage, clay, pale stone, linen and light timber.' },
  { id: 'ink', name: 'Ink Blue & White', parts: 'Ink blue blades, soft matte white body', body: WH, blade: ['#142A50', .05, .45], line: 'Deep navy blades with a contrasting white housing.', pairs: 'pale grey, blue and sand interiors.' },
  { id: 'champagne', name: 'Champagne', parts: 'Champagne metallic throughout', body: CH, blade: CH, line: 'A warm metallic finish across blades and housing.', pairs: 'mocha and mushroom tones, bronze and ambient lighting.' },
  { id: 'espresso', name: 'Espresso & Champagne', parts: 'Espresso brown blades, champagne body', body: CH, blade: ['#42291F', .15, .4], line: 'Rich brown blades with a champagne metallic housing.', pairs: 'taupe interiors, brass and dark wood.' },
  { id: 'olive', name: 'Deep Olive & Champagne', parts: 'Deep olive blades, champagne body', body: CH, blade: ['#474E2F', .05, .48], line: 'Deep green blades with a champagne metallic housing.', pairs: 'oak, cane, terracotta and cream interiors.' }];
let finish = FINISHES[0], snap = null;
const picks = new Set(); // the one finish a visitor is interested in (or none), sent with the email
const finishName = () => finish.name;
$$('[data-finishes]').forEach((host) => FINISHES.forEach((f) => { const b = button(host, '', () => wear(f)); b.setAttribute('aria-label', f.name); b.title = f.name; b.style.background = f.blade === f.body ? f.blade[0] : `linear-gradient(135deg,${f.blade[0]} 62%,${f.body[0]} 62.5%)`; }));
/* The collection: a card picks its finish (or drops it; one at a time) and previews it on the fan, without leaving the page */
FINISHES.forEach((f) => {
  const a = document.createElement('button'); a.type = 'button'; a.setAttribute('aria-pressed', 'false'); a.onclick = () => { togglePick(f.name); wear(f); };
  a.innerHTML = `<i class="pic"><img src="${f.id}-close.webp" alt="" width="800" height="800" loading="lazy"><em aria-hidden="true">Interested</em></i><b></b><span></span>`;
  a.children[1].textContent = f.name; a.children[2].textContent = f.line; $('#cards').append(a);
  const c = button($('#picks'), '', () => togglePick(f.name)); c.innerHTML = `<i><img src="${f.id}-close.webp" alt="" width="800" height="800" loading="lazy" decoding="async"></i><span></span>`; c.lastChild.textContent = f.name; // a small picture card of the fan in this finish
});
function togglePick(name, on = !picks.has(name)) { picks.clear(); if (on) picks.add(name); showPicks(); }
function showPicks() {
  FINISHES.forEach((f, i) => { const on = picks.has(f.name); $('#cards').children[i].setAttribute('aria-pressed', on); $('#picks').children[i].setAttribute('aria-pressed', on); });
  const n = picks.size; $('#count').textContent = n; $('#basket').classList.toggle('has', n > 0);
  $('#basket').setAttribute('aria-label', n ? `Basket, 1 item: HaloWing in ${[...picks][0]}` : 'Basket, 0 items');
  $('#picksNote').textContent = n ? `Selected: HaloWing in ${[...picks][0]}` : 'None selected yet.';
  $('#add').textContent = picks.has(finish.name) ? 'In your basket' : 'Add to basket';
}
showPicks();
function swap(img, src) { // keep the old photo until the new one is ready
  if (img.getAttribute('src') === src) return;
  const n = new Image(); img.dataset.next = src; const host = img.closest('.room'); host?.classList.add('shimmer');
  n.onload = n.onerror = () => { if (img.dataset.next === src) { img.src = src; host?.classList.remove('shimmer'); } }; n.src = src;
}
function wear(f) {
  finish = f;
  $$('[data-finishes]').forEach((h) => [...h.children].forEach((b, i) => b.setAttribute('aria-pressed', FINISHES[i] === f)));
  $$('[data-finish]').forEach((e) => { e.textContent = f.name; }); $('[data-parts]').textContent = f.parts;
  $('#finishLine').textContent = f.line; $('#finishPairs').textContent = f.pairs;
  swap($('#roomDay'), f.id + '-day.webp'); swap($('#roomEve'), f.id + '-eve.webp'); swap($('#boxPic'), f.id + '-close.webp');
  showPicks();
}
const heart = $('#heart'), like = (on) => heart.setAttribute('aria-pressed', on);
try { like(localStorage.getItem('halowing-heart') === '1'); } catch {}
heart.onclick = () => { const on = heart.getAttribute('aria-pressed') !== 'true'; like(on); try { localStorage.setItem('halowing-heart', on ? '1' : '0'); } catch {} };
const setBasket = () => togglePick(finishName(), true);
function flyToBasket(img) {
  const land = () => { setBasket(); const k = $('#basket').classList; k.remove('bump'); void $('#basket').offsetWidth; k.add('bump'); };
  if (calm.matches || !img) return land();
  img.className = 'fly'; document.body.append(img);
  const a = $('#add').getBoundingClientRect(), b = $('#basket').getBoundingClientRect(), x0 = a.left + a.width / 2 - 48, y0 = a.top - 60, x1 = b.left + b.width / 2 - 48, y1 = b.top + b.height / 2 - 48, steps = [];
  for (let i = 0; i <= 20; i++) { const t = i / 20, u = 1 - t; steps.push({ transform: `translate(${x0 * u * u + 2 * u * t * mix(x0, x1, .35) + x1 * t * t}px,${y0 * u * u + 2 * u * t * (Math.min(y0, y1) - 40) + y1 * t * t}px) scale(${mix(1.15, .16, t ** 1.6)}) rotate(${t * 300}deg)`, opacity: t > .94 ? .2 : 1 }); }
  img.animate(steps, { duration: 950, easing: 'cubic-bezier(.45,.05,.55,1)' }).onfinish = () => { img.remove(); land(); };
}
$('#add').onclick = () => { if (fan) snap = flyToBasket; else flyToBasket(null); };

const calcs = {};
function countTo(el, to, write, ms = 700) {
  const from = calcs[el.id]?.now ?? to, t0 = performance.now(), me = calcs[el.id] = { now: from };
  if (calm.matches) { me.now = to; return write(to); }
  (function tick(n) { if (calcs[el.id] !== me) return; const t = clamp((n - t0) / ms), v = mix(from, to, 1 - (1 - t) ** 3); me.now = v; write(v); if (t < 1) requestAnimationFrame(tick); })(t0);
}
/* AC Partner: choose a feeling and a kind of day. The page suggests an AC setting 2 degrees higher and a fan speed; the visitor applies it */
let acSpeed = 3;
const EVENTS = [['Usual day', 3], ['Hot day', 4], ['Guests', 5], ['Cool night', 2]];
let event_ = EVENTS[0]; const want = $('#want'), setWant = () => {
  const feel = +want.value, ac = feel + 2; acSpeed = event_[1];
  $$('.feelT').forEach((e) => { e.textContent = feel + '°'; }); $('#acSet').textContent = ac + '°'; $('#wantOut').textContent = feel + '°C'; want.setAttribute('aria-valuetext', `Feel ${feel}°C, set the AC to ${ac}°C`);
  $('#acSay').textContent = `${event_[0]}: set your AC to ${ac}°C and the fan to speed ${acSpeed}. It feels close to ${feel}°C.`;
  $('#acTemp').textContent = ac + '°C'; $('#acFan').textContent = acSpeed + ' of 5';
};
EVENTS.forEach((e) => button($('#events'), e[0], (b) => { event_ = e; press($('#events'), b); setWant(); }));
want.addEventListener('input', setWant); press($('#events'), $('#events button')); setWant();
/* Fan savings: against a conventional fan, over 30 and 365 days */
const hours = $('#hours'), setHours = () => { const h = +hours.value; $('#hoursOut').textContent = h + ' hours'; for (const [id, days] of [['saved', 30], ['savedYear', 365]]) countTo($('#' + id), .04 * h * days, (v) => { $('#' + id).textContent = Math.round(v) + ' units'; }); };
hours.addEventListener('input', setHours); setHours();

/* Noid: a sentence becomes light and air. ring and top are brightness from 0 to 1 */
const MOMENTS = [
  { say: 'It is movie night.', chip: 'Movie night', hear: /movie|film|cinema|match|cricket/, reply: 'Lights down. Enjoy the film.', did: ['Ceiling light off', 'Ring light deep blue', 'Speed 2'], speed: 2, c: ['#3E5BFF', '#2B3FD0', '#5A3FE0'], top: 0, ring: .7 },
  { say: 'I just came in from the heat.', hear: /heat|hot|sweat|summer|sun\b|outside/, reply: 'Welcome home. Air first, everything else after.', did: ['Boost for 10 minutes', 'Cool white', 'Then speed 3'], speed: 6, c: ['#CFE4FF', '#9FD0FF', '#BFE0FF'], top: 1, ring: 1 },
  { say: 'Guests arrive in ten minutes.', chip: 'Guests coming', hear: /guest|friend|party|dinner|visitor|birthday|celebrat|diwali|pongal/, reply: 'The room will be ready before they are.', did: ['Aurora on both lights', 'Speed 4'], speed: 4, c: ['#6FD8E8', '#A9A0FF', '#FF7FC4'], top: 1, ring: 1 },
  { say: 'I have an exam tomorrow.', hear: /exam|study|focus|work|read|meeting|office|code/, reply: 'Then let us focus. I will remind you to rest.', did: ['Neutral white', 'Speed 3', 'Break in 45 minutes'], speed: 3, c: ['#FFF1DC', '#FFE8C8', '#FFF6EA'], top: 1, ring: .8 },
  { say: 'The baby is finally asleep.', hear: /baby|child|kid|nap/, reply: 'Understood. No sudden changes tonight.', did: ['Ring light warm, 10%', 'Speed 1, steady'], speed: 1, c: ['#FFB25E', '#FF9A4D', '#FFC07A'], top: 0, ring: .3 },
  { say: 'I cannot sleep.', chip: 'Cannot sleep', hear: /sleep|insomnia|night|bed|tired|rest\b/, reply: 'Let us slow everything down together.', did: ['Violet, fading out', 'Speed 3 to 1', 'Off at 6 hours'], speed: 1, c: ['#7A5BFF', '#5A45D8', '#4A3FB8'], top: .25, ring: .5 }];
const MORE = [
  { hear: /calm|stress|relax|yoga|meditat|sad|bad day|long day|demanding/, reply: 'Take a slow breath. The room will follow.', did: ['Warm sunset light', 'Speed 2'], speed: 2, c: ['#FFB070', '#FF8F6A', '#FF7F9C'], top: .7, ring: .8 },
  { hear: /morning|wake|sunrise|breakfast/, reply: 'Good morning. Starting gently.', did: ['Warm to neutral white', 'Speed 2'], speed: 2, c: ['#FFD9A6', '#FFE8C8', '#FFF1DC'], top: 1, ring: .8 },
  { hear: /romantic|date\b|anniversary|love/, reply: 'Say no more.', did: ['Ceiling light rose, low', 'Speed 2'], speed: 2, c: ['#FF6F9C', '#FF5A7A', '#FF8FB0'], top: .5, ring: .7 },
  { hear: /dog|cat\b|pet|puppy/, reply: 'They will feel a gentle breeze, and nothing more.', did: ['Pet Mode on', 'Speed 2'], speed: 2, c: ['#FFD9A6', '#FFC988', '#FFB970'], top: .8, ring: .8 },
  { hear: /cold|chill|freez/, reply: 'Easing the air, and warming the light.', did: ['Speed 1', 'Warm white'], speed: 1, c: ['#FFB25E', '#FFA04A', '#FFC07A'], top: 1, ring: 1 }];
const TINTS = { red: '#FF3B3B', orange: '#FF9440', yellow: '#FFD84A', green: '#3EDC7A', blue: '#3F7BFF', purple: '#9A5BFF', violet: '#7A5BFF', pink: '#FF6FB8', warm: '#FFB25E', neutral: '#FFE8C8', cool: '#CFE4FF', white: '#FFF6EA' };
function understand(text) { // direct requests first, then moments
  const t = text.toLowerCase(), n = t.match(/speed\D{0,6}([1-5])/), tint = Object.keys(TINTS).find((k) => new RegExp(`\\b${k}\\b`).test(t)), boost = /boost|full speed|maximum|faster/.test(t), off = /\b(turn|switch|lights?|fan)\b.*\boff\b|\boff\b.*\b(lights?|fan)\b/.test(t);
  if (off) { const light = /light/.test(t), air = /fan/.test(t) || !light; return { reply: 'Done.', did: [light && 'Lights off', air && 'Fan off'].filter(Boolean), speed: air ? 0 : 3, c: ['#FFF1DC', '#FFF1DC', '#FFF1DC'], top: light ? 0 : 1, ring: light ? 0 : 1 }; }
  if (n || tint || boost) { const c = tint ? [TINTS[tint], TINTS[tint], TINTS[tint]] : LIGHTS[0].c, sp = boost ? 6 : n ? +n[1] : 3; return { reply: 'Consider it done.', did: [tint && `${tint[0].toUpperCase() + tint.slice(1)} light`, boost ? 'Boost on' : n && `Speed ${n[1]}`].filter(Boolean), speed: sp, c, top: 1, ring: 1 }; }
  return [...MORE, ...MOMENTS].find((m) => new RegExp('\\b(?:' + m.hear.source + ')').test(t)) || { reply: 'This preview knows only a few moments.', did: ['Try \u201cspeed 2, blue light\u201d', 'Try \u201clong day\u201d'], speed: 3, c: LIGHTS[0].c, top: 1, ring: 1 };
}
let mood = null, thinking = 0; const air = { spin: .55, top: 1, ring: 1 };
const noid = { on: !calm.matches, i: 0, timers: [],
  clear() { this.timers.forEach(clearTimeout); this.timers = []; thinking = 0; },
  wait(fn, ms) { this.timers.push(setTimeout(fn, ms)); },
  seen() { const r = $('#mind').getBoundingClientRect(); return !document.hidden && r.top < innerHeight * .3 && r.bottom > innerHeight * .9; },
  answer(m) { thinking = 0; mood = m; $('#talk').classList.remove('think'); $('#reply').textContent = m.reply; $('#did').innerHTML = ''; m.did.forEach((d, i) => { const li = document.createElement('li'); li.textContent = d; li.style.setProperty('--i', i); $('#did').append(li); }); m.c.forEach((h, i) => $('#mind').style.setProperty('--o' + i, h)); },
  tell(text, m, typed) {
    this.clear(); $('#reply').textContent = ''; $('#did').innerHTML = ''; const said = $('#said'), think = () => { thinking = 1; $('#talk').classList.add('think'); this.wait(() => this.answer(m), 850); };
    if (!typed || calm.matches) { said.textContent = `\u201c${text}\u201d`; calm.matches ? this.answer(m) : think(); return; }
    let n = 0; const key = () => { said.textContent = '\u201c' + text.slice(0, ++n) + (n === text.length ? '\u201d' : ''); n < text.length ? this.wait(key, 42) : this.wait(think, 250); }; key();
  },
  mine() { this.on = false; this.clear(); $('#reply').setAttribute('aria-live', 'polite'); },
  tick() { if (!this.on) return; if (!this.seen()) { this.timers = [setTimeout(() => this.tick(), 500)]; return; }
    const m = MOMENTS[this.i++ % MOMENTS.length]; this.tell(m.say, m, true); this.wait(() => this.tick(), 6200 + m.say.length * 42); } };
MOMENTS.filter((m) => m.chip).forEach((m) => button($('#moods'), m.chip, (b) => { noid.mine(); press($('#moods'), b); noid.tell(m.say, m, true); }));
$('#ask').addEventListener('submit', (e) => { e.preventDefault(); const v = $('#askText').value.trim(); if (!v) return $('#askText').focus(); noid.mine(); press($('#moods'), null); noid.tell(v, understand(v)); $('#askText').value = ''; });
$('#askText').addEventListener('focus', () => { if (noid.on) { const live = thinking || !mood; noid.on = false; if (!live) noid.clear(); } });
if (calm.matches) noid.tell(MOMENTS[0].say, MOMENTS[0]); else { $('#said').textContent = '\u201c' + MOMENTS[0].say + '\u201d'; noid.tick(); }

/* The remote: its five keys work the fan in this scene */
const far = { on: true, speed: 3, boost: false, timer: 0, zone: 0, white: -1, flow: false, was: -1, blink: -1, lit: [1, 1] }, farKeys = [];
const farSpeed = (by) => { if (far.on && !far.boost) far.speed = clamp(far.speed + by, 1, 5); far.on = true; far.boost = false; return `Fan speed: ${far.speed} of 5`; };
const KEYPAD = [
  ['power', 0, 'Power', () => { far.on = !far.on; far.boost = false; return far.on ? 'Fan on' : 'Fan off'; }],
  ['speed', 5, 'Speed up', () => farSpeed(1)], ['speed', -5, 'Speed down', () => farSpeed(-1)],
  ['boost', 0, 'Boost', () => { far.boost = !(far.on && far.boost); far.on = true; return far.boost ? 'Boost mode: on' : `Fan speed: ${far.speed} of 5`; }],
  ['timer', 0, 'Sleep timer', () => { const h = [0, 1, 2, 4, 8]; far.timer = h[(h.indexOf(far.timer) + 1) % 5]; return far.timer ? `Sleep timer: ${far.timer} ${far.timer > 1 ? 'hours' : 'hour'}` : 'Sleep timer: off'; }],
  ['light', 0, 'Light', null]];
/* Light key. Press: warm, neutral, cool white, off. Double press: ring light or ceiling light. Triple press: both in sync. Hold: flowing rainbow */
const WHITES = [['warm white', '#FFAE5A'], ['neutral white', '#FFE0B8'], ['cool white', '#D3E4FF'], ['off', '#D3E4FF']], ZONES = ['Ring light', 'Ceiling light', 'Both lights in sync'];
const lightName = () => `${ZONES[far.zone]}: ${far.flow ? 'flowing RGB' : WHITES[Math.max(0, far.white)][0]}`;
const lightOff = () => far.white === 3 && !far.flow, lightWake = () => { if (!far.used || lightOff()) far.white = 0; far.used = true; }; // choosing a light also switches it on
const lightPress = () => { const dark = lightOff(); far.old = farLight(0); far.white = far.flow ? 0 : (far.white + 1) % 4; far.flow = false; far.used = true; far.blink = dark || lightOff() ? -1 : 0; return lightName(); };
const lightSwap = () => { lightWake(); far.zone = far.zone ? 0 : 1; return lightName(); };
const lightSync = () => { lightWake(); far.zone = 2; return lightName(); };
const lightHold = () => { far.used = far.flow = true; far.blink = -1; return lightName(); };
// Colours for the ring (6) or the ceiling (3) at this moment; null leaves the page's own lighting
function farLight(t) {
  if (!far.used) return null;
  const of = (n, spread) => Array.from({ length: n }, (_, i) => far.flow ? new THREE.Color().setHSL((((i * spread - t * .22) % 1) + 1) % 1, 1, .55) : WHITES[far.white][1]);
  return { ring: of(6, 1 / 6), top: of(6, .16) };
}
/* Each key carries its own label. [key, share of the remote's height, name, note, action] */
const tell = (text, buzz = 20) => { $('#heard').textContent = text; try { navigator.vibrate?.(buzz); } catch {} };
const PAD = [13.7, 24.2, 32.6, 43.2, 53.8, 64.5], NOTES = { power: 'Fan on or off', boost: 'Full speed at once', timer: 'Up to 8 hours', light: 'Four gestures, one key' };
KEYPAD.forEach(([key, , name, act], i) => {
  const b = document.createElement('button'); b.type = 'button'; b.className = key === 'speed' ? 'k mid' : 'k'; b.style.top = PAD[i] + '%'; b.setAttribute('aria-label', name); b.innerHTML = (NOTES[key] ? `<span class="tag"><b>${name}</b><em>${NOTES[key]}</em></span>` : '') + '<i></i>'; $('#remote').append(b); farKeys.push(b);
  if (name === 'Speed up') $('#remote').insertAdjacentHTML('beforeend', '<div class="k mid tagged" style="top:28.4%" aria-hidden="true"><span class="tag"><b>Speed</b><em>Five levels</em></span></div>');
  const say = (text, buzz) => { tell(text, buzz); if (!calm.matches) { b.classList.remove('ping'); void b.offsetWidth; b.classList.add('ping'); } };
  if (act) { b.onclick = () => say(act()); return; }
  let hold = 0, held = false, second = 0, taps = 0;
  const down = () => { clearTimeout(hold); held = false; hold = setTimeout(() => { held = true; clearTimeout(second); taps = 0; say(lightHold(), 45); }, 550); }, up = () => clearTimeout(hold);
  b.addEventListener('pointerdown', down); for (const n of ['pointerup', 'pointercancel', 'pointerleave', 'blur']) b.addEventListener(n, up);
  b.addEventListener('contextmenu', (e) => e.preventDefault());
  b.addEventListener('keydown', (e) => { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); if (!e.repeat) down(); });
  b.addEventListener('keyup', (e) => { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); up(); if (!held) b.click(); });
  b.onclick = () => { if (held) { held = false; return; } taps++; clearTimeout(second); second = setTimeout(() => { const n = taps; taps = 0; if (n > 2) say(lightSync(), [15, 40, 15, 40, 15]); else if (n > 1) say(lightSwap(), [15, 40, 15]); else say(lightPress()); }, 300); };
  const list = document.createElement('div'); list.id = 'gestures'; list.setAttribute('role', 'group'); list.setAttribute('aria-label', 'Light key gestures'); $('#remote').append(list);
  for (const [how, what, fn] of [['Press', 'warm, neutral, cool, off', lightPress], ['Double press', 'ring or ceiling', lightSwap], ['Triple press', 'sync both', lightSync], ['Hold', 'flowing RGB', lightHold]]) { const g = document.createElement('button'); g.type = 'button'; g.innerHTML = `<b>${how}</b> ${what}`; g.onclick = () => say(fn()); list.append(g); }
});

/* App tabs: each one changes the phone and the fan */
const TABS = [
  { name: 'Home', shot: 'home', alt: 'Anenoid app, home screen: connected fans shown live in each room, the outdoor temperature, and a new device found nearby', text: 'Sign in once and control every Anenoid device from anywhere. Connects with Alexa, Google Home and Apple Home.' },
  { name: 'Speed', shot: 'speed', alt: 'Anenoid app, airflow screen: a touch dial around the live fan, set to speed 3, with Normal, Breeze and Boost', text: 'Turn the dial around the live fan, or select Breeze or Boost.', speed: .9 },
  { name: 'Light', shot: 'light', alt: 'Anenoid app, light screen: a colour ring around the fan, with Together, Ceiling and Ring, brightness and whites', text: 'Touch the colour ring, and the room follows. Choose scenes, effects or a tuned white.', light: LIGHTS[0] },
  { name: 'Night', shot: 'night', alt: 'Anenoid app, Good Night: a speed curve with points you drag', text: 'Draw the night. The fan follows your curve as you fall asleep.', light: { c: ['#7A5BFF', '#4A3FB8', '#2E3A8C'] }, speed: .12 },
  { name: 'Pet', shot: 'pet', alt: 'Anenoid app, Pet Mode for a dog, with a speed limit', text: 'Gentle airflow, with a speed limit you choose for your dog, cat or bird.', speed: .4 }];
TABS.forEach((t) => $('#screen').insertAdjacentHTML('beforeend', `<img src="app-${t.shot}.webp" alt="${t.alt}" width="720" height="1415" loading="lazy">`));
let tab = TABS[0];
TABS.forEach((t) => button($('#tabs'), t.name, (b) => openTab(t, b)));
function openTab(t, b) { tab = t; press($('#tabs'), b); $('#tabText').textContent = t.text; [...$('#screen').children].forEach((m, i) => { const on = TABS[i] === t; m.classList.toggle('on', on); m.setAttribute('aria-hidden', !on); if (on && !calm.matches) m.animate([{ transform: 'translateX(24px)' }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.16,1,.3,1)' }); }); }
openTab(TABS[0], $('#tabs button'));

/* Form: a tick as soon as a field is right, then send to sent */
const fields = [$('#email')], ticks = [$('#adult'), $('#agree')], good = (f) => /^\S+@\S+\.\S{2,}$/.test(f.value.trim());
fields.forEach((f) => f.addEventListener('input', () => { f.parentElement.classList.toggle('ok', good(f)); f.parentElement.classList.remove('bad'); f.removeAttribute('aria-invalid'); $('#sent').textContent = ''; }));
ticks.forEach((t) => t.addEventListener('change', () => { t.removeAttribute('aria-invalid'); $('#sent').textContent = ''; }));
$('#form').addEventListener('submit', (e) => {
  e.preventDefault(); const b = $('#send'); if (b.classList.contains('going') || b.classList.contains('done')) return;
  const wrong = fields.filter((f) => f.required && !good(f));
  if (wrong.length) { wrong.forEach((f) => { f.parentElement.classList.add('bad'); f.setAttribute('aria-invalid', 'true'); }); $('#sent').textContent = 'Please enter a complete email address.'; return wrong[0].focus(); }
  const un = ticks.find((t) => !t.checked); if (un) { $('#sent').textContent = un.id === 'adult' ? 'Please confirm that you are 18 or older.' : 'Please tick the box so that we may email you.'; un.setAttribute('aria-invalid', 'true'); return un.focus(); }
  b.classList.add('going'); b.firstElementChild.textContent = 'Sending'; $('#sent').textContent = '';
  const started = Date.now(), trap = $('#form [name=website]');
  window.anenoidSend('register', { email: $('#email').value.trim(), finish: [...picks][0] || '', adult: $('#adult').checked, agree: $('#agree').checked, website: trap ? trap.value : '' }).then((r) => setTimeout(() => {
    if (r.ok) { b.classList.replace('going', 'done'); b.firstElementChild.textContent = 'Sent'; $('#sent').textContent = r.already ? 'You are already on the list. We will write when pricing and availability are announced.' : 'Thank you. You are on the list, and we will write when pricing and availability are announced.'; }
    else { b.classList.remove('going'); b.firstElementChild.textContent = 'Register'; $('#sent').textContent = r.error; if (r.field === 'email') { $('#email').parentElement.classList.add('bad'); $('#email').setAttribute('aria-invalid', 'true'); $('#email').focus(); } }
  }, Math.max(0, 700 - (Date.now() - started))));
});

/* Reveal copy and count numbers up as they arrive */
if (!calm.matches) {
  const groups = [...$$('.copy'),  ...$$('.specs'), ...$$('.two > *')];
  groups.forEach((g) => [...g.children].filter((c) => c.tagName !== 'BUTTON' && c.id !== 'cards' && c.tagName !== 'TABLE').forEach((c, i) => { c.classList.add('rv'); c.style.setProperty('--i', Math.min(i, 6)); }));
  const seen = new IntersectionObserver((es) => es.forEach((e) => {
    e.target.classList.toggle('in', e.isIntersecting);
    if (e.isIntersecting) e.target.querySelectorAll('[data-count]').forEach((n) => { n.id ||= 'n' + Math.random().toString(36).slice(2); const to = +(n.dataset.to ||= n.textContent); calcs[n.id] = { now: 0 }; countTo(n, to, (v) => { n.textContent = Math.round(v); }, 1500); });
  }), { rootMargin: '0px' });
  $$('.rv').forEach((c) => seen.observe(c));
}
const pic = $('footer img'), shown = () => $('.photo').classList.remove('shimmer');
if (pic.complete) shown(); else pic.addEventListener('load', shown);

/* Scene states. w,h: how much of the world to fit (hundreds of mm); ox,oy: where the fan sits on screen. m: phone values */
const NIGHT = [.0033, .0033, .0036];
const base = { yaw: 0, pitch: -.05, y: -2.85, w: 15, h: 7.6, ox: 0, oy: -.08, env: .7, on: 1, day: 0, explode: 0, spin: .1, still: 0, rest: .52, air: 0, flow: 1, airColor: [.35, .75, 1], dim: 0, bg: NIGHT };
/* fit: how much of the fan to show, in hundreds of mm either side of y. [half width, half height], then the same for phones */
const KEYS = {
  hero: { y: -2.15, area: 'above', fit: [6.3, 2.35], m: [4.1, 2.4] },
  finish: { pitch: -.1, yaw: .3, y: -2.3, spin: .05, env: 1.7, on: .6, fit: [5.4, 2.7], m: [6.1, 2.6] },
  home: { pitch: -.02, yaw: .2, y: -3.2, spin: 0, still: 1, rest: .75, env: 1.8, on: .4 },
  detail: { yaw: .3, pitch: -.24, y: -3.9, spin: 0, still: 1, rest: .3, env: 2.2, on: .35, fit: [1.95, 1.4], m: [1.15, 1.2] },
  light: { pitch: -.86, y: -3.1, spin: .06, fit: [5.4, 4.7], m: [4.7, 4.3] },
  inside: { yaw: .62, pitch: -.2, y: -3.5, spin: 0, still: 1, rest: .1, explode: 1, env: 2.6, fit: [4.8, 3.9], m: [4, 3.9] },
  control: { yaw: -1.2, pitch: -.16, y: -2.4, area: 'control', spin: .35, env: .9, fit: [6.1, 2.6], m: [5.2, 2.3] },
  app: { yaw: -1.9, pitch: -.2, y: -2.4, area: 'app', spin: .35, fit: [6, 2.7], m: [5, 2.6] },
  pet: { yaw: -.75, pitch: -.12, y: -2.2, area: 'pet', spin: .3, air: 1, airColor: [1, .93, .82], fit: [6, 2.5], m: [5.6, 2.5] },
  mind: { yaw: -1.5, pitch: -.62, y: -3.2, spin: .4, fit: [5.6, 4.4], m: [4.6, 3.9] },
  eco: { yaw: -1, pitch: -.3, y: -3, spin: .2, fit: [6, 3.6], m: [4.6, 2.6] },
  ac: { yaw: -.35, pitch: -.2, y: -4.2, air: 1, spin: .6, fit: [6.4, 4.9], m: [6, 4] },
  day: { yaw: -2.0944, pitch: -.04, y: -2.95, area: 'above', on: 0, day: 1, env: 2.3, spin: 0, still: 1, rest: .55, dim: 1, bg: [.62, .612, .595], fit: [6.6, 3.05], m: [6.6, 3.05] },
  vision: { yaw: -5, pitch: -.3, y: -2.6, area: 'above', spin: .18, fit: [6.2, 2.9], m: [4.6, 2.7] },
  closing: { yaw: -6, pitch: -.12, y: -2.3, area: 'above', spin: .3, fit: [6.3, 2.5], m: [4.4, 2.5] } };
// Give the fan the space the words leave free, whatever the window size
function place(el, k) {
  const f = phone ? k.m : k.fit; if (!f) return {};
  const pin = el.querySelector('.pin'), box = (e) => { let x = 0, y = 0; for (let o = e; o && o !== pin; o = o.offsetParent) { x += o.offsetLeft; y += o.offsetTop; } return { l: x, t: y, r: x + e.offsetWidth, b: y + e.offsetHeight }; };
  const words = box(el.querySelector('.copy,.creed') || el.querySelector('h1,h2')), top = 62; let a = [0, top, W, H - cb - 16];
  if (phone || k.area === 'above') a = [0, top, W, words.t - 8];
  else if (k.area !== 'app') a = el.querySelector('.pin.right') ? [0, top, words.l - 44, H - cb - 16] : [words.r + 44, top, W, H - cb - 16];
  if (k.area === 'app') a = phone ? [0, top - 14, W, box($('.phone')).t + 34] : [0, top, box($('.phone')).l - 10, words.t - 14];
  if (k.area === 'pet') { const d = box($('#dog')); a = phone ? [0, top - 6, W, d.t + (d.b - d.t) * .16] : [words.r - 30, top, W, d.t + (d.b - d.t) * .03]; }
  if (k.area === 'control') a = [0, top, phone ? W : box($('#remote .k')).l - 10, words.t - (phone ? 6 : 14)];
  if (k.explode) a[2] -= phone ? 70 : 60; // room for the labels
  a[3] = Math.max(a[3], a[1] + H * .2);
  const px = Math.min((a[2] - a[0]) / 2 / f[0], (a[3] - a[1]) / 2 / f[1]);
  if (phone && k.area === 'app') return { w: W / px, h: H / px, oy: -.6 }; // small screens: the app takes the whole view
  return { w: W / px, h: H / px, ox: ((a[0] + a[2]) / 2 - W / 2) / W, oy: ((a[1] + a[3]) / 2 - H / 2) / H };
}
let W = 0, H = 0, keys = [], phone = false;
let peekT = 0, acNow = 3, pins = [], petBox = [0, 0];
let cb = 0, bars = [], joinTop = 0, pageH = 1, sized = '';
const barEl = $('#bar'), progress = $('#progress'), book = $('#book'), room = $('.room'), scenes = $$('.scene'), flats = $$('[data-bar]');
function measure() {
  cb = parseFloat(getComputedStyle(root).getPropertyValue('--cb')) || 0; W = root.clientWidth; H = innerHeight; phone = innerWidth <= 820; // without the scrollbar, so the 3D and the page line up
  keys = scenes.map((el) => { const { m, fit, area, ...k } = KEYS[el.dataset.key]; return { ...base, ...k, ...place(el, KEYS[el.dataset.key]), name: el.dataset.key, start: el.offsetTop, len: el.offsetHeight }; });
  pins = scenes.filter((el) => el.id !== 'home').map((el) => ({ el: el.firstElementChild, top: el.offsetTop, end: el.offsetTop + el.offsetHeight - H + cb, hold: el.offsetHeight - H, o: pins.find((p) => p.el === el.firstElementChild)?.o ?? 1 }));
  $$('.seg').forEach(slide); petBox = [petEl.offsetTop, petEl.offsetHeight];

  bars = flats.map((e) => ({ tone: e.dataset.bar, top: e.offsetTop, end: e.offsetTop + e.offsetHeight })); joinTop = $('#join').offsetTop; pageH = root.scrollHeight;
  const q = Math.min(devicePixelRatio || 1, quality), now = [W, H, q].join(); if (fan && now !== sized) { sized = now; fan.size(W, H, q); }
}
const blend = (a, b, t) => { const o = {}; for (const k in base) o[k] = Array.isArray(a[k]) ? a[k].map((x, i) => mix(x, b[k][i], t)) : mix(a[k], b[k], t); return o; };
// Words, phone, remote and dog are gone by the time a section starts to scroll away
const leaving = (past, hold) => { const lead = Math.min(.14 * H, hold * .4); return clamp((past + lead) / (lead + .02 * H)); };
// Hold each scene while its text is pinned, then travel to the next as the text changes over
function at(y) {
  let i = 0; while (i < keys.length - 1 && y >= keys[i + 1].start) i++;
  const k = keys[i], pinned = Math.max(1, k.len - H), q = clamp((y - k.start) / pinned), n = keys[i + 1];
  const flat = n && n.start - k.start - k.len > 1, out = k.start + k.len, day = flat && n.name === 'day'; // the light backdrop changes while a full-height section covers the fan
  const from = day ? out : out - H * 1.1, till = day ? Math.max(out + 1, n.start - H) : flat ? Math.max(from + H * .5, n.start - H) : from + H * .74, t = n ? clamp((y - from) / (till - from)) : 0; // behind a flat section, finish before the next scene shows
  return { i, name: k.name, q, t, s: n ? blend(k, n, ease(calm.matches ? Math.round(t) : t)) : { ...k } };
}

/* Labels that follow the 3D parts */
const label = (t, cls = '') => { const d = document.createElement('div'); d.textContent = t; d.className = cls; $('#labels').append(d); return d; };
const TAGS = [['Canopy with\nceiling light', .52, -3], ['Intelligent\nBLDC motor', .6, -5.4], ['Ring light', .62, -6.44]].map(([t, r, h]) => [label(t), r, h]);
const span = label('1200 mm', 'span');

/* Drag sideways to look around */
let drag = 0, dragTo = 0, px = null;
addEventListener('pointerdown', (e) => { px = e.target.closest('button,input,select,a,label,.flat,footer') ? null : e.clientX; });
addEventListener('pointermove', (e) => { if (px !== null) { dragTo = clamp(dragTo + (e.clientX - px) * .006, -2.6, 2.6); px = e.clientX; } });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { px = null; });

const petEl = $('#pet'), dogSeen = (sy) => sy + H > petBox[0] && sy < petBox[0] + petBox[1];
let dog = null, clockT = 0, dogOdd = false; if (!calm.matches) try { dog = makeDog($('#dog canvas')); } catch {}
const set = {}, once = (k, v, fn) => { if (set[k] !== v) { set[k] = v; fn(v); } }; // touch the page only when something changed
let quality = innerWidth <= 820 ? 1.4 : 1.6, y = scrollY, lastY = scrollY, push = 0, last = 0, wake = calm.matches ? 1 : 0, slow = 0, frames = 0;
const cur = { ring: [], top: [] };
function colours(name, list, k) {
  list.forEach((h, i) => { const c = new THREE.Color(h); const to = fan.U[name].value[i]; if (!cur[name][i]) { to.copy(c); cur[name][i] = 1; } else to.lerp(c, k); });
}
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
  const sy = scrollY, end = keys[keys.length - 1].start + keys[keys.length - 1].len;
  once('progress', `scaleX(${clamp(sy / (pageH - H)).toFixed(4)})`, (v) => { progress.style.transform = v; });
  const over = bars.find((b) => b.top - sy < 50 && b.end - sy > 50), hidden = bars.some((b) => b.top <= sy && b.end - sy >= H);
  y = calm.matches ? sy : y + (sy - y) * (1 - Math.exp(-dt * 20));
  const { name, q, t, s } = at(y);
  for (const p of pins) { // words leave before they can cross the fan
    const o = calm.matches ? 1 : 1 - leaving(sy - p.end, p.hold); if (p.o !== o) { p.o = o; p.el.style.opacity = o; p.el.classList.toggle('left', !o); }
    if (!phone) { const q = Math.round(clamp((.85 - (p.top - sy) / H) / .65) * 40) / 40; if (p.q !== q) { p.q = q; p.el.style.setProperty('--panel', q); } } // the dark panel behind the words arrives with them
  }
  const tone = over ? over.tone : s.day > .5 ? 'day' : 'dark';
  once('head', tone === 'dark' ? '#F2F4F8' : '#0B0B0C', (v) => barEl.style.setProperty('--head', v));
  once('bar', { dark: '11,11,12', white: '255,255,255', day: '205,203,200', glow: glowRGB }[tone], (v) => barEl.style.setProperty('--bar', v));
  once('book', sy > H * .7 && joinTop - sy > H * .6, (v) => book.classList.toggle('up', v));
  if (name === 'home') { const e = clamp((q - .3) / .4); const c = ease(e); once('cut', ((1 - c) * 100).toFixed(2) + '%', (v) => room.style.setProperty('--cut', v)); once('line', c > 0 && c < 1 ? 1 : 0, (v) => room.style.setProperty('--line', v)); }
  if (!fan && !phone) { const at_ = t > .5 ? keys[at(y).i + 1]?.name || name : name; if (at_ !== 'home') once('still', at_, (v) => { $('#stage').style.backgroundImage = `url(still-${v}.webp)`; }); }
  if (!fan && !phone) once('tint', name === 'mind' && mood ? mood : 0, (m) => { const a = $('#tint'), b = $('#dim'); if (m) a.style.background = `linear-gradient(120deg,${m.c.join()})`; a.style.opacity = m ? 1 : 0; b.style.opacity = m ? (1 - Math.max(m.top, m.ring * .5)) * .75 : 0; });
  if (!fan || lost || sy > end || hidden) { lastY = sy; return; }

  // your scroll pushes the blades
  const v = (sy - lastY) / dt; lastY = sy;
  push += (clamp(Math.abs(v) / 2600, 0, .5) - push) * (1 - Math.exp(-dt * (Math.abs(v) > 20 ? 6 : 1.1)));
  wake = Math.min(1, wake + dt / 2.4); s.on *= ease(clamp(wake * 1.6 - .1)); if (wake < 1) { s.topOn = (s.topOn ?? 1) * ease(clamp(wake * 2 - .9)); s.spin *= ease(clamp(wake * 1.5 - .5)); }
  if (name === 'hero') s.yaw += q * (1 - t) * .22;
  if (name === 'detail') { const z = ease(q) * (1 - t); s.w *= 1 - .34 * z; s.h *= 1 - .34 * z; s.y -= .16 * z; s.yaw += (z - .5) * .24 * (1 - t); } // move in on the honeycomb
  if (name === 'ac') { // the air follows the chosen fan speed, and glows warmer on hotter days
    acNow += (acSpeed - acNow) * (1 - Math.exp(-dt * 2.5)); const heat = clamp((acNow - 2) / 3); s.spin = mix(.05 + acNow * .2, s.spin, t); s.air = mix(.35 + acNow * .16, s.air, t); s.airColor = [mix(.35, 1, heat), mix(.8, .72, heat), mix(1, .5, heat)].map((v, i) => mix(v, s.airColor[i], t)); }
  if (name === 'pet' || (name === 'app' && t > 0)) { // the breeze arrives as you scroll, and the dog feels it
    // One continuous story from the app scene into Pet Mode and out again: the warm room, the fan speed and the air
    // all blend with the same easing as the camera, so nothing jumps where one scene hands over to the next.
    // The fan never stops here: it turns gently (Pet Mode) and the breeze builds as you scroll.
    const e = ease(calm.matches ? Math.round(t) : t), here = name === 'pet' ? 1 - e : e, breeze = name === 'pet' ? ease(clamp((q - .08) / .3)) : 0, warm = [.032, .025, .019];
    const spin = .22 + breeze * .31, air = .22 + breeze * .58;
    s.bg = s.bg.map((x, i) => mix(x, warm[i], here));
    if (name === 'pet') { s.spin = mix(spin, s.spin, e); s.air = mix(air, s.air, e); }
    else { s.spin = mix(KEYS.app.spin, spin, e); s.air = mix(KEYS.app.air || 0, air, e); }
    if (dog) { if (!calm.matches) clockT += dt; dogOdd = !dogOdd; if (dogOdd && dogSeen(sy)) { dog(clockT, breeze, fan.U.top.value); once('dog', 1, () => $('#dog').classList.add('live')); } }
  }
  if (name === 'control') { s.spin = mix(far.on ? far.boost ? 1.3 : .12 + far.speed * .15 : 0, s.spin, t); 
    if (far.used) { // one light at a time: the other fades out; a press blinks twice before the new white arrives
      const ease_ = 1 - Math.exp(-dt * 9); far.lit = far.lit.map((v, i) => v + ((!lightOff() && (far.zone === 2 || i === far.zone) ? 1 : 0) - v) * ease_);
      let pulse = 1; if (far.blink >= 0 && !calm.matches) { far.blink += dt; pulse = .04 + .96 * Math.abs(Math.cos(far.blink / .7 * 2 * Math.PI)) ** .8; if (far.blink >= .7) { far.blink = -1; pulse = 1; } }
      s.ringOn = mix(far.lit[0] * (far.zone === 1 ? 1 : pulse), 1, t); s.topOn = mix(far.lit[1] * (far.zone ? pulse : 1), 1, t); far.clock = (far.clock || 0) + dt;
    }
  }
  if (name === 'eco') once('eco', calm.matches ? 4 : Math.floor(clamp((q - .12) / .5) * 4.99), (v) => { chips.forEach((c, i) => c.classList.toggle('gone', i < v)); ecoEl.classList.toggle('done', v === 4); });
  if (name === 'mind') { // the ring breathes while Noid thinks, then light and air settle into the moment
    const e = 1 - Math.exp(-dt * 2.6), m = mood || { speed: 3, top: 1, ring: 1 }; air.spin += ((m.speed ? .1 + m.speed * .15 : 0) - air.spin) * e; air.top += (m.top - air.top) * e; air.ring += (m.ring - air.ring) * e; if (thinking) thinking += dt;
    s.spin = mix(air.spin, s.spin, t); s.topOn = mix(air.top, 1, t); s.ringOn = mix(thinking ? .35 + .65 * Math.abs(Math.cos((thinking - 1) * 5)) : air.ring, 1, t); }
  if (name === 'app' && tab.speed) s.spin = mix(tab.speed, s.spin, t);
  if (calm.matches) { s.spin = 0; push = 0; }
  s.spin += push * (s.spin < 0 ? -1 : 1);
  if (px === null) dragTo *= Math.exp(-dt * .5);
  drag += (dragTo - drag) * (1 - Math.exp(-dt * 10)); s.yaw -= drag * (1 - s.day);
  if (s.day > 0 && name !== 'day') s.dim = clamp((t - .75) * 4); 
  const show_ = t > .6 ? null : name === 'mind' && mood ? { c: mood.c } : name === 'app' && tab.light ? tab.light : null, k = 1 - Math.exp(-dt * 5);
  const peek = name === 'light' && !chosen && !calm.matches && t < .6 && target === 'Both'; if (peek) peekT += dt; const peeked = peek ? LIGHTS[Math.floor(peekT / 3.2) % LIGHTS.length] : null;
  once('peek', peeked, (v) => { if (v) $$('#swatches button').forEach((b, i) => b.setAttribute('aria-pressed', LIGHTS[i] === v)); else showLights(); });
  const own = name === 'control' && t < .6 ? (far.blink >= 0 && far.blink < .17 && !calm.matches ? far.old || undefined : farLight(far.clock || 0)) : null, quick = own ? 1 - Math.exp(-dt * 30) : k;
  if (own !== undefined) { colours('ring', own ? own.ring : loop6(show_ || peeked || ring), quick); colours('top', own ? own.top : [...(show_ || peeked || top_).c, ...top_.c], quick); }
  s.finish = finish;
  fan.draw(s, dt);
  once('up', 1, () => $('#stage').classList.remove('loading'));
  if (snap) { // a picture of the fan as it looks right now, to fly to the basket
    const c = document.createElement('canvas'), g = $('#view'), side = Math.min(g.width, g.height) * .62, [fx, fy] = fan.project(0, -3.5, 0), k2 = g.width / W;
    c.width = c.height = 192; c.getContext('2d').drawImage(g, clamp(fx * k2 - side / 2, 0, g.width - side), clamp(fy * k2 - side / 2, 0, g.height - side), side, side, 0, 0, 192, 192);
    snap(c); snap = null;
  }

  const show = clamp((s.explode - .8) * 5), [rx, rz] = fan.right();
  for (const [el, r, h] of TAGS) { once(h, show, (v) => { el.style.opacity = v; }); if (show) { const [a, b] = fan.project(rx * r, h, rz * r); el.style.transform = `translate(${a + 6}px,${b}px) translateY(-50%)`; } }
  once('dim', s.dim, (v) => { span.style.opacity = v; }); if (s.dim > 0) { const [a, b] = fan.project(0, -5, 0); span.style.transform = `translate(${a}px,${b + 8}px) translateX(-50%)`; span.style.color = '#0B0B0C'; }

  // drop resolution only if this device can't keep up
  if (++frames > 30 && document.hasFocus()) { slow = dt > .024 ? slow + 1 : Math.max(0, slow - .5); if (slow > 15 && quality > .9) { quality = Math.max(.9, quality - .3); if (quality < 1.1) dog?.lighter(); slow = 0; measure(); } }
}
const ecoEl = $('#ecosystem'), chips = $$('.chips li:not(.stay)');
let lost = 0;
const no3D = () => { // the page stays complete as pictures, and says how to get the live view
  fan = null; root.classList.add('nogl'); $('#stage').classList.remove('loading'); measure(); if ($('#no3d')) return;
  const d = document.createElement('p'); d.id = 'no3d'; d.innerHTML = 'Showing pictures, because 3D is off in this browser. For the live fan, turn on graphics acceleration in your browser settings and reopen it. <button type="button">Dismiss</button>'; d.lastChild.onclick = () => { d.hidden = true; }; document.body.append(d); setTimeout(() => { d.hidden = true; }, 12000);
};
$('#view').addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = setTimeout(no3D, 4000); });
$('#view').addEventListener('webglcontextrestored', () => { clearTimeout(lost); let last_ = 0; try { last_ = +sessionStorage.getItem('anenoid-3d') || 0; sessionStorage.setItem('anenoid-3d', Date.now()); } catch {} if (Date.now() - last_ > 60000) location.reload(); else no3D(); });
const make3D = () => { try { return makeFan($('#view')); } catch { const c = $('#view').cloneNode(); c.plain = true; $('#view').replaceWith(c); return makeFan(c); } };
try { fan = make3D(); } catch (e) { console.warn(e); no3D(); }
wear(FINISHES[0]); $('.room').classList.remove('shimmer'); showLights(); measure();
let pw = innerWidth; addEventListener('resize', () => { if (phone && innerWidth === pw && Math.abs(innerHeight - H) < 130) return; pw = innerWidth; measure(); });
new ResizeObserver(measure).observe($('main')); addEventListener('strip', measure); addEventListener('load', measure); document.fonts?.ready.then(measure);
/* Start-up: the splash covers the page while the fan's shaders are built in the background. Then the dog is prepared once
   (so its scene opens without a pause), the first frames are drawn, and the splash lifts onto a page that is already moving. */
const splashUp = performance.now(), next = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r)));
const lift = () => { const sp = $('#splash'); root.classList.remove('booting'); if (!sp) return; sp.classList.add('out'); setTimeout(() => sp.remove(), 700); };
setTimeout(lift, 9000); // never keep anyone waiting on a slow device: the page works without the 3D ready
(async () => {
  await Promise.race([Promise.all([fan?.ready, dog?.ready]), new Promise((r) => setTimeout(r, 6000))]);
  await next(); try { if (fan) dog?.(0, 0, fan.U.top.value); } catch {}
  await next(); requestAnimationFrame(frame);
  await next(); await next(); await document.fonts?.ready;
  setTimeout(lift, Math.max(0, 650 - (performance.now() - splashUp)));
})();

/* Keyboard: stop all motion, and bring a pinned section fully into view when a control in it gets focus */
const still = $('#still'); still.onclick = () => { calm.paused = !calm.paused; still.setAttribute('aria-pressed', calm.paused); still.textContent = calm.paused ? 'Play motion' : 'Pause all motion'; root.classList.toggle('calm', calm.paused); };
let byKey = false; addEventListener('keydown', (e) => { byKey = e.key === 'Tab'; }, true); addEventListener('pointerdown', () => { byKey = false; }, true);
document.addEventListener('focusin', (e) => { const el = byKey && e.target.closest('.scene'); if (!el) return; const a = el.offsetTop, z = a + el.offsetHeight - H; if (scrollY < a || scrollY > z) scrollTo({ top: a + (z - a) * .4, behavior: 'instant' }); });
}
