// Devonian waters. Soft parts, pigments, the distal tail and locomotion are
// illustrative. Stiff parts keep their own paint layers as the joints rotate.
(() => {
  'use strict';
  const {sin,cos,PI,abs}=Math, tau=2*PI, ink='#19231dc9', rim='#ecfffbb3';
  const cache=new Map(), outlines=new Map();
  function shape(s){
    if(typeof s!=='string')return s;
    if(!outlines.has(s))outlines.set(s,new Path2D(s));
    return outlines.get(s);
  }
  window.paintDevonian=function paintDevonian(c,id,t=0,variant,pose={}){
    const yaw=pose.yaw||0, turn=sin(yaw*.7), speed=pose.effort||0;
    const q=pose.seed||0, action=pose.action||0;
    let seed=18372;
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
      const name=id+key;
      let v=cache.get(name);
      if(!v){
        v=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(w*4,h*4):document.createElement('canvas');
        v.width=w*4;v.height=h*4;
        const prev=c,prevSeed=seed;
        seed=42843+key.charCodeAt(0);
        c=v.getContext('2d');c.scale(4,4);c.translate(-x,-y);c.lineCap=c.lineJoin='round';
        paint();c=prev;seed=prevSeed;cache.set(name,v);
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

    const L=(d,s,w)=>P(d,null,s,w);
    function wash(x,y,u,v,tint){
      at(x,y,0,u,v,()=>E(0,0,1,1,R(0,0,1,tint,tint.slice(0,7)+'00')));
    }
    function spots(x,y,u,v,n,r,tint){
      for(let i=0;i<n;i++){
        const a=x+rand()*u,b=y+rand()*v,h=(rand()+.21)*r;
        E(a,b,h,h*(.36+.6*rand()),tint,rand()*1.26-.63);
        E(a+h*.85,b-h*.31,h*.61,h*.37,tint,rand()*.77);
      }
    }
    function ridge(d,w=.44){
      c.save();c.translate(0,w*.94);L(d,'#fffaad72',w*.81);c.restore();
      L(d,'#14191691',w);
    }

    // A loosely coiled shell after Early Devonian anetoceratines. The space
    // between neighbouring whorls remains open all the way to the centre.
    const start=1.055,rx=-17,ry=-6,r0=78;
    const lipX=rx+r0*cos(start),lipY=ry+r0*sin(start);
    function shell(edge=false){
      const radius=a=>r0*Math.exp(-a*.112);
      function point(a,k){
        const r=radius(a)*(1+k*.239);
        return [rx+r*cos(a+start),ry+r*sin(a+start)];
      }
      const bands=238,step=.093;
      const pipe=new Path2D();pipe.moveTo(...point(0,-1));
      for(let i=1;i<=bands*2;i++)pipe.lineTo(...point(i*step*.5,-1));
      for(let i=bands*2;i>=0;i--)pipe.lineTo(...point(i*step*.5,1));
      pipe.closePath();
      if(edge){
        P(pipe,V(-78,80,'#fae2a1','#b16938','#77442f','#522b26','#793420'),ink,.59);
        return;
      }
      P(pipe,'#825132',ink,.61);
      crop(pipe,()=>{
        for(let i=bands-1;i>=0;i--){
          const a=i*step,angle=a+start;
          const [x,y]=point(a,0),k=radius(a)/r0;
          at(x,y,angle,k,k,()=>{
            const lit=.5-.5*sin(angle+.35);
            P('M-20 -2L19 -2L20 8L-22 10Z',tint(c.createLinearGradient(-19,0,19,0),[
              '#351f1b',lit>.5?'#98522e':'#d99355','#edc580','#fff6c8','#c88643',lit>.5?'#e9c489':'#7d3929','#51291e'
            ]));
            const broad=i%6===1||i%6===2;
            P('M-21 2Q-13 -1 2 2 T20 0L20 4Q13 8 2 5 T-21 5Z',broad?'#7b241ac9':'#88462378');
            L('M-20 4Q-12 1 1 4 Q14 7 20 3','#58201491',.88);
            L('M-20 5Q-12 2.6 1 5 Q14 8.5 20 4','#fffad691',.88);
            if(i%3===1)L('M-16 2Q-7 0 3 3 T20 1','#fffddb55',.58);
            E(-8,1.4,1.4,1,'#f7f8b4a8');
            E(9,3,2,.95,'#70372a70');
          });
        }
        grain(-98,-80,160,164,2000,.57);
        c.fillStyle=R(-48,-63,131,'#fffbd05e','#fff7db05','#42162165');
        c.fillRect(-110,-90,194,184);
      });
      for(let k of [.84,-.79]){
        const p=new Path2D();p.moveTo(...point(0,k));
        for(let i=1;i<220;i++)p.lineTo(...point(i*step,k));
        L(p,'#fffcc560',.65);
      }
    }
    function feeler(i,phase){
      const a=(i-4.5)/4.5, f=phase+i*1.254, curl=sin(f*.87);
      const span=(46+7*cos(i*4.2)-10*abs(a))*(1-.25*action);
      const bend=a*(20+4*speed+9*action);
      const tipX=span+4*sin(f),tipY=bend+7*curl,baseY=a*9;
      const p=new Path2D(),light=new Path2D();
      const wave=cos(f+.7)*8;
      p.moveTo(0,baseY-2.5);
      p.bezierCurveTo(12,baseY-2.5,span-11,bend-1+wave,tipX,tipY);
      p.bezierCurveTo(span-11,bend+2+wave,12,baseY+3,0,baseY+2.7);
      p.closePath();
      P(p,i%2?'#b4693d':'#95503c','#391c1a',.48);
      light.moveTo(0,baseY-1.5);
      light.bezierCurveTo(12,baseY-1.55,span-11,bend+wave,tipX,tipY);
      L(light,'#ffe6a285',.78);
    }
    function ammonoid(){
      const phase=t*2.58+q, pump=.5+.5*sin(phase), depth=turn*4;
      at(0,0,.032*sin(phase)-.068*action,1,1,()=>{
        // The turning shell reveals its shaded edge, widest at the aperture.
        at(depth*.37,0,0,1,1,()=>stamp('edge',-102,-82,171,165,()=>shell(true)));
        at(-depth,0,0,1,1,()=>stamp('shell',-102,-82,171,165,shell));
        at(lipX,lipY,start-PI/2+.116,1,1,()=>{
          E(1,0,10+turn*6,19.4,V(-19,19,'#995531','#ffefa7','#824222','#f5bc71','#703322'),-.09);
          E(2,0,9+turn*6,16.9,V(-16,16,'#351e1a','#220e18','#7d4e2b'));
          at(4-action*3,0,0,1-.075*pump,1+.041*pump,()=>{
            at(20,0,.1,1,1,()=>{for(let i=0;i<10;i++)feeler(i,phase)});
            stamp('mantle',-11,-18,43,38,()=>{
              const d='M-6 -12 Q-2 -18 11 -14 Q23 -11 27 -3 Q30 3 24 8 Q9 14 -5 11 Q-10 6 -6 -12Z';
              P(d,V(-16,13,'#fae49b','#b7713b','#803e2d','#d78f53','#fae4a3','#723125'),ink);
              crop(d,()=>{
                spots(-8,-14,37,15,72,1.6,'#662b2d81');
                spots(-6,-13,31,17,61,.84,'#ffefaeab');
                grain(-8,-17,38,31,570,.41);
                wash(4,-9,10,6,'#ffe6a863');
              });
              P('M-4 6Q3 8 15 7Q11 13 -2 15Q-5 12 -4 6Z',V(6,15,'#8e442b','#eeae65','#804631'),ink,.5);
              E(11,9,3.7,1.8,'#4c2c23',-.32);
              eye(15,-1.4,4.42,'#e6aa55');
            });
          });
        });
      });
    }

    // Tiktaalik. The pectoral fins pivot at the shoulder and again at the
    // distal joint. Their web of rays has a continuous worn edge, no digits.
    function scales(x,y,w,h){
      for(let j=-6;j<=6;j++){
        const k=j*PI/14;
        for(let x0=x+(j%2)*1.63;x0<x+w;x0+=3.25){
          const y0=y+h*sin(k)+1.12*sin(x0*.063);
          at(x0,y0,-.18*sin(k),1,.29+.71*cos(k),()=>{
            P('M-2.1 -1.34 Q-1 0 -2.12 1.38 L.1 1.84 Q2 .7 2 -.7L.3 -1.87Z',
              rand()<.55?'#0516121e':'#fffcbb12','#1520195e',.21);
            L('M-1.85 -1.19L.26 -1.54 L1.63 -.58',rand()<.42?'#faffe168':'#ffeeaf38',.29);
            if(rand()<.24)L('M-1.4 .28L.26 .02','#2b1f1941',.25);
          });
        }
      }
    }
    function rays(x,y,x0,y0,x1,y1,n){
      for(let i=0;i<n;i++){
        const u=i/(n-1),a=x0+(x1-x0)*u,b=y0+(y1-y0)*u;
        const p=new Path2D();p.moveTo(x,y);
        p.quadraticCurveTo((x+a)*.5-2,(y+b)*.51,a,b);
        c.save();c.translate(.13,.32);L(p,'#fff4ac80',.31);c.restore();
        L(p,i%4?'#2e221a8c':'#12180fa6',.22+rand()*.26);
      }
    }
    function paddle(near){
      stamp(near?'paddle':'darkPaddle',-28,-8,35,21,()=>{
        const d='M5 -3Q-2 -6 -9 -4 C-16 -2 -24 1 -25 6 Q-24 10 -16 10 Q-7 10 1 6 Q6 1 5 -3Z';
        P(d,near?V(-5,10,'#766c36','#b39947','#9d7936','#4d3b20','#292d1c'):'#3c4025',ink,.49);
        crop(d,()=>{
          // In Tiktaalik the fin rays are mostly short, unbranched and
          // unsegmented. Their proximal ends sit along a muscular arc.
          // See Stewart et al. 2020, doi:10.1073/pnas.1915983117.
          P('M5 -4Q-16 -8 -27 7Q-20 13 -5 11Q-14 4 -4 2Z',V(-4,11,'#b29c52','#c8a454','#ab7133','#613f1d'));
          for(let i=0;i<34;i++){
            const a=PI*(.36+i/33*1.22);
            const x=-9+5.5*cos(a),y=2.2+2.8*sin(a);
            const X=-10+19.4*cos(a),Y=3+10.6*sin(a);
            const p=new Path2D();p.moveTo(x,y);
            p.quadraticCurveTo((X+x)/2-1,(y+Y)/2+.28,X,Y);
            L(p,'#33230d9f',.53);
            c.save();c.translate(.14,.23);L(p,'#ffdf859e',.24);c.restore();
          }
          P('M4 -5Q-9 -7 -16 2 Q-14 8 -8 8 Q2 7 6 1Z',V(-5,8,'#5f6628','#a08636','#897236','#484121'));
          ridge('M-6 -2 Q-11 -1 -15 2 Q-14 5 -9 7',.44);
          P('M3 -2 Q-7 -1 -19 5 Q-10 4 1 4Z','#dbb56436');
          spots(-21,-5,24,14,33,.83,'#30271f69');
          grain(-22,-4,25,14,153,.28);
          L('M-24 7 Q-20 12 -7 8','#ecce807b',.42);
          L('M-24 5 Q-23 1 -15 -1.5','#fff3a8ac',.62);
          if(!near)P(d,'#031e25a4');
        });
      });
    }
    function fin(x,y,front,near,phase){
      const depth=near?1:-1;
      const size=(front?1:.84)*(near?1:.89);
      const push=.5+.5*cos(phase+(front?0:PI)+(near?0:PI));
      const reach=.31*push-.12+action*.17-speed*.18;
      const angle=front?reach*.98:reach*.77;
      at(x-depth*turn*12,y,0,size*(1+depth*turn*.14),size*(near?1:.87),()=>{
        const a=angle+(front?.02:.1);
        const px=-10*cos(a)+12*sin(a),py=10*sin(a)+12*cos(a);
        // Plant the distal web while the shoulder rises. The web folds
        // slightly on recovery and spreads during the propulsive stroke.
        const spread=.71+.22*push+.085*action;
        at(px,py,.17*cos(phase+depth)-.14*action,1+.048*action,spread,()=>paddle(near));
        at(0,0,-a,1,1,()=>{
          stamp(near?'lobe':'farLobe',-18,-7,27,26,()=>{
            const d='M7 -2 Q8 4 3 8 Q-4 12 -8 15 Q-14 17 -16 10 Q-12 4 -7 0 Q-2 -5 7 -2Z';
            P(d,near?V(-4,16,'#89834a','#655930','#9d8540','#66602e','#3c391f'):'#43462b','#24241d88',.42);
            crop(d,()=>{
              scales(-15,6,22,9);
              spots(-14,0,19,13,32,1.25,'#3a311b70');
              wash(-6,5,10,5,'#ebd4774e');
              grain(-16,-2,23,18,248,.24);
              L('M4 -1 Q-2 -3 -11 7','#f9e9a486',.58);
              ridge('M4 4 Q0 8 -7 9 M-3 1Q-6 4 -11 10',.41);
              const taper=tint(c.createLinearGradient(-2,0,8,-2),['#00000000','#000000bf','#000000']);
              c.save();c.globalCompositeOperation='destination-out';c.fillStyle=taper;
              c.fillRect(-3,-5,12,14);c.restore();
            });
          });
        });
      });
    }
    function tail(){
      const d='M7 -8 C-14 -14 -28 -21 -50 -5 Q-54 -3 -55 2 C-48 8 -33 15 -21 13 Q-6 10 6 6Z';
      P(d,V(-14,14,'#ab9848','#7a6f39','#484c30','#857236','#42311f'),ink,.38);
      crop(d,()=>{
        rays(-2,-1,-69,-37,-65,37,55);
        spots(-57,-14,66,31,124,1.4,'#201b1473');
        P('M7 -9 Q-16 -9 -52 1 Q-16 6 7 8Z',V(-9,9,'#233328','#555a31','#9c8d4f','#dbbb6f','#604627'));
        for(let i=0;i<5;i++)at(-6-i*10,-8,.34,1,1,()=>E(0,0,2.6,16,'#1c251c40'));
        L('M4 0Q-12 -2 -51 1','#fcf1aa67',.79);
        L('M3 -10Q-34 -20 -51 -2','#e8e2ae78',.84);
        grain(-56,-17,65,32,475,.38);
      });
    }
    function torso(){
      const d='M-54 -6 C-39 -9 -25 -13 -7 -15 Q21 -19 44 -12 Q49 -10 49 -2 Q48 5 41 10 C33 14 20 18 -4 16 Q-34 13 -55 5';
      P(d,V(-17,17,'#b2a766','#35472e','#444a26','#77753b','#9f8e46','#ceaf66','#f0dfa0','#b79557'),ink,.48);
      crop(d,()=>{
        for(let i=0;i<9;i++){
          at(-52+i*12.3,-10+3*sin(i),.29+rand()*.32,1,.63+rand()*.44,()=>{
            P('M-6 -9 Q-7 0 -2 10 L-1 17 L1 11 L3 13 Q8 4 5 -9Z',V(-9,15,'#1e2a16a5','#1a231987','#34221004'));
          });
        }
        wash(2,-5,43,11,'#a19f574a');
        wash(19,12,60,5,'#fff7b870');
        spots(-56,-16,114,25,246,1.43,'#24291d70');
        spots(-54,-11,108,22,135,.72,'#ffeca562');
        scales(-54,0,110,16);
        L('M-56 0Q-26 -2 -7 0 Q9 1 27 -2','#f2e59991',.68);
        L('M-56 .5Q-26 -1.5 -7 .5Q9 1.5 27 -1.5','#26251b82',.45);
        grain(-56,-17,114,35,1396,.32);
        L('M-46 -7 Q0 -21 37 -13','#e4dda192',.82);
        const taper=tint(c.createLinearGradient(-56,0,-38,0),['#000000','#000000ac','#00000000']);
        c.save();c.globalCompositeOperation='destination-out';c.fillStyle=taper;
        c.fillRect(-58,-17,22,33);c.restore();
        wash(31,8,24,11,'#29231791');
        wash(-25,9,16,6,'#35241672');
        ridge('M29 -13Q34 -11 34 -2M34 -11Q39 -8 39 0 M37 -9Q42 -6 42 1',.43);
      });
    }
    function skull(){
      // The broad, dorsoventrally flattened skull is motile relative to the
      // shoulder girdle. Surface pits pick out the sensory canals.
      const d='M-5 -9 Q1 -13 10 -12 Q22 -14 37 -10 Q50 -7 56 -2 Q61 1 59 4 Q54 9 27 9 Q11 10 1 6 L-6 3';
      P(d,V(-13,10,'#c4ac5d','#7a7134','#575d2d','#77733a','#a48c40','#d5bf83','#8a6b36'),ink,.46);
      crop(d,()=>{
        P('M-4 -13 Q8 -5 31 -6 Q47 -6 60 3 Q47 -1 28 -2 Q10 0 -3 -5Z','#383c2290');
        wash(30,-9,24,6,'#dbcc7468');
        spots(-6,-14,68,18,159,1.26,'#22281576');
        spots(-6,-14,66,21,103,.82,'#fff3a969');
        grain(-8,-13,70,24,910,.26);
        // Faint relief on the flat skull roof and cheeks.
        P('M-4 -11Q4 -8 10 -10L19 -10L14 -6L9 -5L-2 -7Z',V(-12,-6,'#dad46a51','#1c28144d'));
        P('M30 -11L38 -9L48 -5L42 -5L32 -7Z',V(-11,-5,'#f1df9167','#141c1d3f'));
        ridge('M-1 -9L4 -8L8 -10L16 -10M14 -5L13 -2L19 1 L31 1L36 -2L35 -5M36 -2Q43 -3 47 0L54 1',.32);
        for(let j=0;j<107;j++){
          const x=rand()*57,y=-11+rand()*14,r=.11+rand()*.24;
          E(x,y+.15,r*1.5,r,'#fdf9a860',.43);
          E(x,y,r*1.32,r*.91,'#19191289',.43);
        }
        ridge('M-4 -7Q4 2 7 3 M1 -9 Q3 -6 11 -6 L19 -3 Q33 -3 44 0 L55 1',.54);
        ridge('M-4 1 Q4 0 10 -3L12 -6 M30 -9 Q36 -6 42 -6 M14 4Q25 8 44 6 M0 4Q8 5 14 7',.39);
        for(let i=0;i<19;i++){
          const x=11+i*2.27,y=-3.6+.111*(x-12)+.23*sin(i*.83);
          E(x,y+.24,.39,.31,'#eedb9270');
          E(x,y,.54,.31,'#282315a1');
        }
        P('M12 3Q36 5 58 2 Q63 5 54 8Q24 11 12 6Z',V(3,10,'#78583681','#f2d591ce','#80573079'));
        L('M10 3 Q24 5 42 3.7 Q53 3 59 2.6','#25190efa',.89);
        for(let j=0;j<18;j++){
          const x=16+j*2.12,y=5.1+.87*sin(j*.211);
          E(x,y+.29,.42,.21,'#fff4b793');
          E(x,y,.36,.2,'#59412aaf');
        }
        L('M16 3.1Q36 3.9 56 2.1','#f3de94a6',.52);
        L('M-3 -9Q12 -15 39 -9Q49 -7 57 -.3','#f5e3a578',.74);
        E(48,-2,1.73,.84,'#1c2114',.21);
        L('M46 -2Q49 -4 50 -1','#ffe9a39a',.4);
        E(8,-6.8,3.48,1.72,V(-9,-5,'#352f17','#605127','#b1a963'),-.51);
        E(8,-6.8,2.34,.96,'#151d15e0',-.51);
        L('M6 -7Q8 -9 11 -8','#e5db887c',.6);
      });
    }
    function tiktaalik(){
      const phase=t*2.34+q,stroke=sin(phase),lift=action*.23+.025*sin(phase*.54);
      const sweep=(.48+.52*speed)*sin(phase-.68);
      at(0,-3-1.2*action+.54*sin(phase*2),0,1,1,()=>{
        fin(-20,8,false,false,phase);
        fin(32,6,true,false,phase);
        at(-47,0,.076*sweep,1-.14*sweep*sweep+.19*turn*sweep,1,()=>stamp('tail',-58,-18,69,36,tail));
        at(0,0,.01*stroke,1,1+.015*sin(phase),()=>stamp('torso',-58,-20,117,40,torso));
        // Skin at the back of the cheek follows the head as the neck flexes.
        at(39,.45,-lift*.6,1,1,()=>{
          P('M-3 3 Q0 6 1 10 Q6 9 13 6L10 0Z',V(3,10,'#5c532c','#978349','#e5ce81'));
          ridge('M-1 6 Q5 8 9 4',.41);
        });
        at(41,0,-lift,1+.077*turn,1,()=>{
          E(23+turn*10,-11,6,3.42,V(-15,-8,'#c9b15d','#4a4825','#2a301b'));
          E(23+turn*10,-11.5,2.7,1.8,'#242317');
          stamp('skull',-11,-16,74,30,skull);
          at(23-turn*10,-9.3,0,1,.95,()=>stamp('brow',-10,-8,19,16,()=>{
            E(0,.05,6.86,5.2,R(-1,-3,8,'#b6ac57','#736a32','#3b361c00'));
            P('M-7 -1 Q-5 -7 1 -6 Q6 -6 7 0 Q2 -3 -7 -1Z',V(-6,0,'#afa357','#4e502c','#241e12'));
            L('M-6 -2 Q-3 -7 2 -5.4','#ffe0a58d',.57);
            eye(0,0,3.52,'#e8ad4a');
            L('M-4 .43 Q0 5.5 4 .39','#dfc569bf',.54);
          }));
        });
        fin(-20,8,false,true,phase);
        fin(30,7,true,true,phase);
      });
    }
    c.save();c.lineJoin=c.lineCap='round';
    c.transform(cos(.7*yaw),turn*.091,0,1,0,0);
    if(id==='earlyAmmonoid')ammonoid();
    if(id==='tiktaalik')tiktaalik();
    c.restore();
  };
})();
