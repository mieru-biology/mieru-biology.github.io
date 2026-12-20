// The current object is emphasized, while previously introduced structures
// stay in place. Nothing in the student's observation notes leaves this page.
export function sequence(type,gram){
 const dna=['dna','核様体','青い糸の周囲に、核膜にあたる境界があるか確かめよう。'];
 const rib=['rib','リボソーム','核様体の周囲にある小さな粒を探そう。転写が終わる前に翻訳が始まることもあります。'];
 const pg=['pg','細胞壁','ペプチドグリカン層の位置を確かめよう。どちらのグラム型で厚いだろう。'];
 return {
  arch:[
   ['layer','S層','細胞の外側に並ぶ糖タンパク質の格子を見よう。'],
   ['mem','細胞膜','S層の内側をたどり、膜との位置関係を確かめよう。'],
   ['dna','核様体','DNAの周りにもう一枚の膜があるか探そう。'],
   ['rib','70Sリボソーム','DNAの周囲に散らばる小さな粒を見つけよう。']
  ],
  yeast:[
   ['wall','細胞壁','母細胞の形とくびれの位置を確かめよう。'],
   ['mem','細胞膜','細胞壁の内側にある膜を芽までたどろう。'],
   ['nuc','核','核膜に囲まれた核はどちら側にあるだろう。'],
   ['vac','液胞','核と液胞の形、位置、膜を見比べよう。'],
   ['mito','ミトコンドリア','細胞の周辺に広がる構造をたどろう。'],
   ['er','小胞体','核膜の近くから膜の広がりを観察しよう。'],
   ['gol','ゴルジ体','散らばった扁平な袋を探そう。'],
   ['bud','芽・出芽痕','以前に芽が離れた場所はどこだろう。']
  ],
  animal:[['mem','細胞膜','細胞質を包む境界を確認しよう。'],['nuc','核','核の外側を包む二重の膜をたどろう。'],['rer','粗面小胞体','核の外膜からどこへつながるか、回して探そう。'],['gol','ゴルジ体','分泌タンパク質は小胞で運ばれ、ここで加工・仕分けされます。']],
  plant:[['wall','細胞壁','外側の厚い境界に注目。原形質分離で形を保つのはどの部分だろう。'],['mem','細胞膜','壁の内側の薄い境界をたどろう。水が出入りすると壁との間隔はどう変わるだろう。'],['vac','中央液胞','液胞膜の内側と外側を区別し、細胞質が広がる場所を予想しよう。'],['nuc','核','核と液胞の境界を横から見よう。核は細胞のどのあたりにあるだろう。'],['chl','葉緑体','液胞と細胞膜の間にいくつ見えるだろう。緑色の重なりにも注目しよう。'],['mito','ミトコンドリア','葉緑体とミトコンドリアの内側の膜を比べよう。']],
  bacteria:[['mem','細胞膜','細胞質を囲む膜を確認しよう。この例では膜の一部に呼吸鎖があります。'],
   ...(gram==='negative'?[['peri','ペリプラズム','細胞膜の外の領域です。次に、その中の薄い壁を重ねてみよう。'],pg,['outer','外膜','外膜と細胞膜の間を見よう。2枚の膜の間に何が入っているだろう。']]:[pg]),dna,rib,['flag','鞭毛','細胞の外に伸びるらせんを、根元から先までたどろう。']]
 }[type];
}
const sizes=[['植物細胞の長径',40000],['動物細胞の長径',20000],['葉緑体の長径',5000],['細菌の長さ',2000],['リボソームの直径',25],['脂質二重層の厚さ',5],['DNAの直径',2],['古細菌の長径',3000],['酵母の母細胞の長径',5000]];
export function sizeControls($){
 const update=()=>{
  let a=sizes[$('sizeA').selectedIndex],b=sizes[$('sizeB').selectedIndex];
  const max=Math.max(a[1],b[1]);
  $('sizeBars').innerHTML=[a,b].map(([name,value])=>'<p><span>'+name+'</span><b>'+(value>=1000?value/1000+' µm':value+' nm')+'</b></p><div style="width:'+value/max*100+'%"></div>').join('');
  if(a[1]<b[1])[a,b]=[b,a];
  $('sizeResult').textContent=a===b?'別の構造を選んで比べよう。':a[1]===b[1]?a[0]+'と'+b[0]+'はこの例では同じ長さです。':a[0]+'は'+b[0]+'の約'+(a[1]/b[1]).toLocaleString('ja-JP')+'倍です。'+
   (b[1]/a[1]*$('sizeBars').clientWidth<1?' 小さい方の棒は1画素未満です。':'');
 };
 for(const id of ['sizeA','sizeB']){
  $(id).innerHTML=sizes.map(([name])=>'<option>'+name+'</option>').join('');
  $(id).onchange=update;
 }
 $('sizeA').selectedIndex=2;$('sizeB').selectedIndex=3;$('ruler').ontoggle=update;update();
}
export function journal($){
 const notes=new Map();let active;
 for(const id of ['evidence','reason'])$(id).oninput=()=>{
  if(!active)return;
  notes.set(active,[$('evidence').value,$('reason').value]);
 };
 $('exportNotes').onclick=()=>{
  const rows=Array.from(notes).filter(([,values])=>values.some(v=>v.trim()));
  if(!rows.length){$('evidence').focus();return;}
  const content=rows.map(([key,[obs,why]])=>key+'\n観察した事実\n'+obs+'\n考えたこと\n'+why).join('\n\n');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['\uFEFF見える3D細胞　観察記録\n\n',content],{type:'text/plain;charset=utf-8'}));
  a.download='見える3D細胞_観察記録.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 };
 return key=>{
  active=key;
  [$('evidence').value,$('reason').value]=notes.get(active)||['',''];
 };
}
export function plot($,fn,t,c){
 const X=u=>24+298*u,Y=v=>75-56*v;
 if($('osmGraph').dataset.c!==String(c)){
  $('osmGraph').dataset.c=String(c);
  const points=Array.from({length:101},(_,i)=>fn(i/100,c));
  for(const [key,id] of [['volume','vol'],['pressure','pressure']])
   $(id+'Curve').setAttribute('d',points.map((s,i)=>(i?'L':'M')+X(i/100).toFixed(1)+' '+Y(s[key]).toFixed(1)).join(' '));
 }
 const state=fn(t,c);
 $('osmoticValue').textContent=(1/state.volume).toFixed(2);
 for(const [key,id] of [['volume','vol'],['pressure','pressure']]){
  $(id).textContent=state[key].toFixed(2);
  $(id+'Point').setAttribute('cx',X(t));$(id+'Point').setAttribute('cy',Y(state[key]));
 }
 $('timeMark').setAttribute('transform','translate('+X(t)+' 0)');
 $('water').textContent=(t>=.55?'水に交換後。':'最初の外液中。')+
  ({in:'正味で水が細胞内へ入ります。',out:'正味で水が細胞外へ出ます。',none:'水の出入りがつり合っています。'})[state.flow]+' 濃度は相対値です。';
}
