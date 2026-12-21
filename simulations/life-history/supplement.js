/* Late Silurian coastal plants, flowering branch and modern fauna.
   x spans approximately ±100. Ground level y=0 for deer and Cooksonia. */
(() => {
  'use strict';
  const {sin,cos,PI,sqrt,hypot,atan2}=Math, tau=PI*2;
  const cache=new Map(),tufts=new Map();
  function curve(d) {
    if(!cache.has(d))cache.set(d,new Path2D(d));
    return cache.get(d);
  }
  function noise(i){const x=sin(i*16.768+7.82)*7933;return x-Math.floor(x)}
  window.paintExtra=function(c,id,t,variant,pose={}) {
    c.save();c.lineCap=c.lineJoin='round';
    function place(x,y,r,draw,sx=1,sy=sx) {
      c.save(); c.translate(x,y);c.rotate(r);c.scale(sx,sy);draw();c.restore();
    }
    function blend(g,colors){colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
    const grad=(x,y,u,v,...a)=>blend(c.createLinearGradient(x,y,u,v),a);
    const rad=(x,y,r,...a)=>blend(c.createRadialGradient(x,y,0,x,y,r),a);
    function path(d,f,s,w=1){
      const p=curve(d);
      if(f){c.fillStyle=f;c.fill(p)}
      if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}
    }
    function stroke(s,w){c.lineWidth=w;c.strokeStyle=s;c.stroke()}
    function form(f){c.fillStyle=f;c.fill()}
    function start(x,y){c.beginPath();c.moveTo(x,y)}
    function dot(x,y,a,b,f,r=0) {
      c.beginPath();c.ellipse(x,y,a,b,r,0,tau);form(f);
    }
    function link(x,y,u,v,a,b,fill) {
      const w=hypot(u-x,v-y);
      place(x,y,atan2(v-y,u-x),()=>{
        start(-.1*a,-a);c.bezierCurveTo(w*.4,-a,w*.62,-.7*b,w,-b);
        c.bezierCurveTo(w+1.3*b,-b,w+1.3*b,b,w,b);
        c.bezierCurveTo(w*.83,b,w*.41,.86*a,0,a);c.bezierCurveTo(-1.28*a,a,-1.33*a,-a,-.1*a,-a);form(fill);
      })
    }
    const {yaw=0,seed=0,effort=0,action=0}=pose;
    const turn=.69*yaw,C=cos(turn),S=sin(turn);
    function deer() {
      const phase=t*tau*.84+tau*noise(seed),bob=sin(phase*2)*(1.18+.51*effort),dark='#32201c';
      const alert=action*(.74+.26*sin(2.3*t+seed));
      const look=turn+.36*action*sin(2.3*t+seed);
      const hornScale=.9+.13*noise(7.1+seed);
      c.scale(C,1);
      // Both shoulder girdles are projected at different depths. The foot's
      // ground speed is always 50 × .84 drawing units per second in stance.
      function legs(hind,far) {
        const z=(far?-1:1)*(hind?13:10);
        const x=(hind?-64:21)+(far?3:0)-z*S/C,y=(hind?-96:-93)+bob+.086*z*C;
        const q=(phase/tau+(far?.5:0)+(hind?.25:0))%1,stance=.62-.11*effort;
        const k=Math.max(0,(q-stance)/(1-stance));
        const swing=sin(k*PI)**2;
        const dx=50*(stance*.5-q+k*k*(3-2*k));
        const foot=x+dx+(hind?-7:1),lift=-(12+5*effort)*swing-(far?2.2:0);
        const ankle=foot-1.9-4*swing;
        const joint=x+.54*dx+(hind?-12:1)+(hind?-5:7)*swing, jy=(hind?-40:-37)+.42*lift;
        const knee=x+.24*dx+(hind?11:-5)+(hind?3:6)*swing, ky=-65+lift*.48;
        const upper=far?'#5d3520':grad(-14,0,37,0,'#ac582d','#ce7642','#c36b39','#b16a3f','#a35835');
        const lower=far?'#4a2d21':grad(0,0,32,0,'#874927','#af6944','#ddb68d','#684334');
        link(x,y,knee,ky,hind?16:10,hind?9:7,upper);
        link(knee,ky,joint,jy,hind?8.5:6,4.15,far?'#643d29':grad(0,0,30,0,'#a35835','#c18957','#7c4129'));
        link(joint,jy,ankle,lift-9,3.65,2.62,lower);
        if(!far){
          if(hind)for(let i=0;i<5;i++){
            const px=x-7+8*(i%3)+2*sin(i*19),py=y-9+9*Math.floor(i/3)+2*sin(i);
            dot(px,py,2.28,1.72,'#ffedbed9',.22);
          }
          link(x-9,y+2,knee-5,ky-6,.81,.32,'#ffe4ab3b');
          dot(joint-1,jy,2.6,3.3,'#743727');
          link(joint+1.8,jy+1.6,ankle+1.2,lift-11,.59,.56,'#f7d1a670');
        }
        if(!far && lift>-1.7)dot(foot+1,0,7,.74,'#2f160b55');
        place(ankle,lift-9,-swing*.68+.09*sin(k*tau),()=>{
          path('M-3 -3 Q-4 1 -3 3 L-1 6 4 6 2 1 2 -3',far?'#3c271c':'#6b3822');
          path('M-1 4 L4 3 8 8 Q6 9 1 9 L-1 8Z','#211d1a');
          path('M1 5 L3 4 6 7','#9c8470');dot(-3,2.4,1.1,1.6,dark,-.5);
        });
      }
      function antler() {
        const beam='M2 2 C1 -10 -17 -13 -19 -24 Q-22 -31 -17 -44 C-18 -29 -19 -27 -14 -23 Q-8 -15 -3 -14 Q-6 -26 -1 -32 Q-4 -21 1 -12 L5 -7 Q11 -10 14 -20 Q14 -9 7 -4 L6 2 Z';
        path(beam,grad(-16,-35,-14,0,'#e6d0a4','#886042','#462d21'),dark,.61);
        path('M-15 -21 Q-26 -22 -32 -34 Q-30 -23 -17 -17','#a68662','#493329',.6);
        path('M4 0 Q6 -6 -12 -18 Q-20 -25 -18 -37',null,'#ceab7e',.8);
        dot(3,1,5.4,2.3,'#553a28',.24);
      }
      function ear(){
        path('M1 2 C-9 7 -19 2 -22 -13 C-9 -14 0 -8 1 2','#8d4b2f',dark,.73);
        path('M-1 1 Q-13 5 -20 -11 Q-8 -8 -1 1','#f5dbb4');
        path('M-3 1 Q-10 1 -15 -7 Q-7 -6 -3 1','#935f52');
      }
      legs(true,true);legs(false,true);
      const body='M-87 -99 Q-82 -122 -58 -123 C-30 -121 -22 -117 8 -121 Q24 -124 31 -118 Q39 -109 38 -98 Q34 -76 20 -72 C-7 -59 -29 -68 -45 -72 Q-54 -72 -72 -74 Q-93 -78 -87 -99Z';
      place(0,bob,0,()=>{
        path(body,grad(-35,-124,-35,-64,'#5c3123','#aa5228','#cf7842','#ad5c34','#e1ba89','#f1dcb7'),dark,.68);
        path('M-85 -105 Q-73 -110 -77 -94 Q-74 -81 -66 -73 Q-87 -74 -88 -99Z','#f8eacb','#4d3022',1.65);
        place(-84,-110,.17*sin(3.4*t+seed)+.79*alert,()=>{
          path('M0 0 Q-12 4 -13 22 Q-5 22 1 11 L5 3','#ecdaba','#6b452e',.9);
          path('M1 0 Q-10 3 -12 20 Q-11 12 1 7','#432519');
        });
        dot(-59,-92,16.6,19,rad(-58,-99,23,'#d88d4e94','#7b3e280a'));
        path('M-79 -116 Q-64 -124 -36 -119 Q-21 -115 10 -120',null,'#573728',1.5);
        path('M-54 -74 Q-34 -75 -16 -73 Q10 -66 24 -78 Q10 -61 -25 -69Z','#ffebceac');
        c.save(); c.clip(curve(body));
        for(let j=0;j<5;j++)for(let i=0;i<10;i++) {
          const q=i+j*10+.14*seed;if(noise(q)<.14)continue;
          const x=-72+i*10.6+4*noise(q+.121)+(j%2)*2.3, y=-115+j*7.2+2*sin(.07*x)+noise(q+.731)*3;
          dot(x,y,1.3+1.35*noise(q*.816),1.25+.78*noise(q+7.1),'#ffebc9da',-.23+.29*sin(q));
        }
        for(let k=0;k<2;k++){
          c.beginPath();
          for(let i=0;i<255;i++){
            const x=-90+noise(i+k+.41)*132,y=-124+noise(i+k+.784)*60;
            c.moveTo(x,y);c.lineTo(x-2+sin(x),y+1.6);
          }
          stroke(k?'#fde8ba42':'#501f133e',.42);
        }
        c.restore();
      });
      legs(true,false);legs(false,false);
      place(22,-110+bob,.028*sin(phase+.6)+.028*sin(t*.81+seed)-.13*alert,()=>{
        path('M-15 -8 C9 -9 18 -37 30 -50 L46 -43 Q37 -32 33 -7 C29 12 20 29 6 33 L-3 12Z',grad(12,-25,38,1,'#804425','#a96436','#b77844','#7d482f'));
        path('M40 -39 Q39 -29 32 -4 L29 -10 30 -18 27 -16 31 -35Z','#f9e0bd');
        path('M-4 -5 Q7 4 5 21',null,'#f5b96d60',1.3);
        for(let i=0;i<18;i++){
          const x=10+noise(i+seed)*18,y=-4-x*.65+noise(i+.6)*17;
          start(x,y);c.quadraticCurveTo(x-1,y+2,x-3,y+4);stroke(i%3?'#ffc58150':'#3f211358',.63);
        }
        place(37,-44,.055*sin(t*1.8+seed)+.03*sin(phase)-.1*alert,()=>{
          const side=sin(look),width=Math.max(.63,cos(look)),flick=sin(8*t+seed)*.08;
          c.scale(width/C,1);
          // The two ears swivel independently from the skull and antler bases.
          place(4+10*side,-7,.43+.12*side,antler,hornScale*.93/width**.5,hornScale*.93);
          place(5+10*side,-5,1.62+.13*cos(t*2.2)+.26*alert-flick,ear,.88);
          path('M-13 4 Q-12 -14 4 -13 Q16 -12 19 -5 L33 9 40 12 Q44 17 38 20 L24 19 11 16 Q-5 18 -13 4Z',grad(10,-12,1,21,'#6c3823','#b46d3e','#cc8d5d','#e7c697'),dark,.69);
          path('M10 9 Q21 10 36 14 L39 19 Q14 21 8 13','#f9eed2');
          path('M38 11 Q46 10 41 16 L37 17 34 13Z','#251c18');dot(40,12,1.2,.55,'#d4cfb2');
          path('M21 16 Q33 19 39 17',null,dark,.83);
          path('M16 -5 Q26 4 35 11 L23 7Z','#f6c88a91');
          path('M-7 6 Q5 3 17 12 L8 11Z','#7e45294a');
          for(let i=0;i<3;i++){
            start(32-i*2,15);c.lineTo(39-i*1.7,19+i);stroke('#f4ead39c',.43)
          }
          place(-6*side,0,0,()=>{
          path('M1 -3 Q6 -8 15 -4',null,'#f4d49e',1.5);
          dot(8,0,4.5,2.8,'#492417',.38);dot(8,0,2.72,2.56,'#211d15');dot(9,-1,1,.81,'#fffffc');
          path('M7 3 Q10 6 13 3',null,'#f8e6ba',1.2);
          if(Math.cos(t*1.68+seed)>.998)dot(8,0,4.6,3.02,'#a76134',.36);
          });
          place(-4-10*side,-9,-.16-.15*side,antler,hornScale/width**.5,hornScale);
          place(-5-9*side,-4,-.2+.16*sin(2.6*t+seed)+.51*alert+flick,ear);
        });
      });
    }
    function swallow() {
      const k=t*5.15*tau+seed;
      const glide=(.5-.5*cos(t*2.15+seed))**2*(1-.67*effort);
      const bank=.66*S+.49*action+.09*sin(2.4*t+seed);
      const beat=(1-.91*glide)*(1-.33*action);
      c.scale(C,1);
      function wing(back){
        const side=back?1:-1;
        const u=sin(k+(back?.12:0))*beat;
        const spread=sqrt(Math.max(.03,1-.86*u*u));
        const z=side*(30*spread*S/C), roll=side*(bank*.55+.27)*spread;
        const elbowX=(back?45:16)+z*.38, elbowY=-12-19*(u+roll);
        const wristX=(back?35:0)+z*.71,wristY=-15-39*(u+roll);
        // The distal feathers trail the wrist, flattening into a shallow V in glide.
        const tipX=(back?5-42*(1-u*u):-55-17*(1-u*u))+z;
        const tipY=-6-78*(u+roll)+10*cos(k)*beat;
        const color=back?'#44576b':grad(0,-86,0,74,'#0f253d','#294c69','#1a304b','#a5a6a3','#324151');
        start(10,0);c.quadraticCurveTo(elbowX,elbowY,wristX,wristY);
        c.lineTo(tipX,tipY);c.quadraticCurveTo(wristX-26,wristY*.43,-9,2);c.closePath();form(color);
        for(let i=0;i<9;i++){
          const f=i/9, x=tipX+(wristX-tipX-16)*f,y=tipY+(wristY*.49-tipY)*f;
          const ox=wristX+1-16*f,oy=wristY*(1-.6*f);
          start(ox+6,oy);
          c.quadraticCurveTo(ox-6,oy*.6+y*.4,x,y);
          c.quadraticCurveTo(ox-14,oy*.6+y*.4,ox-6,oy+3);form(color);stroke(back?'#9bb3be50':'#b1ccda70',.64);
          start(ox,oy);c.quadraticCurveTo(ox-10,oy*.6+y*.4,x,y);stroke('#c9eff047',.67);
        }
        start(10,0);c.quadraticCurveTo(elbowX,elbowY,wristX,wristY);c.lineTo(tipX,tipY);stroke('#6a90a6',.84);
      }
      wing(true);
      place(-14,-3,.085*beat*sin(k*.5)-.15*bank,()=>{
        for(const side of [-1,1]){
          const scale=1+side*.18*S;
          place(0,0,side*(.07*glide+.09*action),()=>{
            path('M6 -4 Q-37 -10 -84 -26 Q-52 -13 -34 -1 L-20 4 L6 3Z',
                grad(-35,-19,-32,4,side<0?'#47657c':'#26394a','#182133','#184e73'),'#1f4054',.82);
            path('M-76 -23 L-9 -1 M-50 -12 L-9 2',null,'#96bac757',.88);
            for(let i=0;i<3;i++)dot(-27-5*i,-3-2.7*i,3.8,1.3,'#efe8d4',.21);
          },scale,-side*(1-.25*bank*side))
        }
      });
      const body='M-36 -3 Q0 -9 31 -14 Q47 -16 55 -22 Q70 -29 84 -13 L82 -4 Q59 19 23 15 Q7 11 -36 -3Z';
      path(body,grad(0,-24,0,14,'#4b7896','#172942','#202d41','#f4e4c8','#c1b9ab'),'#152439',.9);
      path('M4 6 Q36 -2 50 6 Q61 7 69 4 Q50 20 26 15Z','#fff2d9');
      path('M56 -7 Q75 -3 80 -10 L82 -4 Q71 4 64 1Z','#c35c33');
      path('M74 -18 Q81 -17 84 -11 L75 -13','#d8824e');
      path('M82 -13 L99 -9 81 -7Z','#1c2328');dot(72,-12,3.45,3.3,'#0a141b');dot(73,-13,.97,1,'#f2fcfd');
      path('M49 -17 Q65 -24 75 -18 M-9 -5 L34 -11',null,'#9ecfe5a8',1.1);
      path('M57 -6 Q70 -2 78 -6',null,'#e9a261',1.42);
      for(let i=0;i<14;i++){
        start(i*3+5,-6+sin(i)*2);c.lineTo(i*3-2,-4+sin(i)*2);stroke('#aac4da80',.7)
      }
      wing(false);
    }
    function cooksonia(){
      // Cooksonia pertoni: smooth dichotomous axes expanding into terminal
      // sporangia with a flat upper surface. Cache the high-resolution
      // cuticle only when a visitor actually inspects a branch.
      const scale=c.getTransform(),px=hypot(scale.a,scale.b),fine=px>1.05,close=px>4;
      const light='#ffefb5';
      function capsule(x,y,a,r,s){
        place(x,y,a,()=>{
          const amber=noise(s)>.48;
          const bell='M-1.86 2 Q-1.85 -3.2 -5.9 -7.2 C-7.6 -8.9 -8.3 -9.7 -8.1 -12.3 Q0 -15 8.1 -12.3 C8.3 -9.8 7.2 -8.5 5.7 -7.1 Q2 -3.3 1.84 2 Z';
          path(bell,grad(-8,0,8,0,'#61512a',amber?'#ce8e36':'#b69b43',amber?'#eebc60':'#d7c05b','#99642d','#5d411d','#925d25'),'#53311d73',.36);
          path(bell,grad(0,-10,0,1,'#642d1200','#86822c38','#737b27ed'));
          for(let i=-5;i<=5;i++){
            start(i*1.47,-11.4);
            c.bezierCurveTo(i*1.38,-8,i*.33,-6,i*.31,-1.7);
            stroke(i%2?'#58271940':'#fffba340',.36);
          }
          if(fine){
            c.save();c.clip(curve(bell));
            for(let k=0;k<74;k++){
              const f=noise(131*k+s),u=noise(k*17+s)-.5;
              const x=u*(4.2+12.1*f*f),y=-1-11.4*f;
              dot(x,y,.08+.065*noise(k+s),.13+.23*f,k%3?'#5c341825':'#fff1c24a',Math.atan2(2*u*f,1));
            }
            c.restore();
            path('M-7.8 -11.6 Q-.3 -8 7.9 -11.4',null,'#49260e80',.45);
          }
          dot(0,-12.25,8.24,2.43,'#623c21');
          dot(0,-12.65,8.14,2.4,grad(-8,-13,7,-13,'#96672c','#ffec92','#efa741','#965321'));
          dot(.12,-12.8,7.08,1.8,rad(-2.6,-13,10,amber?'#e4ab55':'#d6bc59','#995321','#613a20'));
          if(fine){
            c.beginPath();c.ellipse(.12,-12.76,7,1.84,0,.11,PI-.17);
            stroke('#ffe3a6ba',.26);
            c.beginPath();c.ellipse(.12,-12.82,7,1.75,0,PI+.1,tau-.21);
            stroke('#411b0c9c',.29);
          }
          if(fine)for(let k=0;k<35;k++){
            const u=2*noise(k+s)-1;
            dot(6.55*u,-12.8+1.41*sqrt(1-u*u)*sin(23*k),.18,.12,k%3?'#4d210e85':'#fff3b3cd');
          }
          path('M-7.4 -12 Q-4.8 -10.1 .2 -10.4',null,light,.55);
          path('M-5.5 -10 Q-5.2 -8.2 -3.2 -6.5',null,'#fff8d887',.7);
        },r);
      }
      function shaft(x,y,u,v,w,W,bend,s,terminal){
        const length=hypot(u-x,v-y),a=atan2(u-x,y-v),r=w/2,end=W/2;
        place(x,y,a,()=>{
          const q=bend,d=length;
          // A narrowing, rounded shaft. The highlights follow the bend.
          function line(f,b){
            start(r*f,0);c.quadraticCurveTo(q+(r+end)*f*.5,-d*.55,end*f,-d);stroke(b,w*.116);
          }
          start(-r,0);
          c.quadraticCurveTo(q-(r+end)/2,-d*.55,-end,-d);
          c.quadraticCurveTo(0,-d-end*1.15,end,-d);
          c.quadraticCurveTo(q+(r+end)/2,-d*.55,r,0);
          c.quadraticCurveTo(0,r*.95,-r,0);
          form(grad(0,-d,0,0,'#969a37','#84943b','#69832d',w>7?'#79642e':'#475921'));
          c.save();c.clip();
          line(-.94,'#273c21a8');line(-.71,'#fff9ada1');line(-.5,'#ffe78f6b');
          line(.41,'#3a511c82');line(.62,'#253b1ba6');line(.82,'#33372191');line(.98,'#34311aba');
          if(fine)for(let i=0;i<11;i++){
            const f=(i-5)*.17,l=noise(s*12+i);
            start(r*f,0);
            c.quadraticCurveTo(q+(r+end)*f*.5+.19*l,-d*.55,end*f,-d);
            stroke((i%2?'#4d551c':'#fff7a6')+(l>.53?'44':'24'),.11+.09*l);
          }
          if(fine)for(let i=0;i<58;i++){
            const f=noise(5*i+s),z=r*(1-f)+end*f;
            const X=q*2*f*(1-f)+z*(2*noise(12*i+s)-1);
            dot(X,-d*f*(1.1-.1*f),.07+.09*noise(s+i),.36,i%2?'#2f391548':'#fff9bb50',atan2(2*q*(1-2*f),d));
          }
          c.restore();
        });
        if(terminal)capsule(u,v,a-1.8*bend/length,end/1.86,s);
        else dot(u,v,end*.95,end*1.4,grad(u-end,v,u+end,v,'#6a7628','#abb74d','#495722'),a);
      }
      // Each row specifies one fork, then the next two forks and the four tips.
      const plants=[
        [-41,-5,-48,-61, -65,-96,-33,-105, -83,-122,-61,-139,-43,-144,-19,-137,.76],
        [38,-7,44,-69, 26,-117,64,-105, 13,-150,36,-163,57,-145,87,-135,.84],
        [-66,-1,-71,-43, -83,-70,-56,-75, -92,-95,-79,-104,-61,-112,-39,-105,.62],
        [59,-3,59,-47, 43,-78,79,-75, 22,-106,48,-112,71,-113,90,-98,.69],
        [-18,-1,-22,-53, -40,-92,-9,-96, -53,-122,-31,-136,-18,-129,6,-124,.8],
        [9,-2,5,-80, -17,-139,31,-134, -32,-184,-4,-198,19,-190,55,-174,1.04]
      ];
      const turn=.42*(pose.yaw||0),gust=.018*sin(.77*t)+.01*cos(t*1.47);
      for(let j=0;j<plants.length;j++){
        const [x,y,a,b,l,m,r,n,u,v,o,p,h,k,f,g,z]=plants[j],s=j*11+9;
        const zDepth=(j-2.5)*6;
        place(x*cos(turn)+zDepth*sin(turn),y,gust+.013*sin(.96*t+j*.49)+.008*sin(2.2*t+j),()=>{
          c.scale(cos(turn+.074*sin(j)),1+.035*zDepth/15);
          // Reuse the shaded axes. The base of each plant stays fixed as it sways.
          const key=j+(close?12:fine?6:0),d=close?7:fine?3:1;
          const left=Math.min(u,o,h,f,x)-12,top=Math.min(v,p,k,g)-23;
          const w=Math.max(u,o,h,f,x)+12-left,ht=6-top;
          let tuft=tufts.get(key);
          if(!tuft){
            tuft=document.createElement('canvas');tuft.width=w*d;tuft.height=ht*d;
            const dest=c;c=tuft.getContext('2d');c.scale(d,d);c.translate(-left,-top);c.lineJoin=c.lineCap='round';
            shaft(x,y,a,b,8.2*z,6.1*z,4*sin(s),s,false);
            shaft(a,b,l,m,5.9*z,4.8*z,-4,s+1,false);
            shaft(a,b,r,n,5.85*z,4.8*z,3,s+2,false);
            shaft(l,m,u,v,4.6*z,3.95*z,-3,s+3,true);
            shaft(l,m,o,p,4.6*z,3.75*z,2.3,s+4,true);
            shaft(r,n,h,k,4.6*z,4*z,1.7,s+5,true);
            shaft(r,n,f,g,4.6*z,3.89*z,3,s+6,true);
            for(const [X,Y,W] of [[a,b,3*z],[l,m,2.36*z],[r,n,2.36*z]]){
              place(X,Y,0,()=>{
                path('M-1.03 .4 Q-1.4 -.8 -1.53 -1.52 Q0 -.13 1.27 -1.51 L.83 .8 L.38 2.35 L-.74 2.4Z',grad(0,-1.3,0,2.4,'#34461f91','#8c923fa3','#82923600'));
                path('M-.68 1.37 Q-.38 -.05 -.99 -1.15',null,'#f7eb9260',.17);
              },W);
            }
            c=dest;tufts.set(key,tuft);
          }
          c.drawImage(tuft,left-x,top-y,w,ht);
        });
      }
    }
    function flower(){
      // Stylized magnolia-type blossom, not a reconstruction of a named species.
      const wind=.044*sin(t*1.3+seed)+.022*sin(t*2.44+seed)+.045*action;
      const m=c.getTransform(),fine=hypot(m.a,m.b)>1.45;
      function leaf(x,y,r,w,z) {
        const roll=.18*sin(t*1.32+z)+.65*S*z;
        place(x,y,r+wind+.021*sin(t*1.3+x*.3),()=>{
          const blade='M0 0 Q26 -30 79 -5 L92 0 Q53 25 22 15 Q8 11 0 0Z';
          path(blade,grad(31,-18,40,18,'#92a54c','#597833','#2a472a','#365c32'),'#42552f',1);
          path('M0 0 Q40 3 89 0',null,'#cfcd7899',1.25);
          c.save();c.clip(curve(blade));
          for(let i=0;i<8;i++)for(let s of [-1,1]){
            const a=5+i*9+(s>0?2:0),q=1-.08*i;
            start(a,sin(a/31)*1.15);c.bezierCurveTo(a+8*q,s*4,a+18*q,s*15,a+24*q,s*12.5);stroke('#d6db8299',.69*q);
            if(fine)for(let k=0;k<5;k++){
              const x=a+4*q+k*3.35*q,y=s*(1.47+2*k);
              start(x,y);c.quadraticCurveTo(x+3,y+2.8*s,x+10*q,y+1.9*s);stroke('#c6cd794c',.21);
              start(x+1,y+s*.6);c.quadraticCurveTo(x-2.5,y+s*1.8,x-2.6,y+3.9*s);stroke('#cac77545',.18);
            }
          }
          if(fine)for(let k=0;k<133;k++){
            const X=2+88*noise(k+40),Y=32*noise(k+11)-16;
            dot(X,Y,.13+noise(k)*.21,.18,k%3?'#192b1557':'#f8ffb439',.43);
          }
          path('M1 -.26 Q40 2.3 89 -.25',null,'#f2eda6c7',.45);
          if(z<0)path(blade,grad(20,0,85,0,'#26301391','#38512e0d'));
          else path('M3 0 Q22 -22 64 -11',null,'#fffbac91',1.13);
          path('M21 1 Q54 12 91 0 Q48 15 21 1','#cfd08145');
          c.restore();
        },w*(C-.13*z*S),w*(.9+.16*z+.14*cos(roll*3)));
      }
      function tepal(x,y,a,w,shade,z){
        const yawOffset=-S*z*16;
        place(x,y,a+wind*.32,()=>{
          // A tepal stays attached to its receptacle as its tip shifts in depth.
          c.transform(1,0,-yawOffset/68,1,0,0);
          const d='M0 0 C-6 -21 -30 -46 -13 -63 C-6 -71 6 -71 13 -64 C32 -45 11 -19 0 0Z';
          path(d,grad(-18,-43,20,-42,shade?'#b9a296':'#f7d4bd','#fffde8','#fff9dc','#e1c2ad'),'#d4bb90',.87);
          c.save();c.clip(curve(d));
          for(let i=-4;i<5;i++){
            start(0,0);c.quadraticCurveTo(i*4,-28,i*2.9,-68);stroke('#cd8a7d36',.69);
            if(fine)for(let j=0;j<3;j++){
              const f=19+j*13+4*noise(j+i),q=i*(f/68)*(6-3*f/68);
              start(q,-f);c.quadraticCurveTo(q+i,-f-3.55,q+2*i+.46*j,-f-15);
              stroke('#ab685045',.23);
            }
          }
          path(d,grad(0,-66,0,0,'#fffff600','#ffffe819','#dc978b56','#bc686294'));
          path('M-14 -61 C-26 -42 -5 -20 -3 -5 Q-20 -43 -14 -61','#fffff9d0');
          path('M13 -62 C29 -41 12 -28 6 -17 Q29 -36 16 -57','#c68d7a64');
          if(z<0)path(d,grad(0,-58,7,-10,'#7d434514','#ba735666'));
          c.restore();
        },w*(1+.08*z),1-.08*S*z+.018*sin(t*1.45+a+seed));
      }
      leaf(4,32,-.15,1.04,-1);
      leaf(1,41,3.38,1.07,-.36);
      path('M-4 76 Q7 47 0 4 Q14 23 4 76Z',grad(-2,62,10,62,'#4a3720','#81763e','#3f4321'),'#524623',.75);
      leaf(5,58,2.99,.79,.9);
      place(0,4,wind,()=>{
        c.scale(.5+.5*C,1);
        tepal(0,0,-.35,1.13,true,-1);tepal(0,0,.33,1.08,true,-.84);
        tepal(0,0,1.15,1.19,true,-.39);tepal(0,0,-1.15,1.17,true,-.48);
        tepal(-1,0,-.72,1,false,.24);tepal(1,0,.75,1,false,.19);
        // Separate carpels and a lower ring of paired pollen sacs. Project
        // the rows around the cone so that the shaded edge turns with it.
        dot(0,-21,9.4,21,grad(-9,-22,11,-22,'#8b8132','#d0bb58','#6a541c'));
        const pollen=fine?null:grad(-16,0,16,0,'#d2852d','#ffdc63','#c3711c');
        for(let j=0;j<7;j++)for(let i=-2;i<=2;i++){
          const r=9-.1*j*j,arc=i*.61+(j%2-.5)*.26-S*.28;
          const y=-18-j*3.4+1.3*cos(arc),x=r*sin(arc);
          if(!fine){dot(x,y,2.06,3.14,i<1?'#cad36a':'#928c32',.26*arc);continue}
          place(x,y,.27*arc,()=>{
            const d='M-.33 3.6 Q-4 .36 -1.06 -2.06 L-.26 -4.1 Q.26 -2.6 1.3 -1.8 Q3.25 .65 -.33 3.6Z';
            path(d,grad(-2.25,0,2.1,.53,'#78802b','#dfeb7e','#b2b33d','#6c651c'),'#6859219e',.22);
            path('M.1 2.5 Q.85 .33 .03 -2.4 L-.12 -4.2',null,'#69541d98',.29);
            path('M-.14 -2.6 Q-.07 -5 -.66 -4.76',null,'#fce69b',.61);
          },(.88+.25*cos(arc))*(1-.054*j),1);
        }
        for(let j=0;j<3;j++)for(let i=-7;i<=7;i++){
          const x=i*(2.47-j*.19)-S*j*1.2,y=-14+j*3+.8*sin(i*2.9)+2.6*cos(i*.39);
          if(!fine){dot(x,y,1.4,5.21,pollen,i*.11-.08*S);continue}
          place(x,y,i*.11-.08*S,()=>{
            dot(0,2,.96,5.75,'#c27e27');
            dot(0,-.31,1.48,5.31,'#995021');
            for(let s of [-1,1]){
              dot(.635*s,-.59,.79,4.69,grad(-1.6,0,1.41,0,'#c3711c','#ffdc63','#ec9127','#af5621'),s*.02);
              if(fine)for(let k=0;k<8;k++)dot(s*(.63+.22*noise(i*3+k)),-4.19+k*.92,.21,.24,k%3?'#ffef8e':'#ffe9ae');
            }
            path('M0 -4.8 Q-.25 -.81 0 3.2',null,'#833d11ac',.19);
          },.97,1-.08*j);
        }
        place(0,0,0,()=>{tepal(0,0,2,1.1,false,.66);tepal(0,0,-2,1.12,false,.71);tepal(0,0,3.16,1.43,false,1)},1,.42);
      });
    }
    if(id==='deer')deer();
    else if(id==='swallow')swallow();
    else if(id==='cooksonia')cooksonia();
    else if(id==='flower')flower();
    c.restore();
  };
})();
