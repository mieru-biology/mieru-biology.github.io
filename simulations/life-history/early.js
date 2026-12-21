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
  window.paintEarly = function(c,id,t) {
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
        const u=phase+i*3,theta=noise(u)*TAU+.06*sin(t*.8+i),d=sqrt(noise(u+1));
        const px=x+cos(theta)*a*d, py=y+sin(theta)*b*d;
        const r=scale*(.3+pow(noise(u+2),3)*2.7);
        ellipse(px,py,r,r*.94,i%4?'#112b365c':'#ffeca67e', '#e5ffef67',.4);
        if (r>1.1) arc(px,py,r*.72,r*.67,.68,2.1,'#fffaccb0',.66);
      }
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
      c.save();c.rotate(.035*sin(t));
      c.beginPath(); c.roundRect(-99,-41,198,82,41);
      finish(grad(0,-41,0,41,'#ffefadc7','#d9b359bf','#885d35b5','#50372bbd','#ffbd67c9'),'#ffe99bc9',1.5);
      for(let i=0;i<3;i++) {
        const d=i*2+2;
        c.beginPath();c.roundRect(-99+d,-41+d,198-2*d,82-2*d,41-d);
        finish(i===2?'#ffd37d40':null,['#663625de','#ffe9a4db','#633929c4'][i],1.15);
      }
      granules(0,0,90,34,82,1.1);
      strand(0,0,62,25,'#fef3ba',1.7);
      ellipse(67,2,11,8,'#7e493ba0','#ffcd8b',1,-.3);
      ellipse(-14,-25,57,5,'#fff7c94d');
      arc(-57,0,37,37,3.52,4.65,'#fffacbbd',2.25);
      c.restore();
    }
    function vesicle() {
      const r=97+1.3*sin(t*1.4);
      ellipse(0,0,r,r,glow(-25,-40,138,'#fcfff358','#4fcfe52b','#187c9759','#083b5894','#92e2ee86'),'#86deea',.8);
      granules(0,0,84,84,24,1.35,31);
      for(let i=0;i<86;i++) {
        const a=i*TAU/86+t*.021;
        const x=cos(a),y=sin(a),q=r+.6*sin(a*5+2*t);
        trail(x*q,y*q); c.lineTo(x*(q-9),y*(q-9));finish(null,'#ffe19bba',1.7);
        for(let k of [q,q-9]) {
          ellipse(x*k,y*k,2.8,2.8,'#79c2c9','#cdf8eecc',.8);
          ellipse(x*k-.8,y*k-1,1.25,1.1,'#ffffeece');
        }
      }
      arc(0,0,81,81,3.67,4.39,'#fefffc99',4);
      arc(0,0,77,77,3.8,4.13,'#fefffc70',1.2);
      arc(0,0,84,84,.19,1.48,'#41ecff77',3);
    }
    function cyano() {
      const bend=x=>11*sin(.029*x+.75*t);
      trail(-90,bend(-90));for(let x=-90;x<91;x+=3)c.lineTo(x,bend(x));
      c.strokeStyle='#bef4b073';c.lineWidth=23;c.stroke();
      for(let i=0;i<17;i++) {
        const px=(i-8)*11.3, py=bend(px);
        around(px,py,Math.atan(.32*cos(.029*px+.75*t)),()=>{
          c.beginPath();c.roundRect(-5.9,-8.9,11.8,17.8,[4,4,5,5]);
          finish(grad(0,-9,0,9,'#b8e894','#41bd9d','#168983','#185668','#4e9476'),'#a3d99f',.72);
          for(let j=0;j<3;j++)ellipse(-.5,0,4.8-j*.85,7-j*1.25,null,'#143d476b',.6);
          granules(0,0,4,6,6,.47,i*29);
          ellipse(-1,-5.4,3.35,1.25,'#e0ffcc83');
        });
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
          c.lineTo(a*u,y);
        }
        if(!line) {c.lineTo(a,51);c.quadraticCurveTo(19,65,-a,51);c.closePath()}
        finish(color,line,1.35);
      }
      layer(top,0,grad(-88,0,93,0,'#264137','#9eac53','#b3ad5f','#637548','#243a2f'));
      c.save();c.clip();
      for(let j=top-1;j>=0;j--) {
        layer(j,0,grad(-88,0,88,0,'#453f34','#a48e5c','#987a4f','#46392d'));
        layer(j,1,null,j%4===1?'#4d5341':'#483d3069');
        if(j%2) layer(j,2.6,null,'#ffeab46d');
      }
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
        for(let i=0;i<42;i++)c.lineTo(56+i*1.04,2+(j?1:-1)*i*(.54+.33*sin(i*.18-t*4+j)));
        finish(null,'#c0f9e5b0',1.8);
      }
      c.beginPath(); c.moveTo(65,1);c.bezierCurveTo(28,-77,-94,-76,-98,-4);
      c.bezierCurveTo(-102,67,16,78,65,1);c.closePath();
      finish(glow(-40,-39,120,'#b4ffcfc9','#58c5a7c5','#168483c7','#195168d5','#6accbfc9'),'#aefce0d9',2);
      granules(-22,0,69,46,95,1.5);
      for(let i=0;i<5;i++) {
        const a=i*1.25+t*.06;
        around(-26+50*cos(a),33*sin(a),a+PI/2,()=>mitochondrion(1),.73);
      }
      around(-32+2*sin(t),-3+2*cos(t),.22,()=>{
        ellipse(0,0,27,23,glow(-9,-11,35,'#f0e9ff','#b096dc','#583f8d','#272e58'),'#dbe6ff',1.6);
        ellipse(0,0,24.8,21.2,null,'#f3f4fd73',.99);granules(0,0,23,19,28,.68,79);
        ellipse(5,2,9,8,'#492862','#e3c5f9',.9);
        ellipse(2,-1,4,3,'#c986da83');
      });
      arc(-30,-6,59,41,3.59,4.59,'#deffe9b0',2.8);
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
      strand(-44,0,29,26,'#e7f5fe',1.7);
      around(84-taking*78,3*sin(s)-10*taking,.29*cos(.8*s),()=>mitochondrion(changing),1.15);
      c.restore();
    }
    function alga() {
      c.scale(.78,1);
      ellipse(0,107,18,6,'#364330');
      for(let i of [-2,1,3,-3,2,-1,0]) {
        const h=216-31*Math.abs(i)+6*sin(i*13.6);
        const a=i*.44+.062*sin(t*1.15+i);
        around(0,107,a,()=>{
          function point(u,s) {
            const x=sin(6*u+t*.9+i)*14*u+sin(12*u-t*.7+i)*5*u;
            const width=pow(Math.max(0,sin(u*PI)),.71)*(14+5*sin(u*15+i+t*.45))+.6;
            c.lineTo(x+s*width,-h*u);
          }
          c.beginPath();for(let j=0;j<=36;j++)point(j/36,-1);
          for(let j=36;j>=0;j--)point(j/36,1);
          finish(grad(-20,-15,17,-.65*h,'#341e2f','#763544','#be4f42','#ee9662'),'#ecad72be',.85);
          c.save();c.clip();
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
        const v=1-(i+.5)*2/137, r=sqrt(1-v*v), a=i*2.39996+t*.14;
        pts.push([r*cos(a)*85,85*v,r*sin(a),i]);
      }
      const green=grad(0,-95,0,95,'#edfb94','#72c359','#317452','#1b674b');
      pts.sort((a,b)=>a[2]-b[2]);
      c.save();c.rotate(.28);
      for(let [x,y,z,i] of pts) {
        c.save();c.globalAlpha*=z<0?.28:.98;
        const special=i%20===3;
        const radius=special?14:11.8;
        around(x,y,Math.atan2(y,x),()=>{
          ellipse(0,0,radius,radius,special?'#e5af48':green,'#dcffc682',.95);
          ellipse(.3,1,radius*.74,radius*.74,'#13373360');
          ellipse(-1,0,3.6,3.6,special?'#843e30':'#18513c','#f7f9bd82',.55);
        },.56+.44*Math.abs(z),1);
        ellipse(x-2.5,y-4.6,2.8,1.65,'#efffb280',null,0,-.32);
        c.restore();
      }
      c.restore();arc(0,0,94,94,3.43,4.81,'#f8ffff72',1.8);
    }
    function dickinsonia() {
      ellipse(0,6,99,37,'#102d31a1');
      ellipse(0,0,99,40,grad(0,-40,0,40,'#ffc588','#a34634','#843837','#4f2d32'),'#ffca92',1.55);
      c.save();c.clip();
      for(const s of [-1,1]){
        for(let i=0;i<29;i++) {
          const a=-99+198*pow(i/29,1.3), b=-99+198*pow((i+1)/29,1.3);
          const angle=.19*sin(2*t+i*.21);
          const curve=17+4*angle;
          const h=grad(a,0,b,-(b-a)*.4*s,'#642d27','#be5e43','#f4ae71','#b1593f','#522732');
          trail(a,0);c.quadraticCurveTo(a+curve,24*s,a+curve-1,45*s);c.lineTo(b+curve-1,45*s);
          c.quadraticCurveTo(b+curve,24*s,b,0);c.closePath();finish(h,'#6c39377a',.44);
        }
      }
      ellipse(0,0,100,41,grad(0,-41,0,41,'#fac27982','#ffe49a50','#a4583c18','#50222b3b','#291c2abc'));
      for(let j=0;j<155;j++){
        const x=noise(j)*200-100,y=noise(j+194)*82-41;
        ellipse(x,y,noise(j+.4)*1.05+.12,.54,j%2?'#ffefba55':'#2c202f65');
      }
      c.restore();ellipse(0,.5,98,1.6,'#522c29aa');ellipse(0,-1,98,1,'#ffdea3ab');
    }
    function charnia() {
      ellipse(0,223,36,6,'#14333982');
      ellipse(0,221,24,6,grad(0,215,0,227,'#f3b978','#875d3d','#4b3933'));
      const sway=u=>u*u*25*sin(t*.8+u*2.6);
      trail(0,221);
      for(let j=0;j<=55;j++)c.lineTo(sway(j/55),218-441*j/55);
      finish(null,'#906745',6.5);
      for(let i=0;i<40;i++) {
        const u=i/40, s=i%2?-1:1, w=2+89*pow(sin((.22+u*.78)*PI),.79)*(1-.27*u);
        const x=sway(u),y=191-410*u, rise=(44+27*sin(u*PI))*(1-.58*u);
        around(x,y,0,()=>{
          trail(0,10); c.bezierCurveTo(28,6,w+4,-rise*.66,w,-rise);
          c.bezierCurveTo(.6*w,-rise*.82,8,-27,0,-14);c.closePath();
          finish(grad(0,-18,18,9,'#edbc73','#d59854','#ad613c','#633334'),'#5c402e',.95);
          c.save();c.clip();
          for(let k=0;k<=12;k++) {
            const a=k/12, y0=-rise*a;
            trail(w*a-6,y0-16);c.quadraticCurveTo(w*a+6,y0,w*a+5,y0+18);
            finish(null,'#582f2a95',3.4);
            trail(w*a-4,y0-17);c.quadraticCurveTo(w*a+8,y0,w*a+7,y0+17);
            finish(null,'#ffedb8ac',1.45);
          }
          c.restore();
        },s,1);
      }
    }
    function kimberella() {
      ellipse(-4,22,92,12,'#142b2b80');
      const dx=6*sin(t*1.6);
      trail(32,12); c.quadraticCurveTo(64,3,86+dx,21); c.quadraticCurveTo(94+dx,29,79+dx,29);
      c.quadraticCurveTo(64,22,30,28);finish('#d6a184','#8b4f41',2.3);
      ellipse(-13,15,84,17,grad(0,2,0,32,'#7c4137','#dd9a6f','#895744'),'#6d4438',1);
      for(let i=0;i<41;i++){
        const u=i*PI/40;
        const x=-14+81*cos(u), y=6+12*sin(u)+1.6*sin(1.4*t+u*9);
        ellipse(x,y,4.5,9,grad(x-4,y,x+4,y,'#89513f','#ffe7b5','#cb845b','#68383b'),null,0,.45*cos(u));
      }
      ellipse(-14,0,81,25,grad(0,-25,0,25,'#e7b278','#b77f50','#523f33'),'#ecaf6d',1);
      trail(-93,1);c.bezierCurveTo(-65,-40,38,-51,65,0);c.bezierCurveTo(42,21,-53,25,-93,1);
      finish(grad(-10,-33,-10,19,'#f2ce97','#b08059','#7e523f','#352937'),'#5d403b',1.55);
      c.save();c.clip();
      for(let j=-10;j<10;j++){
        const x=j*8-13;
        trail(x*.76,-35);c.quadraticCurveTo(x*1.08,-16,x,22);
        finish(null,'#ffcc9180',1.7);
      }
      ellipse(-26,-18,41,7,'#fff2c53d',null,0,-.1);c.restore();
    }
    c.save(); c.lineCap='round';c.lineJoin='round';
    const renderers={microbe,vesicle,cyano,stromatolite,eukaryote:nucleated,symbiosis,alga,colony,dickinsonia,charnia,kimberella};
    if (Object.hasOwn(renderers,id)) renderers[id]();
    c.restore();
  };
})();
