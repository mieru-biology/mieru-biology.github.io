// Artwork and calibrated horizontal reference lengths for the size comparison.
// Only this page uses these plates; the atlas and existing observation pages
// retain their approved artwork and interactive hotspots.
import {scaleArt} from './cell-atlas/art.js?v=rib3'
import {sizeImage} from './cell-atlas/approved.js?v=atlas16'
import {cutaway} from './cell-atlas/cutaways.js?v=2'

const run=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const round=x=>Math.round(x*100)/100
const ink=c=>c.startsWith('@')?'url(#'+c.slice(1)+')':c
const p=(d,f='none',s='none',w=0,o=1)=>`<path d="${d}" fill="${ink(f)}" stroke="${ink(s)}" stroke-width="${w}" opacity="${o}"/>`
const e=(x,y,rx,ry,f,s='none',w=0,o=1)=>`<ellipse cx="${round(x)}" cy="${round(y)}" rx="${rx}" ry="${ry}" fill="${ink(f)}" stroke="${ink(s)}" stroke-width="${w}" opacity="${o}"/>`
const g=(body,attr='')=>`<g ${attr}>${body}</g>`
const clip=(id,d,body)=>`<defs><clipPath id="${id}">${p(d,'white')}</clipPath></defs>`+g(body,`clip-path="url(#${id})"`)
const gradient=(id,stops,coords='cx=".35" cy=".28" r=".8"',kind='radial')=>`<${kind}Gradient id="${id}" ${coords}>${stops.map(([v,c])=>`<stop offset="${v}" stop-color="${c}"/>`).join('')}</${kind}Gradient>`
const wrap=(box,defs,body)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" stroke-linecap="round" stroke-linejoin="round"><defs>${defs}</defs>${body}</svg>`
const plate=(svg,reference)=>({svg,reference})
function rng(seed){return ()=>((seed=seed*16807%2147483647)/2147483647)}
function speckle(seed,n,rx,ry,fn){
 const r=rng(seed)
 return run(n,i=>{const a=r()*Math.PI*2,u=Math.sqrt(r());return fn(Math.cos(a)*u*rx,Math.sin(a)*u*ry,r(),i)})
}

// Red cell: oblique orthographic illustration. The full horizontal diameter
// is 200 drawing units. The sidewall and central depression are continuous,
// not a ring or a central hole. No organelles/nucleus are added.
function erythrocyte(){
 const defs=gradient('side',[[0,'#f8a398'],[.37,'#e97464'],[.73,'#ba453f'],[1,'#853232']],'x1="0" y1="0" x2=".08" y2="1"','linear')+
 gradient('face',[[0,'#ba514b'],[.22,'#c6534a'],[.4,'#d76a5e'],[.63,'#f4977f'],[.8,'#e77c68'],[1,'#ab403a']],'cx=".48" cy=".49" r=".61"')+
 gradient('bowl',[[0,'#da7367'],[.39,'#ca544c'],[.76,'#b04440'],[1,'#cd5b50']],'cx=".43" cy=".66" r=".68"')+
 gradient('light',[[0,'#fff5e3'],[1,'#f2927e']],'x1="0" y1="0" x2=".7" y2="1"','linear')
 const face='M-100 -2C-100-39-55-68 0-68S100-39 100-2C100 35 55 65 0 65S-100 35-100-2Z'
 const side='M-100-2C-100 35-55 65 0 65S100 35 100-2V13C100 50 56 78 0 78S-100 50-100 13Z'
 const dimples=p('M-39 8C-24 24 10 26 34 12','none','#f49e89',2.2,.25)+p('M-38-14C-22-27 10-29 31-17','none','#ad443d',1.5,.15)
 const detail=clip('redSurface',face,speckle(821,280,98,65,(x,y,z,i)=>e(x,y,.4+z*.75,.3+z*.48,i%2?'#fff5db':'#aa4035','none',0,.06+z*.09)))
 return plate(wrap('-103 -71 206 152',defs,p(side,'@side','#923c36',1.1)+p(face,'@face','#a8443b',1.0)+dimples+detail+
 p('M-94-11C-85-48-40-64 4-63C31-63 56-53 75-38','none','@light',3,.72)+p('M-89 25C-74 51-35 64 0 63C43 64 81 43 94 15','none','#ffe3cc',1.4,.46)+
 p('M-87 41C-52 72 16 78 64 55','none','#f3a48c',1.7,.44)),200)
}

// E. coli: the rod outline (200 x 72 units) is the measured length, not
// its peritrichous flagella or fine surface fimbriae. Curved flagella are thin
// relative to cell width, and the body remains a smooth, rounded rod.
function bacterium(){
 const defs=gradient('bac',[[0,'#d9fdf4'],[.27,'#9fe4d1'],[.56,'#5cbdaa'],[.83,'#308c7d'],[1,'#20695f']],'cx=".34" cy=".2" r=".85"')+
 gradient('bacSide',[[0,'#d4f8df'],[.42,'#71baaa'],[1,'#176958']],'x1=".2" y1="0" x2=".8" y2="1"','linear')
 const rod='M-64-36H64A36 36 0 0 1 64 36H-64A36 36 0 0 1-64-36Z'
 const waves=[
 'M-88-17C-117-45-140-18-169-43S-208-72-241-51',
 'M-91 18C-122 39-141 8-166 28S-210 60-243 44',
 'M-21-35C-62-53-33-81-66-100S-118-124-139-97',
 'M44-35C75-63 43-82 85-107S133-130 159-111',
 'M96-14C131-34 155-10 178-41S218-69 246-52',
 'M94 22C126 56 144 23 178 60S219 72 243 61',
 'M-25 35C-53 57-12 81-52 101S-101 125-131 109'
 ]
 const filaments=waves.map((d,i)=>p(d,'none',i%2?'#367e72':'#28796c',2.3,.9)+p(d,'none','#b2e8d4',.65,.72)).join('')
 const r=rng(772)
 const pili=run(62,i=>{
  const t=r()*Math.PI*2
  const x=Math.cos(t)*36+(Math.cos(t)>0?64:-64),y=Math.sin(t)*36
  const n=3+r()*8
  return p(`M${round(x)} ${round(y)}q${round(Math.cos(t)*n*.6-Math.sin(t)*2)} ${round(Math.sin(t)*n*.6+Math.cos(t)*2)} ${round(Math.cos(t)*n)} ${round(Math.sin(t)*n)}`,'none','#378d79',.75,.73)
 })
 const shell=clip('bacMask',rod,speckle(122,500,97,35,(x,y,r,i)=>e(x,y,.36+r*.82,.3+r*.55,i%3?'#ebfff2':'#216d65','none',0,.11+r*.24)))
 return plate(wrap('-251 -139 502 277',defs,filaments+pili+p(rod,'@bac','#206b5e',1.3)+
 p('M-64-34H64A34 34 0 0 1 64 34H-64A34 34 0 0 1-64-34Z','none','#b3e6d2',1.2,.65)+shell+
 p('M-84-10Q-81-29-62-29H50Q78-28 88-12','none','#e6fff4',3,.54)+
 p('M-89 18Q-77 34-54 34H60Q82 33 94 16','none','@bacSide',2,.55)),200)
}

// Near-round neutrophil at rest with a continuous, four-lobed nucleus and
// cytoplasmic granules, illustrated as a translucent stained optical section.
function neutrophil(){
 const outline='M-100-1C-100-23-90-44-76-59C-66-78-37-95-13-97C6-100 25-92 42-88C69-84 81-66 90-43C101-24 100-14 100 0C100 23 92 44 76 61C58 81 38 94 12 97C-11 101-32 95-50 85C-73 77-90 60-96 38C-100 23-100 13-100-1Z'
 const defs=gradient('wbc',[[0,'#fff9f3'],[.32,'#faedf3'],[.64,'#eac9e1'],[.88,'#d7afce'],[1,'#c28cb7']])+
 gradient('chromatin',[[0,'#c4a1de'],[.33,'#9b71ba'],[.67,'#7d4e9d'],[1,'#56316f']])+
 gradient('grain',[[0,'#fff0ed'],[.36,'#dc9ab9'],[1,'#ac6a98']])
 const granules=clip('wbcMask',outline,speckle(2174,1150,96,94,(x,y,r,i)=>e(x,y,.35+r*1.18,.3+r*.75,i%4===0?'#9976aa':i%3===0?'#fff5ea':'@grain','none',0,.18+r*.52)))
 const lobes=[
 ['M-59-44C-78-34-77-8-69 8C-62 23-44 25-31 12C-15-2-24-19-22-33C-23-52-45-57-59-44Z',-49,-18,25,31],
 ['M-8-70C-29-71-38-54-30-40C-22-25-7-20 6-26C18-31 30-45 24-57C19-70 4-74-8-70Z',-3,-49,27,22],
 ['M35-37C16-32 13-10 27 1C38 11 34 29 52 33C70 38 83 18 77-2C74-25 55-43 35-37Z',53,-3,24,32],
 ['M-15 21C-30 27-36 48-23 61C-6 77 18 75 34 59C43 43 29 27 14 27C3 27-5 17-15 21Z',2,48,32,25]
 ]
 const bridges=['M-30-28C-25-27-24-42-21-42','M17-42C33-49 40-31 43-28','M54 23C52 38 32 46 26 45']
 const nuclei=bridges.map(d=>p(d,'none','#5d367d',6)+p(d,'none','#af82ce',2.3)).join('')+lobes.map(([d,x,y,rx,ry],j)=>p(d,'@chromatin','#68438b',1.25)+clip('lobe'+j,d,g(speckle(839+j,210,rx,ry,(a,b,r,i)=>e(a,b,.7+r*1.9,.7+r*1.45,i%2?'#43275f':'#e0b5ef','none',0,.13+r*.36)),`transform="translate(${x} ${y})"`))).join('')
 return plate(wrap('-103 -103 206 206',defs,p(outline,'@wbc','#95658f',1.3)+granules+nuclei+
 p('M-94-3C-93-31-76-58-53-74C-36-88-12-93 9-91','none','#fffafb',3.3,.78)+p(outline,'none','#b47ea9',1.2,.6)),200)
}

const plateletDefs=()=>gradient('plt',[[0,'#f0f5ff'],[.29,'#c9def4'],[.6,'#8cb1df'],[.85,'#6585b9'],[1,'#42699b']])+
 gradient('pltSide',[[0,'#c6e3f4'],[.52,'#759cce'],[1,'#405d97']],'x1="0" y1="0" x2=".15" y2="1"','linear')+
 gradient('alpha',[[0,'#f9dbec'],[.42,'#c18fbb'],[1,'#805d9c']])+
 gradient('dense',[[0,'#b2a4d0'],[.5,'#8071a0'],[1,'#4c487b']])
function plateletContents(seed,rx,ry){
 return speckle(seed,200,rx,ry,(x,y,r,i)=>e(x,y,.6+r*1.9,.43+r*1.38,i%3?'#e4f2ff':'#456da5','none',0,.18+r*.25))+
 speckle(seed+100,20,rx*.73,ry*.72,(x,y,r,i)=>e(x,y,2.5+r*3,2+r*2.4,i%5?'@alpha':'@dense','#6f729c',.6,.88))+
 [[-30,-10],[31,14]].map(([x,y],i)=>g(e(0,0,9,4.6,'#c9a7b5','#7b699c',.6)+p('M-6 0Q-3-3 0 0T6 0','none','#795e90',1.2),`transform="translate(${x} ${y}) rotate(${i?31:-26})"`)).join('')
}
function platelet(active){
 const defs=plateletDefs()
 if(!active){
  // Full disc diameter = 200 units in the oblique view. The shallow
  // lens-shaped side represents a resting anucleate platelet.
  const face='M-100 0C-100-26-55-47 0-47S100-26 100 0C100 26 55 47 0 47S-100 26-100 0Z'
  const side='M-100 0C-100 26-55 47 0 47S100 26 100 0V14C100 41 55 61 0 61S-100 41-100 14Z'
  return plate(wrap('-103 -50 206 115',defs,p(side,'@pltSide','#506e9d',1.3)+p(face,'@plt','#496a9e',1.2)+
  clip('pltmask',face,plateletContents(694,89,40))+p('M-89-2C-75-27-35-44 9-43','none','#f7fbff',2.7,.7)+p('M-86 16C-52 40 43 49 86 13','none','#cde4fa',2,.67)),200)
 }
 // 200-unit reference is the core body, excluding the extensions. Each
 // extension merges into the membrane; the central cytoplasm has no nucleus.
 const body='M-100 0C-100-19-91-34-81-48C-68-63-65-70-46-84C-19-105 19-100 42-89C71-87 100-50 100 0C100 48 77 81 48 89C21 100-21 100-46 88C-79 74-100 45-100 0Z'
 const contour='M-100 0C-100-14-92-31-84-43C-109-57-151-68-175-94Q-184-105-171-101C-141-91-113-71-74-57C-61-74-47-83-33-90C-40-112-51-150-36-178Q-30-186-29-172C-23-142-24-115-14-97C11-103 28-97 44-88C64-106 91-143 108-149Q119-153 111-141C94-116 78-93 66-74C80-63 91-45 97-20C123-34 152-41 178-38Q191-34 176-28C146-15 126-8 100 3C100 22 94 44 83 61C103 84 148 104 160 129Q168 143 153 137C124 127 93 96 71 76C51 94 37 96 18 98C22 126 35 160 18 184Q10 194 10 178C8 149 4 125-5 99C-24 99-40 95-56 83C-82 102-111 133-145 133Q-159 133-145 124C-119 107-100 80-75 66C-89 49-98 27-100 0Z'
 const tips=['M-81-49Q-126-77-170-98','M-22-95Q-37-143-33-173','M58-82Q87-124 108-145','M97-11Q135-28 176-34','M79 68Q113 110 155 134','M8 98Q20 142 14 181','M-68 74Q-107 116-145 130']
 return plate(wrap('-187 -191 380 388',defs,p(contour,'@plt','#496a9e',1.3)+clip('activeMask',body,plateletContents(184,88,85))+tips.map(d=>p(d,'none','#d9ecfa',1.9,.64)).join('')+
 p('M-86-33C-72-70-37-94 5-91','none','#f1f9ff',2.7,.62)+p('M-75 60Q-40 103 18 92','none','#d9ecfa',2.1,.53)),200)
}

// Reuse the atlas's approved, detailed organelle cutaways, without modifying
// the originals. Remove the atlas-only rotation to show the measured long axis.
// The reference dimensions are the anatomical outer contours in local units.
function organelle(key){
 const item=cutaway(key,{parts:[]})
 const unrotated=item.draw().replace(/viewBox="0 0 800 600"/,key==='mito'?'viewBox="-370 -172 740 393"':'viewBox="-376 -192 752 438"')
  .replace(/transform="translate\(400 \d+\) rotate\(-?\d+\)"/,'')
 return plate(unrotated,key==='mito'?714:726)
}

// Reference values below use the actual measured horizontal extent of the
// artwork: body length or reference diameter, not viewBox width or whitespace.
const referenceWidths={atom:198,water:198,atp:512,rib:273,phage:585,egg:196,para:746,frog:198,yolk:198}
// Same approved whole-cell plate as the Cell Atlas. Crop off its concept
// heading and measure the actual cell's outer perimeter, not the image width.
// The image is an existing local asset, so this one SVG is rendered inline.
function animal(){
 const href=new URL('./cell-motion/assets/animal-original.webp',import.meta.url).href
 const silhouette='136,578 140,552 146,529 152,511 158,495 164,483 170,472 176,462 182,454 188,445 194,437 200,428 206,419 212,410 218,400 224,389 230,379 236,370 242,362 248,354 254,347 260,340 266,334 272,328 278,323 284,318 290,313 296,308 302,303 308,299 314,295 320,290 326,286 332,282 338,279 344,275 350,272 356,269 362,266 368,263 374,260 380,257 386,255 392,253 398,251 404,249 410,247 416,246 422,244 428,243 434,242 440,241 446,240 452,239 458,239 464,238 470,238 476,238 482,237 488,237 494,237 500,236 506,235 512,234 518,233 524,232 530,230 536,228 542,226 548,224 554,221 560,219 566,216 572,214 578,211 584,209 590,207 596,205 602,203 608,202 614,200 620,199 626,198 632,196 638,195 644,194 650,194 656,193 662,192 668,192 674,192 680,192 686,192 692,192 698,192 704,193 710,193 716,194 722,195 728,196 734,197 740,198 746,199 752,199 758,200 764,201 770,201 776,201 782,202 788,202 794,202 800,201 806,201 812,201 818,201 824,200 830,200 836,200 842,200 848,200 854,200 860,200 866,201 872,202 878,203 884,203 890,204 896,206 902,207 908,208 914,210 920,212 926,214 932,216 938,218 944,221 950,223 956,226 962,229 968,232 974,234 980,237 986,239 992,242 998,244 1004,245 1010,247 1016,249 1022,250 1028,251 1034,252 1040,253 1046,254 1052,255 1058,256 1064,257 1070,258 1076,259 1082,261 1088,262 1094,264 1100,266 1106,268 1112,270 1118,273 1124,276 1130,278 1136,281 1142,284 1148,287 1154,291 1160,294 1166,298 1172,302 1178,306 1184,311 1190,315 1196,320 1202,324 1208,328 1214,332 1220,335 1226,339 1232,342 1238,345 1244,349 1250,353 1256,358 1262,362 1268,368 1274,374 1280,380 1286,388 1292,396 1298,406 1304,419 1310,432 1316,445 1322,455 1328,463 1334,470 1340,476 1346,483 1352,490 1358,498 1364,508 1370,521 1376,543 1377,550 1377,586 1376,594 1370,623 1364,652 1358,678 1352,695 1346,707 1340,717 1334,726 1328,735 1322,743 1316,751 1310,761 1304,772 1298,781 1292,790 1286,798 1280,806 1274,813 1268,819 1262,825 1256,830 1250,835 1244,840 1238,844 1232,849 1226,853 1220,857 1214,861 1208,866 1202,870 1196,874 1190,878 1184,881 1178,885 1172,888 1166,892 1160,895 1154,897 1148,900 1142,902 1136,905 1130,907 1124,908 1118,910 1112,912 1106,913 1100,914 1094,915 1088,916 1082,917 1076,917 1070,918 1064,918 1058,918 1052,918 1046,918 1040,919 1034,919 1028,920 1022,920 1016,921 1010,922 1004,923 998,925 992,926 986,928 980,931 974,933 968,935 962,938 956,941 950,944 944,947 938,949 932,951 926,954 920,956 914,957 908,959 902,961 896,962 890,964 884,965 878,966 872,966 866,967 860,968 854,968 848,968 842,969 836,969 830,969 824,969 818,970 812,970 806,971 800,972 794,972 788,974 782,975 776,977 770,978 764,980 758,982 752,984 746,987 740,989 734,991 728,993 722,995 716,997 710,999 704,1000 698,1001 692,1003 686,1003 680,1004 674,1005 668,1005 662,1006 656,1006 650,1006 644,1006 638,1005 632,1005 626,1004 620,1003 614,1003 608,1002 602,1001 596,1000 590,999 584,998 578,997 572,996 566,995 560,995 554,994 548,993 542,992 536,991 530,989 524,987 518,985 512,983 506,981 500,978 494,976 488,973 482,970 476,967 470,964 464,961 458,958 452,956 446,954 440,952 434,951 428,949 422,948 416,948 410,947 404,946 398,945 392,944 386,943 380,942 374,940 368,939 362,937 356,935 350,932 344,930 338,927 332,924 326,921 320,918 314,914 308,910 302,906 296,902 290,897 284,893 278,888 272,882 266,876 260,869 254,862 248,855 242,846 236,837 230,827 224,819 218,812 212,806 206,800 200,795 194,789 188,783 182,777 176,770 170,762 164,753 158,742 152,727 146,705 140,653 136,621'
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="130 189 1254 820" aria-hidden="true" class="atlas-specimen"><defs><clipPath id="size-animal-contour"><polygon points="'+silhouette+'"/></clipPath></defs><image href="'+href+'" x="0" y="0" width="1536" height="1024" clip-path="url(#size-animal-contour)"/></svg>'
 return {...plate(svg,1242),inline:true}
}
export function specimenArt(key,activePlatelet=true){
 switch(key){
  case 'red':return erythrocyte()
  case 'animal':return animal()
  case 'ecoli':return bacterium()
  case 'neutrophil':return neutrophil()
  case 'platelet':return platelet(activePlatelet)
  case 'mito':case 'chl':return organelle(key)
  default:return plate(sizeImage(key)||scaleArt(key),referenceWidths[key])
 }
}
