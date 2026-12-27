(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const surfaces = '.tile,#background,.resume-layout,.skill-groups>div,.case-head,.paper-preview';
  let frame = 0, active, target, clientX, clientY;
  function clear() {
    if (!active) return;
    for (const prop of ['--x','--y','--rx','--ry']) active.style.removeProperty(prop);
    active = null;
  }
  function paint() {
    frame = 0;
    const rect = target?.getBoundingClientRect();
    if (active !== target) clear();
    if (!rect?.width || !rect.height) return;
    active = target;
    const x = (clientX - rect.left) / rect.width;
    const y = (clientY - rect.top) / rect.height;
    const style = active.style;
    style.setProperty('--x', x * 100 + '%');
    style.setProperty('--y', y * 100 + '%');
    if (active.matches('.tile,.case-head') && active.querySelector('.stack,.sculpt,.leaf')) {
      style.setProperty('--rx', (.5-y)*13 + 'deg');
      style.setProperty('--ry', (x-.5)*16 + 'deg');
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
