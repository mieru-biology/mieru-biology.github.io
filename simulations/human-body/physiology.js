window.atlasPanels={};
/* 見える人体 | 心臓　断面と前面。図の長さと時間は教材用。 */
window.atlasPanels.heart=(()=>{
  let root,sel,surface=false,flows=[],valves=[],lastT=0,lastLabels=true;
  const samples=64, geometryCache=new Map();
  const clamp=x=>Math.max(0,Math.min(1,x)), ease=x=>(x=clamp(x),x*x*(3-2*x));
  const G=n=>'url(#hb-'+n+')', id=n=>'id="hb-'+n+'"';
  const path=(d,fill='none',stroke='none',sw=1,more='')=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'" '+more+'/>';
  const text=(x,y,v,size=22,ink='#193448',anchor='middle',more='')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" font-weight="700" text-anchor="'+anchor+'" fill="'+ink+'" '+more+'>'+v+'</text>';
  function gradient(n,stops,dir='h'){
    const tag=dir==='r'?'radialGradient':'linearGradient', attr=dir==='v'?'x1="0%" x2="0%" y2="100%"':dir==='r'?'cx="44%" cy="42%" r="68%"':dir==='d'?'x2="86%" y2="62%"':'';
    return '<'+tag+' '+id(n)+' '+attr+'>'+stops.split(' ').map((s,i,a)=>'<stop offset="'+i/(a.length-1)+'" stop-color="#'+s+'"/>').join('')+'</'+tag+'>'
  }
  const junction=(n,color1,color2,dir)=>'<linearGradient '+id(n)+' '+dir+'><stop stop-color="'+color1+'" stop-opacity="0"/><stop offset=".42" stop-color="'+color1+'"/><stop offset=".57" stop-color="'+color2+'"/><stop offset="1" stop-color="'+color2+'" stop-opacity="0"/></linearGradient>';
  const defs='<defs>'+
    junction('upper','#6bb1e2','#64abe0','x1="0" y1="0" x2="0" y2="1"')+
    junction('lower','#6bb1e2','#76b8e9','x1="0" y1="1" x2="0" y2="0"')+
    junction('paC','#6bb1e2','#89c8f0','x1="0" y1="0" x2="0" y2="1"')+
    junction('aoC','#fe7974','#ff9987','x1="0" y1="0" x2="0" y2="1"')+
    junction('pvC','#fe7974','#f87470','x1="1" y1="0" x2="0" y2="0"')+
    gradient('wall','97394a cd5360 f79a8a ffbaa1 e97670 bd424c 7e3149','d')+
    gradient('wall2','ffb38f f88978 db5360 992f48 632740','r')+
    gradient('muscle','ee8779 e65a53 b43547 772842','r')+
    gradient('sept','aa344c ffa082 ee736b 9c3a52','d')+
    gradient('blue','285590 61a5da a3daff 61a6df 3866a3 22467e')+
    gradient('red','a82b47 e45660 ffb59b f27172 d94454 962239')+
    '<radialGradient '+id('bpool')+' gradientUnits="userSpaceOnUse" cx="300" cy="337" r="210"><stop offset="0" stop-color="#c5edff"/><stop offset=".67" stop-color="#6cb2e7"/><stop offset="1" stop-color="#3678b6"/></radialGradient>'+
    '<radialGradient '+id('rpool')+' gradientUnits="userSpaceOnUse" cx="490" cy="324" r="220"><stop offset="0" stop-color="#ffdcc7"/><stop offset=".6" stop-color="#fc827b"/><stop offset="1" stop-color="#c03951"/></radialGradient>'+
    gradient('mb','4ea1e2 356fbd 2b61af 9ddafa 3370bf 1b477e','r')+
    gradient('mr','ea4348 b82a3d d63842 ff9280 d02c36 81283a','r')+
    gradient('valve','fff9e9 fffcf6 f3e2c9 bfb6b4','v')+
    ['r','b'].map(c=>'<g '+id(c)+'><ellipse rx="9" ry="6.8" fill="'+G('m'+c)+'" stroke="#fff" stroke-opacity=".72" stroke-width="1.05"/><path d="M-6 -2.5 Q-3 -6 3 -4.7" fill="none" stroke="#fff" opacity=".74" stroke-width="1.2"/></g>').join('')+
    '</defs>';
  function tube(d,w,red){
    const colors=red?['#932c45','#d04455','#fe7974','#ffc1ad']:['#264b80','#3a78b7','#6bb1e2','#b6e2ff'];
    return path(d,'none',colors[0],w+3)+path(d,'none',colors[1],w)+path(d,'none',colors[2],.78*w,'transform="translate(-1.2 -1)"')+path(d,'none',colors[3],.32*w,'opacity=".64" transform="translate('+(-.14*w)+' '+(-.14*w)+')"')
  }
  function cap(x,y,r,a,col){
    const red=col==='r';
    return '<g transform="translate('+x+' '+y+') rotate('+a+')"><ellipse rx="'+r+'" ry="'+r*.37+'" fill="'+(red?'#ff9c8b':'#90caee')+'" stroke="'+(red?'#94364a':'#305985')+'" stroke-width="2.1"/><ellipse rx="'+r*.78+'" ry="'+r*.22+'" fill="'+(red?'#a73345':'#25588c')+'"/></g>'
  }
  function badge(x,y,n){
    return '<g transform="translate('+x+' '+y+')" '+id(n+'State')+'><rect x="-22" y="-14" width="44" height="28" rx="9"/>'+text(0,7,'',19)+'</g>';
  }
  // Sample the fixed Bézier traces once, without forcing layout for each SVG point.
  function pointsOnTrace(d) {
    const chain=[];
    for(const part of d.match(/[MLCQ][^MLCQ]+/g)) {
      const args=part.slice(1).trim().split(/ +/).map(Number);
      if(part[0]==='M') {chain.push({x:args[0],y:args[1],s:0});continue}
      const start=chain[chain.length-1];
      for(let step=1;step<=32;step++){
        const u=step/32,v=1-u,last=chain[chain.length-1];
        const coord=(k,a)=>part[0]==='L'?v*a+u*args[k]:
          part[0]==='Q'?v*v*a+2*u*v*args[k]+u*u*args[k+2]:
          v*v*v*a+3*v*v*u*args[k]+3*v*u*u*args[k+2]+u*u*u*args[k+4];
        const x=coord(0,start.x),y=coord(1,start.y);
        chain.push({x,y,s:last.s+Math.hypot(x-last.x,y-last.y)});
      }
    }
    let j=1;
    return Array.from({length:samples+1},(_,k)=>{
      const distance=chain[chain.length-1].s*k/samples;
      while(j<chain.length-1&&chain[j].s<distance)j++;
      const a=chain[j-1],b=chain[j],u=(distance-a.s)/(b.s-a.s);
      return {x:a.x+(b.x-a.x)*u, y:a.y+(b.y-a.y)*u};
    });
  }
  function flow(d,n,c,kind='vein',size=1,offset=0) {
    const key='flow'+flows.length;
    flows.push({key,n,kind,size,offset});
    return '<g '+id(key)+'>'+path(d)+'<g>'+Array.from({length:n},()=>'<use href="#hb-'+c+'"/>').join('')+'</g></g>'
  }
  const note=(x,y,s,a,b,x2=x+68,col='#193448')=>{
    const left=x<400,q=left?x+11.5*s.length+10:x-11.5*s.length-10;
    const d='M'+q+' '+(y-7)+' H'+x2+' L'+a+' '+b;
    return path(d,'none','#fff',4.4,'opacity=".73"')+path(d,'none','#456274',1.7)+'<circle cx="'+a+'" cy="'+b+'" r="4.2" fill="'+col+'" stroke="#fff" stroke-width="1.7"/>'+text(x,y,s,22,col);
  }
  const halo='stroke="white" stroke-width="4.6" stroke-opacity=".92" paint-order="stroke"';
  function valve(name,x,y,w,isAV){
    valves.push({name,x,y,w,isAV});
    return '<g transform="translate('+x+' '+y+')" '+id(name)+'>'+
      [-1,1].map(dir=>'<g transform="scale('+dir+' 1)">'+
      (isAV?path('','none','#fffcdd',1.85,'opacity=".9"'):'')+
      path('',G('valve'),'#6b4351',2.35)+'<circle cx="'+w+'" cy="0" r="4.2" fill="#fff3cf" stroke="#805465" stroke-width="1.8"/></g>').join('')+'</g>'
  }
  function mainCut(){
    return '<g '+id('cut')+'>'+
      '<path '+id('ra')+' fill="'+G('bpool')+'" stroke="#884858" stroke-width="2.7"/>'+
      '<path '+id('la')+' fill="'+G('rpool')+'" stroke="#9a3746" stroke-width="2.7"/>'+
      '<path '+id('rv')+' fill="'+G('bpool')+'" stroke="#88374b" stroke-width="3"/>'+
      '<path '+id('lv')+' fill="'+G('rpool')+'" stroke="#992e45" stroke-width="3"/>'+
      '<path '+id('septum')+' fill="'+G('sept')+'" stroke="#ab424a" stroke-width="1.45"/>'+
      '<path '+id('fibres')+' fill="none" stroke="#ffcfaa" stroke-width="2.8" opacity=".59"/>'+
      '<path '+id('trab')+' fill="none" stroke="#ae4148" stroke-width="3" opacity=".35"/>'+
      '<path '+id('pap')+' fill="'+G('wall2')+'" stroke="#973c4d" stroke-width="1.7"/>'+
      path('M206 151 H259 V190 H206Z',G('upper'))+
      path('M324 221 H377 V261 H325Z',G('paC'))+
      path('M400 223 H455 V261 H403Z',G('aoC'))+
      path('M166 375 L219 382 L229 331 L176 322Z',G('lower'))+
      path('M576 168 Q594 163 623 163 L623 197 Q598 198 575 205Z',G('pvC'))+
      path('M590 219 L635 219 L635 253 L590 255Z',G('pvC'))+
      path('M233 326 L311 326 l0 .03','none',G('bpool'),4.2)+path('M471 307 L553 307 l0 .03','none',G('rpool'),4.2)+
      flow('M232 47 C231 112 230 162 233 202 Q236 239 261 264',6,'b','vein',1)+
      flow('M184 441 C194 380 199 325 211 308 Q218 285 234 277',5,'b','vein',1)+
      flow('M638 180 C603 183 565 184 526 214',4,'r','vein',.91)+
      flow('M639 236 C594 247 572 239 529 275',4,'r','vein',.91,.27)+
      flow('M259 243 C279 279 258 323 282 375 Q312 444 369 472',6,'b','fill',1.09)+
      flow('M516 243 C503 274 523 337 517 385 Q514 442 502 468',6,'r','fill',1.09)+
      flow('M341 444 C321 386 352 333 351 245',6,'b','eject',1.08,.31)+
      flow('M497 445 C480 397 429 333 429 245',6,'r','eject',1.08,.23)+
      valve('tv',272,326,39,true)+valve('mv',512,307,41,true)+
      valve('pv',351,262,27,false)+valve('av',429,262,27,false)+
      '<g '+id('arrows')+' fill="none" stroke="#fff" stroke-width="5.5" stroke-linejoin="round" stroke-linecap="round">'+
        '<path d="M273 298V348 M262 337L273 348L284 337 M512 279V329 M501 318L512 329L523 318" />'+
        '<path d="M351 288V238 M340 249L351 238L362 249 M429 288V238 M418 249L429 238L440 249" /></g>'+
      '<g '+id('cutLabels')+'>'+
        badge(74,262,'pv')+badge(731,296,'av')+badge(74,370,'tv')+badge(724,364,'mv')+note(74,239,'肺動脈弁',324,262,164)+note(732,273,'大動脈弁',456,262,636)+
        note(74,348,'三尖弁',233,326,147)+note(724,341,'僧帽弁',553,307,641)+
        note(74,427,'下大静脈',190,401,145)+
        note(724,449,'心筋',591,430,641)+note(716,547,'心室中隔',426,434,587)+
        text(257,294,'右心房',22,'#103d72','middle',halo)+text(519,248,'左心房',22,'#942940','middle',halo)+
        text(330,399,'右心室',22,'#103d72','middle',halo)+text(509,385,'左心室',22,'#942940','middle',halo)+
      '</g></g>'
  }
  function coronary(){
    const art='M421 233 C390 221 359 230 343 252 C327 280 316 300 281 313 C245 323 228 319 228 353 C229 395 283 463 349 495';
    const left='M443 230 C458 231 471 245 474 262 C484 310 450 341 472 389 C495 445 508 489 533 557';
    const arc='M474 263 Q540 271 580 296 L596 315';
    const vein='M548 532 C526 454 507 424 489 382 C464 325 514 304 493 279 Q560 285 592 329';
    return '<g '+id('outer')+' style="display:none"><g '+id('epic')+'>'+
      path('M232 184 C265 160 330 194 382 222 Q414 248 461 206 C565 129 608 244 602 294 C666 459 596 595 541 595 C486 603 320 555 250 469 Q172 385 190 283 Q177 209 232 184Z',G('muscle'),'#8b3240',2.8)+
      path('M196 303 C193 202 259 161 334 229 Q366 251 292 297 Q215 341 196 303Z',G('wall2'),'#aa3d45',2.1)+
      path('M456 219 Q536 140 583 245 L592 293 Q572 263 493 253Z',G('wall2'),'#9b394c',2.1)+
      path('M243 348 Q354 324 370 264 Q433 243 452 274 C434 393 483 495 516 568 C401 523 255 479 243 348Z',G('wall2'),'none',0,'opacity=".74"')+
      path('M491 295 C477 334 516 418 546 497 Q593 479 586 358 Q573 291 491 295Z',G('wall2'),'none',0,'opacity=".47"')+
      path('M272 356 Q301 457 452 506 M267 361 Q270 443 406 495 M240 350 Q260 435 327 469 M531 307 Q576 360 555 434 M541 306 Q587 358 567 427 M409 292 Q389 382 452 452','none','#ffc4a4',2.5,'opacity=".25"')+
      path('M279 324 Q350 344 410 422 M317 296 Q374 302 398 348 M435 257 Q448 268 450 290 M474 301 Q428 337 394 417 M479 389 Q470 447 450 484 M492 433 Q463 459 469 510 M481 289 C531 310 556 399 560 447 M513 272 Q584 330 593 389 M570 296 Q596 307 599 360 M284 433 Q329 479 382 480','none','#8c253c',5.6)+
      path('M279 324 Q350 344 410 422 M317 296 Q374 302 398 348 M435 257 Q448 268 450 290 M474 301 Q428 337 394 417 M479 389 Q470 447 450 484 M492 433 Q463 459 469 510 M481 289 C531 310 556 399 560 447 M513 272 Q584 330 593 389 M570 296 Q596 307 599 360 M284 433 Q329 479 382 480','none','#ff8f74',2.9)+
      tube('M214 339 Q225 413 280 448 Q346 490 383 490 M484 337 Q426 356 428 413 M497 394 Q534 339 514 306 M519 442 Q570 370 563 345',5,false)+
      tube(vein,10,false)+tube(art,12,true)+tube(left,12,true)+tube(arc,11,true)+
      flow(art,8,'r','coronary',.55)+flow(left,9,'r','coronary',.55)+flow(arc,4,'r','coronary',.54)+flow(vein,9,'b','coronary',.54)+'</g>'+
      '<g '+id('surfaceLabels')+'>'+note(75,284,'右冠状動脈',279,314,171)+note(721,276,'左冠状動脈',463,241,628)+note(718,326,'回旋枝',558,284,628)+note(725,420,'大心静脈',496,399,639)+note(722,524,'前室間枝',507,486,620)+note(75,416,'右辺縁枝',246,403,159)+'</g></g>'
  }
  function build(){
    const ao='M429 244 C430 173 402 94 457 79 C532 57 567 126 559 190';
    const paR='M356 153 Q308 133 236 144 L153 150';
    const paL='M351 244 C346 188 358 149 413 139 Q507 131 588 116';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 640" width="100%" height="100%" style="display:block;user-select:none;-webkit-user-select:none;touch-action:manipulation;font-family:system-ui, sans-serif" stroke-linejoin="round" stroke-linecap="round" role="group" aria-label="心臓の断面と心臓表面の冠状血管">'+defs+
      tube(paR,35,false)+cap(141,151,17,84,'b')+flow(paR,6,'b','artery',.91)+
      tube('M454 93 Q452 54 420 33',26,true)+tube('M487 80 Q478 51 476 32',21,true)+tube('M512 83 Q534 72 542 41',23,true)+
      cap(413,26,13,-36,'r')+cap(475,26,10.5,-5,'r')+cap(544,33,11.5,10,'r')+
      flow('M451 79 Q446 53 420 32',2,'r','artery',.59)+
      flow('M481 75 L476 31',2,'r','artery',.57,.42)+
      flow('M508 84 Q539 70 542 41',2,'r','artery',.59,.74)+
      tube('M232 49 L233 170 M184 439 L198 351',56,false)+cap(232,28,28,1,'b')+cap(181,455,28,9,'b')+
      tube('M634 180 Q598 179 554 191 M636 236 Q602 232 553 247',37,true)+
      cap(648,180,18,88,'r')+cap(650,236,18,88,'r')+
      '<path '+id('myocard')+' fill="'+G('wall')+'" stroke="#8f3645" stroke-width="3"/>'+
      tube(ao,58,true)+flow(ao,11,'r','artery',1)+
      tube(paL,53,false)+cap(604,113,26,-101,'b')+flow(paL,11,'b','artery',1.01)+
      mainCut()+coronary()+
      '<g '+id('labels')+'>'+note(76,75,'上大静脈',231,87,154)+note(75,163,'肺動脈',158,151,128)+note(719,67,'大動脈',493,78,604)+note(728,180,'肺静脈',620,177,666)+'</g>'+
      '<g '+id('switch')+' role="button" aria-label="冠状血管を見る" tabindex="0" style="cursor:pointer;outline-offset:4px">'+
      '<rect x="24" y="514" width="200" height="74" rx="20" fill="#f1fbfa" stroke="#a3d4d2" stroke-width="1.6"/>'+
      '<g transform="translate(25 516) scale(.107)">'+
      tube('M230 68V264',60,false)+tube(ao,65,true)+tube(paL,57,false)+
      path('M215 197 Q293 146 369 227 Q582 141 610 323 Q655 618 511 585 Q165 529 190 279Z',G('muscle'),'#89313d',8)+
      tube('M414 226 Q347 249 316 313 Q246 371 210 346 M453 235 C471 303 452 371 553 555 M461 307 Q567 295 603 374',23,true)+
      tube('M530 549 Q427 351 433 263 M398 267 L313 336 L263 366',18,false)+'</g>'+
      text(142,559,'冠状血管',22,'#007277')+path('M196 543L204 551L196 559','none','#007277',3)+'</g></svg>'
  }
  function mount(el){
    flows=[];valves=[];surface=false;el.innerHTML=build();root=el.firstElementChild;
    const cache=Object.create(null);
    sel=n=>cache[n]||(cache[n]=root.querySelector('#hb-'+n));
    for(const f of flows){
      const g=sel(f.key);
      f.nodes=Array.from(g.children[1].children);
      const p=g.children[0],key=p.getAttribute('d');
      if(!geometryCache.has(key))geometryCache.set(key,pointsOnTrace(key));
      f.points=geometryCache.get(key);
    }
    for(const v of valves)v.nodes=Array.from(sel(v.name).children);
    function change(){
      surface=!surface;
      sel('switch').setAttribute('aria-label',surface?'断面に戻る':'冠状血管を見る');
      sel('switch').querySelector('text').textContent=surface?'心臓断面':'冠状血管';
      sel('cut').style.display=surface?'none':'';
      sel('outer').style.display=surface?'':'none';
      draw(lastT,lastLabels);
    }
    sel('switch').addEventListener('click',e=>{change();if(e.detail>0)sel('switch').blur()});
    sel('switch').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.stopPropagation();e.preventDefault();change()}});
    draw(0,true);
  }
  function draw(t, labels=true){
    if(!root)return {phase:'心房の収縮',detail:''};
    lastT=t; lastLabels=labels;
    const beats=t/2.4, p=(beats%1+1)%1;
    const push=ease((p-.18)/.34), relax=ease((p-.59)/.34), atrial=ease(p/.115)*(1-ease((p-.14)/.33));
    const s=Math.max(0,push-.83*relax+.17*(1-ease(p/.115)));
    const av=ease((p-.574)/.032)+1-ease((p-.109)/.032), sl=ease((p-.164)/.032)*(1-ease((p-.504)/.032));
    const set=(n,d)=>sel(n).setAttribute('d',d);
    const X=x=>x+(x<386?1:-1)*s*18,Y=y=>y-s*Math.max(0,(y-320)*.157);
    set('myocard','M230 181 C267 153 317 176 379 215 C429 237 471 172 536 166 C598 162 608 240 598 295 C'+X(670)+' '+Y(434)+' '+X(594)+' '+Y(602)+' '+X(532)+' '+Y(594)+' C'+X(465)+' '+Y(589)+' '+X(314)+' '+Y(553)+' '+X(241)+' '+Y(461)+' C'+X(204)+' '+Y(410)+' 190 360 190 291 Q161 209 230 181Z');
    const a=atrial;
    set('ra','M205 170 H260 L260 '+(179+21*a)+' Q'+(328-11*a)+' '+(188+24*a)+' 311 326 L233 326 Q228 334 224 360 L169 351 Q178 297 '+(198+9*a)+' 293 Q'+(183+18*a)+' '+(229+21*a)+' 205 '+(203+18*a)+'Z');
    set('la','M471 307 Q444 '+(218+28*a)+' 506 '+(192+18*a)+' Q541 '+(174+9*a)+' 598 162 L602 199 Q572 204 565 223 Q592 216 614 217 L614 255 Q591 258 576 263 Q566 294 553 307Z');
    const lx=589-36*s, by=545-54*s;
    set('lv','M402 260 L400 243 H456 V260 Q457 295 471 307 H553 C'+lx+' 345 '+(lx+4)+' '+(by-54)+' '+(516-15*s)+' '+by+' C'+(451+13*s)+' '+(by-57)+' '+(388+12*s)+' '+(346-21*s)+' 402 260Z');
    set('rv','M233 326 L311 326 Q322 313 324 262 L324 243 H378 V262 C'+(353-7*s)+' '+(345-4*s)+' '+(399-5*s)+' '+(456-50*s)+' '+(456-17*s)+' '+(536-61*s)+' C'+(353+14*s)+' '+(516-54*s)+' '+(229+58*s)+' '+(444-29*s)+' 233 326Z');
    set('septum','M379 264 C'+(352-7*s)+' '+(345-4*s)+' '+(399-5*s)+' '+(456-50*s)+' '+(456-17*s)+' '+(536-61*s)+' L'+(512-14*s)+' '+(by+3)+' C'+(451+13*s)+' '+(by-57)+' '+(388+12*s)+' '+(346-21*s)+' 401 263Z');
    set('fibres','M386 307 Q'+(396+s*4)+' '+Y(442)+' '+X(494)+' '+Y(549)+' M393 310 Q'+(411+s*4)+' '+Y(445)+' '+X(507)+' '+Y(546)+' M205 332 Q'+X(253)+' '+Y(520)+' '+X(505)+' '+Y(574)+' M'+X(523)+' '+Y(562)+' Q'+X(606)+' '+Y(519)+' '+X(596)+' '+Y(347)+' M'+X(523)+' '+Y(571)+' Q'+X(620)+' '+Y(533)+' '+X(602)+' '+Y(350)+' M'+X(524)+' '+Y(582)+' Q'+X(632)+' '+Y(528)+' '+X(608)+' '+Y(355));
    set('trab',Array.from({length:9},(_,i)=>{
      let x=614-.73*i*i-(17+1.3*i)*s, y=366+24*i-4.6*i*s;
      return 'M'+x+' '+y+'q-11 3 -16 18';
    }).join('')+Array.from({length:7},(_,i)=>{
      let x=254+15*i+(24-1.5*i)*s, y=418+16*i-i*i*.45-(13+3*i)*s;
      return 'M'+x+' '+y+'q3 11 17 15';
    }).join(''));
    const px=[273+25*s,365-10*s,462+4*s,551-24*s], py=[407-16*s,422-13*s,431-26*s,413-23*s];
    const papBase=[[248+29*s,400-8*s,317+25*s,473-30*s],[390-9*s,427-13*s,419-10*s,480-31*s],[433+7*s,426-15*s,485-6*s,507-37*s],[583-30*s,404-16*s,550-21*s,496-37*s]];
    set('pap',px.map((x,i)=>{
      const y=py[i],dir=(i===0||i===2)?1:-1, [b,c,d,e]=papBase[i];
      return 'M'+b+' '+c+' Q'+(x-dir*7)+' '+(y-18)+' '+(x+dir*4)+' '+(y-4)+' C'+(x+16*dir)+' '+(y+15)+' '+(d-17*dir)+' '+(e-20)+' '+d+' '+e;
    }).join(''));
    sel('epic').setAttribute('transform','translate(406 243) scale('+(1-.072*s)+' '+(1-.103*s)+') translate(-406 -243)');
    valves.forEach((v,k)=>{
      const op=v.isAV?av:sl, ex=v.w*.83*op, ey=v.isAV?(op*42-8):(-op*21-3);
      const badge=sel(v.name+'State');
      if(badge.dataset.open!==String(op>.5)){
        badge.dataset.open=String(op>.5);
        badge.children[0].setAttribute('fill',op>.5?'#007d78':'#edf2f6');
        badge.children[1].setAttribute('fill',op>.5?'white':'#516676');
        badge.children[1].textContent=op>.5?'開':'閉';
      }
      v.nodes.forEach((g,i)=>{
        const dx=i===0?-1:1;
        g.children[v.isAV?1:0].setAttribute('d',v.isAV?
          'M'+v.w+' 0 Q'+(v.w-10+op*3)+' '+(-20+42*op)+' '+ex+' '+ey+' Q'+(v.w-8+op*8)+' '+(-2+27*op)+' '+v.w+' 0Z':
          'M'+v.w+' 0 Q'+(v.w-8+op*8)+' '+(16-24*op)+' '+ex+' '+ey+' Q'+(v.w-11+op*5)+' '+(5-21*op)+' '+v.w+' 0Z');
        if(v.isAV){
          const idx=k*2+i,x=dx*(px[idx]-v.x),y=py[idx]-v.y;
          g.children[0].setAttribute('d','M'+(ex+2)+' '+ey+' L'+x+' '+y+' M'+(.57*ex+v.w*.43)+' '+(.34*ey)+' L'+x+' '+y+' M'+(ex+4)+' '+ey+' L'+(x+10)+' '+(y+14));
        }
      })
    });
    if(surface){
      const tags=sel('surfaceLabels');
      Array.from(tags.querySelectorAll('circle')).forEach(c=>{
        const a0=+(c.dataset.origX||=c.getAttribute('cx')),b0=+(c.dataset.origY||=c.getAttribute('cy'));
        const a=406+(a0-406)*(1-.072*s), b=243+(b0-243)*(1-.103*s);
        c.setAttribute('cx',a); c.setAttribute('cy',b);
        const d=c.previousElementSibling.getAttribute('d').split(' L')[0]+' L'+a+' '+b;
        c.previousElementSibling.setAttribute('d',d);
        c.previousElementSibling.previousElementSibling.setAttribute('d',d);
      });
    }
    sel('arrows').children[0].setAttribute('opacity',av*av);
    sel('arrows').children[1].setAttribute('opacity',sl*sl);
    ['labels','cutLabels','surfaceLabels'].forEach(n=>sel(n).style.display=labels?'':'none');
    for(const f of flows){
      if(surface && (f.kind==='eject'||f.kind==='fill'||f.kind==='vein'))continue;
      if(!surface && f.kind==='coronary')continue;
      let speed,opacity=1;
      switch(f.kind){
        case 'fill':speed=.36+(.19*ease(p/.117)+.81*(1-Math.pow(1-clamp((p-.59)/.41),2)));opacity=av;break;
        case 'eject':speed=push*1.5;opacity=sl;break;
        case 'vein':speed=beats*.92;break;
        case 'artery':speed=(Math.floor(beats)*.8+.52*push+.28*p);break;
        case 'coronary':speed=Math.floor(beats)*.53+.32*relax+.21*p;break;
      }
      if(!opacity){
        if(!f.off)f.nodes[0].parentNode.setAttribute('display','none');
        f.off=true;
        continue;
      }
      if(f.off){f.nodes[0].parentNode.removeAttribute('display');f.off=false}
      f.nodes.forEach((node,i)=>{
        const r=(1+(speed+(i+f.offset)/f.n)%1)%1,h=r*samples,j=Math.min(Math.floor(h),samples-1),v=f.points[j],w=f.points[j+1];
        const qx=v.x+(w.x-v.x)*(h-j),qy=v.y+(w.y-v.y)*(h-j);
        let fade=clamp(Math.min(1-r,r)*f.n*1.5);
        if(f.kind==='fill'||f.kind==='eject')fade*=clamp((459-s*16-qy)/22);
        node.setAttribute('opacity',fade*opacity);
        node.setAttribute('transform','translate('+qx+' '+qy+') rotate('+(Math.atan2(w.y-v.y,w.x-v.x)*57.29578+67+19*Math.cos(r*11+i))+') scale('+f.size+')');
      });
    }
    if(surface)return {phase:'冠状血管と心筋',detail:'大動脈の根元から分かれた冠状動脈が心筋に酸素を運びます。心筋からの血液の多くは心臓の静脈を通り、冠状静脈洞から右心房へ戻ります。'};
    if(p<.125)return {phase:'心房の収縮',detail:'左右の心房が収縮し、開いている三尖弁と僧帽弁を通って、さらに血液が心室に入ります。'};
    if(p<.18)return {phase:'心室の収縮開始',detail:'心室の圧力が上がって三尖弁と僧帽弁が閉じます。一瞬、４つの弁がすべて閉じます。'};
    if(p<.52)return {phase:'心室からの拍出',detail:'肺動脈弁と大動脈弁が開き、右心室から肺へ、左心室から全身へ、同時に血液を送り出します。'};
    if(p<.59)return {phase:'心室の弛緩開始',detail:'心室の圧力が下がり、肺動脈弁と大動脈弁が閉じて動脈からの逆流を防ぎます。'};
    return {phase:'心室への流入',detail:'心房よりも心室の圧力が低くなると、三尖弁と僧帽弁が開きます。心房が収縮する前から血液は心室に流れ込みます。'};
  }
  return {mount,draw};
})();

;
;window.atlasPanels.lungs=(()=>{
  const cyan='#007e80', ink='#193448', violet='#7353a3', oxygen='#007f75';
  const arr=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const curve=(d,c,w,a=1,extra='')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" stroke-opacity="'+a+'" fill="none" stroke-linecap="round" stroke-linejoin="round" '+extra+'/>';
  const mark=(x,y,s,a='middle',size=21,color=ink)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+a+'" font-size="'+size+'" font-weight="700" fill="'+color+'" stroke="#fff" stroke-width="5.3" stroke-linejoin="round" paint-order="stroke" >'+s+'</text>';
  const point=(x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="4" stroke="#fff" fill="#47617a" stroke-width="1.6"/>';
  const call=(d,x,y)=>curve(d,'#fff',4.3,.92)+curve(d,'#537388',1.55)+point(x,y);
  const palette=(id,vals,rad=false,attr='')=>{
    const type=rad?'radialGradient':'linearGradient';
    return '<'+type+' id="lng-'+id+'" '+attr+'>'+vals.map((v,i)=>'<stop offset="'+(i/(vals.length-1))+'" stop-color="'+v+'"/>').join('')+'</'+type+'>';
  };
  const f=n=>'url(#lng-'+n+')';
  const tissue=(side)=>{
    let seed=137+side;
    const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    // The smaller bronchioles form a second, deeper layer in the translucent lungs.
    let branch='';
    function fan(x,y,a,len,depth) {
      const X=x+len*Math.cos(a),Y=y+len*Math.sin(a),A=(rand()-.5)*len*.4;
      branch+=curve('M'+x.toFixed(1)+' '+y.toFixed(1)+' Q'+((x+X)/2+A).toFixed(1)+' '+((y+Y)/2).toFixed(1)+' '+X.toFixed(1)+' '+Y.toFixed(1),'#fff2e2',.52+.68*depth,.2+.065*depth);
      if(depth>0) for(let i=-1;i<=1;i+=2)fan(X,Y,a+i*(.36+rand()*.50),len*(.57+rand()*.2),depth-1);
    }
    for(const b of (side===0? [[137,222,-1.40],[125,220,-2.2],[111,253,-2.9],[100,293,-3.14],[113,298,2.34],[107,340,1.92],[91,357,1.98],[137,350,1.21],[168,293,1.04],[163,212,-.92]]:[[321,223,-1.25],[320,235,-.72],[286,242,-1.75],[352,282,-.45],[352,315,.43],[352,351,1.2],[332,363,1.88],[321,290,1.1],[310,259,-1.57]]))fan(...b,23+rand()*9,3);
    const tips=side===0 ? [[164,164,-1.5],[115,174,-2],[100,196,-2.4],[83,224,-2.5],[87,262,-2.7],[63,300,3.1],[69,326,2.9],[68,351,2.25],[76,391,2.19],[111,387,1.8],[150,390,1.3],[169,376,1.1],[194,342,1.46]] : [[316,167,-1.8],[282,184,-2],[337,198,-.9],[351,238,-.57],[369,282,-.31],[376,298,-.5],[380,331,.36],[385,375,1.26],[380,413,1.4],[335,401,1.6],[315,404,2.3]];
    for(const [x,y,a] of tips) {
      const X=x+Math.cos(a)*10,Y=y+Math.sin(a)*10;
      for(const angle of [a+.47,a-.47]) {
        const tx=X+Math.cos(angle)*10,ty=Y+Math.sin(angle)*10;
        branch+=curve('M'+x+' '+y+' Q'+X.toFixed(1)+' '+Y.toFixed(1)+' '+tx.toFixed(1)+' '+ty.toFixed(1),'#fff1d9',2.7,.79);
        for (const d of [-.6,.6]) fan(tx,ty,angle+d,7,1);
      }
    }
    return branch;
  };
  const bronchi=[
    [20,'M218 216 Q201 240 179 260 Q156 278 143 298 T118 341'],
    [16,'M218 216 Q242 234 283 251 Q309 267 327 295 L342 337'],
    [12,'M177 261 Q158 228 135 211 T115 174'],
    [8,'M148 222 Q147 188 164 164'],[7,'M131 207 Q111 205 100 196'],
    [6,'M158 239 Q111 240 83 224'],
    [8,'M160 278 Q129 281 103 263 L87 262'],
    [6,'M127 279 Q102 284 86 298 L63 300'],
    [8,'M155 285 Q181 302 180 343'],
    [5,'M176 320 L156 329'],[5,'M178 323 L194 342'],
    [8,'M144 299 Q128 313 104 319 L68 351'],
    [5,'M106 319 Q90 316 69 326'],
    [10,'M125 330 Q114 349 111 387'],
    [6,'M118 348 Q89 359 76 391'],[5,'M110 370 L93 386'],
    [8,'M130 321 Q142 351 150 390'],[5,'M142 356 Q157 360 169 376'],
    [4,'M125 200 L136 169'],[5,'M105 260 L92 244'],
    [11,'M292 258 Q294 223 311 197 T316 167'],
    [7,'M297 229 Q282 208 282 184'],[7,'M304 209 Q316 206 337 198'],
    [9,'M299 264 Q324 243 351 238'],[5,'M320 248 Q331 226 326 218'],
    [8,'M310 273 Q350 268 369 282'],
    [7,'M302 271 Q291 287 307 310'],[4,'M295 282 L284 293'],
    [9,'M326 293 Q343 300 357 304 T380 331'],
    [5,'M354 303 L376 298'],[6,'M343 338 Q376 348 385 375'],
    [10,'M340 330 Q359 364 351 398 L365 419'],[6,'M355 374 L380 413'],
    [7,'M343 345 Q343 383 315 404'],[5,'M335 381 L335 401']
  ];
  const airRoutes=[
    'M218 215 Q202 242 177 261 Q158 228 135 211 T115 174',
    'M218 215 Q202 242 177 261 L160 278 Q129 281 103 263 L87 262',
    'M218 215 Q201 240 179 260 Q156 278 143 298 T118 341 Q111 350 111 387',
    'M218 215 Q242 234 283 251 L292 258 Q294 223 311 197 T316 167',
    'M218 215 Q242 234 283 251 L310 273 Q350 268 369 282',
    'M218 215 Q242 234 283 251 Q309 267 327 295 L342 337 Q359 364 351 398 L365 419'
  ];
  const fissures=['M46 288 C91 301 144 298 215 316 M31 268 C64 320 87 356 159 426','M411 291 C383 350 355 398 305 427'];
  const alveolarWall='M586 103 L586 145 Q586 170 562 184 C507 212 481 257 498 321 C513 373 558 411 620 411 C681 411 725 378 744 321 C763 260 734 208 681 184 Q656 170 656 145 L656 103';
  const vessel='M463 337 C490 399 539 443 620 443 C705 443 750 394 770 337';
  const vesicle=(x,y,r,deg)=>'<g transform="translate('+x+' '+y+') rotate('+deg+') scale('+r/40+')"><circle r="40" fill="'+f('sac')+'" stroke="#d6757e" stroke-width="1.3"/>'+curve('M-24 -21 Q-8 -36 13 -27','#fff5ee',5,.72)+curve('M-37 10 C-32 21 -8 8 -2 24 Q2 33 12 37 M-1 20 Q17 0 34 13 M23 8 Q22 -6 35 -13','#c56872',2.6,.57)+'</g>';
  const outerLayer=i=>{
    let d=i?'M411 291 C383 350 355 398 305 427':'M31 268 C64 320 87 356 159 426';
    let mid='M46 288 C91 301 144 298 215 316';
    const cleft=c=>curve(c,'#903547',14,.14)+curve(c,'#89394a',8,.32)+curve(c,'#ffcebf',3.5,.8,'transform="translate(0 5)"')+curve(c,'#893245',3.2,.96);
    return '<g clip-path="'+f('clip'+i)+'">'+
      '<use href="#lng-shape'+i+'" fill="'+f(i?'lungL':'lungR')+'"/>'+
      '<g id="lng-lobes'+i+'">'+
      '<path d="'+d+(i?' L465 480 L468 266 Z':' L8 490 L9 228 Z')+'" fill="#8e3048" opacity=".22"/>'+
      (i?'':'<path d="'+mid+' L247 452 L159 426 Q76 344 46 288 Z" fill="#ffb688" opacity=".45"/>')+
      (i?'':cleft(mid))+cleft(d)+'</g>'+
      '<use href="#lng-shape'+i+'" fill="'+f('grain')+'" opacity=".44"/>'+
      '<use href="#lng-shape'+i+'" fill="none" stroke="#ffdfcb" stroke-width="10" opacity=".22"/>'+
      '<use href="#lng-shape'+i+'" fill="none" stroke="#9f364b" stroke-width="3.1" opacity=".82"/></g>';
  };
  const airwayArt=()=>[
    bronchi.map(([w,d])=>curve(d,'#873e4b',w+5,.34)).join(''),
    bronchi.map(([w,d])=>curve(d,'#986671',w+2,.82)).join(''),
    bronchi.map(([w,d])=>curve(d,'#efdbc9',w+1)).join(''),
    bronchi.map(([w,d])=>curve(d,'#fff7e6',w*.43,.8,'transform="translate(-1 -1)"')).join(''),
    bronchi.filter(([w,d])=>w>=9).map(([w,d])=>curve(d,'#9e7c70',w*.84,.44,'style="stroke-linecap:butt" stroke-dasharray="1.7 7.5"')).join(''),
    '<g id="lng-airflow">'+airRoutes.map(d=>'<path d="'+d+'" fill="none" stroke-linecap="round" stroke="#007979" stroke-width="4.2" stroke-dasharray="7 33" />').join('')+'</g>'
  ].join('');
  let get,cellData,cellNodes,particles;
  function mount(el){
    const svg='<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 800 640" role="img" aria-label="正面から見る肺の換気と肺胞における酸素・二酸化炭素の交換" style="display:block;font-family:inherit;overflow:visible" preserveAspectRatio="xMidYMid meet">'+
      '<defs><style>#lng-toggle:focus:not(:focus-visible){outline:none} #lng-toggle:focus-visible{outline:2px solid #007e80;outline-offset:2px} #lng-toggle:hover #lng-toggleBox{stroke:#007e80}</style>'+
      palette('lungR',['#ffddd2','#fbb4a6','#e68480','#b24a5b'],true,'cx="40%" cy="41%" r="65%"')+
      palette('lungL',['#ffddd2','#fbb4a6','#e68480','#b24a5b'],true,'cx="60%" cy="41%" r="65%"')+
      palette('wind',['#aa8b84','#ead0b7','#fff3e1','#f3dbc3','#cb9e8e','#9a7169'])+
      palette('muscle',['#873a4b','#e38679','#f7bc9f','#bc5d61','#87394a'],false,'x1="0" x2="0" y1="0" y2="1"')+
      palette('sac',['#fff2e3','#ffdfc9','#efaa9b','#d0757f'],true,'cx=".37" cy=".3" r=".74"')+
      palette('lumen',['#fff','#fffaf3','#ffebd7','#ffceb5'],true,'cx=".5" cy=".48" r=".6"')+
      palette('blood',['#d7ebff','#a9d4ff','#d2d1ea','#ffbebb','#ffe1da'])+
      palette('coat',['#467fbe','#6396d0','#a07db5','#de7c85','#c14c5c'])+
      palette('red',['#bd3c48','#ea4350','#ff8581','#c92941','#8f1f3a'],true,'cx=".46" cy=".38" r=".68"')+
      palette('blue',['#2b589d','#397acc','#7ab3ec','#2c65b0','#1b497e'],true,'cx=".46" cy=".38" r=".68"')+
      palette('o',['#ddffed','#13b796','#00695c'],true,'cx=".3" cy=".3" r=".7"')+
      palette('c',['#f4eafa','#ac92d7','#623a8e'],true,'cx=".3" cy=".3" r=".7"')+
      '<pattern id="lng-grain" x="0" y="0" width="28" height="30" patternUnits="userSpaceOnUse">'+arr(16,i=>'<circle cx="'+(i*17%28)+'" cy="'+(i*i*7%30)+'" r="'+(.64+(i*3%7)*.16)+'" fill="'+(i%3?'#fff7f0':'#873e53')+'" opacity=".5"/>')+'</pattern>'+
      '<clipPath id="lng-clip0"><path id="lng-shape0"/></clipPath><clipPath id="lng-clip1"><path id="lng-shape1"/></clipPath></defs>'+
      // Main figure, anterior view.
      '<g transform="translate(0 5)">'+
      '<path id="lng-domeshadow" fill="none" stroke="#99384d" stroke-width="21" opacity=".13"/>'+
      '<path id="lng-dome" fill="'+f('muscle')+'" stroke="#a74f52" stroke-width="1.6"/>'+
      '<path id="lng-domehighlight" fill="none" stroke="#ffe0c7" stroke-width="3.5" stroke-opacity=".69"/>'+
      '<path id="lng-domefibers" fill="none" stroke="#893d48" stroke-width="15" stroke-dasharray="1.3 4.5" stroke-opacity=".26"/>'+
      arr(2,i=>'<use href="#lng-shape'+i+'" fill="'+f(i?'lungL':'lungR')+'" stroke="#b9515d" stroke-width="2.3"/>'+
        '<g clip-path="'+f('clip'+i)+'"><use href="#lng-shape'+i+'" fill="'+f('grain')+'" opacity=".37"/>'+
        '<use href="#lng-shape'+i+'" fill="none" stroke="#ffdfcb" stroke-width="10" opacity=".25"/>'+
        '<g id="lng-inner'+i+'">'+curve(fissures[i],'#ffd5c0',4,.85,'transform="translate(0 3)"')+
        curve(fissures[i],'#a44855',3.6,.77)+tissue(i)+'</g></g>')+
      '<g id="lng-tree">'+airwayArt()+'</g>'+
      '<path d="M199 72 L199 207 Q200 217 192 225 L201 239 Q212 237 218 226 L240 239 L246 225 Q236 216 236 206 L236 72 Z" fill="'+f('wind')+'" stroke="#926d62" stroke-width="1.6"/>'+
      arr(13,i=>'<g transform="translate(0 '+(73+i*10.9)+')"><path d="M198 0 Q218 4 237 0 Q240 4 237 8 Q218 12 198 8 Q195 4 198 0" fill="'+f('wind')+'" stroke="#a88676" stroke-width="1"/><path d="M201 2 Q217 5 233 2" fill="none" stroke="#fff9e7" stroke-width="1.9" opacity=".85"/></g>')+
      '<g id="lng-windFlow"><path d="M218 42 V218" stroke="#fff" stroke-width="9" opacity=".66" fill="none"/><path id="lng-winddots" d="M218 42 V218" stroke="'+cyan+'" stroke-width="5.4" stroke-linecap="round" stroke-dasharray="10 17" fill="none"/><path d="M208 48 L218 60 L228 48 M208 145 L218 157 L228 145" stroke="'+cyan+'" stroke-linejoin="round" stroke-width="5" stroke-linecap="round" fill="none"/></g>'+
      '<g id="lng-surface" style="display:none">'+outerLayer(0)+outerLayer(1)+
      '<g class="lng-label"><g id="lng-lobesText">'+mark(134,233,'上葉')+mark(159,349,'中葉')+mark(82,380,'下葉')+
      mark(308,234,'上葉')+mark(369,410,'下葉')+'</g>'+
      '<g id="lng-notch">'+mark(248,352,'心切痕','middle',19)+call('M249 360 H300',300,360)+'</g></g></g>'+
      '<g id="lng-vent"><g fill="'+cyan+'"><path d="M99 -20 h8 v24 h10 l-14 17 -14 -17 h10 Z"/><path d="M329 -20 h8 v24 h10 l-14 17 -14 -17 h10 Z"/></g></g>'+
      '<g id="lng-link"><path id="lng-lead" stroke="#53868a" stroke-width="2" stroke-dasharray="5 5" fill="none"/><g id="lng-zoom"><circle r="19" fill="#fff" fill-opacity=".36" stroke="#fff" stroke-width="5"/><circle r="19" fill="none" stroke="'+cyan+'" stroke-width="2.5"/><circle r="4" fill="'+cyan+'"/></g></g>'+
      '<g class="lng-label">'+call('M72 112 L90 112 L130 155',130,155)+mark(65,105,'右肺')+
      call('M367 100 L351 100 L309 152',309,152)+mark(370,92,'左肺')+
      call('M166 66 L175 66 L202 87',202,87)+mark(159,72,'気管','end')+
      '<g id="lng-bronchLabel">'+call('M272 106 L253 106 L253 208 L247 237',247,237)+mark(273,109,'気管支','start')+'</g>'+
      '<g id="lng-diagramlabel">'+call('M218 57 L218 0',218,0)+mark(218,78,'横隔膜')+'</g>'+
      '</g></g>'+
      // A single open alveolus and the adjacent capillary in section.
      '<g id="lng-expansion">'+
      vesicle(555,211,55,-5)+vesicle(688,216,55,9)+vesicle(513,249,41,8)+vesicle(727,266,43,-25)+
      vesicle(553,166,35,4)+vesicle(695,170,35,90)+
      curve(alveolarWall,'#bf6266',17)+curve(alveolarWall,'#ffbdac',14)+curve(alveolarWall,'#ffe3d5',7)+
      '<path d="'+alveolarWall+'Z" fill="'+f('lumen')+'" stroke="none"/>'+
      curve(alveolarWall,'#bd6a68',1.4)+
      
      arr(7,i=>'<ellipse cx="'+[586,520,494,525,690,747,655][i]+'" cy="'+[137,217,292,369,394,305,142][i]+'" rx="10.6" ry="3.5" transform="rotate('+[85,-52,75,45,-36,-70,-90][i]+' '+[586,520,494,525,690,747,655][i]+' '+[137,217,292,369,394,305,142][i]+')" fill="#ab515d" opacity=".67"/>')+
      '<path id="lng-duct" d="M620 105 V185" stroke="'+cyan+'" stroke-width="4.4" stroke-dasharray="6 15" stroke-linecap="round"/>'+
      '<path id="lng-ductdir" d="M610 167 L620 178 L630 167" stroke="'+cyan+'" stroke-width="4.2" stroke-linejoin="round" stroke-linecap="round" fill="none"/>'+
      curve(vessel,f('coat'),49,1,'id="lng-vessel" style="stroke-linecap:butt"')+
      curve(vessel,f('blood'),44,1,'style="stroke-linecap:butt"')+
      curve(vessel,'#fff',31,.24,'style="stroke-linecap:butt"')+
      '<g id="lng-cells">'+arr(10,()=>'<g><ellipse rx="17" ry="11" fill="'+f('blue')+'" /><ellipse rx="17" ry="11" fill="'+f('red')+'"/><ellipse rx="8.3" ry="4.8" fill="#210925" opacity=".18"/>'+curve('M-10 -6 Q-3 -10 8 -7','#fff',1.9,.57)+'</g>')+'</g>'+
      '<g stroke="#fff" fill="none" stroke-width="9.5" stroke-linecap="round" stroke-linejoin="round"><path d="M563 419 V314 M551 327 L563 314 L575 327"/><path d="M677 314 V420 M665 407 L677 420 L689 407"/></g>'+
      curve('M563 419 V314 M551 327 L563 314 L575 327',violet,4.6)+curve('M677 314 V420 M665 407 L677 420 L689 407',oxygen,4.6)+
      '<g id="lng-particles">'+arr(6,i=>'<g><circle r="7.5" fill="'+f(i<3?'c':'o')+'" stroke="#fff" stroke-width="1.4"/></g>')+'</g>'+
      mark(563,294,'CO₂','middle',27,violet)+mark(677,294,'O₂','middle',27,oxygen)+
      '<g class="lng-label">'+mark(620,219,'肺胞','middle',23)+
      call('M620 461 V497',620,461)+mark(620,522,'毛細血管')+
      '</g></g>'+
      '<g class="lng-label"><rect x="503" y="31" width="234" height="47" rx="23.5" fill="#e9f6f4"/><text x="620" y="62" text-anchor="middle" font-size="22" font-weight="700" fill="'+cyan+'">肺胞でのガス交換</text>'+
      mark(563,253,'二酸化炭素','middle',19,violet)+mark(677,253,'酸素','middle',19,oxygen)+
      '<g id="lng-dirLabels">'+mark(464,563,'肺動脈から','start',19,'#2c67ad')+mark(778,563,'肺静脈へ','end',19,'#bb3b4e')+
      curve('M579 556 H676 M666 548 L676 556 L666 564',ink,2.5)+'</g></g>'+
      '<g id="lng-toggle" role="button" tabindex="0" aria-pressed="false" aria-label="肺葉を見る" style="cursor:pointer;touch-action:manipulation;user-select:none" transform="translate(111 579)">'+
      '<rect id="lng-toggleBox" x="0" y="0" width="214" height="53" rx="17" fill="#f1fbfa" stroke="#94d7d5" stroke-width="1.55"/>'+
      '<path d="M32 21 Q31 8 23 15 Q15 21 15 37 Q17 42 32 36 Z M37 21 Q39 8 46 15 Q54 21 54 37 Q53 41 44 38 C42 33 38 31 37 29 Z" fill="#f69c97" stroke="#ae4a59" stroke-width="1.5"/>'+
      curve('M17 26 L31 28 M17 26 L26 37 M52 28 L45 38','#aa3e4c',1.4)+
      '<text id="lng-toggleText" x="121" y="34" fill="'+cyan+'" text-anchor="middle" font-size="20" font-weight="700">肺葉を見る</text>'+
      curve('M189 19 L196 26 L189 33',cyan,3.3)+'</g></svg>';
    el.innerHTML=svg;
    const byId=Object.fromEntries([...el.querySelectorAll('[id]')].map(node=>[node.id.slice(4),node]));
    get=id=>byId[id];
    const line=get('vessel'), length=line.getTotalLength();
    cellData=Array.from({length:601},(_,i)=>{
      const p=line.getPointAtLength(i/600*length),a=line.getPointAtLength((i-.8)/600*length),b=line.getPointAtLength((i+.8)/600*length);
      return [p.x,p.y,Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI];
    });
    cellNodes=[...get('cells').children]; particles=[...get('particles').children];
    get.labels=[...el.querySelectorAll('.lng-label')];
    let lobes=false;
    const toggle=()=>{
      lobes=!lobes;
      const txt=lobes?'気管支を見る':'肺葉を見る';
      get('surface').style.display=lobes?'':'none';
      get('link').style.display=lobes?'none':'';
      get('bronchLabel').style.display=lobes?'none':'';
      get('toggleText').textContent=txt;
      get('toggle').setAttribute('aria-label',txt);
      get('toggle').setAttribute('aria-pressed',String(lobes));
      get.lobes=lobes;
      get('toggleBox').setAttribute('fill',lobes?'#d8f3ef':'#f1fbfa');
    };
    get('toggle').addEventListener('click',toggle);
    get('toggle').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle();}});
    draw(0,true);
  }
  function draw(t,labels=true){
    const cycle=t-Math.floor(t/5)*5, inhale=cycle<2.1-1e-8, progress=inhale?cycle/2.1:(cycle-2.1)/2.9;
    const travel=.5-.5*Math.cos(progress*Math.PI), q=inhale?travel:1-travel;
    const set=(k,v,a='transform')=>get(k).setAttribute(a,v);
    const tree='translate(218 216) scale('+(1+.063*q)+' '+(1+.176*q)+') translate(-218 -216)';
    ['tree','inner0','inner1','lobes0','lobes1'].forEach(k=>set(k,tree));
    set('lobesText','translate(0 '+q*22+')');
    set('notch','translate(0 '+q*20+')');
    const sx=9*q,sy=15*q,rise=35*q,arc=61*q;
    // Restrict the same two quadratic arcs to the lung bases, keeping the
    // costophrenic angles and the pleural surfaces in contact as they move.
    const R=[[24-sx,462+sy],[95,378+arc],[217,440+rise]],L=[[217,440+rise],[347,396+arc],[417+sx,477+sy]];
    function base(points,a,b) {
      const mix=(s,t)=>[0,1].map(i=>points[0][i]*(1-s)*(1-t)+points[1][i]*(s+t-2*s*t)+points[2][i]*s*t-(i?4.6:0)).join(' ');
      return ' '+mix(a,a)+' Q'+mix(a,b)+' '+mix(b,b);
    }
    set('shape0','M'+(156-sx*.49)+' '+(128-sy)+' C'+(108-sx)+' '+(128-sy)+' '+(54-sx)+' 210 '+(40-sx)+' 289 Q'+(24-sx)+' 378'+base(R,.08,.875)+' Q208 '+(425+rise)+' 209 '+(397+rise)+' C212 355 210 332 203 303 Q197 276 196 211 C195 158 191 '+(128-sy)+' '+(156-sx*.49)+' '+(128-sy)+'Z','d');
    set('shape1','M'+(277+sx*.5)+' '+(129-sy)+' C'+(331+sx)+' '+(130-sy)+' '+(386+sx)+' 212 '+(399+sx)+' 299 Q'+(415+sx)+' 379'+base(L,.92,.292)+' Q261 '+(424+rise)+' 276 '+(405+rise)+' C315 '+(402+rise)+' 320 '+(343+14*q)+' 275 '+(317+9*q)+' Q237 291 241 244 C241 192 242 '+(129-sy)+' '+(277+sx*.5)+' '+(129-sy)+' Z','d');
    const domePath=d=>'M'+(24-sx)+' '+(462+sy+d)+' Q95 '+(378+arc+d)+' 217 '+(440+rise+d)+' Q347 '+(396+arc+d)+' '+(417+sx)+' '+(477+sy+d);
    set('domeshadow',domePath(12),'d');
    set('dome',domePath(0)+' l0 19 Q347 '+(415+arc)+' 217 '+(459+rise)+' Q95 '+(397+arc)+' '+(24-sx)+' '+(481+sy)+' Z','d');
    set('domehighlight',domePath(3),'d');set('domefibers',domePath(10),'d');
    set('diagramlabel','translate(0 '+(449+rise)+')');
    set('vent','translate(0 '+(483+q*47)+') scale(1 '+(inhale?1:-1)+')');
    const zx=373+sx,zy=353+24*q;
    set('zoom','translate('+zx+' '+zy+')');
    set('lead','M'+(zx+15)+' '+(zy-12)+' Q451 297 497 281','d');
    set('windFlow',inhale?'translate(0 0)':'translate(0 260) scale(1 -1)');
    set('winddots',-travel*321,'stroke-dashoffset');
    set('airflow',-q*317,'stroke-dashoffset');
    set('duct',-q*201,'stroke-dashoffset');
    set('ductdir',inhale?'translate(0 0)':'translate(0 310) scale(1 -1)');
    set('expansion','translate(620 277) scale('+(1+.032*q)+') translate(-620 -277)');
    cellNodes.forEach((n,i)=>{
      const k=((i*.1+t/4.8)%1+1)%1,[x,y,a]=cellData[Math.round(k*600)];
      n.setAttribute('transform','translate('+x+' '+y+') rotate('+(a+10*Math.sin(i*5.7+t*4))+')');
      n.setAttribute('opacity',Math.max(0,Math.min(1,28*k-1,28*(1-k)-1)));
      n.children[1].setAttribute('opacity',Math.min(1,Math.max(0,(k-.29)/.42)));
    });
    particles.forEach((n,i)=>{
      const s=((t/1.9+i/3)%1+1)%1;
      n.setAttribute('transform','translate('+((i<3?563:677)+Math.cos(i*3.2+t*4)*3)+' '+(i<3?428-s*117:309+s*116)+')');
      n.setAttribute('opacity',Math.min(1,6*s,6*(1-s)));
    });
    if(get.show!==labels){get.show=labels;get.labels.forEach(n=>n.style.display=labels?'':'none');}
    if(get.lobes)return {phase:inhale?'吸気':'呼気',detail:'正面から見ると、向かって左が右肺です。右肺は3葉、左肺は2葉に分かれ、左肺には心臓に沿うくぼみ（心切痕）があります。'};
    return inhale?{phase:'吸気',detail:'横隔膜が収縮して下がると胸腔が広がり、肺に空気が入ります。吸気中も呼気中も、酸素は肺胞から血液へ移ります。'}:{phase:'呼気',detail:'横隔膜がゆるんで上がり、肺が縮んで空気が出ます。血液から肺胞へ移った二酸化炭素も排出されます。'};
  }
  return {mount,draw};
})();

;
/* Secondary anatomy panels. Renal pathways and tracer symbols adapted from 見える腎臓, private preview 05. */
(()=>{
'use strict';

const ink='#193448',red='#a93c49',blue='#245f98',brown='#915719',green='#007e80',purple='#734ca6',water='#1274ae',orange='#ba501b';
const temp=[{label:'多い',adh:'少ない',perm:'低い',amount:'多い',conc:'薄い',tone:'#fff2b4',shade:'#eac768',fill:78,gates:[2]},
{label:'標準',adh:'中程度',perm:'中程度',amount:'中程度',conc:'中程度',tone:'#ffdf87',shade:'#e7a42e',fill:48,gates:[0,2,4]},
{label:'少ない',adh:'多い',perm:'高い',amount:'少ない',conc:'濃い',tone:'#ffbc4c',shade:'#bd6e0e',fill:23,gates:[0,1,2,3,4]}];
const hyd=1;
const model=()=>temp[hyd], all=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const species={all:1,cell:1,protein:1,h2o:1,salt:1,sugar:1,k:1,urea:1};
const symbol=k=>({
  bile:'<circle r="5" fill="#84af31" stroke="#fffedf" stroke-width="1.2"/>',
  enzyme:'<circle r="5" fill="#e87f18" stroke="#fffedf" stroke-width="1.2"/>',
  lipid:'<circle r="5" fill="#c78e1b" stroke="#95561e" stroke-width="1.2"/><circle cx="-1.5" cy="-1.5" r="1.8" fill="#fff5af"/>',
  cell:'<ellipse rx="9.7" ry="6.9" fill="#ed6863" stroke="#aa373f" stroke-width="1.4"/><ellipse rx="5.7" ry="3.2" fill="#ba3847"/><path d="M-7 -2Q-2 -8 6 -3" stroke="#ffb19b" stroke-width="1.6" fill="none" stroke-linecap="round"/>',
  protein:'<path d="M-5-5Q-3-12 3-7Q11-8 8-1Q13 6 4 6Q1 13-4 7Q-12 7-8 0Q-12-5-5-5Z" fill="#8785cc" stroke="#534b9e" stroke-width="1.4"/><path d="M-6-1Q-1-5 0 0T6 1M-2-5L1-5" stroke="#ddd8ff" stroke-linecap="round" stroke-width="1.7" fill="none"/>',
  h2o:'<circle r="5.5" fill="#65bff4" stroke="#1876b1" stroke-width="1.25"/><circle cx="-1.6" cy="-1.8" r="1.9" fill="#e4faff"/>',
  salt:'<circle r="6.4" fill="#ab87e4" stroke="#6843a3" stroke-width="1.25"/><path d="M-3.2 0h6.4" stroke="white" stroke-width="1.6" stroke-linecap="round"/>',
  sugar:'<path d="M0-7L6-3.5V3.5L0 7L-6 3.5V-3.5Z" fill="#66c991" stroke="#18734e" stroke-width="1.5"/><path d="M-3-2L0-4L3-2" stroke="#dbffe9" stroke-width="1.5" fill="none"/>',
  k:'<circle r="6.4" fill="#f38942" stroke="#b54c16" stroke-width="1.2"/><path d="M-3 0h6M0-3v6" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/>',
  urea:'<path d="M0-6.8L6.2 0 0 6.8-6.2 0Z" fill="#f6ad22" stroke="#a3610a" stroke-width="1.4"/><circle cy="-1" r="1.6" fill="#fff0b3"/>',
  adh:'<path d="M-6 4L0-6L6 4Z" fill="#cc6299" stroke="#9a3466" stroke-width="1.4"/>',
  flow:'<path d="M-4 -5L2 0 -4 5" fill="none" stroke="#a86314" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round"/>',
  urine:'<path d="M-4 -5L2 0 -4 5" fill="none" stroke="#9a5d13" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round"/>'
})[k];
const path=(d,stroke='none',w=1,fill='none',attrs='')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${attrs}/>`;
const rect=(x,y,w,h,r,fill,stroke='none',sw=1,attrs='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${attrs}/>`;
const oval=(x,y,a,b,c,s='none',w=1,attrs='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" stroke="${s}" stroke-width="${w}" ${attrs}/>`;
const group=(s,tr='',cls='')=>`<g transform="${tr}" class="${cls}">${s}</g>`;
const txt=(x,y,t,size=18,col=ink,align='middle',cls='aur-name',halo=4)=>`<text x="${x}" y="${y}" text-anchor="${align}" font-size="${size}" fill="${col}" class="${cls}" stroke="#ffffff" stroke-opacity=".94" stroke-width="${halo}" stroke-linejoin="round" paint-order="stroke">${t}</text>`;
const leader=(d,x,y)=>group(path(d,'#65867f',1.45)+oval(x,y,3.1,3.1,'#476b62','white',1.2),'','aur-name');
const arrow=(x,y,deg=0,c=brown,z=1)=>group(path('M-6-5L5 0-6 5Z',c,1,c),`translate(${x} ${y}) rotate(${deg}) scale(${z})`);
const arrowLine=(x,y,ex,ey,c=water,w=2.3,dashed=true)=>path(`M${x} ${y}L${ex} ${ey}`,c,w,'none',dashed?'stroke-dasharray="5 5"':'')+arrow(ex,ey,Math.atan2(ey-y,ex-x)*180/Math.PI,c,.94);
const mark=(x,y,key,z=1,a=0)=>group(symbol(key),`translate(${x} ${y}) rotate(${a}) scale(${z})`,'aur-piece aur-'+key);
const grad=(k,colors,hor=false)=>`<linearGradient id="${ns+k}" x2="${hor?1:0}" y2="${hor?0:1}">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
let ns='aur_';let seq=0;
const fill=k=>`url(#${ns+k})`;
const defs=()=>`<defs>
${grad('cortex',['#ffe1c8','#ffb6a5','#ffdac6'])}
${grad('pyramid',['#ffb2a2','#e17676','#c75361'])}
${grad('blood',['#ff9688','#f79d99','#d6a9c3','#85bfe1'],true)}
${grad('medulla',['#fbfdfb','#edf9f4','#d3ede3'])}
${grad('tissue',['#f2fbf7','#d6f0e3','#c2e7d8'],true)}
${grad('wall',['#e4f4dc','#abdabc','#d4edcc'],true)}
${grad('epithelium',['#dbf3df','#b7e1ca'])}
${grad('tubule',['#ffefba',model().tone])}
${Object.keys(species).slice(1).concat(['adh','flow','urine','bile','enzyme','lipid']).map(k=>`<g id="${ns+k}">${symbol(k)}</g>`).join('')}
</defs>`;
const palette={artery:['#be5355','#ff9f8f','#ffc6b5'],vein:['#4e85b9','#9cd1ed','#c8eaff'],blood:['#af687b',null,'#ffe4d8'],tube:['#bf8942','#ffe4a9','#fff3ce'],duct:['#b18037',null,'#fff2bc'],thin:['#bf8051','#ffde9d','#fff1cd']};
function pipe(d,key,w,part=0){
 const [edge,col,high]=palette[key],inside=col||(key==='duct'?model().tone:fill('blood'));
 return (!part||part===1?path(d,edge,w+3.5):'')+(!part||part===2?path(d,inside,w)+path(d,high,w*.64,'none','opacity=".45"'):'');
}
function stream(d,keys,count,speed,z=1,offset=0,spread=0,fade=0){
 let id=ns+'p'+(++seq),ks=keys.split(' ');
 return `<g class="aur-route" data-speed="${speed}" data-offset="${offset}" data-spread="${spread}" data-fade="${fade}"><path d="${d}" fill="none" stroke="none" id="${id}"/>`+all(count,i=>{
 let key=ks[i%ks.length];
 return `<g class="aur-piece aur-${key}" data-key="${key}"><use href="#${ns+key}" transform="scale(${z})"/>${key==='salt'&&i%3!==1?path(`M0 ${-3*z}v${6*z}`,'white',1.6*z):''}</g>`;
 })+'</g>';
}
function exchange(x,y,ex,ey,k,col,n=1,speed=40,z=1){
 return arrowLine(x,y,ex,ey,col,2)+stream(`M${x} ${y}L${ex} ${ey}`,k,n,speed,z,(x+y)*.073,0,.11);
}
const dots=(x,y,w,h,n=12)=>all(n,i=>oval(x+(i*43%101)/101*w,y+(i*77%103)/103*h,1.4+(i%4)*.3,1.4+(i%4)*.3,'#72b49b','none',0,'opacity=".35"'));
function kidney(){
 const body='M279 152C258 169 256 199 275 225C310 271 325 334 272 371C220 406 132 376 88 318C45 263 38 169 76 102C108 44 175 7 243 25C301 40 327 91 305 128C300 138 291 146 279 152Z';
 const inner='M249 141C217 166 212 218 242 247C280 284 290 317 253 337C215 358 144 329 119 285C88 234 84 166 116 118C143 77 189 49 231 65C277 82 287 113 249 141Z';
 let s=path(body,'#a95054',3.1,fill('cortex'))+group(path(body,'#ffefdc',4,'none','opacity=".83"'),'translate(5.6 6.2) scale(.97)')+path(inner,'#e78e7e',1.7,'#ffe8c4');
 const cortexDots=[[95,122],[121,91],[155,68],[192,49],[211,44],[231,49],[82,155],[74,180],[72,207],[78,235],[87,261],[107,296],[125,319],[147,333],[175,351],[205,360],[228,366],[255,357],[273,335],[282,306]];
 cortexDots.forEach(([cx,cy],i)=>{s+=all(7,j=>{let a=i*.33+j*.96,t=4+j*1.26;return oval(cx+Math.cos(a)*t,cy+Math.sin(a)*t,j%3===0?1.95:1.3,j%3===0?1.95:1.3,i%3===0?'#d77269':'#bd5d60','none',0,'opacity=".42"')})});
 const pyramids=[[237,137,24,67,31],[202,148,-16,78,34],[178,178,-56,74,35],[170,211,-92,71,32],[184,240,-125,73,32],[212,261,-155,74,32],[238,263,-199,68,25]];
 const pelvis='M246 179C289 198 320 241 326 295S330 389 359 414';
 const cups=pyramids.map(([x,y,a])=>`M${x} ${y}Q${x+12} ${y<200?y+30:y-23} 240 204`);
 s+=pipe(pelvis,'duct',24,1)+cups.map(d=>pipe(d,'tube',22,1)).join('')+path('M225 158Q234 136 250 160C261 184 266 189 285 206L273 224Q251 216 238 243Q215 257 208 230C205 207 208 193 225 158Z','#bf8942',3,'#ffedb0')+cups.map(d=>pipe(d,'tube',22,2)).join('')+pipe(pelvis,'duct',24,2)+oval(233,198,22,37,'#ffe7a4');
 pyramids.forEach(([x,y,a,h,w],i)=>{
  let p=path(`M-7 3Q-${w} ${-h*.76} -${w} ${-h+9}Q0 ${-h-11} ${w} ${-h+9}Q${w-1} ${-h*.71} 7 3Q0 12-7 3Z`,'#b95f65',1.9,fill('pyramid'));
  p+=all(9,j=>{let nx=(j-4)/4;return path(`M${nx*5} 1Q${nx*w*.76} ${-h*.61} ${nx*(w-5)} ${-h+5+nx*nx*9}`,j%2?'#ffccac':'#a54656',j%2?2:1.4,'none','opacity=".74"')});
  p+=path('M-15-2Q-11 17 0 16Q13 16 16-2','#bc8640',2.2)+path('M-13 1Q0 22 14 0','#ffecaa',4);
  s+=group(p,`translate(${x} ${y}) rotate(${a})`);
  s+=stream(cups[i],'flow',1,29,.7,i*.27,0,.19);
 });
 const art='M444 161C375 172 329 158 286 166Q244 172 218 160';
 const vein='M197 218Q216 200 256 198C336 192 356 218 444 200';
 const branches=[
 ['M218 160C165 143 177 80 156 62','artery'],
 ['M167 90Q170 65 195 58T231 56','artery'],
 ['M170 103Q181 64 153 78T130 102','artery'],
 ['M148 329Q179 297 178 261Q179 234 197 218','vein'],
 ['M106 281Q120 308 156 316','vein'],
 ['M262 65C242 48 201 55 192 66Q160 76 189 154','vein'],
 ['M279 167Q258 158 262 124Q277 85 256 64','artery'],
 ['M227 163C165 160 149 128 98 123','artery'],
 ['M221 158C170 133 156 176 138 185Q113 205 73 193','artery'],
 ['M251 169Q196 180 187 223T115 266','artery'],
 ['M189 221Q196 254 230 284T220 357','artery'],
 ['M173 240Q133 245 109 250T87 279','artery'],
 ['M130 132Q104 123 89 164T87 192','artery'],
 ['M103 195Q80 203 100 246T125 266','artery'],
 ['M231 313Q225 349 259 333T274 310','artery'],
 ['M82 207Q125 209 152 188T226 181Q251 186 260 198','vein'],
 ['M91 277Q153 272 178 238','vein'],
 ['M128 96Q164 102 189 154Q218 190 253 199','vein'],
 ['M260 338Q258 285 218 259T190 225','vein']];
 branches.forEach(([d,k],i)=>{let w=i===0||i===3?9:([1,2,4,5,11,12,13,14].includes(i)?3.2:5.1);s+=pipe(d,k,w)+stream(d,'cell',2,32,w*.053,.23*i,0,.08)});
 s+=pipe(art,'artery',22)+stream(art,'cell',5,48,.74,.3,3,.09)+pipe(vein,'vein',23)+stream(vein,'cell',5,41,.74,.11,3,.08)+arrow(393,166,177,red,1.25)+arrow(396,206,-4,blue,1.25);
 s+=stream('M292 226C309 246 322 263 326 295S330 389 359 414','urine',hyd===0?7:hyd===1?5:3,40,1.2,.43)+arrow(364,421,34,brown,1.1);
 s+=oval(260,74,29,29,'#fffefa',green,2.5,'stroke-dasharray="5 4"')+oval(249,64,7,7,'#ffb1a3','#be5656',2)+path('M255 63Q266 54 267 66T259 71V88Q262 96 266 88V77Q267 70 276 69V88','#c78e41',3.6);
 return s;
}
function tuft(x,y,z){
 const d='M-49-14C-33-16-39-39-17-34C2-30-15 2 9-1C29-5 34-30 13-32C-10-34-2 9-25 9C-47 7-33-25-12-16C3-9-20 23 5 28C28 34 38 8 21 2C3-4 9 20-10 24Q-32 31-49 16';
 let s=pipe(d,'artery',11)+stream(d,'cell',10,38,.51,.4);
 return group(s,`translate(${x} ${y}) scale(${z})`);
}
function nephron(){
 let s=rect(4,2,612,186,12,'#fffaf4')+rect(4,190,612,254,12,fill('medulla'))+path('M7 189H613','#a6c5b8',1.5,'none','stroke-dasharray="6 6"')+
 dots(205,217,356,206,55);
 const input='M20 78H89',eff='M90 107C52 109 45 150 95 150H175Q217 150 217 190V342C217 438 412 435 412 345V173Q412 145 441 145H597',
 cap='M111 150Q136 124 162 140T200 131Q220 119 234 139T256 159Q299 181 339 157Q391 127 412 171',
 pct='M178 92H198C226 92 206 49 233 49C259 49 238 111 263 111S266 52 296 61C319 68 270 125 270 155V208',
 loop='M270 207V337C270 389 356 390 356 337V198',
 dct='M356 199V90C356 52 387 46 389 82C390 120 425 120 425 86C425 51 460 49 460 75Q460 102 503 102',
 duct='M503 102V394',join='M558 62C533 61 545 102 503 102';
 s+=pipe(cap,'blood',8)+stream(cap,'cell',6,34,.43,.2)+pipe(eff,'blood',12)+stream(eff,'cell',16,48,.61,.35,1.1)+arrow(163,150,0,red,.9)+arrow(217,318,90,red,.9)+arrow(412,292,-90,blue,.9)+arrow(575,145,0,blue,.9);
 s+=oval(137,91,57,54,'#fff1bf','#ba864b',2.6)+oval(137,91,51,48,'#ffefba','#ecd59d',1.6)+pipe(input,'artery',17)+tuft(138,91,1)+stream(input,'cell',2,42,.67)+arrow(52,78,0,red,.95);
 s+=pipe(pct,'tube',23)+pipe(loop,'thin',15)+pipe(dct,'tube',21)+pipe(join,'tube',18)+pipe(duct,'duct',29)+path('M488 100Q516 111 523 95',model().tone,14);
 s+=stream(pct,'h2o salt h2o urea',5,43,.79,.3)+stream('M181 92H198C226 92 206 49 233 49C259 49 238 111 263 111','sugar',2,43,.78,.26,0,.09)+stream(loop,'h2o salt h2o urea',7,42,.79,.19)+stream(dct,'h2o urea salt',5,42,.82,.25)+stream(duct,'h2o urea h2o k',6,39,.81,.4,5)+stream(join,'flow',2,35,.85)+stream('M503 342V396','urine',hyd===0?3:hyd===1?2:1,31,1.02);
 s+=arrow(197,92,0,brown,1)+arrow(270,184,90,brown)+arrow(269,316,90,brown,.8)+arrow(356,273,-90,brown,.8)+arrow(356,127,-90,brown)+arrow(481,99,20,brown)+arrow(503,178,90,brown)+arrow(503,403,90,brown,1.2);
 s+=exchange(163,86,181,88,'h2o',water,1,16,.79)+exchange(246,90,229,133,'sugar',green,1,30,.88)+exchange(267,109,248,151,'h2o',water,1,28,.83)+exchange(442,141,448,73,'k',orange,1,33,.85);
 s+=exchange(265,244,232,244,'h2o',water,1,27,.91)+exchange(265,288,232,288,'h2o',water,1,32,.91)+exchange(360,227,391,227,'salt',purple,1,25,.86)+exchange(360,258,391,258,'salt',purple,1,27,.86);
 for(let row of model().gates)s+=exchange(493,211+row*34,418,211+row*34,'h2o',water,1,35,.91);
 return s;
}
function register(el){
 const $$=q=>[...el.querySelectorAll(q)];
 return $$('.aur-route').map(r=>{
  const p=r.firstElementChild,len=p.getTotalLength(),n=Math.max(16,Math.ceil(len/2));
  const pts=Array.from({length:n+1},(_,i)=>p.getPointAtLength(len*i/n));
  return {len,pts,n,items:[...r.children].slice(1),...r.dataset};
 });
}
function frame(time,routes){
 for(const {len,pts,n,items,speed,offset,spread,fade} of routes){
 
 for(let i=0;i<items.length;i++){
  let item=items[i],q=(time*speed/len+i/items.length+(+offset))%1,t=q*n,j=Math.min(n-1,t|0),p=pts[j],a=pts[j+1],dx=a.x-p.x,dy=a.y-p.y,
  d=spread*Math.sin(3.4*i+q*5.1),angle=Math.atan2(dy,dx);
  const x=p.x+(t-j)*dx-d*Math.sin(angle),y=p.y+(t-j)*dy+d*Math.cos(angle);
  const rot=item.dataset.key==='cell'?angle*180/Math.PI+12*Math.sin(i+time*1.5):['urine','flow'].includes(item.dataset.key)?angle*180/Math.PI:0;
  item.setAttribute('transform',`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rot.toFixed(1)})`);
  if(+fade)item.setAttribute('opacity',Math.min(1,q/fade,(1-q)/fade).toFixed(2));
 }
 }
}
const label=(x,y,str,align='middle',c=ink,size=21)=>txt(x,y,str,size,c,align,'aur-name',5);
const call=(x,y,str,u,v,align='start',col=ink)=>leader('M'+u+' '+v+'L'+x+' '+(y+8),u,v)+label(x,y,str,align,col);
const gradient=(id,colors,axis='v')=>'<linearGradient id="'+ns+id+'" x1="0" y1="0" x2="'+(axis==='v'?0:1)+'" y2="'+(axis==='h'?0:1)+'">'+colors.split(' ').map((c,i,a)=>'<stop offset="'+i/(a.length-1)+'" stop-color="#'+c+'"/>').join('')+'</linearGradient>';
const radial=(id,colors)=>'<radialGradient id="'+ns+id+'" cx=".34" cy=".24" r=".85">'+colors.split(' ').map((c,i,a)=>'<stop offset="'+i/(a.length-1)+'" stop-color="#'+c+'"/>').join('')+'</radialGradient>';
const g=(id,contents,tr='')=>'<g id="'+ns+id+'" transform="'+tr+'">'+contents+'</g>';
const P=(d,fill,stroke='#984d50',w=2)=>path(d,stroke,w,fill);
const line=(d,c,w,o=1)=>path(d,c,w,'none','opacity="'+o+'"');
const ring=(id,x,y,w,h)=>g(id,oval(x,y,w,h,'#09ada5','#007e80',2.6,'fill-opacity=".07" stroke-dasharray="6 5"'));
const status=(phase,detail)=>({phase,detail});
const clip=x=>Math.min(1,Math.max(0,x));
const smooth=x=>.5-.5*Math.cos(Math.PI*clip(x));
const byId=(svg,id)=>svg.querySelector('#'+ns+id);
const attr=(node,k,v)=>node.setAttribute(k,v);
const place=(node,x,y,z=1)=>attr(node,'transform','translate('+x+' '+y+') scale('+z+')');
const opacity=(node,o)=>attr(node,'opacity',o);
function point(p,q){if(!p.getTotalLength)p=p.firstElementChild;return p.getPointAtLength(clip(q)*p.getTotalLength())}
const bar=(x,y,w,title)=>rect(x-w/2,y-25,w,36,18,'#eaf6f4')+txt(x,y,title,20,green,'middle','aur-name',0);
function panel(key,title,build,paint){
 let root,names,cache,last,routes;
 window.atlasPanels[key]={
 mount(el){
  ns='aur_'+key+'_';el.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 640" width="100%" height="100%" style="display:block;font-family:inherit;font-weight:600" preserveAspectRatio="xMidYMid meet" role="img" aria-label="'+title+'"><title>'+title+'</title>'+defs()+build()+'</svg>';
  root=el.firstElementChild;names=root.querySelectorAll('.aur-name');last=null;
  cache={};routes=register(root);this.draw(0,true);
 },
 draw(t,labels=true){
  ns='aur_'+key+'_';if(labels!==last){names.forEach(n=>n.style.display=labels?'':'none');last=labels}
  const s=id=>cache[id]||(cache[id]=byId(root,id));
  frame(t,routes);
  return paint(s,(t%12+12)%12);
 }
 };
}
function renal(){
 const kidneyAt='translate(-11 133) scale(.706)';
 const unitAt='translate(316 78) scale(.78 1.066)';
 return line('M194 185L319 90M194 185L319 547','#a6c9c7',1.5)+
 group(kidney(),kidneyAt)+group(nephron(),unitAt)+
 group(bar(151,52,157,'腎臓の断面')+bar(550,52,225,'ネフロンと集合管'),'','aur-name')+
 call(20,122,'皮質',65,192)+call(16,431,'髄質',88,331)+
 label(269,231,'腎動脈','middle',red)+label(273,302,'腎静脈','middle',blue)+
 call(96,480,'腎盂',154,285,'middle',brown)+call(254,453,'輸尿管',229,390,'middle',brown)+
 label(255,495,'膀胱へ','middle',brown)+
 label(365,109,'皮質','middle','#905334')+label(365,317,'髄質','middle','#347967')+
 label(435,109,'糸球体','middle',red)+leader('M435 116L432 153',432,153)+
 label(532,109,'近位尿細管','middle',brown,18)+
 label(639,109,'遠位尿細管','middle',brown,18)+
 label(740,109,'集合管','middle',brown)+leader('M737 116L710 198',710,198)+
 label(365,143,'腎動脈から','middle',red,16)+
 label(399,272,'ボーマン嚢','middle',brown)+leader('M399 251L413 226',413,226)+
 label(771,209,'腎静脈へ','end',blue,17)+
 label(669,219,'K⁺','middle',orange,16)+
 label(388,374,'毛細血管','middle',red)+leader('M389 352L446 244',446,244)+
 label(396,425,'直血管','middle',red)+leader('M436 418L485 419',485,419)+
 label(505,370,'水','middle',water,18)+label(609,405,'Na⁺・Cl⁻','middle',purple,16)+
 label(670,473,'水','middle',water,19)+
 label(558,541,'ヘンレ係蹄','middle',brown,19)+leader('M558 518L558 480',558,480)+
 label(710,541,'腎盂へ','middle',brown)+
 group(mark(48,599,'cell',1.2)+label(72,606,'赤血球','start')+mark(194,599,'h2o',1.55)+label(213,606,'水','start')+mark(298,599,'sugar',1.4)+label(320,606,'グルコース','start')+mark(480,599,'salt',1.35)+label(500,606,'Na⁺・Cl⁻','start')+mark(647,599,'urea',1.5)+label(669,606,'尿素','start'),'','aur-name')+
 ring('fil',425,176,55,66)+ring('pct',521,186,47,82)+ring('hen',566,394,93,119)+ring('cd',707,339,49,167);
}
panel('kidney','腎臓の断面とネフロンでの尿の形成',renal,(s,t)=>{
 let i=Math.floor(t/3);
 ['fil','pct','hen','cd'].forEach((k,j)=>opacity(s(k),i===j?.82+.18*Math.sin(t*5):0));
 return [
 status('糸球体でろ過','血液中の水や小さな物質がボーマン嚢に出て、原尿になります。血球や大きなタンパク質は通常ほとんど通りません。'),
 status('近位尿細管で再吸収','原尿から水や塩類の多くが血液に戻ります。通常、グルコースはここでほぼすべて再吸収されます。'),
 status('ヘンレ係蹄での移動','下行脚では主に水が外へ移動します。上行脚では塩類が再吸収され、水はほとんど通りません。'),
 status('尿の濃さを調節','集合管で再吸収される水の量は、抗利尿ホルモンなどの作用で変わります。残った液は尿となり、腎杯、腎盂を経て輸尿管へ進みます。')
 ][i];
});
function gut(){
 const eso='M239 26 C237 65 248 100 268 133';
 const duo='M248 218 C188 192 172 236 188 275 C204 316 277 257 294 295 Q301 313 289 349';
 const small='M289 349 C265 396 224 352 166 355 C108 358 136 426 179 391 S266 444 294 399 C322 354 354 418 307 431 C285 438 261 428 234 431 C201 435 160 420 146 448 C131 477 177 495 199 466 C221 438 258 464 286 461 C335 454 347 509 302 510 C253 511 253 483 229 503 C176 547 127 502 112 475 L94 472';
 const colon='M94 481 C77 422 106 413 91 353 C71 283 133 308 184 316 S290 321 344 301 C394 283 357 404 371 455 C392 536 352 558 295 544 C231 528 220 557 222 603';
 const villus='M492 485 L492 435 C533 428 536 356 544 238 C548 172 585 132 628 156 C683 186 649 348 702 408 Q713 428 763 435 L763 486';
 const cap='M568 485 Q598 433 580 387 C551 314 580 167 604 193 C652 193 610 320 653 384 Q668 412 658 485';
 const gutTube=(d,w,edge,mid,hi)=>line(d,edge,w+3.6)+line(d,mid,w)+line(d,hi,w*.62,.60)+group(line(d,'#fff8e5',w*.16,.58),'translate(-1 -4)');
 const stomach='M249 105 Q261 131 277 121 C307 54 392 98 373 153 C368 236 292 264 243 230 C228 220 217 211 207 216 L202 198 Q228 188 252 194 C281 204 288 174 274 153 Q268 143 246 130Z';
 const liver='M36 205 C26 170 32 119 67 97 C124 57 188 84 268 99 C256 139 204 160 172 168 L139 177 C103 209 65 219 36 205Z';
 const pan='M215 273 C193 261 201 231 215 230 Q223 219 236 232 Q250 241 266 236 Q276 231 287 231 Q298 218 314 222 Q329 206 342 216 Q369 198 369 212 C369 234 304 266 258 256 C229 255 240 289 215 273Z';
 const walls='M509 434 C547 404 546 308 556 239 C559 187 585 158 613 168 C672 190 636 360 696 424';
 let s='<defs>'+radial('stomach','ffe4cb f69a87 cd6063 ac4850')+radial('liver','cf8377 ac554c 843d3a 632b33')+radial('gall','d9ea94 7da552 48663a')+gradient('pan','fff2bf ffc981 d9874d')+gradient('vill','fff5e6 ffd8be fff3e8')+gradient('vessel','d75453 b35b7b 4586c1','h')+'</defs>';
 s+=line('M335 430L498 129M335 430L491 480','#cfdfdf',1.5);
 s+=gutTube(eso,23,'#aa5853','#df8f75','#ffbe99')+gutTube(duo,27,'#ad5654','#e28579','#ffbca5');
 s+=P(stomach,fill('stomach'))+line('M286 123C312 78 365 97 361 146','#fff3e1',7,.45);
 s+=all(5,i=>line('M'+(299+13*i)+' '+(125+5*i)+'Q'+(315+13*i)+' '+(168+5*i)+' '+(265+7*i)+' '+(205+5*i),'#aa5250',2,.4));
 s+=P(liver,fill('liver'),'#783436')+line('M46 157 C57 103 109 70 190 95','#f8b6a5',5,.4)+line('M156 83Q174 149 160 170','#512b38',4,.46);
 s+=P(pan,fill('pan'),'#b36b39')+all(20,i=>oval(211+i*7.1,244+Math.sin(i*3.2)*7+Math.cos(i)*3-15*(i/20)**3,4,3,'#fff1c7','#e9984b',1,'opacity=".64"'));
 s+=line('M359 219Q310 249 259 245T184 249','#96572a',6)+line('M359 219Q310 249 259 245T184 249','#ffe7a1',3);
 s+=line('M171 154Q170 195 188 201V246M130 199Q144 173 178 184','#406e52',8)+line('M171 154Q170 195 188 201V246M130 199Q144 173 178 184','#aed06a',4.5);
 s+=P('M148 179C149 203 122 225 109 215C91 204 111 180 131 181L148 173Z',fill('gall'),'#4c7349');
 s+=gutTube(small,24,'#c86e5f','#ee9583','#ffc2a4');
 s+=gutTube('M83 487Q75 506 93 530',8,'#994842','#d77869','#f5a48e');
 s+=gutTube(colon,35,'#9d5653','#d38173','#f5ad99')+path(colon,'#994544',34,'none','style="stroke-linecap:butt" stroke-dasharray="2 18" opacity=".34"')+path(colon,'#ffdfb9',30,'none','style="stroke-linecap:butt" stroke-dasharray="3 17" stroke-dashoffset="3" opacity=".26"');
 s+=line('M220 559L222 602','#d9947f',25)+line('M220 559L222 602','#ffcaac',11,.7);
 s+=g('juices',stream('M126 201Q134 183 176 184L188 202V246','bile',4,49,1,.3,0,.1)+stream('M359 219Q310 249 259 245T184 249','enzyme',6,70,.87,.3,0,.1));
 s+=g('swallow',path(eso+' C290 158 309 130 324 152 C350 197 302 243 248 218','none'))+g('duo',path(duo))+g('small',path(small))+g('colon',path(colon));
 s+=all(4,i=>g('food'+i,oval(0,0,10-i,10-i,'#d67b11','#fff9d7',2.3)+oval(-2,-2,3.3,3.3,'#ffdc71')));
 s+=g('waterout',exchange(103,367,149,389,'h2o',water,2,27,1.15)+exchange(354,476,311,458,'h2o',water,2,30,1.15)+exchange(250,333,248,374,'h2o',water,2,27,1.15));
 s+=call(205,45,'食道',240,57,'end')+call(30,69,'肝臓',104,124)+call(32,254,'胆のう',119,202)+call(373,78,'胃',345,118)+call(357,270,'すい臓',307,239)+call(34,297,'十二指腸',189,267)+call(54,404,'大腸',93,388,'end')+call(368,601,'小腸',302,509,'middle')+call(169,599,'直腸',223,574,'middle');
 s+=group(bar(619,53,196,'小腸の柔毛（拡大）'),'','aur-name')+label(624,112,'小腸の内側','middle','#916450',19);
 s+=P(villus,fill('vill'),'#c47561')+line(walls,'#ecad87',19)+line(walls,'#ffddbb',16)+path(walls,'#c17d69',19,'none','style="stroke-linecap:butt" stroke-dasharray="1.4 15" opacity=".78"')+line('M605 484 Q617 414 608 337 L604 249','#548b71',22)+line('M605 484 Q617 414 608 337 L604 249','#a5ddb4',17);
 s+=line(cap,'#b46468',13)+line(cap,fill('vessel'),10)+stream(cap,'cell',12,58,.62,.33,0,.03)+all(3,i=>line('M573 '+(268+39*i)+' Q604 '+(250+40*i)+' 637 '+(273+41*i),'#bd6469',3.4));
 s+=g('absorb',all(3,i=>exchange(487+i*7,216+54*i,577,227+53*i,'sugar',green,2,39,1.1))+all(2,i=>exchange(747+i*8,214+49*i,635+i*6,223+49*i,'sugar',green,2,38,1.16))+exchange(752,332,673,340,'lipid',brown,2,42,1.25)+exchange(668,349,613,360,'lipid',brown,1,24,1.25)+stream('M607 358L604 486','lipid',3,35,1,.2,0,.08));
 s+=call(510,526,'毛細血管',576,433,'middle',red)+call(721,526,'リンパ管',610,431,'middle',green)+group(mark(458,591,'sugar',1.5)+label(477,599,'グルコース','start',green)+mark(615,591,'lipid',1.6)+label(636,599,'脂質','start',brown)+mark(718,592,'h2o',1.5)+label(735,600,'水','start',water),'','aur-name');
 return s;
}
panel('digest','消化管と小腸の柔毛での栄養素の吸収',gut,(s,t)=>{
 const step=t<2.8?0:t<4.7?1:t<9?2:3;
 for(let i=0;i<4;i++){
  const q=Math.max(0,t-i*.127);
  const v=q<2.8?0:q<4.7?1:q<9?2:3;
  const p=point(s(['swallow','duo','small','colon'][v]),(q-[0,2.8,4.7,9][v])/[2.8,1.9,4.3,3][v]);
  place(s('food'+i),p.x,p.y,1-v*.10);
  opacity(s('food'+i),clip(q*6)*clip((12-t)*4));
 }
 opacity(s('juices'),clip(Math.min(t-2.4,5.4-t)*3));
 opacity(s('absorb'),.28+.72*clip(Math.min(t-4.4,9.4-t)*3));
 opacity(s('waterout'),clip(Math.min(t-9,12-t)*3));
 return [status('食道から胃へ','食道のぜん動運動で食べ物が胃へ送られます。胃は食べ物を胃液と混ぜ、タンパク質の消化を進めます。'),
 status('十二指腸での消化','肝臓でつくられ、胆のうに蓄えられた胆汁が脂肪を細かい粒にします。すい液にはさまざまな消化酵素が含まれます。'),
 status('小腸で栄養素を吸収','柔毛が吸収面積を広げています。グルコースなどは毛細血管へ、長鎖脂肪酸から再合成された脂質の多くはリンパ管へ入ります。'),
 status('大腸で水分を吸収','小腸で吸収されずに残った水分や塩類が大腸でも吸収されます。残りかすは便となって直腸へ送られます。')][step];
});
function nervous(){
 const derm='M184 41C130 41 144 103 165 116 L164 129 Q145 137 112 144 C87 151 90 206 72 234 Q58 262 42 304 C31 312 25 322 24 337 Q21 350 28 341 L35 332 L27 356 Q23 367 30 365 L39 347 L34 368 Q33 373 39 371 L48 348 L45 364 Q45 371 51 365 L59 344 Q58 360 63 354 L70 314 Q99 277 104 256 Q125 211 122 200 Q139 241 130 266 C115 295 121 315 120 338 C121 366 137 390 133 424 C121 466 136 483 145 540 L143 566 Q104 599 152 588 L174 582 C176 571 164 566 168 541 C177 491 176 462 170 429 C175 396 175 367 184 335';
 const cerebrum='M457 303C423 313 375 289 386 253Q370 224 393 199Q386 172 415 158Q423 127 460 121Q475 94 510 99Q533 76 568 92Q607 73 636 99Q681 96 696 126Q734 132 741 172Q771 193 759 227Q776 275 744 291Q738 322 694 329C646 313 623 284 569 294C532 303 508 346 478 327Q459 320 457 303Z';
 const folia=['M389 219Q418 229 427 201Q434 178 457 181','M409 161Q421 174 437 155T483 159','M456 123Q474 142 496 130T537 136','M512 99Q486 103 504 123','M561 91Q555 115 570 124Q589 150 556 162','M608 91Q624 120 607 132T596 160','M658 105Q635 125 657 150Q671 168 649 182','M698 130Q671 141 696 165Q711 181 699 199','M743 176Q713 173 716 214T744 239','M759 228Q741 219 734 195','M743 290Q723 271 698 277T647 255','M698 274Q709 252 682 239T658 213','M393 261Q402 240 431 255T464 248','M458 303C447 278 474 280 483 256','M480 328Q470 299 501 298T517 279','M389 196Q411 193 412 211','M520 163Q487 169 482 194T450 217','M537 114Q531 142 514 146','M625 113Q652 127 627 151','M714 227Q702 218 711 201','M692 302Q676 289 663 291'];
 const comm='M465 245 C454 208 495 169 553 165 C628 157 678 203 651 236 Q635 255 614 239 C619 213 600 197 554 199 C509 199 491 222 494 250 C474 265 463 259 465 245Z';
 const bell='M619 316 Q657 288 713 331 Q751 350 718 389 Q687 415 633 393 Q594 381 606 346 Z';
 const stem='M546 271Q570 283 575 290C630 315 608 348 610 363Q613 385 638 419L608 431C603 400 590 382 575 372 Q539 358 551 328 L527 276Z';
 const lineBrain='M553 269 Q580 308 580 334 T626 422';
 const hand='M183 160 Q140 149 120 166 Q100 179 91 242 Q70 280 53 324L41 354';
 const outer='M184 154 Q143 167 129 160 Q96 167 85 227 L78 247 Q62 266 47 305L30 336';
 const lower='M184 282 Q165 295 144 319 Q134 349 151 388 L150 430 Q139 457 152 511 L155 556 L133 580';
 const rootBranches='M181 293 L156 337 M187 293L180 340 M187 293 L173 345 M186 297 L169 328';
 const nerveColor='#be8537';
 const nerve=(d,w)=>line(d,'#ae7824',w+1.8)+line(d,'#ffcf6f',w);
 let s='<defs>'+radial('cerebrum','ffe0c5 f4ae98 d47374 b65962')+radial('bell','ffd3a1 df9680 a45058')+gradient('stem','ffe6c5 f4b66e c27654','h')+gradient('thalamus','fca9a2 b66382')+gradient('sil','eff6f7 f2f7fa e7f1f6')+'</defs>';
 s+=line('M207 62L398 157 M207 96L391 271','#bbd6d9',1.6)+P(derm+ 'L184 41Z',fill('sil'),'#c2d7dc',1.8)+group(P(derm+'L184 41Z',fill('sil'),'#c2d7dc',1.8),'translate(368 0) scale(-1 1)')+line('M184 45L184 330','#eff6f8',4);
 s+=P('M160 77 C152 35 221 38 211 80 Q203 95 190 89 Q182 82 171 89Q158 84 160 77Z',fill('cerebrum'),'#bd6366')+line('M184 49Q181 61 184 85 M163 60Q168 58 173 69T180 77M195 55Q191 65 205 73M164 78L171 73M192 78L201 72','#a95460',1.8);
 s+=nerve('M184 86 L184 288',11)+nerve(rootBranches,1.2);
 const both=nerve(hand,3.7)+nerve(lower,3.9)+nerve(outer,1.6)+nerve('M144 333L163 406L159 447Q173 459 163 521L161 568L143 584M149 427Q160 451 147 503L154 534M182 267Q151 284 133 294M154 313Q151 340 142 369M183 161Q145 167 135 160L118 149M122 171Q131 187 120 197 M103 202L99 247Q76 279 68 313L57 349 M54 318L34 354M53 320L48 356M46 313L34 322',1.7)+all(16,i=>{
 const y=112+i*10.3,w=16+Math.sin(i*.23)*26+(i>12?(i-12)*5:0);
 return nerve('M184 '+y+' Q'+(181-w*.3)+' '+(y+2)+' '+(181-w*.63)+' '+(y+10)+' L'+(178-w)+' '+(y+12+Math.sin(i*.4)*9),1.25);
 });
 s+=both+group(both,'translate(368 0) scale(-1 1)');
 s+=call(77,67,'脳',158,79,'middle')+call(58,146,'脊髄',181,137,'middle')+call(278,414,'末梢神経',217,421)+call(60,416,'指先',41,353,'middle');
 s+=P(cerebrum,fill('cerebrum'),'#a3575a');
 s+=folia.map(d=>line(d,'#ac545d',4.1,.8)+group(line(d,'#ffe0c0',2.7,.58),'translate(0 4)')).join('');
 s+=P(comm,'#fff1d5','#bd705f')+P('M497 247Q511 197 572 202Q627 204 614 261Q600 286 554 285Q503 284 497 247Z','#e99d7f','#bb635c')+oval(558,249,44,29,fill('thalamus'),'#ad506e',2)+P(stem,fill('stem'),'#b07647')+P('M513 268Q542 287 552 281L533 305Q501 304 513 268Z','#ffca85','#bd7559')+line('M521 297L516 310','#be7888',7)+oval(511,315,11,8,'#d68187','#974654',1.7);
 s+=P(bell,fill('bell'),'#964e55')+all(7,i=>line('M'+(621-i*1.2)+' '+(320+9*i)+'Q'+(668+i*2)+' '+(308+13*i)+' '+(710+i*2)+' '+(331+8.3*i),'#a64e4d',2,.75))+line('M608 359Q659 345 700 365M629 355L657 324M641 354L679 338M655 353L685 379M623 356L653 382','#ffdfad',6);
 s+=line(lineBrain,'#fed492',4,.55);
 s+=call(413,54,'大脳',483,147)+call(693,54,'脳梁',589,184,'middle')+call(390,377,'間脳',537,250)+call(538,430,'脳幹',571,348,'end')+call(719,448,'小脳',685,376,'middle');
 const asc='M41 354L53 324Q70 280 91 242Q100 179 120 166Q140 149 180 160L181 104Q180 75 198 59';
 const desc='M194 59Q182 86 185 113L188 163Q149 152 122 171Q104 198 96 245L66 310L51 331';
 const trace=(id,d,col)=>g(id,line(d,col,5.8,.68))+g(id+'pt',oval(0,0,17,17,col,'none',0,'opacity=".2"')+oval(0,0,9,9,col,'#fff',3));
 s+=trace('touch',asc,'#007e80')+trace('motor',desc,'#bf4f78')+ring('cmd',185,70,38,34)+ring('finger',42,350,29,29);
 s+=group(line('M397 525H442','#007e80',5)+arrow(446,525,0,'#007e80')+label(474,532,'感覚の情報　指先から脳へ','start',green)+line('M397 572H442','#bf4f78',5)+arrow(446,572,0,'#bf4f78')+label(474,579,'運動の指令　脳から筋へ','start','#a94364'),'','aur-name');
 return s;
}
panel('nerve','指先の感覚の伝達と脳からの運動指令',nervous,(s,t)=>{
 const i=t<4?0:t<7?1:2;
 ['touch','motor'].forEach((id,j)=>{
  const q=j?(t-7)/4.5:(t-.2)/3.8;
  const p=point(s(id).firstElementChild,q);
  place(s(id+'pt'),p.x,p.y);
  opacity(s(id+'pt'),(q<0||q>1)?0:1);
  opacity(s(id),i===2*j?1:.12);
 });
 opacity(s('cmd'),i===1?.7+.3*Math.cos(t*6):0);
 opacity(s('finger'),t<.6||t>11.4?.7+.3*Math.cos(t*7):0);
 return [status('感覚の情報が脳へ','指先に触れた刺激の情報が、末梢神経から脊髄を経て脳に届きます。図では神経の乗り換えや左右の交差を簡略化しています。'),status('脳で情報を処理','大脳で触れた感覚を認識し、次の動きを計画します。小脳は運動の調節に、脳幹は呼吸などの調節に関わります。'),status('筋肉へ運動の指令','手を動かす指令が大脳から脊髄へ下り、運動ニューロンを通って筋肉に伝わります。')][i];
});
function arm(){
 let s='<defs>'+gradient('ivory','c29768 edcfa1 fff3d3 f8e4c1 deb889 b28763')+radial('epiphysis','fff6df eec99c bc8c61')+gradient('tendon','e5c3a3 fff5de e8e0c3 c8a688')+gradient('active','963c48 e35a55 fc8d74 dd4b49 a52a32')+gradient('relax','984c55 c07871 d09a87 ba6f66 9a5055')+radial('scap','fff0d5 f5ddb4 dfb183')+'</defs>';
 const bone=(d,c='ivory')=>P(d,fill(c),'#996d49',2);
 const center='translate(465 391)';
 const scap='M34 368C43 327 94 355 114 335 Q124 323 146 328 L172 334 Q192 346 171 351 L152 345L124 366C114 393 115 409 132 435Q136 445 117 451L81 551C70 573 57 567 55 550Z';
 const hum='M133 419C102 403 115 355 149 357 Q175 350 195 367 C251 390 370 376 405 372Q429 367 448 356Q485 343 488 374C514 409 474 440 448 424Q420 414 399 407 C340 400 213 403 181 411 Q153 437 133 419Z';
 const ulna='M-20 -9Q-4 19 12 7C57 3 147 13 218 10Q241 1 257 8L263 17 L257 28 Q242 24 228 25Q112 22 36 36C4 41 -22 39 -28 21Q-34 -7 -20 -9Z';
 const radialBone='M29 -36 Q40 -39 49 -29 Q80 -28 158 -31 Q219 -29 250 -41 Q266 -47 264 -34 L259 -11 Q251 1 222 -9 C180 -20 90 -11 58 -9 Q44 2 35 -9 C30 -12 25 -17 18 -16Q8 -20 15 -34Z';
 const orient='M741 391A276 276 0 0 0 327 152';
 s+=line(orient,'#d4e4e6',3)+all(13,i=>{const a=i*Math.PI/18;return line('M'+(465+268*Math.cos(a))+' '+(391-268*Math.sin(a))+'l'+(11*Math.cos(a))+' '+(-11*Math.sin(a)),'#97b5ba',1.8)});
 s+=g('arc',line('M741 391','#008688',4));
 s+=bone(scap,'scap')+line('M53 363L109 361L84 423L72 536','#ae8257',6,.62)+line('M46 376L83 381L62 426','#fff3da',7,.86)+bone(hum)+oval(150,390,32,32,fill('epiphysis'),'#bd9068',2)+oval(465,391,30,31,fill('epiphysis'),'#a77b51',2)+line('M187 382Q294 394 423 382','#fff7e1',6,.76);
 s+=g('fore',bone(ulna)+line('M8 22L197 18','#fff2d5',5,.86)+bone(radialBone)+line('M51 -24L226 -26','#fff3dc',4,.8)+oval(28,-26,8,12,fill('epiphysis'),'#b28b68',1.4)+oval(2,12,17,15,fill('epiphysis'),'#ae8157',1.5),center);
 s+=oval(465,391,11,11,'#fff7e5','#bc8059',2)+oval(465,391,4,4,'#997151');
 const tendon=(d,w)=>line(d,'#b69273',w+3)+line(d,fill('tendon'),w);
 s+=tendon('M139 345Q149 326 192 333L241 323',10)+tendon('M117 358Q162 360 193 345L246 338',9)+tendon('M126 432L216 450',14)+tendon('M193 405L244 431',11);
 s+=g('biLink',tendon('M395 327Q460 330 497 365',13))+g('triLink',tendon('M407 448Q439 455 456 420',17));
 const belly=(key)=>g(key,P('M0 0',fill('active'),'#984037',2.2)+all(12,i=>line('M0 0',i%2===1?'#7c3036':'#ffd5b2',i%2?1.6:2,i%2?.32:.56)));
 s+=belly('bi')+belly('tri');
 s+=label(51,66,'肘の屈曲角度','start',green,21)+g('angle',txt(50,128,'0°',56,ink,'start','aur-name',2));
 s+=call(40,309,'肩甲骨',70,379)+call(285,566,'上腕骨',300,391,'middle')+call(53,227,'上腕二頭筋',229,330)+call(96,565,'上腕三頭筋',220,449)+call(463,566,'肘関節',465,392,'middle')+call(640,566,'腱',433,438,'middle');
 s+=g('rLabel',leader('M0 0L0 0',0,0)+label(0,0,'橈骨'))+g('uLabel',leader('M0 0L0 0',0,0)+label(0,0,'尺骨'));
 s+=group(oval(523,53,9,9,'#da4a43')+label(544,60,'収縮','start')+oval(645,53,9,9,'#c1887c')+label(666,60,'弛緩','start'),'','aur-name');
 return s;
}
panel('joint','上腕二頭筋と上腕三頭筋の拮抗作用',arm,(s,t)=>{
 const flex=t<6,u=smooth((flex?t:12-t)/6),angle=8+112*u;
 const a=angle*Math.PI/180,C=Math.cos(a),S=Math.sin(a);
 const rot=(x,y)=>[465+x*C+y*S,391-x*S+y*C];
 const move=(id,d)=>Array.from(s(id).children).forEach(n=>attr(n,'d',d));
 attr(s('fore'),'transform','translate(465 391) rotate('+(-angle)+')');
 s('angle').firstElementChild.textContent=Math.round(angle)+'°';
 move('arc','M741 391 A276 276 0 0 0 '+rot(276,0).join(' '));
 for(const [id,x,y,h] of [['rLabel',193,-21,-73],['uLabel',182,17,90]]){
  const [ex,ey]=rot(x,y),[tx,ty]=rot(x,h);
  const tag=s(id),link=tag.firstElementChild;
  attr(link.children[0],'d','M'+ex+' '+ey+'L'+tx+' '+ty);
  attr(link.children[1],'cx',ex);attr(link.children[1],'cy',ey);
  attr(tag.children[1],'x',tx);attr(tag.children[1],'y',ty+6);
 }
 const biX=417-49*u,biY=340-18*u,triX=383+41*u,triY=446-8*u;
 move('biLink','M'+(biX-7)+' '+biY+' Q'+(445-u*25)+' '+(334-u*36)+' '+rot(49,-15).join(' '));
 move('triLink','M'+(triX-12)+' '+triY+' Q'+(439+74*u)+' '+(452-u*12)+' '+rot(-16,28).join(' '));
 function muscle(id,x,y,endX,endY,thick,active){
  const n=s(id);
  const w=endX-x,ya=y+(endY-y)*.42,yb=y+(endY-y)*.64;
  const control=k=>[x+w*.33,ya+k*thick,x+w*.59,yb+k*thick].join(' ');
  const body='M'+x+' '+(y-8)+'C'+control(-1)+' '+endX+' '+(endY-6)+' L'+endX+' '+(endY+6)+' C'+[x+w*.58,yb+thick*.87,x+w*.27,ya+thick*.91,x,y+8].join(' ')+'Z';
  attr(n.firstElementChild,'d',body);attr(n.firstElementChild,'fill',fill(active?'active':'relax'));
  for(let i=0;i<12;i++){
   const k=(i-5.5)/6;
   attr(n.children[i+1],'d','M'+(x+6)+' '+(y+6*k)+' C'+control(k*.9)+' '+(endX-6)+' '+(endY+4*k));
  }
 }
 muscle('bi',185,337,biX,biY,32+27*u,flex);
 muscle('tri',186,440,triX,triY,52-21*u,!flex);
 return flex?status('肘を曲げる（屈曲）','上腕二頭筋などが収縮し、腱を介して橈骨を引きます。反対側の上腕三頭筋は伸ばされます。'):status('肘を伸ばす（伸展）','上腕三頭筋が収縮して尺骨の肘頭を引きます。ここでは、互いに反対の運動を起こす筋の働きを単純化しています。');
});
})();

;
/* 見える人体 | 8拍で追う肺循環・体循環（時刻・距離は模式化） */
window.atlasPanels.cycle=(()=>{
  const clamp=n=>Math.max(0,Math.min(n,1)),smooth=n=>(n=clamp(n),n*n*(3-2*n));
  const stories=[
   ['右心室から肺動脈へ','右心房から右心室に入った血液が、心室の収縮で肺動脈へ押し出されます。'],
   ['肺へ向かう血液','肺動脈は心臓から出ていく血管です。肺で酸素を受け取る前の血液が流れます。'],
   ['肺でのガス交換','肺胞から血液へ酸素が移り、赤血球のヘモグロビンに結合します。二酸化炭素は血液から肺胞へ移ります。'],
   ['肺静脈から左心房へ','肺で酸素を受け取った血液は、肺静脈を通って左心房に戻ります。'],
   ['左心室から大動脈へ','左心房から左心室に入った血液が、心室の収縮で大動脈へ押し出されます。'],
   ['全身へ向かう血液','大動脈から動脈が枝分かれし、頭部や手足、内臓などに酸素を含む血液を届けます。'],
   ['組織でのガス交換','毛細血管を通る間に、血液から組織へ酸素が移ります。細胞の呼吸で生じた二酸化炭素は血液に入ります。'],
   ['大静脈から右心房へ','組織を通った血液は静脈に集まり、大静脈から右心房へ戻ります。次は再び肺へ向かいます。']
  ];
  let svg,el,streams=[],zones=[],gases=[],paths=[];
  const id=n=>'id="bc-'+n+'"',g=n=>'url(#bc-'+n+')';
  const p=(d,c,w=1,fill='none',other='')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="'+fill+'" '+other+'/>';
  const txt=(x,y,msg,color='#193448',size=22,outline=true)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" font-weight="700" fill="'+color+'" text-anchor="middle" '+(outline?'paint-order="stroke" stroke="white" stroke-opacity=".94" stroke-width="5"':'')+'>'+msg+'</text>';
  const dot=(x,y,r,c,more='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" '+more+'/>';
  const grad=(name,colors,radial=false,attributes='')=>{
    const k=radial?'radialGradient':'linearGradient';
    return '<'+k+' '+id(name)+' '+attributes+'>'+colors.split(' ').map((s,i,a)=>'<stop offset="'+i/(a.length-1)+'" stop-color="#'+s+'"/>').join('')+'</'+k+'>'
  };
  const defs='<defs>'+
    grad('blueConnect','569bd0 93c8ed 5b9bd2')+grad('redConnect','ea6162 ff998b f46c6c')+
    grad('blueFeed','8ecaf1 7fbdea 9cd2f4')+grad('redFeed','fe8883 ff998b ffaa93')+
    grad('cut','cae9f3 f1fafc d6e7ee')+
    grad('mix','3c85c9 7880bf ce6387 df4655',false,'gradientUnits="userSpaceOnUse" x1="425" x2="653"')+
    grad('tissue','ffede2 f4c5b4 e0a39d',true)+grad('nucleus','cebcd4 876f9f',true)+
    grad('lung','fff3ef ffc5c0 f09b9a',true,'cx="55%" cy="40%" r="68%"')+
    grad('heart','ffc0a2 f78577 c44150 872a46',true,'cx="40%" cy="43%" r="69%"')+
    grad('left','ffc8af ff8275 d64a5a',true)+grad('right','c6edff 87c4f1 3676b8',true)+
    grad('grb','c8333a b52941 ec4641 ff9480 e33938 95203a',true)+
    grad('gbb','3e77cb 25589e 408bd4 96d7ff 3576c2 234478',true)+
    ['rb','bb'].map(n=>'<g '+id(n)+'><ellipse rx="8.4" ry="6.6" fill="'+g('g'+n)+'" stroke="white" stroke-width="1.1"/>'+p('M-5 -3Q-2 -6 3 -4.5','#fff9',1.25)+'</g>').join('')+
    '</defs>';
  const blue='#327cbd',red='#db4352',navy='#205687',crimson='#aa2e43';
  function vessel(d,r,w=23){
    return p(d,'#fff',w+6)+p(d,r?crimson:navy,w+1.7)+p(d,r?'#ef6265':'#549bd1',w)+p(d,r?'#ff9281':'#8ecaf1',w*.67)+p(d,r?'#ffb9a3':'#b7e0f8',w*.24,'none','transform="translate(-1.5 -1.7)" opacity=".8"')
  }
  function trace(d,type,num=0,scale=1,rate=1,shift=0){
    const tag='flow'+streams.length;
    streams.push({tag,type,num,scale,rate,shift});
    return '<g '+id(tag)+'>'+p(d,'none',0)+Array.from({length:num},()=>'<use href="#bc-'+(type==='a'?'rb':'bb')+'"/>').join('')+'</g>'
  }
  function human(){
    const side='M110 22 Q80 22 80 54 L81 61 Q75 62 80 75 L84 80 Q87 94 95 99 L94 112 Q80 121 55 125 Q31 128 29 163 L23 244 Q16 271 18 326 L9 351 Q8 363 12 380 Q15 384 17 379 L16 357 L19 390 Q21 394 24 389 L25 361 L26 388 Q29 393 31 384 L32 359 L35 378 Q40 381 40 372 L38 349 Q45 360 49 356 Q52 353 41 341 L35 327 Q54 268 49 252 L64 182 Q68 210 69 238 Q65 257 56 294 Q48 325 61 386 L67 449 Q61 466 67 505 Q72 549 76 577 L63 609 Q61 620 71 622 Q90 625 98 613 L99 586 L97 577 Q96 539 101 495 L99 453 Q110 367 110 343';
    let art='<g '+id('human')+'>'+[1,-1].map(sign=>'<g transform="'+(sign===1?'':'translate(220 0) scale(-1 1)')+'">'+p(side,'#a6c4cf',1.6,g('cut'))+'</g>').join('')+
      p('M110 24V340','#e8f4f8',3)+
      p('M106 47Q96 29 87 45Q79 62 91 71Q99 78 109 68 Q121 77 131 68Q143 51 128 40Q119 34 106 47Z','#c4b9c9',1.2,'#eadfe6')+
      p('M102 145 Q79 139 70 190 Q69 222 94 210 Q103 209 102 145 M118 144 Q140 141 150 190 C153 213 140 212 122 210Z','#dca9ad',1.6,'#f9d0cd')+
      p('M74 234Q91 224 128 235 Q116 259 75 266Z','#d29e92',1.4,'#e1b2a7')+
      p('M78 277 Q63 272 75 256Q92 250 90 267Q81 263 78 277 M142 277 Q157 272 145 256Q128 250 130 267Q139 263 142 277','#c99490',1.3,'#eab6b3');
    const branches=[
      ['M118 187 C148 146 111 142 124 103 L125 64 Q131 44 109 45','M109 45 Q83 49 95 69 L94 127 Q99 166 108 184'],
      ['M115 176 Q92 150 62 149 C37 152 45 214 38 240 Q30 287 27 352','M21 353 Q21 294 30 242 Q34 156 48 144 Q74 125 102 164 L106 185'],
      ['M122 166 Q146 129 170 151 Q187 176 187 241 Q196 295 199 351','M192 353 Q183 289 179 243 Q176 161 159 154 Q140 153 114 182'],
      ['M118 192 Q128 237 118 300 Q93 332 87 383 L87 480 Q78 519 87 597','M80 598 Q70 491 77 444 Q69 338 104 296 L106 188'],
      ['M118 192 Q128 237 118 300 Q151 328 144 422 L140 497 L138 597','M131 597 Q127 528 131 442 Q137 337 104 296 L106 188'],
      ['M120 234 Q98 230 81 259','M81 260 Q101 264 106 240'],
      ['M120 234 Q139 244 139 259','M139 260 Q128 266 106 250']
    ];
    for(const [i,[a,v]] of branches.entries()){
      const big=i<5;
      art+=p(v,blue,big?4.6:3)+p(a,red,big?4.6:3)+trace(a,'a',big?4:1,big?.36:.29,big?.42:.62)+trace(v,'v',big?4:1,big?.36:.29,big?.42:.62);
    }
    art+=p('M103 182Q80 167 88 174M103 186Q117 155 136 167',blue,4.2)+p('M90 182L105 194 M135 174L121 192',red,4.5);
    for(const [x,y] of [[110,49],[24,352],[195,352],[84,596],[135,596]]){
      art+=p('M'+(x-4)+' '+y+' q-6 8 0 11 q9 4 10 -4 q4 -7 -3 -8','#9468a4',2.25)
    }
    return art+'<g '+id('miniBeat')+'>'+p('M110 177Q93 172 95 191Q97 210 126 214Q140 192 124 181Q117 178 110 177Z','#9c3345',1.5,g('heart'))+p('M106 180Q106 155 116 169L123 181','#ae3544',5)+'</g></g>'
  }
  function lungs(){
    let s='<g '+id('lungs')+'>';
    for(const flip of [false,true]){
      s+='<g transform="'+(flip?'translate(1080 0) scale(-1 1)':'')+'">'+
        p('M518 45 Q507 23 487 33 C448 44 417 91 416 143 Q414 167 443 158 Q470 145 493 154 Q516 159 519 132 Q526 87 518 45Z','#db8787',2,g('lung'))+
        p('M517 91Q490 113 429 132 M431 92 Q460 100 493 104','#dd9195',2.1)+
        p('M540 21L540 62 Q529 68 503 81L472 112','#82aab6',11)+
        p('M540 21L540 62 Q529 68 503 81L472 112','#e5f6f9',6)+
        p('M507 78 L493 55 M497 85 L469 77 M478 106 L453 111 M500 84 L500 111 M489 62 L482 64','#82aab6',4.2);
      for(const [x,y] of [[480,58],[492,52],[468,78],[448,112],[472,111],[500,111]]){
        s+=dot(x,y,6.5,'#ffe2d6','stroke="#dc918b" stroke-width="1.4"');
      }
      s+='</g>';
    }
    for(let y=24;y<64;y+=7)s+=p('M535 '+y+'q6 2 10 0','#88afba',1.6);
    return s+'</g>'
  }
  function tissue(){
    let s='';
    for(let i=0;i<7;i++)for(let j=0;j<2;j++){
      const x=426+i*36+j*10,y=594+j*31+3*Math.cos(i*2);
      s+='<g transform="translate('+x+' '+y+') rotate('+(i*17+j*16)+')">'+p('M-17 -7 Q-12 -21 5 -17 Q19 -14 19 1 Q17 18 0 19Q-21 19 -17 -7Z','#cf928c',1.5,g('tissue'))+dot(3,-2,7.4,g('nucleus'))+p('M-12 -6 Q-9 -11 -3 -11','#fff8',2.5)+'</g>';
    }
    return s
  }
  function net(y){
    let s='';
    for(const sign of [-1,1])for(const offset of [10,20]){
      let d='M421 '+y;
      for(let i=0;i<5;i++){
        let x=421+47.6*i,off=sign*offset;
        d+=' C'+(x+12)+' '+(y+off*(i?.67:0))+' '+(x+21)+' '+(y+off*1.4)+' '+(x+47.6)+' '+(y+off*(i===4?0:.71));
      }
      s+=p(d,g('mix'),3.5);
    }
    for(let x=454;x<660;x+=39)s+=p('M'+x+' '+(y-17)+' q-10 12 7 20 q16 7 6 15',g('mix'),3);
    return s+p('M421 '+y+' C482 '+(y+8)+' 598 '+(y-8)+' 659 '+y,g('mix'),9);
  }
  function heart(){
    return '<g '+id('beat')+'>'+
      p('M443 273Q472 257 504 276 Q540 290 563 274 Q617 248 650 291 C694 344 645 450 582 460 Q484 438 437 388 C400 345 394 292 443 273Z','#ac3c4e',2.8,g('heart'))+
      p('M432 342 C407 268 500 263 499 312 L500 339 Q472 349 432 342Z','#833e51',2,g('right'))+
      p('M578 336 C550 277 641 256 652 306 Q654 334 638 342Z','#9b3e4d',2,g('left'))+
      p('M441 343 Q505 351 502 332 L505 294 H529 Q523 365 562 434 Q478 418 441 343Z','#873840',2,g('right'))+
      p('M548 291 H572 Q572 333 585 339 L634 342 Q645 383 590 433 Q546 369 548 291Z','#873840',2,g('left'))+
      p('M506 294 Q505 280 501 269 L520 266 Q525 277 528 294Z','none',0,g('blueConnect'))+
      p('M548 291 Q549 276 554 265 L573 269 Q570 277 570 291Z','none',0,g('redConnect'))+
      p('M400 303 Q421 298 450 306 L446 325 Q422 317 402 321Z','none',0,g('blueFeed'))+
      p('M647 272 L616 291 L632 306 L660 289Z','none',0,g('redFeed'))+
      p('M398 310 Q422 304 445 312 M650 279 L629 294','#ffffff55',4.5)+
      p('M445 341L495 342 M584 340 L634 342','#fff1dd',3)+
      '<path '+id('av')+' stroke="#714550" stroke-width="1.6" fill="#fff5d9"/>'+
      '<path '+id('pul')+' stroke="#714550" stroke-width="1.5" fill="#fff5d9"/></g>'
  }
  function callout(x,y,msg,x1,y1,color){
    const a=x+(x1>x?38:-38),d='M'+a+' '+(y-8)+' L'+x1+' '+y1;
    return p(d,'#fff',3.6)+p(d,color,1.35)+dot(x1,y1,3.2,color,'stroke="white" stroke-width="1.25"')+txt(x,y,msg,color,21);
  }
  function arrows(x,y,ang){
    return '<g transform="translate('+x+' '+y+') rotate('+ang+')">'+p('M-6 -6L1 0L-6 6 M2 -6L9 0L2 6','#fff',3)+'</g>'
  }
  function gas(x,y1,y2,oxygen){
    const color=oxygen?'#007f79':'#735881',idx=gases.length;
    gases.push({x,y1,y2});
    return p('M'+x+' '+y1+'V'+y2,color,2.8)+
      p('M'+(x-6)+' '+(y2+Math.sign(y1-y2)*8)+' L'+x+' '+y2+' l6 '+Math.sign(y1-y2)*8,color,3.2)+
      '<g '+id('gas'+idx)+'>'+dot(-3,0,4.8,color,'stroke="#fff" stroke-width=".9"')+dot(3,0,4.8,color,'stroke="#fff" stroke-width=".9"')+(oxygen?'':dot(0,0,4.3,'#866777'))+'</g>'
  }
  function build(){
    paths=[
      'M457 314 C451 333 475 366 493 390',
      'M493 390 Q518 365 517 304 C514 236 465 231 414 231',
      'M414 231 C284 231 302 146 421 146',
      'M421 146 C482 154 598 138 659 146',
      'M659 146 C801 144 788 258 698 264 C652 267 615 281 611 318',
      'M611 318 C620 348 600 376 589 390',
      'M589 390 Q556 363 560 300 C563 216 641 204 689 265',
      'M689 265 C794 346 832 541 659 541',
      'M659 541 C598 533 482 549 421 541',
      'M421 541 C258 541 248 285 457 314'
    ];
    const pa=paths[1]+paths[2].slice(8),aorta=paths[6]+paths[7].slice(8);
    return '<svg xmlns="http://www.w3.org/2000/svg" id="cycle" viewBox="0 0 860 680" width="100%" height="100%" style="display:block;user-select:none;font-family:system-ui,sans-serif" role="img" aria-label="肺循環と体循環を巡る血液。金色の輪が追跡する赤血球を示します。" stroke-linecap="round" stroke-linejoin="round">'+defs+human()+
      p('M235 26 V647','#dae8eb',1.4)+lungs()+tissue()+
      vessel(paths[4],true)+vessel(paths[9],false)+
      trace(paths[4],'a',8,.88,.38)+trace(paths[9],'v',11,.86,.28)+
      vessel(pa,false)+vessel(aorta,true)+
      trace('M517 290 C512 234 465 231 414 231 C284 231 302 146 421 146','pulmonary',9,.88,.37)+
      trace('M560 291 C563 216 641 204 689 265 C794 346 832 541 659 541','a',12,.88,.28)+
      net(146)+net(541)+
      trace(paths[3],'mix',8,.66,.36)+trace(paths[8],'back',8,.66,.36)+
      heart()+
      arrows(358,218,204)+arrows(739,171,40)+arrows(759,361,66)+arrows(301,422,-96)+
      gas(491,80,130,true)+gas(578,130,80,false)+gas(492,558,604,true)+gas(578,604,558,false)+
      '<g '+id('names')+'>'+
      txt(110,659,'全身の血管','#386273',21)+
      txt(301,50,'肺循環','#007d79',25)+txt(301,641,'体循環','#007d79',25)+
      txt(380,82,'肺')+txt(715,91,'毛細血管','#385568',21)+
      p('M691 103 L635 128','#587888',1.5)+dot(635,128,3.3,'#587888')+
      txt(457,112,'O₂','#007f79',22)+txt(618,112,'CO₂','#735881',21)+
      txt(457,590,'O₂','#007f79',22)+txt(618,590,'CO₂','#735881',21)+
      txt(339,267,'肺動脈',navy)+txt(800,268,'肺静脈',crimson)+
      txt(286,315,'大静脈',navy)+txt(804,323,'大動脈',crimson)+
      callout(373,367,'右心房',443,328,'#164573')+callout(699,358,'左心房',638,322,'#952b3e')+
      callout(393,435,'右心室',497,395,'#164573')+callout(685,434,'左心室',603,394,'#952b3e')+
      txt(489,502,'毛細血管','#385568',21)+p('M524 507 L550 525','#587888',1.5)+dot(550,525,3.3,'#587888')+
      txt(745,621,'組織の細胞','#385568',21)+p('M692 614 L666 614','#587888',1.6)+'</g>'+
      '<g '+id('track')+'>'+dot(0,0,17,'#fff','stroke="#7a5210" stroke-width="2.4"')+dot(0,0,15,'#fff','stroke="#ffbf1e" stroke-width="4.5"')+'<use href="#bc-bb" transform="scale(1.52) rotate(-20)"/></g>'+
      '</svg>';
  }
  const samples=90;
  // Sample the fixed Bézier traces once, without forcing layout for each SVG point.
  function pointsOnTrace(d) {
    const chain=[];
    for(const part of d.match(/[MLCQ][^MLCQ]+/g)) {
      const args=part.slice(1).trim().split(/ +/).map(Number);
      if(part[0]==='M') {chain.push({x:args[0],y:args[1],s:0});continue}
      const start=chain[chain.length-1];
      for(let step=1;step<=32;step++){
        const u=step/32,v=1-u,last=chain[chain.length-1];
        const coord=(k,a)=>part[0]==='L'?v*a+u*args[k]:
          part[0]==='Q'?v*v*a+2*u*v*args[k]+u*u*args[k+2]:
          v*v*v*a+3*v*v*u*args[k]+3*v*u*u*args[k+2]+u*u*u*args[k+4];
        const x=coord(0,start.x),y=coord(1,start.y);
        chain.push({x,y,s:last.s+Math.hypot(x-last.x,y-last.y)});
      }
    }
    let j=1;
    return Array.from({length:samples+1},(_,k)=>{
      const distance=chain[chain.length-1].s*k/samples;
      while(j<chain.length-1&&chain[j].s<distance)j++;
      const a=chain[j-1],b=chain[j],u=(distance-a.s)/(b.s-a.s);
      return {x:a.x+(b.x-a.x)*u, y:a.y+(b.y-a.y)*u};
    });
  }
  function mount(container){
    streams=[];gases=[];container.innerHTML=build();svg=container.firstElementChild;
    const nodes={};el=n=>nodes[n]||(nodes[n]=svg.querySelector('#bc-'+n));
    for(const f of streams){
      const parent=el(f.tag);
      f.pts=pointsOnTrace(parent.firstElementChild.getAttribute('d'));
      f.nodes=Array.from(parent.children).slice(1);
    }
    zones=paths.map(pointsOnTrace);
    const chamberFX=document.createElementNS('http://www.w3.org/2000/svg','g');
    chamberFX.setAttribute('id','bc-chamberFX');
    chamberFX.innerHTML=['bb','rb'].map(c=>'<use href="#bc-'+c+'"/>').join('');
    svg.insertBefore(chamberFX,el('names'));
    draw(0,true,true);
  }
  const pos=(pts,k)=>{
    const n=clamp(k)*samples,i=Math.min(samples-1,Math.floor(n)),u=n-i,a=pts[i],b=pts[i+1];
    return [a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u,Math.atan2(b.y-a.y,b.x-a.x)*57.2958];
  };
  const modulo=n=>(n%1+1)%1;
  function draw(t,labels=true,tracking=true){
    const ticks=(t/2.4%8+8)%8,i=Math.floor(ticks),p=ticks-i,push=smooth((p-.18)/.34),relax=smooth((p-.59)/.34);
    const [phase,detail]=stories[i];
    if(!svg)return {phase,detail};
    const s=push-.83*relax+.17*(1-smooth(p/.125)),av=1-smooth((p-.11)/.03)+smooth((p-.575)/.03),sl=smooth((p-.165)/.03)*(1-smooth((p-.505)/.03));
    const tr=(n,v)=>el(n).setAttribute('transform',v);
    tr('miniBeat','translate(115 191) scale('+(1-.14*s)+') translate(-115 -191)');
    tr('beat','translate(539 290) scale('+(1-.045*s)+' '+(1-.092*s)+') translate(-539 -290)');
    el('av').setAttribute('d',[470,609].map(x=>[-1,1].map(d=>'M'+(x+25*d)+' 342 Q'+(x+14*d)+' '+(321+33*av)+' '+(x+21*d*av)+' '+(337+29*av)+' L'+(x+25*d)+' 342Z').join('')).join(''));
    el('pul').setAttribute('d',[517,560].map(x=>[-1,1].map(d=>'M'+(x+12*d)+' 298 Q'+(x+9*d)+' '+(310-24*sl)+' '+(x+10*d*sl)+' '+(297-13*sl)+' L'+(x+12*d)+' 298Z').join('')).join(''));
    for(const f of streams){
      const speed=(f.type==='a'||f.type==='pulmonary')?(.32*p+.68*push):p;
      const progress=(Math.floor(t/2.4)+speed)*Math.round(f.rate*8*f.num)/(8*f.num);
      f.nodes.forEach((node,j)=>{
        const k=modulo(progress+j/f.num+f.shift),[x,y,a]=pos(f.pts,k);
        node.setAttribute('transform','translate('+x+' '+y+') scale('+f.scale+') rotate('+(a+30*Math.sin(j+k*9))+')');
        node.setAttribute('opacity',clamp(Math.min(k,1-k)*f.num*2));
        if(f.type==='mix'||f.type==='back')node.setAttribute('href','#bc-'+((k>.5)===(f.type==='mix')?'rb':'bb'));
      });
    }
    gases.forEach(({x,y1,y2},j)=>{
      const k=modulo(t/1.28+j*.14);
      tr('gas'+j,'translate('+x+' '+(y1+(y2-y1)*k)+')');
      el('gas'+j).setAttribute('opacity',Math.min(k*7,(1-k)*7,1));
    });
    const state=k=>{
      if(k<.125)return [0,smooth(k/.125)];
      if(k<.18)return [0,1];
      return [1,.66*smooth((k-.18)/.34)+.34*clamp((k-.18)/.82)];
    };
    const [idx,u]=state(p);
    for(let k=0;k<2;k++){
      const [x,y,a]=pos(zones[idx+k*5],u);
      const node=el('chamberFX').children[k];
      node.setAttribute('transform','translate('+x+' '+y+') rotate('+a+')');
      node.setAttribute('opacity',idx?clamp(1-u*1.45):.95);
    }
    let segment=[0,2,3,4,5,7,8,9][i],q=p;
    if(i===0||i===4){segment+=idx;q=u}
    if(i===1||i===5)q=.76*p+.24*push;
    const [x,y]=pos(zones[segment],q),high=ticks>=2.5&&ticks<6.5;
    el('track').style.display=tracking?'':'none';
    el('track').lastElementChild.setAttribute('href',high?'#bc-rb':'#bc-bb');
    tr('track','translate('+x+' '+y+')');
    el('names').style.display=labels?'':'none';
    return {phase,detail};
  }
  return {mount,draw};
})();

;
/* 見える人体 | リンパ系　模式図。移動する緑の点は流れの向きの目印。 */
;window.atlasPanels.lymph=(()=>{
 const n=(count,fn)=>Array.from({length:count},(_,i)=>fn(i)).join('');
 const dark='#193a45',g='#05734b',b='#205e9b',purple='#754a96';
 const gradient=(id,colors,dir='y')=>{
  const tag=dir==='r'?'radialGradient':'linearGradient';
  return '<'+tag+' id="ly'+id+'" '+(dir==='r'?'cx=".4" cy=".35" r=".7"':dir==='x'?'':'x2="0" y2="100%"')+'>'+colors.split(' ').map((s,i,a)=>'<stop offset="'+(i/(a.length-1))+'" stop-color="#'+s+'"/>').join('')+'</'+tag+'>'
 };
 const fill=id=>'url(#ly'+id+')';
 const path=(d,stroke,w=2,color='none',extra='')=>'<path d="'+d+'" fill="'+color+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+extra+'/>';
 const circle=(x,y,r,c,st='none',w=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+st+'" stroke-width="'+w+'"/>';
 const oval=(x,y,rx,ry,c,s='none',rot=0)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'" stroke="'+s+'" stroke-width="1.7" transform="rotate('+rot+' '+x+' '+y+')"/>';
 const word=(x,y,s,c=dark,size=25,anchor='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" font-size="'+size+'" font-weight="700" fill="'+c+'" stroke="white" stroke-width="6" stroke-linejoin="round" paint-order="stroke">'+s+'</text>';
 const label=(x,y,s,c=dark,size=25)=>'<g class="ly-name">'+word(x,y,s,c,size)+'</g>';
 const call=(x,y,s,X,Y,c=dark,size=24)=>'<g class="ly-name">'+path('M'+x+' '+(y-8)+'L'+X+' '+Y,'white',5)+path('M'+x+' '+(y-8)+'L'+X+' '+Y,c,1.7)+circle(X,Y,4.7,c,'white',2)+word(x,y,s,c,size)+'</g>';
 const arrow=(x,y,angle=0,c=g,k=1)=>'<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+k+')">'+path('M-19 0H8M3 -10L16 0L3 10','white',10)+path('M-19 0H8M3 -10L16 0L3 10',c,5)+'</g>';
 const tube=(d,w=28,blue=false)=>path(d,blue?'#3e72af':'#359871',w)+path(d,blue?'#79b3e8':'#94deae',w-4)+path(d,blue?'#9cc9f1':'#caf2d1',w*.57)+path(d,blue?'#c1defa':'#dff8df',w*.23);
 const drop=circle(0,0,7,'#048957','white',2.3);
 const rbc=oval(0,0,22,14,fill('rbc'),'#a02638',-8)+oval(0,0,11,6,'#b72741','none',-8);
 const stream=(d,count,sec,kind=drop,lag=0)=>'<g data-stream="'+sec+'" data-lag="'+lag+'"><path d="'+d+'" fill="none"/>'+n(count,()=>'<g>'+kind+'</g>')+'</g>';
 const defs='<defs>'+gradient('bed','f9cccc ffdede e1dbed c1d7f7 b1d3f4','x')+gradient('outline','d85e62 ce7891 6492c9','x')+gradient('cell','fff5cf ffe9bf edaf94','r')+gradient('nucleus','f7c4b8 d6837f ac646f','r')+gradient('rbc','ff977b e53f47 aa273b','r')+gradient('lymph','73ca9d d9f8d6 e8f9dd baeec5 6ec89b')+gradient('wall','29905a e1ffdf 5abe86')+gradient('muscle','ed9e8f ffe2d6 eea393')+gradient('capsule','ddf4cf a1e3b4 53ae87','r')+gradient('tissue','f2ebf4 c5b4de bca9d6','r')+gradient('foll','fce4fb e4c1e8 b592d5 8a6aa9','r')+gradient('immune','e2c1ff 9565c0 63318f','r')+gradient('macro','ffefab ffd370 df923f','r')+'</defs>';
 function collect(){
  const top='M44 103C204 79 290 125 454 103S654 104 715 101',base='M726 354C611 348 574 361 523 349S443 364 393 352S287 361 240 352C134 329 68 356 70 395S137 458 217 443Q255 435 316 446T431 446T548 446T723 446';
  const wall=path(top,fill('outline'),76,'none','style="stroke-linecap:butt"')+path(top,fill('bed'),69,'none','style="stroke-linecap:butt"')+path(top,'white',50,'none','opacity=".34" style="stroke-linecap:butt"');
  const tissue=n(6,i=>{
   const x=90+115*i,y=237+Math.sin(i*1.8)*26;
   return '<g transform="translate('+x+' '+y+') rotate('+(i%2?20:-16)+')">'+path('M-48 -5C-45 -49 -8 -40 20 -35S49 -6 43 23S-10 47 -27 41Q-54 38 -48 -5Z','#d89b83',2,fill('cell'))+oval(-4,3,20,16,fill('nucleus'),'#c0756b')+circle(0,1,6,'#a65c6b')+n(7,j=>circle(Math.cos(j*4.5)*34,Math.sin(j*4.5)*28,2.5,'#d49176'))+'</g>'
  });
  return wall+stream('M44 103C204 79 290 125 454 103S654 104 715 101',10,6,rbc)+tissue+
   path(base,'none',0,fill('lymph'))+path(base,'#258256',4,'none','stroke-dasharray="146 9 116 10 115 10 115 10 1500"')+
   [[202,347],[327,353],[452,350],[577,355]].map(([x,y])=>path('M'+(x-21)+' '+(y+1)+'q16 -4 37 14','#219560',4)).join('')+
   [[148,200,400],[262,325,405],[378,449,394],[491,577,405],[605,577,393]].map(([x,a,y],i)=>stream('M'+x+' 124Q'+(x-6)+' 221 '+x+' 280C'+x+' 314 '+a+' 301 '+a+' 350 Q'+a+' '+y+' '+(a+51)+' '+y+'H735',4,5.4,drop,i*.1)).join('')+
   arrow(119,400)+arrow(672,421)+arrow(265,175,90,g,.7)+arrow(490,172,90,g,.7)+
   label(357,37,'毛細血管')+label(105,38,'赤血球','#98293e')+call(669,178,'組織液',609,201)+call(107,316,'細胞',71,257)+
   label(392,438,'リンパ',g,23)+call(186,511,'毛細リンパ管',105,437,g)+word(609,511,'集合リンパ管へ',g,23)+arrow(721,503)
 }
 function valves(){
  const muscle=(s)=>'<g class="ly-muscle" transform="translate(380 271) scale(1 '+s+')">'+path('M-260 149 Q-50 73 220 139 L252 152 Q79 209 -238 173Z','#d58176',2,fill('muscle'))+n(7,i=>path('M-210 '+(144+i*4)+' Q-30 '+(98+i*14)+' 220 '+(142+i*3),'#df9886',1.8))+'</g>';
  return muscle(-1)+muscle(1)+path('M32 203H725V339H32Z','none',0,fill('lymph'),'id="ly-lumen"')+
   '<path id="ly-outline" fill="none" stroke="#3b956b" stroke-width="6"/>'+
   [180,515].map((x,i)=>[1,-1].map(s=>'<g transform="translate('+x+' 271) scale(1 '+s+')"><path class="ly-leaf'+i+'" fill="#8edaab" stroke="#217c53" stroke-width="3"/></g>').join('')).join('')+
   n(23,j=>'<g class="ly-pt">'+drop+'</g>')+
   '<g id="ly-arrow0">'+arrow(79,271)+'</g><g id="ly-arrow1">'+arrow(676,271)+'</g>'+
   label(379,85,'骨格筋','#8a4a3e')+
   call(104,68,'弁',191,208)+call(658,68,'弁',528,208)+
   '<g id="ly-pressure">'+arrow(382,169,90,'#bd674d')+arrow(382,373,-90,'#bd674d')+'</g>'+
   word(382,502,'',g,26).replace('<text','<text id="ly-verb"')+
   [154,565].map((x,i)=>'<text id="ly-sign'+i+'" x="'+x+'" y="388" text-anchor="middle" font-size="24" font-weight="700" fill="#177355" stroke="white" stroke-width="6" paint-order="stroke"></text>').join('')+
   label(77,166,'組織側',g,22)+label(676,166,'リンパ節へ',g,22)
 }
 function node(){
  const shape='M551 237C613 200 585 105 496 68C391 24 241 80 178 180C116 278 160 422 267 464C398 514 573 466 581 366C588 292 491 337 502 278Q507 255 551 237Z';
  const sub='M533 229C598 188 554 105 492 83C389 40 236 94 187 193C139 280 180 421 288 450C390 491 543 448 565 372';
  const circle1='M534 216C591 181 542 107 480 91C373 54 248 104 199 198C147 302 201 407 288 440C390 481 534 437 554 369Q561 353 528 350C439 342 468 240 534 216Z';
  const inputs=['M56 88Q151 101 212 167','M35 259Q102 240 172 268','M87 451Q124 414 207 397'];
  const lines=['M56 88Q151 101 212 167C239 129 267 122 320 98Q380 85 380 196C380 274 477 263 521 277 Q612 280 726 271','M35 259Q102 240 172 268Q192 275 201 229Q232 201 270 210C370 223 311 300 392 303S455 277 521 277Q612 280 726 271','M87 451Q124 414 207 397Q260 457 319 457C369 458 312 338 387 329Q437 321 470 287Q487 275 521 277Q612 280 726 271'];
  const exit='M472 277Q615 280 724 271';
  let seed=551,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const follicles=[[263,161,35],[327,131,32],[436,129,37],[512,167,33],[233,276,36],[267,365,37],[400,396,36],[487,383,27]];
  const cluster=follicles.map(([x,y,r])=>circle(x,y,r,fill('foll'),'#8866a0',2)+n(24,i=>circle(x+.82*r*Math.cos(i*.262),y+.82*r*Math.sin(i*.262),2+rand()*2,fill('immune')))+n(9,i=>circle(x+(rand()-.5)*r,y+(rand()-.5)*r,3,'#ae78ad'))).join('');
  const scatter=n(269,j=>{let x=194+rand()*333,y=91+rand()*355;return circle(x,y,1.5+rand()*2.8,j%3?'#9e8cc0':'#865a98')});
  const tCells=n(12,i=>circle(420+26*Math.cos(i*.524),205+16*Math.sin(i*.524),5,fill('immune'),'#84519e',.7))+circle(418,205,7,fill('immune'));
  const macro=(x,y,a)=>'<g transform="translate('+x+' '+y+') rotate('+a+')">'+path('M-17 -2L-22 -14L-9 -12L-4 -23L5 -15L18 -19L16 -7L23 0L12 5L16 19L4 15L-9 21L-11 9L-25 8Z','#b37831',1.4,fill('macro'))+oval(-4,0,7,11,'#a55d48','none',20)+circle(9,5,3,'#e28234')+circle(8,-6,3,'#df8835')+'</g>';
  return inputs.map(d=>tube(d,34)).join('')+
   path(shape,'#318567',4,fill('capsule'))+path(circle1,'#859f9b',2,fill('tissue'))+path(sub,'#96d6a6',15)+path(sub,'#d4f5cf',11)+
   '<clipPath id="ly-inside">'+path(circle1,'none',0,'white')+'</clipPath><g clip-path="url(#ly-inside)">'+scatter+cluster+tCells+'</g>'+
   tube(exit,38)+lines.map(d=>path(d,'#83ca9c',19)+path(d,'#d4f5cf',14)).join('')+
   lines.map((d,i)=>stream(d,i?8:10,7+i*.35)).join('')+
   stream('M35 261Q102 244 172 271Q193 276 203 233Q226 200 283 214',1,3.5,'<g id="ly-fleck">'+path('M-9 0Q-9 -10 0 -7L9 -10L7 0Q10 9 2 7L-6 11Z','#9c4b30',1.3,'#ff854a')+'</g>')+macro(285,220,13)+macro(406,266,-52)+macro(336,409,89)+
   arrow(100,105,22,g,.74)+arrow(85,250,0,g,.74)+arrow(140,421,-22,g,.74)+arrow(662,275,-3,g,.8)+
   label(101,53,'輸入リンパ管',g,24)+label(656,232,'輸出リンパ管',g,24)+
   call(106,187,'被膜',182,182)+call(347,34,'リンパ小節',323,136,purple,23)+
   call(632,77,'B細胞',459,110,purple,23)+call(655,142,'T細胞',418,204,purple,23)+
   call(640,428,'マクロファージ',414,266,'#91501d',23)+call(639,351,'門',533,304)+call(148,510,'リンパ洞',315,455,g,23)
 }
 function returnFlow(){
  // Anterior view. The two colored territories show the typical drainage pattern.
  const person='M138 52C104 52 100 90 116 111L117 127C89 141 73 130 65 156L49 215L26 282Q21 303 32 313L45 290L75 222L90 188C95 253 73 242 89 325Q87 385 101 430L92 449Q105 456 123 448L128 418L125 358L137 303L150 358L147 418L152 448Q170 456 184 449L174 430Q190 385 186 325C203 242 179 253 185 188L200 222L230 290L242 313Q255 303 249 282L226 215L210 156C202 130 186 141 158 127L159 111C175 90 171 52 138 52Z';
  const vR='M275 241Q312 215 359 220Q405 228 425 281L425 441',vL='M719 240Q679 217 622 220Q565 222 422 295';
  const jugR='M369 72Q366 150 359 221',jugL='M607 73Q609 164 622 221';
  const thor='M473 470C448 392 548 342 550 213C551 151 611 153 621 219',right='M287 162Q330 158 356 220';
  const lymphPath=['M135 417Q116 314 111 258Q139 251 139 214Q136 182 152 149','M158 415Q182 283 148 247Q139 238 139 214Q136 182 152 149','M232 289Q206 217 184 159L152 149','M37 289Q78 164 84 161L117 149','M119 83Q115 118 117 149','M153 83Q165 111 152 149'];
  return path(person,'#739783',2,'#d4efdb')+
   '<clipPath id="ly-rq">'+path(person,'none',0,'white')+'</clipPath><g clip-path="url(#ly-rq)"><path d="M10 38H137V213H81V316H10Z" fill="#b1dfef"/></g>'+
   lymphPath.map(d=>path(d,g,3.5)+stream(d,2,3.6,circle(0,0,4.4,g,'white',1.5))).join('')+
   circle(117,149,7,'#326799','white',2)+circle(152,149,7,'#326799','white',2)+
   circle(134,150,37,'none','#6b8492',2)+path('M168 135L256 85M168 165L256 312','#98aeb4',1.6,'none','stroke-dasharray="5 5"')+
   word(56,79,'右',b,23)+word(217,79,'左',g,23)+word(139,496,'正面から見た体',dark,22)+
   [vR,vL,jugR,jugL].map((d,i)=>tube(d,[48,42,39,39][i],true)).join('')+
   path('M355 206 Q361 222 372 225M610 205Q610 219 622 220L634 219M420 280Q424 300 425 316','#a7cff1',26)+
   
   [thor,right].map((d,i)=>tube(d,21)+stream(d,i?3:7,i?1.75:4.5)).join('')+
   stream('M623 222Q566 224 425 295V446',6,4,circle(0,0,5.5,'#19786c','white',1.6))+
   stream('M357 220Q411 227 425 281V446',5,3.2,circle(0,0,5.5,'#19786c','white',1.6))+
   arrow(423,402,90,b,.8)+arrow(587,231,158,b,.79)+arrow(543,278,-76,g,.75)+
   [359,622].map(x=>circle(x,220,27,'none','white',7)+circle(x,220,27,'none','#d98d19',4)).join('')+
   label(314,42,'内頸静脈',b,23)+label(634,42,'内頸静脈',b,23)+
   call(325,118,'右リンパ本幹',305,165,g,22)+call(307,326,'右静脈角',349,242,dark,22)+call(652,324,'左静脈角',629,245,dark,22)+
   call(674,132,'鎖骨下静脈',696,221,b,22)+call(615,400,'胸管',509,349,g,24)+call(302,411,'上大静脈',415,363,b,22)+
   word(418,493,'心臓へ',b,23)
 }
 const descriptions=[
  ['組織液がリンパになる','毛細血管からしみ出た液体が、細胞の間を満たします。この組織液の一部が毛細リンパ管に入ると、リンパと呼ばれます。'],
  ['弁が逆流を防ぐ','周囲の筋肉の動きやリンパ管の壁の収縮で、リンパが先へ進みます。圧力の差で弁が開閉し、逆流を防ぎます。'],
  ['リンパ節で異物を捉える','リンパは輸入リンパ管からリンパ洞を通り、輸出リンパ管へ流れます。マクロファージが異物（橙色）を取り込み、B細胞やT細胞も免疫に関わります。'],
  ['首の付け根で静脈に合流','通常、上半身の右側（水色）からは右リンパ本幹へ、それ以外からは胸管へ集まります。リンパは内頸静脈と鎖骨下静脈が合流する静脈角付近で血液に戻ります。']
 ];
 let root,scenes,items,labels,previous,labeled;
 function mount(container){
  container.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 540" role="img" aria-label="組織液がリンパ管に入り、リンパ節を経て静脈へ合流するまで">'+defs+[collect,valves,node,returnFlow].map((f,i)=>'<g class="ly-slide">'+f()+'</g>').join('')+'</svg>';
  root=container.firstElementChild;scenes=[...root.querySelectorAll('.ly-slide')];previous=-1;labeled=null;
  labels=root.querySelectorAll('.ly-name');
  items=scenes.map(sc=>Array.from(sc.querySelectorAll('[data-stream]'),s=>{
   const [curve,...pts]=s.children,len=curve.getTotalLength(),n=Math.ceil(len*1.5);
   const xy=Array.from({length:n+1},(_,j)=>{const p=curve.getPointAtLength(len*j/n);return [p.x,p.y]});
   return {pts,xy,n,lag:+s.dataset.lag,sec:+s.dataset.stream};
  }));
 }
 function set(sel,name,v){root.querySelector(sel).setAttribute(name,v)}
 function drawValve(t){
  const time=t/2.25,phase=time%1,eject=phase<.5,u=(phase%.5)*2,q=.5-.5*Math.cos(u*Math.PI);
  const closed=eject?q:1-q,mid=203+closed*31;
  const edge=sign=>'M32 '+(271-68*sign)+' H184 C265 '+(271-68*sign)+' 271 '+(271+(mid-271)*sign)+' 367 '+(271+(mid-271)*sign)+' S442 '+(271-68*sign)+' 515 '+(271-68*sign)+' H726';
  set('#ly-outline','d',edge(1)+edge(-1));
  set('#ly-lumen','d',edge(1)+'V339H515C442 339 463 '+(542-mid)+' 367 '+(542-mid)+'S265 339 184 339H32Z');
  root.querySelectorAll('.ly-muscle').forEach((el,i)=>el.setAttribute('transform','translate(380 '+(271+(i?-1:1)*closed*31)+') scale(1 '+(i?1:-1)+')'));
  const open=Math.min(1,Math.sin(Math.PI*u)*2.8);
  for(let j=0;j<2;j++){
   const active=Number(eject)===j;
   const d=active?open:0;set('#ly-arrow'+j,'opacity',d);
   root.querySelectorAll('.ly-leaf'+j).forEach(e=>e.setAttribute('d','M0 68Q35 66 53 '+(d*41)+'Q57 '+(49+d*16)+' 27 68Z'));
   root.querySelector('#ly-sign'+j).textContent=active&&d>.05?'開く':'閉じる';
  }
  set('#ly-pressure','opacity',eject?open:0);
  root.querySelector('#ly-verb').textContent=eject?'筋肉が縮み、リンパを押し出す':'筋肉がゆるみ、リンパが流れ込む';
  const start=32,end=723,left=233,right=568;
  const a=Math.floor(time)*144+(eject?0:q*144),b=Math.floor(time)*144+(eject?q*144:144);
  root.querySelectorAll('.ly-pt').forEach((e,i)=>{
   const midX=left-a,midY=right-b;
   let x=48*i-264;
   const loc=x<midX?x+a:x>midY?x+b:left+(right-left)*(x-midX)/(midY-midX);
   const height=Math.min(1,Math.abs(loc-233)/65,Math.abs(loc-568)/65);
   e.setAttribute('transform','translate('+loc+' '+(271+15*Math.cos(i*5)*height)+')');
   e.setAttribute('opacity',Math.max(0,Math.min(1,(loc-start)/12,(end-loc)/12)));
  })
 }
 function draw(t,names){
  const k=t<4.5?0:t<9?1:t<15?2:3;
  if(k!==previous){scenes.forEach((sc,i)=>sc.style.display=k===i?'':'none');previous=k;}
  if(names!==labeled){labels.forEach(el=>el.style.display=names?'':'none');labeled=names}
  if(k===1)drawValve(t-4.5);
  for(const {pts,xy,n,lag,sec} of items[k]){
   pts.forEach((el,j)=>{
    const a=(t/sec+j/pts.length+lag)%1;
    const [x,y]=xy[Math.round(n*a)];
    el.setAttribute('transform','translate('+x+' '+y+')');el.setAttribute('opacity',Math.min(1,a*24,(1-a)*24));
   })
  }
  return {phase:descriptions[k][0],detail:descriptions[k][1]};
 }
 return {mount,draw}
})();
