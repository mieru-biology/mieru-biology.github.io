/* Late Silurian coastal plants, flowering branch and modern fauna.
   x spans approximately ±100. Ground level y=0 for deer and Cooksonia. */
(() => {
  'use strict';
  const {sin,cos,PI,sqrt,hypot,atan2}=Math, tau=PI*2;
  const cache=new Map();
  function curve(d) {
    if(!cache.has(d))cache.set(d,new Path2D(d));
    return cache.get(d);
  }
  function noise(i){const x=sin(i*16.768+7.82)*7933;return x-Math.floor(x)}
  window.paintExtra=function(c,id,t) {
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
    function deer() {
      const phase=t*tau*.84,bob=sin(phase*2)*1.18,dark='#32201c';
      function legs(hind,far) {
        const x=(hind?-64:21)+(far?6:0),y=(hind?-96:-93)+bob;
        const q=(phase/tau+(far?.5:0)+(hind?.25:0))%1,k=(q-.62)/.38;
        // A 31-unit stance over 62% of each 0.84 Hz cycle gives 42 units/s.
        const swing=k>0?sin(k*PI):0;
        const dx=k<0?15.5-50*q:-15.5*cos(k*PI);
        const foot=x+dx+(hind?-7:1),lift=-12*swing;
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
        place(ankle,lift-9,-swing*.6,()=>{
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
        place(-84,-110,.17*sin(3.4*t),()=>{
          path('M0 0 Q-12 4 -13 22 Q-5 22 1 11 L5 3','#ecdaba','#6b452e',.9);
          path('M1 0 Q-10 3 -12 20 Q-11 12 1 7','#432519');
        });
        dot(-59,-92,16.6,19,rad(-58,-99,23,'#d88d4e94','#7b3e280a'));
        path('M-79 -116 Q-64 -124 -36 -119 Q-21 -115 10 -120',null,'#573728',1.5);
        path('M-54 -74 Q-34 -75 -16 -73 Q10 -66 24 -78 Q10 -61 -25 -69Z','#ffebceac');
        c.save(); c.clip(curve(body));
        for(let j=0;j<5;j++)for(let i=0;i<10;i++) {
          const q=i+j*10;if(noise(q)<.14)continue;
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
      place(22,-110+bob,.028*sin(phase+.6)+.028*sin(t*.81),()=>{
        path('M-15 -8 C9 -9 18 -37 30 -50 L46 -43 Q37 -32 33 -7 C29 12 20 29 6 33 L-3 12Z',grad(12,-25,38,1,'#804425','#a96436','#b77844','#7d482f'));
        path('M40 -39 Q39 -29 32 -4 L29 -10 30 -18 27 -16 31 -35Z','#f9e0bd');
        path('M-4 -5 Q7 4 5 21',null,'#f5b96d60',1.3);
        place(37,-44,.055*sin(t*1.8)+.03*sin(phase),()=>{
          place(4,-7,.43,antler,.93);
          place(5,-5,1.62+.13*cos(t*2.2),ear,.88);
          path('M-13 4 Q-12 -14 4 -13 Q16 -12 19 -5 L33 9 40 12 Q44 17 38 20 L24 19 11 16 Q-5 18 -13 4Z',grad(10,-12,1,21,'#6c3823','#b46d3e','#cc8d5d','#e7c697'),dark,.69);
          path('M10 9 Q21 10 36 14 L39 19 Q14 21 8 13','#f9eed2');
          path('M38 11 Q46 10 41 16 L37 17 34 13Z','#251c18');dot(40,12,1.2,.55,'#d4cfb2');
          path('M21 16 Q33 19 39 17',null,dark,.83);
          path('M1 -3 Q6 -8 15 -4',null,'#f4d49e',1.5);
          dot(8,0,4.5,2.8,'#492417',.38);dot(8,0,2.72,2.56,'#211d15');dot(9,-1,1,.81,'#fffffc');
          path('M7 3 Q10 6 13 3',null,'#f8e6ba',1.2);
          place(-4,-9,-.16,antler);
          place(-5,-4,-.2+.16*sin(2.6*t),ear);
        });
      });
    }
    function swallow() {
      const k=t*5.15*tau, beat=.6+.4*cos(t*2.15);
      function wing(back){
        const u=sin(k+(back?.12:0))*beat;
        const elbowX=back?45:16, elbowY=-12-19*u;
        const wristX=back?35:0,wristY=-15-39*u;
        const tipX=back?5-42*(1-u*u):-55-17*(1-u*u),tipY=-6-81*u;
        const color=back?'#44576b':grad(0,-86,0,74,'#0f253d','#294c69','#1a304b','#a5a6a3','#324151');
        start(10,0);c.quadraticCurveTo(elbowX,elbowY,wristX,wristY);
        c.lineTo(tipX,tipY);c.quadraticCurveTo(wristX-26,wristY*.43,-9,2);c.closePath();form(color);
        for(let i=0;i<9;i++){
          const f=i/9, x=tipX+(wristX-tipX-16)*f,y=tipY+(wristY*.49-tipY)*f;
          const ox=wristX+1-16*f,oy=wristY*(1-.6*f);
          start(ox+6,oy);
          c.quadraticCurveTo(ox-6,oy*.6+y*.4,x,y);
          c.quadraticCurveTo(ox-14,oy*.6+y*.4,ox-6,oy+3);form(color);stroke(back?'#9bb3be50':'#b1ccda70',.64);
        }
        start(30,-3);c.quadraticCurveTo(elbowX,elbowY-3,wristX,wristY);c.lineTo(tipX,tipY);stroke('#6a90a6',.84);
      }
      wing(true);
      place(-14,-3,.12*sin(k*.5),()=>{
        path('M6 -4 Q-37 -10 -84 -26 Q-44 -6 -30 2 Q-53 15 -85 21 Q-63 22 7 5Z','#192337','#284e65',.84);
        for(const s of [-1,1])for(let i=0;i<3;i++)dot(-27-4*i,s*(4+3*i),3.8,1.3,'#efe8d4',s*-.21);
      });
      const body='M-36 -3 Q0 -9 31 -14 Q47 -16 55 -22 Q70 -29 84 -13 L82 -4 Q59 19 23 15 Q7 11 -36 -3Z';
      path(body,grad(0,-24,0,14,'#4b7896','#172942','#202d41','#f4e4c8','#c1b9ab'),'#152439',.9);
      path('M4 6 Q36 -2 50 6 Q61 7 69 4 Q50 20 26 15Z','#fff2d9');
      path('M56 -7 Q75 -3 80 -10 L82 -4 Q71 4 64 1Z','#c35c33');
      path('M74 -18 Q81 -17 84 -11 L75 -13','#d8824e');
      path('M82 -13 L99 -9 81 -7Z','#1c2328');dot(72,-12,3.45,3.3,'#0a141b');dot(73,-13,.97,1,'#f2fcfd');
      wing(false);
    }
    function cooksonia(){
      c.scale(.82,1.16);
      // Leafless axes with dichotomous forks and distal sporangia.
      function axis(x,y,len,angle,width,n,seed) {
        const a=angle+.018*sin(t*1.67+seed*.08);
        const u=x+len*sin(a),v=y-len*cos(a),bx=(x+u)*.5+3.2*sin(seed*3+t),by=(y+v)*.5;
        const draw=(dx,w,col)=>{
          start(x+dx,y);c.quadraticCurveTo(bx+dx,by,u+dx,v);stroke(col,w)
        };
        draw(0,width+1,'#35462e');
        draw(0,width,grad(x,y,u,v,'#575c22','#939638','#afaf4f'));
        draw(-.26*width,.23*width,'#f5ed87a8');
        if(n) {
          for(let s of [-1,1]){
            axis(u,v,len*(.71+.12*noise(seed+s)),a*.52+s*(.34+.147*noise(seed))+.02*sin(t*.82),width*.77,n-1,seed*1.41+s);
          }
        } else {
          place(u,v,a,()=>{
            path('M-1.25 2 Q-6 -5 -6 -8 C-5 -13 5 -13 6 -8 Q5 -4 1.25 2Z',rad(-2,-10,11,'#e2ac49','#a56522','#755624','#687c30'),'#5c431a',.85);
            path('M-5 -8 Q0 -6 5 -8',null,'#704623',.91);
            dot(-2,-9.6,1.85,.68,'#f6e099',-.25);
          },.77+.32*noise(seed));
        }
      }
      for(let j of [-1,1,-2,2,0]){
        const x=j*25, length=j===0?76:45+noise(j)*16;
        axis(x,-2,length,j*.14+.03*sin(j*7),5.7,2,22+j*7);
      }
    }
    function flower(){
      // Stylized magnolia-type blossom, not a reconstruction of a named species.
      function leaf(x,y,r,w) {
        place(x,y,r+.05*sin(t*1.3+x*.3),()=>{
          const blade='M0 0 Q26 -30 79 -5 L92 0 Q53 25 22 15 Q8 11 0 0Z';
          path(blade,grad(31,-18,40,18,'#92a54c','#597833','#2a472a','#365c32'),'#42552f',1);
          path('M0 0 Q40 3 89 0',null,'#cfcd7899',1.25);
          c.save();c.clip(curve(blade));
          for(let i=0;i<7;i++)for(let s of [-1,1]){
            const a=6+i*10;start(a,1);c.quadraticCurveTo(a+19,s*10,a+26,s*18);stroke('#b2bd726e',.84);
          }
          c.restore();
        },w);
      }
      function tepal(x,y,a,w,shade){
        place(x,y,a,()=>{
          const d='M0 0 C-6 -21 -30 -46 -13 -63 C-6 -71 6 -71 13 -64 C32 -45 11 -19 0 0Z';
          path(d,grad(-18,-43,20,-42,shade?'#b9a296':'#f7d4bd','#fffde8','#fff9dc','#e1c2ad'),'#d4bb90',.87);
          c.save();c.clip(curve(d));
          for(let i=-4;i<5;i++){
            start(0,0);c.quadraticCurveTo(i*4,-28,i*2.9,-68);stroke('#cd8a7d36',.69);
          }
          path(d,grad(0,-66,0,0,'#fffff600','#ffffe819','#dc978b56','#bc686294'));
          c.restore();
        },w,1);
      }
      path('M-4 76 Q7 47 0 4 Q14 23 4 76Z',grad(-2,62,10,62,'#4a3720','#81763e','#3f4321'),'#524623',.75);
      leaf(1,41,3.38,1.07);
      leaf(5,58,2.99,.79);
      leaf(4,32,-.15,1.04);
      place(0,4,.046*sin(t*1.3),()=>{
        tepal(0,0,-.35,1.13,true);tepal(0,0,.33,1.08,true);
        tepal(0,0,1.15,1.19,true);tepal(0,0,-1.15,1.17,true);
        tepal(-1,0,-.72,1,false);tepal(1,0,.75,1,false);
        dot(0,-19,10,23,grad(-9,-22,11,-22,'#b2a045','#edce69','#956326'));
        for(let j=0;j<7;j++)for(let i=-2;i<=2;i++){
          const y=-18-j*3.4,x=i*(4-.22*j)+(j%2);
          dot(x,y,2.05,3.13,i<1?'#cad36a':'#928c32',.1*i);
          dot(x-.6,y-1.9,.9,1.22,'#f7eb99');
        }
        for(let j=0;j<3;j++)for(let i=-7;i<=7;i++){
          const x=i*(2.47-j*.19), y=-14+j*3+.8*sin(i*2.9);
          dot(x,y,1.8,5.52,'#b56b26',i*.1);
          dot(x-.4,y-.8,1.45,4.49,i%2?'#f1b23b':'#fac451',i*.1);
        }
        place(0,0,0,()=>{tepal(0,0,2,1.1,false);tepal(0,0,-2,1.12,false);tepal(0,0,3.16,1.43,false)},1,.42);
      });
    }
    if(id==='deer')deer();
    else if(id==='swallow')swallow();
    else if(id==='cooksonia')cooksonia();
    else if(id==='flower')flower();
    c.restore();
  };
})();
