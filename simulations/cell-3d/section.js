// Orthographic section through the *same* triangles used for the 3D view.
// Cache only the latest direction per model. Moving a parallel section then
// requires no matrix work and skips meshes wholly on either side of the cut.
const projections = new WeakMap();
const colors = {
  mem: ['#bc587e', '#f1abbf'], nuc: ['#8951ab', '#d7a9eb'],
  nucleolus: ['#70328e', '#9752b8'], chrom: ['#8651ad', '#ba87da'],
  pore: ['#7045a2', '#efe2fd'], rib: ['#653982', '#9769b4'],
  rer: ['#217fa7', '#a1d8f3'], ser: ['#1582a1', '#b5e4ed'],
  gol: ['#be770e', '#ffda7b'], lys: ['#b16c18', '#f9cc70'],
  mito: ['#d86c28', '#ffc27a'], cent: ['#674884', '#b6a4dc'],
  micro: ['#438f92', '#90cccc'], inter: ['#957584', '#d1acbd'],
  actin: ['#ca727e', '#f8bfb7']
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
  let halfW = 0, halfH = 0;

  function add(mesh, id, transform) {
    if (id==="cyto") return;
    const {position} = mesh.geometry.attributes;
    const xyz = new Float32Array(position.count*3);
    let lo = Infinity, hi = -Infinity;
    for (let i=0;i<position.count;i++) {
      point.fromBufferAttribute(position,i).applyMatrix4(transform).toArray(xyz, i*3);
      lo = Math.min(lo, point.z); hi = Math.max(hi, point.z);
      halfW = Math.max(halfW, Math.abs(point.x));
      halfH = Math.max(halfH, Math.abs(point.y));
    }
    const {shellCut,envelope,layer} = mesh.userData;
    const inner = envelope && mesh.name.includes('inner');
    const paint = inner ? ['#d6879e','#fdf4f5'] :
      layer==='nucInner' ? ['#9e6ab7','#efe0f6'] :
      layer==='mitoInner' ? ['#e79132','#fff0c2'] :
      mesh.name==='matrix' ? ['#f0b559','#ffe9aa'] :
      mesh.name==='mtDNA' ? colors.chrom :
      colors[id] || ['#66918b','#c4e4dc'];
    // Draw the background shells first, then the finest filaments last.
    const order = envelope ? (inner ? 1 : 0) :
      id==='nuc' && shellCut ? 2 : ['micro','actin','inter'].includes(id) ? 3 :
      ['rib','pore','chrom'].includes(id) ? 5 : 4;
    surfaces.push({xyz, tintInterior:layer==='nucInner', indices:mesh.geometry.index?.array, lo, hi, order, paint});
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
  const data = {normal,surfaces,halfW,halfH};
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
    const path = new Path2D();
    let node=start;
    path.moveTo(node.x,node.y);
    do {
      const next=node.edges.find(e=>!e.used);
      if(!next) { lines.addPath(path); return; }
      next.used=true;
      node=next.left===node?next.right:next.left;
      path.lineTo(node.x,node.y);
    } while (node!==start);
    path.closePath();loops.addPath(path);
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
  const {surfaces,halfW,halfH}=projectModel(T,model,normal);
  const scale = .46*Math.min(width/halfW,height/halfH);
  ctx.save();
  ctx.setTransform(1,0,0,1,0,0);
  ctx.fillStyle='#fcfcf8';ctx.fillRect(0,0,width,height);
  ctx.translate(width/2,height/2);ctx.scale(scale,-scale);
  ctx.lineJoin=ctx.lineCap='round';
  // A negligible bias resolves triangles exactly coplanar with the slice.
  const offset = -constant+1e-6;
  for(const s of surfaces) {
    if (offset<s.lo || offset>s.hi) continue;
    [ctx.strokeStyle,ctx.fillStyle]=s.paint;
    ctx.lineWidth=Math.max(.95/scale, s.order<3 ? .041 : s.order===3 ? .017 : .027);
    contours(s,offset,ctx);
  }
  ctx.restore();
  return scale;
}
