// Membranes and walls in section. The upper surface of a membrane faces
// outwards except in the plant wall, where two adjacent cells meet.
import {repeat,group,move,spot,clip,defClip,path,line,oval,rnd,gradient,texture,edge} from './plate-kit.js?v=1'

const place=(x,y,body,s=1,h=s)=>group(body,'transform="translate('+rnd(x)+' '+rnd(y)+') scale('+s+' '+h+')"')
const outline=(d,fill,stroke,w=2)=>path(d,fill)+line(d,stroke,w)
const sphere=(x,y,r,c)=>oval(x,y,r,r,'@'+c)+oval(x-.27*r,y-.41*r,.29*r,.15*r,'#fff',.82)
const radial=(n,colors)=>gradient(n,colors,'.32 .23 .8')
const defs=(more,ink)=>'<defs>'+texture(ink)+
  radial('teal','f3ffff b8fff4 6ee0d2 38b5b2 25898f 18596f')+
  radial('lilac','fff5ff e5d5ff cbaef3 a180dd 744aaa 553782')+
  radial('lime','fdffbe d8f793 addb57 73b23f 468a3a 386332')+
  radial('gold','ffffcb ffdb7d ffb946 f69736 d86a19 a9471d')+
  radial('coral','fff4d9 ffbca3 f48e8a e56b72 a74051')+more+'</defs>'
const region=(left,right,fn,top,bottom)=>{
  const section=(i,h)=>{const x=left+i*(right-left)/36;return rnd(x)+' '+rnd(fn(x)+h)}
  return 'M'+repeat(37,i=>(i?'L':'')+section(i,top))+repeat(37,i=>'L'+section(36-i,bottom))+'Z'
}

// Lipid heads face the aqueous phase. The kinked and straighter chains
// of both leaflets terminate near the midplane of the bilayer.
const lipids=(wave,count,space,half,split=false,skip=()=>false,outer=false)=>{
  const radius=space*.496
  let tails='',heads=''
  for(const dir of [-1,1]){
    for(let i=0;i<count;i++){
      const x=400+(i-(count-1)*.5)*space,y=wave(x)+dir*half
      if(skip(x))continue
      const d='M-7 9L-7 27L-8 41L-6 57L-7 75M7 9L8 28L7 45L3 56L6 74'
      const strokes=line(d,'#227587',8)+line(d,'#69c8bc',5.7)+move(-1,0,line(d,'#d2ffea',1.6,.94))
      const lps=outer&&dir===-1
      tails+=place(x,y,strokes,rnd(space/32),rnd(-dir*half/80))
      heads+=lps?oval(x,y,radius*1.04,radius*.9,'@gold'):sphere(x,y,radius,'teal')
    }
  }
  return split?spot('tail',tails)+spot('head',heads):tails+heads
}
function channel() {
  const flank='M-12 -84C-24 -106 -41 -113 -56 -99C-72 -85 -51 -54 -57 -25C-62 -1 -47 20 -55 45C-69 81 -58 109 -33 105C-14 103 -10 85 -15 64C-24 36 -5 18 -10 -16C-15 -41 -4 -64 -12 -84Z'
  const wing=outline(flank,'@barrel','#5d428f',2.5)+
    path('M-41 -92C-24 -77 -33 -49 -28 -23S-26 33 -32 48Q-42 70 -30 96Q-58 94 -45 51C-32 -3 -50 -36 -45 -59Z','#d9c6ff',.53)+
    line('M-54 -76Q-61 -98 -43 -98M-52 -69L-51 -61M-51 64Q-60 93 -42 96','#fff2ff',4,.87)+path(flank,'@grain',.37)
  return spot('channel',move(486,338,
    path('M-58 -98C-44 -139 45 -140 59 -95L56 82Q40 108 0 103Q-33 103 -56 80Z','@mouth')+
    oval(0,-97,42,22,'#7753a6')+oval(0,-95,34,17,'#44306e')+
    path('M-35 -95Q-5 -77 35 -95L16 -55L15 99Q0 88 -15 99L-13 -54Z','@passage')+
    wing+place(0,0,wing,-1,1)+
    [[-12,-183],[12,-145],[1,-108],[0,-56],[-1,-8],[2,55],[-2,119],[5,162]].map(([x,y])=>sphere(x,y,8,'gold')).join('')))
}
function glycoprotein(){
  const unit='M-48 -92C-68 -113 -50 -151 -17 -148C7 -162 34 -153 40 -130C68 -123 63 -89 46 -77C31 -50 47 -32 36 -9C24 15 35 28 44 55C61 88 37 115 12 106C-21 126 -58 103 -45 72C-62 49 -35 14 -40 -10Q-41 -23 -37 -52Q-34 -77 -48 -92Z'
  const chain='M-1 -137L-1 -163L-28 -186L-56 -194L-69 -218M-28 -186L-22 -214M-1 -163L26 -183L54 -180L69 -204M26 -183L20 -211L37 -235'
  return spot('protein',move(255,366,
    line(chain,'#518940',7)+line(chain,'#b3db69',3)+
    [[-1,-163],[-28,-186],[-56,-194],[-69,-218],[-22,-214],[26,-183],[54,-180],[69,-204],[20,-211],[37,-235]].map(([x,y])=>sphere(x,y,12.5,'lime')).join('')+
    outline(unit,'@protein','#6d449e',2.6)+path(unit,'@grain',.49)+
    path('M-39 -104C-20 -110 -29 -135 2 -138Q43 -139 31 -108C-9 -101 -7 -80 -11 -58C-17 -25 -2 4 -23 37C-2 -16 -15 -63 -39 -104Z','#e3c7ff',.31)+
    line('M-46 -114Q-55 -141 -23 -141M-7 -145Q12 -153 24 -140M-36 83Q-38 96 -15 99','#fff',5,.73)+
    line('M24 -86C-2 -48 32 -13 15 18M29 38Q52 99 16 96','#543c91',5,.4)))
}
const arc=x=>rnd(350+19*Math.sin((x-155)*.009))
function membrane(type){
  const bacterial=type==='bacteria'
  const omit=x=>Math.abs(x-486)<46||(!bacterial&&Math.abs(x-255)<37)
  const back=region(64,736,arc,-84,84)
  const colors=gradient('lipidCore','26737a 88c8c3 9addcf c9e7ce 9addcf 88c8c3 26737a')+
   radial('protein','fff2ff e2caff c799eb 9c6fc7 8d59c0 683986')+
   gradient('barrel','7350a9 ac8ade d8bcff ba99e4 8e69bc 654090','0 0 1 0')+
   gradient('mouth','dec5ff 986cc6 7d56b8 53307a')+gradient('passage','524071 99d6f4 d7f3fa f8feff')
  const rows=repeat(3,j=>repeat(21,i=>{
    const x=80+i*32+(3-j)*10
    if(omit(x))return ''
    if(x>737)return ''
    return oval(x,arc(x)-81-(3-j)*12,16.7,13.2,'@teal',.77+.08*j)
  }))
  const brace='M746 229H758V430H746'
  return defs(colors,'5e468c')+
    spot('bilayer',path(back,'@lipidCore')+line(brace,'transparent',30)+line(brace,'#337777',3.5))+
    spot('head',rows)+lipids(arc,21,32,82,true,omit)+
    (bacterial?'':glycoprotein())+channel()
}

// Two primary walls share a middle lamella. Plasma membrane turns down
// into the wall pore, leaving a cytoplasmic sleeve around the ER strand.
function plantWall(){
  const top='M56 142H426Q480 142 480 198Q480 225 474 272T480 401Q480 458 426 458H56'
  const lower='M744 142H604Q550 142 550 198Q550 225 556 272T550 401Q550 458 604 458H744'
  const mask=top+'Z '+lower+'Z'
  const colors=defClip('wallCut',mask)+gradient('pectin','f0a840 ffc859 ffe698 ffc756 eb9f33')+
    gradient('cellulose','c9df7c e8f2be f2f9d2 d6eca0 c3e080 e6f5b0 cde588')+
    gradient('water','fdfef1 e8fcf6 c7f2ec e6fff4 f9fff5')+
    gradient('sleeve','31938b 77cfc1 c9fbed cffcf1 b2ede0 5eb8ac 237265','0 0 1 0')+
    gradient('desmo','355a9a 78b3e6 d1fbff 77bce7 4883c7 38579e','0 0 1 0')+
    gradient('cistern','9dd7fc 5f95d2 9fd2fa 588bc9 72aee2 588bc9 9dbfeb')
  const gel=outline(mask,'@cellulose','#77a044',2)+path(mask,'@grain',.75)
  const fibril=(d,k)=>line(d,'#3e7922',13)+line(d,'#88b63a',10)+
    move(0,-2,line(d,'#e2f28e',3.6))+move(0,2,line(d,'#b5df54',1.9))+
    line(d,'#335b2a',10,.18).replace('<path ','<path stroke-dasharray="1 11" ')+
    (k?'':line(d,'#edf79f',.95))
  const fibres=repeat(2,j=>move(0,160*j,
    repeat(9,i=>move(90*i,0,fibril('M-24 272Q22 218 125 165',true)))+
    repeat(4,i=>move(0,30*i,fibril('M37 165C155 143 216 175 332 162S590 181 763 165')))+
    repeat(5,i=>move(166*i,0,fibril('M-35 162Q53 201 125 272',true)))))
  const middle='M45 276Q175 266 340 278T760 276V324Q586 337 372 324T45 325Z'
  const pectins=repeat(3,j=>move(0,289+12*j,repeat(29,i=>oval(60+24*i+j%2*10,rnd(4*Math.sin(i*.59+j)),8,4.4,'@gold',.6))))
  const membranes=edge(top+' '+lower,13,['#187272','#49bfb3','#c5fbda'])
  const er='M306 72Q378 52 426 84C478 57 518 93 524 136V440C521 484 567 478 591 498Q637 493 675 531L659 550Q628 518 586 529C563 513 525 500 478 531Q450 547 401 539L399 514Q437 519 472 502Q509 484 506 438V190Q506 99 445 113Q426 124 404 110Q365 84 312 99Z'
  const sleeve='M426 142H604Q550 142 550 198Q550 225 556 272T550 401Q550 458 604 458H426Q480 458 480 401Q468 319 474 272Q480 225 480 198Q480 142 426 142Z'
  const blue=outline(er,'@cistern','#325e9c',2.5)+path(er,'@grain',.56)+
    path('M506 155Q515 88 524 136V440Q515 510 506 438Z','@desmo')+
    line('M314 80Q360 65 422 97Q475 64 505 122M416 523Q456 525 491 503Q534 472 589 508Q631 505 663 533','#d6f7ff',6,.8)+
    oval(309,85,5,14,'#3866a8')+oval(308,83,2,9,'#72aee2')+
    group(oval(667,540,6,13,'#3866a8')+oval(666,540,3,9,'#72aee2'),'transform="rotate(39 667 540)"')
  return defs(colors,'547928')+
    path('M56 76Q185 36 303 58T555 69Q690 39 744 83V513Q668 552 535 535T270 546Q123 567 56 516Z','@water')+
    spot('matrix',gel)+clip('wallCut',spot('fiber',fibres)+spot('middle',outline(middle,'@pectin','#c78824')+pectins))+
    spot('bridge',path(sleeve,'@sleeve')+membranes+blue)
}

// S. cerevisiae. Short chitin bundles are interspersed with branched
// glucan chains, underneath a brush of mannosylated wall proteins.
const wave=x=>rnd(15*Math.cos((x-240)/135))
function yeastWall(){
  const mesh=region(53,747,wave,191,422)
  const colors=gradient('network','fffbd7 ffeeae ffd58a fff2bb ffd188')+
    gradient('yeastCore','319c9d 95ddd0 eaf9cd 95ddd0 319c9d')+defClip('mesh',mesh)
  const strand=(d,thick)=>{
    const pal=thick?['#ae5a22','#f3a03c','#ffdf7e']:['#c5812b','#ffcc63','#fff397']
    return edge(d,thick?11:7,pal)+line(d,'#b5661b',thick?10:6,.39).replace('<path ','<path stroke-dasharray="1.4 11" ')
  }
  const cross=repeat(13,i=>move(59+i*56,197+wave(59+i*56),
    strand('M-2 -9C29 48 -22 62 -11 107T37 231M-11 107L-59 85M-9 28Q15 9 42 13M4 145Q33 128 41 90',false)))
  const rows=repeat(6,j=>{
    const d=repeat(71,i=>{
      const x=i*10+50,y=209+j*37+wave(x)+10*Math.sin(x/44+j*.92)+4*Math.sin(x/17+j)
      return (i?'L':'M')+x+' '+rnd(y)
    })
    return strand(d,true)
  })
  const lattice=spot('glucan',path(mesh,'@network')+path(mesh,'@grain')+clip('mesh',cross+rows))
  const chain='M0 10C6 -32 -4 -46 0 -82L-7 -103L-1 -129M-7 -103L-26 -123M0 -81L24 -94L33 -119M0 -66L-29 -76L-36 -100M2 -55L25 -62'
  const sugars=[[-1,-129],[-7,-103],[-26,-123],[0,-82],[24,-94],[33,-119],[-29,-76],[-36,-100],[0,-65],[25,-62]]
  const prot='M-14 -19C-32 -29 -24 -49 -14 -53C-9 -67 20 -61 19 -46C33 -40 25 -22 13 -17C7 -6 -12 -7 -14 -19Z'
  const mannose=spot('mannan',repeat(8,j=>{
    const x=98+j*86
    return place(x,216+wave(x),
      line(chain,'#77529d',6)+line(chain,'#cca6ec',2.4)+sugars.map(([a,b])=>sphere(a,b,9.4,'lilac')).join('')+
      outline(prot,'@lilac','#75489e',2)+line('M-17 -34Q-18 -44 -8 -48M-4 -52L5 -52','#fff',3,.84),j%2?-1:1,[1.06,.92,1.1,.88][j%4])
  }))
  const chitin=spot('chitin',[[125,349,-5],[346,388,-6],[566,304,5]].map(([x,y,rot])=>
    move(x,y,group(repeat(3,i=>move(i%2*8,i*13,line('M0 0H143','#ac4557',5)+repeat(9,j=>
      move(j*18,0,outline('M-8 0L-4 -5H4L8 0L4 5H-4Z','@coral','#ae4353',1.3))))),'transform="rotate('+rot+')"'))).join(''))
  const membrane=spot('yeastPlasma',
    path(region(52,748,wave,432,504),'@yeastCore')+lipids(x=>468+wave(x),32,21.75,36))
  return defs(colors,'ad7125')+membrane+lattice+mannose+chitin
}

// Gram-negative envelope. Lipopolysaccharides face the exterior. The single
// thin peptidoglycan mesh sits within the periplasm between the two membranes.
const curve=x=>rnd(9*Math.sin((x-80)*.009))
function bacterialWall(){
  const colors=gradient('periplasm','75c0c7 d3f4f6 f2ffff e9fafa d0f1f4 74c2c5')+
    gradient('bilayerCore','2e9baa 9bd8c5 c6ebc3 9bd8c5 2e9baa')+
    gradient('poreWall','7250a5 ccb2f4 b899e9 7956ab 4a317b','0 0 1 0')
  const area=region(50,750,curve,183,452)
  const fluid=spot('peri',path(area,'@periplasm')+path(area,'@grain')+repeat(66,i=>{
    const x=65+670*(i*.618%1),y=309+79*Math.sin(i*15.53)
    return oval(rnd(x),rnd(y),3+i%3,2+i%3,'@teal',.33)
  }))
  const coat=repeat(35,i=>{
    const x=60+20*i,y=148+curve(x)
    if(Math.abs(x-540)<36)return ''
    const length=3+(i%5===2?2:i%3===0?1:0)
    const chain=repeat(length,j=>(j?'L':'M')+(j%2*4-2)+' '+(-14*j-11))
    return move(x,y,line(chain,'#ba6325',4)+repeat(length,j=>sphere(j%2*4-2,-14*j-11,6.8,'gold')))
  })
  const porin=move(540,181+curve(540),
    outline('M-44 -42C-44 -66 44 -66 44 -42L38 44C35 58 -35 58 -38 44Z','@poreWall','#593e90')+
    repeat(6,i=>line('M'+(i*13-36)+' -38L'+(i*11-32)+' 44','#d2bcfd',4,.59))+
    oval(0,-42,43,14,'@lilac')+oval(0,-42,28,9,'#433271')+oval(0,-39,23,5,'#5b4892'))
  const outer=spot('om',path(region(50,750,curve,148,214),'@bilayerCore')+coat+
    lipids(x=>181+curve(x),35,20,33,false,x=>Math.abs(x-540)<36,true)+porin)
  const inner=spot('innerMem',path(region(50,750,curve,415,481),'@bilayerCore')+
    lipids(x=>448+curve(x),35,20,33))
  const chains=repeat(2,j=>{
    const row=repeat(30,i=>{
      const x=66+i*23
      return (i?'L':'M')+x+' '+(282+curve(x)+j*35)
    })
    return line(row,'#3e813b',7)+repeat(30,i=>{
      const x=66+i*23
      return sphere(x,282+curve(x)+j*35,10.3,i%2?'teal':'lime')
    })
  })
  const links=repeat(15,i=>{
    const x=89+i*46
    return move(x,282+curve(x),line('M0 0L-3 13L3 22L0 35','#7b568c',5)+
      [-3,3].map((u,k)=>sphere(u,13+k*9,5.4,'lilac')).join(''))
  })
  return defs(colors,'648c81')+fluid+outer+spot('pgLayer',links+chains)+inner
}
export const boundaries={
  mem:{points:{head:[144,266],tail:[137,402],protein:[324,162],channel:[518,328],bilayer:[758,277]},draw:membrane},
  wall:{points:{fiber:[229,195],middle:[259,301],bridge:[537,280],matrix:[640,438]},draw:plantWall},
  yeastWall:{points:{mannan:[270,190],chitin:[196,356],glucan:[600,254],yeastPlasma:[584,440]},draw:yeastWall},
  pg:{points:{om:[180,159],pgLayer:[250,291],peri:[630,363],innerMem:[580,439]},draw:bacterialWall}
}
