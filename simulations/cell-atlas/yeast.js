// Budding yeast before nuclear division. The wall and membrane each follow
// one continuous contour around the mother and daughter compartments.
const contour='M536 127C447 59 288 80 177 164C49 260 25 444 147 529C274 618 491 559 585 429C629 368 637 298 619 246Q613 229 635 231C705 237 765 178 754 107C745 41 676 9 613 38C574 56 565 87 557 116Q552 139 536 127Z'
const paint=(prop,value)=>/^#[0-9a-f]{8}$/i.test(value)?
 `${prop}="${value.slice(0,7)}" ${prop}-opacity="${(parseInt(value.slice(7),16)/255).toFixed(3)}"`:
 `${prop}="${value}"`
const path=(d,fill,stroke='none',w=0)=>`<path d="${d}" ${paint("fill",fill)} ${paint("stroke",stroke)} stroke-width="${w}"/>`
const line=(d,c,w=1)=>path(d,'none',c,w)
const oval=(x,y,a,b,f,s='none',w=0)=>f.startsWith('url(')?
 path(`M${x-a} ${y}a${a} ${b} 0 1 0 ${a*2} 0a${a} ${b} 0 1 0 ${-2*a} 0Z`,f,s,w):`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" ${paint("fill",f)} ${paint("stroke",s)} stroke-width="${w}"/>`
const at=(x,y,a,k,s)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${s}</g>`
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const grad=id=>'url(#ys-'+id+')'
const spot=(id,svg)=>`<g data-spot="${id}" class="ys-hit">${svg}</g>`
const light='#ffffffbb'
const palette={
 cyt:'fffdf5 e6fcf6 b6e7e1 87c4c5',cortex:'fffcd6 ffeab5 ffce7d d9964f',
 body:'fceeff e8cbfa c19de2 9662b8',pore:'fcf5ff cba6eb 9061b4 684c93',
 rna:'f3c6f5 b47ad8 9553b3 6d438f',ribo:'ffedfe d9b8eb ab7ec3 84579b',
 er:'f7fcff b9e6ff 84bce7 517bb5',vacuole:'f6ffff c3f1ff 91dbed 5cb0ca',
 sac:'ffe5d0 ffa48a f6887d bc566b',mito:'fffad5 ffe0a2 ffa560 e97049',
 particle:'ffffff efeaff cdb3e5 9f76c6'
}
const defs=`<defs>${Object.entries(palette).map(([k,s])=>`<radialGradient id="ys-${k}" cx=".34" cy=".27" r=".77">${s.split(' ').map((c,i)=>`<stop offset="${[0,.32,.72,1][i]}" stop-color="#${c}"/>`).join('')}</radialGradient>`).join('')}
 <linearGradient id="ys-wall" x2=".25" y2="1"><stop stop-color="#efb568"/><stop offset=".23" stop-color="#fff1ba"/><stop offset=".55" stop-color="#ffe0a1"/><stop offset="1" stop-color="#dfa05a"/></linearGradient>
 <linearGradient id="ys-inner" x2=".2" y2="1"><stop stop-color="#baefe3"/><stop offset=".35" stop-color="#78d4c9"/><stop offset="1" stop-color="#489eab"/></linearGradient>
 <clipPath id="ys-content">${path(contour,'white')}</clipPath>
 <clipPath id="ys-nucleus">${oval(0,0,78,70,'white')}</clipPath>
 <filter id="ys-shade" x="-30%" y="-30%" width="170%" height="175%"><feGaussianBlur stdDeviation="3"/></filter>
 <g id="ys-rib">${oval(.5,1,7,6,'#65598e24')+oval(0,-1,5.7,4.1,grad('ribo'),'#89669f',.85)+oval(.1,3.6,4.3,2.5,grad('particle'),'#83639e',.9)+oval(-1.6,-2.5,1.6,.8,light)}</g>
 <g id="ys-nuc-pore">${oval(0,0,5.4,4.3,grad('pore'),'#875ca6',1.2)+oval(0,0,2.4,1.7,'#7556a3','#f3d7fc',.85)}</g>
 </defs>`
function texture(n,w,h,seed){
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 return rep(n,i=>{
  const x=Math.round(random()*w),y=Math.round(random()*h),r=(random()*1.5+.35).toFixed(1)
  return oval(x,y,r,r,i%3?'#ffffffa8':'#4984a033')
 })
}
const shadows=(s)=>'<g filter="url(#ys-shade)" pointer-events="none">'+s+'</g>'
const rib=(x,y,angle,k=1)=>at(x,y,angle,k,'<ellipse rx="8" ry="8" fill="white" fill-opacity="0" pointer-events="all"/><use xlink:href="#ys-rib"/>')
function envelope(){
 const base=shadows(line('M98 455C194 654 530 568 600 410M662 231Q736 219 752 141','#73857933',11))
 const ground=path(contour,grad('cyt'))+'<g clip-path="url(#ys-content)">'+line(contour,'#26515908',68)+line(contour,'#347a8711',44)+line(contour,'#27879615',30)+texture(990,800,600,1243)+'</g>'
 const bud=path('M545 131C582 110 554 35 667 33C775 34 794 229 634 231Q623 231 617 248Z','#fdffff10')
 const wall=line(contour,'#c5884b',33)+line(contour,grad('wall'),30)+line(contour,'#ffeabb',25)+line(contour,'#fff5d4',20)+line(contour,grad('wall'),17)+
  `<path d="${contour}" stroke="#be7935" stroke-opacity=".28" stroke-width="4" stroke-linecap="round" fill="none" stroke-dasharray=".2 6"/>`+
  line('M211 129C303 65 472 51 552 118M591 35Q675 -17 739 46M68 363Q66 311 100 251','#fffce080',3)
 const membrane='<g clip-path="url(#ys-content)">'+line(contour,'#236d7999',20)+line(contour,grad('inner'),16)+line(contour,'#caeeeccc',8)+line(contour,'#55b6b4',6)+'</g>'
 const scar=(x,y,a,k)=>at(x,y,a,k,oval(0,0,25,8,grad('cortex'),'#c4884a',1.5)+oval(1,0,19,5,'#d9a160','#fff5c2',2)+oval(0,2,14,2.3,'#f5dc9e'))
 return base+spot('yeastWall',wall)+spot('cyto',ground)+spot('bud','<g clip-path="url(#ys-content)">'+bud+'</g>'+scar(96,247,-57,.86)+scar(397,564,-14,.87))+spot('mem',membrane)
}
function nucleus(){
 const d=oval(0,0,91,82,grad('body'),'#8b66b0',2)+oval(0,0,87,78,'none','#fff4ff',4)+oval(0,0,82,74,'none','#ac7cca',3)
 const poreRing=rep(23,i=>{
  const t=i*Math.PI*2/23
  return at((86*Math.cos(t)).toFixed(1),(78*Math.sin(t)).toFixed(1),Math.round(i*360/23),1.05,'<use xlink:href="#ys-nuc-pore"/>')
 })
 const chrom='<g clip-path="url(#ys-nucleus)">'+rep(7,i=>{
  const p='M-75 -31C-52 -60 -51 -6 -22 -24S-21 -69 -45 -53S-2 5 35 -30S-10 -63 -4 -20S64 20 50 -27S23 -41 31 -8'
  return at(0,0,i*52,.84+i*.047,line(p,'#75439640',2.9)+line(p,'#fff5faab',.8))
 })+at(-86,-75,0,1,texture(153,174,154,971))+'</g>'
 const core=oval(-9,8,33,30,'#713e9214')+oval(-8,5,30,27,grad('rna'),'#9462b7',1.3)+oval(-16,-5,11,5,'#fff0fb5c')
 return spot('nuc',at(292,254,-11,1,shadows(oval(1,6,96,86,'#593f9a30'))+d+chrom+core+poreRing+line('M-67 -24C-47 -63 8 -79 37 -54','#ffffffa1',5)))
}
const sacs=[
 'M188 233C167 316 259 382 347 332C379 315 380 289 399 284',
 'M160 247C149 330 252 407 350 358C376 346 382 329 397 323',
 'M144 284C144 373 244 423 316 397',
 'M137 325Q150 392 224 417',
 'M338 176Q384 192 391 236',
 'M119 302C119 269 144 219 168 212',
 'M421 175C455 166 481 174 520 200S586 208 611 181',
 'M464 502Q538 456 553 422'
]
function er(){
 return spot('yeastER',sacs.map((s,i)=>{
  const w=i<3?15:11
  return line(s,'#457fa2',w+3)+line(s,grad('er'),w)+line(s,'#d9f2ff',w*.6)+line(s,'#ffffffba',2.4)
 }).join('')+line('M217 298Q208 307 198 300','#729fd1',9)+line('M217 298Q208 307 198 300','#c6e7ff',6))
}
function golgi(){
 const sac=(x,y,angle,k)=>{
  const body='M-33 -2C-39 -11 -25 -16 -14 -10C-2 -3 10 -3 26 -6C40 -7 40 6 28 9C10 12 -26 14 -33 -2Z'
  return at(x,y,angle,k,path(body,grad('sac'),'#c66b69',1.7)+line('M-28 -6C-14 -9 -17 4 22 -2','#fff4d9ad',2.8)+oval(41,-6,5,5,grad('sac'))+oval(-25,-19,5,5,grad('sac'))+oval(-39,4,3.8,3.8,grad('sac')))
 }
 return spot('yeastGol',sac(451,262,-25,1.02)+sac(309,472,-19,.85)+sac(204,191,-33,.78)+sac(491,312,30,.57))
}
function mitochondrion(x,y,r,k){
 const shell='M-61 -4C-60 -26 -23 -24 3 -31C32 -39 58 -30 61 -7C64 19 38 24 9 28C-33 33 -64 26 -61 -4Z'
 const folds='M-50 -4C-49 -11 -41 -13 -35 -14L-29 7Q-24 14 -19 7L-23 -16L-7 -18L-3 6Q4 11 7 3L4 -20Q11 -23 20 -23L23 -2Q31 6 34 -2L32 -22Q53 -19 51 -3C50 7 40 12 20 15L13 -4Q9 -8 6 -4L9 18L-6 19L-12 -1Q-16 -5 -19 -1L-16 20Q-29 20 -33 17L-39 -1Q-45 -5 -46 -1L-44 12Q-52 10 -50 -4Z'
 return at(x,y,r,k,shadows(path(shell,'#a85b2c55'))+path(shell,grad('mito'),'#da7948',2.1)+line(shell,'#f99d5d',1)+path(folds,'#ffe7a4','#cb643f',3.8)+line(folds,'#f69b63',1.7)+line('M-54 -12Q-48 -18 -19 -22M8 -27Q30 -33 45 -24',light,2.3))
}
function vacuoles(){
 const shape='M-96 0C-91 -69 -42 -88 21 -88C89 -89 113 -49 98 15C86 68 39 98 -26 87C-85 77 -102 37 -96 0Z'
 const vacuole=path(shape,grad('vacuole'),'#469eb7',4)+line(shape,'#c1f0f6',1.9)+line('M-86 -11C-79 -51 -55 -74 0 -79',light,5)+line('M40 73Q82 55 91 8','#4c9fc544',4)+oval(-49,-55,20,6,'#ffffff6b')+oval(-18,-64,6,3,light)+at(-75,-54,0,1,texture(56,154,102,83))
 return spot('vac',at(435,411,-19,1,shadows(oval(1,4,106,90,'#5782aa2a'))+vacuole)+at(679,165,-38,.27,vacuole)+oval(638,168,10,8,grad('vacuole'),'#559ebf',1))
}
const free=[
 [157,231],[215,166],[263,146],[283,165],[304,131],[409,197],[428,143],[469,156],
 [132,265],[107,329],[114,375],[135,398],[148,428],[257,448],[302,437],[357,509],
 [291,514],[387,524],[427,513],[533,439],[576,372],[573,295],[457,217],[493,231],
 [436,292],[419,314],[454,309],[411,261],[325,453],[318,414],[325,509],[211,504],
 [532,169],[567,157],[587,106],[613,68],[665,62],[707,83],[719,147],[691,194],
 [613,199],[628,139],[543,217],[574,264],[607,112],[583,182],[570,411],[550,395]
]
const bound=[
 [182,261],[191,289],[213,317],[248,337],[285,347],[323,340],[354,319],[377,289],
 [155,267],[167,303],[204,343],[238,363],[272,372],[311,369],[352,354],[386,329],
 [142,291],[154,332],[180,366],[226,396],[260,401],[296,400],[339,177],[363,189],[385,211]
]
function draw(){
 return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" class="model cell-illustration" data-cell="yeast" viewBox="0 0 800 600" role="img" aria-label="出芽酵母の全体図" stroke-linecap="round" stroke-linejoin="round">
 <title>出芽酵母の全体図</title>
 <style>.ys-hit{pointer-events:visiblePainted;cursor:pointer}.ys-hit.lit{filter:drop-shadow(1.6px 0 #0b725b) drop-shadow(-1.6px 0 #0b725b) drop-shadow(0 1.6px #0b725b) drop-shadow(0 -1.6px #0b725b)}.ys-hit[data-spot="bud"].lit>g[clip-path]>path{fill:#c9f8dc;fill-opacity:.45;stroke:#16816a;stroke-width:2.4}</style>
 ${defs}${envelope()}${er()}${nucleus()}${golgi()}${vacuoles()}
 ${spot('mito',mitochondrion(363,145,6,.83)+mitochondrion(207,459,34,.93)+mitochondrion(531,266,-43,.8)+mitochondrion(654,107,-24,.6))}
 ${spot('rib',free.concat(bound).map(([x,y],i)=>rib(x,y,i*69%360,i<free.length?1.08:.86)).join(''))}
 </svg>`
}
export const yeast={
 pins:[['yeastWall',237,118],['nuc',263,215],['yeastER',172,347],['mito',208,459],['mem',335,564],
       ['bud',701,122],['rib',409,197],['yeastGol',451,262],['cyto',569,346],['vac',435,411]],
 colors:{yeastWall:'#e8ae5e',mem:'#56b8b4',cyto:'#b8e5df',nuc:'#b083ce',mito:'#ef9148',vac:'#7ccce7',yeastER:'#79b6e4',yeastGol:'#f4867d',rib:'#b38dce',bud:'#ddac63'},
 draw
}
