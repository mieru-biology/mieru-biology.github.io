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
  window.paintMammal=function(c,id,t){
    c.save();
    c.lineJoin=c.lineCap='round';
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
      oval(x,y,r*1.7,r*1.4,'#2b1914b5',-.14);
      oval(x,y,r,r,'#ba873f'); oval(x+.16*r,y,r*.78,r*.85,'#120f0c');
      oval(x+r*.36,y-r*.43,.31*r,.31*r,'#fffadd');
    }
    // Stationary strands are clipped to the pelt silhouette, never regenerated randomly.
    function fur(s,x,y,w,h,len,n,tilt=-.26) {
      c.save(); c.clip(shape(s)); let seed=583;
      function noise(){ seed=seed*16807%2147483647;return seed/2147483647 }
      for(let k=0;k<2;k++) {
        c.beginPath(); c.strokeStyle=k?'#180e0a33':'#ffe2ae3a';c.lineWidth=len*.115;
        for(let j=0;j<n;j++) {
          let a=x+noise()*w, b=y+noise()*h, l=len*(.45+noise()*.7);
          c.moveTo(a,b); c.quadraticCurveTo(a+tilt*l,b+l*.44,a+(tilt+.4*noise()-.23)*l,b+l);
        }
        c.stroke()
      }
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
      at(x,y,Math.atan2(y2-y,x2-x),()=>{
        path(`M0 ${-a} Q${l*.65} ${-b} ${l} ${-b} C${l+b*1.3} ${-b} ${l+b*1.3} ${b} ${l} ${b} Q${l*.5} ${b*.83} 0 ${a} C${-1.2*a} ${a} ${-1.2*a} ${-a} 0 ${-a}`,col)
      })
    }
    const mammoth=id==='mammoth',rhino=id==='rhino',early=id==='earlyhorse';
    const dark='#241c1b',bone=grad(-75,-34,'#fff7dc','#e4d4ab','#987858');
    function pachyderm(){
      const phase=t*(rhino?.70:.60), bob=sin(phase*2*tau);
      const wool=rhino||mammoth,deep=rhino?'#302523':mammoth?'#311d19':'#403735',
        mid=rhino?'#806349':mammoth?'#784123':'#857769',
        hi=rhino?'#b69672':mammoth?'#bc8043':'#c0ae91';
      function leg(x,hind,far){
        const [dx,dy]=foot(phase+(far?.5:0)+(hind?.25:0),24,5);
        x+=far?5:0;
        const hip=rhino?-45:-51, ankle=x+dx-(hind?4:0), j=x+.48*dx+(hind?-4:2)+(hind?1:-1)*dy*.51;
        const g=far?'#322522':grad(hip,-1,mid,deep,mid,deep);
        segment(x,hip,j,-24+dy*.35,hind?17:14,9,g);
        segment(j,-24+dy*.35,ankle,dy-8,10,8,g);
        at(ankle,dy,0,()=>{
          path('M-7 -14 Q-7 -6 -9 -3 Q-9 0 -6 0 L10 0 Q14 -2 8 -8 L7 -14',far?dark:grad(-14,0,mid+'00',deep,dark));
          if(!far)for(let i=0;i<3;i++)oval(2+3.5*i,-2.1,1.9,1.5,'#8d7660');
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
          for(let i=0;i<6;i++)at(-49+i*8,-68,.16,()=>line('M0 0 Q-2 15 2 25','#39252135',.7))
        }
      });
      leg(rear,true,false);leg(front,false,false);
      for(let x of [rear,front]){
        const g=light(x,-51,22,mid,mid+'cb',mid+'00');
        oval(x,-51,22,22,g)
      }
      at(0,bob,.016*cos(phase*tau),()=>{
        if(rhino){
          path('M24 -63 Q24 -76 38 -69 L47 -65 Q58 -66 69 -58 L78 -56 Q88 -56 88 -45 L84 -41 Q82 -35 74 -36 L52 -40 L36 -43 Q23 -48 24 -63',grad(-70,-36,hi,mid,deep));
          path('M39 -64 Q30 -78 39 -78 Q47 -71 43 -64',deep);
          path('M49 -63 Q54 -71 54 -76 Q59 -68 59 -61Z',bone,deep,.4);
          path('M67 -57 Q82 -64 98 -87 Q94 -66 82 -54Z',grad(-87,-54,'#433634','#d6bd8a','#7c624c'),deep,.5);
          oval(82,-48,3,2,dark,-.3);line('M65 -42 Q77 -40 85 -43',dark,1);eye(54,-55,1.65);
        }else{
          if(mammoth){
            path('M46 -66 C61 -31 89 -36 99 -61 C93 -26 60 -21 41 -58Z',grad(-60,-32,'#b8a382','#f1dbb1','#a28960'));
          }else{
            path('M28 -66 L70 -56 L72 -51 L61 -48 L34 -52Z',mid);
            path('M63 -56 L96 -49 Q91 -46 65 -48Z',bone,deep,.4);
            path('M56 -69 Q84 -67 94 -55 Q78 -62 56 -61Z',bone)
          }
          const face=mammoth?'M18 -94 C30 -110 44 -114 54 -102 Q61 -94 61 -82 L67 -67 L54 -56 L44 -54 Q16 -56 18 -94':
          'M16 -85 Q40 -103 55 -88 Q62 -81 62 -70 L59 -63 L46 -56 Q14 -52 16 -85';
          path(face,light(47,-90,41,hi,mid,deep)); if(wool)fur(face,18,-108,47,54,5,94);
          let e=sin(t*1.5)*9;
          // The prehensile trunk ends in a short curl.
          path(`M53 -87 Q62 -86 64 -75 C66 -67 63 -50 ${69+e} -30 Q${74+e} -13 ${86+e} -24 L${89+e} -21 C${74+e} 0 ${63+e} -13 ${60+e} -26 C54 -41 53 -53 47 -62Z`,grad(-87,-11,hi,mid,deep));
          for(let i=0;i<9;i++) {
            const x=57+i*.53+(i/10)**2*e;
            at(x,-60+i*4,.12,()=>line('M0 0 Q4 2 8 0','#1b14115e',.8));
          }
          if(mammoth)path('M46 -67 C50 -37 90 -17 96 -57 C96 -14 48 -23 37 -60 Q40 -65 46 -67Z',grad(-67,-28,'#e2cca6','#fff3cc','#b79b78'),deep,.55);
          else path('M43 -65 Q73 -65 90 -48 Q69 -58 42 -56Z',bone,deep,.4);
          at(29,-88,.09*sin(t*2.4),()=>{
            path('M5 2 C-7 -8 -20 -3 -15 9 Q-13 25 -5 26 Q3 19 5 2',light(-4,7,19,mid,deep),deep,.5);
            line('M1 1 Q-16 -3 -12 11',hi,.95);
          },mammoth?.88:1.35,mammoth?.82:1.34);
          if(wool){
            for(let j=0;j<7;j++)at(20+j*4,-97+sin(j)*4,.1,()=>line('M0 0 Q-3 4 -3 8','#dbaf7b59',.76))
          }
          line('M39 -81 Q45 -84 50 -81',deep,1.5);eye(46,-78,1.7)
        }
      });
    }
    function equid(){
      const phase=t*(early?1.08:1),b=sin(phase*tau*2)*1.3;
      const mid=early?'#985732':'#be8852',hi=early?'#cf935d':'#f1cb8e';
      const coat=grad(-94,-45,hi,mid,mid,'#eed5ac','#5b3425');
      function leg(x,hind,far){
        const [dx,dy]=foot(phase+(far?.5:0)+(hind?.25:0),early?30:36,10);
        x+=far?4:0;
        const a=x+dx+(hind?-5:3),j=x+.41*dx+(hind?-10:1)+dy*(hind?.78:-.7);
        const k=-29+dy*.55;
        const f=far?'#452e24':grad(-69,0,mid,'#825033','#322220','#211918');
        segment(x,-66+b,x+(hind?6:-4)+dx*.25,-47+dy*.3,hind?15:10,7,f);
        segment(x+(hind?6:-4)+dx*.25,-47+dy*.3,j,k,7,4,f);
        segment(j,k,a-3,dy-8,3.6,2.9,f);
        at(a,dy,0,()=>{
          path('M-5 -10 Q-4 -5 -4 -1 L5 0 Q4 -4 1 -6 L-1 -10Z',dark);
          line('M-4 -5 L-6 -2 M-1 -5 L-1 -2',far?dark:'#5c4234',1.8);
        });
      }
      leg(-47,true,true);leg(25,false,true);
      at(0,b,0,()=>{
        at(-57,-82,.08*cos(t*3),()=>{
          path('M0 0 Q-10 -5 -17 11 C-24 27 -22 44 -40 53 Q-29 54 -23 47 L-27 56 Q-11 48 -11 23 Q-9 7 2 8',grad(0,55,dark,'#4e3224','#21181b'));
          for(let i=0;i<6;i++)line(`M-3 3 C${-26+i} 12 -10 41 ${-24-i*3} ${51+i*.8}`,'#9f674b75',.75)
        });
        const body='M-67 -70 Q-66 -96 -39 -91 Q-13 -85 8 -92 Q24 -99 37 -90 Q48 -79 40 -63 C27 -45 1 -40 -23 -46 Q-54 -50 -67 -70Z';
        path(body,coat,'#532f21',.75);
        fur(body,-69,-95,110,51,3,170,-.65);
        if(early) for(let i=0;i<16;i++) oval(-57+i*5,-79+7*(i%2)+2*sin(i*14),1.6,2.4,'#f5d2a494',.48);
        at(20,-71,.055*cos(phase*tau),()=>{
          path('M-8 -19 Q4 -18 23 -44 Q35 -58 52 -45 L54 -30 Q40 -28 32 -5 Q22 14 5 16Z',grad(-49,12,mid,hi,mid,'#915639'));
          path('M-11 -19 Q4 -26 14 -44 Q27 -59 48 -51 L43 -47 Q28 -48 17 -30 L15 -33 Q11 -21 -11 -19',dark);
          path('M39 -48 Q35 -54 37 -61 Q45 -58 46 -48 Q47 -54 52 -58 Q54 -49 52 -46Z',dark);
          path('M38 -45 Q50 -52 57 -42 L77 -20 Q79 -12 70 -10 Q62 -9 51 -22 Q32 -23 35 -38Z',grad(-47,-9,hi,mid,'#603927',dark),'#512f23',.5);
          path('M55 -42 L74 -22 L69 -22Z','#e9c895');
          eye(51,-36,1.74);oval(73,-18,2.55,1.65,dark,.3);line('M64 -14 L74 -12',dark,.75);
        },1,early?.74:1)
      });
      leg(-47,true,false);leg(25,false,false);
      oval(-47,-68+b,21,22,light(-47,-68+b,20,mid,mid+'e8',mid+'00'));
      oval(25,-70+b,16,18,light(25,-70+b,16,mid,mid,mid+'00'))
    }
    function gastornis(){
      const phase=t*.82,b=sin(phase*tau*2)*2;
      function leg(far) {
        const [a,d]=foot(phase+(far?.5:0),30,10);
        const x=(far?10:-7)+a, f=far?'#3c2b23':grad(-71,0,'#5d3929','#37251e','#8f6c4a','#7e5631');
        segment(4,-66+b,x*.5-17,-31+d*.44,14,7,f);
        segment(x*.5-17,-31+d*.44,x,-7+d,7,5,f);
        at(x,d,0,()=>{
          line('M-9 -3 Q1 -8 18 -3 M-4 -4 L11 -2',f,4.5);
          line('M15 -3 L20 -1 M-7 -3 L-12 -1',dark,2)
        })
      }
      leg(true);
      at(0,b,0,()=>{
        const p='M-88 -76 Q-70 -84 -61 -99 Q-39 -122 3 -116 C37 -117 18 -154 52 -164 L66 -145 C49 -137 64 -107 55 -82 Q47 -54 11 -52 Q-27 -43 -56 -69 L-76 -64 L-65 -74Z';
        path(p,grad(-156,-52,'#c18e59','#724027','#985a32','#513328','#302523'),dark,.7);
        fur(p,-80,-163,150,120,8,440,-.68);
        for(let i=0;i<12;i++) {
          at(-50+i*5,-88+7*sin(i*.28),.83,()=>path('M0 0 Q-8 15 0 27 Q8 13 0 0',grad(0,27,'#96623e00','#5f392a','#33251e')))
        }
        at(46,-148,.07*cos(phase*tau),()=>{
          path('M-22 -4 Q-13 -31 10 -25 Q26 -21 21 -3 Q8 10 -8 12Z',light(4,-24,32,'#d7a461','#a06137','#563328'));
          path('M13 -17 C40 -27 55 -7 51 8 L39 6 Q24 16 9 2Z',grad(-21,12,'#edc582','#ad7546','#4a342b'),dark,.8);
          line('M12 2 Q24 0 50 7',dark,1.25);oval(26,-11,3,1,dark);eye(2,-10,2.9)
        })
      });
      leg(false);oval(4,-68+b,18,18,light(4,-68+b,18,'#543328','#553022bd','#5a302100'))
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
      const p=t*.86,b=sin(p*2*tau)*2;
      function leg(far){
        let [x,y]=foot(p+(far?.5:0),60,12);
        const h=x*.46+4-y*1.65;
        let f=far?'#332824':grad(-92,-5,'#644832','#755037','#493228');
        segment(0,-89+b,h,-48+y*.33,12,9,f);
        segment(h,-48+y*.33,x,y-9,9,6,f);
        at(x,y,0,()=>{
          path('M-10 -29 L9 -27 L7 -12 Q6 -7 18 -6 L18 -1 L-7 -1 L-7 -15 Z',far?dark:grad(-29,-1,'#926948','#533b2b',dark));
          line('M-8 -24 L8 -20 M-8 -17 L8 -14','#a67f56',1.6)
        })
      }
      function arm(far){
        const a=sin(p*tau-.32)*(far?1:-1),x=a*13-1;
        const col=far?'#3c2d25':grad(-145,-86,'#ad8055','#715036','#5d402f');
        segment(4,-138,x,-109,10,8,col);
        segment(x,-109,10+2*x,-85+7*a,8,6,col);
        oval(12+2*x,-81+7*a,5,7,'#74442d',-.35)
      }
      leg(true);leg(false);
      at(0,b,0,()=>{
        arm(true);
        const coat='M-21 -72 Q-14 -107 -19 -132 Q-17 -147 1 -151 L15 -149 Q26 -136 19 -117 Q13 -102 21 -78 L14 -79 L10 -75 L0 -76 L-5 -72 L-9 -74Z';
        path(coat,light(10,-136,59,'#c39765','#8d613b','#443229'),dark,.8);
        fur(coat,-21,-151,42,82,6,144);
        line('M-14 -104 L16 -103',dark,5);
        path('M3 -145 L6 -163 Q8 -180 23 -172 L25 -165 L29 -160 L25 -159 L24 -153 L16 -153 L16 -145Z','#a06c48');
        path('M-17 -143 Q-16 -155 -10 -164 Q-8 -184 10 -181 Q24 -181 25 -171 Q16 -176 13 -165 Q17 -154 7 -146Z',grad(-182,-145,'#926d48','#533f30','#322720'));
        path('M13 -165 Q18 -156 26 -158 Q26 -151 20 -147 Q14 -150 13 -165Z',dark);
        oval(22,-165,1.6,1,dark);arm(false)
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
      function leg(x,hind,far){
        let [a,z]=foot(phase+(far?.5:0)+(hind?.31:0),m?20:10,m?5:3);
        const e=x+(hind?7:-9)+a*.55, end=x+a+(hind?-6:5),g=far?deep:grad(-23,-1,mid,deep);
        segment(x,-21,e,-10+z*.5,hind?7:5,3.5,g);
        segment(e,-10+z*.5,end,-3+z,3.5,2.1,g);
        for(let i=0;i<3;i++)line(`M${end-1} ${z-3} l${9-i*1.45} ${i+.45}`,far?deep:'#715336',1.3)
      }
      leg(rear,true,true);leg(front,false,true);
      at(0,.6*sin(phase*2*tau),0,()=>{
        let a=6*sin(t*3);
        path(m?`M12 -34 C-25 -44 -56 ${-13+a} -101 ${-23-a} C-62 ${-6+a} -27 -32 8 -23Z`:`M0 -31 C-38 -40 -58 ${-6+a} -100 ${-16+a} Q-92 ${-8+a} -72 -9 L-11 -13Z`,grad(-34,-9,mid,deep,mid));
        const body=m?'M-16 -24 C-12 -42 16 -45 36 -38 Q57 -33 68 -31 L68 -17 Q42 -8 15 -12 Q-11 -10 -16 -24Z':'M-39 -23 Q-26 -33 -5 -31 Q32 -29 63 -30 L66 -13 Q40 -8 1 -11 Q-35 -9 -39 -23Z';
        path(body,grad(m?-41:-31,-10,hi,mid,deep,'#c3ab75'),deep,.6);
        if(m){
          fur(body,-16,-42,84,33,3,147,-.9);
          path('M52 -28 Q62 -39 77 -34 L98 -22 Q92 -17 80 -17 L54 -15',grad(-35,-15,hi,mid,deep,'#eed5ac'));
          oval(62,-33,5.5,8,mid,-.55);oval(63,-33,3,5,deep,-.5);
          eye(77,-28,2.1);oval(97,-22,2.4,1.7,dark);
          line('M85 -19 L95 -20 M89 -21 L99 -14 M87 -21 L100 -17',deep,.62)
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
