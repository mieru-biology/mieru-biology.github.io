// Verify crawlable entry points and responsive unit pages with/without JavaScript.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const root=new URL(process.argv[2]||'http://127.0.0.1:8766/');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader']});
 try{
  const bare=await browser.newPage({javaScriptEnabled:false,viewport:{width:390,height:844}});
  await bare.goto(root.href);
  assert.equal(await bare.locator('#cards .item:not([data-planned])').count(),13);
  assert.equal(await bare.locator('#cards .item:not([data-planned]) .actions a[href]').count(),29);
  for(const focus of ['flu','adeno'])assert.equal(await bare.locator('#cards a[href$="#'+focus+'-precise"]').count(),1);
  await bare.getByRole('link',{name:'酵母の出芽と核分裂',exact:true}).click();
  await bare.waitForURL('**/simulations/yeast-budding/');
  assert.ok(await bare.getByText('観察・考察：',{exact:false}).count());
  await bare.close();
  const p=await browser.newPage({reducedMotion:'reduce',viewport:{width:390,height:844}});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(root.href,{waitUntil:'load'});
  assert.equal(await p.locator('#cards .item').count(),18);
  assert.equal(await p.locator('#liveCell video').getAttribute('src'),null,'reduced motion must not start the hero movie');
  console.log('Mobile viewport navigation timings (CI browser, not real-user Core Web Vitals):',await p.evaluate(()=>{const t=performance.getEntriesByType('navigation')[0];return {domContentLoadedMs:Math.round(t.domContentLoadedEventEnd),loadMs:Math.round(t.loadEventEnd),htmlTransferBytes:t.transferSize}}));
  for(const [query,id] of [['高校生物 原核細胞 真核細胞','cell'],['酵母 出芽 アニメーション','cell'],['膜脂質 エーテル結合','lipid'],['ゾウリムシ 収縮胞','protist'],['ペプチド結合 翻訳','protein'],['ＡＴＰ合成酵素 ３Ｄ','atp'],['動物の行動 アメフラシ','behavior'],['シロアリ 分業','behavior']]){
   await p.locator('#search').fill(query);
   assert.equal(await p.locator('#cards [data-id="'+id+'"]').count(),1,query);
  }
  await p.locator('#search').fill('ゴルジ体');
  assert.equal(await p.locator('#cards .item').count(),1);
  assert.equal(await p.locator('#cards .item').getAttribute('data-id'),'organelles');
  await p.locator('#search').fill('');
  await p.getByRole('button',{name:'外部教材',exact:true}).click();
  assert.equal(await p.locator('#cards .item').count(),0);
  await p.getByRole('button',{name:'すべて',exact:true}).click();
  assert.equal(await p.locator('#cards .item').count(),18);
  for(const path of ['', 'topics/','topics/cells/','topics/metabolism/','topics/genes/','topics/immunity/','topics/diversity/','simulations/animal-behavior/']){
   await p.goto(new URL(path,root).href);
   if(path===''||path.startsWith('topics/')){
    const art=p.locator('#cards .art img, .unit-art img, .unit-hero img');
    const gallery=await art.evaluateAll(imgs=>Promise.all(imgs.map(async img=>{
     await img.decode();
     return img.currentSrc.endsWith('.svg') && img.naturalWidth===120 && img.naturalHeight===100;
    })));
    assert.ok(gallery.length && gallery.every(Boolean),path+' lesson artwork');
   }
   for(const width of [320,390,1280]){
    await p.setViewportSize({width,height:850});
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),path+' horizontal overflow at '+width);
   }
  }
  await p.goto(new URL('simulations/animal-behavior/',root).href);
  for(const [category,scenes] of [['0',6],['1',4],['2',4]]){
   await p.locator('[data-cat="'+category+'"]').click();
   const choices=p.locator('#animals button');
   assert.equal(await choices.count(),scenes);
   for(let j=0;j<scenes;j++){
    await choices.nth(j).click();
    assert.ok(await p.locator('#scene #moving').evaluate(el=>el.childElementCount>0&&!/NaN|undefined/.test(el.innerHTML)));
    assert.ok(await p.locator('#observation').textContent());
   }
  }
  await p.locator('#animals button[data-scene="rank"]').click();
  await p.locator('button[data-choice="species"][value="1"]').click();
  assert.equal(new URL(p.url()).hash,'#macaque');
  assert.equal(await p.locator('#rank-results td').count(),6);
  assert.ok((await p.locator('#observation').textContent()).includes('ニホンザル'));
  await p.goto(root.href);
  await p.setViewportSize({width:320,height:850});
  await p.locator('#share summary').click();
  assert.equal(await p.locator('#share details a').getAttribute('href'),'./');
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  assert.deepEqual(errors,[]);
  await p.close();
  console.log('SEO browser checks passed: JS disabled, search/filter, responsive layout.');
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
