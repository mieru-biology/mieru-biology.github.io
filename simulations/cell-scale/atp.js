// ATP(4−), ChEBI 30616. β-D-ribofuranose, 5′ phosphate ester.
// One resonance form; C and C-bound H omitted following skeletal convention.
function paintATP(c,labels=true){
  c.save();
  const ink='#354956', N='#245cb4', O='#be3e38', P='#945004';
  const font='Arial, "Hiragino Sans", "Noto Sans CJK JP", sans-serif';
  c.textAlign='center'; c.textBaseline='middle'; c.lineCap='round'; c.lineJoin='round';
  function line(x,y,u,v,width=4.6,color=ink){
    c.beginPath(); c.moveTo(x,y); c.lineTo(u,v); c.strokeStyle=color; c.lineWidth=width; c.stroke();
  }
  function text(s,x,y,color,size=36,weight=700){
    c.fillStyle=color; c.font=weight+' '+size+'px '+font;
    c.fillText(s,x,y);
  }
  function card(x,w,fill,border,label,col){
    const top=-197, bottom=labels?229:184, r=32;
    c.beginPath(); c.moveTo(x+r,top);
    c.arcTo(x+w,top,x+w,bottom,r); c.arcTo(x+w,bottom,x,bottom,r);
    c.arcTo(x,bottom,x,top,r); c.arcTo(x,top,x+w,top,r); c.closePath();
    const g=c.createLinearGradient(0,top,0,bottom);
    g.addColorStop(0,fill); g.addColorStop(.60,'#fffffff0'); g.addColorStop(1,fill);
    c.fillStyle=g; c.fill(); c.strokeStyle=border; c.lineWidth=2.5; c.stroke();
    if(labels) text(label,x+w/2,198,col,36);
  }
  c.translate(0,labels?-16:5);
  card(4,268,'#ede9fc','#d6ceef','アデニン','#514989');
  card(282,219,'#ddf5f1','#bee6dc','リボース','#196957');
  card(511,485,'#fff1cf','#f2d59c','3つのリン酸基','#84540e');
  // Solid wedges point towards the observer, hashed wedges point away.
  function wedge(x,y,X,Y,solid){
    const dx=X-x,dy=Y-y, s=7.5/Math.hypot(dx,dy),a=-dy*s,b=dx*s;
    if(solid){
      c.beginPath(); c.moveTo(x,y); c.lineTo(X+a,Y+b); c.lineTo(X-a,Y-b); c.closePath(); c.fillStyle=ink;c.fill();
    }else{
      for(let i=0;i<7;i++){
        const f=(i+.4)/7, u=x+dx*f, v=y+dy*f, w=.12+.88*f;
        line(u-a*w,v-b*w,u+a*w,v+b*w,3.6);
      }
    }
  }
  // Adenine. Atom numbers 1–9, followed by the exocyclic amino group.
  const a=[null,[36,-32],[60,34],[129,46],[175,-8],[151,-74],[81,-86],[206,-117],[264,-78],[245,-10],[57,-151]];
  function pur(i,j,offset=0){
    const [x,y]=a[i],[X,Y]=a[j],len=Math.hypot(X-x,Y-y), dx=(X-x)/len,dy=(Y-y)/len;
    const r=([1,3,7,9,10].includes(i)?19:0)+(offset?7:0), R=([1,3,7,9,10].includes(j)?19:0)+(offset?7:0);
    line(x+dx*r-dy*offset,y+dy*r+dx*offset,X-dx*R-dy*offset,Y-dy*R+dx*offset,offset?4:4.6);
  }
  for(const [i,j] of [[1,2],[2,3],[3,4],[4,5],[5,6],[6,1],[5,7],[7,8],[8,9],[9,4],[6,10]]) pur(i,j);
  pur(2,3,-11); pur(4,5,-11); pur(6,1,-11); pur(7,8,11);
  for(const i of [1,3,7,9]) text('N',...a[i],N);
  text('NH',70,-151,N); text('2',104,-141,N,24);
  // C1′ and C4′ substituents cis, 2′ and 3′ hydroxyls on the opposite face.
  wedge(311,10,264,-5,false);
  line(311,10,355,-20); text('O',373,-32,O); line(391,-20,435,10);
  line(435,10,411,83); line(411,83,335,83); line(335,83,311,10);
  wedge(335,83,328,126,true); wedge(411,83,418,126,true);
  text('HO',315,148,O,34); text('OH',431,148,O,34);
  wedge(435,10,478,-52,false); line(478,-52,522,-25);
  // O5′–Pα–O–Pβ–O–Pγ, four negative charges in total.
  function minus(x,y){ text('O',x,y,O); text('−',x+22,y-15,O,25); }
  for(let i=0;i<3;i++){
    const x=605+137*i;
    c.beginPath(); c.arc(x,-48,27,0,Math.PI*2); c.fillStyle='#ffe2a1'; c.fill();
    text('P',x,-47,P,39);
    text('O',x-68.5,-14,O);
    line(x-50,-23,x-17,-40);
    line(x+17,-40,x+50,-23);
    line(x-5.5,-69,x-5.5,-104,4.2); line(x+5.5,-69,x+5.5,-104,4.2);
    text('O',x,-125,O);
    line(x,-27,x,9); minus(x,30);
    if(labels)text(['α','β','γ'][i],x,110,'#986423',36,600);
  }
  minus(947.5,-14);
  c.restore();
}
