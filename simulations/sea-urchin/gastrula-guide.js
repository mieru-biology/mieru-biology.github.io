// Cross-section of the two faces of the folded epithelium. The blastocoel
// follows its basal face; the archenteron lumen follows the apical face
// from the lip to the tip. Intersect both with the actual camera slice.
function makeGastrulaGuide(deform){
 const V=THREE.Vector3,segments=48,rows=50;
 const samples=Array.from({length:(rows+1)*segments},(_,i)=>{
   const angle=(i%segments+.25)*2*Math.PI/segments;
   return {u:Math.floor(i/segments)/rows,c:Math.cos(angle),s:Math.sin(angle),v:new V(),n:new V(),p:new V()};
 });
 const cap={p:new V()};
 const g={mouth:{r:0,y:0},primary:[],secondary:[],tips:[],paths:[],mark:null,
   blast:null,gut:null,section,prepare};
 // Refine the sampling at the turning point of the invaginating sheet.
 // It shifts toward row 17 of 25 as more cells enter the archenteron.
 const opening=34*segments;
 let shapeTime=-1,sliceKey='';
 function prepare(t,thickness){
   if(shapeTime===t)return;
   shapeTime=t;sliceKey='';
   const rim=.68+.10*Math.max(0,Math.min(1,(9.93-t)/.37));
   for(let i=0;i<samples.length;i++){
     const p=samples[i],row=Math.floor(i/segments);
     if(row>30)p.u=row<=34?.6+(rim-.6)*(row-30)/4:rim+(1-rim)*(row-34)/16;
     deform(p);
     p.h=thickness(p.u);
     if(i===opening){
       g.mouth.r=Math.hypot(p.v.x+p.n.x*p.h,p.v.z+p.n.z*p.h);
       g.mouth.y=p.v.y+p.n.y*p.h;
     }
   }
 }
 function section({plane,eye}){
   const key=[eye.x,eye.y,eye.z,plane.constant].join('/');
   if(sliceKey===key)return;
   sliceKey=key;
   const right=new V(eye.z,0,-eye.x).normalize(),up=new V().crossVectors(eye,right);
   g.blast=slice(0,-1);
   g.gut=shapeTime>=9.56?slice(opening,1):null;
   function slice(start,side){
     const nodes=new Map(),N=samples.length;
     for(let i=start;i<N;i++){
       const v=samples[i];
       v.p.copy(v.v).addScaledVector(v.n,v.h*side);
       // Shared vertices on the slice must have a single consistent sign.
       v.d=plane.distanceToPoint(v.p)+1e-8;
     }
     // The temporary cap closes only the fill polygon at the blastopore.
     cap.p.set(0,g.mouth.y,0);cap.d=plane.distanceToPoint(cap.p)+1e-8;
     function entry(i){return i===N?cap:samples[i]}
     function crossing(i,j){
       const id=Math.min(i,j)*N+Math.max(i,j);
       let e=nodes.get(id);
       if(!e){
         const a=entry(i),b=entry(j),p=new V().lerpVectors(a.p,b.p,a.d/(a.d-b.d));
         e={p,x:p.dot(right),y:p.dot(up),adj:[]};nodes.set(id,e);
       }
       return e;
     }
     function tri(i,j,k){
       const a=entry(i).d<0,b=entry(j).d<0,c=entry(k).d<0;
       if(a===b&&b===c)return;
       const m=a!==b?crossing(i,j):crossing(j,k),n=a!==c?crossing(i,k):crossing(j,k);
       m.adj.push(n);n.adj.push(m);
     }
     // Weld the singular top and bottom rows into one pole each.
     for(let i=start;i<N-segments;i++){
       const j=(i+1)%segments?i+1:i+1-segments;
       if(i<segments)tri(0,i+segments,j+segments);
       else if(i>=N-2*segments)tri(i,j,N-segments);
       else {tri(i,j,i+segments);tri(j,i+segments,j+segments)}
       if(start&&i<start+segments)tri(i,j,N);
     }
     const loops=[];
     for(let e of nodes.values()){
       if(e.seen)continue;
       const path=[];
       for(let p=e;p&&!p.seen;p=p.adj.find(v=>!v.seen)){path.push(p);p.seen=true}
       if(path.length>=3)loops.push(path);
     }
     if(!loops.length)return null;
     // Pick the leader's endpoint inside the section, including annular
     // and oblique sections. Use odd-even intervals, as for the fill.
     const fraction=.5+.18*Math.max(0,Math.min(1,(shapeTime-10.2)/.6));
     const target=side<0?.21:g.mouth.y+fraction*(samples[N-segments].p.y-g.mouth.y);
     let label=null,best=-Infinity;
     for(let j=0;j<23;j++){
       const y=j?-.90+(j-1)*.085:target;
       const hits=[];
       for(let path of loops)for(let k=0;k<path.length;k++){
         const a=path[k],b=path[(k+1)%path.length];
         if((a.y>y)===(b.y>y))continue;
         hits.push(a.x+(y-a.y)*(b.x-a.x)/(b.y-a.y));
       }
       hits.sort((a,b)=>a-b);
       for(let i=1;i<hits.length;i+=2){
         const width=hits[i]-hits[i-1];
         if(width<.04)continue;
         const x=hits[i-1]+width*(side<0?.68:.5);
         const score=Math.min(width,.28)-Math.abs(y-target)*.75+(side<0&&x>0?.06:0);
         if(score>best){
           best=score;
           label=new V().copy(eye).multiplyScalar(plane.constant).addScaledVector(right,x).addScaledVector(up,y).toArray();
         }
       }
       if(!j&&best>.18)break;
     }
     return {loops,label};
   }
 }
 return g;
}

function drawGastrulaGuide(ctx,t,opt,project,scale,model){
 const g=model.guide,cut=opt.mode==='cut',focus=opt.focus;
 if(!g||(!cut&&opt.mode!=='xray'))return;
 const xy=p=>project(p.x,p.y,p.z),unit=Math.min(1.2,Math.max(.75,scale/180));
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 function tint(section,color,edge){
   if(!section)return;
   ctx.beginPath();
   for(const loop of section.loops){
     ctx.moveTo(...xy(loop[0].p));
     for(let i=1;i<loop.length;i++)ctx.lineTo(...xy(loop[i].p));
     ctx.closePath();
   }
   ctx.fillStyle=color;ctx.fill('evenodd');
   // Keep the mouth of the invagination open at the cut edge.
   if(section===g.gut){
     ctx.beginPath();
     for(const loop of section.loops){
       for(let i=0;i<loop.length;i++){
         const a=loop[i].p,b=loop[(i+1)%loop.length].p;
         if(Math.abs(a.y-g.mouth.y)<1e-6&&Math.abs(b.y-g.mouth.y)<1e-6)continue;
         ctx.moveTo(...xy(a));ctx.lineTo(...xy(b));
       }
     }
   }
   ctx.strokeStyle=edge;ctx.lineWidth=1.4*unit;ctx.stroke();
 }
 if(cut&&opt.cavities){
   // Let the cells and extensions behind the section remain visible.
   const p=project(0,0,0);
   const teal=ctx.createRadialGradient(...p,0,...p,Math.max(1,scale));
   teal.addColorStop(0,'#4dbbb779');teal.addColorStop(.75,'#269d9580');
   teal.addColorStop(1,'#407a839a');
   ctx.save();
   // Leave the cells in the blastocoel untinted. Projected discs that
   // overlap must use separate clips so their intersection stays clear.
   const masks=[];
   for(let cell of [...g.primary,...g.secondary]){
     if(!cell.axes||opt.plane.distanceToPoint(cell)<0)continue;
     const [x,y]=xy(cell),[a,b]=cell.axes.map(r=>r*scale);
     let batch=masks.find(group=>group.every(q=>Math.hypot(q.x-x,q.y-y)>q.r+Math.max(a,b)));
     if(!batch)masks.push(batch=[]);
     batch.push({x,y,a,b,r:Math.max(a,b)});
   }
   for(let batch of masks){
     ctx.beginPath();ctx.rect(p[0]-scale,p[1]-scale,2*scale,2*scale);
     for(let {x,y,a,b} of batch){
       ctx.moveTo(x+a,y);ctx.ellipse(x,y,a,b,0,0,Math.PI*2);
     }
     ctx.clip('evenodd');
   }
   tint(g.blast,teal,'#9de8de');
   ctx.restore();
   tint(g.gut,'#633e68ad','#e5b8f3');
 }
 function circle(p,r,outer,inner){
   ctx.beginPath();ctx.arc(...xy(p),r,0,2*Math.PI);
   ctx.lineWidth=4.4*unit;ctx.strokeStyle=outer;ctx.stroke();
   ctx.lineWidth=2.3*unit;ctx.strokeStyle=inner;ctx.stroke();
 }
 function arrow(path){
   const pts=path.map(xy),[x,y]=pts[pts.length-1];
   let end=pts.length-2;
   const distance=k=>Math.hypot(x-pts[k][0],y-pts[k][1]);
   if(distance(0)<13*unit)return;
   while(end>0&&distance(end)<6*unit)end--;
   const theta=Math.atan2(y-pts[end][1],x-pts[end][0]);
   ctx.beginPath();ctx.moveTo(...pts[0]);
   for(let p of pts.slice(1))ctx.lineTo(...p);
   for(let d of [-.54,.54]){
     ctx.moveTo(x,y);ctx.lineTo(x-8*unit*Math.cos(theta+d),y-8*unit*Math.sin(theta+d));
   }
   ctx.strokeStyle='#fff9ee';ctx.lineWidth=5.6*unit;ctx.stroke();
   ctx.strokeStyle='#c31532';ctx.lineWidth=2.9*unit;ctx.stroke();
 }
 const visible=p=>!cut||opt.plane.distanceToPoint(p)>=0;
 if(opt.motion||focus==='secondary'){
   for(let path of g.tips){
     if(!visible(path[0])||!visible(path[path.length-1]))continue;
     ctx.beginPath();ctx.moveTo(...xy(path[0]));
     for(let p of path.slice(1))ctx.lineTo(...xy(p));
     ctx.strokeStyle='#fff4dfdc';ctx.lineWidth=3.4*unit;ctx.stroke();
     ctx.strokeStyle='#b42e49';ctx.lineWidth=1.65*unit;ctx.stroke();
   }
 }
 if(opt.motion&&g.median){
   for(let path of g.paths){
     // Keep the tracked cell readable when a neighbouring row folds past it.
     if(g.mark&&path.some(p=>Math.hypot(p.y-g.mark.y,p.z-g.mark.z)<.09))continue;
     arrow(path);
   }
   if(g.mark)circle(g.mark,Math.max(5,.052*scale),'#53202f','#fff');
 }
 if(focus){
   const secondary=focus==='secondary',centres=secondary?g.secondary:g.primary;
   const marked=[];
   for(const p of centres){
     if(!visible(p))continue;
     const [x,y]=xy(p),r=Math.max(5,scale*(secondary?.056:.068));
     if(marked.some(q=>Math.hypot(q.x-x,q.y-y)<2.6*r))continue;
     circle(p,r,'#fff','#df3162');marked.push({x,y});
     if(marked.length>=5)break;
   }
 }
 ctx.restore();
}
