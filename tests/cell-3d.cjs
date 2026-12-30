const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:8766/';
const url=p=>new URL(p,base).href;
(async()=>{
 const browser=await chromium.launch();
 try{
  const page=await browser.newPage({viewport:{width:1280,height:900}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const checkHelices=async()=>{
   for(const key of ['dna','plasmid']){
    await page.locator('[data-spot="'+key+'"]').click();
    assert.equal(await page.locator('#stage').getAttribute('data-selected'),key);
    assert.equal(await page.locator('#stage').getAttribute('data-isolated'),'true');
    assert.deepEqual(await page.locator('#labels [data-feature]').allTextContents(),['DNA鎖①','DNA鎖②','塩基対']);
    const bases=page.locator('#labels [data-feature="塩基対"]');
    await bases.click();
    assert.equal(await bases.getAttribute('aria-pressed'),'true');
    if(key==='dna'){
     const snapshot=await page.evaluate(()=>window.MieruLesson.capture());
     await page.locator('#helixScope').click();
     assert.equal(await page.locator('#stageBadge').textContent(),'核様体');
     assert.ok(await page.evaluate(saved=>window.MieruLesson.restore(saved),snapshot));
     assert.equal(await page.locator('#stageBadge').textContent(),'染色体DNAの二重らせん');
    }else if(await page.locator('#stage').getAttribute('data-cell')==='bacteria'){
     await page.locator('#helixScope').click();
     assert.equal(await page.locator('#helixScope').textContent(),'1つを拡大');
     await page.locator('#helixScope').click();
    }
    await page.locator('#clearSelection').click();
   }
  };
  const checkObservation=async type=>{
   await page.waitForFunction(t=>document.querySelector('#stage').dataset.cell===t&&document.querySelector('#explorer').dataset.tool==='observe',type);
   assert.deepEqual(await page.locator('#tools button').evaluateAll(buttons=>buttons.map(b=>b.dataset.tool)),['observe','compare']);
   assert.equal(await page.locator('#slice,#detail,#motion,#study,#more,#quickDetail,#playbar,#flatFigure').count(),0);
   assert.ok(await page.locator('#observe').isVisible());
   assert.ok(await page.locator('#stage').isVisible());
  };
  await page.goto(url('simulations/cell-3d/'));await page.locator('#loading').waitFor({state:'hidden'});await page.waitForFunction(()=>!!document.querySelector('#stage').dataset.orientation);
  for(const [type,name,count] of [['animal','動物細胞',18],['plant','植物細胞',19],['bacteria','細菌細胞',12]]){
   await page.getByRole('tab',{name,exact:true}).click();await page.waitForFunction(type=>document.querySelector('#stage').dataset.cell===type,type);assert.equal(await page.locator('#parts button').count(),count);
   await checkObservation(type);
   assert.equal(await page.locator('#stage').getAttribute('data-model'),'blender');
   if(type==='plant'||type==='animal'){
    assert.match(await page.locator('[data-part="mp"]').innerText(),/膜タンパク質/);
    for(const organelle of type==='plant'?['chl','mito']:['mito']){
     await page.locator('[data-part="'+organelle+'"]').click();
     await page.locator('#isolate').click();
     for(const name of ['環状DNA','リボソーム']){
      const tag=page.locator('#labels [data-feature="'+name+'"]');
      await tag.click();
      assert.equal(await tag.getAttribute('aria-pressed'),'true');
     }
     await page.locator('#clearSelection').click();
    }
   }
   assert.match(await page.locator('#stage').getAttribute('data-engine'),/^(webgl|software)$/);
   const before=await page.locator('#stage').getAttribute('data-orientation');await page.locator('#scene').press('ArrowRight');await page.waitForFunction(before=>document.querySelector('#stage').dataset.orientation!==before,before);
   await page.getByRole('button',{name:'外形を見る',exact:true}).click();assert.equal(await page.locator('#stage').getAttribute('data-mode'),'outer');
   await page.getByRole('button',{name:'透かして見る',exact:true}).click();assert.equal(await page.locator('#stage').getAttribute('data-mode'),'clear');
   await page.getByRole('button',{name:'内部を見る',exact:true}).click();
   await page.locator('#labelsToggle').click();
   const marker=type==='animal'?'ser':type==='plant'?'ser':'cyto';await page.locator('[data-label="'+marker+'"]').click();assert.equal(await page.locator('#stage').getAttribute('data-selected'),marker,'Number markers select their own structure');
   await page.locator('#labelsToggle').click();await page.locator('#labelsToggle').click();
   const part=type==='animal'?'cent':type==='plant'?'chl':'flag';await page.locator('[data-part="'+part+'"]').click();await page.getByRole('button',{name:'この部位だけを見る',exact:true}).click();assert.equal(await page.locator('#stage').getAttribute('data-isolated'),'true');
   assert.equal(await page.locator('#more,#quickDetail').count(),0);
   if(type==='bacteria'){
    assert.equal(await page.locator('#flagCount').inputValue(),'6');
    assert.equal(await page.locator('#flagPattern').inputValue(),'distributed');
    assert.deepEqual(await page.locator('#labels [data-feature]').allTextContents(),['基部体','フック','鞭毛繊維']);
    await page.locator('#flagScope').click();
    assert.equal(await page.locator('#stageBadge').textContent(),'鞭毛6本');
    await page.locator('#flagScope').click();
    assert.equal(await page.locator('#stageBadge').textContent(),'鞭毛1本');
   }
   await page.getByRole('button',{name:'拡大',exact:true}).click();await page.waitForFunction(()=>Number(document.querySelector('#stage').dataset.zoom)>1);
   await page.getByRole('button',{name:'向きを戻す',exact:true}).click();await page.getByRole('button',{name:'選択を解除',exact:true}).click();assert.equal(await page.locator('#stage').getAttribute('data-isolated'),'false');
   assert.ok((await page.locator('#scene').screenshot()).length>2000,'The cell is drawn');
   const [spot,label]=({animal:['pore','中央の通路'],plant:['pd','細胞質の通路'],bacteria:['motor','回転子']})[type];
   await page.locator('[data-spot="'+spot+'"]').click();
   assert.equal(await page.locator('#stage').getAttribute('data-selected'),spot);
   assert.equal(await page.locator('#stage').getAttribute('data-isolated'),'true');
   await page.locator(type==='bacteria'?'#labels [data-feature]':'#labels .static').filter({hasText:label}).waitFor({state:'visible'});
   await page.locator('#clearSelection').click();
  }
  await checkHelices();
  await page.locator('#appendages summary').click();
  await page.locator('#flagCount').fill('1');
  await page.locator('#flagPattern').selectOption('polar');
  await page.locator('#resetHairs').click();
  assert.equal(await page.locator('#flagCount').inputValue(),'6');
  assert.equal(await page.locator('#flagCount + output').textContent(),'6本');
  assert.equal(await page.locator('#flagPattern').inputValue(),'distributed');
  await page.locator('[data-gram="positive"]').click();
  assert.equal(await page.locator('#parts button').count(),10);
  await page.locator('[data-gram="negative"]').click();
  assert.equal(await page.locator('#parts button').count(),12);
  await page.locator('button[data-tool="observe"]').click();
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
  await page.getByRole('link',{name:'構造の図解を見る',exact:true}).click();await page.waitForURL(/#plant\/vac/);await page.getByRole('heading',{name:'見える液胞',exact:true,level:1}).waitFor();
  for(const entry of ['simulations/cell-motion/','cell-3d/'])for(const type of ['animal','plant','bacteria']){await page.goto(url(entry+'#'+type));await page.waitForURL(new RegExp('/cell-3d/#'+type+'$'));await page.locator('#loading').waitFor({state:'hidden'});}
  // Retired views open the requested cell in free observation.
  for(const [view,type] of [['lesson','yeast'],['slice','plant'],['motion&process=secretion','animal'],['study','bacteria'],['detail&part=mem&step=bonds','arch']]){
   await page.goto(url('simulations/cell-3d/?view='+view+'#'+type));
   await checkObservation(type);
   assert.equal(await page.locator('#stage').getAttribute('data-selected'),'');
   assert.equal(await page.locator('#stage').getAttribute('data-isolated'),'false');
  }
  // Same-document links must update the pair when only the fragment
  // changes. A deliberate tab switch returns to observation.
  const checkPair=async(left,right)=>{
   await page.waitForFunction(([a,b])=>document.querySelector('#explorer').dataset.tool==='compare'&&document.querySelector('#pairA').value===a&&document.querySelector('#pairB').value===b,[left,right]);
  };
  await page.goto(url('simulations/cell-3d/?view=pair#plant'));
  await checkPair('plant','yeast');
  await page.goto(url('simulations/cell-3d/?view=pair#bacteria'));
  await checkPair('bacteria','arch');
  await page.getByRole('tab',{name:'植物細胞',exact:true}).click();
  await checkObservation('plant');
  assert.equal(new URL(page.url()).searchParams.has('view'),false);
  await page.goBack();
  await checkPair('bacteria','arch');
  await page.goto(url('simulations/archaea-yeast-3d/#yeast'));
  await page.waitForURL(/simulations\/cell-3d\/#yeast$/);
  await page.waitForFunction(()=>document.querySelector('#stage').dataset.cell==='yeast');
  await page.goto(url('topics/diversity/'));
  await page.locator('.unit-card a').filter({hasText:'見える3D細胞｜古細菌と酵母の比較'}).click();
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
  await page.locator('button[data-tool="observe"]').click();
  await checkObservation('arch');
  assert.equal(await page.locator('#stage').getAttribute('data-model'),'blender');
  await checkHelices();
  await page.locator('[data-spot="layer"]').click();
  assert.deepEqual(await page.locator('#labels [data-feature]').allTextContents(),['五量体','六量体']);
  await page.locator('#clearSelection').click();
  await page.locator('[data-part="mem"]').click();
  assert.equal(await page.locator('#more').count(),0);
  await page.getByRole('tab',{name:'酵母',exact:true}).click();
  await checkObservation('yeast');
  assert.equal(await page.locator('#stage').getAttribute('data-model'),'blender');
  assert.equal(await page.locator('#parts button').count(),12);
  const yeastLabels=page.locator('#labels');
  for(const [id,name] of [['bud','芽'],['scar','出芽痕']]){
   const tag=yeastLabels.locator('[data-label="'+id+'"]');
   assert.equal(await tag.innerText(),name);
   await tag.click();
   assert.equal(await page.locator('#stage').getAttribute('data-selected'),id);
   assert.equal(await page.locator('#partName').innerText(),name);
   await page.locator('#isolate').click();
   assert.equal(await page.locator('#stage').getAttribute('data-isolated'),'true');
   if(id==='bud')assert.deepEqual(await yeastLabels.locator('[data-feature]').allTextContents(),['芽','出芽痕']);
   await page.locator('#clearSelection').click();
  }
  await page.locator('[data-spot="nuc"]').click();
  const chromatin=yeastLabels.locator('[data-feature="染色質"]');
  await chromatin.click();
  assert.equal(await chromatin.getAttribute('aria-pressed'),'true');
  assert.ok(await yeastLabels.locator('[data-feature="核小体"]').isVisible());
  await page.locator('#clearSelection').click();
  assert.match(await page.locator('[data-part="perox"]').innerText(),/ペルオキシソーム/);
  await page.locator('[data-spot="mito"]').click();
  assert.equal(await page.locator('#stage').getAttribute('data-isolated'),'true');
  assert.match(await page.locator('#labels').textContent(),/芽に伸びる部分/);
  await page.locator('#labels [data-feature="クリステ"]').click();
  assert.equal(await page.locator('#labels [data-feature="クリステ"]').getAttribute('aria-pressed'),'true');
  await page.locator('#clearSelection').click();
  await page.locator('#quickCompare').click();
  await checkPair('yeast','plant');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.deepEqual(errors,[]);await page.close();
  // A real 3D geometry fallback is required on devices lacking WebGL.
  const fallback=await browser.newContext();await fallback.addInitScript(()=>{const getContext=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...rest){return /webgl/.test(type)?null:getContext.call(this,type,...rest);};});
  const cpu=await fallback.newPage(),cpuErrors=[];cpu.on('pageerror',e=>cpuErrors.push(e.message));await cpu.goto(url('simulations/cell-3d/#animal'));await cpu.locator('#loading').waitFor({state:'hidden'});await cpu.waitForFunction(()=>!!document.querySelector('#stage').dataset.orientation);assert.equal(await cpu.locator('#stage').getAttribute('data-engine'),'software');const cpuBefore=await cpu.locator('#stage').getAttribute('data-orientation');await cpu.getByRole('button',{name:'横',exact:true}).click();await cpu.waitForFunction(before=>document.querySelector('#stage').dataset.orientation!==before,cpuBefore);assert.ok((await cpu.locator('#scene').screenshot()).length>2000);assert.deepEqual(cpuErrors,[]);
  // Direct classroom link and returning to a selected structure on a phone.
  await cpu.setViewportSize({width:390,height:844});
  await cpu.goto(url('simulations/cell-3d/?view=swim#bacteria'));
  const swim=cpu.locator('#swimPanel');
  await swim.getByRole('button',{name:'直進',exact:true}).click();
  await swim.getByRole('button',{name:'0.25倍',exact:true}).click();
  await swim.locator('[data-speed=".25"][aria-pressed=true]').waitFor();
  await swim.getByRole('button',{name:'一時停止',exact:true}).click();
  await swim.getByRole('button',{name:'再開',exact:true}).waitFor();
  await swim.getByRole('button',{name:'構造に戻る'}).click();
  await cpu.waitForURL(url('simulations/cell-3d/#bacteria'));
  await cpu.locator('button[data-part="flag"]').click();
  await cpu.locator('#swimLink').click();
  await swim.getByRole('button',{name:'方向転換',exact:true}).click();
  await swim.locator('[data-mode=turn][aria-pressed=true]').waitFor();
  await cpu.goBack();
  await cpu.locator('#swimDialog').waitFor({state:'hidden'});
  assert.equal(await cpu.locator('#explorer #scene').evaluate(c=>c.parentElement.dataset.selected),'flag');
  assert.deepEqual(cpuErrors,[]);
  await fallback.close();
  console.log('Cell 3D: all five models, rotation, modes, isolation, mobile, atlas links and redirects passed.');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
