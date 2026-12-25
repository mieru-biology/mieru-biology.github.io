// ATP(4−), PubChem CID 5461108. The two views share one layout.
// Haworth projection: N9 and C5′ are above the ring, both OH groups below it.
// Only the end-to-end span of the small schematic is used for comparison.
const blue='#154f82',violet='#634393',gold='#874c08',red='#b43f22'
const outline='M640 169L600 114L640 59L704 80L763 46L822 80V148L763 182L704 148Z'
const ribose='M424 254L525 218L621 254L566 324H478Z'
const phosphates=[74,186,298]
const draw=(d,c,w,f='none')=>`<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}"/>`
const disc=(x,y,r,fill,stroke='none',width=0)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`
const label=(x,y,t,fill,size=31)=>`<text x="${x}" y="${y+size*.35}" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="${size}" fill="${fill}">${t}</text>`
const gradient=(id,light,mid,dark)=>`<radialGradient id="${id}" cx=".32" cy=".21" r=".85"><stop stop-color="${light}"/><stop offset=".46" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></radialGradient>`
function compact(){
 const sphere=(x,y,r,id,c)=>disc(x,y,r,'url(#'+id+')',c,4)+disc(x-r*.32,y-r*.43,r*.2,'#ffffffaa')
 const base=(x,y,r=16)=>sphere(x,y,r,'a',blue)
 const sugar=(x,y,r=16)=>sphere(x,y,r,'r',violet)
 const oxygen=(x,y)=>sphere(x,y,15,'o','#a96710')
 const defs=gradient('a','#f5fdff','#88cafa','#4487c3')+gradient('r','#faf5ff','#c7adef','#8661ba')+
  gradient('p','#fffacc','#ffcf4f','#ef930e')+gradient('o','#fffde9','#ffe5a7','#e9ac3f')
 const chain=draw('M18 160H415',gold,12)+phosphates.map(x=>
  draw('M'+x+' 99V222',gold,11)+oxygen(x,99)+oxygen(x,222)+sphere(x,160,32,'p',gold)).join('')+
  [18,130,242,354].map(x=>oxygen(x,160)).join('')
 const ring=draw('M415 160L424 254M478 324V390M566 324V390',violet,12)+
  draw(ribose,violet,11,'url(#r)')+draw('M478 324H566',violet,16)+
  sugar(415,160,14)+sugar(525,218)+sugar(478,390)+sugar(566,390)
 const adenine=draw(outline,blue,11,'url(#a)')+draw('M704 80V148M763 46V-16',blue,11)+
  draw('M613 114L640 77M686 95V135M763 65L802 87M805 140L776 157',blue,6)+
  base(640,59)+base(822,80)+base(763,182)+base(763,-16,18)
 return '<defs>'+defs+'</defs>'+chain+ring+adenine+draw('M621 254L640 169',red,14)+base(640,169)+sugar(621,254,12)
}
function structure(){
 const atom=(x,y,s,c)=>disc(x,y,17,'white')+label(x,y,s,c)
 const negative=(x,y,side=1)=>atom(x,y,'O',gold)+label(x+side*21,y-11,'−',gold,24)
 // The two bridging O atoms between P centres and the ester O at C5′
 // are distinct from the terminal (nonbridging) oxygens.
 const chain=draw('M18 160H397',gold,4)+negative(18,160,-1)+
  phosphates.map((x,i)=>
   draw(`M${x-5} 116V149M${x+5} 116V149M${x} 171V207`,gold,3.5)+
   disc(x,160,22,'#ffe497')+label(x,160,'P',gold)+
   atom(x,99,'O',gold)+negative(x,222)+atom(x+56,160,'O',gold)+
   label(x,49,['γ','β','α'][i],gold,29)).join('')
 const ring=draw(ribose,violet,4,'#eee5ff')+draw('M478 324H566',violet,9)+
  draw('M416 178L424 254M478 324V372M566 324V372',violet,4)+
  atom(525,218,'O',violet)+label(415,160,'C',violet)+label(443,160,'H₂',violet)+
  label(478,390,'O',violet)+label(454,390,'H',violet)+label(566,390,'O',violet)+label(590,390,'H',violet)+
  [[651,256],[596,324],[449,324],[394,255],[415,118]].map(([x,y],i)=>label(x,y,(i+1)+'′',violet,26)).join('')
 // Purine ring: N7=C8, C4=C5, C6=N1 and C2=N3. The exocyclic
 // amino group is attached at C6, and N9 is bonded to C1′.
 const adenine=draw(outline,blue,4,'#deefff')+draw('M704 80V148M763 46V0',blue,4)+
  draw('M614 114L641 78M693 88V140M763 59L803 82M811 142L773 164',blue,3.5)+
  label(763,-18,'N',blue)+label(791,-18,'H₂',blue)+
  atom(640,59,'N',blue)+atom(822,80,'N',blue)+atom(763,182,'N',blue)
 const glycosidic=draw('M621 254L640 169',red,8)+atom(640,169,'N',blue)+label(658,189,'9',blue,23)
 return chain+ring+adenine+glycosidic
}
export function atpArt(detail=false){
 // The compact drawing runs from x=1 to x=840 including the end strokes.
 const box=detail?'-14 -45 866 464':'-3 -40 847 452'
 const title=detail?'ATP⁴⁻の構造式。赤い線はアデニンのN9とリボースの1′炭素の間の結合。':'ATPの模式図'
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" stroke-linecap="round" stroke-linejoin="round"><title>${title}</title>${detail?structure():compact()}</svg>`
 return {svg,reference:839}
}
