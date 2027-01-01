// Verify all published HTML, local assets, canonical URLs, and core simulation controls.
const {chromium,request}=require('playwright')
const assert=require('node:assert/strict')
const {execFileSync}=require('node:child_process')
const fs=require('node:fs')
const base=new URL(process.argv[2]||'http://127.0.0.1:8766/')
const canonicalRoot='https://mieru-biology.github.io/'
// Google ownership files are served verbatim and are not sitemap pages.
const pages=execFileSync('git',['ls-files'],{encoding:'utf8'}).trim().split('\n').filter(p=>p.endsWith('.html')&&!p.startsWith('tests/')&&!/^google[0-9a-f]+\.html$/i.test(p))
// Redirect pages remain covered by HTTP and browser checks, but only their targets belong in the sitemap.
const microbes='simulations/archaea-yeast-3d/index.html'
const cellLab='simulations/cell-lab.html'
const redirects=new Map([[microbes,'simulations/cell-3d/'],['cell-3d/index.html','simulations/cell-3d/'],['simulations/cell-motion/index.html','simulations/cell-3d/']])
redirects.set(cellLab,'simulations/cell.html')
const cellSize='simulations/cell-size.html'
redirects.set(cellSize,'simulations/cell-size-3d/')
redirects.set('simulations/viruses.html','simulations/virus-structure/')
const files=execFileSync('git',['ls-files'],{encoding:'utf8'}).trim().split('\n').filter(p=>!p.startsWith('.')&&!p.startsWith('tests/')&&/\.(?:html|css|js|svg|webp|png|jpe?g|mp4|xml|txt|pdb)$/i.test(p))
// Surface the exact request or route if a browser operation stops responding.
async function within(ms, label, work){
 let timer
 try{
  return await Promise.race([
   work(),
   new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('Timed out: '+label)),ms)})
  ])
 }finally{clearTimeout(timer)}
}
// Limit bursts on the public host. A missing file or a byte mismatch still fails immediately.
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms))
async function getAsset(api,p){
 const url=new URL(p,base).href
 for(let attempt=0;;attempt++){
  const r=await api.get(url)
  if(attempt>=3||![429,502,503,504].includes(r.status()))return r
  const delay=Math.max(1500*2**attempt,1000*(Number(r.headers()['retry-after'])||0))
  console.warn('Retrying',p,'HTTP',r.status(),'after',delay,'ms')
  await r.dispose()
  if(delay>30000)throw new Error('Retry delay exceeds verification budget: '+p)
  await pause(delay)
 }
}
// Existing deep links should select the relevant material without a second click.
async function checkTeacherMaterials(page){
 const select=id=>page.locator('.material-links a[href="#'+id+'"]').click()
 const visible=page.locator('main > section:visible')
 assert.equal(await visible.count(),1)
 assert.equal(await visible.getAttribute('id'),'images')
 assert.equal(await page.locator('.sheet-grid article:visible').count(),5)
 await select('cutouts')
 const shown=page.locator('.cut-grid article:visible')
 assert.equal(await shown.count(),10)
 const first=await shown.first().locator('h3').textContent()
 await page.locator('.cut-pages [data-step="1"]').click()
 assert.notEqual(await shown.first().locator('h3').textContent(),first)
 await page.locator('#query').fill('ミトコンドリア')
 assert.ok(await shown.count()>0)
 for(const title of await shown.locator('h3').allTextContents())assert.match(title,/ミトコンドリア/)
 await select('video')
 assert.equal(await page.locator('.lesson-film:visible').count(),3)
 await page.locator('.guide-link').click()
 assert.equal(await page.locator('#copy-dev-credit').isVisible(),true)
 await select('development')
 assert.equal(await visible.getAttribute('id'),'development')
 await checkTailbudDownloads(page)
}
// Tailbud originals are served separately from the smaller local previews.
async function checkTailbudDownloads(page){
 const originals=['frog-development-tailbud.png','frog-tailbud-sections-4k.png']
 const cards=page.locator('#frog-tailbud article')
 assert.equal(await cards.count(),2)
 assert.equal(await page.locator('#development .dev-grid > article[aria-labelledby="frog-development-title"] button[data-parts]').count(),2)
 for(const [i,name] of originals.entries()){
  const card=cards.nth(i),save=card.locator('.save-image')
  const pieces=fs.readdirSync('_downloads/teaching').filter(f=>f.startsWith(name+'.part')).sort()
  const png=Buffer.concat(pieces.map(f=>fs.readFileSync('_downloads/teaching/'+f)))
  assert.equal(png.length,Number(await save.getAttribute('data-size')))
  assert.equal(png.readUInt32BE(16),i?3840:3600)
  assert.equal(png.readUInt32BE(20),i?2160:6800)
  await card.locator('.sheet-preview').click()
  await page.locator('#picture[open] #original').evaluate(img=>img.decode())
  await page.locator('#enlarge').click()
  assert.equal(await page.locator('#enlarge').getAttribute('aria-pressed'),'true')
  if(!i)await page.locator('#picture form button').click()
  if(base.protocol==='https:'){
   const [dl]=await Promise.all([page.waitForEvent('download'),(i?page.locator('#save'):save).click()])
   assert.equal(dl.suggestedFilename(),await save.getAttribute('data-filename'))
   assert.ok(fs.readFileSync(await dl.path()).equals(png),name+' download content')
   await dl.delete()
  }
  if(i)await page.locator('#picture form button').click()
 }
 console.log('Tailbud teaching images verified on',base.origin)
}
async function run(){
 console.log('Checking',files.length,'published files and',pages.length,'pages on',base.origin)
 const api=await request.newContext({timeout:20000})
 const browser=await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader']})
 try{
  const sitemap=await api.get(new URL('sitemap.xml',base).href)
  assert.ok(sitemap.ok())
  const xml=await sitemap.text()
  const robots=await api.get(new URL('robots.txt',base).href)
  assert.ok(robots.ok())
  assert.ok((await robots.text()).includes('Sitemap: '+canonicalRoot+'sitemap.xml'))
  const urls=Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g),m=>m[1]).sort()
  for(const name of ['cell-artwork/index.html','cell-ai-notes.html','organism-sources.html']){
   assert.ok(!pages.includes('simulations/'+name),'Retired atlas page is still published: '+name)
  }
  assert.deepEqual(urls,pages.filter(p=>!redirects.has(p)).map(p=>canonicalRoot+p.replace(/index\.html$/,'')).sort())
  const batch=base.protocol==='https:'?4:8
  for(let i=0;i<files.length;i+=batch){
   if(i&&base.protocol==='https:')await pause(200)
   if(i%80===0)console.log('Checked',i,'of',files.length,'files. Next:',files[i])
   await Promise.all(files.slice(i,i+batch).map(p=>within(90000,p,async()=>{
    const r=await getAsset(api,p)
    try{
     assert.ok(r.ok(),p+' HTTP '+r.status())
     // Content-Length may describe gzip transfer bytes; compare the decoded file.
     assert.ok((await r.body()).equals(fs.readFileSync(p)),p+' content mismatch')
    }finally{
     // Do not retain all videos, models and illustrations throughout the browser run.
     await r.dispose()
    }
   })))
  }
  console.log('File contents verified:',files.length)
  const page=await browser.newPage({viewport:{width:1280,height:850},reducedMotion:'reduce'})
  page.setDefaultTimeout(30000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('response',r=>{const u=new URL(r.url());if(u.origin===base.origin&&r.status()>=400)errors.push(r.status()+' '+u.pathname)})
  for(const path of pages){
   console.log('Checking page:',path)
   await within(120000,path,async()=>{
   const route=path.replace(/index\.html$/,'')
   const res=await page.goto(new URL(route,base).href,{waitUntil:'load'})
   assert.ok(res.ok(),path)
   if(path==='teacher-videos.html')await checkTeacherMaterials(page)
   const target=redirects.get(path)
   if(target){
    const fragment=path===cellSize?'':path===microbes||path===cellLab?'#arch':path.endsWith('/viruses.html')?'#t4':'#animal'
    await page.waitForURL(new URL(target+fragment,base).href)
   }
   assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),canonicalRoot+(target||path.replace(/index\.html$/,'')))
   assert.ok(await page.locator('meta[name=description]').getAttribute('content'))
   assert.match(await page.title(),/^見える(?!見える)/,path+' browser title')
   if(!target)assert.match((await page.locator('h1').first().textContent()).trim(),/^見える(?!見える)/,path+' heading')
   if(!target){
    assert.equal(new URL(page.url()).pathname,new URL(route,base).pathname,path+' should stay on its own canonical route')
    if(path.endsWith('/cell-3d/index.html'))await page.locator('#stage[data-cell="animal"]').waitFor({state:'attached'})
    if(['simulations/cell.html','simulations/cell-3d/index.html','simulations/protist-observe.html','simulations/virus-structure/index.html'].includes(path)){
     assert.equal(await page.title(),await page.locator('meta[property="og:title"]').getAttribute('content'),path+' default title after rendering')
    }
   }
   const bad=await within(30000,path+' image decoding',()=>page.locator('img:visible').evaluateAll(async imgs=>{
    const bad=[]
    for(const i of imgs){
     const src=i.currentSrc||i.getAttribute('src')
     if(!src||new URL(src,location.href).origin!==location.origin)continue
     // Off-screen, lazy images must be requested before waiting for them to decode.
     if(i.loading==='lazy')i.loading='eager'
     let timer
     try{
      await Promise.race([i.decode(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('decode timeout')),20000)})])
     }catch(error){bad.push(src+': '+error.message)}
     finally{clearTimeout(timer)}
    }
    return bad
   }))
   assert.deepEqual(bad,[],path+' broken images')
   for(const width of [390,320]){
    await page.setViewportSize({width,height:850})
    assert.ok(await page.locator('body').isVisible(),path+' body '+width)
    if(path==='teacher-videos.html')assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),path+' overflow at '+width)
   }
   await page.setViewportSize({width:1280,height:850})
   if(path===cellLab){
    await page.locator('.tabs [data-cell="arch"][aria-pressed=true]').waitFor()
    await page.locator('#labels [data-key="archDNA"]').click()
    await page.locator('#reading h3').waitFor()
    const saved=new URL(page.url())
    assert.equal(saved.searchParams.has('study'),false)
    assert.equal(saved.hash,'#arch/archDNA')
    await page.locator('#back').click()
    await page.locator('.tabs [data-cell="arch"][aria-pressed=true]').waitFor()
    assert.equal(page.url(),new URL(target+'#arch',base).href)
    await page.goto(saved.href)
    await page.locator('#reading h3').waitFor()
    assert.match(await page.locator('#heading h1').innerText(),/核様体/)
    await page.goto(new URL(route+'?study=1#yeast',base).href)
    await page.locator('.tabs [data-cell="yeast"][aria-pressed=true]').waitFor()
    assert.equal(page.url(),new URL(target+'#yeast',base).href)
    assert.equal(await page.locator('#labels button').count(),10)
   }
   if(path.endsWith('atp-synthesis/index.html'))await require('./atp-model.cjs')(page)
   if(path.endsWith('/viruses.html')){
    assert.equal(await page.locator('#species').innerText(),'T4ファージ')
    assert.equal(await page.locator('#precision').getAttribute('href'),'../t4-3d/')
    assert.equal(await page.locator('#scaleLink').getAttribute('href'),'../cell-size-3d/#phage')
   }
   if(path.endsWith('virus-structure/index.html')){
    assert.equal(await page.locator('#stage canvas').count(),2)
    await page.getByRole('button',{name:'T4ファージ',exact:true}).click()
    assert.match(page.url(),/#t4$/)
    assert.equal(await page.locator('#cycleLink').getAttribute('href'),'../t4-cycle/')
    assert.match(await page.locator('#parts').innerText(),/長尾繊維/)
    assert.equal(await page.locator('#phageLinks a').last().getAttribute('href'),'../t4-3d/')
    for(const focus of ['head','tail','under','all']){
     const button=page.locator('[data-focus="'+focus+'"]')
     await button.click()
     assert.equal(await button.getAttribute('aria-pressed'),'true')
    }
    await page.locator('#cut').uncheck()
    await page.locator('#transparent').check()
    await page.locator('#labels').uncheck()
    await page.locator('#cut').check()
    await page.locator('#transparent').uncheck()
    await page.locator('#labels').check()
    for(const width of [390,320]){
     await page.setViewportSize({width,height:850})
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'T4 diagram mobile overflow')
    }
    await page.setViewportSize({width:1280,height:850})
    await page.getByRole('button',{name:'アデノウイルス',exact:true}).click()
    assert.ok(await page.locator('#views').isHidden())
    assert.match(await page.locator('#kind').innerText(),/エンベロープなし・DNA/)
    await page.locator('#cut').uncheck()
    await page.locator('#transparent').check()
    await page.getByRole('button',{name:'インフルエンザウイルス',exact:true}).click()
    assert.match(await page.locator('#kind').innerText(),/エンベロープあり・RNA/)
    await page.locator('#precision').click()
    await page.locator('#precise:visible').waitFor()
    for(const [key,parts] of [['flu',['whole','section','membrane','core','ha','na']],['adeno',['whole','section','capsid','hexon','penton','fiber','core']]]){
     await page.locator('[data-type="'+key+'"]').click()
     assert.ok(page.url().endsWith('#'+key+'-precise'))
     assert.equal(await page.locator('#cycleLink').getAttribute('href'),'../t4-cycle/#'+key)
     // Each virus loads its own surface data on first use.
     await page.locator('#fineWait').waitFor({state:'hidden'})
     assert.ok(await page.locator('#focusRow [data-part="whole"][aria-pressed="true"]').isVisible(),key+' initial model')
     assert.ok(await page.locator('#fineCanvas').isVisible())
     const detail=key==='flu'?{membrane:'lipids'}:{fiber:'knob',core:'duplex'}
     for(const id of parts){
      const b=page.locator('#focusRow [data-part="'+id+'"]')
      await b.click()
      assert.equal(await b.getAttribute('aria-pressed'),'true')
      assert.ok((await page.locator('#fineNote').innerText()).length>10)
      if(detail[id]){
       const option=page.locator('#fineScene [data-mode="'+detail[id]+'"]')
       await option.click()
       assert.equal(await option.getAttribute('aria-pressed'),'true',key+' '+id+' detail')
      }
     }
     await page.setViewportSize({width:320,height:760})
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'precise virus mobile overflow')
     await page.setViewportSize({width:1280,height:850})
    }
    await page.locator('#schematic').click()
    await page.locator('#diagram:visible').waitFor()
   }
   if(path.endsWith('virus-disinfection/index.html')){
    assert.equal(await page.locator('.stage canvas').count(),4)
    await page.getByRole('button',{name:'界面活性剤',exact:true}).click()
    await page.locator('#time').fill('100')
    assert.match(await page.locator('#fluTitle').innerText(),/不活化/)
    assert.match(await page.locator('#adenoTitle').innerText(),/脂質膜が存在しない/)
    assert.equal(await page.locator('#molecular canvas').count(),1)
    await page.getByRole('button',{name:'アルコール',exact:true}).click()
    await page.locator('#time').fill('100')
    assert.match(await page.locator('#phase').innerText(),/すき間/)
    await page.locator('#follow').check()
    await page.getByRole('button',{name:'塩素系',exact:true}).click()
    await page.locator('#time').fill('100')
    assert.match(await page.locator('#adenoTitle').innerText(),/酸化/)
    await page.locator('#target').click()
    assert.match(await page.locator('#subject').innerText(),/アデノウイルス/)
    await page.locator('#wide').click()
    assert.ok(await page.locator('#lens').isHidden())
    await page.locator('#detail').click()
    assert.ok(await page.locator('#lens').isVisible())
    await page.getByRole('button',{name:'リセット',exact:true}).click()
    assert.equal(await page.locator('#progress').innerText(),'開始前')
   }
   if(path.endsWith('immune-cells/index.html')){
    await page.locator('#injure:enabled').waitFor()
    assert.equal(await page.locator('#total').innerText(),'20')
    await page.locator('#injure').click()
    assert.ok(await page.locator('#injure').isDisabled())
    await page.locator('#add').click()
    assert.equal(await page.locator('#total').innerText(),'40')
    await page.locator('#reset').click()
    assert.equal(await page.locator('#total').innerText(),'20')
    await page.locator('#openLessons').click()
    const scenes=[
     ['血管から出る','好中球が血管の外へ'],
     ['リンパ管へ','樹状細胞と抗原のゆくえ'],
     ['樹状細胞の提示','リンパ節での抗原提示'],
     ['好中球の死','食作用を終えた好中球'],
     ['死細胞の処理','マクロファージによる除去'],
     ['膿の形成','膿（うみ）に含まれるもの'],
     ['単球の分化','単球からマクロファージへ'],
     ['ウイルス感染','細胞外の粒子と細胞内での増殖'],
     ['NK細胞の攻撃','NK細胞が感染細胞を攻撃'],
     ['MHCクラスⅠ','体の細胞も抗原を提示する'],
     ['NK細胞の認識','NK細胞は何を認識する？'],
     ['食作用と分解','マクロファージの食作用'],
     ['NKとキラーT','NK細胞とキラーT細胞'],
     ['共通の目印','食細胞は何を認識する？']
    ]
    const menu=page.locator('#sceneTabs')
    const sceneButton=name=>menu.getByRole('button',{name,exact:true})
    assert.deepEqual(await menu.locator('button').allTextContents(),scenes.map(([name])=>name),'immune cell scene menu')
    const range=page.locator('#lessonRange')
    const note=page.locator('#episodeNote')
    for(const [name,title] of scenes){
     // Both NK recognition and the comparison hide the scene list.
     if(await menu.isHidden())await page.locator('#nkMenu').click()
     await sceneButton(name).click()
     assert.deepEqual(await menu.locator('button[aria-pressed=true]').allTextContents(),[name])
     assert.equal(await page.locator('#episodeTitle').innerText(),title,name)
     if(name==='リンパ管へ'){
      await range.press('End')
      assert.match(await note.innerText(),/リンパ節.*ヘルパーT細胞.*MHCクラスⅡ/)
     }else if(name==='食作用と分解'){
      assert.match(await note.innerText(),/仮足/)
      await range.fill('10')
      assert.match(await note.innerText(),/食胞とリソソームの膜が融合/)
      await range.press('End')
      assert.match(await note.innerText(),/細菌が分解されました/)
     }else if(name==='NKとキラーT'){
      assert.equal(await menu.isVisible(),false)
      await range.fill('10')
      assert.match(await note.innerText(),/NK細胞は攻撃せず.*キラーT細胞/)
      await range.press('End')
      assert.match(await note.innerText(),/アポトーシス.*ウイルスの増殖/)
     }else if(name==='共通の目印'){
      assert.ok(await menu.isVisible())
      await range.fill('5')
      assert.match(await note.innerText(),/AとBに共通する構造/)
      await range.press('End')
      assert.match(await note.innerText(),/好中球が細菌Aと細菌B/)
     }
    }
    await page.locator('#lessonClose').click()
    assert.equal(await page.locator('#lesson').isVisible(),false)
    await page.locator('#modeVirus').click()
    assert.equal(await page.locator('#modeVirus').getAttribute('aria-pressed'),'true')
    await page.locator('#seeMhc').click()
    assert.match(await page.locator('#episodeNote').innerText(),/キラーT細胞/)
    await page.locator('#lessonClose').click()
    await page.locator('#seeRecognition').click()
    const nkDialog=page.locator('#lesson')
    const nkNext=page.locator('#nkNext')
    assert.equal(await nkDialog.getAttribute('data-nk'),'healthy')
    assert.equal(await page.locator('#sceneTabs').isVisible(),false)
    for(const [key,outcome] of [['healthy',/攻撃しません/],['reduced',/攻撃します/],['preserved',/攻撃しません/]]){
     assert.equal(await nkDialog.getAttribute('data-nk'),key)
     await page.locator('#lessonRange').press('End')
     assert.match(await page.locator('#episodeNote').innerText(),outcome)
     await nkNext.click()
    }
    assert.equal(await nkDialog.getAttribute('data-nk'),'healthy')
    await page.locator('#nkMenu').click()
    await sceneButton('MHCクラスⅠ').click()
    assert.equal(await page.locator('#episodeTitle').innerText(),'体の細胞も抗原を提示する')
    assert.equal(await nkNext.isVisible(),false)
    await page.locator('#lessonClose').click()
    await page.locator('#injure').click()
    await page.locator('#add').click()
    assert.equal(await page.locator('#total').innerText(),'40')
    await page.getByRole('button',{name:'NK細胞を拡大'}).click()
    assert.equal(await page.locator('#zoomName').innerText(),'NK細胞')
    await page.locator('#closeZoom').click()
    await page.locator('#modeBacteria').click()
    assert.equal(await page.locator('#total').innerText(),'20')
    assert.equal(await page.getByRole('button',{name:'単球を拡大'}).count(),1)
   }
   if(path.endsWith('membrane/2d.html')){
    await page.locator('#play').click();assert.match(await page.locator('#play').innerText(),/再生/)
    await page.locator('nav button').nth(1).click()
    assert.equal(await page.locator('nav button').nth(1).getAttribute('aria-pressed'),'true')
   }
   if(path.endsWith('membrane/3d.html')){
    await page.locator('nav button').nth(2).click()
    assert.equal(await page.locator('nav button').nth(2).getAttribute('aria-pressed'),'true')
    await page.locator('#toggle').click()
    await page.locator('#movie').waitFor({state:'visible'})
    await page.locator('#toggle').click()
   }
   if(path.endsWith('dna-atlas/index.html')){
    await page.locator('#blender #rail button').nth(1).click()
    await page.locator('#blender[data-stage="dense"] #heading').waitFor()
    assert.equal(await page.locator('#blender #heading').innerText(),'クロマチン繊維')
    await page.locator('#showClassic').click()
    await page.locator('#classic nav button').nth(5).click()
    await page.locator('#atoms').waitFor({state:'visible'})
    await page.selectOption('#whichPair','1')
    assert.match(await page.locator('#pairinfo').innerText(),/水素結合/)
    await page.locator('#spot').click()
    await page.locator('#bp').waitFor({state:'visible'})
   }
   if(path.endsWith('t4-cycle/index.html')){
    await page.locator('#chapters button').first().waitFor()
    assert.equal(await page.locator('#chapters button').count(),7)
    for(const [key,scene] of [['flu','膜融合'],['adeno','小胞からの脱出']]){
     await page.locator('.films a[href="#'+key+'"]').click()
     await page.locator('h1[data-film="'+key+'"]').waitFor()
     assert.equal(await page.locator('#film').getAttribute('src'),key+'.mp4')
     assert.equal(await page.locator('#film').getAttribute('poster'),key+'.jpg')
     assert.equal(await page.locator('#file').getAttribute('href'),key+'.mp4')
     assert.equal(await page.locator('#back').getAttribute('href'),'../virus-structure/#'+key)
     assert.deepEqual(await page.locator('#chapters button').evaluateAll(bs=>bs.map(b=>Number(b.dataset.at))),[0,4,10,17,24,31,40,49,56])
     assert.ok((await page.locator('#chapters [data-at="17"]').innerText()).includes(scene))
     assert.equal(await page.locator('[data-notes]:visible').getAttribute('data-notes'),key)
     await page.setViewportSize({width:320,height:760})
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),key+' movie mobile overflow')
     await page.setViewportSize({width:1280,height:850})
    }
    await page.locator('.films a[href="#t4"]').click()
    await page.locator('h1[data-film="t4"]').waitFor()
    assert.equal(await page.locator('#film').getAttribute('src'),'cycle.mp4')
    assert.equal(await page.locator('#chapters button').count(),7)
   }
   })
  }
  assert.deepEqual(errors,[])
  console.log('PASS migration:',pages.length,'pages;',files.length,'file responses; SEO, images and selected controls')
 }finally{await browser.close();await api.dispose()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
