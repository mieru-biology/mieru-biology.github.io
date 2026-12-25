// T4 in side view, for the size strip only. The cutaway, proteins and
// projected fibers are schematic. See PMC2483488, PMC9958956, PMC6911207.
export function phageArt(){
 const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
 const f=n=>Math.round(n*100)/100
 const p=(d,c='none',s='none',w=1,o=1)=>`<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}" opacity="${o}"/>`
 const line=(d,s,w,o)=>p(d,'none',s,w,o)
 const e=(x,y,a,b,c,s='none',w=1)=>`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${a}" ry="${b}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`
 const at=(x,y,angle,body)=>`<g transform="translate(${f(x)} ${f(y)}) rotate(${f(angle)})">${body}</g>`
 const colors={
  shell:'efeaff c5b4ee 9782c9 4b397f',cap:'fdf9ff dacdfb ab95db 7158aa',
  copper:'fff8c8 ffac55 e98640 a94c30',cavity:'6f4780 553674 352454 271941',
  collar:'e2fff7 71daca 38a7ad 1e637c',blue:'f4ffff a8deed 60aacb 245884',
  rim:'f1fdff bce7f1 8cb6c7 456c8a'
 }
 const gradient=Object.entries(colors).map(([id,list])=>
  `<radialGradient id="${id}" cx=".3" cy=".22" r=".85">`+
   list.split(' ').map((c,i)=>`<stop offset="${f(i/3)}" stop-color="#${c}"/>`).join('')+'</radialGradient>').join('')
 const shell='M8 0L77 -118L255 -125L330 -13V13L254 120L83 125Z'
 const opening='M64 -12L103 -68L224 -75L279 -16L246 64L136 78L79 39Z'
 const ring=n=>repeat(n,i=>at(0,0,360*i/n,e(8,0,4.8,4.3,n===5?'url(#copper)':'url(#cap)',n===5?'#814637':'#654991',.85)))+
   e(0,0,3.7,3.7,n===5?'#804522':'#604986')+e(-.5,-.65,1.65,1.65,n===5?'#f6be68':'#beabe6')
 const defs='<defs>'+gradient+
  '<clipPath id="head">'+p(shell,'white')+'</clipPath><clipPath id="window">'+p(opening,'white')+'</clipPath>'+
  '<g id="hex">'+ring(6)+'</g><g id="pent">'+ring(5)+'</g></defs>'

 // The visible crystal faces retain their edges under the projected lattice.
 const lattice=repeat(12,i=>repeat(13,j=>{
  const x=4+26*j+(i%2)*13,y=-122+22.5*i
  return `<use xlink:href="#hex" transform="translate(${x} ${y}) rotate(30)"/>`
 }))
 const hull=p(shell,'url(#shell)','#493675',4)+
  '<g clip-path="url(#head)">'+lattice+
   p('M8 0L77 -118L83 5Z','#7554ac','none',0,.24)+
   p('M77 -118L255 -125L83 5Z','#ffffff','none',0,.31)+
   p('M255 -125L254 -9L330 -13Z','#534488','none',0,.22)+
   p('M8 0L83 5L83 125Z','#281946','none',0,.4)+
   p('M83 125L254 -9L254 120Z','#281946','none',0,.26)+
   p('M254 120L254 -9L330 -13L330 13Z','#442a71','none',0,.47)+
   line('M8 0L83 5L77 -118M83 125V5L255 -125L254 -9L83 125M254 120V-9L330 -13','#483273',2.7,.76)+
   line('M11 -2L85 3L80 -117M85 5L255 -122M86 123L254 -12','#f7edff',1.5,.87)+
   '</g>'+line(shell,'#523d80',3.5)+
  [[13.2,0],[79,-113],[251,-119],[251,115],[85,119]].map(([x,y])=>`<use xlink:href="#pent" transform="translate(${x} ${y}) rotate(36)"/>`).join('')

 // Coiled double-stranded DNA in a cutaway. The two tracks here represent
 // the edges of a single DNA ribbon. Its turns are drawn for legibility.
 const coil=(d,i)=>line(d,'#8b3831',9)+line(d,i%2?'#ef9249':'#ffbd64',6)+line(d,'#fff5c4',1.75,.86)
 const dna=repeat(15,i=>at(28+i*16,0,0,coil('M5 -100C-36 -54 33 -13 1 42S22 111 32 106',i)))+
  repeat(4,i=>at(0,13*i,0,coil('M49 -97C83 -109 133 -11 191 -57S266 -56 300 -80',i)))+
  repeat(2,i=>at(0,i*16,0,coil('M72 67C184 3 187 103 262 -3Q273 -30 311 -24',i)))
 const interior=p(opening,'url(#cavity)','#534076',12)+
  '<g clip-path="url(#window)">'+dna+line(opening,'#26173b',15,.49)+'</g>'+
  line(opening,'#f1e7ff',4.6)+line('M78 42L137 81L248 67L283 -15','#9e82cd',2)
 const collar=repeat(3,i=>e(327+13*i,0,12,[30,45,35][i],'url(#collar)','#145d70',2.3))+
  repeat(8,i=>e(349,-35+i*10,6.2,5.6,'url(#collar)','#205472',1.25))
 const whiskers=[-1,1].map(s=>repeat(2,i=>{
  const y=s*(44+32*i),d=`M342 ${s*(25+9*i)}Q378 ${y} 438 ${y+s*8}`
  return line(d,'#2f7987',5)+line(d,'#97e2d7',1.75)+e(438,y+s*8,4.2,4.2,'url(#collar)','#22647b',1.3)
 })).join('')
 // 23 rings of six subunits, advancing around the sheath. Only the front
 // hemisphere is drawn. Shading at the edges conveys the cylindrical shape.
 const sheath=p('M353 -30H580V30H353Z','#346d93','#24476c',3)+repeat(23,i=>{
  const x=359+i*9.7
  return repeat(6,j=>{
   const a=(j*60+i*17.2)*Math.PI/180,z=Math.cos(a)
   if(z<0)return ''
   const y=29*Math.sin(a)
   return at(x,y,18,e(0,0,7.6,f(5.4+z*7.5),'url(#blue)','#2d6288',1.35)+
    line('M-4 -2Q-3 -6 1 -5','#efffff',1.65,.68))
  })
 })
 const plate=p('M565 -20L577 -55H601L619 -35V35L601 55H577L565 20Z','url(#shell)','#50447a',3)+
  e(579,0,13,57,'url(#cap)','#553879',2)+
  repeat(6,i=>e(588+9*Math.sin(i*Math.PI/5),-48+i*19,12,12,'url(#shell)','#42346d',2))+
  repeat(5,i=>e(602+9*Math.sin(i*Math.PI/4),-44+i*22,10,11,'url(#collar)','#245d72',1.75))+
  p('M617 -10L659 0L617 10Z','url(#copper)','#944932',2)+line('M620 -4L645 0','#fff2ad',2)+
  e(617,0,6,14,'url(#rim)','#3e5a7e',1.8)
 // Three pairs of long tail fibers. Each has two distinct segments with
 // a compact hinge between them. Depth changes the projected lengths.
 function fiber(sign,i){
  const [x0,y0,x1,y1,x2,y2]=[[595,28,464,105,653,156],[578,54,461,251,690,358],[590,43,463,175,735,237]][i]
  const ink=['#65899c','#235a79','#23516c'][i],width=[7,9,10][i]
  const rod=d=>line(d,ink,width)+line(d,i?'#75bfd4':'#acccd4',width*.56)+line(d,'#d5f5fc',width*.16)
  const d=rod(`M${x0} ${y0}L${x1} ${y1}L${x2} ${y2}`)+
   e(x0,y0,8,8,'url(#collar)',ink,2)+e(x1,y1,8.5,8.5,'url(#blue)',ink,2.5)+
   [0.31,.5,.72,.83,.91].map(t=>at(x1+(x2-x1)*t,y1+(y2-y1)*t,Math.atan2(y2-y1,x2-x1)*180/Math.PI,
    e(0,0,t<.8?7:5,6.6,'url(#rim)',ink,1.7))).join('')+
   e(x2,y2,5.5,5.5,'url(#blue)',ink,1.7)
  return `<g transform="scale(1 ${sign})">${d}</g>`
 }
 const pair=i=>fiber(-1,i)+fiber(1,i)
 const drawing=pair(0)+pair(1)+sheath+plate+whiskers+collar+hull+interior+pair(2)
 // x=0 at the crown and x=660 at the tip of the axial spike. Neither
 // the margin nor the protruding fibers contribute to the 220 nm example.
 const svg='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="-5 -370 752 740" stroke-linecap="round" stroke-linejoin="round">'+defs+drawing+'</svg>'
 return {svg,reference:660}
}
