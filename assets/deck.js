// Shared slide engine — keyboard / click navigation, fit-to-window scaling.
// URL options:  ?slide=N  open at slide N (1-based)   &shot  screenshot mode (no HUD, scale 1)
(function () {
  const slides = Array.from(document.querySelectorAll('.slide'));
  const params = new URLSearchParams(location.search);
  const shot = params.has('shot');
  if (shot) document.body.classList.add('shot');

  let i = Math.min(Math.max((parseInt(params.get('slide'), 10) || parseInt(location.hash.slice(1), 10) || 1) - 1, 0), slides.length - 1);

  const hud = document.createElement('div');
  hud.className = 'hud';
  const back = document.body.dataset.back || '';
  hud.innerHTML = (back ? '<a class="back" href="' + back + '">&larr; Overview</a>' : '') + '<button data-a="prev" aria-label="Previous">&larr;</button><span class="count"></span><button data-a="next" aria-label="Next">&rarr;</button><button data-a="fs" aria-label="Fullscreen">Full screen</button>';
  document.body.appendChild(hud);

  // Inside the presentation shell (index.html), full screen belongs to the shell,
  // so it stays on while moving between the overview and the decks.
  let inShell = false;
  window.addEventListener('message', (e) => {
    if (e.data && e.data.deckShell) { inShell = true; post({ deck: 'title', t: document.title }); }
  });
  function post(m) { try { window.parent.postMessage(m, '*'); } catch (err) {} }
  function toggleFs() {
    if (inShell) { post({ deck: 'fs' }); return; }
    try {
      const r = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
      if (r && r.catch) r.catch(() => {});
    } catch (err) {}
  }
  function goBack() { if (back) location.href = back; }
  const count = hud.querySelector('.count');

  function fit() {
    const s = shot ? 1 : Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    document.documentElement.style.setProperty('--scale', s);
  }
  function show(n) {
    i = Math.min(Math.max(n, 0), slides.length - 1);
    slides.forEach((el, k) => el.classList.toggle('is-active', k === i));
    count.textContent = String(i + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0');
    if (!shot) history.replaceState(null, '', '#' + (i + 1));
  }
  hud.addEventListener('click', (e) => {
    const a = e.target.closest('button')?.dataset.a;
    if (a === 'prev') show(i - 1);
    if (a === 'next') show(i + 1);
    if (a === 'fs') toggleFs();
    e.stopPropagation();
  });
  document.addEventListener('keydown', (e) => {
    if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); show(i + 1); }
    if (['ArrowLeft', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); show(i - 1); }
    if (e.key === 'Home') show(0);
    if (e.key === 'End') show(slides.length - 1);
    if (e.key === 'f' || e.key === 'F') toggleFs();
    if (e.key === 'Escape' && back && !document.fullscreenElement) { e.preventDefault(); goBack(); }
  });
  document.addEventListener('click', (e) => {
    if (e.target.closest('a, button, input, label')) return;
    show(e.clientX > window.innerWidth * 0.33 ? i + 1 : i - 1);
  });
  window.addEventListener('resize', fit);
  fit(); show(i);
})();
