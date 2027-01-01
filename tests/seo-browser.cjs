// Verify crawlable entry points and responsive unit pages with/without JavaScript.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const root=new URL(process.argv[2]||'http://127.0.0.1:8766/');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader']});
 try{
  const bare=await browser.newPage({javaScriptEnabled:false,viewport:{width:390,height:844}});
  await bare.goto(root.href);
  const cardCount=await bare.locator('#cards .item').count();
  assert.equal(await bare.locator('#cards .item[data-planned]').count(),2);
  assert.equal(await bare.locator('#cards .item:not([data-planned])').count(),56);
  assert.equal(await bare.locator('#cards .item:not([data-planned]) .actions a[href]').count(),98);
  assert.deepEqual(await bare.locator('#cards [data-id="chromatin"] .actions a').evaluateAll(links=>links.map(a=>a.getAttribute('href'))),
   ['simulations/dna-atlas/','teacher-videos.html#dna']);
  for(const id of ["nerve-conduction", "synapse", "gene-regulation", "genetic-recombination", "kidney", "plant-tropisms", "blood-glucose", "eye", "stomata", "flowering", "natural-selection", "population"]){
    assert.equal(await bare.locator('#cards [data-id="'+id+'"] .actions a').getAttribute('href'),'simulations/'+id+'/');
  }
  assert.deepEqual(await bare.locator('#cards [data-id="human-body"] .actions a').evaluateAll(links=>links.map(a=>a.getAttribute('href'))),
   ['simulations/human-body/','simulations/human-body/#cycle','simulations/human-body/#lymph']);
  assert.equal(await bare.locator('#cards [data-id="cell-division"] .actions a').getAttribute('href'),'simulations/cell-division/');
  assert.equal(await bare.locator('#cards [data-id="embryology-lab"] .actions a').getAttribute('href'),'simulations/embryology-lab/');
  assert.equal(await bare.locator('#cards [data-id="dna-replication-basic"] .actions a').getAttribute('href'),'simulations/dna-replication-basic/');
  assert.equal(await bare.locator('#cards [data-id="dna-replication-high"] .actions a').getAttribute('href'),'simulations/dna-replication-high/');
  assert.deepEqual(await bare.locator('#cards [data-id="transcription-translation-basic"] .actions a').evaluateAll(a=>a.map(b=>b.getAttribute('href'))),
   ['simulations/transcription-translation-basic/','simulations/transcription-translation-basic/#video']);
  assert.equal(await bare.locator('#cards [data-id="respiration"] .actions a').getAttribute('href'),'simulations/respiration/');
  assert.equal(await bare.locator('#cards [data-id="fermentation"] .actions a').getAttribute('href'),'simulations/fermentation/');
  assert.equal(await bare.locator('#cards [data-id="transcription-translation-university"] h3').textContent(),'見える転写•翻訳（高校生物）');
  assert.equal(await bare.locator('#cards [data-id="transcription-translation-university"] .actions a').getAttribute('href'),'simulations/transcription-translation-university/');
  assert.equal(await bare.locator('#cards [data-id="photosynthesis"] .actions a').getAttribute('href'),'simulations/photosynthesis/');
  assert.deepEqual(await bare.locator('#cards [data-id="scale"] .actions a').evaluateAll(links=>links.map(a=>a.getAttribute('href'))),
   ['simulations/cell-size-3d/']);
  assert.equal(await bare.locator('#cards [data-id="lipid"] .actions a[href="simulations/membrane/3d.html#videos"]').count(),1);
  assert.deepEqual(await bare.locator('#cards [data-id="adaptive-immunity"] .actions a').evaluateAll(links=>links.map(a=>a.getAttribute('href'))),
   ['simulations/adaptive-immunity/','simulations/adaptive-immunity/#humoral','simulations/adaptive-immunity/#cellular']);
  assert.equal(await bare.locator('#cards [data-id="protein"] a[href="simulations/protein-atlas/folding/"]').count(),1);
  assert.deepEqual(await bare.locator('#cards [data-id="muscle"] .actions a').evaluateAll(links=>links.map(a=>a.getAttribute('href'))),
   ['simulations/muscle/','simulations/muscle/#myofibril','simulations/muscle/#sarcomere']);
  assert.deepEqual(await bare.locator('#cards [data-id="motor-proteins"] .actions a').evaluateAll(links=>links.map(a=>a.getAttribute('href'))),
   ['simulations/motor-proteins/','simulations/motor-proteins/#cell']);
  assert.deepEqual(await bare.locator('#cards [data-id="enzyme-substrate"] .actions a').evaluateAll(links=>links.map(a=>a.getAttribute('href'))),
   ['simulations/enzyme-substrate/','simulations/enzyme-substrate/#lock','simulations/enzyme-substrate/#induced']);
  const enzymeURL='https://mieru-enzyme-kinetics.berutunohkr.chatgpt.site/';
  assert.deepEqual(await bare.locator('#cards [data-id="enzyme"] .actions a').evaluateAll(links=>links.map(a=>a.getAttribute('href'))),
   [enzymeURL,enzymeURL+'#competitive',enzymeURL+'#noncompetitive']);
  assert.equal(await bare.locator('#cards [data-id="osmosis"] .actions a').getAttribute('href'),'simulations/osmosis/');
  assert.deepEqual(await bare.locator('#cards [data-id="vesicle-transport"] .actions a').evaluateAll(links=>links.map(a=>a.getAttribute('href'))),['simulations/vesicle-transport/','simulations/vesicle-transport/#examples']);
  assert.equal(await bare.locator('#cards [data-id="nitrogen-assimilation"] .actions a').getAttribute('href'),'simulations/nitrogen-assimilation/');
  assert.equal(await bare.locator('#cards [data-id="autophagy"] .actions a').getAttribute('href'),'simulations/autophagy/');
  assert.equal(await bare.locator('#cards [data-id="disturbance"] .actions a').getAttribute('href'),'https://mieru-kakuran.berutunohkr.chatgpt.site/');
  assert.equal(await bare.locator('#cards [data-id="keystone-species"] .actions a').getAttribute('href'),'https://mieru-keystone-species.berutunohkr.chatgpt.site/');
  assert.deepEqual(await bare.locator('#cards [data-id="biomagnification"] .actions a').evaluateAll(links=>links.map(a=>a.getAttribute('href'))),
   ['simulations/biomagnification/','simulations/biomagnification/#compare']);
  for(const focus of ['flu','adeno'])assert.equal(await bare.locator('#cards a[href$="#'+focus+'-precise"]').count(),1);
  await bare.getByRole('link',{name:'酵母の出芽と核分裂',exact:true}).click();
  await bare.waitForURL('**/simulations/yeast-budding/');
  assert.ok(await bare.getByText('観察・考察：',{exact:false}).count());
  await bare.goto(new URL('teacher-videos.html#dna',root).href);
  const dnaFiles=await bare.locator('#dna a[download]').evaluateAll(links=>links.map(a=>a.getAttribute('href')).sort());
  assert.deepEqual(dnaFiles,[
   'chromosome-dna-poster','chromosome-to-dna','chromosome','chromatin-fiber','nucleosome-chain',
   'nucleosome','histone-octamer','nucleosome-h1','double-helix','dna-atomic','base-pair-at','base-pair-gc'
  ].map(name=>'assets/teaching/dna/'+name+'.png').sort());
  await bare.goto(new URL('simulations/membrane/3d.html#videos',root).href);
  const films = bare.locator('#videos figure');
  assert.equal(await films.count(),2);
  for (const version of ['basic','carbon']) {
   const src = '../../assets/videos/fluid-mosaic-'+version+'.mp4';
   const film = films.filter({has:bare.locator('video[src="'+src+'"][controls][playsinline][poster][preload="none"]')});
   assert.equal(await film.locator('a[href="'+src+'"]').count(),1);
  }
  await bare.close();
  const p=await browser.newPage({reducedMotion:'reduce',viewport:{width:390,height:844}});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  // Keep the 3D lesson reachable on mobile, including both featured comparisons.
  await p.goto(new URL('simulations/cell-size-3d/',root).href);
  assert.equal(await p.locator('a[href*="cell-size.html"]').count(),0);
  await p.locator('#wait').waitFor({state:'hidden'});
  assert.equal(await p.locator('#target option').count(),24);
  assert.equal(await p.locator('#title').innerText(),'ヒトの赤血球');
  await p.locator('#toEgg').click();
  await p.locator('#inset').waitFor();
  assert.match(await p.locator('#result').innerText(),/60 µm.*100 µm/);
  await p.locator('#inset').click();
  assert.equal(await p.locator('#target').inputValue(),'sperm');
  await p.locator('#toMem').click();
  await p.getByRole('button',{name:'膜まで進む',exact:true}).click();
  assert.equal(await p.locator('#target').inputValue(),'mem');
  await p.getByRole('button',{name:'赤血球と比較',exact:true}).click();
  assert.match(await p.locator('#result').innerText(),/1,000倍/);
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  // A scene QR code printed before the switch to 3D must still select the right specimen.
  const savedSize = Buffer.from(JSON.stringify([1,'cell-size',[Math.log10(200000),'para','red',true,'2',false]])).toString('base64url');
  await p.goto(new URL('simulations/cell-size.html?mb='+savedSize,root).href);
  await p.waitForURL(url=>url.pathname.endsWith('/simulations/cell-size-3d/')&&url.hash.startsWith('#s='));
  await p.locator('#wait').waitFor({state:'hidden'});
  assert.equal(await p.locator('#target').inputValue(),'para');
  assert.equal(await p.locator('#speed').inputValue(),'2');
  assert.equal(await p.locator('#a').inputValue(),'para');
  assert.equal(await p.locator('#b').inputValue(),'red');
  // Shared comparisons and close-ups must return to the paused observation.
  await p.goto(new URL('simulations/adaptive-immunity/',root).href);
  assert.equal(await p.locator('#main').getAttribute('data-mode'),'both');
  assert.equal(await p.locator('#which option').count(),11);
  for(const [route,side,kind] of [['#complex','B','complex'],['#debris','K','debris']]){
   await p.goto(new URL('simulations/adaptive-immunity/'+route,root).href);
   await p.waitForFunction(m=>window.MieruLesson?.capture()[0]===m,side.toLowerCase());
   await p.locator('#'+side+' .look').click();
   assert.equal(await p.inputValue('#which'),kind);
   await p.locator('#detail .close').click();
  }
  assert.equal(await p.locator('#seek').getAttribute('max'),'84');
  for(const [route,mode] of [['#cellular','k'],['#humoral','b'],['#lysosome','b']]){
   await p.goto(new URL('simulations/adaptive-immunity/'+route,root).href);
   await p.waitForFunction(([m,h])=>window.MieruLesson?.capture()[0]===m && (h!=='#lysosome'||document.querySelector('#clock').textContent==='1:05'),[mode,route]);
  }
  await p.locator('#B .look').click();
  assert.equal(await p.inputValue('#which'),'lyso');
  await p.locator('#zseek').evaluate(el=>{el.value='3.25';el.dispatchEvent(new Event('input',{bubbles:true}))});
  await p.locator('#detail mieru-share button').click();
  const immuneScene=await p.inputValue('#mb-addr');
  assert.ok(new URL(immuneScene).searchParams.has('mb'));
  await p.goto(immuneScene);
  await p.waitForSelector('#detail[open]');
  assert.equal(await p.inputValue('#which'),'lyso');
  assert.equal(await p.inputValue('#zseek'),'3.25');
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await p.goto(root.href,{waitUntil:'load'});
  assert.equal(await p.locator('#cards .item').count(),cardCount);
  assert.equal(await p.locator('#liveCell video').getAttribute('src'),null,'reduced motion must not start the hero movie');
  console.log('Mobile viewport navigation timings (CI browser, not real-user Core Web Vitals):',await p.evaluate(()=>{const t=performance.getEntriesByType('navigation')[0];return {domContentLoadedMs:Math.round(t.domContentLoadedEventEnd),loadMs:Math.round(t.loadEventEnd),htmlTransferBytes:t.transferSize}}));
  for(const [query,id] of [['人体 リンパ管','human-body'],['原口背唇 移植','embryology-lab'],['高校生物 原核細胞 真核細胞','cell'],['酵母 出芽 アニメーション','cell'],['膜脂質 エーテル結合','lipid'],['モータータンパク質 小胞','motor-proteins'],['キネシン ダイニン ミオシン','motor-proteins'],['窒素同化 グルタミン酸','nitrogen-assimilation'],['自食作用 リソソーム','autophagy'],['エンドサイトーシス 食作用','vesicle-transport'],['エキソサイトーシス 神経伝達物質','vesicle-transport'],['マイトファジー ミトコンドリア','autophagy'],['代謝 同化 異化','metabolism'],['解糖系 クエン酸回路','respiration'],['乳酸発酵 アルコール発酵','fermentation'],['酵素基質複合体 誘導適合','enzyme-substrate'],['基質特異性 鍵と鍵穴','enzyme-substrate'],['基質濃度 非競争的阻害','enzyme'],['体液性免疫 細胞性免疫','adaptive-immunity'],['食胞 リソソーム','adaptive-immunity'],['選択的透過性 アクアポリン','permeability'],['浸透圧 赤血球','osmosis'],['原形質分離 植物細胞','osmosis'],['なめくじ きゅうり','osmosis'],['ナトリウムポンプ 能動輸送','permeability'],['ゾウリムシ 収縮胞','protist'],['ペプチド結合 翻訳','protein'],['シャペロン GroEL','protein'],['ＡＴＰ合成酵素 ３Ｄ','atp'],['動物の行動 アメフラシ','behavior'],['シロアリ 分業','behavior'],['ウニ 卵割','sea-urchin'],['カエル 神経管','frog'],['カエル 腎節 側板','frog'],['生殖と発生 卵黄栓','frog'],['生殖と発生 原腸胚','sea-urchin'],['地質時代 カンブリア紀','life-history'],['血小板 フィブリン','blood-coagulation'],['陽樹 陰樹 極相','succession'],['撹乱 ギャップ','disturbance'],['キーストーン種 ヒトデ','keystone-species'],['ラッコ ウニ 海中林','keystone-species'],['DDT 食物連鎖','biomagnification'],['攪乱 陽樹 陰樹','disturbance'],['かく乱 土砂崩れ','disturbance'],['化学進化 RNAワールド','chemical-evolution'],['細胞内共生説 葉緑体','endosymbiosis'],['食作用 シアノバクテリア','endosymbiosis'],['陥入 核膜 小胞体','endosymbiosis']]){
   await p.locator('#search').fill(query);
   assert.equal(await p.locator('#cards [data-id="'+id+'"]').count(),1,query);
  }
  await p.locator('#search').fill('ゴルジ体');
  assert.equal(await p.locator('#cards .item').count(),1);
  assert.equal(await p.locator('#cards .item').getAttribute('data-id'),'organelles');
  await p.locator('#search').fill('');
  await p.getByRole('button',{name:'外部教材',exact:true}).click();
  assert.equal(await p.locator('#cards .item').count(),0);
  await p.getByRole('button',{name:'すべて',exact:true}).click();
  assert.equal(await p.locator('#cards .item').count(),cardCount);
  await p.locator('#cards [data-id="muscle"] a[href$="#myofibril"]').click();
  await p.waitForURL('**/simulations/muscle/#myofibril');
  assert.equal(await p.locator('#solid').getAttribute('aria-pressed'),'true');
  await p.locator('#triad').click();
  assert.equal(new URL(p.url()).hash,'#triad');
  assert.match(await p.locator('#note').textContent(),/終末槽/);
  await p.locator('#sr').click();
  assert.equal(await p.locator('#sr').getAttribute('aria-pressed'),'false');
  assert.equal(await p.locator('#tubes').getAttribute('aria-pressed'),'true');
  await p.goto(root.href);
  await p.locator('#cards [data-id="motor-proteins"] a[href$="#cell"]').click();
  await p.waitForURL('**/simulations/motor-proteins/#cell');
  assert.equal(await p.locator('[data-view="cell"]').getAttribute('aria-pressed'),'true');
  assert.match(await p.locator('#note').textContent(),/中心体/);
  await p.locator('[data-id="dynein"]').click();
  assert.match(await p.locator('#note').textContent(),/ダイニン/);
  await p.locator('[data-view="molecule"]').click();
  await p.locator('#zoom').click();
  assert.equal(await p.locator('#zoom').getAttribute('aria-pressed'),'true');
  await p.locator('[data-id="myosin"]').click();
  assert.match(await p.locator('#note').textContent(),/36 nm/);
  // Energy supply is continuous. The head view still has a chemistry overlay.
  assert.equal(await p.locator('#atp, #off').count(),0);
  await p.locator('#chem').click();
  assert.equal(await p.locator('#chem').getAttribute('aria-pressed'),'false');
  assert.equal(await p.locator('#reaction').isVisible(),false);
  assert.equal(await p.locator('#play').isEnabled(),true);
  await p.locator('#chem').click();
  assert.equal(await p.locator('#chem').getAttribute('aria-pressed'),'true');
  await p.locator('#reaction').waitFor({state:'visible'});
  await p.locator('[data-view="cell"]').click();
  await p.locator('[data-life="axon"]').click();
  await p.locator('#enlarge').click();
  assert.equal(await p.locator('#enlarge').getAttribute('aria-pressed'),'true');
  await p.locator('[data-life="cilia"]').click();
  await p.locator('#lifeOptions [data-variant="2"]').click();
  assert.equal(await p.locator('#step').textContent(),'次の動き');
  await p.locator('#progress').press('Home');
  await p.locator('#step').click();
  await p.locator('#play[aria-label="再生"]').waitFor({state:'visible'});
  assert.ok(Number(await p.locator('#progress').inputValue())>0);
  await p.locator('[data-life="plant"]').click();
  await p.locator('#lifeOptions [data-variant="1"]').click();
  assert.match(await p.locator('#note').textContent(),/ミオシンXI.*葉緑体/);
  await p.goto(new URL('simulations/embryology-lab/?lab=2&c=1&part=1.8&paint=1',root).href);
  assert.equal(await p.locator('#chapters button[data-n]').count(),7);
  assert.equal(await p.locator('#chapters [aria-current="true"]').getAttribute('data-n'),'2');
  assert.match(await p.locator('#organs [aria-pressed="true"]').getAttribute('aria-label'),/B1/);
  assert.equal(await p.locator('#color').isChecked(),true);
  assert.equal(Number(await p.locator('#time').inputValue()),1.8);
  await p.locator('#try').click();
  assert.equal(await p.locator('#try').getAttribute('aria-pressed'),'true');
  assert.ok(await p.locator('.predict button[data-a]').count()>1);
  await p.locator('#learn').click();
  assert.equal(await p.locator('#learn').getAttribute('aria-pressed'),'true');
  await p.goto(new URL('simulations/cell-division/',root).href);
  await p.locator('[data-mode="both"]').click();
  await p.locator('#stops button').filter({hasText:'後期Ⅰ'}).first().click();
  assert.match(await p.locator('#mitModel .compact').innerText(), /2n・4本・2C/);
  assert.match(await p.locator('#meiModel .compact').innerText(), /n・2本・2C/);
  assert.deepEqual(await p.locator('#info .extra').allTextContents(),['分裂中の1細胞全体　8本・4C','分裂中の1細胞全体　4本・4C']);
  await p.locator('[data-mode="mei"]').click();
  await p.locator('#stops button').filter({hasText:'乗換え'}).click();
  await p.getByRole('button',{name:'乗換え後',exact:true}).click();
  assert.equal(await p.locator('[data-view="1"]').getAttribute('aria-pressed'),'true');
  await p.locator('#stops button').filter({hasText:'完了'}).click();
  assert.deepEqual(await p.locator('#info .numbers b').allTextContents(),['n','2本','1C']);
  const beforeFlip=await p.locator('#outcomes').textContent();
  await p.locator('#short').click();
  assert.notEqual(await p.locator('#outcomes').textContent(),beforeFlip);
  for(const path of ['', 'topics/','topics/cells/','simulations/protein-atlas/folding/','simulations/autophagy/','simulations/vesicle-transport/','simulations/biomagnification/','simulations/selective-permeability/','simulations/osmosis/','simulations/nitrogen-assimilation/','topics/metabolism/','simulations/metabolism/','simulations/respiration/','simulations/fermentation/','simulations/enzyme-substrate/','topics/genes/','simulations/dna-replication-basic/','simulations/dna-replication-high/','simulations/transcription-translation-basic/','topics/immunity/','topics/diversity/','simulations/animal-behavior/','simulations/life-history/','simulations/sea-urchin/','simulations/frog/','topics/development/','simulations/chemical-evolution/','simulations/endosymbiosis/','simulations/blood-coagulation/','simulations/succession/']){
   await p.goto(new URL(path,root).href);
   if(path==='topics/cells/')assert.equal(await p.locator('.unit-card a[href="../../simulations/motor-proteins/"]').count(),1);
   if(path==='topics/cells/')assert.equal(await p.locator('.unit-card a[href="../../simulations/autophagy/"]').count(),1);
   if(path==='topics/genes/')assert.equal(await p.locator('.unit-card a[href="../../simulations/dna-replication-basic/"]').count(),1);
   if(path==='topics/genes/')assert.equal(await p.locator('.unit-card a[href="../../simulations/dna-replication-high/"]').count(),1);
   if(path==='simulations/dna-replication-high/'){
    assert.equal(await p.locator('#modes button').count(),4);
    await p.locator('[data-mode="1"]').click();
    await p.locator('[data-step="3"]').click();
    const start=await p.locator('#time').inputValue();
    await p.locator('[data-view="0"]').click();
    assert.equal(await p.locator('#time').inputValue(),start);
    await p.locator('[data-follow="2"]').click();
    assert.equal(await p.locator('#mag').textContent(),'2.5×');
    await p.locator('[data-mode="2"]').click();
    await p.locator('[data-step="5"]').click();
    assert.match(await p.locator('#screen').getAttribute('aria-label'),/ニック/);
    await p.goto(new URL(path+'#proofreading',root).href);
    await p.locator('[data-mode="3"][aria-pressed="true"]').waitFor();
    assert.match(await p.locator('#screen').getAttribute('aria-label'),/誤った取り込み/);
    await p.locator('#steps button').last().click();
    assert.match(await p.locator('#key').textContent(),/4C/);
   }
   if(path==='simulations/dna-replication-basic/'){
    assert.equal(await p.locator('.modes button').count(),3);
    await p.locator('[data-mode="rep"]').click();
    await p.locator('#chapters button').last().click();
    assert.equal(await p.locator('#sceneTitle').textContent(),'半保存的複製');
    await p.locator('[data-focus="old"]:visible').first().click();
    assert.equal(await p.locator('#repPanel [data-focus="old"]').getAttribute('aria-pressed'),'true');
    await p.locator('[data-mode="cell"]').click();
    assert.equal(await p.locator('#dnaAmt').textContent(),'2C');
    await p.locator('#chapters button').nth(1).click();
    assert.equal(await p.locator('#dnaAmt').textContent(),'3.0C');
    await p.locator('#chapters button').last().click();
    assert.deepEqual(await p.locator('.stats b').allTextContents(),['4C','4本']);
   }
   if(path==='simulations/protein-atlas/folding/'){
    for(const route of [0,1]){
     await p.locator('[data-route="'+route+'"]').click();
     const levels=[];
     for(const [i,phase] of ['ほどけた鎖','浅い谷','山を越える','天然状態'].entries()){
      await p.locator('[data-stop="'+i+'"]').click();
      assert.equal(await p.locator('#phase').textContent(),phase);
      levels.push(await p.evaluate(r=>{
       const w=window.FoldingWalks[r];
       return w.at(Number(document.querySelector('#time').value)/1000).g;
      },route));
     }
     // A temporary climb is followed by a lower native basin.
     assert.ok(levels[0]>levels[2] && levels[2]>levels[1] && levels[1]>levels[3]);
     const position=await p.locator('#time').inputValue();
     await p.locator('[data-plot="line"]').click();
     assert.equal(await p.locator('#time').inputValue(),position);
     assert.ok(await p.locator('.views canvas').evaluateAll(cs=>cs.length===2 && cs.every(c=>
      c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3 && v>0))));
     await p.locator('[data-plot="map"]').click();
    }
    await p.locator('#rewind').click();
    await p.locator('#play').click();
    await p.waitForFunction(()=>Number(document.querySelector('#time').value)>0);
    await p.locator('#play').click();
    assert.equal(await p.locator('#play').innerText(),'再生');
    const energyPosition=await p.locator('#time').inputValue();
    await p.locator('[data-topic="chaperone"]').click();
    await p.locator('#gro-panel').waitFor({state:'visible'});
    assert.equal(new URL(p.url()).hash,'#chaperone');
    for(const [i,phase] of ['鎖をとらえる','ふたをする','折りたたみ','鎖の放出'].entries()){
     await p.locator('[data-stop="'+i+'"]').click();
     assert.equal(await p.locator('#phase').textContent(),phase);
    }
    assert.ok(await p.locator('#gro-view').evaluate(c=>
     c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3 && v>0)));
    const releasePosition=await p.locator('#time').inputValue();
    assert.equal(await p.locator('#chaperone-types article').count(),3);
    await p.locator('#open-dapa').click();
    await p.locator('#dapa-dialog').waitFor({state:'visible'});
    for(const count of ['one','four']){
     await p.locator('[data-assembly="'+count+'"]').click();
     assert.ok(await p.locator('#dapa-'+count).isVisible());
     assert.ok(await p.locator('#dapa-view').evaluate(c=>
      c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3 && v>0)));
    }
    await p.locator('#close-dapa').click();
    assert.equal(await p.locator('#time').inputValue(),releasePosition);
    await p.locator('[data-helper="off"]').click();
    assert.equal(await p.locator('#time').inputValue(),releasePosition);
    assert.equal(await p.locator('#phase').textContent(),'凝集の始まり');
    await p.locator('[data-helper="on"]').click();
    for(const shell of ['full','cut']){
     const button=p.locator('[data-shell="'+shell+'"]');
     await button.click();
     assert.equal(await button.getAttribute('aria-pressed'),'true');
    }
    await p.locator('[data-topic="energy"]').click();
    await p.locator('#chain').waitFor({state:'visible'});
    assert.equal(await p.locator('#time').inputValue(),energyPosition);
    await p.locator('[data-topic="hsp70"]').click();
    await p.locator('#hsp-panel').waitFor({state:'visible'});
    assert.equal(new URL(p.url()).hash,'#hsp70');
    for(const [i,name] of ['熱による変性','鎖の一部をつかむ','鎖を離す','立体構造が回復'].entries()){
     await p.locator('[data-stop="'+i+'"]').click();
     assert.equal(await p.locator('#phase').textContent(),name);
    }
    await p.locator('[data-hsp-path="degrade"]').click();
    assert.equal(await p.locator('#time').inputValue(),'1000');
    assert.equal(await p.locator('#phase').textContent(),'短いペプチドに分解');
    assert.ok(await p.locator('#hsp-proteasome').isVisible());
    await p.locator('[data-stop="2"]').click();
    assert.equal(await p.locator('#phase').textContent(),'ユビキチン化');
    assert.ok(await p.locator('#hsp-tag').isVisible());
    const tagTime=await p.locator('#time').inputValue();
    await p.locator('#open-ub').click();
    await p.locator('#ub-dialog').waitFor({state:'visible'});
    const ubImage=()=>p.locator('#ub-view').evaluate(c=>c.toDataURL());
    const originalUb=await ubImage();
    assert.ok(await p.locator('#ub-view').evaluate(c=>
     c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v>0)));
    await p.locator('#ub-more').click();
    assert.ok(await ubImage()!==originalUb);
    await p.locator('#ub-reset').click();
    assert.ok(await ubImage()===originalUb);
    await p.locator('#close-ub').click();
    assert.equal(await p.locator('#time').inputValue(),tagTime);
    await p.locator('#hsp-full').click();
    assert.equal(await p.locator('#phase').textContent(),'ペプチド結合を切る');
    const barrel=await p.locator('#hsp-view').evaluate(c=>c.toDataURL());
    await p.locator('#hsp-cut').click();
    assert.equal(await p.locator('#hsp-cut').getAttribute('aria-pressed'),'true');
    assert.equal(await p.locator('#time').inputValue(),'880');
    assert.ok(await p.locator('#hsp-view').evaluate(c=>c.toDataURL())!==barrel);
    await p.locator('[data-hsp-path="aggregate"]').click();
    for(const [i,name] of ['熱による変性','別の鎖が近づく','疎水性部分が接触','凝集'].entries()){
     await p.locator('[data-stop="'+i+'"]').click();
     assert.equal(await p.locator('#phase').textContent(),name);
    }
    assert.ok(!await p.locator('#hsp-helper').isVisible());
    assert.ok(await p.locator('#hsp-other').isVisible());
    await p.locator('[data-stop="2"]').click();
    const contactTime=await p.locator('#time').inputValue();
    await p.locator('[data-hsp-path="fold"]').click();
    assert.equal(await p.locator('#time').inputValue(),contactTime);
    assert.equal(await p.locator('#phase').textContent(),'鎖の一部をつかむ');
    for(const [i,name] of ['Hsp70が近づく','鎖の一部をつかむ','新しいATPが結合'].entries()){
     const cycle=p.locator('[data-cycle="'+i+'"]');
     await cycle.click();
     assert.equal(await cycle.getAttribute('aria-current'),'step');
     assert.equal(await p.locator('#phase').textContent(),name);
    }
    await p.locator('#hsp-labels').click();
    assert.equal(await p.locator('#hsp-labels').getAttribute('aria-pressed'),'false');
    assert.ok(await p.locator('#hsp-view').evaluate(c=>
     c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3 && v>0)));
    await p.locator('[data-topic="energy"]').click();
    await p.locator('#chain').waitFor({state:'visible'});
    assert.equal(await p.locator('#time').inputValue(),energyPosition);
   }
   if(path==='simulations/biomagnification/'){
    assert.equal(await p.locator('#chain button').count(),5);
    assert.equal(await p.locator('#animal').textContent(),'海水');
    assert.equal(await p.locator('#preRatio b').textContent(),'0.000003');
    assert.equal(await p.locator('#scrub').getAttribute('max'),'60');
    await p.locator('#chain button').nth(1).click();
    assert.equal(await p.locator('#animal').textContent(),'プランクトン');
    assert.equal(await p.locator('#preRatio').textContent(),'約13,333倍');
    await p.locator('#chain button').last().click();
    assert.equal(await p.locator('#preRatio').textContent(),'約2.70倍');
    await p.locator('#compareBtn').click();
    assert.equal(new URL(p.url()).hash,'#compare');
    assert.equal(await p.locator('#base option:checked').textContent(),'海水');
    assert.match(await p.locator('#eq').textContent(),/1,860,000倍/);
    await p.locator('#base').selectOption({label:'プランクトン'});
    assert.match(await p.locator('#eq').textContent(),/139\.5倍/);
    await p.locator('#base').selectOption({label:'ダツ類'});
    assert.match(await p.locator('#eq').textContent(),/2\.70倍/);
    await p.locator('#observeBtn').click();
    await p.locator('#reset').click();
    assert.equal(await p.locator('#animal').textContent(),'海水');
    assert.equal(await p.locator('#scrub').inputValue(),'0');
   }
   if(path==='simulations/autophagy/'){
    assert.equal(await p.locator('#steps button').count(),5);
    await p.locator('#steps button').nth(2).click();
    assert.match(await p.locator('#description').innerText(),/外膜.*リソソーム/);
    const position=await p.locator('#time').inputValue();
    await p.locator('#protein').click();
    assert.equal(await p.locator('#time').inputValue(),position);
    assert.equal(await p.locator('#protein').getAttribute('aria-pressed'),'true');
    await p.locator('#steps button').last().click();
    assert.match(await p.locator('#description').innerText(),/アミノ酸.*タンパク質/);
   }
   if(path==='topics/cells/')assert.equal(await p.locator('.unit-card a[href="../../simulations/osmosis/"]').count(),1);
   if(path==='topics/cells/')assert.equal(await p.locator('.unit-card a[href="../../simulations/vesicle-transport/"]').count(),1);
   if(path==='simulations/vesicle-transport/'){
    await p.locator('[data-mode="examples"]').click();
    assert.equal(await p.locator('#cases [data-case]').count(),6);
    for(const id of ['phago','symbiosis','insulin','antibody','cytokine','synapse']){
     if(await p.locator('#caseChoice').isVisible())await p.locator('#caseChoice').selectOption(id);
     else await p.locator('[data-case="'+id+'"]').click();
     await p.locator('#steps button').last().click();
     assert.equal(await p.locator('#caseChoice').inputValue(),id);
     assert.equal(await p.locator('#num').textContent(),'5');
    }
    await p.locator('#toBasic').click();
    assert.equal(await p.locator('[data-mode="exo"]').getAttribute('aria-pressed'),'true');
   }
   if(path==='topics/metabolism/')assert.equal(await p.locator('.unit-card a[href="../../simulations/nitrogen-assimilation/"]').count(),1);
   if(path==='simulations/nitrogen-assimilation/'){
    await p.locator('#nh4').click();
    assert.equal(await p.locator('.scenes button').nth(1).isDisabled(),true);
    await p.locator('.scenes button').nth(4).click();
    await p.locator('#oaa').click();
    await p.locator('.scenes button').last().click();
    assert.match(await p.locator('#cap').textContent(),/アスパラギン酸.*GAU/);
   }
   if(path==='topics/metabolism/')assert.equal(await p.locator('.unit-card a[href="../../simulations/enzyme-substrate/"]').count(),1);
   if(path==='topics/metabolism/')assert.equal(await p.locator('.unit-card a[href="../../simulations/photosynthesis/"]').count(),1);
   if(path==='topics/metabolism/')assert.equal(await p.locator('.unit-card a[href="'+enzymeURL+'"]').count(),1);
   if(path==='simulations/enzyme-substrate/'){
    assert.equal(await p.locator('#count').innerText(),'0');
    for(const [i,term] of [/基質/,/酵素基質複合体/,/2つの生成物/,/同じ酵素/].entries()){
     await p.locator('.steps button').nth(i).click();
     assert.match(await p.locator('#caption').innerText(),term);
    }
    assert.equal(await p.locator('#count').innerText(),'1');
    // Another substrate follows the released products at the same enzyme.
    await p.locator('#play').click();
    await p.waitForFunction(()=>Number(document.querySelector('#seek').value)<250);
    assert.equal(await p.locator('#substrate').getAttribute('aria-pressed'),'true');
    assert.match(await p.locator('#caption').innerText(),/次の基質/);
    assert.equal(await p.locator('#count').innerText(),'1');
    // Select the shape mismatch to resume the alternating comparison.
    await p.locator('#other').click();
    await p.waitForSelector('#other[aria-pressed=true]');
    await p.locator('.steps button').nth(1).click();
    assert.match(await p.locator('#caption').innerText(),/合いません/);
    const position=await p.locator('#seek').inputValue();
    for(const tab of ['lock','induced']){
     await p.locator('#'+tab+'Link').click();
     await p.locator('.'+tab+'Notes').waitFor({state:'visible'});
     assert.equal(await p.locator('.tabs [aria-current]').count(),1);
     assert.equal(await p.locator('.notes > div:visible').count(),2);
     assert.equal(await p.locator('#seek').inputValue(),position);
     assert.equal(await p.locator('#count').innerText(),'1');
    }
    await p.locator('.steps button').last().click();
    assert.match(await p.locator('#caption').innerText(),/そのまま離れます/);
    await p.locator('#play').click();
    await p.waitForSelector('#substrate[aria-pressed=true]');
    await p.locator('.steps button').nth(1).click();
    assert.match(await p.locator('#caption').innerText(),/形が変わります/);
    await p.locator('#lockLink').click();
    await p.locator('.lockNotes').waitFor({state:'visible'});
    assert.match(await p.locator('#caption').innerText(),/変わらず/);
    await p.locator('.steps button').last().click();
    assert.equal(await p.locator('#count').innerText(),'2');
    await p.locator('#other').click();
    await p.locator('.steps button').nth(2).click();
    assert.equal(await p.locator('#count').innerText(),'2');
    assert.match(await p.locator('#caption').innerText(),/結合できません/);
    await p.locator('#reset').click();
    assert.equal(await p.locator('#count').innerText(),'0');
    await p.locator('#denaturationLink').click();
    await p.locator('#exposures').waitFor({state:'visible'});
    for(const [id,cause] of [['heat','高温'],['acid','強い酸性'],['base','強いアルカリ性']]){
     await p.locator('#'+id).click();
     await p.locator('.steps button').nth(1).click();
     assert.equal(await p.locator('#condition').innerText(),cause);
     assert.match(await p.locator('#caption').innerText(),/変性/);
     await p.locator('.steps button').nth(2).click();
     assert.match(await p.locator('#caption').innerText(),/結合できません/);
     await p.locator('.steps button').last().click();
     assert.match(await p.locator('#caption').innerText(),/失活/);
     assert.equal(await p.locator('#seek').inputValue(),'1200');
    }
    await p.locator('#play').click();
    await p.waitForFunction(()=>Number(document.querySelector('#seek').value)<300);
    await p.locator('#coldChoice').click();
    await p.locator('#thermometer').waitFor({state:'visible'});
    assert.match(await p.locator('#tempNote').innerText(),/最適温度は酵素によって異なります/);
    const stageButtons=p.locator('.steps button:visible');
    assert.equal(await stageButtons.count(),3);
    for(const [j,y,phrase] of [[0,88,/最適温度/],[1,146,/変性せず/],[2,88,/再び/]]){
     await stageButtons.nth(j).click();
     assert.equal(await p.locator('#mercury').getAttribute('d'),'M20 168V'+y);
     assert.match(await p.locator('#caption').innerText(),phrase);
    }
    assert.deepEqual(await p.locator('.tally strong').allTextContents(),['2','1','2']);
    await p.locator('#heat').click();
    await p.locator('.steps button').nth(1).click();
    assert.equal(await p.locator('#mercury').getAttribute('d'),'M20 168V30');
    await p.locator('#acid').click();
    assert.equal(await p.locator('#thermometer').isVisible(),false);
    await p.locator('#basicLink').click();
    await p.locator('#moleculeChoices').waitFor({state:'visible'});
    await p.locator('#reset').click();
   }
   if(path==='simulations/osmosis/'){
    const samples=p.locator('#samples button:not(#principle)');
    await samples.first().click();
    assert.equal(await p.locator('#particles').isChecked(),true);
    await p.locator('#zoom').click();
    assert.equal(await p.locator('#zoom').getAttribute('aria-pressed'),'true');
    await p.locator('#dual').click();
    assert.equal(await p.locator('#dual').getAttribute('aria-pressed'),'true');
    await samples.nth(1).click();
    await p.locator('#solutions button').nth(2).click();
    await p.locator('#timeline').press('End');
    assert.equal(await p.locator('#what').textContent(),'原形質分離');
    await p.locator('#reverse').click();
    await p.locator('#timeline').press('End');
    assert.equal(await p.locator('#what').textContent(),'原形質復帰');
    for(const i of [2,3]){
     await samples.nth(i).click();
     await p.locator('#sprinkle').click();
     await p.locator('#magnify').click();
     await p.locator('#timeline').press('End');
     assert.equal(await p.locator('#magnify').getAttribute('aria-pressed'),'true');
     assert.match(await p.locator('#what').textContent(),i===2?/体が縮む/:/しんなり/);
    }
   }
   if(path==='simulations/blood-coagulation/'){
    await p.locator('#start').click();
    await p.waitForFunction(()=>Number(document.querySelector('#seek').value)>0);
    await p.locator('#start').click();
    assert.equal(await p.locator('#start').innerText(),'再生');
    for(const [i,term] of [/平滑筋/,/血小板/,/フィブリン/,/血ぺい/].entries()){
     await p.locator('.steps button').nth(i).click();
     assert.match(await p.locator('#description').innerText(),term);
    }
    await p.locator('#reset').click();
    assert.equal(await p.locator('#seek').inputValue(),'0');
   }
   if(path==='simulations/succession/'){
    assert.equal(await p.locator('#time').getAttribute('max'),'500');
    await p.locator('#oak').click();
    assert.equal(await p.locator('#oak').getAttribute('aria-pressed'),'true');
    for(const yr of [350,400,450,500]){
     await p.getByRole('button',{name:yr+'年',exact:true}).click();
     assert.equal(await p.locator('#time').inputValue(),String(yr));
     assert.match(await p.locator('#phase').innerText(),/陰樹林/);
    }
    assert.match(await p.locator('#renewal').innerText(),/定着した木は[1-9]/);
   }
   if(path==='simulations/chemical-evolution/'){
    assert.equal(await p.locator('#chapters a').count(),5);
    assert.equal(await p.locator('#tab-miller').textContent(),'ミラーの実験');
    for(const topic of ['miller','vent','poly','lipid','rna','cell']){
     if(topic==='vent'){
      await p.locator('#guide').click();
      await p.locator('#info a[href="#vent"]').click();
     }else{
      await p.locator('#tab-'+topic).click();
     }
     await p.locator('body[data-topic="'+topic+'"] #steps button').last().click();
     assert.equal(await p.locator('#steps button[aria-current=true]').count(),1);
     assert.ok(Number(await p.locator('#pos').inputValue())>=2250);
     if(topic==='lipid'){
      assert.equal(await p.locator('#setting').isVisible(),false);
      assert.equal(await p.locator('[data-ph]').count(),0);
     }
    }
    assert.equal(await p.locator('#world').isVisible(),true);
   }
   if(path==='topics/metabolism/')assert.equal(await p.locator('.unit-card a[href="../../simulations/respiration/"]').count(),1);
   if(path==='topics/metabolism/')assert.equal(await p.locator('.unit-card a[href="../../simulations/fermentation/"]').count(),1);
   if(path==='simulations/fermentation/'){
    assert.equal(await p.locator('.tabs button').count(),4);
    await p.locator('[data-mode="alc"]').click();
    assert.match(await p.locator('#carbon').textContent(),/エタノール 2 分子.*CO₂ 2 分子/);
    assert.match(await p.locator('#energy').textContent(),/正味 2 ATP/);
    await p.locator('#regen').uncheck();
    assert.match(await p.locator('#message').textContent(),/NAD⁺ が不足/);
    await p.locator('#reset').click();
   }
   if(path==='simulations/respiration/'){
    assert.equal(await p.locator('.tabs button').count(),6);
    assert.deepEqual(await p.locator('#totals td').allTextContents(),['6','10','2','4']);
    assert.equal(await p.locator('#math strong').textContent(),'約32 ATP');
    await p.locator('[data-shuttle="gly"]').click();
    assert.equal(await p.locator('#math strong').textContent(),'約30 ATP');
    await p.locator('[data-shuttle="mal"]').click();
   }
   if(path==='simulations/metabolism/'){
    assert.equal(await p.locator('.reaction .labels').count(),2);
    await p.locator('#together').click();
    assert.equal(await p.locator('.single').filter({hasText:'一時停止'}).count(),2);
    await p.locator('#reset').click();
    assert.deepEqual(await p.locator('.single span').allTextContents(),['再生','再生']);
   }
   if(path===''||path.startsWith('topics/')){
    const art=p.locator('#cards .art img, .unit-art img, .unit-hero img');
    const gallery=await art.evaluateAll(imgs=>Promise.all(imgs.map(async img=>{
     await img.decode();
     return img.currentSrc.endsWith('.svg') && img.naturalWidth===120 && img.naturalHeight===100;
    })));
    assert.ok(gallery.length && gallery.every(Boolean),path+' lesson artwork');
   }
   for(const width of [320,390,1280]){
    await p.setViewportSize({width,height:850});
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),path+' horizontal overflow at '+width);
   }
  }
  await p.goto(new URL('simulations/sea-urchin/',root).href);
  await p.locator('#startup').waitFor({state:'hidden'});
  assert.equal(await p.locator('#chapters button').count(),21);
  assert.deepEqual(await p.locator('#chapters button').evaluateAll(bs=>bs.slice(13).map(b=>b.getAttribute('aria-label'))),
   ['プルテウス幼生Ⅰ','4腕プルテウス幼生','6腕プルテウス幼生','8腕プルテウス幼生','変態直前の幼生','着底・変態','稚ウニ','成体']);
  assert.ok(await p.locator('#chapters img').evaluateAll(ims=>Promise.all(ims.map(im=>im.decode())).then(()=>ims.every(im=>im.naturalWidth>0))));
  await p.getByRole('button',{name:'16細胞期',exact:true}).click();
  assert.equal(await p.locator('#stageName').textContent(),'16細胞期');
  await p.getByRole('button',{name:'後期原腸胚',exact:true}).click();
  assert.equal(await p.locator('[data-mode="cut"]').getAttribute('aria-pressed'),'true');
  await p.locator('#play').click();
  await p.waitForFunction(()=>Number(document.querySelector('#time').value)>11.01);
  await p.locator('#play').click();
  await p.locator('#chapters button').last().click();
  assert.equal(await p.locator('#stageName').textContent(),'成体');
  assert.equal(await p.locator('#time').inputValue(),'20');
  assert.ok(await p.locator('#next').isDisabled());
  for(const [button,visible] of [['#metaZoom','#lifeLens'],['#compare','#lifeMature']]){
   await p.locator(button).click();
   await p.locator(visible).waitFor({state:'visible'});
   await p.locator('#lifeClose').click();
   assert.equal(await p.locator('#time').inputValue(),'20');
  }
  // Preserve the original four-arm destination of existing classroom links.
  await p.goto(new URL('simulations/sea-urchin/?stage=13',root).href);
  await p.locator('#startup').waitFor({state:'hidden'});
  assert.equal(await p.locator('#stageName').textContent(),'4腕プルテウス幼生');
  await p.goto(new URL('topics/development/',root).href);
  await p.getByRole('button',{name:'胞胚',exact:true}).click();
  await p.locator('#frogLink').click();
  await p.locator('#startup').waitFor({state:'hidden'});
  assert.equal(await p.getByRole('link',{name:/見える発生実験/}).getAttribute('href'),'../embryology-lab/');
  assert.equal(await p.locator('#stageName').textContent(),'胞胚');
  assert.deepEqual(await p.locator('#chapters button').evaluateAll(bs=>bs.map(b=>Number(b.dataset.step))),[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,14.5,15,16]);
  assert.ok(await p.locator('#chapters img').evaluateAll(ims=>Promise.all(ims.map(im=>im.decode())).then(()=>ims.every(im=>im.naturalWidth>0))));
  await p.getByRole('button',{name:'神経胚後期（中胚葉の分化）',exact:true}).click();
  assert.equal(await p.locator('#time').inputValue(),'14.5');
  await p.locator('#sectionMap').waitFor({state:'visible'});
  for (const [organ,note] of [['腎節','前腎'],['側板','体腔']]){
   const part=p.getByRole('button',{name:organ,exact:true});
   await part.click();
   assert.equal(await part.getAttribute('aria-pressed'),'true');
   assert.ok((await p.locator('#organNote').innerText()).includes(note));
  }
  await p.locator('#prev').click();
  assert.equal(await p.locator('#stageName').textContent(),'神経管の形成');
  await p.locator('#next').click();
  assert.equal(await p.locator('#stageName').textContent(),'中胚葉の分化');
  await p.locator('#next').click();
  assert.equal(await p.locator('#stageName').textContent(),'尾芽胚');
  for (const stage of ['4細胞期','8細胞期','中期原腸胚','神経管の形成','オタマジャクシ']){
   await p.getByRole('button',{name:stage,exact:true}).click();
   assert.equal(await p.locator('#stageName').textContent(),stage);
   if(stage==='神経管の形成')assert.equal(await p.locator('[data-mode="cut"]').getAttribute('aria-pressed'),'true');
  }
  // The 3D canvas must stay visible head-on. With labels off there
  // must be no painted anatomy on the transparent annotation layer.
  await p.locator('[data-step="14.5"]').click();
  await p.locator('[data-cam="2"]').click();
  await p.locator('[data-cam="2"][aria-pressed="true"]').waitFor();
  await p.locator('#labels').evaluate(box=>{if(box.checked)box.click()});
  await p.waitForFunction(()=>{
    const hud=document.querySelector('#notes');
    return getComputedStyle(document.querySelector('#view')).opacity==='1' &&
      !hud.getContext('2d').getImageData(0,0,hud.width,hud.height).data.some(v=>v!==0);
  });
  await p.locator('#rewind').click();
  await p.waitForFunction(()=>Number(document.querySelector('#time').value)>.04 && Number(document.querySelector('#time').value)<1);
  await p.locator('#play').click();
  await p.goto(new URL('simulations/endosymbiosis/',root).href);
  const seek=p.locator('#seek');
  assert.equal(await seek.getAttribute('max'),'48');
  await p.getByRole('button',{name:'核膜と小胞体',exact:true}).click();
  assert.equal(await seek.inputValue(),'18.7');
  assert.match(await p.locator('#heading').textContent(),/陥入/);
  assert.match(await p.locator('#description').textContent(),/仮説/);
  const labelTexts=()=>p.locator('.captions .tag:visible').allTextContents();
  for(const [time,part] of [[21,'細胞膜'],[25,'折れ込んだ膜'],[28,'小胞体'],[32,'核膜孔'],[21,'細胞膜']]){
   await seek.fill(String(time));
   assert.ok((await labelTexts()).includes(part),'expected '+part+' at '+time+' s');
  }
  await p.locator('#labels').click();
  assert.deepEqual(await labelTexts(),[]);
  await p.locator('#labels').click();
  await p.locator('#run').click();
  await p.waitForFunction(()=>Number(document.querySelector('#seek').value)>21.1);
  await p.locator('#run').click();
  await p.goto(new URL('simulations/endosymbiosis/#nucleus',root).href);
  await p.waitForFunction(()=>document.querySelector('#seek').value==='18.7');
  await p.getByRole('button',{name:'遺伝子の移行',exact:true}).click();
  assert.equal(await seek.inputValue(),'33');
  await p.locator('[data-kind="1"]').click();
  assert.equal(await seek.getAttribute('max'),'36');
  assert.equal(await p.getByRole('button',{name:'核膜と小胞体',exact:true}).count(),0);
  await p.getByRole('button',{name:'細胞小器官へ'}).click();
  assert.equal(await p.locator('#heading').textContent(),'葉緑体への進化');
  await p.locator('[data-page="1"]').click();
  assert.equal(await p.locator('#seek').getAttribute('max'),'20');
  await p.locator('#run').click();
  await p.waitForFunction(()=>Number(document.querySelector('#seek').value)>0);
  await p.locator('#run').click();
  await p.locator('[data-page="2"]').click();
  assert.equal(await p.locator('#evidence table tbody tr').count(),4);
  await p.goto(new URL('simulations/life-history/#origin',root).href);
  assert.equal(await p.locator('#eras button').count(),4);
  assert.equal(await p.locator('#period').textContent(),'生命の誕生');
  await p.evaluate(async()=>{await Promise.all(Object.values(LifeWorld.images).map(img=>img.decode()))});
  const observed=new Set();
  let views=0;
  for(let i=0;i<17;i++){
   assert.equal(await p.locator('#step').textContent(),(i+1)+' / 17');
   const environments=p.locator('#views button');
   for(let k=0;k<Math.max(1,await environments.count());k++){
    if(k)await environments.nth(k).click();
    views++;
    const items=await p.locator('#cast button').allTextContents();
    assert.ok(items.length);
    items.forEach(name=>observed.add(name));
    if(i<5||i>=14){
     for(const name of items){
      await p.locator('#cast').getByRole('button',{name,exact:true}).click();
      const parts=p.locator('#anatomy button'),desc=p.locator('#sInfo'),all=await desc.textContent();
      assert.equal(await parts.count(),3);
      assert.equal(await parts.first().getAttribute('aria-pressed'),'true');
      for(const j of [1,2]){
       await parts.nth(j).click();
       assert.equal(await parts.nth(j).getAttribute('aria-pressed'),'true');
       assert.notEqual(await desc.textContent(),all);
       assert.equal(await p.locator('#large.inspect').count(),1);
      }
      const pair=p.locator('#compareSpecies'),equid=['初期のウマのなかま','ヒッパリオン'].includes(name);
      const whale=['バシロサウルス','ドルドン'].includes(name);
      const hasMotion=i>=14&&name!=='ラエトリの足跡';
      assert.equal(await p.locator('#motionBar').isVisible(),hasMotion);
      assert.equal(await pair.isVisible(),equid||whale);
      if(hasMotion){
       const slow=p.locator('#slow');
       assert.equal(await slow.getAttribute('aria-pressed'),'false');
       await slow.click();
       assert.equal(await slow.getAttribute('aria-pressed'),'true');
       await p.locator('#frameNext').click();
       assert.equal(await p.locator('#detailPlay').textContent(),'再生');
       await p.locator('#framePrev').click();
      }
      if(equid||whale){
       await pair.click();
       assert.equal(await p.locator('#comparisonLabels').isVisible(),true);
       assert.match(await desc.textContent(),whale?/後ろに小さな脚/:/後ろ足/);
       await parts.nth(1).click();
       assert.match(await desc.textContent(),whale?/ひれ/:/四本/);
       assert.equal(await parts.nth(1).textContent(),whale?'ひれ状の前脚':'前足の指');
       await pair.click();
       assert.equal(await p.locator('#comparisonLabels').isVisible(),false);
       assert.equal(await p.locator('#sName').textContent(),name);
       if(name==='バシロサウルス')assert.equal(await parts.nth(1).textContent(),'顎と歯');
      }
      const scrub=p.locator('#scrub'),timeline=['細胞内共生','ストロマトライト','ラエトリの足跡'].includes(name);
      assert.equal(await scrub.isVisible(),timeline);
      if(timeline){
       await scrub.press('End');
       assert.equal(await p.locator('#detailPlay').textContent(),'もう一度');
       assert.equal(await p.locator('#phase').textContent(),name==='ラエトリの足跡'?'右から':name==='細胞内共生'?'ミトコンドリア':'形成後の断面');
       await scrub.press('Home');
       assert.equal(await p.locator('#detailPlay').textContent(),'再生');
       assert.equal(await p.locator('#phase').textContent(),name==='ラエトリの足跡'?'左から':name==='細胞内共生'?'共生の前':'粒が沈む');
      }
      await parts.first().click();
      assert.equal(await desc.textContent(),all);
      assert.equal(await p.locator('#large.inspect').count(),0);
      await p.locator('#specimen .close').click();
     }
    }
    if(i>=11&&i<=13){
     const [name,part]=i===11?['三畳紀の翼竜','第4指と飛膜']:
        i===12?(k?['魚竜','前後のひれ']:['始祖鳥','翼と3本の指']):['ティラノサウルス','前肢と指'];
     await p.locator('#cast button').filter({hasText:name}).first().click();
     const parts=p.locator('#anatomy button');
     assert.equal(await parts.count(),3);
     await parts.filter({hasText:part}).click();
     assert.equal(await p.locator('#anatomy [aria-pressed="true"]').textContent(),part);
     await parts.first().click();
     assert.equal(await p.locator('#large.inspect').count(),0);
     await p.locator('#specimen .close').click();
    }
    if(i===5){
     await p.locator('#names').click();
     await p.locator('#labels button[data-id="anomalocaris"]').click();
     assert.equal(await p.locator('#sName').textContent(),'アノマロカリス');
     const parts=p.locator('#anatomy button');
     assert.deepEqual(await parts.allTextContents(),['全体','複眼と前部付属肢','ひれと尾']);
     await parts.nth(1).click();
     assert.equal(await parts.nth(1).getAttribute('aria-pressed'),'true');
     assert.equal(await p.locator('#large.inspect').count(),1);
     await p.locator('#forth').click();
     assert.equal(await parts.first().getAttribute('aria-pressed'),'true');
     assert.equal(await p.locator('#large.inspect').count(),0);
     await p.locator('#specimen .close').click();
     await p.locator('#names').click();
    }
   }
   if(i<16)await p.locator('#next').click();
  }
  assert.equal(views,23);
  assert.equal(observed.size,74);
  for(const name of [
    '糸状の紅藻（バンギオモルファ）','スプリッギナ','トリブラキディウム',
    'ハルキゲニア','ウィワクシア','フデイシ','ウミユリ','サンゴ','ティクターリク','初期のアンモノイド',
    'リンボク','フウインボク','ゴルゴノプス類','ディキノドン類',
    'プラテオサウルス','始祖鳥','アンキロサウルス','ガノイン鱗をもつ魚',
    'ノタルクタス','ドルドン','マカイロドゥス','トナカイ','アオサギ','ラエトリの足跡'
  ])assert.ok(observed.has(name),name);
  assert.equal(await p.locator('#period').textContent(),'第四紀');
  await p.goto(new URL('simulations/animal-behavior/',root).href);
  for(const [category,scenes] of [['0',6],['1',4],['2',4]]){
   await p.locator('[data-cat="'+category+'"]').click();
   const choices=p.locator('#animals button');
   assert.equal(await choices.count(),scenes);
   for(let j=0;j<scenes;j++){
    await choices.nth(j).click();
    assert.ok(await p.locator('#scene #moving').evaluate(el=>el.childElementCount>0&&!/NaN|undefined/.test(el.innerHTML)));
    assert.ok(await p.locator('#observation').textContent());
   }
  }
  await p.locator('#animals button[data-scene="rank"]').click();
  await p.locator('button[data-choice="species"][value="1"]').click();
  assert.equal(new URL(p.url()).hash,'#macaque');
  assert.equal(await p.locator('#rank-results td').count(),6);
  assert.ok((await p.locator('#observation').textContent()).includes('ニホンザル'));
  await p.goto(root.href);
  await p.setViewportSize({width:320,height:850});
  await p.locator('#share summary').click();
  assert.equal(await p.locator('#share details a').getAttribute('href'),'./');
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  assert.deepEqual(errors,[]);
  await p.close();
  console.log('SEO browser checks passed: JS disabled, search/filter, responsive layout.');
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
