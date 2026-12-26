(()=>{
// Cross sections of a closing patch, a growing membrane, and a constricting neck.
const colors={A:'#269962',U:'#d8555c',G:'#d99a14',C:'#327ed5'};
function draw(c,t,o,seed){
  const f=(a,b)=>smooth(a,b,t), grow=o.feed?f(15,22.5):0;
  const pinch=o.shear&&o.feed?f(22.5,26.7):0,split=pinch>=1,apart=split?f(26.7,29.6):0;
  const drift=seed%91,side=(seed%2?1:-1);
  let bg=c.createRadialGradient(450,240,15,450,240,495);
  bg.addColorStop(0,'#f8ffff');bg.addColorStop(1,'#cceef6');c.fillStyle=bg;c.fillRect(0,0,900,510);
  water(c,t+drift);
  function caption(str,x,y,size=23){
    c.save();c.font='bold '+size+'px sans-serif';c.textAlign='center';c.textBaseline='middle';
    let w=c.measureText(str).width+32;
    c.fillStyle='#ffffffea';c.beginPath();c.roundRect(x-w/2,y-size*.9,w,size*1.8,23);c.fill();
    c.fillStyle='#174c54';c.fillText(str,x,y+1);c.restore()
  }
  // Lipids from the environment approach the outer leaflet as the area grows.
  if(o.feed)for(let j=0;j<48;j++){
    let a=TAU*(j+.33)/48,h=f(14.4+j%9*.54,18+j%9*.54);
    if(h===1)continue;
    let dist=257+79*sin(j*51+drift)+15*cos(3*t+j);
    let x=450+sin(a)*mix(dist+120,149+grow*88,h);
    let y=255+cos(a)*mix(dist+25,149-grow*21,h);
    c.save();c.translate(x,y);c.scale(.78,.78);lipid(c,0,0,mix(a+cos(j)*3+t*.45,a,h),sin(j+t*6));c.restore()
  }
  const opening=1-f(.5,7.3),ang=PI-opening*1.75;
  const r=128+opening*57;
  function path(u,half){
    let v=u*ang,x=r*sin(v),y=r*(cos(v)-(1+cos(ang))*.5);
    if(grow){
      x=mix(x,222*sin(v),grow);y=mix(y,116*cos(v),grow);
      // Each half tends to a nearly circular lobe with a narrow water neck.
      if(pinch){
        const a=abs(sin(v));
        x=mix(x,Math.sign(sin(v))*224*a,pinch);
        y=mix(y,cos(v)*sqrt(27**2+(208*a)**2),pinch)
      }
    }
    if(split){x=half*(132+62*apart)+112*sin(v);y=112*cos(v)}
    let jitter=1.25*sin(4*v+t*2.7)+.9*cos(7*v-2*t);
    return [450+x+sin(v)*jitter,255+y+cos(v)*jitter];
  }
  function shell(half){
    let points=[],lengths=[0],length=0;
    c.beginPath();
    for(let i=0;i<=384;i++){
      let [x,y]=path(i/192-1,half);
      if(i){length+=hypot(x-points[i-1][0],y-points[i-1][1]);lengths.push(length);c.lineTo(x,y)}
      else c.moveTo(x,y);
      points.push([x,y])
    }
    if(!opening){c.closePath();c.fillStyle='#83dbed38';c.fill()}
    c.lineWidth=40;c.strokeStyle='#ffd37199';c.stroke();
    const rows=[];
    // Distribute the head groups by the arc length of each leaflet.
    for(let sign of [-1,1]){
      let heads=[],d=0;
      for(let i=0;i<=384;i++){
        const p=points[i],l=points[max(0,i-1)],b=points[min(i+1,384)];
        const a=Math.atan2(l[1]-b[1],b[0]-l[0]);
        let x=p[0]+20*sign*sin(a),y=p[1]+20*sign*cos(a);
        if(i)d+=hypot(x-heads[i-1].x,y-heads[i-1].y);
        heads.push({x,y,a,d})
      }
      let n=Math.round((split?112*TAU:804+221*grow+362*pinch)/10.2+sign*12*(ang/PI));
      for(let i=0,k=1;i<n;i++){
        const dest=(i+.5)*d/n;
        while(k<384&&heads[k].d<dest)k++;
        let h=heads[k-1],b=heads[k],v=(dest-h.d)/(b.d-h.d||1);
        rows.push([mix(h.x,b.x,v),mix(h.y,b.y,v),h.a+(sign<0?PI:0)+.06*sin(6*t+i*3),i])
      }
    }
    for(let [x,y,a,i] of rows){
      c.save();c.translate(x,y);c.scale(.77,.77);lipid(c,0,0,a,sin(7*t+i),6.2);c.restore()
    }
  }
  if(split){shell(-1);shell(1)}else shell(0);
  if(o.shear&&o.feed&&t>22.1&&t<28){
    c.save();c.globalAlpha=.65*f(22.1,23)*(1-f(26.8,28));
    c.lineCap='round';c.lineWidth=3;c.strokeStyle='#3ca7c4';
    for(let j=0;j<8;j++){
      let x=450+430*(j%2?1:-1),y=99+44*j;
      let h=25*Math.sin(2*t+j);
      c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+(x>450?-40:40),y+h,x+(x>450?-95:95),y-h,x+(x>450?-153:153),y);
      c.setLineDash([50,16]);c.lineDashOffset=-t*75;c.stroke()
    }
    c.restore()
  }
  // Exterior pool, drawn separately from the materials consumed below.
  for(let j=0;j<33;j++){
    let x=25+(j*184.7+drift)%851+12*sin(t*1.7+j),y=32+(j*235.7+drift)%442+8*cos(t*1.8+j);
    if(Math.abs(x-450)<340&&abs(y-255)<180)continue;
    circle(c,x,y,6,colors[o.seq[j%6]]);circle(c,x-1.5,y-2,2,'#ffffffcc')
  }
  const disp=side*(117*grow+77*apart),sep=f(12,14.6);
  const complement=[...o.seq].map(b=>({A:'U',U:'A',G:'C',C:'G'})[b]).join('');
  function strand(seq,cx,cy,kind){
    let prev=null;
    for(let i=0;i<6;i++){
      let x=cx+(i-2.5)*18,y=cy+sin(t*2+i*.8+kind)*4;
      let k=kind===0?1:f((kind===1?7.45:12.7)+(kind===1?5-i:i)*.52,(kind===1?9.1:14.3)+(kind===1?5-i:i)*.52);
      if(k<1){
        let a=TAU*(i+kind*.4)/6;
        x=mix(450+sin(a)*207+8*sin(i+t*4),x,k);
        y=mix(255+cos(a)*199+7*cos(i+t*5),y,k)
      }
      if(prev&&k===1&&prev.k===1){
        c.beginPath();c.moveTo(prev.x,prev.y);c.lineTo(x,y);c.lineWidth=6;c.strokeStyle='#405c6a';c.stroke()
      }
      circle(c,x,y,k===1?9:6.5,colors[seq[i]]);
      circle(c,x-2,y-2.7,2.5,'#ffffff9c');
      prev={x,y,k}
    }
  }
  if(o.rna){
    strand(o.seq,450-disp+7*sin(t+drift),245-22*sep+6*cos(t*2),0);
    if(t>6.6)strand(complement,450+disp+6*cos(t),269+19*sep+6*sin(2*t),1);
    if(t>11.8)strand(o.seq,450+disp+6*sin(1.2*t),255+5*cos(t*2),2)
  }
  let title=t<7.5?(o.rna?'RNA を包み込む':'RNA がない場合'):t<15?(o.rna?'材料が入り、相補鎖が伸びる':'鋳型がないため、複製は起こらない'):!o.feed?'脂肪酸の供給なし':t<22.5?'脂肪酸が加わり、膜が成長する':!o.shear?'外力なしで観察':'水の流れで膜が分かれる';
  caption(title,450,34,23);
  if(split){
    for(let h of [-1,1])caption('RNA  '+(o.rna?(h===side?2:1):0)+' 本',450+h*(132+62*apart),462)
  }else{
    let n=o.rna?(t<11.7?1:t<16.9?2:3):0;
    caption(t<7.5?'膜が閉じるまでの断面':'内側の RNA　'+n+' 本',450,471,22)
  }
}
window.lessons.cell={draw}
})();
