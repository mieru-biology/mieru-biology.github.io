// node tests/atp-model.cjs runs the deterministic checks with no browser dependencies.
// The migration test also calls verifyATPPage in a reduced-motion Playwright page.
const assert=require('node:assert/strict')
const Motor=require('../simulations/atp-synthesis/engine.js')
function verifyModel(){
 for(const [kind,n] of [['mito',8],['chl',14]]){
  const m=new Motor(kind)
  assert.equal(m.n,n)
  assert.equal(m.atp,0)
  const tick=seconds=>{for(let i=0;i<Math.round(seconds*60);i++)m.advance(1/60)}
  assert.equal(m.config.low,kind==='mito'?'マトリックス':'ストロマ')
  // Follow one binding site from the high side past the far side to the exit.
  assert.equal(m.site(0).angle,m.entry)
  assert.equal(m.site(0).bound,true)
  m.turns=.125/n
  assert.ok(m.site(0).angle<m.entry)
  m.turns=1-1/n
  assert.equal(m.site(0).bound,false)
  assert.ok(Math.abs(m.site(0).angle+2*Math.PI-m.exit)<1e-8)
  for(let i=0;i<=3*n;i++){
   m.turns=i/(3*n)
   const phases=[0,1,2].map(j=>m.beta(j))
   assert.deepEqual(phases.slice().sort(),[0,1,2])
   assert.equal(m.atp,Math.floor(i/n))
   assert.equal(m.protons,Math.floor(i/3))
   assert.equal(phases[0],Math.floor(i/n)%3)
   assert.equal(Array.from({length:n},(_,j)=>m.site(j)).filter(s=>s.bound).length,n-1)
  }
  assert.equal(m.atp,3)
  assert.equal(m.protons,n)
  m.reset()
  m.setGradient(0);tick(5);assert.equal(m.turns,0)
  m.setGradient(1);const slow=m.rate
  m.setGradient(3);assert.ok(m.rate>slow)
  m.substrate=false;tick(2);assert.equal(m.turns,0)
  m.substrate=true;tick(5);assert.ok(m.turns>1)
  const before=m.turns
  m.enabled=false;assert.equal(m.drive,0)
  tick(1);assert.ok(m.turns>before && m.gradient>0 && m.gradient<3)
  tick(20);assert.equal(m.gradient,0)
  const stop=m.turns;tick(3);assert.equal(m.turns,stop)
  m.enabled=true;tick(1);assert.ok(m.gradient>0&&m.gradient<3&&m.turns>stop)
  tick(8);assert.equal(m.gradient,3)
 }
 console.log('PASS ATP model: rotation, c-ring occupancy, synthesis and gradient decay/recovery')
}
async function verifyATPPage(page){
 verifyModel()
 const el=id=>page.locator('#'+id)
 const read=id=>el(id).innerText()
 const click=id=>el(id).click()
 const view=key=>page.locator('[data-view="'+key+'"]').click()
 assert.equal(await el('model').count(),1)
 assert.equal(await read('ringN'),'8 H⁺')
 assert.equal(await el('sites').locator('.site').count(),3)
 assert.equal(await read('play'),'再生')
 await page.getByRole('button',{name:'葉緑体',exact:true}).click()
 assert.equal(await read('ringN'),'14 H⁺')
 assert.equal(await read('lowName'),'ストロマ')
 assert.equal(await read('source'),'光の照射')
 await el('gradient').fill('0')
 await click('play')
 assert.equal(await read('rate'),'0.00')
 await el('gradient').fill('3')
 await page.waitForFunction(()=>Number(document.querySelector('#atp').textContent)>0,{},{timeout:15000})
 await el('supply').uncheck()
 await page.waitForFunction(()=>Number(document.querySelector('#delta').textContent)<3)
 assert.ok(await el('gradient').isDisabled())
 await el('supply').check()
 await click('play')
 const count=await read('atp')
 const pausedRate=await read('rate')
 assert.ok(Number(pausedRate)>0)
 assert.equal(await read('measurementState'),'計測を一時停止中')
 await page.locator('mieru-controls').getByRole('button',{name:'共有',exact:true}).click()
 await page.locator('mieru-controls canvas').waitFor()
 const link=new URL(await page.getByLabel('この場面のリンク').inputValue())
 assert.equal(link.pathname,new URL(page.url()).pathname)
 assert.ok(link.searchParams.has('mb'))
 await page.locator('mieru-controls').getByRole('button',{name:'閉じる'}).click()
 assert.equal(await read('rate'),pausedRate)
 for(const width of [1280,390,320]){
  await page.setViewportSize({width,height:850})
  for(const k of ['chain','motor','channel','chem']){
   await view(k)
   const c=el(k==='motor'?'model':k)
   await c.waitFor({state:'visible'})
   const drawn=await c.evaluate(canvas=>{
    const {width:w,height:h}=canvas
    const pixels=canvas.getContext('2d').getImageData(0,0,w,h).data
    let count=0
    for(let i=0;i<pixels.length;i+=40)if(pixels[i+3]>80&&pixels[i+1]<205)count++
    return count>70
   })
   assert.ok(drawn,'ATP missing image '+k+' @ '+width)
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'ATP mobile overflow '+k+' @ '+width)
  }
 }
 assert.equal(await read('atp'),count)
 await view('motor')
 await click('topView')
 await el('cut').check()
 await click('focus')
 await click('resetView')
 await el('model').press('ArrowLeft')
 await el('substrate').uncheck()
 await click('reset')
 assert.equal(await read('atp'),'0')
 await click('play')
 assert.equal(await read('rate'),'0.00')
 await page.setViewportSize({width:1280,height:850})
 console.log('PASS ATP page: all four views, pause, supply, substrate and 320/390/1280px layouts')
}
if(require.main===module)verifyModel()
module.exports=verifyATPPage
