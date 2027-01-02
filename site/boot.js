/* Start-up: let the browser draw the splash first, then load and run the page's scripts in order.
   They download in parallel from the start (preloaded in the head); only running them waits for the first paint,
   so the 3D set-up never holds up the splash. */
(() => {
  // the splash first, alone; then the page is laid out underneath it, then the scripts run
  const list = document.currentScript.dataset.load.split(' ');
  let started = false;
  const go = () => { if (started) return; started = true; document.documentElement.classList.remove('boot-hide'); setTimeout(load); };
  const load = () => { for (const src of list) { const s = document.createElement('script'); s.src = src; s.async = false; document.body.append(s); } };
  requestAnimationFrame(() => setTimeout(go));
  setTimeout(go, 400); // a tab opened in the background, or a covered window, may not draw for a while: go anyway
  setTimeout(() => { document.documentElement.classList.remove('booting'); document.getElementById('splash')?.classList.add('out'); }, 10000); // never stay on the splash, even if a script fails
})();
