// Pairwise interactions in two independent, illustrative groups of three females.
(() => {
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const p=(d,c,a='')=>'<path d="'+d+'" fill="'+c+'" '+a+'/>';
const l=(d,c,w=1.6,a='')=>p(d,'none','stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+a);
const e=(x,y,w,h,c,a='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+c+'" '+a+'/>';
const g=(x,y,draw,rot=0,s=1)=>'<g transform="translate('+x+' '+y+') rotate('+rot+') scale('+s+')">'+draw+'</g>';
const def=(name,draw)=>'<g id="rk-'+name+'">'+draw+'</g>';
const use=name=>'<use href="#rk-'+name+'"/>';
const paint=name=>'url(#rk-'+name+')';
const grad=(name,list,dir='x2=".25" y2="1"')=>{
 const colors=list.split(' ');
 return '<linearGradient id="rk-'+name+'" '+dir+'>'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="#'+c+'"/>').join('')+'</linearGradient>';
};
const txt=(x,y,value,fill,size=24)=>'<text text-anchor="middle" x="'+x+'" y="'+y+'" font-size="'+size+'" font-weight="700" fill="'+fill+'">'+value+'</text>';
const clamp=t=>Math.max(0,Math.min(1,t));
const ramp=(t,a,b)=>{const q=clamp((t-a)/(b-a));return q*q*(3-2*q)};
const pulse=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d));
const {sin,cos,PI}=Math;
const horizon=grad('sky','a2d5e5 e0f2ed fef7d5','x2="0" y2="1"')+
 grad('maple','a7c9cb e0e4c7 ffe9ae','x2="0" y2="1"')+
 grad('yard','bdd182 d8d28e f2d697 e6bf82')+grad('woods','afac67 e2bb73 f2d49b e4bd80')+
 grad('wood','f8da98 c99864 b7865a')+grad('trunk','695449 8c7252 514839','x2="1" y2="0"');
const leaf=p('M0 0Q-8 -9 3 -21 Q12 -10 0 0','#f2c441')+l('M0 1L2 -13','#b78a40',1.2);
function landscape(forest){
 const colors=forest?['#a69c5a','#df973e','#cdb34d','#9e9454','#bd6e3c']:['#93b587','#669d74','#bdce80','#a6c476','#849e59'];
 const branches=['M60 289Q78 160 44 -15L5 -10Q33 136 4 287Z','M47 154Q42 76 163 -10H145Q50 42 24 105Z','M50 187Q140 37 296 -8L252 -12Q161 11 38 146Z'];
 const bush=(x,y,k,j)=>g(x,y,many(11,i=>e(36*sin(i*121),26*cos(i*17),25+i%5,21+i%4,colors[(j+Math.floor(i/5))%5])),0,k);
 const edge=forest?branches.map(d=>p(d,paint('trunk'))).join('')+many(7,i=>bush(i*47,5+sin(2*i)*23,1-i*.059,2+i%3)):
   many(2,i=>g(0,152+54*i,p('M0 0H800V20H0Z',paint('wood'))+l('M0 3H800','#fce9bd',3)+l('M0 20H800','#966e44',2)))+
   many(8,i=>g(i*108+21,121,p('M-14 143V7L0 0 14 7V143Z',paint('wood'))+l('M-12 141V8L0 2L14 8','#f5daa2',3)+e(0,41,2.5,2.5,'#976948')+e(0,95,2.5,2.5,'#976948')));
 const meadow=forest?edge+g(800,0,edge,0,'-1 1'):edge;
 return '<rect width="800" height="271" fill="'+paint(forest?'maple':'sky')+'"/>'+
  p('M0 103Q95 57 214 113T411 111Q545 54 660 90Q739 135 800 99V257H0Z',forest?'#a5b69f':'#b2d2b3')+
  p('M0 116Q105 92 224 143T521 145Q653 100 800 143V250H0Z',forest?'#879e82':'#97b69b')+
  '<g opacity=".68">'+many(18,i=>bush(i*50,184+26*sin(i*.92),.8+.38*sin(14*i),i%5))+'</g>'+
  meadow+p('M0 232Q172 221 384 237T800 222V440H0Z',paint(forest?'woods':'yard'))+
  many(32,i=>g(i*53%823,230+i*11%25,p('M-18 1Q-23 -7 -23 -11L-10 -4L-16 -24Q-4 -18 -3 -8L4 -28L7 -9L17 -16L10 -1',colors[i%5]),0,.4+(i%4)*.2))+
  many(100,i=>e(i*113%823,267+i*211%174,2+i%10,1.5,i%3?'#ae743b44':'#fff3c7a3'))+
  many(32,i=>g(i*281%870-22,272+i*216%166,forest?leaf:p('M-10 1L-14 -12L-5 -4L-5 -15L0 -2L7 -11L4 1Z','#839b49'),forest?i*163:i%4*11-21,.42+(i%8)*.065));
}
const colors=['#13665b','#aa491b','#51488b'];
const eye=e(0,0,7.6,7.7,'#522f21')+e(.2,0,5.9,6.2,'#e5a541')+e(1,0,4.5,5,'#201c15')+e(2,-2,1.8,1.8,'#fff');
const grain=many(19,i=>g(sin(i*54)*29,cos(i*109)*7, e(0,0,5.6,3.6,'#d79630','stroke="#9d6023" stroke-width="1"')+l('M-3 -1L2 -1','#fff0aa',2),i*67));
const nut=p('M-7 1Q-10 -10 0 -10Q10 -10 8 0Q7 8 0 10Q-6 8 -7 1', '#a25d2c','stroke="#71421e" stroke-width="1.5"')+
 p('M-9 -2Q-11 -13 1 -13Q11 -11 10 -3Q1 0 -9 -2','#624628')+l('M0 -13L3 -18M-6 -7L5 -6','#966435',2)+l('M-5 0L-3 5','#efac62',2);
const henPalette=[
 ['ffdc87 bf6431 722f21','ac5322 993c1e 40231c','ffedb3 f7b95a b45422','#ef9d50','#74311c'],
 ['fff5bd efb958 b56833','d49a47 c27d36 804425','fff4bb f6d687 eda149','#ffe796','#b76c2f'],
 ['fffeed ede5d6 b5aba0','f4efe3 dcdacd 87918d','fffff7 f8f3e9 d2c8b8','#fffdf5','#b2a790']
];
const chickenDefs=grad('comb','ef6b46 de301b 91232a')+grad('beak','fff0ac fac343 c97923')+
 many(3,id=>{
  const [body,wing,neck,shine,shade]=henPalette[id];
  const feather=paint('feathers'+id),fan=paint('fan'+id),hackle=paint('hackle'+id);
  return grad('feathers'+id,body)+grad('fan'+id,wing)+grad('hackle'+id,neck)+
   def('tail'+id,many(5,i=>g(-65,-107,p('M12 20 C-20 14 -70 -26 -72 -61 Q-39 -59 8 -9Z',fan,'stroke="'+shade+'" stroke-width="1.2"')+l('M-2 3Q-47 -18 -66 -54',shine,1.1,'opacity=".6"'),i*12-24,.96-i*.04)))+
   def('hen'+id,p('M-93 -118Q-68 -114 -43 -125 Q5 -145 25 -142 Q66 -161 81 -112Q88 -71 53 -49Q40 -39 22 -42 Q14 -29 8 -35Q-7 -38 -19 -45Q-61 -49 -72 -71L-84 -74L-81 -80 L-92 -89L-87 -95L-99 -102Z',feather)+
    p('M17 -120C-9 -124 -42 -122 -81 -108Q-62 -65 -10 -57C26 -48 37 -99 17 -120Z',fan)+
    many(5,i=>g(11,-89,p('M3 -20L-92 -13Q-99 -2 -78 2Q-17 15 4 2Z',fan,'stroke="'+shade+'" stroke-width="1"')+l('M-85 -8Q-43 0 -4 -7',shine,1.6,'opacity=".6"'),i*5-14,.82+i*.03))+
    p('M30 -103 Q7 -139 -43 -119 Q-47 -116 -71 -114Q-59 -103 -50 -104Q-49 -98 -41 -98 Q-41 -90 -30 -89 Q-25 -74 -10 -76Q-3 -67 8 -71Q37 -73 30 -103',feather)+
    many(4,i=>g(-39+i*16,-109+i*3,l('M-12 0Q0 10 4 1M-8 13Q1 22 10 14',shine,2,'opacity=".57"')))+
    many(8,i=>g(19+6*i,-51-i*i*.91,l('M0 -1Q4 3 7 -3',shine,1.6,'opacity=".42"'))))+
   def('head'+id,
    p('M-27 9Q-29 -23 -5 -25Q24 -28 28 0Q26 18 10 20L0 25Z',hackle)+
    p('M-13 -18Q14 -23 26 -10L27 4Q19 18 4 18Q-18 10 -13 -18',paint('comb'))+
    p('M-22 -16Q-38 -15 -37 -31L-26 -28Q-33 -44 -23 -44L-13 -35Q-13 -53 -5 -50L2 -37Q10 -53 14 -42L16 -32Q31 -41 22 -16Q0 -26 -22 -16',paint('comb'),'stroke="#b73c2a" stroke-width="1.2"')+
    l('M-31 -26Q-26 -22 -22 -24M-7 -42L-4 -34M7 -36L9 -39','#ff9f6d',2)+
    p('M19 6Q5 13 4 27 C3 53 36 43 25 23 L22 7',paint('comb'))+
    e(-5,10,7,8,'#fff3cf')+g(8,-4,eye)+
    p('M22 -7Q40 -7 46 9L41 7L23 14L19 6Z',paint('beak'),'stroke="#ba6926" stroke-width="1.3"')+l('M20 5L42 6','#79522e',1.6)+e(28,-2,2.7,1.1,'#984d29'));
 });
function foot(shift,lift,shade){
 const x=shift,y=-lift;
 const limb='M4 -59L-6 -30L'+x+' '+(y-4)+'l-11 2M'+x+' '+(y-4)+'l23 3m-21 -1l15 4';
 return l(limb,shade?'#a36224':'#b86624',6)+l(limb,shade?'#cf8730':'#f9b93d',3.6);
}
function hen(id,time,stride,step,bob,strike,shy,feed){
 const w=sin(time*3.6+id),bend=feed*PI/2;
 const x=65+w*2+43*strike-12*shy+42*sin(bend)+8*sin(2*bend),y=-172+1.8*w-21*strike+16*shy+128*(1-cos(bend))+25*sin(2*bend);
 const neckBase=p('M-17 -124Q17 -135 '+(x-26)+' '+(y+1)+'L'+(x+21)+' '+(y+10)+'Q88 -94 71 -70 L69 -84 L61 -81 L61 -95 L52 -88L51 -102 L38 -95L39 -108L22 -104L24 -114L5 -110 L11 -118Z',paint('hackle'+id))+
  many(5,i=>l('M'+(x-18+i*7)+' '+(y+13)+'Q'+(x-24+7*i)+' '+(y+29)+' '+(10+i*13)+' '+(-114+i*6),henPalette[id][4],1.6,'opacity=".54"'));
 const fold=ramp(feed,.10,.75);
 const down=p('M7 -130Q56 -156 77 -118Q88 -105 '+(x+18)+' '+(y-12)+'L'+(x-16)+' '+(y+19)+' Q47 -65 28 -101L18 -99L19 -112L-4 -115L7 -120L-13 -124Z',paint('hackle'+id))+
  many(5,i=>l('M'+(x-15+i*6)+' '+(y+9-i*5)+' Q'+(59+i*7)+' '+(-69-i*4)+' '+(25+i*10)+' '+(-108-i*3),henPalette[id][4],1.6,'opacity=".5"'));
 const neck=fold===0?neckBase:fold===1?down:'<g opacity="'+(1-fold)+'">'+neckBase+'</g><g opacity="'+fold+'">'+down+'</g>';
 return g(-25,0,foot(-stride,Math.max(0,step),true))+g(16,0,foot(stride,Math.max(0,-step),false))+
  g(0,bob,g(0,0,use('tail'+id),sin(time*2.8)*1.8-3*feed)+use('hen'+id)+neck+
   g(x,y,use('head'+id),2*w+2*strike+10*shy+61*feed));
}
const coats=[
 ['b49a77 947c5e 665543 504337','f2dfba d2b08a a07e5e'],
 ['cdbaa2 9a8e7e 74614c 5a4c41','fff1d4 e8d9c1 aa967e'],
 ['927f67 766652 5c5043 3d3931','e4cbaa b7a485 857256']
];
const monkeyDefs=grad('skin','f7aea2 e87566 cb5244 b64b44')+
 grad('snout','faab90 ed8871 ee9d86')+grad('hand','8e6857 594035 382f2a')+
 def('nut',nut)+
 def('fingers',e(0,0,14,9,paint('hand'))+many(4,i=>l('M'+(-2+i*1.5)+' '+(i*3-7)+'l'+(16-i*1.5)+' 3','#644437',3.7)))+
 many(3,id=>{
  const coat=paint('coat'+id),neck=paint('ruff'+id),light='#fff0c2';
  const almond=p('M-9 0Q-3 -9 6 -4Q12 0 4 4Q-5 6 -9 0','#64362a')+e(.6,0,5,5,'#391d13')+e(1.5,-1.1,3.1,3.2,'#171815')+e(2,-2,1.5,1.5,'#fff4d8')+l('M-9 -3 Q-1 -11 9 -3','#794232',2);
  return grad('coat'+id,coats[id][0])+grad('ruff'+id,coats[id][1])+
   grad('limb'+id,coats[id][0],'gradientUnits="userSpaceOnUse" x1="-30" x2="8" y1="-125" y2="10"')+
   def('torso'+id,
    p('M-76 -44Q-126 -46 -117 -14Q-111 -5 -103 -20L-68 -27Z',coat)+
    p('M-65 -98Q-48 -154 18 -167L32 -151L51 -154L51 -140Q75 -122 76 -91Q86 -50 49 -19Q21 10 -74 -9Q-108 -12 -96 -51L-99 -49Q-92 -92 -65 -98',coat)+
    p('M1 -132Q69 -157 73 -97Q84 -72 57 -47Q32 -40 -7 -61Q29 -70 1 -132',neck)+
    p('M-88 -25Q-87 -70 -49 -79Q-12 -102 23 -58L36 -27L49 -10Q20 1 -56 -3Q-85 -4 -88 -25',coat)+
    l('M-82 -39Q-54 -76 -26 -70M-80 -29Q-57 -61 -35 -61M-81 -60Q-68 -74 -59 -76M-19 -51L10 -56',light,2,'opacity=".24"')+
    many(20,i=>g(-73+i*3.8,-92-i*2.2+12*cos(i*51)+8*sin(i*36),l('M0 0Q-6 3 -11 12',light,1.2,'opacity=".31"'))))+
   def('face'+id,
    p('M-52 -21Q-43 -42 -26 -43L-31 -48 Q-16 -49 -8 -47L-9 -53Q15 -56 34 -44L33 -48Q59 -36 55 -3L64 9 L59 9 L64 29L58 26Q56 39 43 43Q14 65 -18 51L-14 56Q-34 56 -47 44L-41 55Q-65 45 -70 30L-66 43Q-80 25 -72 16L-78 21L-70 4L-75 7Q-68 -20 -52 -21',coat)+
    p('M-39 -17Q-25 -41 1 -32Q20 -41 33 -31Q48 -33 53 -9L55 27Q31 61 0 51L8 58Q-27 52 -42 33L-38 41Q-50 35 -49 20L-57 33Q-62 -5 -39 -17',neck)+
    p('M-22 -7Q-22 -37 18 -33Q51 -41 52 -5L51 0Q58 4 61 15L58 31Q52 46 36 45Q21 43 15 34Q-18 33 -22 -7',paint('skin'))+
    p('M-14 -25Q4 -39 12 -30Q28 -35 36 -32L33 -23L22 -25L20 -22L14 -25L10 -23L9 -27Q-1 -23 -14 -25',coat)+
    p('M-15 -15 Q-8 -28 17 -17L39 -18Q48 -21 52 -11L45 -9Q41 -14 34 -8L28 -6Q10 -11 -15 -8', '#faba9e')+
    e(-6,9,10,8,'#c34844','opacity=".47"')+e(49,1,5,6,'#c94e43')+
    g(6,-4,almond)+g(43,-6,almond,-6,.73)+
    p('M29 -7Q35 5 44 5Q65 8 60 25Q57 41 38 41Q25 39 22 26Q19 13 29 -7',paint('snout'))+
    p('M32 6Q42 1 50 7L47 14Q43 18 38 14Z','#b35647')+
    e(37,10,3.4,2.3,'#603a31')+e(47,9,2.4,2,'#603a31')+
    l('M30 27Q47 31 58 24','#7c3930',2.5)+l('M35 33Q45 36 51 33','#f7c2a7',1.8)+
    p('M-31 -3 Q-54 -18 -56 4Q-54 19 -40 19Q-28 18 -31 -3',paint('skin'),'stroke="#806044" stroke-width="3"')+
    l('M-49 9Q-54 -2 -46 -3Q-39 -5 -42 4L-38 8','#ae5848',3.2)+
    many(8,i=>g(-23-i*3,15+i*2,l('M0 0Q0 6 7 13',light,1.5,'opacity=".39"')))+
    many(7,i=>g(-39+i*10,-33-7*sin(i*.5),l('M0 0Q3 -4 10 -6',light,2,'opacity=".28"'))));
 });
function arm(id,x0,y0,x1,y1,x2,y2,near){
 const fur=paint('limb'+id);
 const d='M'+x0+' '+y0+'Q'+(x0-3)+' '+(y0+.63*(y1-y0))+' '+x1+' '+y1+' Q'+(x1+.42*(x2-x1))+' '+(y1+.68*(y2-y1))+' '+x2+' '+y2;
 return l(d,'#5c4538',near?36:29)+
  l(d,fur,near?34:27)+g(x0,y0,
   l('M-14 -3Q-9 -18 5 -14M-10 2Q-4 -12 10 -11','#f2e5c8',1.5,'opacity=".28"'))+
  g(x2,y2,use('fingers'),y2<-33?-62:4)+
  (near?g(-5,1,l(d,'#f4dfbc',2,'opacity=".18"')):'');
}
function haunch(id,posture,stride,step,near){
 const fur=paint('limb'+id);
 const heel=-35+stride,y=-10-Math.max(0,step);
 const knee=-4+stride*.5-posture*20;
 const hip=-54,top=-41-posture*26;
 return g(heel+10,y+2,use('fingers'))+l('M'+heel+' '+y+'L'+knee+' '+(top-7),fur,22)+
  l('M'+hip+' '+top+'Q-30 '+(top-18)+' '+knee+' '+(top-7),near?'#58463c':'#4e4037',48)+
  l('M'+hip+' '+top+'Q-30 '+(top-18)+' '+knee+' '+(top-7),fur,46)+
  (near?l('M-59 '+(top-8)+'Q-40 '+(top-27)+' '+(knee+2)+' '+(top-15),'#fff0cb',1.8,'opacity=".3"'):'');
}
function macaque(id,time,walk,stride,step,lean,shy,reach,lift,nibble){
 const w=sin(time*3.9+id*.61),dy=-walk*21-Math.abs(6*walk*sin(PI*stride/14));
 const tip=lean*8-shy*6+reach*4+walk*7;
 const x=37+tip*1.8+4*nibble,y=-161+dy+20*walk+2*w+lean*16+shy*19+reach*12+2*nibble;
 const handX=56+stride+reach*81+lift*25, handY=-15+Math.min(0,step)-lift*(111-nibble*3);
 const elbowX=11+51*reach+21*lift,elbowY=-53-15*lift;
 return g(39-stride,-8,use('fingers'))+haunch(id,walk,stride-20,step,false)+
  arm(id,41+tip,-101+dy,62+tip,-64,83-stride,-15-Math.max(step,0),false)+
  g(0,dy,use('torso'+id),tip*.35)+haunch(id,walk,-stride,-step,true)+
  g(x,y,use('face'+id),3+w+lean*17+shy*19+nibble*5)+
  arm(id,3+tip,-111+dy,elbowX,elbowY,handX,handY,true)+
  (lift>.02&&nibble<.5?g(handX+8,handY-7,use('nut'),-14,.81):'');
}
// Side view. The two macaques share the feeding scene's faces, fur, hands and forest.
// Limbs are drawn around their contact points, including while one animal bears weight.
const blend=(a,b,w)=>a+(b-a)*w;
function body(id,x,y,angle,bob,look){
 const coat=paint('coat'+id),ruff=paint('ruff'+id);
 const trunk=g(-33,-15,p('M0 0Q-33 1 -36 27Q-35 39 -25 33Q-18 20 1 23Z',coat),-look*1.65)+
  p('M-41 14Q-56 -30 -16 -43L-22 -46Q8 -54 35 -50L31 -54Q57 -52 85 -55L81 -59Q144 -63 146 -9Q148 37 103 43Q49 55 0 34L-8 41Q-34 32 -41 14Z',coat)+
  p('M34 29Q94 35 103 -34Q137 -42 145 -9Q150 27 114 43L119 39Q100 54 70 43L75 48Q41 44 34 29',ruff)+
  many(18,i=>g(-27+i*6,-29+6*sin(i*7)-i*.61,l('M0 0q-9 2 -12 9','#fff1ce',1.6,'opacity=".32"')))+
  l('M-53 -3q-7 3 -11 12M11 -41q-19 -2 -32 12M29 -37l-14 5','#fff0cd',2,'opacity=".32"');
 const sx=x+110*cos(angle),sy=y+110*sin(angle);
 return {x,y,sx,sy,draw:g(x,y,trunk,angle*180/PI)+g(sx+41,sy-37+bob,use('face'+id),look,.88)};
}
function limb(id,base,front,near,tx,ty,grip=0){
 const x=(front?base.sx:base.x)+(near?-5:9),y=(front?base.sy:base.y)+(near?0:-4);
 // Elbow bends back, knee bends forward. Keep hands and feet planted during a weight shift.
 const dx=tx-x,dy=ty-y,length=Math.max(1,Math.hypot(dx,dy));
 const bend=(front?-1:1)*Math.sqrt(Math.max(25,62*62-length*length/4))/length;
 const kx=(x+tx)/2+dy*bend,ky=(y+ty)/2-dx*bend;
 const fur=near?paint('coat'+id):'#54483b',edge='#493b32';
 const upper='M'+x+' '+y+' Q'+(x*.68+kx*.32+(front?-6:5))+' '+(y*.62+ky*.38-3)+' '+kx+' '+ky;
 const lower='M'+kx+' '+ky+' Q'+(kx*.53+tx*.47-6)+' '+(ky*.35+ty*.65)+' '+tx+' '+ty;
 const width=front?34:47;
 const lines=l(upper,edge,width+2)+l(lower,edge,27)+l(upper,fur,width)+l(lower,fur,25);
 const shine=near?g(-7,-5,l(upper,'#ffedc2',2,'opacity=".32"')+l(lower,'#ffedc2',1.7,'opacity=".25"')):'';
 return lines+shine+g(tx+5,ty+3,use('fingers'),(front?37:-21)*grip);
}
// Walk with staggered footfalls. The weight-bearing part of each stride stays still.
function stepAt(distance,phase,stride=76){
 const u=distance/stride+phase,cycle=u-Math.floor(u);
 const swing=ramp(cycle,.5,1);
 return [stride*(Math.floor(u)+swing-phase+.23),16*sin(PI*swing)];
}
function mounting(s,t){
 const [rider,other]=mountPair(s);
 const w=sin(3.1*t),walk=ramp(t,.12,2.15),stepBack=ramp(t,6.49,7.65);
 const move=104*walk-52*stepBack;
 const ready=pulse(t,1.96,2.82,5.53,6.56),up=pulse(t,2.7,3.58,5.18,6.05);
 const load=pulse(t,3.28,3.82,5.16,5.73),dip=pulse(t,2.43,2.73,2.73,3.17)+pulse(t,5.82,6.08,6.08,6.42);
 const carry=76*ramp(t,6.03,7.55),still=carry/76,pace=sin(2*PI*move/52);
 const by=231+12*load+1.5*sin(t*3.5)+3*sin(4*PI*still);
 const lower=body(other,457+carry,by,.035+.04*load,w*2,3+11*load-4*still);
 const top=body(rider,97+move+26*ready+191*up,232+3*pace+1.3*w+10*dip-86*up+12*load,
  -.04-.69*ready+.42*up,2*w+6*ready,5+10*ready+6*up+2*w);
 function support(front,near){
  const [travel,lift]=stepAt(carry,front===near ? .5 : 0);
  return limb(other,lower,front,near,457+travel+(front?115:0)+(near?-8:7),near?336-lift:329-lift);
 }
 function reach(front,near){
  const [travel,lift]=stepAt(move,front===near ? .5 : 0,52);
  const off=near ? .11 : 0;
  const hold=front?pulse(t,1.96+off,2.83+off,5.62-off,6.48-off):
                   pulse(t,2.68+off,3.48+off,5.15-off,5.95-off);
  const swing=sin(PI*hold);
  const groundX=97+travel+(front?111:0)+(near?-7:8);
  const contactX=lower.x+(front?-28+95*ramp(up,.3,.94):-7)+(near?-8:8);
  const contactY=by+(front?-31-2*up:33)+(near?0:-7);
  return limb(rider,top,front,near,blend(groundX,contactX,hold)-15*swing,
   blend((near?336:329)-lift,contactY,hold)-(front?18:24)*swing,hold);
 }
 const shadow=(x,opacity)=>e(x+53,345,126,13,'#5c3c25','opacity="'+opacity+'"');
 const caption=mountText(s,t);
 return use('forestView')+shadow(lower.x,.23)+shadow(top.x,.22-.15*up)+
  reach(false,false)+reach(true,false)+support(false,false)+support(true,false)+lower.draw+
  support(false,true)+support(true,true)+top.draw+reach(false,true)+reach(true,true)+
  marker(top.x+67-33*ready-74*up,rider)+marker(lower.x+117+109*ready,other)+
  '<rect x="81" y="373" width="638" height="56" rx="21" fill="#fffff4" opacity=".96"/>'+
  txt(400,410,caption,'#25493a',26);
}

const background='<defs>'+horizon+chickenDefs+monkeyDefs+def('grain',grain)+def('yardView',landscape(false))+def('forestView',landscape(true))+'</defs>';
const letters='ABC';
const pairs=[[0,1],[1,2],[0,2]];
// Each letter identifies the animal that withdrew. First is the animation,
// followed by three separate days of fictional field notes (AB, BC, AC).
const withdrawals=[['AABA','CCCC','CACC'],['AABA','BCBB','AAAA']];
const withdrawing=s=>letters.indexOf(withdrawals[s.species][s.pair][0]);
const feeding=s=>pairs[s.pair].find(v=>v!==withdrawing(s));
const feedingTime=s=>s.species?4.85:4.1;
function foodEvents(s){
 const stay=letters[feeding(s)],away=letters[withdrawing(s)];
 return [s.species?stay+'が身を乗り出す':stay+'が'+away+'をつつく',away+'が退く',stay+'が餌を得る'];
}
function foodRecord(s){
 const days=withdrawals[s.species][s.pair];
 const counts=pairs[s.pair].map(i=>({id:i,n:[...days.slice(1)].filter(v=>v===letters[i]).length}));
 return {events:foodEvents(s),counts,away:days[0],ate:letters[feeding(s)]};
}
// Compare the four encounters for each pair only when the student asks.
function check(records,guess){
 const stayed=[0,0,0];
 for(const {counts,away,ate} of records){
  const [a,b]=counts.map(({id,n})=>({id,n:n+Number(letters[id]===away)}));
  const fewer=a.n<b.n?a.id:b.id;
  if(a.n===b.n||letters[fewer]!==ate)return '餌を得た個体と退いた回数だけでは判断が難しい。観察を増やそう。';
  stayed[fewer]++;
 }
 if(new Set(stayed).size<3)return '3組の結果からは一通りの順位を決められない。';
 const order=[0,1,2].sort((a,b)=>stayed[b]-stayed[a]);
 const [first,middle,last]=order.map(i=>letters[i]);
 const correct=order.every((id,i)=>id===guess[i]);
 return (correct?'正解。':'この例の推定順位は ')+first+' ＞ '+middle+' ＞ '+last+'。'+
  '4日分を合わせると、'+first+'はどちらの相手よりも退いた回数が少なく、動画でも両方の組で餌を得た。'+
  middle+'と'+last+'の組では、'+middle+'が退く回数が少なく、餌を得た。';
}
const elapsed=s=>s.start==null?-1:s.t-s.start;
const reset=s=>{s.start=null;s.mount=false};
// Direction varies independently of food access. Do not infer rank from this scene.
const mountPair=s=>[[0,1],[2,1],[0,2]][s.pair];
function mountText(s,t){
 const [a,b]=mountPair(s).map(id=>letters[id]);
 if(t<2.1)return a+'が'+b+'の背後に近づく';
 if(t<2.92)return a+'が'+b+'の背に手をかける';
 if(t<5.18)return a+'が'+b+'の背中に乗る';
 if(t<6.55)return a+'が背中から降りる';
 return '2頭が離れる';
}
function marker(x,id){
 return g(x,57,e(0,3,27,27,'#293f241f')+e(0,0,26,26,colors[id],'stroke="#fffdf6" stroke-width="3.5"')+txt(0,10,letters[id],'#fff',30));
}
function sequence(s,t){
 const phase=t<1.35?0:t<2?1:t<3.5?2:3;
 const labels=['接近',s.species?'向き合う':'つつく','退く','採食'];
 const who=[null,s.species?null:feeding(s),withdrawing(s),feeding(s)];
 return '<rect x="42" y="373" width="716" height="56" rx="21" fill="#fffff4" opacity=".94"/>'+
   labels.map((name,i)=>{
    const x=139+174*i,lit=i===phase&&t>=0;
    return (i?l('M'+(x-93)+' 395l6 6 -6 6','#8e9b84',3):'')+
     (lit?'<rect x="'+(x-72)+'" y="379" rx="16" width="144" height="44" fill="'+(who[i]==null?'#285f4c':colors[who[i]])+'"/>':'')+
     txt(x,410,(t>=0&&i<=phase&&who[i]!=null?letters[who[i]]+' ':'')+name,lit?'#fff':t>=0&&i<=phase?'#25493a':'#536854');
   }).join('');
}
function frame(s){
 const t=elapsed(s),isMonkey=!!s.species;
 if(s.mount)return mounting(s,t);
 const approach=ramp(t,0,1.35),departure=ramp(t,2.04,3.37);
 const lift=pulse(t,4.02,4.73,5.28,5.97),reach=ramp(t,3.36,4.02)*(1-ramp(t,4.02,4.73));
 const nibble=ramp(t,4.73,4.97);
 const peck=pulse(t,1.43,1.78,1.88,2.19);
 const meal=pulse(t,3.34,3.89,4.10,4.44)+pulse(t,4.55,4.96,5.11,5.53);
 const row=isMonkey&&s.pair===0?[1,0]:pairs[s.pair];
 const food=isMonkey?g(400,340,use('nut'),42,1.05)+g(381,346,use('nut'),-42,.8)+(t<4.06?g(417,336,use('nut'),-18,.9):''):g(400,344,use('grain'));
 let field=use(isMonkey?'forestView':'yardView')+e(400,345,42,8,'#7a461f40')+food;
 for(let side=0;side<2;side++){
  const id=row[side],winner=id===feeding(s),exit=winner?0:departure,dir=side?-1:1;
  const x=400+dir*((isMonkey?-217:-223)+(isMonkey?76:101)*approach-92*exit);
  const steps=(approach-exit)*4*PI;
  const walk=Math.min(1,4*(approach*(1-approach)+exit*(1-exit)));
  const stride=(isMonkey?10:17)*walk*sin(steps),step=(isMonkey?9:11)*walk*cos(steps);
  const shy=winner?0:pulse(t,isMonkey?1.7:1.86,2.12,3.28,3.74);
  const move=isMonkey?
   macaque(id,s.t,walk,stride,step,winner?pulse(t,1.23,1.72,3.92,4.48):0,shy,winner?reach:0,winner?lift:0,winner?nibble:0):
   hen(id,s.t,stride,step,-4*walk*Math.abs(sin(steps)),winner?peck:0,shy,winner?meal:0);
  field+=e(x,346,isMonkey?110:89,12,'#61463438')+g(x,344,move,0,dir+' 1')+marker(x,id);
 }
 if(!isMonkey&&t>1.75&&t<2.1){
  field+=g(400+(feeding(s)===row[0]?32:-32),125,l('M0 0V-18M-15 4L-23 -10M15 4L23 -10','#9d3c15',4));
 }
 return field+sequence(s,t);
}
register({
 id:'rank',title:'群れの中の順位制',
 question:'相手が近づくと、どちらが退く？ 餌場での3組の行動から、A・B・Cの順位を推定しよう。',
 controls:[{key:'species',label:'観察する動物',options:['ニワトリ','ニホンザル'],value:0},
  {key:'pair',label:'個体の組み合わせ',options:['A と B','B と C','A と C'],value:0}],
 actions:['餌場での行動を見る','マウンティングを見る'],
 note:'群れの個体どうしに優劣の順序ができる仕組みを順位制という。順位が安定すると、餌や配偶相手をめぐる争いが減ることがある。\nニワトリの「つつきの順位」では、つつかれる前に相手の姿勢を見て退くこともある。ニホンザルでは、餌が狭い場所に集まると上位の個体が餌を得やすい。',
 ask:'餌場を一度離れた個体は、必ず下位だろうか？ 相手の背に乗った個体はどうだろう？',
 answer:'満腹で餌場を離れることもある。マウンティングも、乗った個体が上位とは限らない。同じ組を別の日や場所でも観察し、どちらが近づき、どちらが退いたか、誰が餌を得たかを比べよう。',
 init:reset,change:reset,
 act(s,action){s.mount=!!s.species&&action===1;s.start=s.t},
 outcome(s){
  const t=elapsed(s);
  if(s.mount){
   if(t<6.55)return null;
   const [a,b]=mountPair(s).map(id=>letters[id]);
   return a+'が'+b+'の背中に乗り、降りた。';
  }
  return t<feedingTime(s)?null:foodRecord(s);
 },
 check,background,frame,
 result(s){
  const t=elapsed(s);
  if(s.mount){
   if(t<6.55)return mountText(s,t)+'。手足の位置と、2頭の姿勢の変化を見よう。';
   return 'マウンティングだけでは順位はわからない。餌場では、同じ2頭はどう行動するだろう？';
  }
  if(t<0)return s.species?'ニホンザルのメス。木の実をめぐる行動と、相手の背に乗るマウンティングを比べよう。':'ニワトリのメス。どちらが相手をつつき、どちらが退くかに注目しよう。';
  const a=letters[feeding(s)],b=letters[withdrawing(s)];
  if(t<1.35)return '同じ餌場に2個体が近づく。';
  if(t<2)return s.species?'木の実の前で2頭が向き合い、'+a+'が身を乗り出す。':a+'が'+b+'をつつく。';
  if(t<3.6)return b+'が'+(s.species?'相手に触れずに':'つつき返さずに')+'餌場から退く。';
  if(t<feedingTime(s))return a+(s.species?'が木の実に手を伸ばす。':'が餌をついばむ。');
  return foodEvents(s).join('。')+'。';
 }
});
})();
