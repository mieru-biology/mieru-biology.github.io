// Detailed secretory organelles. Coordinates in the 800 × 600 atlas plane.
// All anatomical hit targets use the same geometry as the painted surface.
import {repeat, group, move, spot, path, line, oval, rnd, gradient, texture, edge} from './plate-kit.js?v=1'

const pose=(x,y,a,s,body,sy=s)=>group(body,'transform="translate('+x+' '+y+') rotate('+a+') scale('+s+' '+sy+')"')
const radial='.34 .24 .82'
const contour=(d,f,s,w)=>path(d,f)+line(d,s,w)

function golgiPaint(pink){
  const choose=(gold,rose)=>pink?rose:gold
  return '<defs>'+texture(choose('bf6d21','a83b65'))+
    gradient('gDome',choose('fffac7 ffe78b ffc852 f8a137 ed7b23','fff5ed ffd8cc ffb1aa f0878e d85b77'),radial)+
    gradient('gEdge',choose('e58624 ffc246 ffdd67 f9ba36 ffce54 ffaf35 d47420','ca5474 ff9998 ffb7ac f99290 ffa0a3 ee7c8c b34772'),'0 .45 1 .55')+
    gradient('gLumen',choose('ffda6c ffe584 fff6ae ffe284 ffcb58','ff9f95 ffcba5 ffe8cc ffc4af ff978e'),'0 .5 1 .5')+
    gradient('gWall',choose('f49028 ffa62c ffc93c ffdb62 fbb138 c66013','d76580 ee8991 ffafb3 ffd5c8 f28b93 b73a67'))+
    gradient('gBubble',choose('fffbd8 ffeb91 ffd24e f7a22e dd711c','fff7ea ffd7ce ffaba4 f68290 d8587e'),radial)+
    gradient('gBase',choose('ea8918 db5c0f bd4815','e96980 cb4271 a53560'))+
    gradient('gCargo',choose('ffc95c f65a1b c63c1d','ff9895 d54475 aa2952'),radial)+'</defs>'
}
function vesicle(x,y,r,pink){
  const d='M-20 0A20 20 0 1 1 20 0A20 20 0 1 1 -20 0Z'
  return pose(x,y,0,r/20,contour(d,'@gBubble',pink?'#b04c6c':'#bd5714',1.65)+
    oval(0,0,19,19,'@grain',.65)+
    line('M-14 -5Q-10 -17 3 -15','#fffdea',3.4,.92)+
    line('M-8 13Q6 20 15 6',pink?'#ffcec2':'#ffe782',1.7,.84)+
    (r>=14?repeat(3+r%4,j=>{
      const angle=x*.8+j*2.4, rr=1.9+j%3*.51, off=3+j*1.65
      return oval(rnd(off*Math.cos(angle)),rnd(off*Math.sin(angle)),rr,rr,'@gCargo',.6)
    }):''))
}
// The near edge is cut to expose a thin lumen with dilated lateral rims.
// The top surface curves over the rear edge of each flattened cisterna.
function cisterna(x,y,a,s,sy,i,pink=false){
  const outline=pink?'#ae475f':'#b85912'
  const u=[0,8,-5,3,0,-6][i], v=[4,-4,5,0,-2,6][i]
  const rear='M-230 16C-246 -29 -185 -38 -133 -43C-41 -59 38 -58 102 -52C150 -50 246 -55 236 7'
  const bottom='C229 32 205 41 178 29C88 -10 -90 1 -169 37C-190 46 -224 42 -230 16Z'
  const face=rear+bottom
  const cut='M-229 14C-231 -5 -201 '+(-16+u)+' -170 '+(-15+u)+'C-65 -29 91 -42 172 '+(-20+v)+'C211 '+(-22+v)+' 237 -17 236 7'+bottom
  const rim='M-217 14C-217 0 -203 '+(-6+u)+' -167 '+(-5+u)+'C-73 -20 99 -32 173 '+(-10+v)+'C200 '+(-12+v)+' 225 -10 224 6C222 25 201 27 181 19C79 -18 -91 -10 -174 26C-201 37 -216 29 -217 14Z'
  const glint='M-215 -9C-185 -35 -58 -53 65 -48M82 -47Q133 -45 153 -41'
  const grain=repeat(11,j=>{
    const t=j*2.4,b=185*(j%2?-1:1)+16*Math.cos(t)
    return oval(rnd(b),rnd((b<0?13:5)+7*Math.sin(t)),2.7,2.5,'@gCargo',.7)
  })
  return pose(x,y,a,s,
    move(0,6,contour(face,'@gBase',outline,2.1))+contour(face,'@gDome',outline,2.2)+
    path(face,'@grain',.72)+line(glint,'#fffdeb',5,.64)+
    line('M-141 -28C-69 -39 54 -47 110 -37','#fffddb',2,.56)+
    contour(cut,'@gEdge',outline,2.4)+path(cut,'@grain',.43)+
    contour(rim,'@gLumen',outline,1.7)+grain+
    line('M-214 21Q-207 35 -173 24C-85 -14 78 -18 178 15Q204 27 218 12','#fffbd1',3.4,.74)+
    line('M-226 11Q-224 -8 -170 '+(-12+u)+'C-71 -24 86 -39 169 '+(-17+v),'#fffde8',2.7,.84),sy)
}
function golgi(){
  const layers=[
    [409,151,-9,.76,.79],[386,210,-8,.96,.79],[401,269,-9,1.09,.79],
    [398,329,-9,1.12,.8],[397,391,-9,.99,.8],[413,449,-9,.81,.81]
  ]
  const stack=layers.map(([x,y,a,s,sy],i)=>spot(i===0?'entry':i===5?'exit':'cisterna',cisterna(x,y,a,s,sy,i))).join('')
  const buds=spot('exit',line('M304 493Q282 496 272 521 M594 425Q627 437 633 409','#b95916',21)+
    line('M304 493Q282 496 272 521 M594 425Q627 437 633 409','#ffbf4c',16)+
    vesicle(265,531,22,false)+vesicle(640,403,20,false))
  const packets=[[156,106,17],[223,78,23],[281,88,12],[353,64,13],[501,56,11],[574,74,18],
    [112,189,22],[121,241,12],[80,299,14],[93,369,21],[150,451,16],[177,501,10],
    [628,107,13],[683,159,24],[727,218,15],[694,259,12],[731,312,21],[679,357,11],
    [680,435,20],[615,490,13],[568,535,19],[496,496,22],[435,547,12],[356,512,17],[217,547,12]]
  return golgiPaint(false)+buds+stack+spot('vesicle',packets.map(p=>vesicle(...p,false)).join(''))
}
function yeastGolgi(){
  const scattered=[[206,172,-15,.63,.96],[583,267,18,.66,1.14],[305,442,4,.77,1.1]]
  const cisternae=scattered.map(([x,y,a,s,sy],i)=>spot(i?'otherCisternae':'cisterna',cisterna(x,y,a,s,sy,i,true))).join('')
  const packets=[[66,101,15],[138,80,19],[291,54,12],[371,159,16],[319,222,11],[172,256,21],[86,294,12],
    [419,111,21],[509,130,13],[590,142,21],[674,149,13],[747,231,14],[690,383,23],[550,351,16],
    [65,393,19],[131,508,14],[355,536,16],[428,505,12],[511,471,23],[571,502,12],[609,442,17],[379,329,19]]
  return golgiPaint(true)+cisternae+spot('golgiVesicle',packets.map(p=>vesicle(...p,true)).join(''))
}

function tubes(d,w) {
  // Several offset strokes form a shaded branching surface. Each stroke
  // covers the entire network so no internal lines seal off a junction.
  const layers=[[0,0,1.03,'#1a698a'],[0,0,.94,'#247699'],[0,-.05,.86,'#338fb2'],
    [-.015,-.085,.78,'#45a8c7'],[-.028,-.12,.66,'#58bfda'],[-.045,-.145,.54,'#74d5e8'],
    [-.066,-.17,.39,'#94e4f0'],[-.076,-.18,.22,'#b4f3f6'],[-.088,-.186,.095,'#e0fffd']]
  return layers.map(([x,y,r,c])=>move(rnd(x*w),rnd(y*w),line(d,c,rnd(w*r)))).join('')+line(d,'@grain',w*.9,.54)
}
function smoothER(){
  const web=[
    'M101 258C174 271 132 153 241 145C343 137 317 208 393 209C495 210 462 119 546 122C633 125 586 219 687 200',
    'M164 181C145 118 229 102 190 64M348 196C344 141 408 146 382 74M493 140C467 126 444 94 468 66',
    'M254 145C245 202 203 220 241 273C285 334 338 263 395 303C448 339 421 420 498 412C571 404 553 349 621 360C668 369 667 424 713 418',
    'M140 244C153 314 232 291 220 371C211 427 129 410 102 458M225 340C143 362 122 299 69 343',
    'M392 209C439 204 500 252 475 306C449 362 419 319 358 362C291 409 312 465 243 461C198 459 174 482 188 525',
    'M483 171C531 230 599 199 604 280C607 333 560 313 557 382M604 276C679 276 688 315 737 294',
    'M217 387C281 406 272 441 313 475C351 506 372 456 393 527M476 410Q446 458 497 483T596 513M652 378C608 385 642 471 550 489'
  ].join('')
  const bridge='M264 301C287 240 380 280 359 196M471 308C553 264 558 270 607 290'
  const cuts=[[101,258,7],[190,64,55],[382,74,67],[468,66,-55],[687,200,-13],[713,418,5],[102,458,-48],
    [69,343,-34],[188,525,62],[737,294,-18],[393,527,66],[596,513,37]]
  const faces=cuts.map(([x,y,a])=>pose(x,y,a,1,
    oval(0,0,16.2,22.4,'#1e6d91')+oval(0,-.5,14.6,20.2,'@tubeEdge')+
    spot('lumen',oval(0,0,10.8,15.7,'@cavity')+line('M-5 11Q1 19 7 10','#d6fffe',2,.7)+oval(0,0,13.7,18.6,'transparent')))).join('')
  return '<defs>'+texture('166e98')+gradient('tubeEdge','e8fff9 83e0ef 4ea2cb')+
    gradient('cavity','0e4468 195f8d 2786a8 58c4d7','.45 .32 .7')+'</defs>'+
    spot('tubule',tubes(bridge,35)+tubes(web,42))+faces
}

// A sagittal opening exposes the perinuclear space and lumen together.
// The inner nuclear membrane stays closed. The outer membrane turns into
// the edges of the blue sheets without a line across their junctions.
function roughPaint(yeast){
  return '<defs>'+texture('396596')+
    gradient('nuclearFluid','f9eaff ead5fe e1c1fa c398e3 b287d0',radial)+
    gradient('nucleolus','f6c5f7 ca8ce0 a765c4 78479f 633588',radial)+
    gradient('erSheet','eefbff c7effc 94d3f3 6bb9ed 4a9bdc 336fb9',radial)+
    gradient('erBody','9adcf9 64b3e6 4687cb 3778bf 205699')+
    gradient('erPool','94cffc a7e3fa c7efff b8edff 8cd4f7 73beef','.05 .69 .98 .31')+
    gradient('boundLarge',yeast?'f6deff d6b1ec b386dc 8f58ba 71409b':'bee6ff 84c9fb 4788ce 27538f 193764',radial)+
    gradient('boundSmall',yeast?'f3dbfc d3aff6 aa74d3 8251b1':'b6ffef 76dbd7 3fb3b9 247486',radial)+
    '<g id="ca-boundRib">'+
      contour('M-8 -9Q-13 -10 -10 -14Q-6 -21 -1 -19Q4 -22 8 -16Q14 -13 8 -8Q0 -4 -8 -9Z','@boundSmall',yeast?'#694393':'#24577b',1.3)+
      contour('M-13 -4C-15 -10 -10 -11 -7 -11C-1 -13 1 -8 6 -11C11 -14 16 -9 14 -4Q16 0 8 1Q1 3 -4 1Q-14 3 -13 -4Z','@boundLarge',yeast?'#64418d':'#1c4274',1.6)+
      line('M-10 -6Q-8 -10 -4 -9M-7 -14Q-5 -17 -2 -17','#ffeffc',1.8,.89)+
    '</g></defs>'
}
function ribosomes(coords){
  return coords.map(([x,y,a,s=1])=>pose(x,y,a,s,
    oval(1.1,1.6,13.4,3.6,'#25519d',.35)+'<use href="#ca-boundRib"/>')).join('')
}
function nuclearInterior(yeast){
  const inner='M75 310C75 216 132 155 217 155C294 155 359 221 359 310C359 403 298 459 217 459C135 459 75 403 75 310Z'
  const dna=repeat(8,i=>{
    const angle=i*45+13,t=angle*Math.PI/180
    const d=['M-42 -5C-39 -26 -17 -30 -22 -10C-29 11 5 11 -6 -1C-16 -14 -11 -21 -2 -19S18 15 30 3S19 -9 27 -15Q38 -19 47 2',
      'M-47 -8C-29 -30 -15 -18 -18 14C-20 37 -5 30 6 13C28 -21 -17 -18 8 -5C22 2 39 -4 43 -18',
      'M-50 2Q-14 -34 -22 6T1 15C14 5 -28 4 2 -12Q32 -31 45 -2'][i%3]
    return pose(rnd(217+103*Math.sin(t)),rnd(308-111*Math.cos(t)),angle,.91+(i%3)*.027,
      line(d,'#7745a4',5,.65)+line(d,'#c186d8',2.2,.88))
  })
  const core=yeast
    ?'M304 202C369 267 366 393 258 444Q218 462 197 451Q185 440 207 425C268 386 309 308 281 223C274 202 290 187 304 202Z'
    :'M127 324C133 282 173 267 208 282C238 293 239 335 220 361C191 399 119 377 127 324Z'
  return path(inner,'@nuclearFluid')+path(inner,'@grain',.91)+dna+line('M146 221C165 212 201 243 235 224S275 215 264 246S232 253 241 234S299 263 284 305S236 341 264 361S319 330 286 325S241 381 220 398S191 402 199 390','#9257b0',4,.54)+path(core,'@nucleolus')+
    path(core,'@grain')+repeat(42,i=>{
      const a=i*2.39,r=43*Math.sqrt((i+.3)/42)
      if(yeast){
        const t=i/41*1.88-.69,d=114+14*Math.sin(a)
        return oval(rnd(217+d*Math.cos(t)),rnd(308+(d+14)*Math.sin(t)),1.6+i%3,1.5+i%3,i%2?'#f6d8ff':'#773f9b',.55)
      }
      return oval(rnd(181+r*Math.cos(a)),rnd(327+.89*r*Math.sin(a)),1.6+i%3,1.5+i%3,i%2?'#f6d8ff':'#773f9b',.4)
    })+edge(inner,8,['#5e499e','#9573c2','#d6b1eb'])
}
function roughER(yeast){
  const sheet=yeast?'erSheet':'sheet', bound=yeast?'attached':'bound'
  // The front edge, the surface behind it and the cut face share the
  // same junctions. A short funnel opens each cisterna to the nuclear envelope.
  const arch='M49 309C49 206 114 126 214 126C257 126 297 142 327 165'
  const first='C367 192 400 152 452 147C526 140 568 170 628 144C671 125 726 108 740 145Q756 181 710 188C607 201 591 220 502 199C444 186 414 209 393 220'
  const second='C352 241 402 265 449 244C533 206 585 275 672 235C703 220 748 203 760 245Q767 273 723 278C658 287 631 305 566 290C502 275 463 298 426 300'
  const third='C376 303 380 344 427 337C523 324 524 360 619 345C669 337 722 307 740 352C754 389 700 380 666 389C582 412 532 382 492 384C450 386 428 398 393 396'
  const fourth='C348 394 348 427 390 432C457 441 483 408 577 442C634 462 696 399 719 443Q741 483 674 489C606 501 584 505 523 486C474 469 443 500 385 483C324 466 317 462 278 478'
  const foot='C175 519 49 445 49 309Z'
  const envelope=arch+first+second+third+fourth+foot
  const anatomy=path(envelope,'@erPool')+path(envelope,'@grain',.71)+
    edge(envelope,8,['#215893','#458fd1','#b2e2ff'])
  // The visible backs of the sacs are on the cytosolic side of the cut.
  const planes=[
    'M302 157C352 91 384 69 489 84C583 98 638 45 697 76C724 90 740 115 742 155C670 194 518 185 406 206Z',
    'M350 229C440 178 519 188 578 201C648 216 681 165 713 178C748 191 759 215 760 249L715 266L409 291Z',
    'M360 329C404 289 479 271 568 304C637 329 662 269 707 288Q732 299 742 355L685 375L406 373Z',
    'M324 427C411 375 465 364 538 396C622 432 650 371 683 399Q720 410 721 452L675 471L330 463Z'
  ]
  const backs=planes.map(d=>contour(d,'@erSheet','#316db1',2.5)+path(d,'@grain',.87)).join('')
  const sheen=line('M332 137C391 77 435 87 482 92C547 102 580 84 622 79M644 77Q688 69 709 97M683 191Q717 174 737 212M660 300Q702 275 722 315M620 410Q663 376 696 411','#efffff',5.5,.64)
  const side=move(1,16,contour(envelope,'@erBody','#2c62a3',2.7))+line('M62 357C74 428 168 526 269 490','#7ac6ea',3,.73)
  // Ribosomes sit on the top surfaces or the exposed cytoplasmic underside,
  // never in the blue lumen of the flattened sacs.
  const attached=[
    [368,120,-20],[401,105,-10,.92],[449,114,3],[488,122,3],[536,123,-5],[584,110,-9],[619,98,-5,.92],[663,91,-6],[707,114,20],
    [418,140,-5,.94],[515,145,3,.9],[565,148,-4],[635,125,-9],[680,113,-19,.9],
    [446,232,-10],[488,223,3,.82],[537,226,10,.89],[578,237,-4,.9],[620,236,-12],[672,211,-10],[716,207,12],
    [431,320,-13,.87],[472,317,0],[522,319,5],[570,333,3],[612,331,0,.9],[653,322,-15],[700,312,3],
    [411,419,-3],[461,414,-7,.91],[501,411,4],[549,418,6,.9],[616,436,-6,.85],[670,414,-8,.86],
    [395,502,190],[443,505,170],[491,493,181],[536,504,192],[598,518,175],[643,511,172],[687,504,174]
  ]
  const faces=spot(sheet,backs+sheen+side+anatomy)
  const nuclear=nuclearInterior(yeast)
  const joint=arch+'C367 192 400 152 452 147'
  const junctions=yeast?spot('erEnvelope',line(joint,'transparent',25)+line(joint,'#bce6ff',3,.55)+
    line('M278 478C175 519 49 445 49 309','transparent',24)):''
  const rough=faces+nuclear+junctions+spot(bound,ribosomes(attached))
  if(!yeast)return roughPaint(yeast)+rough
  const net='M440 129C521 104 583 116 628 162S741 212 737 145C733 89 680 119 630 81C561 38 505 64 507 115M463 247C532 306 579 227 644 242S712 285 742 259M630 166Q578 189 583 252M690 197Q672 167 702 109M434 357C522 311 509 371 583 353S676 302 736 362M566 257C518 314 571 324 555 356M665 253Q622 278 645 334M474 447C553 487 604 412 649 454S704 510 731 472M516 346C517 421 597 395 579 454M690 327C650 396 743 408 691 486M605 348Q573 402 644 449'
  return roughPaint(yeast)+spot('tubular',tubes(net,29))+pose(16,30,0,.65,rough,.9)
}

export const endoplasmic={
  gol:{points:{entry:[307,140],cisterna:[205,356],vesicle:[683,159],exit:[520,413]},draw:golgi},
  yeastGol:{points:{cisterna:[199,171],otherCisternae:[249,435],golgiVesicle:[690,383]},draw:yeastGolgi},
  ser:{points:{tubule:[241,145],lumen:[713,418]},draw:smoothER},
  rer:{points:{sheet:[388,484],bound:[620,226]},draw:()=>roughER(false)},
  yeastER:{points:{erSheet:[300,465],erEnvelope:[231,181],attached:[419,234],tubular:[665,253]},draw:()=>roughER(true)}
}
