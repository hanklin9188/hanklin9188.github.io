(()=>{
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const cards='.tile,#background,.resume-layout,.skill-groups>div,.case-head,.paper-preview'
let frame,prev
document.addEventListener('pointermove',e=>{
 if(reduced.matches||e.pointerType==='touch')return
 cancelAnimationFrame(frame)
 frame=requestAnimationFrame(()=>{
 const card=e.target.closest(cards)
 if(prev&&prev!==card)for(const name of ['--rx','--ry','--x','--y'])prev.style.removeProperty(name)
 prev=card
 if(!card)return
 const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height
 for(const [key,value] of Object.entries({x:x*100+'%',y:y*100+'%',rx:(.5-y)*13+'deg',ry:(x-.5)*16+'deg'}))card.style.setProperty('--'+key,value)
 })
})
})()