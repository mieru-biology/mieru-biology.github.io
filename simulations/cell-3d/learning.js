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
