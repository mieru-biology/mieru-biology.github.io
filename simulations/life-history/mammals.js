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
      const phase=t*(rhino?.70:.60), bob=sin(phase*2*tau)*(1+effort*.55);
      const wool=rhino||mammoth,deep=rhino?'#302523':mammoth?'#311d19':'#403735',
        mid=rhino?'#806349':mammoth?'#784123':'#857769',
        hi=rhino?'#b69672':mammoth?'#bc8043':'#c0ae91';
      function leg(x,hind,far){
        let [dx,dy]=foot(phase+(far?.5:0)+(hind?.25:0),24,5+3*effort);
        x+=layer(14,far)+(far?4:0);
        if(far)dy-=1.5;
        const hip=rhino?-45:-51, ankle=x+dx-(hind?4:0), j=x+.48*dx+(hind?-4:2)+(hind?1:-1)*dy*.51;
        const g=far?'#322522':grad(hip,-1,mid,deep,mid,deep);
        segment(x,hip+bob,j,-24+dy*.35,hind?17:14,9,g);
        segment(j,-24+dy*.35,ankle,dy-8,10,8,g);
        if(!far){
          at(j,-24+dy*.35,Math.atan2(j-ankle,16+dy*.65),()=>{
            line('M-6 -2 Q-1 1 6 -2 M-6 1 Q0 4 5 1 M-5 4 Q0 6 4 4','#24130f52',.78);
            line('M6 -7 Q10 0 5 13','#ffdcab42',1.45)
          })
        }
        at(ankle,dy,0,()=>{
          path('M-7 -14 Q-7 -6 -9 -3 Q-9 0 -6 0 L10 0 Q14 -2 8 -8 L7 -14',far?dark:grad(-14,0,mid+'00',deep,dark));
          if(!far)for(let i=0;i<3;i++)oval(1+3.8*i+layer(4),-2.1,1.8,1.6,grad(-4,0,'#756053','#c2ad8e','#6a5347'));
        });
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
          for(let i=0;i<44;i++){
            const x=-58+i*1.93,y=-32+3*cos((x+25)*.055);
            at(x,y,0,()=>path('M-3 -5 Q-2 1 -3 7 L2 1 L3 -5',i%3?'#39241cd9':'#482d20'),1,(mammoth?1.2:.55)*(.85+.3*sin(i*8)));
          }
        }else{
          c.save(); c.clip(shape(body));
          for(let i=0;i<15;i++)at(-56+i*4,-78+4*cos(i*3),.25*sin(i*.6),()=>{
            line('M0 0 Q-2 15 2 25 M1 23 Q3 32 7 34','#39252135',.7);
            line('M1 0 Q-1 15 3 25','#f9dcae27',.65)
          });
          c.restore()
        }
      });
      leg(rear,true,false);leg(front,false,false);
      for(let x of [rear+layer(14),front+layer(14)]){
        const g=light(x,-51,17,mid,mid+'cb',mid+'00');
        oval(x,-51,17,17,g);
        at(x,-51+bob,0,()=>{
          line('M-9 -10 Q-18 0 -8 13 M-7 -10 Q-12 -1 -8 14','#301c1454',1.1);
          line('M5 -13 Q17 -6 9 14','#e9be7a36',2.1);
          if(wool)fur('M-11 -9 Q-6 -20 10 -11 L8 21 L-7 23Z',-13,-15,28,43,5,64)
        })
      }
      // Pitch from the base of the neck so the muzzle reaches the grazing plane.
      const bite=sin(7*t+seed)*action;
      const nod=(rhino?.715:.075)*action+.017*cos(phase*tau)*(1-action)+.015*bite;
      at(24,-59+bob,nod,()=>{
        c.translate(-24,59);
        if(rhino){
          const face='M19 -57 Q19 -76 38 -69 L47 -65 Q58 -66 69 -58 L78 -56 Q88 -56 88 -45 L84 -41 Q82 -35 74 -36 L52 -40 L36 -43 Q23 -48 19 -57Z';
          path(face,grad(-70,-36,hi,mid,deep));
          fur(face,20,-70,66,35,4,124,-.65);
          at(layer(9),0,0,()=>{
            path('M39 -64 Q30 -78 39 -78 Q47 -71 43 -64',deep);
            line('M38 -74 Q41 -72 40 -68',hi,1);
            line('M56 -59 Q47 -60 46 -49 M53 -61 Q45 -60 44 -52','#38221f7e',1.2);
            eye(54,-55,1.65)
          });
          path('M49 -63 Q54 -71 54 -76 Q59 -68 59 -61Z',grad(-76,-61,'#493632','#c5a575','#725842'),deep,.4);
          path('M67 -57 Q82 -64 98 -87 Q94 -66 82 -54Z',grad(-87,-54,'#433634','#d6bd8a','#7c624c'),deep,.5);
          line('M73 -57 Q88 -66 96 -82 M80 -56 Q87 -61 93 -72','#fff1c983',.65);
          oval(82+layer(5),-48,3,2,dark,-.3);
          at(65,-42,.045*bite,()=>line('M0 0 Q12 2 20 -1',dark,1));
        }else{
          at(layer(9,true),0,0,()=>{
            if(mammoth){
              path('M46 -66 C61 -31 89 -36 99 -61 C93 -26 60 -21 41 -58Z',grad(-60,-32,'#b8a382','#f1dbb1','#a28960'),deep,.34);
            }else{
              path('M28 -66 L70 -56 L72 -51 L61 -48 L34 -52Z',mid);
              path('M63 -56 L96 -49 Q91 -46 65 -48Z',bone,deep,.4);
              path('M56 -69 Q84 -67 94 -55 Q78 -62 56 -61Z',bone)
            }
          });
          const face=mammoth?'M18 -94 C30 -110 44 -114 54 -102 Q61 -94 61 -82 L67 -67 L54 -56 L44 -54 Q16 -56 18 -94':
          'M16 -85 Q40 -103 55 -88 Q62 -81 62 -70 L59 -63 L46 -56 Q14 -52 16 -85';
          path(face,light(47,-90,41,hi,mid,deep)); if(wool)fur(face,18,-108,47,54,5,94);
          // Sample a curved, tapering proboscis. Wrinkles follow its moving normal.
          const sway=sin(t*1.5+seed)*(9-action*5);
          const tip=87+sway-9*action, bottom=-22+14.5*action+.5*bite-bob*action;
          function trunk(q){
            const v=1-q;
            const x=54*v*v*v+3*v*v*q*65+3*v*q*q*(56+sway)+q*q*q*tip;
            const y=-82*v*v*v-3*v*v*q*64+3*v*q*q*(6-13*action)+q*q*q*bottom;
            return [x,y]
          }
          const left=[],right=[],folds=new Path2D();
          for(let i=0;i<=24;i++){
            const q=i/24,[x,y]=trunk(q),[tx,ty]=trunk(q+.007);
            const r=10-7.7*q, d=r/Math.hypot(tx-x,ty-y),dx=(ty-y)*d,dy=(x-tx)*d;
            left.push([x+dx,y+dy]); right.push([x-dx,y-dy]);
            if(i<4)continue;
            folds.moveTo(x-.76*dx,y-.76*dy);
            folds.quadraticCurveTo(x-.26*dy,y+.26*dx,x+.83*dx,y+.83*dy)
          }
          const trunkPath=new Path2D();
          for(const [x,y] of left.concat(right.reverse()))trunkPath.lineTo(x,y);
          const hide=c.createLinearGradient(0,-87,0,-5);
          hide.addColorStop(0,hi+'00');hide.addColorStop(.13,mid);
          hide.addColorStop(.6,mid);hide.addColorStop(1,deep);
          draw(trunkPath,hide);
          draw(folds,null,'#21100b63',.77);
          oval(tip,bottom,1.4,2.2,deep,.25-.9*action);
          at(layer(9),0,0,()=>{
            if(mammoth)path('M46 -67 C50 -37 90 -17 96 -57 C96 -14 48 -23 37 -60 Q40 -65 46 -67Z',grad(-67,-28,'#e2cca6','#fff3cc','#b79b78'),deep,.55);
            else path('M43 -65 Q73 -65 90 -48 Q69 -58 42 -56Z',bone,deep,.4);
            at(29,-88,.09*sin(t*2.4+seed)+.12*action,()=>{
              path('M5 2 C-7 -8 -20 -3 -15 9 Q-13 25 -5 26 Q3 19 5 2',light(-4,7,19,mid,deep),deep,.5);
              line('M1 1 Q-16 -3 -12 11',hi,.95);
              line('M1 5 Q-4 6 -8 17 M1 4 Q-6 4 -11 10 M2 7 Q-3 12 -4 20','#cf98614f',.72);
            },mammoth?.88:1.35,mammoth?.82:1.34);
            if(wool){
              for(let j=0;j<7;j++)at(20+j*4,-97+sin(j)*4,.1,()=>line('M0 0 Q-3 4 -3 8','#dbaf7b59',.76))
            }
            line('M39 -81 Q45 -84 50 -81',deep,1.5);eye(46,-78,1.7)
          })
        }
      });
    }
    function equid(){
      const phase=t*(early?1.08:1),b=sin(phase*tau*2)*1.3;
      const mid=early?'#985732':'#be8852',hi=early?'#cf935d':'#f1cb8e';
      const coat=grad(-94,-45,hi,mid,mid,'#eed5ac','#5b3425');
      function leg(x,hind,far){
        let [dx,dy]=foot(phase+(far?.5:0)+(hind?.25:0),early?30:36,10+4*effort);
        x+=layer(9,far)+(far?3:0);
        if(far)dy-=1.35;
        const a=x+dx+(hind?-5:3),j=x+.41*dx+(hind?-10:1)+dy*(hind?.78:-.7);
        const k=-29+dy*.55;
        const f=far?'#452e24':grad(-69,0,mid,'#825033','#322220','#211918');
        segment(x,-66+b,x+(hind?6:-4)+dx*.25,-47+dy*.3,hind?15:10,7,f);
        segment(x+(hind?6:-4)+dx*.25,-47+dy*.3,j,k,7,4,f);
        segment(j,k,a-3,dy-8,3.6,2.9,f);
        at(a,dy,0,()=>{
          // Hipparion bears weight on the central digit. The early horse has
          // three hind toes and four fore toes with independent little hooves.
          const count=early&&!hind?4:3;
          path('M-6 -10 L0 -11 L3 -6 L-4 -4Z',far?dark:'#432c22');
          for(let i=0;i<count;i++){
            const center=i===1;
            const x=(i-1)*2.85-1, y=center?0:early?-.7:-5;
            if(!center){
              c.beginPath();c.moveTo(-2,-9);c.lineTo(x,y-4);
              c.lineWidth=2.35;c.strokeStyle=far?dark:'#3c2821';c.stroke()
            }
            const hoof=far?dark:grad(-9,0,'#b9936e','#694939','#281e1d');
            at(x,y,0,()=>{
              path('M-2 -8 Q-3 -4 -2 0 L4 0 Q4 -3 1 -6 L0 -9Z',hoof,dark,.35);
              if(!far)line('M-1 -5 L1 -6 L2 -3','#ead4ae8c',.7)
            },center?(early?.70:1.3):.50,center?1:.69)
          }
        });
        if(!far)at(j,k,Math.atan2(j-a+3,dy-8-k),()=>{
          line('M2 1 Q3 4 1 14 M-2 1 L-2 13','#ffce8859',.7)
        })
      }
      leg(-47,true,true);leg(25,false,true);
      at(0,b,0,()=>{
        at(-57,-82,.08*cos(t*3+seed)+.15*effort,()=>{
          path('M0 0 Q-10 -5 -17 11 C-24 27 -22 44 -40 53 Q-29 54 -23 47 L-27 56 Q-11 48 -11 23 Q-9 7 2 8',grad(0,55,dark,'#4e3224','#21181b'));
          for(let i=0;i<6;i++)line(`M-3 3 C${-26+i} 12 -10 41 ${-24-i*3} ${51+i*.8}`,'#9f674b75',.75)
        });
        const body='M-67 -70 Q-66 -96 -39 -91 Q-13 -85 8 -92 Q24 -99 37 -90 Q48 -79 40 -63 C27 -45 1 -40 -23 -46 Q-54 -50 -67 -70Z';
        path(body,coat,'#532f21',.75);
        fur(body,-69,-95,110,51,3,170,-.65);
        if(early) for(let i=0;i<16;i++) oval(-57+i*5,-79+7*(i%2)+2*sin(i*14),1.6,2.4,'#f5d2a494',.48);
        line('M-18 -50 Q4 -47 18 -59 M-51 -87 Q-35 -81 -32 -69','#fff1c554',1.65);
        const crop=action*(1.285-.038*Number(early));
        const nod=.055*cos(phase*tau)*(1-action)+.015*action*sin(t*7.6+seed);
        at(20,-71,crop+nod,()=>{
          const neck='M-11 -19 Q4 -18 23 -44 Q35 -58 52 -45 L54 -30 Q40 -28 32 -5 Q22 14 5 16 L-9 6Z';
          path(neck,grad(-49,12,mid,hi,mid,'#915639'));
          fur(neck,-8,-48,55,63,4,86,-.55);
          line('M37 -36 Q27 -10 13 2 M34 -35 Q27 -16 20 -13','#67351c70',1.4);
          path('M-11 -19 Q4 -26 14 -44 Q27 -59 48 -51 L43 -47 Q28 -48 17 -30 L15 -33 Q11 -21 -11 -19',dark);
          for(let i=0;i<23;i++)at(3+1.68*i,-28-22*sin(i*.083),-.28,()=>{
            path('M2 2 Q-3 -2 -4 -5 Q-5 -1 -2 3Z','#36231d');
            line('M0 1 Q-2 -2 -3 -4','#f2c7984c',.54)
          });
          at(49+layer(4,true),-45,.13*cos(t*3.5+seed),()=>path('M-3 0 Q-3 -8 4 -13 Q5 -4 2 0Z',dark));
          const face='M38 -45 Q50 -52 57 -42 L77 -20 Q79 -12 70 -10 Q62 -9 51 -22 Q32 -23 35 -38Z';
          path(face,grad(-47,-9,hi,mid,'#603927',dark),'#512f23',.5);
          path('M55 -42 L74 -22 L69 -22Z','#e9c895');
          at(41+layer(5),-46,-.15+.19*sin(t*3.7+seed),()=>{
            path('M-2 1 Q-5 -4 -3 -15 Q5 -10 3 0Z',dark);
            line('M0 -2 L-2 -11','#c38f69',1.3)
          });
          at(layer(6),0,0,()=>{
            line('M40 -34 Q42 -24 50 -27 M48 -38 Q51 -41 56 -38','#582d1d9c',1.1);
            eye(51,-36,1.74);
            line('M54 -32 Q58 -29 61 -29','#f3c5808c',1.1)
          });
          oval(73+layer(3),-18,2.55,1.65,dark,.3);
          at(64,-14,.09*action*sin(9*t),()=>line('M0 0 L10 2',dark,.96));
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
      const phase=t*.82,b=sin(phase*tau*2)*(2+effort), hip=4+layer(12);
      function leg(far) {
        let [a,d]=foot(phase+(far?.5:0),30,10+5*effort);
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
        at(x,d,0,()=>{
          line('M-9 -3 Q1 -8 18 -3 M-4 -4 L11 -2',f,4.5);
          line('M15 -3 L20 -1 M-7 -3 L-12 -1',dark,2);
          line('M-3 -4 Q5 -3 13 -2',far?dark:'#b08654',3.1);
          line('M12 -2 L16 -1',dark,1.5)
        })
      }
      leg(true);
      at(0,b,0,()=>{
        const p='M-88 -76 Q-70 -84 -61 -99 Q-39 -122 3 -116 C37 -117 18 -154 52 -164 L66 -145 C49 -137 64 -107 55 -82 Q47 -54 11 -52 Q-27 -43 -56 -69 L-76 -64 L-65 -74Z';
        path(p,grad(-156,-52,'#c18e59','#724027','#985a32','#513328','#302523'),dark,.7);
        fur(p,-80,-163,150,120,8,440,-.68);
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
          path('M-22 -4 Q-13 -31 10 -25 Q26 -21 21 -3 Q8 10 -8 12Z',light(4,-24,32,'#d7a461','#a06137','#563328'));
          path('M13 -17 C40 -27 55 -7 51 8 L39 6 Q24 16 9 2Z',grad(-21,12,'#edc582','#ad7546','#4a342b'),dark,.8);
          line('M12 2 Q24 0 50 7',dark,1.25);
          line('M20 -16 Q42 -20 48 -1 M18 4 Q30 10 40 7','#ffdfa777',1);
          oval(26+layer(6),-11,3,1,dark);
          at(layer(6)+1.5*scan,0,0,()=>{
            line('M-6 -13 Q2 -20 10 -13','#744022',2.5);
            line('M-5 -7 Q1 -2 6 -5','#f6d194',1);
            eye(2,-10,2.9)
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
      const p=t*.86,b=sin(p*2*tau)*(2+effort);
      const look=action*(.83+.17*sin(2.7*t+seed));
      function leg(far){
        let [x,y]=foot(p+(far?.5:0),60,12+effort*4);
        const root=layer(9,far),h=root+x*.46+4-y*1.39;
        x+=root;
        if(far)y-=1.45;
        let f=far?'#332824':grad(-92,-5,'#644832','#755037','#493228');
        segment(root,-89+b,h,-48+y*.33,12,9,f);
        segment(h,-48+y*.33,x,y-9,9,6,f);
        at(x,y,0,()=>{
          path('M-10 -29 L9 -27 L7 -12 Q6 -7 18 -6 L18 -1 L-7 -1 L-7 -15 Z',far?dark:grad(-29,-1,'#926948','#533b2b',dark));
          line('M-8 -24 L8 -20 M-8 -17 L8 -14 M-7 -12 L7 -17',far?'#593d29':'#a67f56',1.6);
          line('M-6 -2 L17 -2',dark,2.2)
        })
      }
      function arm(far){
        const [swing]=foot(p+(far?.5:0),60,0);
        const root=layer(15,far)+3;
        const raise=far?0:action;
        // Rotate both arm bones through the gesture, keeping the elbow bent.
        const upper=(.46*swing/30)*(1-raise)-1.29*raise;
        const x=root-27*sin(upper),elbowY=-138+27*cos(upper);
        const rest=Math.atan2(9-.49*swing,24-7*effort);
        const sight=Math.atan2(27+layer(3)-(root+26),-34);
        const fore=rest+(sight+(sight<0?tau:0)-rest)*raise;
        const wrist=x+(26+7*raise)*sin(fore);
        const handY=elbowY+(26+7*raise)*cos(fore);
        const col=far?'#3c2d25':grad(-145,-86,'#ad8055','#715036','#5d402f');
        segment(root,-138,x,elbowY,10,8,col);
        segment(x,elbowY,wrist,handY,8,6,col);
        at(wrist,handY,Math.atan2(x-wrist,handY-elbowY),()=>{
          path('M-5 -1 Q-8 6 -3 12 L3 12 Q6 10 5 2 L2 -1Z',far?dark:'#825034');
          if(!far){
            line('M-6 -5 L5 -5 M-6 -8 L5 -8','#d0a572',1.4);
            line('M-2 7 L-2 11 M1 7 L1 11','#482f23',.76)
          }
        })
      }
      leg(true);leg(false);
      at(0,b,0,()=>{
        arm(true);
        const coat='M-21 -72 Q-14 -107 -19 -132 Q-17 -147 1 -151 L15 -149 Q26 -136 19 -117 Q13 -102 21 -78 L14 -79 L10 -75 L0 -76 L-5 -72 L-9 -74Z';
        path(coat,light(10,-136,59,'#c39765','#8d613b','#443229'),dark,.8);
        fur(coat,-21,-151,42,82,6,144);
        line('M-14 -104 L16 -103',dark,5);
        line('M-14 -106 L16 -105','#bd8954',1.2);
        path('M-9 -104 L2 -104 L4 -92 L-7 -91Z','#634129',dark,.55);
        line('M-8 -101 L-2 -98 L2 -101','#d8ae71',1);
        at(5,-150,-.17*look+.036*cos(p*tau),()=>{
          c.translate(-5,150);
          path('M3 -145 L6 -163 Q8 -180 23 -172 L25 -165 L29 -160 L25 -159 L24 -153 L16 -153 L16 -145Z','#a06c48');
          path('M-17 -143 Q-16 -155 -10 -164 Q-8 -184 10 -181 Q24 -181 25 -171 Q16 -176 13 -165 Q17 -154 7 -146Z',grad(-182,-145,'#926d48','#533f30','#322720'));
          path('M13 -165 Q18 -156 26 -158 Q26 -151 20 -147 Q14 -150 13 -165Z',dark);
          line('M-14 -146 L3 -143 L12 -148','#be945f',3.7);
          line('M-11 -164 Q-13 -177 3 -178 M-8 -163 Q-8 -174 3 -175','#cc9b6259',1.3);
          at(layer(2.5),0,0,()=>{
            oval(13,-162,2.7,4,'#865737');line('M12 -164 Q16 -164 14 -161','#bd865c',1);
            line('M18 -167 L24 -168',dark,1.4);
            oval(22,-165,1.6,1,dark)
          })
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
})();
