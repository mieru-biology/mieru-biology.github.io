// Western gorillas. The display shows one possible departure and a protective response.
(() => {
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const path=(d,color,more='')=>'<path d="'+d+'" fill="'+color+'" '+more+'/>';
const line=(d,color,w=1.5,alpha=1)=>path(d,'none','stroke="'+color+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" opacity="'+alpha+'"');
const oval=(x,y,w,h,c,a=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+c+'" opacity="'+a+'"/>';
const group=(x,y,v,k=1,a=0)=>'<g transform="translate('+x+' '+y+')rotate('+a+')scale('+k+')">'+v+'</g>';
const def=(key,v)=>'<g id="go-'+key+'">'+v+'</g>';
const use=key=>'<use href="#go-'+key+'"/>';
const paint=id=>'url(#go-'+id+')';
const grad=(id,colors,x=.16,y=1)=>'<linearGradient id="go-'+id+'" x2="'+x+'" y2="'+y+'">'+colors.split(' ').map((c,i,all)=>'<stop offset="'+i/(all.length-1)+'" stop-color="#'+c+'"/>').join('')+'</linearGradient>';
const ramp=(val,a,b)=>{let t=Math.max(0,Math.min(1,(val-a)/(b-a)));return t*t*(3-2*t)};
const colors=grad('sky','f2f5ce c0dbbb 8bbc9e')+grad('grass','91b477 d2d589 dabc7d c9ba76')+
 grad('fern','b5d775 4e9762 165b4a')+grad('under','88c778 2c7961 145345')+grad('tree','275946 537854 7e8e56',1,.1)+
 grad('fur','68615a 424244 2a2d33 131e25',.7,.74)+
 grad('mane','735f4f 434044 292b30 1d2429')+grad('silver','eceddf b9c4c6 7a8890 42474e')+
 grad('face','555459 3d3e43 171f26',.38,.8)+grad('skin','8c8180 594f4e 303035',.52,.73)+
 grad('uppercoat','606066 383d44 232b31',.92,.2)+grad('leg','51525b 34393e 21272b',.85,.15);
const leaf=path('M0 0C-21 -29 -11 -61 2 -70C14 -53 20 -15 0 0',paint('fern'))+
 line('M0 -2Q3 -34 2 -66','#dce995',1.2,.64);
const plant=(x,y,k,s=0)=>group(x,y,repeat(7,i=>group(0,0,leaf,.62+.45*(1-Math.abs(i-3)/3)+.09*Math.cos(i+s),i*22-66+s)),k);
const fern=group(0,0,line('M0 0Q-4 -56 10 -116','#46764a',2)+repeat(13,i=>{
 const x=i*i*.064-2.5,y=-16-i*8;
 return group(x,y,path('M0 0Q-21 -2 -29 -22Q-8 -19 0 0 M0 0Q28 0 35 -19Q15 -18 0 0',paint('under')),1.16-.064*i,i*.64)
}));
const backdrop='<rect width="800" height="440" fill="'+paint('sky')+'"/>'+
 repeat(22,i=>group(i*83%876-38,0,path('M-17 -7Q4 93 -19 251H17Q13 106 23 78L56 29L20 62L19 -9Z',i%2?'#4c876c':'#82a97e','opacity=".22"'),.45+i%7*.11,7*Math.sin(i)))+
 repeat(14,i=>group(i*117%885-25,150+26*Math.sin(i),path('M-99 74Q-110 9 -75 21Q-83 -28 -45 -17Q-34 -50 13 -34Q43 -42 50 3Q89 -7 87 62Z',i%2?'#8fb77d':'#57976e','opacity=".55"')))+
 repeat(5,i=>path('M'+(341+i*66)+' 0l'+(10+i*17)+' 0 -216 298 -78 0Z','#ffffe1','opacity=".15"'))+
 repeat(8,i=>group(25+i*100,234,fern,.68+.25*Math.cos(i),i%2?22:-37))+
 path('M0 187Q90 213 203 200Q317 191 450 217T800 171V440H0Z',paint('grass'))+
 path('M-4 269Q123 287 342 252T806 226L808 380Q619 319 390 350T-4 374Z','#e8d090','opacity=".51"')+
 repeat(81,i=>group(i*173%854-32,232+i*239%210,i%7?oval(0,0,i%13+2,1.6,i%2?'#f8ecae':'#919b58',.56):path('M-25 3Q-18 -8 7 -1L31 -9Q22 11 -25 3','#849451'),.57+.31*Math.cos(i),i%13-6))+
 [0,1].map((s)=>group(s*800,0,
  path('M-6 -3H85Q50 54 43 103Q42 194 105 243Q41 223 31 214Q44 237 -8 279Z',paint('tree'))+
  line('M40 1Q-10 163 43 213M9 62Q21 139 11 202','#a8af60',3,.53)+
  group(83,233,fern,1.45,38)+plant(28,258,1.32,12)+
  line('M163 -5 Q146 72 25 77M156 -4Q105 75 77 113','#447445',2.3)+
  repeat(9,i=>group(34+17*i,77-i*.93*i,leaf,.39,i%2?137:212))+
  repeat(8,i=>group(32+25*i,-21,leaf,1.32-i*.08,116+14*i)),s?'-1 1':1)).join('')+
 repeat(24,i=>group(i*43%845-20,205+Math.sin(i)*12,path('M0 0L-29 -35L-7 -15L-19 -47L1 -24L12 -57L15 -24L34 -42L26 0Z','#699953','opacity=".67"'),.42+Math.abs(Math.sin(i*7))*.47));
const fringe=group(8,456,fern,1.05,31)+plant(26,459,.93,10)+group(819,467,fern,1.37,-42)+plant(789,461,1.28,-5)+
 repeat(15,i=>group(i*71%805,444,path('M-16 -2L-29 -22Q-13 -17 -6 -7L-5 -24L4 -9L20 -19L11 0Z','#768946'),.44+i%4*.12));
const hair=(x,y,angle,k=1,col='#959496')=>group(x,y,path('M-4 -3L-6 8L-1 1L0 10L4 3L8 7L6 -3Z',col,'opacity=".43"'),k,angle);
const trunk=path('M-97 -67Q-118 -87 -100 -112Q-81 -134 -46 -134L-50 -138L-21 -142Q1 -163 42 -174Q68 -185 100 -158Q106 -89 82 -74Q52 -47 4 -43Q-57 -38 -97 -67Z',paint('fur'))+
 path('M-85 -64Q-40 -78 11 -66Q58 -56 81 -99Q57 -42 9 -43L-12 -38L-8 -42Q-60 -40 -85 -64','#1e262c')+
 line('M-97 -111Q-81 -130 -47 -131T-2 -151','#a49174',3,.63);
const saddle=path('M-104 -91Q-110 -108 -94 -120Q-77 -133 -48 -134L-53 -137Q-29 -137 -7 -148L11 -156L3 -147L22 -153Q-4 -118 2 -97L-5 -99L-2 -89L-12 -94Q-45 -104 -90 -74Z',paint('silver'))+
 repeat(9,i=>line('M'+(-89+i*11)+' '+(-121-i*2.7)+'l-5 9 -1 -5 -4 10','#ece9d7',1.3,.45));
const head=path('M-52 -12Q-34 -30 -26 -42Q-15 -54 9 -47Q34 -44 41 -22Q42 -3 54 16Q55 46 12 48L-15 51L-11 45L-20 48L-19 39Q-50 32 -52 -12',paint('mane'))+
 line('M-38 -27Q-28 -51 1 -48Q22 -46 28 -36','#a0876c',2.7,.77)+
 hair(-29,-25,28,1,'#9e8c76')+hair(-16,-34,20,.85,'#99816c')+hair(1,-41,17,.74,'#a6937d')+
 path('M4 -21Q16 -32 33 -23Q47 -17 44 -5Q38 -3 45 3Q58 8 55 23Q56 45 30 47Q6 45 5 35Q-9 19 -4 1Z',paint('face'))+
 oval(-14,10,9.1,11,'#4a4748')+oval(-13,10,6,7.7,'#202328')+
 line('M-19 15Q-23 0 -13 1M-15 13Q-18 4 -10 8','#746a66',1.7)+
 path('M7 -2Q9 -24 24 -14Q35 -22 44 -11Q43 -3 36 4L12 8Z','#151a20')+
 path('M12 36C6 23 18 12 20 10Q36 0 47 9Q62 21 53 35Q48 47 34 46Q19 45 12 36',paint('skin'))+
 path('M18 6Q24 1 30 3L36 1Q46 0 51 11Q53 18 39 19Q32 23 19 17Q12 13 18 6',paint('face'))+
 path('M21 9Q29 7 32 15Q27 18 21 14Q18 11 21 9M43 7Q51 12 40 15Q38 10 43 7','#0e1013')+
 line('M16 20Q9 24 16 36M21 21Q38 26 49 20M24 40Q38 45 48 38','#26262a',1.6,.7)+
 line('M18 33Q28 29 42 31L54 29','#17191e',2.7)+line('M26 34L48 33','#a38877',1.2,.64)+
 oval(17,-5,5,4,'#ae7843')+oval(37,-7,4,3.6,'#ae7843')+
 oval(18,-5,3.6,3.9,'#100f11')+oval(38,-7,2.9,3.3,'#100f11')+
 oval(19,-6.6,1.3,1.2,'white')+oval(38,-8.3,1.1,1,'white')+
 path('M1 -8Q3 -24 23 -18Q31 -25 43 -18L46 -12Q32 -16 27 -10L23 -8Q12 -15 1 -8','#393b41')+
 line('M7 -17Q14 -20 23 -16M31 -18Q38 -21 42 -17M32 4L35 4M20 6L25 5','#89817a',1.5,.68)+
 line('M8 12L10 25M13 6L17 4','#9c8c7d',1.4,.38);
const limbs={
 thigh:path('M-30 11Q-41 -28 -5 -33Q30 -38 35 -11Q39 16 22 53Q18 81 -6 80Q-28 73 -30 11',paint('leg'))+
 line('M-28 -11Q-11 -37 19 -23','#74747c',2.6,.44)+hair(-20,8,-14,.74,'#818184')+hair(-10,24,-9,.69,'#757477'),
 calf:path('M-19 7C-14 -29 27 -19 22 7Q23 25 9 60L-12 61Q-22 36 -19 7',paint('leg'))+
 line('M-15 16Q-14 36 -10 44','#7f807b',1.7,.51),
 upper:path('M-31 27C-51 -28 -9 -54 28 -28Q48 -3 29 45L21 82Q-6 99 -23 75L-25 54L-29 61Z',paint('uppercoat'))+
 line('M-25 -20Q-3 -44 22 -26','#7b7b7d',2.5,.74)+
 hair(-19,11,-5,.75,'#8e8e8b')+hair(-6,-4,-18,1,'#98928d')+hair(-9,24,-25,.64,'#98928d')+
 path('M5 12Q26 4 28 0Q30 24 11 53L16 23L10 32Z','#1d242c','opacity=".56"'),
 fore:path('M-23 1Q-12 -27 14 -16Q31 -2 22 26L14 57L-13 60L-20 39L-26 44Q-28 24 -23 1',paint('leg'))+
 path('M-21 4Q-15 -11 -2 -11L-9 22L-18 36Z','#76767c','opacity=".3"')+hair(-10,17,-13,.71,'#939295'),
 fist:path('M-14 2Q-14 -16 -3 -14Q11 -15 15 -2Q24 1 19 13Q18 18 13 16L-10 16Q-17 12 -14 2',paint('skin'))+
 line('M-8 14V8M0 15V7M8 14V6M16 14V6M-14 1L12 -2','#272328',2),
 foot:path('M-12 -2Q-18 6 -10 9H28Q33 1 22 -1L9 -8Q8 -15 -2 -15Q-13 -14 -12 -2',paint('skin'))+line('M13 8L15 3M20 8L21 4','#24262a',2),
};
const defs='<defs>'+colors+def('body',trunk)+def('saddle',saddle)+def('head',head)+def('front',fringe)+
 Object.keys(limbs).map(k=>def(k,limbs[k])).join('')+'</defs>';
// A knuckle or foot stays fixed in the stance phase and swings forward in recovery.
// Thighs bend towards the front, elbows towards the back.
function gait(arm,far,phase,moving,vertical){
 const stride=108, cycle=(phase+(arm?.18:.44)+(far?.5:0))%1, swing=cycle>.62;
 const u=(cycle-.62)/.38, base=arm?79:-79;
 const v=swing?Math.sin(Math.PI*u):0;
 const shifted=stride*(swing?-.31-.38*u+ramp(u,0,1):.31-cycle);
 const x=base+moving*shifted+(1-moving)*(arm?far?29:-12:far?23:-15);
 const y=(arm?-16:-9)-(far?8:0)-v*moving*17;
 const a=(arm?33:-72)+(far?13:0), b=(arm?-130:-87)+vertical;
 const dx=x-a,dy=y-b,d=Math.hypot(dx,dy);
 const bend=arm?-1:1;
 const r1=arm?75:56,r2=arm?66:53;
 const q=(d*d+r1*r1-r2*r2)/(2*d);
 const off=Math.sqrt(Math.max(0,r1*r1-q*q))*bend;
 const jx=a+(dx*q+dy*off)/d,jy=b+(dy*q-dx*off)/d;
 const segment=(id,x1,y1,x2,y2,length)=>group(x1,y1,use(id),'1 '+(Math.hypot(x2-x1,y2-y1)/length),-Math.atan2(x2-x1,y2-y1)*180/Math.PI);
 return segment(arm?'upper':'thigh',a,b,jx,jy,arm?75:56)+
   segment(arm?'fore':'calf',jx,jy,x,y,arm?55:57)+
   group(x,y,use(arm?'fist':'foot'),1,18*v*moving);
}
function gorilla({kind,x,y,size,clock,advance,progress,dir=1,call=0,guard=0}){
 const adult=kind==='leader'||kind==='visitor',kid=kind==='young';
 const moving=ramp(progress,0,.08)*(1-ramp(progress,.92,1));
 const phase=Math.abs(advance)/size/108;
 const bob=1.6*Math.sin(clock*2.5+x*.001)+3.1*moving*Math.sin(phase*Math.PI*4)-5*guard;
 const dark='<g opacity=".91">'+gait(false,true,phase,moving,bob)+gait(true,true,phase,moving,bob)+'</g>';
 const headScale=kid?1.17:adult?1:.94;
 const blink=(clock+(kid?1.45:kind==='leader'?0:2.7))%4.7<.115&&clock>.4;
 const expression=use('head')+
   (blink?line('M12 -5H22M33 -7H41','#14191e',8):'')+
   (call>.1?oval(38,31,13,call*2.8,'#1b1a1f'):'');
 const nod=1.8*Math.sin(clock*2)+moving*3*Math.cos(phase*6.28)-guard*10-call*6;
 return oval(x,y+2,119*size,13*size,'#574d31',.19)+
  group(x,y,dark+group(0,bob,use('body')+(adult?use('saddle'):''))+
    gait(false,false,phase,moving,bob)+gait(true,false,phase,moving,bob)+
    group(82,(adult?-148:-143)+bob,expression,headScale+' '+(headScale*(adult?1:.91)),nod)+
    (call>0?repeat(3,i=>line('M'+(149+i*15)+' -142q15 16 0 32','#226454',5,call*(1-i*.21))):''),dir*size+' '+size);
}
const tag=(x,y,text,width,color='#215542')=>group(x,y,
 '<rect x="'+(-width/2)+'" y="-23" width="'+width+'" height="45" rx="11" fill="#fffef6" opacity=".96"/>'+
 '<text y="9" font-size="25" text-anchor="middle" fill="'+color+'" font-weight="700">'+text+'</text>');
const point=(x,y,reach,text,width,col='#215542')=>line('M'+x+' '+(y+17)+'v'+(reach-17),col,2)+
 oval(x,y+reach,6,6,'#fffef5')+oval(x,y+reach,3.8,3.8,col)+tag(x,y,text,width,col);
const elapsed=s=>s.start===null?-1:s.t-s.start;
const pulse=(t,b)=>Math.sin(Math.PI*ramp(t,b,b+.94));
function scene(s){
 const t=elapsed(s),d=s.event===1;
 const go=(a,b)=>ramp(t,a,b);
 const m=d?go(1.37,3.3):go(1.7,5.36),f=d?0:go(2.48,6.12),j=d?go(1.47,3.75):go(2.94,6.64);
 const mx=d?316+92*m:347+276*m,fx=d?94:107+252*f,jx=d?371-178*j:144+258*j;
 const v=go(0,1.85),vx=908-231*v;
 const travel=(kind,x,y,size,advance,progress,dir=1,call=0,guard=0)=>gorilla({kind,x,y,size,clock:s.t,advance,progress,dir,call,guard});
 const leader=travel('leader',mx,d?315:351,1,d?92*m:276*m,m,1,d?0:pulse(t,.77),d?go(2.9,3.4):0);
 const female=travel('female',fx,d?303:275,.70,252*f,f,1,d?0:pulse(t,.02));
 const young=travel('young',jx,405,.47,d?178*j:258*j,j,d?-1:1);
 const intruder=d&&v>0?travel('visitor',vx,340,.84,231*v,v,-1):'';
 let keys=point(mx-24,53,d?134:171,'シルバーバック',212);
 if(d){
   keys+=point(fx,88,125,'メス',78);
   if(t>1.12)keys+=point(Math.min(696,vx),113,118,'群れ外のオス',174,'#973e22');
   keys+=line('M'+(jx+36)+' 381h25','#215542',2)+tag(jx+82,381,'子',50);
 }else{
   keys+=point(fx,79,107,'メス',78)+line('M'+(jx-36)+' 381h-20','#215542',2)+tag(jx-80,381,'子',50);
 }
 return female+intruder+leader+young+use('front')+keys;
}
register({
 id:'gorilla',title:'ゴリラのリーダー制',
 question:'群れが移動するときと、危険が迫ったときで、リーダーはどう動く？',
 controls:[{key:'event',label:'観察する場面',options:['群れの移動','群れの防衛'],value:0}],
 actions:['行動を観察する'],
 note:'リーダー制とは、特定の個体が群れの移動を導いたり、危険から仲間を守ったりするしくみ。ゴリラでは、背の毛が銀色になった成熟オス（シルバーバック）がリーダーを務めることが多い。\n野生のニシゴリラでは、メスも進路に影響を与え、出発のタイミングには複数の個体の鳴き声が関わることが報告されている。',
 ask:'この観察だけで「リーダーが単独で出発の時刻を決めた」といえるだろうか？',
 answer:'最初に歩き始めたのはオスだが、その前にメスも声を出している。出発前にどの個体がいつ鳴いたか、誰が先に歩き、何頭が続いたかを繰り返し調べたい。',
 init(s){s.start=null},change(s){s.start=null},act(s){s.start=s.t},
 background:defs+backdrop,frame:scene,
 result(s){
  const t=elapsed(s);
  if(s.event)return t<0?'群れの外から別のオスが近づいたら、子とリーダーの位置はどう変わる？':
    t<1.37?'右から群れ外のオスが近づいてくる。':t<3.3?'子はメスの方に移動し、リーダーは近づくオスの方に進む。':
    'リーダーが子と群れ外のオスの間に立ち、子を守る。';
  return t<0?'移動前に声を出す個体と、最初に歩き出す個体に注目しよう。':
    t<1.7?'メスとリーダーが声を出す。図では声を曲線で表している。':
    t<2.48?'リーダーが先に歩き出す。':'リーダーの進んだ方向にメスと子が続き、群れがまとまって移動する。';
 }
});
})();
