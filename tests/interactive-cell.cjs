const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')

// Exercise the main route in addition to the supplemental teaching materials.
module.exports=async function interactiveCell(browser,entry,prefix){
  const errors=[]
  const open=async opts=>{
    const page=await browser.newPage(opts)
    page.on('pageerror',e=>errors.push(e.message))
    return page
  }
  const page=await open({viewport:{width:1440,height:950}})
  if(process.env.ATLAS_URL){
    // Pages and this check start on the same push. Wait for this exact revision.
    const resources=['cell.html','cell-lab.html','cell.js','cell-extra.js','cell-atlas/main.js','cell-atlas/data.js','cell-atlas/art.js','cell-atlas/cell-illustrations.js','cell-atlas/style.css','cell-atlas/mark.svg',...['five-cells','yeast','arch','yeast-detail','arch-detail','cutaways','plate-kit','appendages','assemblies','boundaries','compartments','endoplasmic'].map(name=>'cell-atlas/'+name+'.js')]
    resources.push('cell-atlas/animal.js','cell-atlas/animal-plates.js','cell-atlas/plant.js','cell-atlas/plant-plates.js','cell-atlas/yeast-render.js','cell-atlas/yeast-plates.js','cell-atlas/observe.js','cell-atlas/microbe.js','cell-atlas/microbe-plates.js')
    let missing=resources
    for(let i=0;i<18&&missing.length;i++){
      const checks=await Promise.all(resources.map(async f=>{
        const url=new URL(f,entry)
        url.searchParams.set('check',Date.now())
        const res=await page.request.get(url.href,{timeout:10000,failOnStatusCode:false}).catch(()=>null)
        return !!res && res.ok() && (await res.text()).trim()===fs.readFileSync(path.join(__dirname,'../simulations',f),'utf8').trim()
      }))
      missing=resources.filter((_,k)=>!checks[k])
      if(missing.length)await new Promise(r=>setTimeout(r,10000))
    }
    assert.deepEqual(missing,[],'Published atlas must match the files in this revision')
  }
  const take=(p,name)=>p.screenshot({path:'screenshots/'+prefix+'interactive-'+name+'.png',fullPage:true})
  const button=(p,name)=>p.getByRole('button',{name,exact:true})
  const platePath=(type,id)=>{
    const microbe=type==='bacteria'||type==='arch'
    const folder=microbe?'microbe-v1':type+'-v1'
    const stem=microbe&&['rib','cyto'].includes(id)?type+'-'+id:id
    return '/cell-atlas/assets/'+folder+'/'+stem+'.webp'
  }
  const approvedWhole=async type=>{
    const model=page.locator('#art svg.cell-illustration[data-cell="'+type+'"]')
    assert.equal(await model.count(),1,'The atlas uses the approved '+type+' whole-cell illustration')
    const source=await model.locator(':scope > image').getAttribute('href')
    assert.ok(new URL(source,page.url()).pathname.endsWith(platePath(type,type)),'Approved source image for '+type)
    const dimensions=await page.evaluate(async href=>{
      const image=new Image();image.src=href;await image.decode()
      return [image.naturalWidth,image.naturalHeight]
    },source)
    assert.deepEqual(dimensions,[2400,1800],'The complete source image loads')
  }
  await page.goto(entry)
  await page.getByRole('heading',{name:'見える細胞図鑑',exact:true}).waitFor()
  assert.equal(await page.locator('#labels button').count(),10)
  await approvedWhole('animal')
  await take(page,'animal')
  await button(page,'拡大').click()
  assert.equal(await page.locator('#percent').innerText(),'125%')
  await button(page,'倍率と位置をリセット').click()
  await page.getByRole('switch').click()
  assert.ok(await page.locator('#labels').isHidden())
  // Direct drawing hits with labels off, marker hits with labels on.
  await page.locator('#art [data-spot="nucleolus"]').click()
  assert.equal(await page.locator('#reading h3').innerText(),'核小体')
  await button(page,'核小体を単独で見る').click()
  const core=page.locator('dialog[open].core-alone img')
  assert.ok((await core.getAttribute('src')).endsWith('/animal-v1/core.webp'))
  await core.evaluate(img=>img.decode())
  await button(page,'核の中で位置を見る').click()
  await core.waitFor({state:'detached'})
  await button(page,'細胞全体に戻る').click()
  await button(page,'動物').waitFor()
  await page.getByRole('switch').click()
  await page.locator('#leaders [data-key="nucleolus"] circle:last-child').click()
  assert.equal(await page.locator('#reading h3').innerText(),'核小体')
  await button(page,'細胞全体に戻る').click()
  await button(page,'動物').waitFor()
  const checkAnchors=async(type,count)=>{
    await page.locator('#canvas').scrollIntoViewIfNeeded()
    const targets=await page.locator('#leaders .anchor').evaluateAll(anchors=>anchors.map(circle=>{
      const {x,y,width,height}=circle.getBoundingClientRect()
      const region=document.elementsFromPoint(x+width/2,y+height/2)
        .find(el=>el.closest('#art [data-spot]'))?.closest('[data-spot]')
      return [circle.parentNode.dataset.key,region?.dataset.spot]
    }))
    assert.equal(targets.length,count)
    for(const [key,actual] of targets)assert.equal(actual,key,type+' hotspot '+key)
  }
  const seen=new Set()
  const plantParts={
    wall:['fiber','middle','bridge','matrix'],
    chl:['outer','inner','granum','thylakoid','lamella','stroma'],
    vac:['tonoplast','sap']
  }
  let total=0,plantTotal=0,bacteriaTotal=0
  for(const [cell,count,type] of [['動物',10,'animal'],['植物',11,'plant'],['細菌',8,'bacteria']]){
    await button(page,cell).click()
    await approvedWhole(type)
    const keys=await page.locator('#labels button').evaluateAll(els=>els.map(el=>el.dataset.key))
    assert.equal(keys.length,count)
    if(cell==='植物')await take(page,'plant')
    if(type==='bacteria')await checkAnchors(type,count)
    for(const name of keys){
      await page.locator('#labels button[data-key="'+name+'"]').click()
      await page.locator('#reading h3').waitFor()
      const title=name==='nucleolus'?'nuc':name==='plasmid'?'dna':name
      if(type==='plant'&&name==='nucleolus'){
        assert.equal(await page.locator('#reading h3').innerText(),'核小体')
        await button(page,'核小体を単独で見る').click()
        assert.ok((await core.getAttribute('src')).endsWith('/plant-v1/core.webp'))
        await core.evaluate(img=>img.decode())
        await button(page,'核の中で位置を見る').click()
        await core.waitFor({state:'detached'})
      }
      if(type==='bacteria'&&name==='plasmid'){
        assert.equal(new URL(page.url()).hash,'#bacteria/dna/extra')
        assert.equal(await page.locator('#reading h3').innerText(),'プラスミド')
        await button(page,'プラスミドを単独で見る').click()
        const solo=page.locator('.plasmid-alone[open] img')
        assert.ok((await solo.getAttribute('src')).endsWith(platePath(type,name)))
        await solo.evaluate(img=>img.decode())
        await button(page,'染色体DNAと見比べる').click()
        await solo.waitFor({state:'detached'})
        assert.equal(new URL(page.url()).hash,'#bacteria/dna/extra')
      }
      // Shared names still have a different image and set of regions for each cell.
      const first=!seen.has(title)
      if(type==='bacteria' ? name!=='plasmid' : first||(type==='plant'&&name!=='nucleolus')){
        seen.add(title)
        const choices=page.locator('#labels button')
        const n=await choices.count()
        assert.ok(n>=2)
        if(type==='plant'&&plantParts[name]){
          assert.deepEqual(await choices.evaluateAll(els=>els.map(el=>el.dataset.key)),plantParts[name])
        }
        const plate=page.locator('#art svg.renderPlate image')
        assert.ok((await plate.getAttribute('href')).endsWith(platePath(type,title)))
        await plate.evaluate(async el=>{
          const img=new Image()
          img.src=el.getAttribute('href')
          await img.decode()
        })
        if(title==='rer'||title==='ser'){
          await page.locator('#labels button[data-key="envelope"]').click()
          assert.equal(await page.locator('#reading h3').innerText(),'核膜とのつながり')
          assert.equal(new URL(page.url()).hash,'#'+type+'/'+title+'/envelope')
          assert.ok((await page.locator('#studyLinks a').last().getAttribute('href')).endsWith('#nucleus-envelope'))
        }
        for(let j=0;j<n;j++){
          const part=choices.nth(j)
          await part.click()
          assert.equal(await part.getAttribute('aria-pressed'),'true')
          assert.equal(await page.locator('#reading h3').innerText(),(await part.innerText()).trim())
          assert.ok((await page.locator('#reading p').innerText()).length>10)
          if(first)total++
          if(type==='plant')plantTotal++
          if(type==='bacteria')bacteriaTotal++
        }
        if(name==='mito'||name==='chl')await take(page,first?name:type+'-'+name)
      }
      await button(page,'細胞全体に戻る').click()
      await button(page,cell).waitFor()
      assert.equal(await button(page,cell).getAttribute('aria-pressed'),'true')
    }
  }
  assert.equal(seen.size,17)
  assert.equal(total,64) // 39 animal parts, 12 additional plant parts and 13 bacterial parts
  assert.equal(bacteriaTotal,21)
  assert.equal(plantTotal,45) // All ten plant detail plates, including shared organelle names
  const order=['animal','yeast','plant','bacteria','arch']
  const checkTabs=async p=>{
    const tabs=await p.locator('.tabs button').evaluateAll(els=>els.map(el=>[el.dataset.cell,el.textContent,el.getBoundingClientRect().top,el.getBoundingClientRect().left]))
    assert.deepEqual(tabs.map(t=>t[0]),order)
    assert.deepEqual(tabs.map(t=>t[1]),['動物','酵母','植物','細菌','アーキア（古細菌）'])
    assert.ok(tabs.every((t,i)=>Math.abs(t[2]-tabs[0][2])<2&&(!i||t[3]>tabs[i-1][3])))
  }
  await checkTabs(page)
  let added=0,yeastParts=0
  for(const [type,count] of [['yeast',10],['arch',5]]){
    await page.locator('.tabs [data-cell="'+type+'"]').click()
    assert.equal(await page.locator('a[href*="study=1"]').count(),0)
    assert.equal(await page.locator('button#studyView').innerText(),'詳しい解説')
    const before=page.url()
    await page.locator('#studyView').click()
    await page.locator('dialog#studyNotes[open]').waitFor()
    assert.equal(page.url(),before)
    await page.keyboard.press('Escape')
    await page.locator('#studyNotes').waitFor({state:'hidden'})
    assert.equal(new URL(await page.locator('#microPhoto').getAttribute('href'),page.url()).hash,'#'+type+'/photos')
    assert.equal(new URL(page.url()).pathname,new URL(entry).pathname)
    assert.equal(await page.locator('#cellMotionLink').getAttribute('href'),'cell-3d/#'+type)
    assert.ok(await page.locator('#art svg.cell-illustration[data-cell="'+type+'"]').isVisible())
    await approvedWhole(type)
    await checkAnchors(type,count)
    const keys=await page.locator('#labels button').evaluateAll(els=>els.map(el=>el.dataset.key))
    assert.equal(keys.length,count)
    await take(page,type)
    for(const key of keys){
      assert.ok(await page.locator('#art [data-spot="'+key+'"]').count())
      await page.locator('#labels [data-key="'+key+'"]').click()
      assert.equal(new URL(page.url()).hash,'#'+type+'/'+key)
      const parts=page.locator('#labels button'),n=await parts.count()
      const image=page.locator('#art svg.renderPlate image')
      const detailURL=new URL(await image.getAttribute('href'),page.url())
      assert.ok(detailURL.pathname.endsWith(platePath(type,key)), 'Approved detail image for '+type+'/'+key)
      await image.evaluate(async el=>{
        const img=new Image()
        img.src=el.getAttribute('href')
        await img.decode()
        if(img.naturalWidth<1200)throw Error('Low-resolution detail')
      })
      if(type==='yeast')yeastParts+=n
      assert.ok(n>=2)
      for(let j=0;j<n;j++){
        const part=parts.nth(j)
        await part.click()
        assert.equal(await part.getAttribute('aria-pressed'),'true')
        assert.equal(await page.locator('#reading h3').innerText(),(await part.innerText()).trim())
        assert.ok((await page.locator('#reading p').innerText()).length>10)
        if(type==='yeast'){
          assert.ok(await page.locator('#studyLinks a').count())
          if(key==='nuc'&&await part.getAttribute('data-key')==='core'){
            await page.locator('.inspect-core').click()
            const solo=page.locator('.core-alone[open] img')
            assert.ok((await solo.getAttribute('src')).endsWith('/yeast-v1/core.webp'))
            await solo.evaluate(el=>el.decode())
            await page.locator('.return-nuc').click()
          }
        }
        added++
      }
      await button(page,'細胞全体に戻る').click()
      await page.locator('.tabs [data-cell="'+type+'"][aria-pressed=true]').waitFor()
    }
  }
  assert.equal(yeastParts,41)
  assert.equal(added-yeastParts,18)
  await button(page,'関連教材').click()
  await page.locator('#more').getByRole('link',{name:'酵母',exact:true}).click()
  await page.locator('.tabs [data-cell="yeast"][aria-pressed=true]').waitFor()
  await page.locator('#microPhoto').click()
  await page.waitForURL('**/cell-lab.html#yeast/photos')
  await page.locator('#work svg.cell-illustration[data-cell="yeast"]').waitFor()
  const comparisonPlate=page.locator('#work svg[data-cell="yeast"] image')
  assert.ok((await comparisonPlate.getAttribute('href')).endsWith('/yeast-v1/yeast.webp'))
  await comparisonPlate.evaluate(async el=>{
    const img=new Image()
    img.src=el.getAttribute('href')
    await img.decode()
  })
  assert.ok(await page.locator('#work textarea').isVisible())
  await page.locator('#main-atlas').click()
  await page.locator('.tabs [data-cell="yeast"][aria-pressed=true]').waitFor()
  await page.goto(new URL('#plant/pd',entry).href)
  await page.waitForURL('**/cell-lab.html#plant/pd')
  await page.locator('#detailTitle').waitFor()
  assert.match(await page.locator('#detailTitle').innerText(),/原形質連絡/)
  await page.locator('#work img[src*="pd.webp"],#work image[href*="pd.webp"]').first().waitFor()
  const phone=await open({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  await phone.goto(entry)
  await button(phone,'植物').tap()
  await phone.locator('#marks [data-key="chl"]').tap()
  await phone.locator('#marks [data-key="granum"]').tap()
  assert.equal(await phone.locator('#reading h3').innerText(),'グラナ')
  assert.ok(await phone.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth))
  await take(phone,'mobile-chloroplast')
  await phone.goto(entry)
  for(const width of [320,375,390,412,768]){
    await phone.setViewportSize({width,height:844})
    await checkTabs(phone)
    assert.ok(await phone.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.tabs [data-cell]')].every(b=>b.scrollWidth<=b.clientWidth+1)))
  }
  await phone.setViewportSize({width:390,height:844})
  await button(phone,'細菌').tap()
  await take(phone,'mobile-bacteria')
  for(const k of ['pg','pili','mem','plasmid','flag','rib','dna','cyto']){
    await phone.locator('#marks [data-key="'+k+'"]').tap()
    await phone.locator('#reading h3').waitFor()
    if(k==='plasmid')assert.equal(await phone.locator('#reading h3').innerText(),'プラスミド')
    await button(phone,'細胞全体に戻る').tap()
    await button(phone,'細菌').waitFor()
  }
  for(const type of ['yeast','arch']){
    await phone.locator('.tabs [data-cell="'+type+'"]').tap()
    await take(phone,'mobile-'+type)
    const keys=await phone.locator('#marks .pin').evaluateAll(els=>els.map(el=>el.dataset.key))
    assert.equal(keys.length,type==='yeast'?10:5)
    for (const k of keys){
      await phone.locator('#marks [data-key="'+k+'"]').tap()
      await phone.locator('#reading h3').waitFor()
      assert.equal(new URL(phone.url()).hash,'#'+type+'/'+k)
      assert.ok(await phone.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
      await button(phone,'細胞全体に戻る').tap()
      await phone.locator('.tabs [data-cell="'+type+'"]').waitFor()
    }
  }
  await phone.close()
  await page.close()
  assert.deepEqual(errors,[])
  console.log('PASS INTERACTIVE: ordered tabs for 5 cells, 44 entry points, '+added+' additional selections, phone touches, supplemental links')
}
