// Enlarged nuclear and vacuolar compartments, in the atlas's 800 x 600 frame.
import {repeat,group,move,spot,clip,defClip,path,line,oval,rnd,gradient,texture,edge,cutWall} from './plate-kit.js?v=1'

const pose=(x,y,angle,sx,sy,body)=>move(x,y,group(body,'transform="rotate('+angle+') scale('+sx+' '+sy+')"'))
const disc=(x,y,r,c,a)=>oval(x,y,r,r,c,a)
const ellipse=(x,y)=>'M-'+x+' 0A'+x+' '+y+' 0 1 1 '+x+' 0A'+x+' '+y+' 0 1 1 -'+x+' 0Z'
function dots(seed,rx,ry,count,size,color){
  const next=()=>((seed=seed*16807%2147483647)/2147483647)
  return repeat(count,()=>{
    const t=next()*6.2832,r=Math.sqrt(next())
    return disc(rnd(rx*r*Math.cos(t)),rnd(ry*r*Math.sin(t)),rnd(size*(.16+next()*.84)),color,rnd(.34+next()*.65))
  })
}

// Oblique exterior face: eight sectors surround each central pore.
function pore([x,y,a,foreshorten,s]){
  const rim=ellipse(19,19)
  return pose(x,y,a,s*foreshorten,s,
    oval(1,3,25,25,'#573774',.3)+disc(0,0,23,'#f2d5ff')+disc(0,0,20,'#84579e')+
    line(rim,'#643f85',4,.73)+disc(0,0,14,'#41255e')+disc(1,2,11,'@poreDepth')+
    repeat(8,i=>group(oval(17,0,6.9,7,'#694287')+oval(17,-.8,6.55,6.7,'@poreUnit')+
      oval(11.4,0,2.9,4.5,'@poreUnit'),'transform="rotate('+i*45+')"'))+
    disc(0,0,8,'#442763',.6))
}

function chromatin(){
  // Open, non-repeating interphase loops. Darker coils lie near the lamina.
  const threads=[
    'M-157 -98C-175 -109 -147 -144 -128 -119S-78 -104 -96 -77C-114 -53 -135 -95 -111 -123S-78 -179 -50 -152C-31 -133 -78 -111 -70 -138C-65 -157 -39 -193 -11 -179Q5 -171 -6 -148C-16 -127 -42 -150 -31 -180S17 -213 33 -189',
    'M-176 9C-184 -19 -159 -54 -140 -29S-181 -5 -174 -52S-118 -70 -129 -44S-161 -63 -142 -80S-105 -50 -87 -49S-56 -76 -76 -78S-101 -54 -76 -35C-62 -24 -39 -20 -34 -43S-77 -72 -40 -103S5 -86 27 -97',
    'M-144 112C-165 96 -172 61 -146 55S-111 85 -137 81S-166 32 -147 24C-119 13 -133 49 -110 40S-63 16 -83 0C-98 -13 -132 18 -113 29C-85 44 -64 44 -83 70S-120 58 -113 89C-109 112 -72 107 -65 86',
    'M-122 141Q-106 109 -77 129C-34 160 -98 166 -86 132S-24 102 -23 130S-48 162 -55 150S-20 136 -14 165C-8 207 21 198 30 175S4 146 2 164S51 196 68 160C88 119 50 102 29 124',
    'M20 -166C56 -144 69 -198 88 -167S66 -117 48 -140Q38 -156 61 -158C86 -161 80 -107 115 -108C157 -109 141 -157 116 -135S121 -92 145 -72C165 -55 175 -82 157 -95S117 -62 154 -38S176 13 153 9S126 -37 143 -24Q172 -3 161 21',
    'M44 83C69 99 98 60 122 75S135 110 114 104C89 97 114 65 139 53S176 48 165 72Q156 93 139 108C121 125 86 113 95 138Q102 153 116 132',
    'M-74 114C-44 97 -56 51 -25 53C-6 54 -4 80 -27 85Q-51 91 -28 109C-8 131 33 110 31 93',
    'M-28 -110C-15 -124 40 -120 27 -142C12 -168 -2 -115 20 -99C40 -83 75 -90 69 -117C65 -136 35 -113 58 -89C78 -69 90 -107 102 -74Q111 -43 95 -28'
  ]
  return threads.map((d,i)=>
    line(d,'transparent',18)+move(1.4,3,line(d,'#76439d',7,.22))+
    line(d,i%3?'#814aa5':'#764497',6.2,.87)+line(d,i%3?'#bc86d8':'#ab79ce',3.6)+
    move(-.6,-.8,line(d,'#f0c5f9',1.35,.85))+
    '<path d="'+d+'" fill="none" stroke="#693999" opacity=".45" stroke-dasharray=".25 19 .3 12 .5 8 .75 10 .3 21 .7 13" stroke-width="7.8"/>'
  ).join('')
}

function nucleolus(yeast){
  // No bounding membrane. In budding yeast the nucleolus abuts the envelope.
  const edgePath=yeast
    ?'M126 -154C187 -93 206 14 159 114C137 158 87 203 17 206C-10 208 -9 183 16 169C76 137 111 85 116 27C122 -46 86 -101 91 -138C96 -161 112 -164 126 -154Z'
    :'M-72 5C-76 -32 -43 -70 -13 -68C21 -76 50 -56 65 -31C79 0 68 36 42 55Q9 78 -21 65C-47 65 -73 32 -72 5Z'
  const islands=yeast?[[126,-93],[151,-34],[151,24],[136,73],[100,126],[51,169]]:[[-34,-14],[12,-36],[28,6],[-12,29]]
  const blob=defClip('coreRegion',edgePath)+move(1,4,path(edgePath,'#633580',.14))+
    path(edgePath,'@coreBody',.95)+clip('coreRegion',
    islands.map(([x,y],i)=>move(x,y,
      disc(0,0,21+i%3,'@coreShade',.92)+disc(-4,1,10,'@coreBright',.82)+
      dots(121+i,24,24,34,3.8,'@ribGranule'))).join('')+
      (yeast?move(100,21,dots(112,118,206,650,3.1,'@ribGranule')):dots(77,72,68,285,3.1,'@ribGranule')))+
    '<path d="'+edgePath+'" stroke-dasharray=".2 6.5 .8 4.7 .4 7" stroke="#8550a1" stroke-width="5" fill="none" opacity=".52"/>'
  return yeast?blob:move(43,14,blob)
}
function nucleus(type){
  const yeast=type==='yeast'
  const outside=ellipse(272,259),rim=ellipse(211,237),inside=ellipse(189,214)
  const defs=texture('542786')+defClip('nucleoplasm',inside)+defClip('outerEdge',rim)+
    gradient('shell','f6e8ff e5cbfa d3a7ef bd88df a06cc9 8150ac 59347d','.37 .24 .78')+
    gradient('nSpace','f6e8ff dfc4ef c99eea f3e2ff')+
    gradient('nFluid','fff5ff f8e4ff efd2fa dbb7ed c299e0','.37 .39 .67')+
    gradient('poreDepth','3c255e 604288 e4bcef')+
    gradient('poreUnit','fff5ff f1d8fa d6a8ef a26bcc 734695','.32 .26 .77')+
    gradient('coreBody','e2a9f5 c386de 9556b8 713c98 613188','.35 .29 .71')+
    gradient('coreShade','db9adb 9756ae 9046a1/0','.5 .5 .5')+
    gradient('coreBright','ffe5ed e998cf d16ec2','.33 .32 .8')+
    gradient('ribGranule','fbedff d197e6 a060c1 783699','.3 .3 .75')
  const shell=path(outside,'@shell')+path(outside,'@grain',.84)+line(outside,'#744996',2.6)+
    line('M47 -249Q141 -234 199 -161','#ffeaff',4,.66)+
    line('M183 175Q224 138 242 84','#e6a9fa',3,.42)
  const pores=[[205,-91,-23,.75,1.15],[239,-32,-4,.49,.9],[191,-5,3,.81,1.1],[221,56,18,.61,1.05],
    [168,89,29,.72,1.03],[177,155,45,.47,.95],[123,157,56,.58,.94],[90,217,67,.43,.85],
    [27,231,83,.47,.89],[-51,244,91,.35,.78],[-127,217,116,.33,.77],[-200,160,139,.24,.7],
    [155,-158,-49,.59,.98],[98,-207,-64,.51,.92],[35,-240,-82,.27,.67],[233,-114,-27,.29,.72],[254,11,5,.29,.74],[211,112,29,.36,.71]]
  const section=spot('envelope',path(rim,'@nSpace')+
    cutWall(rim,'outerEdge',8,4,['#dcc1f2','#c9a3e5','#aa76cf','#9266b5'])+
    edge(rim,10,['#653992','#b27ad6','#e2b6ff'])+line(rim,'transparent',18))+
    spot('fluid',path(inside,'@nFluid')+path(inside,'@grain')+dots(29,182,209,180,2.5,'@poreUnit'))+
    spot('envelope',cutWall(inside,'nucleoplasm',-11,9,['#c9a2e9','#bd96e1','#b38bd2','#ad82ce','#9164bf','#8e5ab0'])+
       edge(inside,9,['#714493','#ba87e8','#efd1f7'])+line(inside,'transparent',17))+
    clip('nucleoplasm',spot('chromatin',chromatin())+spot('core',nucleolus(yeast)))
  return '<defs>'+defs+'</defs>'+move(400,300,spot('envelope',shell)+spot('pore',pores.map(pore).join(''))+move(-53,-6,section))
}

// The lysosomal and vacuolar boundaries are each a single membrane.
// Protein symbols span its cut edge. All parts share one selectable surface.
function transporter([x,y,a,s],pump=false){
  const channel='M-14 -12C-16 -18 -6 -19 -4 -14Q-2 -6 -4 0Q-7 4 -2 10C1 18 -15 21 -15 13C-12 4 -12 1 -14 -12Z'
  const lobe=path(channel,'@port')+line(channel,'#3a5892',1.25)+line('M-11 -12Q-8 -9 -10 -3','#ebfcff',2,.74)
  const knob=pump?line('M0 -12V-25','#46588c',7)+repeat(5,i=>{
    const t=6.283*i/5
    return oval(rnd(11*Math.cos(t)),rnd(-33+7*Math.sin(t)),8.5,9.5,'@headUnit')
  })+oval(0,-30,9,9,'@headUnit'):''
  return pose(x,y,a,s,s,knob+oval(0,0,14,14,'#216588',.64)+lobe+pose(0,0,0,-1,1,lobe))
}
const transportDefs=()=>gradient('port','dcf7ff 86cced 64a2d5 5477b6 415594','.26 .2 .81')+
  gradient('headUnit','eae7ff b296de 8761b9 4f468a','.28 .28 .75')
function enzyme([x,y,a,s]){
  const curve='M-7 -22C-13 -26 -22 -19 -21 -11C-32 -7 -30 9 -22 12C-23 26 -6 30 2 23C16 28 31 13 23 4C32 -10 20 -26 12 -19L4 -6L-4 -8Z'
  return pose(x,y,a,s,s,
    move(1.5,4,path(curve,'#9d481b',.19))+path(curve,'@hydrolase')+line(curve,'#a6402d',1.6)+
    line('M-21 -9Q-32 -2 -22 10Q-10 11 -8 4M1 22Q5 16 2 11M16 9Q21 10 23 4','#aa3b26',2,.6)+
    line('M-17 -11Q-15 -19 -10 -18M-24 -2L-24 2M-17 16Q-16 21 -10 21M11 -13Q20 -21 21 -8','#ffe2c5',2.5,.94)+
    line('M-7 -20L-4 -8L4 -6L10 -15','#ffb575',3,.95))
}
function lysosome(){
  const cut=ellipse(221,211),shell=ellipse(256,246)
  const defs=texture('c0720f')+transportDefs()+defClip('acid',cut)+
    gradient('pellicle','fff7b0 ffda60 ffb82b f89524 e57c18 c55516','.33 .29 .73')+
    gradient('pool','fff9d4 fff2b0 ffe499 ffd66f f9b93d','.39 .34 .64')+
    gradient('hydrolase','ffad75 ff8c60 ef5f3a ce4527 b63524','.33 .32 .71')+
    gradient('substrate','fcfbf3 d3efad 8cbe52 588c32 306641','.3 .25 .77')+
    gradient('fragment','fffef6 ffe59d ffb52a c66415','.3 .3 .7')
  const shellArt=path(shell,'@pellicle')+path(shell,'@grain')+line(shell,'#b15b17',2.5)+
    line('M21 -239C109 -234 191 -186 226 -105','#fff3a7',4,.73)+
    line('M44 224Q116 208 166 164','#ffcf5e',5,.54)
  const vesicle=spot('acid',path(cut,'@pool')+path(cut,'@grain')+
    dots(7337,203,196,103,4.6,'@fragment'))+
    spot('skin',cutWall(cut,'acid',-7,9,['#ffcf4a','#f7b529','#f4a224','#df801b','#d37519'])+
      edge(cut,13,['#b9650b','#ffae21','#ffec85'])+line(cut,'transparent',24)+
      [[-124,-175,-33,.88],[41,-207,9,.91],[218,36,99,.83],[92,191,155,.9],[-206,77,-111,.85]].map((p,i)=>transporter(p,i%2===0)).join(''))
  // Fragments of the same green substrate near the enzymes.
  const cargo=[[ -105,-69],[-94,-55],[-79,-48],[-65,-56],[-51,-49],[-50,-33],[-39,-21],[-25,-24],[-11,-14]]
  const residue=([x,y],i)=>disc(x+1,y+2,9.6,'#a47526',.23)+disc(x,y,8+i%3,'@substrate')
  const pieces=spot('acid',
    line('M'+cargo.map(p=>p.join(' ')).join('L'),'#699235',5)+cargo.map(residue).join('')+
    [[29,-21],[43,-24],[54,-13],[131,-50],[114,-55],[119,86],[83,132],[-75,102],[-63,113],[-35,82],[-28,68],[-106,125]].map(residue).join(''))
  const enzymes=spot('enzyme',[[-124,-90,132,1.09],[-43,-82,191,.92],[24,-102,52,1.04],[98,-83,152,.77],[148,11,-24,1.09],
    [64,22,-19,1.28],[-12,14,2,1.03],[-88,41,-32,.97],[-147,-7,22,.9],[-114,78,143,.75],
    [-30,113,-41,1.06],[59,114,117,.8],[8,-154,32,.64]].map(enzyme).join(''))
  return '<defs>'+defs+'</defs>'+move(400,301,spot('skin',shellArt)+move(-25,-14,vesicle+pieces+enzymes))
}

function vacuole(type){
  const round=type==='yeast'
  const face=round?ellipse(236,204):
    'M-326 -8C-320 -86 -306 -173 -218 -188C-107 -208 -59 -150 40 -187C142 -223 259 -208 296 -129C331 -54 279 -1 313 62C342 140 277 186 188 181C100 176 40 225 -55 204C-149 184 -247 214 -299 154C-339 111 -330 50 -326 -8Z'
  const body=round?ellipse(259,242):
    'M-326 -8C-320 -86 -306 -173 -218 -188C-107 -208 -59 -150 40 -187C142 -223 259 -208 296 -129C343 -48 302 -17 332 69C365 171 298 241 195 232C103 226 29 279 -55 254C-160 224 -247 264 -306 182C-341 128 -336 46 -326 -8Z'
  const defs=texture('26729c')+defClip('sapRegion',face)+transportDefs()+
    gradient('vBody','e0fcfe 96e6f5 6ed9eb 61c9e1 49b2ce 3289b6 196590','.3 .32 .78')+
    gradient('sap','f0fffd cef7ff b7ecfa 8cdff3 6accdf 4fa9c7','.36 .27 .82')+
    gradient('solute','ffffff ddfcff 89e5ec 4caccf 2e8fba','.31 .22 .84')+
    gradient('ion','f6fbe7 fdd983 f9ac57 d58541','.27 .3 .77')+
    gradient('vWash','ffffff/.7 ffffff/.24 ffffff/0','.5 .5 .5')
  const pumps=round?[[-174,-138,-46,.93],[34,-202,9,.92],[228,53,106,1],[32,202,171,.85],[-224,63,-107,.93]]:
    [[-254,-176,-23,.92],[-80,-174,8,.86],[146,-206,-2,.88],[303,-99,80,.95],
      [291,154,132,.94],[110,187,170,.95],[-65,202,-171,.76],[-251,183,-161,1],[-329,65,-91,.87]]
  const outside=spot('tonoplast',move(round?17:0,round?25:0,path(body,'@vBody')+path(body,'@grain')+line(body,'#247da1',2.6)))
  const inside=spot('sap',path(face,'@sap')+path(face,'@grain',.82)+
    clip('sapRegion',dots(624,round?222:326,198,141,6,'@solute')+
      dots(268,round?217:322,193,30,4,'@ion')+dots(72,round?208:333,185,84,2.9,'#fff')+
      repeat(10,i=>{
        const x=rnd((round?155:239)*Math.sin(2.3*i+.8)),y=rnd(125*Math.cos(i*3.9))
        return move(x,y,repeat(4,j=>disc([0,9,15,24][j],[0,-3,3,0][j],4.5,j===1?'@ion':'@solute')))
      })+pose(-107,-100,-16,1,.4,oval(0,0,182,114,'@vWash',.72))))
  const rim=spot('tonoplast',cutWall(face,'sapRegion',-7,12,['#94deef','#84dae9','#76cde4','#62bfde','#50accf','#379ec8'])+
    edge(face,14,['#22799b','#4ac3d7','#b0f1f4'])+line(face,'transparent',23)+
    pumps.map((p,i)=>transporter(p,i%3===0)).join(''))
  return '<defs>'+defs+'</defs>'+move(400,282,outside+inside+rim)
}

export const compartments={
  nuc:{draw:nucleus,points:type=>({envelope:[166,172],chromatin:[201,259],fluid:[288,320],pore:[605,209],core:type==='yeast'?[493,318]:[390,308]})},
  lys:{draw:lysosome,points:{skin:[182,184],acid:[295,293],enzyme:[439,309]}},
  vac:{draw:vacuole,points:type=>({tonoplast:type==='yeast'?[171,233]:[83,210],sap:[538,318]})}
}
