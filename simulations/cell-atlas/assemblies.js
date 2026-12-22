// Schematic cutaways of the two non-membranous assemblies. Coordinates are
// shared by the artwork and the corresponding touch targets, in 800 x 600.
import {repeat,group,move,spot,path,line,oval,rnd,gradient,texture,defClip,clip} from './plate-kit.js?v=1'

const radians = deg => deg * Math.PI / 180
const rotate = (deg,shape) => group(shape,'transform="rotate('+deg+')"')

// The first near end is steeply tilted toward the observer. The other axis
// runs at right angles to it, showing more of the longitudinal arrangement.
const first = {x:217,y:187,angle:52,tilt:.78,length:240}
const second = {x:628,y:199,angle:142,tilt:.32,length:272}
function project({x,y,angle}, a,b) {
  const u=Math.cos(radians(angle)),v=Math.sin(radians(angle))
  return [rnd(x+u*a-v*b),rnd(y+v*a+u*b)]
}
function barrel({x,y,angle,tilt,length}) {
  const tubes=[]
  for(let i=0;i<9;i++){
    const phi=radians(180+i*40)
    // A, B and C share walls. Stagger each blade both radially and
    // tangentially so that all nine triplets keep the same handedness.
    for(let j=-1;j<=1;j++){
      const radius=94+j*14.3,offset=j*15.7
      tubes.push({x:rnd(tilt*(radius*Math.cos(phi)-offset*Math.sin(phi))),
        y:rnd(radius*Math.sin(phi)+offset*Math.cos(phi)),i,j})
    }
  }
  const rear=length,rx=rnd(tilt*12)
  const shaft='M0 -12H'+rear+'a'+rx+' 12 0 0 1 0 24H0Z'
  const sides=tubes.slice().sort((a,b)=>a.x-b.x).map(t=>{
    const a=t.x/tilt/115
    return move(t.x,t.y,path(shaft,'@flute')+line(shaft,'#964812',1.55)+
      line('M3 -5H'+(rear-3),'#fff',2.6,.53)+
      line('M2 5H'+(rear-2),'#9f480e',1.4,.38)+
      group(line('M1 0H'+(rear-1),'#72350b',21,.095),'stroke-linecap="butt" stroke-dasharray="1.5 8"')+
      path(shaft,'#732909',rnd(.25*(1-a))))
  }).join('')
  // The pale links run between triplets. They do not form a membrane.
  const links=repeat(9,i=>{
    const a=tubes[3*i+2],b=tubes[(3*i+3)%27]
    const d='M'+a.x+' '+a.y+'L'+b.x+' '+b.y
    return line(d,'#8a410f',6)+line(d,'#ffcf7e',3.2)
  })
  const caps=group(
    tubes.map(t=>oval(rnd(t.x/tilt),t.y,13.4,13.4,'#803c11')).join('')+
    tubes.map(t=>oval(rnd(t.x/tilt),t.y,11.6,11.6,'@rim')).join('')+
    tubes.map(t=>{
      const x=rnd(t.x/tilt)
      return oval(x,t.y,8,8,'#fff1ce')+oval(x,t.y,7.65,7.65,'@bore')+
        oval(x-2,t.y-9.5,3.2,1.2,'white',.84)
    }).join(''),'transform="scale('+tilt+' 1)"')
  // Only the faces are selectable as microtubules. The large fluted body
  // selects the centriole, making both levels of organisation easy to target.
  const cylinder=spot('centriole',oval(rear,0,rnd(tilt*88),88,'@hollow')+
    sides+oval(0,0,rnd(tilt*70),70,'@depth')+links)
  return move(x,y,rotate(angle,cylinder+spot('mt',caps)))
}
function centrosome(){
  const defs=gradient('flute','ab5c20 ebb056 ffe29b ffc36b e69b36 bd6b24 773411')+
    gradient('rim','fffdf0 fff2ba ffd377 f1b24b')+
    gradient('bore','512504 733009 a4571b dc8d33','0 0 .25 1')+
    gradient('hollow','a9521f bd792b 883909','.44 .4 .72')+
    gradient('depth','411e04/.69 542503/.63 68360e/.42 88581d/0','.57 .42 .54')+
    gradient('pcm','ffe39d/.84 ffd674/.77 ffdb86/.62 ffeaaf/.48 ffe79e/.14 ffedbd/0','.5 .5 .5')+
    gradient('pcmProtein','fffcd3 ffd884 f8ae49 d88634','.30 .23 .81')+
    gradient('shade','4c234e/.32 69325b/.20 b46853/0','.5 .5 .5')
  // The pericentriolar material has a diffuse, reticulated boundary.
  const matrix=oval(393,298,358,277,'@pcm')+oval(588,342,176,176,'@pcm')+
    oval(198,292,161,166,'@pcm')+oval(387,410,216,142,'@pcm')
  let seed=217
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  const nodes=Array.from({length:296},(_,i)=>{
    const a=2.399963*i,t=Math.sqrt((i+.3)/296)
    return [rnd(402+(322+27*random())*t*Math.cos(a)),rnd(300+(209+36*random())*t*Math.sin(a))]
  })
  const lattice=nodes.map(([x,y],i)=>{
    let links=''
    for(let j=i+1;j<nodes.length;j++){
      const [x2,y2]=nodes[j]
      if(Math.hypot(x-x2,y-y2)<42)links+='M'+x+' '+y+'Q'+rnd((x+x2)/2+random()*12-6)+' '+rnd((y+y2)/2+random()*12-6)+' '+x2+' '+y2
    }
    return links
  }).join('')
  const specks=nodes.map(([x,y],i)=>{
    const r=rnd(1.6+random()**2*5)
    return oval(x,y,r,r,'@pcmProtein',i%4?.91:.46)
  }).join('')
  const base=spot('material',matrix+line(lattice,'#d79032',1.6,.36)+specks+
    oval(393,394,282,135,'@shade')+oval(625,373,7,7,'@pcmProtein'))
  return '<defs>'+defs+'</defs>'+base+barrel(second)+barrel(first)
}

// Diagram of conserved topology, not an atom-by-atom reconstruction. Both
// subunits have relief on a single continuous surface; the mRNA follows the
// small subunit and the product emerges through the large one. tRNA omitted.
function ribosomeDefs(){
  return '<defs>'+texture('36658d')+
    gradient('blueCore','bbe7ff 92cdfa 6da3e5 366cb3 244b88','.36 .31 .72')+
    gradient('tealCore','cbfff4 71dbd6 30afbc 1c829a 155b70','.34 .34 .73')+
    gradient('blueLobe','d0edff 9ad4ff 72afea 518ccf 376bb1','.37 .21 .79')+
    gradient('tealLobe','cbfff3 90eadd 58cfc9 2cb0bc 167890','.35 .23 .73')+
    gradient('peptide','fff7dc ffc591 f18b58 eb643f af3821','.30 .22 .8')+
    gradient('groove','123562 1f4c78 2b7388 106887')+
    gradient('tunnel','172853 203367 476fab 628fd0','.55 .75 .79')+
    gradient('ribDepth','052658/0 052658/0 092964/.21 0a1d4d/.48','.42 .33 .73')+'</defs>'
}
function subunit(color,outline,domains,glints){
  const shade=color==='blue'?'#224f95':'#155675'
  const upperSurface=domains.map((d,i)=>
    move(1,4,line(d,shade,7,.16))+path(d,'@'+color+'Lobe')+line(d,shade,1.3,.36)+
    line(glints[i],'#fff',4,.58)).join('')
  // Short ridges break up the outlines only at the folds of each domain.
  const key=color+'Mask'
  return '<defs>'+defClip(key,outline)+'</defs>'+path(outline,'@'+color+'Core')+
    clip(key,upperSurface+line(outline,shade,12,.18)+path(outline,'@grain',.59)+path(outline,'@ribDepth'))+
    line(outline,shade,2.8)
}
function largeSubunit(){
  const shape='M172 280Q158 258 177 238Q173 206 198 197Q205 161 237 157Q254 135 280 139C299 113 327 137 339 124C353 99 383 102 394 82C408 65 448 70 455 93C482 101 484 130 505 141Q536 141 547 170C556 194 579 176 598 173C623 164 649 188 637 212Q654 235 636 257C646 277 628 289 627 305Q618 338 581 334Q558 348 530 335C497 320 483 343 451 337Q427 343 400 333Q359 320 323 345Q295 355 269 340Q245 335 216 338C184 339 165 310 172 280Z'
  const regions=[
    'M316 168C303 144 341 135 349 121C362 99 380 113 398 88Q422 59 452 91C482 115 466 157 438 163Q414 166 400 184Q372 209 350 194Q315 197 316 168Z',
    'M182 255C158 219 204 201 209 176Q233 145 259 166C287 175 302 223 278 243C255 268 271 296 245 303Q194 311 182 255Z',
    'M486 196C493 172 523 166 548 187C575 206 605 156 632 187Q649 206 628 221Q631 245 610 255C572 272 571 245 533 254Q484 248 486 196Z',
    'M311 301C313 263 339 255 375 254Q416 233 452 252C480 273 452 306 488 323Q427 344 395 323Q369 313 338 333Q309 337 311 301Z',
    'M483 264C490 232 516 213 539 226C559 243 577 230 598 248Q629 262 614 296C619 317 582 337 548 322C515 321 514 297 493 292Q481 288 483 264Z',
    'M236 261C228 238 237 212 256 205Q244 178 271 159Q294 131 319 146C352 132 381 166 369 201Q376 230 346 236C320 238 329 277 301 277Q266 291 236 261Z',
    'M221 299C222 263 245 250 274 260C295 274 328 245 346 269C373 300 341 308 321 327Q303 351 269 333Q245 341 221 299Z',
    'M345 230C340 201 358 186 384 185C400 163 417 149 448 149Q463 113 503 135C536 139 554 172 532 203Q514 219 510 246C500 269 461 262 442 251Q422 232 398 254C376 272 348 261 345 230Z',
    'M371 222Q356 201 378 187Q405 155 429 190Q456 207 433 230Q424 245 403 237Q376 245 371 222Z'
  ]
  const highlights=[
    'M361 123Q368 117 382 115M402 93Q417 75 437 86',
    'M191 219Q194 209 205 204M218 179Q226 166 241 168',
    'M584 191Q600 179 616 185',
    'M347 266Q363 261 376 261',
    'M505 238Q517 224 534 232M573 247L581 249',
    'M265 189Q268 170 286 159M307 150Q324 148 334 157',
    'M235 280Q245 262 263 265',
    'M412 171Q425 156 451 157M471 142Q493 129 515 151',
    'M383 193Q397 176 412 187'
  ]
  const exit=move(455,155,rotate(-22,oval(0,0,27,16,'#d4efff',.74)+oval(0,-2,26,15,'#4273b5')+
    oval(0,0,22,12,'@tunnel')+line('M-22 5Q-12 17 13 11','#cbebff',2.5)))
  return spot('large',subunit('blue',shape,regions,highlights)+exit)
}
function smallSubunit(){
  const shape='M184 405C173 383 190 354 215 351Q235 329 268 343Q309 325 348 345Q373 333 409 348Q443 348 477 330C496 318 510 339 530 337Q567 337 575 366Q601 383 594 411C599 443 566 466 548 476Q533 511 498 508C481 534 451 524 430 536Q397 554 357 526Q331 510 306 512Q271 511 269 488Q241 490 214 459Q186 447 184 405Z'
  const regions=[
    'M189 385C192 350 213 341 242 350Q267 343 290 352Q326 343 339 374C345 401 319 415 305 435Q273 469 239 458C204 463 180 420 189 385Z',
    'M297 469C293 434 332 395 363 419Q407 423 428 441Q462 467 445 507Q421 548 384 532Q355 513 337 507Q299 505 297 469Z',
    'M449 410Q439 377 476 356Q523 320 554 364Q605 374 583 422Q565 448 547 463Q504 469 493 452Q445 456 449 410Z',
    'M227 428Q224 401 249 388C290 372 344 398 357 426Q370 460 336 468Q332 501 301 497Q267 494 262 465Q226 462 227 428Z',
    'M347 374C353 348 383 343 407 352Q448 348 479 369C492 385 479 417 456 424Q448 450 419 454C371 459 335 417 347 374Z',
    'M403 476Q407 457 432 445C446 435 457 400 485 411Q521 405 544 434Q554 455 531 480Q523 510 483 504C455 525 410 515 403 476Z'
  ]
  const groove='M202 318Q379 274 560 321L556 374Q431 415 218 381Z'
  return spot('small',path(groove,'@groove')+subunit('teal',shape,regions,[
    'M202 380Q206 365 224 360','M326 438Q347 416 362 428','M523 353Q533 350 545 364',
    'M241 407Q251 390 276 393','M360 370Q374 355 397 358',
    'M462 432Q477 413 496 420M427 466L433 460'
  ]))
}
function rnaY(x){
  const bend=(center,width)=>Math.exp(-(((x-center)/width)**2))
  return 354+5*Math.cos((x-280)/39)+27*bend(35,90)+33*bend(655,76)-7*bend(747,36)
}
function messenger(){
  // The bases turn with the strand. Four hues denote nucleotide identities.
  const d='M'+repeat(147,i=>{const x=35+5*i;return x+' '+rnd(rnaY(x))+' '})
  const bases=repeat(37,i=>{
    const x=40+i*20,a=Math.atan2(rnaY(x+2)-rnaY(x-2),4)*180/Math.PI
    const c=['#f89632','#ffd656','#fcb839','#eb733e']['1320313012013002313223100321112321201'[i]]
    return move(x,rnd(rnaY(x)),rotate(rnd(a),line('M0 0V-14','#9d511a',10)+
      line('M0 0V-14',c,7)+line('M-1 -7V-14','#fff0ad',2)))
  })
  return spot('rna',line(d,'transparent',26)+bases+line(d,'#9a5616',13)+line(d,'#f7ab28',9)+move(0,-2,line(d,'#fff0a6',3)))
}
function peptide(){
  const beads=[[455,154],[471,146],[481,130],[483,111],[492,95],[510,89],[529,90],[546,82],[552,64],[566,51],[585,47],[603,53],[622,52]]
  const d='M'+beads.map(p=>p.join(' ')).join('L')
  return spot('chain',line(d,'transparent',28)+line(d,'#a84323',10)+beads.map(([x,y])=>
    oval(x,y,11.3,11.3,'#a84323')+oval(x,y,9.8,9.8,'@peptide')+oval(x-3,y-4,3.5,2,'#fff8dc',.80)).join(''))
}
function ribosome(){
  return ribosomeDefs()+smallSubunit()+messenger()+largeSubunit()+peptide()
}

export const assemblies={
  cent:{points:{mt:project(first,-94*first.tilt,0),centriole:project(first,first.length*.78,40),material:[625,373]},draw:centrosome},
  rib:{points:{large:[263,212],small:[281,445],chain:[529,90],rna:[676,rnd(rnaY(676))]},draw:ribosome}
}
