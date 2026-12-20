// Verify crawlable entry points and responsive unit pages with/without JavaScript.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const root=new URL(process.argv[2]||'http://127.0.0.1:8766/');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader']});
 try{
  const bare=await browser.newPage({javaScriptEnabled:false,viewport:{width:390,height:844}});
  await bare.goto(root.href);
  assert.equal(await bare.locator('#cards .item:not([data-planned])').count(),11);
  assert.equal(await bare.locator('#cards .item:not([data-planned]) .actions a[href]').count(),27);
  for(const focus of ['flu','adeno'])assert.equal(await bare.locator('#cards a[href$="#'+focus+'-precise"]').count(),1);
  await bare.getByRole('link',{name:'酵母の出芽と核分裂',exact:true}).click();
  await bare.waitForURL('**/simulations/yeast-budding/');
  assert.ok(await bare.getByText('観察・考察：',{exact:false}).count());
  await bare.close();
  const p=await browser.newPage({reducedMotion:'reduce',viewport:{width:390,height:844}});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(root.href,{waitUntil:'load'});
  assert.equal(await p.locator('#cards .item').count(),16);
  assert.equal(await p.locator('#liveCell video').getAttribute('src'),null,'reduced motion must not start the hero movie');
  console.log('Mobile viewport navigation timings (CI browser, not real-user Core Web Vitals):',await p.evaluate(()=>{const t=performance.getEntriesByType('navigation')[0];return {domContentLoadedMs:Math.round(t.domContentLoadedEventEnd),loadMs:Math.round(t.loadEventEnd),htmlTransferBytes:t.transferSize}}));
  await p.locator('#search').fill('ゴルジ体');
  assert.equal(await p.locator('#cards .item').count(),1);
  assert.equal(await p.locator('#cards .item').getAttribute('data-id'),'organelles');
  await p.locator('#search').fill('');
  await p.getByRole('button',{name:'外部教材',exact:true}).click();
  assert.equal(await p.locator('#cards .item').count(),0);
  await p.getByRole('button',{name:'すべて',exact:true}).click();
  assert.equal(await p.locator('#cards .item').count(),16);
  for(const path of ['', 'topics/','topics/cells/','topics/metabolism/','topics/genes/','topics/immunity/','topics/diversity/']){
   await p.goto(new URL(path,root).href);
   for(const width of [320,390,1280]){
    await p.setViewportSize({width,height:850});
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),path+' horizontal overflow at '+width);
   }
  }
  assert.deepEqual(errors,[]);
  await p.close();
  console.log('SEO browser checks passed: JS disabled, search/filter, responsive layout.');
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
