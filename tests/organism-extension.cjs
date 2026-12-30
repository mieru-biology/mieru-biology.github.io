const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const root=process.env.SITE_URL||'http://127.0.0.1:8765/after/';
const prefix=process.env.SITE_URL?'public-':'review-';
(async()=>{fs.mkdirSync('screenshots',{recursive:true});const browser=await chromium.launch(),errors=[];
const p=await browser.newPage({viewport:{width:1440,height:1040}}),m=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
for(const page of [p,m])page.on('pageerror',e=>errors.push(e.message));
const checkMotionPlate=async(page,art,asset,plate)=>{
 const name='new-art/blender/'+asset+'-motion.svg';
 const response=await page.request.get(new URL(name+(asset==='amo'?'?v=canvas2':'?v=blender1'),page.url()).href);
 assert.ok(response.ok(),name);
 assert.equal((await response.text()).trim(),fs.readFileSync(require('node:path').join(__dirname,'../simulations',name),'utf8').trim());
 assert.equal(await art.getAttribute('viewBox'),'0 0 724 724');
 await art.locator(plate).evaluate(async el=>{
  const image=new Image();image.src=el.href.baseVal;await image.decode();
  if(!image.naturalWidth||!image.naturalHeight)throw Error('Empty observation plate');
 });
};
const ready=async(page)=>{
 const animated=await page.locator('#para-motion-toggle').count();
 if(animated){
  const art=page.locator('#figure .para-motion-art');await art.waitFor();
  await checkMotionPlate(page,art,'para','image[data-para-plate]');
  assert.equal(await art.locator('[data-para-reservoir]').count(),2);
  assert.ok(await art.locator('[data-para-oral]').count()>0);
  assert.ok(await art.locator('[data-para-cilium]:not([data-para-oral])').count()>=100);return;
 }
 if(await page.locator('#protist-motion-toggle').count()){
  const art=page.locator('#figure .protist-motion-art');await art.waitFor();
  const kind=await art.getAttribute('data-motion-kind');assert.ok(['amo','chl','eugl','vol','volCell'].includes(kind));
  await checkMotionPlate(page,art,kind==='chl'?'chlProto':kind==='vol'?'vol-swim':kind,'image');
  if(kind==='amo'){
   assert.equal(await art.locator('[data-amo-outline][data-amo-body]').count(),1);
   const canvas=page.locator('#figure > canvas.amo-surface');
   await canvas.waitFor();
   assert.ok(await canvas.evaluate(el=>{
    const data=el.getContext('2d').getImageData(0,0,el.width,el.height).data;
    let tissue=0;
    for(let i=0;i<data.length;i+=4)if(data[i+1]>data[i]+12&&data[i+2]>data[i]+9)tissue++;
    return tissue>el.width*el.height*.15;
   }),'The visible cytoplasm surrounds the organelles during playback');
  }else if(kind==='eugl'){
   assert.equal(await art.locator('path[data-eugl-flagellum]').count(),1);
  }else if(kind==='vol'||kind==='volCell'){
   const count=await art.locator('path[data-vol-flagellum]').count();
   if(kind==='vol'){
    assert.equal(count,110);
    const surface=page.locator('#figure > canvas.vol-surface');
    await surface.waitFor();
    assert.ok(await surface.evaluate(el=>{
     const c=el.getContext('2d');
     const rgba=c.getImageData(0,0,el.width,el.height).data;
     let green=0;
     for(let i=0;i<rgba.length;i+=32)if(rgba[i+1]-rgba[i]>20)green++;
     return green>el.width*el.height*.2/8;
    }),'The rotating colony is visible on the observation plate');
   }
   else assert.equal(count,2);
  }else{
   for(const side of ['left','right'])assert.equal(await art.locator('[data-chl-flagellum="'+side+'"]').count(),2);
  }
  return;
 }
 const image=page.locator('#figure svg image');await image.waitFor();const href=await image.getAttribute('href');const res=await page.request.get(new URL(href,page.url()).href);assert.ok(res.ok(),href);if(href.startsWith('new-art/')){const name=href.split('?')[0];const path=require('node:path').join(__dirname,'../simulations',name);assert.equal((await res.text()).trim(),fs.readFileSync(path,'utf8').trim(),href+' actual SVG mismatch');}const loaded=await image.evaluate(async e=>{let im=new Image;im.src=e.href.baseVal;await im.decode();return im.naturalWidth});assert.ok(loaded>0)
};
const shot=async(page,name)=>{await ready(page);await page.screenshot({path:'screenshots/'+prefix+name+'.png',fullPage:true})};
await p.goto(root+'index.html');await p.getByRole('heading',{name:'見える原生生物',exact:true}).waitFor();assert.equal(await p.getByRole('heading',{name:'見える生物・構造描画問題集',exact:true}).count(),0);await p.locator('article').filter({has:p.getByRole('heading',{name:'見える原生生物',exact:true})}).getByRole('link',{name:'原生生物図鑑を開く →',exact:true}).click();await p.waitForURL('**/protists.html*');
let stageCount=0,partCount=0;
for(const page of [p,m]){
 await page.goto(root+'simulations/protists.html');await ready(page);assert.equal(await page.locator('#species button').count(),7);
 const species=await page.evaluate(()=>Object.entries(PROTISTS).map(([k,v])=>[k,v.stages.length]));
 for(const [id,n] of species){await page.locator('[data-species="'+id+'"]').click();for(let j=0;j<n;j++){if(n>1)await page.locator('[data-stage="'+j+'"]').click();await ready(page);const partNum=await page.locator('#partList button').count();assert.ok(partNum>=2);for(let k=0;k<partNum;k++){await page.locator('#part-'+k).click();assert.equal(await page.locator('[data-part="'+k+'"]').getAttribute('aria-pressed'),'true');assert.ok((await page.locator('#partInfo p').innerText()).length>8);if(page===p)partCount++}
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));if(page===p){stageCount++;if(j===0||id==='dic'||id==='sap'||id==='vol')await shot(page,'protist-'+id+'-'+j)}}
 }
 await page.locator('[data-species="para"]').click();await page.locator('[data-part="0"] .disc').click();assert.match(await page.locator('#partInfo h3').innerText(),/繊毛/);await page.getByRole('button',{name:'＋',exact:true}).click();assert.equal(await page.locator('#zoomValue').innerText(),'125%');await page.locator('#tools').getByRole('button',{name:'全体表示',exact:true}).click();await page.getByRole('button',{name:'名称を隠す',exact:true}).click();assert.match(await page.locator('#partInfo h3').innerText(),/非表示/);await page.getByRole('button',{name:'名称を表示',exact:true}).click();
 await page.locator('[data-species="vol"]').click();await page.getByRole('button',{name:'構成細胞を詳しく観察 →'}).click();assert.equal(await page.locator('[data-stage="1"]').getAttribute('aria-pressed'),'true');await page.goBack();assert.equal(await page.locator('[data-stage="0"]').getAttribute('aria-pressed'),'true');if(page===m)await shot(page,'protist-mobile');
 await page.goto(root+'simulations/cell.html');
 await page.getByRole('button',{name:'関連教材'}).click();
 assert.equal(await page.locator('#more [data-mode]').count(),0)
 await page.locator('#more').getByRole('link',{name:'アーキア（古細菌）'}).click()
 await page.locator('.tabs [data-cell="arch"][aria-pressed=true]').waitFor()
 // Use the same illustrations and structure controls on both screen sizes.
 const choose=async key=>{
  const hit=page.locator((page===m?'#marks ':'#labels ')+'[data-key="'+key+'"]')
  if(page===m)await hit.tap()
  else await hit.click()
 }
 const back=async type=>{
  await page.locator('#back').click()
  await page.locator('.tabs [data-cell="'+type+'"][aria-pressed=true]').waitFor()
 }
 const capture=async name=>page.screenshot({path:'screenshots/'+prefix+name+(page===m?'-mobile':'')+'.png',fullPage:true})
 assert.equal(await page.locator('.atlas-whole,#modes,#cells,#compareGrid').count(),0)
 await page.locator('#art svg.cell-illustration[data-cell="arch"] [data-spot="archDNA"]').waitFor()
 await capture('arch-whole')
 await choose('archMem')
 assert.match(await page.locator('#heading h1').innerText(),/アーキア/)
 for(const [key,label] of [['ether','エーテル結合'],['ester','エステル結合']]){
  await choose(key)
  assert.equal(await page.locator('#reading h3').innerText(),label)
  assert.equal(await page.locator('#labels [data-key="'+key+'"]').getAttribute('aria-pressed'),'true')
 }
 await capture('arch-membrane')
 await back('arch')
 await choose('archDNA')
 assert.match(await page.locator('#heading h1').innerText(),/核様体/)
 await back('arch')
 await page.locator('.tabs [data-cell="yeast"]').click()
 const yi=page.locator('#art svg.renderPlate[data-cell="yeast"] > image')
 const href=await yi.getAttribute('href')
 assert.ok(new URL(href,page.url()).pathname.endsWith('/cell-atlas/assets/yeast-v1/yeast.webp'))
 assert.deepEqual(await yi.evaluate(async el=>{
  const image=new Image()
  image.src=el.href.baseVal
  await image.decode()
  return [image.naturalWidth,image.naturalHeight]
 }),[2400,1800])
 await capture('yeast-whole')
 for(const [part,title] of [['nuc',/核/],['vac',/液胞/],['yeastGol',/ゴルジ体/],['mito',/ミトコンドリア/],['yeastER',/小胞体/]]){
  await choose(part)
  assert.match(await page.locator('#heading h1').innerText(),title)
  const detail=page.locator('#art svg.renderPlate image')
  assert.equal(await detail.count(),1)
  assert.ok(new URL(await detail.getAttribute('href'),page.url()).pathname.endsWith('/cell-atlas/assets/yeast-v1/'+part+'.webp'))
  await detail.evaluate(async el=>{
   const img=new Image()
   img.src=el.href.baseVal
   await img.decode()
  })
  if(part==='yeastGol')assert.match(await page.locator('#heading .intro').innerText(),/散らば|分散/)
  await back('yeast')
 }
 const initial=(await yi.boundingBox()).width
 for(let z=0;z<6;z++)await page.locator('#in').click()
 assert.equal(await page.locator('#percent').innerText(),'300%')
 assert.ok((await yi.boundingBox()).width>2.9*initial)
 await capture('yeast-300')
 await page.locator('#reset').click()
 await choose('bud')
 await choose('daughter')
 assert.match(await page.locator('#reading p').innerText(),/娘細胞/)
 await capture('yeast-budding')
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2))
 await back('yeast')
}

for(const page of [p,m]){
 for(const [id,expected,scale] of [['arch','Haloferax volcanii','10 µm'],['yeast','Saccharomyces cerevisiae','900倍']]){
  await page.goto(root+'simulations/cell.html#'+id+'/photos');
  await page.waitForURL('**/cell-lab.html#'+id+'/photos')
  const plate=page.locator('#work svg.cell-illustration[data-cell="'+id+'"]')
  await plate.waitFor()
  const diagram=plate.locator(':scope > image')
  assert.equal(await diagram.count(),1)
  const src=await diagram.getAttribute('href')
  const folder=id==='arch'?'microbe-v1':'yeast-v1'
  assert.ok(new URL(src,page.url()).pathname.endsWith('/cell-atlas/assets/'+folder+'/'+id+'.webp'))
  assert.deepEqual(await diagram.evaluate(async el=>{
   const image=new Image()
   image.src=el.href.baseVal
   await image.decode()
   return [image.naturalWidth,image.naturalHeight]
  }),[2400,1800])
  assert.equal(await page.locator('#work .atlas-whole,#work .ai-diagram').count(),0)
  const img=page.locator('#micrograph');
  await img.waitFor();
  await img.evaluate(async e=>{await e.decode();if(!e.naturalWidth)throw new Error('Microscopy image failed to load')});
  assert.ok((await page.locator('#work').innerText()).includes(expected));
  assert.ok((await page.locator('#work').innerText()).includes(scale));
  assert.ok(await page.locator('#work a').count()>=2);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await page.screenshot({path:'screenshots/'+prefix+id+'-photo-'+(page===p?'desktop':'mobile')+'.png',fullPage:true});
 }
 await page.goto(root+'simulations/cell.html#plant');
 const link=page.getByRole('link',{name:'3Dで観察する ― Astra AI（外部サイト）'});
 await link.waitFor();
 assert.equal(await link.getAttribute('href'),'https://app.astra-ai.co/ja-JP/lab/plant-cell-3d');
 assert.equal(await link.getAttribute('target'),'_blank');
 assert.match(await link.getAttribute('rel'),/noopener/);
 await page.screenshot({path:'screenshots/'+prefix+'astra-link-'+(page===p?'desktop':'mobile')+'.png',fullPage:true});
 if(process.env.SITE_URL){
  const popupPromise=page.waitForEvent('popup');await link.click();const popup=await popupPromise;
  await popup.waitForLoadState('domcontentloaded');
  assert.equal(new URL(popup.url()).hostname,'app.astra-ai.co');
  assert.match(new URL(popup.url()).pathname,/plant-cell-3d/);
  assert.match(page.url(),/#plant/);
  await popup.screenshot({path:'screenshots/'+prefix+'astra-destination-'+(page===p?'desktop':'mobile')+'.png'});
  await popup.close();
 }
}
assert.deepEqual(errors,[]);console.log('PASS EXTENSION: '+stageCount+' protist stages / '+partCount+' subparts; desktop and mobile; dashboard removed; direct detail routes; ether/ester; budding and Golgi; library card.');await browser.close()})().catch(e=>{console.error(e);process.exit(1)});

