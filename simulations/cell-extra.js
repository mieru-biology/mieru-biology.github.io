// Level-specific text for the current atlas. Drawings come from the active view.
export const notes={
  archLayer:["細胞を覆う規則的なタンパク質層。", "H. volcanii では糖タンパク質が二次元格子を形成し、形態や表層の安定性に関わる。", "細菌のペプチドグリカンとは異なる。古細菌の表層成分には種による違いがある。"],
  archDNA:["核膜に囲まれないDNAの領域。", "H. volcanii の主染色体は環状DNAで、ほかの複製単位もある。図では主なDNAの折りたたみを代表的に示す。", "古細菌は原核生物だが、転写やDNAに関連する機構には真核生物との共通点もある。"],
  yeastWall:["浸透圧から細胞を守り、形を維持する。", "主にβ-グルカン、マンノタンパク質、少量のキチンで構成される。植物のセルロース壁とは異なる。", "出芽の際には細胞壁を局所的に再構成し、母細胞と娘細胞の間に隔壁を形成する。"],
  mem:["細胞の内外を隔てる。", "リン脂質二重層と膜タンパク質からなる選択的な境界。", "輸送体・チャネル・受容体が物質輸送や情報伝達を担う。"],
  cyto:["細胞内の液状部分。", "水・イオン・酵素などを含み、多くの代謝反応が進む。", "解糖系は細胞質基質で進む。細胞質全体とは区別する。"],
  nuc:["DNAを収め、遺伝情報を利用する。", "二重の核膜と核膜孔を備え、内部にクロマチンがある。核膜間腔と小胞体内腔は連続する。", "核膜孔を介してRNAやタンパク質が選択的に輸送される。"],
  mito:["呼吸によりATPを合成する。", "外膜・内膜・膜間腔・マトリックスをもつ。内膜のひだはクリステ。", "クエン酸回路は主にマトリックス、電子伝達系とATP合成酵素は内膜にある。独自のDNAとリボソームをもつ。"],
  yeastER:["タンパク質や脂質の合成・輸送に関わる。", "核膜と連続する膜系で、細胞周辺にも広がる。リボソームが付着する領域もある。", "分泌タンパク質の合成・折りたたみ・初期修飾が行われる。"],
  yeastGol:["タンパク質などを加工・仕分けする。", "S. cerevisiae では典型的な積層を作らず、細胞質に分散するシス槽として存在する。", "個々のシス槽が成熟しながら内容物を加工し、輸送小胞で物質を送り出す。"],
  bud:["母細胞から芽が成長して娘細胞になる。", "核分裂に伴って母細胞と芽に染色体が分配される。", "出芽酵母では核膜を保ったまま核が伸びる。細胞質が分かれ、隔壁が形成されてから、娘細胞が母細胞から離れる。"],
  pd:["隣の植物細胞とつながる。", "細胞壁を貫く膜で裏打ちされた通路。", "細胞間の物質・情報の移動に関わる。"],
  archMem:["細胞の内外を隔てる膜。", "アーキアの膜脂質では、一般にグリセロールとイソプレノイド鎖がエーテル結合で結ばれる。", "H. volcanii は主にジエーテル脂質の二分子膜をもつ。種によってはテトラエーテル脂質が膜を貫き、一分子膜をつくる。"],
  vac:["アミノ酸やイオンなどを蓄える。", "液胞膜で囲まれ、内部には物質を分解する酵素がある。", "液胞膜のポンプがATPを使って水素イオンを運び、液胞の内部を酸性に保つ。"],
  rib:["タンパク質を合成する。", "rRNAとタンパク質でできた大小２つのサブユニットからなる。", "mRNAのコドンに対応するtRNAがアミノ酸を運び、ペプチド結合が形成される。"]
}

// Keep the explanation controls in the main atlas, next to the current plate.
export function showNotes(type,id,cell,organs){
 const el=key=>document.getElementById(key)
 const dialog=el('studyNotes'), level=el('level'), english=el('english')
 const keys=id?[id]:cell.pins.map(([key])=>key)
 el('studyTitle').textContent=(id?organs[id].name:cell.name)+'の解説'
 function render(){
  const text=el('studyText')
  text.replaceChildren()
  for(const key of keys){
   const item=organs[key]
   const heading=document.createElement('h3')
   const name=item.name+(english.checked?' / '+item.en:'')
   if(id) heading.textContent=name
   else {
    const link=document.createElement('a')
    link.href='#'+type+'/'+key
    link.textContent=name
    link.onclick=()=>dialog.close()
    heading.append(link)
   }
   const p=document.createElement('p')
   p.textContent=notes[key].slice(0,1+Number(level.value)).join('')
   if(key==='rib' && level.value!=='0')p.textContent+=type==='arch'?'アーキアの細胞質では70S。':'酵母の細胞質では80S。'
   text.append(heading,p)
  }
 }
 level.onchange=english.onchange=render
 render()
 const save=el('savePlate')
 const model=document.querySelector('#art svg')
 const source=model.querySelector('image[data-cell-image], .renderPlate image')
 if(source){
  save.href=source.href.baseVal
  save.download=[type,id].filter(Boolean).join('-')+'.webp'
 }else{
  const drawing=model.cloneNode(true)
  drawing.querySelectorAll('.lit').forEach(g=>g.classList.remove('lit'))
  drawing.setAttribute('width','800')
  drawing.setAttribute('height','600')
  const svg=new XMLSerializer().serializeToString(drawing)
  const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml;charset=utf-8'}))
  save.href=url
  save.download=[type,id].filter(Boolean).join('-')+'.svg'
  dialog.addEventListener('close',()=>URL.revokeObjectURL(url),{once:true})
 }
 dialog.showModal()
 dialog.scrollTop=0
}
