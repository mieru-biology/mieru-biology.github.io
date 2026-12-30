const assert=require('node:assert/strict')
const objects=[
 ['atom','原子','0.1 nm'],['water','水分子','0.3 nm'],['atp','ATP分子','1.5 nm'],
 ['dna','DNAの二重らせん','2 nm'],['mem','細胞膜','7 nm'],['rib','リボソーム','25 nm'],
 ['tube','微小管','25 nm'],['flu','インフルエンザウイルス','100 nm'],
 ['phage','T4ファージ','220 nm'],['mito','ミトコンドリア','2 µm'],
 ['ecoli','大腸菌','2 µm'],['platelet','血小板','2.5 µm'],['chl','葉緑体','5 µm'],
 ['yeast','酵母','5 µm'],['nucleus','細胞核','6 µm'],
 ['red','ヒトの赤血球','7 µm'],['neutrophil','白血球（好中球）','12 µm'],['animal','肝細胞','20 µm'],
 ['sperm','ヒトの精子','60 µm'],['hair','ヒトの毛髪','80 µm'],
 ['egg','ヒトの卵細胞','100 µm'],['para','ゾウリムシ','200 µm'],['frog','ヒキガエルの卵','3 mm'],
 ['yolk','ニワトリの卵黄','3 cm']
]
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
  const card=page.locator('#cards [data-id="scale"] .actions a')
  assert.equal(await card.count(),1)
  assert.equal(await card.getAttribute('href'),'simulations/cell-size-3d/')
  await card.click()
  await page.waitForURL(matches('cell-size-3d/'))
  const ready=async()=>page.locator('#wait').waitFor({state:'hidden'})
  await ready()
  assert.equal(await page.locator('#title').innerText(),'ヒトの赤血球')
  assert.deepEqual(await page.locator('#target option').allTextContents(),objects.map(o=>o[1]))
  assert.equal(await page.locator('a[href*="cell-size.html"]').count(),0)
  await page.screenshot({path:'screenshots/'+prefix+'size-'+width+'.png',fullPage:true})
  if(width===390){
   const [chart]=await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button',{name:'画像をダウンロード',exact:true}).tap()
   ])
   assert.match(chart.suggestedFilename(),/^見える細胞の大きさ.*\.png$/)
   // Verify that the two static parts yield the complete approved PNG, in order.
   const hash=require('node:crypto').createHash('sha256')
   for await(const chunk of await chart.createReadStream())hash.update(chunk)
   assert.equal(hash.digest('hex'),'f723c5dffb464219387cd74b935f106144e2f4d1744467d7d04f4e079dce7f07')
  }
  await page.locator('#prev').click()
  assert.equal(await page.locator('#title').innerText(),'細胞核')
  await page.locator('#next').click()
  assert.equal(await page.locator('#title').innerText(),'ヒトの赤血球')
  // Compare the canvas measurement bracket against the visible scale bar.
  // The membrane bracket is vertical. Allow for both antialiased end caps.
  const checkScale=async(key,measure)=>{
   const pixels=await page.locator('#overlay').evaluate(async(canvas,vertical)=>{
    await new Promise(requestAnimationFrame)
    const {width:w,height:h}=canvas
    const data=canvas.getContext('2d').getImageData(0,0,w,h).data
    let low=Infinity,high=-Infinity
    for(let i=0;i<data.length;i+=4){
     if(data[i+3]<120||data[i]>15||Math.abs(data[i+1]-121)>6||Math.abs(data[i+2]-112)>6)continue
     const pos=vertical?Math.floor(i/4/w):i/4%w
     low=Math.min(low,pos);high=Math.max(high,pos)
    }
    return (high-low+1)*canvas.clientWidth/w-1.7
   },key==='mem')
   const bar=await page.locator('#bar i').boundingBox()
   const expected=bar.width*inNm(measure)/inNm(await page.locator('#bar span').innerText())
   assert.ok(Math.abs(pixels-expected)<2,JSON.stringify({width,key,measure,pixels,expected}))
  }
  for(const [key,label,measure] of objects){
   await page.selectOption('#target',key)
   assert.equal(await page.locator('#title').innerText(),label)
   assert.ok((await page.locator('#measure').innerText()).endsWith('約'+measure),label)
   await checkScale(key,measure)
   assert.ok((await page.locator('.tag.sel:visible span').innerText()).endsWith(measure),label)
   if(key==='phage')assert.equal(await page.locator('#method').innerText(),'電子顕微鏡')
   if(key==='platelet'){
    await page.getByRole('button',{name:'静止状態を見る'}).click()
    assert.match(await page.locator('#desc').innerText(),/静止状態/)
    await checkScale(key,measure)
    await page.getByRole('button',{name:'活性化状態を見る'}).click()
    assert.match(await page.locator('#desc').innerText(),/活性化状態/)
   }
   if(key==='atp'){
    await page.getByRole('button',{name:'ATPの結合を見る'}).click()
    await page.locator('#structure').evaluate(img=>img.decode())
    assert.match(await page.locator('#molecule').innerText(),/1′炭素/)
    assert.ok(await page.locator('#molecule').evaluate(e=>e.scrollWidth<=e.clientWidth+1))
    await page.screenshot({path:'screenshots/'+prefix+'atp-'+width+'.png'})
    await page.locator('#molecule form[method="dialog"]').getByRole('button',{name:'閉じる',exact:true}).click()
    await page.locator('#molecule').waitFor({state:'hidden',timeout:5000})
   }
   assert.ok(await page.evaluate(()=>{
    const tags=Array.from(document.querySelectorAll('.tag:not([hidden])'),e=>e.getBoundingClientRect())
    return document.documentElement.scrollWidth<=innerWidth+1&&tags.every((t,i)=>tags.slice(i+1).every(s=>t.right<=s.left||s.right<=t.left))
   }),'label overlap or overflow '+width+' '+label)
  }
  await page.locator('#range').press('Home')
  assert.equal(await page.locator('#title').innerText(),'原子')
  await page.selectOption('#speed','2')
  await page.locator('#play').click()
  assert.equal(await page.locator('#title').innerText(),'ニワトリの卵黄')
  await page.locator('#title').filter({hasText:'ヒキガエルの卵'}).waitFor({timeout:12000})
  await page.locator('#play').click()
  assert.match(await page.locator('#play').innerText(),/再開/)
  await page.locator('#reset').click()
  assert.equal(await page.locator('#title').innerText(),'ヒトの赤血球')
  await page.locator('#toBacteria').click()
  assert.match(await page.locator('#result').innerText(),/約10倍/)
  await page.selectOption('#a','red')
  await page.selectOption('#b','mito')
  assert.match(await page.locator('#result').innerText(),/約3\.5倍/)
  await page.selectOption('#a','atom')
  await page.selectOption('#b','yolk')
  assert.match(await page.locator('#result').innerText(),/300,000,000/)
  assert.deepEqual(errors,[])
  await page.goto(new URL('cell-size.html?check=atp#atp',atlas).href)
  await page.waitForURL(matches('cell-size-3d/#atp'))
  await ready()
  assert.equal(new URL(page.url()).searchParams.get('check'),'atp')
  assert.equal(await page.locator('#title').innerText(),'ATP分子')
  for(const [key,route,expectedKeys] of observations){
   const label=objects.find(o=>o[0]===key)[1]
   await page.selectOption('#target',{label})
   // Verify the public link, then exercise the matching route on the tested host.
   const link=page.locator('#actions a.link')
   assert.equal(await link.getAttribute('href'),'https://mieru-biology.github.io/simulations/'+route)
   await page.goto(new URL(route,atlas).href)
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
   await page.waitForURL(matches('cell-size-3d/#'+key))
   await ready()
   assert.equal(await page.locator('#title').innerText(),label)
  }
  assert.deepEqual(errors,[])
  console.log('SIZE '+prefix+width+'px: '+objects.length+' objects, scale, compare, playback, ATP, T4 and Paramecium round trips OK')
  await page.close()
 }
 console.log('PASS SIZE: '+objects.length+' objects, 320/390/1280px, common scale, compare, playback, navigation')
}

