(()=>{
  const rect=el.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height;
  el.style.setProperty('--x',x*100+'%');el.style.setProperty('--y',y*100+'%');
  el.style.setProperty('--rx',(0.5-y)*5+'deg');el.style.setProperty('--ry',(x-.5)*6+'deg');
  el.style.setProperty('--sx',(.5-x)*24+'px');
 });
},{passive:true});
document.addEventListener('pointerleave',reset);
window.addEventListener('scroll',reset,{passive:true});motion.addEventListener('change',reset);
})();
