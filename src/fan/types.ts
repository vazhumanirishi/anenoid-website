/**
 * Contract between the page (GSAP, scroll) and the 3D fan (Three.js).
 * The page only writes numbers into `FanState` (GSAP tweens them); the fan reads
 * them every frame. Nothing here depends on the DOM layout of the page.
 */

export type FinishId =
  | 'midnight' | 'chalk' | 'walnut' | 'espresso'
  | 'olive' | 'champagne' | 'graphite' | 'ink';

export interface FanState {
  /** Fan position on screen, in viewport units: x -1 (left edge) .. 1 (right edge), y -1 (bottom) .. 1 (top). */
  x: number;
  y: number;
  /** 1 = the whole fan (1200 mm sweep) is about 70% of the shorter viewport side. */
  scale: number;
  /** Camera angle. pitch 0 = level side view, 90 = straight up from below (degrees). */
  pitch: number;
  /** Turn of the whole fan around its rod (degrees). */
  yaw: number;
  /** Small sideways tilt of the whole fan (degrees). */
  roll: number;
  /** Blade turns per second (the blades ease toward this). 0 = still. */
  spin: number;
  /** 0 = assembled, 1 = fully apart (canopy up, rod, motor, blades out, rings down). */
  explode: number;
  /** Lower ring (36 LEDs) brightness 0..1, and its colour 0..1 per channel. */
  light: number;
  r: number;
  g: number;
  b: number;
  /** Upper ring (15 LEDs, faces the ceiling) brightness 0..1, same colour. */
  upper: number;
  /** Whole-scene exposure 0..1: 1 = daylight, 0.15 = night (lets the rings dominate). */
  day: number;
  /** Canvas opacity 0..1 (the page hides the fan in sections without it). */
  opacity: number;
}

export interface FanApi {
  readonly state: FanState;
  /** Change the finish; crossfades the materials over ~0.8 s unless instant. */
  setFinish(id: FinishId, instant?: boolean): void;
  /** Pointer in -1..1 for a gentle lean toward the mouse (call on pointermove). */
  pointer(x: number, y: number): void;
  /** Stop or restart the render loop (the page pauses it when the canvas is hidden). */
  setActive(on: boolean): void;
  /** Screen positions (CSS px, relative to the canvas) of labelled parts, for drawing label lines in the exploded view. */
  anchors(): Record<'canopy' | 'rod' | 'motor' | 'blade' | 'lower' | 'upper', { x: number; y: number }>;
  dispose(): void;
  /** Film use only: render one frame now, advancing time by exactly dt seconds (stop the loop first with setActive(false)). */
  step(dt: number): void;
  /** Film use only: turn the studio's back lights around the fan (degrees). */
  studioTurn(deg: number): void;
}

export interface FanOptions {
  canvas: HTMLCanvasElement;
  finish: FinishId;
  /** Max device pixel ratio (page passes 1.5 on phones, 2 on desktop). */
  maxDpr: number;
  /** True when the user asked for reduced motion: no idle drift, spin eases instantly. */
  reduceMotion: boolean;
  /** Film use only: hard studio light on a black void (state.day scales it). */
  studio?: boolean | 'rim';
  /** Called once the first frame has rendered. */
  onReady?: () => void;
}

export declare function createFan(opts: FanOptions): FanApi;
