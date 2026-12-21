'use strict';
// Times are in seconds on the mitochondrial track. Never integrate geometry
// from the last frame: the slider must work identically in both directions.
const formation=Object.freeze({start:18.7,wrap:22.4,er:27,closed:30.4,extra:12,end:33});
const nucleusX=-.118,nucleusY=.008,ringRadius=.130;
function membraneStage(elapsed,green,compare){
 const f=formation;
 const clock=green?f.end:compare?0:elapsed;
 const progress=unit((clock-f.start)/(f.end-f.start));
 return {
  t:green||compare?elapsed:elapsed-f.extra*progress,
  active:!green&&clock>=f.start&&clock<f.end,
  clock,
  compact:sm(f.start,f.wrap-.2,clock),
  division:sm(14.4,18.25,elapsed),
  cover:sm(f.wrap,f.er+.25,clock),
  mature:sm(25.8,28,clock),
  pores:sm(27.35,29.25,clock),
  fold:clock>=f.start&&clock<f.closed?invagination(clock):null
 };
}

// In this cross section the lumen starts outside the cell. Subtract its
// curved, round-ended channel from the same field used for phagocytosis.
function invagination(time){
 const reach=sm(formation.start,formation.wrap,time);
 const split=sm(27.1,28.95,time),retract=sm(28.75,formation.closed,time);
 const tip=mix(mix(-.47,nucleusX-ringRadius,reach),-.49,retract);
 const center=u=>nucleusY+.013*sin(22*(-u-.30))*sm(.29,.39,-u);
 const width=u=>.009+.049*sm(.307,.465,-u)-.019*split*sm(.286,.327,-u)*(1-sm(.339,.395,-u));
 function carve(c,rotation){
  const {f,mid,N,gsize:S}=c,cs=cos(rotation),sn=sin(rotation);
  // Convert only the grid rectangle containing the left side of the cell.
  const blend=.023*(1-split*.86);
  for(let j=0;j<N;j++){
   const v=(j-mid)/S;
   for(let k=0,i=j*N;k<N;k++,i++){
    const u=(k-mid)/S,x=u*cs-v*sn;
    if(x<-.57||x>tip+.085)continue;
    const y=u*sn+v*cs;
    if(abs(y)>.14)continue;
    const at=min(x,tip),dy=y-center(at),dx=x-at;
    const dist=sqrt(dx*dx+dy*dy)-width(at);
    const h=max(0,blend-abs(f[i]-dist));
    f[i]=min(f[i],dist)-h*h/(4*blend);
   }
  }
 }
 // Keep cytoplasmic granules out of the extracellular fluid.
 function mask(g,x,y,size){
  g.beginPath();g.rect(x-size,y-size,2*size,2*size);
  for(let side of [-1,1])for(let i=0;i<=56;i++){
   const u=mix(-.55,tip,side<0?i/56:1-i/56);
   const a=x+size*u,b=y+size*(center(u)+side*max(0,width(u)));
   if(i===0&&side===-1)g.moveTo(a,b);else g.lineTo(a,b);
  }
  g.closePath();g.clip('evenodd');
 }
 // Locate the membrane itself, even before the depression is visible.
 function edge({N,mid,gsize,f},rotation){
  const cs=cos(rotation),sn=sin(rotation);
  for(let x=-.20;x>-.53;x-=.002){
   const y=center(min(tip,x));
   const u=Math.round(mid+(x*cs+y*sn)*gsize);
   const v=Math.round(mid+(y*cs-x*sn)*gsize);
   if(f[v*N+u]<=0)return [x,y];
  }
  return [tip,center(tip)];
 }
 return {time,edge,carve,mask};
}

// Each branch grows from an existing cisterna. The first point of each
// root lies on the outer side of the envelope, away from the nuclear pores.
// Coordinates are thousandths of a cell diameter, relative to the nucleus.
const cisternae=[
 [26.8,28.8,[-86,-98],[-112,-143,-71,-162,-3,-174],[34,-181,82,-199,105,-235]],
 [27.4,29.8,[-94,-132],[-101,-178,-68,-208,-14,-219],[17,-226,44,-246,56,-271]],
 [28.2,30.6,[-89,-175],[-102,-206,-77,-236,-56,-247],[-36,-258,-27,-275,-21,-285]],
 [27.05,29.25,[-96,88],[-143,108,-121,163,-75,181],[-44,193,-3,173,29,196]],
 [27.9,30.05,[-117,150],[-110,208,-68,225,-26,224],[3,222,25,226,60,255]],
 [28.65,30.7,[-80,210],[-71,257,-31,249,-8,274],[0,283,9,295,30,302]]
];
function growCisterna(row,time){
 const [from,to,root,...curves]=row,progress=sm(from,to,time);
 if(progress===0)return null;
 const p=new Path2D(),points=[];
 let [x,y]=root;
 p.moveTo(x,y);
 for(let j=0;j<curves.length;j++){
  const [a,b,c,d,e,f]=curves[j],limit=unit(progress*curves.length-j);
  if(!limit)break;
  for(let i=1;i<=28;i++){
   const z=min(i/28,limit),u=1-z;
   const X=u**3*x+3*u*u*z*a+3*u*z*z*c+z**3*e;
   const Y=u**3*y+3*u*u*z*b+3*u*z*z*d+z**3*f;
   p.lineTo(X,Y);
   if(i%6===0&&i/28<=limit)points.push([X,Y]);
   if(z===limit)break;
  }
  x=e;y=f;
 }
 return {p,points};
}

// A flattened sac in section is drawn as two borders with one continuous
// pale lumen. Paint each pass over ALL the branches before the next pass,
// keeping the space between the nuclear membranes open into the ER.
function envelope(g,state){
 const {clock,cover,pores}=state;
 if(cover<=0)return;
 const R=ringRadius*1000;
 const ring=new Path2D(),poresAt=[0,.94,1.88,2.82,3.81,4.77,5.63];
 const halfGap=.157*pores;
 if(!pores){
  ring.arc(0,0,R,PI*(1-cover),PI*(1+cover));
  if(cover===1)ring.closePath();
 }else{
  for(let i=0;i<poresAt.length;i++){
   const start=poresAt[i]+halfGap;
   ring.moveTo(R*cos(start),R*sin(start));
   ring.arc(0,0,R,start,(poresAt[i+1]??TAU)-halfGap);
  }
 }
 const stem=sm(formation.wrap,23.25,clock)*(1-sm(28.9,30.35,clock));
 const join=new Path2D();
 if(stem>0){
  join.moveTo(-R,0);
  join.lineTo(-R-61*stem,0);
 }
 const branches=cisternae.map(row=>growCisterna(row,clock)).filter(Boolean);
 const tint=shade(g.createLinearGradient(-170,-160,88,145),'#256f8a','#415d99','#515092','#386488');
 const ridge=shade(g.createLinearGradient(-95,-154,103,150),'#8ddbec','#a9bcf4','#9ea6e6','#63b4ca');
 g.save();
 g.translate(2,5);
 line(g,ring,'#204e7340',38);
 for(const {p} of branches)line(g,p,'#214e6a40',30);
 g.restore();
 for(const [c,w,ew] of [[tint,33,24],[ridge,27,19],[tint,21,14],['#e1f9fa',16,10]]){
  line(g,ring,c,w);
  for(const {p} of branches)line(g,p,c,ew);
  if(stem>0)line(g,join,c,w-1);
 }
 if(stem>0&&clock<28.95){
  const opening=new Path2D();
  opening.moveTo(-R-55*stem,0);opening.lineTo(-R-88*stem,0);
  line(g,opening,'#e1f9fa',16*(1-sm(27.2,28.95,clock)));
 }
 // Inner and outer membranes curve into one another at pore rims.
 if(pores>0){
  g.save();g.globalAlpha*=pores;
  for(const a of poresAt){
   g.save();g.rotate(a);g.translate(R,0);
   for(const side of [-1,1]){
    oval(g,0,side*10,16,5.5,'#423c77');
    oval(g,-2,side*10-1,12,2.9,'#d0b4f1');
    for(const x of [-12,12])bead(g,x,side*10,5.5,'#fff3ff','#a781d6','#553778');
   }
   g.restore();
  }
  g.restore();
 }
 // Ribosomes on the cytosolic faces of a few sheets of rough ER.
 g.save();g.globalAlpha*=sm(29.25,31.1,clock);
 for(const [i,{points}] of branches.entries()){
  if(i===2||i===5)continue;
  for(const [j,[x,y]] of points.entries()){
   if(j%2===0||j===3)continue;
   bead(g,x,y+Math.sign(y)*16,5.8,'#ebfbff','#48658d','#163866');
  }
 }
 g.restore();
}

function genetic(g,x,y,size,t,state){
 const {compact,mature}=state;
 const strands=cache('threads',650,470,c=>{
  soft(c,335,248,280,198,'#5394ac64');
  dna(c,345,234,275,199,1843,4);
 });
 g.save();g.translate(x,y);g.scale(size/1000,size/1000);
 if(mature>0){
  const core=cache('nucleoplasm',520,520,c=>{
   c.translate(260,260);
   disk(c,0,0,247,shade(c.createRadialGradient(-74,-105,1,0,0,250),'#f6e7ff','#dfcef7','#ad97dc','#8874bf'));
   const r=noise(942);
   for(let i=0;i<500;i++){
    const a=r()*TAU,d=sqrt(r())*223;
    soft(c,d*cos(a),d*sin(a),r()*15+5,r()*13+4,i%3?'#61397c68':'#ffffffbd');
   }
  });
  g.save();g.globalAlpha=mature;
  g.drawImage(core,-126,-126,252,252);g.restore();
 }
 // The same strands stay on the cytoplasmic side of the folding membrane.
 g.save();g.rotate(-.47+.065*sin(t*.44));g.globalAlpha=1-.38*mature;
 const width=mix(490-76*state.division,246,compact);
 g.drawImage(strands,-width*.5,-width*.36,width,width*.72);
 g.restore();
 if(mature>0){
  g.save();g.globalAlpha=mature;
  bead(g,-29,22,35*mature,'#d4b2ee','#8060b7','#594186');
  oval(g,-49,-79,38,9,'#ffffff63',-.53);g.restore();
 }
 envelope(g,state);
 g.restore();
}
