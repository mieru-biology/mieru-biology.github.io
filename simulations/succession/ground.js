/* Pre-render once per species and form. Coordinates are relative to the root at (180,310). */
function groundSprite(kind, variant=0) {
  variant=Math.abs(variant|0)%5;
  const cv=document.createElement('canvas');
  cv.width=360; cv.height=320;
  const c=cv.getContext('2d');
  c.translate(180,310);
  c.lineCap='round'; c.lineJoin='round';
  let seed=7635+(variant+1)*1423+kind.length*17;
  const rand=(lo=0,hi=1)=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return lo+(hi-lo)*seed/4294967296};
  const tint=(h,s,l,a=1)=>'hsla('+(h|0)+','+(s|0)+'%,'+(l|0)+'%,'+a+')';
  const {PI,sin,cos,abs,pow}=Math;
  function oval(x,y,w,h,r,color) {
    c.beginPath(); c.ellipse(x,y,w,h,r,0,PI*2); c.fillStyle=color; c.fill();
  }
  function stroke(color,width) { c.strokeStyle=color;c.lineWidth=width;c.stroke() }
  function fill(color) { c.fillStyle=color;c.fill() }
  function line(x,y,u,v,col,w) {
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);stroke(col,w);
  }
  function quad(x,y,u,v,a,b,col,w) {
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(u,v,a,b);stroke(col,w);
  }
  // A point, unit tangent and normal along a quadratic stem.
  function curve(x,y,u,v,a,b,t) {
    const s=1-t,dx=s*(u-x)+t*(a-u),dy=s*(v-y)+t*(b-v),d=Math.hypot(dx,dy)||1;
    return [s*s*x+2*s*t*u+t*t*a,s*s*y+2*s*t*v+t*t*b,dx/d,dy/d,-dy/d,dx/d];
  }
  // Two faces of a folded, tapering grass blade.
  function blade(x,y,u,v,a,b,w,h,s,l) {
    const p=[];
    for(let i=0;i<=14;i++)p.push(curve(x,y,u,v,a,b,i/14));
    for(let side of [-1,1]) {
      c.beginPath(); c.moveTo(x,y);
      for(let i=1;i<15;i++){
        const [X,Y,,,nx,ny]=p[i],k=w*side*pow(1-i/14,.85)*(.32+.5*sin(PI*i/14));
        c.lineTo(X+nx*k,Y+ny*k);
      }
      c.quadraticCurveTo(u,v,x,y);
      fill(tint(h,s,l+(side>0?-6:5)));
    }
    quad(x,y,u,v,a,b,tint(h-6,s+7,l+29,.72),w*.122+.18);
  }
  function tuft(n,scale,base,light){
    for(let i=0;i<n;i++){
      const side=rand()<.5?-1:1, r=rand(.02,1),x=side*r*base, y=rand(-5,.7);
      const a=side*(r*126+rand(2,43))*scale, b=-(rand(122,185)*(1-r)+rand(1,56))*scale;
      const u=x+side*rand(10,80)*r*scale,v=b-rand(28,146)*r*scale;
      const dry=rand()<.13;
      blade(x,y,u,v,a,b,rand(2.7,7.2)*scale,dry?rand(39,49):rand(66,91),rand(35,58),
        light+rand(-10,10)-side*4+(dry?13:0));
    }
  }
  function plume(x,y,dx,dy) {
    // Several fine, curving racemes emerge near the top of the culm.
    for(let f=0;f<11;f++) {
      const r=f/10-.5, len=rand(.72,1.05)-abs(r)*.27;
      const a=x+dx*len+r*39,b=y+dy*len+r*16;
      const u=x+(a-x)*.29+r*9,v=y+(b-y)*.78;
      quad(x,y,u,v,a,b,'#bb9055',1.6);
      for(let i=1;i<29;i++) {
        const t=i/29,[X,Y,tx,ty,nx,ny]=curve(x,y,u,v,a,b,t);
        const side=(i%2?1:-1),k=rand(1.6,5.2)*side*(1.15-t*.75),l=rand(3,10);
        line(X,Y,X+tx*l+nx*k,Y+ty*l+ny*k,tint(rand(34,52),rand(46,69),rand(61,95)+f*.55,.8),rand(.75,2));
      }
      quad(x,y,u,v,a,b,'rgba(255,244,200,.79)',.76);
    }
  }
  function susuki(){
    tuft(43,1,35,32);
    const count=6+variant%4,wind=rand(15,31);
    for(let j=0;j<count;j++){
      const k=(j/(count-1)-.5)*2;
      const x=k*21, a=k*97+rand(-10,10)+[0,2,-9,8,-6][variant],b=-221+52*k*k+rand(-9,16)+k*(variant-2)*10;
      const u=x+(a-x)*rand(.05,.36),v=b*.64;
      quad(x,0,u,v,a,b,'#806738',3.2);quad(x-.62,0,u-.62,v,a-.62,b,'#cfbb71',1.42);
      for(let i=0;i<4;i++){
        const [X,Y,tx,ty]=curve(x,0,u,v,a,b,.13+i*.17),d=((i+j)%2===0?1:-1);
        const reach=(1-i*.095)*rand(67,113);
        blade(X,Y,X+tx*25+d*reach*.16,Y-rand(55,104),X+tx*15+d*reach,Y-rand(10,53),
          rand(4.3,7.1),rand(58,83),44,rand(33,43)-k*5);
        line(X-1.6,Y-1,X+1.6,Y+1,'#8d6439',1.8);
      }
      plume(a,b,wind+rand(-4,14)+k*15,rand(-64,-48)+12*abs(k));
    }
    tuft(26,.86,30,40);tuft(13,.64,22,44);
  }
  function lance(x,y,angle,l,w,h,L) {
    c.save();c.translate(x,y);c.rotate(angle);
    const bend=rand(-.19,.19)*l;
    const gy=t=>bend*t*t;
    for(let d of [-1,1]){
      c.beginPath();c.moveTo(0,0);
      for(let i=1;i<=13;i++){
        const t=i/13;
        const k=w*pow(sin(t*PI),.87)*d*(1.25-.55*t);
        if(i>2 && i<12)c.lineTo((t-.04)*l,gy(t)+k*.86);
        c.lineTo(t*l,gy(t)+k);
      }
      c.quadraticCurveTo(l*.5,0,0,0);
      fill(tint(h,rand(39,53),L+d*4));
      for(let t=.19;t<.8;t+=.16){
        line(t*l,gy(t),(t+.16)*l,gy(t+.16)+w*d*.73*sin(PI*t),tint(69,54,L+17,.67),.57);
      }
    }
    quad(0,0,l*.5,0,l,bend,tint(68,61,L+26,.84),1);
    c.restore();
  }
  function bloom(x,y,r) {
    const tilt=rand(-.65,.65);
    c.save();c.translate(x,y);c.rotate(tilt);c.scale(1,rand(.62,1));
    for(let i=0;i<12;i++){
      const a=i*PI/6+rand(-.11,.11),l=r*rand(.83,1);
      oval(l*cos(a)*.61,l*sin(a)*.61,l*.6,r*.23,a,i%2?'#f9d557':'#ffea8f');
    }
    oval(0,0,r*.42,r*.41,0,'#bb611c'); oval(-.4,-.7,r*.35,r*.33,0,'#ed9f20');
    for(let i=0;i<8;i++)oval(rand(-.24,.24)*r,rand(-.23,.23)*r,.78,.78,0,'#ffe578');
    c.restore();
  }
  function herb(){
    tuft(27,.69,30,34);
    const stems=4+variant%3;
    for(let m=0;m<stems;m++){
      const k=2*m/(stems-1)-1,x=21*k,u=x+rand(-23,23),v=-160+42*k*k;
      const a=k*97+rand(-13,13)+(variant-2)*10,b=-254+67*k*k+rand(-5,29)+k*(variant-2)*14;
      quad(x,0,u,v,a,b,'#43662a',4);quad(x-.85,0,u-.85,v,a-.85,b,'#a6b960',1.6);
      for(let i=0;i<12;i++){
        const t=.05+.069*i,[X,Y,tx,ty]=curve(x,0,u,v,a,b,t);
        const d=(m+i)%2===0?1:-1, angle=Math.atan2(ty,tx)+d*(1.4-.76*t+rand(-.22,.22));
        const len=rand(41,69)*(1-.52*t);
        lance(X,Y,angle,len,len*rand(.14,.21),rand(84,108),rand(23,39)+t*6-5*k);
      }
      for(let i=0;i<6;i++){
        const t=.77+i*.04,[X,Y]=curve(x,0,u,v,a,b,t),d=i%2?1:-1;
        const A=a+d*(5-i)*rand(5,9),B=b+rand(-18,23)-3*i;
        quad(X,Y,A,B+15,A,B,'#8a983d',1.9);
        oval(A,B+3,3.5,5.5,0,'#799135');
        if(rand()<.76||i===5)bloom(A,B,rand(5,8));
      }
    }
    tuft(17,.58,22,46);
  }
  // Pinnae are arranged alternately along each arching rachis.
  function pinna(x,y,a,len,w,h,l) {
    c.save();c.translate(x,y);c.rotate(a);
    for(let d of [-1,1]){
      c.beginPath();c.moveTo(0,0);
      for(let j=0;j<10;j++){
        const t=(j+.5)*.1,k=d*w*pow(sin(PI*pow(t,.75)),.66);
        c.lineTo((t-.05)*len,.28*k);
        c.quadraticCurveTo(t*len,.93*k,(t+.097)*len,k);
      }
      c.lineTo(len,0);c.closePath();fill(tint(h,45,l+d*4));
    }
    line(0,0,len,0,tint(h-30,47,l+21,.92),.73);
    c.restore();
  }
  function frond(a,b,u,v,h,l,w) {
    const x=a*.057;
    quad(x,0,u,v,a,b,tint(h-27,41,l-6),3);
    quad(x-.6,0,u-.6,v,a-.6,b,tint(h-38,55,l+24),1.3);
    for(let j=0;j<37;j++){
      const t=.235+j*.0207,d=j%2?1:-1;
      const [X,Y,tx,ty]=curve(x,0,u,v,a,b,t);
      const L=w*pow(sin(PI*pow((t-.21)/.79,.72)),.86)*rand(.91,1.05);
      pinna(X,Y,Math.atan2(ty,tx)+d*(1.25-.77*t*t),L,Math.min(L*.2,w*.138),h+rand(-4,4),l+t*9-d*2);
    }
  }
  function fern(){
    const lean=(variant-2)*.5;
    for(let d of [-1,1]){
      if(variant!==1||d<0)frond(rand(126,157)*d,rand(-68,-21),d*rand(54,110),rand(-222,-151),146,19,33);
      frond(rand(71,129)*d,rand(-241,-198)-29*lean*d,d*rand(22,53),rand(-201,-147),130,22,rand(32,43));
    }
    frond(lean*67+rand(-9,11),-288,-lean*23+rand(-19,17),-215,129,25,40);
    for(let d of [1,-1])frond(d*rand(129,149),rand(-159,-81),d*rand(33,77),rand(-288,-227),132,27-d*5,rand(24,38));
    for(let d of [-1,1])frond(d*rand(56,105),rand(-130,-82),d*rand(21,59),rand(-188,-149),112,33-d*3,31);
    // A young coiled frond emerging in front of the mature fronds.
    if(variant%2===0){
      const x=rand(-37,23),y=rand(-182,-126);
      for(let i of [5,2.5]){
        const col=i===5?'#355721':'#9cbb56';
        c.beginPath();c.moveTo(2,0);c.quadraticCurveTo(x-13,-97,x,y);
        for(let j=0;j<60;j++){
          const a=PI+j*.16,r=11-j*.16;
          c.lineTo(x+11+cos(a)*r,y+sin(a)*r);
        }
        stroke(col,i);
      }
    }
    frond(rand(-49,37),-48,rand(-28,32),-103,107,35,25);
  }
  function moss(){
    const rise=rand(30,43);
    function cushion(x,y,w,h) {
      const base=rand(76,103);
      oval(x,y-h*.48,w,h*.55,0,tint(base,42,21));
      for(let i=0;i<64;i++) {
        let f=rand(-1,1),g=rand(-1,1)*Math.sqrt(1-f*f);
        const u=x+f*w,v=y-h*(.53-g*.5),L=rand(28,45)-g*15-f*9;
        oval(u,v,rand(2,6),rand(1,4),0,tint(base+rand(-11,8),rand(35,65),L-12));
        for(let j=0;j<5;j++){
          const a=j*PI*.4+f,l=rand(1.8,3.9);
          oval(u+l*cos(a)*.8,v+l*sin(a)*.61-2,l,1.07,a,tint(base+rand(-15,9),rand(35,69),L+rand(-7,12)));
        }
        if(i%9===0){
          const U=u+rand(-9,10),V=v-rand(12,28);
          quad(u,v,U-2,V-3,U,V,'#956533',1);
          oval(U,V,2.8,1.5,.77,'#7f4f2f');oval(U-.7,V-.65,2,.9,.74,'#d3a450');
        }
      }
    }
    for(let j=0;j<8;j++){
      const f=(j/7-.5)*2;
      cushion(f*124,-14,rand(29,39),rise*(1-f*f*.66));
    }
    for(let j=0;j<9;j++){
      const f=(j/8-.5)*2;
      cushion(f*132,-5,rand(23,34),rand(15,30));
    }
    // Rounded, overlapping foliose lichen lobes and cuplike apothecia.
    for(let j=0;j<4;j++){
      const x=rand(-141,136),y=rand(-19,-13);
      for(let i=0;i<32;i++){
        const a=i*2.4,l=(32-i)*.6;
        const u=x+l*cos(a),v=y+.49*l*sin(a);
        oval(u,v,8,3.6,a*.25,tint(84,11,37));
        oval(u-1,v-1,7,3,a*.25,tint(84,14,rand(41,69)));
        if(i%4===0){oval(u,v-1,2.6,1.92,0,'#e3d9ab');oval(u,v-1,1.9,1.3,0,'#965f23')}
      }
    }
  }
  ({susuki,herb,fern,moss})[kind]();
  return cv;
}
