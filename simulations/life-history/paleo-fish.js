// Paleozoic reconstructions. See the accompanying source list. Pigments, fin
// outlines where the fossil is incomplete, and the phase of each stroke are illustrative.
(() => {
 'use strict';
 const {cos,sin,PI,min,max}=Math, tau=2*PI;
 const cache=new Map(), paths=new Map();
 // Retain only static outlines. Fin rays, skin and skull plates are painted on
 // individual layers once, so a magnified specimen has the same texture as the school.
 function path(d) {
   if(!paths.has(d))paths.set(d,new Path2D(d));
   return paths.get(d);
 }
 function studio(c,seed){
   const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   function tint(g,colors){
     colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g;
   }
   const G=(x,y,u,v,...colors)=>tint(c.createLinearGradient(x,y,u,v),colors);
   const V=(y,v,...cols)=>G(0,y,0,v,...cols);
   const R=(x,y,r,...cols)=>tint(c.createRadialGradient(x,y,0,x,y,r),cols);
   function P(d,f,l,w=.35){
     const p=typeof d==='string'?path(d):d;
     if(f){c.fillStyle=f;c.fill(p)}
     if(l){c.lineWidth=w;c.strokeStyle=l;c.stroke(p)}
   }
   function line(d,l,w){P(d,null,l,w)}
   function E(x,y,a,b,f,angle=0){
     c.beginPath();c.ellipse(x,y,a,b,angle,0,tau);c.fillStyle=f;c.fill();
   }
   const clip=(d,paint)=>{c.save();c.clip(path(d));paint();c.restore()};
   const shine='#edf9dc70', shadow='#10231fa8', tan='#edcd88';
   function ridge(d,weight=.6,h=shine,z=shadow){
     c.save();c.translate(.1,weight*.68);line(d,h,weight*.88);c.restore();line(d,z,weight);
   }
   function glaze(x,y,a,b,tone){
     c.save();c.translate(x,y);c.scale(a,b);E(0,0,1,1,R(0,0,1,tone,tone.slice(0,7)+'00'));c.restore();
   }
   function dust(x,y,w,h,n,r=.33){
     for(let j=0;j<n;j++){
       const u=x+w*rand(),v=y+h*rand(),a=r*(rand()*.96+.15);
       E(u,v,a,a*(.48+rand()*.68),j%3?'#11161739':'#ffffdd66',rand()*3.14);
     }
   }
   function freckles(x,y,w,h,count,r,tone='#121e167a'){
     for(let i=0;i<count;i++){
       const u=x+w*rand(),v=y+h*rand();
       const a=(rand()*.93+.15)*r;
       E(u,v,a,a*(.34+.48*rand()),tone,rand()-.5);
       for(let j=0;j<3;j++)E(u+(rand()-.5)*a*2,v+(rand()-.5)*a,a*rand()*.82,a*.45,tone,rand()-.5);
     }
   }
   function eye(x,y,e,color='#d3ad58'){
     c.save(); c.translate(x,y);c.scale(e,e);
     E(0,.05,1.62,1.46,R(.2,.22,1.55,'#050e0d','#090d09c7','#040e0f00'));
     E(0,0,1.11,1.05,V(-1,1,'#0e1714','#453526','#a89966','#efe8b6'));
     E(0,0,1,.99,R(-.28,-.28,1.36,'#1b1c12',color,'#221d13'));
     for(let k=0;k<41;k++){
       const a=tau*k/41;E(.76*cos(a),.76*sin(a),.12+rand()*.09,.023,k%2?'#3016068c':'#f6f2ca88',a);
     }
     E(.05,0,.64,.68,'#071116');
     E(-.05,-.28,.86,.48,V(-.72,.2,'#d6f4f88a','#68828d00'),-.17);
     E(-.32,-.44,.175,.132,'#fcffff');E(-.07,-.46,.075,.054,'#f5ffffb0');
     line('M-1.28 .04Q-1.23 -1.37 .02 -1.22Q1.11 -1.17 1.22 -.07','#201e15',.1);
     line('M-1.17 -.63Q-.48 -1.5 .41 -1.24','#ffefbf99',.12);c.restore();
   }
   function scutes(x0,x1,h,n,w,angular=false){
     for(let i=0;i<n;i++){
       const u=(i+.5)/n, f=sin(PI*u),y=-h*cos(PI*u),b=h*PI/n*(.26+.74*f)*.53;
       for(let x=x0+(i%2)*w*.5;x<x1;x+=w){
         const dy=.45*sin(x*.083+i*.069);
         c.save();c.translate(x,y+dy);c.scale(w,b);
         const form=angular?'M-.64 0L-.09 -1L.58 .05L.04 1Z':'M.32 -1Q-.71 -1.01 -.71 0Q-.65 1 .32 1Q.95 -.05 .32 -1Z';
         P(form,rand()<.55?'#0b130d12':'#fffce618','#1d231641',.041);
         line(angular?'M-.61 .03L-.08 -.94L.41 -.12':'M-.63 -.06Q-.57 -.76 .24 -.86',rand()<.5?'#fffcd25e':'#f4f9d233',.063);
         if(angular)line('M-.39 0L.41 -.04','#ffe5b040',.08);
         c.restore();
       }
     }
   }
   // A shaped web with radial striae. x,y is the skeletal attachment.
   function web(shape,fill,x,y,X,Y,U,W,count=26,stroke='#201c197d'){
     P(shape,fill,stroke,.38);
     clip(shape,()=>{
       for(let i=0;i<count;i++){
         const f=i/(count-1),a=X+(U-X)*f,b=Y+(W-Y)*f;
         c.beginPath();c.moveTo(x,y);
         c.quadraticCurveTo((x+a)*.5,(y+b)*.52,a,b);
         c.lineWidth=.2+rand()*.25;c.strokeStyle=i%3?'#1d281e58':'#fce8c461';c.stroke();
       }
       dust(min(X,U,x),min(Y,W,y),max(X,U,x)-min(X,U,x),max(Y,W,y)-min(Y,W,y),160,.33);
     });
   }
   function tailDunk(){
     const d='M-52 -1Q-62 -4 -71 -13Q-88 -34 -100 -37C-92 -24 -87 -10 -86 -3Q-84 5 -94 30Q-83 26 -71 14Q-61 5 -52 1Z';
     web(d,V(-37,31,'#5d7067','#254555','#355663','#6a8f95','#3b6772','#203139'),-56,0,-109,-70,-108,58,50);
     clip(d,()=>{
       P('M-53 -3Q-69 -4 -98 -37Q-85 -16 -73 -7Q-68 -2 -53 1Z','#18364395');
       line('M-96 -35Q-78 -18 -70 -10Q-60 -4 -50 -4','#98c2baaa',.88);
       freckles(-99,-36,46,50,66,1.35,'#18222163');
       glaze(-64,.2,15,3,'#bddad59c');
     });
   }
   function torsoDunk(){
     web('M16 -23Q-7 -29 -23 -45C-27 -46 -20 -32 -26 -27Q-29 -22 -39 -14L-23 -7L10 -12Z',
         G(-7,-21,-21,-44,'#355463','#233f48','#426166','#233739'),5,-19,-14,-56,-46,-12,33);
     web('M-6 19Q-15 33 -26 33Q-24 27 -27 13Z',V(19,34,'#738677','#657977','#293f43'),-8,19,-30,40,-30,20,14);
     web('M9 24Q6 33 -3 34Q-1 31 -6 23Z',V(22,34,'#7d907e','#344e51'),7,22,-6,36,-8,21,11);
     const d='M-65 -5C-40 -9 -19 -26 15 -28C37 -30 64 -29 84 -20Q95 -16 98 -8Q93 -2 80 1Q73 14 65 19L55 22Q26 31 1 25C-24 19 -37 7 -65 5Q-69 0 -65 -5Z';
     P(d,V(-29,28,'#58777b','#13313f','#214659','#356076','#648c94','#9fbaa8','#e5dfc0','#b8b499'),'#203b43b0',.47);
     clip(d,()=>{
       for(let k=0;k<12;k++){
         c.save(); c.translate(-45+k*10,-17-10*sin(k*.235));c.rotate(.1+rand()*.2);
         c.scale(.55+rand()*.72,.69+rand()*.53);
         P('M-4 -11Q-7 1 -3 15L-.3 22L-.2 16L2 19Q7 5 3 -8Z',V(-3,22,'#0b121b64','#101c3441','#10262c00'));
         c.restore();
       }
       glaze(4,-9,60,15,'#75b7c175');glaze(28,22,62,6,'#faf0c6a3');
       glaze(-38,-3,40,4,'#b3e1df6b');
       freckles(-64,-30,140,34,227,1.5,'#121c244d');
       freckles(-64,-15,142,26,112,.96,'#d9e5c968');
       for(let j=0;j<6;j++){
         c.save();c.translate(-45+9*j,0);line('M-6 -18Q-6 -7 .6 -.9Q-5 3 -7 16','#131e2b26',.8);c.restore();
       }
       line('M-68 -1Q-29 -4 -3 -1Q15 1 24 -1','#c1e0ce6d',.71);
       line('M-67 .15Q-25 -2.4 -3 0L19 1','#12263047',.49);
       line('M-45 -11Q-3 -28 17 -27Q50 -30 72 -24','#a3d1ca8c',.9);
       // Covered dermal armor. Bone seams are suggested in relief rather than naked edges.
       P('M-4 -27Q19 -32 46 -27L57 -18L52 2L37 19Q29 18 23 11L12 10L17 -1L14 -20Z',
         G(32,-28,20,18,'#98a99767','#293f356b','#1e3b487a','#94a28b83','#4969704f'));
       P('M15 -23L45 -22L53 -13L40 -6L18 -10Z',G(25,-25,22,-5,'#abbdb092','#16313914'));
       P('M17 -8L40 -5L37 7L12 10Z',V(-9,9,'#bfd7c235','#10273b72'));
       ridge('M-3 -27Q4 -24 16 -23L21 -10Q13 -1 13 8M16 -23L44 -22L53 -27M21 -10L40 -6L48 -12M40 -6L37 6L49 17',.7,'#e9fbcc48','#0a263d70');
       P('M44 -28Q52 -18 50 -6Q49 2 55 11L60 15Q62 6 59 -5Q58 -23 44 -28',G(48,0,61,0,'#2c4b5000','#0e222d','#91a99a'));
       line('M54 -17Q59 -6 53 4L61 14','#071e25',1.34);
       P('M46 -28Q76 -30 96 -16L100 -8L90 -3L83 -3Q76 5 69 8L57 12Q54 6 56 -1Q57 -16 46 -28Z',
         V(-26,11,'#577a77','#233d40','#4d7477','#334956','#809995','#7a8574'));
       glaze(66,-12,13,10,'#b7dbb55c');glaze(86,-5,14,4,'#d6dbc481');
       ridge('M56 -15Q63 -15 65 -22L80 -25M65 -22L73 -14M58 -4Q67 -5 70 -12L78 -12L85 -19M57 6Q66 7 69 -2L76 -3L85 -8M69 -2L69 -8Q74 -8 75 -13',.62);
       ridge('M55 -9Q63 -15 72 -14M60 2Q70 2 73 -2L82 -4Q88 -9 94 -8',.39);
       freckles(48,-27,50,43,104,1,'#11282875');dust(-66,-30,170,59,2280,.31);
       glaze(33,10,24,9,'#081c309c');
       line('M97 -9Q98 -15 84 -18Q68 -26 53 -26','#bcccad96',.98);
     });
     eye(80,-11.2,3.9,'#ce8731');
     E(93,-8.7,1.7,.73,'#0b2322',-.2);
     line('M91 -8Q93 -7 95 -8.8','#f4e9c991',.32);
   }
   function jawDunk(){
     const d='M-12 7Q-6 3 2 3L22 1L32 -3Q34 2 28 7Q20 13 3 14Q-5 14 -12 11Z';
     P(d,V(-3,14,'#334347','#516967','#949985','#e7d6b5','#c7c1a2'),'#344643',.4);
     clip(d,()=>{freckles(-10,-4,45,15,43,.73,'#14232572');dust(-12,-2,44,18,210,.26)});
     ridge('M2 4Q12 9 30 3M-6 8Q17 14 25 8',.38);
     P('M6 3Q11 -3 24 -3L27 -2L32 -8L31 0Q29 3 19 4L7 4Z',
       V(-8,5,'#fff6d6','#bfa979','#f1d8a9','#998066','#414441'),'#583e2e',.41);
     line('M10 1L23 -2.7M28 -2L31 -6','#fff6df',.54);
   }
   function finDunk(){
     const d='M5 -4Q1 1 -9 7Q-14 13 -48 19Q-44 15 -41 7Q-31 -5 -22 -7Q-8 -12 5 -6Z';
     web(d,G(-8,-7,-1,14,'#96ae9a','#467581','#1f4554','#1d3439'),-1,-5,-58,-16,-52,35,38);
     clip(d,()=>{
       P('M3 -8Q-26 -13 -48 19Q-32 8 -18 5Q-1 0 3 -8',V(-10,16,'#728a85','#37606b','#718c85','#173e47'));
       line('M-44 15Q-25 -6 -6 -7','#c7dbb785',1.15);
       dust(-47,-9,46,29,211,.42);
     });
     ridge('M0 -8Q8 -5 3 -1Q-1 4 -8 6',.67);
   }
   // Astraspis has tessellated head armour and eight paired branchial
   // openings. The cyathaspid shield has longitudinal ridges and one outlet.
   function torsoJaw(sil){
     const d=sil?'M-62 -6Q-19 -12 9 -18Q42 -23 81 -13Q94 -9 99 -2Q101 3 96 7Q73 16 33 16Q16 16 -62 6Q-67 0 -62 -6Z':
       'M-62 -5Q-23 -9 -2 -15Q32 -23 70 -16Q93 -13 98 -4Q101 0 96 6Q74 17 39 18Q21 19 -4 15Q-34 9 -62 5Q-67 0 -62 -5Z';
     P(d,V(-18,18,'#46473e','#263237','#826e4f','#b68f59','#a97a40','#ccaa6a','#e4cc99','#8a846d'));
     clip(d,()=>{
       scutes(-65,29,17,15,6,true);
       glaze(-18,-6,42,6,'#cbda9696');
       ridge('M-65 0Q-16 0 11 -1',.6);
       if(sil){
         P('M11 -20Q-5 -6 10 8L18 19L99 16L103 -17Z',V(-19,17,'#39494b','#1d3c41','#559284','#b1bb84','#748658','#b59456','#e1ce9d'));
         for(let j=-18;j<18;j++){
           c.save();c.translate(0,j*1.18);
           ridge('M3 1Q14 -3 49 -2Q90 -1 99 4',.54,'#fdf6c277','#102c327a');
           c.restore();
         }
         ridge('M11 -19Q2 -9 7 -.5L37 -4Q58 -6 78 -4M11 7Q48 6 82 3M18 14L91 8',.9);
         P('M7 -1Q5 5 10 9Q8 4 13 -1Z','#152528');line('M13 -.4L10 8','#e4d0a0',.62);
       }else{
         P('M20 -18Q7 -14 5 3L6 16L101 20L102 -19Z',V(-20,18,'#573a29','#4c3327','#95633d','#cd9864','#ac6b39','#c7a469','#dfce9b'));
         for(let j=-9;j<10;j++)for(let i=0;i<32;i++){
           const x=6+3.2*i+j%2*1.6+rand(),y=j*2.15+rand(),a=.7+rand()*.83;
           E(x,y,a,a*.77,'#3d1e176f');
           E(x,y-.2,a*.92,a*.64,R(x-.4,y-.3,a,'#f8d79cb4','#c1815167','#6d3e2a44'));
           E(x-.38,y-.45,.34,.2,'#ffe1a88f');
         }
         ridge('M8 -12Q44 -8 74 -10Q86 -10 93 -4M13 13Q44 11 62 5L74 -1',.62);
         for(let k=0;k<8;k++){
           const x=18+k*6.18,y=6.2-k*1.15;
           E(x,y,2.2,2.8,'#e7b779',.39);E(x-.1,y-.53,1.9,2.47,'#673626',.39);
           E(x-.4,y-.39,1.26,2.12,'#1d1815',.34);
         }
       }
       dust(-65,-21,169,46,1200,.36);
       glaze(37,-10,43,6,'#fff7cb4b');
       P('M78 10Q91 5 102 2L104 16L84 14Z','#e3d2a46d');
       ridge('M82 8Q88 5 98 4',.88,'#f6daa3','#221c19');
     });
     eye(79,-4.5,3.24);
   }
   function tailJaw(sil){
     const d=sil?'M-50 -3Q-74 -7 -96 -23Q-93 -11 -98 8L-96 24Q-76 10 -51 2Z':
       'M-50 -2Q-83 -11 -94 -18Q-87 -5 -94 8L-100 25Q-79 10 -50 2Z';
     web(d,V(-24,25,'#212f30','#5b5038','#99885f','#b8a169','#8f643d','#392c20'),-49,0,-102,-26,-104,29,31);
     clip(d,()=>{scutes(-83,-52,10,9,5,true);freckles(-98,-25,33,50,70,.8)});
   }
   // Tristichopterid reconstruction. Two dorsals, posterior anal fin,
   // a three-lobed tail and a muscular base to each paired fin.
   function tailLobe(){
     const d='M-52 -3Q-65 -10 -87 -16Q-92 -13 -92 -6L-100 -2L-99 1L-93 3Q-94 16 -87 21Q-65 14 -51 3Z';
     web(d,V(-16,21,'#823d2f','#b87c4e','#634f33','#8a8b55','#bb8c59','#723b2f'),-47,-2,-104,-23,-106,31,38);
     clip(d,()=>{
       P('M-52 -7Q-68 -4 -100 -2L-101 .5Q-70 2 -49 8Z',V(-8,8,'#445234','#a1aa70','#735639'));
       freckles(-96,-17,45,37,50,1.04);
       line('M-54 -1L-99 -1','#ffebbd9d',.77);
     });
   }
   function torsoLobe(){
     const membrane=V(-27,26,'#af6a3f','#53663f','#96713b','#a55233');
     web('M14 -13Q6 -24 -6 -28Q-10 -26 -11 -14Z',membrane,11,-13,-11,-35,-17,-10,20);
     web('M-23 -12Q-36 -23 -49 -24Q-56 -18 -52 -8L-45 -6Z',membrane,-28,-10,-57,-31,-58,-7,21);
     web('M-23 11Q-38 22 -49 24Q-56 18 -52 7L-44 6Z',membrane,-28,10,-57,31,-58,7,21);
     const d='M-64 -5Q-12 -17 13 -17Q39 -19 68 -13Q94 -10 99 -3Q100 1 95 6Q82 14 49 16Q17 21 -7 15Q-34 9 -65 6Q-68 0 -64 -5Z';
     P(d,V(-17,18,'#77854e','#213628','#515934','#87924b','#b2a35c','#c7ba78','#f2d599','#96755a'));
     clip(d,()=>{
       for(let k=0;k<10;k++){
         c.save();c.translate(-55+12*k+rand()*3,-13);
         P('M-5 -5Q4 6 -1 13L1 16L6 10Q8 8 5 -6Z',V(-2,19,'#241a10c9','#36291695','#55432600'));
         c.restore();
       }
       freckles(-63,-16,121,23,104,1.81,'#37231083');freckles(-63,-10,120,19,78,.99,'#efcd77b3');
       scutes(-64,60,18,22,3.5);
       glaze(15,-6,60,6,'#d4ef9179');
       ridge('M-65 -.6Q-10 -1 6 -.3L51 1',.53);
       P('M51 -18Q46 -13 48 -10Q42 3 56 15L103 16L103 -20Z',V(-16,15,'#32391a','#595b2b','#a59350','#d3a561','#e2c680','#f2dfb4'));
       glaze(51,-1,10,11,'#4231178f');
       ridge('M52 -14Q42 0 57 13M53 -12Q48 -7 50 0L57 7L67 7L64 -4L69 -11M49 -3L62 -5L68 -2Q73 -8 83 -8M53 11L62 8L69 9',.62,'#f4ebad72','#32240e8c');
       freckles(48,-16,50,20,79,.99);
       dust(-64,-20,164,37,1249);
       ridge('M62 3Q72 -.5 77 .1Q93 .9 100 -1',1,'#ffecad','#352113');
       ridge('M70 5Q87 7 97 1',.47);
       E(93,-3,1.13,.6,'#2c251d',-.25);
       glaze(31,9,27,5,'#441e17c8');
     });
     eye(81,-5.23,2.99);
   }
   function finLobe(){
     web('M-9 -5Q-28 -6 -40 1Q-39 13 -33 14Q-20 14 -8 7Z',
       G(-14,3,-41,9,'#48452f','#b78641','#b65b36','#623d26'),-8,0,-47,-9,-41,21,27);
     const d='M3 -4Q-2 -9 -11 -6L-22 1Q-22 6 -17 9Q-8 9 -1 5Q5 1 3 -4Z';
     P(d,G(-8,-5,-4,6,'#aea45b','#636334','#644a27','#dbbb78'));
     clip(d,()=>{scutes(-24,3,9,13,2.8);dust(-22,-9,28,20,120)});
   }
   function tailTetra(){
     const d='M-26 -3C-39 -6 -46 -16 -60 -17Q-89 -17 -100 -2Q-101 0 -92 8C-68 24 -52 11 -26 4Z';
     P(d,V(-18,16,'#502e2299','#c1834799','#83513bde','#795343','#a0633cbb','#4f2e25bf'));
     clip(d,()=>{
       for(let i=0;i<41;i++){
         c.save();c.translate(-37-i*1.56,0);c.rotate(.24+.09*sin(i*.64));
         line('M0 0Q-3 -9 -11 -23M0 2L-7 19','#4225139b',.52);
         line('M.4 0Q-2.6 -9 -10 -23M.5 2L-6.5 19','#eed38f91',.31);
         c.restore();
       }
       P('M-26 -10Q-65 -6 -100 -1Q-73 3 -26 10Z',V(-9,9,'#344126','#76753a','#bf8b4d','#9c6438'));
       freckles(-98,-14,70,23,65,2.2,'#34201882');
       dust(-100,-19,76,36,527);
       glaze(-49,-4,33,3,'#bcbd7688');
     });
   }
   function torsoTetra(){
     const d='M-42 -8C-23 -10 -10 -14 19 -14Q34 -13 44 -12L50 -13Q62 -13 72 -10Q80 -9 89 -7Q99 -5 100 -.5Q101 5 92 8Q76 13 56 10Q47 10 44 12Q20 17 -1 14Q-18 13 -42 8Q-46 0 -42 -8Z';
     P(d,V(-14,15,'#847735','#29321c','#696731','#968443','#c2884c','#c9a058','#efd49a','#8a664d'));
     clip(d,()=>{
       for(let k=0;k<8;k++){
         c.save();c.translate(-33+k*11,-8+rand()*4);c.rotate(.31*rand()-.15);
         P('M-5 -8Q-8 -1 -3 3L-2 8L2 6L3 3Q7 -2 4 -9Z',V(-6,7,'#151915ca','#3021139f','#461c1680'));
         c.restore();
       }
       freckles(-44,-13,114,24,125,1.58);
       freckles(-44,-14,124,20,64,.89,'#fbd37299');
       for(let i=0;i<12;i++){
         c.save();c.translate(-10+4.1*i,6);
         ridge('M-.5 -9Q-3 0 1 7',.42,'#eedf9e45','#40270a50');c.restore();
       }
       glaze(8,-9,48,5,'#b0c77d70');
       glaze(-16,9,13,7,'#371818bf');glaze(40,10,16,8,'#371818bb');
       P('M50 -15Q48 -9 51 -7L53 -3Q50 3 52 8L60 12L103 11L103 -11Z',
         V(-13,11,'#646532','#413a23','#836c35','#b47c42','#986039','#e4b169','#d3bd87'));
       freckles(52,-11,48,18,91,1.1,'#291b1488');
       glaze(65,-4,13,4,'#cdbe7688');
       ridge('M52 -10Q55 -6 56 -1Q55 4 59 7M61 -10L65 -7Q69 -5 70 -2L84 -1Q88 -4 93 -3',.51);
       ridge('M57 1C62 2 64 5 74 4.8Q93 4 101 0',1,'#f2bd75','#261a11');
       line('M67 6.6Q83 8 97 3.6','#61372282',.32);
       dust(-44,-14,146,30,1327,.32);
       E(94,-2.9,1.1,.46,'#201b15',-.23);
     });
     E(76,-8,5.2,3.56,V(-12,-5,'#cfb269','#564326','#301e14','#7c602d'));
     eye(76.5,-7.6,2.94,'#db8d2e');
   }
   // Jointed limbs are foreshortened into the view. Eight rays in each
   // manus, short anterior digits and longer posterior digits in a paddle.
   function limb(){
     const d='M4 -2Q0 -7 -6 -5Q-18 1 -17 8Q-16 12 -8 11Q-2 10 2 4Q5 1 4 -2Z';
     P(d,G(-9,-4,-3,7,'#67522b','#af783b','#ca955a','#75492b','#392314'));
     clip(d,()=>{freckles(-17,-6,20,15,23,.94);dust(-17,-6,20,16,110);glaze(-8,1,9,4,'#ffdb836e')});
   }
   function paddle(){
     const d='M-4 -2Q-.5 -5 3 -1Q5 3 6 9L8 14L-.4 14Q-2 10 -4 7Q-6 1 -4 -2Z';
     P(d,G(-4,3,5,0,'#603819','#b17734','#e3b368','#ae8146','#794327'));
     clip(d,()=>{freckles(-4,-3,11,17,23,.83);dust(-4,-3,11,17,88)});
     // The web stops short of the rounded tips so the count remains visible.
     const fingers=[];
     for(let i=0;i<8;i++){
       const a=-.98+i*.285,r=[9,11,12,12,11,10,9,7.5][i];
       fingers.push([3+sin(a)*r,12+cos(a)*r,3+sin(a)*5,11+cos(a)*4]);
     }
     c.beginPath();c.moveTo(-1,10);
     for(const [x,y,b,v] of fingers)c.lineTo(x*.66+b*.34,y*.66+v*.34);
     c.lineTo(7,10);c.fillStyle=V(11,23,'#915832','#d39a5dcb','#c6a55f8a');c.fill();
     for(const [x,y,b,v] of fingers){
       const digit=new Path2D();digit.moveTo(3+(b-3)*.69,11.2);digit.quadraticCurveTo(b,v+1,x,y);
       line(digit,'#704021',1.97);line(digit,'#c38c50',1.54);line(digit,'#e5b677',.53);
       E(x-.2,y-.3,.48,.27,'#ebd196');
     }
     ridge('M-.5 9Q2 10 6 9',.38);
   }
   return {tailDunk,torsoDunk,jawDunk,finDunk,torsoLobe,tailLobe,finLobe,tailTetra,torsoTetra,limb,paddle,
       astraspis:()=>torsoJaw(false),cyathaspid:()=>torsoJaw(true),tailA:()=>tailJaw(false),tailC:()=>tailJaw(true)};
 }
 const bounds={
   tailDunk:[-103,-40,57,75],torsoDunk:[-70,-48,175,85],jawDunk:[-16,-11,54,28],finDunk:[-51,-13,61,36],
   astraspis:[-65,-23,169,45],cyathaspid:[-65,-23,169,45],tailA:[-104,-27,57,55],tailC:[-104,-27,57,55],
   torsoLobe:[-67,-31,170,59],tailLobe:[-104,-20,56,44],finLobe:[-42,-10,49,27],
   torsoTetra:[-44,-17,148,36],tailTetra:[-103,-21,80,42],limb:[-19,-9,26,24],paddle:[-10,-6,25,33]
 };
 function layer(c,key){
   const [x,y,w,h]=bounds[key];
   let cv=cache.get(key);
   if(!cv){
     const W=w*5,H=h*5;
     if(typeof OffscreenCanvas!=='undefined')cv=new OffscreenCanvas(W,H);
     else if(typeof document!=='undefined'){cv=document.createElement('canvas');cv.width=W;cv.height=H}
     else{studio(c,639)[key]();return}
     const q=cv.getContext('2d');
     q.scale(5,5);q.translate(-x,-y);q.lineCap='round';q.lineJoin='round';
     studio(q,639)[key]();
     // Feather the overlap along the caudal peduncle as the tail turns.
     if(key.startsWith('torso')||key==='astraspis'||key==='cyathaspid'){
       const fade=q.createLinearGradient(x+1,0,x+10,0);
       fade.addColorStop(0,'#0000');fade.addColorStop(1,'#000');
       q.globalCompositeOperation='destination-in';q.fillStyle=fade;q.fillRect(x,y,w,h);
     }
     cache.set(key,cv);
   }
   c.drawImage(cv,x,y,w,h);
 }
 window.paintPaleoFish=function(c,id,t,silurian=false){
   const draw=key=>layer(c,key);
   function pivot(x,y,r,sx,sy,fn){
     c.save();c.translate(x,y);c.rotate(r);c.scale(sx,sy);fn();c.restore();
   }
   function tail(key,x,phase,arc,squash){
     pivot(x,0,arc*sin(phase),1-squash*cos(phase)**2,1,()=>{
       c.translate(-x,0);draw(key);
     });
   }
   function leg(x,phase,far,hind){
     const scale=(hind?1.19:1)*(far?.85:1);
     pivot(x,8,(far?-.06:.1)+.22*sin(phase),scale,scale,()=>{
       draw('limb');
       pivot(-12.5,7.5,(far?-.55:.5)+(hind?.41:-.18)+.29*cos(phase),1,.9+.1*sin(phase),()=>draw('paddle'));
     });
   }
   c.save();c.lineCap='round';c.lineJoin='round';
   if(id==='dunkleosteus'){
     c.translate(0,3);
     const beat=3.25*t,gape=.05+.95*((1+sin(1.26*t))*.5)**5;
     tail('tailDunk',-60,beat,.073,.17);
     c.save();c.translate(64,10);
     c.beginPath();c.moveTo(-8,-3);c.lineTo(34,-18);
     c.quadraticCurveTo(29,-9,31,-5+gape*7);c.quadraticCurveTo(22,14,0,14);c.lineTo(-14,10);c.closePath();
     const throat=c.createRadialGradient(16,-4,1,22,-4,14);
     throat.addColorStop(0,'#100f13');throat.addColorStop(.66,'#542723');throat.addColorStop(1,'#a35f48');
     c.fillStyle=throat;c.fill();c.rotate(-.126+.37*gape);
     draw('jawDunk');c.restore();
     draw('torsoDunk');
     const beak=path('M70 7Q77 .2 83 -2L98 -8Q99 -4 97 2L94 -1L91 3L88 1Q77 6 70 7Z');
     const bone=c.createLinearGradient(0,-5,0,5);bone.addColorStop(0,'#745a40');bone.addColorStop(.58,'#e8d29e');bone.addColorStop(1,'#fbf2d7');
     c.fillStyle=bone;c.fill(beak);c.strokeStyle='#533e2e';c.lineWidth=.4;c.stroke(beak);
     c.strokeStyle='#fff4d3bc';c.lineWidth=.61;c.stroke(path('M74 5.3Q83 3 88 .5L91 2.3L94 -1.4M96.4 .1L97.2 -3'));
     c.strokeStyle='#4b231e77';c.lineWidth=.52;c.stroke(path('M94 -1L94 -5M88 1L89 -3M92 0L92 -5'));
     pivot(59,17,.052+.094*sin(beat*.68),1,.82+.14*cos(beat*.68),()=>draw('finDunk'));
   }else if(id==='jawless'){
     tail(silurian?'tailC':'tailA',-55,t*6.87,.13,.23);
     draw(silurian?'cyathaspid':'astraspis');
   }else if(id==='lobe'){
     const beat=4.2*t;
     tail('tailLobe',-56,beat,.119,.19);
     draw('torsoLobe');
     pivot(-6,13,-.18+.175*sin(beat),.79,.72,()=>draw('finLobe'));
     pivot(49,8,-.19+.21*sin(beat*.69),1,.91+.17*cos(beat*.69),()=>draw('finLobe'));
   }else if(id==='tetrapod'){
     const beat=t*2.54;
     c.translate(0,-10);
     c.save();c.globalAlpha*=.72;
     leg(49,beat+PI,true,false);leg(-14,beat,true,true);c.restore();
     tail('tailTetra',-33,beat*1.7,.119,.15);
     draw('torsoTetra');
     leg(-19,beat+PI,false,true);leg(42,beat,false,false);
   }
   c.restore();
 };
})();
