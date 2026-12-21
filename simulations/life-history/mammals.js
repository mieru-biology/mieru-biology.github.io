// Life history gallery | local coordinates in units per 200-wide animal.
// Ground animals have their feet on y = 0. Locomotion is timed in seconds.
(() => {
  'use strict';
  const tau=2*Math.PI, {sin,cos}=Math;
  const paths=new Map();
  function shape(s) {
    if (paths.has(s)) return paths.get(s);
    const p=new Path2D(s);
    if (paths.size<300 && !/\.\d{4}/.test(s)) paths.set(s,p);
    return p;
  }
  const pelts=new Map();
  window.paintMammal=function(c,id,t,variant,pose={}){
    const {yaw=0,action=0,effort=0,seed=0}=pose;
    // Project the depth of each feature independently of its stride or pitch.
    const angle=.698*yaw, side=Math.tan(angle);
    const layer=(radius,far=false)=>radius*side*(far?1:-1);
    const blink=Math.max(0,1-Math.abs(sin(t*.86+seed+.35)) * 21);
    const land=id!=='basilosaurus' && id!=='meganeura' && id!=='arthropleura' && id!=='amphibian';
    c.save();
    c.lineJoin=c.lineCap='round';
    if (land) c.scale(cos(angle),1);
    function at(x,y,r,fn,sx=1,sy=1){
      c.save(); c.translate(x,y); c.rotate(r); c.scale(sx,sy); fn(); c.restore();
    }
    function ramp(g,colors){colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g}
    const grad=(a,b,...cols)=>ramp(c.createLinearGradient(0,a,0,b),cols);
    const light=(x,y,r,...cols)=>ramp(c.createRadialGradient(x,y,0,x,y,r),cols);
    function draw(p,f,s,w=1){
      if(f){ c.fillStyle=f;c.fill(p) }
      if(s){ c.strokeStyle=s;c.lineWidth=w;c.stroke(p) }
    }
    function path(d,...args){draw(shape(d),...args)}
    function line(d,col,w){path(d,null,col,w)}
    function oval(x,y,a,b,col,r=0){c.beginPath(); c.ellipse(x,y,a,b,r,0,tau); c.fillStyle=col; c.fill()}
    function eye(x,y,r){
      if(land && blink>0){
        c.save();c.translate(x,y);c.scale(1,1-.93*blink);c.translate(-x,-y)
      }
      oval(x,y,r*1.7,r*1.4,'#2b1914b5',-.14);
      oval(x,y,r,r,'#ba873f'); oval(x+.16*r,y,r*.78,r*.85,'#120f0c');
      oval(x+r*.36,y-r*.43,.31*r,.31*r,'#fffadd');
      if(land && blink>0)c.restore()
    }
    // Stationary strands are clipped to the pelt silhouette, never regenerated randomly.
    function fur(s,x,y,w,h,len,n,tilt=-.26) {
      const key=s+len;
      let coat=pelts.get(key);
      if(!coat){
        let state=583;
        function noise(){ state=state*16807%2147483647;return state/2147483647 }
        coat=[new Path2D(),new Path2D()];
        for(const hairs of coat)for(let j=0;j<n;j++) {
          const a=x+noise()*w, b=y+noise()*h, l=len*(.45+noise()*.7);
          hairs.moveTo(a,b); hairs.quadraticCurveTo(a+tilt*l,b+l*.44,a+(tilt+.4*noise()-.23)*l,b+l);
        }
        pelts.set(key,coat)
      }
      c.save();c.clip(shape(s));
      draw(coat[0],null,'#ffe2ae42',len*.108);
      draw(coat[1],null,'#180e0a3d',len*.112);
      c.restore()
    }
    // A foot stays fixed in the world for 60 percent of a cycle.
    function foot(phase,span,lift) {
      const q=phase-Math.floor(phase), swing=(q-.6)/.4;
      if(q<=.6)return [( .5-q/.6)*span,0];
      return [-.5*span*cos(swing*Math.PI),-lift*sin(swing*Math.PI)]
    }
    // Scene locomotion stops on a smooth envelope. During a pause all
    // soles settle onto the ground, even if the gait clock froze mid-step.
    // Portraits use a separate clock so the tracked anatomy stays in motion.
    const walking=pose.ground?1-action:1;
    function stride(phase,length,lift,far,hind=false,contact=.6){
      const q=phase-Math.floor(phase),u=Math.max(0,(q-contact)/(1-contact));
      const load=sin(Math.PI*u)**2;
      // Match horizontal velocity at both ends of the airborne interval.
      const v=q<=contact?contact*.5-q:-.5*contact*cos(u*Math.PI)-(1-contact)*sin(tau*u)/tau;
      const rest=(far?-1:1)*(hind?-1:1)*3.5;
      const projected=pose.ground?Math.max(.82,cos(angle)):1;
      return [walking*v*length/projected+(1-walking)*rest,-lift*walking*load,.25*walking*load*sin(tau*u)];
    }
    function groundContact(x,y,r,load){
      if(load<.04)return;
      at(x,y,0,()=>{
        c.globalAlpha*=load;
        oval(0,0,1,1,light(0,0,1,'#211815c7','#28171582','#35221c00'));
      },r,1.8)
    }
    function segment(x,y,x2,y2,a,b,col){
      const l=Math.hypot(x2-x,y2-y);
      if(l<.001)return;
      if(land){
        // Tapered muscles in body coordinates keep their lighting through a step.
        const dx=(x2-x)/l,dy=(y2-y)/l;
        c.beginPath();
        c.moveTo(x+dy*a,y-dx*a);
        c.quadraticCurveTo((x+x2)*.5+dy*b,(y+y2)*.5-dx*b,x2+dy*b,y2-dx*b);
        c.bezierCurveTo(x2+dy*b+dx*b*1.32,y2-dx*b+dy*b*1.32,x2-dy*b+dx*b*1.32,y2+dx*b+dy*b*1.32,x2-dy*b,y2+dx*b);
        c.lineTo(x-dy*a,y+dx*a);
        c.bezierCurveTo(x-dy*a-dx*a*1.32,y+dx*a-dy*a*1.32,x+dy*a-dx*a*1.32,y-dx*a-dy*a*1.32,x+dy*a,y-dx*a);
        c.fillStyle=col;c.fill();
        c.strokeStyle='#24140d20';c.lineWidth=.55;c.stroke();
        return
      }
      at(x,y,Math.atan2(y2-y,x2-x),()=>{
        path(`M0 ${-a} Q${l*.65} ${-b} ${l} ${-b} C${l+b*1.3} ${-b} ${l+b*1.3} ${b} ${l} ${b} Q${l*.5} ${b*.83} 0 ${a} C${-1.2*a} ${a} ${-1.2*a} ${-a} 0 ${-a}`,col)
      })
    }
    const mammoth=id==='mammoth',rhino=id==='rhino',early=id==='earlyhorse';
    const dark='#241c1b',bone=grad(-75,-34,'#fff7dc','#e4d4ab','#987858');
    function pachyderm(){
      const {phase,bob,bite,nod,sway,tip,bottom}=pachyHead(id,t,pose);
      const fine=c.canvas.id==='large';
      const noise=k=>{const f=sin(k*57.523+2.4)*531.704;return f-Math.floor(f)};
      // Banded, tapered keratin / ivory / skin, sampled along the local
      // tangent. The surface and its ridges move with the centreline.
      function ribbon(points,r0,r1,colors,material,far=false) {
        const [x0,y0,x1,y1,x2,y2,x3,y3]=points;
        const n=fine?54:24, edge=[],body=new Path2D();
        const trunk=material==='trunk',horn=material==='horn';
        for(let i=0;i<=n;i++){
          const u=i/n,v=1-u;
          const x=v*v*v*x0+3*v*v*u*x1+3*v*u*u*x2+u*u*u*x3;
          const y=v*v*v*y0+3*v*v*u*y1+3*v*u*u*y2+u*u*u*y3;
          const dx=v*v*(x1-x0)+2*v*u*(x2-x1)+u*u*(x3-x2);
          const dy=v*v*(y1-y0)+2*v*u*(y2-y1)+u*u*(y3-y2);
          const r=(r0*v+r1*u)*(1+.1*sin(u*Math.PI))/Math.hypot(dx,dy);
          edge.push([x,y,-dy*r,dx*r]);
        }
        function stripe(p,k,start=0,end=n,reverse=false){
          for(let i=start;i<=end;i++){
            const [x,y,a,b]=edge[reverse?end+start-i:i];
            p.lineTo(x+a*k,y+b*k);
          }
        }
        stripe(body,1);stripe(body,-1,0,n,true);body.closePath();
        const tint=col=>{
          if(!trunk)return col;
          const g=c.createLinearGradient(0,-80,0,-60);
          g.addColorStop(0,col+'00');g.addColorStop(1,col);
          return g;
        };
        draw(body,tint(colors[0]),trunk?null:deep,.45);
        const lit=tint(colors[1]);
        c.save();c.clip(body);
        const strips=fine?20:8;
        for(let i=0;i<strips;i++){
          const low=-1+2*i/strips,high=low+2/strips;
          const p=new Path2D();
          stripe(p,low);stripe(p,high,0,n,true);p.closePath();
          const val=.06+.93*Math.pow(Math.max(0,1-Math.abs(low+.33)*.9),1.58);
          c.globalAlpha=val;draw(p,lit,lit,.34);
        }
        c.globalAlpha=1;
        const count=trunk?(fine?36:18):horn?9:7;
        if(fine||horn||trunk){
          for(let i=trunk?Math.ceil(.15*count):1;i<count;i++){
            const idx=Math.floor((i+.16*sin(i*342))*n/count);
            const [x,y,a,b]=edge[idx],s=trunk?.26:.36;
            c.beginPath();c.moveTo(x-a*.85,y-b*.85);
            c.quadraticCurveTo(x+b*s,y-a*s,x+a*.94,y+b*.94);
            c.lineWidth=trunk?.44:horn?.88:.29;
            c.strokeStyle=trunk?'#27191093':horn?'#32221d7e':'#89593643';c.stroke();
            c.save();c.translate(-b*.062,a*.062);
            c.lineWidth=trunk?.26:.25;c.strokeStyle=trunk?'#ffdb9d57':'#fff3bb76';c.stroke();c.restore();
          }
        }
        if(fine&&!far){
          for(let j=0;j<(trunk?31:21);j++){
            const p=new Path2D(),a=Math.floor((trunk?.16+noise(j)*.62:noise(j)*.8)*n),l=3+Math.floor(noise(j+.22)*.44*n);
            stripe(p,noise(j+.77)*1.94-.97,a,Math.min(n,a+l));
            draw(p,null,j%2?'#fff2cb4d':'#46201038',.1+noise(j+.9)*.17);
          }
        }
        if(far){c.fillStyle='#28161162';c.fillRect(15,-110,120,135)}
        c.restore();
      }
      const wool=rhino||mammoth,deep=rhino?'#302523':mammoth?'#311d19':'#403735',
        mid=rhino?'#806349':mammoth?'#784123':'#857769',
        hi=rhino?'#b69672':mammoth?'#bc8043':'#c0ae91';
      // Broad, weight-bearing feet. The leg contour follows the knee/hock,
      // while the sole rolls independently during the recovery stroke.
      function leg(x,hind,far){
        const q=phase+(far?.5:0)+(hind?.25:0);
        const [dx,rise,roll]=stride(q,40,6+effort*2.6,far,hind,.66);
        const load=1-Math.min(1,-rise/4),offset=far?-1.65:0;
        x+=layer(14,far)+(far?4:0);
        const hip=(rhino?-45:-51)+bob;
        const X=x+dx+(hind?-4:1),Y=rise+offset;
        const j=x+.5*dx+(hind?-3:1)+(hind?1:-1)*rise*.72,k=-24+rise*.55;
        const thick=hind?15.8:13.9,r=rhino?7.2:8.4;
        const skin=new Path2D();
        skin.moveTo(x-thick,hip);
        skin.bezierCurveTo(x-thick+1,hip+10,j-r-2,k-6,j-r-1,k);
        skin.quadraticCurveTo(j-r,k+5,X-r*.85,Y-6);
        skin.lineTo(X+r*.82,Y-6);
        skin.bezierCurveTo(X+r,Y-11,j+r+1,k+6,j+r+1,k);
        skin.bezierCurveTo(j+r+2,k-7,x+thick,hip+9,x+thick,hip);
        skin.bezierCurveTo(x+thick,hip-20,x-thick,hip-20,x-thick,hip);
        skin.closePath();
        groundContact(X+1,offset,r+5,load);
        const edge=ramp(c.createLinearGradient(j-r-4,k,j+r+4,k-(X-x)*.65),
          far?[dark,deep,'#573e31',deep,dark]:[deep,mid,mid,hi,mid,deep]);
        draw(skin,edge);
        if(!far)at(x,hip-10,0,()=>oval(0,0,17,15,light(0,0,16,mid,mid+'96',mid+'00')));
        c.save();c.clip(skin);
        c.fillStyle=grad(hip-16,Y-4,mid+'6c',mid+'00',deep+'6c',deep+'34',dark+'7a');
        c.fillRect(x-42,hip-18,84,75);
        at(j,k,Math.atan2(j-X,Y-7-k),()=>{
          path('M-12 -6 Q-2 2 12 -7 L10 -1 Q1 5 -11 0Z','#21171437');
          line('M-7 -2 Q-1 1 7 -2 M-7 .8 Q-2 4 5 1 M-4 3.6 Q0 6 4 4',far?'#170e0d78':'#2e150e85',.8);
          line('M-7 -1 Q-1 2 7 -1 M-5 2 Q-1 4 4 2 M6 -7 Q9 0 5 12','#ffdcab45',.64);
          if(fine&&!far){
            line('M-4 -5 Q1 -3 6 -5 M-6 5 Q-1 8 5 6 M-4 8 L1 9','#33181685',.37);
            if(wool)fur('M-12 -25 L13 -25 L11 10 L-9 12Z',-12,-25,25,37,mammoth?4.9:3.2,155,-.38);
          }
        });
        if(!far)at(x,hip,.078*sin(tau*(phase+(hind?.25:0))),()=>{
          const g=light(0,-3,19,mid,mid+'db',mid+'00');
          oval(0,-3,19,19,g);
          path('M-10 -10 Q3 -21 11 -8 Q18 5 7 19 Q11 7 8 3 Q6 -9 -10 -10',
               grad(-12,19,'#ffcd8d00','#ffce8239','#ffe3aa00'));
          line('M-10 -11 Q-17 0 -8 13 M-8 -8 Q-12 -2 -9 7 M-5 8 Q-6 13 1 18','#301c1454',.82);
          line('M4 -13 Q16 -6 9 14 M-8 9 Q-7 14 0 17','#fbd89652',.79);
          if(wool){
            const patch='M-17 -14 Q-8 -24 14 -16 Q17 -2 11 22 L-11 23Z';
            fur(patch,-17,-17,34,42,mammoth?6.2:4,109,-.39);
            if(fine)fur(patch,-17,-18,34,43,2.55,226,-.22);
          }else if(fine){
            line('M-12 -4 Q-13 5 -8 10 M-10 -12 Q1 -17 7 -12 M4 14 Q7 15 10 9 M-4 13 Q1 17 5 17','#44352870',.42);
          }
        });
        c.restore();
        at(X,Y,roll,()=>{
          // Round pad with spreading sidewalls. The central toe is
          // especially broad in the rhinoceros.
          const pad='M-7 -13 Q-6 -8 -9 -4 Q-11 -1 -7 -.42 Q-.3 .12 8.5 -.32 Q13 -.6 10 -5 Q7 -9 7 -13Z';
          const pigment=far?grad(-14,0,deep+'00',deep,dark):grad(-13,0,mid+'00',mid,deep,dark);
          path(pad,pigment);
          line('M-8 -2 Q0 -.58 10.5 -2.3',far?dark:'#281a16',1.3);
          line('M-6 -10 Q1 -7.2 6.7 -9.9 M-7 -8.7 Q0 -5.8 7 -8.2','#23171777',.65);
          if(!far)line('M-4 -7.4 Q1 -5.6 6 -7.4 M-7 -5 L-5 -6','#dbc8ab89',.55);
          const nail=far?grad(-4,0,'#4a372c','#796451','#392d25'):
            grad(-4,0,'#755d48','#c1a37f','#a38161','#4a3327');
          const hoof=rhino?'M-2.8 -.9 Q-2.3 -4.8 -.9 -5.1 Q1.9 -5.4 2.55 -.9 Q.25 -.3 -2.8 -.9Z':
            'M-2 -.8 Q-2.5 -4.4 -.45 -4.4 Q1.9 -4.4 2 -.78 Q.2 -.24 -2 -.8Z';
          for(let i=-1;i<=1;i++){
            const u=2.7+(rhino?5.18:4.35)*i+layer(2.2,far);
            const w=(rhino?(i?.89:1.18):(i?.86:1))*(1-.1*i);
            at(u,-.05,i*.12,()=>{
              path(hoof,nail,dark,.42);
              if(!far){
                line('M-1.2 -3.4 Q-.6 -4 .13 -3.7','#fff3cc8c',.39);
                if(fine)line('M-.49 -3.37 L-.72 -1.32 M.3 -3.8 L.49 -2.2','#5d392964',.21)
              }
            },w,rhino?(i?1.02:1.26):i?.88:1);
          }
          if(fine&&!far&&wool)fur('M-6 -12 L6 -12 L6 -8 L5 -9 L4 -6 L-4 -8 L-6 -7Z',-8,-14,16,10,3.1,80,-.17);
        },(rhino?.86:.94)+load*.05,1-.045*load);
      }
      const rear=rhino?-64:-62, front=rhino?19:10;
      leg(rear,true,true);leg(front,false,true);
      at(0,bob,0,()=>{
        at(-79,-66,.1*sin(t*2),()=>{
          line('M0 0 Q-8 7 -8 21 T-13 36',deep,2.6);
          path('M-11 32 Q-11 39 -18 43 L-16 40 L-20 42 L-15 34 Z',dark)
        });
        const body=rhino?'M-85 -54 C-84 -72 -74 -78 -56 -75 C-24 -70 -15 -89 7 -86 C26 -84 36 -78 47 -67 L44 -43 C36 -34 22 -30 8 -32 C-14 -23 -38 -24 -62 -33 Q-84 -33 -85 -54Z':mammoth?
          'M-85 -60 C-85 -87 -57 -83 -30 -96 Q-3 -110 20 -99 Q31 -96 47 -97 L52 -58 Q30 -36 9 -30 Q-24 -25 -47 -31 Q-80 -32 -85 -60Z':
          'M-85 -59 C-87 -85 -57 -98 -35 -93 C-10 -90 11 -99 28 -87 L44 -78 L33 -43 Q7 -28 -22 -30 C-47 -29 -81 -30 -85 -59Z';
        path(body,grad(rhino?-86:-101,-28,hi,mid,mid,deep),deep,.6);
        if(rhino)path('M-56 -75 Q-44 -66 -46 -50 L-44 -47 L-43 -51 L-38 -39 L-40 -47 L-34 -27 Q-19 -25 -7 -28 L-13 -45 L-10 -42 Q-19 -68 -9 -82 Q-30 -73 -56 -75','#3226248e');
        if(wool){
          fur(body,-85,-104,125,78,mammoth?7:4,380);
          // Short undercoat below longer, draping guard hairs.
          if(fine){
            fur(body,-85,-104,128,82,2.1,1860,-.51);
            fur(body,-85,-110,128,85,mammoth?9.1:6.3,670,-.43);
            c.save();c.clip(shape(body));
            const hair=new Path2D();
            for(let j=0;j<415;j++) {
              const x=noise(j+6)*88-56, y=-93+noise(j+.56)*61;
              hair.moveTo(x,y);
              hair.bezierCurveTo(x-2,y+2,x-2.4,y+5,x-1+noise(j+.11),y+7);
            }
            draw(hair,null,'#ffde9d69',.19);c.restore();
          }
          for(let i=0;i<44;i++){
            const x=-58+i*1.93,y=-32+3*cos((x+25)*.055);
            at(x,y,.11*sin(phase*tau+i*.22)+.05*sin(i*5),()=>{
              path('M-3 -5 Q-2 1 -3 7 L2 1 L3 -5',i%3?'#39241cd9':'#482d20');
              if(fine)line('M-1 -4 Q-1 2 -3 7 M2 -5 Q1 2 -1 6','#b875435e',.31);
            },1,(mammoth?1.26:.56)*(.81+.37*sin(i*8)));
          }
        }else{
          c.save(); c.clip(shape(body));
          // Subtle wrinkles converge around the moving shoulders and flank.
          oval(-32,-67,56,48,light(-32,-67,53,'#edcd9738','#f4cf9316','#30171046'));
          for(let i=0;i<19;i++){
            const x=-63+3.7*i+1.3*sin(i*48),z=-77+8*cos(i*4.5);
            at(x,z,.26*sin(i*.36)+.04*sin(i*4),()=>{
              line('M0 0 Q-3 10 2 25 M1.5 22 Q4 32 7 34','#39252135',.58);
              line('M.66 0 Q-2.3 10 2.7 25','#f9dcae36',.45);
              if(fine)line('M-1 2 Q-4 10 -1 19 M1.1 12 Q1 16 3 19 M4 25 Q4 29 6 30','#30221b35',.28);
            },.7+noise(i+21)*.71,.4+.68*noise(i+1));
          }
          if(fine){
            const dots=[new Path2D(),new Path2D()];
            for(let j=0;j<1080;j++){
              const u=noise(j)*112-83,v=-93+noise(j+.12)*62;
              const p=dots[j%2];p.moveTo(u,v);p.lineTo(u+.38,v+.69*noise(j+.3));
            }
            draw(dots[0],null,'#36221c51',.25);draw(dots[1],null,'#f5d49d58',.28);
          }
          c.restore()
        }
      });
      leg(rear,true,false);leg(front,false,false);
      at(24,-59+bob,nod,()=>{
        c.translate(-24,59);
        const ivory=['#9b734b','#fff5cc'],keratin=['#413327','#cbaa7a'];
        if(rhino){
          path('M30 -63 Q23 -78 32 -78 Q38 -74 38 -63',deep);
          const face='M17 -55 Q18 -72 36 -70 L47 -65 Q58 -66 69 -58 L78 -56 Q88 -56 88 -45 L84 -41 Q82 -35 74 -36 L52 -40 L36 -43 Q23 -48 17 -55Z';
          path(face,grad(-70,-36,hi,mid,deep));
          fur(face,20,-70,68,35,4,124,-.65);
          if(fine)fur(face,16,-72,70,40,2.23,442,-.5);
          at(layer(9),0,0,()=>{
            const ear='M39 -64 Q28 -80 39 -78 Q47 -71 43 -64Z';
            path(ear,grad(-78,-64,mid,deep,mid),deep,.65);
            path('M36 -76 Q43 -72 40 -66 Q36 -69 36 -76',light(38,-73,7,'#ab7557','#45281f',deep));
            line('M37 -76 Q42 -73 41 -67 M36 -75 Q36 -70 39 -67',hi,.72);
            if(fine){
              fur(ear,32,-79,12,17,2.33,84,-.41);
              line('M34 -76 Q39 -78 42 -71 M38 -69 Q39 -66 40 -66','#f3cd8c99',.5);
            }
            line('M56 -59 Q47 -60 46 -49 M53 -61 Q45 -60 44 -52','#38221f7e',1.2);
            line('M51 -56 Q54 -60 58 -55 M50 -53 Q55 -50 58 -53','#ffcd9265',.72);
            eye(54,-55,1.65);
          });
          // Compressed nasal horn with transverse banding and a smaller
          // frontal horn. Both are centred on the sagittal plane.
          ribbon([54,-63,55,-67,55,-72,54,-77],5.4,.32,keratin,'horn');
          ribbon([73,-52,86,-65,93,-77,97,-89],8.1,.38,keratin,'horn');
          path('M63 -56 Q67 -63 73 -58 Q80 -55 83 -50 L77 -48 L68 -51Z',grad(-60,-48,hi,mid,mid+'00'));
          line('M64 -57 Q74 -54 82 -50 M50 -62 Q55 -60 59 -60','#3c261dcc',1.35);
          line('M66 -58 Q75 -55 81 -52 M50 -63 Q55 -61 59 -61','#dab583db',.78);
          oval(82+layer(4),-48,3.65,2.5,deep,-.3);
          oval(82+layer(4),-48,2.57,1.56,'#1d1712',-.3);
          at(65,-42,.045*bite,()=>{
            path('M0 0 Q12 -1 21 -2 Q17 8 8 5',mid,deep,.7);
            line('M0 0 Q12 2 21 -1',dark,1.18);
            if(fine)for(let j=0;j<14;j++)oval(8+noise(j)*11,1+3*noise(j+.3),.22,.19,deep);
          });
        }else{
          const jawPitch=.031*bite;
          // Long mandibular symphysis and paired lower incisors in
          // Gomphotherium. Offset paired teeth in depth for the oblique view.
          if(!mammoth)at(39,-58,jawPitch,()=>{
            path('M-9 -5 Q8 -3 31 7 L34 9 Q30 16 22 13 L-6 8Z',grad(-6,13,mid,deep,mid),deep,.65);
            line('M1 1 Q17 7 32 9','#241e1bbb',1.08);
            line('M3 7 Q21 15 31 12','#ccab836a',.8);
            c.translate(-39,58);
            at(layer(5,true),0,0,()=>ribbon([66,-50,74,-48,86,-48,93,-51],2.42,.64,ivory,'ivory',true));
          });
          at(layer(9,true),0,0,()=>{
            if(mammoth)ribbon([46,-64,63,-27,89,-28,98,-61],5.2,.37,ivory,'ivory',true);
            else ribbon([51,-69,72,-68,84,-64,95,-57],4.78,.46,ivory,'ivory',true);
          });
          const face=mammoth?'M18 -94 C30 -110 44 -114 54 -102 Q61 -94 61 -82 L67 -67 L54 -56 L44 -54 Q16 -56 18 -94':
          'M16 -85 Q40 -103 55 -88 Q62 -81 62 -70 L59 -63 L46 -56 Q14 -52 16 -85';
          path(face,light(47,-90,41,hi,mid,deep));
          if(wool){
            fur(face,18,-108,47,54,5,94);
            if(fine)fur(face,18,-109,50,61,2.82,564,-.49);
          }
          ribbon([54,-82,65,-64,56+sway,-6+13*action,tip,bottom],9.35,2.85,
            [deep,mid],'trunk');
          // Small projection and opposing lobe visible in profile at the tip.
          const pitch=Math.atan2(bottom+6-13*action,tip-56-sway);
          at(tip,bottom,pitch,()=>{
            oval(-.4,.32,1.6,2.86,deep);
            oval(.36,.38,.59,1.52,'#241a14');
            at(-1.9,-2.24,.11+bite*.2,()=>{
              path('M0 -.89 Q2 -1.31 5 -.66 Q5.45 .01 4.5 .44 L.2 1.55',mid,deep,.31);
              line('M0 -.79 Q2 -1.16 4 -.56',hi,.24);
            });
            path('M-2 .68 Q2 -.38 2.16 1.4 Q1.48 3.33 -2 2.75',mid,deep,.3);
          });
          if(!mammoth)at(39,-58,jawPitch,()=>{
            c.translate(-39+layer(5),58);
            path('M33 -60 Q46 -54 69 -48 Q72 -45 69 -42 Q40 -43 33 -53Z',grad(-56,-41,deep,mid,deep));
            line('M44 -50 Q52 -47 68 -45','#e1ccaa63',.6);
            ribbon([65,-45,76,-43,86,-43,96,-46],2.98,.61,ivory,'ivory');
            path('M61 -49 Q72 -50 67 -42 Q57 -42 54 -45',grad(-49,-42,mid,deep));
            line('M61 -48 Q70 -49 67 -42','#472d25a3',.72);
          });
          at(layer(9),0,0,()=>{
            if(mammoth)ribbon([41,-63,50,-30,96,-12,96,-57],5.47,.3,ivory,'ivory');
            else ribbon([43,-62,61,-62,79,-58,92,-50],4.87,.43,ivory,'ivory');
            path('M32 -65 Q41 -55 48 -61 Q49 -68 41 -71',grad(-71,-59,mid+'00',mid,deep));
            if(fine)for(let k=0;k<24;k++){
              const u=noise(k+.38);
              oval(37+u*10,-64+1.4*sin(k*6),.27,.34,'#ffefb04f');
            }
            line('M36 -63 Q40 -56 48 -61','#301b13a3',.78);
            if(!mammoth)line('M48 -64 Q73 -62 91 -51','#804623a1',.96);
            const flare=.09*sin(t*2.4+seed)+.12*action;
            at(29,-88,flare,()=>{
              oval(-7,10,15,18,light(-7,10,16,'#23120ecc','#24130d72','#29191200'));
            },mammoth?.88:1.35,mammoth?.82:1.34);
            at(29,-88,flare,()=>{
              const pinna='M5 2 C-7 -8 -20 -3 -15 9 Q-13 25 -5 26 Q3 19 5 2Z';
              path(pinna,light(-4,7,19,mid,deep),deep,.67);
              path('M1 4 Q-16 -2 -12 10 Q-7 24 -3 18 L-3 9',grad(0,20,deep,'#af7061',deep));
              line('M1 1 Q-16 -3 -12 11 M-12 12 Q-9 22 -6 23',hi,1);
              line('M1 5 Q-4 6 -8 17 M1 4 Q-6 4 -11 10 M2 7 Q-3 12 -4 20','#cf98619e',.72);
              if(fine){
                if(mammoth)fur(pinna,-16,-5,22,34,2.4,154,-.22);
                line('M2 2 Q-12 -4 -14 5 M-13 10 Q-12 20 -6 24 M-2 21 Q2 15 3 7','#ffdc9b92',.42);
                line('M-9 6 Q-12 10 -9 13 Q-7 16 -6 13 M-3 12 Q-1 8 -1 6','#3d241baa',.31);
                line('M-1 5 Q-7 3 -11 6 M-5 6 L-8 5 M-6 9 L-10 9 M-5 12 L-7 12 M-6 12 L-8 15 M-3 14 L-5 18','#ffb67497',.25);
                line('M-1 5 Q-4 8 -4 14 M-2 5 Q-6 6 -8 11 M-5 8 Q-5 12 -7 15','#573023bd',.54);
                if(mammoth)for(let i=0;i<14;i++){
                  const y=3+1.21*i;
                  at(-15+.38*y,y,0,()=>line('M0 0 Q-1 2 -1 3','#bc844fba',.29));
                }
              }
            },mammoth?.88:1.35,mammoth?.82:1.34);
            if(wool)for(let j=0;j<7;j++)at(20+j*4,-97+sin(j)*4,.1,()=>line('M0 0 Q-3 4 -3 8','#dbaf7b59',.76));
            oval(45,-78,7,7,light(45,-78,7,mid,mid+'b5',mid+'00'));
            line('M39 -81 Q45 -84 50 -81 M40 -78 Q42 -74 49 -75',deep,1.07);
            line('M40 -82 Q46 -85 50 -82 M43 -74 Q46 -72 49 -74','#f4d3978c',.6);
            eye(46,-78,1.7);
          });
        }
      });
    }

    function equid(){
      const phase=t*(early?1.08:1),b=sin(phase*tau*2)*1.3;
      const fine=c.canvas.id==='large',detail=pose.detail||0;
      const mid=early?'#985732':'#be8852',hi=early?'#cf935d':'#f1cb8e';
      const coat=grad(-94,-45,hi,mid,mid,'#eed5ac','#5b3425');
      function leg(x,hind,far){
        let [dx,dy]=pose.ground?stride(phase+(far?.5:0)+(hind?.25:0),early?50:60,10+4*effort,far,hind):
          foot(phase+(far?.5:0)+(hind?.25:0),early?30:36,10+4*effort);
        x+=layer(9,far)+(far?3:0);
        if(far)dy-=1.35;
        const a=x+dx+(hind?-5:3),j=x+.41*dx+(hind?-10:1)+dy*(hind?.78:-.7);
        const k=-29+dy*.55;
        const f=far?'#452e24':grad(-69,0,mid,'#825033','#322220','#211918');
        segment(x,-66+b,x+(hind?6:-4)+dx*.25,-47+dy*.3,hind?15:10,7,f);
        segment(x+(hind?6:-4)+dx*.25,-47+dy*.3,j,k,7,4,f);
        segment(j,k,a-3,dy-8,3.6,2.9,f);
        // Each distal digit has its own shaft and keratin cap. Spread the
        // digits in an oblique view so a side-on silhouette cannot hide one.
        const pitch=dy*(hind?.018:.016);
        at(a,dy,pitch,()=>{
          const digits=early?(hind?[[-4.9,-.72,.82],[4.43,-.63,.83],[0,0,1.09]]:
            [[-7.28,-2.25,.62],[-3.99,-.68,.81],[4.53,-.61,.82],[.24,0,1.04]]):
            [[-5.75,-6.8,.7],[4.17,-6.2,.69],[0,0,1.78]];
          path('M-6 -11 Q-4 -15 -1 -12 Q3 -10 3 -6 L-1 -4 L-5 -7Z',
            far?dark:grad(-13,-5,'#835134','#492f26','#33231f'));
          for(const [tip,base,width] of digits){
            const main=width>1,off=tip*.35-1.44;
            const high=(main?4.68:3.76)*(main&&!early?1.24:1);
            const height=base-high,twist=.058*tip;
            const tendon=far?dark:grad(-12,base,'#513126','#956947','#c69b72','#4f3025');
            segment(off,-11.7,tip-.56,height,1.89*width,1.56*width,tendon);
            if(fine&&!far){
              c.beginPath();c.moveTo(off-.28*width,-11.7);
              c.quadraticCurveTo(off-.48*width,(-12+height)/2,tip-.92*width,height);
              c.strokeStyle='#ffd9998a';c.lineWidth=.44;c.stroke();
            }
            at(tip,base,twist,()=>{
              const hoof=far?'#2d201e':grad(-5,0,'#291e20','#b49878','#72584a','#45342b','#2b2222');
              const shell='M-1.77 -4.28 Q-.65 -5.12 .84 -4.48 Q2.12 -2.74 2.43 -.48 Q2.27 .24 -1.87 -.13 Q-2.45 -.99 -1.77 -4.28Z';
              path(shell,hoof,'#21181a',.33);
              if(!far){
                line('M-1.72 -4.08 Q-.37 -4.9 .94 -4.26','#daba90',.42);
                line('M-1.84 -.57 Q.06 -.22 2.21 -.65','#c09d74',.21);
                if(fine){
                  for(let q=0;q<8;q++)at(-1.57+q*.35,-3.94,(-q+2)*.043,()=>{
                    line('M0 0 Q-.1 1.27 .05 3.14',q%2?'#28161266':'#ffde9e6b',.105)
                  });
                  line('M-1.95 -1.22 Q-.07 -.85 2.05 -1.49','#16101577',.16);
                  line('M-1.93 -2.6 Q-.58 -2.27 1.54 -2.92','#2313186b',.14);
                }
              }
            },width,high/4.48)
          }
        });
        if(!far)at(j,k,Math.atan2(j-a+3,dy-8-k),()=>{
          line('M2 1 Q3 4 1 14 M-2 1 L-2 13','#ffce8859',.7)
        })
      }
      // Isolate the near foot so the opposite toes cannot be counted twice.
      if(!detail){leg(-47,true,true);leg(25,false,true)}
      at(0,b,0,()=>{
        at(-57,-82,.08*cos(t*3+seed)+.15*effort,()=>{
          path('M0 0 Q-10 -5 -17 11 C-24 27 -22 44 -40 53 Q-29 54 -23 47 L-27 56 Q-11 48 -11 23 Q-9 7 2 8',grad(0,55,dark,'#4e3224','#21181b'));
          for(let i=0;i<6;i++)line(`M-3 3 C${-26+i} 12 -10 41 ${-24-i*3} ${51+i*.8}`,'#9f674b75',.75)
        });
        const body=early?'M-67 -70 C-67 -89 -49 -99 -26 -98 C-6 -98 19 -92 37 -90 Q48 -79 40 -63 C27 -45 1 -40 -23 -46 Q-54 -50 -67 -70Z':'M-67 -70 Q-66 -96 -39 -91 Q-13 -85 8 -92 Q24 -99 37 -90 Q48 -79 40 -63 C27 -45 1 -40 -23 -46 Q-54 -50 -67 -70Z';
        path(body,coat,'#532f21',.75);
        path(body,light(-47,-68,39,'#f7c58733','#65391e00','#42190432'));
        fur(body,-69,-99,116,57,3,170,-.65);
        if(fine)fur(body,-69,-99,116,57,1.93,970,-.9);
        line(early?'M-55 -89 Q-33 -104 5 -91':'M-43 -91 Q-9 -84 12 -92','#371e16a0',1.4);
        if(early) for(let i=0;i<16;i++) oval(-57+i*5,-79+7*(i%2)+2*sin(i*14),1.6,2.4,'#f5d2a494',.48);
        line('M-18 -50 Q4 -47 18 -59 M-51 -87 Q-35 -81 -32 -69','#fff1c554',1.65);
        // Keep the muzzle clear of the toes in both foot inspections.
        const grazing=detail?0:action;
        const crop=grazing*(1.285-.038*Number(early));
        const nod=.055*cos(phase*tau)*(1-grazing)+.015*grazing*sin(t*7.6+seed);
        at(20,-71,crop+nod,()=>{
          const neck='M-11 -19 Q4 -18 23 -44 Q35 -58 52 -45 L54 -30 Q40 -28 32 -5 Q22 14 5 16 L-9 6Z';
          path(neck,grad(-49,12,mid,hi,mid,'#915639'));
          fur(neck,-8,-48,55,63,4,86,-.55);
          line('M37 -36 Q27 -10 13 2 M34 -35 Q27 -16 20 -13','#67351c70',1.4);
          if(fine)fur(neck,-8,-49,63,66,1.88,362,-.62);
          path('M-11 -19 Q4 -26 14 -44 Q27 -59 48 -51 L43 -47 Q28 -48 17 -30 L15 -33 Q11 -21 -11 -19',dark);
          for(let i=0;i<23;i++)at(3+1.68*i,-28-22*sin(i*.083),-.28,()=>{
            path('M2 2 Q-3 -2 -4 -5 Q-5 -1 -2 3Z','#36231d');
            line('M0 1 Q-2 -2 -3 -4','#f2c7984c',.54)
          });
          at(49+layer(4,true),-45,.13*cos(t*3.5+seed),()=>path('M-3 0 Q-3 -8 4 -13 Q5 -4 2 0Z',dark));
          const face='M38 -45 Q50 -52 57 -42 L77 -20 Q79 -12 70 -10 Q62 -9 51 -22 Q32 -23 35 -38Z';
          path(face,grad(-47,-9,hi,mid,'#603927',dark),'#512f23',.5);
          if(fine)fur(face,34,-47,45,37,1.45,260,.52);
          path('M55 -42 Q66 -32 74 -22 L69 -22Z','#e9c895c7');
          path('M64 -19 Q70 -25 77 -20 Q80 -13 72 -10 Q66 -10 63 -14Z',grad(-23,-10,'#73533f','#48342f','#32211c'));
          at(41+layer(5),-46,-.15+.19*sin(t*3.7+seed),()=>{
            path('M-2 1 Q-5 -4 -3 -15 Q5 -10 3 0Z',dark);
            line('M0 -2 L-2 -11','#c38f69',1.3)
          });
          at(layer(6),0,0,()=>{
            line('M40 -34 Q42 -24 50 -27 M48 -38 Q51 -41 56 -38','#582d1d9c',1.1);
            eye(51,-36,1.74);
            line('M54 -32 Q58 -29 61 -29','#f3c5808c',1.1)
          });
          oval(73+layer(2),-18,3.01,1.94,'#c590637c',.31);
          oval(73+layer(2),-18,2.55,1.65,dark,.3);
          if(fine)for(let j=0;j<9;j++)at(68+sin(j*9)*3,-14+cos(j)*1.87,-.61+.17*j,()=>{
            line('M0 0 Q1 1 2.1 3','#e0c29896',.17);
          });
          at(64,-14,.09*grazing*sin(9*t),()=>line('M0 0 L10 2',dark,.96));
        },1,early?.74:1)
      });
      leg(-47,true,false);leg(25,false,false);
      for(const x of [-47,25])at(x+layer(9),-68+b,x>0?.18:-.14,()=>{
        const r=x>0?15:19;
        oval(0,0,r,r,light(0,0,r,mid,mid+'e8',mid+'00'));
        line('M-9 -8 Q-14 3 -4 16','#62361d5e',1.2);
        line('M2 -12 Q12 -3 8 9','#ffd79375',1.4)
      })
    }
    function gastornis(){
      const fine=c.canvas.id==='large';
      const phase=t*.82,b=sin(phase*tau*2)*(2+effort), hip=4+layer(12);
      function leg(far) {
        let [a,d]=pose.ground?stride(phase+(far?.5:0),50,10+5*effort,far):foot(phase+(far?.5:0),30,10+5*effort);
        if(far)d-=1.3;
        const root=4+layer(12,far), x=root+(far?4:-3)+a, h=root+a*.46-18+d*.22;
        const f=far?'#3c2b23':grad(-71,0,'#5d3929','#37251e','#8f6c4a','#7e5631');
        segment(root,-66+b,h,-31+d*.44,14,7,f);
        segment(h,-31+d*.44,x,-7+d,7,5,f);
        if(!far)at(h,-31+d*.44,Math.atan2(h-x,24+d*.56),()=>{
          for(let i=0;i<9;i++)at(0,2+i*2.4,0,()=>{
            line('M-4 0 Q1 1.3 5 0','#452c1f99',1.05);
            line('M-2 1 Q2 2 4 1','#ffcd858a',.76)
          })
        });
        at(x,d,d*.013,()=>{
          // Three forward digits with broad, triangular nails as preserved in
          // gastornithid tracks. Show the foot in a slightly oblique view.
          for(const [tx,ty,width] of [[14,-8.6,.84],[22,-4.15,1],[10,-.13,.94]]){
            const pad=far?'#443127':grad(ty-6,ty,'#c19865','#a77f53','#805432','#4e3426');
            segment(-1,-5.83,tx-3.3,ty-2.39,3.75*width,2.21*width,pad);
            const scale=(tx-2.5)/6;
            if(!far)for(let j=0;j<6;j++){
              const u=(j+.48)/6;
              at(-1+scale*(j+.48),-5.83+u*(ty+3.44),.13+u*.14,()=>{
                line('M0 -1.86 Q-.46 -.66 0 1.49','#4d3324ba',.35);
                line('M.49 -1.91 Q0 -.7 .35 1.42','#f5cb8999',.3);
                if(fine){
                  oval(.97,-1.22,.41,.3,'#fddea88c');
                  oval(1.1,-.32,.39,.39,'#38221d63');
                }
              },width)
            }
            at(tx-3.62,ty,0,()=>{
              path('M-.7 -4.64 Q2.37 -4.5 4.35 -.45 Q2.19 .18 -.99 -.15 Q.86 -2.09 -.7 -4.64Z',
                far?'#2f201a':grad(-4.5,0,'#bd9465','#e0bf8b','#996f4f','#483126'),dark,.34);
              if(!far)line('M.29 -3.79 Q2.41 -2.75 3.1 -1.05 M.63 -2.58 L1.92 -1.32','#fff2c199',.29);
            },width)
          }
        })
      }
      if(pose.detail!==2)leg(true);
      at(0,b,0,()=>{
        const p='M-88 -76 Q-70 -84 -61 -99 Q-39 -122 3 -116 C37 -117 18 -154 52 -164 L66 -145 C49 -137 64 -107 55 -82 Q47 -54 11 -52 Q-27 -43 -56 -69 L-76 -64 L-65 -74Z';
        path(p,grad(-156,-52,'#c18e59','#724027','#985a32','#513328','#302523'),dark,.7);
        fur(p,-80,-163,150,120,8,440,-.68);
        if(fine)fur(p,-80,-162,150,120,3.67,1420,-.5);
        // Overlapping feather rows on the reduced wing move with the shoulder.
        at(-18+layer(9),-88,.04*sin(t*4+seed),()=>{
          for(let row=0;row<3;row++)for(let i=0;i<12-row;i++){
            const x=-32+i*5+row*3, y=9*sin(i*.28)-row*9;
            at(x,y,.82+.16*cos(i*.3),()=>{
              path('M0 0 Q-8 15 0 27 Q8 13 0 0',grad(0,27,'#96623e00',row===2?'#a46336':'#774429','#33251e'));
              line('M0 6 Q-1 16 0 24','#f6cb8645',.75)
            })
          }
        });
        for(let i=0;i<12;i++)at(30+14*sin(i*.54),-134+i*5,.27,()=>{
          line('M0 0 Q3 7 3 12','#ffeac53d',1.15)
        });
        const scan=action*sin(t*2.9+seed);
        at(46+4*scan,-148+3*cos(phase*tau)+action*3,.07*cos(phase*tau)+.23*scan-.10*action,()=>{
          path('M-22 -4 Q-16 -31 10 -25 Q26 -21 21 -3 Q8 10 -7 12 Q-24 9 -22 -4Z',light(4,-24,32,'#d7a461','#a06137','#563328'));
          if(fine)fur('M-22 -4 Q-16 -31 10 -25 Q26 -21 21 -3 Q8 10 -7 12 Q-24 9 -22 -4Z',-22,-26,44,39,2.34,251,-.73);
          const gape=.064*action*(1+sin(8*t+seed));
          path('M10 -2 Q27 -6 50 6 Q32 12 13 6Z','#37201b');
          at(10,0,gape,()=>{
            path('M-1 -1 Q19 -2 40 6 Q32 12 14 12 Q2 11 -1 3Z',
              grad(-1,12,'#532e22','#a56338','#d59a5d','#74412a'),dark,.68);
            line('M4 4 Q22 11 38 6 M12 9 Q21 12 31 9','#f5c5898f',.65);
          });
          const bill='M11 -17 C33 -29 54 -14 51 7 Q41 3 25 2 Q16 2 9 3 Q15 -7 11 -17Z';
          path(bill,grad(-22,6,'#fff1b2','#e1a459','#c68843','#a95d32','#613526'),dark,.78);
          c.save();c.clip(shape(bill));
          path(bill,light(46,-5,16,'#eece8b78','#d2783436','#67332118'));
          if(fine)for(let j=0;j<35;j++)at(13+j*1.22,-19+1.87*sin(j*2.35),-.29-.011*j,()=>{
            line('M0 -7 Q-2 6 -1 32',j%3?'#fff5c643':'#78402755',.18+.14*cos(j*.73));
          });
          line('M13 -16 Q35 -26 47 -6 M14 -14 Q31 -22 44 -7','#fff2baae',.82);
          line('M14 1 Q31 -2 51 5','#2a1918af',.85);
          line('M17 -.55 Q34 -3 51 4','#f5db9fbd',.67);
          c.restore();
          at(23+layer(3),-12,-.12,()=>{
            oval(0,.42,5.9,2.23,'#eca963');
            oval(0,0,5.24,2.04,'#723e24');
            oval(.26,.22,3.77,1.13,'#2e1a18');
            line('M-4.93 -.37 Q-.63 -3.22 4.69 -.94','#ffe5a899',.44);
          });
          at(layer(6)+1.5*scan,0,0,()=>{
            line('M-6 -13 Q2 -20 10 -13','#744022',2.5);
            line('M-5 -7 Q1 -2 6 -5','#f6d194',1);
            oval(1.48,-9.59,5.27,4.84,'#3c221d84');
            eye(2,-10,2.9);
            if(fine)for(let j=0;j<16;j++)at(2,-10,j*.384,()=>{
              line('M5.15 -.18 L6.7 .29','#f6b8738f',.3)
            });
          })
        })
      });
      leg(false);oval(hip,-68+b,18,18,light(hip,-68+b,18,'#543328','#553022bd','#5a302100'));
      at(hip,-68+b,0,()=>fur('M-14 0 Q0 -20 13 0 L-6 24 L-17 24Z',-17,-8,30,33,5,62,-.73))
    }

    function basilosaurus(){
      // Body deforms dorsoventrally as the tail beats.
      const sweep=t*2.9;
      const y=x=>sin(sweep+x*.047)*Math.pow((95-x)/194,1.75)*14;
      const angle=x=>Math.atan((y(x+1)-y(x-1))*.5);
      at(-83,y(-83),angle(-83),()=>{
        path('M6 0 C2 -5 -10 -10 -16 -10 L-13 0 L-16 7 Q-6 6 6 0',grad(-9,7,'#657f7b','#25474d','#b9b69a'))
      });
      at(48,y(48),-.2+.18*cos(t*2),()=>path('M0 4 L0 11 Q-2 14 -17 19 Q-15 14 -9 7Z','#243a40'));
      const section=[[-89,1],[-80,2.4],[-67,3.4],[-51,4.5],[-32,6.6],[-8,8.7],[16,10.4],[36,11.2],[55,10],[67,8.5],[76,8]];
      function contour(k,invert){
        let d='';
        const points=section.map(([x,r])=>[x,y(x)+r*k]);
        if(invert)points.reverse();
        for(let i=1;i<points.length;i++){
          let [a,b]=points[i-1], [x,z]=points[i]; d+=`Q${a} ${b} ${(x+a)*.5} ${(z+b)*.5} `;
        }
        return d+'L'+points.at(-1).join(' ')
      }
      const s=`M-89 ${y(-90)-1}`+contour(-1,false)+' Q81 -4 98 -3 Q102 -1 98 2 L78 7 L76 8'+contour(1,true)+'Z';
      path(s,grad(-12,11,'#86a6a8','#2e5361','#28505c','#81908a','#fff4cf'),'#19393d',.58);
      c.save();c.clip(shape(s));
      path(`M-89 ${y(-90)}`+contour(.34,false)+' Q90 3 101 0 L100 30 L-90 30Z',grad(0,12,'#e3d5b54a','#ede5c6','#f1e6c8'));
      for(let i=0;i<68;i++){
        let x=-58+i*1.88;
        oval(x,y(x)-3*sin(i*5.28)-2,1+sin(i*2)*.42,.9,'#ceddcd40',-.26)
      }
      c.restore();
      line('M76 2 Q87 2 99 0','#152e35',.84);eye(73,-1.65,1.04);oval(82,-4.08,1.5,.42,dark);
      at(54,y(54),.15*cos(t*2),()=>{
        path('M1 1 Q-5 2 -10 10 Q-22 15 -21 20 Q-8 19 1 10 Q4 6 1 1',grad(1,20,'#466570','#2c4d54','#183b45'),'#1e39434a',.5);
        line('M-15 16 Q-6 13 -1 7','#91a8a7',.6)
      });
      at(-39,y(-39)+4,angle(-39),()=>path('M1 0 L-1 4 L-6 5 L-3 2 L-2 0','#71837b'))
    }
    function human(){
      const {p,b,tilt}=humanPose(t,pose),fine=c.canvas.id==='large';
      const hide=grad(-130,-77,'#c09362','#916440','#4b3329');
      function stitch(x,y,n,dx,dy,slant=.75){
        if(!fine)return;
        c.save();c.translate(x,y);
        for(let j=0;j<n;j++){
          oval(0,0,.35,.24,'#3d261ea1');
          c.beginPath();c.moveTo(0,0);c.lineTo(slant,.79);
          c.strokeStyle='#f9da9fbc';c.lineWidth=.29;c.stroke();c.translate(dx,dy)
        }
        c.restore()
      }
      function leg(far){
        const phase=p+(far?.5:0),q=phase-Math.floor(phase);
        let [x,y]=pose.ground?stride(phase,100,12+effort*4,far):foot(phase,60,12+effort*4);
        const root=layer(9,far),h=root+x*.46+4-y*1.39,knee=-48+y*.37;
        x+=root;
        groundContact(x+5,far?-1.45:0,16,Math.max(0,1+y/8));
        if(far)y-=1.45;
        const f=far?'#3a2c26':grad(-92,-6,'#52392d','#7e573b','#573c32','#322726');
        segment(root,-89+b,h,knee,11,8.5,f);
        segment(h,knee,x,y-9,8.5,6,f);
        if(!far)at(h,knee,Math.atan2(h-x,y-9-knee),()=>{
          path('M-7 -5 Q-1 0 7 -2 Q4 1 1 1 L6 2 Q-3 3 -7 -5','#35231e75');
          line('M-6 -6 Q-4 -2 3 -3 M-4 3 Q1 5 6 2','#f1cc8a6b',.74)
        });
        // Plant the heel, then lift it as the foot leaves the ground.
        const u=Math.max(0,(q-.6)/.4),pitch=.35*walking*sin(tau*u)*sin(Math.PI*u);
        at(x,y,pitch,()=>{
          const shoe='M-8 -26 Q-1 -24 8 -26 L6 -12 Q8 -8 14 -7 Q20 -6 18 -2 Q17 .2 4 -.2 L-6 -.4 Q-9 -2 -7 -11Z';
          path(shoe,far?'#362a24':grad(-26,0,'#5d3e2b','#9a6a43','#573624','#805637'),dark,.65);
          const cuff='M-9 -30 Q0 -27 10 -29 L9 -23 L6 -23 L5 -22 L1 -23 L-2 -22 L-9 -24Z';
          path(cuff,far?'#5d4433':grad(-30,-22,'#e6c389','#8a5e38','#473326'));
          if(!far){
            fur(cuff,-9,-30,19,9,3.2,86);
            line('M-7 -21 Q-1 -17 7 -16 M-7 -14 Q0 -15 7 -20 M-6 -12 Q0 -9 7 -12','#352018',2);
            line('M-7 -21 Q-1 -17 7 -16 M-7 -14 Q0 -15 7 -20 M-6 -12 Q0 -9 7 -12','#ce985e',1);
            line('M5 -11 Q6 -7 14 -6 M-5 -8 L-3 -6 M-5 -5 L-4 -4','#f5ca8f9e',.59);
            stitch(-6,-3.3,14,1.59,.021,-.66);
          }
          line('M-6 -1.5 Q2 -1 9 -1.2 Q16 -1 18 -3','#2a201e',1.7);
        })
      }
      function arm(far){
        const swing=walking*foot(p+(far?.5:0),60,0)[0];
        const root=layer(15,far)+3,raise=far?0:action;
        const upper=.46*swing/30*(1-raise)-1.29*raise;
        const x=root-27*sin(upper),elbowY=-138+27*cos(upper);
        const rest=Math.atan2(9-.49*swing,24-7*effort);
        const sight=Math.atan2(27+layer(3)-(root+26),-34);
        const fore=rest+(sight+(sight<0?tau:0)-rest)*raise;
        const wrist=x+(26+7*raise)*sin(fore),handY=elbowY+(26+7*raise)*cos(fore);
        const col=far?'#3c2d25':hide;
        segment(root,-138,x,elbowY,10,8,col);
        segment(x,elbowY,wrist,handY,8,6,col);
        if(!far)at(root,-138,upper,()=>{
          const panel='M-8 4 Q-9 -8 1 -9 Q9 -7 9 4 L6 25 Q1 29 -6 24Z';
          path(panel,light(4,-4,28,'#cea36a','#95613d','#69452e'));
          fur(panel,-9,-9,19,35,3.8,130,.15);stitch(-6,3,12,.07,1.63);
          line('M-5 22 Q-1 27 6 23 M-6 20 L0 23','#39241c8c',.8)
        });
        at(wrist,handY,-fore,()=>{
          path('M-4 -2 Q-6 3 -4 9 Q-3 13 1 12 Q5 11 4 5 L5 1 L2 -2Z',far?dark:grad(0,11,'#5f3626','#ac7251','#744630'));
          if(!far){
            path('M3 0 Q8 3 6 7 Q5 8 3 5 L1 2','#986041');
            line('M-2 7 L-1.6 11 M.3 7 L.5 11 M2.6 6 L2.7 10','#482f23',.54);
            path('M-7 -10 Q1 -7 7 -10 L6 -2 Q0 0 -6 -2Z',grad(-10,-2,'#4e3121','#b48853','#795333'));
            line('M-6 -8 Q0 -6 6 -8 M-6 -5 Q0 -3 6 -5','#eed099',.78);
            stitch(-5,-4,7,1.49,0)
          }
        })
      }
      leg(true);leg(false);
      at(0,b,0,()=>{
        arm(true);
        const coat='M-21 -72 Q-14 -107 -19 -132 Q-17 -147 1 -151 L15 -149 Q26 -136 19 -117 Q13 -102 21 -78 L14 -79 L10 -75 L0 -76 L-5 -72 L-9 -74Z';
        path(coat,light(10,-136,59,'#c39765','#8d613b','#443229'),dark,.8);
        fur(coat,-21,-151,42,82,5,298);
        line('M-19 -80 Q-6 -77 16 -82 M13 -102 Q10 -92 14 -81','#291d19a0',1.3);
        stitch(11,-100,10,.17,1.8);
        line('M-16 -104 Q0 -102 16 -104',dark,5);
        line('M-16 -106 Q0 -104 16 -106','#bd8954',1.2);
        path('M-12 -104 L1 -104 Q6 -89 -6 -90 Q-13 -90 -12 -104Z','#634129',dark,.55);
        line('M-11 -101 L-5 -98 L1 -101','#d8ae71',1);
        at(5,-150,tilt,()=>{
          c.translate(-5,150);
          const hood='M-17 -143 Q-17 -153 -10 -164 Q-8 -182 8 -181 Q22 -181 25 -172 Q18 -166 13 -156 L10 -147 Q-1 -140 -17 -143Z';
          path(hood,light(9,-181,39,'#bd925e','#825738','#493128'),dark,.43);
          fur(hood,-16,-182,42,41,4.5,341,-.42);
          line('M-9 -165 Q-4 -177 10 -178 M-14 -147 L-3 -144 L11 -149','#36261ebd',1.14);
          stitch(-10,-164,8,.91,-1.36);
          const face='M9 -146 L7 -163 Q9 -178 21 -173 Q25 -172 24 -166 L27.6 -161.7 Q28 -160.7 25 -160 L25 -158 L24 -157.3 L24.7 -156.7 Q24 -156 24 -154 Q23 -151 17 -152 L16 -146Z';
          path(face,light(23,-165,15,'#d19665','#a56a49','#5e352a'),dark,.31);
          path('M14 -161 Q18 -157 23 -156.7 Q24 -153 24 -152 Q21 -149 18 -149 Q14 -150 13 -156Z','#362720');
          line('M18 -167 Q21 -168 23 -167 M21 -157.5 L24 -157.4','#37231f',.73);
          oval(24.8,-161,.86,.35,dark);oval(21.2,-164.8,1.45,.88*(1-.88*blink),dark);
          if(blink<.5)oval(21.8,-165.09,.28,.25,'#fae8cd');
          line('M18 -163 Q20 -162 22 -163.1 M24 -164 L26.8 -161.9','#efbc8cbd',.37);
          const trim='M24 -172 Q17 -181 7 -170 Q1 -161 10 -148 L17 -147 Q8 -159 13 -167 Q16 -173 24 -172Z';
          path(trim,grad(-176,-148,'#e7c890','#c6a06c','#8d6c44'));fur(trim,3,-177,21,33,2.8,238);
          line('M-14 -147 Q0 -141 13 -148','#b78c57',3.6);
          stitch(-12,-147,12,1.38,.22);
        });
        arm(false)
      })
    }

    function meganeura(){
      function wing(front,far){
        let beat=sin(46*t+(front?0:1.2)+(far?.2:0));
        at(front?54:41,-5,front?.29:-.37,()=>{
          const p='M0 0 C-12 -23 -13 -63 -5 -83 Q0 -94 6 -82 Q18 -46 0 0Z';
          path(p,grad(-86,0,'#9e552fa3','#e8dcc076','#def0dd58','#875328bd'),'#422f20',.82);
          c.save();c.clip(shape(p));
          line('M0 0 Q-6 -47 1 -87 M0 0 Q12 -44 4 -85 M-8 -75 L5 -65 M-6 -59 L6 -46 M-5 -43 L5 -35','#715439',.54);
          for(let i=0;i<17;i++)line('M-11 '+(-5*i)+' L10 '+(-5*i-8),'#4f402792',.5);
          line('M-8 -70 Q-3 -90 3 -86','#ffd9a9c4',1.3);
          c.restore()
        },front?1:1.2,far?.68+.29*beat:.14+.84*beat)
      }
      wing(false,true);wing(true,true);
      at(38,0,.05*sin(t*3),()=>{
        path('M3 -6 Q-80 -7 -133 -3 L-138 0 L-132 3 Q-24 7 3 6Z',grad(-6,6,'#94b18e','#5a7c6d','#143635','#172421'));
        for(let i=0;i<10;i++){
          const x=-13*i-6,h=5.8-i*.3;
          line(`M${x} ${-h} l-1 ${2*h}`,'#142822',1.5);oval(x-3,-h*.43,2.5,h*.32,'#d9a358')
        }
      });
      for(let i=0;i<3;i++){
        let x=39+i*10;line(`M${x} 5 l${-7+5*i} 10 l${16-i*3} 9 l5 -2 M${x+1} 5 l${2+5*i} 9 l12 5`,dark,1.3)
      }
      oval(51,0,19,11,light(52,-9,20,'#c2c788','#386058','#172a25'));
      line('M46 -7 L53 8 M53 -8 L61 5','#bb733d',3);
      oval(77,-1,13,10,'#775332');oval(78,-5,10,9,light(80,-10,13,'#c2e7ce','#5e9386','#173332'));
      oval(87,3,4,2,dark);wing(false,false);wing(true,false)
    }
    function arthropleura(){
      const g=grad(-11,9,'#dca067','#8d5135','#4e342a','#221f1c');
      for(let i=0;i<25;i++){
        let x=-92+i*7.2, y=-15+sin(i*.45+t*2)*1.7, scale=.63+.37*sin(i*.131);
        for(let k=0;k<2;k++){
          const [a,b]=foot(1.2*t+i*.14+k*.09,6,3);
          line(`M${x} ${y} L${x-5+k*4} -6 L${x+a+k*3-2} ${b-1}`,'#4a2a1d',1.6)
        }
        at(x,y,0,()=>{
          path('M-7 -2 Q-2 -14 5 -9 L8 -1 L4 6 L-9 7 L-5 1Z',g,dark,.8);
          line('M-5 -1 Q0 -2 5 -1 L3 3 L-6 5','#d59651',.85);
          oval(1,-7,2.1,1,'#f6cf9266')
        },1,scale)
      }
      at(85,-12,.06*sin(3*t),()=>{
        oval(-1,0,8,7,g);
        line('M1 -4 L7 -9 M4 -1 Q11 -6 15 -3 M5 0 Q13 -3 14 4',dark,1.5);
        eye(7,-9,1.6)
      })
    }
    function small(m){
      const phase=t*(m?2.01:1.2),mid=m?'#7f5137':'#728148',hi=m?'#c59a68':'#a7ac63',deep=m?'#382622':'#263423';
      const rear=m?-3:-22,front=m?53:51;
      // The postcanine row has several cusps in line. Pinna shape, coat
      // colours and vibrissae are a life reconstruction, not fossil outlines.
      const unit=m?Math.abs(c.getTransform().a):0;
      function coat(key,x,y,w,h,N,lean){
        if(unit<.6)return;
        let cv=pelts.get(key);
        if(!cv){
          const sc=8;
          cv=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(w*sc,h*sc):
            typeof document!=='undefined'?document.createElement('canvas'):new c.canvas.constructor(w*sc,h*sc);
          cv.width=w*sc;cv.height=h*sc;
          const dest=c;c=cv.getContext('2d');c.scale(sc,sc);c.translate(-x,-y);c.clip(shape(key));
          let state=451;
          const random=()=>((state=state*16807%2147483647)/2147483647);
          for(let i=0;i<N;i++){
            const X=x+random()*w,Y=y+random()*h,l=(.4+random()*.84)*lean;
            const angle=(Y-y)/h,r=.19+angle*.59+.25*random();
            c.beginPath();c.moveTo(X,Y);
            c.quadraticCurveTo(X-.44*l,Y+r*.8*l,X-l,Y+l*(r-.17));c.lineTo(X-.04,Y+.26);
            c.fillStyle=['#130e1373','#ffd49782','#77372578','#ffddba45','#28120a4b'][i%5];c.fill()
          }
          c=dest;pelts.set(key,cv);
        }
        c.drawImage(cv,x,y,w,h);
      }
      function paw(x,hind,far,a,z){
        x+=layer(7,far);
        if(far)z-=.88;
        else z+=effort*.24*z;
        const joint=x+(hind?7.3:-8.4)+a*.56, footX=x+a+(hind?-6:5);
        const knee=-11+z*.51,ankle=z-3.58;
        const plane=far?'#3c2420':grad(-25,-1,'#815539','#6d402c','#3e251e','#80503b');
        segment(x,-20.5,joint,knee,hind?6.9:5.3,3.26,plane);
        segment(joint,knee,footX,ankle,3.14,1.87,plane);
        if(!far){
          const bend=Math.atan2(knee+20.5,joint-x);
          at(x,-20.5,bend,()=>{
            const W=hind?6.9:5.3,L=Math.hypot(joint-x,knee+20.5);
            oval(0,0,W*1.04,W,light(-1,-2,W*1.3,'#9b6742aa','#623a279b','#643f2a00'));
            for(let i=0;i<58;i++){
              const f=(i*.655)%1,b=(W-3*f)*.83*sin(i*7.64);
              at(f*L,b,.13*sin(i*.53),()=>line('M-1.73 -.25 Q.25 .2 1.83 .05',i%3?'#f4c49b46':'#27120d6a',.22))
            }
          });
          const low=Math.atan2(ankle-knee,footX-joint);
          at(joint,knee,low,()=>{
            c.scale(Math.hypot(ankle-knee,footX-joint)/12,1);
            line('M-.3 -1.58 Q4 -2.65 11 -.69','#c28a6087',.57);
            line('M-.8 1.34 Q6 1.9 11 .67','#301b19ba',.63)
          });
        }
        at(footX,ankle,.056*z,()=>{
          path('M-1 -1 Q1 -1.2 4 -.31 L4.87 2 Q-2 3 -1 -1Z',far?deep:grad(-1,2,'#cb956b','#8a5342','#3b211c'),deep,.27);
          for(let j=0;j<5;j++){
            const L=7.2-.53*(j-2)**2+(hind?1:0);
            at(-.44*j+1.6,.36+j*.39,.05*j-.1,()=>{
              c.scale(L/8,.89);
              path('M0 -.64 Q2 -.83 4 -.51 Q6 -.94 6.18 .36 Q4 .89 0 .58Z',far?deep:grad(-.7,.55,'#edb184','#a45e42','#58302a'),deep,.25);
              line('M2.7 -.55 L2.92 .25 M4.1 -.44 L4.3 .27',deep,.2);
              path('M5.55 -.48 Q7 -.64 8 .74 Q6.34 .32 5.51 .34Z',far?'#875f46':'#dbc095',deep,.22)
            })
          }
        });
      }
      function leg(x,hind,far){
        let [a,z]=foot(phase+(far?.5:0)+(hind?.31:0),m?20:10,m?5:3);
        if(m)return paw(x,hind,far,a,z);
        const e=x+(hind?7:-9)+a*.55, end=x+a+(hind?-6:5),g=far?deep:grad(-23,-1,mid,deep);
        segment(x,-21,e,-10+z*.5,hind?7:5,3.5,g);
        segment(e,-10+z*.5,end,-3+z,3.5,2.1,g);
        for(let i=0;i<3;i++)line(`M${end-1} ${z-3} l${9-i*1.45} ${i+.45}`,far?deep:'#715336',1.3)
      }
      leg(rear,true,true);leg(front,false,true);
      at(0,.6*sin(phase*2*tau),0,()=>{
        let a=6*sin(t*3)+(m?5*action:0);
        const tail=m?`M12 -34 C-25 -44 -56 ${-13+a} -101 ${-23-a} C-62 ${-6+a} -27 -32 8 -23Z`:`M0 -31 C-38 -40 -58 ${-6+a} -100 ${-16+a} Q-92 ${-8+a} -72 -9 L-11 -13Z`;
        path(tail,grad(-34,-9,mid,deep,mid));
        if(m){
          c.save();c.clip(shape(tail));
          for(let j=0;j<11;j++){
            const f=(j+.27)/11;
            line(`M12 ${-34+f*11} C-25 ${-44+f*12} -56 ${-13+a+f*7} -101 ${-23-a}`,j%2?'#ffce9e57':'#27181980',.31);
          }
          c.restore()
        }
        const body=m?'M-16 -24 C-12 -42 16 -45 36 -38 Q57 -33 62 -31 Q68 -26 60 -18 Q42 -8 15 -12 Q-11 -10 -16 -24Z':'M-39 -23 Q-26 -33 -5 -31 Q32 -29 63 -30 L66 -13 Q40 -8 1 -11 Q-35 -9 -39 -23Z';
        path(body,grad(m?-41:-31,-10,hi,mid,deep,'#c3ab75'),deep,.6);
        if(m){
          coat(body,-17,-43,84,35,4120,3.3);
          // Tapered guard hairs at the back, pale underfur below the flanks.
          if(unit>.88)for(let i=0;i<63;i++){
            const f=i/63,b=1-f;
            const x=-16*b**3-36*b*b*f+48*b*f*f+36*f**3;
            const y=-24*b**3-126*b*b*f-135*b*f*f-38*f**3;
            at(x,y,.25-.49*f,()=>path('M.9 .6 Q-.26 -.2 -2.6 -.29 L.2 .8Z',i%3?'#8a5c39b8':'#d4a668ae'));
          }
          const alert=action*(.22+.024*sin(12*t));
          at(54,-23,-alert+.04*sin(t*7+seed),()=>{
            c.translate(-54,23);
            const ear=(far)=>{
              const twist=(far?-.23:-.43)+.36*action+.09*sin(8*t+seed+(far?1.05:0));
              at((far?66:63)+layer(6,far),-30,twist,()=>{
                path('M-3 2 C-7 -4 -5 -11 .18 -11 C6 -11 7 -.1 2.83 2.5 Q-.28 4 -3 2Z',far?deep:grad(-11,3,'#dbb383','#986747','#583527','#714432'),deep,.48);
                if(far)return;
                path('M-2.6 -.5 Q-5 -10 .21 -9.86 Q4.5 -9.67 4 -3 C4 -1 2.7 1 1.27 .87 Q-.23 .84 -2.6 -.5Z',light(1,-1,8,'#331a1c','#6f3428','#b2684e','#dcb087'),deep,.32);
                line('M-1.5 -2.4 Q-3.55 -7.97 -.1 -8.4 Q2.2 -8.5 2.57 -6.99 M1.84 -6.8 Q.43 -3.5 -1 -2.8','#edc397',.48);
                path('M-.3 -.34 Q1.13 -3.57 2.19 -2.44 Q2.94 -1.46 1.1 -.47Z','#c09069');
                for(let k=0;k<14;k++)at(-3+.31*k,1.63+.27*sin(8*k),.22*cos(k),()=>line('M.54 .36 L-.5 -1.9','#ffd69b72',.25));
              });
            };
            ear(true);
            const gape=.024+.19*action*(.77+.23*sin(9.2*t));
            // Opposing tooth rows pivot with the jaw; small accessory cusps
            // flank the larger central cusp on each cheek tooth.
            function teeth(lower){
              for(let j=0;j<10;j++){
                const l=j<4?1.15:j<6?.97:j===6?1.77:.76;
                at(76+1.94*j+(lower?.6:0),-20-.079*j,-.05,()=>{
                  path(j<6?'M-.91 -.14 L.94 -.14 L.8 .64 L.51 .42 L.04 1.58 L-.42 .53 L-.8 .89Z':'M-.55 -.1 L.6 -.07 Q.4 .94 -.34 1.45Z',grad(0,1.55,'#d9ab75','#fff5ce'),deep,.13)
                },1,lower?-l:l)
              }
            }
            const lip='M69 -21 Q80 -22.3 95 -21.7 L93 -18.5 Q81 -13 69 -17Z';
            path(lip,'#48201e');
            at(71,-19,gape,()=>{
              c.translate(-71,19);if(gape>.046)teeth(true);
              path('M66 -19.1 Q81 -19.37 95 -20.7 Q90 -14.7 70 -15.62 Q65 -15 66 -19.1Z',grad(-21,-15,'#b58a67','#e9cb9d','#704532'),deep,.28);
              line('M73 -18.3 Q84 -17.1 92 -19.4','#ffe5ad',.58);
            });
            if(gape>.046)teeth(false);
            const face='M49 -28 C56 -36 70 -39 78 -33.3 Q82 -30 85 -28.66 Q94 -26.12 97.27 -23.67 L96 -20.73 Q86 -20 76 -19.8 Q71 -15.8 55 -15';
            path(face,grad(-36,-15,hi,'#976437','#68432f','#4f3229','#e5cfa4'));
            path('M64 -30 Q75 -32.7 89 -26.25 C79 -27.14 76 -19 64 -26Z','#3d231e88');
            path('M65 -22 C76 -21.46 85 -28 95 -23.85 L96.18 -20.8 L76 -19.8 Q70 -15.88 59 -16Z',grad(-27,-16,'#ffd99786','#c5976cb3','#f9e6c5cd'));
            coat(face,49,-37,50,23,1350,2.18);
            at(layer(5),0,0,()=>{
              line('M71 -26 Q76 -21.13 81 -26','#dbaf7d',.81);
              line('M71 -28 Q76 -33.3 81 -29','#e7b571',.78);
              eye(76.3,-27.29,2.36);
              oval(75.5,-26.5,.26,.26,'#f1e7c9be')
            });
            ear(false);
            oval(96.41,-22.51,2.4,1.83,light(96.65,-23.45,2.8,'#855d4c','#402021',dark),-.19);
            oval(96.8,-22.76,1.05,.51,'#100e0a',-.32);
            line('M95 -23.28 Q96 -24.23 97.24 -23.79','#fff1cbaf',.35);
            at(87+layer(3),-22,.063*sin(19*t),()=>{
              for(let j=0;j<9;j++){
                const dx=1.49*(j%3),dy=-1.81+.49*j;
                oval(dx,dy,.43,.25,'#583225b5');
                at(dx,dy,.071*j-.23,()=>line(j%2?'M0 0 Q8 -.51 14 2.6':'M0 0 Q7 -1 14 .41',j%3?'#fff4d0c9':'#35221bb4',.23))
              }
            })
          })
        }else{
          for(let i=0;i<17;i++)oval(-24+i*5,-24+3*sin(i*5),3,2,deep+'99',.47);
          path('M45 -24 Q59 -34 74 -31 Q90 -29 100 -20 Q98 -13 73 -13 L52 -11',grad(-32,-11,hi,mid,deep,'#d0c284'));
          eye(73,-28,2.3);oval(94,-22,1.3,.8,dark);line('M70 -18 Q87 -17 99 -19',dark,1)
        }
      });
      leg(rear,true,false);leg(front,false,false)
    }
    switch(id){
      case 'mammoth': case 'gomphothere': case 'rhino': pachyderm();break;
      case 'earlyhorse': case 'horse': equid();break;
      case 'gastornis': gastornis();break;
      case 'human': human();break;
      case 'basilosaurus': basilosaurus();break;
      case 'meganeura': meganeura();break;
      case 'arthropleura': arthropleura();break;
      case 'morganucodon': case 'amphibian': small(id==='morganucodon');break;
    }
    c.restore()
  };
  // Match the stance/swing timing, foot depth and head pivot in the painters.
  function equidPoint(id,t,pose,i){
    const {yaw=0,effort=0,action=0,seed=0}=pose;
    const angle=.698*yaw,cs=cos(angle),sn=sin(angle),early=id==='earlyhorse',bird=id==='gastornis';
    const phase=t*(bird?.82:early?1.08:1);
    if(bird&&i===1){
      const scan=action*sin(t*2.9+seed),p=cos(phase*tau);
      const r=.07*p+.23*scan-.1*action;
      return [cs*(46+4*scan+29*cos(r)+4*sin(r)),
        -148+3*p+action*3+sin(phase*tau*2)*(2+effort)+29*sin(r)-4*cos(r)];
    }
    const hind=!bird&&i===2;
    const v=phase+(hind?.25:0),u=v-Math.floor(v),s=(u-.6)/.4;
    const span=bird||early?30:36;
    const dx=span*(u<=.6?.5-u/.6:-.5*cos(s*Math.PI));
    const dy=u<=.6?0:-(10+(bird?5:4)*effort)*sin(s*Math.PI);
    const x=bird?9:hind?-52:28;
    return [cs*(x+dx)-(bird?12:9)*sn,dy-(bird?12:8)];
  }

  // Head and proboscis movement are shared with the two inspection windows.
  function pachyHead(id,t,{effort=0,action=0,seed=0,yaw=0}){
    const rhino=id==='rhino',phase=t*(rhino?.7:.6);
    const bob=sin(phase*2*tau)*(1+effort*.55),bite=sin(7*t+seed)*action;
    const nod=(rhino?.715:.075)*action+.017*cos(phase*tau)*(1-action)+.015*bite;
    const sway=sin(t*1.5+seed)*(9-action*6),tip=86+sway-5*action;
    const bottom=-22+12.6*action+.55*bite-bob*action;
    return {phase,bob,bite,nod,sway,tip,bottom};
  }
  function pachyPoint(id,t,pose,i){
    const {bob,nod,tip,bottom}=pachyHead(id,t,pose),angle=.698*(pose.yaw||0);
    const shift=9*Math.tan(angle),C=cos(angle);
    if(id==='rhino'&&i===2)return [-3*C,-68+bob];
    const [x,y]=id==='rhino'?[74,-69]:id==='mammoth'?
      (i===1?[27-shift,-78]:[68-shift*.5,-48]):(i===1?[72,-54]:[tip-5,bottom-5]);
    return [C*(24+(x-24)*cos(nod)-(y+59)*sin(nod)),
            -59+bob+(x-24)*sin(nod)+(y+59)*cos(nod)];
  }

  function humanPose(t,{effort=0,action=0,seed=0}){
    const p=t*.86,b=sin(p*2*tau)*(2+effort);
    const tilt=-.17*action*(.83+.17*sin(2.7*t+seed))+.036*cos(p*tau);
    return {p,b,tilt};
  }
  window.paintMammal.inspectPoint=(id,t,pose,i)=>{
    if(id==='human'){
      const {p,b,tilt}=humanPose(t,pose);
      const a=.698*pose.yaw;
      if(i===1)return [(5+4*cos(tilt)+11*sin(tilt))*cos(a),-150+b-11*cos(tilt)+4*sin(tilt)];
      const q=p-Math.floor(p),s=(q-.6)/.4;
      const dx=q<=.6?60*(.5-q/.6):-30*cos(s*Math.PI);
      return [(dx+3)*cos(a)-9*sin(a),-14-(q<=.6?0:(12+pose.effort*4)*sin(s*Math.PI))];
    }
    if(id==='earlyhorse'||id==='horse'||id==='gastornis')return equidPoint(id,t,pose,i);
    return pachyPoint(id,t,pose,i);
  };
})();
