(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const surfaces = '.tile,#background,.resume-layout,.skill-groups>div,.case-head,.paper-preview';
  let frame = 0, active, target, light, art, clientX, clientY;
  function clear() {
    if (!active) return;
    light.removeProperty('--x');
    light.removeProperty('--y');
    if (art) {
      art.style.removeProperty('--card-rx');
      art.style.removeProperty('--card-ry');
      art.style.removeProperty('--x');
    }
    active = light = art = null;
  }
  function paint() {
    frame = 0;
    const rect = target?.getBoundingClientRect();
    if (active !== target) clear();
    if (!rect?.width || !rect.height) return;
    // Keep pointer variables local to the light and artwork, not the full card.
    if (!active) {
      active = target;
      light = (active.querySelector('.pointer-light') || active).style;
      art = active.querySelector('.stack,.sculpt,.leaf');
    }
    const x = (clientX - rect.left) / rect.width;
    const y = (clientY - rect.top) / rect.height;
    light.setProperty('--x', x * 100 + '%');
    light.setProperty('--y', y * 100 + '%');
    if (art) {
      art.style.setProperty('--card-rx', (.5-y)*13 + 'deg');
      art.style.setProperty('--card-ry', (x-.5)*16 + 'deg');
      if (art.classList.contains('leaf')) art.style.setProperty('--x', x * 100 + '%');
    }
  }
  function reset() {
    cancelAnimationFrame(frame);
    frame = 0;
    target = null;
    clear();
  }
  document.addEventListener('pointermove', e => {
    if (reduced.matches || e.pointerType === 'touch') return;
    target = e.target.closest(surfaces);
    if (!target && !active) return;
    clientX = e.clientX;
    clientY = e.clientY;
    if (!frame) frame = requestAnimationFrame(paint);
  }, {passive:true});
  document.addEventListener('pointerleave', reset);
  reduced.addEventListener('change', reset);
})();
