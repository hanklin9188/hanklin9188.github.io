(() => {
  const nav = document.querySelector('#primary-navigation');
  const links = [...nav.querySelectorAll('a')];
  const project = document.body.dataset.project;
  const up = document.querySelector('.page-up');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.querySelector(project ? '.case-page' : 'main');

  // Resolve initial deep links before the browser captures the destination frame.
  if (location.hash) {
    const target=document.getElementById(location.hash.slice(1));
    if (target && performance.getEntriesByType('navigation')[0]?.type === 'navigate') {
      document.documentElement.classList.add('landing');
      target.scrollIntoView({behavior:'instant'});
      addEventListener('pageshow',()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
        document.documentElement.classList.remove('landing');
      })),{once:true});
    }
  }

  // Follow the section that intersects a narrow band below the sticky header.
  // Unlike percentage root margins, these offsets depend on viewport height.
  function mark(id) {
    for (const a of links) {
      if (a.hash === '#' + id) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    }
  }
  if (project) {
    mark(project === 'itri' ? 'itri' : ['fad','sharing'].includes(project) ? 'publications' : 'papers');
  } else {
    const sections = ['home','background','systems','publications','itri','work','resume','skills','contact']
      .map(id => document.getElementById(id));
    const match = {systems:'papers', skills:'resume', work:'papers'};
    let watch, height = 0;
    function observeSections() {
      if (height && Math.abs(height - innerHeight) < 110) return;
      height = innerHeight;
      watch?.disconnect();
      const line = Math.min(Math.max(88,Math.round(height * .25)),height - 2);
      watch = new IntersectionObserver(changes => {
        const section = changes.find(e => e.isIntersecting)?.target;
        if (section) mark(match[section.id] || section.id);
      }, {rootMargin:`-${line}px 0px -${height-line-2}px 0px`});
      sections.forEach(section => watch.observe(section));
    }
    observeSections();
    addEventListener('resize', observeSections, {passive:true});
  }
  const isTop = new IntersectionObserver(([entry]) => {
    up.hidden = entry.isIntersecting;
  }, {rootMargin:'130px 0px'});
  isTop.observe(root.querySelector(project ? '.case-head' : '#home'));
  up.addEventListener('click', e => {
    e.preventDefault();
    document.querySelector('main').focus({preventScroll:true});
    if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
    window.scrollTo({top:0, behavior:reduce.matches?'instant':'smooth'});
  });

  // Run short artwork and data entrances once. No continuous scroll handler.
  const reveal = new IntersectionObserver(entries => {
    for (const {target,isIntersecting} of entries) {
      if (!isIntersecting) continue;
      reveal.unobserve(target);
      target.classList.add('shown');
    }
  }, {threshold:.12});
  root.querySelectorAll('.tile,.stats,.plot,.resume-layout,.case-head').forEach(el=>reveal.observe(el));

  // Warm just the destination document on intent. Avoid speculative image
  // downloads, external links, and prefetching all cards on a touch scroll.
  const net = navigator.connection;
  if (!net?.saveData && !/2g$/.test(net?.effectiveType) && /^https?:$/.test(location.protocol)) {
    const warmed = new Set();
    for (const link of root.querySelectorAll('.tile,.case-page .return,.highlights a')) {
      let timer;
      const cancel = () => clearTimeout(timer);
      const warm = () => {
        cancel();
        const url = new URL(link.href);
        url.hash = '';
        if (url.origin !== location.origin || warmed.has(url.href)) return;
        warmed.add(url.href);
        const hint = document.createElement('link');
        hint.rel = 'prefetch';
        hint.href = url.href;
        document.head.append(hint);
      };
      link.addEventListener('pointerenter', e => {
        if (e.pointerType === 'mouse') timer = setTimeout(warm, 85);
      }, {passive:true});
      link.addEventListener('pointerleave', cancel, {passive:true});
      link.addEventListener('pointerdown', e => {
        if (e.pointerType === 'touch') timer = setTimeout(warm, 55);
        else warm();
      }, {passive:true});
      link.addEventListener('pointercancel', cancel, {passive:true});
      link.addEventListener('focus', () => {
        if (link.matches(':focus-visible')) warm();
      });
    }
  }

  // Native shared-element groups normally resize their layout boxes each frame.
  // Keep the destination box fixed and put the starting size into its matrix.
  // Browsers that don't expose the group keyframes keep the native transition.
  function compositeZoom() {
    if (!window.DOMMatrix || !document.getAnimations) return;
    for (const {effect} of document.getAnimations()) {
      if (!['::view-transition-group(project-surface)',
            '::view-transition-group(project-object)'].includes(effect?.pseudoElement)) continue;
      if (!effect.getKeyframes || !effect.setKeyframes) continue;
      const frames = effect.getKeyframes();
      if (frames.length !== 2) continue;
      const [from, to] = frames;
      const sx = parseFloat(from.width) / parseFloat(to.width);
      const sy = parseFloat(from.height) / parseFloat(to.height);
      if (!(sx > 0 && sy > 0 && Number.isFinite(sx + sy))) continue;
      const start = new DOMMatrix(from.transform === 'none' ? undefined : from.transform);
      effect.setKeyframes([
        {transform:start.scale(sx,sy).toString(), easing:from.easing},
        {transform:to.transform}
      ]);
    }
  }

  // Give only the selected surface and its artwork a shared name during navigation.
  function share(event, address) {
    const transition=event.viewTransition;
    if (!transition || reduce.matches || !address) return;
    const destination=new URL(address);
    if (location.hash==='#results' && event.type==='pagereveal' || destination.hash==='#results' && event.type==='pageswap') return;
    const other=destination.pathname.split('/').pop().replace(/\.html$/,'');
    const panel=project ? document.querySelector('.case-head') : document.getElementById('card-'+other);
    if (!panel || (project && other && other!=='index')) return;
    const rect=panel.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top >= innerHeight) return;
    const art=panel.querySelector('.sculpt,.leaf,.stack,.vision-art,.silicon');
    if (event.type === 'pagereveal') {
      transition.ready.then(compositeZoom).catch(() => {
        // A second navigation can cancel the snapshot before it is ready.
      });
    }
    panel.style.viewTransitionName='project-surface';
    art.style.viewTransitionName='project-object';
    transition.finished.finally(()=>{
      panel.style.removeProperty('view-transition-name');
      art.style.removeProperty('view-transition-name');
    }).catch(()=>{});
  }
  addEventListener('pageswap', event=>share(event,event.activation?.entry?.url));
  addEventListener('pagereveal', event=>share(event,window.navigation?.activation?.from?.url));
})();
