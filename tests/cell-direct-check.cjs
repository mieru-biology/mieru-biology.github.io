// Legacy bookmarks must land on the same interactive atlas as new links.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const primaryURL=process.env.ATLAS_URL||'http://127.0.0.1:8765/after/simulations/cell.html'
const prefix=process.env.ATLAS_URL?'public-':'review-'
const structures={
 arch:['archLayer','archMem','cyto','archDNA','rib'],
 yeast:['yeastWall','mem','cyto','nuc','mito','vac','yeastER','yeastGol','rib','bud']
}

async function check(){
 fs.mkdirSync('screenshots',{recursive:true})
 const browser=await chromium.launch({headless:true})
 try{
  await require('./lesson-art.cjs')(browser,primaryURL,prefix)
  await require('./size.cjs')(browser,primaryURL,prefix)
  await require('./interactive-cell.cjs')(browser,primaryURL,prefix)

  const p=await browser.newPage({viewport:{width:1440,height:1050}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',request=>{
   const path=new URL(request.url()).pathname
   if(/\/(ai-images|new-art)\//.test(path))errors.push('Unexpected legacy illustration '+path)
  })
  const verifyRoute=async(suffix,hash)=>{
   await p.goto(new URL('cell-lab.html'+suffix,primaryURL).href)
   const expected=new URL(primaryURL)
   await p.waitForURL(u=>u.origin===expected.origin&&u.pathname===expected.pathname&&u.hash==='#'+hash)
   assert.equal(new URL(p.url()).searchParams.has('study'),false)
   assert.equal(await p.locator('link[rel=canonical]').getAttribute('href'),'https://mieru-biology.github.io/simulations/cell.html')
   assert.equal(await p.locator('.atlas-whole,.atlas-detail,a#studyView,#modes,#cells,#compareGrid,[data-mode]').count(),0)
  }
  const whole=async type=>{
   await p.locator('.tabs [data-cell="'+type+'"][aria-pressed=true]').waitFor()
   await p.locator('#art svg.cell-illustration[data-cell="'+type+'"]').waitFor()
  }
  await verifyRoute('','arch')
  await whole('arch')
  for(const type of ['animal','plant','bacteria','arch','yeast']){
   await verifyRoute('?study=1&v=atlas6#'+type,type)
   await whole(type)
  }
  let count=0
  for(const [type,ids] of Object.entries(structures)){
   await verifyRoute('?v=atlas4#'+type,type)
   await whole(type)
   const keys=await p.locator('#labels button').evaluateAll(bs=>bs.map(b=>b.dataset.key))
   assert.deepEqual(keys.sort(),[...ids].sort())
   for(const id of ids){
    const hash=type+'/'+id
    await verifyRoute('?study=1#'+hash,hash)
    await p.locator('body.detail #art svg.model').first().waitFor()
    await p.locator('#reading h3').waitFor()
    assert.ok(await p.locator('#labels button').count()>=2,hash+' has no subparts')
    if(type==='yeast'){
     const image=p.locator('#art svg.renderPlate image')
     assert.equal(await image.count(),1,hash+' needs its own rendered plate')
     const url=new URL(await image.getAttribute('href'),p.url())
     assert.ok(url.pathname.endsWith('/cell-atlas/assets/yeast-v1/'+id+'.webp'),hash+' must load the matching detail')
     await image.evaluate(async el=>{
      const img=new Image()
      img.src=el.href.baseVal
      await img.decode()
      if(img.naturalWidth<1200||img.naturalWidth*3!==img.naturalHeight*4)throw Error('Unexpected plate dimensions')
     })
    }else{
     assert.equal(await p.locator('#art image').count(),0,hash+' must use its current vector diagram')
    }
    await p.locator('#back').click()
    await whole(type)
    count++
   }
  }
  for(const mode of ['compare','size','photos','quiz']){
   await verifyRoute('?study=1#animal/'+mode,'animal')
   await whole('animal')
   assert.ok(!(await p.content()).includes('細胞の比較・発展学習'))
  }
  assert.deepEqual(errors,[])
  console.log('PASS DIRECT: five whole cells, '+count+' legacy detail bookmarks and retired dashboard routes')
 }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
