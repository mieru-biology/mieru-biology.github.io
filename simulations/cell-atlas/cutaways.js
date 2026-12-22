// Enlarged anatomical plates only. The small icons and the true-size comparison
// keep their own simplified artwork. All local coordinates are in SVG units.
const repeat = (n, fn) => Array.from({length:n}, (_,i) => fn(i)).join('')
const paint = c => c.startsWith('@') ? 'url(#ca-'+c.slice(1)+')' : c
const group = (body,attrs='') => '<g '+attrs+'>'+body+'</g>'
const move = (x,y,body) => group(body,'transform="translate('+x+' '+y+')"')
const spot = (key,body) => group(body,'data-spot="'+key+'"')
const clip = (name,body) => group(body,'clip-path="url(#ca-'+name+')"')
const defClip = (name,d) => '<clipPath id="ca-'+name+'"><path d="'+d+'"/></clipPath>'
const path = (d,c,alpha=1) => '<path d="'+d+'" fill="'+paint(c)+'" opacity="'+alpha+'"/>'
const line = (d,c,w,alpha=1) => '<path d="'+d+'" fill="none" stroke="'+paint(c)+'" stroke-width="'+w+'" opacity="'+alpha+'"/>'
const oval = (x,y,rx,ry,c,a=1) => '<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+paint(c)+'" opacity="'+a+'"/>'
const rnd = n => Math.round(n*100)/100
function gradient(name, colors, coords='0 0 0 1') {
  const [x,y,u,v]=coords.split(' ')
  const radial=v===undefined
  const kind=radial?'radialGradient':'linearGradient'
  const attrs=radial?'cx="'+x+'" cy="'+y+'" r="'+u+'"':'x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'"'
  return '<'+kind+' id="ca-'+name+'" '+attrs+'>'+colors.split(' ').map((c,i,list)=>{
    const [color,alpha=1]=c.split('/')
    return '<stop offset="'+rnd(i/(list.length-1))+'" stop-color="#'+color+'" stop-opacity="'+alpha+'"/>'
  }).join('')+'</'+kind+'>'
}

// Repeat a small, stable fleck pattern, instead of creating hundreds of
// individual interactive elements or applying a filter over the zoomed view.
function texture(ink) {
  let seed=17213
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  return gradient('wash','ffffff/.6 ffffff/.25 ffffff/0','.5 .5 .5')+
    gradient('dapple',ink+'/.22 '+ink+'/.09 '+ink+'/0','.5 .5 .5')+
    '<pattern id="ca-grain" patternUnits="userSpaceOnUse" width="173" height="157">'+
    repeat(52,i=>oval(rnd(rand()*173),rnd(rand()*157),rnd(3+rand()*14),rnd(3+rand()*12),i%2?'@wash':'@dapple',.26))+
    repeat(168,i=>{
      const x=rnd(rand()*173),y=rnd(rand()*157),r=rnd(.25+Math.pow(rand(),3)*1.5)
      return oval(x,y,r,r*.84,i%2?'#fff':'#'+ink,rnd((.13+rand()*.58)*(i%2?1:.47)))
    })+'</pattern>'
}

// A cut edge catches the light above a narrow darker lip.
function edge(d,w,colors) {
  return line(d,colors[0],w+2)+line(d,colors[1],w)+
    move(0,-w*.17,line(d,colors[2],w*.47,.88))+
    move(0,-w*.28,line(d,'#ffffeb',w*.13,.81))
}
function cutWall(d,mask,dx,dy,colors) {
  // Recede into the open face. Clipping keeps the wall on the inside.
  return clip(mask,colors.map((color,i)=>{
    const u=(colors.length-i)/colors.length
    return move(rnd(dx*u),rnd(dy*u),'<path fill-rule="evenodd" fill="'+color+'" d="M-500 -360H500V360H-500Z '+d+'"/>')
  }).join(''))
}

const plates={
  mito:{y:273,angle:-17,draw:mitochondrion,
    points:{outer:[-205,-153],gap:[-325,-34],inner:[-162,104],
      matrix:[251,-34],fold:[119,14],dna:[92,52]}},
  chl:{y:274,angle:-12,draw:chloroplast,
    points:{outer:[-190,-151],inner:[-331,0],granum:[-92,68],
      thylakoid:[43,-92],lamella:[122,-54],stroma:[149,96]}}
}
export function cutaway(id,item) {
  if (!item || !Object.hasOwn(plates,id)) return item
  const {angle,y,points,draw}=plates[id]
  const r=angle*Math.PI/180
  return {...item,
    parts:item.parts.map(([k,label,,,text])=>{
      const [a,b]=points[k]
      return [k,label,rnd(400+a*Math.cos(r)-b*Math.sin(r)),rnd(y+a*Math.sin(r)+b*Math.cos(r)),text]
    }),
    draw:()=>'<svg xmlns="http://www.w3.org/2000/svg" class="model" viewBox="0 0 800 600" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">'+
      group(draw(),'transform="translate(400 '+y+') rotate('+angle+')"')+'</svg>'
  }
}

function mitochondrion(){
  const top='M-357 -3C-357 -92 -280 -157 -174 -157C-92 -157 -48 -132 29 -134C102 -136 149 -162 216 -151C304 -137 357 -79 357 -9'
  const rim=top+'C357 81 269 152 149 151C62 151 14 122 -79 132C-160 141 -231 156 -295 110C-335 82 -357 43 -357 -3Z'
  const body=top+'C357 112 277 205 151 208C49 211 -3 178 -77 190C-162 203 -251 208 -311 144C-349 103 -359 53 -357 -3Z'
  // Alternate peripheral segments with invaginations. All of these form ONE
  // uninterrupted contour: no line closes a crista off from the peripheral gap.
  const sections=[
    'M-319 -2C-318 -32 -298 -66 -268 -84',
    'C-253 -93 -248 -77 -248 -67C-249 -48 -265 -20 -257 7C-252 24 -238 29 -228 17C-214 0 -229 -43 -231 -65C-233 -88 -238 -97 -220 -105',
    'C-208 -110 -189 -115 -175 -115',
    'C-145 -115 -164 -94 -168 -72C-169 -40 -163 -18 -170 9C-175 30 -161 37 -149 25C-135 9 -143 -28 -149 -54C-160 -88 -146 -114 -123 -111',
    'C-107 -109 -90 -106 -81 -104',
    'C-49 -98 -74 -84 -78 -62C-86 -20 -76 9 -61 6C-43 3 -46 -28 -53 -58C-58 -78 -48 -101 -33 -99',
    'C-21 -97 -5 -96 7 -96',
    'C33 -96 12 -75 10 -51C7 -17 21 14 36 4C51 -5 31 -41 30 -61C29 -82 35 -98 52 -99',
    'C68 -100 81 -102 98 -105',
    'C123 -109 103 -87 101 -66C87 -34 87 10 105 22C119 32 128 13 120 -4C111 -27 114 -52 122 -81C126 -98 127 -109 144 -112',
    'C160 -115 177 -117 191 -116',
    'C218 -115 198 -98 193 -74C184 -38 188 -10 200 -4C222 7 224 -25 215 -55C209 -77 215 -110 229 -106',
    'C282 -91 318 -50 319 -11C320 35 282 76 236 95',
    'C216 103 225 82 235 63C248 40 256 10 243 3C225 -6 220 23 215 59C211 95 208 105 193 108',
    'C176 112 159 113 147 113',
    'C113 112 146 93 157 73C174 38 176 -22 160 -25C143 -28 150 19 141 44C131 72 120 112 104 110',
    'C72 106 49 101 23 97',
    'C-4 94 18 82 16 61C14 40 -4 -8 -19 -6C-39 -3 -18 26 -11 48C-2 76 -4 94 -21 94',
    'C-39 94 -59 93 -78 95',
    'C-103 97 -89 81 -89 60C-89 30 -90 -21 -104 -20C-121 -19 -111 29 -108 55C-109 79 -111 98 -126 100',
    'C-152 103 -172 107 -190 105',
    'C-209 103 -198 86 -193 68C-183 37 -176 -6 -190 -11C-208 -18 -211 14 -211 45C-212 83 -219 102 -235 97',
    'C-287 82 -320 49 -319 -2Z'
  ]
  const inner=sections.join('')
  const folded=sections.map((s,i)=>i%2?'M'+sections[i-1].split(' ').slice(-2).join(' ')+s:'').join(' ')
  const defs=defClip('matrixMask',inner)+defClip('rim',rim)+defClip('outer',body)+texture('c25822')+
    gradient('outerSide','ffe9b3 ffcb77 ffaf4f ff9d46 fd893a ed6a2d cd4a25','.39 .35 .73')+
    gradient('outerLight','ffefae/0 ffeeae/.53 ffba45/0 b33613/.1 7c261e/.2','0 .5 1 .45')+
    gradient('gap','fc9b60 ffac72 ffa46a ff8e55 f27b49','.42 .25 .78')+
    gradient('matrix','fffdec fff9d3 fff4be ffe3a4 ffc274','.45 .36 .72')+
    gradient('orb','fffad3 f0a849 d86e30 97382c','.34 .21 .84')+
    gradient('DNA','a24a72 913b63 963d6f 752851')
  // Outer envelope and a few foreshortened pore openings on the uncut side.
  const shell=path(body,'@outerSide')+path(body,'@outerLight')+path(body,'@grain',.75)+
    line(body,'#b94c26',2.7)+clip('outer',
    line('M-356 12C-330 169 -212 177 -76 153S83 188 191 173S362 74 362 -18','#ffbe73',6,.21)+
    line('M-356 9C-351 146 -240 192 -122 173','#ffdf9e',3,.41)+
    [[-327,107,54],[-278,145,28],[-248,168,15],[-184,161,-2],[-140,182,-5],[-85,161,-9],[-47,171,0],
      [20,164,8],[54,185,10],[105,173,5],[143,195,1],[181,175,-5],[248,161,-21],[281,133,-33],[318,109,-52],[340,52,-64]].map(([x,y,a])=>
      move(x,y,group(oval(0,1,5.7,3.5,'#ffd996',.65)+oval(0,-.6,5.4,3.3,'#ce5724',.58)+oval(0,-.6,3.5,2,'#a54122',.7),'transform="rotate('+a+')"'))).join(''))
  const space=path(rim,'@gap')+path(rim,'@grain',.42)+
    cutWall(rim,'rim',-6,15,['#fab06c','#f9a562','#f89a56','#ee8644','#de7138','#c15a2c'])
  const filling=path(inner,'@matrix')+path(inner,'@grain',1)+
    clip('matrixMask',repeat(75,i=>{
      const x=rnd(305*Math.sin(14.3*i+.9)),y=rnd(104*Math.sin(i*117.77+12)),r=1+(i%7)*.46
      return oval(x+.3,y+.6,r+1,r+.8,'#cd7230',.23)+oval(x,y,r,r,'@orb',.72)
    }))
  const walls=cutWall(inner,'matrixMask',-9,21,['#f8ab58','#f7a456','#f69d50','#f59749','#f18e42','#ed863a','#ea7c35','#e6712e','#df652b','#cf5528','#c74d24','#ac391f'])
  const lip=['#a9391f','#f97632','#ffb957']
  // Reuse the uninterrupted outline; paint an extra accent only on hover.
  const folds=spot('fold',line(folded,'transparent',18)+
    group(line(folded,'#fff6a1',6,.72),'class="ca-fold" opacity="0"'))
  return '<defs>'+defs+'</defs><style>.lit .ca-fold{opacity:1}</style>'+spot('outer',shell)+spot('gap',space)+
    spot('outer',edge(rim,14,['#b84a27','#ff9340','#ffcb75'])+line(rim,'transparent',20))+
    spot('matrix',filling)+spot('inner',walls+line(inner,'transparent',17)+edge(inner,9,lip))+
    folds+mitochondrialDNA()
}

function mitochondrialDNA() {
  // Two strands along one closed, gently folded loop. The rungs are illustrative.
  const loop=(t,side)=>{
    const x=63+28*Math.cos(t)+5*Math.sin(3*t+.2),y=54+27*Math.sin(t)+5*Math.sin(2*t-.35)
    const w=side*2.55*Math.sin(8*t)
    return [rnd(x+w*Math.cos(t)),rnd(y+w*Math.sin(t))]
  }
  const strand=side=>'M'+Array.from({length:242},(_,i)=>loop(i*Math.PI/121,side).join(' ')).join('L')+'Z'
  const a=strand(1),b=strand(-1)
  return spot('dna',line(strand(0),'transparent',21)+move(1.5,2.5,line(a+b,'#bc673e',4,.25))+
    repeat(48,i=>line('M'+loop(i*Math.PI/24,1).join(' ')+'L'+loop(i*Math.PI/24,-1).join(' '),'#bd6b79',1.45))+
    line(b,'#89365c',3.7)+line(b,'#de8396',1.4)+line(a,'@DNA',3.8)+move(0,-.5,line(a,'#f4a2ac',1.15)))
}
// Each thylakoid is a shallow flattened sac. Rounded rims overlap from back
// to front. Slightly stagger the stacked sacs to keep both faces legible.
function thylakoid(x,y,r,index,top){
  const width=r*(1+.027*Math.sin(index*3.7))
  const side='M-50 0C-50 -19 48 -20 50 -1C51 5 50 10 44 14C27 25 -25 26 -44 15Q-51 11 -50 0Z'
  const face='M-50 0C-51 -8 -31 -15 -4 -15C24 -16 50 -10 50 -1C51 7 30 14 4 14C-26 15 -49 9 -50 0Z'
  const crest='M-49 0C-48 10 -23 14 4 14C26 14 41 9 47 5'
  const sheen='M-42 -3C-35 -10 -10 -14 13 -12'
  return move(rnd(x+1.8*Math.sin(index*2)),y,group(
    path(side,'@sac')+line(side,'#245d29',1.55)+
    line('M-46 10C-31 24 28 24 45 10','#163f20',1.8,.48)+
    path(face,top?'@surface':'@under')+line(face,'#397725',1.55)+
    line(crest,'#b9df55',2.35,.96)+line('M-44 5Q-33 14 -6 14','#eefba1',1.28,.83)+
    (top?path(face,'@grain',.54)+line(sheen,'#f7ffd3',1.95,.86)+
      line('M20 -11Q28 -10 34 -8','#f7ffd3',1.42,.64)+
      repeat(28,i=>{
        const t=i*2.399,v=Math.sqrt(i/28)
        const x=rnd(41*v*Math.cos(t)),y=rnd(11*v*Math.sin(t))
        return oval(x,y+.6,1.52,1.03,'#4a811e',.37)+oval(x,y,1.45,.72,'#edff99',.82)
      }):''),
    'transform="scale('+rnd(width/50)+' .99)"'))
}
function stack([x,y,r,n,tilt],single=false) {
  let layers='',top=''
  for(let j=0;j<n;j++){
    const last=j===n-1
    const sac=thylakoid(x+j*tilt,y-j*10,r,j,last)
    if(last&&single)top=spot('thylakoid',sac)
    else layers+=sac
  }
  return spot('granum',layers)+top
}
// The bridges are flat sheets, continuous with the stacks but separate
// from the two envelope membranes. Endpoints extend under the facing rims.
function lamella(x1,y1,x2,y2,arch,thickness) {
  const w=x2-x1,h=y2-y1
  const back='M0 0C'+[rnd(w*.4),arch,rnd(w*.55),h+arch,w,h].join(' ')
  const front='M0 '+thickness+'C'+[rnd(w*.4),arch+thickness-2,rnd(w*.55),h+arch+3+thickness,w,h+thickness].join(' ')
  const strip=back+'v'+thickness+'C'+[rnd(w*.55),h+arch+3+thickness,rnd(w*.4),arch+thickness-2,0,thickness].join(' ')+'Z'
  return move(x1,y1,line(front,'#316828',7.5)+move(0,1,line(front,'#528d2e',4))+
    path(strip,'@bridge')+line(back,'#619c34',1.6)+move(0,1.7,line(back,'#edfc9f',1.2,.94))+
    line(front,'#b3d64e',1.7)+path(strip,'@grain',.3)+line(front,'transparent',12))
}
function chloroplast(){
  const back='M-363 0C-363 -103 -209 -179 2 -179C202 -179 363 -106 363 -1'
  const rim=back+'C363 98 201 176 -3 176C-209 176 -363 101 -363 0Z'
  const body=back+'C363 140 209 232 3 232C-204 232 -363 149 -363 0Z'
  const inner='M-331 0C-331 -84 -185 -149 1 -149C189 -149 331 -84 331 -1C331 83 190 146 -2 146C-189 146 -331 84 -331 0Z'
  const defs=defClip('chlBody',body)+defClip('chlCut',rim)+defClip('fluid',inner)+texture('457920')+
    gradient('leaf','effb8e dcfa6c c6e74e a4cd32 8bc22e 66a938 3f8637 205e37','.36 .31 .73')+
    gradient('leafLight','bde359/0 ffffaa/.32 8eca3a/0 2a6322/.17 145832/.42','0 0 1 .1')+
    gradient('between','ffffc1 e9f598 e6f4a4 f2f7a6 e0ee8a')+
    gradient('stroma','feffdc f5fcc1 e8f7a9 d5eb8c bfde65 96be49','.42 .43 .62')+
    gradient('sac','326622 599c2b 89c733 74b62a 64a121 4a9023 317b21 196126','0 0 1 .02')+
    gradient('surface','eafa83 d2f15e bfe453 9bc93c 74b638 4f972b','.32 .29 .8')+
    gradient('under','6eb92f 97d73a 477d20')+
    gradient('join','669c27 9cca47 b4de5c 9dc93e 689f25 437e22')+
    gradient('bridge','5a9929 91c940 b7de5c a3d24b 8abe3c 478424','0 .48 1 .51')+
    gradient('shade','2e6718/.7 337022/.53 447823/.33 538820/.14 5a8f23/0','.5 .5 .5')+
    gradient('bead','fffec5 d5e95e 91bb46 4c8b38','.36 .32 .7')
  const outer=path(body,'@leaf')+path(body,'@leafLight')+path(body,'@grain',.7)+
    clip('chlBody',line('M-360 22C-335 133 -193 203 6 202C215 200 351 111 360 6','#e4fc92',6,.19)+
      line('M-302 121Q-218 199 -43 208','#edffba',3,.3))+
    line(body,'#407929',2.4)
  const gap=path(rim,'@between')+cutWall(rim,'chlCut',-3,12,['#d9ee79','#cde369','#b7d851','#97bb38','#6b932b'])
  const stroma=path(inner,'@stroma')+path(inner,'@grain',.94)+
    clip('fluid',repeat(114,i=>{
      const x=rnd(310*Math.sin(i*13.12+.3)),y=rnd(128*Math.cos(i*48.91)),r=rnd(1.1+.49*(i%6))
      return oval(x+1,y+1,r+1,r,'#548722',.26)+oval(x,y,r,r,'@bead',.84)
    }))
  // Keep the whole thylakoid system clear of the surrounding inner membrane.
  const stacks=[[-124,-29,49,7,-.42],[42,-33,50,7,.48],[194,-21,43,5,-.85],
                [-237,28,45,5,.65],[241,54,42,5,.45],[-88,79,52,7,-.85],[87,75,48,6,1.05]]
  const shadows=stacks.map(([x,y,r])=>oval(x+7,y+19,r*1.46,29,'@shade')).join('')
  const bridges=links=>spot('lamella',links.map(l=>lamella(...l)).join(''))
  const rear=bridges([
    [-143,-76,44,-85,8,13],[-125,-52,41,-56,13,12],
    [54,-78,187,-57,9,13],[61,-48,194,-39,13,12],
    [-248,-12,-120,-70,6,15],[-235,12,-121,-34,5,14],
    [165,-51,243,27,-14,13],[177,-28,241,48,-6,14]
  ])
  const near=bridges([
    [-245,-1,-73,29,-20,16],[-244,22,-96,57,-18,13],
    [-88,23,92,27,16,16],[-101,51,92,51,21,14],
    [90,34,242,8,-5,14],[83,65,240,37,0,14]
  ])
  // Broad lamellae seen obliquely emerge from the near edges of the rear grana.
  const joins=spot('lamella',[
    ['M-146 -47Q-133 -42 -116 -45C-112 -24 -106 -5 -89 29L-113 34C-127 0 -124 -23 -146 -47Z',
     'M-146 -47C-124 -23 -127 0 -113 34','M-116 -45C-112 -24 -106 -5 -89 29'],
    ['M4 -40Q14 -34 32 -32C8 -18 -3 18 -61 45L-90 40C-29 15 -25 -19 4 -40Z',
     'M32 -32C8 -18 -3 18 -61 45','M4 -40C-25 -19 -29 15 -90 40'],
    ['M47 -55Q64 -56 76 -59C97 -37 79 -7 107 51L78 49C51 3 76 -32 47 -55Z',
     'M47 -55C76 -32 51 3 78 49','M76 -59C97 -37 79 -7 107 51']
  ].map(([strip,front,back])=>line(front,'#326c22',7.4)+line(front,'#69a934',4)+
    path(strip,'@join')+line(back,'#538728',1.7)+line(front,'#d1ec76',1.8)+path(strip,'@grain',.32)).join(''))
  const membrane=spot('inner',cutWall(inner,'fluid',-5,19,['#bfdc59','#b8d657','#adc947','#a6c842','#97ba36','#86af2f','#739e2c','#5e8d2b'])+
    edge(inner,9,['#467729','#8db729','#d3ec69'])+line(inner,'transparent',17))
  return '<defs>'+defs+'</defs>'+spot('outer',outer)+group(gap,'pointer-events="visiblePainted"')+spot('outer',edge(rim,12,['#4e8229','#a3ce39','#e0f687'])+line(rim,'transparent',19))+
    spot('stroma',stroma+shadows)+membrane+rear+
    stack(stacks[0])+stack(stacks[1],true)+stack(stacks[2])+joins+near+stacks.slice(3).map(s=>stack(s)).join('')
}
