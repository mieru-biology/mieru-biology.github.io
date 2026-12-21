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
    function microbe() {
      c.save();c.rotate(.035*sin(phase));c.scale(cos(turn*.61),1);
      c.beginPath(); c.roundRect(-99,-41,198,82,41);
      finish(grad(0,-41,0,41,'#ffefadc7','#d9b359bf','#885d35b5','#50372bbd','#ffbd67c9'),'#ffe99bc9',1.5);
      for(let i=0;i<3;i++) {
        const d=i*2+2;
        c.beginPath();c.roundRect(-99+d,-41+d,198-2*d,82-2*d,41-d);
        finish(i===2?'#ffd37d40':null,['#663625de','#ffe9a4db','#633929c4'][i],1.15);
      }
      granules(0,0,90,34,82,1.1);
      around(6*yaw,1.5*sin(phase),.042*current,()=>strand(0,0,59,24,'#fef3ba',1.62));
      const px=67-4*yaw,py=4*sin(phase*.82);
      ellipse(px,py,11,8,glow(px-4,py-4,13,'#ffeb9774','#f9aa5545','#612d20d4'),'#ffcd8b',1,-.3);
      for(let i=0;i<32;i++) {
        const x=(noise(i)*2-1)*58;
        const y=cos(i*5.1+.41*t)*33;
        ellipse(x,y,1.25,.81,i%3?'#ffd17868':'#fffeda98');
      }
      c.beginPath();c.roundRect(-91,-33,182,66,33);
      finish(grad(0,-33,0,33,'#ffeab471','#ffedd108','#63332530','#fdab5266'));
      arc(58,0,34,34,-1.15,1.4,'#ffefae96',2);
      ellipse(-15+9*yaw,-25+current,57,4.6,'#fff7c94d');
      arc(-57,0,37,37,3.52,4.65,'#fffacbbd',2.25);
      c.restore();
    }
    function vesicle() {
      const r=97+1.3*sin(t*1.4);
      ellipse(0,0,r,r,glow(-25,-40,138,'#fcfff358','#4fcfe52b','#187c9759','#083b5894','#92e2ee86'),'#86deea',.8);
      granules(0,0,84,84,24,1.35,31);
      for(let k=0;k<58;k++) {
        const v=(k+.5)/29-1, rad=sqrt(1-v*v), a=k*2.39996+turn+.07*t;
        const x=83*cos(a)*rad,y=83*v,z=sin(a)*rad;
        ellipse(x,y,2+Math.abs(z),1.4+1.6*Math.abs(z),z<0?'#a3f5ed10':'#ccfff520',z<0?'#a3f5ed28':'#e1faff65',.7,Math.atan2(y,x)+PI/2);
      }
      for(let i=0;i<86;i++) {
        const a=i*TAU/86+t*.021;
        const x=cos(a),y=sin(a),q=r+.6*sin(a*5+2*t);
        const jitter=.65*cos(a*5+phase*2);
        c.save();c.translate(x*q,y*q);c.rotate(a);
        for(const s of [-1,1]) {
          trail(-1,s);c.quadraticCurveTo(-4,s+jitter,-4.4,s*1.45);
          c.moveTo(-8,s);
          c.quadraticCurveTo(-6,s-jitter,-4.8,s*1.45);
          finish(null,'#ffe19bda',1);
        }
        c.restore();
        for(let k of [q,q-9]) {
          ellipse(x*k,y*k,2.8,2.8,'#79c2c9','#cdf8eecc',.8);
          ellipse(x*k-.8,y*k-1,1.25,1.1,'#ffffeece');
        }
      }
      meniscus(0,0,r-10,r-10);
    }
    function cyano() {
      const bend=x=>(9+2*effort)*sin(.029*x+phase)+2*turn*cos(.041*x-phase);
      trail(-90,bend(-90));for(let x=-90;x<91;x+=3)c.lineTo(x,bend(x));
      c.strokeStyle='#bef4b073';c.lineWidth=23;c.stroke();
      for(let i=0;i<17;i++) {
        const px=(i-8)*11.3, py=bend(px);
        const depth=cos(.034*px+phase+turn);
        around(px,py,Math.atan((bend(px+1)-bend(px-1))/2),()=>{
          c.beginPath();c.roundRect(-5.9,-8.9,11.8,17.8,[4,4,5,5]);
          finish(grad(0,-9,0,9,'#b8e894','#41bd9d','#168983','#185668','#4e9476'),'#a3d99f',.72);
          for(let j=0;j<3;j++)ellipse(-.5+depth*.75,0,4.8-j*.85,7-j*1.25,null,'#143d476b',.6);
          granules(0,0,4,6,6,.47,i*29);
          ellipse(-1+depth,-5.4+depth,3.35,1.25,'#e0ffcc83');
          ellipse(4.5,0,1+Math.abs(turn),7.1,'#06455176','#ddffa27b',.65);
        });
      }
      for(const s of [-1,1]) {
        trail(-90,bend(-90)+10*s);for(let x=-90;x<=90;x+=3)c.lineTo(x,bend(x)+10*s);
        finish(null,s===1?'#04342f82':'#b1fae5b8',1.1);
      }
    }
    function stromatolite() {
      const building=c.canvas.id==='large';
      const top=building?Math.min(21,Math.floor((t%11)*2.5)+1):21;
      // Arched laminae follow a common undulating growth surface.
      ellipse(0,52,99,9,'#14241c59');
      function layer(row, offset, color, line) {
        const f=row/21, a=97-13*f;
        c.beginPath();
        for(let j=0;j<=72;j++) {
          const u=(j-36)/36;
          const y=50-38*f-(4+65*f)*sqrt(1-u*u)+
              (3.7+1.1*f)*sin(10*u+.9*f)+1.9*sin(19*u+f)+noise(j*2+row*.3)*2+offset;
          c.lineTo(a*u+turn*6*f*(1-u*u),y);
        }
        if(!line) {c.lineTo(a,51);c.quadraticCurveTo(19,65,-a,51);c.closePath()}
        finish(color,line,1.35);
      }
      layer(top,0,grad(-88,0,93,0,'#16443c','#77bb6d','#c6d26f','#507348','#243a2f'));
      c.save();c.clip();
      for(let j=top-1;j>=0;j--) {
        layer(j,5,grad(-88,0,88,0,'#453f34','#a48e5c','#987a4f','#46392d'));
        layer(j,6,null,j%4===1?'#4d5341':'#483d3069');
        if(j%2) layer(j,7.6,null,'#ffeab46d');
      }
      c.fillStyle=grad(0,-65,0,58,'#ecf8ae28','#ffeeb610','#221a27a1');
      c.fillRect(-100,-65,200,130);
      for(let j=0;j<280;j++){
        const x=noise(2*j)*198-99, y=noise(2*j+1)*126-64;
        ellipse(x,y,noise(j*.79)*2.9+.2,.22+noise(j)*1.5,j%2?'#f9e7a234':'#161e1e40');
      }
      c.restore();
      layer(top,0,null,'#dbdf8885');if(building&&top<21)return;
      for(let k=0;k<7;k++){
        const u=(k/7+t*.097)%1, x=-55+k*17+3*sin(u*10+k), y=-38+Math.abs(x)*.17-u*24;
        c.save(); c.globalAlpha*=sin(PI*u);
        ellipse(x,y,1.3,1.3,'#ccffff65','#defeee',.6);c.restore();
      }
    }
    function mitochondrion(w) {
      c.beginPath();c.roundRect(-15,-7.8,30,15.6,8);
      finish(grad(0,-8,0,8,'#ffdf94','#ef8541','#863223'),'#fed589',1);
      c.beginPath();c.roundRect(-13,-5.8,26,11.6,6);finish(null,'#882a16',.85);
      c.save();c.globalAlpha*=w;
      for(let j=-9;j<=9;j+=3) {
        const s=j%2?1:-1;
        trail(j-1,5*s);c.bezierCurveTo(j-2,-4.1*s,j+1.8,-4.4*s,j+.7,5*s);
        finish(null,'#ffebac',1.1);
      }
      c.restore();
      if(w<1) {c.save();c.globalAlpha*=1-w;strand(0,0,10,3,'#fff6cd',.68);c.restore()}
    }
    function nucleated() {
      for(let j=0;j<2;j++) {
        trail(56,2);
        for(let i=0;i<42;i++)c.lineTo(56+i*1.04,2+(j?1:-1)*i*(.54+(.3+.14*effort)*sin(i*.18-t*4+j))+i*turn*.28);
        finish(null,'#c0f9e5b0',1.8);
      }
      c.beginPath(); c.moveTo(65,1);c.bezierCurveTo(28,-77,-94,-76,-98,-4);
      c.bezierCurveTo(-102,67,16,78,65,1);c.closePath();
      finish(glow(-40,-39,120,'#b4ffcfc9','#58c5a7c5','#168483c7','#195168d5','#6accbfc9'),'#aefce0d9',2);
      c.save();c.clip();
      finish(null,'#0829406b',11);finish(null,'#cffde489',6);
      granules(-22,0,69,46,95,1.5);
      const nx=-32+2*sin(phase)+7*yaw,ny=-3+2*cos(phase);
      for(let k=0;k<7;k++) {
        const a=1.46+.09*k+.12*current;
        arc(nx,ny,31+2.6*k,27+1.8*k,a,a+1.58,'#164474a6',3.2);
        arc(nx,ny,31+2.6*k,27+1.8*k,a,a+1.57,'#9cddfba3',1.45);
      }
      for(let i=0;i<5;i++) {
        const a=i*1.25+t*.07,depth=cos(a+turn);
        around(-26+49*cos(a)-3*yaw,35*sin(a),a+PI/2+.33*cos(phase+i),()=>mitochondrion(1),.73+.13*depth);
      }
      around(nx,ny,.22,()=>{
        ellipse(0,0,27,23,glow(-9,-11,35,'#f0e9ff','#b096dc','#583f8d','#272e58'),'#dbe6ff',1.6);
        ellipse(0,0,24.8,21.2,null,'#f3f4fd73',.99);granules(0,0,23,19,28,.68,79);
        for(let j=0;j<17;j++) {
          const angle=j*TAU/17+.13*t+turn;
          ellipse(26*cos(angle),22*sin(angle),1.56,1.36,'#3a2d5a','#d2ceff',.56);
        }
        ellipse(5,2,9,8,'#492862','#e3c5f9',.9);
        ellipse(2,-1,4,3,'#c986da83');
      });
      meniscus(-25,0,78,55);
      c.restore();
    }
    function symbiosis() {
      const s=((t+.4)%12+12)%12, taking=ramp(1,6,s), changing=ramp(6,10,s), invag=sin(taking*PI);
      c.save();c.globalAlpha*=Math.min(ramp(0,.4,s),1-ramp(11.2,12,s));
      c.beginPath();
      for(let i=0;i<=110;i++) {
        const a=(i-55)*TAU/110, r=1+.028*sin(4*a+.5*t);
        const d=invag*(14*Math.exp(-((Math.abs(a)-.33)**2)/.023)-19*Math.exp(-a*a/.056));
        c.lineTo(-21+76*r*cos(a)+d,69*r*sin(a));
      }
      c.closePath(); finish(glow(-46,-29,114,'#98e6e3da','#3d93b4cc','#0c496bc4','#7ed9e4cc'),'#9ff7f2',2.6);
      granules(-22,0,68,62,76,1.5);
      strand(-44+3*yaw,0,29,26,'#e7f5fe',1.7);
      around(84-taking*78,3*sin(s)-10*taking,.29*cos(.8*s)+turn*.21,()=>{
        const enclosure=ramp(3.7,5.4,s)*(1-changing);
        if(enclosure>0) {
          c.save(); c.globalAlpha*=enclosure;
          ellipse(0,0,20.3,12.5,'#79f6f449','#cffcfe',1.45);
          ellipse(0,1,18.9,10.7,null,'#135986ac',1.16);c.restore();
        }
        mitochondrion(changing);
      },1.15);
      meniscus(-21,0,74-8*invag,68);
      c.restore();
    }
    function alga() {
      c.scale(.78,1);
      ellipse(0,107,18,6,'#364330');
      for(let i of [-2,1,3,-3,2,-1,0]) {
        const h=216-31*Math.abs(i)+6*sin(i*13.6);
        const a=i*.44+.062*sin(t*1.15+i)+.047*current;
        around(0,107,a,()=>{
          const twist=u=>cos(u*5.4+phase+.71*i+turn);
          function point(u,s) {
            const x=sin(6*u+phase+i)*14*u+sin(12*u-t*.7+i)*5*u;
            const width=pow(Math.max(0,sin(u*PI)),.71)*(15+4*sin(u*15+i+t*.45))*(.83+.17*twist(u))+.6;
            c.lineTo(x+s*width,-h*u);
          }
          c.beginPath();for(let j=0;j<=36;j++)point(j/36,-1);
          for(let j=36;j>=0;j--)point(j/36,1);
          finish(grad(-20,-15,17,-.65*h,'#341e2f','#763544','#be4f42','#ee9662'),'#ecad72be',.85);
          c.save();c.clip();
          for(let k=-1;k<=1;k++) {
            c.beginPath();
            for(let j=0;j<=36;j++)point(j/36,k*.62+.28*twist(j/36));
            finish(null,['#34152956','#ffb0696b','#4a1a3a63'][k+1],6.4);
          }
          for(let k=-3;k<=3;k++) {
            c.beginPath();for(let j=0;j<=36;j++)point(j/36,k*.26);
            finish(null,k%2?'#65243970':'#ffd5955a',1.1);
          }
          for(let k=0;k<32;k++){
            const u=k/32;
            c.beginPath();point(u,-1.4);point(u+.01,1.4);finish(null,'#ffe4ab52',.55);
          }
          c.restore();
        });
      }
    }
    function colony() {
      // Schematic of a spherical aggregate, with visibly distinct cell groups.
      ellipse(0,0,98,98,glow(-32,-45,150,'#a9d68678','#2b7953a6','#0e443ace','#a6efa7b3'),'#c4ffc992',1.9);
      let pts=[];
      for(let i=0;i<137;i++) {
        const v=1-(i+.5)*2/137, r=sqrt(1-v*v), a=i*2.39996+t*.14+turn;
        pts.push([r*cos(a)*85,85*v,r*sin(a),i]);
      }
      const green=glow(-4,-4,17,'#d2f594','#6ac157','#2e774d','#124445');
      pts.sort((a,b)=>a[2]-b[2]);
      c.save();c.rotate(.28+.08*current);
      for(let [x,y,z,i] of pts) {
        c.save();c.globalAlpha*=.25+.72*ramp(-.28,.42,z);
        const special=i%20===3;
        const radius=(special?14:11.8)+.45*sin(i+phase);
        around(x,y,Math.atan2(y,x),()=>{
          ellipse(0,0,radius,radius,special?'#e5af48':green,'#dcffc682',.95);
          ellipse(.3,1,radius*.74,radius*.74,'#13373340');
          ellipse(-1+sin(i+phase),cos(i+phase),3.6,3.6,special?'#843e30':'#18513c','#f7f9bd82',.55);
        },.56+.44*Math.abs(z),1);
        ellipse(x-2.5,y-4.6,2.8,1.65,'#efffb280',null,0,-.32);
        c.restore();
      }
      c.restore();meniscus(0,0,99,99);
    }
    function dickinsonia() {
      ellipse(0,6,99,37,'#102d31a1');
      c.scale(1-.06*yaw*yaw,1+.018*current);
      ellipse(0,0,99,40,grad(0,-40,0,40,'#ffc588','#a34634','#843837','#4f2d32'),'#ffca92',1.55);
      c.save();c.clip();
      for(const s of [-1,1]){
        for(let i=0;i<29;i++) {
          const a=-99+198*pow(i/29,1.3), b=-99+198*pow((i+1)/29,1.3);
          const angle=(.73+effort*.65)*sin(1.12*t+i*.27);
          const curve=(13+3*angle+3*s*turn)*(1-.38*(i/29));
          const h=grad(a,0,b,-(b-a)*.4*s,'#642d27','#be5e43','#f4ae71','#b1593f','#522732');
          trail(a,-s);c.quadraticCurveTo(a+curve,24*s,a+curve-1,45*s);c.lineTo(b+curve-1,45*s);
          c.quadraticCurveTo(b+curve,24*s,b,-s);c.closePath();finish(h,'#6c39377a',.44);
          trail(a+1,1.1*s);c.quadraticCurveTo(a+curve+1,24*s,a+curve,45*s);
          finish(null,'#ffda9765',.72);
        }
      }
      ellipse(0,0,100,41,grad(0,-41,0,41,'#fac27982','#ffe49a50','#a4583c18','#50222b3b','#291c2abc'));
      for(let j=0;j<155;j++){
        const x=noise(j)*200-100,y=noise(j+194)*82-41;
        ellipse(x,y,noise(j+.4)*1.05+.12,.54,j%2?'#ffefba55':'#2c202f65');
      }
      ellipse(-21+turn*19,-16,56,14,glow(-21+turn*19,-16,52,'#ffdf9496','#ffe8af00'));
      c.restore();ellipse(0,.5,98,1.6,'#522c29aa');ellipse(0,-1,98,1,'#ffdea3ab');
    }
    function charnia() {
      ellipse(0,223,36,6,'#14333982');
      ellipse(0,221,24,6,grad(0,215,0,227,'#f3b978','#875d3d','#4b3933'));
      const sway=u=>u*u*(31*sin(phase-2.6*u)+17*turn);
      const riseAt=u=>218-441*u+9*u*u*(1+cos(phase-1.8*u));
      trail(0,221);
      for(let j=0;j<=55;j++)c.lineTo(sway(j/55),riseAt(j/55));
      finish(null,'#523739',7.6);finish(null,'#d18a4c',4);
      for(let i=0;i<40;i++) {
        const u=i/40, s=i%2?-1:1, q=.06+.92*u;
        const twist=turn+.36*sin(phase-4*u);
        const w=2+94*pow(sin((.22+u*.78)*PI),.79)*(1-.27*u);
        const x=sway(q),y=riseAt(q), rise=(44+27*sin(u*PI))*(1-.58*u);
        const tilt=Math.atan((sway(q+.01)-sway(q-.01))/8.82);
        around(x,y,tilt+.035*s*sin(phase-u*3),()=>{
          trail(0,10); c.bezierCurveTo(28,6,w+4,-rise*.66,w,-rise);
          c.bezierCurveTo(.6*w,-rise*.82,8,-27,0,-14);c.closePath();
          finish(grad(0,-19,16,11,'#ffe8ab','#e7ad5e','#ad613c','#633334'),'#5c402e',.95);
          c.save();c.clip();
          const n=Math.max(4,Math.round(w/6));
          for(let k=0;k<=n;k++) {
            const a=k/n, y0=-rise*a, x0=w*a;
            trail(x0-9,y0-18);c.quadraticCurveTo(x0+6,y0,x0+4,y0+18);
            finish(null,'#582f2aa3',3.8);
            trail(x0-7,y0-18);c.quadraticCurveTo(x0+8,y0,x0+6,y0+18);
            finish(null,'#ffedb8bc',1.75);
            if(i<33) {
              c.beginPath();
              for(let l=-1;l<=1;l++){
                const f=x0+1+l*2.5,g=y0+l*6;
                c.moveTo(f,g);c.lineTo(f+4,g-4);
              }
              finish(null,'#ffdd9b95',.95);
            }
          }
          c.fillStyle=grad(0,0,w,0,'#46273688','rgba(255,191,105,'+(.18+.15*s*twist)+')','#ffe19f77');
          c.fillRect(-2,-rise-6,w+8,rise+20);
          c.restore();
        },s*cos(twist*.64)*(1+.09*s*twist),1-.14*s*twist);
      }
    }
    function kimberella() {
      ellipse(-4,22,92,12,'#142b2b80');
      // Inferred grazing stroke, based on fan-like scratch traces.
      const beat=.5+.5*sin(phase*1.46), reach=.48*action+.52*beat;
      const tipX=75+19*reach, tipY=16+11*reach+2*turn;
      for(let j=-3;j<=3;j++) {
        trail(72,31);c.quadraticCurveTo(79,32+j*.4,96,31+j*1.9);
        finish(null,'rgba(43,32,39,'+(.14+.61*reach)+')',1.25);
      }
      trail(32,12);c.quadraticCurveTo(67,1,tipX,tipY-3);c.quadraticCurveTo(tipX+6,tipY+6,tipX-7,tipY+4);
      c.quadraticCurveTo(64,22,30,28);finish(grad(72,10,72,30,'#c98065','#ffcf95','#a15f56','#542f36'),'#753e3a',1.6);
      ellipse(tipX-1,tipY+2,4.5,2.5,'#582f39','#ffda94',1.22,-.1);
      for(let k=0;k<9;k++) {
        const u=(t*.61+noise(k))%1;
        c.save();c.globalAlpha*=reach*sin(u*PI);
        ellipse(92+9*noise(k)*u,30-u*(6+15*noise(k+7)),1+noise(k+.7),.8,'#ecd19e');c.restore();
      }
      ellipse(-13,15,84,17,grad(0,2,0,32,'#7c4137','#dd9a6f','#895744'),'#6d4438',1);
      for(let i=0;i<41;i++){
        const u=i*PI/40;
        const x=-14+81*cos(u), y=6+13*sin(u)+(1.65+.8*effort)*sin(1.4*t+u*9);
        ellipse(x,y,4.5,9,grad(x-4,y,x+4,y,'#89513f','#ffe7b5','#cb845b','#68383b'),null,0,.45*cos(u));
      }
      ellipse(-14,0,81,25,grad(0,-25,0,25,'#e7b278','#b77f50','#523f33'),'#ecaf6d',1);
      trail(-93,1);c.bezierCurveTo(-65+6*yaw,-40,38+6*yaw,-51,65,0);c.bezierCurveTo(42,21,-53,25,-93,1);
      finish(grad(-10,-33,-10,19,'#f2ce97','#b08059','#7e523f','#352937'),'#5d403b',1.55);
      c.save();c.clip();
      for(let j=-10;j<10;j++){
        const x=j*8-13;
        trail(x*.76+8*yaw,-35);c.quadraticCurveTo(x*1.08,-16,x,22);
        finish(null,'#ffcc9180',1.7);
      }
      for(let j=0;j<127;j++) {
        const x=161*noise(j)-94,y=52*noise(j+.45)-33;
        ellipse(x,y,noise(j+.12)*1.75+.35,.73,j%3?'#4229366e':'#ffda9fb8');
      }
      ellipse(-26+7*yaw,-18,41,7,'#fff2c53d',null,0,-.1);c.restore();
    }
    // Separate, unbranched filaments. Older rows divide into radial wedges.
    function bangio() {
      ellipse(0,111,56,7,'#19233078');
      for (const k of [-2,2,-1,1,0]) {
        const base=k*18, h=[216,175,130][Math.abs(k)]-11*sin(5*k);
        const drift=k*25+13*current, bend=k*.58+phase;
        const radius=10.7-1.6*Math.abs(k), rows=Math.round(h/6.1);
        function axis(u) {
          return base+drift*u+u*(14*sin(bend-5*u)+6*cos(7*u+phase));
        }
        const width=u=>radius*(1+.05*sin(u*20+k)-.56*ramp(.54,.96,u));
        const side=(u,d)=>c.lineTo(axis(u)+width(u)*d,107-h*u);
        ellipse(base,107,13,6,grad(base,101,base,113,'#ffb884','#932c49','#401d31'));
        c.beginPath();
        for(let j=0;j<=rows;j++)side(j/rows,-1);
        for(let j=rows;j>=0;j--)side(j/rows,1);
        c.closePath(); finish('#a42947','#ffbc92cb',1.6);
        c.save();c.clip();
        for(let j=0;j<rows;j++) {
          const u=j/rows,v=(j+1)/rows,x=axis(u),z=axis(v),a=width(u),b=width(v),y=107-h*u,m=107-h*v;
          trail(x-a,y); c.quadraticCurveTo(x,y+4,x+a,y);
          c.lineTo(z+b,m);c.quadraticCurveTo(z,m+4,z-b,m);c.closePath();
          finish(grad(x-a,y,x+a,y,'#641333','#ee7864','#d34658','#8d223e','#501d35'),'#ffbc8ca1',.72);
          const n=u<.42?4:u<.65?2:1;
          for(let l=0;l<n;l++) {
            const q=-1+(2*l+1)/n, r=Math.sin(q*PI/2);
            const cx=(x+z+r*(a+b))/2, cy=(y+m)/2+1.8*(1-r*r);
            ellipse(cx,cy,a*.55/n,1.6,'#6b153698');
            ellipse(cx-.5,cy-.5,.71,.62,'#ffd498c0');
            if(l) {
              const div=sin((q-1/n)*PI/2+turn*.36+.21*sin(phase+3*u));
              trail(x+a*div,y+2*(1-div*div));c.lineTo(z+b*div,m+2*(1-div*div));
              finish(null,'#ffcd96a6',.77);
            }
          }
        }
        c.beginPath();for(let j=0;j<=rows;j++)side(j/rows,-.53+.14*sin(phase+j*.19));
        finish(null,'#fff5c859',1.9);
        c.restore();
        ellipse(axis(1),107-h,width(1),3.6,'#df7869','#ffd2aa',1);
      }
    }
    // Motion is conjectural. The anterior crescent and repeated divisions
    // follow the fossil outline, without assuming eyes or limbs.
    function spriggina() {
      const spine=u=>6*(1-u)*sin(phase+u*5)+5*yaw*sin(u*PI);
      const width=u=>3+29*pow(sin(u*1.85),.87);
      ellipse(-1,7,98,29,'#1028316b');
      for(let i=0;i<34;i++) {
        const u=i/34, x=-96+168*pow(u,1.16), w=width(u);
        around(x,spine(u),.06*cos(phase+5*u),()=>{
          for(const s of [-1,1]) {
            const h=w*(1+s*turn*.23);
            const run=5+6*u, d=6.8+u*2.5;
            trail(-1,-2*s);c.bezierCurveTo(-1,h*.32*s,-run-5,h*.91*s,-run,h*s);
            c.quadraticCurveTo(-run+5,h*1.04*s,-run+d,h*.89*s);
            c.bezierCurveTo(3,h*.72*s,d,h*.36*s,d,-2*s);c.closePath();
            finish(grad(0,-1,-6,s*h,'#74333a','#df8654','#ffd798','#bf594a','#692b3d'),'#73323b',.86);
            trail(1,2*s);c.quadraticCurveTo(-.2,h*.48*s,1-run,h*.88*s);finish(null,'#ffe6ad93',1.1);
          }
          ellipse(3,0,2.8+1.8*u,w*.27,grad(0,-w*.27,0,w*.27,'#f1a963','#ffdaa1','#b95b41','#632d37'),'#783539',.83);
        });
      }
      trail(48,-34);c.bezierCurveTo(104,-54,120,46,48,34);
      c.bezierCurveTo(78,23,80,-26,48,-34);c.closePath();
      finish(glow(72,-15,51,'#ffdf98','#db7b44','#973845','#4b2230'),'#ffb377',1.55);
      trail(56,-32);c.bezierCurveTo(91,-35,113,31,54,33);finish(null,'#fee3ad94',2);
      for(let j=0;j<36;j++) {
        const a=(noise(j)-.5)*2.8,r=noise(j*2+138)*9+14;
        ellipse(66+r*cos(a),29*sin(a),.5+noise(j+.4),.75,j%2?'#ffc68e99':'#6221328d');
      }
    }
    // Hypothesized feeding currents carry particles toward the apical pits.
    function tribrachidium() {
      ellipse(0,10,100,70,'#09202b7b');
      c.save();c.scale(1,.76);
      ellipse(0,1,97,98,glow(-26,-39,133,'#ffebc4','#ceb28e','#a56978','#422741'),'#f9cfad',1.35);
      for (let j=0;j<118;j++) {
        const a=j*TAU/118,r=95+noise(j)*4;
        trail(79*cos(a),79*sin(a));c.lineTo(r*cos(a+.03),r*sin(a+.03));
        finish(null,j%2?'#f9d59dae':'#723945aa',2.55);
      }
      ellipse(0,-4,87,87,glow(-31,-49,141,'#f7dbbd','#c28592','#89507b','#392b46'),'#743444',1.4);
      c.save();c.clip();
      for(let j=0;j<94;j++){
        ellipse(174*noise(j)-87,174*noise(j+.5)-89,1.1,.75,j%2?'#45233e9c':'#ffe0c4a6');
      }
      c.translate(6*yaw,-8);c.rotate(turn*.3+.24*sin(seed));
      for(let l=0;l<3;l++) {
        c.rotate(TAU/3);
        for(let j=0;j<23;j++) {
          const u=j/23,a=1.42*u-.49,r=19+56*u;
          trail(r*cos(a),r*sin(a));
          c.quadraticCurveTo((r+16)*cos(a-.25),(r+16)*sin(a-.25),87*cos(a-.78+.65*u),87*sin(a-.78+.65*u));
          finish(null,'#572648b8',3.3);finish(null,'#ffd8aa99',1.5);
        }
        trail(1,-16);c.bezierCurveTo(53,-32,65,22,44,60);
        c.bezierCurveTo(49,24,36,-10,7,-4);c.closePath();
        finish(grad(19,13,52,-11,'#51253e','#d17576','#ffca92','#bf6275','#582e41'),'#703840',1.3);
        trail(8,-13);c.bezierCurveTo(40,-22,59,14,47,49);finish(null,'#ffedbfbe',2.5);
        ellipse(14,7,10,7,grad(8,3,20,12,'#3f2634','#713244','#ffb777'),'#ffcf95',1.6,-.18);
        for(let j=0;j<6;j++) {
          const u=(j/6+.19*t+noise(l)+1)%1, r=14+67*(1-u);
          const a=.43+(1-u)*(.5+noise(j)*.81);
          c.save();c.globalAlpha*=sin(PI*u)*(.63+action*.37);
          ellipse(r*cos(a),r*sin(a),1.1+noise(j),1.45,'#fffbd1');c.restore();
        }
      }
      c.restore();
      c.restore();
    }
    c.save(); c.lineCap='round';c.lineJoin='round';
    const renderers={microbe,vesicle,cyano,stromatolite,eukaryote:nucleated,symbiosis,alga,bangio,colony,dickinsonia,charnia,kimberella,spriggina,tribrachidium};
    if (Object.hasOwn(renderers,id)) renderers[id]();
    c.restore();
  };
})();
