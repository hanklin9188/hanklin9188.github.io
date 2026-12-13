const $=s=>document.querySelector(s)
const navEl=$('nav'), toggle=$('#menu')
function menuState(open){
 navEl.classList.toggle('open',open)
 toggle.setAttribute('aria-expanded',open)
}
toggle.onclick=()=>menuState(!navEl.classList.contains('open'))
navEl.append($('#contact') && $('.bar .outline').cloneNode(true))
navEl.lastChild.className='mobileContact'
document.addEventListener('click',e=>{if(!toggle.contains(e.target))menuState(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')menuState(false)})
const langBtn=$('#lang'), strings=document.querySelectorAll('[data-en]')
strings.forEach(el=>el.dataset.zh=el.textContent)
function translate(en){
 document.documentElement.lang=en?'en':'zh-Hant'
 strings.forEach(el=>el.textContent=en?el.dataset.en:el.dataset.zh)
 langBtn.lastChild.textContent=en?'中文':'EN'
}
translate(localStorage.getItem('yl-language')==='en')
langBtn.onclick=()=>{
 const en=document.documentElement.lang!=='en'
 const active=[...document.querySelectorAll('section,article')].reverse().find(el=>el.getBoundingClientRect().top<=110&&el.getBoundingClientRect().bottom>110)
 const y=active?.getBoundingClientRect().top
 translate(en)
 if(active)scrollBy({top:active.getBoundingClientRect().top-y,behavior:'instant'})
 localStorage.setItem('yl-language',en?'en':'zh')
}
const metrics={accuracy:'Accuracy (%)',state_gib:'Model state (GiB)',allocated_gib:'Allocated VRAM (GiB)',peak_gib:'Peak VRAM (GiB)',p95_ms:'Mean P95 (ms)',processed_tokens_s:'Processed tokens/s',tokens_j:'Tokens/J'}
for(const [key,label] of Object.entries(metrics))$('#metric').add(new Option(label,key))
fetch('../data/itri-evaluation.csv').then(r=>r.text()).then(csv=>{
 const [header,...lines]=csv.trim().split(/\r?\n/).map(l=>l.split(','))
 const data=lines.map(line=>Object.fromEntries(header.map((k,i)=>[k,line[i]])))
 function plot(){
 const key=$('#metric').value
 const rows=data.filter(d=>d.size===$('#size').value.slice(-2)&&d.mode===$('#mode').value).sort((a,b)=>['BF16','FP8','FP4'].indexOf(a.precision)-['BF16','FP8','FP4'].indexOf(b.precision)||b.role.localeCompare(a.role))
 const max=key==='accuracy'?100:Math.max(...rows.map(d=>+d[key]))
 $('#plot').innerHTML=rows.map(d=>'<div><div class="row">'+d.role+' · '+d.precision+'<b>'+Number(d[key]).toFixed(2)+'</b></div><div class="track '+d.role.toLowerCase()+'"><div style="width:'+100*d[key]/max+'%"></div></div></div>').join('')
 }
 document.querySelectorAll('select').forEach(el=>el.onchange=plot)
 plot()
}).catch(()=>$('#plot').textContent='Data unavailable · Download CSV')
const canvas=$('canvas'),ctx=canvas.getContext('2d'),pause=$('#pause')
let playing=!matchMedia('(prefers-reduced-motion:reduce)').matches,visible=false,frame,time=0,last=0
function paint(){
 const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio,2)
 if(!w||!h)return
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=w*d;canvas.height=h*d}
 ctx.setTransform(d,0,0,d,0,0)
 ctx.clearRect(0,0,w,h)
 ctx.fillStyle='#8ebbff30'
 for(let i=12;i<w;i+=23)for(let j=12;j<h;j+=23)ctx.fillRect(i,j,1,1)
 const grad=ctx.createLinearGradient(0,0,w,0)
 ;['#6482ff00','#8194ff','#80bcff','#54f9dd','#82ffed','#72f4ff00'].forEach((c,i)=>grad.addColorStop([0,.17,.39,.63,.83,1][i],c))
 ctx.globalCompositeOperation='lighter'
 ctx.strokeStyle=ctx.fillStyle=grad
 const t=time*.00044,pi=Math.PI
 for(let k=0;k<=82;k++){
  const v=k/82,u=v*2-1
  ctx.beginPath()
  for(let j=0;j<=160;j++){
   const x=j/160,theta=x*2*pi+.38*Math.sin(t)+u*.95
   const y=.50+.21*Math.sin(theta+.3)+.19*u*Math.cos(theta+.6)+.065*Math.sin(4*pi*x+u*2.7+t)+.036*Math.sin(9*u+2*t+x*5)*Math.cos(theta)
   const px=x*w,py=h*y
   if(j===0)ctx.moveTo(px,py);else ctx.lineTo(px,py)
   if(j%2===0&&k%2===0){
    ctx.globalAlpha=.38+.38*Math.cos(u*4+x*8+t)
    let r=(.9+.65*Math.cos(x*17+u*6+t))*Math.min(1,w/440)
    ctx.fillRect(px,py,r,r)
   }
  }
  ctx.globalAlpha=k%7===0?.63:.24
  ctx.lineWidth=k%7===0?1:.62
  ctx.stroke()
 }
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
}
function loop(now){
 if(now-last>40){time+=Math.min(now-last,60);last=now;paint()}
 frame=requestAnimationFrame(loop)
}
function sync(){
 cancelAnimationFrame(frame)
 pause.textContent=playing?'Ⅱ':'▶'
 pause.setAttribute('aria-label',playing?'Pause animation':'Play animation')
 if(playing&&visible)frame=requestAnimationFrame(loop)
}
pause.onclick=()=>{playing=!playing;sync()}
new ResizeObserver(paint).observe(canvas)
new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(canvas)
sync()
