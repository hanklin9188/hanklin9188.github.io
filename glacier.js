(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const surfaces = '.tile,#background,.resume-layout,.skill-groups>div,.case-head,.paper-preview';
  let frame = 0, active, target, light, spot, art, depth, clientX, clientY;
  function clear() {
    if (!active) return;
    // Keep the last light position until its opacity has finished fading.
    if (!spot) {
      light.removeProperty('--x');
      light.removeProperty('--y');
    }
    if (art) {
      art.style.removeProperty('transform');
      art.style.removeProperty('--x');
    }
    active = light = spot = art = null;
  }
  function paint() {
    frame = 0;
    const rect = target?.getBoundingClientRect();
    if (active !== target) clear();
    if (!rect?.width || !rect.height) return;
    // Keep pointer variables local to the light and artwork, not the full card.
    if (!active) {
      active = target;
      spot = active.querySelector('.pointer-light .spot');
      light = (active.querySelector('.case-light') || active).style;
      art = active.querySelector('.stack,.sculpt,.leaf,.vision-art,.silicon');
      depth = art?.matches('.vision-art,.silicon') ? 960 : 900;
    }
    const x = (clientX - rect.left) / rect.width;
    const y = (clientY - rect.top) / rect.height;
    if (spot) {
      const dx = (x - .5) * rect.width;
      const dy = (y - .25) * rect.height;
      spot.style.transform = `translate3d(${dx}px,${dy}px,0)`;
    } else {
      light.setProperty('--x', x * 100 + '%');
      light.setProperty('--y', y * 100 + '%');
    }
    if (art) {
      // Avoid inheriting two custom properties through all 36 token cells.
      art.style.transform = `perspective(${depth}px) rotateX(${(.5-y)*13}deg) rotateY(${(x-.5)*16}deg)`;
      if (art.classList.contains('leaf')) art.style.setProperty('--x', x * 100 + '%');
    }
  }
  function reset() {
    cancelAnimationFrame(frame);
    frame = 0;
    target = null;
    clear();
  }
  // Touch browsers may defer :active until release. Ignore quick scroll starts
  // and let native panning cancel a hold without waiting for a click.
  let pressed, pressTimer;
  function release(e) {
    if (!pressed || (e.pointerId != null && e.pointerId !== pressed.id)) return;
    clearTimeout(pressTimer);
    pressed.card.classList.remove('pressed');
    pressed = null;
  }
  document.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch' || reduced.matches) return;
    if (pressed) release({});
    if (!e.isPrimary) return;
    const card = e.target.closest('.tile,.mini-project');
    if (!card) return;
    pressed = {card, id:e.pointerId};
    pressTimer = setTimeout(() => card.classList.add('pressed'), 55);
  }, {passive:true});
  for (const type of ['pointerup','pointercancel','pagehide','blur'])
    window.addEventListener(type, release, {passive:true});
  document.addEventListener('pointermove', e => {
    if (reduced.matches || e.pointerType === 'touch') return;
    target = e.target.closest(surfaces);
    if (!target && !active) return;
    clientX = e.clientX;
    clientY = e.clientY;
    if (!frame) frame = requestAnimationFrame(paint);
  }, {passive:true});
  document.addEventListener('transitionend', e => {
    if (e.propertyName !== 'opacity' || !e.target.matches('.pointer-light')) return;
    const tile = e.target.parentElement;
    if (tile !== active && !tile.matches(':hover,:focus-visible,:active'))
      e.target.querySelector('.spot')?.style.removeProperty('transform');
  });
  document.addEventListener('pointerleave', reset);
  reduced.addEventListener('change', reset);
})();
