(()=>{
const $=s=>document.querySelector(s)
const bi=(_,en)=>en
const items=[
['kvpareto','KVPareto','Inference optimization',['−49.54%|KV capacity','+32.50%|Decode rate','−96.98%|Max stall'],
['以 MILP 選擇每層 KV 精度，用 Triton 直接讀取壓縮快取，並交錯執行 prefill 和解碼。','I assign KV precision layer by layer under a memory budget. Fused Triton kernels read compressed entries during CUDA Graph replay, and the scheduler interleaves prompt processing with active decoding.'],
['離線模式減少儲存並提高吞吐。互動模式則讓新請求進入時，既有使用者不必長時間等待。','Offline mode nearly halves KV capacity at batch 8. At batch 12, interleaving cuts the longest pause from 7.06 s to 214 ms at a 6.26% throughput cost, a useful trade for streaming replies.']],
['urtc','URTC','Mixed-precision inference',['+37.8%|Throughput','−41.8%|GPU replay','−23.9%|P95 TTFT'],
['分開選擇 prefill 和解碼的運算精度。MILP 在品質、顯存和等待時間限制內，為不同批次選出吞吐最高的配置。','I time prefill and decode together, then use a constrained optimizer to choose precision for each stage. A single request favors low-rank KV. Larger batches keep BF16 KV and run the MLP in FP8 for prefill and INT8 for decode.'],
['單請求採用低秩 KV，大批次則保留 BF16 KV，改用 FP8 和 INT8 加速 MLP。三組配置都通過本次品質檢查。','At batch 1, URTC matched the BF16 top token 98.83% of the time. Compared with vLLM FP8 weights and KV, it cut divergence from BF16 by 89.8% (KL 0.012048 → 0.001227) while giving up 8.1% throughput.'],
['端到端吞吐 · BF16 CUDA Graph → URTC','End-to-end throughput · BF16 CUDA Graph → URTC'],
['Batch 1|60.16|82.89|tok/s','Batch 4|112.60|142.54|tok/s','Batch 8|134.67|168.78|tok/s'],
['Batch 8 的 P95 首 token 等待為 3.57 秒。吞吐提升不代表等待時間縮短。','With 8,064 input and 128 output tokens, P95 time to first token fell from 4.69 to 3.57 s at batch 8 but rose from 602 to 642 ms at batch 1. Nsight measured a shorter median GPU replay at batch 1 (10.41 → 6.06 ms), with 0.71 GiB more peak memory.']],
['kvquota','KVQuota','KV cache selection',['−73.0%|KV allocation','+72.3%|Decode rate','+11.9%|End to end'],
['保留完整 prefill，再逐個 KV head 比較兩組候選位置的注意力輸出，從 8,064 個位置選出 2,016 個。','I keep prefill intact, then compare two candidate histories for each KV head. The selector keeps the 2,016 of 8,064 positions whose combined values better reproduce the full attention output.'],
['維持 BF16 精度，縮小解碼時需讀取的歷史資料。Direct 在單數字檢索測試答對 64 題中的 64 題。','A smaller history reduces memory reads without lowering BF16 precision. At batch 8, the compressed cache also fit 512 output tokens when both full-cache baselines ran out of memory. Direct answered all 64 single-digit retrieval probes correctly.'],
['Batch 8 · 輸出 128 tokens · 全容量 Triton → V4 Direct','Batch 8 · 128 output tokens · Full-cache Triton → V4 Direct'],
['Decode|293.94|506.58|tok/s','End to end|114.05|127.65|tok/s','Peak allocation|13.55|8.84|GiB'],
['首 token 等待從 5.52 增至 6.02 秒。73% 的降幅只計 KV 配置量。','Time to first token rose from 5.52 to 6.02 s. The 73% reduction covers KV allocation only.']],
['spanfuse','SpanFuse','Context compression',['8×|Compression','2.48×|Throughput','−86.6%|First token'],
['以 64 個學習式摘要保留全篇線索，再選取 960 個與問題相關的原文 tokens，讓凍結模型同時讀到摘要與證據。','I split the document into 64 chunks and learn one summary per chunk. A query-aware window reserves the remaining 960 positions for original text, giving a frozen reader both global context and exact evidence.'],
['把 8,192 個文件位置壓到 1,024 個，保留姓名、數字等細節。相同預算下，SQuAD 的 F1 比純原文方案高 6.74 分。','The reader uses 1,024 of 8,192 document slots while retaining names and numbers. SQuAD F1 improved by 6.74 points over raw text alone at equal budget.'],
['四份獨立文件 · 各輸出 128 tokens · 完整文件 → V4 Direct','Four independent documents · 128 output tokens each · Full input → V4 Direct'],
['End to end|74.48|185.09|tok/s','First token|2943|395|ms','Peak allocation|12.02|6.78|GiB'],
['計時包含編碼與選段。SQuAD F1 仍低於完整文件 12.48 分。','Timing includes encoding and selection. SQuAD F1 remained 12.48 points below full input.']],
['manivision','ManiVision','Visual token selection',['−87.5%|Visual tokens','+15.1%|Throughput','+11.46 pp|Accuracy'],
[null,'I trained a selector to predict which visual tokens matter for a specific question. The teacher swaps tokens at a fixed budget and measures changes in the answer distribution. At inference, the reader gets the original embeddings in spatial order.'],
[null,'With 72 of 576 tokens, V3 answered 57 of 96 held-out questions correctly, up from 46 for V2 (+11.46 percentage points). The full reader scored 67. At 96 tokens, V3 gained 13.54 points over V2.'],
[null,'Full reader → ManiVision V3 · 8× compression'],
['Visual tokens|576|72|tokens','Median first token|120.37|91.37|ms','End to end|49.87|57.40|tok/s'],
[null,'Warm runs used 36 requests with fresh images, batch 1, 16 forced output tokens and CUDA Graph prefill. The image encoder still processes the full image. Accuracy was evaluated separately on 96 questions from 72 images.'],
{hardware:'Qwen2.5-VL-3B-Instruct · RTX 4080 SUPER'}],
['fad','Flow-Aligned Distillation','First author · FAD',['+3.49 pp|MMLU 5-shot','+2.53 pp|MMLU 0-shot','−20.93%|Parameters'],
['用教師模型的殘差幾何定義蒸餾目標，訓練共享 FFN 和私有低秩修正。','I train shared feed-forward layers and small layer-specific corrections to recover how the teacher changes its residual stream. The teacher’s geometry determines which errors matter most.'],
['固定模型容量後，能直接比較不同蒸餾方式恢復推理能力的效果。','Fixing the compressed architecture isolates the benefit of the training objective. At K19, FAD gained 3.49 points on five-shot MMLU and 2.53 points on zero-shot MMLU over the strongest predefined alternative across three seeds.']],
['sharing','CLRS: Cross-Layer Replacement Sharing','First author',['−56.53%|Storage','+19.03 pp|3B accuracy','+15.96 pp|8B accuracy'],
['衡量交換 FFN 對全模型造成的成本，依方向性成本分組並選出代表層。','I measure how replacing one feed-forward layer with another changes the whole model. Because replacement costs depend on direction, I use them both to form sharing groups and to choose a representative within each group.'],
['結合共享與 INT8 量化後，模型儲存量減半以上，七項任務的平均準確率與教師相差 0.51 個百分點。','At the 25% sharing target, seven-task accuracy rose from 65.06% to 84.09% on 3B and from 69.96% to 85.92% on 8B against the strongest tested baselines. In a separate deployment test on Llama 3.1-8B, combining a 25% structural target with INT8 brings storage down to 6.50 GiB. Seven-task accuracy stays within 0.51 points of the dense teacher, making the storage trade-off explicit.']]]
const industry=['itri','Semiconductor QA','ITRI research collaboration',
 ['−54.1%|Model state','+0.76 pp|QA accuracy','−53.0%|Allocated VRAM'],
 [null,'I adapted a compressed Llama 3B model to semiconductor questions with bilingual LoRA training. I evaluated the teacher and student across five folds, testing BF16, FP8 and FP4 inference on an NVIDIA H100.'],
 [null,'Combining FAD layer sharing with FP8 reduced allocated GPU memory by more than half. The student answered 1,135 of 1,589 English questions correctly, 12 more than the BF16 teacher.'],
 [null,'BF16 teacher → FAD K19 + FP8 student'],
 ['Model state|5.98|2.75|GiB','Domain QA accuracy|70.67|71.43|%','Allocated VRAM|6.02|2.83|GiB'],
 [null,'Accuracy increased by 0.76 percentage points across the scored questions. Both models ran at fixed depth. Allocated VRAM measures GPU memory in use, separately from model state.'],
 {hardware:'Llama 3B · NVIDIA H100 · Five-fold evaluation',url:'https://github.com/hanklin9188/hanklin9188.github.io/blob/main/data/itri-evaluation.csv',link:'All 24 evaluations on GitHub ↗'}]
const art=id=>{
 if(id==='manivision')return '<div class="vision-art" aria-hidden="true"><div class="token-map">'+Array.from({length:36},(_,i)=>'<i class="'+([8,9,14,20,21,27].includes(i)?'selected':'')+'"></i>').join('')+'</div></div>'
 if(id==='itri')return '<div class="silicon" aria-hidden="true"><div class="chip"><i></i></div></div>'
 if(id==='fad'||id==='sharing')return `<div class="leaf"><span class="page-glow" aria-hidden="true"><i></i></span><img loading="lazy" decoding="async" width="551" height="713" alt="" src="papers/${id==='fad'?'fad':'clrs'}-preview.webp"></div>`
 if(id==='kvpareto')return '<div class="stack" aria-hidden="true"><i></i><i></i><i></i><em></em><em></em></div>'
 return `<div class="sculpt" aria-hidden="true"><div class="object">${Array.from({length:id==='kvquota'?16:id==='urtc'?5:4},(_,i)=>`<i style="--n:${i}"></i>`).join('')}</div></div>`
}
const stats=arr=>'<div class="stats">'+arr.map(m=>{
 const [value,label]=m.split('|')
 return `<div><strong>${value}</strong><span>${label}</span></div>`
}).join('')+'</div>'
function tile([id,name,tag,metrics]){
 const info=casebook[id]
 const full=['fad','sharing','itri'].includes(id)?'':`<span class="expanded-name">${info.full.replace('Key-Value','Key‑Value')}</span>`
 return `<a id="card-${id}" href="${id}.html" class="tile ${id} ${id==='kvpareto'?'cache':''}">
  <span class="pointer-light" aria-hidden="true"><span class="spot"></span></span><small>${tag}</small><b>${name}</b>${full}
  ${art(id)}<span class="pitch">${info.pitch}</span>${stats(metrics)}<div class="basis">${info.context}</div>
 </a>`
}
const heading=(tag,title)=>`<div class="section-heading"><div><p class="eyebrow">${tag}</p><h2>${title}</h2></div></div>`
const key=document.body.dataset.project
const item=key===industry[0]?industry:items.find(x=>x[0]===key)
if(!item){
 const legacy=new URLSearchParams(location.search).get('project')
 const hash=location.hash.slice(1)
 if(legacy && Object.hasOwn(casebook,legacy))location.replace(legacy+'.html'+location.hash)
 else if(items.some(x=>x[0]===hash))location.replace(hash+'.html')
 else if(hash==='research-context')location.replace('#publications')
 $('#papers').insertAdjacentHTML('afterbegin','<div id="systems">'+heading('Selected work','Inference systems')+'<div class="tiles">'+items.slice(0,5).map(tile).join('')+'</div></div>')
 $('#publications').innerHTML=heading('Research','First-author papers')+'<div class="tiles">'+items.slice(5).map(tile).join('')+'</div>'
 $('#itri').innerHTML=tile(industry)
 return
}
const extra={
 kvpareto:{
  title:'Cache capacity, decoding and scheduling',
  rows:['KV capacity · B8|7168|3617|MiB','Decode rate · B8|354.44|469.65|tok/s','Max stall · B12|7061|214|ms'],
  note:'At batch 8, KVPareto-QC Offline is compared with BF16 CUDA Graph at 8K context. At batch 12, the scheduling comparison uses QC Offline as the baseline and Interactive as the alternative.',
  pairs:[['BF16 CUDA Graph','QC Offline'],['BF16 CUDA Graph','QC Offline'],['QC Offline','Interactive']]
 },
 fad:{
  title:'MMLU accuracy at fixed model capacity',
  rows:['MMLU 5-shot|48.60|52.09|%','MMLU 0-shot|45.02|47.55|%','Commonsense|84.96|84.84|%'],
  hardware:'Llama 3.2-3B · K19 · Three seeds',
  note:'Each pair uses the same compressed architecture. The figure below reports the sample standard deviations and all six objectives.'
 },
 sharing:{
  title:'Seven-task accuracy at 25% sharing',
  rows:['Llama 3B|65.06|84.09|%','Llama 8B|69.96|85.92|%'],
  hardware:'Llama 3B and 8B · Best evaluated baseline for each model',
  note:'The storage result below comes from a separate experiment that also uses INT8 quantization.'
 }
}
const [id,name,tag,m,idea,value,condition,rows,note,source]=item
const info=casebook[id]
const report=extra[id] || {title:bi(...condition),rows,note:bi(...note)}
document.body.classList.add('detail-mode')
const block=document.createElement('section')
block.className='case-page section-wrap'
const github=source?.url || $('#'+id+' .paper-links a[href^="https://github.com/"]')?.href || 'https://github.com/hanklin9188/'+name
const pdf=$('#'+id+' .paper-links a[href$=".pdf"]')?.href
const external=(url,label)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`
block.innerHTML=`<div class="case-links"><a class="return" href="./#card-${id}">← All work</a><div>${pdf?external(pdf,'PDF'):''}${external(github,'GitHub')}</div></div>
 <div class="case-head ${id}"><span class="case-light" aria-hidden="true"><i></i></span><div><small>${tag}</small><h1>${id==='sharing'?'CLRS':name}</h1>${id==='fad'?'':`<p class="expanded-name">${info.full}</p>`}
 <a class="result-link" href="#results">See results ↓</a></div>${art(id)}</div>
 <div class="insights"><div><h2>Innovation</h2><p>${bi(...idea)}</p></div><div><h2>Impact</h2><p>${bi(...value)}</p></div></div>
 <div id="results">${heading('Benchmarks','Experimental results')}</div>
 <div class="report"><h3>${report.title}</h3><p>${report.hardware || source?.hardware || 'Llama 3.2-3B · RTX 4080 SUPER 16 GB'}</p>
 <div class="chart-tools"><div class="legend"><span>${info.legend[0]}</span><span>${info.legend[1]}</span></div>
 <div role="group" aria-label="Compare results"><button aria-pressed="true">Values</button><button aria-pressed="false">Baseline = 100</button></div></div>
 <div class="plot"></div>
 <p>${report.note}</p>${extra[id]?'':`<a class="button primary" target="_blank" rel="noopener" href="${github}">${source?.link || 'GitHub ↗'}</a>`}</div>`
const plot=block.querySelector('.plot')
const controls=block.querySelectorAll('.chart-tools button')
const pairs=report.rows.map(row=>row.split('|'))
function draw(indexed){
 const ticks=pairs.map(([,before,after])=>indexed?[100,100*after/before]:[+before,+after])
 const limits=new Map()
 const scaleKey=unit=>indexed?'index':unit
 pairs.forEach((row,i)=>{
  const unit=scaleKey(row[3])
  limits.set(unit, Math.max(limits.get(unit)||0,...ticks[i]))
 })
 plot.innerHTML=pairs.map(([title,a,b,unit],i)=>{
  const max=limits.get(scaleKey(unit))
  const [first,second]=report.pairs?.[i] || info.legend
  const delta=unit==='%'? (b-a) : 100*(b/a-1)
  const change=(delta>=0?'+':'−')+Math.abs(delta).toFixed(unit==='%'?2:1)+(unit==='%'?' pp':'%')
  const bars=ticks[i].map((v,j)=>`<svg width="100%" height="24"><rect class="series-${j}" x="0" y="${j*15}" width="${v/max*100}%" height="9" rx="4.5"/></svg>`).join('')
  const label=indexed?'100 → '+ticks[i][1].toFixed(1):a+' → '+b+' '+unit
  return `<button class="pair" aria-expanded="false"><span class="pair-title">${title}<strong>${label}</strong></span>
    <span class="bars" aria-hidden="true">${bars}</span>
    <span class="pair-info"><span>${first} · ${a} ${unit}</span><span>${second} · ${b} ${unit}</span><strong>${change}</strong></span></button>`
 }).join('')
 controls.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===Number(indexed))))
}
controls.forEach((btn,i)=>btn.addEventListener('click',()=>draw(i===1)))
plot.addEventListener('click',event=>{
 const row=event.target.closest('.pair')
 if(row)row.setAttribute('aria-expanded',String(row.getAttribute('aria-expanded')!=='true'))
})
draw(false)
const plots={
 manivision:[['mani-quality','Question accuracy at 72 and 96 tokens, with paired 95% intervals against five controls.'],['mani-runtime','First-token latency and throughput with fresh and reused image embeddings.']],
 urtc:[['urtc','Throughput and P95 time to first token across batch sizes.'],['fidelity','Batch 1 · Throughput and KL divergence from BF16. Lower KL indicates closer output distributions.']],
 kvquota:[['kvquota','Batch 8 · Direct reaches 506.6 decode tokens/s with 1.94 GiB of KV instead of 7.19 GiB.']],
 spanfuse:[['spanfuse','Four independent documents · Direct lowers first-token wait from 2,943 to 395 ms, including encoding and selection.']],
 fad:[['fad','Matched K19 architecture · Mean accuracy and sample standard deviation across three seeds.']],
 sharing:[['sharing','Seven-task accuracy against serialized model size across structural targets and numerical precisions.']]
}
const plotSizes={'mani-quality':[1979,742],'mani-runtime':[1979,709],urtc:[2114,899],fidelity:[2224,878],kvquota:[2224,720],spanfuse:[2224,631],fad:[1310,410],sharing:[2995,2070]}
for(const [file,caption] of plots[id]||[]){
 const [width,height]=plotSizes[file]
 const url='assets/studies/'+file+'.png'
 block.insertAdjacentHTML('beforeend',`<figure class="study"><a href="${url}" target="_blank" rel="noopener"><img loading="lazy" decoding="async" width="${width}" height="${height}" src="${url}" alt="${caption}"><figcaption>${caption}<strong>Enlarge ⤢</strong></figcaption></a></figure>`)
}
if(extra[id])block.append($('#'+id))
block.insertAdjacentHTML('beforeend',`<a class="return" href="./#card-${id}">← ${bi('回到作品','All work')}</a>`)
$('main').prepend(block)
document.querySelectorAll('.header a[href^="#"]:not(.page-up)').forEach(a=>a.setAttribute('href','./'+a.getAttribute('href')))

})()
