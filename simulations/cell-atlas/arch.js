// H. volcanii, oblique section. Distances along the cut edge position the
// glycoprotein units and both envelope markers on the same curved surface.
const {sin, cos, PI, hypot} = Math;
const fmt = x => Math.round(10 * x) / 10;
const repeat = (n, fn) => Array.from({length:n}, (_,i) => fn(i)).join('');
function edge(t) {
  return [
    398 + (328 + 12*sin(3*t) + 6*cos(5*t))*cos(t) + 14*sin(t),
    276 + (221 + 7*sin(4*t) + 7*cos(3*t))*sin(t) - 13*cos(t)
  ];
}
function locationOnEdge(t, offset) {
  const [x,y] = edge(t), [a,b] = edge(t+.0001);
  const length = hypot(a-x,b-y);
  return [fmt(x + offset*(b-y)/length), fmt(y - offset*(a-x)/length)];
}
const rim = (r, depth = 0) => 'M'+repeat(192,i=>{
  const t=i*PI/96, [x,y]=locationOnEdge(t,r);
  return x+' '+fmt(y+depth*Math.max(0,sin(t)))+' ';
})+'Z';
const envelope = rim(0), outer = rim(33,39), membrane = rim(13);
const pins = [
  ['archLayer',...locationOnEdge(4.04,25)],
  ['archMem',...locationOnEdge(2.57,6)],
  ['archDNA',290,285], ['rib',591,161], ['cyto',580,407]
];
const colors = {
  archLayer:'#bc87cd', archMem:'#e9829a', archDNA:'#588fd2',
  rib:'#9d6cc5', cyto:'#f3c894'
};
function light(id, stops, settings='cx=".31" cy=".22" r=".85"',tag='radialGradient'){
  const keys = stops.split(' ');
  return '<'+tag+' id="hv-'+id+'" '+settings+'>'+keys.map((c,i)=>{
    const [color,pos]=c.split(':');
    return '<stop offset="'+(pos||i/(keys.length-1))+'" stop-color="#'+color+'"/>';
  }).join('')+'</'+tag+'>';
}
const defs = `<defs>
  ${light('cyto','fffefa fff6db:.42 ffe8ca:.72 fad0ba:.92 eca99c','cx=".46" cy=".44" r=".565"')}
  ${light('layer','d49bdd d7a6e3:.25 b981cd:.56 935da9:.84 784893','x2=".34" y2="1"','linearGradient')}
  ${light('lobe','ffe9f7 f2c6f1:.26 d29be1:.53 ae71c4:.82 9053ac')}
  ${light('membrane','db6c86 fbadb7:.24 f77994:.51 ffafac:.7 d95f80','x2=".28" y2="1"','linearGradient')}
  ${light('big','ecd7ff c49be8:.24 9d6fc8:.58 7242a1')}
  ${light('small','fff1ff dab7f4:.33 ad82d7:.7 8857b6')}
  ${light('strand','88aff4 517ed1:.32 4a97dc:.64 575ab6','x2=".38" y2="1"','linearGradient')}
  ${light('strand2','57c5e2 3499ce:.42 4aa3dc:.69 3979c1','x2=".36" y2="1"','linearGradient')}
  <clipPath id="hv-in"><path d="${envelope}"/></clipPath>
  <g id="hv-hex">
    <circle r="9.7" fill="#894d9c" opacity=".58"/>
    <circle r="4.7" fill="#75468d"/>
    ${repeat(6,k=>'<ellipse transform="rotate('+k*60+')" cx="6.4" cy="0" rx="4.3" ry="3.65" fill="url(#hv-lobe)" stroke="#8957a4" stroke-width=".38"/>')}
  </g>
  <g id="hv-pair">
    <ellipse cx="1.3" cy="2.5" rx="9.8" ry="9.2" fill="#9b6497" opacity=".15"/>
    <path d="M-9 -1Q-8 -9 -2 -8Q4 -10 8 -5Q11 -1 8 2Q5 4 1 2L-3 3Q-10 4 -9 -1Z" fill="url(#hv-big)" stroke="#764695" stroke-width=".9"/>
    <path d="M-6 5Q-6 2 -2 2Q1 1 4 3Q9 3 7 6Q5 10 0 9Q-6 9 -6 5Z" fill="url(#hv-small)" stroke="#774ea0" stroke-width=".85"/>
    <path d="M-6 -4Q-4 -7 -1 -6M-3 5L-1 4" fill="none" stroke="#fff" stroke-linecap="round" stroke-width="1.4" opacity=".72"/>
  </g>
</defs>`;
function coat(){
  // The staggered rows are foreshortened at the far side of the cut.
  const distances=[0], n=960;
  let prev=edge(0);
  for (let i=1;i<=n;i++){
    const xy=edge(i*2*PI/n);
    distances.push(distances[i-1]+hypot(xy[0]-prev[0],xy[1]-prev[1]));
    prev=xy;
  }
  let units='';
  for(let row=3;row>=0;row--){
    let j=1;
    for(let i=0;i<87;i++){
      const s=distances[n]*(i+(row%2)*.5)/87;
      while(distances[j]<s)j++;
      const t=(j-1+(s-distances[j-1])/(distances[j]-distances[j-1]))*2*PI/n;
      const front=Math.max(0,sin(t));
      if(row && front<.05)continue;
      const [x,y]=locationOnEdge(t,24);
      const [a,b]=edge(t),[c,d]=edge(t+.0001);
      const rot=fmt(Math.atan2(d-b,c-a)*180/PI);
      const h=fmt(row?front*.72:.86);
      if(!h)continue;
      units+='<use href="#hv-hex" transform="translate('+x+' '+fmt(y+row*front*13)+') rotate('+rot+') scale(1.045 '+h+')"/>';
    }
  }
  return `<path d="${outer}" fill="url(#hv-layer)" stroke="#925da7" stroke-width="1.1"/>${units}`;
}
// Traces stand for separate coiled chromosome copies, not a copy count.
const strands=[
  'M192 288 C138 230 215 200 251 260 S311 369 356 349 S344 280 291 294 S250 420 356 382 S410 162 485 176 S517 273 445 239 S351 115 289 183 S328 260 355 215 S322 158 254 213 S279 328 240 340 S178 319 192 288Z',
  'M295 291 C247 261 286 196 355 253 S420 383 485 355 S456 292 422 332 S459 425 518 364 S472 261 543 224 S629 245 593 271 S520 295 496 237 S405 109 367 200 S398 310 421 245 S382 143 320 184 S252 235 236 280 S280 347 295 291Z',
  'M199 266 C196 214 246 173 299 228 S356 315 412 281 S569 153 585 206 S489 199 454 288 S552 413 597 340 S533 241 498 310 S422 398 368 331 S388 213 326 230 S276 340 336 347 S356 412 278 393 S268 266 229 285 S201 306 199 266Z',
  'M290 285 C211 266 169 348 239 362 S301 324 334 280 S401 158 460 218 S404 259 377 285 S401 401 466 375 S513 257 556 259 S622 303 567 319 S521 267 503 222 S395 204 411 275 S385 372 338 308 S256 209 271 251 Q275 267 290 285Z'
];
const stroke=(d,color,width,extra='')=>'<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+width+'" '+extra+'/>';
function dna(){
  return strands.map((d,i)=>stroke(d,'#7c508b26',11,'transform="translate(1 3)"')
    +stroke(d,i%2?'#366caa':'#525eac',7.3)
    +stroke(d,'url(#hv-strand'+(i%2?'2':'')+')',5.5)
    +stroke(d,i%2?'#aff2ff':'#c0dcff',1.8,'opacity=".76" transform="translate(-.45 -1.3)"')).join('');
}
function cytoplasm(){
  let seed=396;
  const random=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296);
  let texture='';
  for(let i=0;i<620;i++){
    const x=fmt(69+660*random()),y=fmt(46+455*random()),r=fmt(.4+2.5*random()**2);
    texture+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+(i%3===0?'#d68d7655':'#fff6ee')+'"/>';
  }
  return `<path d="${envelope}" fill="url(#hv-cyto)"/>
    <g clip-path="url(#hv-in)">${texture}
      ${stroke(envelope,'#b7556420',36)}${stroke(envelope,'#bf565f25',18)}
      ${stroke(envelope,'#f8747360',7)}${stroke(envelope,'#a55269',2.6)}
    </g>`;
}
const particles=[
  [591,161],[188,174],[232,154],[292,116],[362,135],[375,97],
  [423,114],[448,152],[491,124],[507,161],[546,121],[548,168],
  [608,193],[643,224],[660,197],[632,271],[671,286],[684,249],
  [655,332],[623,352],[676,357],[616,389],[570,372],[537,406],
  [518,438],[469,431],[408,414],[421,458],[370,449],[315,437],
  [275,418],[225,391],[197,371],[157,348],[113,317],[145,294],
  [125,251],[149,212],[210,204],[254,122],[314,161],[175,237],
  [349,399],[381,199],[364,296],[315,274],[544,287],[436,297],
  [461,246],[231,328],[454,386],[578,301],[180,327],[618,312],
  [539,345],[144,379],[203,405],[399,161],[320,91],[482,89]
];
function ribosomes(){
  return particles.map(([x,y],i)=>{
    const scale=fmt(i===0?1.2:.72+.32*(.5+.5*sin(i*6.71)));
    return '<use href="#hv-pair" transform="translate('+x+' '+y+') rotate('+fmt(i*137.51%360)+') scale('+scale+')"/>';
  }).join('');
}
function draw(){
  const hit=(id,shape)=>'<g class="hv-region" data-spot="'+id+'">'+shape+'</g>';
  return `<svg xmlns="http://www.w3.org/2000/svg" class="model cell-illustration" data-cell="arch" viewBox="0 0 800 600" role="img" aria-label="アーキア（古細菌）ハロフェラックスの全体図" stroke-linejoin="round" stroke-linecap="round">
    <style>
      .hv-region[data-spot]{pointer-events:none}
      .hv-region[data-spot].lit{filter:none}
      .hv-region .hv-area{pointer-events:fill;fill:transparent}
      .hv-region .hv-line{pointer-events:stroke;fill:none;stroke:transparent}
      .hv-region .hv-outline{pointer-events:none;opacity:0;fill:none;stroke:#146950;stroke-width:1.6;vector-effect:non-scaling-stroke}
      .hv-region.lit .hv-outline{opacity:1}
    </style>
    ${defs}
    <g pointer-events="none">
      ${coat()}
      <path d="${membrane}" fill="url(#hv-membrane)" stroke="#af5977" stroke-width="1.8"/>
      ${stroke(rim(10.3),'#ffe5dcbd',2.5)}${stroke(rim(3.1),'#d64e706b',2)}
      ${cytoplasm()}${dna()}${ribosomes()}
    </g>
    ${hit('archLayer','<path class="hv-area" d="'+outer+membrane+'" fill-rule="evenodd"/><path class="hv-outline" d="'+outer+membrane+'"/>')}
    ${hit('archMem','<path class="hv-area" d="'+membrane+envelope+'" fill-rule="evenodd"/><path class="hv-outline" d="'+membrane+envelope+'"/>')}
    ${hit('cyto','<path class="hv-area" d="'+envelope+'"/><path class="hv-outline" d="'+envelope+'"/>')}
    ${hit('archDNA',strands.map(d=>'<path class="hv-line" d="'+d+'" stroke-width="15"/><path class="hv-outline" d="'+d+'"/>').join(''))}
    ${hit('rib',particles.map(([x,y])=>'<circle class="hv-area" cx="'+x+'" cy="'+y+'" r="12.5"/><circle class="hv-outline" cx="'+x+'" cy="'+y+'" r="11"/>').join(''))}
  </svg>`;
}
export const arch={pins,colors,draw};
