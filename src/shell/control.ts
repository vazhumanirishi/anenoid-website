/** The app chapter: a pinned phone whose screen follows the step being read (home and product page).
 *  On a wide screen the steps follow the scroll through the pinned section; on a phone the screens
 *  take turns while the phone is in view; a step can always be clicked. */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function mountControl(section: HTMLElement | null, reduce: boolean) {
  if (!section) return;
  const steps = [...section.querySelectorAll<HTMLElement>('.control-steps li')];
  const screens = [...section.querySelectorAll<HTMLElement>('.scr')];
  if (!steps.length || !screens.length) return;
  let cur = 0;
  const show = (i: number) => {
    if (i === cur) return;
    cur = i;
    steps.forEach((l, j) => l.classList.toggle('is-on', j === i));
    screens.forEach((s, j) => s.classList.toggle('is-on', j === i));
  };
  const last = steps.length - 1;
  steps.forEach((l, i) => l.addEventListener('click', () => show(i)));
  ScrollTrigger.matchMedia({
    '(min-width: 900px)': () => {
      ScrollTrigger.create({ trigger: section, start: 'top top', end: 'bottom bottom', onUpdate: (s) => show(Math.min(last, Math.floor(s.progress * (steps.length + 0.3)))) });
    },
    '(max-width: 899px)': () => {
      let timer = 0;
      const phone = section.querySelector('.phone') ?? section;
      const st = ScrollTrigger.create({ trigger: phone, start: 'top 85%', end: 'bottom 15%', onToggle: (s) => {
        clearInterval(timer);
        if (s.isActive && !reduce) timer = window.setInterval(() => show((cur + 1) % screens.length), 2800);
      } });
      return () => { clearInterval(timer); st.kill(); };
    },
  });
}

/** The app screens are real captures in the app's warm copper theme. Turning their hue and saturation
    towards the finish's accent shows the app dressed in the same colour as the page. */
const APP_HSL = [24, 0.6] as const; // the app's copper accent
function hsl(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, s, l];
}
export function tintScreens(accent: string) {
  const [h, s] = hsl(accent);
  const rot = h - APP_HSL[0];
  const sat = Math.max(0.7, Math.min(1.3, s / APP_HSL[1]));
  document.documentElement.style.setProperty('--appf', `hue-rotate(${rot.toFixed(0)}deg) saturate(${sat.toFixed(2)})`);
}
