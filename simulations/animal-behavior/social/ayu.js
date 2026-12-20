// The dotted outline represents the defended feeding ground, not a physical barrier.
(() => {
 const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const use=id=>'<use href="#ay-'+id+'"/>';
 const paint=id=>'url(#ay-'+id+')';
 const p=(d,c,attrs='')=>'<path d="'+d+'" fill="'+c+'" '+attrs+'/>';
 const line=(d,c,w=1,attrs='')=>p(d,'none','stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+attrs);
 const group=(x,y,contents,trans='',attrs='')=>'<g transform="translate('+x+' '+y+') '+trans+'" '+attrs+'>'+contents+'</g>';
 const ell=(x,y,w,h,c,attrs='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+c+'" '+attrs+'/>';
 const text=(x,y,t,c='#174b44',size=25)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+size+'" fill="'+c+'" font-weight="700">'+t+'</text>';
 const grad=(id,colors,dir='x2="0" y2="1"')=>'<linearGradient id="ay-'+id+'" '+dir+'>'+colors.split(' ').map((c,i,a)=>'<stop offset="'+i/(a.length-1)+'" stop-color="#'+c+'"/>').join('')+'</linearGradient>';
 let seed=29814;
 const rnd=()=> (seed=seed*16807%2147483647)/2147483647;
 const {sin,cos,PI}=Math;
 const defs=grad('river','d7f7e8 9edbda 79c3c7 4d98a5 386f79')+
   grad('shale','ccdbbc 95b1a6 658f8e 406b74 224856','x1=".43" x2=".58" y2="1"')+
   grad('sand','f6dda7 d1b47f 958e71 475e5e','x1=".4" x2=".64" y2="1"')+
   grad('deep','9fbfb2 7ab1aa 558994 365e71')+
   grad('mint','dbdfb1 afc98e 809d7a 476862 1b424c')+
   grad('food','d5d96b 8ba53e 6a8839 425828')+
   grad('flank','0b3844 377365 648b59 92ae76 b9cdc2 fffff1 f5f8df a3b2a8')+
   grad('flank2','21444d 387578 679282 92aea1 c5d5c9 ffffee eef3e7 98adb5')+
   grad('lip','9e9f45 f0d75f cda868')+grad('iris','d2a139 fff399 fff8c1 8d722b')+
   grad('ray','17333b 365757 768a61 d5bf49')+grad('pectoral','547260 8c9238 fad351 ffb126')+
   grad('tail','3a5355 a9a77c e8c250 8a9c68 294052','x2="1" y2=".2"')+
   '<linearGradient id="ay-light" x2="0" y2="1"><stop stop-color="#fffedf" stop-opacity=".88"/><stop offset="1" stop-color="#f5ffe2" stop-opacity="0"/></linearGradient>';
 function stone(i) {
   const h=-.23-rnd()*.29;
   const d='M-1 .06 Q-1.08 -.26 -.45 '+h+' C-.17 '+(h-.13)+' .6 '+h+' .79 -.19 Q1.15 .08 .88 .18 Q.6 .33 -.31 .31 Q-.87 .28 -1 .06Z';
   return '<g id="ay-s'+i+'">'+ell(0,.24,1.03,.16,'#18475790')+
    p(d,paint(['shale','sand','deep','mint'][i%4]))+
    line('M-.92 -.09Q-.81 -.23 -.44 '+(h+.04)+'Q-.14 '+(h-.04)+' .11 '+(h+.015),'#f4ffea',.026,'opacity=".45"')+
    rep(11,()=>ell(rnd()*1.45-.74,rnd()*.34-.18,.015+rnd()*.033,.006+rnd()*.014,rnd()<.5?'#071e203d':'#fffce749'))+
    line('M-.95 -.01q.53 -.19 .78 .02t.76 -.05l.21 .04','#fffcce',.025,'opacity=".15"')+'</g>';
 }
 const bed=rep(6,k=>rep([17,19,19,16,16,10][k],i=>{
   const x=(i-.24)*[56,51,48,63,64,106][k]+rnd()*27,y=283+k*29+rnd()*23;
   const r=19+7*k+rnd()*(20+k*3);
   return group(x,y,use('s'+Math.floor(rnd()*8)),'rotate('+(rnd()*22-11)+')scale('+r+' '+(r*(.54+rnd()*.64))+')');
 }));
 const mossyRock=ell(266,365,150,31,'#123a4966')+
  p('M112 349C122 315 165 295 209 282Q304 258 375 306Q399 321 408 352Q393 389 286 389Q162 396 112 349',paint('shale'))+
  p('M113 348Q146 359 179 352Q218 338 231 354Q275 376 320 353L371 343L397 328Q399 342 408 352Q376 397 230 388Q147 383 113 348Z','#18384c28')+
  line('M144 344Q186 346 204 336T311 338T384 328','#f2eeac',3,'opacity=".41"')+
  p('M121 333Q153 297 204 284Q301 254 379 309L380 317Q348 313 334 323Q319 316 291 327Q277 326 257 321Q236 321 201 331Q180 322 168 330Q152 328 121 343Z',paint('food'))+
  rep(118,i=>{
   const x=146+rnd()*224,y=277+(x-258)**2*.0025+rnd()*(40-((x-258)**2*.0022));
   return ell(x,y,rnd()*4.2+1,1+rnd()*2.35,['#526f2b88','#c5cc5988','#365f397d','#ebef9d7e'][i%4]);
  })+
  rep(9,i=>{const x=137+i*27;return line('M'+x+' '+(282+(x-258)**2*.0026)+'q11 -8 22 -2','#dded7a',2.4,'opacity=".7"')});
 const border='M54 173C90 98 178 82 268 82C402 82 489 123 488 222C488 319 403 391 278 402C126 416 19 347 31 247Q35 211 54 173Z';
 const background='<rect width="800" height="440" fill="'+paint('river')+'"/>'+
   rep(23,i=>{const x=68*i-180;return p('M'+x+' -12l'+(15+96*rnd())+' 0 -290 416 -140 0Z',paint('light'),'opacity="'+(.08+.2*rnd())+'"')})+
   rep(60,i=>line('M'+(rnd()*910-65)+' '+(4+rnd()**2*48)+' q30 '+(rnd()*9-4)+' '+(24+rnd()*105)+' 0',i%3?'#fffde4':'#58c9c1',1+rnd()*3,'opacity=".49"'))+
   rep(90,i=>ell(800*rnd(),30+rnd()*242,1.1+rnd()*2.5,.46+rnd()*1.1,'#f8ffde8c'))+
   '<g opacity=".24">'+rep(12,i=>group(i*80,263+35*rnd(),use('s'+2*(i%2)),'scale('+(50+80*rnd())+')'))+'</g>'+
   '<g opacity=".58">'+bed+'</g>'+
   group(64,370,use('s0'),'rotate(12) scale(107 118)')+
   group(743,327,use('s3'),'rotate(-8) scale(157 134)')+
   group(706,423,use('s1'),'rotate(8) scale(132 125)')+
   group(511,409,use('s6'),'rotate(-14) scale(87 90)')+
   group(57,435,use('s6'),'rotate(8) scale(136 118)')+
   group(370,444,use('s4'),'rotate(12) scale(85 109)')+
   p(border,'#ffffcf23')+
   line(border,'#f7ffec',6,'opacity=".9"')+
   line(border,'#19665a',4.3,'stroke-dasharray="12 12"')+
   mossyRock+
   '<rect x="150" y="23" width="204" height="48" rx="24" fill="#166450"/>'+text(252,56,'A のなわばり','#fff',26)+
   line('M362 316L419 363H481','#143d40',5)+line('M362 316L419 363H481','#fffde9',2.3)+ell(362,316,6,6,'#fffff1','stroke="#20514a" stroke-width="2.5"')+
   '<rect x="457" y="339" width="255" height="48" rx="19" fill="#fffff0" fill-opacity=".95"/>'+text(584,372,'石の表面の付着藻類');
 // A mature ayu has a deeply forked tail, one soft dorsal fin and a small adipose fin.
 const body='M-87 -8C-54 -9 -24 -23 17 -24Q57 -25 88 -15Q100 -11 113 -4L111 4Q94 19 54 24Q13 28 -39 16Q-60 10 -87 8Z';
 const fins=p('M15 -20Q-3 -52 -13 -51Q-31 -43 -38 -39Q-36 -28 -34 -17Z',paint('ray'),'stroke="#244d48" stroke-width="1.2"')+
   rep(10,i=>line('M'+(12-i*4.9)+' '+(-23+i*.5)+'L'+(-11-i*2.9)+' '+(-50+i*1.25),'#0c3538',1.25,'opacity=".74"'))+
   p('M-57 -11Q-62 -24 -72 -22L-69 -13L-73 -10Z','#e1a72d','stroke="#425747" stroke-width="1.3"')+
   line('M-71 -21Q-65 -22 -62 -18','#ffa92f',2.9)+
   p('M-35 13Q-46 31 -73 29L-66 10 M-1 20Q-18 38 -32 34L-18 18Z',paint('pectoral'),'stroke="#6d6c3a" stroke-width="1.4"')+
   rep(8,i=>line('M'+(-38-4*i)+' 11l'+(-15+1.1*i)+' 16','#6a6826',1,'opacity=".66"'));
 const glitter=rep(195,i=>ell(rnd()*150-85,rnd()*42-23,1.2,.65,i%3?'#fffcd369':'#203e3545'))+
   line('M-85 -2Q-12 -6 67 -3','#fdfde2',1.5,'opacity=".65"');
 const ayuBody=(n)=>'<g id="ay-body'+n+'">'+fins+
   p(body,paint(n?'flank2':'flank'),'stroke="#184748" stroke-width="1.6"')+
   '<g clip-path="url(#ay-clip)">'+glitter+
   p('M74 -19Q85 1 68 22L110 15L123 -6Z','#bbc8996b')+
   ell(51,-4,6,14,n?'#f4da65ac':'#ffca13','transform="rotate(-13 51 -4)"')+
   ell(51,-7,3,9,n?'#ffffac66':'#fff476')+
   line('M68 -14Q78 1 65 15L73 19M73 -11Q80 2 71 14','#2c5451',1.8)+
   line('M66 -13Q75 1 63 15M79 0Q80 12 74 13','#fff5bc',1.3)+
   p('M92 6L111 -6L119 -2L112 10Z',paint('lip'))+
   line('M114 -3L99 6L93 5','#324237',2.1)+
   ell(91,-6,8.5,8.5,'#183432')+ell(91,-6,7.1,7.1,paint('iris'))+
   ell(92,-6,5.1,5.1,'#11252c')+ell(94,-8,1.7,1.7,'#fff')+ell(104,-6,1.25,1.25,'#314f46')+'</g></g>';
 const fan=p('M5 -8Q-16 -13 -45 -36Q-42 -19 -27 0Q-40 17 -45 34Q-20 13 5 8Z',paint('tail'),'stroke="#285555" stroke-width="1.6"')+
   rep(15,i=>{const a=(i-7)/7;return line('M4 '+a*7+'Q-14 '+a*9+' '+(-27-Math.abs(a)*17)+' '+a*33,'#385453',1.15,'opacity=".79"')});
 const pec=p('M1 0Q-4 -4 -35 7Q-31 16 -24 17Q-9 13 1 0Z',paint('pectoral'),'stroke="#8f6b20" stroke-width="1.1"')+
   rep(5,i=>line('M0 0L'+(-34+i*2.2)+' '+(7+i*2.25),'#9f6317',.77));
 const front=ell(0,0,18,24,paint('flank'),'stroke="#253942" stroke-width="1.5"')+
   [-1,1].map(m=>group(0,0,ell(14,-4,4,7,'#21373b')+ell(15,-6,1,2,'#fff')+p('M15 9Q28 17 33 8L15 4Z',paint('pectoral')),'scale('+m+' 1)')).join('')+
   line('M-10 5Q0 8 10 5','#5f5426',2.5);
 const sceneBG='<defs>'+defs+rep(8,stone)+'<clipPath id="ay-clip">'+p(body,'white')+'</clipPath>'+
   '<g id="ay-fan">'+fan+'</g><g id="ay-pec">'+pec+'</g><g id="ay-front">'+front+'</g>'+ayuBody(0)+ayuBody(1)+'</defs>'+background;
 const ease=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)};
 function fish(n,x,y,angle,side,phase) {
   const wave=sin(phase),r=1-.06*n,dir=cos(side*PI),width=Math.abs(dir);
   const body=group(-81,0,use('fan'),'rotate('+(6*wave)+')scale('+(1+.13*wave)+' 1)')+
    use('body'+n)+group(61,7,use('pec'),'rotate('+(8*wave)+')');
   const labelY=Math.max(n?36:102,y-81-r*Math.max(0,Math.abs(angle)-13)*1.45);
   const fill=n?'#9f4d19':'#126556';
   return group(x,y,group(0,0,body,'scale('+dir+' 1)','opacity="'+ease(width/.31)+'"')+
     (width<.45?group(0,0,use('front'),'','opacity="'+(1-ease(width/.45))+'"'):''),'rotate('+angle+')scale('+r+')')+
     ell(x,labelY,19,19,fill,'stroke="#fffff7" stroke-width="3"')+
     text(x,labelY+9,n?'B':'A','#fff',25);
 }
 const reset=s=>s.start=null;
 const elapsed=s=>s.start===null?-1:s.t-s.start;
 register({
   id:'ayu',title:'アユのなわばり',
   question:'別のアユが餌場に近づくと、なわばりをもつアユはどう動く？',
   controls:[{key:'entry',label:'アユ B が近づく場所',options:['なわばりの中','なわばりの外'],value:0}],
   actions:['B を近づける'],
   note:'なわばりは、餌場や繁殖場所などを確保するために、同種の他個体を排除して守る空間。川でなわばりをもつアユは、石に付着した藻類をくし状の歯でこそぎ取って食べる。別のアユが入り込むと、追い払って餌場を守る。\n点線は守る範囲を模式的に示したもの。実際のなわばりに目に見える境界はない。',
   ask:'なわばりを守ることで、アユにはどんな利益と負担が生じるだろう？',
   answer:'石についた藻類をほかのアユに食べられにくくなる。一方、侵入者を追う間は餌を食べる時間が減り、泳ぐためのエネルギーも使う。',
   init:reset,change:reset,act(s){s.start=s.t},background:sceneBG,
   frame(s){
     const t=s.t,u=elapsed(s),inside=s.entry===0;
     const e=(a,b)=>ease((u-a)/(b-a));
     const arrive=e(.1,2.55),retreat=e(2.92,4.55),turn=e(2.54,3.19);
     const chase=inside ? .17*e(1.88,2.66)+.83*e(3.23,4.48):0,home=e(4.68,6.67),rise=inside?e(1.55,2.38)*(1-e(6.24,7.1)):0;
     const graze=(.5+.5*cos(t*2.35))**2*(1-rise);
     const ax=177+chase*(217-217*home)+8*sin(t*1.88)*(1-rise)+13*graze;
     const ay=212+4*cos(t*1.62)*(1-graze)+14*graze-27*rise-3*sin(PI*home)*chase;
     const sideA=inside?e(4.25,4.84)-e(6.31,6.98):0;
     const bx=656-(inside?218:35)*arrive+((inside?218:35)+5)*retreat+5*sin(t*1.38);
     const by=181+4*sin(t*2.1)-16*sin(PI*arrive)-38*sin(PI*retreat);
     const a=fish(0,ax,ay,6+20*graze-10*rise+2*sin(2*t),sideA,6*t+12*chase+11*home);
     const b=fish(1,bx,by,2.5*sin(t*2.2)-10*sin(2*PI*retreat),1-turn,7*t+9*retreat);
     const current=rep(18,i=>{const x=860-(t*(28+i*3)+193*i)%932, y=39+(i*59)%236+3*cos(t+i);
      return line('M'+x+' '+y+'l'+(i%4*6+3)+' 0','#fffdec',1+i%3*.45,'opacity=".58"')});
     const scrape=graze>.82?rep(6,i=>ell(ax+94-i*5,ay+49+sin(3*t+i)*4,2.2,1.25,'#9bb041')):'';
     return current+scrape+a+b;
   },
   result(s){
     const u=elapsed(s);
     if(u<0)return 'A は石についた藻類を食べている。点線は A が守る範囲を表す。';
     if(!s.entry){
      if(u<1.13)return 'B が A の餌場に近づいている。';
      if(u<2.93)return 'B がなわばりに入ってきた。A は餌を食べるのをやめ、B に向かう。';
      if(u<4.55)return 'A が B を追い、B はなわばりの外へ逃げる。';
      if(u<7.1)return '追い払いを終えた A が、餌場に戻る。';
      return 'A が B を追い払い、再び石の表面の藻類を食べ始めた。';
     }
     return u<2.9?'B は点線の外側を泳いでいる。A はどうしているだろう？':'B がなわばりの外にいるとき、A は追いかけずに餌を食べ続けた。';
   }
 });
})();
