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
