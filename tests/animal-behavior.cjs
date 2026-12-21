// Run with node tests/animal-behavior.cjs [site root URL]. Defaults to the local copy.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const root=process.argv[2] || pathToFileURL(path.resolve(__dirname,'..')+path.sep);
const url=new URL('simulations/animal-behavior/index.html',root);

async function exercise(browser,mobile){
 const viewport=mobile?{width:390,height:844}:{width:1440,height:900};
 const page=await browser.newPage({viewport,isMobile:mobile,hasTouch:mobile,locale:'ja-JP'});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 page.setDefaultTimeout(15000);
 const find=q=>page.locator(q);
 const hit=q=>mobile?find(q).tap():find(q).click();
 const species=i=>hit('[data-choice="species"][value="'+i+'"]');
 const select=i=>hit('#rank-choices [value="'+i+'"]');
 const count=n=>find('#rank-count').filter({hasText:n+' / 3 組'}).waitFor();
 const mount='#actions button[value="1"]',food='#actions button[value="0"]';
 const table=()=>find('#rank-results').innerText();
 const feedback=()=>find('#rank-feedback').innerText();
 try{
  await page.goto(url+'#rank');
  assert.equal(await find(mount).isVisible(),false);
  await species(1);
  assert.equal(new URL(page.url()).hash,'#macaque');
  await find('#speed').selectOption('2');
  await hit(mount);
  await find('#observation').filter({hasText:'背中に乗る'}).waitFor();
  await hit('#pause');
  await hit('#expand');
  await find('dialog[open] #stage').waitFor();
  await hit('#expand');
  await find('.lab #stage').waitFor();
  await hit('#pause');
  await find('#mount-events').filter({hasText:'AがBの背中に乗り、降りた'}).waitFor();
  await count(0);
  assert.equal((await table()).match(/未観察/g).length,6);
  for(const animal of [1,0]){
   await species(animal);
   await count(0);
   for(let i=0;i<3;i++){
    await hit('[data-choice="pair"][value="'+i+'"]');
    await hit(food);
    await count(i+1);
    const cell=find('#rank-results tbody tr').nth(i).locator('td').nth(animal);
    const row=await cell.innerText();
    assert.match(row,animal?/身を乗り出す/:/つつく/);
    assert.match(row,/退く/);
    assert.match(row,/餌を得る/);
    assert.match(row,/回/);
    assert.doesNotMatch((await table())+(await find('#observation').innerText()),/＞|上位|下位|優位|正解/);
    assert.equal(await find('#rank-check').isDisabled(),true);
    if(i===0){
     const original=await table();
     await hit(food);
     await find('#observation').filter({hasText:'餌を得る'}).waitFor();
     assert.equal(await table(),original);
     await count(1);
    }
   }
   const right=animal?[2,1,0]:[1,0,2];
   for(const order of [[0,1,2],right]){
    for(const value of order)await select(value);
    assert.doesNotMatch(await feedback(),/正解|推定順位/);
    await select('check');
    const result=await feedback();
    assert.equal(result.includes('正解'),order===right);
    assert.ok(result.includes(right.map(n=>'ABC'[n]).join(' ＞ ')));
    if(order!==right)await select('clear');
   }
  }
  await species(1);
  await count(3);
  assert.match(await feedback(),/正解/);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  await hit('#reset');
  await count(0);
  assert.equal((await table()).match(/未観察/g).length,6);
  assert.equal(await find('#mount-notes').isVisible(),false);
  await hit('[data-scene="gorilla"]');
  assert.equal(await find('#rank-log').isVisible(),false);
  assert.deepEqual(errors,[]);
  console.log('Animal behavior passed',viewport);
 }finally{await page.close()}
}

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{await Promise.all([exercise(browser,false),exercise(browser,true)])}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
