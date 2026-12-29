import {rendered} from './microbe-plates.js?v=microbe-v1'
const alt={
 bacteria:'大腸菌型の細菌の断面。棒状の菌体の各所から6本の長い鞭毛と多数の短い線毛が伸びています。中央に紫の染色体DNA、両端近くにオレンジ色のプラスミドがあります。',
 arch:'好塩性アーキアの断面。紫のS層の内側に細胞膜があり、中央には折り重なった青いDNAが見えます。',
 pg:'細菌の表層。上から外膜、黄色い網目状のペプチドグリカン層、細胞膜が見えます。',
 mem:'細胞膜を構成するリン脂質二重層と、膜を貫くチャネルの断面です。',
 flag:'基部から伸びた軸が、曲がったフックを介してらせん状の鞭毛繊維につながる様子です。',
 pili:'菌体の表面から伸びる短い線毛。タンパク質の並び方と菌体から伸びる部分を拡大しています。',
 dna:'紫の糸状の染色体DNAと、オレンジ色の小さな環状のプラスミドです。周囲に核膜はありません。',
 rib:'70Sリボソーム。上下のサブユニットの間をmRNAが通り、大サブユニットからポリペプチド鎖が伸びています。',
 cyto:'細胞質基質にある複数のリボソームが同じmRNAを読み取り、それぞれがポリペプチド鎖を合成する様子です。',
 archLayer:'糖タンパク質が規則的に並ぶS層と、その下にある細胞膜。濃い紫は六量体1個です。',
 archMem:'左はアーキアのエーテル結合と枝分かれした鎖、右は細菌のエステル結合と直鎖の例です。',
 archDNA:'青い糸状の染色体DNA、紫と水色のリボソームとその周囲の細胞質基質。左上にDNAの二重らせんの拡大図があります。'
}
const palette={
 bacteria:{pili:'#278f9f',pg:'#ce8f1e',mem:'#e67139',plasmid:'#e36f29',flag:'#235f9e',rib:'#28589d',dna:'#8c4ca9',cyto:'#dfb260'},
 arch:{archLayer:'#b15da6',archMem:'#834b9d',archDNA:'#2f76b4',rib:'#814da9',cyto:'#dbac71'},
 pg:{om:'#259fa7',pgLayer:'#da9b23',peri:'#85a7c0',innerMem:'#eb7f46'},
 mem:{head:'#ea794c',tail:'#db9c4b',channel:'#178aaf',bilayer:'#307875'},
 flag:{hook:'#e68c24',motor:'#8a5ebc',filament:'#235f9e'},
 pili:{shaft:'#258ca4',base:'#31bbc0'},
 dna:{chromosome:'#8545a0',extra:'#e5682a'},
 rib:{small:'#25adbc',chain:'#eb6538',rna:'#ec971a'},
 archLayer:{slSheet:'#c574b7',slUnit:'#8641a2',slFilm:'#ac66ce',slAnchor:'#e29b3f'},
 archMem:{ether:'#d95142',ester:'#bd4029',branched:'#9257bb',unbranched:'#eb8436'},
 archDNA:{hvDNA:'#4173b1',hvHelix:'#3595b5',hvRib:'#8559bb',hvWater:'#8dcdc9'}
}
const locationY={
 bacteria:{pili:-.245,plasmid:-.423,dna:-.594,mem:-.767,flag:.128,rib:.304,cyto:.531,pg:.774},
 arch:{archLayer:-.156,archDNA:-.433,archMem:-.724,rib:.274,cyto:.642},
 pg:{om:-.273,pgLayer:-.536,peri:.614,innerMem:.837},
 mem:{head:-.371,tail:-.730,channel:.337,bilayer:.713},
 flag:{hook:-.225,motor:-.769,filament:.205},
 pili:{shaft:-.288,base:.722},
 dna:{chromosome:-.356,extra:.791},
 rib:{large:-.32,small:-.726,chain:.211,rna:.674},
 cyto:{solution:-.26,particles:.428},
 archLayer:{slSheet:-.29,slFilm:-.766,slUnit:.147,slAnchor:.567},
 archMem:{ether:-.228,branched:-.688,ester:.151,unbranched:.757},
 archDNA:{hvHelix:-.18,hvDNA:-.646,hvRib:.267,hvWater:.70}
}
const mobile={
 bacteria:{pili:[173,92],plasmid:[116,285],dna:[313,405],mem:[91,457],flag:[723,92],rib:[559,108],cyto:[629,336],pg:[529,451]},
 arch:{archLayer:[132,79],archDNA:[180,231],archMem:[59,422],rib:[638,128],cyto:[636,411]},
 archMem:{ether:[-.65,.75],ester:[.72,.83],branched:[-.65,.8],unbranched:[.96,.24]},
 archDNA:{hvHelix:[-.96,.5],hvDNA:[-.7,.86],hvRib:[.88,-.53],hvWater:[.83,.63]},
 mem:{head:[-.92,-.76],tail:[-.56,.82],channel:[.61,-1],bilayer:[.12,1]},
 flag:{hook:[-.75,-.81],motor:[-.97,.3],filament:[.82,-.77]},
 cyto:{solution:[-.78,-.83],particles:[.82,-.85]}
}
function illustration(type,id){
 const {uri,hot,pins}=rendered[type][id]
 const areas=Object.entries(hot).map(([k,d])=>'<g data-spot="'+k+'">'+d+'</g>').join('')
 const markers=Object.entries(pins).map(([k,[x,y]])=>'<circle data-target="'+k+'" cx="'+x+'" cy="'+y+'" r="15" fill="none" stroke="#127558" stroke-width="2.5" opacity="0" pointer-events="none"/>').join('')
 return '<svg xmlns="http://www.w3.org/2000/svg" '+(type===id?'data-cell="'+type+'" ':'')+'class="model cell-illustration renderPlate" role="img" aria-label="'+alt[id]+'" viewBox="0 0 800 600"><image width="800" height="600" pointer-events="none" href="'+uri+'"/><g fill="transparent">'+areas+'</g><g class="hotMarkers">'+markers+'</g></svg>'
}
const intro={
 flag:'全体図の長い青い鞭毛を1本取り出し、細胞の表面にある根元を拡大しました。基部が回転し、フックを介して鞭毛繊維に回転が伝わります。',
 dna:'紫の糸が集まった領域が核様体です。周囲に核膜はありません。右には、染色体とは別の小さな環状DNAを描いています。',
 archDNA:'青い糸が集まった領域が核様体です。周囲に核膜はありません。左上では、DNAの一部をさらに拡大しています。',
 rib:'細胞質の70Sリボソームを拡大しました。大サブユニット（50S）と小サブユニット（30S）の間をmRNAが通っています。図ではtRNAなどを省いています。',
 archMem:'左はアーキア（H. volcanii）、右は細菌の膜脂質の例です。上段では赤い酸素原子の数と位置、下段では鎖の枝分かれに注目しましょう。Gはグリセロール側、RとR′は鎖の残りを表します。'
}
const desc={
 pg:{om:'細胞膜のさらに外側にある膜で、一部の物質が菌体内に入りにくくなります。外側に突き出す緑の鎖は、リポ多糖の糖鎖です。',peri:'外膜と細胞膜の間にある領域です。ペプチドグリカンの網目のほか、物質の分解や輸送に関わるタンパク質などが含まれます。'},
 mem:{head:'リン脂質の水になじみやすい部分です。細胞膜の両面に並び、ペリプラズムと細胞質基質のそれぞれに向きます。'},
 dna:{extra:'オレンジ色の輪は、染色体とは別に複製されるプラスミドです。小さな環状DNAを例にしています。プラスミドをもたない細菌もいます。'},
 archLayer:{slFilm:'紫色の親水性の頭部が膜の両面に並び、枝分かれした疎水性の鎖が内側で向かい合います。',slSheet:'糖タンパク質が規則正しく並び、細胞の形を支え、表面を保護します。黄色の小さな粒は糖鎖を表します。',slUnit:'濃い紫色で示した部分は、糖タンパク質が6個集まった単位です。曲がった部分などに見られる五量体は省略しています。'},
 archDNA:{hvDNA:'H. volcanii は、環状の主染色体を複数コピーもちます。ここでは折りたたまれた主染色体のうち1本を模式的に示しました。'},
 cyto:{particles:'1本のmRNA（オレンジ色）に複数のリボソームが結合し、それぞれがアミノ酸をつないでポリペプチド鎖（赤や黄色の連なり）をつくっています。'}
}
function attachPlasmid(reading,active){
 if(!active)return
 const btn=document.createElement('button')
 btn.type='button';btn.className='inspect-core inspect-plasmid';btn.textContent='プラスミドを単独で見る'
 reading.querySelector('p').append(' ',btn)
 btn.onclick=()=>{
  const dialog=document.createElement('dialog')
  dialog.className='core-alone plasmid-alone'
  dialog.setAttribute('aria-labelledby','plasmidTitle')
  dialog.innerHTML='<form method="dialog"><button type="submit" aria-label="閉じる">×</button></form><h2 id="plasmidTitle">プラスミド</h2><img alt="輪のように閉じた二重らせん構造の環状DNA" src="'+rendered.bacteria.plasmid.uri+'"><p>オレンジ色と赤色の2本の鎖をたどってみましょう。二重らせんをつくりながら、それぞれが輪になって閉じています。実際の長さや巻き数は省略しています。</p><button type="button" class="return-nuc">染色体DNAと見比べる</button>'
  ;(document.fullscreenElement||document.body).append(dialog)
  dialog.querySelector('.return-nuc').onclick=()=>dialog.close()
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
  dialog.onclose=()=>{dialog.remove();btn.focus({preventScroll:true})}
  dialog.showModal()
 }
}
export function microbeView(type){
 const data=rendered[type],colors=palette[type]
 return {
  render(cell){
   const note=type==='bacteria'?'大腸菌型の細菌の例です。長い青色の鞭毛を6本、短い緑色の線毛を多数描いています。鞭毛の本数や有無は細菌によって異なります。':'好塩性アーキア Haloferax volcanii の例です。細胞膜の外側を覆うS層と、核膜に包まれずに広がる青いDNAに注目しましょう。'
   return {...cell,note,colors,pins:Object.entries(data[type].pins).map(([key,[x,y]])=>[key,x,y]),draw:()=>illustration(type,type)}
  },
  part(id,item){
   const parts=item.parts.filter(([k])=>data[id].pins[k]).map(([k,n,,,old])=>{
    const [x,y]=data[id].pins[k]
    return [k,n,x,y,desc[id]?.[k]||old]
   })
   return {...item,parts,draw:()=>illustration(type,id),intro:intro[id]||item.intro,color:colors[id]}
  },
  rendererInfo(id,k){
   const side=locationY[id][k]
   return {right:side>0,lineY:Math.abs(side),crop:data[id].pins[k][2],offset:id===type?undefined:mobile[id]?.[k],swatch:palette[id]?.[k]}
  },
  partSwatch(id,k){return k==='particles'?colors.rib:undefined},
  numberOffset(id,p,scale){
   const [x,y]=mobile[id][p.key],dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy)||1
   const k=Math.max(24/d,Math.min(46/d,scale))
   return [dx*k,dy*k]
  },attachPlasmid
 }
}
