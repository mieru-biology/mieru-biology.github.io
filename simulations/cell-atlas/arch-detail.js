// Haloferax volcanii. All coordinates, including the interactive regions, use
// the atlas' 800 × 600 viewBox. The molecular pictures have independent scales.
const repeat = (n, draw) => Array.from({length:n}, (_,i) => draw(i)).join('')
const at = (x,y,body,transform='') => `<g transform="translate(${x} ${y}) ${transform}">${body}</g>`
const line = (d,color,width) => `<path d="${d}" stroke="${color}" stroke-width="${width}" fill="none"/>`
const spot = (key,body) => `<g data-spot="${key}">${body}</g>`
const rect = (x,y,w,h,r,color) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`
const ellipse = (x,y,rx,ry,color) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}"/>`
const shade = (id,colors) => `<radialGradient id="hv-${id}" cx=".35" cy=".22" r=".83">${colors.map((c,i) => `<stop offset="${i/(colors.length-1)}" stop-color="#${c}"/>`).join('')}</radialGradient>`
const svg = (title,defs,body) => `<svg xmlns="http://www.w3.org/2000/svg" class="model hv-detail" viewBox="0 0 800 600" role="img" aria-label="${title}" stroke-linecap="round" stroke-linejoin="round">
  <title>${title}</title><defs>${defs}</defs>${body}</svg>`

// Position the two oxygens separately. The carbonyl double bond is visible
// even when the plate scales down to a phone's width.
function lipidPlate(){
 const text=(x,y,s,c)=>`<text x="${x}" y="${y}" font-family="Arial, sans-serif" font-size="37" font-weight="600" text-anchor="middle" fill="${c}">${s}</text>`
 const formula=ether=>{
  const red='#b33f3c',stroke='#2f5051'
  return spot(ether?'ether':'ester',
   rect(26,50,348,172,22,'#fff')+
   rect(112,68,174,134,18,ether?'#f1ecfc':'#fff1db')+
   line('M82 157H126M166 157H'+(ether?204:224)+'M'+(ether?287:266)+' 157H309',stroke,4.6)+
   text(59,170,'G','#14664f')+text(146,170,'O',red)+
   text(245,170,ether?'CH₂':'C',ether?'#67418c':'#86511f')+
   text(333,170,ether?'R′':'R','#86511f')+
   (ether?'':text(245,111,'O',red)+line('M238 120V136 M252 120V136',red,4.6)))
 }
 const membrane=ether=>{
  const lipid=repeat(2,i=>at(0,0,
   line('M6 10L12 32L6 54L12 76L6 98L11 116','#b37c3c',6)+
   (ether?line('M12 32l7 -8M12 76l7 -8','#95542c',6):''),i?'scale(-1 1)':''))+
   ellipse(0,0,16.5,16.5,ether?'#946ac1':'#4298be')
  return spot(ether?'branched':'unbranched',
   rect(25,260,350,273,18,'#ffffff01')+
   repeat(7,i=>at(50+50*i,276,lipid)+at(50+50*i,521,lipid,'rotate(180)')))
 }
 const panel=ether=>rect(13,30,374,540,30,ether?'#f8f6fd':'#f4f9fb')+formula(ether)+membrane(ether)
 return svg('左はアーキアのエーテル結合と分岐鎖、右は細菌のエステル結合と直鎖の例','',
  panel(true)+at(400,0,panel(false)))
}

function layerPlate(){
 const defs=shade('petal',['fff7fd','f0caec','ce9ed5','a770b0'])+
  shade('arm',['ffe6f7','d1a8da','b281bb'])+
  shade('head',['defff8','84d4c2','389481'])+
  shade('sugar',['fff2c9','f6c66f','df8847'])
 // Oblique view of the outer lattice. Each ring is made of six
 // glycoproteins. The sheet is cut at the front to expose its attachments.
 const blade=`<path d="M12 -6 Q14 -19 32 -22 C54 -22 67 -8 63 6 Q53 20 35 15 C23 11 8 12 12 -6Z" fill="url(#hv-petal)" stroke="#996bb6" stroke-width="1.9"/>`+
  ellipse(45,-1,11,11,'url(#hv-arm)')+line('M22 -13Q31 -20 44 -16','#fff9',3)
 const rosette=repeat(6,i=>at(0,0,blade,'rotate('+(60*i)+')'))
 const rows=[6,5,6,5]
 let facets='',unit=''
 rows.forEach((n,j)=>{
  for(let i=0;i<n;i++){
   const x=400+126*(i-(n-1)/2),y=86+j*66
   const shape=at(x,y,rosette,'scale(1 .60)')
   if(i===4&&j===0)unit=shape
   else facets+=shape
  }
 })
 const anchor=repeat(5,i=>at(148+i*126,295,
   line('M-22 0Q-19 42 -12 67L-16 99M20 0Q17 44 7 61L13 106','#a77cae',12)+
   line('M-22 0Q-19 42 -12 67L-16 99M20 0Q17 44 7 61L13 106','#d6b1dc',6)+
   repeat(2,j=>ellipse(j?14:-16,38,9,15,'url(#hv-arm)'))+
   repeat(2,j=>ellipse(j?12:-16,98,9,14,'url(#hv-sugar)'))))
 const lipid=repeat(2,i=>at(0,0,
   line('M4 8L7 23L4 39L7 55L4 68M7 23l4 -5M7 55l4 -5','#d69c52',4),
   i?'scale(-1 1)':''))+ellipse(0,0,12.5,12,'url(#hv-head)')
 const film=rect(37,398,726,140,12,'#fff4d8')+
  repeat(26,i=>at(50+i*28,395,lipid)+at(50+i*28,540,lipid,'rotate(180)'))
 return svg('アーキアのS層と細胞膜の断面',defs,
  spot('slSheet',rect(105,82,588,208,20,'transparent')+facets)+spot('slUnit',ellipse(589,86,61,35,'transparent')+unit)+spot('slFilm',film)+spot('slAnchor',rect(114,321,570,67,20,'transparent')+anchor))
}

function nucleoidPlate(){
 const defs=shade('large',['ffebfc','dcbae9','a173be','795198'])+
  shade('small',['e1f7ff','8dc8ea','658ac5'])+
  `<radialGradient id="hv-aqua"><stop stop-color="#d3f1eb"/><stop offset=".8" stop-color="#e6f6f1"/><stop offset="1" stop-color="#f4fbf9" stop-opacity="0"/></radialGradient>`
 // No outline or membrane encloses the DNA. The path is one continuous loop.
 const loop='M239 315 C191 243 316 162 441 215 S670 412 559 437 S246 283 401 232 S666 234 610 342 S295 499 237 401 S363 293 474 348 S477 533 290 453 S94 238 207 266 S337 468 386 424 S272 238 350 204 S536 416 578 334 S357 285 301 337 S232 437 177 384 S168 283 276 323 S474 491 511 412 S473 209 394 278 S428 410 476 341 S498 161 588 203 S655 364 484 384 S276 374 239 315Z'
 const chromosome=line(loop,'#357092',10.5)+line(loop,'#78bde2',5.6)+line(loop,'#b5e0f7',1.5)
 const granule=`<path d="M-24 0 Q-27 -14 -13 -18 Q-3 -29 8 -19 Q22 -23 25 -6 Q29 4 14 5 Q0 0 -15 8 Q-22 8 -24 0Z" fill="url(#hv-large)" stroke="#875891" stroke-width="1.4"/>
  <path d="M-17 11 Q-8 3 0 6 Q17 3 19 11 Q20 20 8 23 Q0 24 -8 19 Q-20 21 -17 11Z" fill="url(#hv-small)" stroke="#5789aa" stroke-width="1.3"/>`
 const granules=[[83,212,34],[119,283,-22],[119,412,31],[180,483,-18],[232,529,16],[299,499,-15],[361,540,-54],[453,508,33],[543,522,49],[610,477,41],[680,413,-16],[717,333,34],[693,236,-37],[652,142,17],[500,123,-29],[409,150,-7],[386,83,62],[577,92,-40],[82,331,37],[336,135,-12]]
 const ribosomes=granules.map(([x,y,r],i)=>at(x,y,granule,'rotate('+r+') scale('+(i===13?1.55:.77+i%4*.068)+')')).join('')
 const fluid=ellipse(400,309,405,302,'url(#hv-aqua)')+
  repeat(130,i=>ellipse(57+i*173%685,77+(i*i*131+i*257)%453,1.8+(i%3),1.8+(i%3),i%2?'#8ec9be45':'#77b2b832'))
 // The double-helix inset magnifies only a short piece of DNA.
 const waves=['M71 123C94 64 119 64 142 123S190 182 213 123S261 64 284 123','M71 123C94 182 119 182 142 123S190 64 213 123S261 182 284 123']
 const helix=line('M81 170L253 281L288 132','#85acbd',2.6)+ellipse(177,123,137,89,'#bbdbec')+ellipse(177,123,134,86,'#f6fbff')+
  repeat(3,i=>repeat(5,j=>{
   const f=(j+1)/6,x=71+71*(i+f),dy=177*f*(1-f)
   return line(`M${x} ${123-dy} V123`,(i+j)%2?'#4ca895':'#ca84a1',5.5)+line(`M${x} 123 v${dy}`,(i+j)%2?'#e2b555':'#8a90d7',5.5)
  }))+line(waves[0],'#4b79b2',10)+line(waves[1],'#299cbd',10)+line('M116 82Q130 92 142 123Q151 148 162 157','#4b79b2',10)
 return svg('主染色体DNAの折りたたみと周囲の細胞質',defs,
  spot('hvWater',fluid)+spot('hvDNA',ellipse(400,330,209,110,'transparent')+chromosome)+spot('hvRib',ribosomes)+spot('hvHelix',helix))
}

export const archDetails={
 archLayer:{
  name:'S層（細胞表層）',en:'S-layer',color:'#c399c9',
  intro:'好塩性アーキアの一種 H. volcanii の表面です。上の格子が細胞の外側、下の二分子膜が細胞膜です。',
  parts:[
   ['slSheet','S層',178,218,'糖タンパク質が規則正しく並んだ層です。細胞の形を支え、表面を保護します。'],
   ['slFilm','細胞膜',190,473,'緑の親水性の頭部が膜の両面に並び、枝分かれした疎水性の鎖は膜の内側で向かい合います。'],
   ['slUnit','六量体',556,86,'糖タンパク質が6個集まった単位です。ここでは平らな部分を示しており、曲がった部分に見られる五量体は省いています。'],
   ['slAnchor','膜への固定',639,350,'S層の糖タンパク質の一部が膜の方へ伸び、膜につながります。紫の軸と黄色の部分で固定の様子を模式的に示しています。']
  ],draw:layerPlate
 },
 archMem:{
  name:'細胞膜（アーキア）',en:'Archaeal membrane',color:'#78bfae',
  intro:'左はアーキア H. volcanii、右は細菌の膜脂質の例です。上は結合の拡大図、下は二分子膜です。G はグリセロール側、R と R′ は鎖の残りを表します。',
  parts:[
   ['ether','エーテル結合',118,190,'左の赤い酸素原子（O）は2つの炭素の間にあります。アーキアの代表的な膜脂質では、グリセロールにイソプレノイド由来の鎖がエーテル結合でつながります。'],
   ['branched','分岐した鎖',162,445,'H. volcanii の代表的な膜脂質では、枝分かれした疎水性の鎖が2本あります。紫の頭部から伸びる鎖の枝に注目しましょう。'],
   ['ester','エステル結合',680,190,'右ではグリセロール側の酸素に続く炭素にもう1つの酸素が二重結合しています。C＝O がエーテル結合と見分ける手掛かりです。'],
   ['unbranched','直鎖の例',640,446,'細菌の脂肪酸由来の鎖には、図のように枝分かれのないものがあります。鎖の長さや分岐、二重結合の有無は脂質によって異なります。']
  ],draw:lipidPlate
 },
 archDNA:{
  name:'核様体とDNA',en:'Nucleoid',color:'#669ecb',
  intro:'青い糸が集まる領域を核様体と呼びます。DNAを包む核膜はありません。左上はDNAの一部を拡大した図です。',
  parts:[
   ['hvHelix','DNAの二重らせん',100,123,'DNAは2本の鎖がらせん状に巻いた構造をもちます。2本の鎖の間で塩基が対をつくります。'],
   ['hvDNA','染色体DNA',237,401,'H. volcanii は環状の主染色体を複数コピーもちます。ここでは折りたたまれた1本の主染色体を模式的に示しました。'],
   ['hvRib','リボソーム',652,142,'紫と水色の部分は大小2つのサブユニットを表します。アーキアの細胞質にあるリボソームは70S型で、タンパク質を合成します。'],
   ['hvWater','細胞質基質',624,434,'DNAやリボソームの周囲を満たす水溶液です。核膜による仕切りがなく、核様体の内側と外側で連続しています。']
  ],draw:nucleoidPlate
 }
}
