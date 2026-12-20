// Detail plates for S. cerevisiae. Pins and shapes share 800 × 600 model units.
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const paint=c=>c[0]==='@'?'url(#yd-'+c.slice(1)+')':c
const path=(d,f='none',s='none',w=1,a=1)=>'<path d="'+d+'" fill="'+paint(f)+'" stroke="'+paint(s)+'" stroke-width="'+w+'" opacity="'+a+'"/>'
const line=(d,c,w,a=1)=>path(d,'none',c,w,a)
const oval=(x,y,w,h,c,s='none',b=1,a=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+paint(c)+'" stroke="'+s+'" stroke-width="'+b+'" opacity="'+a+'"/>'
const spot=(key,body)=>'<g data-spot="'+key+'">'+body+'</g>'
const pose=(x,y,r,body,z=1)=>'<g transform="translate('+x+' '+y+') rotate('+r+') scale('+z+')">'+body+'</g>'
const bead=(x,y,r,f,s)=>oval(x,y,r,r,f,s,1.3)+oval(x-r*.24,y-r*.39,r*.32,r*.17,'#fff','none',0,.75)
const gradients={
 aqua:'fafffb ddf8ef c1eae5 9cd9d6',
 violet:'fbf5ff e6d4fb c7a8ee 9f7bc8',purple:'f1ddff c392d8 9354ad 694293',
 pink:'fff1ec ffaea5 eb8998 bd5373',gold:'fffbd8 ffe388 f7b653 d78238',
 green:'f4fff9 b9f0da 6fcec3 4caaaa',
 icing:'fff4df ffe1ba f7c483 e0a465',
 rim:'c66a85 feb7b4 f58592 bf4d73',sheet:'fff7ea ffc1af ff999b e26983',
 pool:'f4ffff cef4ff b2e0f7 7eb6df'
}
function plate(name,body){
 const defs=Object.entries(gradients).map(([k,colors])=>{
  const linear=['rim','sheet','pool','icing'].includes(k)
  const tag=linear?'linearGradient':'radialGradient'
  return '<'+tag+' id="yd-'+k+'" '+(linear?'x2="0" y2="1"':'cx=".32" cy=".24" r=".82"')+'>'+colors.split(' ').map((c,i)=>'<stop offset="'+i/3+'" stop-color="#'+c+'"/>').join('')+'</'+tag+'>'
 }).join('')
 return '<svg class="model" viewBox="0 0 800 600" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+name+'" stroke-linecap="round" stroke-linejoin="round"><defs>'+defs+'</defs>'+body+'</svg>'
}
const bubbles=(x,y,w,h,n,color='#fff')=>many(n,i=>{
 const a=i*2.39996,u=Math.sqrt((i+1)/n)
 return oval(x+Math.cos(a)*w*u,y+Math.sin(a)*h*u,1.3+i%3,1.3+i%3,color,'none',0,.6)
})
const braid=(d,c,h,o,w)=>line(d,o,w+3)+line(d,c,w)+pose(0,-w*.18,0,line(d,h,w*.28,.78))
function wall(){
 // Outside at the top. Chitin is shown in short patches, not a separate lamina.
 const slope=x=>Math.round(22*Math.sin((x-60)/166))
 let lipids=path('M56 438 C258 512 489 411 747 425V509Q380 570 57 530Z','@aqua','none',1,.4)
 for(let i=0;i<30;i++){
  const x=66+23*i,y=426+slope(x)
  lipids+=pose(x,y,7*Math.cos((x-60)/166),
   [0,1].map(t=>pose(0,t*77,t*180,
    line('M-4 4L-6 16L-2 25L-5 36M4 4L3 16L7 25L4 36','#ba8045',3.6)+
    bead(0,0,10.8,'@green','#439b93'))).join(''))
 }
 const weave=path('M51 199Q397 241 750 174L750 390Q400 435 50 407Z','@icing','none',1,.35)
 function chain(row,shift){
  const xy=many(23,i=>{
   const x=57+i*31,y=217+31*row+slope(x)+Math.round(17*Math.sin(i*.91+shift)+9*Math.cos(i*.72+shift))
   return (i?'L':'M')+x+' '+y
  })
  return braid(xy,shift?'#f5b24e':'#ffce78','#fff4ba','#ce8946',10)+line(xy,'#b9763255',2).replace('<path ','<path stroke-dasharray="1 14" ')
 }
 const network=weave+many(6,i=>chain(i,0))+many(10,i=>pose(94+i*67,219+slope(94+i*67),i%2?11:-10,
  braid('M0 2Q23 36 4 63T4 135','#f5cd7e','#fff6df','#d49b54',7)))+many(5,i=>chain(i+.45,3.3))
 const manno=many(9,i=>{
  const h=78+i*80
  return pose(h,225+slope(h),i%2?-6:6,
   line('M0 12C-5-24 4-36 0-57M-1-49L-24-76L-20-107M-3-68L18-87L22-107M0-68V-128L-14-143M0-119L11-139','#9562ac',5)+
   path('M-9-15C-24-23-24-42-12-49C-2-62 21-55 20-38S13-22 9-12Q-1 0-9-15Z','@purple','#8458a0',1.8)+
   oval(-7,-43,7,3,'#fff','none',1,.55)+
   [[-24,-76],[-22,-92],[-20,-108],[0,-68],[18,-87],[22,-105],[0,-86],[0,-103],[0,-121],[-14,-142],[11,-139]].map(([x,y])=>bead(x,y,8.3,'@violet','#9e7cbf')).join(''),i%3===2?.86:1)
 })
 const chitin=[[135,381,-4],[418,357,-6],[559,299,7]].map(([x,y,rot])=>pose(x,y,rot,
  many(3,j=>pose(j%2*9,j*10,0,line('M0 0H147','#b75a57',5)+many(9,k=>pose(k*18,0,0,path('M-8 0L-4-4H4L8 0L4 4H-4Z','@pink','#b66263',1.5))))))).join('')
 return plate('出芽酵母の細胞壁とその内側の細胞膜',spot('yeastPlasma',lipids)+spot('glucan',network)+spot('mannan',manno)+spot('chitin',chitin))
}
const ribbon=(d,w=27)=>braid(d,'#85c6e9','#e7fcff','#5189bc',w)
function er(){
 const neck='M133 219Q84 213 105 186C172 64 361 43 431 170Q448 205 500 191'
 const net='M485 190C549 200 590 91 661 119S746 237 688 270C641 295 575 216 614 127M494 188C465 247 491 284 558 288S673 303 662 368Q651 431 589 438C516 444 540 502 468 485Q423 476 395 417M522 287C475 355 519 380 570 367S659 375 689 424Q712 468 661 497Q616 519 567 448M698 267C748 282 768 335 716 371L675 397M524 367Q531 400 497 438M642 275Q638 309 607 301'
 const nucleus=oval(246,311,176,177,'@pool','#3e85b3',3)+oval(246,311,150,151,'@violet','#745595',5)+
  oval(246,311,144,145,'none','#fff7fc',2,.84)+bubbles(246,311,137,139,115)+
  many(8,i=>pose(246,311,i*45,line('M48-93 C30-57-25-104-45-72S8-34-3-64S23-76 10-119','#9e76be',3,.55)))+
  oval(182,332,49,57,'@purple','#8158a4',2)+oval(169,307,18,8,'#fff','none',0,.27)
 const coats=ribbon(neck,28)+ribbon('M124 436Q240 556 400 421Q511 333 484 268M365 160Q449 229 494 219',22)+
  path('M346 114 C439 107 415 200 530 176 Q554 172 556 193 Q556 211 525 218 C488 226 440 190 422 229 C401 274 520 237 533 288 C547 348 406 315 424 350 C439 385 537 337 554 390 C561 428 440 383 374 454 Q342 478 297 479 C455 368 458 230 346 114Z','@pool','#4b8bbd',3)+
  line('M370 122C444 157 404 199 521 189M424 272Q479 257 520 285M432 375Q484 360 519 381','#fff',7,.65)+
  ribbon('M385 212Q404 295 375 374',18)
 const beads=[[97,158,-56],[136,119,-39],[180,85,-24],[234,63,-8],[282,59,5],[333,71,18],[377,95,27],[420,134,45],[469,169,7],[518,168,-11],[463,244,-7],[499,251,15],[448,331,6],[488,342,-10],[524,346,12],[480,421,166],[400,452,148],[343,473,157],[288,496,177],[235,501,181],[178,492,198],[133,470,215]]
 return plate('核膜とつながる酵母の小胞体',spot('tubular',ribbon(net))+spot('erSheet',coats)+spot('erEnvelope',nucleus+line('M391 211Q426 250 422 312Q417 378 386 421','#b7e3fb',9))+
  spot('attached',beads.map(([x,y,r])=>pose(x,y,r,oval(0,-7,15,12,'@purple','#704894',1.6)+oval(0,6,11,6.2,'@violet','#815399',1.6))).join('')))
}
function golgi(){
 const cisterna=(x,y,r,z)=>{
  const d='M-160-3C-169-28-140-60-91-53C-26-46 22-15 106-50C172-77 187-5 143 22C82 65-28 50-106 44Q-154 44-160-3Z'
  return pose(x,y,r,pose(0,15,0,path(d,'@rim','#ad4865',3))+path(d,'@sheet','#c9556f',3)+
   line('M-147-7C-149-38-114-50-83-43C-35-32 29-16 108-39C129-46 150-41 151-21','#fff4df',8,.83)+
   line('M-137 29Q-76 61 39 44Q88 41 128 19','#cf5266',3,.85)+
   bubbles(0,5,126,30,53)+
   oval(-117,1,22,15,'@pink','#be5974',2)+oval(-124,-4,8,4,'#fff','none',0,.65)+
   oval(98,8,13,9,'@pink','#bf526d',1.7)+
   pose(146,-7,34,oval(11,-4,24,17,'@pink','#b94866',2)+oval(10,-9,10,3.7,'#fff','none',0,.62)),z)
 }
 const vesicles=[[66,140,15],[110,92,20],[185,246,26],[420,116,20],[450,186,13],[381,227,24],[649,112,16],[697,169,21],[673,369,20],[722,337,14],[560,405,26],[514,472,12],[485,525,18],[132,366,16],[349,361,21],[225,504,17]]
 return plate('出芽酵母の細胞質に分散するゴルジ体と輸送小胞',
  spot('cisterna',cisterna(225,162,-12,1))+spot('otherCisternae',cisterna(599,257,21,.92)+cisterna(310,435,7,1.06))+
  spot('golgiVesicle',vesicles.map(([x,y,r])=>bead(x,y,r,'@pink','#c26077')+oval(x,y,r*.78,r*.78,'none','#ffd6c9',2)).join('')))
}
function budding(){
 const shell='M461 223C474 246 478 247 491 223C555 87 750 120 750 297S564 502 491 377C477 353 471 353 458 380C388 579 53 554 53 300S383 25 461 223Z'
 const envelope='M408 275C444 290 496 290 541 276C573 264 594 242 641 265C676 284 667 334 634 348C581 371 567 334 533 326C496 319 441 319 406 335C329 379 250 377 249 301C248 237 332 222 408 275Z'
 const cytoplasm=path(shell,'@aqua','#b98039',37)+line(shell,'@gold',31)+line(shell,'#ffe7a7',8)+line(shell,'#52a59d',7)+
  bubbles(262,301,179,177,165)+bubbles(610,300,113,125,58)+
  oval(212,386,72,57,'@pool','#60aaba',3)+oval(194,360,22,7,'#fff','none',0,.8)+
  oval(621,392,33,23,'@pool','#60aaba',2)+
  [[218,173,-21],[368,414,-43],[603,207,9]].map(([x,y,r])=>pose(x,y,r,
    oval(0,0,49,20,'@gold','#d97e51',3)+line('M-35-6Q-28 17-23 3T-12-2T-2 2T10-2T22 3T33-4','#fff4d9',5))).join('')+
  many(23,i=>{let t=i*2.4;return bead(265+173*Math.cos(t),296+165*Math.sin(t),4,'@violet','#8465a4')})
 const nucleus=path(envelope,'@violet','#7d5cb1',9)+line(envelope,'#ebd5ff',3)+
  [[328,301,0],[604,304,180]].map(([x,y,r])=>pose(x,y,r,
    many(4,i=>pose(3,0,i*41,line('M-21-11C-3-29-18-5 4-14Q25-20 26-6T-26 3Q-15 25 11 4','#915ab2',3.2,.7))))).join('')
 const spindle=line('M262 285Q461 314 653 293M262 285Q431 289 653 293M262 285Q439 328 653 293','#2f8679',3)+
   [[262,285],[653,293]].map(([x,y])=>bead(x,y,9,'@gold','#aa6438')).join('')
 return plate('出芽酵母の閉鎖型核分裂',spot('mother',cytoplasm)+
  spot('daughter',path('M477 246Q477 248 491 223C555 87 750 120 750 297S564 502 491 377L477 357Z','#fff','none',0,.01))+
  spot('nuclearBridge',nucleus)+spot('spindle',line('M262 285Q461 314 653 293','#2f8679',26,.01)+spindle))
}
export const yeastDetails={
 yeastWall:{name:'細胞壁',en:'Yeast cell wall',color:'#dcaa57',intro:'上が細胞の外側、下が細胞質側です。酵母の細胞壁は多糖類と糖タンパク質からなり、細胞の形を保ちます。',draw:wall,parts:[
  ['mannan','マンノタンパク質',231,212,'マンノースを多く含む糖鎖をもつタンパク質です。壁の外側に多く、細胞どうしの付着などに関わります。'],
  ['chitin','キチン',216,385,'細胞壁に少量含まれる多糖類です。母細胞と芽の間にできる隔壁や、芽が離れた跡に多く見られます。'],
  ['glucan','β-グルカン',562,239,'グルコースがつながった多糖類です。枝分かれした網目をつくり、細胞壁の強度を支えます。'],
  ['yeastPlasma','細胞膜',617,441,'細胞壁の内側を覆う脂質二重層です。細胞内外の物質の出入りを調節します。図では膜タンパク質を省略しています。']]},
 yeastER:{name:'小胞体',en:'Endoplasmic reticulum',color:'#74b4d5',intro:'核の周りから細胞の周辺へと続く膜のつながりをたどりましょう。青色が小胞体、紫色が核の内部です。',draw:er,parts:[
  ['erSheet','シート状の小胞体',257,92,'扁平な袋状の膜です。小胞体では分泌されるタンパク質や膜を構成する脂質などがつくられます。'],
  ['erEnvelope','核膜とのつながり',125,421,'核を囲む二重の膜のうち、外側の膜は小胞体膜に続いています。核膜の間の空間と小胞体の内腔もつながります。'],
  ['attached','付着リボソーム',516,160,'小胞体膜の細胞質側につき、分泌タンパク質や膜タンパク質などを合成します。'],
  ['tubular','管状の小胞体',662,373,'細い管が枝分かれし、互いにつながって網目をつくります。小胞体の一部は成長中の芽にも伸びていきます。']]},
 yeastGol:{name:'ゴルジ体',en:'Golgi apparatus',color:'#e38991',intro:'出芽酵母では、扁平な膜の袋であるシス槽が細胞質の各所に散らばっています。',draw:golgi,parts:[
  ['cisterna','シス槽',199,171,'膜に囲まれた扁平な袋です。小胞体から届いたタンパク質の糖鎖などが加工されます。'],
  ['otherCisternae','別のシス槽',314,446,'出芽酵母のシス槽は、動物細胞でよく見られる層状の重なりをつくりません。それぞれが成熟し、内部で働く酵素の種類が変わります。'],
  ['golgiVesicle','輸送小胞',673,369,'膜で囲まれた小さな袋です。ゴルジ体とほかの場所との間で、タンパク質や脂質などを運びます。']]},
 bud:{name:'出芽と核分裂',en:'Budding and mitosis',color:'#dca046',intro:'出芽酵母が核分裂をしている途中です。左側の母細胞と右側の芽の間で、核膜がどのようにつながっているかを観察しましょう。',draw:budding,parts:[
  ['mother','母細胞',143,200,'細胞表面の一部が膨らみ、芽ができます。核分裂の途中は、くびれを通して母細胞と芽の細胞質がつながっています。'],
  ['nuclearBridge','伸びた核膜',357,356,'出芽酵母は核膜を保ったまま核分裂を行います。くびれを通って伸びた核は、やがて二つに分かれます。'],
  ['daughter','芽',584,236,'成長中の芽には、母細胞から小胞体やミトコンドリアなどが受け渡されます。核分裂の後、隔壁ができて娘細胞が分離します。'],
  ['spindle','核内の紡錘体',505,303,'緑色の線は紡錘体をつくる微小管です。核膜に埋め込まれた紡錘極体の間で紡錘体が伸び、染色体が両側に分配されます。']]}
}
