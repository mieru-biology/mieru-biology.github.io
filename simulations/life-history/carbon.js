// Carboniferous restorations. Colours, soft tissues and joint timing are illustrative.
// Meganeurid morphology after doi:10.1038/s41598-018-30629-w (including relatives).
// Arthropleura head and limb segmentation after doi:10.1126/sciadv.adp6362 (juveniles).
// The terrestrial tetrapod is a composite informed by early Pennsylvanian Dendrerpeton,
// doi:10.1080/02724634.1998.10011034. These are not a single fossil assemblage.
(() => {
  'use strict';
  const {sin, cos, PI, abs, min, max, hypot, atan2} = Math, tau=2*PI;
  const plates=new Map();
  function rng(seed){
    return ()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
  }
  function paintCarbon(ctx,id,t,variant,pose={}){
    // Body axis in the horizontal plane. A positive turn brings the head
    // towards us. The far-side appendages then project ahead of the near ones.
    const {yaw=0,effort=0,action=0,seed=0}=pose;
    const theta=.69*yaw,ax=cos(theta),az=sin(theta),turn=abs(az);
    const phase=seed*2.391;
    let c=ctx;
    function stops(g,col){col.forEach((v,i)=>g.addColorStop(i/(col.length-1),v));return g}
    function lin(x,y,X,Y,...col){return stops(c.createLinearGradient(x,y,X,Y),col)}
    function light(x,y,r,...col){return stops(c.createRadialGradient(x,y,0,x,y,r),col)}
    function xy(x,y,a,fn,w=1,h=1){
      c.save();c.translate(x,y);if(a)c.rotate(a);c.scale(w,h);fn();c.restore();
    }
    function path(p,f,b,width=.5){
      if(typeof p==='string')p=new Path2D(p);
      if(f){c.fillStyle=f;c.fill(p)}
      if(b){c.lineWidth=width;c.strokeStyle=b;c.stroke(p)}
      return p;
    }
    function line(d,col,w){path(d,null,col,w)}
    function seg(x,y,X,Y,color,w){
      c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=w;c.stroke()
    }
    function oval(x,y,w,h,f,a=0){
      c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fillStyle=f;c.fill()
    }
    // Bake stationary tissue and venation at close-up resolution; only articulated
    // pieces, not the whole specimen, move. Texture never jitters between frames.
    function stamp(name,x,y,w,h,fn){
      let surface=plates.get(name);
      if(!surface){
        const d=name.startsWith('plate')||name.endsWith('eye')||name==='meganeura-head'||name.endsWith('wing')?8:5;
        try{
          surface=typeof document!=='undefined'?document.createElement('canvas'):
            typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(w*d,h*d):new c.canvas.constructor(w*d,h*d);
          surface.width=w*d;surface.height=h*d;
        }catch{surface=null}
        if(!surface?.getContext){fn();return}
        const dest=c;c=surface.getContext('2d');
        c.scale(d,d);c.translate(-x,-y);c.lineCap=c.lineJoin='round';
        fn();plates.set(name,surface);c=dest;
      }
      c.drawImage(surface,x,y,w,h);
    }
    function grains(p,x,y,w,h,n,seed,r=1){
      const rnd=rng(seed);c.save();c.clip(p);
      for(let i=0;i<n;i++){
        const u=x+w*rnd(),v=y+h*rnd(),b=r*(.09+(.24+.3*rnd())*rnd());
        oval(u,v,b,b*(.42+.54*rnd()),i%3?'#190c0a4f':'#ffe7b859',rnd()-.5)
      }
      c.restore();
    }
    function eye(x,y,r){
      const col=light(x-r*.27,y-r*.45,r*1.3,'#9db7b0','#3e4c48','#1f211c','#0c1716','#735736');
      oval(x,y,r,r*.91,col);oval(x-r*.35,y-r*.4,r*.2,r*.14,'#ffffece1',-.4);
      oval(x+r*.11,y-r*.55,r*.1,r*.06,'#e2f8ff9b')
    }
    function pad(ph,stride,lift){
      const a=ph-Math.floor(ph);
      if(a<.62)return [(0.5-a/.62)*stride,0];
      const u=PI*(a-.62)/.38;return [-.5*stride*cos(u),-lift*sin(u)]
    }
    // Compress the projected ommatidia toward the rim. Facet size is
    // exaggerated for visibility. The curved surface carries the reflection.
    function facets(cx,cy,rx,ry){
      const grid=new Path2D(),rim=new Path2D(),step=.89;
      for(let j=-15;j<=15;j++)for(let i=-15;i<=15;i++){
        const u=step*(i+.5*(j&1))/rx,v=step*.866*j/ry;
        const r=hypot(u,v);
        if(r>1.65)continue;
        const k=r?sin(r*.95)/r:.95;
        const x=cx+rx*u*k,y=cy+ry*v*k;
        const width=.47*max(.18,cos(r*.89)),a=atan2(v,u);
        for(let l=0;l<=6;l++){
          const b=(l+.5)*PI/3;
          const dx=.47*cos(b),dy=.47*sin(b);
          const correction=(dx*cos(a)+dy*sin(a))*(width/.47-1);
          const X=x+dx+correction*cos(a),Y=y+dy+correction*sin(a);
          if(l===0)grid.moveTo(X,Y);else grid.lineTo(X,Y);
          if(l===2)rim.moveTo(X,Y);else if(l===3||l===4)rim.lineTo(X,Y);
        }
      }
      line(grid,'#061815a6',.124);line(rim,'#e0ffe168',.124);
      oval(cx-.14*rx,cy-.43*ry,rx*.75,ry*.17,'#9eeef542',-.53);
      oval(cx+.41*rx,cy+.36*ry,rx*.41,ry*.19,'#011b23a6',-.61);
    }
    // A wing lies along local +Y, from apex of the thorax to the tip.
    function membrane(fore){
      const shape=fore?'M0 0 C5 13 9 51 7 83 Q6 96 1 99 Q-2 101 -6 94 C-13 83 -12 56 -10 39 Q-8 19 -2 0Z':
        'M0 0 C6 17 9 47 7 76 Q6 91 2 96 Q-1 100 -6 92 C-14 80 -17 49 -14 32 C-12 17 -5 6 -2 0Z';
      const p=path(shape,lin(-12,22,7,67,'#9b602c93','#fff4c288','#add5c063','#f3e3b671','#d794507f'),'#472b1aa3',.6);
      c.save();c.clip(p);
      path(p,lin(1,1,1,99,'#723b20b8','#f4db8237','#e3fbe82c','#e9fbfe42','#986a32a1'));
      // Pale longitudinal ridges, diverging veins and fine interstitial
      // cells. The membrane remains transparent over the other wing pair.
      path('M0 1Q7 45 5 91 Q3 71 2 29Z','#edffff85');
      path('M-1 10C2 58 -6 72 -5 90 Q-1 73 1 60Z','#52867b42');
      path('M-4 14Q-6 36 -15 57Q-12 31 -4 14','#9363353d');
      const base=fore?10.5:14.4;
      const rnd=rng(fore?553:93);
      // A matrix of fine crossveins with slightly staggered irregular nodes.
      const nodes=[];
      function pt(j,i){
        const v=j*1.66+.71*(i%2)+rnd()*.52,u=v/99;
        const chord=Math.pow(max(.001,sin(PI*u)),.49);
        const r=(fore?18:22)*(i/12)-base;
        return [r*chord+.45+3.3*u+rnd()*.48-.88*sin(7*u+i*.31),v+.46*sin(i*.89+j*.18)];
      }
      c.beginPath();
      for(let j=0;j<63;j++){
        const strip=[];nodes[j]=strip;
        for(let i=-4;i<15;i++){
          const k=i+4,p0=pt(j,i);strip[k]=p0;
          if(j){c.moveTo(...nodes[j-1][k]);c.lineTo(...p0)}
          if(k&&rnd()>.21){c.moveTo(...strip[k-1]);c.lineTo(...p0)}
        }
      }
      c.strokeStyle='#482f1bac';c.lineWidth=.14;c.stroke();
      const primary=['M0 0 Q8 49 4 95','M-1 0 Q5 40 1 99','M-1 0 C2 46 -6 56 -6 94',
        'M-1 13 C-2 37 -9 45 -10 76','M-1 7 Q-6 23 -12 43','M-1 3 Q-7 13 -13 23',
        'M1 35 Q-1 46 -2 65 Q-2.5 79 -4 97','M2 56 Q4 73 0 98','M-3 30 Q-10 41 -15 61'];
      primary.push('M2 43 C-.1 49 -1.5 55 -4.6 63 Q-9 79 -9 86',
        'M3.34 58 Q6.3 66 6.6 89','M-2.5 66 Q-5 78 -7 81',
        'M-6.1 32 Q-8 37 -10 48Q-15 61 -15 77',
        'M.3 21 Q-3 24 -5 31 Q-8 34 -14.4 36');
      if(!fore)primary.push('M-2 5 C-10 17 -11 19 -15.3 29','M-5 38 Q-10 49 -14 76','M-6 67 Q-10 78 -13 82');
      primary.forEach((v,i)=>{
        line(v,'#39291dc9',i<2?.56:i<9?.37:.23);
        c.save();c.translate(.15,-.08);line(v,'#ffedbfaf',i<9?.15:.09);c.restore()
      });
      line('M-1 4Q-7 8 -11 21 M-2 10Q-6 18 -8 25','#cc954fbd',.61);
      line('M-1 1L.6 14M.6 14Q1 20 4 23','#eec56fbf',.64);
      line('M.1 0 C5 13 9 51 7 83 Q6 96 1 99','#4b311ddd',1.25);
      line('M0 0 Q7 32 6.3 82','#ffe6a894',.5);
      line('M-1 3 Q0 35 -4 65','#f5f7d675',.48);
      c.restore();
      line('M.35 0 Q5 19 6 43','#fffbd79d',.6);
    }
    function meganeura(){
      const cycle=t*5.2*tau+phase,roll=.083*cos(t*1.9+phase)+.21*action;
      const bank=roll+.16*az, pitch=.018*sin(t*2.5+phase)-.077*action;
      const axis=cos(theta-.1),side=sin(theta-.1);
      function wing(front,far){
        // The stroke rotates about a longitudinal hinge. Opposed wing pairs
        // share the bank, with a phase delay between fore and hind wings.
        const a=cycle+(front?0:1.08),v=far?-1:1;
        const phi=(.55+.09*effort)*sin(a)-v*bank;
        const span=cos(phi)*v,back=(front?.06:-.34)+.063*cos(a);
        const z=span*axis+back*side;
        const scaleY=.56*z-.8*sin(phi);
        const scaleX=(back*axis-span*side)*.8;
        c.save();c.translate((front?47:34)*ax-v*4*side,-8+v*1.85);
        const incidence=.17*side+.076*cos(a)+.11*v;
        // At grazing incidence only the edge is visible. Flattened bitmap
        // samples here can shimmer across the head with every wingbeat.
        if(abs(axis*scaleY-incidence*scaleX)<.021){
          seg(0,0,scaleX*98,scaleY*98,far?'#58341b82':'#523719b8',.49);
          c.restore();return
        }
        c.transform(axis,incidence,scaleX,scaleY,0,0);
        c.globalAlpha*=far?.84:1;
        stamp(front?'front-wing':'hind-wing',-18,-1,29,102,()=>membrane(front));
        // A specular streak crosses the leading edge near the top of a stroke.
        c.globalAlpha*=.72*max(0,sin(a+.18));
        line('M2 10 Q8 42 6 80','#f6ffe0',.96);
        c.restore();
      }
      function leg(i,far){
        const v=far?-1:1, flex=action*.8+effort*.2;
        const x=(46+7*i)*ax-v*6*az,y=9+v*1.1;
        const k=x+((i-1)*5+(far?2:0))*ax-v*4*az,b=20-i*2+sin(5*t+i)*.6+v*1.8-flex*2;
        const z=k+(15-i*.65+(far?4:0))*ax-v*3*az+flex*2,end=b+5-i*4+sin(4*t+i)*1.2-flex*4;
        const base=far?'#2e2a1f':'#402f1d';
        seg(x,y,k,b,base,2.7-i*.28);seg(k,b,z,end,base,1.6-i*.1);
        seg(z,end,z+4,end-4,base,.97);seg(z+4,end-4,z+4.7,end-6.6,base,.6);
        if(!far){
          seg(x+.52,y,k+.5,b-.8,'#b77e3a',.68);
          seg(k+.3,b-.5,z,end-.42,'#ce9155',.43);
          oval(k,b,1.44-i*.12,1.18,light(k-.4,b-.56,1.5,'#d7b668','#71401f','#231b13'));
          oval(z,end,.91,.87,'#97602f');
          seg(z+4,end-4,z+5.6,end-5.4,'#21160f',.39);
          for(let n=1;n<=3;n++)seg(z+n,end-n,z+n-1.5,end-n-.83,'#342113',.36);
          for(let n=1;n<=6;n++){
            const a=k+(z-k)*n/7,d=b+(end-b)*n/7;
            c.beginPath();c.moveTo(a-.35,d);c.lineTo(a-1.12,d-(2.32+.52*sin(n)));c.lineTo(a+.38,d);
            c.fillStyle=base;c.fill()
          }
        }
      }
      wing(false,true);wing(true,true);
      for(let i=0;i<3;i++)leg(i,true);
      // The abdomen trails the thorax in a turn. Integrate its short,
      // articulated sections backwards from the thoracic joint.
      xy(34*ax,2,0,()=>{
        let bx=0,by=0;
        const spans=[8,14,19,19,18,17,15,12,7,4];
        spans.forEach((len,i)=>{
          const r=[7.2,7.3,5.7,5,4.5,4.35,4,3.9,3.45,2.7][i];
          const bend=theta*(1-.032*i)+.1*sin(2.4*t+phase-.33*i);
          const angle=pitch+.034*sin(t*3-i*.27+phase)+.037*az;
          const span=len*cos(bend);
          xy(bx,by,angle,()=>stamp('abdomen'+i,-18,-8,22,16,()=>{
            const p=path('M2 -5 C-3 -7 -11 -4.5 -15 -5 Q-17 -1 -15 4 Q-9 4 -4 6L1 4Z',
              lin(0,-5.8,0,5,'#619283','#8eba9c','#366861','#183b39','#19322f','#503928'));
            path('M0 -4 Q-2 -2 -8 -2L-14 -1L-14 -3Q-6 -5 0 -4','#d59736');
            line('M-13 1 Q-8 1 -4 .8','#ffffff42',.28);
            line('M-14 -4 Q-16 0 -14 4','#1c241a',1.3);
            line('M-11 -4 Q-15 0 -13 4','#e6b6607b',.77);
            grains(p,-15,-5,15,10,85,54+i,.48);
          }),span/15,r/5.4);
          bx-=span*cos(angle);by-=span*sin(angle)+.18;
        });
        xy(bx,by,pitch,()=>path('M2 -1Q-5 -3 -2.5 -4L3 -2M2 0L-4 3L3 2','#382717'));
      });
      xy(0,0,0,()=>stamp('thorax',24,-20,48,40,()=>{
        const p=path('M28 -2 C26 -11 37 -13 47 -12 Q55 -13 62 -5 L68 -4 68 4 Q61 6 59 10 Q50 17 39 11 Q31 7 28 -2',
          light(44,-10,26,'#c8db9c','#668770','#29544f','#112e2e','#614429'),'#44291e',.47);
        c.save();c.clip(p);
        for(const i of [0,1,2]){
          xy(30+i*10,1,-.08,()=>{
            path('M.1 -11Q1 -6 12 11L9.4 10Q-1 -1 -2 -9Z',lin(0,-11,9,10,'#f4dd89','#be8e3b','#d1a04e','#43351d'));
            line('M2 -12 Q6 1 14 10','#0c2926af',.84);
            oval(8.2,3.9,1.5,.68,'#bfd9ae',.9);
          })
        }
        c.restore();grains(p,26,-13,38,27,800,92,.55);
        oval(54,-7,6.8,2.7,'#e8f7c444',.37);
        oval(61,0,5,7.4,light(58,-4,11,'#9d9c58','#113835','#66522a'),.34);
      }),ax,1);
      // Turning changes how much of the far compound eye and frons is exposed.
      const nod=.047*cos(3.7*t+phase)-.095*action;
      const spread=14*max(0,az);
      xy(64*ax,0,nod,()=>{
        if(spread>0){
          xy(9+spread*1.49,-6.4,.06,()=>{
            stamp('far-eye',-11,-11,22,24,()=>{
              const p=path('M-9 -3C-8 -12 8 -13 8 -2C9 7 1 10 -4 8C-7 6 -10 4 -9 -3',
                light(-1,-6,15,'#aacdb5','#568e82','#1a5553','#142d2a','#49321c'),'#372718',.35);
              c.save();c.clip(p);
              facets(-.4,-1,9.7,10.5);
              oval(-2,-6,2.56,1.15,'#e2fffda1',-.65);
              c.restore()
            });
          },.87,1);
          xy(spread*.7,0,0,()=>{
            path('M10 -9Q20 -9 22 0Q23 7 16 10H7Z',light(16,-3,16,'#bcb179','#a26b35','#45331d'));
            line('M13 -3Q16 -5 21 -4 M14 6Q20 4 21 .5','#322316b9',.63);
            line('M16 -1Q20 -1 21 -3','#f0c579b6',.54);
            oval(18.6,-2.6,1.1,.77,'#ccb078')
          })
        }
        c.translate(-64-spread*.28,0);
        stamp('meganeura-head',61,-20,34,36,()=>{
          oval(75,-3,11.6,13.6,light(70,-12,20,'#b6e0c9','#527c62','#433722','#241f18'),.15);
          path('M79 -8 Q87 -6 88 1 L85 8 L79 11 L72 8L71 1',lin(80,-6,84,11,'#f0b448','#bc7834','#4e321f','#4c381d'));
          path('M80 1Q83 -1 87 0L88 2L82 6L73 6Q71 5 71 1',lin(74,1,80,8,'#977845','#58381a','#d59b4d','#644529'));
          line('M74 3Q78 4 82 2L85 1M81 5L86 2','#3e2916',.68);
          path('M78 7Q85 5 88 8 Q84 12 79 11 L81 9 Q73 12 70 6Z','#35271a');
          path('M74 6C74 12 84 13 86 9Q80 10 79 6',lin(75,7,77,12,'#693818','#211b15','#754521'));
          line('M75 7q1 3 6 4M83 7q2 1 4 1','#dcaf71ad',.52);
          line('M79 -3 Q83 -13 87 -14 M81 -3Q89 -7 91 -10','#4e3826',.58);
          line('M81 -4Q84 -8 85 -8 M83 -11L84 -12','#edd0a4',.24);
          oval(84.9,-6,1.07,.61,'#4f2d1d',.28);
          line('M81 9Q83 10 85 9L86 8M76 6Q77 9 79 9','#c59b58',.46);
          const eyeP='M65 -5C65 -10 68 -17 76 -16 C86 -16 83 -7 80 -2 Q76 4 70 3 Q65 1 65 -5';
          path(eyeP,light(72,-13,17,'#d3f4d7','#79b4a5','#216461','#193f40','#362416'),'#45382b',.43);
          c.save();c.clip(new Path2D(eyeP));
          facets(73,-6.6,9.8,10.5);
          oval(70,-12,3.4,1.6,'#d9ffff76',-.67);oval(73,-14,1.3,.65,'#ecfffca4',-.4);
          c.restore();line('M80 .5Q82 -1 83 -5','#ffe18bb3',.57);
          oval(85,-3,1.45,1,'#c1d3a4',.9);
        });
      },1-.11*turn,1);
      if(az<0){
        c.save();c.globalAlpha*=-az*1.55;
        // Seen from behind, the near side of the neck partly occludes the eye.
        oval(64*ax,-1,4.6,7.2,light(64*ax-2,-6,11,'#a5a461','#304832','#142f2a'),-.16);
        c.restore()
      }
      for(let i=0;i<3;i++)leg(i,false);
      wing(false,false);wing(true,false);
      for(const x of [34,47])oval(x*ax-4*side,-6,3.5,2.2,light(x*ax-1-4*side,-8,4.2,'#dcb668','#6a673b','#153735'),.25*roll);
    }
    // Three lobes of each tergite are seen obliquely from above. Lateral
    // flanges overlap the next segment. Ornament is relief, not line work.
    function shell(variant){
      const r=rng(717+variant*301);
      const ridge=['#221e19','#6d4432','#b6744c','#d9af78','#81533e','#512c22','#2e211c'];
      const flank=['#433222','#ac6936','#f5bd70','#99714a','#5b3826','#967148','#e59d4f','#49251b'];
      const base=path('M-5 -4 Q-5 -12 -7 -14 Q-3 -16 2 -15 C5 -13 6 -6 4 -1L-3 -1Z',
        lin(-2,-15,2,-4,'#e7a44e','#8b5934','#5b3825','#352018'),'#352217',.41);
      line('M-5 -13Q-1 -14 3 -12 M-5 -11 Q0 -13 4 -10','#e6ba7c85',.36);
      const p=path('M-5 -8Q-5 -12 3 -11 C5 -9 6 1 4 5 Q2 8 -5 6 Q-3 2 -5 -8',
        lin(-2,-11,0,6,...ridge),'#281e19',.52);
      path('M-5 -7Q-4 -11 -1 -11 C-4 -9 -2 3 -3 5L-5 6Q-3 1 -5 -7','#29181895');
      line('M2.8 -10 Q5 -4 3.2 4','#f9ddb294',.68);
      line('M-3.3 -7Q-1.5 -3 -2 5','#291b1b64',.46);
      grains(base,-7,-15,12,11,95,479+variant,.47);
      grains(p,-5,-11,10,18,154,317+variant,.61);
      const side=path('M-5 3 C-2 3.5 3 2 4 1 Q7 6 1 12 Q-2 15 -10 14 Q-6 10 -5 3',
        lin(-3,2,-1,14,...flank),'#39251d',.56);
      path('M-5 4 Q-4 8 -8 13 Q-3 11 -2 4Z','#28181861');
      for(let a=0;a<4;a++){
        const k=a*1.5;
        line('M'+(k-2.5)+' 5q.5 2 -3.4 6',a%2?'#f9c17f82':'#1b100daa',.36);
      }
      line('M3 3Q5 6 1 10Q-1 13 -8 13','#ffddb575',.38);
      grains(side,-7,3,12,13,115,87+variant,.52);
      // Montceau specimens have a transverse keel followed by a double
      // row on the median plate and a single row on each side flange.
      function knob(x,y,a){
        oval(x+.34*a,y+.48*a,a*1.43,a*.88,'#160b0bb2',.24);
        oval(x,y,a,a*.82,light(x-.34*a,y-.45*a,a*1.41,'#ffecb3','#b97a46','#4b281f'));
        oval(x-.22*a,y-.31*a,.52*a,.16*a,'#ffefd495',-.17)
      }
      line('M1.2 -10.7 Q2.6 -3 1.1 3M1.1 3Q2 8 -3 12.2','#351f16d7',.93);
      line('M1.5 -10.4 Q3.2 -3 1.6 2.7 M1.6 3Q2.6 8 -2.4 12.5','#f8c380d9',.51);
      for(let j=0;j<4;j++){
        const y=-8.65+3.16*j;
        knob(-.18+.35*sin(j)+r()*.25,y,1.04+.22*r());
        knob(-2.44+.29*sin(j),y+1.19,.57+.18*r());
        knob(-.33-.28*j*j,4.26+j*2.54,.85+r()*.27);
        knob(-1.32-.26*j,-14.33+j*.92,.44+.19*r())
      }
    }
    function arthropleura(){
      const n=29,cycle=t*1.25+phase/tau,position=i=>(-89+i*5.45)*ax;
      const wave=i=>sin(i*.345-t*1.5+phase);
      const lift=i=>-18-.78*wave(i)+2.8*(1-i/28)**4+(i-14)*.18*az;
      const thick=i=>.49+.53*min(1,Math.sqrt((i+.35)/5.7),Math.sqrt((29.6-i)/5.2));
      const bend=i=>az+.065*wave(i-4)+.12*action*(i/28)**3;
      function legs(far){
        const stems=new Path2D(), knees=new Path2D(), heels=new Path2D(), claws=new Path2D();
        const joints=new Path2D(), glints=new Path2D();
        // The first two tergites behind the head each cover just one pair.
        for(let i=0;i<n;i++)for(let j=0;j<(i>=n-2?1:2);j++){
          const k=i+j*.5, v=far?-1:1, s=thick(i);
          const x=position(k)-v*bend(i)*6*s,y=lift(i)+s*6.5;
          const [a,b]=pad(cycle-k*.105+(far?.52:0),5.95,2.35);
          const X=position(k)-v*az*s*11-2+a,Y=b-(far?2.6:.45),knee=x-1.8+a*.36-v*3*bend(i);
          const joint=y+.51*(Y-y);
          if(!far){
            joints.moveTo(knee+1.03,joint);joints.ellipse(knee,joint,1.03,.94,0,0,tau);
            glints.moveTo(knee+.49,joint-.28);glints.lineTo(knee-.35,joint-.42);
            joints.moveTo(X+.39,Y-2.36);joints.ellipse(X-.45,Y-2.36,.84,.73,0,0,tau);
            glints.moveTo(X-.76,Y-2.48);glints.lineTo(X-.32,Y-2.72)
          }
          stems.moveTo(x,y-2);stems.lineTo(knee,joint);
          stems.lineTo(X-.45,Y-2.3);stems.lineTo(X,Y-.7);stems.lineTo(X+1.4,Y);
          if(!far){
            knees.moveTo(knee+.4,joint);knees.lineTo(X-.23,Y-2.53);
            heels.moveTo(X-.1,Y-2.1);heels.lineTo(X+.38,Y-.79);
            claws.moveTo(X+.4,Y-.53);claws.lineTo(X+2.5,Y-.12);
          }
        }
        line(stems,far?'#32231f':'#503020',far?1.38:1.61);
        if(!far){
          line(knees,'#db9e5c',.86);
          path(joints,'#844827');line(glints,'#e1ac70',.38);
          line(heels,'#f3b266',.58);
          line(claws,'#2e2019',.5);
        }
      }
      legs(true);
      // Short, rounded terminal shield narrows behind the trunk.
      xy(position(0),lift(0),.025*wave(-4),()=>{
        path('M4 -8 C-2 -9 -10 -6 -10 -2 Q-10 5 -5 8 L4 9Z',
          lin(0,-8,0,7,'#332019','#b77744','#8e4a27','#392118','#bd814b'),'#35211b',.44);
        line('M-7 -5 Q-3 -7 2 -5 M-8 3 Q-3 5 1 4','#ebb873a2',.46)
      },ax,1);
      for(let i=1;i<n;i++)oval(position(i),lift(i)+2.2,5.8,thick(i)*10.7,'#291b16');
      legs(false);
      function probe(far){
        const v=far?-1:1;
        let x=(far?77:79)-az*v*5,y=far?-21:-13;
        for(let i=0;i<7;i++){
          const a=(far?-.91:-.59)+.182*i+.26*sin(t*3.1-i*.34+(far?2:0)+phase);
          // The antenna flexes from its base and the tip follows with a delay.
          const flex=a+action*(v*.18-.08)+az*.16;
          const len=i?3.1:3.9,X=x+cos(flex)*len*(ax-v*az*.18),Y=y+sin(flex)*len;
          seg(x,y,X,Y,far?'#39201a':'#653c29',i?1.32+i*.08:2.4);
          seg(x+.5,y-.43,X-.59,Y-.48,far?'#a27748':'#daa365',.61);
          oval(X,Y,.49,.7,'#39251d',flex);
          seg(x+.78,y-.36,X-.38,Y-.42,'#eed08e',.19);
          if(i>2)seg(X-.7,Y-.62,X-.64,Y-1.55,'#5b301e',.18);
          x=X;y=Y;
        }
      }
      function head(){
       xy(68*ax,lift(28)+.57*sin(t*2.5),-.075*action+.036*wave(34),()=>{
        c.translate(-68,18);
        probe(true);
        seg(76,-20,81+5*az,-25,'#563621',2.4);eye(81.6+5*az,-25,1.62);
        path('M68 -19Q76 -17 81 -11L84 -8 L77 -9L73 -7L66 -13Z','#432a1d');
        line('M75 -10l6 4 4 -1M78 -10l5 2 3 -2','#c18b56',.84);
        stamp('head',60,-29,24,22,()=>{
          const d=path('M61 -19Q63 -26 72 -26Q80 -26 81 -19 Q84 -14 78 -11Q69 -8 63 -12Z',
            light(73,-23,15,'#d9a464','#a46138','#63311e','#38241a'));
          line('M70 -25Q79 -25 80 -20','#f3c39789',.76);
          line('M69 -24Q77 -20 74 -12 M67 -24Q75 -17 72 -12','#421d174a',.49);
          grains(d,62,-27,20,19,315,89,.69)
        });
        seg(73,-14,78.1-5*az,-16,'#442317',2.77);
        seg(73,-14.6,77.9-5*az,-16.3,'#cf9252',1.08);
        eye(78.95-5*az,-16.36,1.95);probe(false)
       })
      }
      head();
      for(let i=0;i<n;i++){
        xy(position(i),lift(i),.025*wave(i-4),()=>{
          // Slant the transverse plates about the raised midline. Their
          // overlapping flanges foreshorten separately from the axial spacing.
          c.transform(.95*ax+.07,-.025*az,-bend(i)*.73,1-.13*turn,0,0);
          stamp('plate'+i%5,-11,-17,19,33,()=>shell(i%5))
        },.97,thick(i))
      }
    }
    // A low, broad-headed early temnospondyl. The feet slide backwards through
    // stance to cancel scene travel. Shoulder and hip move in opposition.
    function amphibian(){
      const cycle=t*.86+phase/tau,q=tau*cycle,breath=sin(t*3.6+phase),bob=.63*sin(q*2-.5);
      // The pelvis and shoulder girdle counter-rotate during each stride.
      const sway=sin(q+.34),chest=az+.126*sway,hip=az-.14*sway;
      function mottle(p,x,y,w,h,n,seed){
        c.save();c.clip(p);
        const rnd=rng(seed);
        for(let i=0;i<n;i++){
          const a=x+rnd()*w,b=y+rnd()*h,r=.3+rnd()*2.35;
          for(let j=0;j<6;j++){
            oval(a+(rnd()-.5)*r*2.6,b+(rnd()-.5)*r*1.9,r*(.4+.6*rnd()),r*(.25+.6*rnd()),
              i%4?'#251f1635':'#edc4762c',rnd()*1.46-.73)
          }
          if(i%3)oval(a,b,r*.5,r*.39,'#161e158a');else oval(a,b,r*.47,r*.36,'#d7c97c9c');
        }
        c.restore();grains(p,x,y,w,h,n*33,seed+75,.76)
      }
      function leg(front,far){
        const [a,b]=pad(cycle+(.5*(+front + +far)),14.4,3.2+.72*effort);
        const vSide=far?-1:1, tilt=front?chest:hip;
        const x=(front?43:-19)*ax-vSide*tilt*9, y=(front?-21:-19)+bob;
        const X=(front?55:-27)*ax+a+(far?5:0)-vSide*az*18,Y=(far?-4.6:-2.55)+b;
        const k=x+(front?-10:11)*ax+a*.48+(far?-3:0)-vSide*tilt*8,v=(front?-9:-11)+.52*b;
        const shade=far?'#2e2c22':'#6a5b39';
        xy(X,Y,0,()=>{
          oval(1,-.7,4.5,1.81,shade,.15);
          const n=front?4:5;
          for(let i=0;i<n;i++){
            const j=(i-(n-1)*.5)*.97,u=8.5-1.1*j*j+(front?0:1.7);
            const end=j*.74+.62+sin(i*4)*.32;
            const d='M1 '+(j*.46-.87)+'Q'+(u*.77)+' '+(j*.8-.84)+' '+u+' '+end+'l1.5 -.35';
            line(d,far?'#28271c':'#423623',1.14);
            if(!far){
              line(d,'#c99e65',.63);
              oval(u+.97,end-.19,.71,.44,'#ddb884',-.27)
            }
          }
        },ax,1);
        function limb(upper,x1,y1,x2,y2){
          const len=hypot(y2-y1,x2-x1);
          xy(x1,y1,atan2(y2-y1,x2-x1),()=>{
            if(far){
              path(upper?'M-3 -4Q4 -9 18 -3Q22 1 18 3C10 4 -6 9 -3 -4':'M-2 -4Q2 -6 10 -4L19 -2.3Q22 .1 19 2.4L11 3Q-3 8 -4 0Z',
                lin(4,-5,5,6,'#4e512d','#3a3921','#24291e','#54402a'));return
            }
            stamp('limb'+upper+front,-7,-9,29,18,()=>{
              const p=path(upper?'M-4 -5C-1 -9 8 -8 14 -5Q23 -3 19 3 Q17 6 12 6C3 8 -8 6 -4 -5':
                'M-2 -4Q2 -6 10 -4L19 -2.3Q22 .1 19 2.4L11 3Q-3 8 -4 0Z',
                lin(4,-6,5,7,'#b4b77c','#88834d','#4b542f','#41432a','#624b2b','#a18457'));
              mottle(p,-5,-7,25,15,21,upper?873:612);
              line('M10 -3Q15 -2 17 0M11 -4Q15 -3 17 -1','#221e1682',.45);
              line('M3 -4Q6 -5 11 -3','#ffe59870',.62);
              if(upper){
                c.save();c.globalCompositeOperation='destination-in';c.fillStyle=lin(-5,0,4,0,'#0000','#0008','#000');
                c.fillRect(-7,-9,29,18);c.restore()
              }
            })
          },len/18,x2>x1?1:-1)
        }
        limb(false,k,v,X,Y);limb(true,x,y,k,v);
      }
      leg(false,true);leg(true,true);
      xy(-21*ax,-20+bob,.062*sin(q+.64),()=>{
        const u=5.1*sin(q-.31)+3.6-2*az, e=7*sin(q-1.3)+4-3*az;
        const d='M6 -13C-24 -13 -43 '+(u-7)+' -55 '+(u-3)+' Q-69 '+e+' -81 '+e+' Q-80 '+(e+1.8)+' -73 '+(e+2.1)+' C-58 '+(u+5)+' -33 '+(u+.7)+' -16 9 Q-3 10 6 9Z';
        const p=path(d,lin(-18,-10,-15,9,'#b5b66e','#6e713e','#3d502e','#303a27','#746443','#d7b077'));
        c.save();c.clip(p);
        const pigment=new Path2D(),glints=new Path2D();
        for(let i=0;i<11;i++){
          const a=-14-i*5.9,h=(i<7?u:e)*min(1,i*.2);
          oval(a,h-5,4-i*.21,10-i*.61,'#201f1b8a',.4);
          for(let j=0;j<8;j++){
            const u=a+sin(i+j*9)*2.55, v=h+cos(j*9-i)*5.5;
            pigment.moveTo(u+.93*cos(.51),v+.93*sin(.51));pigment.ellipse(u,v,.93,.73,.51,0,tau);
            glints.moveTo(u+.13,v-.38);glints.ellipse(u-.38,v-.38,.51,.35,0,0,tau);
          }
          oval(a+1.7,h+1.5,1.4,.77,'#d7c07599');
        }
        path(pigment,'#271e135a');path(glints,'#ede58e79');
        c.restore();
      },ax+.09*turn*sin(q-.52),1);
      xy(-.66*sin(q)*az,bob,0,()=>{
        xy(0,-31,0,()=>stamp('body',-40,-11,103,40,()=>{
          const torso=path('M-39 2C-18 -5 1 -6 19 -4 Q34 -3 43 -5L57 -3Q65 3 52 16C33 26 8 24 -10 21Q-18 18 -39 18Q-27 8 -39 2',
            lin(0,-5,0,24,'#bac68c','#7e864d','#555f38','#3a492d','#3e4327','#756139','#b19159','#d4b57d','#57472a'));
          c.save();c.clip(torso);
          for(let i=0;i<7;i++){
            xy(-25+i*13,0,sin(i*3.72)*.4,()=>{
              path('M-6 -8 Q-4 1 -8 4 C-11 8 -4 5 -3 11Q2 12 2 6 Q6 5 5 2 L7 -8','#20251b83');
            })
          }
          c.restore();mottle(torso,-39,-6,98,29,130,367);
          for(let i=0;i<13;i++){
            const x=-18+4.5*i,y=9+sin(i*.31)*1.7;
            line('M'+x+' '+y+'q-.35 3 1.88 6','#23231978',.52);
            line('M'+(x+.65)+' '+y+'q-.35 3 1.88 6','#f6da9857',.4)
          }
          line('M-23 -1Q-5 -6 24 -2M28 -2Q35 -3 41 -3','#f7ffcb78',.76);
          line('M21 20Q34 19 38 13M33 16Q36 15 38 10','#382e22ba',.6);
          oval(42,13,12,10,light(42,14,10,'#1b190fce','#24180d00'));
          c.save();c.globalCompositeOperation='destination-in';c.fillStyle=lin(-40,0,-19,0,'#0000','#0003','#000');
          c.fillRect(-40,-11,103,40);c.restore();
        }),ax,1+breath*.025)
      });
      leg(true,false);leg(false,false);
      // The skull lifts to orient to movement nearby. The far brow emerges
      // behind the muzzle, while the near cheek shifts across the torso.
      const facing=max(0,az),headWidth=.33+.67*ax;
      xy(50*ax,-21+bob+.6*turn,-.023*sin(q+.43)-.136*action,()=>{
        const gap=24*facing;
        oval(18,7,18.7,6.4+.51*breath,lin(10,5,10,14,'#705331','#cfb478','#806441','#3b3620'));
        if(gap>0){
          xy(27+gap,-9.4-3.6*facing,0,()=>{
            oval(-3.8,3.8,11.2,9.3,light(-4,-4,13,'#acb370','#797943','#415022','#392e1c'));
            oval(0,0,5.6,5.25,light(-.8,-4,9.5,'#f8dd8f','#767947','#433722','#342b23'));
            oval(.1,-.2,3.55,3.95,light(-.6,-1,5.6,'#f4e4a2','#bd873b','#5d461e','#2d281b'));
            eye(.28,-.3,2.29);
            line('M-4 -.6Q-2 -6 4 -2','#f8e3a882',.6)
          },.76+.27*facing,.9)
        }
        c.translate(-.31*gap,0);
        if(gap>0){
          xy(.41*gap,0,0,()=>{
            stamp('muzzle',20,-16,35,26,()=>{
              const p=path('M23 -13 Q48 -12 50 -5C54 4 41 8 23 8Z',
                lin(0,-13,0,9,'#8d944e','#596238','#867942','#e9c886','#544326'));
              mottle(p,22,-13,29,20,18,345);
              line('M34 2Q47 1 50 -1','#362b1b',1.07);
              oval(46,-5,1.35,.97,'#342d1f',-.15)
            })
          })
        }
        stamp('skull',-10,-22,63,37,()=>{
          const p=path('M-9 -13 Q-3 -16 7 -15Q15 -16 20 -14Q28 -19 33 -13 C41 -11 49 -8 50 -3Q51 0 48 3 C42 9 29 9 19 9Q11 10 4 6Q-3 7 -7 3 Q-2 -5 -9 -13',
            lin(26,-16,24,10,'#c1c579','#7b8447','#485832','#595833','#837044','#ccb176','#eacb83','#564329'));
          mottle(p,-8,-16,58,24,57,798);
          path('M3 2Q6 -6 16 -4L25 -10L32 -6Q24 -3 11 -2Z','#24291bb9');
          line('M1 -10 Q7 -12 10 -9Q6 -5 6 -3 M-1 -10Q3 -11 6 -9','#322a18a3',1);
          line('M4 -12Q10 -13 12 -9M-2 1Q5 2 11 -2','#d9bc676c',.78);
          line('M10 2C20 4 40 5 49 -.5','#dfc985',1.5);
          line('M7 1Q16 3 22 3Q40 4 49 -.89','#37271b',1.07);
          line('M41 3Q35 5 25 5','#fbe9a7bc',.62);
          oval(44,-5,2.5,1.6,'#b29b61',.18);oval(44.6,-5.2,1.54,.97,'#342d1f',.29);
          oval(27,-9.8,6.9,5.6,light(26,-14,10,'#f8dd8f','#767947','#433722','#342b23'),.09);
          oval(27.3,-9.4,4.36,4.04,light(26,-11,5.6,'#f4e4a2','#bd873b','#5d461e','#2d281b'));
          for(let i=0;i<35;i++){
            const a=i*.18;seg(27.3+cos(a)*2.2,-9.4+sin(a)*2.2,27.3+cos(a)*3.5,-9.4+sin(a)*3.5,'#311f137e',.26)
          }
          eye(27.4,-9.5,2.7);
          line('M22 -10 Q26 -17 32 -11','#f8e3a882',.6);
          line('M24 -6 Q27 -3 31 -6 M33 -7Q37 -9 39 -7','#342b1ebb',.56);
          line('M25 -5.1Q27 -3 30 -4.8M34 -6.4L37 -7.3','#f7cb8f8a',.35);
          line('M43 -6 Q45 -7 46 -5 M19 1Q24 2 30 1','#f7d59193',.44);
          c.save();c.globalCompositeOperation='destination-in';c.fillStyle=lin(-9,0,6,0,'#0000','#0009','#000');
          c.fillRect(-10,-22,63,37);c.restore()
        })
        if(gap>0){
          c.save();c.globalAlpha*=min(1,facing*2.5);
          c.beginPath();c.moveTo(46,.67);c.quadraticCurveTo(49,-.9,50+.41*gap,-1.1);
          c.strokeStyle='#392b1b';c.lineWidth=.96;c.stroke();
          c.restore()
        }
      },headWidth,1);
    }
    c.save();c.lineCap=c.lineJoin='round';
    if(id==='meganeura')meganeura();
    if(id==='arthropleura')arthropleura();
    if(id==='amphibian')amphibian();
    c.restore()
  }
  window.paintCarbon=paintCarbon;
})();
