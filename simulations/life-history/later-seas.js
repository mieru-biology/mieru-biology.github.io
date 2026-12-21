// Jurassic and Eocene seas. The soft parts, pigmentation and swimming strokes
// are reconstructions. Only rigid parts are cached. Time is in seconds.
(() => {
  'use strict';
  const {sin,cos,PI,abs}=Math, tau=2*PI, ink='#0d2831b8', rim='#ecfffbb3';
  const cache=new Map(), outlines=new Map();
  function shape(s){
    if(typeof s!=='string')return s;
    if(!outlines.has(s))outlines.set(s,new Path2D(s));
    return outlines.get(s);
  }
  // Coordinates of the moving landmarks, shared with the close-up camera.
  function cetaceanPose(small,t,pose){
    const turn=sin(.7*(pose.yaw||0)),effort=pose.effort||0;
    const phase=t*(small?3.96:2.78)+(pose.seed||0);
    // Swim with a travelling wave in the elongated trunk of Basilosaurus.
    // Dorudon's oscillation is concentrated further aft. The wave and its
    // derivative are shared by the outline, flukes and paired appendages.
    const y=x=>{
      const u=(93-x)/182;
      if(small){
        const tail=Math.max(0,(22-x)/110);
        return (11.2+4.1*effort)*tail*tail*sin(phase+.019*x)+1.45*u*sin(phase+.03*x);
      }
      return (11.5+4.2*effort)*u*u*(sin(phase+.057*x)+.047*sin(2*phase+.114*x));
    };
    const slope=x=>Math.atan(.5*(y(x+1)-y(x-1)));
    const arm=(small?33:49)-turn*(small?12:9), hip=(small?-30:-33)-turn*4;
    const armAngle=.145*sin(phase*.51)-.04+.075*turn+slope(arm)*.46;
    const armSize=(small?1.22:.85)*(1+turn*.14);
    const hipAngle=slope(hip)+.067*sin(phase-.45);
    const hipY=y(hip)+(small?8.5:4.7);
    const gape=(pose.detail===1&&!small?.175:.006)+.02*(1+sin(t*1.9))+
      (pose.detail===1&&!small?.115:.28)*(pose.action||0);
    return {phase,y,slope,turn,arm,armSize,armAngle,hip,hipAngle,hipY,gape};
  }
  window.paintLaterSea=function paintLaterSea(c,id,t=0,variant,pose={}){
    const yaw=pose.yaw||0, turn=sin(yaw*.7), speed=pose.effort||0;
    const q=pose.seed||0, action=pose.action||0;
    const close=pose.i===undefined&&Math.abs(c.getTransform().a)>1;
    let seed=21473;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const tint=(g,colors)=>{colors.forEach((z,i)=>g.addColorStop(i/(colors.length-1),z));return g};
    const V=(a,b,...cols)=>tint(c.createLinearGradient(0,a,0,b),cols);
    const R=(x,y,r,...cols)=>tint(c.createRadialGradient(x,y,0,x,y,r),cols);
    function at(x,y,a,w,h,paint){
      c.save();c.translate(x,y);c.rotate(a);c.scale(w,h);paint();c.restore();
    }
    function P(s,fill,line,w=.55){
      const p=shape(s);
      if(fill){c.fillStyle=fill;c.fill(p)}
      if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke(p)}
    }
    function E(x,y,a,b,color,rot=0){
      c.beginPath();c.ellipse(x,y,a,b,rot,0,tau);c.fillStyle=color;c.fill();
    }
    function crop(d,draw){c.save();c.clip(shape(d));draw();c.restore()}
    function grain(x,y,w,h,n,r=.35){
      for(let i=0;i<n;i++){
        const a=r*(.2+rand());
        E(x+rand()*w,y+rand()*h,a,a*(.3+rand()*.6),i%3?'#00071732':'#fffbd05a',rand()*PI);
      }
    }
    function stamp(key,x,y,w,h,paint){
      const marine=id==='ammonite'||id==='ichthyosaur'||id==='ganoid';
      const d=marine&&close?(key==='hood'||key==='fore'||key==='tail'?10:7):4;
      const name=id+key+(marine&&close?':detail':'');
      let v=cache.get(name);
      if(!v){
        v=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(w*d,h*d):document.createElement('canvas');
        v.width=w*d;v.height=h*d;
        const prev=c;
        c=v.getContext('2d');c.scale(d,d);c.translate(-x,-y);c.lineCap=c.lineJoin='round';
        paint();c=prev;cache.set(name,v);
      }
      c.drawImage(v,x,y,w,h);
    }
    function eye(x,y,r,hue){
      at(x,y,0,r,r,()=>{
        E(0,0,1.4,1.31,R(0,0,1.42,'#030e15','#10242ba8','#0e1f2600'));
        E(0,.03,1.05,1.02,V(-1,1,'#071323','#304445','#f8ebbd'));
        E(0,0,.96,.94,R(.08,-.38,1.3,'#0b1d24',hue,'#392718'));
        for(let k=0;k<34;k++){
          const a=k*tau/34;
          E(.76*cos(a),.76*sin(a),.13,.025,k%2?'#1c142e85':'#ffe7a383',a);
        }
        E(.045,0,.63,.65,'#050d1a');
        E(0,-.28,.79,.46,V(-.8,.2,'#bdebf593','#698bec00'),-.11);
        E(-.36,-.42,.18,.12,'#f0ffff');E(-.12,-.51,.07,.05,'#ffffffc0');
      });
    }

    // The shell face turns past a rounded rim. Ribs follow the increasing
    // radius of each successive whorl and converge towards the umbilicus.
    function ammonite(){
      const beat=2.7*t+q;
      at(-27,0,.035*sin(beat),1,1,()=>{
        const side=turn*18;
        // The same logarithmic spiral describes the outer silhouette, inner
        // contact with the previous turn, and each rib of the flanks.
        function sculpt(rimOnly){
          const contour=new Path2D(),swell=.111;
          for(let j=0;j<=300;j++){
            const b=j*tau/300,r=79*Math.exp(-b*swell),a=.31-b;
            contour.lineTo(r*cos(a),r*sin(a));
          }
          contour.closePath();
          P(contour,V(-64,51,'#ffe9c5','#c98043','#884125','#3b1920'),ink,.64);
          if(rimOnly){
            crop(contour,()=>{
              for(let i=0;i<48;i++){
                const b=i*tau/48,r=79*Math.exp(-b*swell),a=.31-b;
                at(0,0,a,1,1,()=>{
                  P('M39 0Q65 0 82 -2',null,'#45182280',2.4);
                  P('M39 -1Q65 -1 82 -3',null,'#ffdead99',1.05);
                })
              }
            });
            return;
          }
          crop(contour,()=>{
            const num=47;
            for(let j=num*5;j>=0;j--){
              const b=tau*(j+.075*sin(j*1.37))/num;
              const k=Math.exp(-b*swell);
              at(0,0,.31-b,k,k,()=>{
                const rib='M37.6 -4 Q48 -2 56 -4 Q68 -7.4 78.8 -6 Q80.9 -.8 79.4 5 Q70 3 58 6 Q47 7 37.6 3Z';
                const g=tint(c.createLinearGradient(48,-5,49,5.7),['#442125','#8b452d','#e4ad66','#ffe4ad','#bf7740','#6a3026','#461d1d']);
                P(rib,g,'#562921b0',.44);
                P('M39 -1 Q48 2 56 .7 Q69 -3 79 -2',null,j%4?'#fff8ca9e':'#fff7d0',.83);
                P('M39 1 Q47 4 57 2.3 Q70 -.9 79 .3',null,'#71220d60',.43);
                P('M50 5Q59 4.5 64 5Q73 5 79 7',null,'#53262096',.69);
                if(j%4===2)P('M41 -3Q61 2 79 -5L79 1Q60 6 41 1Z','#77292370');
                if(j%2)E(65,-1.54,3.5,1.46,V(-3,-.1,'#ffecb5','#ca8344','#6e3622'),-.16);
                P('M39 -3L40 4 M41 -3L42 4',null,'#3312266b',1);
              });
            }
            // An umbilical shadow winds under each successive turn. External
            // ribs are independent of the internal septa of the phragmocone.
            for(let j=0;j<5;j++){
              const seam=new Path2D();
              for(let i=0;i<=170;i++){
                const b=tau*(j+i/170),r=39.4*Math.exp(-b*swell);
                seam.lineTo(r*cos(.31-b),r*sin(.31-b));
              }
              const k=Math.exp(-j*tau*swell);
              P(seam,null,'#31141e4d',4*k);P(seam,null,'#31141e8a',1.64*k);
            }
            E(0,0,2.8,2.7,R(-1,-1,3.9,'#311923','#994c2a','#e9a660'));
            grain(-66,-68,146,120,4500,.52);
            E(0,0,84,84,R(-13,-44,104,'#ffffdba0','#ffcc8809','#6b2b1866','#190d2994'));
            E(1,0,26,24,R(1,0,26,'#3713168f','#80292162','#75321300'));
          });
          P(contour,null,'#ffdc9f93',.84);
        }
        at(-7-side*.65,8,0,1,1.09,()=>stamp('edge',-64,-68,144,122,()=>sculpt(true)));
        at(-7+side*.44,8,0,1,1.09,()=>stamp('shell',-64,-68,144,122,()=>sculpt(false)));
        at(51+side*.24,27,.36,1.12+turn*.33,1,()=>{
          E(0,0,17,24,V(-23,23,'#fff4cd','#bd6a39','#fae6b6','#743326'));
          E(2,1,14.4,21,V(-21,20,'#421e1e','#2c101c','#9c5936'));
          P('M-15 -9Q-19 11 -4 22 M-12 -12 Q-18 6 -6 19',null,'#652e2cc2',.78);
          P('M-12 -17Q-3 -30 9 -19',null,'#fff3bfde',1.2);
        });
      });
      at(41+turn*4,27+1.4*sin(beat),-.07,1,1,()=>{
        for(let i=0;i<10;i++){
          const k=(i-4.5)/4.5,b=beat+i*1.38, l=48+9*cos(i*4)-9*abs(k);
          const y=k*10,dy=26*k+8*sin(b),x=l+6*sin(b+.4);
          const p=new Path2D();
          p.moveTo(5,y-3);p.bezierCurveTo(23,y-3,30,dy+8*cos(b)-3,x,dy);
          p.bezierCurveTo(30,dy+8*cos(b)+1,23,y+3,5,y+3);p.closePath();
          P(p,tint(c.createLinearGradient(0,y-3,0,y+3),i%2?
            ['#f4b674','#c37549','#703329']:['#b25f39','#90432f','#511d25']),'#582631',.55);
          const edge=new Path2D();edge.moveTo(8,y-1.3);edge.bezierCurveTo(23,y-1.1,30,dy+8*cos(b)-1,x,dy);
          P(edge,null,'#ffe0a8ae',.72);
          // Flecked skin along the arms. The number of arms and mantle
          // outline are illustrative, without speculative rows of suckers.
          for(let j=0;j<9;j++){
            const f=.195+j*.075,g=1-f;
            const X=5*g**3+69*f*g*g+90*f*f*g+x*f**3;
            const Y=y*(g**3+3*f*g*g)+(dy+8*cos(b)-1)*3*f*f*g+dy*f**3;
            E(X,Y-.75*g,.6*g+.08,.33*g+.09,j%2?'#652b23c7':'#ffcc77d9');
          }
        }
        stamp('hood',-21,-22,48,44,()=>{
          const hood='M-18 -15 Q-3 -23 13 -13 Q23 -8 23 0 Q22 13 5 14 L-9 18 Q-22 11 -18 -15Z';
          P(hood,V(-19,17,'#ffefbd','#cb764b','#a55738','#dc9966','#884332'),ink);
          crop(hood,()=>{
            grain(-16,-18,36,35,410,.52);
            for(let i=0;i<45;i++)E(-15+rand()*39,-15+rand()*15,rand()*1.6,.76,'#f0bf89a3',.54);
          });
          P('M-9 8 Q-3 10 13 8 Q8 15 -7 14Z',V(8,14,'#e4a371','#73412c'),ink,.36);
          E(-2,11,3,1.6,'#653626',-.17);
          P('M-9 8Q-3 14 10 10 M-13 4Q-8 8 -4 7 M-15 -2 Q-12 4 -7 4',null,'#6c302bd2',.52);
          P('M-13 2 Q-11 5 -6 5 M-9 10Q-2 15 7 11',null,'#ffe5aa94',.48);
          P('M-6 -9 Q7 -15 14 -4 Q11 -9 -6 -9',V(-11,-5,'#7d311e','#dca263'));
          P('M-9 -6 Q-13 4 -10 11',null,'#632f28bd',.63);
          P('M-8 -6 Q-12 4 -9 11',null,'#ffdc9d99',.56);
          eye(6,-2,5.1,'#ecb954');
        });
      });
    }

    function paddle(x,y,a,k,near){
      const whale=id!=='ichthyosaur';
      at(x-turn*(near?1:-1)*10,y,a,k*(1+turn*(near?.25:-.35)),k*(near?1:.77),()=>{
        stamp(near?'fore':'far',-33,-3,39,34,()=>{
          const d=whale?'M4 0 Q2 12 -9 18 Q-20 24 -29 25 Q-26 19 -16 13 Q-6 -2 4 0Z':
            'M4 1 C5 9 -10 26 -28 28 C-23 23 -15 12 -12 6 Q-5 -3 4 1Z';
          P(d,near?V(-2,28,'#599099','#285469','#173748','#3c6169'):'#193541',ink,.49);
          if(near){
            crop(d,()=>grain(-30,0,35,28,195,.44));
            if(!whale)crop(d,()=>{
              P('M-13 3 Q-4 -.2 5 2 Q1 13 -20 22 Q-5 8 -13 3Z',V(0,19,'#a9d7cb83','#47859187','#153a56de'));
              P('M-28 28Q-17 18 -13 7Q-11 10 -8 10Z',V(9,25,'#113447a7','#abcfc574'));
              P('M-4 5 Q-9 16 -24 25 M-3 6 Q-7 14 -12 17',null,'#a2d2c258',.35);
              for(let i=0;i<34;i++){
                const x=-24+rand()*24;
                E(x,3-.77*x+5*sin(i*7.6),.68+rand()*.8,.38*rand()+.18,i%4?'#10283b7a':'#d8e5bb85',-.7)
              }
            });
            P('M2 4 Q0 13 -21 24',null,'#aed7d685',.74);
            P('M-12 11 Q-5 .3 2 1',null,'#96cbcb70',.73);
          }
        });
      });
    }
    // The pointed anterior teeth and the denticulate cheek teeth have
    // different crowns. The lips occlude their tips as the jaw rotates.
    function cetaceanJaw(x,y,length,depth,gape){
      at(x,y,0,length/40,depth,()=>{
        const aperture=new Path2D();
        aperture.moveTo(-2,-.32);aperture.lineTo(40,-.97);
        aperture.lineTo(39*cos(gape),39*sin(gape)+.3);
        aperture.lineTo(-2,1.06);aperture.closePath();
        // A continuous labial fold recedes toward the hinge on opening.
        const tip=39*cos(gape),chin=39*sin(gape)+.3;
        const corner=41-35*Math.min(1,3.6*gape);
        const inside=new Path2D();
        inside.moveTo(-2,-.32);inside.lineTo(40,-.97);
        inside.bezierCurveTo(corner,-.33,corner,corner*sin(gape)+.12,tip,chin);
        inside.lineTo(-2,1.06);inside.closePath();
        P(inside,V(-1,8,'#472626','#2d1c28','#6f3939','#a76c59'));
        crop(inside,()=>{
          if(gape>.09){
            const tongue=new Path2D();
            tongue.moveTo(2,.25);tongue.quadraticCurveTo(16,gape*9,34,gape*32);
            tongue.lineTo(30,gape*36);tongue.lineTo(0,1);
            P(tongue,V(0,7,'#643136','#b5584d','#743938'));
          }
          P('M0 -.28Q16 .02 40 -.96',null,'#c38c7a92',.76);
        });
        if(gape>.04)crop(aperture,()=>{
          c.globalAlpha*=Math.min(1,(gape-.04)*19);
          // Upper and lower tooth series on the side facing the observer.
          for(const lower of [true,false]){
            at(0,lower?.38:-.3,lower?gape:0,1,lower?-1:1,()=>{
              const positions=lower?[1.9,4.3,7,10.2,13.8,18,22.1,26.7,31,35.2,38]:
                [3.35,5.83,8.8,12.3,16.1,20.4,24.2,29.1,33.1,37];
              for(const [j,pos] of positions.entries()){
                const cheek=pos<19,canine=pos>23&&pos<28;
                const h=cheek?1.05+.076*pos:canine?3.16:1.88+.38*sin(j);
                const half=cheek?.83+.044*pos:.85+.19*cos(j);
                at(pos,lower?0:-.018*pos,0,half,h,()=>{
                  const crown=cheek?'M-1 -.14 Q-1 .1 -.91 .32 L-.67 .24 L-.63 .55 L-.44 .49 L-.33 .7 L-.2 .63 L-.03 1 Q.19 .95 .31 .57 L.42 .65 L.6 .41 L.71 .5 L.84 .24 L.97 .27 L1 -.14Z':
                    'M-.94 -.15 Q-.66 .26 -1 1 Q.39 .83 .91 -.11Z';
                  P(crown,tint(c.createLinearGradient(-.9,0,1,0),['#856042','#ffda98','#fff4cb','#d5af76']),'#5d3628',.08);
                  if(close){
                    P(cheek?'M.01 .13L.04 .72 M-.43 .14L-.42 .38':'M.08 .07Q-.06 .54 -.68 .79',null,'#fffdeb',.11);
                    P('M-.66 .02Q0 .11 .78 .02',null,'#a8694d94',.13);
                    P(cheek?'M-.22 .13L-.2 .52 M.35 .09L.33 .35':'M-.3 .12 Q-.28 .37 -.65 .66',null,'#9f643781',.072);
                  }
                });
              }
            });
          }
        });
        const lip=Math.max(0,1-gape*10);
        c.save();c.globalAlpha*=lip;
        P('M-2 -.55Q19 .06 39 -.94L39 -.14Q30 2 1 1.6Z',V(-.8,1.55,'#34555b','#193442','#1b2630'));
        c.restore();
        P('M-2 -.25Q17 -.14 39.9 -.97',null,'#231e27db',.34);
        P('M-.5 -.57Q13 -.4 39.6 -1.26',null,'#dddbb6ad',.2);
        at(0,0,gape,1,1,()=>{
          const mandible='M-5 -.15 Q12 1.2 40 -.12 Q40.58 1.2 38.3 1.86 Q14 4.87 -3.7 4.29 Q-7 3.12 -5 -.15Z';
          P(mandible,V(0,4.6,'#553632','#ba8463','#dec79e','#ede3bf','#7b958b'),ink,.33);
          P('M-4 .43 Q11 1.25 39 .19',null,'#562d26',.33);
          P('M-4 1.24 Q5 2.45 32 1.18',null,'#ffebc47d',.4);
          P('M-4 3.3 Q5 5.05 37 1.84 Q17 3.79 -4 3.3', '#60858263');
          P('M-3.4 3.48 Q10 4.85 33 2.21',null,'#fff6cf8a',.17);
          if(close){
            crop(mandible,()=>grain(-4,.75,43,3.25,107,.16));
            for(let i=0;i<13;i++)E(13+i*2,1.71+.24*sin(i*6.71)-i*.06,.24,.15,'#463c35a1');
          }
        });
      });
    }
    function snout(){
      // The lower jaw turns about its joint. Tooth tips disappear behind
      // the opposing lip during closure, without changing the crown widths.
      const gape=.31*action+.018+.016*sin(t*2.3+q);
      const gap=new Path2D();
      gap.moveTo(-5,.2);gap.quadraticCurveTo(7,-.55,40,-.96);
      gap.lineTo(39*cos(gape),39*sin(gape));gap.lineTo(0,2);gap.closePath();
      const throat=new Path2D();
      throat.moveTo(-4,.13);throat.lineTo(22,-.39);
      throat.quadraticCurveTo(10,6*gape,19*cos(gape),19*sin(gape)+.2);
      throat.lineTo(-3,1.7);throat.closePath();
      P(throat,V(-1,7,'#210e17','#672332','#9f4851','#291521'));
      P('M1 -.21 Q22 -.62 39 -.84',null,'#6c3935',.55);
      if(gape>.033)crop(gap,()=>{
        for(const side of [1,-1]){
          at(0,side>0?-.02:-.48,side===1?0:gape,1,side,()=>{
            for(let j=0;j<17;j++){
              const x=4+2.12*j+(side===1?.95:0);
              const h=1.9+.28*cos(j*21)-.51*(j/17)**3;
              at(x,side>0?-.018*x:0,-.14+.115*cos(j*3),.94,h,()=>{
                P('M-.75 -.3 Q-.85 .3 -.4 1 Q.53 .59 .72 -.3Z',
                  tint(c.createLinearGradient(-.68,0,.68,0),['#6f4739','#e3b882','#fff7d4','#d1b786']),'#4b2c29',.11);
                P('M.1 -.05 L-.25 .75',null,'#fff9cfa6',.11);
              });
            }
          });
        }
      });
      at(0,0,gape,1,1,()=>{
        const d='M-5 0 Q8 1.2 40 -.2 Q42 1 39 2 Q10 7 -4 4 Q-8 2 -5 0Z';
        P(d,V(-1,4,'#3d3a33','#a68867','#e2d7b5','#faefd0','#9cb6ae'),ink,.36);
        P('M-2 1.5 Q9 2.9 37 .97 M-3 3.3Q7 4 23 3.2',null,'#604e3d8c',.24);
        for(let i=0;i<18;i++)E(2+2*i,2.05+.18*sin(i*6.7)-.028*i,.27,.16,'#393a39a1');
      });
    }
    function fish(ganoid){
      const phase=t*(ganoid?6.2:4.6)+q,swim=(.64+.35*speed)*sin(phase);
      const sweep=swim*turn;
      at(-65,0,.064*swim,.96+.32*sweep-.11*swim*swim,1,()=>{
        stamp('tail',-38,-41,49,85,()=>{
          if(ganoid){
            const d='M7 -8Q-10 -14 -35 -28 Q-31 -11 -24 -2 L-35 26 Q-10 18 7 7Z';
            P(d,V(-26,26,'#66462f','#d7964d','#866636','#dfaa5a','#774329'),ink);
            for(let i=0;i<23;i++){
              const k=(i-11)/11,p=new Path2D();
              p.moveTo(2,k*5);p.lineTo(-24-10*abs(k),k*25-1);
              P(p,null,i%3?'#fff5ba92':'#543224ab',.69);
            }
          }else{
            P('M9 -4 C-6 -9 -11 -26 -31 -35 Q-14 -2 -35 39 Q-13 24 -6 9 L7 4Z',
              V(-35,39,'#193948','#2c5e73','#326b77','#285065','#132e41'),ink);
            P('M-28 -32 Q-11 -22 -5 -9 M-9 10 Q-20 28 -31 35',null,rim,.73);
            P('M-29 33Q-20 13 -15 -6Q-14 9 -29 33Z','#aad6bb48');
            P('M-31 34 Q-18 7 -7 1 L1 0 Q-12 8 -20 23Z',V(0,32,'#2e6474','#4e8994','#2e5663'));
            P('M-5 1Q-17 3 -31 34 M-9 -7Q-24 -18 -28 -30',null,'#c8f3dd5c',.45);
            for(let j=0;j<41;j++){
              const y=sin(j*16)*20;
              E(-14-.27*abs(y)+2.7*cos(j*23),y,.31,.66,j%3?'#0f374581':'#bbdcc578',y*.036);
            }
          }
        });
      });
      if(!ganoid){
        paddle(25,7,-.12+.15*cos(phase*.52),1,false);
        paddle(-33,5,.16,.47,false);
      }
      at(-2,0,.018*sin(phase+.7),1+sweep*.027,1,()=>{
        stamp('trunk',-75,-48,181,92,()=>{
          if(ganoid){
            const dr='M-4 -19Q-6 -39 -20 -47Q-36 -44 -56 -23L-54 -9Z';
            P(dr,V(-46,-17,'#a97543','#b39652','#594931'),ink);
            crop(dr,()=>{for(let i=0;i<12;i++){
              const p=new Path2D();p.moveTo(-7-i*3.5,-17);p.lineTo(-20-i*3,-46+i*i*.16);
              P(p,null,'#ffdb8b9e',.73);
            }});
            P('M-29 22Q-46 44 -62 34Q-57 27 -50 10Z',V(12,39,'#685637','#ce8641','#774525'),ink);
            P('M9 29 Q-3 40 -19 42 L-9 29Z','#be7b42',ink);
            const body='M-71 -6C-39 -15 -27 -36 12 -36 C49 -36 67 -19 93 -7 L102 -2 L97 6 Q72 25 46 29 C3 41 -24 31 -50 15 Q-58 9 -71 7Z';
            P(body,V(-36,34,'#a2b291','#324b44','#7b834e','#ad9d5e','#ebcf8d','#f9edbb'),ink,.78);
            crop(body,()=>{
              // The sheared diamond mesh shares vertices with the next
              // row. A small camber follows the curve of the lateral line.
              for(let i=-11;i<11;i++){
                for(let j=-7;j<=7;j++){
                  const u=i*7.2+(j%2)*3.6,v=j*6;
                  const x=u+v*.18,y=v-3+.00094*u*u;
                  at(x,y,0,1,1,()=>{
                    c.transform(1,.00188*u,.18,1,0,0);
                    P('M-3.62 0L0 -6.06L3.62 0L0 6.06Z',V(-6,5,'#fcf2aa7d','#f4fcd81e','#0734322b','#291e1770'),'#152e24c3',.42);
                    P('M-3.17 0L0 -5.35L2.97 -.13',null,rand()>.57?'#ffffdfcd':'#ffe79d98',.47);
                    P('M-2.9 .31L0 5.25L3 .35',null,'#38271b70',.32);
                    P('M-.05 -4.68 L2.51 -.1 L-.7 3.41L-2.76 .2Z',V(-5,4,'#f7eed44a','#1f2f1660','#bedcbd51'));
                    if(j===0){
                      E(.33,-.1,1.15,.48,'#efe791cf');E(.19,-.3,.85,.38,'#1d3125');
                    }
                  });
                }
              }
              for(let j=0;j<6;j++)at(j*20-54,-20+j*.4,-.17,1,1,()=>E(0,0,5,24,V(-22,24,'#08151b98','#162c2380','#18261800')));
              P('M-65 1Q-12 -5 57 .1',null,'#f9f5ae8a',.42);
              P('M53 -31Q23 12 49 32L101 14L108 -11Z',V(-24,29,'#37493c','#888450','#ccb66d','#f6e7ae'),ink);
              P('M54 -24Q33 1 46 25Q63 23 64 -13Z',V(-22,24,'#26382d','#818753','#e1b971','#977046'),'#16291cad',.53);
              P('M54 -21Q37 0 47 23 M59 -16Q50 4 55 19',null,'#ffe8ad94',.71);
              P('M56 -20Q41 3 51 21 M61 -16Q58 1 54 23 M56 22Q65 14 65 3',null,'#654329aa',.62);
              P('M46 25 Q57 21 65 11 Q67 8 64 3 M60 -19 L64 -11',null,'#f7e9a2ab',.78);
              P('M62 -7 Q62 7 83 5 L97 8 Q78 21 61 16 Q70 8 62 -7Z',V(1,18,'#514724','#d6ae65','#ffe8a4'),'#2a3217ae',.49);
              for(let i=0;i<30;i++){
                const x=46+(i%4)*3,y=-11+Math.floor(i/4)*4;
                E(x+sin(.12*y)*2,y+sin(i)*2,1.15,.38,i%3?'#503d25a3':'#ffe28ad6',1.74+.026*y);
              }
              P('M66 2 Q82 1 101 -5 Q97 -10 74 -10Z','#6a5a3852');
              P('M83 5 Q94 4 101 -.5',null,'#351c1c',1.27);
              P('M80 6 Q92 6 99 1Q97 5 85 9',V(1,8,'#774431','#ebbe7d','#fcdf95'),'#553122ab',.41);
              P('M83 .7Q85 -4 94 -4 M83 8 Q90 7 95 5',null,'#fff7ba9b',.54);
              E(86,-6,2,1.21,'#f9de9b99');E(86,-6.34,1.7,.84,'#3f391e');
              grain(-71,-36,175,72,1680,.51);
            });
            P('M61 -6Q69 -24 82 -9Q72 -18 61 -6',V(-19,-7,'#10231c','#3d533b','#9eb671'));
            P('M64 -5Q71 12 83 -1 M66 -1Q73 8 80 -1',null,'#ffdfa499',.8);
            eye(72,-5.7,6.5,'#ffc160');
            P('M-28 -23Q12 -47 53 -24',null,'#e2ffe2a7',.73);
          }else{
            P('M8 -15 Q0 -36 -25 -44 Q-17 -29 -28 -11Z',V(-44,-13,'#1b3f53','#337289','#173447'),ink);
            P('M-23 -43 Q-6 -37 3 -23',null,rim,.9);
            const d='M-71 -4 C-41 -7 -17 -27 25 -23 Q45 -23 63 -9 L99 -3 Q104 -2 101 0 L59 2 Q37 29 0 21 C-28 15 -48 6 -71 5Z';
            P(d,V(-24,23,'#729894','#183b51','#1d5065','#327589','#83bcb7','#e1e9cd','#9ab7ab'),ink,.78);
            crop(d,()=>{
              P('M-68 2 Q-26 -1 4 10 Q21 16 50 3 Q62 -6 105 2 L100 31 L-70 31Z',V(-2,23,'#c7cabb','#eef4d9','#a8bdb1'));
              P('M-64 -1Q-21 -15 23 -17Q-4 -16 -35 -1Z','#6eb5bb55');
              for(let i=0;i<250;i++){
                const x=-60+120*rand(), y=-(.7+sin(x*.088)*.22)*rand()*21;
                E(x,y,.4+rand()*1.93,.24+rand()*.82,i%4?'#0e223749':'#b6ddc868',-.25);
              }
              grain(-67,-25,131,45,1160,.45);
              E(41,-5,13.2,12.2,R(42,-6,14,'#172731','#0c253a92','#28496200'));
              P('M20 -12 Q36 -23 51 -13 Q57 -10 65 -8 Q54 -6 49 -11 Q37 -18 20 -12Z',V(-19,-9,'#a1ccb8','#4f98a1','#19485b'));
              P('M16 -9 Q31 -8 34 -14 M31 -3 Q33 9 49 4 M49 3 Q53 -5 64 -4',null,'#133243a8',.59);
              P('M26 -11 Q39 -22 51 -12 M30 -5 Q33 8 48 5 M52 -3 Q76 -3.4 96 -1.1',null,'#abe1d7ac',.66);
              P('M49 2 Q64 -4 98 -1 Q70 -.2 49 2Z',V(-3,2,'#616956','#e2d7ac','#766456'));
              for(let j=0;j<22;j++)E(54+1.98*j,-.09-1.43*sin(j*.135),.33,.2,'#26393cb2');
              P('M6 17 Q12 7 28 8 Q32 12 29 16 Q18 12 6 17Z',V(8,17,'#38596577','#6e9ea777','#bad4c591'));
              P('M25 8 Q14 8 6 15 M21 7 Q13 8 9 10',null,'#295263aa',.5);
              P('M18 -18Q29 -20 38 -17 M54 -8 Q63 -6 87 -4',null,'#dcffff96',.96);
              P('M29 7 Q42 4 54 1L102 0',null,'#131f2a',1);
              E(58,-6.4,3.3,1.26,'#112c37',.18);
              P('M55 -7Q58 -9 62 -6',null,'#bce3d59e',.71);
            });
            P('M-39 -11Q-1 -26 29 -22',null,rim,.89);
            eye(41,-5,8.7,'#d0a35a');
          }
        });
        if(!ganoid)at(59,1.1,0,1.05,1,snout);
        else{
          const flare=.5+.5*cos(phase*.8);
          P('M45 -5 Q38 13 45 25 L47 23 Q42 14 45 -5Z','#152424ba');
          at(45,-5,-.008+.066*flare,1,1,()=>{
            P('M0 0Q-4 14 2 29L5 27Q-2 16 0 0Z',V(0,28,'#40503b','#b49555','#e1b976'),'#524423',.32);
            P('M-.26 6 Q-1.9 18 2 27',null,'#fce6b3b5',.7);
          });
        }
      });
      // Blend the caudal joint over the narrow end of the trunk.
      at(-65,0,.032*swim,1,1,()=>{
        const g=tint(c.createLinearGradient(-10,0,10,0),ganoid?
          ['#82632d00','#907548','#a59557','#95815000']:['#25485900','#2e5d6e','#476e73','#38859900']);
        P('M-12 -.25 Q-7 -4.3 10 -4.4 L10 4 Q-7 4 -12 -.25',g);
        if(!ganoid)P('M-12 .53 Q-6 -1 6 -.53 M-7 -2.3Q-3 -3 7 -3',null,'#abd2c48a',.46);
      });
      if(ganoid){
        at(43-turn*10,10,.25*sin(phase*.64),1+.19*turn,1,()=>{
          P('M2 0Q-4 20 -35 22Q-27 3 2 0Z',V(0,22,'#68452d','#db9649','#6b4333'),ink);
          P('M1 1Q-17 3 -33 20 M-2 5Q-9 16 -26 19',null,'#ffeb9dc9',.63);
          for(let i=0;i<7;i++){
            const path=new Path2D();path.moveTo(0,1);path.quadraticCurveTo(-11,3+i*2,-29+i*1.5,13+i*1.22);
            P(path,null,'#6b4226b3',1.15);P(path,null,'#ffdfa5c7',.45);
          }
        });
      }else{
        paddle(-30,8,.08+.15*sin(phase*.53),.51,true);
        paddle(25,8,.13*sin(phase*.52+.5)-.11*speed,1.19,true);
      }
    }

    function whaleFlipper(x,y,angle,k,near){
      at(x,y,angle,k,k,()=>{
        // A tapered, single web enclosing the hand, broadest at the wrist.
        const d='M5 1 C4 6 1 13 -5 16 Q-14 22 -26 24 C-28 22 -25 19 -22 16 Q-18 11 -12 8 Q-9 1 -5 -2 Q.3 -4 5 1Z';
        if(!near){
          P(d,V(0,24,'#0e2939','#1f3a4d','#375f6c','#244959','#173744'),ink,.28);
          P('M-24 23 Q-7 18 1 9 Q-3 17 -24 23Z','#a3c4b67a');
          P('M-26 22 Q-21 14 -13 10',null,'#799e9e84',.4);
          return;
        }
        P(d,V(-2,25,'#375565','#527988','#386273','#1c3c53','#295269','#628591'),ink,.31);
        crop(d,()=>{
          P('M-12 8 Q-6 -2 4 0 C-6 3 -3 11 -17 16Z',V(0,15,'#cbe4d5a1','#80b8b042','#15334a7f'));
          P('M6 2 C1 13 -7 20 -28 25 Q-12 21 -7 14 Q3 11 6 2Z','#d1dbbe8f');
          P('M-26 22 Q-23 16 -13 11 Q-11 11 -10 9 Q-20 18 -26 22Z','#8cbab5b8');
          P('M-1 6 Q-8 12 -11 16 Q-18 21 -25 23 M-3 5 Q-6 7 -8 11',null,'#afdbcf60',.42);
          // A broad leading edge and a translucent trailing margin.
          P('M-27 23 C-22 16 -16 10 -12 9 Q-7 4 -8 2 C-12 13 -18 13 -27 23','#b0dacf66');
          P('M-26 24 Q-9 17 -4 14 Q1 9 4 3 Q3 16 -26 24Z','#102c417d');
          if(close){
            for(let j=0;j<5;j++){
              at(-7.7+.75*j,8.3+.94*j,.027*j,1,1,()=>{
                P('M0 0 Q-5 2.7 -14 11.2',null,'#acdad223',.78);
                P('M-.6 .63 Q-5 3.47 -14 11.8',null,'#11273524',.43);
              });
            }
            grain(-26,-2,31,27,380,.23);
            for(let i=0;i<8;i++)at(1.38*cos(i),i*.68-.7,.17,1,1,()=>{
              P('M-7 -.5Q-5 .7 .5 -.4',null,'#0e304b52',.18);
              P('M-7 -.23Q-5 .97 .5 -.13',null,'#d8f5dd55',.11);
            });
          }
        });
        P('M-25 20 Q-20 13 -12 9 Q-7 .5 -5 0',null,'#c3e0c627',.83);
        P('M3 8 Q1 15 -18 22',null,'#dcf3d690',.37);
        E(-1,-.87,8.3,6,R(-1,-.87,5.83,'#4d7181','#426674c9','#395f7100'),-.29);
        P('M-8 -.1 Q-6 -4.6 -1 -4.7 Q2 -5.3 5 -1 Q.8 -3.3 -2 -2.3 Q-5 -2.5 -8 -.1','#bbe5d62b');
      });
    }
    // A reduced, jointed hindlimb. The degree of exposure of individual
    // digits and the skin folds are a reconstruction of the soft tissues.
    function hindlimb(x,y,angle,k,near,small){
      at(x,y,angle,k,k,()=>{
        const d='M-2.1 -.8 Q.14 -2.25 1.45 .13 Q2.13 2.55 -.03 3.24 Q-1.43 3.24 -2.42 4.32 L-4.48 5.91 Q-6.52 6.11 -6.74 4.31 L-4.01 2.95 Q-3.26 1.7 -2.31 1.36Z';
        if(!near){
          P(d,V(-1,6,'#152c36','#253d51','#4b6b73','#294053'),ink,.17);
          P('M-1.7 2Q-.25 2.8 .8 1.7 M-6.38 4.81 Q-5 4.6 -3.79 4.01 M-6.01 5.3 Q-5.18 5.17 -3.85 4.46',null,'#a2beb669',.14);
          P('M-6.25 5.33 Q-5.41 5.86 -4.67 5.73',null,'#ecdfb866',.115);
          return;
        }
        P(d,V(-1,6,'#507c80','#bfc3a9','#e0d4ae','#9faaa0','#587674','#233e51'),ink,.17);
        crop(d,()=>{
          P('M.9 .2Q.26 2.31 -1.07 2.03 Q-2.42 1.61 -3.66 4.24',null,'#f7f3d0b0',.44);
          P('M.26 2.64 Q-.55 2.34 -1.3 2.8 M-3.46 3.19Q-3.02 4 -2.5 3.93',null,'#343c435f',.21);
          for(let j=0;j<3;j++){
            at(-3.54,3.61+j*.35,-.53+.12*j,1,1,()=>{
              P('M0 0 Q-1 .24 -3.93 -.16',null,'#102b3dc7',.135);
              P('M0 .13 Q-1 .37 -3.93 -.03',null,'#d0dbc77e',.09);
            });
          }
          if(close){
            P('M-3.68 3.59 Q-2.52 1.81 -1.68 1.64 Q-.98 1.72 -.32 1.36 Q-2.3 1.22 -3.68 3.59','#3c54585e');
            P('M1.18 .38 Q1.84 1.77 .54 2.5 Q-.46 3.07 -1.53 3.23',null,'#f7eecc98',.22);
            P('M-3.8 4.43 Q-3.22 4.74 -2.73 4.55 M-3.33 3.19Q-3.05 3.72 -2.51 3.69',null,'#3b495e63',.089);
            grain(-7,-1,9,8,224,.069);
          }
        });
        E(-.31,-.69,2.55,2.48,R(-.3,-.74,2.47,'#9daea0','#99ad9eef','#809c9700'),.14);
        P('M-2.81 .35 Q-2.11 -2.15 .06 -1.96 Q2.1 -1.71 2.09 .57 Q.68 -1.34 -.5 -1.25 Q-1.64 -1.12 -2.81 .35','#46686b61');
        P('M-2.83 -.24 Q-1.86 -2.49 .01 -2.24 Q1.29 -2.16 1.88 -.85',null,'#e3ebc773',.107);
        if(!small)P('M-6.56 4.28 Q-6.87 4.47 -6.68 4.77 M-6.65 4.95 Q-6.56 5.39 -6.21 5.45 M-6.1 5.57 Q-5.76 5.98 -5.35 5.91',null,'#bbcdba',.17);
      });
    }
    // Dorsoventral travel increases smoothly from the ribcage to the flukes.
    function whale(small){
      const {phase,y,slope,arm,armSize,armAngle,hip,hipAngle,hipY,gape}=cetaceanPose(small,t,pose);
      const h=small?16:11,k=h/11,leg=small?1.23:.91;
      // Keep the roots of the far limbs inside the moving silhouette.
      const farArm=arm+turn*(small?22:16),farHip=hip+turn*8+1.19;
      whaleFlipper(farArm,y(farArm)+3.45,-.3+.17*cos(phase*.55),armSize*.84,false);
      hindlimb(farHip,y(farHip)+(small?8.84:4.95),hipAngle-.16,leg*.89,false,small);
      // Flukes lie across the horizontal plane. Their projected span,
      // overlap and angle of attack change through each up/down stroke.
      const beat=phase-(small?1.59:4.79);
      const pitch=slope(-84)-.18*cos(beat),span=(small?1.17:.91);
      const bank=.22+.092*cos(.56*phase)+.14*turn;
      const blade='M4 -.5 C1 5.9 -7 13 -16.4 16.9 Q-17.8 17.1 -17.1 16 C-13.7 10.3 -10.2 6 -13.27 1.24 Q-12.5 -.26 -9 -.64 Q-2 -1.1 4 -.5Z';
      at(-84,y(-84),pitch,1,1,()=>{
        for(const z of [-1,1]){
          c.save();
          c.transform(1,0,-turn*z*.86,z*span*(bank+.11),0,.31*z);
          P(blade,z<0?V(0,17,'#193848','#507582','#2b4859','#122c3c'):V(0,17,'#284b56','#68919a','#345867','#1c384e'),ink,.36);
          P('M3 -.04 Q.78 6.7 -12.9 15.1 Q-.4 6 .39 1.4Z','#d0f4df67');
          P('M-11.84 2.3 Q-8.78 5.1 -15.99 15.25 Q-6.97 4.95 -11.84 2.3','#14283791');
          P('M-16.35 16.28 Q-12.05 11.77 -10.55 6.19',null,'#d2eddb99',.42);
          P('M-14.02 14.7 Q-3.74 7.5 -.23 2.43',null,'#c7efe440',.54);
          if(close){
            P('M-8.6 1.3 Q-5.46 5.51 -13.19 12.6 M-6.4 1.2 Q-3.1 3 -10.1 9.14',null,'#b3e0da57',.18);
          }
          c.restore();
        }
      });
      const sections=small?
        [[-88,1.4],[-79,3.3],[-66,4.3],[-49,7],[-29,11],[-9,14],[10,16],[29,16.5],[44,14],[54,12.7],[63,11.4]]:
        [[-88,1],[-80,2.4],[-67,3.5],[-51,4.5],[-32,6.6],[-8,8.7],[16,10.4],[36,11.2],[55,10],[67,8.5],[74,8]];
      // Midpoints on the tail prevent the travelling wave from becoming
      // polygonal and preserve its amplitude when a crest crosses the hip.
      const pts=[];
      for(const [i,[x,r]] of sections.entries()){
        if(i&&x<20){
          const [a,b]=sections[i-1],u=(a+x)/2;
          pts.push([u,y(u),(r+b)/2]);
        }
        pts.push([x,y(x),r]);
      }
      const face=pts[pts.length-1][0];
      function cont(path,offset,reverse=false){
        const n=pts.length;
        const pt=i=>pts[reverse?n-i-1:i];
        for(let i=0;i<n-1;i++){
          const [a,b,r]=pt(i),[u,v,s]=pt(i+1);
          path.quadraticCurveTo(a,b+offset*r,(a+u)*.5,(b+v+offset*(r+s))*.5);
        }
        const [x,b,r]=pt(n-1);path.lineTo(x,b+offset*r);
      }
      const body=new Path2D();
      body.moveTo(-88,y(-88)-1);cont(body,-1);
      body.bezierCurveTo(face+7,-7*k,85,-4*k,98,-3.5*k);
      body.quadraticCurveTo(101,-3*k,100,.6*k);
      body.lineTo(face+1,2*k);
      body.quadraticCurveTo(face+1,5*k,face,6*k);
      cont(body,.93,true);body.closePath();
      P(body,V(-h,h,small?'#a2b5bd':'#87a6a1',small?'#394460':'#2f535c',small?'#475872':'#294654',small?'#819696':'#578080','#b7c5b1','#e9dfb9'),ink,.52);
      crop(body,()=>{
        // Follow the bending cross section with curved bands. A vertical
        // screen-space gradient alone would flash from light to dark when
        // the tail passes through the centre of the stroke.
        function band(a,b,color){
          const p=new Path2D();
          p.moveTo(-88,pts[0][1]+a*pts[0][2]);cont(p,a);
          const edge=pts[pts.length-1];
          p.lineTo(edge[0],edge[1]+b*edge[2]);cont(p,b,true);
          p.closePath();P(p,color);
        }
        const fade=(col)=>tint(c.createLinearGradient(-60,0,face-2,0),[col,col.slice(0,7)+'00']);
        band(-1,.99,fade(small?'#425774ff':'#2c505dff'));
        band(-1,-.48,fade('#a4dece30'));
        band(-1,-.66,fade('#d3f7f235'));
        band(-1,-.83,fade('#95e4df67'));
        band(-.52,-.1,fade('#142c3e39'));
        band(-.11,.97,fade('#82afa731'));
        band(.1,.97,fade('#9ab7a961'));
        band(.22,.97,fade('#c6cbb974'));
        band(.36,.97,fade('#f4dfb7ba'));
        band(.69,.97,fade('#74868b72'));
        const belly=new Path2D();belly.moveTo(-88,y(-88)+.35);cont(belly,.36);
        belly.lineTo(102,0);belly.lineTo(100,26);belly.lineTo(-88,26);belly.closePath();
        P(belly,V(0,h,'#cfbc9435','#fce9c88a','#c2bca58a'));
        band(.32,.4,'#dae2ca3f');
        band(.79,.95,'#48647230');
        const ridge=new Path2D();ridge.moveTo(-88,y(-88));cont(ridge,-.83);
        P(ridge,null,'#bdeeeb4d',.85);
        const glint=new Path2D();glint.moveTo(-88,y(-88));cont(glint,-.94);
        P(glint,null,rim,.45);
        for(let i=0;i<(close?335:78);i++){
          const x=-78+rand()*(face+77),f=(x+88)/172;
          const r=h*(.24+.76*sin(f*2.48)),v=y(x)-(rand()-.26)*r*.93;
          E(x,v,.14+rand()*1.13,.095+rand()*.41,i%3?'#c1e2d02d':'#0e25364e',slope(x)-.18);
        }
        const highlight=new Path2D();highlight.moveTo(-88,y(-88)-.69);cont(highlight,-.69);
        P(highlight,null,tint(c.createLinearGradient(-80,0,face,0),['#d8f5e610','#d8f5e65f','#d8f5e600']),.94);
        if(close){
          for(let j=0;j<4;j++){
            const roll=new Path2D();roll.moveTo(-88,y(-88));cont(roll,.26+.045*j);
            P(roll,null,j%2?'#45757531':'#e5f5c729',.2);
          }
          at(hip,hipY,hipAngle,1,1,()=>{
            E(0,0,7.41,5.85,R(0,0,5.84,'#264451a1','#2c585300'),-.12);
            grain(-13,-6,27,10,286,.113);
          });
        }
        at(arm,1,0,k,k,()=>E(.2,3.3,17,13,R(1,4,12,'#0c2937ae','#12273600')));
        at(face,0,0,(100-face)/26,k,()=>{
          P('M-17 -4 Q0 -4 19 -4 Q9 -3 0 .6 Q-7 -1 -17 -4Z','#11253640');
          P('M-6 2.8 Q6 1 26 0',null,'#162b32',.63);
          P('M-3 -7.2 Q6 -4 23 -3',null,'#c2e1d894',.61);
          E(8,-4.8,2.3,.72,'#17323b',.1);
          P('M6 -5 Q7 -6 10 -5',null,'#dcead195',.4);
          if(close){
            grain(-20,-11,47,19,365,.21);
            for(let i=0;i<17;i++){
              const a=13+rand()*12,b=.74-3.45*rand();
              E(a,b,.17,.1,'#183137ad');E(a,b+.12,.16,.06,'#dbedc585');
            }
          }
        });
      });
      // Continue the median ridge over the fluke insertion.
      at(-85,y(-85),slope(-85),1,1,()=>{
        const root='M-10 0 Q-6 -2 -2 -1.61 Q2 -1.67 6 -.2 Q2 2.06 -4 1.54 Q-8 .96 -10 0Z';
        P(root,tint(c.createLinearGradient(-9,0,6,0),['#23485a09','#3a6574','#60898e','#57778200']));
        P('M-7 0 Q-4 -1 3 -.78',null,'#b1dace85',.34);
      });
      cetaceanJaw(face-4,1.55*k,104-face,1.1*k,gape);
      at(face-3-turn*2,-1.85*k,0,k,k,()=>{
        // The orbital rim is embedded in the same volume as the rostrum.
        E(-.23,0,4.96,2.9,R(-.23,0,4.21,'#101b29db','#112e3888','#26434a00'),-.23);
        P('M-6.7 .92 Q-3.24 .45 -2.8 -1.21 Q-.43 -3.36 3 -1.23 Q1.49 -1.41 .5 -.94 Q-2.3 .13 -6.7 .92', '#749ba354');
        P('M-5 .77 Q-2.28 1.43 -.77 1.79 Q1.06 2.14 2.8 .27 M1.34 -1.39 Q3.4 -2.35 6.23 -.93',null,'#aedacf62',.21);
        eye(0,0,1.32,'#daa46a');
        P('M-3 -.1Q-1 -2.8 2 -1',null,'#cae1ce8a',.33);
        P('M-2.1 -.4 Q-.8 -1.82 1.7 -.55 Q-.8 -1.12 -2.1 -.4Z','#172944');
        P('M-2.46 .72 Q-1 2.4 1.89 .96',null,'#15303eac',.22);
      });
      hindlimb(hip,hipY,hipAngle,leg,true,small);
      whaleFlipper(arm,3*k,armAngle,armSize,true);
    }
    c.save();c.lineCap=c.lineJoin='round';
    // Foreshorten the long axis. Depth offsets are applied separately to the
    // flippers, fluke lobes, eyes and shell lip, retaining a readable profile.
    c.transform(cos(.7*yaw),.11*turn,0,1,0,0);
    switch(id){
      case 'ammonite':ammonite();break;
      case 'ichthyosaur':fish(false);break;
      case 'ganoid':fish(true);break;
      case 'basilosaurus':whale(false);break;
      case 'dorudon':whale(true);break;
    }
    c.restore();
  };
  window.paintLaterSea.inspectPoint=(id,t,pose,i)=>{
    const small=id==='dorudon',p=cetaceanPose(small,t,pose),scale=cos(.7*(pose.yaw||0));
    const project=(x,y)=>[x*scale,y+.11*p.turn*x];
    const local=(x,y,a,k,u,v)=>project(x+k*(u*cos(a)-v*sin(a)),y+k*(u*sin(a)+v*cos(a)));
    if(i===2)return local(p.hip,p.hipY,p.hipAngle,small?1.23:.91,-2.5,2.85);
    if(small||i===3)return local(p.arm,small?48/11:3,p.armAngle,p.armSize,-10,11);
    return project(83,.2+14*sin(p.gape));
  };
})();
