// Close-up of one quinone turnover, not the stoichiometry of a full Q cycle.
// Upper face = matrix / stroma. Hydrogen atoms in an OH group are not free H+.
(() => {
'use strict';
const font='system-ui,-apple-system,"Hiragino Sans","Noto Sans CJK JP",sans-serif';
const {sin,cos,min,max,PI}=Math, tau=2*PI;
const ease=t=>(t=min(1,max(0,t)),t*t*(3-2*t));
const mix=(a,b,t)=>a+(b-a)*t;
const point=(a,b,t)=>a.map((n,i)=>mix(n,b[i],t));
const at=(t,start,end)=>ease((t-start)/(end-start));
const lipidCache=[];
function lipid(index){
  if(lipidCache[index])return lipidCache[index];
  const tile=document.createElement('canvas');tile.width=94;tile.height=320;
  const c=tile.getContext('2d');
  c.scale(3,3);c.translate(15,13);c.lineJoin=c.lineCap='round';
  for(const dir of [-1,1]){
    c.beginPath();c.moveTo(0,2);c.lineTo(dir*4.3,14);
    for(let k=0;k<15;k++){
      const bend=dir===1?-max(0,k-7)*.8:0;
      c.lineTo(dir*5.1+(k%2?1.65:-1.65)+bend+(index-1)*k*.27,16+4.7*k);
    }
    c.lineWidth=5;c.strokeStyle='#c99955';c.stroke();
    c.lineWidth=3.35;c.strokeStyle='#fdd899';c.stroke();
    c.beginPath();c.arc(dir*4.3,14,3.2,0,tau);c.fillStyle='#e5b672';c.fill();
  }
  const g=c.createRadialGradient(-3.8,-4,.3,0,0,10.5);
  g.addColorStop(0,'#f1fffd');g.addColorStop(.5,'#96d8c9');g.addColorStop(.9,'#469f96');g.addColorStop(1,'#358977');
  c.beginPath();c.arc(0,0,10,0,tau);c.fillStyle=g;c.fill();c.lineWidth=1.2;c.strokeStyle='#397b71';c.stroke();
  return lipidCache[index]=tile;
}
window.drawATPQuinone=(c,w,h,s,donor='nad')=>{
  if(w<1||h<1)return;
  const narrow=w<480, tiny=w<330, chl=s.kind==='chl', fad=!chl&&donor==='fad';
  const q=chl?'PQ':'Q', t=s.transport, red=t>=.27&&t<.59, now=s.time;
  const mid=h*.513, half=narrow?74:85, r=min(narrow?22:25.5,w*.068);
  const dock=min(224,max(.29*w,2.36*r+56)), span=w-2*dock;
  const wing=dock-1.74*r-7;
  const dist=at(t,.32,.56)-at(t,.8,1);
  const x=dock+span*dist,y=(dist-.5)*half*.59+sin(PI*dist)*4*sin(3*PI*dist);
  const ink='#154e46',blue='#225eaa',coral='#ba3930',taupe='#80541b';
  const fs=tiny?12:narrow?13:15;
  c.save();c.translate(0,mid);c.lineCap=c.lineJoin='round';
  function fill(a,b,...cols){
    const g=c.createLinearGradient(...a,...b);
    cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g;
  }
  function path(coords,col,size){
    c.beginPath();coords.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.strokeStyle=col;c.lineWidth=size;c.stroke();
  }
  function circle([x,y],radius,bg,edge,width=1){
    c.beginPath();c.arc(x,y,radius,0,tau);c.fillStyle=bg;c.fill();
    if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
  }
  function text(str,x,y,size,color,bold=700,maxWidth=w,align='center'){
    c.fillStyle=color;c.font=bold+' '+size+'px '+font;
    c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y,maxWidth);
  }
  function pill(str,x,y,fg,bg,size=fs,maxWidth=200,pad=9){
    c.font='750 '+size+'px '+font;
    const width=min(c.measureText(str).width+2*pad,maxWidth),height=size+12;
    x=max(width/2+3,min(w-3-width/2,x));
    c.beginPath();c.roundRect(x-width/2,y-height/2,width,height,height/2);
    c.fillStyle=bg;c.fill();text(str,x,y,size,fg,750,width-2*pad);
  }
  function bead(p,letter,scale=1){
    const proton=letter==='H⁺',bound=letter==='H',size=(narrow?11.5:13.4)*(bound?.81:1)*scale;
    const [px,py]=p;
    const light=bound?'#fff6e9':proton?'#ff8171':'#68aafa';
    const shade=bound?'#ffd7c9':proton?'#ca3a2e':'#1752a2';
    const g=c.createRadialGradient(px-size*.37,py-size*.44,0,px,py,size);
    g.addColorStop(0,light);g.addColorStop(1,shade);
    circle(p,size+1.25,'#fff');
    circle(p,size,g,bound?'#be3b2e':'#fff',bound?1.8:.9);
    text(letter,px,py,size*1.1,bound?'#922920':'white',780);
  }
  function arrow(a,b,color,width=2.2){
    const angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
    path([a,b],color,width);
    c.save();c.translate(...b);c.rotate(angle);c.beginPath();c.moveTo(1,0);c.lineTo(-7,-4);
    c.lineTo(-7,4);c.closePath();c.fillStyle=color;c.fill();c.restore();
  }
  // The molecular head is enlarged. Keep background lipids light so that
  // neither their head groups nor their tails can be mistaken for the cargo.
  c.fillStyle=fill([0,-mid],[0,h-mid],'#e6f6f3','#fcfffd','#fff1e6');c.fillRect(0,-mid,w,h);
  c.fillStyle=fill([0,-half],[0,half],'#ebcf94','#fff4d2','#ecd2a7');c.fillRect(0,-half,w,2*half);
  const pitch=narrow?17.5:21;
  for(const sign of [-1,1]){
    for(let j=-1;j<w/pitch+2;j++){
      const u=(j+sign*.25)*pitch+1.1*sin(.85*now+j*1.7);
      const tilt=.049*sin(j*3.13+1.45*now+sign);
      c.save();c.translate(u,sign*half+1.35*cos(j*1.09+now*1.4));
      c.transform(pitch/21,0,tilt,-sign*half/83,0,0);
      c.drawImage(lipid((j+4)%3),-15,-13,94/3,320/3);c.restore();
    }
  }
  c.fillStyle=fill([0,-half],[0,half],'#fffcf00a','#fffbedc7','#fffceddf','#fffbedc7','#fffcf00a');
  c.fillRect(0,-half,w,2*half);
  // Unbound H⁺ continues to wander in either aqueous compartment even
  // if electron transfer stalls. Keep the highlighted pair in front.
  const reflect=u=>1-Math.abs(1-(u-2*Math.floor(u/2)));
  const drift=(u,f)=>31*sin(.68*u+f)+15*sin(1.59*u-2.2*f)
     +4.2*cos(4.17*u+1.71*f)+2.7*sin(7.15*u-.84*f);
  // Position the highlighted pair first so free protons can fade behind them.
  const hex=Array.from({length:6},(_,i)=>[x+r*cos(tau*i/6),y+r*sin(tau*i/6)]);
  const O=r*1.92,oh=narrow?26:30,oxR=narrow?9.15:11.2;
  const oxygen=sign=>[x+sign*O,y];
  const angle=(dist-.5)*1.65;
  const hydrogen=sign=>[x+sign*(O+oh*cos(angle)),y+oh*sin(angle)];
  const arrive=at(t,.078,.27),leave=at(t,.59,.787);
  const carriers=[],tracks=[];
  for(const sign of [-1,1]){
    const atom=hydrogen(sign),v=sign===1?1:0;
    const source=[dock+sign*(O+3)+(sign<0&&narrow?24:15),-half-48+v*12];
    const sink=[w-dock+sign*(O+4)-6,half+54+v*6];
    // Make the transfer continuous at both ends. A new pair approaches
    // from solution; released protons then diffuse into the lower pool.
    const before=t>.89?t-1:t;
    const join=at(before,-.11,0);
    const disperse=at(t,.787,.984);
    const dx=drift(now,sign*4.9),dy=drift(now,sign*2.2+2);
    if(t>.89||t<.135){
      const free=1-at(before,.02,.135);
      source[0]+=free*(v?dx*.44:10+dx*.24);
      source[1]+=free*(-4+dy*.21);
    }
    if(t>.89)carriers.push([source,join]);
    if(t>=.787){
      const pos=[max(12,min(w-12,sink[0]+(sign*23+dx*.32)*disperse)),
        sink[1]+(-4+dy*.23)*disperse];
      carriers.push([pos,1-at(t,.82,.99)]);
    }
    if(t<.27||t>=.59&&t<.8){
      const incoming=t<.27;
      const pool=incoming?source:sink;
      const a=incoming?pool:atom,b=incoming?atom:pool;
      const u=incoming?arrive:leave;
      const curve=v=>{
        const pt=point(a,b,v);pt[0]+=sin(PI*v)*sign*(incoming?12:15);
        return pt;
      };
      tracks.push(Array.from({length:17},(_,i)=>curve(i/16)));
      if(incoming||u<1)carriers.push([curve(u),1]);
    }
  }
  c.save();
  for(const side of [-1,1]){
    const base=max(3,Math.round(w/167));
    const count=base*(1+(side>0?1.45*s.gradient:0));
    const used=[];
    for(let i=0;i<Math.ceil(count);i++){
      const f=i*26.57+side*11.7,u=now*(.94+.22*cos(f*.51));
      const named=i%8===2;
      const radius=named?8:4.5+.95*sin(f);
      const px=11+(w-22)*reflect(.24+i*1.236068+drift(u,f)/w);
      const band=(side>0?h-mid:mid)-half-56;
      const py=side*(half+21+band*reflect(i*.75488+drift(u,f+1.9)/58));
      let fade=1;
      for(const [a,b,rad,alpha] of used){
        fade=min(fade,mix(1,ease((Math.hypot(a-px,b-py)-.75*(rad+radius))/radius),alpha));
      }
      for(const [[a,b],opacity] of carriers){
        fade*=mix(1,ease((Math.hypot(a-px,b-py)-radius-12)/10),opacity);
      }
      if((side<0&&s.stage===1)||(side>0&&s.stage===3)){
        const dy=Math.abs(Math.abs(py)-half-35);
        fade*=ease((dy+max(0,Math.abs(px-w/2)-min(.13*w,47.5)))/15);
      }
      c.globalAlpha=(named?.54:.48)*min(1,count-i)*fade;
      if(c.globalAlpha<.01)continue;
      used.push([px,py,radius,ease(c.globalAlpha/.29)]);
      if(named)bead([px,py],'H⁺',radius/(narrow?11.5:13.4));
      else{
        circle([px,py],radius,'#dc4136','#fff',.8);
        circle([px-1,py-1],radius*.32,'#ffccc6');
      }
    }
  }
  c.restore();
  // A cutaway into the two quinone-binding pockets. Lingering shadows
  // separate membrane-spanning helices from the peripheral domains.
  const sea=['#bbe5de','#5cabb4','#24677f','#1e5367'];
  const pine=['#b9e8bf','#5db591','#247967','#185954'];
  const leaf=['#d9eda5','#8bc868','#398058','#26593c'];
  function lobe(px,py,rx,ry,palette,seed=0,angle=0){
    c.save();c.translate(px,py);c.rotate(angle);
    const pts=[];
    for(let k=0;k<24;k++){
      const a=tau*k/24,j=1+.085*cos(5*a+seed)+.052*sin(3*a+seed);
      pts.push([j*rx*cos(a),j*ry*sin(a)]);
    }
    c.beginPath();c.moveTo(...point(pts[23],pts[0],.5));
    for(let k=0;k<24;k++)c.quadraticCurveTo(...pts[k],...point(pts[k],pts[(k+1)%24],.5));
    c.closePath();c.fillStyle=fill([-rx*.35,-ry],[rx*.45,ry],...palette);
    c.fill();c.lineWidth=1.1;c.strokeStyle=palette[3];c.stroke();
    c.beginPath();c.ellipse(-rx*.22,-ry*.62,rx*.35,ry*.10,-.23,0,tau);
    c.fillStyle='#ffffff48';c.fill();c.restore();
  }
  function complex(second){
    c.save();
    // The exit site opens onto the opposite side of the bilayer.
    if(second){c.translate(w,0);c.scale(-1,-1)}
    const pal=chl?(second?pine:leaf):second?sea:['#aeebe1','#4dafac','#2a7885','#195b65'];
    const W=wing, n=max(4,Math.round(W/16));
    lobe(W*.36,half-1,W*.58,25,pal,4,-.16);
    for(let i=0;i<n;i++){
      const pitch=W/n,px=pitch*(i+.16),rr=.73*pitch;
      c.save();c.translate(px,4*cos(3*i));c.rotate(.052*cos(i*2.6));
      const height=half+5*sin(i*1.7);
      c.beginPath();c.roundRect(-rr,-height,2*rr,2*height,rr);
      c.fillStyle=fill([-rr,0],[rr,0],pal[2],pal[0],pal[1],pal[2]);c.fill();
      c.lineWidth=.9;c.strokeStyle=pal[3];c.stroke();
      for(let j=-5;j<=5;j++){
        c.beginPath();c.ellipse(0,j*11,rr*.83,5,-.16,.15,2.94);
        c.strokeStyle='#17414538';c.lineWidth=1.25;c.stroke();
      }
      c.restore();
    }
    // Uneven lobes along the half-channel. Bound their aspect ratio
    // on wide displays rather than stretching one domain across the panel.
    const pieces=Math.max(1,Math.ceil(W/80));
    const unit=W/pieces;
    for(let i=0;i<pieces;i++){
      const u=i*unit;
      const palette=i%2?pal:(chl?leaf:sea);
      lobe(u+.36*unit,-half+3*sin(i*3),unit*.70,26,palette,1+i*.66,.1);
      lobe(u+.40*unit,30+cos(i*4.63)*8,unit*.6,25,pal,2+i*.91,-.22);
      lobe(u+.28*unit,half-7,unit*.64,25,palette,3+i*2.1,.18);
      lobe(u+.52*unit,-50+sin(i*3.6)*5,unit*.54,21,pal,4+i*1.21,.19);
    }
    if(!second&&!chl){
      lobe(W*.43,-half-15,min(49,W*.49),27,pal,3.6,-.2);
      lobe(W*.30,-half-7,min(35,W*.34),21,sea,1.8,.12);
    }
    if(chl&&!second){
      for(let j=0;j<5;j++){
        circle([W*(.22+.23*(j%2)),j*16-42],6.8,'#a4ca50','#4d832d',1.5);
      }
      for(const [i,j] of [[0,0],[1,0],[.55,1],[1.55,1]])
        circle([W*.57+7*i,half+4+j*7],5.2,'#a57348','#6c4e3a');
    }
    c.restore();
  }
  complex(false);complex(true);
  const leftY=-half*.295,rightY=-leftY;
  const lowY=-mid+18,highY=h-mid-17;
  text(s.config.low,12,lowY,fs,ink,760,w*.46,'left');
  text(s.config.high,12,highY,fs,ink,760,w*.47,'left');
  const leftTitle=chl?(wing>96?'光化学系Ⅱ':'PSⅡ'):(wing>77?'複合体':'')+(fad?'Ⅱ':'Ⅰ');
  const rightTitle=chl?'b₆f':(wing>77?'複合体Ⅲ':'Ⅲ');
  pill(leftTitle,wing*(chl?.32:.49),chl?-half*.91:half*.56,'#fff','#113f49eb',fs,
       chl?max(32,wing*.69):wing+4,chl?4:9);
  pill(rightTitle,w-wing*.49,-half*.59,'#fff','#113f49eb',fs,wing+4);
  // Label changes exactly when the oxidised or reduced state changes.
  const plate=min(w*.45,narrow?122:165), cx=w-plate*.5-6;
  for(const i of [0,1]){
    const lit=red===!!i, k=i?1:-1;
    pill(i?q+'H₂':q,cx+k*plate*.31,lowY,lit?'#fff':'#735432',lit?'#91551a':'#fff8e6',fs+1,plate*.42,5);
  }
  text('⇄',cx,lowY,fs+3,taupe);
  const startX=max(wing*.45,33);
  const approach=at(t,0,.065)-at(t,.25,.36);
  const donorY=chl?half+47:fad?-half-12:-half-57+30*approach;
  const donorPos=[startX,donorY];
  const from=chl?[donorPos,[wing*.84,half+3],[wing*.91,8],[wing*.51,leftY+5],[dock-r*.6,leftY]]:
    [donorPos,[wing*.53,-half+10],[wing*.62,leftY+6],[dock-r*.6,leftY]];
  const into=[[w-dock+r*.5,rightY],[w-wing*.68,rightY],[w-wing*.25,half*.56]];
  function track(points,progress){
    const step=min(points.length-1.0001,progress*(points.length-1)),i=Math.floor(step);
    return point(points[i],points[i+1],step-i);
  }
  const give=t>=.065&&t<.79;
  function electronPath(pts,shown){
    c.save();c.globalAlpha=shown?.86:.18;
    path(pts,'#fff',5);path(pts,'#2269ae',2);
    arrow(point(pts.at(-2),pts.at(-1),.65),pts.at(-1),'#1664ad',2);
    c.restore();
  }
  electronPath(from,t<.31);electronPath(into,t>.55&&t<.8);
  if(chl){
    const a=startX-4;
    c.save();c.globalAlpha=s.enabled?1:.25;
    text('光',a,-half-59,fs+1,'#97621b');
    const beam=[[a-3,-half-45],[a+3,-half-31],[a-4,-half-31],[a+4,-half-13]];
    path(beam,'#f1a921',3.6);arrow(beam[2],beam[3],'#f1a921',3.6);c.restore();
    pill('H₂O',startX,donorY,blue,'#e0effe',fs+1);
  }else{
    // NADH can dock and leave. The FAD cofactor stays bound to complex II.
    const donorName=fad?(give?'FAD':'FADH₂'):(give?'NAD⁺':'NADH');
    // Show the oxidised NAD⁺ leaving before a fresh NADH arrives.
    c.save();
    if(!fad)c.globalAlpha=1-at(t,.4,.53)+at(t,.81,.95);
    pill(donorName,startX,donorY,give?'#285778':'#fff',give?'#e2eff8':'#245e94',fs,min(wing+18,96),7);
    c.restore();
  }

  // Ring positions 1,4 are carbonyls. The two methoxy groups of UQ become
  // methyl groups in PQ, which also lacks the additional ring methyl.
  if(tracks.length){
    c.save();c.globalAlpha=.70*(t<.27?at(t,0,.075):1-at(t,.75,.79));c.setLineDash([4,5]);
    for(const pts of tracks)path(pts,'#c44934',1.9);
    c.restore();
  }
  // Visible direction of membrane diffusion; no free-particle track between sites.
  if((s.stage===1||s.stage===3)&&span>45){
    const lineY=s.stage===1?-half-35:half+35;
    const len=min(.26*w,95)*(s.stage===1?1:-1);
    arrow([w/2-len/2,lineY],[w/2+len/2,lineY],'#9c5f20',2.35);
  }
  const golden=red?'#ad5b10':'#936121';
  const halo=c.createRadialGradient(x,y,.4*r,x,y,2.92*r);
  halo.addColorStop(0,'#fffefd');halo.addColorStop(.62,'#fffefaee');halo.addColorStop(1,'#fffefd00');
  circle([x,y],r*2.92,halo);
  const edges=[...hex,hex[0]];
  path(edges,'#fff',6);
  c.fillStyle=fill([x,y-r],[x,y+r],red?'#ffe5a4':'#fff9e7',red?'#ffc350':'#ffebb2');c.fill();
  path(edges,golden,2.4);
  for(const i of (red?[0,2,4]:[1,4])){
    path([i,(i+1)%6].map(k=>point(hex[k],[x,y],.22)),golden,1.85);
  }
  const methoxy=chl?['H₃C','CH₃']:['H₃CO','OCH₃'];
  function substituent(i,name){
    const left=hex[i][0]<x,n=left?-1:1;
    const end=point([x,y],hex[i],1.74);
    path([hex[i],end],golden,1.8);
    const size=tiny?10.7:narrow?11.7:14;
    c.font='700 '+size+'px '+font;
    const len=c.measureText(name).width;
    const px=end[0]+n*(len/2-size*.34),py=end[1]+(i>3?-2:2);
    c.beginPath();c.roundRect(px-len/2-2,py-size*.57,len+4,size*1.14,4);
    c.fillStyle='#fffaf0';c.fill();text(name,px,py,size,'#714816');
  }
  substituent(4,methoxy[0]);substituent(5,methoxy[1]);
  if(!chl)substituent(2,'H₃C');
  const flex=sin(t*tau*2)*.016;
  const chain=[[.5,.866],[.785,1.36],[1.35,1.36],[1.635,1.85],[2.205,1.85],[2.49,1.36],[3.06,1.36],[3.345,.87]]
    .map(([a,b],i)=>[x+a*r,y+(b+i*flex)*r]);
  const fade=fill(chain[0],chain.at(-1),'#86531d','#905825','#965d25','#95571b00');
  path(chain,'#fff9e688',4.6);path(chain,fade,2.2);
  const [v1,v2]=[chain[2],chain[3]];
  path([v1,v2].map(([a,b])=>[a-3.6,b+1.9]),golden,1.6);
  path([v2,[v2[0]-r*.285,v2[1]+r*.49]],fade,2);
  for(const sign of [-1,1]){
    const o=oxygen(sign),h=hydrogen(sign);
    if(red){
      path([hex[sign===1?0:3],o],golden,2.35);
      path([o,h],coral,2.8);
    }else{
      for(const offset of [-2,2])path([[x+sign*(r-1),y+offset],[o[0],y+offset]],golden,1.7);
    }
    circle(o,oxR,'#ffefe7','#d77052',1.45);
    text('O',...o,oxR*1.35,'#993b24',750);
    if(red)bead(h,'H');
  }
  for(const [p,opacity] of carriers){
    c.save();c.globalAlpha=opacity;
    bead(p,'H⁺',.6+.4*opacity);c.restore();
  }
  for(let i=0;i<2;i++){
    const take=.065+i*.065,drop=.59+i*.065;
    if(t>=take&&t<take+.14){
      const u=(t-take)/.14;
      const p=track(from,u),d=Math.hypot(p[0]-x+O,p[1]-y);
      const gap=Math.abs(p[1]-donorY);
      c.save();c.globalAlpha=at(gap,14,24)*at(d,10,20);
      bead(p,'e⁻',.56+.42*at(d,12,28));c.restore();
    }
    if(t>=drop&&t<drop+.127){
      const u=(t-drop)/.127;
      const p=track(into,u),d=Math.hypot(p[0]-x-O,p[1]-y);
      c.save();c.globalAlpha=at(d,10,23);
      bead(p,'e⁻',.56+.42*at(d,12,28));c.restore();
    }
  }
  c.restore();
};
})();
