// Local smoke tests. Requires playwright-core and a running preview.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const base = process.argv[2] || 'http://127.0.0.1:8376/';
(async () => {
  const browser = await chromium.launch({channel: process.env.BROWSER_CHANNEL || 'msedge'});
  const errors = [];
  try {
    for (const width of [320,390,768,1024,1440]) {
      const page = await browser.newPage({viewport:{width,height:844},isMobile:width<=768,
        hasTouch:width<=768, reducedMotion:'reduce'});
      page.setDefaultTimeout(4000);
      page.on('pageerror', e => errors.push(e.message));
      page.on('response', res => {if(res.status()>=400)errors.push(res.url());});
      await page.goto(base);
      const ids = await page.locator('.tile').evaluateAll(els=>els.map(el=>el.id.slice(5)));
      assert.equal(ids.length,8);
      const covers = new Set();
      for (const id of ['', ...ids]) {
        if(id)await page.goto(base+id+'.html');
        await page.evaluate(()=>document.fonts.ready);
        const failures=await page.evaluate(()=>{
          const selectors='.stats div,.tile b,.expanded-name,.hello p,.header,.report,.pair,.case-head,.case-page h1,.mini-project';
          return [...document.querySelectorAll(selectors)].filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+2).map(el=>el.textContent.slice(0,30));
        });
        assert.deepEqual(failures,[],id+' at '+width+'px');
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
        assert.equal(await page.locator('h1:visible').count(),1);
        if (!id) {
          assert.equal(await page.locator('.tile .stats small').count(),0);
          assert.equal(await page.locator('.tile .basis').count(),8);
          assert.equal(await page.locator('#cases').count(),0);
          assert.equal(await page.locator('.tile .stack i').count(),3);
          continue;
        }
        const withArticle = ['kvpareto','fad','sharing'].includes(id);
        assert.equal(await page.locator('.case-page .paper').count(),Number(withArticle));
        assert.equal(await page.locator('#cases .paper').count(),0);
        assert.equal(await page.locator('.hero-art').count(),Number(id === 'fad'));
        if (id==='fad'){
          await page.locator('.flow-demo summary').click();
          const stage=page.locator('.flow-labels text').first();
          await stage.press('Enter');
          assert.equal(await stage.getAttribute('aria-pressed'),'true');
        }
        if (id==='kvpareto'){
          await page.locator('.kv-group').first().evaluate(el=>{
            for (let node=el;node;node=node.parentElement) if(node.matches('details')) node.open=true;
          });
          assert(await page.locator('.kv-group figure img').first().isVisible());
        }
        assert.equal(await page.locator('.chart-tools').count(),1);
        assert.match(await page.locator('.case-links a').last().getAttribute('href'),/^https:\/\/github\.com\/hanklin9188\//);
        const cover=await page.locator('[property="og:image"]').getAttribute('content');
        assert(cover.endsWith('/'+id+'.png'));
        covers.add(cover);
        if(id==='urtc'){
          const bars=await page.locator('.series-1').evaluateAll(list=>list.map(e=>e.getBoundingClientRect().width));
          assert(bars[0]<bars[1]&&bars[1]<bars[2]);
          assert(Math.abs(bars[0]/bars[2]-82.89/168.78)<.001);
          await page.locator('.chart-tools button').last().click();
          assert.match(await page.locator('.pair-title').first().textContent(),/100 → 137.8/);
          await page.locator('.pair').first().click();
          assert.equal(await page.locator('.pair').first().getAttribute('aria-expanded'),'true');
        }
        if(id==='manivision'){
          await page.locator('.study a').first().click();
          await page.keyboard.press('ArrowRight');
          assert.equal(await page.locator('.viewer .count').textContent(),'2 / 2');
          await page.keyboard.press('Escape');
          assert(await page.locator('.viewer').isHidden());
        }
      }
      assert.equal(covers.size,8);
      await page.close();
      console.log(width+'px · home and all eight cases passed');
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close();}
})();
