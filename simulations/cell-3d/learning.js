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
