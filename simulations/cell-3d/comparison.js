// Compare only structures represented in these five models. Missing structures
// in one model do not establish absence in the entire taxonomic group.
const nuclei=['nuc','nucleolus','pore','chrom'];
const basic={mem:'細胞膜',rib:'リボソーム',cyto:'細胞質基質'};
const commonEuk={nuc:'核',mito:'ミトコンドリア',er:'小胞体',gol:'ゴルジ体'};
const sets={
 animal:{...basic,...commonEuk,cent:'中心体'},
 plant:{...basic,...commonEuk,wall:'細胞壁',vac:'液胞',chl:'葉緑体',pd:'原形質連絡'},
 bacteria:{...basic,dna:'核様体',pg:'ペプチドグリカン層',flag:'鞭毛',pili:'線毛',plasmid:'プラスミド'},
 arch:{...basic,dna:'核様体',layer:'S層'},
 yeast:{...basic,...commonEuk,wall:'細胞壁',vac:'液胞',bud:'芽',scar:'出芽痕'}
};
const walls={
 animal:'細胞壁はありません。',
 plant:'細胞壁にセルロースを含みます。',
 bacteria:'細胞壁にペプチドグリカンを含みます。',
 arch:'この古細菌の表層は糖タンパク質のS層です。',
 yeast:'細胞壁にβ-グルカンやマンノタンパク質、キチンを含みます。'
};
const defaults={animal:'plant',plant:'yeast',bacteria:'arch',arch:'bacteria',yeast:'plant'};
export const defaultPair=type=>[type,defaults[type]];
export function comparisonFor(keys,names){
 const table=keys.map(k=>sets[k]);
 const byId=(model,id)=>id==='nuc'?nuclei:id==='er'&&model!=='yeast'?['rer','ser']:[id];
 const render=fn=>keys.map((k,i)=>names[k]+'　'+fn(k,table[i])).join('\n');
 const has=(t,id)=>Object.hasOwn(t,id);
 const entry=(name,prompt,description,match)=>({
   name,prompt,description,focus:keys.map((k,i)=>Object.keys(table[i])
     .filter(id=>match(id,k,table[1-i])).flatMap(id=>byId(k,id)))
 });
 return [
  entry('全体','何を根拠に、2つの細胞を見分けますか？',
    render((k,t)=>(t.nuc?'核膜で囲まれた核があります。':'DNAは核膜に囲まれていません。')+walls[k]),()=>false),
  entry('共通する構造','両方にある構造を3つ探そう。',
    '両方の模型で確認できる構造\n'+Object.keys(table[0]).filter(id=>has(table[1],id)).map(id=>table[0][id]).join('、')+'。\n同じ名前の構造でも、成分や形が異なる場合があります。',
    (id,k,other)=>has(other,id)),
  entry('異なる構造','片方の模型だけに見える構造を探そう。',
    render((k,t)=>Object.keys(t).filter(id=>!has(table[1-keys.indexOf(k)],id)).map(id=>t[id]).join('、')||'比較項目の範囲では独自の構造なし')+'\n代表的な構造の比較です。模型で省略した構造もあります。',
    (id,k,other)=>!has(other,id)),
  entry('核と核様体','DNAの周りに核膜が見えますか？',
    render((k,t)=>t.nuc?'核内のDNAは核膜に囲まれています。':'核膜はなく、DNAは核様体に集まります。'),
    id=>id==='nuc'||id==='dna'),
  entry('細胞の表層','細胞膜の外側にどんな構造がありますか？',
    render(k=>walls[k]),id=>['wall','pg','layer','mem'].includes(id)),
  entry('膜脂質','どちらも細胞膜をもちます。結合の違いは分子図で確認しよう。',
    render(k=>k==='arch'?'代表的な脂質はエーテル結合をもちます。':'代表的なグリセロリン脂質はエステル結合をもちます。'),
    id=>id==='mem'),
  entry('ミトコンドリア','呼吸に関わる内膜のひだを探そう。',
    render((k,t)=>t.mito?'ミトコンドリア内膜にクリステが見えます。':'ミトコンドリアはありません。'),
    id=>id==='mito'),
  entry('リボソーム','細胞質にある粒を見つけられますか？',
    render((k,t)=>t.nuc?'細胞質のリボソームは80S型です。':'細胞質のリボソームは70S型です。')+'\n粒の大きさと数は強調してあります。',
    id=>id==='rib')
 ];
}
