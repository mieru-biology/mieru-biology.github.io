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
  window.paintLaterSea=function paintLaterSea(c,id,t=0,variant,pose={}){
    const yaw=pose.yaw||0, turn=sin(yaw*.7), speed=pose.effort||0;
    const q=pose.seed||0, action=pose.action||0;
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
      const name=id+key;
      let v=cache.get(name);
      if(!v){
        v=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(w*4,h*4):document.createElement('canvas');
        v.width=w*4;v.height=h*4;
        const prev=c;
        c=v.getContext('2d');c.scale(4,4);c.translate(-x,-y);c.lineCap=c.lineJoin='round';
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
        E(-side*.68,0,66,66,V(-68,68,'#ffe6b9','#ac653a','#42202a','#733a1e'),-.2);
        at(side*.42,0,0,1,1,()=>stamp('shell',-70,-69,143,139,()=>{
          E(0,0,66,66,R(-20,-31,86,'#995534','#bc7850','#693524','#422329'));
          for(let i=0;i<58;i++){
            const a=.51-i*.109;
            at(0,0,a,1,1,()=>{
              P('M29 1Q50 -3 64 -4Q68 -.3 65 4L28 3Z',tint(c.createLinearGradient(56,-4,56,4),['#863d28','#ddb37e','#a06542','#59251f']));
            });
          }
          for(let i=228;i>=0;i--){
            const a=.51-i*.109,k=Math.exp(-i*.012);
            at(0,0,a,k,k,()=>{
              const d='M30 -2 Q49 1 65 -5 Q69 0 66 5 Q49 8 30 2Z';
              P(d,tint(c.createLinearGradient(43,-4,45,6),['#663329','#d7a470','#f4d8a1','#af6942','#552726']));
              P('M31 .2Q45 4 63 -2',null,i%5?'#fff5c982':'#ffebbb',1.15);
              E(57,0,2.8,1.55,V(-2,2,'#fff1c5','#884d35'));
              if(i%5===1)P('M37 -1Q53 3 66 -3L66 .9Q51 5 37 1Z','#7b251e77');
            });
          }
          E(0,0,66.8,66.8,R(-23,-43,107,'#fffce7a1','#ffedb800','#46152c92'),ink,1.2);
          crop(new Path2D('M-66 0A66 66 0 1 0 66 0A66 66 0 1 0 -66 0'),()=>grain(-66,-66,132,132,2300,.59));
          P('M-65 -11Q-55 -61 -6 -66',null,rim,1.5);
        }));
        at(56+side*.24,23,.38,1+turn*.43,1,()=>{
          E(0,0,17,24,V(-23,23,'#fff4cd','#bd6a39','#fae6b6','#743326'));
          E(2,1,14.4,21,V(-21,20,'#421e1e','#2c101c','#9c5936'));
        });
      });
      at(41+turn*4,27+1.4*sin(beat),-.07,1,1,()=>{
        for(let i=0;i<10;i++){
          const k=(i-4.5)/4.5,b=beat+i*1.38, l=48+9*cos(i*4)-9*abs(k);
          const y=k*10,dy=26*k+8*sin(b),x=l+6*sin(b+.4);
          const p=new Path2D();
          p.moveTo(5,y-3);p.bezierCurveTo(23,y-3,30,dy+8*cos(b)-3,x,dy);
          p.bezierCurveTo(30,dy+8*cos(b)+1,23,y+3,5,y+3);p.closePath();
          P(p,i%2?'#cc8051':'#9a4f38','#582631',.65);
          const edge=new Path2D();edge.moveTo(8,y-1.3);edge.bezierCurveTo(23,y-1.1,30,dy+8*cos(b)-1,x,dy);
          P(edge,null,'#ffe0a8ae',.72);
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
            P('M2 4 Q0 13 -21 24',null,'#aed7d685',.74);
            P('M-12 11 Q-5 .3 2 1',null,'#96cbcb70',.73);
          }
        });
      });
    }
    function jaw(x,y,length,depth,whale){
      at(x,y,0,length/40,depth,()=>{
        if(action>.015){
          const gap=new Path2D();gap.moveTo(0,-1);gap.lineTo(33,0);
          gap.lineTo(30,11*action+1);gap.lineTo(0,3);gap.closePath();
          P(gap,V(0,10,'#451c26','#9d5052','#cf8569'));
        }
        for(const lower of [false,true]){
          at(0,0,lower?.34*action:0,1,lower?-1:1,()=>{
            if(lower){
              P('M-4 -4 Q7 -6 17 -4 L38 -2 Q41 -1 40 0 Q20 1 -2 .1Z',V(-5,0,'#f5eccd','#c3c5aa','#677f7d'));
              P('M-3 .1 Q20 1 40 0 Q41 -1 38 -2 L17 -4 Q7 -6 -4 -4',null,ink,.45);
            }
            if(action>.11){
              for(let i=0;i<(whale?9:16);i++){
                const x=6+i*(whale?3.75:2.1)+(lower?1:0);
                const p=new Path2D();p.moveTo(x,0);p.lineTo(x+1,(whale?2.4:1.2)*action);p.lineTo(x+(whale?2.3:1.48),-.3);
                P(p,'#ffedc3');
              }
            }
          });
        }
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
              // Interlocking, rhombic ganoid scales
              for(let i=-11;i<10;i++){
                for(let j=-6;j<=6;j++){
                  const x=i*7.2+(j%2)*3.6,y=j*6;
                  at(x,y,-.26,.94,1,()=>{
                    P('M-3.7 0L0 -5.9 L3.7 0 L0 6Z',V(-6,6,'#f8fab759','#0533281e','#56311255'),'#2b311f98',.46);
                    P('M-3.3 -.1L0 -5.2L2 -2',null,rand()>.73?'#ffffdfbf':'#ffe79d72',.64);
                  });
                }
              }
              for(let j=0;j<6;j++)at(j*20-54,-20+j*.4,-.17,1,1,()=>E(0,0,5,24,V(-22,24,'#08151b98','#162c2380','#18261800')));
              P('M-60 0Q2 -11 54 1',null,'#f9f5aea1',.79);
              P('M53 -31Q23 12 49 32L101 14L108 -11Z',V(-24,29,'#37493c','#888450','#ccb66d','#f6e7ae'),ink);
              P('M56 -20Q34 9 54 28 M60 -20Q52 1 58 17',null,'#ffe8ad94',.88);
              P('M66 2 Q82 1 101 -5 Q97 -10 74 -10Z','#6a5a3852');
              P('M83 5 Q94 4 101 -.5',null,'#351c1c',1.27);
              E(86,-6,1.7,.84,'#3f391e');
              grain(-71,-36,175,72,1680,.51);
            });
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
              P('M18 -18Q29 -20 38 -17 M54 -8 Q63 -6 87 -4',null,'#dcffff96',.96);
              P('M29 7 Q42 4 54 1L102 0',null,'#131f2a',1);
              E(58,-6.4,3.3,1.26,'#112c37',.18);
              P('M55 -7Q58 -9 62 -6',null,'#bce3d59e',.71);
            });
            P('M-39 -11Q-1 -26 29 -22',null,rim,.89);
            eye(41,-5,8.7,'#d0a35a');
          }
        });
        if(!ganoid)jaw(59,1.1,42,1,false);
      });
      if(ganoid){
        at(43-turn*10,10,.25*sin(phase*.64),1+.19*turn,1,()=>{
          P('M2 0Q-4 20 -35 22Q-27 3 2 0Z',V(0,22,'#68452d','#db9649','#6b4333'),ink);
          for(let i=0;i<7;i++){
            const path=new Path2D();path.moveTo(0,1);path.quadraticCurveTo(-11,3+i*2,-29+i*1.5,13+i*1.22);
            P(path,null,'#ffdfa583',.61);
          }
        });
      }else{
        paddle(-30,8,.08+.15*sin(phase*.53),.51,true);
        paddle(25,8,.13*sin(phase*.52+.5)-.11*speed,1.19,true);
      }
    }

    // Dorsoventral travel increases smoothly from the ribcage to the flukes.
    function whale(small){
      const phase=t*(small?3.7:2.8)+q,h=small?16:11,k=h/11;
      const y=x=>sin(phase+x*(small?.035:.049))*((93-x)/182)**2*(10+4*speed);
      const slope=x=>Math.atan(.5*(y(x+1)-y(x-1)));
      const arm=small?31:47;
      paddle(arm,3,-.4+.21*cos(phase*.55),k*.86,false);
      at(-84,y(-84),slope(-84),1,(small?1.1:.85)*(.82+.22*cos(phase-3.6)),()=>{
        // The two lobes of a horizontal fluke have opposite parallax.
        for(const z of [-1,1]){
          at(0,0,0,1+turn*z*.74,z,()=>{
            P('M6 -1Q1 6 -18 11 Q-10 3 -11 -1Z',V(-1,11,'#213c4b','#467682','#152d39'),ink,.49);
            P('M2 1Q-2 7 -16 10',null,'#c5eceb83',.68);
          });
        }
      });
      const sections=small?
        [[-88,1.4],[-79,3.3],[-66,4.3],[-49,7],[-29,11],[-9,14],[10,16],[29,16.5],[44,14],[54,12.7],[63,11.4]]:
        [[-88,1],[-80,2.4],[-67,3.5],[-51,4.5],[-32,6.6],[-8,8.7],[16,10.4],[36,11.2],[55,10],[67,8.5],[74,8]];
      const pts=sections.map(([x,r])=>[x,y(x),r]);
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
        const belly=new Path2D();belly.moveTo(-88,24);cont(belly,.36);
        belly.lineTo(102,0);belly.lineTo(100,24);belly.closePath();
        P(belly,V(0,h,'#cfbc9454','#fce9c8a6','#c2bca5'));
        const ridge=new Path2D();ridge.moveTo(-88,y(-88));cont(ridge,-.83);
        P(ridge,null,'#bdeeeb4d',.85);
        const glint=new Path2D();glint.moveTo(-88,y(-88));cont(glint,-.94);
        P(glint,null,rim,.45);
        for(let i=0;i<95;i++){
          const x=-64+i*1.35, v=y(x)-(rand()-.25)*h*.81;
          E(x,v,.46+rand()*1.6,.19+rand()*.72,i%3?'#c1e2d031':'#0e253657',-.18);
        }
        at(arm,1,0,k,k,()=>E(.2,3.3,17,7,R(1,4,12,'#0c2937ae','#12273600')));
        at(face,0,0,(100-face)/26,k,()=>stamp('head',-20,-13,48,26,()=>{
          P('M-17 -4 Q0 -4 19 -4 Q9 -3 0 .6 Q-7 -1 -17 -4Z','#11253640');
          P('M-6 2.8 Q6 1 26 0',null,'#162b32',.63);
          P('M-3 -7.2 Q6 -4 23 -3',null,'#c2e1d894',.61);
          E(8,-4.8,2.3,.72,'#17323b',.1);
          P('M6 -5 Q7 -6 10 -5',null,'#dcead195',.4);
          grain(-20,-11,47,19,265,.26);
        }));
      });
      jaw(face-4,1.55*k,104-face,1.18*k,true);
      at(face-3-turn*2,-1.85*k,0,k,k,()=>stamp('eye',-5,-4,10,8,()=>{
        eye(0,0,1.48,'#daa46a');
        P('M-3 -.1Q-1 -2.8 2 -1',null,'#cae1ce8a',.33);
      }));
      at(-39,y(-39)+(small?8.5:4.9),slope(-39)+.06*sin(phase),k,k,()=>{
        P('M1 0 Q1 4 -2 4 L-5 6 L-6 5 L-3 2 L-3 0Z',V(0,6,'#b2b198','#557677','#2b464e'),ink,.41);
        P('M-1 3L-4 5',null,rim,.43);
      });
      paddle(arm+2,3*k,.18*sin(phase*.51)-.055,k*.91,true);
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
})();
