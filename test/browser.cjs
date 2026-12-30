// Run with Playwright and a local Chrome installation.
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const p=await browser.newPage({viewport:{width:1280,height:840},reducedMotion:'reduce',acceptDownloads:true});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    p.setDefaultTimeout(3500);
    const click=id=>p.locator('[data-do="'+id+'"]').first().click();
    const state=()=>p.evaluate(()=>({u:S.u,stage:S.stage,f:S.f,idx:S.idx,hover:S.hover,selected:S.selected,linked:S.linked,manual:S.manual,reveal:S.reveal}));
    await p.goto(pathToFileURL(path.resolve(process.argv[2]||'index.html')).href);
    assert.ok(await p.locator('#landing').isVisible());
    assert.deepEqual(await p.locator('#actions > button').allTextContents(),['Home','Catalog','Examples','Compare']);
    assert.equal(await p.locator('[data-do=resume]').count(),0);
    assert.match(await p.innerText('[data-do="example-15"]'),/D3 × C2/);
    assert.match(await p.innerText('[data-do="example-3"]'),/Inversion/);
    await click('comparisons');await click('preset-D6');
    assert.equal(await p.locator('#sideGrid article').count(),4);
    await p.check('[data-check=sideLattices]');
    const rings=()=>p.locator('#sideGrid [data-factor=B]').evaluateAll(xs=>xs.map(x=>+x.dataset.count));
    assert.deepEqual(await rings(),[1,3,3,3]);
    assert.equal(await p.locator('#sideGrid .comparison-lattice [data-factor=A]').count(),4);
    assert.equal(await p.locator('#sideGrid article').evaluateAll(xs=>new Set(xs.map(x=>x.offsetTop)).size),1);
    await click('earlier-1');assert.deepEqual(await rings(),[3,1,3,3]);
    await click('preset-C5/C4');await click('sidePair');
    assert.deepEqual(await rings(),[1,5]);
    await p.uncheck('[data-check=sideLattices]');
    assert.equal(await p.locator('#sideGrid article').count(),2);
    await click('sideAll');assert.equal(await p.locator('#sideGrid article').count(),4);
    await p.selectOption('#sideLayout','2');
    const vertices=()=>p.locator('#sideGrid [data-node] circle').evaluateAll(nodes=>nodes.map(n=>[n.getAttribute('cx'),n.getAttribute('cy')]));
    const before=await vertices();
    await p.check('[data-check=sideBubbles]');
    assert.deepEqual(await vertices(),before);
    assert.equal(await p.locator('#sideGrid [data-coset]').count(),16);
    await click('earlier-1');await click('removeView-1');await click('sideAdd');
    assert.equal(await p.locator('#sideGrid article').count(),4);
    await click('preset-order20');assert.equal(await p.locator('#sideGrid article').count(),5);
    await click('home');await p.waitForSelector('#landing:visible');
    await click('example-4');
    assert.equal(await p.locator('[data-in-image=true]').count(),3);
    await p.click('[data-image="0"] circle');
    assert.equal(await p.locator('#drawing circle[fill="#b6f1cb"]').count(),7);
    await click('map-0');assert.equal(await p.locator('[data-in-image=true]').count(),1);
    await click('home');await p.waitForSelector('#landing:visible');
    await click('example-12');await click('step-3');await p.waitForFunction(()=>S.u===3);
    await click('home');await p.waitForSelector('#landing:visible');
    assert.match(await p.innerText('#landing [data-do=resume]'),/Q8.*C3.*Insert/s);
    await click('resume');assert.deepEqual(await p.evaluate(()=>[S.a,S.b,S.u]),['Q8','C3',3]);
    await click('catalog');
    assert.equal(await p.locator('#groupList button').count(),110);
    assert.equal(await p.locator('.splitting-grid article').count(),4);
    await p.selectOption('#filterGroup','all');
    assert.equal(await p.locator('#groupList button').count(),137);
    await p.fill('#searchGroup','Q8');
    assert.match(await p.innerText('#splittings'),/no decomposition/);
    await click('related-DQ8');await click('build-2');
    await click('stage-1');await click('stage-2');await click('stage-3');await click('stage-4');
    await click('lattice');
    assert.equal(await p.locator('[data-subgroup]').count(),23);
    assert.ok(await p.locator('#drawing').isVisible());
    await click('tex-extra');
    assert.ok((await p.locator('#tikz-view textarea').inputValue()).includes('dash pattern'));
    await p.keyboard.press('Escape');
    await click('catalog');await p.fill('#searchGroup','AGL15');await click('build-0');
    assert.equal((await state()).idx,1);assert.equal((await state()).u,0);
    await p.click('.app-home');await p.waitForSelector('#landing:visible');
    await click('resume');
    await click('convention');await click('direction-1');
    assert.equal(await p.evaluate(()=>S.rtl),true);
    await click('convention');await click('direction-0');
    await click('tex');
    await p.locator('#tikz-view select').selectOption('va');
    const texDownload=p.waitForEvent('download');
    await p.click('#tikz-view .outlink');
    const code=require('node:fs').readFileSync(await (await texDownload).path(),'utf8');
    assert.ok(code.includes('usepackage{visualalgebra}')&&code.includes('colorlet'));
    await p.keyboard.press('Escape');
    assert.equal(await p.locator('.map-btn').count(),4);
    for(let k=0;k<7;k++){
      await click('step-'+k);
      await p.waitForFunction(n=>S.u===n,k);
      assert.equal(await p.locator('[data-node]').count(),k>=3?20:0);
    }
    await click('manual-1');
    await p.locator('[data-node="1"] circle').click({force:true});
    assert.deepEqual((await state()).linked,[1]);
    await click('joinAll');
    assert.equal((await state()).u,5);
    for(let j=0;j<4;j++)await click('pop-'+j);
    assert.equal((await state()).u,6);
    await click('stage-4');
    for(let i=0;i<4;i++){
      await click('map-'+i);
      await click('reveal');
      assert.ok((await state()).reveal);
      for(let j=0;j<3;j++){
        await click('layout-'+j);await p.waitForTimeout(50);
        assert.equal(await p.locator('[data-node]').count(),20);
      }
    }
    await click('map-1');
    await click('walk-5');await click('walk-1');
    assert.equal((await state()).selected,7);
    await click('undo');assert.equal((await state()).selected,5);
    await click('multiply');await click('traceProduct');await p.waitForTimeout(480);
    assert.equal((await state()).selected,7);
    await click('lattice');
    assert.equal(await p.locator('dialog[open], [data-clip]').count(),0);
    assert.equal(await p.locator('[data-factor=B]').getAttribute('data-count'),'5');
    await p.selectOption('#latticeMap','0');
    assert.equal(await p.locator('[data-factor=B]').getAttribute('data-count'),'1');
    await p.selectOption('#latticeMap','1');
    assert.equal(await p.locator('[data-subgroup]').count(),14);
    await p.locator('[data-subgroup="1"]').click();
    await p.locator('[data-do^="showSub-"]').click();await click('unmark');
    await click('compare');await click('cmpAll');await click('cmpReveal');
    assert.equal(await p.locator('#comparisons svg').count(),4);
    await click('dismiss');
    await click('stage-1');await click('identity');await click('compose');await click('compose');
    assert.equal(await p.evaluate(()=>S.auto),3);
    await click('table');await p.locator('[data-cell="1,2"]').click();assert.equal(await p.evaluate(()=>S.auto),0);
    await click('stage-2');await click('propagate');await click('inflateStart');
    await click('examples');await click('example-3');await click('try');
    await p.locator('[data-trial="0"]').selectOption('1');
    assert.ok(await p.locator('#warning').isVisible());
    await click('stage-4');assert.equal(await p.locator('[data-do="reveal"]').count(),0);
    await click('walk-5');await click('walk-1');await click('walk-5');assert.equal((await state()).selected,2);
    await click('try');await click('swap');
    assert.equal(await p.evaluate(()=>S.a),'C2');
    const dl=p.waitForEvent('download');await click('download-svg');
    const file=await dl;assert.ok(file.suggestedFilename().endsWith('.svg'));
    const svg=require('node:fs').readFileSync(await file.path(),'utf8');
    assert.ok(await p.evaluate(str=>!new DOMParser().parseFromString(str,'image/svg+xml').querySelector('parsererror'),svg));
    await click('examples');await click('example-14');await click('generators');await p.locator('#ag').selectOption('3,4');await click('saveGens');
    assert.deepEqual(await p.evaluate(()=>S.ag),[3,4]);
    const audit=await p.evaluate(()=>{
      const checks=[];
      for(const [a,b] of [...pairs,...names.map(a=>[a,'hol'])]){
        init(a,b);
        for(const i of C.maps.keys()){
          choose(i);
          for(const st of [0,1,2,3,4]){
            go(st);
            if(st>=3)for(let l=0;l<3;l++){
              S.layout=l;draw();
              if(liveScene.pts.some(p=>p.some(x=>!Number.isFinite(x))))checks.push([a,b,i,st,l,'bad position']);
              if(liveScene.pts.length!==C.G.n||new Set(liveScene.pts.map(p=>p.join())).size!==C.G.n)checks.push([a,b,i,st,l,'duplicate']);
            }
            if(document.body.scrollWidth>window.innerWidth+2)checks.push([a,b,i,st,'overflow']);
          }
        }
      }
      return checks;
    });
    assert.deepEqual(audit,[]);
    await click('reset');
    for(const width of [320,390,768,1024,1280]){
      await p.setViewportSize({width,height:840});
      for(const view of ['home','catalog','resume','lattice','compare','dismiss']){
        await click(view);
        if(view==='home')await p.waitForSelector('#landing:visible');
        assert.ok(await p.evaluate(()=>document.body.scrollWidth<=window.innerWidth+1),'Overflow '+width+' '+view);
      }
      for(let j=0;j<5;j++){
        await click('stage-'+j);
        assert.ok(await p.evaluate(()=>document.body.scrollWidth<=window.innerWidth+1),'Overflow '+width+' '+j);
      }
    }
    await click('reset');await p.emulateMedia({reducedMotion:'no-preference'});
    await click('restart');await p.locator('#speed').selectOption('2');await click('play');
    await p.waitForFunction(()=>S.u>1&&S.u<5);
    await click('play');const paused=(await state()).u;
    await p.waitForTimeout(250);assert.equal((await state()).u,paused);
    await click('play');await p.waitForFunction(()=>S.u===6&&playing===false,undefined,{timeout:9000});
    await click('stage-4');await click('layout-2');await p.waitForTimeout(560);
    await click('walk-5');await click('walk-1');await click('reveal');
    await p.evaluate(()=>{Object.defineProperty(navigator,'clipboard',{value:{writeText:async url=>window.copied=url}})});
    await click('copy');
    const restored=await p.evaluate(()=>window.copied);
    await p.goto(restored);await p.reload();
    assert.equal((await state()).selected,7);
    assert.equal(await p.evaluate(()=>S.layout),2);
    assert.equal((await state()).reveal,true);
    await click('deflate');await p.waitForFunction(()=>S.u===0&&!playing,undefined,{timeout:9000});
    await click('examples');await click('example-15');
    assert.equal((await state()).idx,0);
    await click('swap');await click('hol');await click('ordinary');
    await click('reset');
    await click('map-3');await p.waitForTimeout(650);
    assert.equal((await state()).idx,3);
    assert.deepEqual(errors.slice(0,3),[]);
    console.log('Browser checks passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
