// Distances in nm. The matrix is on the −y side. Proton counts and rates
// illustrate a gradient, not stoichiometry or absolute concentrations.
function paintLayer(c,width,time,strength) {
  const tau=2*Math.PI, half=width/2, s=Math.min(1,Math.max(0,strength));
  const pumps=[-104,-68,-32,32,68,104];
  function line(x0,y0,x,y,col,w){
    c.beginPath(); c.moveTo(x0,y0);c.lineTo(x,y);c.lineWidth=w;c.strokeStyle=col;c.stroke();
  }
  function pearl(x,y,a,b,col,dark,tilt=0){
    c.save(); c.translate(x,y); c.rotate(tilt); c.scale(a,b);
    const g=c.createRadialGradient(-.34,-.42,.04,0,0,1.08);
    g.addColorStop(0,'#ffffff');g.addColorStop(.28,col);g.addColorStop(.6,col);g.addColorStop(1,dark);
    c.fillStyle=g; c.beginPath(); c.arc(0,0,1,0,tau);c.fill();c.restore();
  }
  function lipidStrip(start,end) {
    if(end<=start)return;
    const n=Math.max(1,Math.round((end-start)/.9)), step=(end-start)/n;
    const g=c.createLinearGradient(0,-2,0,2);
    g.addColorStop(0,'#d7e7c8');g.addColorStop(.46,'#fef0bd');g.addColorStop(.5,'#fff7d7');
    g.addColorStop(.54,'#ffebba');g.addColorStop(1,'#c3dcbc');
    c.fillStyle=g;c.fillRect(start,-2,end-start,4);
    for(let j=0;j<n;j++){
      const x=start+(j+.5)*step;
      for(const k of [-1,1]){
        const y=k*(2+.038*Math.sin(x*1.6+k));
        for(const side of [-1,1]){
          const a=x+side*.183;
          c.beginPath(); c.moveTo(a,y);c.lineTo(a-.08,k*1.31);c.lineTo(a+.072,k*.96);
          c.lineTo(a-.066,k*.62);c.lineTo(a+.07,k*(.16+.05*Math.cos(x+side)));
          c.strokeStyle=side>0?'#d8a454':'#e7b867';c.lineWidth=.144;c.stroke();
        }
        pearl(x,y,step*.477,.431,k<0?'#8ed7c0':'#6ec6ba',k<0?'#309481':'#247c7c');
      }
    }
  }
  function pump(x) {
    const mirror=(x<0?-1:1), I=x<0;
    const pale=I?'#a2d5f8':'#8bd9d8', mid=I?'#6caadf':'#55b6b9', deep=I?'#3569a5':'#237c8a', rim=I?'#214f83':'#20596a';
    c.save();c.translate(x,0);c.scale(mirror,1);
    // Membrane-spanning lobes and protruding matrix domains.
    pearl(-1.78,.3,2.85,3.43,mid,rim,-.38);
    pearl(1.31,-1.3,3.19,4.13,mid,rim,.35);
    if(I){
      pearl(3.7,-3.65,2.64,2.38,mid,deep,.4);
      pearl(5.98,-5.35,2.32,2.08,pale,deep,.12);
      pearl(4.54,-5.62,1.51,1.63,pale,deep);
    }else{
      pearl(-1.3,-4.71,2.64,2.3,pale,deep,.2);
      pearl(.83,-5.77,1.74,1.5,mid,rim);
    }
    pearl(2.75,.32,2.09,2.87,mid,rim,-.17);
    for(let j=-3;j<=3;j++){
      if(j===0)continue;
      pearl(j*1.05,.04+Math.sin(2*j)*.26,.83,2.7+.42*Math.cos(j),j%2===0?mid:pale,deep,.057*j);
    }
    pearl(1.83,-2.37,1.76,1.48,pale,deep,.33);
    pearl(-1.7,2.32,1.51,1.24,mid,deep,-.36);
    pearl(-1.82,-2.6,1.77,1.45,pale,deep,.38);
    c.restore();
  }
  function staticLayer(){
    c.lineJoin=c.lineCap='round';
    let start=-136;
    for(const x of pumps){
      if(x===32){lipidStrip(start,-4.65);start=8.95;}
      lipidStrip(start,x-3.21); start=x+3.24;
    }
    lipidStrip(start,136);
    pumps.forEach(pump);
  }
  c.save();c.lineJoin=c.lineCap='round';
  // Reuse the static membrane as a transparent texture during the zoom.
  if(typeof document!=='undefined'){
    if(!paintLayer.texture){
      const canvas=document.createElement('canvas');
      canvas.width=3808;canvas.height=224;
      const screen=c; c=canvas.getContext('2d');
      c.setTransform(14,0,0,14,1904,112);staticLayer();c=screen;
      paintLayer.texture=canvas;
    }
    const tile=Math.min(136,half+1);
    c.drawImage(paintLayer.texture,(136-tile)*14,0,28*tile,224,-tile,-8,2*tile,16);
  }else staticLayer();
  function proton(x,y,r){
    pearl(x,y,r,r,'#ff806a','#c83736');
    line(x-r*.46,y,x+r*.46,y,'#fff7ef',r*.22);
    line(x,y-r*.46,x,y+r*.46,'#fff7ef',r*.22);
  }
  // At zero driving force the two regions have equal illustrative densities.
  for(const k of [-1,1])for(const side of [-1,1]){
    const spacing=4.75/(1+k*s*.65);
    for(let i=0; i<half/spacing; i++){
      const seed=i*17.83+side*5.09+k*9.4, phase=seed+time*.68;
      const x=side*(13+spacing*(i+.29+.17*Math.sin(seed*5))+.46*Math.sin(phase));
      const y=k*(4.6+10.9*((i*.618+.17*side+.13*k+1.44)%1)+.53*Math.sin(phase*1.24));
      if(Math.abs(x)>half+1||pumps.some(v=>Math.abs(v-x)<(y<0&&y>-8?7:2.1)))continue;
      proton(x,y,.5+.071*Math.sin(seed*3.9));
    }
  }
  if(s>0)for(const x of pumps){
    if(Math.abs(x)>half+2)continue;
    line(x,-7.8,x,6.8,'#ffffffc0',.94);
    line(x,-7.8,x,6.8,'#c55045',.3);
    for(const a of [-1,1]){
      line(x,7.05,x+a*1.15,5.4,'#fff',.79);
      line(x,7.05,x+a*1.15,5.4,'#c55045',.35);
    }
    const phase=(time*(.3+.42*s)+Math.abs(x)*.023+(x>0?.46:0))%1;
    proton(x,-8.8+17.5*phase,.72);
  }
  c.restore();
}
