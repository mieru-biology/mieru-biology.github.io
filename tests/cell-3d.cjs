const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:8766/';
const url=p=>new URL(p,base).href;
(async()=>{
 const browser=await chromium.launch();
 try{
  const page=await browser.newPage({viewport:{width:1280,height:900}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url('simulations/cell-3d/'));await page.locator('#loading').waitFor({state:'hidden'});await page.waitForFunction(()=>!!document.querySelector('#stage').dataset.orientation);
  for(const [type,name,count] of [['animal','動物細胞',17],['plant','植物細胞',18],['bacteria','細菌細胞',11]]){
   await page.getByRole('tab',{name,exact:true}).click();await page.waitForFunction(type=>document.querySelector('#stage').dataset.cell===type,type);assert.equal(await page.locator('#parts button').count(),count);
   assert.match(await page.locator('#stage').getAttribute('data-engine'),/^(webgl|software)$/);
   const before=await page.locator('#stage').getAttribute('data-orientation');await page.locator('#scene').press('ArrowRight');await page.waitForFunction(before=>document.querySelector('#stage').dataset.orientation!==before,before);
   await page.getByRole('button',{name:'外形を見る',exact:true}).click();assert.equal(await page.locator('#stage').getAttribute('data-mode'),'outer');
   await page.getByRole('button',{name:'透かして見る',exact:true}).click();assert.equal(await page.locator('#stage').getAttribute('data-mode'),'clear');
   await page.getByRole('button',{name:'内部を見る',exact:true}).click();
   await page.locator('#labelsToggle').click();
   const marker=type==='animal'?'ser':type==='plant'?'ser':'cyto';await page.locator('[data-label="'+marker+'"]').click();assert.equal(await page.locator('#stage').getAttribute('data-selected'),marker,'Number markers select their own structure');
   await page.locator('#labelsToggle').click();await page.locator('#labelsToggle').click();
   const part=type==='animal'?'cent':type==='plant'?'chl':'flag';await page.locator('[data-part="'+part+'"]').click();await page.getByRole('button',{name:'この部位だけを見る',exact:true}).click();assert.equal(await page.locator('#stage').getAttribute('data-isolated'),'true');
   await page.getByRole('button',{name:'拡大',exact:true}).click();await page.waitForFunction(()=>Number(document.querySelector('#stage').dataset.zoom)>1);
   await page.getByRole('button',{name:'向きを戻す',exact:true}).click();await page.getByRole('button',{name:'選択を解除',exact:true}).click();assert.equal(await page.locator('#stage').getAttribute('data-isolated'),'false');
   assert.ok((await page.locator('#scene').screenshot()).length>2000,'The cell is drawn');
  }
  for(const [type,count,original,title] of [['plant',8,'チラコイド膜','クロロフィルa'],['bacteria',10,'ペプチドグリカン','表層の分子']]){
   await page.locator('button[data-cell="'+type+'"]').click();
   await page.waitForFunction(t=>document.querySelector('#stage').dataset.cell===t,type);
   await page.locator('[data-tool="slice"]').click();
   await page.locator('[data-axis="x"]').click();
   await page.locator('#pin').click();
   await page.locator('#offset').press('ArrowLeft');
   await page.locator('#restore').click();
   assert.equal(await page.locator('#offset').inputValue(),'0');
   await page.locator('#serial summary').click();
   await page.locator('#serialCuts canvas').nth(4).waitFor({state:'visible'});
   await page.locator('#serial summary').click();
   await page.locator('#offset').press('ArrowRight');
   if(type==='bacteria'){
    await page.locator('[data-gram="positive"]').click();
    assert.equal(await page.locator('#parts button').count(),9);
    assert.equal(await page.locator('#offset').inputValue(),'1');
    assert.equal(await page.locator('[data-axis="x"]').getAttribute('aria-pressed'),'true');
    await page.locator('[data-gram="negative"]').click();
   }
   assert.ok((await page.locator('#section').screenshot()).length>2000);
   await page.locator('[data-tool="detail"]').click();
   await page.locator('#detail').waitFor({state:'visible'});
   await page.locator('#steps button').nth(type==='plant'?3:2).click();
   assert.equal(await page.locator('#cellName').textContent(),original);
   await page.locator('#steps button').last().click();
   assert.equal(await page.locator('#cellName').textContent(),title);
   await page.locator('[data-tool="motion"]').click();
   await page.locator('#motion').waitFor({state:'visible'});
   assert.equal(await page.locator('#processes button').count(),count);
   if(type==='plant'){
    await page.locator('#tonicity').press('Home');
    assert.equal(await page.locator('#tonicText').textContent(),'低張');
   }
   await page.locator('#processes button').last().click();await page.locator('#next').click();
   assert.ok(Number(await page.locator('#progress').inputValue())>0);
   await page.locator('[data-tool="study"]').click();
   await page.locator('#reveal').click();assert.ok(await page.locator('#feedback').textContent());
   assert.deepEqual(await page.locator('#study [data-task]').allTextContents(),['観察課題','部位クイズ']);
   const firstPrompt=await page.locator('#prompt').textContent();
   await page.locator('#another').click();assert.notEqual(await page.locator('#prompt').textContent(),firstPrompt);
   assert.equal(await page.locator('#feedback').textContent(),'');
   await page.locator('[data-task="quiz"]').click();assert.equal(await page.locator('#choices button').count(),4);
  }
  await page.locator('[data-tool="observe"]').click();
  await page.locator('#quickCompare').click();
  await page.locator('#specimens button').nth(5).waitFor({state:'visible'});
  assert.equal(await page.locator('#specimens button').count(),6);
  await page.locator('[data-collection="botany"]').click();
  await page.waitForFunction(()=>document.querySelectorAll('#specimens button').length===4);
  await page.locator('#specimens button').last().click();
  assert.equal(await page.locator('#cellName').textContent(),'孔辺細胞');
  await page.getByRole('tab',{name:'動物細胞'}).click();
  await page.locator('[data-part="rer"]').click();await page.locator('#linked').click();
  assert.equal(await page.locator('#stage').getAttribute('data-isolated'),'true');
  await page.locator('[data-tool="slice"]').click();
  await page.locator('[data-axis="free"]').click();await page.locator('#offset').press('ArrowRight');
  assert.ok((await page.locator('#section').screenshot()).length>2000);
  await page.locator('[data-tool="detail"]').click();
  await page.locator('#detail').waitFor({state:'visible'});await page.locator('#steps button').last().click();
  assert.equal(await page.locator('#cellName').textContent(),'DNAの二重らせん');
  await page.locator('[data-tool="motion"]').click();
  await page.locator('#play').click();await page.waitForFunction(()=>Number(document.querySelector('#progress').value)>0);
  await page.locator('button[data-tool="compare"]').click();
  await page.waitForFunction(()=>document.querySelectorAll('#labels .static').length===2);
  assert.equal(await page.locator('#comparisons button').count(),8);
  await page.locator('#comparisons button').last().click();
  assert.ok(await page.locator('#answer').isHidden());
  await page.locator('#revealCompare').click();
  assert.ok(await page.locator('#answer').isVisible());
  await page.locator('button[data-collection="cells"]').click();
  await page.waitForFunction(()=>document.querySelectorAll('#labels .static').length===3);
  await page.locator('#comparisons button').last().click();
  assert.equal(await page.locator('#labels .static').count(),3);
  await page.locator('[data-ratio="real"]').click();await page.locator('#scale').waitFor({state:'visible'});
  await page.setViewportSize({width:390,height:844});await page.getByRole('tab',{name:'植物細胞',exact:true}).click();await page.locator('[data-part="vac"]').click();await page.getByRole('button',{name:'この部位だけを見る',exact:true}).click();assert.equal(await page.locator('#stage').getAttribute('data-isolated'),'true');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Mobile viewport has no horizontal overflow');
  await page.getByRole('link',{name:'構造の図解を見る',exact:true}).click();await page.waitForURL(/#plant\/vac/);await page.getByRole('heading',{name:'液胞',exact:true,level:1}).waitFor();
  for(const entry of ['simulations/cell-motion/','cell-3d/'])for(const type of ['animal','plant','bacteria']){await page.goto(url(entry+'#'+type));await page.waitForURL(new RegExp('/cell-3d/#'+type+'$'));await page.locator('#loading').waitFor({state:'hidden'});}
  // A retired view must open the requested cell in free observation.
  await page.goto(url('simulations/cell-3d/?view=lesson#yeast'));
  await page.waitForFunction(()=>document.querySelector('#stage').dataset.cell==='yeast'&&document.querySelector('#explorer').dataset.tool==='observe');
  assert.equal(await page.locator('#parts button').count(),10);
  // Same-document links must honor the requested view when just the
  // fragment changes. A deliberate tab switch returns to observation.
  await page.goto(url('simulations/cell-3d/?view=detail#plant'));
  await page.waitForFunction(()=>document.querySelector('#cellName').textContent==='葉緑体の内部');
  await page.goto(url('simulations/cell-3d/?view=detail#bacteria'));
  await page.waitForFunction(()=>document.querySelector('#cellName').textContent==='細菌の表層');
  await page.getByRole('tab',{name:'植物細胞',exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('#stage').dataset.cell==='plant'&&document.querySelector('#explorer').dataset.tool==='observe');
  assert.equal(new URL(page.url()).searchParams.has('view'),false);
  await page.goBack();
  await page.waitForFunction(()=>document.querySelector('#cellName').textContent==='細菌の表層');
  await page.goto(url('simulations/archaea-yeast-3d/#yeast'));
  await page.waitForURL(/simulations\/cell-3d\/#yeast$/);
  await page.waitForFunction(()=>document.querySelector('#stage').dataset.cell==='yeast');
  await page.goto(url('topics/diversity/'));
  await page.locator('.unit-card a').filter({hasText:'古細菌と酵母の3D細胞'}).click();
  await page.locator('#pairA').waitFor({state:'visible'});
  assert.equal(await page.locator('#pairA').inputValue(),'arch');
  assert.equal(await page.locator('#pairB').inputValue(),'yeast');
  await page.goto(url('simulations/cell-3d/?view=pair#arch'));
  await page.locator('#pairA').waitFor({state:'visible'});
  assert.equal(await page.locator('#pairA').inputValue(),'arch');
  assert.equal(await page.locator('#pairB').inputValue(),'bacteria');
  await page.locator('#swapCells').click();
  await page.waitForFunction(()=>document.querySelector('#pairB').value==='arch');
  await page.locator('#labelsToggle').click();assert.equal(await page.locator('#labels .static').count(),0);
  await page.locator('#labelsToggle').click();assert.equal(await page.locator('#labels .static').count(),2);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await page.goto(url('simulations/cell-3d/?view=detail&part=mem&step=bonds#arch'));
  await page.frameLocator('#flatFigure').locator('#bonds').waitFor({state:'visible'});
  assert.ok(await page.locator('#stage').isHidden());
  await page.getByRole('tab',{name:'酵母',exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('#stage').dataset.cell==='yeast');
  assert.equal(await page.locator('#parts button').count(),10);
  await page.locator('button[data-tool="slice"]').click();
  await page.locator('[data-axis="free"]').click();
  await page.locator('button[data-tool="motion"]').click();
  await page.locator('#chapters button').nth(3).click();
  assert.ok(Number(await page.locator('#progress').inputValue())>0);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.deepEqual(errors,[]);await page.close();
  // A real 3D geometry fallback is required on devices lacking WebGL.
  const fallback=await browser.newContext();await fallback.addInitScript(()=>{const getContext=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...rest){return /webgl/.test(type)?null:getContext.call(this,type,...rest);};});
  const cpu=await fallback.newPage(),cpuErrors=[];cpu.on('pageerror',e=>cpuErrors.push(e.message));await cpu.goto(url('simulations/cell-3d/#animal'));await cpu.locator('#loading').waitFor({state:'hidden'});await cpu.waitForFunction(()=>!!document.querySelector('#stage').dataset.orientation);assert.equal(await cpu.locator('#stage').getAttribute('data-engine'),'software');const cpuBefore=await cpu.locator('#stage').getAttribute('data-orientation');await cpu.getByRole('button',{name:'横',exact:true}).click();await cpu.waitForFunction(before=>document.querySelector('#stage').dataset.orientation!==before,cpuBefore);assert.ok((await cpu.locator('#scene').screenshot()).length>2000);assert.deepEqual(cpuErrors,[]);await fallback.close();
  console.log('Cell 3D: all five models, rotation, modes, isolation, mobile, atlas links and redirects passed.');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
