(() => {
  const links=[...document.querySelectorAll('.case-page figure a[href^="assets/"]')];
  if (!links.length || typeof HTMLDialogElement === 'undefined') return;
  const dialog=document.createElement('dialog');
  dialog.className='viewer';
  dialog.setAttribute('aria-label','Experiment figure viewer');
  dialog.innerHTML=`
   <div class="viewer-bar">
    <span class="count"></span>
    <button data-cmd="out" aria-label="Zoom out">−</button>
    <button data-cmd="fit" aria-label="Reset zoom">100%</button>
    <button data-cmd="in" aria-label="Zoom in">+</button>
    <a target="_blank" rel="noopener" aria-label="Open original image" title="Open original image">↗</a>
    <button data-cmd="close" aria-label="Close figure" autofocus>×</button>
   </div>
   <div class="canvas"><img alt="" draggable="false"></div>
   <div class="viewer-caption">
    <button data-cmd="prev" aria-label="Previous figure">←</button>
    <span aria-live="polite"></span>
    <button data-cmd="next" aria-label="Next figure">→</button>
   </div>`;
  document.body.append(dialog);
  const canvas=dialog.querySelector('.canvas'), image=canvas.querySelector('img');
  const control=cmd=>dialog.querySelector('[data-cmd="'+cmd+'"]');
  const points=new Map();
  let index=0, scale=1, x=0, y=0, origin, start, pinched=false, bounds;
  const clamp=(n,m)=>Math.max(-m,Math.min(n,m));
  function measure(){
    const box=canvas.getBoundingClientRect();
    bounds={w:box.width,h:box.height,cx:box.x+box.width/2,cy:box.y+box.height/2,
      iw:image.offsetWidth,ih:image.offsetHeight};
  }
  // Coalesce high-frequency wheel and pinch events. Keep the gesture math
  // synchronous but commit the image transform just once per display frame.
  let frame=0;
  function render(){
    x=clamp(x,Math.max(0,(bounds.iw*scale-bounds.w)/2));
    y=clamp(y,Math.max(0,(bounds.ih*scale-bounds.h)/2));
    if(!frame)frame=requestAnimationFrame(paint);
  }
  function paint(){
    frame=0;
    image.style.transform=`translate3d(${x}px,${y}px,0) scale(${scale})`;
    const label=Math.round(scale*100)+'%';
    if(control('fit').textContent!==label)control('fit').textContent=label;
    if(control('in').disabled!==(scale>=8))control('in').disabled=scale>=8;
    if(control('out').disabled!==(scale<=1))control('out').disabled=scale<=1;
  }
  function zoom(value,cx=bounds.cx,cy=bounds.cy){
    const next=Math.min(8,Math.max(1,value));
    x+=(cx-bounds.cx-x)*(1-next/scale);
    y+=(cy-bounds.cy-y)*(1-next/scale);
    scale=next;
    render();
  }
  function show(i){
    index=(i+links.length)%links.length;
    const link=links[index];
    scale=1; x=0; y=0;
    image.alt=link.querySelector('img').alt;
    image.src=link.href;
    dialog.querySelector('.viewer-caption span').textContent=image.alt;
    dialog.querySelector('.count').textContent=(index+1)+' / '+links.length;
    dialog.querySelector('a').href=link.href;
    control('next').hidden=control('prev').hidden=links.length===1;
    measure();render();
  }
  const actions={in:()=>zoom(scale*1.5),out:()=>zoom(scale/1.5),fit:()=>zoom(1),
    prev:()=>show(index-1),next:()=>show(index+1),close:()=>dialog.close()};
  dialog.addEventListener('click',e=>actions[e.target.closest('button')?.dataset.cmd]?.());
  dialog.addEventListener('keydown',e=>{
    const cmd={ArrowRight:'next',ArrowLeft:'prev','+':'in','=':'in','-':'out','0':'fit'}[e.key];
    if(cmd){e.preventDefault();actions[cmd]();}
  });
  links.forEach((link,i)=>link.addEventListener('click',e=>{
    if(e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return;
    e.preventDefault();
    dialog.showModal();
    show(i);
  }));
  dialog.addEventListener('close',()=>{cancelAnimationFrame(frame);frame=0;points.clear();image.removeAttribute('src');});
  new ResizeObserver(()=>{if(dialog.open){measure();render();}}).observe(image);
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();
    zoom(scale*Math.exp(-e.deltaY*.002),e.clientX,e.clientY);
  },{passive:false});
  canvas.addEventListener('dblclick',e=>zoom(scale>1?1:2.5,e.clientX,e.clientY));
  function gesture(){
    const [a,b=a]=points.values();
    return {x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2,d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)};
  }
  // Suppress a residual fling only inside the zoom canvas. Otherwise a downward
  // dismissal can consume the next tap on the underlying page in Chromium.
  canvas.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
  canvas.addEventListener('pointerdown',e=>{
    canvas.setPointerCapture(e.pointerId);
    points.set(e.pointerId,e);
    measure();
    start=gesture();
    if(points.size===1){origin=start;pinched=false;}else pinched=true;
  });
  canvas.addEventListener('pointermove',e=>{
    if(!points.has(e.pointerId))return;
    points.set(e.pointerId,e);
    const now=gesture();
    if(points.size>=2 && start.d)zoom(scale*now.d/start.d,start.x,start.y);
    x+=now.x-start.x; y+=now.y-start.y;
    render();start=now;
  });
  function release(e){
    if(!points.delete(e.pointerId))return;
    if(points.size){start=gesture();return;}
    if(pinched||scale>1||e.type!=='pointerup')return;
    const dx=e.clientX-origin.x,dy=e.clientY-origin.y;
    if(dy>85&&dy>Math.abs(dx))dialog.close();
    else if(links.length>1 && Math.abs(dx)>55 && Math.abs(dx)>Math.abs(dy))show(index+(dx<0?1:-1));
  }
  canvas.addEventListener('pointerup',release);
  canvas.addEventListener('pointercancel',release);
})();
