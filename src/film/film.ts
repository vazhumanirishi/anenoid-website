// Film renderer: the same fan as the website, in studio light, stepped one frame at a time by a script.
import { createFan } from '../fan/fan';
import type { FanState, FinishId } from '../fan/types';

const q = new URLSearchParams(location.search);
const fan = createFan({
  canvas: document.getElementById('fan') as HTMLCanvasElement,
  finish: (q.get('finish') as FinishId) || 'espresso',
  maxDpr: 1,
  reduceMotion: true, // no idle drift: the script moves the camera
  studio: q.get('rig') === 'rim' ? 'rim' : true,
  onReady: () => { fan.setActive(false); document.body.dataset.ready = '1'; },
});
(window as unknown as { film: unknown }).film = {
  set(s: Partial<FanState> & { la?: number }) { const { la, ...rest } = s; if (la !== undefined) fan.studioTurn(la); Object.assign(fan.state, rest); },
  step(dt: number) { fan.step(dt); },
};
