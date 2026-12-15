(()=>{
if(!window.d3)return;
const $=s=>document.querySelector(s), en=()=>document.documentElement.lang==="en";
const word=(z,e)=>en()?e:z;
const redraw=[];
const mint="#77e4c0",blue="#8aafff",grey="#adbbd4";
function panel(target,id,choices,initial,draw){
 const block=document.createElement('div');
 block.className="lab"; block.id=id;
 $(target).after(block);
 const head=d3.select(block).append("div").attr("class","labhead");
 const title=head.append("strong");
 const controls=head.append("div");
 const body=d3.select(block).append("div").attr("class","plot");
 const note=d3.select(block).append("div").attr("class","labnote").attr("aria-live","polite");
 let active=initial;
 function render(){
   controls.selectAll("button").data(choices).join("button").text(d=>d)
    .attr("aria-pressed",(_,i)=>i===active).on("click",(_,d)=>{active=choices.indexOf(d);render()});
   body.html(""); note.text("");
   draw(body,note,title,active,Math.floor(body.node().getBoundingClientRect().width));
 }
 let width;
 new ResizeObserver(([e])=>{if(width!==e.contentRect.width){width=e.contentRect.width;render()}}).observe(block);
 redraw.push(render);render();
}
document.addEventListener("portfolio:language",()=>redraw.forEach(fn=>fn()));
// Table B.1, training seeds 42/43/44. Each pair is a mean and sample SD.
const objectives=[
 ["FAD",52.09,1.96,47.55,3.84,84.84,.42],
 ["Projected isotropic",48.60,1.12,45.02,.72,84.96,.06],
 ["Hidden-state MSE",45.71,2.31,44.26,2.21,85.06,.07],
 ["Ambient Update MSE",43.50,1.42,40.99,1.47,85.17,.39],
 ["Logit KL",43.38,.47,39.88,1.12,84.91,.08],
 ["CE only",34.08,4.47,33.37,5.34,85.10,.57]
];
function line(svg,x,y,X,Y,color,w=1){
 return svg.append('line').attr('x1',x).attr('x2',X).attr('y1',y).attr('y2',Y).attr('stroke',color).attr('stroke-width',w)
}
panel("#fad .paper-links","objectives",["5-shot","0-shot","Commonsense"],0,(body,note,title,k,w)=>{
 title.text("K19  /  "+(k===2?"Commonsense":"MMLU")+"  ·  %");
 const x=d3.scaleLinear().domain(k===2?[84,86]:[25,55]).range([6,w-6]);
 const axis=body.append("svg").attr("width","100%").attr("height",24);
 axis.append("g").attr("transform","translate(0,20)").call(d3.axisTop(x).ticks(4).tickSize(3));
 for(const [i,row] of objectives.entries()){
  const v=row[1+2*k],sd=row[2+2*k],c=i?grey:mint;
  const label=body.append("div").attr("class","labrow").style("color",c);
  label.append("span").text(row[0]);label.append("b").text(v.toFixed(2)+" ± "+sd.toFixed(2));
  const svg=body.append("svg").attr("width","100%").attr("height",20);
  line(svg,6,9,w-6,9,"#314056");line(svg,x(v-sd),9,x(v+sd),9,c,2);
  for(const bound of [v-sd,v+sd])line(svg,x(bound),4,x(bound),14,c);
  svg.append("circle").attr("cx",x(v)).attr("cy",9).attr("r",5).attr("fill",c);
 }
 note.text("Table B.1  ·  "+word("三個種子的平均值 ± 樣本標準差。","Mean ± sample SD across three seeds.")+word("橫軸依任務調整。"," Axis range varies by task."));
});
// ICASSP Figure/quantization_15_25.tex, dense teacher and ours only.
const storage=[
 ["Teacher",14.96,86.85,8.46,86.92,5.41,69.33],
 ["CLRS 15%",12.67,86.48,7.32,86.52,4.72,83.91],
 ["CLRS 25%",11.04,86.28,6.50,86.34,4.39,78.76]
];
panel("#sharing .paper-links","storage",["BF16","INT8","INT4"],1,(body,note,title,k)=>{
 title.text("Llama 3.1 8B  /  "+word("儲存量與準確率","Storage & accuracy"));
 storage.forEach(([name,...values],i)=>{
  const [size,acc]=values.slice(k*2);
  const row=body.append("div").attr("class","labrow");
  row.append("span").text(name);row.append("b").text(size.toFixed(2)+" GiB  ·  "+acc.toFixed(2)+"%");
  body.append("div").attr("class","meter").append("div").style("background",[grey,blue,mint][i]).style("width",size/14.96*100+"%");
 });
 note.text(word("長條代表模型儲存量。百分比為七任務平均準確率。","Bars show storage. Percentages show seven-task macro accuracy."));
});
})();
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
