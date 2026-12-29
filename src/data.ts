import type { FinishId } from './fan/types';

export interface Finish {
  id: FinishId;
  name: string;
  /** The word set large behind the fan. */
  word: string;
  line: string;
  blades: string;
  body: string;
  goes: string;
  /** The longer description in the detail section. */
  desc: string;
  /** The full name as the giant letters set it, one row per line. */
  rows: string[];
  /** Colour of the giant letters: a light tint of the world, chosen so the fan stands out over it. */
  g: string;
  /** World colour, the giant letters, text on the world, deep shade, pale tint, accent on pale. */
  w: string;
  t: string;
  x: string;
  d: string;
  p: string;
  a: string;
  /** Hero compass reading (decoration) and the two short lines beside the big number. */
  deg: number;
  sub: [string, string];
}

/** The eight finishes, in catalogue order. Words and pairings from the HaloWing 1200 colour catalogue. */
export const FINISHES: Finish[] = [
  { id: 'midnight', name: 'Midnight Black', rows: ['Midnight', 'Black'], g: '#c9d6ff', word: 'Midnight', line: 'One quiet colour from ceiling to blade tip.', blades: 'Matte black', body: 'Matte black', goes: 'Grey, sand and off-white walls; dark metal frames', desc: 'Black from the canopy to the very tip of each blade, in a soft matte that takes the light without shining. It disappears into a dark ceiling and draws one clean line across a pale one. At home with grey, sand and off-white walls, and dark metal frames.', w: '#2f5bd8', t: '#d4e0ff', x: '#ffffff', d: '#11235c', p: '#ecf1fc', a: '#2f5bd8', deg: 315, sub: ['All black', 'Matte, end to end'] },
  { id: 'chalk', name: 'Chalk White', rows: ['Chalk', 'White'], g: '#5e9a80', word: 'Chalk', line: 'Crisp against a painted ceiling, quiet against a pale one.', blades: 'Soft matte white', body: 'Soft matte white', goes: 'Sage, clay and pale stone; linen; light timber', desc: 'A soft matte white that settles quietly into a painted ceiling. By day it almost disappears; at night the rings of light give it form. Lovely with sage, clay and pale stone, with linen and light timber.', w: '#9cc7b4', t: '#f7f4ee', x: '#14352a', d: '#173a2e', p: '#eaf3ee', a: '#2f7a5c', deg: 20, sub: ['All white', 'Soft matte'] },
  { id: 'walnut', name: 'Walnut & Black', rows: ['Walnut', '& Black'], g: '#f5d8ae', word: 'Walnut', line: 'Warm woodgrain along each blade, with a dark centre.', blades: 'Walnut woodgrain', body: 'Matte black', goes: 'Timber panelling, leather, cream upholstery', desc: 'Warm walnut woodgrain runs the length of each blade, held by a centre of matte black. It brings the warmth of a timber room to any ceiling. Made for wood panelling, leather and cream upholstery.', w: '#c4613a', t: '#f5d8ae', x: '#ffffff', d: '#4d1d0e', p: '#f6e9e1', a: '#b5532d', deg: 180, sub: ['Woodgrain', 'Matte black body'] },
  { id: 'espresso', name: 'Espresso & Brass', rows: ['Espresso', '& Brass'], g: '#f8e2c6', word: 'Espresso', line: 'Deep brown blades around a warm metal body.', blades: 'Espresso brown, satin', body: 'Brushed brass', goes: 'Taupe walls, brass handles and lamps, dark wood', desc: 'Deep espresso blades in a satin finish, turning around a body of brushed brass. Rich and warm, with the glow of metal at its heart. Pair it with taupe walls, brass lamps and dark wood.', w: '#e0ae78', t: '#6b3a20', x: '#2e170b', d: '#2e170b', p: '#f8efe4', a: '#9a5a2c', deg: 206, sub: ['Brown and brass', 'Brushed metal body'] },
  { id: 'olive', name: 'Deep Olive & Brass', rows: ['Deep Olive', '& Brass'], g: '#e3e8bd', word: 'Olive', line: 'A green that sits easily with wood and plants.', blades: 'Deep olive, matte', body: 'Aged brass', goes: 'Oak, cane, terracotta, cream walls', desc: 'A deep matte olive, set on a body of aged brass. It sits easily among plants and natural textures: oak, cane, terracotta and cream walls.', w: '#7f8d3e', t: '#efe3a8', x: '#ffffff', d: '#262d10', p: '#f0f1e4', a: '#5f6d22', deg: 95, sub: ['Olive and brass', 'Aged metal body'] },
  { id: 'champagne', name: 'Champagne', rows: ['Champagne'], g: '#c4384a', word: 'Champagne', line: 'A pale metallic that turns warmer as evening comes.', blades: 'Champagne metallic, satin', body: 'Champagne metallic, satin', goes: 'Mocha and mushroom walls, bronze, soft lighting', desc: 'Pale metallic satin from canopy to blade tip. Light and quiet by day; as evening comes and the rings begin to glow, it turns warm. Beautiful with mocha walls, bronze and soft lamplight.', w: '#f0cfd6', t: '#c4384a', x: '#4a0f1c', d: '#4a0f1c', p: '#f8eaee', a: '#c4384a', deg: 0, sub: ['All champagne', 'Metallic satin'] },
  { id: 'graphite', name: 'Graphite', rows: ['Graphite'], g: '#dde7f4', word: 'Graphite', line: 'Cool dark grey with a fine metallic grain.', blades: 'Graphite metallic, satin', body: 'Graphite metallic, satin', goes: 'Concrete, slate, steel, pale timber', desc: 'Cool dark grey with a fine metallic grain, finished in satin. Precise and calm, for rooms of concrete, slate, steel and pale timber.', w: '#8faccf', t: '#2f3e58', x: '#13203a', d: '#172238', p: '#eaf0f7', a: '#3d5f8f', deg: 250, sub: ['All graphite', 'Metallic satin'] },
  { id: 'ink', name: 'Ink Blue & Champagne', rows: ['Ink Blue', '& Champagne'], g: '#fcecb0', word: 'Ink Blue', line: 'Navy blades lifted by a pale metal body.', blades: 'Ink blue, matte', body: 'Champagne metallic, satin', goes: 'White and pale grey walls, denim, sand', desc: 'Ink-blue matte blades, lifted by a body of pale champagne metal. Classic and assured. For white and pale grey walls, denim and sand.', w: '#f1c84a', t: '#1f3a7a', x: '#172a5a', d: '#172a5a', p: '#fbf4dc', a: '#1f3a7a', deg: 135, sub: ['Ink blue', 'Champagne body'] },
];

/** Real material colours for swatches: [blades, body]. */
export const SWATCHES: Record<string, [string, string]> = {
  midnight: ['#1d1d20', '#1d1d20'], chalk: ['#ebe8e1', '#ebe8e1'], walnut: ['#7b4a29', '#18181a'], espresso: ['#3e2518', '#c39a5c'],
  olive: ['#4b522f', '#a88a52'], champagne: ['#d6c09c', '#d6c09c'], graphite: ['#4b4e54', '#4b4e54'], ink: ['#1e2b4c', '#d5bf96'],
};

export type Light = { name: string; hex: string; rgb: readonly number[] };
const L = (name: string, hex: string): Light => ({ name, hex, rgb: [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) });

/** Three ring colours per finish, chosen to suit its colour world. Warm white always comes first. */
const LIGHT_SETS: Record<string, Light[]> = {
  midnight: [L('Warm white', '#ffcf96'), L('Moonlight', '#9db8ff'), L('Ice white', '#e4ecff')],
  chalk: [L('Warm white', '#ffcf96'), L('Soft sage', '#a6e8c6'), L('Daylight', '#f2f7ff')],
  walnut: [L('Warm white', '#ffcf96'), L('Amber', '#ffa64d'), L('Ember', '#ff7448')],
  espresso: [L('Warm white', '#ffcf96'), L('Honey', '#ffc76e'), L('Amber', '#ff9a3d')],
  olive: [L('Warm white', '#ffcf96'), L('Leaf', '#bde374'), L('Golden', '#ffd66b')],
  champagne: [L('Warm white', '#ffcf96'), L('Rose', '#ff9fb4'), L('Blush gold', '#ffd2a0')],
  graphite: [L('Warm white', '#ffcf96'), L('Cool white', '#e6efff'), L('Steel blue', '#8fb6ee')],
  ink: [L('Warm white', '#ffcf96'), L('Deep blue', '#6f95ff'), L('Champagne', '#ffe08f')],
};
export const lightsFor = (id: string): Light[] => LIGHT_SETS[id] ?? LIGHT_SETS.walnut;;

/**
 * Where "Register interest" sends its email. Replace with the real address before going live.
 * (Kept as a clearly fake .example address so nothing is sent to a real person by mistake.)
 */
export const CONTACT_EMAIL = 'hello@airblades.example';
