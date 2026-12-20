'use strict'; const scenes=Object.create(null); function register(scene){scenes[scene.id]=scene;}
// A male three-spined stickleback, viewed from the side. Centred on the lateral line.
(() => {
const times = (n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const path = (d,fill,attr='')=>'<path d="'+d+'" fill="'+fill+'" '+attr+'/>';
const line = (d,c,w=1,extra='')=>path(d,'none','stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round" '+extra);
const group = (t,str,attr='')=>'<g transform="'+t+'" '+attr+'>'+str+'</g>';
const dot = (x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const url = id=>'url(#f-'+id+')';
function gradient(id,colors,angle='x2="0" y2="1"',rad=false) {
 const tag=rad?'radialGradient':'linearGradient';
 const cols=colors.split(' ');
 return '<'+tag+' id="f-'+id+'" '+angle+'>'+cols.map((col,i)=>'<stop offset="'+i/(cols.length-1)+'" stop-color="#'+col+'"/>').join('')+'</'+tag+'>';
}
let seed=4743;
const rand=()=> (seed=(seed*16807)%2147483647)/2147483647;
const waterGrad=gradient('water','def4ec a0dcd9 7bcaca 65b5b8 418f92')+
 gradient('surface','fffde2 d9f6e6 88ced0','cx=".54" cy="0" r=".83"',true)+
 gradient('bed','d0c398 9eaf8f 61847c')+gradient('stone','c9d1b9 819d90 547f7c')+
 gradient('rock','91b9a3 558989 386765')+gradient('light','fefede c6ead9 74c1bc')+
 gradient('weed','b9d77e 6aaa66 247d61 12504e')+gradient('green','84c389 438f70 11564f')+
 gradient('haze','aad7b1 60b998 398f82')+gradient('ribbon','c9e381 79b065 287662')+
 '<linearGradient id="rays" x2="0.15" y2="1"><stop stop-color="#ffffea" stop-opacity=".76"/><stop offset="1" stop-color="#fffff1" stop-opacity="0"/></linearGradient>';
function grass(x,y,h,w,rotation,col,bend) {
 const m=h*.55;
 return group('translate('+x+' '+y+')rotate('+rotation+')',path('M0 0 Q'+(-w-bend)+' '+(-m*.55)+' '+(-w*.5)+' '+(-m)+' T'+bend+' '+(-h)+' C'+(bend+w*.48)+' '+(-h*.81)+' '+(-bend+w*1.4)+' '+(-m*.67)+' 3 0Z',url(col))+
 line('M1 0Q'+(-bend*.8)+' '+(-m*.63)+' 0 '+(-m)+' T'+bend+' '+(-h+3),'#f5f5b6',1.15,'opacity=".42"'));
}
function plant(x,y,h,dx,kind) {
 let sprig=line('M0 0 Q'+(-dx*.3)+' '+(-h*.5)+' '+dx+' '+(-h),'#38785e',2.7);
 for(let i=0;i<12;i++){
  const f=i/12, a=dx*(-.6*f+1.6*f*f), b=-h*f;
  for(const sign of [-1,1]){
   const scale=(1-f*.55)*(.78+rand()*.5);
   sprig+=group('translate('+a+' '+b+')rotate('+(sign*(58-26*f+rand()*15))+')scale('+scale+')',
    path('M0 0Q-21 -22 0 -54 Q17 -29 0 0',url(kind))+line('M0 -1Q-3 -22 0 -48','#ebed99',1.3,'opacity=".57"'));
  }
 }
 return group('translate('+x+' '+y+')',sprig);
}
const bedLine=x=>364+Math.sin(x*.009-1)*11+Math.sin(x*.021-1.5)*7;
function stone(x,y,r,k) {
 return group('translate('+x+' '+y+')scale('+r/32+' '+r*(.50+rand()*.6)/32+')',
  path('M-33 1Q-30 -15 -12 -19 C9 -24 21 -12 28 -7Q43 6 14 8 Q-30 13 -33 1',url(k))+
  path('M-28 -6Q-16 -27 9 -17Q-13 -18 -28 -6','#fffde4','opacity=".46"'));
}
const water = '<rect width="800" height="440" fill="'+url('water')+'"/>'+
 '<rect width="800" height="418" fill="'+url('surface')+'" opacity=".53"/>'+
 times(19,i=>{const x=rand()*1050-50;return path('M'+x+' -10l'+(rand()*105+3)+' 0 -340 460 -110 0Z','url(#rays)','opacity="'+(rand()*.32+.05)+'"')})+
 times(105,i=>{let x=rand()*900-50,y=rand()**2*46,r=rand()*69+4;return line('M'+x+' '+y+'q'+r*.5+' '+(rand()-.5)*16+' '+r+' 0',i%3?'#fffde2':'#6cc0ba',rand()*4+.6,'opacity="'+(rand()*.49+.1)+'"')})+
 '<g opacity=".24">'+times(76,i=>{const x=rand()*840;return grass(x,bedLine(x),50+rand()*210*(.15+Math.abs(x-400)/435),15+rand()*16,rand()*40-20,'haze',rand()*40-20)})+'</g>'+
 '<g opacity=".55">'+times(37,i=>{const x=rand()*840;return grass(x,bedLine(x)+20,40+rand()*120*(.33+Math.abs(x-400)/400),12+rand()*18,rand()*50-25,i%2?'haze':'green',rand()*40-20)})+'</g>'+
 '<g opacity=".78">'+times(140,i=>dot(rand()*800,rand()*370,rand()*1.65+.4,i%4?'#fcffe8':'#62b2b2'))+'</g>'+
 path('M-2 340Q140 339 255 368T520 365T802 358V450H-2Z',url('bed'))+
 times(148,i=>{const x=rand()*860-30;return stone(x,357+Math.sin(x*.008-.96)*13+i*.59,rand()*11+4,i%3?'stone':'rock')})+
 times(280,i=>dot(rand()*800,375+rand()*74,rand()*2.1+.4,i%3?'#708c797a':'#f7ecc18a'))+
 times(22,i=>{const x=rand()*820;return stone(x,402+rand()*41,rand()*36+13,i%2?'rock':'stone')})+
 times(15,i=>grass(i%2?rand()*80:730+rand()*80,428,rand()*273+93,rand()*21+17,rand()*27-12,i%3?'green':'weed',rand()*60-22))+
 plant(13,432,289,21,'green')+plant(94,423,117,-5,'weed')+plant(777,434,221,-12,'weed')+
 times(24,i=>grass(i%2?rand()*239-15:590+rand()*240,450,rand()*108+59,rand()*18+12,rand()*79-40,i%4?'green':'ribbon',rand()*35-10))+
 times(11,i=>stone(i%2?rand()*195:618+rand()*209,441,rand()*37+13,'rock'));
const body='M-113 -7C-69 -10 -25 -35 27 -40Q67 -45 103 -30Q121 -24 144 -13L161 -9Q170 -6 161 -1Q166 5 154 12C119 36 75 51 26 41S-67 9 -113 6Q-123 0 -113 -7Z';
const colorGrad=gradient('skin','203f48 326966 579584 9ec7a1 e4dfad f1c07d d8875b')+
 gradient('red','ff4722 ec3520 b72920','cx=".69" cy=".67" r=".61"',true)+
 gradient('iris','013945 14c8ec 99fbfa 2283a7')+
 gradient('fin','a3c8a8 dae5b0 b3995b 486c52')+gradient('flank','18454a 427a6d 83beae f0e9a0 f3bd5e')+
 gradient('model','657e84 92adb2 c2d2d3 f0f3e9 c3cdc6')+
 gradient('paint','ff523c f43726 ca2821 982a22')+
 '<radialGradient id="f-blush" cx=".79" cy=".86" r=".61"><stop stop-color="#c72015"/><stop offset=".48" stop-color="#fd3715"/><stop offset=".78" stop-color="#f86020" stop-opacity=".84"/><stop offset="1" stop-color="#fd832d" stop-opacity="0"/></radialGradient>';
function fin(d,n,x,y,a,b,w,h){
 return path(d,url('fin'),'fill-opacity=".71" stroke="#426454" stroke-width="1.4"')+
 times(n,i=>line('M'+(x+i*w*.25/n)+' '+(y+i*h*.25/n)+'L'+(a+i*w/n)+' '+(b+i*h/n),'#436b5e',.95,'opacity=".72"'));
}
const tail=path('M8 -6 C-13 -8 -30 -25 -53 -33Q-45 -2 -54 30Q-12 8 8 6Z',url('fin'),'stroke="#34594d" stroke-width="1.4" fill-opacity=".79"')+
 times(15,i=>line('M7 '+(-5+i*.68)+'Q-22 '+(i-7)*1.5+' '+(-48-5*Math.abs((7-i)/7))+' '+(-31+i*4.15),i%2?'#486f57':'#61784d',1.1))+
 line('M4 -4L-51 -31M4 4L-51 29','#f7e7a1',1.3);
const anatomy=fin('M-97 -9Q-67 -19 -38 -54Q-26 -49 -16 -26',11,-28,-27,-41,-51,-50,44)+
 fin('M-91 8Q-66 23 -35 51 Q-24 41 -20 25',10,-30,26,-34,49,-56,-40)+
 times(3,i=>{const x=[66,21,-12][i],y=[-37,-38,-31][i],len=[32,31,14][i];return group('translate('+x+' '+y+')',path('M6 4 L-11 -'+len+'L-6 -5L-17 6Z','#c8cda1','stroke="#335850" stroke-width="1.5"')+line('M3 1L-10 -'+(len-1),'#f8ebaf',1.7))})+
 path(body,url('skin'),'stroke="#2b534a" stroke-width="1.7"')+
 '<g clip-path="url(#ffskin)">'+
 times(11,i=>{const x=i*22-126;return path('M'+x+' -50l4 23 5 6 -3 12 5 11 9 -13 -3 -7 5 -7 -5 -29Z','#092f36','opacity="'+(.24+rand()*.26)+'"')})+
 times(21,i=>{const x=i*9.8-112,y=-2-(x+112)/18;return group('translate('+x+' '+y+')scale(1 '+(.29+.74*i/21)+')',path('M0 -15L8 -16Q5 6 9 20L-1 19Q-5 0 0 -15','#c1dfb7','fill-opacity=".21" stroke="#123f46" stroke-opacity=".41"')+line('M2 -12Q-2 -2 2 16','#f2edb9',1.4,'opacity=".68"'))})+
 path('M-122 -42H180V50H-122Z',url('blush'))+
 times(430,i=>{const x=rand()*270-107,y=rand()*82-41;return path('M'+x+' '+y+'l'+(2+rand()*3)+' -1 -1 2 -3 1Z',['#fffedf','#faf4a0','#193e43','#a7ffff'][i%4],'opacity="'+(.14+rand()*.5)+'"')})+
 line('M-124 -3Q-33 -7 5 -15T94 -17','#f7ffe2',1.6,'opacity=".58"')+
 path('M92 -30Q125 -52 172 -10L170 23L107 32Q82 11 92 -30',url('blush'))+
 line('M94 -21 Q82 9 101 26 M100 -16Q94 5 108 20','#733d26',1.6)+
 line('M92 -18Q86 12 104 25M101 -15Q96 2 109 18','#ffd885',1.25)+
 path('M146 -7L162 -8L171 -1L150 7L134 4Z','#dca164')+
 line('M166 -4 Q147 3 136 2L132 -1','#602724',2.5)+
 line('M163 0 Q151 5 140 5','#ffe3b4',1.4)+'</g>'+
 dot(122,-10,14.8,'#182f31')+dot(122,-10,12.6,url('iris'))+dot(122,-10,8.6,'#051b26')+dot(125,-13,3.1,'#fff')+dot(118,-7,1.35,'#8bd4e7')+dot(144,-9,1.8,'#503e30')+
 path('M50 36L-5 65L29 36Z','#bdac76','stroke="#545841" stroke-width="1.5"')+line('M46 37L-4 64','#faf0bb',1.85);
const pec=path('M0 0Q-22 -11 -57 3Q-55 22 -42 26Q-12 18 0 0',url('fin'),'fill-opacity=".72" stroke="#694b31" stroke-width="1.2"')+
 times(9,i=>line('M0 0 Q-22 '+(i*1.8-6)+' '+(-56+i*1.7)+' '+(4+i*2.6),'#75572c',1,'opacity=".77"'));
const oval='M-91 0C-91 -52 91 -52 91 0S-91 52 -91 0Z';
const dummy='M-104 -4 Q-46 -65 41 -23 L78 -6L109 -26L105 0L109 26L78 7L42 23Q-45 62 -104 4Z';
function model(shape,red){
 let d=shape?oval:dummy;
 return line('M0 -300V-39','#eaf9eb',4)+line('M0 -300V-39','#547778',2)+
 '<rect x="-6" y="-45" width="12" height="15" rx="5" fill="#456265"/>'+
 path(d,url('model'),'stroke="#446468" stroke-width="1.85"')+
 (red?path(shape?'M-89 8Q-9 20 89 8C70 49 -72 49 -89 8Z':'M-103 4 Q-47 23 74 9L42 23Q-45 62 -103 4',url('paint')):'')+
 (shape?'':dot(-69,-6,9,'#f5edc9')+dot(-69,-6,6.7,'#283c3e')+dot(-67,-8,2,'white')+line('M-49 -18Q-43 -5 -48 8','#69868a',1.3))+
 line('M-55 -24Q-19 -37 15 -27','#fcfff4',3,'opacity=".6"');
}
const label=(x,y,txt,length)=>group('translate('+x+' '+y+')',
 '<text y="-9" fill="#174d4b" text-anchor="middle" font-size="23" font-weight="650" stroke="#e2f6ed" stroke-width="3.4" paint-order="stroke">'+txt+'</text>'+
 line('M0 3v'+length,'#235b58',1.5)+dot(0,length+3,5,'#fbffee')+dot(0,length+3,3.2,'#215448'));
const smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
const defs='<defs>'+waterGrad+colorGrad+'<clipPath id="ffskin">'+path(body,'white')+'</clipPath><g id="pond">'+water+'</g><g id="ffish">'+anatomy+'</g><g id="pec">'+pec+'</g><g id="ftail">'+tail+'</g></defs><use href="#pond"/>';
const fish={
 id:'fish',title:'イトヨの攻撃行動',question:'模型の形と腹の色、どちらがオスの反応を引き起こすだろう？',
 controls:[{key:'shape',label:'模型の形',options:['魚型','楕円形'],value:0},{key:'red',label:'腹部の色',options:['赤色','灰色'],value:0}],
 actions:['模型を近づける'],
 note:'特定の行動を引き起こす手がかりを「かぎ刺激（信号刺激）」、それに続く、種に特徴的な一連の動作を「固定的動作パターン」という。古典的な説明では、繁殖期のオスが縄張りで示す攻撃行動のかぎ刺激を、相手の腹部の赤色と考えた。ただし、模型に噛みつく理由には、餌と見間違えた可能性もある。',
 ask:'腹の色が反応に影響するかを調べるには、どの模型を比べるとよい？',
 answer:'形を魚型にそろえ、赤い腹と灰色の腹で反応を比べる。楕円形でも同じ比較を行うと、形を変えても同じ傾向がみられるか確かめられる。',
 init(s){s.start=-10},change(s){s.start=-10},act(s){s.start=s.t},
 background:defs,
 frame(s){
  const t=s.t, u=t-s.start, red=s.red===0;
  const show=smooth(u/1.1)*(1-smooth((u-3.6)/1.2)), rush=red?smooth((u-1.05)/.74)*(1-smooth((u-3.2)/1.34)):0;
  const bite=rush*Math.max(0,Math.sin((u-1.79)*6.7)), w=Math.sin(3*t),z=Math.sin(t*2.1);
  const mx=617-64*show+4*bite, my=219+Math.sin(1.4*t)*2;
  const x=234+7*z*(1-rush)+(s.shape?72:57)*rush-13*bite,y=219+5*w*(1-rush)+9*rush;
  const flick=Math.sin(5*t+6*rush*u);
  const fish=group('translate('+x+' '+y+')rotate('+(w*1.2+3*rush-4*bite)+')',
    group('translate(-110 0)scale('+(1+.13*flick)+' 1)rotate('+(flick*5)+')','<use href="#ftail"/>')+
    '<use href="#ffish"/>'+group('translate(83 6)rotate('+(flick*12)+')scale('+(1+flick*.13)+' 1)','<use href="#pec"/>'));
  const bubbles=times(13,i=>{const x=[77,365,713,485][i%4]+24*Math.sin(i*80+t*.81),y=388-((i*59+t*(10+i))%396),r=2+i%5;return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#ecffff" fill-opacity=".14" stroke="#f4fffa" stroke-opacity=".7" stroke-width="1.4"/>'+dot(x+r*.24,y-r*.38,r*.24,'white')});
  return bubbles+group('translate('+mx+' '+my+')rotate('+(-4*bite)+')',model(s.shape,red))+fish+
   label(x-11,108,'イトヨのオス',y-108-56)+label(mx+45,108,'模型',my-108-41)+
   (rush>.9?group('translate('+(mx-(s.shape?81:94))+' '+(my+10)+')',line('M-7 -17l-9 -13M4 -14l2 -12M-7 14l-10 13','#fffbcd',3.4),'opacity="'+(1-bite)+'"'):'');
 },
 result(s){
  const u=s.t-s.start;
  return s.start<0?'繁殖期のオスが縄張りを守っている。条件を変えて、古典的な模型実験を試そう。':
   u<1.1?'模型がオスの縄張りに入っていく。':
   !s.red?(u<1.79?'オスが模型に向かって泳ぎ出した。':'腹部が赤い'+(s.shape?'楕円形':'魚型')+'の模型に、オスが近づいて噛みついた。'):
   '腹部が灰色の'+(s.shape?'楕円形':'魚型')+'の模型に、オスは噛みつかなかった。';
 }
};
register(fish);
})();
// Herring gull. Stimulus comparisons are qualitative, not trial counts from a study.
(() => {
  const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const gradient=(name,a,b,c)=>`<linearGradient id="gg-${name}" x1=".5" x2=".5" y2="1"><stop stop-color="${a}"/><stop offset=".58" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
  const path=(d,c='none',s='none',w=1,o=1)=>`<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}" opacity="${o}"/>`;
  const disk=(x,y,r,c,o=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${o}"/>`;
  const gp=(x,y,a,content,o=1)=>`<g transform="translate(${x} ${y}) rotate(${a})" opacity="${o}">${content}</g>`;
  const pal=(colors,r)=>colors[Math.floor(colors.length*r)];
  const coast=()=>{
    let seed=17;
    const rand=()=> (seed=seed*16807%2147483647)/2147483647;
    const defs='<defs>'+
      gradient('sky','#87c1d5','#c8e5e5','#fff2cd')+
      gradient('sea','#90bfc8','#62a5b1','#488899')+
      gradient('back','#7d99a7','#bac7cb','#a3b1b6')+
      gradient('white','#fffffc','#f9f9f2','#bfced1')+
      gradient('bill','#ffdf58','#ffbc20','#f4a426')+
      gradient('chin','#eda425','#ffcf36','#f8b126')+
      gradient('down','#f5db9e','#ddbb78','#ae884e')+
      gradient('body','#e4cb92','#bd995c','#856134')+
      gradient('beak','#625043','#382f29','#211e1d')+
      gradient('grass','#aeb065','#7e9147','#576d46')+
      '</defs>';
    const sky='<rect width="800" height="235" fill="url(#gg-sky)"/>'+
      path('M-50 113 Q24 101 52 106 Q85 76 123 93 Q154 74 190 109 Q214 106 229 115 L319 123 Q129 123 -50 136Z','#fffefa','none',0,.69)+
      path('M316 147 Q354 133 383 139 Q429 119 446 134 Q461 126 493 143 L534 151Z','#fffefa','none',0,.63)+
      path('M-50 195 L32 178 63 181 95 168 144 175 178 173 224 190 256 188 302 209 345 220 -15 224Z','#9eb9b7')+
      path('M-10 151 L28 167 49 165 101 190 128 196 156 196 199 224 -20 232Z','#699290')+
      path('M231 81 Q244 78 257 86 Q266 75 286 76 Q273 78 257 91 Q246 84 231 81 M183 55 Q195 54 204 60 Q214 53 224 55 Q212 58 204 64 Q192 57 183 55 M280 108 Q291 104 299 110 Q308 103 322 107 Q310 106 299 113 Q290 108 280 108','#456677','none',0,.8);
    const water='<rect width="800" y="222" height="218" fill="url(#gg-sea)"/>'+
      many(26,i=>path('M'+Math.round(rand()*570-60)+' '+Math.round(226+rand()*104)+' l'+Math.round(10+rand()*64)+' -1','none',i%3?'#f3faf4':'#41818e',1+rand()*2,.55))+
      path('M-10 299 L37 285 101 310 203 313 372 361 510 328 674 283 821 284 814 440 -10 440Z','#899975')+
      path('M-10 324 L59 342 148 327 241 350 348 325 456 346 564 336 799 310 818 440 -10 440Z','#b3a477')+
      path('M26 409 Q125 285 362 338 Q454 344 552 411Z','#7e673e');
    const reeds=(x,y,sz,ang)=>gp(x,y,ang,`<g transform="scale(${sz})">`+
      path('M-12 29 Q-15 -16 -75 -86 Q-32 -59 -7 -21 Q-27 -109 -54 -133 Q-11 -107 5 -24 Q15 -76 -2 -141 Q26 -111 17 -22 Q48 -76 65 -86 Q27 -36 22 34Z','url(#gg-grass)')+
      path('M6 17 Q-6 -64 -32 -99 M-6 18 Q-19 -34 -55 -63 M12 -7 Q14 -102 9 -100','none','#f3d685',3,.76)+'</g>');
    const rear=reeds(52,341,.85,-9)+reeds(411,358,.53,30)+reeds(621,349,.85,42);
    const nest=path('M-8 412 Q102 352 153 386 T278 393 Q354 363 494 391 L582 440 -8 440Z','#97713f')+
      many(37,i=>{
        const x=Math.round(-42+rand()*575),y=Math.round(370+rand()*57+29*Math.sin(x/129));
        return gp(x,y,rand()*40-20,path('M-66 -10 Q7 3 66 -3 L56 1 Q6 7 -66 -10',pal(['#d1a95e','#ebd092','#ad8a52','#73522e','#91713e','#ddbc7c'],rand())));
      })+
      reeds(-23,453,1.21,29)+reeds(459,460,.75,35)+reeds(107,458,.6,-37);
    return {bg:defs+sky+water+rear, nest};
  };
  const scenery=coast();

  function parent(s,angle) {
    const cheek=path('M-99 -16 C-93 -86 -42 -127 27 -117 C115 -108 149 -60 170 15 Q191 63 241 103 L217 385 Q49 300 54 213 C60 163 39 145 20 137 C-41 126 -78 103 -95 53 L-111 16Z','url(#gg-white)','#a6b7b5',1.4)+
      path('M-87 62 Q-31 102 4 92 L-6 100 Q13 103 40 100 L31 106 Q64 111 106 100 Q72 117 65 124 L90 118 Q67 131 85 151 L70 144 Q96 181 100 193 Q66 169 54 159 C20 121 -42 145 -87 62','#b9cad1','none',1,.41)+
      path('M28 14 Q62 20 86 0 M45 27 Q73 27 107 1 M51 45 Q93 39 110 24 M-57 63 Q-24 82 2 79 M-55 75 Q-36 87 -11 92 M109 85 Q143 74 153 46','none','#acc2c5',2,.53)+
      path('M-104 -18 Q-67 -42 -35 -35 Q-12 -29 -3 -24 Q-46 -32 -101 1Z','#bbc9cf','none',0,.78)+
      path('M-87 -26 Q-40 -53 -2 -28 Q-47 -46 -87 -20Z','#e3e9e7');
    const eye=disk(-53,-15,16.6,'#c76832')+disk(-53,-15,14.2,'#443529')+
      disk(-53,-15,12.3,'#e5c878')+disk(-54,-14,9.8,'#f4e1a4')+disk(-56,-13.2,7.1,'#1d2b31')+
      disk(-59,-17,2.6,'white')+disk(-52,-11,1.1,'#e7eae7')+
      path('M-77 -22 Q-59 -38 -29 -24 Q-59 -33 -77 -17','#69767a');
    const beak=path('M-242 21 Q-228 51 -210 49 L-104 34 L-70 18 Q-101 10 -151 14Z','url(#gg-chin)','#a2682f',1.3)+
      (!s.spot?path('M-233 26 Q-218 21 -207 25 Q-196 26 -196 45 Q-224 59 -233 26Z','#e33e26')+
        path('M-221 30 Q-210 26 -206 32','none','#ff8066',3):'')+
      path('M-75 18 Q-99 18 -102 -6 C-121 0 -172 -5 -205 -1 Q-252 2 -251 42 Q-242 27 -215 24 L-104 21Z','url(#gg-bill)','#a86927',1.3)+
      path('M-250 40 Q-237 19 -220 19 L-103 18 L-74 17 L-108 23 L-218 25 Q-241 29 -250 40','#92512b')+
      path('M-234 12 Q-222 2 -193 3 L-115 1 Q-134 6 -165 6 L-208 7Z','#fff29b')+
      path('M-166 13 Q-138 2 -129 10 Q-139 14 -166 13','#985f23')+
      path('M-151 11 L-132 10','none','#704b2e',2);
    return gp(590,102,angle,cheek+eye+beak);
  }
  const markings=[
    [-40,-41,1.1,10],[-22,-48,.67,-12],[6,-47,.95,10],[22,-34,.53,39],
    [-39,-20,.6,22],[-20,-26,.71,-40],[-48,10,.8,-15],[-34,17,.5,-25],
    [-14,13,.53,30],[11,16,.48,0],[-20,31,.37,32],[29,-27,.46,-12],[-53,-8,.4,-23]
  ].map(([x,y,k,a])=>gp(x,y,a,`<g transform="scale(${k})">`+
    path('M-12 3 L-6 -3 L-9 -5 Q-3 -7 6 -4 L5 -2 L12 2 L7 3 L10 6 L2 5 L2 8 L-3 5Z','#493522')+
    path('M-17 1 L-12 -4 L-11 0 M14 4 L20 5 L15 8','#6c4c2f')+'</g>',.88)).join('');
  const fluff=many(30,i=>{
    const x=Math.round(247+Math.sin(i*416)*56-i*2.4);
    const y=Math.round(339+Math.sin(i*1264)*19);
    return gp(x,y,i%5*2-35,path('M-6 1 Q1 -2 13 0 Q-4 1 -6 1Z',i%4?'#fdf1bf':'#a2835b'),.55);
  });
  const chickHead=path('M-59 19 L-63 11 L-61 4 L-66 1 L-61 -10 L-65 -9 L-57 -24 L-62 -25 L-48 -37 L-51 -39 Q-48 -47 -34 -50 L-36 -55 L-22 -54 L-21 -58 L-9 -56 L-9 -61 L1 -57 L15 -57 L12 -54 Q26 -54 35 -44 L34 -47 Q50 -40 55 -23 L56 -26 Q63 -7 53 15 C41 36 12 48 -11 47 L-7 49 L-22 46 L-20 48 L-32 43 L-31 45 Q-52 42 -59 19Z','url(#gg-down)')+
    path('M-26 18 L-21 23 Q-11 18 4 21 L1 24 Q25 19 41 9 L49 20 Q30 50 10 51 L13 48 Q2 54 -23 52 L-18 49 L-39 45 L-30 46 L-39 43 Q-27 44 -15 38 L-24 37 L-14 34Z','#fae7bc','none',1,.62)+
    markings+
    path('M-3 -16 Q15 -34 38 -10 L32 -6 L42 -5 L23 1 L21 6 Q6 7 -5 1 L-3 -3 L-18 -7 L0 -9Z','#63462d')+
    disk(15,-10,14.2,'#987140')+disk(15,-10,12.3,'#201d1b')+disk(16,-12,10,'#352921')+disk(17,-10,8.8,'#171e20')+
    disk(21,-15,3,'#fff')+disk(15,-12,1,'#ffffed')+
    path('M41 4 Q58 26 75 14 L100 3 L68 -2Z','#47392f')+
    path('M40 4 L51 -13 C71 -10 110 -18 107 0 Q93 1 81 4 L39 8Z','url(#gg-beak)')+
    path('M78 -11 Q103 -14 107 0 Q98 0 92 2 Q88 -9 78 -11','#bf8a70')+
    path('M40 8 Q63 11 96 1','none','#cc9868',2)+
    path('M59 -6 Q64 -10 74 -6 Q66 -4 59 -6','#191b18');

  const wing=path('M66 373 Q108 326 149 325 Q215 314 245 365 Q218 399 124 400 L132 393 L100 399 L106 392 L76 396 L81 390 L53 388 L71 380Z','url(#gg-body)')+
    path('M82 374 L109 356 L108 362 Q129 348 141 352 L129 354 L139 359 L117 362 L111 370 L98 368 L90 374 M155 342 L166 333 L187 337 L181 340 L194 345 L174 344 L164 349 L165 344Z M146 363 L172 350 L163 358 L193 355 L182 364 L169 364 L162 370Z M204 363 L213 355 L227 363 L218 365 L209 368Z M129 384 L141 377 L155 379 L146 384Z','#644726')+
    path('M70 383 Q96 381 117 371 M91 387 Q122 383 142 368 M146 388 Q169 384 185 375 M170 390 Q188 387 197 377','none','#e3c58e',3,.85);
  function chick(x,y,a) {
    return path(`M41 391 C74 336 115 314 178 310 Q${x-54} ${y+24} ${x-55} ${y-10} L${x+53} ${y} Q${x+37} ${y+46} ${x+33} 362 C303 426 250 429 201 431Z`,'url(#gg-down)')+
      path(`M${x+44} ${y+8} Q${x+27} ${y+40} ${x-24} ${y+43} Q${x-13} 365 225 378 Q217 385 203 406 Q${x+38} 431 ${x+30} 345Z`,'#f6dfb1','none',0,.79)+
      fluff+wing+gp(x,y,a,chickHead);
  }
  const ease=t=>.5-.5*Math.cos(Math.PI*Math.max(0,Math.min(1,t)));
  register({
    id:'gull',title:'セグロカモメのヒナの餌ねだり',
    question:'親のくちばしに赤い斑点があると、ヒナの反応はどう変わる？',
    controls:[{key:'spot',label:'下くちばしの赤い斑点',options:['あり','なし'],value:0}],
    actions:['親鳥の模型を見せる'],
    note:'セグロカモメのヒナは、親の下くちばしの先にある赤い斑点をかぎ刺激として、くちばしをつついて餌をねだる。親はこれに応じて餌を吐き戻すことがある。斑点の有無で反応の起こりやすさが変わり、斑点がなくてもつつくことがある。',
    ask:'赤い斑点の効果だけを調べるには、２つの模型で何をそろえればよいだろう？',
    answer:'くちばしの形、大きさ、地の色や動かし方、ヒナとの距離、見せる時間をそろえ、斑点の有無だけを変える。見せる順番も入れ替え、複数のヒナでつつく回数を比べる。',
    init(s){s.start=null;},
    change(s){s.start=null;},
    act(s){s.start=s.t;},
    frame(s){
      const t=s.start===null?-1:s.t-s.start;
      const dip=ease(t/.7)*(1-ease((t-3.5)/.75));
      const p=(s.spot?[2.2]:[1.05,1.7,2.35,3.04]).reduce((sum,k)=>sum+ease((t-k+.24)/.24)*(1-ease((t-k)/.25)),0);
      const breathe=Math.sin(s.t*2.4)*(1-p);
      return scenery.bg+
        path('M646 0 Q734 53 816 57 L825 448 572 448 Q577 397 594 319 Q612 212 582 147Z','url(#gg-white)')+
        parent(s,-17-8*dip)+
        path('M812 79 Q711 85 723 211 C734 297 679 368 688 444 L813 448Z','url(#gg-back)')+
        path('M793 127 Q726 165 752 252 Q778 183 801 172 M801 197 Q755 257 746 317 Q772 285 803 272 M792 288 Q748 343 746 395','none','#d0dce0',2,.7)+
        chick(263+14*dip+37*p,292-9*dip-.5*p+breathe,-10-7*dip-9*p+breathe*.8)+scenery.nest;
    },
    result(s){
      if(s.start===null)return '模型を見せて、ヒナがどこをつつくか観察しよう。';
      if(s.t-s.start<1)return '親鳥の模型がくちばしをヒナに近づける。';
      if(s.spot&&s.t-s.start<2.2)return 'ヒナがくちばしを見上げている。';
      return s.spot?'赤い斑点がないと、つつく回数が少ない。':'ヒナが下くちばしの赤い斑点を繰り返しつつく。';
    }
  });
})();
// Orientation. Distances and times illustrate the pattern of the response.
(() => {
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join(''),
  grad=(name,colours,dir='x2="0" y2="1"')=>'<linearGradient id="'+name+'" '+dir+'>'+colours.split(' ').map((c,i,a)=>'<stop offset="'+i/(a.length-1)+'" stop-color="#'+c.slice(0,6)+'" stop-opacity="'+(c.length>6?Number(c.slice(6)):1)+'"/>').join('')+'</linearGradient>',
  path=(d,c,w=0,line='none',opts='')=>'<path d="'+d+'" fill="'+c+'" stroke-width="'+w+'" stroke="'+line+'" stroke-linecap="round" stroke-linejoin="round" '+opts+'/>',
  ln=(d,c,w=2,opts='')=>path(d,'none',w,c,opts),
  dot=(x,y,r,c,ry=r,opts='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+ry+'" fill="'+c+'" '+opts+'/>',
  grp=(transform,body,opts='')=>'<g transform="'+transform+'" '+opts+'>'+body+'</g>',
  tr=(x,y,s=1,ang=0)=>'translate('+x+' '+y+') rotate('+ang+') scale('+s+')',
  txt=(x,y,label,fill='#214b46',size=24)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+size+'" font-weight="700" fill="'+fill+'">'+label+'</text>',
  sym=f=>[1,-1].map(k=>grp('scale(1 '+k+')',f(k))).join(''),
  url=k=>'url(#'+k+')',
  ease=t=>(t=Math.max(0,Math.min(1,t)),t*t*(3-2*t)), {sin,cos,PI}=Math,
  rand=n=>{const x=sin(n*137.53)*4171;return x-Math.floor(x)};

const mothDefs=grad('moth-wing','fffcf0 f4ecdf ebdccb fefff3 c3ac8b','x1="1" y1="0" x2=".45" y2="1"')+
  grad('moth-fur','a88c69 e3d5b8 fffcf0 f6ede0 c5a987')+
  grad('moth-leaf','7ba569 366947','x1="0" y1="0" x2="1" y2=".3"')+
  '<g id="mulberry">'+path('M0 0 Q31-56 68-46 L63-40 L89-46 85-41 111-43 107-37 137-37 130-31 Q152-33 190-6 Q155 2 129 22 L130 15 106 33 106 26 79 36 79 30 55 40 57 34 Q26 39 0 0Z',url('moth-leaf'),1,'#638454')+
  ln('M-35 3 Q64-5 173-6 M17 0Q44-10 56-36 M51-2 Q74-21 97-34 M94-4Q116-19 126-30 M17 0 Q36 17 65 27 M61-3Q73 10 101 20 M100-4Q111 5 131 10','#c8d691',2,'opacity=".67"')+
  path('M0 0 Q60-5 184-6 Q112 45 27 30Z','#234536',0,'none','opacity=".15"')+'</g>';
// Reuse the illustrated parts. Only their positions change as the moth walks.
const wing=grp('',
    path('M10 9 Q-15 58-60 58 C-87 44-63 22-27 10 L-5 0Z','#ede0ce',1.6,'#887d65')+
    ln('M-57 17Q-47 41-56 51 M-47 14Q-34 28-37 50','#bdae94',1.4)+
    path('M19 10 C9 20 1 64-26 84 Q-33 89-42 87 L-44 83 Q-49 82 -52 83 L-53 78 -58 78 -58 74 -63 72 -62 68 -67 64 Q-63 29-17 10Z',url('moth-wing'),1.6,'#776348')+
    ln('M-1 35 Q-23 28 -23 20 M-5 40 Q-29 34 -28 22 M-24 79 Q-21 63 -39 58 T-51 34 M-27 79 Q-25 66 -41 62 T-56 37','#9a805e',2.5,'opacity=".61"')+
    ln('M12 16 L-41 85 M-7 22 L-51 80 M-10 17L-57 71 M-27 31L-62 64 M-36 31L-58 48 M-10 45L-8 56 M-15 16L-45 39','#8c7552',1.15,'opacity=".53"')+
    path('M-15 53 Q-26 52-23 41 Q-21 50-15 48Z','#92795d')+
    rep(26,i=>dot(-9-rand(i)*37,29+rand(i+32)*32,.8,'#9d8161',1.15,'opacity=".43"')),
    'id="silkworm-wing"');
const legs=grp('',ln('M15 9L28 30 43 36 52 40 M-3 9L-10 35 4 51 13 55 M-10 14L-27 32-45 40-55 40','#765637',5)+ln('M15 9L28 30 43 36 M-3 9L-10 35 4 51 M-10 14L-27 32-45 40','#ddc7a6',2.7),'id="silkworm-legs"');
const abdomen=grp('',
      dot(-20,0,40,url('moth-fur'),16,'stroke="#a28967" stroke-width="2"')+
      rep(4,i=>ln('M'+(-45+i*8)+' -13 q-10 13 0 26','#ac956d',2)),'id="silkworm-abdomen"');
function mothHead(female){
  return dot(9,0,25,url('moth-fur'),18)+dot(29,0,14,url('moth-fur'),13)+
    sym(()=>dot(32,11,6,'#453428',5)+dot(34,9,1.7,'white')+
    ln('M34 6Q52 13 64 38','#5b4330',2.6)+
    rep(15,i=>{const t=i/15,w=(female?4:9)*sin(t*PI);return ln('M'+(39+24*t*t+17*t*(1-t))+' '+(9+27*t)+' l'+w+' 0 m-'+w+' 0 l-'+w+' '+w,'#8c6942',1.6)}))+
    rep(40,i=>ln('M'+(22-rand(i)*30)+' '+(-13+26*rand(i*2))+' l-6 '+(-3+6*rand(i*3)),'#fffdf1',1.6,'opacity=".77"'));
}

const mulberry=(x,y,s,r)=>'<use href="#mulberry" transform="'+tr(x,y,s,r)+'"/>';
const mothScene='<defs>'+mothDefs+wing+legs+abdomen+
 grp('',mothHead(false),'id="silkworm-male"')+grp('',mothHead(true),'id="silkworm-female"')+
 grad('moth-bed','edf1d5 d8e5bf b8cd99')+'</defs>'+
 '<rect width="800" height="440" fill="url(#moth-bed)"/>'+
 rep(100,i=>dot(rand(i)*800,rand(i+124)*440,rand(i+72)*4,i%2?'#fffce6':'#5a8c50',1.1,'opacity=".33"'))+
 mulberry(850,72,1.3,186)+mulberry(644,-78,1.2,132)+mulberry(847,385,1.5,149)+
 mulberry(-42,88,1.3,-23)+mulberry(-20,404,1.25,9)+mulberry(-34,477,1.1,-53)+
 mulberry(474,510,1,-45)+mulberry(782,510,1.23,-142)+
 ln('M173 44H285 M190 32L173 44 190 56','#35614a',4)+txt(314,52,'風');
function showMoth(x,y,r,male,active,t){
  const wave=active?10*sin(35*t):1.9*sin(3*t);
  return grp(tr(x,y,1.08,r),dot(-10,5,65,'#333915',35,'opacity=".14"')+
    sym(k=>'<use href="#silkworm-legs" transform="rotate('+(active?wave*k:0)+')"/>')+
    '<use href="#silkworm-abdomen" transform="scale('+(male?'1 1':'1.1 1.32')+')"/>'+
    sym(()=>'<use href="#silkworm-wing" transform="rotate('+wave+')"/>')+
    '<use href="#silkworm-'+(male?'male':'female')+'"/>');
}
function mothPos(t,mode){
  if(!mode||t<=0)return [119,217];
  // Each fresh odour pulse restarts the straight segment.
  const u=mode===2?Math.min(6,t)%2:t;
  if(mode===2&&t>=6)return [518,217];
  const x=119+(mode===2?133*Math.floor(t/2):0);
  if(u<1)return [x+88*u,217];
  if(u<5){
    const a=u-1;
    return [x+88+45*a,217-(mode===2&&Math.floor(t/2)%2?-1:1)*(18+11*a)*sin(PI*a)**3];
  }
  const r=(u-5)*1.7;
  return [387+36*sin(r),217-36*(1-cos(r))];
}
const restart=s=>s.begin=s.t;
register({
 background:mothScene,
 id:'moth',title:'カイコガのオスの定位行動',
 question:'性フェロモンの刺激が途切れると、歩き方はどう変わる？',
 controls:[{key:'puff',label:'性フェロモンの刺激',options:['なし','1回','繰り返し'],value:1}],
 actions:['初めから観察する'],
 init:restart, change:restart, act:restart,
 frame(s){
   const t=s.t-s.begin-1.55, m=s.puff, done=m===2&&t>=6, [x,y]=mothPos(t,m), [x0,y0]=mothPos(t-.092,m);
   const angle=done?0:Math.atan2(y-y0,x-x0)*180/PI;
   const dots=m?rep(m===1?1:3,i=>{
     const dt=t-2*i;
     const tx=mothPos(i*2,m)[0]+60;
     const pos=613-(613-tx)*Math.min(1.45,1+dt/(1.55-.35*i));
     if(pos>640||dt>.32)return '';
     return grp(tr(pos,217),rep(26,j=>dot((rand(j)-.5)*53,(rand(j+21)-.5)*69+9*sin(j+dt*7),2+rand(j)*4,'#ab425d',3.6)),'opacity="'+(1-ease(dt/.32))+'"')
   }):'';
   const end=Math.min(t,m===1?5+2*PI/1.7:6);
   const track=m>0&&t>0?ln('M119 217'+rep(Math.floor(end*24),i=>' L'+mothPos(i/24,m).map(v=>v.toFixed(1)).join(' '))+' L'+mothPos(end,m).join(' '),'#236853',4,'stroke-dasharray="5 8"'):'';
   return track+dots+showMoth(689,217,0,false,false,s.t)+showMoth(x,y,angle,true,m&&t>=0&&!done,s.t)+
     txt(687,343,'メス')+txt(x,Math.max(343,y+116),'オス')+
     (m?dot(246,415,6,'#ab425d')+txt(354,423,'性フェロモン'):'');
 },
 result(s){
   const t=s.t-s.begin-1.55;
   if(!s.puff)return '触角に性フェロモンが届かず、メスを探す歩行は始まらない。';
   if(t<0)return 'メスの性フェロモンが風に乗って、オスの触角に届く。';
   if(s.puff===2&&t>=6)return '刺激を受けるたびに風上への直進を繰り返し、メスに近づいた。';
   if((s.puff===1?t:t%2)<1)return '触角が性フェロモンを受け取り、オスが風上へ向かって直進する。';
   if(s.puff===1&&t>=5)return '刺激が戻らないと、オスは回転しながら探索を続ける。';
   return '刺激が途切れ、左右に向きを変えてジグザグに歩く。';
 },
 note:'メスの性フェロモン（ボンビコール）が、オスの探索行動を引き起こすかぎ刺激になる。オスは歩きながらにおいを探し、再び刺激を受けると直進に戻る。図では、においの届き方と歩行経路を単純化した。',
 ask:'オスが風の吹く向きと逆に歩くのはなぜだろう？',
 answer:'風が性フェロモンを運ぶため、においを出すメスは風上にいる可能性が高いから。'
});

const dish='<defs>'+grad('pond-bottom','dcebe1 cce5e0 accfcf')+
 grad('glass-rim','f5fff8 b0d7d9 e5f2ed 75b2b8')+
 grad('light-ray','fff7b4.95 fff7b4.48 ffffea0','x2="1" y2="0"')+
 grad('flatworm','6e482e ae7446 84532f 572d1a','x2=".15" y2="1"')+
 '<clipPath id="dish"><rect x="65" y="57" width="670" height="326" rx="68"/></clipPath></defs>'+
 '<rect width="800" height="440" fill="#dce9e4"/>'+
 '<rect x="51" y="54" width="698" height="354" rx="83" fill="#b2cdca"/>'+
 '<rect x="51" y="43" width="698" height="354" rx="83" fill="url(#glass-rim)" stroke="#719b9d" stroke-width="2"/>'+
 '<rect x="58" y="50" width="684" height="340" rx="76" fill="none" stroke="#fff" stroke-width="3"/>'+
 '<rect x="65" y="57" width="670" height="326" rx="68" fill="url(#pond-bottom)" stroke="#81adb4" stroke-width="2"/>'+
 '<g clip-path="url(#dish)">'+
 rep(18,i=>ln('M'+(80+i*38)+' 57v320 M65 '+(75+i*38)+' h670','#4f939d',1.25,'opacity=".18"'))+
 rep(58,i=>dot(72+rand(i)*660,58+rand(i+41)*320,1+rand(i+35)*3,'white',2.2,'opacity=".6"'))+
 rep(13,i=>dot(120+rand(i+16)*565,(i%2?354:87)+rand(i+25)*14,2+rand(i+35)*8,'none',2+rand(i+35)*8,'stroke="#fff" stroke-width="2" opacity=".52"'))+
 '</g>';
const sideLamp=grp(tr(0,220),
  '<rect x="0" y="-32" width="33" height="64" rx="8" fill="#325453"/>'+
  path('M22-34L51-51 51 51 22 34Z','#466c69')+
  '<rect x="47" y="-54" width="13" height="108" rx="6" fill="#fff4a0" stroke="#b38e35" stroke-width="2"/>'+
  path('M60-45L630-192 630 192 60 45Z',url('light-ray'))+
  rep(3,i=>grp(tr(113,(i-1)*42),ln('M0 0H70 M60-7L70 0 60 7','#a18027',3))));
function wormAt(t,dir){
  const head=Math.min(300,t*57), swing=sin(5*t)*6;
  const sample=u=>{
    const d=head-u, nudge=swing*Math.max(0,1-u/68)**2;
    if(!dir){
      const phi=Math.max(0,d)/88;
      return d<0?[400+nudge,211-d]:[400+88*(1-cos(phi))+nudge*cos(phi),211-88*sin(phi)+nudge*sin(phi)];
    }
    if(d<0)return [400+nudge,211-d];
    const a=Math.min(PI/2,d/72), r=Math.max(0,d-36*PI);
    return [400+dir*(72*(1-cos(a))+r)+nudge*cos(a),211-72*sin(a)+42*sin(r/111)**2+dir*nudge*sin(a)];
  };
  const radius=u=>u<35?25:23*Math.pow(Math.max(0,1-((u-35)/116)**2),.8);
  function pt(u,lateral=0){
    const [x,y]=sample(u),[x1,y1]=sample(u+1);
    const mag=Math.hypot(x1-x,y1-y)||1;
    return [(x+lateral*(y1-y)/mag).toFixed(1),(y+lateral*(x-x1)/mag).toFixed(1)].join(' ');
  }
  // Rounded triangular head with a pair of lateral auricles.
  const outline='M'+pt(-16)+' Q'+pt(-16,11)+' '+pt(-4,20)+' Q'+pt(8,38)+' '+pt(18,35)+' Q'+pt(24,24)+' '+pt(35,23)+
    rep(29,i=>{const u=39+4*i;return ' L'+pt(u,radius(u))})+rep(29,i=>{const u=147-4*i;return ' L'+pt(u,-radius(u))})+
    ' Q'+pt(24,-24)+' '+pt(18,-35)+' Q'+pt(8,-38)+' '+pt(-4,-20)+' Q'+pt(-16,-11)+' '+pt(-16)+'Z';
  const branched=rep(12,i=>{
    const u=i*9+21;
    return ln('M'+pt(u-5,radius(u)*.62)+' Q'+pt(u+6,0)+' '+pt(u-6,-radius(u)*.62),'#e7c78d',2.7,'opacity=".28"');
  });
  const [x,y]=sample(4),[x1,y1]=sample(3);
  const eyes=grp(tr(x,y,1,Math.atan2(y1-y,x1-x)*180/PI+90),[-1,1].map(sign=>
    dot(10*sign,6,5.6,'#ffeac5',7.4)+dot(12*sign,4,3.4,'#1e1b16',5)).join(''));
  return path(outline,'#3d7769',0,'none','opacity=".18" transform="translate(0 6)"')+
    path(outline,url('flatworm'),2.2,'#6a4028')+
    ln('M'+pt(20)+rep(18,i=>' L'+pt(25+6*i)),'#f6d393',4,'opacity=".4"')+branched+
    rep(83,i=>{const u=20+119*rand(i+103),[x,y]=pt(u,(rand(i)-.5)*radius(u)*1.7).split(' ');return dot(x,y,rand(i+13)*1.6,i%2?'#562611':'#f5ce8c',1.3,'opacity=".56"')})+eyes;
}
register({
 background:dish,
 id:'planaria',title:'プラナリアの負の光走性',
 question:'光を当てる側を変えると、プラナリアはどちらへ進む？',
 controls:[{key:'lamp',label:'光を当てる側',options:['左','照射なし','右'],value:0}],
 actions:['中央から観察する'],
 init:restart,change:restart,act:restart,
 frame(s){
   const d=1-s.lamp,t=s.t-s.begin;
   return (d?grp(d===1?'':'translate(800 0) scale(-1 1)',sideLamp)+txt(d===1?132:668,118,'光源','#88641a'):'')+
     wormAt(t,d)+txt(400,430,'上から見た水槽','#315c5f',24);
 },
 result(s){
   if(s.lamp===1)return '片側からの光がないため、光に対する移動の向きは定まらない。';
   const d=s.lamp===0?'右':'左';
   if(s.t-s.begin<1.9)return '頭部を左右に振りながら、進む向きを変えている。';
   return '光源から遠ざかる'+d+'側へ'+(s.t-s.begin>5.3?'移動した。':'進んでいる。')+'これが負の光走性だ。';
 },
 note:'刺激に応じて体の向きや移動方向を定める行動を定位（ていい）という。刺激源に近づく移動を正の走性、遠ざかる移動を負の走性という。図では、光を当てる側を選ぶたびに、同じ位置から観察を始める。',
 ask:'なぜ左右の光源を入れ替えて比べるのだろう？',
 answer:'もともと右や左に進みやすいだけかもしれない。光源を反対側に移したとき、移動方向も逆になれば、光の方向に応じた行動だと考えられる。'
});

const lakeDefs=grad('lake-sky','dcefdc 86c6bf 529599 295f6c')+
 grad('reed','a7ca81 3e8061 1e6457')+
 grad('thorax','75866a 3d4730 182b26 0d1718 30291b')+
 grad('elytron','adc49f 557562 2c493e 0f241d')+
 grad('jaw','f3ca75 b07939 5d3b22')+
 grad('eye','252c20 102026 354439 151e18')+
 grad('shell','ffef9c d6a749 a97129')+
 grad('water-ray','fff6b3.92 fffadc.48 ffffff0')+
 '<g id="reed">'+path('M0 0 Q-124-218 1-341 Q-68-212 12-2Z',url('reed'))+
 ln('M6-4 Q-87-214-7-327','#a5c692',1.8,'opacity=".5"')+'</g>';
const reeds=(x,y,s,r)=>'<use href="#reed" transform="'+tr(x,y,s,r)+'"/>';
const lake='<defs>'+lakeDefs+'</defs><rect width="800" height="440" fill="url(#lake-sky)"/>'+
 rep(11,i=>ln('M'+(-170+i*104)+' '+(11+rand(i)*15)+' q49 9 121 -5','#f1ffe6',3,'opacity=".7"'))+
 rep(45,i=>dot(800*rand(i),440*rand(i+66),rand(i+7)*2.2,'#fff9de',1.8,'opacity=".45"'))+
 reeds(140,490,1.06,-15)+reeds(198,460,.7,-29)+reeds(660,478,1.18,21)+reeds(677,470,.84,-7)+
 reeds(85,495,1.18,17)+reeds(708,481,1.06,36)+
 path('M0 383 Q236 453 393 427 T800 371 V440H0Z','#275d57')+
 rep(18,i=>dot(i*49,419+rand(i+55)*31,40+rand(i+6)*30,i%2?'#4e796c':'#658379',20+rand(i+11)*17))+
 reeds(102,465,.52,41)+reeds(693,475,.7,37)+reeds(794,465,.81,-25)+reeds(65,463,.77,-19);
const paddles=
 path('M34 13Q71-11 121 7L104 21 60 31Z',url('jaw'),2.7,'#352719')+
 path('M107 10C127 3 155 19 158 31Q139 23 109 24Z',url('thorax'),2.3,'#43351d')+
 path('M151 27 Q186 34 188 62 Q163 51 151 27Z',url('jaw'),2,'#472f18')+
 rep(13,i=>ln('M'+(150+i*2.8)+' '+(28+i*2.66)+' l'+(-10+6*i/12)+' '+(23*sin(PI*i/14)),'#4c371e',1.5));
const divingBody=
 path('M-96-3 C-91-102 91-102 96-3 Q79 41 0 51Q-79 41-96-3Z',url('elytron'),3,'#1d372a')+
 ln('M-93-6 Q-79-45-58-50 M93-6 Q79-45 58-50','#e8be68',5)+
 ln('M0-74V-37','#264936',2.2)+
 rep(7,i=>ln('M'+(-54+18*i)+' '+(-74+1.1*Math.abs(i-3)**2.25)+'V-19','#c0dfba',1,'opacity=".18"'))+
 path('M-93 1C-83-77 83-77 93 1 Q87 37 0 48Q-87 37-93 1Z',url('shell'),2.6,'#283021')+
 path('M-85 3C-75-72 75-72 85 3 Q74 24 0 31Q-74 24-85 3Z',url('thorax'))+
 path('M-66 9 C-62-43 62-43 66 9 Q60 56 0 51Q-60 56-66 9Z',url('thorax'),3,'#17211a')+
 path('M-55 8 Q-30 14 0 11Q30 14 55 8L41 29 Q19 21 0 23Q-19 21-41 29Z','#f7cc69')+
 ln('M-27-13Q-3-22 12-17','#bbd2b4',4,'opacity=".47"')+
 [1,-1].map(k=>grp('scale('+k+' 1)',
    dot(54,4,18,url('eye'),25,'stroke="#d9ad65" stroke-width="3"')+
    dot(47,-6,6,'#d9e7d2',4,'opacity=".86"')+dot(58,-4,2.4,'white')+
    path('M0 34Q22 19 38 27Q40 54 1 55L10 47 2 45Z',url('jaw'),2.3,'#342718')+
    ln('M28 35L35 48 58 52 68 47','#52351d',5.6)+
    ln('M28 35L35 48 58 52 68 47','#edb765',2.8)+
    path('M47 36L89 46 114 29 120 38 97 61 65 55Z',url('jaw'),2.5,'#453520')+
    ln('M117 34L144 49 143 66 155 74','#392919',4)+
    ln('M114 33L140 45 142 58','#d59841',3)+
    path('M30 35Q68 52 72 73L60 78 25 42Z',url('jaw'),2.5,'#51351e')+
    ln('M69 74L95 70 104 86 115 87 M107 87L112 92','#3e2817',4)+
    ln('M68 72L94 69 102 82','#c88839',3))).join('');
function aquaticBeetle(t){
  return [1,-1].map(k=>grp('scale('+k+' 1) rotate('+(-5+7*sin(t*3))+')',paddles)).join('')+
    divingBody+
    [1,-1].map(k=>grp('scale('+k+' 1) rotate('+(2.5*sin(t*2.7+k))+' 36 21)',
      ln('M36 21Q77 31 97-14 T142-45','#3e2b16',4)+
      ln('M36 21Q77 31 97-14 T142-45','#ffd385',2.3,'stroke-dasharray="8 2"')+
      dot(142,-45,3,'#472f18'))).join('')+
    path('M0-97 L-14-81 H14Z','#f3b438',2.2,'#fffff4');
}
const topLamp=path('M-44-178L-190 138H190L44-178Z',url('water-ray'))+
  '<rect x="-27" y="-217" width="54" height="22" rx="8" fill="#35605a"/>'+
  path('M-27-208L-48-185 H48L27-208Z','#3c5552')+
  '<rect x="-49" y="-188" width="98" height="11" rx="5" fill="#fff5a1" stroke="#b4933d" stroke-width="2"/>'+
  rep(3,i=>grp(tr((i-1)*29,-162),ln('M0 0V39 M-6 31L0 39 6 31','#a17a22',3)));
register({
 background:lake,
 id:'light',title:'水生昆虫の背光反射',
 question:'横から光が差し込むと、ゲンゴロウの仲間の背はどちらを向く？',
 controls:[{key:'angle',label:'光源の位置（左から右）',min:-90,max:90,step:5,value:0,unit:'°'}],
 actions:[],
 init(s){s.tilt=0},
 frame(s,dt){
   s.tilt+=(s.angle-s.tilt)*(1-Math.exp(-dt*4));
   const tilt=s.tilt;
   return (
    rep(12,i=>{const x=(i%2?711:81)+18*sin(s.t+i*4);return dot(x,410-((s.t*16+rand(i+29)*388)%390),3+rand(i)*6,'none',3+rand(i)*6,'stroke="#fff" stroke-width="1.8" opacity=".55"')})+
    grp(tr(400,231,1,s.angle),topLamp)+
    grp(tr(400,231,1,tilt),aquaticBeetle(s.t))+
    '<rect x="18" y="21" width="166" height="45" rx="22" fill="#faffee" opacity=".93"/>'+
    path('M45 33L34 52H56Z','#f3b438',1.3,'#986523')+
    txt(114,52,'背の側')+
    '<rect x="582" y="373" width="200" height="45" rx="22" fill="#174a45" opacity=".9"/>'+
    txt(682,404,'正面から見た姿','#f3fff7'));
 },
 result(s){
   if(Math.abs(s.angle-s.tilt)>2)return '光源を動かすと、背の側が光源を向くように体が傾く。';
   return '光源は'+(s.angle===0?'真上':'真上から'+(s.angle<0?'左':'右')+'に'+Math.abs(s.angle)+'°')+'。背の側が光の来る方向を向いている。';
 },
 note:'ゲンゴロウの仲間などが、背の側を光源に向けて姿勢を保つ反射を背光反射という。自然の水中ではふつう水面側が明るく、上下を知る手がかりになる。図では、光だけを手がかりにした場合を示した。',
 ask:'光源の位置を変えたとき、プラナリアの光走性とは何が違う？',
 answer:'プラナリアでは移動する方向が変わる。背光反射で変わるのは体の姿勢で、光に近づいたり遠ざかったりする必要はない。'
});
})();
// The dance floor is vertical. On the map and on the comb, clockwise is positive.
(() => {
  const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const polar=(d,r)=>[r*Math.sin(d*Math.PI/180),-r*Math.cos(d*Math.PI/180)];
  const paint=(name,colors,radial=false)=>{
    const tag=radial?'radialGradient':'linearGradient';
    return '<'+tag+' id="bd-'+name+'" '+(radial?'cx=".37" cy=".32" r=".68"':'x2=".85" y2=".65"')+'>'+
      colors.split(' ').map((c,i,a)=>'<stop offset="'+(i/(a.length-1))+'" stop-color="#'+c+'"/>').join('')+
      '</'+tag+'>';
  };
  // Working bee in dorsal view. The moving abdomen, six legs and folded wings
  // rotate independently of the head as she follows the centre of the runway.
  const beeDefs=()=>
    paint('thorax','ffde89 e9a336 965729 382b20',true)+
    paint('abd','fff1a1 f6b943 e7912e 995126',true)+
    paint('eye','756e54 2e3029 1e1c17',true)+
    paint('wingpaint','fffdf0 c4dadd eaf8f6')+`
    <g id="bd-head">
      <g fill="none" stroke="#322b20" stroke-linecap="round" stroke-width="1.7">
        <path d="M-3 -18 l-3 -6 -6 -4 M3 -18 l3 -6 6 -4"/>
      </g>
      <path d="M-9 -15 Q-9 -22 0 -22 Q9 -22 9 -15 Q7 -7 0 -7 Q-7 -7 -9 -15" fill="url(#bd-eye)"/>
      <path d="M-4 -19 Q0 -23 4 -19 L2 -14 Q0 -12 -2 -14Z" fill="#cd8743"/>
      ${[-1,1].map(s=>`<g transform="scale(${s} 1)">
        <ellipse cx="7" cy="-16" rx="3.8" ry="6.5" fill="url(#bd-eye)" stroke="#241c13" stroke-width=".8" transform="rotate(-12 7 -16)"/>
        <ellipse cx="6.9" cy="-19" rx=".9" ry="1.6" fill="#fffff5"/>
      </g>`).join('')}
    </g>
    <g id="bd-abdomen">
      <path d="M0 2 C14 2 13 20 7 28 Q3 33 0 34 Q-8 30 -10 22 C-14 8 -8 2 0 2" fill="url(#bd-abd)" stroke="#483124" stroke-width="1.2"/>
      <path d="M-10 9 Q0 12 10 9 L11 13 Q0 17 -11 13 Z M-11 17 Q0 21 11 17 L10 21 Q0 26 -10 21 Z M-9 24 Q0 28 9 24 L7 28 Q0 31 -7 28 Z M-5 30 Q0 32 5 30 L0 35 Z" fill="#352b20"/>
    </g>
    <g id="bd-back">
      <ellipse cy="-4" rx="11.1" ry="11.6" fill="url(#bd-thorax)" stroke="#55361e" stroke-width="1.3"/>
      <ellipse cy="-3" cx=".5" rx="6.2" ry="7.4" fill="url(#bd-eye)"/>
      ${repeat(22,i=>`<path d="M0 -8.5 l-1 -3.4" stroke="${i%3?'#ffe89c':'#ad652c'}" stroke-width=".8" transform="translate(0 -4) rotate(${i*360/22})"/>`)}
      <circle cx="-2.1" cy="-6.2" r="1.5" fill="#fff8c3" opacity=".45"/>
    </g>
    <g id="bd-wing" stroke="#60533b" stroke-width=".9">
      <path d="M6 -5 C11 -1 23 10 21 18 C18 25 13 20 10 14 Q6 4 6 -5 Z" fill="url(#bd-wingpaint)" opacity=".89"/>
      <path d="M6 -5 Q13 4 18 20 M11 3 L11 11 L15 15 L20 13 M13 7 L17 8" fill="none" opacity=".65" stroke-width=".65"/>
    </g>`;
  const bee=(x,y,a,size,t,waggle=0)=>{
    const leg=Math.sin(39*t),w=3*Math.sin(25*t);
    return `<g transform="translate(${x} ${y}) rotate(${a}) scale(${size})">
      <ellipse cx="2.4" cy="6" rx="15" ry="28" fill="#483417" opacity=".17"/>
      ${[-1,1].map(s=>`<g transform="scale(${s} 1)" stroke="#47301e" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M6 -8 L14 ${-13+s*leg*3} l-1 -6 3 -3 M6 -4 L18 ${-3-s*leg*3} l4 4 M6 2 L17 ${9+s*leg*3} l-2 10 3 5" stroke-width="2"/>
      <path d="M17 ${9+s*leg*3} l-2 8" stroke-width="4.3"/></g>`).join('')}
      <use href="#bd-head"/><use href="#bd-abdomen" transform="rotate(${waggle})"/>
      <use href="#bd-back"/>
      <use href="#bd-wing" transform="rotate(${w})"/><use href="#bd-wing" transform="scale(-1 1) rotate(${w})"/>
      </g>`;
  };
  const label=(x,y,t,color='#21483c')=>`<text x="${x}" y="${y}" fill="${color}" font-size="25" text-anchor="middle" font-weight="700">${t}</text>`;
  const base=()=>`<defs>
    ${beeDefs()}
    ${paint('meadow','faf8d8 d5e5a4 9ec987',true)}
    ${paint('honey','fff7d2 fadd96 d48a3e',true)}
    ${paint('trees','c4db76 87b868 377958',true)}
    ${paint('petal','ffab7b e33052 a82b5b')}
    ${paint('gold','fff8a4 fdc441 db771c',true)}
    <g id="bd-bloom">
      <path d="M0 0 Q2 -25 27 -18 Q26 -2 0 0 M0 0 Q-27 -8 -27 17 Q-6 19 0 0" fill="#327d53"/>
      ${repeat(8,i=>`<ellipse transform="rotate(${i*45})" cy="-12" rx="7.8" ry="11" fill="url(#bd-petal)" stroke="#fff8d8" stroke-width=".9"/>`)}
      <circle r="8.1" fill="url(#bd-gold)"/>
      ${repeat(7,i=>`<circle transform="rotate(${51*i})" cy="-5" r="1.1" fill="#b46721"/>`)}
    </g>
    <g id="bd-tree">
      <ellipse cx="2" cy="6" rx="22" ry="21" fill="#325735" opacity=".24"/>
      <path d="M-20 0 Q-23 -10 -16 -14 Q-14 -20 -6 -19 Q0 -24 9 -18 Q20 -16 19 -8 Q26 0 20 8 Q18 18 9 18 Q0 23 -7 18 Q-20 20 -18 10 Q-25 6 -20 0Z" fill="url(#bd-trees)"/>
      <path d="M-16 -3 Q-14 -14 -7 -11 M-6 -15 Q0 -18 4 -13 M-8 -3 Q-5 -6 -1 -3 M4 7 Q7 2 11 6" fill="none" stroke="#efffa8" stroke-width="2.2" stroke-linecap="round" opacity=".46"/>
    </g>
    <pattern id="bd-meadowflowers" width="71" height="81" patternUnits="userSpaceOnUse">
      <path d="M12 35 l3 5 4 -8 M57 61 l1 6 6 -7" fill="none" stroke="#6a9b5b" stroke-width="2.7"/>
      <circle cx="53" cy="12" r="2.8" fill="white"/><circle cx="46" cy="18" r="2" fill="#fff3a0"/><circle cx="29" cy="70" r="2" fill="white"/>
    </pattern>
    <pattern id="bd-comb" width="63" height="36.38" patternUnits="userSpaceOnUse">
      <g stroke-linejoin="round" fill="#dc8336" stroke="#fff9ce" stroke-width="3">
        <path d="M-21 0l10.5 -18.19h21L21 0 10.5 18.19h-21Z M42 0l10.5 -18.19h21L84 0 73.5 18.19h-21Z M10.5 18.19L21 0H42L52.5 18.19 42 36.38H21Z M-21 36.38l10.5 -18.19h21L21 36.38 M42 36.38l10.5 -18.19h21L84 36.38"/>
        <path d="M15 18L23 4 H40 M-8 22 H8 M55 22 H71" stroke="#994616" stroke-width="2.8" fill="none"/>
      </g>
    </pattern>
    <radialGradient id="bd-glow"><stop offset=".46" stop-color="#fff9dc" stop-opacity=".74"/><stop offset="1" stop-color="#fffae6" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="400" height="440" fill="url(#bd-meadow)"/>
  <path d="M0 100 Q58 184 112 258 T341 440 H0" fill="#7bb564" opacity=".42"/>
  <path d="M260 0 Q313 165 400 158 V0" fill="#aaba50" opacity=".42"/>
  <path d="M-15 275 Q65 265 69 340 T176 455" stroke="#f2e4b8" stroke-width="29" fill="none"/>
  <path d="M-15 275 Q65 265 69 340 T176 455" stroke="#87cbbd" stroke-width="22" fill="none"/>
  <rect width="400" height="440" fill="url(#bd-meadowflowers)" opacity=".5"/>
  ${[[12,60,1.4],[58,45,1.3],[33,95,.82],[81,71,.82],[21,140,.66],[371,52,1.1],[348,80,.95],[385,98,1.2],[372,145,.68],[15,214,.93],[43,329,.65],[16,351,1.4],[56,379,1.13],[109,376,.77],[322,388,.95],[365,370,1.5],[332,348,.8],[388,320,1.1],[355,296,.68]].map(([x,y,k])=>`<use href="#bd-tree" transform="translate(${x} ${y}) scale(${k})"/>`).join('')}
  <circle cx="200" cy="220" r="177" fill="url(#bd-glow)"/>
  <rect x="400" width="400" height="440" fill="url(#bd-honey)"/>
  <rect x="400" width="400" height="440" fill="url(#bd-comb)" opacity=".37"/>
  <circle cx="600" cy="220" r="212" fill="url(#bd-glow)"/>
  ${bee(447,116,125,1.1,0)}${bee(754,310,-54,1.18,0)}${bee(475,354,42,1.03,.2)}
  <path d="M400 0V440" stroke="#fffdf1" stroke-width="3"/>
  <path d="M0 0H800V48H0ZM0 392H800V440H0Z" fill="#fffdf2" opacity=".85"/>
  ${label(200,34,'巣の外（真上から）')}${label(600,34,'垂直な巣板（正面から）','#634523')}`;
  const angleMark=(a,r)=>{
    if(!a) return '';
    const d='M0 0 V-'+r+' A'+r+' '+r+' 0 0 '+(a>0?1:0)+' '+polar(a,r);
    return `<path d="${d} Z" fill="#e85d43" opacity=".19"/>
    <path d="M0 -${r} A${r} ${r} 0 0 ${a>0?1:0} ${polar(a,r)}" stroke="#c8543a" stroke-width="3.3" fill="none"/>`;
  };
  // The hive and flower are symbols. We compress the radial scale to keep both readable.
  const map=(s,a)=>{
    const radius=73+21*Math.sqrt(s.d/1500);
    return `<g transform="translate(200 220)">
      <circle r="141" stroke="#64885c" stroke-dasharray="3 8" stroke-width="2" fill="none" opacity=".8"/>
      <g transform="rotate(${s.sun})">
        ${angleMark(a,48)}
        <path d="M0 0V-120" stroke="#9d6518" stroke-width="4.3" stroke-dasharray="8 5"/>
        <g transform="translate(0 -141)">
          ${repeat(12,i=>`<path d="M0 -19V-24" stroke="#d78816" stroke-width="3.5" stroke-linecap="round" transform="rotate(${i*30})"/>`)}
          <circle r="15.8" fill="url(#bd-gold)" stroke="#db801c" stroke-width="2"/>
        </g>
      </g>
      <g transform="rotate(${s.food})">
        <path d="M0 0V-${radius}" stroke="#09716e" stroke-width="5"/>
        <path d="M-7 -${radius-32}l7 -11 7 11" fill="none" stroke="#09716e" stroke-width="4.4" stroke-linecap="round"/>
        <use href="#bd-bloom" y="-${radius}"/>
      </g>
      <ellipse cx="3" cy="15" rx="27" ry="9" fill="#3f5a2b" opacity=".23"/>
      <path d="M-18 -13H18V16H-18Z" fill="#f0ad4b" stroke="#734b21" stroke-width="2.2"/>
      <path d="M9 -13H18V16H9Z" fill="#c87825"/><path d="M-18 -2H18 M-18 7H18" stroke="#965926" stroke-width="2"/>
      <path d="M-23 -12L-17 -20H17L23 -12V-9H-23Z" fill="#7b4e28"/><path d="M-22 -14L-17 -20H17L21 -14Z" fill="#f6e1a3"/>
      <path d="M-11 15V10H4V15Z" fill="#342c24"/>
    </g>`;
  };
  // Cubic segments make both returns tangent to the straight waggle run.
  function loop(t,side){
    const first=t<.5;
    const u=first?2*t:2-2*t,v=1-u;
    const x=side*90*u*u*(3-2*u);
    const y=(first?-1:1)*(62*v*v*v+399*v*v*u+297*v*u*u);
    const dx=side*(first?1:-1)*540*u*v;
    const dy=3*(-71*v*v+68*v*u+99*u*u);
    return [x,y,Math.atan2(dx,-dy)*180/Math.PI];
  }
  const nearDance=t=>{
    const phase=t%5.4,side=phase<2.7?1:-1;
    const u=phase%2.7;
    const pos=side*360*Math.min(1,u/2.38);
    const heading=pos+side*(90+180*Math.max(0,(u-2.38)/.32));
    return `<circle r="74" stroke="#92542a" stroke-dasharray="6 10" stroke-linecap="round" stroke-width="4.5" fill="none"/>
      ${bee(...polar(pos,74),heading,1.56,t)}`;
  };
  const farDance=(t,a,d)=>{
    const run=.64+d/680,cycle=run+1.75;
    const side=Math.floor(t/cycle)%2?-1:1;
    const u=t%cycle;
    const active=u<run;
    const body=active?[0,62-124*u/run,0]:loop((u-run)/1.75,side);
    return `<path d="M0 0V-144" stroke="#995315" stroke-dasharray="9 5" stroke-width="4" fill="none"/>
      <path d="M-9 -138L0 -154L9 -138Z" fill="#995315"/>
      ${angleMark(a,51)}
      <g transform="rotate(${a})">
        ${[-1,1].map(k=>`<path d="M0 -62C0 -133 90 -99 90 0C90 99 0 133 0 62" transform="scale(${k} 1)" stroke="#8b542e" stroke-dasharray="5 9" stroke-linecap="round" stroke-width="4.3" fill="none"/><path d="M-8 -6L0 5L8 -6" transform="translate(${k*90} 0)" fill="none" stroke="#744224" stroke-width="4" stroke-linecap="round"/>`).join('')}
        <path d="M0 62V-67" stroke="#066e6c" stroke-width="6.6" stroke-linecap="round"/>
        <path d="M-12 -55L0 -77L12 -55Z" fill="#066e6c"/>
        ${bee(...body,1.53,t,active?20*Math.sin(39*t):0)}
      </g>`;
  };
  const delta=s=>((s.food-s.sun+540)%360)-180;
  const dir=a=>(a===0||Math.abs(a)===180?'':a>0?'右':'左')+Math.abs(a)+'°';
  const background=base();
  register({
    id:'dance',title:'ミツバチのダンス',
    question:'太陽の位置が変わると、同じ餌場を知らせるダンスはどう変わる？',
    controls:[
      {key:'d',label:'巣から餌場まで',min:20,max:1500,step:20,value:600,unit:' m'},
      {key:'food',label:'餌場の方位',min:0,max:360,step:5,value:30,unit:'°'},
      {key:'sun',label:'太陽の方位',min:0,max:360,step:5,value:330,unit:'°'}
    ],
    actions:['近く（40 m）','遠く（1 km）'],
    note:'働きバチは、近くの餌場を円形ダンスで、遠くの餌場を8の字ダンス（尻振りダンス）で仲間に伝える。巣の外での太陽の方向が、垂直な巣板では真上（重力と逆向き）に対応する。\n方位は左図の上を0°として時計回りに測る。距離と時間は模式的に表し、約80 mを切り替えの目安にした。実際には中間の踊りも見られる。',
    ask:'太陽の方位が90°、餌場の方位が270°のとき、遠くの餌場を知らせるハチはどちらに直進する？',
    answer:'餌場は太陽と反対側にある。角度の差は180°なので、ハチは鉛直下向きに腹部を振りながら直進する。',
    init(s){s.start=0;},
    change(s,key){if(key==='d')s.start=s.t;},
    act(s,i){s.d=i===0?40:1000;s.start=s.t;},
    frame(s){
      const a=delta(s),t=s.t-s.start,near=s.d<=80;
      return background+map(s,a)+
        `<g transform="translate(600 220)">${near?nearDance(t):farDance(t,a,s.d)}</g>`+
        label(200,425,'太陽から'+dir(a))+
        label(600,425,near?'円形ダンス':'真上から'+dir(a),'#633d20');
    },
    result(s){
      if(s.d<=80)return '円形ダンス。働きバチが回る向きを交互に変え、巣の近くに餌場があることを伝える。';
      const a=delta(s);
      const pos=a===0?'真上':Math.abs(a)===180?'真下':'真上から'+dir(a)+'傾いた方向';
      return '8の字ダンス。腹部を振りながら'+pos+'へ直進する。餌場が遠いほど、直進する時間が長くなる。';
    }
  });
})();
// Learning simulations. All response scales and time courses are illustrative.
(() => {
const p=(d,c,a='')=>'<path d="'+d+'" fill="'+c+'" '+a+'/>',
 line=(d,c='#325455',w=2,a='')=>p(d,'none','stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+a),
 e=(x,y,rx,ry,c,a='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'" '+a+'/>',
 dot=(x,y,r,c)=>e(x,y,r,r,c),
 group=(transform,items,a='')=>'<g transform="'+transform+'" '+a+'>'+items+'</g>',
 tr=(x,y,k=1,r=0)=>'translate('+x+' '+y+') rotate('+r+') scale('+k+')',
 grad=(id,...colors)=>'<linearGradient id="learn-'+id+'" x2="0" y2="1">'+colors.map((color,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+color+'"/>').join('')+'</linearGradient>',
 paint=id=>'url(#learn-'+id+')',
 rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join(''),
 eye=(x,y,r)=>dot(x,y,r*1.13,'#a9753d')+dot(x,y,r,'#272421')+dot(x+r*.28,y-r*.32,r*.31,'#fffdf5'),
 clip01=x=>Math.max(0,Math.min(1,x)),
 ease=x=>(x=clip01(x),x*x*(3-2*x)),
 pulse=(x,a,b,c,d)=>ease((x-a)/(b-a))*(1-ease((x-c)/(d-c)));

function hound(head,tail){
 const fur=paint('fur'),white=paint('white');
 return e(0,137,147,12,'#63502b22')+
 group(tr(-97,52,1,tail),p('M15 20Q-61 43 -103 -22Q-109 -37 -96 -31Q-42 7 8 -12Z',fur)+p('M-72 -16Q-39 0 2 -10L2 19Q-87 37 -103 -22Q-109 -37 -96 -31Z',white))+
 p('M31 13L74 7L76 108Q109 104 111 124L43 126Z','#af9372')+
 p('M-112 69Q-114 34 -71 -10Q-23 -56 0 -95L77 -74Q66 -43 85 -10Q106 33 61 59L-20 89Q-22 109 14 115Q22 120 20 130L-86 132Q-134 125 -112 69',fur)+
 p('M-107 53Q-92 13 -59 -20Q-42 -36 -36 -44Q-32 8 -7 24Q-67 14 -107 53','#583d32')+
 p('M-5 -89Q-20 -35 -1 6L18 29Q21 63 10 116Q8 139 31 139L82 139Q85 113 54 116L54 60Q98 36 89 -3Q76 -40 78 -69Z',white)+
 p('M-94 49Q-55 14 -13 57Q-2 72 -23 96Q3 106 22 114Q30 118 27 136L-75 136Q-109 122 -94 49Z',fur)+
 p('M-39 101Q26 99 27 129L24 136L-46 136Z',white)+
 line('M-14 59Q-1 74 -23 96M-65 108L-30 100M55 137Q56 129 51 126M70 137Q69 129 64 126M12 135Q12 128 5 126','#946f53',2)+
 p('M-17 -70Q29 -43 79 -74L83 -55Q35 -21 -23 -50Z','#2d7272')+dot(67,-43,9,'#c88b29')+dot(65,-45,5,'#f2ce6f')+
 group('rotate('+head+' 39 -85)',
 p('M-14 -63Q-43 -160 34 -162Q86 -163 91 -118L123 -111Q139 -109 129 -85Q122 -61 92 -61Q75 -39 33 -58Z',fur)+
 p('M38 -162Q65 -150 60 -119Q61 -105 43 -88Q76 -51 100 -63Q129 -68 130 -88Q136 -104 123 -111L91 -118Q67 -120 64 -156Z',white)+
 p('M13 -144Q-9 -155 -26 -130Q-51 -64 -16 -45Q18 -33 29 -64Q37 -90 28 -122Z',paint('ear'))+
 line('M8 -136Q-6 -137 -16 -109M-12 -54Q8 -47 20 -70','#bf7851',3)+
 eye(66,-120,8)+line('M56 -135Q66 -141 75 -134','#72432c',4)+
 p('M115 -111Q126 -119 136 -110Q142 -104 130 -94Q121 -91 115 -111','#322d29')+e(127,-108,5,2,'#837b73')+
 line('M76 -85Q94 -71 123 -84L129 -95','#422c22',3)+dot(102,-97,1.6,'#9b785f')+dot(110,-93,1.6,'#9b785f')+dot(98,-90,1.6,'#9b785f'));
}

const label=(x,y,text,c='#203f35',f=26,anchor='middle')=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+f+'" font-weight="650" text-anchor="'+anchor+'">'+text+'</text>',
 rect=(x,y,w,h,c,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>',
 badge=(x,y,w,txt)=>rect(x-w/2,y-31,w,44,'#ffffffdd',12)+label(x,y,txt,'#295049',24),
 studio=(floor)=>'<defs>'+grad('bg','#dcecea','#f5f5e8')+grad('floor','#ddc6a6','#f8e7c9')+grad('metal','#ece9d8','#768886','#aebbb8')+grad('white','#fffdf4','#fff9e7','#c8b79c')+'</defs>'+
 rect(0,0,800,440,paint('bg'))+p('M25 0L205 0L50 320H0V80Z M220 0H360L205 320H65Z','#ffffff44')+
 rect(0,floor-20,800,23,'#bccbc0')+rect(0,floor-20,800,4,'#ffffffad')+rect(0,floor,800,440-floor,paint('floor'))+
 rep(6,i=>line('M'+(80+i*130)+' '+floor+'l'+((i-2.5)*54)+' 160','#996d4b25')),
 bars=(x,y,max,n,tint='#32766a')=>rep(max,i=>rect(x+i*21,y,16,23,i<n?tint:'#82988c40',4));
function bell(t){
 const wave=pulse(t,0,.13,.74,.95);
 return group(tr(598,102,1,wave*16*Math.sin(t*26)),
 dot(0,-42,14,'#ac7a2e')+dot(0,-42,7,'#e9f1e8')+dot(0,42,15,'#9a6328')+
 p('M-64 39Q-44 26 -43 0C-41 -56 39 -58 43 0Q44 21 64 39Z',paint('brass'))+
 line('M-59 40L59 40','#9c5b1b',12)+line('M-60 37L60 37','#ffcf68',6)+
 line('M-27 15Q-26 -12 -18 -20','#fff6b1',9))+
 (wave?group('',rep(3,i=>line('M'+(677+22*i)+' '+(90-i*11)+'q'+(18+i*10)+' '+(19+i*10)+' 0 '+(42+i*20),'#a86f25',6)),'opacity="'+wave+'"'):'')
}
function seaHare(t,gill,shock){
 const skin=paint('skin'),lining=paint('lining');
 return '<defs>'+grad('sea','#abdbdc','#d2ede4','#96c3b8')+grad('sand','#d5c7a2','#f4ead1')+
  grad('skin','#cfa289','#b37458','#6a4140')+grad('lining','#f5c89f','#bf805e','#955960')+grad('gill','#ec9981','#ae3b45','#872747')+'</defs>'+
  rect(0,0,800,440,paint('sea'))+p('M30 0H195L35 300H0V50M210 0H265L130 272H82M563 0H728L591 254H436Z','#ffffff26')+
  p('M0 231Q101 259 276 255T800 228V440H0Z',paint('sand'))+
  rep(72,i=>e((i*337)%800,270+(i*127)%163,1+i%5,1+i%3,i%3?'#92664c35':'#ffffff80'))+
  rep(12,i=>group(tr(i<6?18:784,294,.75,i%6*14-35),p('M0 0Q-31 -70 3 -115T6 -210Q47 -172 21 -104T20 0',i%2?'#568b7990':'#47807185')))+
  rep(6,i=>e(85+i*116+Math.sin(i+t)*15,44+(i*79)%120,5+i%4,5+i%4,'#ffffff1c','stroke="#ffffff8c" stroke-width="2"'))+
  e(397,305,337,25,'#57433135')+
  p('M103 253Q148 222 135 154Q106 102 117 92Q144 88 168 140L194 158Q204 124 201 99Q208 86 220 98Q238 136 212 196L248 204Q328 89 476 154Q580 177 596 226Q623 269 715 271Q757 280 704 302Q650 321 562 302Q421 339 274 305Q225 303 188 292Q143 282 98 296Q69 285 103 253',skin)+
  p('M101 254Q90 251 73 213Q54 197 66 245Q53 269 75 287Q115 300 148 258L119 274Z',lining)+
  line('M125 100Q144 115 154 150M213 103Q221 129 214 147M75 233Q76 260 97 270','#855354',6)+
  p('M236 232Q287 91 411 116Q508 128 564 223L498 263L286 260Z',lining)+
  p('M253 222Q358 77 516 188L566 234Q418 280 253 222','#714145')+
  group('translate(508 218) scale(1 '+(1-.55*gill)+')',
   p('M-31 23Q30 -29 16 -97Q64 -104 74 -79Q37 -22 57 29Z',lining)+
   e(45,-91,33,14,'#ffd4ad','transform="rotate(14 45 -91)"')+e(45,-90,26,9,'#6f4141','transform="rotate(14 45 -91)"'))+
  group('translate(396 251) scale('+(1-.53*gill)+' '+(1-.9*gill)+')',
    rep(11,i=>group(tr((i-5)*10,0,.69+.31*Math.sin(i*.3),i*10-53),p('M0 0Q-24 -84 0 -140Q29 -96 0 0',paint('gill'))+
     rep(8,j=>line('M-11 '+(-36-10*j)+'l11 7l12 -8','#f3b899',2))+line('M0 -6V-130','#f3baa0',2))))+
  p('M195 274Q257 182 317 215Q375 274 481 224Q554 192 610 266Q551 296 502 288Q362 332 195 274',skin)+
  line('M207 259Q271 176 335 228Q393 261 475 226Q555 188 600 254','#f3c79f',8)+
  rep(61,i=>{const x=224+(i*167)%368,y=247+(i*41)%42-15*Math.sin(i*3.1);return e(x,y,4+i%6,3+i%4,'#60373879')+(i%2?'':dot(x,y,2,'#f4d8b7'))})+
  rep(14,i=>dot(134+(i*31)%70,192+i%5*10,2+i%3,'#713e4270'))+
  dot(149,181,4,'#352424')+
  line('M374 68V94L392 120M615 76L577 112M705 212L682 269','#355956',2.5)+
  badge(374,58,98,'えら')+badge(637,67,98,'水管')+badge(707,203,98,'尾部')+
  (shock?group(tr(687,250,.85),p('M9 -54L-29 4H-6L-13 45L30 -12H6L21 -54Z','#ffcb36','stroke="#ac5622" stroke-width="4"'),'opacity="'+shock+'"'):'');
}
register({
 id:'aplysia',title:'アメフラシのえら引っ込め反射',
 question:'同じ強さで水管に繰り返し触れると、えらの引っ込み方はどう変わる？',
 controls:[],actions:['水管に軽く触れる','尾部に強い刺激'],
 note:'同じ無害な刺激を繰り返すと反応が弱まるのが慣れ。アメフラシでは、水管の感覚ニューロンから運動ニューロンへ伝えるシナプスで、神経伝達物質の放出量が減ることが一因となる。別の刺激で慣れた反応が戻るのが脱馴化、強い刺激の後に弱い刺激への反応が増すのが鋭敏化。',
 ask:'脱馴化と鋭敏化を区別するには、強い刺激の前に何を確かめる？',
 answer:'水管への反応がすでに慣れで弱まっていたかを調べる。弱まった反応の回復は脱馴化、慣れのない個体で通常より反応が増すのは鋭敏化として観察できる。',
 init(s){Object.assign(s,{start:-12,tail:-12,next:62,history:[],kind:'',boost:false,count:0})},
 act(s,i){
  if(i){s.tail=s.t;s.start=-12;s.boost=true;return}
  s.tail=-12;
  s.start=s.t;
  const recover=s.next<35;
  s.kind=s.boost?(recover?'脱馴化':'鋭敏化'):s.next<62?'慣れ':s.count?'通常の反応':'初回の反応';
  s.force=s.boost?(recover?62:100):s.next;
  s.next=Math.max(0,Math.round(s.force*.63)-1);
  s.count++;s.history.push({force:s.force,boost:s.boost});s.history=s.history.slice(-8);s.boost=false;
 },
 frame(s){
  const t=s.t-s.start,blink=pulse(s.t-s.tail,0,.09,.32,.7),press=pulse(t,0,.16,.24,.48),gill=Math.max(blink,pulse(t,.18,.46,1.15,2.15)*(s.force||0)/100);
  return seaHare(s.t,gill,blink)+
   (press?group(tr(554,127-(1-press)*58,1,31),rect(-7,-128,14,121,'#557879',7)+e(0,-6,12,21,'#fffef8'),'opacity="'+press+'"'):'')+
   rect(28,336,744,88,'#fffef0e8',14)+label(53,372,'えらの引っ込み','#24473d',24,'start')+
   label(53,405,'直近の水管刺激','#44615e',24,'start')+
   line('M258 406H737','#91a69b',2)+ (s.history.length?s.history.map((v,i)=>rect(270+i*60,404-v.force*.43,40,v.force*.43,v.boost?'#b95c36':'#347870',4)+label(290+i*60,399-v.force*.43,v.force,'#264b43',24)).join(''):label(494,383,'水管に触れると記録が始まる','#4b6d61',24))
 },
 result(s){
  if(s.boost)return '尾部への強い電気刺激を与えた。次に水管を軽く刺激して、反応の大きさを比べよう。';
  if(!s.count)return 'えらを見やすく示した模式図。水管に数回触れた後、尾部にも刺激を与えてみよう。';
  return '水管への刺激 '+s.count+' 回目。'+s.kind+'。引っ込みの強さ '+s.force+' / 100（モデル値）。'+(s.history.some(h=>h.boost)?'橙色は尾部刺激後の最初の反応。':'')
 }
});

function duck(turn){
 const white=paint('white');
 return group(tr(0,-2*Math.cos(turn)),
  p('M-108 -66Q-78 -41 -33 -61Q4 -73 26 -70Q48 -72 36 -112Q26 -147 59 -161Q86 -172 103 -143Q117 -118 96 -104Q88 -74 93 -55Q105 -23 76 -3Q41 14 -54 0Q-89 -11 -108 -66',white)+
  p('M-98 -54Q-67 -41 -37 -51Q22 -71 42 -45Q64 -3 -16 -8Q-62 -18 -98 -54',paint('wing'))+
  rep(4,i=>line('M'+(-74+i*12)+' '+(-44+i*3)+'q38 24 65 18','#b0a597',2))+
  p('M-91 -47Q-62 -48 -21 -56Q12 -61 30 -41Q-18 -30 -91 -47','#fdfbf2')+
  p('M102 -136Q109 -122 143 -122Q149 -116 144 -111Q114 -103 91 -116Z',paint('beak'))+
  line('M97 -118Q120 -112 144 -116','#a35828',2.5)+dot(112,-122,2.2,'#834627')+eye(82,-138,6));
}
function hatchling(t){
 return group(tr(0,Math.sin(t*3)*1.4),
  p('M-51 -34L-31 -29Q-15 -39 -2 -31C-19 -67 36 -79 41 -45Q44 -32 31 -24Q43 -3 20 1L-23 1Q-44 -2 -51 -34',paint('fluff'))+
  p('M-49 -31Q-25 -24 -24 -31Q-11 -38 11 -27L-1 -20Q-31 -12 -49 -31M-4 -54Q10 -73 32 -59L39 -48Q19 -55 -4 -49M-3 -43Q12 -48 23 -45L12 -38L-3 -34','#915427')+
  p('M-31 -21Q1 -36 7 -16Q7 -1 -25 -11Z','#dba03a')+line('M-27 -17Q-12 -9 1 -14','#ffda73',3)+
  p('M38 -43L54 -36Q60 -29 33 -31Z',paint('beak'))+
  eye(27,-46,5.3))
}
function ripples(x,y,w,t){
 return e(x,y+6,w*1.07,11,'#286d6d34')+
  rep(4,i=>group(tr(x,y+2+i*7),line('M'+(-w+i*8+8*Math.sin(i+t*3))+' 0q'+w*.5+' 9 '+(w*2-i*16)+' 1',i%2?'#edfbe97d':'#437d7573',2.8)))
}
function pond(t){
 return '<defs>'+grad('white','#fffef7','#fffdef','#d5cbb5')+grad('wing','#d0c4aa','#f8f8ee')+
  grad('fluff','#ffe476','#ffed98','#eca235')+grad('beak','#ffb348','#cb6326')+
  grad('water','#e0ead6','#a1d7d0','#72babc')+grad('ball','#fb8565','#e34f3b','#a63026')+grad('leaf','#527b54','#6a9a62')+'</defs>'+
  rect(0,0,800,440,paint('water'))+p('M0 67Q130 51 194 75T434 78T800 35V0H0','#c0d69f')+
  rep(68,i=>e((i*397)%800+8*Math.sin(t+i),80+(i*53)%360,10+i%20,1+i%3,i%2?'#f2ffec55':'#397b730f'))+
  rep(28,i=>group(tr(i<14?i*20:160+i*24,88-(i*23)%25,.6+(i%6)*.08,Math.sin(i*12)*26),p('M0 0Q-20 -30 -3 -102Q13 -63 0 0',i%2?'#789b65':'#91ae72')+line('M-1 -6Q-8 -45 -3 -86','#618755',1.5)))+
  rep(8,i=>group(tr(i<4?i*42:431+i*52,422-(i*59)%76,.57+i%3*.2),p('M0 0L-44 -17C-1 -43 97 -16 53 15C10 43 -104 11 -56 -11Z',paint('leaf'))+line('M0 0L39 8M-20 16L0 0L-9 -20','#b3ce84',2.2)));
}
register({
 id:'imprint',title:'アヒルのヒナと刷り込み',
 question:'ふ化後に動く赤い球を見たヒナは、親鳥と球のどちらを追う？',
 controls:[{key:'age',label:'初めて見せる時期',options:['感受期内','感受期後'],value:0},{key:'object',label:'動く対象',options:['親鳥','赤い球'],value:0}],
 actions:['対象を見せる','両方を動かして確認'],
 note:'刷り込みは、発達の限られた時期（感受期）に特定の対象の特徴を学習すること。アヒルやカモのヒナは、ふ化後まもなく見慣れた対象を追うようになる。実際には対象の特徴や接した時間にも左右される。',
 ask:'見せる時期の影響を調べるには、どの条件をそろえるとよい？',
 answer:'初めて見せる対象の色・形・動かし方や、見せる時間をそろえた別々のヒナで、感受期の内と後を比べる。このモデルでは条件を変えるたびに新しいヒナで試す。',
 init(s){Object.assign(s,{mode:-1,start:-10,memory:0})},
 change(s){s.mode=-1;s.start=-10;s.memory=0},
 act(s,i){s.mode=i;s.start=s.t;if(!i)s.memory=s.age?0:s.object?-1:1},
 frame(s){
  const t=s.t-s.start,test=s.mode===1,go=s.mode<0?0:ease(t/3),
   direction=test?s.memory:(s.object?-1:1),leadX=565+99*go,ballX=176-108*go;
  return pond(s.t)+
   ((test||!s.object)?group(tr(leadX,219,.86),duck(s.t*3))+ripples(leadX,219,108,s.t):'')+
   ((test||s.object)?group(tr(ballX,184,1,-go*160),dot(0,0,46,paint('ball'))+e(-17,-20,11,6,'#ffccb699','transform="rotate(-32 -17 -20)"'))+ripples(ballX,222,46,s.t):'')+
   rep(3,i=>{
    const dx=direction||((i===1)?1:-1),follow=test?s.memory:0,x=365+Math.cos(i*4)*58+follow*(follow>0?139:177)*ease((t-.28-i*.16)/2.9),y=254+i*53;
    return group('translate('+x+' '+y+') scale('+dx+' 1)',hatchling(s.t+i))+ripples(x,y,49,s.t+i)
   })+badge(400,56,268,test?'追従テスト':s.age?'感受期を過ぎたヒナ':'感受期のヒナ')
 },
 result(s){
  if(s.mode<0)return '「対象を見せる」で学習させてから、親鳥と赤い球を同時に動かそう。条件を変えると新しいヒナに替わる。';
  if(!s.mode)return (s.age?'感受期後':'感受期内')+'に'+(s.object?'赤い球':'親鳥')+'を見せた。次は両方を動かして、ヒナの進む方向を確認しよう。';
  return s.memory?(s.memory>0?'右の親鳥':'左の赤い球')+'を追う。感受期に見慣れた対象への追従が見られる。':'特定の対象への追従は見られない。感受期内に対象を見せた場合と比べよう。'
 }
});

register({
 id:'pavlov',title:'パブロフの犬と古典的条件付け',
 question:'餌がなくても、ベルの音だけで唾液が出るようになるだろうか？',
 controls:[],actions:['ベルだけ','ベルの直後に餌','餌だけ'],
 note:'餌（無条件刺激）は学習前から唾液分泌を起こす。初めは唾液分泌を起こさない音の直後に餌を与える経験を重ねると、音（条件刺激）だけで唾液が出るようになる。これが古典的条件付けで、音による唾液分泌を条件反応という。',
 ask:'学習後、餌を与えずにベルだけを繰り返すとどうなる？',
 answer:'ベルが餌の到来を予告しなくなると、音による唾液分泌は次第に弱まる。これを消去という。餌そのものに対する反応は残る。',
 init(s){Object.assign(s,{start:-20,level:0,mode:-1,prev:0,pairs:0})},
 act(s,i){s.start=s.t;s.mode=i;s.prev=s.level;if(i===1){s.level=Math.min(4,s.level+1);s.pairs++}if(i===0)s.level=Math.max(0,s.level-1)},
 frame(s){
  const t=s.t-s.start, food=s.mode===0?0:pulse(t,s.mode===1 ? .92 : 0,s.mode===1 ? 1.05 : .15,2.35,2.85),
   response=s.mode===2?0:s.prev/4*pulse(t,.28,.51,2.3,2.8),
   a=Math.max(food,response),angle=3*Math.sin(s.t*2)-7*(s.mode!==2?pulse(t,0,.21,.74,1.08):0)+food*10;
  return studio(314)+'<defs>'+grad('fur','#e1a654','#cd7c3b','#9c5026')+grad('ear','#88401e','#572f22')+grad('brass','#d19122','#ffdc71','#c17c19')+'</defs>'+
   badge(135,53,218,'音と餌を '+s.pairs+' 回提示')+
   group(tr(286,219,1.03),hound(angle,7*Math.sin(s.t*3)+a*12*Math.sin(t*20)))+
   bell(s.mode===2?10:t)+label(598,205,'ベルの音')+
   e(578,367,114,13,'#5e4a2324')+p('M498 308Q578 283 658 308L671 359Q580 378 485 359Z','#346462')+
   p('M498 308Q569 322 659 308L668 344Q580 366 488 344Z','#488f87')+
   e(578,309,80,14,'#93bbb0')+e(578,309,70,10,'#244044')+
   (food?group('translate(578 313) scale(1 '+food+')',rep(24,i=>e((i%8-3.5)*15*(1-.17*Math.floor(i/8))+3*Math.sin(i*6.7),-5-10*Math.floor(i/8)+3*Math.sin(i*5),10,8,['#9f612d','#ae7333','#864c24','#bd8e4e'][i%4]))):'')+
   rep(Math.round(5*a),i=>{
    const d=((t*1.1+i*.21)%1);
    return group(tr(391+7*Math.sin(i*7),152+angle*1.24+d*137,.7+.25*a),p('M0 -17Q18 3 5 9Q-17 14 0 -17','#3898bf')+e(-3,3,2.2,4,'#d6fafc'),'opacity="'+(1-d*d)+'"')
   })+
   badge(581,411,120,food?'餌あり':'餌なし')+rect(30,381,255,45,'#ffffffdd',12)+label(100,412,'唾液の量','#295049',24)+bars(175,392,4,s.mode<0?0:s.mode===0?s.prev:s.mode===1&&t<.94?s.prev:4,'#2385a7');
 },
 result(s){
  if(s.mode<0)return '初めに「ベルだけ」と「餌だけ」を比べよう。次に「ベルの直後に餌」を数回繰り返そう。';
  if(s.mode===1)return '音の直後に餌を与えた回数は '+s.pairs+' 回。次に「ベルだけ」で反応を確かめよう。';
  if(s.mode===2)return '餌に対する唾液分泌は、学習前から起こる無条件反応だ。';
  return s.prev?'音だけで唾液が出た。条件反応の強さは '+s.prev+' / 4（モデル値）。音だけを続けると反応が弱まる。':'音だけでは唾液が出なかった。音と餌を組み合わせてから、もう一度試そう。'
 }
});

function rat(t,reach,press,eat){
 const white=paint('white'),pink=paint('pink'),fur=paint('rat');
 return e(-33,5,185,13,'#45341f22')+
 line('M-85 -16C-166 -2 -190 23 -269 -5T-357 '+(-4+7*Math.sin(t*3)),'#c08070',8)+
 line('M-85 -19C-166 -5 -190 20 -269 -8T-357 '+(-6+7*Math.sin(t*3)),'#e1aa94',5)+
 p('M-78 -24Q-29 -30 -4 -12Q26 -9 20 3H-83Z',pink)+
 group('rotate('+(eat*31-reach*4)+' -28 -20)',
  p('M-120 -27Q-126 -97 -42 -130Q26 -153 46 -166Q50 -109 73 -93L104 -80L95 -65Q68 -69 56 -62Q38 -28 -26 -11Q-104 16 -120 -27',fur)+
  p('M-95 -17Q-24 -20 44 -125Q34 -91 73 -93L104 -80L95 -65Q68 -69 56 -62Q38 -28 -26 -11Z',white)+
  group('rotate('+(5*eat-9*reach+Math.sin(t*2)*2)+' 42 -124)',
   e(83,-162,19,26,'#a68b7f')+
   p('M18 -140Q48 -199 106 -157Q139 -134 156 -119Q159 -108 117 -102Q103 -91 70 -95Q21 -98 18 -140',fur)+
   p('M43 -127Q79 -114 101 -120L126 -137L156 -119Q159 -108 117 -102Q103 -91 70 -95Z',white)+
   p('M52 -136C27 -119 -6 -161 18 -184Q52 -210 62 -170Q66 -147 52 -136',fur)+
   e(36,-161,21,24,pink,'transform="rotate(-27 36 -161)"')+line('M39 -145Q56 -152 39 -172','#b37569',5)+
   eye(104,-140,8)+e(154,-119,8,6,'#ac6054')+
   line('M121 -109Q133 -106 147 -113','#78554a',2)+
   rep(6,i=>line('M'+(128+2*Math.sin(i*5))+' '+(-118+i)+'q31 '+(-19+i*6)+' 69 '+(-22+i*9),'#675441',1.3)))+
  rep(19,i=>line('M'+(-72+i*5)+' '+(-90-i*2+Math.cos(3*i)*14)+'l-10 9','#ded4b852',1.9)))+
 p('M-112 -26Q-95 -103 -29 -79Q13 -55 -19 -27Q-36 -13 -15 -8L-10 1H-85Q-129 2 -112 -26',fur)+
 p('M-57 -18Q-23 -12 0 -10Q26 -8 23 1H-42Z',pink)+
 line('M-1 -8L9 -2M-12 -8L-3 -1','#aa705f',2)+
 group(tr(10+35*reach,-95+13*reach+eat*55,1,4*(1-reach)+press*12),
 p('M-16 -23Q0 -41 30 -21L88 -13L92 1Q43 13 12 8Q-23 -2 -16 -23',white)+
 p('M74 -13Q110 -23 118 -8Q120 -5 116 -3Q111 -4 103 -4Q128 0 115 6L85 1Z',pink)+
 line('M97 -11Q113 -10 116 -6M100 -4L113 1','#b87866',1.5));
}
register({
 id:'operant',title:'ネズミのオペラント条件付け',
 question:'スキナー箱でレバーを押すと餌が出るようにしたら、押す回数はどう変わる？',
 controls:[{key:'reward',label:'レバーを押した結果',options:['餌が出る','餌が出ない'],value:0}],
 actions:['一定時間、観察する'],
 note:'オペラント条件付けでは、自発的な行動とその結果が結びつき、行動の頻度が変わる。レバーを押した直後に餌が出て、その行動が増えるのは正の強化。行動の頻度を減らす結果を罰という。',
 ask:'パブロフの犬の例と、餌をもらう条件はどう違う？',
 answer:'犬の例では音の後に餌が与えられ、唾液を出すことは餌の条件になっていない。スキナー箱ではネズミ自身がレバーを押すと餌が出るため、行動とその結果が結びつく。',
 init(s){Object.assign(s,{start:-12,n:1,history:[],count:0,trial:0,active:false})},
 act(s){
  if(s.active)return;
  s.active=true;s.trial++;s.start=s.t;s.count=0;s.food=!s.reward;
 },
 frame(s){
  const t=s.t-s.start;
  if(s.active&&t>=5){
   s.count=s.n;s.history.push({value:s.n,food:s.food});s.history=s.history.slice(-6);
   s.n=Math.max(1,Math.min(5,s.n+(s.food?1:-1)));s.active=false
  }
  const phase=s.active?t*s.n/5:0, clock=(phase%1)*5/s.n,
   reach=s.active?pulse(clock,0,.15,.42,.57):0,
   press=pulse(clock,.16,.23,.36,.45),fed=s.active&&s.food,
   eat=fed?pulse(clock,.45,.64,.76,.97):0,drop=fed?pulse(clock,.24,.28,.62,.73):0;
  if(s.active)s.count=Math.floor(phase)+(clock>=.23?1:0);
  return studio(301)+'<defs>'+grad('rat','#ac9c8a','#96816b','#64554e')+grad('pink','#efc2ae','#d89483')+'</defs>'+
   rep(14,i=>line('M'+(68*i)+' 302L'+(68*i+(i-6)*12)+' 440','#556a672e',5))+
   rect(689,0,111,312,'#91aaa4')+rect(705,0,95,313,'#bcd2ce')+
   rep(12,i=>rect(715+i%3*28,26+Math.floor(i/3)*15,18,6,'#66837d',3))+
   rect(672,217,31,74,'#496763',7)+group('rotate('+(-press*10)+' 681 258)',rect(541,250,146,18,paint('metal'),7)+rect(539,246,75,9,'#34544d',4))+
   rect(619,105,83,89,'#496763',8)+rect(604,109,76,92,paint('metal'),7)+rect(614,121,54,68,'#28504c',6)+e(642,198,33,6,'#42514a')+
   (drop?dot(641,204+122*ease((clock-.24)/.36),10,'#bb742e'):'')+
   e(634,346,83,12,'#53665e30')+p('M571 320H697L687 343Q631 355 580 343Z','#4d7974')+e(634,320,63,9,'#315651')+
   group(tr(408+eat*57+reach*2,334),rat(s.t,reach,press,eat))+
   badge(638,81,119,'給餌口')+badge(731,170,114,'レバー')+line('M728 183L681 245','#365656',2.6)+
   rect(29,26,297,173,'#ffffffd8',16)+label(48,64,'押した回数（直近6回）','#284d40',24,'start')+
   line('M50 178H304','#a8b8ac',2)+(s.history.length?'':label(178,130,s.active?'観察後に記録':'記録なし','#527064',24))+s.history.map((v,i)=>rect(56+i*42,178-v.value*14,32,v.value*14,v.food?'#2d7864':'#94735c',5)+label(72+i*42,170-v.value*14,v.value,'#274339',24)).join('')+
   rect(32,373,736,50,'#ffffffea',12)+label(53,406,s.active?'観察中':s.trial?'観察終了':'観察前','#294f47',24,'start')+rect(185,393,318,11,'#d1ded6',6)+
   rect(185,393,318*(s.active?clip01(t/5):s.trial?1:0),11,'#3c7967',6)+label(629,406,'レバー押し '+s.count+' 回','#24483f',24)
 },
 result(s){
  if(s.active)return '第'+s.trial+'試行。今回はレバーを押すと餌が'+(s.food?'出る。':'出ない。')+(s.food===Boolean(s.reward)?'条件変更は次の試行から反映される。':'');
  if(!s.trial)return 'ネズミが自分から押す回数を、同じ時間ずつ繰り返し観察しよう。';
  return '第'+s.trial+'試行は '+s.count+' 回（モデル値）。緑は餌あり、茶は餌なし。'+(s.food?'餌を止めると、その後の回数はどうなる？':'餌が出ない条件で続けてみよう。');
 }
});
})();
// Three social interactions in a model flock, and a simplified kin-selection model.
(() => {
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const path=(d,color,attrs='')=>'<path d="'+d+'" fill="'+color+'" '+attrs+'/>';
const ink=(d,color='#3e4134',w=2,attrs='')=>path(d,'none','stroke="'+color+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round" '+attrs);
const oval=(x,y,rx,ry,fill,attrs='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'" '+attrs+'/>';
const group=(x,y,body,k=1,a=0,attrs='')=>'<g transform="translate('+x+' '+y+') rotate('+a+') scale('+k+')" '+attrs+'>'+body+'</g>';
const fill=id=>'url(#soc'+id+')';
const grad=(id,...clrs)=>'<linearGradient id="soc'+id+'" x1="0.3" y1="0" x2="0.48" y2="1">'+clrs.map((c,i)=>'<stop offset="'+i/(clrs.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
const ease=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t));
const label=(x,y,txt,size=24,kind='#244e43',anchor='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="'+kind+'" font-size="'+size+'" font-weight="700">'+txt+'</text>';
const birdDefs=grad('crown','#b46b40','#955037','#523423')+
  grad('body','#735344','#ac8362','#e0c3a1','#f6e8cf','#c6b49b')+
  grad('wing','#ad7043','#8e5e3c','#49382d','#372f2d')+
  grad('tail','#3c342f','#574539','#765337')+
  grad('sky','#b8dcde','#e2ede1','#fff5d5')+
  grad('hill','#afc8a3','#7da28a')+grad('lawn','#c5ce83','#f6e8ac','#e1d396');
const crown=
  path('M-33 6 Q-33 -31 -5 -34 Q24 -37 30 -9 Q33 8 21 19 Q3 35 -19 23Z',fill('crown'))+
  path('M-36 6 Q-19 7 -10 -7 Q-1 -12 6 -11 L25 -13 L30 -9 L28 8 Q24 31 5 34 L-20 26 L-31 19 L-25 16 L-34 14Z','#f9ebd6')+
  path('M0 -6 Q17 -13 26 -12 L36 -6 L34 1 Q19 2 21 8 Q26 18 20 28 L13 33 Q7 28 10 20 L12 22 Q8 10 16 7 L17 -2 Q11 2 0 -6','#312923')+
  path('M-14 5 Q-10 -3 -3 2 Q5 5 4 14 Q-10 20 -14 5','#392e2a')+
  path('M24 -11 Q38 -9 49 -3 L27 0Z','#282824')+
  path('M26 1 L49 -3 Q37 4 25 6Z','#615045')+
  ink('M24 -10L41 -5M-17 -25Q-8 -31 3 -30M-21 -21L-16 -24','#ffe2ba',1.5,'opacity=".42"')+
  oval(11,-7,6.7,6.7,'#be9268')+oval(11,-7,5.3,5.3,'#131917')+oval(13,-9,1.8,1.8,'white');
const wing=
  path('M0 0 Q-29 -22 -61 -5 L-90 13 L-95 19 Q-32 29 -1 14 Q8 6 0 0',fill('wing'))+
  ink('M-3 7 Q-20 22 -68 17M-9 3Q-27 18 -74 12M-15 -2 Q-37 10 -61 8M-40 4L-52 3','#c89564',2)+
  path('M-8 3 Q-25 -12 -46 -6 L-69 3 Q-28 15 -8 3','#69432c')+
  path('M-21 -6 L-63 2 Q-34 6 -21 -6 M-27 0 L-47 6 Q-32 9 -27 0','#392e2a')+
  ink('M-36 -10Q-26 -6 -28 7 M-45 -8 Q-39 -5 -40 6','#f2d8b0',3)+
  ink('M-63 20L-91 18 M-18 14 Q-24 18 -44 20','#c8a473',1);
const meadow='<rect width="800" height="440" fill="'+fill('sky')+'"/>'+
  path('M0 131 Q66 95 160 121 T344 127 Q433 97 574 124 T800 97V260H0Z','#c3d6bd')+
  path('M0 100 Q61 110 164 164 Q287 195 470 167 T800 140 V285H0Z',fill('hill'))+
  many(23,i=>group((i*71)%861-16,171+23*Math.sin(i*2),path('M-45 25Q-59 -12 -37 -19 Q-45 -37 -22 -40Q-6 -63 10 -43Q34 -57 36 -26Q59 -12 39 22Z',['#84ad8e','#a4b77a','#749a7e','#bdc389'][i%4]),.68+i%5*.13,0,'opacity=".67"'))+
  path('M0 197 Q172 169 386 203 T800 182V440H0Z',fill('lawn'))+
  many(50,i=>group(i*173%831-15,222+i*211%238,
    i%5?path('M-16 0 Q-3 -3 11 0 Q4 2 -16 0',i%2?'#fdf0c4':'#acb96f'):
       path('M-7 2L-16 -9 Q-7 -7 -3 -1 L-4 -16 L0 -5 L9 -12 L3 0Z','#879f59'),
    .45+(i%5)*.15,0,'opacity=".52"'));
const herb=(x,y,h,dir=1)=>group(x,y,ink('M0 0Q16 -46 3 -96','#547b49',2)+
  path('M8 -27Q34 -61 38 -49 Q39 -36 8 -27M8 -42Q-23 -54 -20 -66 Q-14 -77 8 -42M7 -71Q14 -92 26 -98 Q36 -84 7 -71',fill('hill'))+
  many(6,i=>group(4,-99,oval(0,-9,5,10,i%2?'#fff8da':'#fff2bb'),1,i*60))+oval(4,-99,7,7,'#d68a30'),dir*h+' '+h);
const fringe=path('M0 404Q127 382 206 451H0M800 377Q738 413 615 445H800Z','#92ae70')+
  herb(46,438,1.3)+herb(15,441,.8)+herb(128,458,.75,-1)+herb(776,435,1.54,-1)+herb(717,445,.9,-1);
const shades=['#1a635c','#ac501e','#554e8e'];
function bird(id,x,y,dir,k,t,peek=0,fly=0,hop=0){
  const w=fly*Math.sin(26*t), angle=56*peek+Math.sin(3*t+id)*1.6-4*fly;
  const legs=many(2,j=>group(12-22*j,20,
      ink('M0 -2L-8 13 L-5 50 M-15 53L-5 50 L9 52 M-5 50L6 55',j?'#6c4031':'#995938',3.2)+
      ink('M-8 13L-5 47','#dea37c',1.2),.68,fly*68+hop*(j?35:-35)));
  const flap=fly*(43+w*47);
  const body=path('M-44 -14L-116 8L-109 16L-118 21L-102 24L-28 5Z',fill('tail'))+
    ink('M-58 3L-103 19M-57 -4L-111 9','#b69c75',1.5)+
    path('M-76 -2 Q-61 -12 -35 -22 Q-6 -37 37 -22 Q60 -14 50 13 Q40 41 -1 33 Q-29 29 -51 12Z',fill('body'))+
    ink('M-32 13L-24 18M-20 15L-15 18M-18 22L-13 24M-3 26L5 26M35 14L40 8','#fff5da',2,'opacity=".64"')+
    group(34,-27,crown,.98,Math.sin(t*3+2*id)*3+peek*9)+
    group(10,-8,wing,1+fly*.22,flap-7);
  return oval(x-4,y+55*k,79*k,10*k,'#496341','opacity="'+(.17*(1-fly))+'"')+
    group(x,y-hop*13,legs+group(0,0,body,1,angle),dir*k+' '+k)+
    group(x+dir*34*k,y+((k<.95)?63:77)*k,oval(0,0,20,20,shades[id],'stroke="white" stroke-width="2"')+label(0,9,'ABC'[id],26,'white'));
}
function tag(x,y,text,width){
  return group(x,y,'<rect x="'+(-width/2)+'" y="-24" width="'+width+'" height="48" rx="10" fill="#fffef7" opacity=".94"/>'+label(0,9,text,25));
}
const elapsed=s=>s.start==null?-1:s.t-s.start;
const ramp=(t,a,b)=>ease((t-a)/(b-a));
function flock(s){
  const t=elapsed(s),u=s.t;
  if(s.mode===0){
    const enter=ramp(t,0,1.65),chase=ramp(t,1.48,2.95),flight=ramp(t,1.66,2.89),ret=ramp(t,3.08,4.35);
    return '<ellipse cx="283" cy="260" rx="235" ry="123" fill="#d6ffcb" fill-opacity=".32" stroke="#2b7060" stroke-width="4" stroke-dasharray="10 8"/>'+
      tag(259,80,'A の縄張り',168)+ink('M259 104V136','#2b7060')+
      bird(0,173+228*chase-196*ret,260,t>=3.06&&t<4.34?-1:1,1.15,u,0,0,
        (chase>0&&chase<1||ret>0&&ret<1)?Math.abs(Math.sin(u*11)):0)+
      bird(1,661-199*enter+209*flight,221-37*flight,t>=1.66?1:-1,1.12,u,0,
        4*flight*(1-flight),Math.abs(Math.sin(enter*Math.PI*4)))+
      (chase>.02&&flight<.8?ink('M367 149L380 109M385 158L419 129M350 149L340 117','#a94823',5):'');
  }
  if(s.mode===1){
    const visit=idx=>ramp(t,idx*2,idx*2+.7)-ramp(t,idx*2+1.29,idx*2+2);
    const eat=idx=>ramp(t,idx*2+.7,idx*2+.98)-ramp(t,idx*2+1.12,idx*2+1.29);
    const hop=i=>Math.abs(Math.sin(visit(i)*Math.PI*3));
    return (t>5.95?tag(398,40,'餌をとる順位　A ＞ B ＞ C',368):'')+
      oval(393,329,62,14,'#856035','opacity=".18"')+
      many(24,i=>t<i%3*2+1?group(365+i*13%56,318+i*11%18,oval(0,0,8,4,i%2?'#c77b1f':'#e4a63a','stroke="#88552d" stroke-width="1.5"')+ink('M-4 -1H1','#ffed92',2),1,145*i):'')+
      bird(2,396+73*visit(2),132+138*visit(2),-1,.99,u,eat(2),0,hop(2))+
      bird(0,146+157*visit(0),267,1,1.17,u,eat(0),0,hop(0))+
      bird(1,662-189*visit(1),266,-1,1.13,u,eat(1),0,hop(1));
  }
  const go=(i,x,y,endX,endY,lag)=>{
    const d=ramp(t,lag,lag+2.7);
    const fly=ramp(t,lag,lag+.24)*(1-ramp(t,lag+2.33,lag+2.7));
    const X=x+(endX-x)*d,Y=y+(endY-y)*d-42*Math.sin(Math.PI*d);
    return ink('M'+x+' '+y+' Q'+(x+endX)/2+' '+((y+endY)/2-84)+' '+endX+' '+endY,'#fffdf0',4,'stroke-dasharray="5 13"')+
      bird(i,X,Y,1,.9,u,0,fly,0);
  };
  return go(2,189,341,495,341,1.05)+go(0,129,154,331,154,.72)+go(1,392,186,673,175,0);
}
register({
  id:'group',title:'鳥の群れの社会行動',question:'餌を先にとる鳥と、群れを先導する鳥は同じだろうか？',
  controls:[{key:'mode',label:'観察する行動',options:['縄張り','順位制','リーダー制'],value:0}],
  actions:['行動を観察する'],
  note:'縄張りは、餌場や繁殖場所などを他個体から守る範囲。順位制では個体間の優劣によって、餌や繁殖相手を得る優先順位が決まる。どちらも種内競争による争いを減らすことがある。リーダー制では、特定の個体が群れの移動などを導く。',
  ask:'B が最初に移動したことだけで、B がリーダーといえるだろうか？',
  answer:'最初に移動しても、他個体がついてくるとは限らない。B の動きに応じて群れが同じ方向に移動するか、何度も観察して確かめる。',
  init(s){s.start=null},change(s){s.start=null},act(s){s.start=s.t},
  frame(s){return '<defs>'+birdDefs+'</defs>'+meadow+flock(s)+fringe},
  result(s){
    const t=elapsed(s);
    if(t<0)return ['点線は A が守る範囲。B がこの中に入ると、A はどう動く？','地面の餌に最初に近づくのはどの個体だろう？','A・B・C のうち、どの個体の移動にほかの鳥が続く？'][s.mode];
    if(s.mode===0)return t<1.5?'B が A の縄張りに入ろうとしている。':t<3.1?'A が B を追い払う。':'B は外に退き、A は縄張りの中に戻る。';
    if(s.mode===1)return t<1.9?'上位の A が先に餌をとる。':t<3.95?'A が離れると B が餌をとる。':'この群れでは A → B → C の順に餌をとる。';
    return t<.7?'B が先に動き出す。':'B が先導し、A と C が続く。餌を先にとる A と、群れを導く B は別の個体だ。';
  }
});
// The diagram shows care given to a larva. The graph expresses an evolutionary
// comparison, never an individual worker's decision to help a particular sister.
const wax=grad('wax','#fae9af','#eab36a','#e2a05b')+
  grad('honey','#a5552c','#d47833','#edab49','#f4cb70')+
  grad('brood','#7a4129','#a65529','#d98b3c')+
  grad('abd','#ecb143','#ffce68','#b96826')+
  grad('stripe','#8c6546','#473526','#322a23')+
  grad('fur','#f9c663','#d29635','#834617','#4a3827')+
  grad('head','#796243','#342c22','#1f211c')+
  grad('eye','#8f816a','#2b2e29','#111a18')+
  grad('shell','#ffffff','#ffeed2','#d5ad72')+
  grad('aile','#d9ece3','#fff7d7','#f2ede2');
const hex='M-39 -18Q-39 -23 -34 -26L-5 -43Q0 -46 5 -43L34 -26Q39 -23 39 -18V18Q39 23 34 26L5 43Q0 46 -5 43L-34 26Q-39 23 -39 18Z';
const comb='<rect width="800" height="440" fill="'+fill('wax')+'"/>'+
  '<defs><pattern id="socComb" width="246" height="142" patternUnits="userSpaceOnUse">'+
  many(3,j=>many(5,i=>group((i-1)*82+4+(j%2?41:0),j*71+10,
    path(hex,fill(((j%2)*2+i%3)%4<2?'honey':'brood'),'stroke="#f7d883" stroke-width="3"')+
    ink('M-36 19 L0 41L33 21','#ffdc85',3,'opacity=".6"'))))+
  '</pattern></defs><rect width="800" height="440" fill="url(#socComb)"/>'+
  '<rect width="800" height="440" fill="#fff1c5" opacity=".25"/>';
const grub=path(hex,fill('brood'),'stroke="#ffe49c" stroke-width="5"')+
  oval(0,4,33,31,'#d59b52')+
  many(10,i=>group(0,0,oval(0,18,5+i*.75,8+i*.68,fill('shell'),'stroke="#d8b988" stroke-width=".7"'),1,-121+i*29))+
  oval(-8,-17,7,6,'#e7c086')+oval(-5,-20,2.5,1.6,'#8a552a');
const beeWing=path('M0 0 C-28 -25 -118 -62 -136 -30 C-151 2 -94 16 -56 8Z',fill('aile'),'stroke="#776b4b" stroke-width="2" fill-opacity=".91"')+
  ink('M0 0Q-51 -26 -103 -30L-130 -22 M-6 0L-50 -8L-74 -25L-89 -15L-78 -6L-50 -8L-58 7M-78 -6L-95 9M-89 -15L-113 -24L-127 -1 M-113 -24 L-103 -30 M-49 -8 L-40 -18','#887b59',1.4)+
  ink('M-69 -29 Q-121 -46 -130 -27','#fff',3);
const abdomen=path('M-30 -11 Q-59 -48 -113 -20 Q-137 -6 -146 11 Q-127 26 -96 31 Q-49 36 -30 8Z',fill('abd'),'stroke="#714c29" stroke-width="2"')+
  path('M-40 -18Q-50 -19 -44 22L-32 10L-29 -11Z M-59 -28Q-78 -4 -59 28L-75 31 Q-96 -2 -72 -30Z M-90 -27 Q-113 -5 -98 30L-112 27Q-126 1 -107 -22Z M-128 -9Q-130 10 -125 21L-146 11Z',fill('stripe'))+
  ink('M-109 -16Q-84 -32 -59 -24M-131 1L-123 -7','#fddf96',2.5,'opacity=".68"');
function nurse(t){
  const nod=(Math.sin(t*3)+1)/2;
  const head=oval(0,0,26,29,fill('head'))+
    ink('M10 -18L19 -47L41 -61 M16 -8 L39 -26L60 -23','#33271c',3.8)+
    oval(-5,0,14,21,fill('eye'),'transform="rotate(-25)"')+
    oval(-10,-9,3,5,'#fff','opacity=".65"')+
    path('M4 24L29 47L17 20Z','#5f3e20')+ink('M10 24Q17 34 23 34','#302518',3.5);
  const legs=many(2,j=>group(0,0,
    ink('M-17 10L-43 46L-80 51L-91 72L-100 74 M-3 18L0 55L-29 78L-25 83 M16 13L31 48L52 52L57 62','#463627',6)+
    ink('M-44 45L-74 49','#926235',11),j===0?'.94 .91':'1 1',j===0?16:0));
  return group(209,188,legs+abdomen+
    oval(-6,-2,41,36,fill('fur'))+
    many(30,i=>group(-6,-1,ink('M-1 -29L0 -37',i%2?'#b9752b':'#efbe5a',1.6),1,i*12))+
    group(40,10+2*nod,head,1,6*nod)+
    group(-3,-13,beeWing,.96,5+3*Math.sin(t*3))+
    group(0,-20,beeWing,1,24+4*Math.cos(t*3)),1.31,17);
}
function kinChart(s){
  const r=s.related ? .75 : .25,rb=r*s.b,delta=rb-s.c;
  const bar=(y,val,color,txt)=>label(414,y,txt,24,'#344941','start')+
    label(738,y,String(val),26,color,'end')+
    '<rect x="414" y="'+(y+13)+'" width="324" height="18" rx="5" fill="#e8e6d9"/>'+
    '<rect x="414" y="'+(y+13)+'" width="'+(val*54)+'" height="18" rx="5" fill="'+color+'"/>';
  return '<rect x="382" y="29" width="388" height="382" rx="19" fill="#fffdf4" fill-opacity=".97"/>'+
    label(576,82,'ハミルトンの法則',27)+
    bar(145,rb,'#177568','血縁度 × 利益  rB')+bar(230,s.c,'#a04e29','自分の損失  C')+
    ink('M414 291H738','#d7d8c8')+
    label(576,337,r+' × '+s.b+' − '+s.c+' ＝ '+(delta>0?'+':'')+delta,27)+
    label(576,382,delta>0?'rB ＞ C':delta<0?'rB ＜ C':'rB ＝ C',29,delta>0?'#177568':'#8d4629');
}
register({
  id:'kin',title:'働きバチの利他行動と血縁選択',question:'自分で子を残さず、血縁個体を助ける行動はどうして進化するのだろう？',
  controls:[{key:'related',label:'姉妹の血縁度 r',options:['異父 0.25','同父 0.75'],value:1},
    {key:'b',label:'相手の利益 B',min:1,max:8,step:1,value:4,unit:''},
    {key:'c',label:'自分の損失 C',min:1,max:6,step:1,value:2,unit:''}],
  actions:[],
  note:'利他行動は、自分の直接適応度（自ら子孫を残す度合い）を下げて、他個体の適応度を高める行動。ミツバチの働きバチはふつう不妊で、女王バチの子を育てる。血縁個体が共通の遺伝子を残すことで、こうした行動が進化しうる仕組みを血縁選択という。\nハミルトンの法則 rB ＞ C で、B と C は繁殖への効果を同じ単位で表した仮の値。働きバチが姉妹の血縁度を判断して世話をするという意味ではない。',
  ask:'B ＝ 4、C ＝ 2 のとき、姉妹の父親が同じ場合と違う場合で結果が変わるのはなぜ？',
  answer:'ミツバチの雄は染色体を１組もつ。父親が同じ姉妹は、父由来の遺伝子をすべて共有する。母が同じで、親世代の個体間には血縁がないと仮定すると、同父では rB ＝ 3、異父では rB ＝ 1 となり、C を超えるのは同父の場合だけ。',
  init(){},
  frame(s){return '<defs>'+wax+'</defs>'+comb+group(250,323,grub,1.41)+nurse(s.t)+
    tag(292,57,'働きバチ',135)+tag(106,337,'姉妹の幼虫',155)+kinChart(s)},
  result(s){
    const rb=(s.related ? .75 : .25)*s.b,d=rb-s.c;
    return 'rB − C ＝ '+(d>0?'+':'')+d+'。'+(d>0?'この条件では、利他行動をもたらす遺伝子が集団内で広がりうる。':d<0?'この条件では、血縁個体を助ける効果が自分の損失を下回る。':'この条件では、血縁個体を助ける効果と自分の損失がつり合う。');
  }
});
})();
