// Run against a local build with playwright-core and Microsoft Edge installed.
const {chromium} = require('playwright-core');
const fs=require('node:fs');
const path=require('node:path');
const out=path.resolve(__dirname,'../assets/covers');
const cases=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../casebook.json'),'utf8').replace(/^\uFEFF/,''));
const base=process.argv[2]||'http://127.0.0.1:8376/';
(async()=>{
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge'});
  try {
    const page=await browser.newPage({viewport:{width:1200,height:630},reducedMotion:'reduce'});
    await page.goto(base);
    await page.addStyleTag({content:`
      html{scrollbar-gutter:auto;overflow:hidden}
      body{margin:0}
      .sheet-cover{display:grid;align-items:center;grid-template-columns:600px 480px;gap:4px;position:fixed;inset:0;z-index:100;border:0;border-radius:0;width:1200px;height:630px;padding:54px 56px;background:radial-gradient(ellipse 80% 100% at 10% 0%,#fff9,transparent),linear-gradient(135deg,var(--tint),var(--end))}
      .sheet-cover h1{font:610 87px/1.03 Geist;letter-spacing:-.065em;margin:18px 0 14px}
      .sheet-cover.itri h1{font-size:64px}
      .sheet-cover .cover-tag{font:620 19px Geist;letter-spacing:.11em;text-transform:uppercase}
      .sheet-cover .cover-name{font:500 30px/1.28 Geist;letter-spacing:-.026em;max-width:600px;text-wrap:balance}
      .sheet-cover .cover-data{margin:38px 0 0;background:#ffffffad;border-radius:24px;box-shadow:inset 0 2px 1px #fffd,0 12px 26px #2c4a8f0c;padding:20px 25px;width:fit-content}
      .cover-data strong{display:block;font:620 58px/1.08 Geist;letter-spacing:-.06em}
      .cover-data span{display:block;font:560 26px/1.3 Geist;letter-spacing:-.02em}
      .cover-data div{font:460 20px Geist;margin-top:5px}
      .sheet-cover :is(.sculpt,.stack,.silicon,.vision-art,.leaf){width:480px;height:460px}
      .sheet-cover .leaf img{height:365px}
      .sheet-cover .leaf:before,.sheet-cover .leaf:after{height:79%}
      .sheet-cover .token-map,.sheet-cover .chip,.sheet-cover .object{scale:1.29}
      .sheet-cover .stack{height:388px;scale:1.1}
      .sheet-cover .stack:before{font-size:40px}
    `});
    fs.mkdirSync(out,{recursive:true});
    for(const [id,info] of Object.entries(cases)){
      await page.evaluate(async({id,info})=>{
        document.querySelector('.sheet-cover')?.remove();
        const art=document.querySelector('#card-'+id+' :is(.stack,.vision-art,.silicon,.sculpt,.leaf)').cloneNode(true);
        const el=document.createElement('div');
        el.className='sheet-cover case-head '+id;
        const [amount,label,context]=info.cover;
        el.innerHTML=`<div><div class="cover-tag">Yen-Han Lin · ${['fad','sharing'].includes(id)?'First author':id==='itri'?'ITRI collaboration':'ML systems'}</div>
            <h1>${info.title}</h1><div class="cover-name">${info.full.replace('Key-Value','Key‑Value')}</div>
            <div class="cover-data"><strong>${amount}</strong><span>${label}</span><div>${context}</div></div></div>`;
        el.append(art);
        document.body.append(el);
        await document.fonts.ready;
        const image=el.querySelector('img');
        if(image){image.loading='eager';await image.decode();}
        if(el.scrollHeight>630||el.scrollWidth>1200)throw Error('Overflow '+id);
      },{id,info});
      await page.screenshot({path:path.join(out,id+'.png')});
    }
  } finally {await browser.close();}
})();
