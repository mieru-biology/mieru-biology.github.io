// Orthographic section through the *same* triangles used for the 3D view.
// Cache only the latest direction per model. Moving a parallel section then
// requires no matrix work and skips meshes wholly on either side of the cut.
const projections = new WeakMap();
const colors = {
  layer:['#724d9a','#ccafed'], bud:['#b07638','#f3da9d'], er:['#237ea4','#a4d4e0'],
  mem: ['#bc587e', '#f1abbf'], nuc: ['#8951ab', '#d7a9eb'],
  nucleolus: ['#70328e', '#9752b8'], chrom: ['#8651ad', '#ba87da'],
  pore: ['#7045a2', '#efe2fd'], rib: ['#653982', '#9769b4'],
  rer: ['#217fa7', '#a1d8f3'], ser: ['#1582a1', '#b5e4ed'],
  gol: ['#be770e', '#ffda7b'], lys: ['#b16c18', '#f9cc70'],
  mito: ['#d86c28', '#ffc27a'], cent: ['#674884', '#b6a4dc'],
  micro: ['#438f92', '#90cccc'], inter: ['#957584', '#d1acbd'],
  actin: ['#ca727e', '#f8bfb7'],
  wall: ['#63833d', '#bad989'], vac: ['#468fab','#d4f2f8'],
  chl: ['#38752b','#9ec866'], chlInner: ['#75a73c','#e1f3b8'],
  grana: ['#337a40','#66aa48'], lamella: ['#599844','#b9d783'],
  starch: ['#a49863','#fff9d7'], pd: ['#528448','#dcf2ce'], perox: ['#b6763f','#fedda2'],
  capsule: ['#4e9983','#c9f1dc'], outer: ['#257878','#5ab5ac'],
  peri: ['#b59758','#fff1c9'], pg: ['#bf8324','#f3c963'],
  dna: ['#2b72b4','#74bcf2'], plasmid: ['#ca4723','#ff9668'],
  pili: ['#628642','#b9d188'], flag: ['#146f70','#57bbb6'],
  nucInner: ['#9e6ab7','#efe0f6'], mitoInner: ['#e79132','#fff0c2'],
  matrix: ['#f0b559','#ffe9aa']
};
function projectModel(T, model, normal) {
  const saved = projections.get(model);
  if (saved && saved.normal.equals(normal)) return saved;
  const up = Math.abs(normal.y) > 0.999 ?
    new T.Vector3(0,0,Math.sign(normal.y)) : new T.Vector3(0,1,0);
  const right = new T.Vector3().crossVectors(normal, up).normalize();
  up.crossVectors(right, normal);
  const basis = new T.Matrix4().makeBasis(right, up, normal).transpose();
  const point = new T.Vector3(), instance = new T.Matrix4();
  const surfaces = [];
  const plant=model.parts.some(p=>p.id==='chl');

  function add(mesh, id, transform) {
    // Cytosol is represented by the pale fill inside the cell membrane.
    if (id==='cyto' || (id==='mem' && mesh.userData.skipPick)) return;
    const {position} = mesh.geometry.attributes;
    const xyz = new Float32Array(position.count*3);
    let lo = Infinity, hi = -Infinity;
    let left = Infinity, right = -Infinity, bottom = Infinity, top = -Infinity;
    for (let i=0;i<position.count;i++) {
      point.fromBufferAttribute(position,i).applyMatrix4(transform).toArray(xyz, i*3);
      lo = Math.min(lo, point.z); hi = Math.max(hi, point.z);
      left=Math.min(left,point.x); right=Math.max(right,point.x);
      bottom=Math.min(bottom,point.y); top=Math.max(top,point.y);
    }
    const {shellCut,envelope,layer,shellRadius} = mesh.userData;
    const inner = id==='mem' && mesh.name.includes('inner');
    const paint = mesh.userData.sectionPaint || (id==='mem' && plant ? ['#bb6276','#f5fae8'] :
      inner ? ['#d6879e','#fdf4f5'] :
      id==='pg' && model.gram==='positive' ? ['#834478','#cd90c5'] :
      layer==='plastidDNA' || mesh.name==='mtDNA' ? colors.chrom :
      mesh.name==='matrix' ? colors.matrix :
      colors[layer] || colors[id] || ['#66918b','#c4e4dc']);
    // Order shells by physical radius, independent of the order in which
    // individual components were modelled. Thin structures come last.
    const order = shellRadius ? -shellRadius :
      id==='wall' || id==='pg' ? -1 :
      envelope ? (inner ? 1 : 0) :
      id==='vac' ? 1.5 :
      id==='nuc' && shellCut ? (layer==='nucInner' ? 2.1 : 2) :
      ['micro','actin','inter'].includes(id) ? 3 :
      ['rib','pore','chrom','pd'].includes(id) ? 5 :
      ['grana','lamella','starch','plastidDNA'].includes(layer) ? 4.5 : 4;
    const lineWidth = shellRadius || layer==='grana' ? .018 :
      order<3 ? .041 : order===3 ? .017 : .027;
    surfaces.push({mesh,xyz, tintInterior:layer==='nucInner', indices:mesh.geometry.index?.array,
      lo,hi,left,right,top,bottom,order,paint,lineWidth});
  }
  function visit(obj, parent, id) {
    if (obj.matrixAutoUpdate) obj.updateMatrix();
    const transform = new T.Matrix4().multiplyMatrices(parent,obj.matrix);
    id = obj.userData.partId || id;
    if (obj.isInstancedMesh) {
      for(let i=0;i<obj.count;i++) {
        obj.getMatrixAt(i,instance);
        add(obj,id,instance.premultiply(transform));
      }
    } else if (obj.isMesh) add(obj,id,transform);
    for (const child of obj.children) visit(child,transform,id);
  }
  // Intentionally omit the root, which carries the viewer's pan and rotation.
  for(const child of model.group.children) visit(child,basis,null);
  surfaces.sort((a,b)=>a.order-b.order);
  const data = {normal,surfaces};
  projections.set(model,data);
  return data;
}

// Weld split UV seams after projection. Only fill genuinely closed paths;
// an opened membrane or a tube end should not acquire an invented chord.
function contours({xyz,indices,tintInterior}, offset, ctx) {
  const nodes = new Map();
  function cross(i,j) {
    const t = (offset-xyz[i+2])/(xyz[j+2]-xyz[i+2]);
    const x = xyz[i]+t*(xyz[j]-xyz[i]), y = xyz[i+1]+t*(xyz[j+1]-xyz[i+1]);
    const key = Math.round(x*1e5)*1e7+Math.round(y*1e5);
    let node = nodes.get(key);
    if (!node) { node = {x,y,edges:[]}; nodes.set(key,node); }
    return node;
  }
  const count = indices ? indices.length : xyz.length/3;
  for (let i=0;i<count;i+=3) {
    const a=3*(indices?indices[i]:i), b=3*(indices?indices[i+1]:i+1), c=3*(indices?indices[i+2]:i+2);
    const u=xyz[a+2]<offset, v=xyz[b+2]<offset, w=xyz[c+2]<offset;
    if (u===v && v===w) continue;
    const left=u!==v?cross(a,b):cross(a,c), right=v!==w?cross(b,c):cross(a,c);
    if(left===right) continue;
    const edge = {left,right,used:false};
    left.edges.push(edge);right.edges.push(edge);
  }
  if(!nodes.size) return;
  const loops = new Path2D(), lines = new Path2D();
  function trace(start) {
    const points=[];
    let node=start;
    do {
      const next=node.edges.find(e=>!e.used);
      if(!next) break;
      next.used=true;
      node=next.left===node?next.right:next.left;
      points.push(node);
    } while (node!==start);
    const path=node===start?loops:lines;
    path.moveTo(start.x,start.y);
    for(const p of points) path.lineTo(p.x,p.y);
    if(node===start) path.closePath();
  }
  for(const node of nodes.values()) if(node.edges.length===1 && !node.edges[0].used) trace(node);
  for(const node of nodes.values()) if(node.edges.some(e=>!e.used)) trace(node);
  // Nuclear pores interrupt the envelope. Tint the convex nucleoplasm even
  // in those sections, leaving the actual membrane strokes discontinuous.
  if (tintInterior && [...nodes.values()].some(node=>node.edges.length===1)) {
    const points=[...nodes.values()];
    const x=points.reduce((s,p)=>s+p.x,0)/points.length;
    const y=points.reduce((s,p)=>s+p.y,0)/points.length;
    points.sort((a,b)=>Math.atan2(a.y-y,a.x-x)-Math.atan2(b.y-y,b.x-x));
    const tint=new Path2D();
    tint.moveTo(points[0].x,points[0].y);
    for(const p of points)tint.lineTo(p.x,p.y);
    ctx.fill(tint);
  }
  ctx.fill(loops,'evenodd');ctx.stroke(loops);ctx.stroke(lines);
}

// plane is in model-local coordinates, with normal pointing into the sample.
// Return the physical canvas pixels per model unit for an optional scale bar.
export function drawSection(T, canvas, model, plane) {
  const ctx=canvas.getContext('2d'), {width,height}=canvas;
  const {normal,constant}=plane.clone().normalize();
  // Layer toggles need not invalidate the geometry cache. The extent of
  // visible parts (including long asymmetric flagella) stays fixed when
  // changing depth, so relative sizes are preserved between parallel cuts.
  const {surfaces}=projectModel(T,model,normal);
  const visible=surfaces.filter(({mesh})=>{
    for(let p=mesh;p;p=p.parent) if(!p.visible) return false;
    return true;
  });
  let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
  for(const s of visible){
    x0=Math.min(x0,s.left); x1=Math.max(x1,s.right);
    y0=Math.min(y0,s.bottom); y1=Math.max(y1,s.top);
  }
  ctx.save();
  ctx.setTransform(1,0,0,1,0,0);
  ctx.fillStyle='#fcfcf8';ctx.fillRect(0,0,width,height);
  if(!visible.length || !width || !height) { ctx.restore(); return 0; }
  const scale=.92*Math.min(width/(x1-x0),height*.87/(y1-y0));
  ctx.translate((width-(x1+x0)*scale)/2,(height*.87+(y1+y0)*scale)/2);
  ctx.scale(scale,-scale);
  ctx.lineJoin=ctx.lineCap='round';
  // A negligible bias resolves triangles exactly coplanar with the slice.
  const offset = -constant+1e-6;
  for(const s of visible) {
    if (offset<s.lo || offset>s.hi) continue;
    [ctx.strokeStyle,ctx.fillStyle]=s.paint;
    ctx.lineWidth=Math.max(.95/scale,s.lineWidth);
    contours(s,offset,ctx);
  }
  ctx.restore();
  return scale;
}

// The plane frame stays fixed in model coordinates as the viewer rotates.
// For the bacterial model the frame spans the body, excluding appendages.
export function guidePolygon(T,model,plane,type,camera,width,height){
 const d={arch:[3,2.32,1],yeast:[3.18,2.65,2.04],plant:[5.05,3.675,2.325],animal:[5,3.44,2.18],bacteria:[3.33,1.73,1.73]}[type];
 const n=plane.normal;
 const up=Math.abs(n.y)>.999?new T.Vector3(0,0,Math.sign(n.y)):new T.Vector3(0,1,0);
 const right=new T.Vector3().crossVectors(n,up).normalize();up.crossVectors(right,n);
 const extent=v=>Math.abs(v.x)*d[0]+Math.abs(v.y)*d[1]+Math.abs(v.z)*d[2];
 right.multiplyScalar(extent(right)*1.04);up.multiplyScalar(extent(up)*1.04);
 // Interpolate to a point in the sample for oblique cuts near its edges.
 const center=new T.Vector3(...d.map((v,i)=>-Math.sign(n.getComponent(i))*v));
 center.multiplyScalar(plane.constant/Math.max(1e-6,extent(n)));
 return [[1,1],[-1,1],[-1,-1],[1,-1]].map(([a,b])=>{
  const p=center.clone().addScaledVector(right,a).addScaledVector(up,b).applyMatrix4(model.group.matrixWorld).project(camera);
  return ((p.x+1)*width/2).toFixed(1)+','+((1-p.y)*height/2).toFixed(1);
 }).join(' ');
}
export function scaledSection(T,canvas,model,plane,nmPerUnit,caption){
 const scale=drawSection(T,canvas,model,plane);
 if(!scale)return;
 const ctx=canvas.getContext('2d'),{width:w,height:h}=canvas;
 const nm=nmPerUnit/scale,target=nm*w*.24,pow=10**Math.floor(Math.log10(target));
 const length=pow*(target/pow>=5?5:target/pow>=2?2:1);
 const x=w*.035,y=h*.954;
 ctx.save();ctx.strokeStyle=ctx.fillStyle='#174e41';ctx.lineWidth=3;
 ctx.font='bold '+w*.035+'px sans-serif';ctx.textBaseline='middle';
 ctx.beginPath();ctx.moveTo(x,y-10);ctx.lineTo(x,y);ctx.lineTo(x+length/nm,y);ctx.lineTo(x+length/nm,y-10);ctx.stroke();
 ctx.fillText('約'+(length>=1000?length/1000+' µm':+length.toPrecision(2)+' nm'),x+length/nm+14,y-5);
 ctx.textAlign='right';ctx.fillText(caption,w-x,y-5,w*.50);ctx.restore();
}
