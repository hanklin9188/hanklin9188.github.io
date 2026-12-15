(()=>{
const motion=matchMedia('(prefers-reduced-motion:no-preference)');
let current,frame;
function reset(){
 cancelAnimationFrame(frame);
 if(current)for(const prop of ['--x','--y','--rx','--ry','--sx'])current.style.removeProperty(prop);
 current=null;
}
document.addEventListener('pointermove',e=>{
 if(!motion.matches||e.pointerType!=='mouse')return;
 const el=e.target.closest('.paper-preview');
 if(el!==current)reset();
 if(!el)return;
 current=el;cancelAnimationFrame(frame);
 frame=requestAnimationFrame(()=>{
  const rect=el.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height;
  el.style.setProperty('--x',x*100+'%');el.style.setProperty('--y',y*100+'%');
  el.style.setProperty('--rx',(0.5-y)*5+'deg');el.style.setProperty('--ry',(x-.5)*6+'deg');
  el.style.setProperty('--sx',(.5-x)*24+'px');
 });
},{passive:true});
document.addEventListener('pointerleave',reset);
window.addEventListener('scroll',reset,{passive:true});motion.addEventListener('change',reset);
})();
