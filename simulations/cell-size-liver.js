// A section of one hepatocyte. The rounded lateral faces run from x=0 to
// x=600. Like the other sections, organelles are enlarged for readability.
export function hepatocyte(){
 const run=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
 let seed=406
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const color=c=>c.startsWith('@')?'url(#'+c.slice(1)+')':c
 const path=(d,f='none',s='none',w=0,o=1)=>`<path d="${d}" fill="${color(f)}" stroke="${color(s)}" stroke-width="${w}" opacity="${o}"/>`
 const line=(d,s,w,o)=>path(d,'none',s,w,o)
 const circle=(x,y,r,f,s='none',w=0,o=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color(f)}" stroke="${color(s)}" stroke-width="${w}" opacity="${o}"/>`
 const at=(x,y,angle,size,body)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size})">${body}</g>`
 const use=(id,x,y,angle=0,size=1)=>at(x,y,angle,size,`<use xlink:href="#${id}"/>`)
 const grad=(id,stops,coords='cx=".32" cy=".26" r=".76"')=>
  `<radialGradient id="${id}" ${coords}>${stops.map((c,i)=>`<stop offset="${i/(stops.length-1)}" stop-color="${c}"/>`).join('')}</radialGradient>`
 // Round-ended subpaths keep the fine texture inexpensive at small sizes.
 function dots(n,cx,cy,rx,ry,c,w,o){
  return line(run(n,()=>{
   const a=rand()*Math.PI*2,r=Math.sqrt(rand())
   return 'M'+(cx+rx*r*Math.cos(a)).toFixed(1)+' '+(cy+ry*r*Math.sin(a)).toFixed(1)+'h.01'
  }),c,w,o)
 }
 const outline='M0 224C0 201 9 181 27 162L133 43Q154 17 198 12L390 0Q427 -2 456 27L580 153Q600 175 600 207L583 319Q579 351 557 373L473 458Q454 480 419 482L204 496Q174 498 143 473L41 393Q19 375 15 340Z'
 const cristae='M-23 5Q-29-4-20-7Q-16-9-14-4L-12 2Q-10 6-8 2L-9-7Q-9-11-4-11Q0-11 0-7L1 0Q3 5 5 0L5-9Q5-13 10-12Q14-11 14-7L14-2Q17 2 18-4L18-8Q20-13 24-10Q31-6 25 1Q22 4 20 1Q17-2 17 3Q16 9 12 9Q8 10 8 6L8 3Q6 0 5 5L5 8Q5 11 0 12Q-4 12-5 7L-5 5Q-7 2-8 6L-8 9Q-9 13-15 11Q-19 10-19 6Q-19 2-23 5Z'
 const mito='M-31-1C-28-17-15-13 1-18C18-23 31-18 32-6C33 6 21 13 7 16C-11 20-33 17-31-1Z'
 const defs=grad('livCell',['#fffcf6','#ffefe6','#f8d2c4','#e5a6a8'],'cx=".48" cy=".44" r=".60"')+
  grad('livNuc',['#edd9fd','#c09add','#9265b9','#6a418f'])+
  grad('livBody',['#cc90db','#9c61b3','#743a8d','#492964'])+
  grad('livMito',['#fff5ab','#ffbc73','#f47d42','#cd5232'])+
  grad('livDot',['#f6def7','#cd89ce','#733179'])+
  grad('livStore',['#fff9d4','#fddc8d','#e6a045','#bf773f'])+
  grad('livVes',['#fff9ff','#f5bdcc','#bd6e9d'])+
  `<clipPath id="livClip">${path(outline,'white')}</clipPath>`+
  `<g id="livMt">${at(0,3,0,1,path(mito,'#9c4a4b','none',0,.18))+
   path(mito,'@livMito','#c75c33',1.6)+path(cristae,'#ffdb8d','#d96736',1.4)+
   line('M-27-6Q-23-12-12-12L10-17Q23-19 27-12','#fff0be',2,.84)+
   line('M-24 10Q-14 18 7 12Q20 10 26 3','#ffd17f',1.3,.8)}</g>`+
  `<g id="livGly">${run(6,i=>useGranule(i))+circle(0,0,2.5,'@livDot')}</g>`
 function useGranule(i){
  return at(0,0,60*i,1,circle(4.6,0,2.35,'@livDot','#945090',.65))
 }
 // Ribosome-studded cisternae follow the envelope of the central nucleus.
 function cisterna(d,i){
  const expansion=[1.071,1.058,1.052,1.044,1.04][i]
  return line(d,'#7d556c',17,.2)+line(d,'#397da9',14)+line(d,'#7bbce0',10)+
   line(d,'#d3f1fc',4)+
   `<path d="${d}" fill="none" stroke="#774b91" stroke-width="5" stroke-dasharray=".05 13" transform="translate(296 230) scale(${expansion}) translate(-296 -230)"/>`
 }
 const rough=[
  'M186 230C196 302 258 348 320 334C360 326 387 302 405 263',
  'M154 234C178 339 301 408 410 296',
  'M144 267C168 341 274 431 407 327',
  'M142 307C184 388 292 428 379 369',
  'M195 381C235 415 289 425 344 406'
 ].map(cisterna).join('')
 const smooth=[
  'M205 235C184 212 218 186 194 156S176 119 169 103M177 216C149 200 181 173 146 155S93 174 77 156M162 205Q147 193 111 202T63 189M149 155C145 135 115 131 126 111M181 138Q153 139 149 121M110 202Q92 192 99 174M142 202Q128 227 109 227',
  'M376 362C426 365 432 331 461 346S514 344 525 321M421 352C415 387 442 375 447 397S475 416 489 402M447 397C424 414 414 389 395 413M473 350C483 368 453 375 479 384S511 376 525 387M479 384Q501 378 493 350M447 397Q460 393 469 377'
 ].map(d=>line(d,'#417eaa',11)+line(d,'#82c6eb',8)+line(d,'#cceefd',3.4)).join('')
 const golgi=run(5,i=>{
  const x=i*14
  const d=`M${x} 0q32 43 1 86`
  return line(d,'#cb8438',12)+line(d,'#ffcd5f',9)+line(d,'#fff4af',3.8)+circle(x,0,5.6,'@livStore')+circle(x+1,86,5.5,'@livStore')
 })
 const nucleus=at(296,230,0,1,
  circle(1,6,90,'#653b83','none',0,.17)+
  circle(0,0,88,'#ebc9f5','#745292',3)+circle(0,0,81,'@livNuc','#7c508e',3)+
  line('M-84 0A84 84 0 0 1 68-49','#fff8ff',2.5,.89)+
  run(23,i=>at(0,0,i*360/23,1,line('M-3-84H3','#7c5097',5)))+
  dots(340,0,0,76,76,'#713d93',4,.26)+dots(220,0,0,76,76,'#f8eaff',3,.36)+
  dots(60,0,0,75,75,'#60327c',7,.18)+
  circle(7,1,29,'#6b377e','none',0,.2)+circle(5,-2,27,'@livBody','#7e4690',1.5)+
  dots(80,5,-2,24,24,'#efb1e8',2.9,.25))
 const organelles=[
  [157,76,-30,.95],[228,56,175,.78],[318,46,30,.85],[410,43,196,.90],
  [222,125,147,.82],[302,110,3,1.12],[397,129,52,1.16],[463,112,142,.81],
  [49,234,68,.94],[101,264,186,.97],[126,334,56,.76],[67,345,233,.95],
  [136,401,-24,.87],[208,449,216,.92],[307,453,-3,1.15],[382,389,134,.85],
  [438,444,164,.91],[527,299,-22,.94],[550,217,251,.92],[450,307,-13,.77]
 ].map(p=>use('livMt',...p)).join('')
 const glycogen=[[54,288],[219,79],[333,74],[106,363],[515,170],[516,259],[261,450],[381,434],[116,220],[364,125]]
  .map(([x,y])=>run(8,i=>use('livGly',x+Math.round((rand()-.5)*48),y+Math.round((rand()-.5)*36),i*13,.65+rand()*.42))).join('')
 const vesicles=[[202,180,10],[100,119,9],[258,93,11],[374,73,16],[77,279,9],[539,345,12],[168,425,9],[507,221,13],[461,171,9],[482,285,8],[95,315,13],[405,191,9],[416,288,8],[365,462,6]]
  .map(([x,y,r],i)=>circle(x,y,r,i%3?'@livVes':'@livStore',i%3?'#a45388':'#c88441',1.3)).join('')
 const section=path(outline,'@livCell','#aa6175',3.5)+
  `<g clip-path="url(#livClip)">${dots(2100,300,248,365,310,'#995667',3,.18)+dots(1500,300,248,360,316,'white',4,.47)+
   dots(400,300,248,330,300,'#9a3e71',4,.32)+glycogen+smooth+rough+nucleus+
   at(429,193,-8,1,golgi)+vesicles+organelles+
   line(outline,'#b36583',23,.4)+line(outline,'#f7c1d4',15)+line(outline,'#fff8ef',8,.9)+line(outline,'#a05670',3.5)}</g>`
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="-5 -5 610 506" stroke-linecap="round" stroke-linejoin="round"><defs>${defs}</defs>${section}</svg>`
 return {svg,reference:600}
}
