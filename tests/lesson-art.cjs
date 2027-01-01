const assert=require('node:assert/strict')

// The library and page headers share the same set of SVG illustrations.
const cards=['01-cell','02-size','03-protists','04-virus','13-immune-cells','05-dna','06-membrane','07-protein',
 '08-pcr','09-drift']
const pages={
 'cell.html':cards[0],'protists.html':cards[2],
 'virus-structure/#t4':cards[3],'dna-atlas/':cards[5],'membrane/2d.html':cards[6],
 'cell-lab.html#yeast/photos':'13-yeast-archaea','protist-observe.html#para':'14-paramecium',
 't4-cycle/':'15-t4-cycle','membrane/3d.html':'16-membrane-3d',
 'cell-sources.html':'20-cell-sources'
}

module.exports=async(browser,atlas,prefix)=>{
 const page=await browser.newPage({reducedMotion:'reduce'})
 const home=new URL('../index.html',atlas)
 const icon=stem=>new URL('illustrations/'+stem+'.svg',home).href
 const open=async url=>{
  if(process.env.ATLAS_URL)url.searchParams.set('check',Date.now())
  await page.goto(url.href,{waitUntil:'domcontentloaded'})
 }
 try{
  await open(home)
  await page.locator('#cards .art img').first().waitFor()
  const images=await page.locator('.wordmark img,#cards .art img').evaluateAll(imgs=>
   Promise.all(imgs.map(async img=>{await img.decode();return img.currentSrc})))
  assert.deepEqual(images,['17-home',cards[0],'organelles','motor-proteins','muscle','nerve-conduction','synapse','eye','autophagy',...cards.slice(1,4),'virus-disinfection','metabolism','respiration','fermentation','enzyme-substrate','11-enzyme','human-body','kidney','blood-glucose',cards[4],'adaptive-immunity','blood-coagulation','succession','disturbance','keystone-species','biomagnification','population',cards[5],'cell-division','genetic-recombination','dna-replication-basic','dna-replication-high','transcription-translation-basic','transcription-translation-university','gene-regulation',cards[6],'selective-permeability','osmosis','vesicle-transport','cell-scale','atp-synthesis','photosynthesis','plant-tropisms','stomata','flowering','nitrogen-assimilation',cards[7],'chemical-evolution','endosymbiosis','life-history','natural-selection','sea-urchin','frog','embryology-lab','animal-behavior',...cards.slice(8)].map(icon))
  assert.equal(await page.locator('#teaching-practice .art img').evaluate(e=>e.src),icon('12-leaf-print'))
  for(const width of [1280,390,320]){
   await page.setViewportSize({width,height:850})
   const good=await page.locator('#cards .art img').evaluateAll(imgs=>imgs.every(img=>{
    const a=img.getBoundingClientRect(),b=img.parentElement.getBoundingClientRect()
    return a.width>0&&a.height>0&&a.x>=b.x&&a.right<=b.right&&a.top>=b.top&&a.bottom<=b.bottom&&b.right<=innerWidth+1
   }))
   assert.ok(good,'illustration outside a card at '+width)
   await page.locator('#cards').screenshot({path:'screenshots/'+prefix+'cards-'+width+'.png'})
  }
  await page.fill('#search','遺伝的浮動')
  assert.deepEqual(await page.locator('#cards .art img').evaluateAll(imgs=>imgs.map(e=>e.src)),[icon('natural-selection'),icon('09-drift')])
  await page.fill('#search','')
  await page.getByRole('button',{name:'シミュレーション',exact:true}).click()
  assert.deepEqual(await page.locator('#cards .art img').evaluateAll(a=>a.map(e=>e.src)),
   [cards[0],'organelles','motor-proteins','muscle','nerve-conduction','synapse','eye','autophagy',cards[1],cards[3],'virus-disinfection','metabolism','respiration','fermentation','enzyme-substrate','11-enzyme','human-body','kidney','blood-glucose','13-immune-cells','adaptive-immunity','blood-coagulation','succession','disturbance','keystone-species','biomagnification','population','05-dna','cell-division','genetic-recombination','dna-replication-basic','dna-replication-high','transcription-translation-basic','transcription-translation-university','gene-regulation','06-membrane','selective-permeability','osmosis','vesicle-transport','cell-scale','atp-synthesis','photosynthesis','plant-tropisms','stomata','flowering','nitrogen-assimilation',cards[7],'chemical-evolution','endosymbiosis','life-history','natural-selection','sea-urchin','frog','embryology-lab','animal-behavior'].map(icon))
  // Subject and format can now be combined without losing these simulations.
  for(const subject of ['生物基礎','生物']){
   await page.getByRole('button',{name:subject,exact:true}).click()
   assert.equal(await page.locator('#formats [aria-pressed=true]').innerText(),'シミュレーション')
   for(const id of ['chromatin','cell-division','lipid','permeability','cell-scale','atp','photosynthesis'])
    assert.equal(await page.locator('#cards [data-id="'+id+'"]').count(),1,subject+': '+id)
  }
  await page.getByRole('button',{name:'すべて',exact:true}).click()
  await page.fill('#search','半保存的複製')
  assert.deepEqual(await page.locator('#cards .art img').evaluateAll(a=>a.map(e=>e.src)),[icon('dna-replication-basic'),icon('dna-replication-high')])
  assert.deepEqual(await page.locator('#cards .scene-link:visible').evaluateAll(a=>a.map(e=>e.getAttribute('href'))),['simulations/dna-replication-basic/#replication','simulations/dna-replication-high/#semiconservative'])
  await page.fill('#search','岡崎フラグメント')
  assert.equal(await page.locator('#cards .art img').evaluate(e=>e.src),icon('dna-replication-high'))
  assert.equal(await page.locator('#cards .scene-link:visible').getAttribute('href'),'simulations/dna-replication-high/#okazaki')
  await page.fill('#search','原形質連絡')
  const scene=page.locator('#cards .scene-link:visible')
  assert.equal(await scene.getAttribute('href'),'simulations/organelle-motion/#plasmodesmata')
  await page.fill('#search','フォールディング 自由エネルギー')
  assert.deepEqual(await page.locator('#cards .art img').evaluateAll(imgs=>imgs.map(img=>img.src)),[icon('07-protein')])
  assert.deepEqual(await page.locator('#cards .actions a').evaluateAll(links=>links.map(a=>a.getAttribute('href'))),
   ['simulations/protein-atlas/','simulations/protein-synthesis/','simulations/protein-atlas/folding/','simulations/protein-atlas/denaturation/'])
  await page.fill('#search','筋小胞体 T管')
  assert.deepEqual(await page.locator('#cards .art img').evaluateAll(imgs=>imgs.map(img=>img.src)),[icon('muscle')])
  assert.deepEqual(await page.locator('#cards .actions a').evaluateAll(links=>links.map(a=>a.getAttribute('href'))),
   ['simulations/muscle/','simulations/muscle/#myofibril','simulations/muscle/#sarcomere'])
  await page.fill('#search','誘導適合')
  assert.deepEqual(await page.locator('#cards .art img').evaluateAll(imgs=>imgs.map(img=>img.src)),[icon('enzyme-substrate')])
  assert.deepEqual(await page.locator('#cards .actions a').evaluateAll(links=>links.map(a=>a.getAttribute('href'))),
   ['simulations/enzyme-substrate/','simulations/enzyme-substrate/#lock','simulations/enzyme-substrate/#induced'])
  await page.fill('#search','ゴルジ体')
  assert.equal(await page.locator('#cards .art img').evaluate(e=>e.src),icon('organelles'))
  assert.deepEqual(await page.locator('#cards .actions a').allTextContents(),
   ['ミトコンドリア','核・核小体','粗面小胞体・ゴルジ体','細胞骨格','葉緑体','ATP合成'])
  await page.fill('#search','ヘミデスモソーム')
  const junctions=page.locator('#cards [data-id="organelles"] a[href="simulations/organelle-motion/#cytoskeleton"]')
  assert.equal(await junctions.count(),1)
  assert.equal(await junctions.innerText(),'細胞骨格')
  await page.fill('#search','ウイルス消毒')
  assert.equal(await page.locator('#cards .art img').evaluate(e=>e.src),icon('virus-disinfection'))
  await page.fill('#search','食作用 好中球')
  assert.equal(await page.locator('#cards .art img').evaluate(e=>e.src),icon('13-immune-cells'))
  await page.fill('#search','')
  await require('./external-resources.cjs')(page,prefix)
  for(const [route,stem] of Object.entries(pages)){
   await open(new URL(route,atlas))
   const heading=page.locator('h1').first()
   await heading.waitFor()
   if(route.startsWith('membrane/')){
    assert.equal(await page.locator('.related a[href^="https://shimulabo.com/sims/"]:visible').count(),3)
   }
   for(const width of [1280,390,320]){
    await page.setViewportSize({width,height:850})
    const drawn=await heading.evaluate(async(el,src)=>{
     const art=getComputedStyle(el,'::before'),box=el.getBoundingClientRect()
     if(!art.backgroundImage.includes(src)||art.content==='none')return art.backgroundImage
     const img=new Image()
     img.src=src
     await img.decode()
     return img.naturalWidth>0&&parseFloat(art.width)>0&&box.left>=-1&&box.right<=innerWidth+1&&el.scrollWidth<=el.clientWidth+1
    },icon(stem))
    assert.equal(drawn,true,route+' @ '+width+'px: '+drawn)
   }
   await heading.screenshot({path:'screenshots/'+prefix+stem+'-heading-320.png'})
  }
  console.log('PASS LESSON ART: '+prefix+(images.length-1)+' illustrated library cards, filters, '+Object.keys(pages).length+' lesson headings, 1280/390/320px')
 }finally{await page.close()}
}
