(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const surfaces = '.tile,#background,.resume-layout,.skill-groups>div,.case-head';
  // The light textures stay fixed. Move the layer instead of repainting a
  // gradient and its children whenever a pointer coordinate changes.
  for (const panel of document.querySelectorAll('#background,.resume-layout,.skill-groups>div')) {
    panel.insertAdjacentHTML('beforeend','<i class="panel-light" aria-hidden="true"><i></i></i>');
  }
  let frame = 0, active, target, bounds, clientX, clientY, lastTime;
  let art, depth, spot, glow, lamp, caseLight, tiltX, tiltY, previousX, previousY;
  function clear() {
    if (!active) return;
    // Keep the card light still until the fade-out finishes.
    if (lamp) {
      active.classList.remove('lighting');
      lamp.style.removeProperty('transform');
    }
    if (caseLight) {
      caseLight.parentElement.classList.remove('tracking');
      caseLight.style.removeProperty('transform');
    }
    if (glow) glow.style.removeProperty('transform');
    if (art) {
      art.classList.remove('tracking');
      art.style.removeProperty('transform');
    }
    active = bounds = null;
  }
  function attach(el) {
    active = el;
    art = el.querySelector('.stack,.sculpt,.leaf,.vision-art,.silicon');
    depth = art?.matches('.vision-art,.silicon') ? 960 : 900;
    spot = el.querySelector('.spot');
    glow = el.querySelector('.page-glow i');
    lamp = el.querySelector('.panel-light i');
    if (lamp) el.classList.add('lighting');
    caseLight = el.querySelector('.case-light i');
    caseLight?.parentElement.classList.add('tracking');
    previousX = previousY = null;
    tiltX = tiltY = .5;
    lastTime = 0;
    art?.classList.add('tracking');
  }
  function paint(time) {
    frame = 0;
    const changed = target !== active;
    // Read once, before changing classes. Keep a stable reference box during zoom.
    const rect = !changed && bounds || target?.getBoundingClientRect();
    if (changed) clear();
    if (!rect?.width || !rect.height) return;
    if (changed) attach(target);
    bounds = rect;
    const x = Math.max(0,Math.min(1,(clientX-rect.left)/rect.width));
    const y = Math.max(0,Math.min(1,(clientY-rect.top)/rect.height));
    if (x !== previousX || y !== previousY) {
      if (spot) spot.style.transform = `translate3d(${(x-.5)*rect.width}px,${(y-.25)*rect.height}px,0)`;
      if (glow) glow.style.transform = `translateX(${(x-.5)*100}%)`;
      if (lamp) lamp.style.transform = `translate(${(x-.22)*100}%,${y*100/2.7}%)`;
      if (caseLight) {
        const size = Math.hypot(Math.max(x,1-x)*rect.width,Math.max(y,1-y)*rect.height);
        caseLight.style.transform = `translate(${(x-.7)*rect.width}px,${(y-.2)*rect.height}px) scale(${size/800})`;
      }
      previousX = x;
      previousY = y;
    }
    if (!art) return;
    // A continuous time-based response, not a new CSS transition per input.
    const dt = lastTime ? Math.min(48,time-lastTime) : 12;
    lastTime = time;
    const follow = 1 - Math.exp(-dt/34);
    tiltX += (x-tiltX)*follow;
    tiltY += (y-tiltY)*follow;
    art.style.transform = `perspective(${depth}px) rotateX(${(.5-tiltY)*13}deg) rotateY(${(tiltX-.5)*16}deg)`;
    if (Math.abs(x-tiltX)+Math.abs(y-tiltY) > .001) frame = requestAnimationFrame(paint);
    else lastTime = 0;
  }
  function reset() {
    cancelAnimationFrame(frame);
    frame = 0;
    target = null;
    clear();
  }
  function invalidate() { bounds = null; }
  window.addEventListener('resize', invalidate, {passive:true});
  window.addEventListener('scroll', invalidate, {passive:true});
  window.addEventListener('pagehide', reset);
  window.addEventListener('blur', reset);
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
    pressTimer = setTimeout(() => card.classList.add('pressed'), 38);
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
