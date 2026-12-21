/* Illustrative reconstructions. Coordinates are local to each specimen, width ≈ 200.
   The symbiosis sequence compresses evolution over generations into a single loop. */
(() => {
  'use strict';
  const {sin, cos, PI, sqrt, pow} = Math, TAU = PI*2;
  const noise = i => {const v = sin(i*174.34+37.26)*5314.2; return v-Math.floor(v)};
  const ramp = (a,b,u) => { const z=Math.max(0,Math.min(1,(u-a)/(b-a))); return z*z*(3-2*z) };
  const tint = (g,colors) => {
    colors.forEach((f,i)=>g.addColorStop(i/(colors.length-1), f)); return g;
  };
  const filamentY=(x,t,{effort=0,yaw=0,seed=0})=>{
    const phase=.84*t+seed;
    return (9+2*effort)*sin(.029*x+phase)+1.34*yaw*cos(.041*x-phase);
  };
  const sequence=t=>((t%12)+12)%12;
  const symbiontX=s=>82-73*ramp(.65,6.9,s);
  window.paintEarly = function(c,id,t,variant,pose={}) {
    const {yaw=0,effort=0,action=0,seed=0}=pose;
    const phase=.84*t+seed, turn=.67*yaw;
    const current=sin(phase)*(.42+.26*effort)+.42*yaw;
    const grad = (x,y,u,v,...colors)=>tint(c.createLinearGradient(x,y,u,v), colors);
    const glow = (x,y,r,...colors)=>tint(c.createRadialGradient(x,y,0,x,y,r),colors);
    function finish(fill,edge,w=1) {
      if(fill) {c.fillStyle=fill;c.fill()}
      if(edge) {c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
    }
    function ellipse(x,y,a,b,color,border,w=1,angle=0) {
      c.beginPath();c.ellipse(x,y,a,b,angle,0,TAU);finish(color,border,w);
    }
    function around(x,y,angle,draw,sx=1,sy=sx) {
      c.save();c.translate(x,y);c.rotate(angle);c.scale(sx,sy);draw();c.restore();
    }
    function trail(x,y) { c.beginPath();c.moveTo(x,y) }
    function arc(x,y,a,b,start,end,stroke,width) {
      c.beginPath();c.ellipse(x,y,a,b,0,start,end);finish(null,stroke,width);
    }
    // Translucent granules with a refracted bright rim in the lower quadrant.
    function granules(x,y,a,b,n,scale,phase=0) {
      for(let i=0;i<n;i++) {
        const u=phase+i*3+seed,theta=noise(u)*TAU+.06*sin(t*.8+i),d=sqrt(noise(u+1));
        const depth=sin(.45*t+u)*sqrt(1-d*d);
        const px=x+(cos(theta)*d+depth*.24*turn)*a, py=y+(sin(theta)*d+depth*.088)*b;
        const r=scale*(.3+pow(noise(u+2),3)*2.7)*(1+.28*depth);
        ellipse(px,py,r,r*.94,i%4?'#112b365c':'#ffeca67e', '#e5ffef67',.4);
        if (r>1.1) arc(px,py,r*.72,r*.67,.68,2.1,'#fffaccb0',.66);
      }
    }
    // A broad internal caustic with a thin rim where the surface turns away.
    function meniscus(x,y,a,b) {
      around(x,y,.025*current,()=>{
        const light=4*current+5*yaw;
        ellipse(0,0,97,97,glow(light-12,-18,111,'#defff60e','#cdfbff04','#061f3f21','#b9fff03a'), '#c9edff59',.9);
        arc(light,-1,89,89,3.5,4.72,'#edfff875',2.2);
        arc(light,-1,82,82,3.69,4.38,'#f7fff753',5.2);
        arc(0,0,92,92,.23,1.87,'#a1fff892',2.4);
        ellipse(light-53,-60,11,3.25,'#ffffffa3',null,0,-.53);
      },a/100,b/100);
    }
    function strand(x,y,a,b,col,w) {
      for(let j=0;j<2;j++) {
        trail(x-a,y);
        for(let i=0;i<=100;i++) {
          const k=i/100, u=k*36+.4*t, h=sin(k*PI);
          c.lineTo(x+(k*2-1)*a+sin(u)*a*.16*h,
            y+b*h*(.65*cos(.7*u)+.25*sin(1.8*u)+.2*sin(2.75*u+PI*j)));
        }
        finish(null,j?col:'#0b252b80',j?w:w+1.5);
      }
    }
    // Model cross-sections. The heads face the aqueous phases on both sides.
    // In the vesicle, a single chain represents a fatty acid. Molecular scale
    // and the thickness of the membrane are exaggerated throughout.
    function lipidPair(x,y,a,spacing,r,acid,k) {
      const ca=cos(a),sa=sin(a),flex=.24*r*sin(2*phase+1.65*k);
      for(const side of [-1,1]) {
        const px=x+side*spacing*ca,py=y+side*spacing*sa;
        const tails=acid?[0]:[-.43*r,.43*r];
        c.beginPath();
        for(const off of tails) {
          const d=off+flex*side, half=.48*side*spacing;
          c.moveTo(px-sa*off,py+ca*off);
          c.lineTo(x+ca*half-sa*d,y+sa*half+ca*d);
          c.lineTo(x+ca*side*.34*r-sa*(off+flex),y+sa*side*.34*r+ca*(off+flex));
        }
        finish(null,acid?'#583e2d':'#592c25',r*(acid?.8:.61));
        finish(null,acid?'#ffcc65':'#ffcb72',r*(acid?.51:.36));
        ellipse(px,py,r,r,acid?'#127b90':'#bb511f',acid?'#13445a':'#723421',r*.16);
        ellipse(px-.13*r,py-.18*r,.8*r,.74*r,acid?'#4fced5':'#ffc463');
        ellipse(px-.35*r,py-.41*r,.34*r,.28*r,'#f8ffffe6');
      }
    }
    function microbe() {
      const large=c.canvas.id==='large';
      c.save();c.rotate(.035*sin(phase));c.scale(cos(turn*.61),1);
      const border=d=>{c.beginPath();c.roundRect(-99+d,-41+d,198-2*d,82-2*d,41-d)};
      border(0);finish(grad(0,-41,0,41,'#e48732','#984f26','#713923','#502621','#c26428'),'#753f2d',1);
      border(6);finish(grad(0,-35,0,35,'#ffdf85','#ffb654','#c57c36','#81422b','#dd8833'),'#ffe89b',.87);
      c.save();c.clip();
      granules(0,0,89,33,large?112:44,.88);
      // One flexible polymer, no nucleus. Cold highlights pick out the
      // foreground loops from the warmer shadow of the back loops.
      around(4*yaw,1.3*sin(phase),.042*current,()=>{
        function point(u) {
          const a=u*TAU,b=a*8+.24*sin(phase);
          const x=60*cos(a)+9*sin(b)+3.8*sin(a*17+phase);
          const y=12*sin(a)+8*cos(b+.2*current)+3.7*cos(a*15+turn);
          return [x,y,cos(a*5+turn)];
        }
        const steps=large?360:140;
        for(let layer=0;layer<2;layer++) {
          c.beginPath();
          for(let i=0;i<=steps;i++) {
            const [x,y,z]=point(i/steps);
            if(i===0||(layer&&z<0))c.moveTo(x,y);
            else c.lineTo(x,y);
          }
          finish(null,'#4c271ca1',layer?3.8:3.3);
          finish(null,layer?'#06515a':'#894531',layer?2.7:2.4);
          finish(null,layer?'#94efe1':'#ffe2a3',layer?1.44:1.08);
          if(large)for(let i=0;i<122;i++) {
            const [x,y,z]=point(i/122);
            if(layer&&z>0)ellipse(x,y-.35,.63,.6,'#f3ffec');
          }
        }
      });
      if(large)for(let i=0;i<39;i++) {
        const a=TAU*i/39, x=80*cos(a)+3*sin(phase+i),y=(27+4*noise(i))*sin(a)+1.6*cos(i+phase);
        const r=.83+1.2*noise(i+8);
        ellipse(x,y,r,r*.83,'#7d341f','#f6b45e',.45);
        ellipse(x-.3*r,y-.29*r,.68*r,.45*r,'#f9c77a');
      }
      border(6);finish(grad(0,-35,0,35,'#fff1b050','#ffe59917','#ffefbd08','#55282140','#ffa7468c'));
      arc(58,0,32,32,-1.1,1.25,'#ffefae96',1.5);
      ellipse(-13+7*yaw,-28+current,49,3.4,'#fff7c956');
      arc(-57,0,32,32,3.36,4.64,'#fffacbbd',1.84);
      c.restore();
      if(large) {
        for(const s of [-1,1]) {
          for(let i=0;i<41;i++)lipidPair((i-20)*2.84,s*38,PI/2,2.05,1.22,false,i);
          for(let i=1;i<42;i++) {
            const a=i*PI/42;
            lipidPair(s*(58+38*sin(a)),38*cos(a),PI/2-s*a,2.05,1.22,false,i+40);
          }
        }
      } else {
        border(1.6);finish(null,'#ffe58c',1.8);border(4.1);finish(null,'#e0913f',1.5);
      }
      c.restore();
    }
    function vesicle() {
      const r=97+.88*sin(t*1.4),large=c.canvas.id==='large';
      ellipse(0,0,r,r,glow(-29,-36,138,'#cbfffc93','#5bd8de73','#1b95b487','#144e6edd','#94dfeb99'),'#155366',1.2);
      // Diffusing solutes: the different concentrations persist because
      // these illustrated particles do not cross the model membrane.
      granules(0,0,80,80,large?60:18,.88,31);
      for(let k=0;k<(large?30:12);k++) {
        const a=k*2.39996+turn*.55+.048*t,rad=(.2+.79*sqrt((k+.25)/30))*77;
        const x=rad*cos(a)+3*sin(phase+k), y=rad*sin(a)+2*cos(1.2*phase+k);
        const s=1.9+1.5*noise(k);
        ellipse(x,y,s,s,glow(x-.3*s,y-.45*s,1.45*s,'#fff9c0','#e7a452','#943b2e','#532733'),'#763e35',.48);
        ellipse(x-.37*s,y-.4*s,.24*s,.23*s,'#ffffdc');
      }
      if(large)for(const s of [-1,1])for(let k=0;k<11;k++) {
        const a=(k-5)*.125+.07*sin(phase+k),rad=106+23*noise(k+9*s)+2*sin(t+k);
        const x=s*rad*cos(a),y=rad*sin(a);
        ellipse(x,y,1.86,1.86,'#798cca','#344d87',.55);
        ellipse(x-.48,y-.64,.82,.77,'#c9e6ff');
      }
      meniscus(0,0,r-11,r-11);
      ellipse(0,0,r-5,r-5,null,grad(0,-92,0,92,'#644432','#483b32','#223340'),10);
      const n=large?104:76;
      for(let i=0;i<n;i++) {
        const a=i*TAU/n+.013*t+.002*sin(i*2+phase),x=cos(a),y=sin(a),q=r-5+.43*sin(a*5+1.4*t);
        if(large)lipidPair(x*q,y*q,a,5,2.43,true,i);
        else {
          trail(x*(q-5),y*(q-5));c.lineTo(x*(q+5),y*(q+5));finish(null,'#ffdb84',2.2);
          for(const k of [q-5,q+5])ellipse(x*k,y*k,3,3,'#50bdc6','#caffee',.85);
        }
      }
    }
    function cyano() {
      const large=c.canvas.id==='large';
      const bend=x=>filamentY(x,t,pose);
      function sheath(d,col,w) {
        trail(-90,bend(-90)+d);
        for(let x=-87;x<=90;x+=3)c.lineTo(x,bend(x)+d);
        finish(null,col,w);
      }
      sheath(0,'#266c6888',22.8);sheath(0,'#aff1cdb3',21.8);
      for(let i=0;i<17;i++) {
        const px=(i-8)*11.3,py=bend(px),depth=cos(.034*px+phase+turn);
        around(px,py,Math.atan((bend(px+1)-bend(px-1))/2),()=>{
          const left=i===0?5:2.65,right=i===16?5:2.65;
          c.beginPath();c.roundRect(-5.78,-8.86,11.56,17.72,[left,right,right,left]);
          finish(grad(0,-9,0,9,'#aceba3','#229880','#146575','#0d4d63','#327a6a'),'#064e53',.7);
          finish(null,'#97dcc3',.36);
          ellipse(depth*.36,.12,4.49,5.32,glow(-.8,-1,6,'#91deb8','#54b8a8','#117a7c21'));
          if(large) {
            // Central cell contents and paired peripheral thylakoid bands.
            granules(0,0,4.1,3.5,14,.23,13*i);
            for(let k=0;k<3;k++) {
              const x=2.83*sin(i+k*3.9+turn),y=2.15*cos(i*4+k*2.46+turn);
              ellipse(x,y,.64,.62,'#096263','#c0e7a8',.13);
              ellipse(x-.2,y-.2,.28,.2,'#8ec586');
            }
          }
          for(const s of [-1,1])for(let j=0;j<3;j++) {
            const h=s*(7.41-j*1.27+.15*depth),w=4.17-j*.29;
            trail(-w,h-s*(.54+j*.17));
            c.bezierCurveTo(-w+.35,h+.76*s,w-.34,h+.68*s,w,h-s*.75);
            finish(null,'#034b4e',.95);
            finish(null,j===1?'#6ad49b':'#abd96f',.46);
            if(large)finish(null,'#effda69e',.14);
          }
          ellipse(5.35,0,.39+.16*Math.abs(turn),6.13,'#103f48','#aeedac',.21);
          ellipse(-1+depth,-6.62+.42*depth,2.85,.92,'#f9ffdc4a');
        });
      }
      sheath(-10.26,'#e9fff1c7',.6);sheath(10.17,'#164953a0',.75);
      if(large)for(const j of [-1,1])sheath(j*9.6,'#f0ffc97e',.33);
    }
    function stromatolite() {
      const large=c.canvas.id==='large';
      // Three new laminae accrete above an existing mound. Keep each
      // buried contour in place while its surface community grows upward.
      const top=large?19+ramp(0,3.6,t)+ramp(4,7.8,t)+ramp(8,12,t):22;
      const samples=large?144:52,cap=.62+.08*sin(seed*2.6);
      const yAt=(x,row)=>{
        const u=x/98,f=row/22,b=Math.max(0,1-u*u);
        // Mildly different dome profiles for neighbouring colonies.
        return 49-(8+97*f)*pow(b,cap)+b*(
          3.4*sin(11*u+.6*f+.46*seed)+1.96*sin(22*u+2*f)+
          1.08*sin(38*u+.48*row)+.59*cos(63*u-.37*row)+.33*sin(122*u+3*f));
      };
      function contour(row,delta) {
        c.beginPath();
        for(let j=0;j<=samples;j++){
          const x=196*j/samples-98;
          c.lineTo(x,yAt(x,row)+delta);
        }
      }
      ellipse(0,52,99,8.6,'#14241c59');
      contour(top,0);
      c.quadraticCurveTo(26,63,-98,49);c.closePath();
      finish(grad(0,-56,0,58,'#d0af74','#a67845','#674431','#352c2c'),'#463526',1.4);
      c.save();c.clip();
      // Fine discontinuous light seams above darker, coarser deposits.
      const hues=['#826044','#bb9663','#b58145','#c7a86a','#9a6941','#dda95f','#9a764a'];
      for(let j=0;j<=Math.floor(top);j++) {
        contour(j,7);
        finish(null,hues[(j*5)%7],5.65);
        finish(null,'#553828cf',1.62+.88*noise(j));
        contour(j,6.35);finish(null,j%3?'#ffd893b2':'#ffebc3',.54+.65*noise(j+5));
        if(large&&j%3!==0){
          contour(j,8.7);finish(null,'#67482e93',.47);
        }
      }
      // Individual grains, pores and tiny inclusions fixed in the rock.
      for(let i=0;i<(large?660:118);i++) {
        const x=186*noise(i)-93,y=yAt(x,noise(i+.7)*22)+7;
        const a=.19+pow(noise(i+.11),2)*1.85,b=.16+.51*noise(i+544);
        const tilt=Math.atan(.016*x+.19*sin(i));
        ellipse(x,y,a,b,i%4?'#57392485':'#ffe6ae91',null,0,tilt);
        if(a>1.13&&large)ellipse(x-.21,y-.22,a*.75,b*.54,'#ffe8b568',null,0,tilt);
      }
      c.fillStyle=grad(-98,0,98,0,'#261d24ac','#40282a48','#ffe0a22c','#fff8c206','#582a2c58','#191626bd');
      c.fillRect(-100,-68,200,130);
      c.fillStyle=grad(0,-48,0,60,'#fff4b322','#ffe6a500','#40232417','#20172099');
      c.fillRect(-100,-68,200,130);
      // Pigmented living mat and a finely interwoven layer of filaments.
      contour(top,2.2);
      finish(null,'#423828',9.8);finish(null,'#175643',8.8);
      finish(null,grad(-98,0,98,0,'#416141','#6f9f50','#bcd368','#689656','#254c38'),5.9);
      contour(top,1.25);finish(null,'#ddf296ac',1.8);
      if(large){
        for(let i=0;i<91;i++) {
          const x=168*noise(i+29)-84,d=.4+4.98*noise(2*i+1);
          const len=3+7*noise(i+11),freq=noise(i)*.57+.43;
          c.beginPath();
          for(let j=0;j<=12;j++) {
            const u=x+len*j/12;
            c.lineTo(u,yAt(u,top)+d+.72*sin(u*freq+i+.17*sin(phase+i)));
          }
          finish(null,i%2?'#135442bc':'#206855',.97);
          finish(null,i%3?'#7fc775':'#deec89',.49);
        }
      }
      c.restore();
      contour(top,0);finish(null,'#20604d',1.24);finish(null,'#bdde72',.72);
      for(let i=0;i<(large?104:39);i++) {
        const x=164*noise(i+.2)-82,y=yAt(x,top)+1.8*noise(i+9),r=.23+noise(i)*.78;
        ellipse(x,y,r*1.32,r,i%3?'#7aa049':'#d9bc7d','#434527',.19);
        ellipse(x-.2,y-.26,r*.76,r*.38,'#ffffadaa');
      }
      // Grains settle, adhere and are progressively covered by the mat.
      for(let i=0;i<(large?28:8);i++) {
        const u=(t*(.13+.08*noise(i+72))+noise(i))%1;
        const fall=ramp(0,.75,u),x=147*noise(i+10)-74+4*(1-fall)*sin(4*u+i);
        const surface=yAt(x,top);
        const height=Math.min(15+15*noise(i+13),surface+69);
        const y=surface-.6-(1-fall)*height+ramp(.8,1,u)*3.5;
        const r=.47+.68*noise(i+3);
        c.save();c.globalAlpha*=ramp(0,.23,u)*(1-ramp(.84,1,u));
        ellipse(x,y,r*1.19,r*.8,'#e6b777','#825d3b',.31,1.5*fall+i);
        ellipse(x-.2,y-.22,r*.6,r*.44,'#fff1b5');
        c.restore();
      }
    }
    // Section through an orange bacterium / mitochondrion. Make the folds
    // part of the contour of the inner membrane, not stripes across the matrix.
    function mitochondrion(w,focus=true) {
      const fine=focus&&c.canvas.id==='large';
      ellipse(.6,1.7,15.7,8.5,'#07313758');
      c.beginPath();c.roundRect(-15,-7.8,30,15.6,8);
      finish(grad(0,-8,0,8,'#fff5af','#dc7132','#a63c22','#732614','#ec9343'),'#652921',1.08);
      finish(null,grad(0,-8,0,8,'#fff9bd','#ffb96f','#ef844e','#ffcf71'),.67);
      function edge(d) {
        for(let j=0;j<3;j++) {
          const x=-4+5*j, h=(7.6+.62*sin(4*j+t*.55))*w;
          c.lineTo(d*(x-.38),-5.94*d);
          c.bezierCurveTo(d*(x-.36),d*(-5.94+h*.27),d*(x-1.17),d*(-5.94+h*.36),d*(x-1),d*(-5.94+h*.78));
          c.bezierCurveTo(d*(x-.85),d*(-5.94+h*1.09),d*(x+.94),d*(-5.94+h*1.08),d*(x+1),d*(-5.94+h*.81));
          c.bezierCurveTo(d*(x+1.24),d*(-5.94+h*.55),d*(x+.35),d*(-5.94+h*.28),d*(x+.38),d*(-5.94));
        }
        c.lineTo(7.1*d,-5.94*d);
        c.bezierCurveTo(15.76*d,-5.92*d,15.76*d,5.92*d,7.1*d,5.94*d);
      }
      trail(-7.1,-5.94);edge(1);edge(-1);c.closePath();
      finish(grad(-1,-6,0,6,'#bd421a','#fd882e','#ffbf5b','#e55918','#a23420'),'#712019',1.11);
      finish(null,grad(0,-6,0,6,'#fffac1','#ffe699','#fffebc','#ffca74'),.52);
      c.save();c.clip();
      if(fine){
        for(let j=0;j<80;j++){
          const x=25*noise(j*3)-12.5+.1*sin(j+t), y=10*noise(j*3+1)-5+.1*cos(t+j);
          ellipse(x,y,.08+.15*noise(j*3+2),.14,j%3?'#762c206e':'#fff6c5b8');
        }
      }
      if(fine||w<1) {
        // A loop of DNA remains visible as the symbiont changes.
        const a=10-8.2*w,b=3.45-1.03*w;
        c.beginPath();
        for(let j=0;j<=96;j++){
          const r=j*TAU/96, d=.84+.105*sin(r*9+t*.45)+.05*sin(r*14);
          c.lineTo(-9.25*w+a*d*cos(r),b*d*sin(r*3+.37*sin(t*.71)));
        }
        c.closePath();finish(null,'#6d251dbd',.82);finish(null,'#fffec5',.38);
      }
      c.restore();
      arc(-7.1,0,7.15,7.08,3.5,4.65,'#ffffd6a3',.6);
      ellipse(-1.5,-6.88,6.9,.41,'#fff8bba1');
    }
    function nucleated() {
      const fine=c.canvas.id==='large';
      for(let j=0;j<2;j++) {
        trail(51,1);
        for(let i=0;i<49;i++){
          const u=i/48, wave=(.25+.13*effort)*sin(i*.15-t*4+j);
          c.lineTo(51+i,1+(j?1:-1)*i*(.51+wave)+u*turn*9);
        }
        finish(null,'#164f5fbb',2.35);finish(null,'#92efdb',1.42);finish(null,'#d8fff1',.49);
      }
      trail(65,1);c.bezierCurveTo(28,-77,-94,-76,-98,-4);
      c.bezierCurveTo(-102,67,16,78,65,1);c.closePath();
      finish(glow(-46,-39,117,'#daffe7ee','#6edbbecf','#2b9d9dcf','#145876e8','#66c9beed'),'#0a726cde',2);
      c.save();c.clip();
      finish(null,'#073f597b',11);finish(null,'#78ebcdca',6);finish(null,'#d0fff2',1.9);
      granules(-22,0,75,49,fine?99:47,1.19);
      if(fine)granules(-21,0,80,51,102,.43,177);
      const nx=-32+1.1*sin(phase)+2.4*yaw,ny=-2+1.15*cos(phase);
      // Folded membrane sheets continuous with the outside of the envelope.
      for(let k=0;k<6;k++) {
        const a=1.51+.11*k+.053*current;
        const rx=31+3.53*k,ry=27+2.65*k;
        const x=nx-26*cos(.28+k*.09), y=ny+22*sin(.28+k*.09);
        trail(x,y);c.quadraticCurveTo(nx-rx*.84,ny+ry*.89,nx+rx*cos(a),ny+ry*sin(a));
        c.ellipse(nx,ny,rx,ry,0,a,a+1.76);
        finish(null,'#19476bcb',3.26);finish(null,'#649fcf',1.97);finish(null,'#b4eeffba',.96);
        if(fine)for(let j=0;j<17;j++){
          const r=a+j*.105;
          ellipse(nx+(rx+1.65)*cos(r),ny+(ry+1.65)*sin(r),.63,.63,'#284759','#bceff8',.22);
        }
      }
      for(const [x,y,angle,size] of [[-54,-34,-.42,.71],[-14,33,-.23,.74],[4,-26,.47,.63],[-78,0,1.4,.62]]) {
        around(x+1.6*cos(phase+x),y+1.6*sin(phase+y),angle+.14*cos(phase+x),()=>mitochondrion(1,false),size);
      }
      around(nx,ny,.09,()=>{
        ellipse(.9,2.9,28.4,24,'#10234758');
        ellipse(0,0,27,23,glow(-9,-11,35,'#e7dcff','#b28dd9','#754598','#332854'),'#37265c',2);
        ellipse(0,0,27,23,null,'#d3e7ff',1.05);
        ellipse(0,0,24.9,21,glow(-9,-10,33,'#c5a7e7','#855eb0','#5f378a','#2e2854'),'#412358',1.7);
        ellipse(0,0,24.9,21,null,'#f3d1ff',.81);
        c.save();c.clip();
        if(fine)granules(0,0,25,21,74,.43,79);
        // Relaxed chromatin, rendered as fine folds rather than X chromosomes.
        for(let j=0;j<(fine?6:3);j++){
          c.beginPath();
          for(let m=0;m<=95;m++){
            const a=TAU*m/95, p=.19*phase+2.3*j;
            const u=8.8*cos(3*a+.17*p)+3.1*sin(10*a+p)+1.33*cos(a*18);
            const v=6.2*sin(a*2)+2.15*cos(7*a+p)+1.36*sin(a*16);
            c.lineTo(12.5*cos(j*1.04)+u,10*sin(j*1.04)+v);
          }
          finish(null,'#36184477',1.4);
          finish(null,j%2?'#efc1ffb8':'#ffe7cce0',.61);
        }
        ellipse(4,2,8.1,7.28,glow(1,-1,10,'#d880bd','#883582','#371f5b'),'#f5b9da',.57);
        if(fine)granules(4,2,7,6,27,.45,23);
        ellipse(-6,-10,12.6,4.58,'#fceaff33',null,0,-.41);
        c.restore();
        // Exaggerated nuclear pores, oblique on the rim.
        for(let j=0;j<16;j++){
          const r=j*TAU/16+.18*turn+.035*sin(phase);
          around(26*cos(r),22*sin(r),r+PI/2,()=>{
            ellipse(0,.24,2.11,1.91,'#392454','#b7a1df',.42);
            ellipse(0,0,1.72,1.1,'#1b1a4a','#f0dafa',.62);
            if(fine)for(let k=0;k<8;k++){
              const a=k*PI/4;
              ellipse(1.65*cos(a),1.02*sin(a),.49,.4,k<4?'#bdb3f8':'#fff1ff','#583a86',.15);
            }
          });
        }
      });
      around(19+1.44*sin(phase),1.1*cos(phase),-.15+.096*current,()=>mitochondrion(1),1.17);
      meniscus(-25,0,78,55);c.restore();
    }
    // One hypothetical route to engulfment. The open contour follows the
    // symbiont until the narrow neck closes, then the two contours separate.
    function symbiosis() {
      const s=c.canvas.id==='large'?Math.min(12,t):sequence(t), x=symbiontX(s), w=ramp(6.1,9.7,s);
      const fine=c.canvas.id==='large', pocket=Math.min(78,x), sealed=s>=4.72;
      const open=PI*(.875-.875*ramp(1.16,4.72,s)),rx=24,ry=16;
      const tip=sealed?55+2*sin(phase):pocket+rx*cos(open);
      const gap=sealed?0:ry*sin(open);
      const reach=sin(PI*ramp(1.52,5.54,s));
      const ripple=1.54*sin(phase);
      trail(-97+ripple,0);
      c.bezierCurveTo(-98,-76-ripple,7,-96,43,-35);
      c.bezierCurveTo(50+reach*22,-23,tip+reach*12,-gap-5,tip,-gap);
      if(!sealed)c.ellipse(pocket,0,rx,ry,0,-open,open,true);
      c.bezierCurveTo(tip+reach*12,gap+5,50+reach*22,23,43,35);
      c.bezierCurveTo(7,96,-98,76+ripple,-97+ripple,0);c.closePath();
      finish(glow(-40,-36,127,'#b7f5e9de','#54b7c9e0','#19527ad6','#569dbee8'),'#164964',2.54);
      finish(null,'#d9ffff',1.38);
      c.save();c.clip();
      finish(null,'#093d69ab',8);finish(null,'#6cdbedb5',4.9);finish(null,'#f0fffa',1.12);
      granules(-22,0,68,62,fine?94:45,1.38);
      if(fine)granules(-22,0,78,65,121,.63,54);
      around(-44+2*yaw,0,.17*sin(phase),()=>{
        strand(0,0,28,24,'#fce9b7',1.34);
        strand(-1,-3,23,18,'#eefef8',.93);
      });
      meniscus(-23,0,72,67);
      c.restore();
      if(sealed&&s<7.9) {
        c.save();c.globalAlpha*=1-ramp(5.68,7.9,s);
        ellipse(x,0,rx,ry,'#12658682','#b6fcff',1.55);
        ellipse(x,0,rx+1.57,ry+1.57,null,'#276086b5',.76);
        c.restore();
      }
      around(x,0,.135*cos(.8*s)+turn*.1,()=>mitochondrion(w),1.18+.075*w);
    }
    // Schematic sheet-forming alga. Project the two-dimensional mosaic and its
    // reflected light through the same bending surface as the blade edges.
    function alga() {
      const large=c.canvas.id==='large';
      ellipse(0,108,40,6,'#092f398f');
      for(const i of [-2,1,3,-3,2,-1,0]){
        const f=Math.abs(i),front=i===0,detail=large&&f<2;
        const h=208-30*f+5*sin(11*i), a=.404*i+.027*current;
        const n=large?38:24;
        around(3*i,100,a,()=>{
          const rows=[];
          for(let k=0;k<=n;k++){
            const u=k/n, twist=cos(5.7*u+phase+.86*i+turn);
            const x=u*(9*sin(6*u+phase+i)+4*sin(u*11+t*.47+i));
            const w=(.66+pow(sin(u*PI),.68)*(front?23:18))*(.86+twist*.13+.07*sin(19*u+t*.47+i));
            rows.push({x,y:-h*u,w,b:twist});
          }
          function pt(k,s){
            const {x,y,w,b}=rows[k];
            c.lineTo(x+w*(s+.16*b*(1-s*s)), y+w*(.09*s*b+.104*s*s));
          }
          function line(s,offset,color,weight){
            c.beginPath();
            for(let k=0;k<=n;k++)pt(k,s+offset*rows[k].b);
            finish(null,color,weight);
          }
          c.beginPath();
          for(let k=0;k<=n;k++)pt(k,-1);
          for(let k=n;k>=0;k--)pt(k,1);
          c.closePath();
          finish(grad(0,0,0,-h,'#203936','#537440','#91b04f','#c0c956','#f7ce69'),'#ead784cd',.92);
          c.save();c.clip();
          line(.04,.31,'#27453374',17);
          line(-.32,.19,'#fcf59c40',9);
          line(.65,.11,'#1c4e4669',7);
          if(detail){
            // Shared, slightly irregular cell corners, without a vascular midrib.
            const div=front?9:7,grid=[];
            for(let k=0;k<=n;k++){
              const {x,y,w,b}=rows[k],row=[];
              for(let j=0;j<=div;j++){
                const s=2*j/div-1+(j&&j<div?.083*(noise(k*71+j)-.5):0);
                row.push([x+w*(s+.16*b*(1-s*s)),y+w*(.09*s*b+.104*s*s)+1.46*(noise(k*53+j)-.5)]);
              }
              grid.push(row);
            }
            for(let k=2;k<n-2;k++){
              const w=rows[k].w/div;
              for(let j=0;j<div;j++){
                const m=grid[k][j],p=grid[k][j+1],q=grid[k+1][j+1],r=grid[k+1][j];
                const salt=k*21+j+i*3,v=noise(salt);
                trail(...m);c.lineTo(...p);c.lineTo(...q);c.lineTo(...r);c.closePath();
                finish(v<.31?'#2b503130':v>.8?'#f1e93d3c':null,'#163e328c',.57);
                if(!front)continue;
                trail(...r);c.lineTo(...m);c.lineTo(...p);finish(null,'#eeffb68f',.33);
                const x=(m[0]+p[0]+q[0]+r[0])/4,y=(m[1]+p[1]+q[1]+r[1])/4;
                ellipse(x+.13*w,y,w*.63,1.95,'#3564387c','#ffed8a70',.25,.34*(v-.5));
                ellipse(x-w*.31,y-.68,w*.34,.77,'#f5ec818a');
                if(pose.detail)ellipse(x+.29*w,y+.67,w*.26,.4,'#31482cb5');
              }
            }
          }else{
            c.beginPath();
            for(let k=1;k<n;k++){const row=rows[k];c.moveTo(row.x-row.w,row.y);pt(k,1)}
            finish(null,'#fff2ab56',.56);
            for(let j=-2;j<=2;j++)line(.31*j,0,'#3651305c',.76);
          }
          line(-.64,.15,'#fffab75c',2.8);line(-.93,0,'#fff5afbf',.95);
          line(.93,0,'#3e582c93',1.65);
          c.fillStyle=grad(0,-h,0,0,'#ffeaa842','#ffffff00','#20262799');
          c.fillRect(-40,-h-3,80,h+6);
          if(!front){c.fillStyle=f===2?'#0a403353':'#28412e2f';c.fillRect(-40,-h-3,80,h+6)}
          c.restore();
        },.8,1);
      }
      // A compact attached base, with no implied roots or conducting tissue.
      ellipse(0,102,29,9,grad(0,94,0,111,'#bba858','#687541','#183631'),'#b59850',.79);
      for(let j=-5;j<=5;j++){
        const x=5.6*j, y=103+2.1*cos(j*2),base=j*1.76;
        trail(base-1.8,90+Math.abs(j));
        c.quadraticCurveTo(base-3,98,x-4,y);c.quadraticCurveTo(x,113,x+3,y+2);
        c.quadraticCurveTo(base+3,97,base+1.65,90+Math.abs(j));
        finish(grad(base,91,x+1,y+4,'#90a54a','#7e9547','#c6b550','#415233'),'#414727a8',.5);
        if(large){
          for(let k=0;k<4;k++){
            const q=(k+.6)/4,xx=base+(x-base)*q,yy=94+(y-92)*q;
            ellipse(xx,yy,2+q,1.65,'#586933ab','#f0dc78a1',.34,-.12*j);
            ellipse(xx-.72,yy-.5,.84,.32,'#f9e683a1');
          }
        }
      }
    }
    // An illustrative spherical aggregate. Pivot around a front cell so that
    // a student can stay with the same cell during its small oscillations.
    function colony() {
      const large=c.canvas.id==='large',pts=[];
      const az=.052*sin(phase)+.048*turn,tilt=.034*cos(t*.63+seed);
      const roll=.24*sin(.38*t+seed)+.16*turn;
      ellipse(0,0,98,98,glow(-32,-45,148,'#a8e99e78','#3b9765a6','#0e4748ed','#78cdb69e'),'#b6ffe397',1.7);
      for(let j=-55;j<=55;j++){
        const v=j*2/111,r=sqrt(1-v*v),a=j*2.399963+az;
        const x=r*sin(a),z=r*cos(a),y=v*cos(tilt)+z*sin(tilt);
        pts.push([84*(x*cos(roll)-y*sin(roll)),84*(x*sin(roll)+y*cos(roll)),z*cos(tilt)-v*sin(tilt),j]);
      }
      pts.sort((a,b)=>a[2]-b[2]);
      const green=glow(-4,-5,18,'#effdb2','#aadb67','#409757','#174f49');
      const gold=glow(-4,-5,19,'#fff5b4','#ffd979','#d88339','#754038');
      let interior=true;
      for(const [x,y,z,j] of pts){
        if(interior&&z>=0){
          ellipse(0,0,85,85,glow(-21,-33,128,'#103e4a27','#174c4898','#061f36a1','#cfffa53d'));
          if(large)granules(0,0,78,78,64,.68,111);
          interior=false;
        }
        const amber=j%15===6||j%15===-9;
        const size=(amber?14.2:12.64)+.5*sin(2.8*j+phase);
        const fine=large&&z>.02;
        c.save();c.globalAlpha*=.24+.76*ramp(-.24,.47,z);
        // The same surface normal controls foreshortening and glare.
        const theta=j===0?roll:Math.atan2(y,x);
        around(x,y,theta,()=>{
          c.scale(size/13,size/13);
          ellipse(0,1.4,13.7,13.25,'#032e357d');
          ellipse(0,0,12.9,12.9,amber?gold:green,'#dcffbda8',.85);
          if(!fine){
            ellipse(.3,.4,4.36,4.36,amber?'#914328':'#18533e','#ebffcf96',.6);
          }else{
            const sweep=.17*sin(phase+j)+j;
            arc(0,0,11.5,11.5,.19,TAU,'#253e369c',.62);
            for(let k=0;k<8;k++){
              const a=k*TAU/8+sweep,u=8.4*cos(a),v=8.4*sin(a);
              ellipse(u,v,3.13,2.37,amber?'#ac5527a1':'#287845a8',amber?'#fff49b87':'#c3ef718f',.47,a+1.3);
              ellipse(u-.49,v-.38,1.86,.66,amber?'#ffcd7589':'#b7f56199',null,0,a+1.3);
            }
            const nx=1.15*sin(j+.7*phase),ny=.94*cos(phase+j);
            ellipse(nx,ny,4.88,4.88,amber?'#99422b':'#185254','#f5ffaab3',.64);
            ellipse(nx+.65,ny+.88,3.4,3.2,amber?'#732634':'#123947');
            ellipse(nx-1.1,ny-1.88,1.94,1.49,amber?'#ffc066b5':'#78cfbba6',null,0,-.34);
            arc(nx,ny,5.4,5.4,.42,2.18,'#f3ffb687',.53);
            if(pose.detail)for(let k=0;k<11;k++){
              const a=k*2.4+j,r=5.7+5*noise(k+12*j);
              ellipse(r*cos(a),r*sin(a),.28+.35*noise(k+j),.33,'#ffffdb97');
            }
          }
          c.rotate(-theta);
          arc(0,0,11.46,11.46,3.41,4.92,'#f9ffc895',1.2);
          ellipse(-4,-6,3.53,1.61,'#fffed891',null,0,-.56);
          ellipse(-.4,-8.12,.9,.7,'#ffffdce0');
        },.5+.5*Math.abs(z),1);
        c.restore();
      }
      meniscus(0,0,99,99);
    }
    // Butterfield (2000), figs. 3–6. Separate unbranched, sheathed filaments.
    // In the central filament the paired discs give way to radial cell files.
    function bangio(){
      const large=c.canvas.id==='large';
      ellipse(0,109,68,8,'#102d388a');
      for(const k of [-2,2,-1,1,0]){
        const f=Math.abs(k),front=k===0,base=23*k;
        const top=[210,172,124][f]+9*sin(12*k),n=[36,30,23][f];
        const nodes=[];
        for(let j=0;j<=n;j++){
          const u=j/n,sw=phase-4.2*u+k*.52;
          const x=base+u*(k*18+8*current+10*sin(sw)+3*cos(7*u+phase));
          const y=101-top*u;
          const r=(6.55-.63*f)*(1+.57*ramp(.45,.58,u)*(k===-1?0:1))*(1+.035*sin(21*u+k));
          nodes.push({x,y,r});
        }
        // Multilobed holdfast joined to the rest of the filament by a narrow neck.
        for(let i=-1;i<=1;i++){
          const x=base+i*7.3,y=107+cos(i*3);
          ellipse(x,y,7.2,4.6,grad(x,y-5,x,y+5,'#ffad83','#bd384e','#541b36'),'#ffca998f',.83,.39*i);
          if(large)for(let b=0;b<3;b++){
            ellipse(x+3.5*(b-1),y,1.81,3.21,'#852042ad','#ffb28f9e',.43,.39*i);
            ellipse(x+3.5*(b-1)-.48,y-1.48,.79,.65,'#ffcd93a8');
          }
        }
        function edge(d,pad=0){
          const {x,y,r}=d;return x+(r+pad);
        }
        c.beginPath();
        for(const p of nodes)c.lineTo(p.x-p.r-1.65,p.y);
        for(let j=n;j>=0;j--)c.lineTo(edge(nodes[j],1.65),nodes[j].y);
        c.closePath();finish('#ffc5bd4c','#ffc3b1bf',.62);
        for(let j=0;j<n;j++){
          const a=nodes[j],b=nodes[j+1],multi=k!==-1&&j>=n*.52;
          const color=grad(a.x-a.r,0,a.x+a.r,0,'#771635','#e95455','#ff9380','#d0435d','#6c1838');
          const bend=a.r*.34;
          trail(a.x-a.r,a.y);c.quadraticCurveTo(a.x,a.y+bend,a.x+a.r,a.y);
          c.lineTo(b.x+b.r,b.y);c.quadraticCurveTo(b.x,b.y+bend,b.x-b.r,b.y);c.closePath();
          finish(color,'#54132f',j%2?.52:1.05);
          trail(a.x-a.r,a.y-.6);c.quadraticCurveTo(a.x,a.y+bend-.6,a.x+a.r,a.y-.6);
          finish(null,'#ffdfaaab',j%2?.31:.56);
          const count=multi?(k===1?2:4):1;
          for(let l=0;l<count;l++){
            const angle=(l/count-.5)*PI,shift=.13*sin(.14*j+phase)+turn*.15;
            const left=l?sin(angle+shift):-1,right=l+1<count?sin(angle+PI/count+shift):1;
            const mid=(right+left)/2,cx=(a.x+b.x+mid*(a.r+b.r))*.5,cy=(a.y+b.y+bend*(1-mid*mid))*.5;
            const w=(right-left)*a.r*.38;
            if(l){
              trail(a.x+a.r*left,a.y+bend*(1-left*left)*.5);c.lineTo(b.x+b.r*left,b.y+bend*(1-left*left)*.5);
              finish(null,'#711636',.78);finish(null,'#ffb478',.29);
            }
            if(large){
              ellipse(cx,cy,w,1.91,'#85143487','#ffce895b',.29);
              ellipse(cx-.16*w,cy-.64,.43*w,.67,'#ffc19e86');
              if(front&&pose.detail)for(let p=0;p<6;p++){
                const s=193*j+l*21+p;
                ellipse(cx+w*(2*noise(s)-1),cy+2.9*(noise(s+.1)-.5),.13+.21*noise(s+.72),.19,p%2?'#ffdeac9c':'#5e1936b8');
              }
            }
          }
        }
        const {x,y,r}=nodes[n];
        ellipse(x,y,r+1.47,r*.43,'#ffaf977f','#ffeac0b5',.68);
        ellipse(x,y,r,r*.31,'#cd3c5b','#ffcb8cbd',.72);
        if(k!==-1)for(let j=0;j<(k===1?4:8);j++){
          const a=j*TAU/(k===1?4:8)+turn*.22;
          trail(x,y);c.lineTo(x+cos(a)*r,y+sin(a)*r*.31);finish(null,'#652141',.63);
        }
        for(let s of [-1.13,-.62,.83]){
          c.beginPath();
          for(let j=0;j<=n;j++){
            const p=nodes[j];c.lineTo(p.x+p.r*(s+.05*sin(j*.21+phase)),p.y);
          }
          finish(null,s>0?'#4e183875':'#fff2cd66',s===-.62?1.3:.72);
        }
      }
    }
    // Paired units sweep outwards from the midline. The end with the
    // smallest units stays distinct from the broad undivided anterior.
    function dickinsonia() {
      const large=c.canvas.id==='large', n=34;
      ellipse(0,5,99,38,'#0d223454');
      c.scale(1-.045*yaw*yaw,1+.018*current);
      const shape=i=>{
        const q=i/n, k=pow(q,1.28), u=-.999+1.84*k;
        const wave=(.35+effort*.5)*sin(phase+i*.32);
        const mid=98*u+sin(PI*k)*wave;
        const rim=97*(-1+1.74*(.69*k+.31*(1-cos(q*PI))/2))+.6;
        const h=39*sqrt(Math.max(0,1-(rim/98)**2));
        return {mid,rim,h,bend:wave+1.15*turn};
      };
      const units=Array.from({length:n+1},(_,i)=>shape(i));
      ellipse(0,0,99,40,glow(72,-12,52,'#ffc28c','#db724e','#823441','#512432'),'#63323c',1.1);
      c.save();c.clip();
      for(const s of [-1,1]){
        // A shallow ribbed surface, with a bright upper lip and a soft
        // shadow confined to each seam; no central leg-like structures.
        for(let i=0;i<n;i++){
          const a=units[i],b=units[i+1],d=a.mid,r=a.rim,h=a.h*s;
          const bend=a.bend-2+2*a.h/39;
          const dx=b.mid-d,bh=b.h*s,dy=-(r-d)/h*dx;
          trail(d,-s*.28);c.bezierCurveTo(d+bend,h*.36,r+bend,h*.79,r,h);
          c.quadraticCurveTo((r+b.rim)/2,(h+bh)/2+s*.99,b.rim,bh);
          c.bezierCurveTo(b.rim+bend,bh*.79,b.mid+bend,bh*.36,b.mid,-s*.28);
          c.closePath();
          finish(grad(d,0,d+dx,dy,'#7c3038','#f59f68','#ef9160','#cb604a','#893743'),'#542536bf',.5);
          trail(d+dx*.21,0);
          c.bezierCurveTo(d+dx*.19+bend,h*.36,r+dx*.2+bend,h*.79,r+dx*.17,h*.96);
          finish(null,'#ffeeb477',Math.min(1.13,dx*.16));
          if(large){
            trail(d+dx*.72,0);
            c.bezierCurveTo(d+dx*.69+bend,h*.36,r+dx*.6+bend,h*.79,r+dx*.46,h*.99);
            finish(null,'#8b2c3969',.56);
            for(let j=0;j<14;j++){
              const v=noise(i*59+j),q=v*v*(3-2*v),w=noise(i+j*.589);
              const x=d+(r-d)*q+3*v*(1-v)*bend+w*dx*.85;
              ellipse(x,h*v,.18+.22*w,.32+.28*w,j%3?'#fff7c44e':'#72253b66');
            }
          }
        }
      }
      ellipse(0,0,100,41,grad(0,-40,0,40,'#8c383c50','#ffce8a9f','#ffe2a230','#9c40531a','#461a3199','#2f1e36c9'));
      ellipse(-16+14*turn,-16,80,19,glow(-16+14*turn,-15,73,'#fff4cc73','#ffe8af00'));
      ellipse(0,0,99,40,null,'#ffd9956b',3.1);
      c.restore();
      trail(-97,.1);c.quadraticCurveTo(-9,1.6,82,.1);c.quadraticCurveTo(-9,-2.6,-97,.1);finish('#702e37bc');
      trail(-93,-.1);c.quadraticCurveTo(-9,-2.5,81,0);finish(null,'#ffe3a0c9',.66);
      arc(82,0,11,17,-1.26,.45,'#fff7db62',1.3);
    }
    // Overlapping first-order branches along a zigzag suture, carrying
    // nested subdivisions. The attachment disc remains fixed as the frond bends.
    function charnia() {
      const large=c.canvas.id==='large';
      ellipse(0,222,46,7,'#1029367a');
      ellipse(0,219,35,8,grad(0,211,0,227,'#f8d095','#ad7555','#59333d'),'#614336',1.3);
      for(let i=0;i<4;i++)ellipse(0,218-i*.6,31-5.5*i,6.7-1.2*i,null,i%2?'#ffde96a3':'#663639b0',1);
      if(large){
        c.beginPath();
        for(let j=0;j<76;j++){
          const a=j*TAU/76;
          c.moveTo(9*cos(a),215+2*sin(a));c.lineTo(32*cos(a+.11),218.8+6.8*sin(a+.11));
        }
        finish(null,'#5128395c',.53);
        arc(0,218.3,32,7,.08,2.24,'#ffdc9ae0',.66);
      }
      const sway=u=>u*u*(28*sin(phase-2.6*u)+17*turn);
      const riseAt=u=>217-440*u+8*u*u*(1+cos(phase-1.8*u));
      trail(-10,217);c.quadraticCurveTo(-4,205,-5,184);c.lineTo(5,184);
      c.quadraticCurveTo(4,207,11,217);c.quadraticCurveTo(0,221,-10,217);
      finish(grad(-8,0,8,0,'#704038','#f7c681','#c77648','#633434'),'#754a36',.91);
      trail(0,198);
      for(let j=3;j<46;j++)c.lineTo(sway(j/45),riseAt(j/45));
      finish(null,'#7b443c',6.2);
      for(let i=0;i<38;i++) {
        const u=i/37, s=i%2?-1:1, q=.066+.902*u;
        const twist=turn+.31*sin(phase-4*u);
        const w=3+90*pow(sin((.189+u*.81)*PI),.76)*(1-.2*u);
        const x=sway(q),y=riseAt(q), rise=(42+31*sin(u*PI))*(1-.57*u);
        const tilt=Math.atan((sway(q+.01)-sway(q-.01))/8.8);
        around(x,y,tilt,()=>{
          const h=12.9*(1-.67*pow(u,6));
          // These offsets describe a single continuous spindle-like branch.
          const level=f=>-rise*(.61*f+.39*f*f);
          const span=f=>h*(.49+.55*sin(.93*PI*f+.15));
          trail(-5,0);
          c.bezierCurveTo(-1,h*1.19,w*.84,level(.56)+h,w,-rise);
          c.bezierCurveTo(.85*w,-rise+3,.3*w,level(.3)-h,-5,-h*.88);
          c.closePath();
          finish(grad(0,-h,h*.66,h,'#ffdd94','#de9852','#a65038','#5b3137'),'#592e33',1.1);
          c.save();c.clip();
          const n=Math.max(3,Math.round(w/5.15));
          const rib=(v,offset=0)=>{
            const f=(v+.29)/n,px=w*f,py=level(f),b=span(f);
            c.moveTo(px-7+offset,py-b*1.7);
            c.bezierCurveTo(px+3+offset,py-b*.7,px-1+offset,py+b*.3,px+10+offset,py+b*1.6);
          };
          c.beginPath();
          for(let k=-1;k<=n;k++)rib(k);
          finish(null,'#602f2ce5',large?2.15:2.5);
          c.beginPath();
          for(let k=-1;k<=n;k++)rib(k,1.4);
          finish(null,'#fff2b1ba',large?.97:1.35);
          if(large){
            for(const side of [-1,1]){
              c.beginPath();
              for(let k=0;k<=n;k++){
                const f=(k+.29)/n,px=w*f,py=level(f),b=span(f);
                for(let j=-5;j<=6;j++){
                  const z=j/6, xx=px+1.3+z*2.5+z*z*z*1.46,yy=py+z*b;
                  c.moveTo(xx,yy);c.quadraticCurveTo(xx+side*1.6,yy-.16,xx+side*2.3-.5,yy-1.5);
                }
              }
              finish(null,side===1?'#ffebab9c':'#78412fa9',.49);
            }
          }
          c.fillStyle=grad(0,0,w,0,'#56262f7d','rgba(255,207,127,'+(.25+.12*s*twist)+')','#ffc98b36','#85283456');
          c.fillRect(-6,-rise-6,w+9,rise+22);
          c.restore();
          trail(-4,-h*.88);c.bezierCurveTo(.3*w,level(.3)-h,.85*w,-rise+3,w,-rise);
          finish(null,'#ffe0a796',.92);
        },s*cos(twist*.54)*(1+.07*s*twist),1-.09*s*twist);
      }
    }
    // Fan-like pairs of scratches are preserved next to Kimberella.
    // The shape of the protruding tissue and its feeding stroke are inferred.
    function kimberella() {
      const large=c.canvas.id==='large';
      const stroke=phase*1.41, reach=.5+.5*cos(stroke),contact=ramp(-.5,.48,sin(stroke));
      const tipX=71+21*reach, tipY=13+8.5*contact+4.4*sin(stroke*.5)+.9*turn;
      ellipse(-9,23,89,11,'#0c232d70');
      ellipse(79,28,29,10,glow(79,28,28,'#a1a471b2','#99806047','#84664300'));
      for(let j=-3;j<=3;j++) {
        const x=98-.65*j*j,y=28+j*2.52;
        for(const d of [-.42,.42]){
          trail(68,28+j*.33+d);c.quadraticCurveTo(79,29+j*.95+d,x,y+d);
          finish(null,'#ffefa5a8',1.12);
          trail(68,28+j*.33+d-.37);c.quadraticCurveTo(79,29+j*.95+d-.37,x,y+d-.37);
          finish(null,'#3e333adc',.63);
        }
      }
      if(large){
        for(let i=0;i<89;i++){
          const x=72+noise(i)*29,y=28+(noise(i+115)-.5)*17;
          ellipse(x,y,.1+noise(i+.58)*.65,.26,i%2?'#ffe7b58a':'#6b473c6e');
        }
      }
      trail(29,6);c.bezierCurveTo(58,20,tipX-11,tipY-14,tipX+1,tipY-3);
      c.quadraticCurveTo(tipX+8,tipY+2,tipX,tipY+5);
      c.bezierCurveTo(tipX-9,tipY+7,56,32,30,25);c.closePath();
      finish(grad(tipX,tipY-8,tipX,tipY+6,'#9d4951','#f4c08a','#e89069','#713e45'),'#783a3d',1.15);
      trail(58,14);c.bezierCurveTo(68,12,tipX-7,tipY-13,tipX+2,tipY-1);
      finish(null,'#fff1c59b',1.31);
      ellipse(tipX,tipY+3,4.4,2.27,grad(0,tipY,0,tipY+6,'#c27258','#5c3239','#331f34'),'#ffd7a6',.67,-.19);
      for(let k=0;k<13;k++){
        const u=(t*.65+noise(k))%1;
        c.save();c.globalAlpha*=contact*sin(u*PI);
        ellipse(tipX+2+10*noise(k)*u,tipY+5-u*(6+14*noise(k+7)),.5+noise(k+.7),.49,'#ffe3a6');c.restore();
      }
      ellipse(-13,15,84,17,grad(0,2,0,32,'#66313c','#da9665','#774453'),'#6d4438',1);
      for(let i=0;i<=49;i++){
        const u=i*PI/49,w=2.65+1.46*sin(u),h=7+3.32*sin(u);
        const x=-14+81*cos(u), y=5+14*sin(u)+(1.2+.8*effort)*sin(1.4*t+u*9);
        around(x,y,.61*cos(u)+.12*sin(phase+u*7),()=>{
          trail(-w,-h);c.quadraticCurveTo(-w*1.35,h*1.19,0,h);
          c.quadraticCurveTo(w*1.46,h*.84,w,-h);c.closePath();
          finish(grad(-w,0,w,0,'#6e3a43','#ffd097','#ffeab5','#dc9b64','#794044'),'#734043a6',.65);
          if(large){
            trail(-.52*w,-.3*h);c.quadraticCurveTo(-.56*w,.46*h,0,h-.45);
            finish(null,'#fffae39e',.62);
            ellipse(.37*w,h*.55,.52,1.2,'#9d4b447d');
          }
        });
      }
      ellipse(-14,0,81,22,grad(0,-16,0,22,'#e7b278','#95543c','#5a3240'),'#efba79',1);
      trail(-94,1);c.bezierCurveTo(-73+6*yaw,-41,26+6*yaw,-48,63,0);c.bezierCurveTo(45,17,-57,26,-94,1);
      finish(grad(-10,-34,-10,18,'#ffdc9a','#d89161','#ab6347','#50373a'),'#73433b',1.2);
      c.save();c.clip();
      for(let j=-13;j<=13;j++){
        const x=j*6-15;
        trail(x*.67+8*yaw,-35);c.quadraticCurveTo(x*1.15,-14,x,22);
        finish(null,'#702f3a70',2.1);
        trail(x*.67+8*yaw+1,-35);c.quadraticCurveTo(x*1.15+1,-14,x+1,22);
        finish(null,'#ffce84a1',1.3);
      }
      for(let j=0;j<(large?334:76);j++){
        const x=161*noise(j)-94,y=52*noise(j+.45)-33;
        ellipse(x,y,noise(j+.12)*1.45+.2,.67,j%3?'#622e376e':'#ffdf92b8');
      }
      ellipse(-26+7*yaw,-18,51,13,glow(-26+7*yaw,-21,48,'#fff5c876','#ffefc100'),null,0,-.1);c.restore();
    }
    // Crescent and repeated divisions, without inferred eyes or legs.
    function spriggina() {
      const large=c.canvas.id==='large';
      const spine=u=>4*(1-u)*sin(phase+u*5)+4*yaw*sin(u*PI);
      ellipse(-1,7,98,29,'#10283166');
      for(let i=0;i<33;i++) {
        const u=i/32,x=-95+158*pow(u,1.17),w=3+29*pow(sin(u*1.73),.87);
        around(x,spine(u),.05*cos(phase+5*u),()=>{
          for(const s of [-1,1]) {
            const h=w*(1+s*turn*.16), run=4+7*u,d=5.5+u*3.2;
            trail(-1,-2*s);c.bezierCurveTo(-1,h*.32*s,-run-5,h*.91*s,-run,h*s);
            c.quadraticCurveTo(-run+5,h*1.04*s,-run+d,h*.89*s);
            c.bezierCurveTo(3,h*.72*s,d,h*.36*s,d,-2*s);c.closePath();
            finish(grad(0,-1,-6,s*h,'#74333a','#df8654','#ffd798','#bf594a','#692b3d'),'#73323b',.79);
            trail(1,2*s);c.quadraticCurveTo(-.2,h*.48*s,1-run,h*.88*s);finish(null,'#ffe6adad',1);
            if(large){
              trail(d*.58,s);c.bezierCurveTo(d*.58,h*.41*s,-run+1,h*.83*s,-run+1,h*.94*s);
              finish(null,'#87344270',.64);
              for(let j=0;j<7;j++){
                const q=.24+.071*j;
                ellipse(-run*q*q+d*(.07+.33*noise(j+i)),q*h*s,.37,.49,j%2?'#66253692':'#fffbd7ae');
              }
            }
          }
          ellipse(3,0,3.2+1.42*u,w*.26,grad(0,-w*.26,0,w*.26,'#e89062','#ffce92','#c05f45','#6b2d39'),'#783539',.83);
          ellipse(2.5,-w*.11,1.5,.55,'#fff9cdac');
        });
      }
      trail(46,-34);c.bezierCurveTo(114,-49,115,49,46,34);
      c.bezierCurveTo(77,20,77,-20,46,-34);c.closePath();
      finish(glow(72,-15,53,'#ffedab','#de864a','#99394a','#492239'),'#ffbe86',1.4);
      c.save();c.clip();
      for(let j=0;j<(large?257:36);j++) {
        const x=49+51*noise(j+.31),y=72*noise(j*2+138)-36;
        ellipse(x,y,.26+noise(j+.4)*1.11,.51,j%2?'#ffc68eb3':'#6221327d');
      }
      for(let i=0;i<3;i++){
        const h=32-i*3,x=107-i*5;
        trail(49,-h);c.bezierCurveTo(x,-h*1.23,x,h*1.23,49,h);
        finish(null,['#ffebbaa6','#ffcc845b','#86313d66'][i],1.08);
      }
      c.restore();
    }
    // Three raised arms converge near the summit. Particles illustrate
    // possible passive feeding currents, not pumping by the organism.
    function tribrachidium() {
      const large=c.canvas.id==='large';
      ellipse(0,10,100,70,'#09202b61');
      c.save();c.scale(1,.76);
      ellipse(0,1,97,98,glow(-26,-39,133,'#ffebc4','#ceb28e','#a56978','#422741'),'#f9cfad',1.35);
      for (let j=0;j<118;j++) {
        const a=j*TAU/118,r=95+noise(j)*4;
        trail(79*cos(a),79*sin(a));c.lineTo(r*cos(a+.03),r*sin(a+.03));
        finish(null,j%2?'#f9d59dae':'#723945aa',2.55);
      }
      ellipse(0,-4,87,87,glow(-31,-49,141,'#f7dbbd','#c28592','#89507b','#392b46'),'#743444',1.4);
      c.save();c.clip();
      c.translate(4*yaw,-8);c.rotate(turn*.18+.15*sin(seed));
      for(let l=0;l<3;l++) {
        c.rotate(TAU/3);
        // Gently curved narrow ridges fan out between the larger arms.
        for(let j=0;j<22;j++) {
          const u=j/22,a=1.4*u-.49,r=21+55*u;
          const f=a-.89+.78*u;
          trail(r*cos(a),r*sin(a));
          c.quadraticCurveTo((r+17)*cos(a-.25),(r+17)*sin(a-.25),92*cos(f),92*sin(f));
          finish(null,'#572648a1',3.4);finish(null,'#ffd8aa97',1.58);
        }
        trail(0,0);c.bezierCurveTo(40,-39,78,10,46,71);
        c.bezierCurveTo(54,19,30,-3,0,5);c.closePath();
        finish(grad(20,18,53,-12,'#4a233d','#c36875','#ffce9c','#b85673','#51273d'),'#703840',1.25);
        trail(2,-1);c.bezierCurveTo(38,-27,68,16,48,60);finish(null,'#ffebbfbd',2.1);
        trail(5,2);c.bezierCurveTo(37,-9,57,19,47,63);finish(null,'#76364daa',1.5);
        ellipse(15,9,11.5,8.9,grad(11,1,17,19,'#612740','#b4676c','#f5b888'),'#efae83',.9,-.29);
        ellipse(15,9,9.4,7.13,glow(12,5,15,'#2e1633','#602742','#ac5258','#ffc58c'),'#6d3047',.82,-.29);
        if(large){
          arc(15,9,9.7,7.15,.25,2.5,'#ffdbabb0',.89);
          for(let j=0;j<130;j++){
            const a=noise(j)*2.09,r=7+noise(j+.15)*76;
            ellipse(r*cos(a),r*sin(a),.36+.46*noise(j+.24),.48,j%2?'#38152e6c':'#ffe3b66e');
          }
        }
      }
      ellipse(0,0,7,6,glow(-1,-2,7,'#fff7c4','#ee9577','#a65268'));
      for(let l=0;l<3;l++) {
        c.rotate(TAU/3);
        for(let j=0;j<9;j++) {
          const u=(j/9+.128*t+noise(l)+1)%1,d=(1-u)**2;
          const angle=1.1+u*8+noise(j)*2;
          const x=15+44*d+cos(angle)*6*(1-u*.64);
          const y=9+48*d+sin(angle)*7*(1-u*.73);
          c.save();c.globalAlpha*=sin(PI*u)*(.8+action*.2);
          ellipse(x,y,1.2+noise(j),1.3,'#fffbd1','#ffe3ae',.35);c.restore();
        }
      }
      c.restore();c.restore();
    }
    c.save(); c.lineCap='round';c.lineJoin='round';
    const renderers={microbe,vesicle,cyano,stromatolite,eukaryote:nucleated,symbiosis,alga,bangio,colony,dickinsonia,charnia,kimberella,spriggina,tribrachidium};
    if (Object.hasOwn(renderers,id)) renderers[id]();
    c.restore();
  };
  // Share the actual animation paths with the magnifier. The sequence in
  // the inspection dialog stops at its final pose until replayed.
  window.paintEarly.inspectPoint=(id,i,x,y,t,pose)=>{
    if(id==='cyano')return [x,filamentY(x,t,pose)];
    if(id==='symbiosis'&&i===2)return [symbiontX(t),0];
    if(id==='colony'&&i===1){
      const turn=.67*pose.yaw,a=.84*t+pose.seed;
      const az=.052*sin(a)+.048*turn,tilt=.034*cos(t*.63+pose.seed);
      const roll=.24*sin(.38*t+pose.seed)+.16*turn,u=sin(az),v=cos(az)*sin(tilt);
      return [84*(u*cos(roll)-v*sin(roll)),84*(u*sin(roll)+v*cos(roll))];
    }
    if(id==='eukaryote'){
      const a=.84*t+pose.seed;
      return i===1?[-32+1.1*sin(a)+2.4*pose.yaw,-2+1.15*cos(a)]:[19+1.44*sin(a),1.1*cos(a)];
    }
    return [x,y];
  };
})();
