// A decaying log viewed from above. Adult reproductives and two non-reproductive castes.
// The local origin of each insect is its thorax. All three pairs of legs attach there.
(() => {
 const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const both=f=>[1,-1].map(f).join('');
 const group=(tr,svg,extra='')=>'<g transform="'+tr+'" '+extra+'>'+svg+'</g>';
 const tr=(x,y,k=1,angle=0)=>'translate('+x+' '+y+') rotate('+angle+') scale('+k+')';
 const outline=(d,c,w=1)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" fill="none"/>';
 const fill=(d,c,edge='none',w=1)=>'<path d="'+d+'" fill="'+c+'" stroke="'+edge+'" stroke-width="'+w+'"/>';
 const oval=(x,y,w,h,c,edge='none',r=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+c+'" stroke="'+edge+'" stroke-width="'+r+'"/>';
 const col=id=>'url(#tmg-'+id+')';
 const use=id=>'<use href="#tm-'+id+'"/>';
 const def=(id,svg)=>'<g id="tm-'+id+'">'+svg+'</g>';
 const grad=(name,colors,radial=false)=>{
  const tag=radial?'radialGradient':'linearGradient';
  return '<'+tag+' id="tmg-'+name+'" '+(radial?'cx=".46" cy=".36" r=".69"':'x2="0" y2="1"')+'>'+
   colors.split(' ').map((c,i,a)=>'<stop offset="'+i/(a.length-1)+'" stop-color="#'+c+'"/>').join('')+'</'+tag+'>';
 };
 const ease=q=>(q=Math.max(0,Math.min(q,1)),q*q*(3-2*q));
 const sin=Math.sin;
 const gradSet=grad('wood','b77a46 d19c60 b97543 9a5433')+
   grad('chamber','f9e8c3 f8dfab e6b778 d19a57',true)+
   grad('cream','a9723d f8d395 fff8df f2d59d d3a566 a76732')+
   grad('abd','d49153 f6dfb7 fff9e1 ffeccc e3bf85 b57b4d')+
   grad('king','301816 8c5733 5c3525 331e1c 1b1514')+
   grad('cap','e0a24c f6da94 deb269 b87336',true)+
   grad('orange','b46229 faac40 d87421 b85513 803419')+
   grad('ant','231b22 696261 403839 27232a 14121c')+
   grad('jaw','331b15 76432a 362322')+grad('food','fff799 fac53e d86814',true)+
   grad('egg','fffdf9 fffade e5d7a5',true);
 // The galleries are inset into a band of exposed wood grain.
 const room='M-15 96Q75 97 140 65C231 17 336 37 432 59S655 88 712 82Q766 77 817 58V180Q682 158 678 221C674 284 786 273 817 270V365Q758 365 658 392C498 433 271 356 180 388Q58 422 -14 372V242C82 250 137 173 -14 184Z';
 const shell=room=>'<rect width="800" height="440" fill="'+col('wood')+'"/>'+
    rep(45,i=>outline('M-5 '+(10*i)+'q90 -3 142 -14t162 -6 138 9 111 -2 156 4 129 -11',i%2?'#ffe5a156':'#89432260',i%3?1.5:3.3))+
    rep(30,i=>{const x=(109*i+11)%820,y=(i*173+9)%440;return fill('M'+x+' '+y+'l-24 -1 75 -3 -25 3 -58 6Z','#6f2c2456')})+
    outline(room,'#f2bf78',13)+fill(room,'#8e512b','#a2653e',3)+
    group('translate(0 7) scale(1 .975)',fill(room,'#bb7e41','#794327',1.8))+
    group('translate(0 16) scale(1 .943)',fill(room,col('chamber')))+
    rep(135,i=>{let x=(i*8617)%806,y=(i*409+41)%437;return oval(x,y,1.3+3*(i%4)/4,i%3+1,i%2?'#82422433':'#fff0be77')})+
    rep(19,i=>{const x=15+i*47,y=346-84*sin(i*4.55),k=.5+Math.abs(sin(i*4.4));return group(tr(x,y,k,75*sin(i*7)),fill('M-13 -4L5 -1L9 4L-3 3 Z','#cd915b88')+outline('M-11 -3L8 3','#ffecad99',1))});
 function abdomen(type){
   const royal=type==='queen', dark=type==='king', n=9;
   const size=royal?227:dark?96:83, w=royal?52:dark?24:20;
   const profile=[.46,.68,.86,.96,1,.99,.91,.77,.54,.2];
   const pos=i=>-21-size*i/n;
   const color=dark?'king':royal?'abd':'cream', edge=dark?'#23181a':'#a46732';
   const xy=(i,sign)=>pos(i)+' '+w*profile[i]*sign;
   const outlineD='M'+xy(0,-1)+rep(n,i=>'L'+xy(i+1,-1))+'q-8 '+w*.2+' 0 '+w*.4+rep(n,i=>'L'+xy(n-1-i,1))+'Z';
   let body=both(m=>outline('M'+pos(9)+' '+m*3+'l-5 '+m*3,edge,1.6))+fill(outlineD,col(color),edge,1.4);
   if(!royal&&!dark)body+=oval(-65,1,24,8,'#a3723752');
   for(let i=n-1;i>=0;i--){
     const x=pos(i),a=w*profile[i],b=w*profile[i+1],dx=size/n;
     const end='M'+(x-dx)+' '+(-b)+'q-6 '+b+' 0 '+2*b;
     body+=outline(end,dark?'#be8d54':'#b97a40',royal?1.45:1)+
       outline('M'+(x-2)+' '+(-a*.67)+'l'+(-dx+3)+' '+((a-b)*.61),dark?'#ce9a69aa':'#fffdf5b8',royal?4.7:1.9);
     if(royal)body+=fill('M'+(x-3)+' '+(-a*.51)+' q-5 '+(a*.51)+' 0 '+a*1.02+' l-6 -1 q-6 '+(-a*.49)+' 0 '+(-a*.98)+'Z',col('king'))+
       both(m=>oval(x-12,m*a*.77,1.9,1.4,'#9d5c3f'));
   }
   return body;
 }
 function plates(dark){
   return [-17,-4,10].map((v,i)=>group(tr(v,0,i===2?1.07:1),
    fill('M-8 -12Q1 -17 9 -11Q4 0 9 11Q1 17 -8 12Q-11 0 -8 -12Z',col(dark?'king':'cream'),dark?'#2d1b16':'#946032',1.2)+
    outline('M-6 -7Q-3 -12 5 -10',dark?'#ca9066':'#fffbeb',1.4)+
    (dark&&i<2?both(m=>group('scale(1 '+m+')',fill('M4 8Q-3 8 -10 12L-14 18L5 14Z','#895838','#4e3421',.9)+outline('M2 10L-10 14','#dfb974',.65))):''))).join('');
 }
 const head=kind=>{
   const soldier=kind==='soldier',dark=kind==='king'||kind==='queen';
   if(soldier)return fill('M17 -9Q18 -25 34 -27Q77 -29 84 -20Q91 0 84 20Q77 29 34 27Q18 25 17 9Z',col('orange'),'#783113',1.3)+
     outline('M24 -13Q25 -20 34 -21L68 -21','#ffd784',2)+
     fill('M27 -10Q30 -18 50 -16L76 -16Q47 -11 27 -10','#ffe1908c')+
     outline('M31 1H61L78 13M61 1L78 -12','#86341299',1)+
     fill('M78 -10Q91 -9 95 -7L95 7Q91 9 78 10Q86 0 78 -10',col('orange'),'#92491d');
   return oval(37,0,23,19,col(dark?'king':'cap'),dark?'#281615':'#8a5123',1.25)+
     (dark?both(m=>oval(42,m*15,5.5,3.8,'#171519','#d5a16e',.8)+oval(44,m*15,1.6,1,'#fff4ce')):'')+
     outline('M22 -9Q27 -17 37 -16',dark?'#d8ac79':'#fbebbb',1.9)+
     fill('M52 -8L61 -6L63 0L61 6L52 8Q55 0 52 -8',col(dark?'king':'cream'),'#875529',.8);
 };
 const jaw=fill('M-7 -3C8 1 31 2 47 -15C37 6 8 12 -3 8Z',col('jaw'),'#251514',1.1)+outline('M0 1Q13 4 30 -2','#b27a50',1);
 const antenna=c=>outline('M0 0Q23 25 48 16',c,1.25)+
   rep(15,i=>{const a=i/14;return oval(46*a+2*a*a,50*a-34*a*a,1.64,1.64,c,'#ffc778',.38)});
 const egg=oval(0,2,16,8,'#803b1a55')+oval(0,0,15,8.5,col('egg'),'#a88757',1.2)+oval(2,-4,8,2,'white');
 const ant=oval(-58,0,32,22,col('ant'),'#2e2020')+
    oval(-26,0,8,6,col('ant'))+oval(-4,0,19,11,col('ant'))+oval(11,0,11,12,col('ant'))+
    oval(36,0,20,19,col('ant'),'#1f1917')+both(m=>oval(40,m*14,5,3.7,'#100e14')+oval(41,m*14,1,1,'#d8d1ba')+
     group('scale(1 '+m+')',fill('M48 9Q58 18 66 0Q59 5 48 2','#3d2a20')));
 const defs=def('close',shell(room.replace('V180Q682 158 678 221C674 284 786 273 817 270','V270').replace('V242C82 250 137 173 -14 184','V184')))+def('jaw',jaw)+def('egg',egg)+def('ant',ant)+
   ['worker','soldier','queen','king'].map(type=>def(type,abdomen(type)+plates(type==='king'||type==='queen')+head(type))).join('')+
   def('fine',antenna('#824921'))+def('copper',antenna('#a65a2a'));
 // Tripods move in alternating phases. Hind legs have a longer stride.
 function legs(t,motion,color,gleam){
  return both(m=>group('scale(1 '+m+')',rep(3,i=>{
    const s=m*(i===1?-1:1)*motion*sin(t*14),start=14-14*i;
    const knee=start+[17,1,-20][i]+s*5,ankle=knee+[9,-13,-20][i]+s*4;
    const y=(i===0?35:40)+3*s;
    const d='M'+start+' 8L'+knee+' 24L'+ankle+' '+y;
    return outline(d,color,4.7)+outline(d,gleam,2.4)+
     outline('M'+ankle+' '+y+'l'+[12,1,-12][i]+' 6 l'+[5,4,-4][i]+' 1',color,2.15);
  })));
 }
 function insect(type,x,y,k,angle,t,motion=0,gape=0){
   const enemy=type==='ant',soldier=type==='soldier',pale=type==='worker'||soldier;
   const edge=enemy?'#1d141b':pale?'#8e5223':'#482215',lit=enemy?'#62554f':pale?'#ffdf9e':'#bc7948';
   const position=tr(x,y,k,angle);
   const feelers=both(m=>group('scale(1 '+m+') translate('+(soldier?'76 18':'49 12')+') rotate('+(12+10*sin(t*4+m))+')',
      enemy?outline('M0 0L13 19L43 23','#302729',2.3):use(pale?'copper':'fine')));
   const fangs=enemy?'':both(m=>group('scale(1 '+m+') translate('+(soldier?'84 14':'56 6')+') rotate('+(gape*21-3)+') scale('+(soldier?1:.23)+')',use('jaw')));
   const depth=type==='queen'?oval(-126,5,132,52,'#7d4b233e'):oval(-24,5,79,19,'#753f233d');
   return group(position,depth+legs(t,motion,edge,lit)+fangs+use(type)+feelers);
 }
 function tag(x,y,str,tx,ty,highlight=false){
   const width=str.length*25+36;
   return outline('M'+x+' '+y+'L'+tx+' '+ty,'#625139',2)+oval(tx,ty,5,5,'#264936','#fffcea',2)+
    '<rect x="'+(x-width/2)+'" y="'+(y-22)+'" width="'+width+'" height="44" rx="13" fill="'+(highlight?'#245e46':'#fffdf4')+'"/>'+
    '<text x="'+x+'" y="'+(y+9)+'" font-size="25" font-weight="700" fill="'+(highlight?'white':'#263c31')+'" text-anchor="middle">'+str+'</text>';
 }
 const clutch=(x,y,k)=>group(tr(x,y,k),[[0,0,15],[-10,-13,20],[21,-4,-35],[13,10,8],[0,17,-30],[-21,10,-22],[3,-3,-15]].map(([a,b,r])=>group(tr(a,b,1,r),use('egg'))).join(''));
 const worker=(...args)=>insect('worker',...args);
 const royal=(...args)=>insect('queen',...args);
 const guard=(...args)=>insect('soldier',...args);
 const king=(...args)=>insect('king',...args);
 function overview(s){
   const t=s.t;
   return clutch(78,251,.95)+clutch(243,330,.68)+
     worker(135+30*sin(.9*t),132,.67,5,t,.81)+worker(320+14*sin(t),100,.57,169,t+.3,.64)+
     guard(610,139,.82,0,t,0,.4+.17*sin(3*t))+
     royal(375,237,.8,0,t)+king(502,330,.83,176,t+.85)+
     worker(475+10*Math.cos(t*1.6),237,.68,180,t,.49)+worker(700,309,.65,-27,t+3,.15)+
     worker(169,324,.7,34,t,0,.24)+
     tag(137,49,'働きアリ',135+30*sin(.9*t),113,s.role===0)+tag(621,49,'兵アリ',650,122,s.role===1)+
     tag(315,160,'女王',304,204,s.role===2)+tag(564,393,'王',551,343,s.role===2);
 }
 function feed(t){
   const walk=ease(t/2.1)-ease((t-4.6)/1.75);
   const give=ease((t-2)/.38)-ease((t-4)/.35);
   const x=199+73*walk;
   return worker(x,219,1.55,0,t,Math.abs(sin(walk*Math.PI)),give*.35)+
      royal(452,219,1.2,180,t+.75,0,.28*give)+
      (give?group(tr(373+3*sin((t-2)*3),219,give),oval(0,0,10,8,col('food'),'#965120',1)+oval(1,-3,3,2,'#fff9be')):'')+
      tag(175,79,'働きアリ',x-36,193,true)+tag(599,83,'女王',595,155)+
      (give>.24?tag(377,357,'口移しで給餌',376,235,true):'');
 }
 function defend(t){
   const run=ease((t-.5)/1.4)-ease((t-5.5)/1.3),approach=ease(t/1.86)-ease((t-3.1)/1.52);
   const gape=.08+.9*(ease((t-.6)/.85)-ease((t-2.35)/.42))+.61*(ease((t-2.95)/.3)-ease((t-4.52)/.65));
   const x=222+68*run,y=648-64*approach;
   return guard(x,220,1.61,0,t,sin(run*Math.PI),gape)+
    insect('ant',y,220,1.32,180,t+.35,sin(approach*Math.PI))+
    tag(256,78,'兵アリ',x+55,182,true)+tag(629,79,'外敵のアリ',y-24,193)+
    tag(448,365,'大あご',x+175,247+17*gape);
 }
 function brood(t){
   const lay=ease((t-.5)/2.2),step=ease((t-1.4)/1.9)-ease((t-5.35)/1.95);
   const kx=452-56*step;
   return clutch(74,189,1.16)+
     (lay>0?group(tr(149-46*lay,173+26*lay,.55+.72*lay,15),use('egg')):'')+
     royal(510,171,1.45,0,t)+king(kx,325,1.38,180,t+.9,sin(Math.PI*step))+
     tag(313,50,'女王の腹部',303,102,true)+tag(594,78,'女王',560,146,true)+
     tag(272,373,'王',kx-25,343,true)+tag(80,287,'卵',90,212);
 }
 register({
   id:'termite',title:'シロアリの分業',
   question:'同じ巣で暮らすシロアリの頭や腹の形は、仕事とどう関係するだろう？',
   controls:[{key:'role',label:'観察する階級',options:['働きアリ','兵アリ','女王と王'],value:0}],
   actions:['仕事を拡大','巣全体に戻る'],
   note:'社会性昆虫のシロアリでは、役割に応じて形態や生理機能が異なる集団（階級）が分業する。働きアリは餌集めや育児、兵アリは防衛、女王と王は繁殖を担う。\nヤマトシロアリの巣を上から見た模式図。個体数や体の大きさの比は簡略化した。',
   ask:'大あごの発達した兵アリだけでは、なぜ巣を維持できないのだろう？',
   answer:'兵アリの大あごは防衛に適し、自分で木を食べるのには向かない。働きアリから餌を受け取る必要があり、兵アリ自身は繁殖もしない。',
   background:'<defs>'+gradSet+defs+'</defs>'+shell(room),
   init(s){s.zoom=false;s.start=0},
   change(s){s.start=s.t},
   act(s,i){s.zoom=i===0;s.start=s.t},
   frame(s){return s.zoom?use('close')+[feed,defend,brood][s.role]((s.t-s.start)%7.5):overview(s)},
   result(s){
     if(!s.zoom)return ['働きアリは木を食べ、仲間にも餌を与える。口もとの動きを拡大してみよう。','兵アリは大きな頭と長い大あごをもつ。外敵が近づくとどうするだろう？','女王と王はどちらも繁殖を担う。2匹の腹部を比べてみよう。'][s.role];
     const t=(s.t-s.start)%7.5;
     if(!s.role)return t<2?'働きアリが女王に近づく。':t<4.5?'働きアリが女王に餌を口移しで渡す。':'働きアリは、女王や王のために特別な餌をつくる。';
     if(s.role===1)return t<1.9?'外敵のアリが巣に近づくと、兵アリが大あごを開く。':t<3.15?'兵アリが大あごを使って外敵の侵入を防ぐ。':'外敵が引き下がり、兵アリは通路を守る。';
     return '女王は卵巣が発達して腹部が大きくなり、多くの卵を産む。王は巣で暮らし、女王と交尾する。';
   }
 });
})();
