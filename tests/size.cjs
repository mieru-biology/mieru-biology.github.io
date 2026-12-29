const assert=require('node:assert/strict')
const objects=[
 ['atom','原子','0.1 nm'],['water','水分子','0.3 nm'],['atp','ATP分子','1.5 nm'],
 ['rib','リボソーム','25 nm'],['phage','T4ファージ','220 nm'],['mito','ミトコンドリア','2 µm'],
 ['ecoli','大腸菌','2 µm'],['platelet','血小板','2.5 µm'],['chl','葉緑体','5 µm'],
 ['red','ヒトの赤血球','7 µm'],['neutrophil','白血球（好中球）','12 µm'],['animal','肝細胞','20 µm'],
 ['egg','ヒトの卵細胞','100 µm'],['para','ゾウリムシ','200 µm'],['frog','ヒキガエルの卵','3 mm'],
 ['yolk','ニワトリの卵黄','3 cm']
]
// [measured anatomical width, SVG viewport width] in drawing coordinates.
// Keep these independently specified so a padding or transform regression
// cannot silently change the true-size comparison.
const references={
 atom:[198,200],water:[198,200],atp:[839,847],rib:[273,284],phage:[660,752],
 mito:[714,740],ecoli:[200,502],platelet:[200,380],chl:[726,752],
 red:[200,206],neutrophil:[200,206],animal:[600,610],egg:[196,200],
 para:[746,840],frog:[198,200],yolk:[198,200]
}
const observations=[
 ['phage','virus-structure/#t4',['head','tail','under','all']],
 ['para','protist-observe.html#para',['cilia','waterV','foodV','macro','micro','groove','mouth','pellicle']]
]
const inNm=value=>{
 const [number,unit]=value.split(' ')
 return Number(number)*({nm:1,'µm':1000,mm:1e6,cm:1e7})[unit]
}
module.exports=async(browser,atlas,prefix)=>{
 const matches=route=>{
  const expected=new URL(route,atlas)
  return url=>url.origin===expected.origin&&url.pathname===expected.pathname&&url.hash===expected.hash
 }
 for(const width of [1280,390,320]){
  const page=await browser.newPage({viewport:{width,height:850},isMobile:width<600,hasTouch:width<600,reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(new URL('../index.html',atlas).href)
  await page.locator('article').filter({hasText:'見える細胞の大きさ'}).getByRole('link',{name:'細胞の大きさを比べる →',exact:true}).click()
  await page.waitForURL(matches('cell-size.html'))
  await page.locator('#title').waitFor()
  assert.equal(await page.locator('#title').innerText(),'ヒトの赤血球')
  assert.match(await page.locator('#result').innerText(),/3.5個分/)
  await page.locator('.spec img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())))
  assert.deepEqual(await page.locator('#target option').allTextContents(),objects.map(o=>o[1]))
  const artwork=page.locator('.spec > img')
  assert.equal(await artwork.count(),objects.length)
  assert.equal(await artwork.evaluateAll(arts=>new Set(arts.map(a=>a.src)).size),objects.length)
  await page.screenshot({path:'screenshots/'+prefix+'size-'+width+'.png',fullPage:true})
  await page.locator('#prev').click()
  assert.equal(await page.locator('#title').innerText(),'葉緑体')
  await page.locator('#next').click()
  assert.equal(await page.locator('#title').innerText(),'ヒトの赤血球')
  const lengths={}
  for(const [key,label,measure] of objects){
   await page.selectOption('#target',{label})
   assert.equal(await page.locator('#title').innerText(),label)
   assert.equal(await page.locator('#measure').innerText(),'約 '+measure)
   const current=page.locator('.spec[aria-current=true]:visible')
   assert.equal(await current.count(),1)
   assert.equal(await current.getAttribute('data-id'),key)
   assert.ok(await current.locator('.caption').isVisible(),label)
   assert.equal(await page.locator('#observe').isVisible(),observations.some(o=>o[0]===key))
   // Small screens cull distant objects. Measure against the visible scale
   // bar at each stop instead of reading a hidden button's zero width.
   const box=await current.boundingBox(),bar=await page.locator('#bar').boundingBox()
   const span=box.width/bar.width*inNm(await page.locator('#barText').innerText())
   // Exclude margins and projections outside the measured body in the SVGs.
   const [reference,viewport]=references[key]
   assert.equal(Number(await current.getAttribute('data-reference-width')),reference)
   assert.equal(Number(await current.getAttribute('data-view-width')),viewport)
   lengths[key]=span*reference/viewport
   assert.ok(Math.abs(lengths[key]/inNm(measure)-1)<.002,JSON.stringify({width,label,measure,actual:lengths[key]}))
   // Adjacent viewports include every projection. Their gap is 8% of
   // the smaller reference length even when the two sizes differ greatly.
   if(key==='red'){
    const next=await page.locator('.spec[data-id="neutrophil"]').boundingBox()
    const gap=next.x-box.x-box.width
    assert.ok(Math.abs(gap-box.width*reference/viewport*.08)<.15,'red to neutrophil gap: '+gap)
   }
   if(key==='phage')assert.equal(await page.locator('#method').innerText(),'電子顕微鏡')
   if(key==='platelet'){
    const toggle=page.locator('#plateletState')
    assert.ok(await toggle.isVisible())
    await toggle.click()
    assert.match(await page.locator('#description').innerText(),/図：静止状態/)
    assert.equal(Number(await current.getAttribute('data-reference-width')),200)
    assert.equal(Number(await current.getAttribute('data-view-width')),206)
    const resting=await current.boundingBox()
    const restingLength=resting.width/bar.width*inNm(await page.locator('#barText').innerText())*200/206
    assert.ok(Math.abs(restingLength/inNm(measure)-1)<.002)
    await toggle.click()
    assert.match(await page.locator('#description').innerText(),/図：活性化状態/)
   }else assert.ok(await page.locator('#plateletState').isHidden())
   if(key==='atp'){
    await page.locator('#bond').click()
    await page.locator('#structure').evaluate(img=>img.decode())
    assert.match(await page.locator('#molecule').innerText(),/1′炭素/)
    assert.ok(await page.locator('#molecule').evaluate(e=>e.scrollWidth<=e.clientWidth+1))
    await page.screenshot({path:'screenshots/'+prefix+'atp-'+width+'.png'})
    // The dialog also contains the share button. Close via the original form.
    await page.locator('#molecule form[method="dialog"]').getByRole('button',{name:'閉じる',exact:true}).click()
    await page.locator('#molecule').waitFor({state:'hidden',timeout:5000})
   }else assert.ok(await page.locator('#bond').isHidden())
   assert.ok(await page.evaluate(()=>{
    const tags=Array.from(document.querySelectorAll('.spec:not([hidden]) .caption:not([hidden])'),e=>e.getBoundingClientRect())
    return document.documentElement.scrollWidth<=innerWidth+1&&tags.every((t,i)=>tags.slice(i+1).every(s=>t.right<=s.left||s.right<=t.left))
   }),'label overlap or overflow '+width+' '+label)
  }
  assert.ok(Math.abs(lengths.red/lengths.chl-1.4)<.01&&Math.abs(lengths.red/lengths.mito-3.5)<.01)
  await page.locator('#range').press('Home')
  assert.equal(await page.locator('#title').innerText(),'原子')
  await page.selectOption('#speed','2')
  await page.locator('#play').click()
  assert.equal(await page.locator('#title').innerText(),'ニワトリの卵黄')
  await page.locator('#title').filter({hasText:'ヒキガエルの卵'}).waitFor({timeout:6000})
  await page.locator('#play').click()
  assert.match(await page.locator('#play').innerText(),/自動再生/)
  await page.locator('#reset').click()
  assert.equal(await page.locator('#title').innerText(),'ヒトの赤血球')
  await page.selectOption('#a',{label:'肝細胞 · 20 µm'})
  await page.selectOption('#b',{label:'大腸菌 · 2 µm'})
  assert.match(await page.locator('#result').innerText(),/約10個分/)
  await page.selectOption('#a',{label:'原子 · 0.1 nm'})
  await page.selectOption('#b',{label:'ニワトリの卵黄 · 3 cm'})
  assert.match(await page.locator('#result').innerText(),/300,000,000/)
  assert.deepEqual(errors,[])
  await page.goto(new URL('cell-size.html?check=atp#atp',atlas).href)
  await page.locator('#bond').waitFor()
  assert.equal(await page.locator('#title').innerText(),'ATP分子')
  for(const [key,route,expectedKeys] of observations){
   const label=objects.find(o=>o[0]===key)[1]
   await page.selectOption('#target',{label})
   await page.locator('#observe').click()
   await page.waitForURL(matches(route))
   const subject=page.locator(key==='phage'?'#species':'body[data-plate="'+key+'"] .subject')
   await subject.waitFor()
   assert.ok((await subject.innerText()).includes(label))
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
   await page.screenshot({path:'screenshots/'+prefix+key+'-free-'+width+'.png',fullPage:true})
   if(key==='phage'){
    await page.locator('#stage canvas').first().waitFor()
    const parts=await page.locator('#parts').innerText()
    for(const name of ['カプシド','二本鎖DNA','頸部','尾鞘','尾管','長尾繊維','基盤','スパイク']){
     assert.ok(parts.includes(name),'missing T4 structure: '+name)
    }
    for(const focus of expectedKeys){
     const hit=page.locator('#views button[data-focus="'+focus+'"]')
     if(width<600)await hit.tap();else await hit.click()
     assert.equal(await hit.getAttribute('aria-pressed'),'true')
     assert.equal(await page.locator('#views button[aria-pressed=true]').count(),1)
     if(focus==='head')await page.screenshot({path:'screenshots/'+prefix+'head-'+width+'.png',fullPage:true})
    }
   }else{
    const keys=await page.locator('#labels button').evaluateAll(bs=>bs.map(b=>b.dataset.key))
    assert.deepEqual(keys,expectedKeys)
    for(const k of keys){
     const hit=page.locator((width<600?'#marks ':'#labels ')+'[data-key="'+k+'"]')
     if(width<600)await hit.tap();else await hit.click()
     await page.locator('#reading h3').waitFor()
     assert.ok((await page.locator('#reading p').innerText()).length>10)
     await page.locator('#back').click()
     await subject.waitFor()
    }
   }
   await page.locator('#scaleLink').click()
   await page.waitForURL(matches('cell-size.html#'+key))
   await page.locator('#observe').waitFor()
   assert.equal(await page.locator('#title').innerText(),label)
  }
  assert.deepEqual(errors,[])
  console.log('SIZE '+prefix+width+'px: '+objects.length+' objects, scale, compare, playback, ATP, T4 and Paramecium round trips OK')
  await page.close()
 }
 console.log('PASS SIZE: '+objects.length+' objects, 320/390/1280px, common scale, compare, playback, navigation')
}

