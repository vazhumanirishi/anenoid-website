/* The Anenoid wordmark, traced from the owner's logo (a geometric sans: a crossbar-less A, square-shouldered n).
   One source for the header, the footer's leaning letters and the opening. Generated: edit the shapes, not the strings. */
export const LOGO_W = 2047, LOGO_H = 363;
export const LETTERS: { ch: string; x: number; w: number; d: string }[] = [{"ch": "A", "x": 0, "w": 368, "d": "M0 363L121 0H244L368 363H296L184 71L72 363Z"}, {"ch": "n", "x": 398, "w": 284, "d": "M0 363V65H142A142 142 0 0 1 284 207V363H212V207A70 70 0 0 0 142 137H72V363Z"}, {"ch": "e", "x": 709, "w": 295, "d": "M293.7 237A148 148 0 1 0 280.5 279L190.6 279A78 78 0 0 1 73 237L293.7 237ZM79.4 176A78 78 0 0 1 215.6 176Z"}, {"ch": "n", "x": 1029, "w": 284, "d": "M0 363V65H142A142 142 0 0 1 284 207V363H212V207A70 70 0 0 0 142 137H72V363Z"}, {"ch": "o", "x": 1336, "w": 291, "d": "M0 214A145.5 149 0 1 0 291 214A145.5 149 0 1 0 0 214ZM68.5 214A77 79 0 1 1 222.5 214A77 79 0 1 1 68.5 214Z"}, {"ch": "i", "x": 1652, "w": 73, "d": "M0 1H73V43H0ZM0 65H73V363H0Z"}, {"ch": "d", "x": 1750, "w": 297, "d": "M0 214A148 149 0 1 0 296 214A148 149 0 1 0 0 214ZM68 214A78 79 0 1 1 224 214A78 79 0 1 1 68 214ZM224 0V363H297V0Z"}];
const path = (l: { x: number; d: string }, dx = l.x) => `<path transform="translate(${dx} 0)" d="${l.d}"/>`;
/** the whole word as one inline SVG; it takes the text colour and scales with font-size (1em tall cap) */
export const logo = (cls = 'logo') =>
  `<svg class="${cls}" viewBox="0 0 ${LOGO_W} ${LOGO_H}" fill="currentColor" aria-hidden="true" focusable="false">${LETTERS.map((l) => path(l)).join('')}</svg>`;
/** one SVG per letter, with the word's spacing kept as margins, for letters that move on their own */
export const logoLetters = (cls = 'fl') =>
  LETTERS.map((l, i) => {
    const next = LETTERS[i + 1];
    const gap = next ? next.x - (l.x + l.w) : 0;
    return `<span class="${cls}" aria-hidden="true" style="--lw:${l.w};--lg:${gap}"><svg viewBox="0 0 ${l.w} ${LOGO_H}" fill="currentColor" focusable="false">${path(l, 0)}</svg></span>`;
  }).join('');
