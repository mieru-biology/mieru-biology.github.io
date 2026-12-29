// The Blender meshes use separate byte planes to compress smoothly varying
// vertex attributes. The gzip file is split for parallel, cacheable downloads.
const assets = {yeast:['1778af2087',3],bacteria:['5d0a7c0cd4',2],arch:['000c455bfb',3],animal:['a32dd97aab',2], plant:['1d22c11385',3]};

export async function decode(key) {
  const [version,count] = assets[key];
  const chunks = await Promise.all(Array.from({length:count}, async (_,i) => {
    const url = new URL(`./${key}-${version}-${i}.bin`,import.meta.url);
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Mesh download failed (${res.status})`);
    return res.arrayBuffer();
  }));
  const stream = new Blob(chunks).stream().pipeThrough(new DecompressionStream('gzip'));
  const data = new Uint8Array(await new Response(stream).arrayBuffer());
  const h = new DataView(data.buffer);
  const start = 16+h.getUint32(4,true), n = h.getUint32(8,true), t = h.getUint32(12,true);
  if (h.getUint32(0)!==0x4d334431 || data.length!==start+10*n+6*t) throw new Error('Invalid M3D1 model');
  const meshes = JSON.parse(new TextDecoder().decode(data.subarray(16,start)));
  const positions = new Float32Array(n*3), normals = new Float32Array(n*3);
  const ao = new Float32Array(n), indices = new Uint16Array(t*3);
  for (let axis=0; axis<3; axis++) {
    // Integrate second differences in the original 16-bit coordinates.
    const p=start+2*axis*n, q=start+(6+axis)*n;
    let delta=0, pos=0, norm=0;
    for (let i=0; i<n; i++) {
      delta = (delta+data[p+i]+(data[p+n+i]<<8)) & 65535;
      pos = (pos+delta)<<16>>16;
      norm = (norm+data[q+i])<<24>>24;
      positions[3*i+axis] = pos/5460;
      normals[3*i+axis] = norm/127;
    }
    // Face indices remain local to each material's vertex range.
    const f=start+10*n+2*axis*t;
    let index=0;
    for (let i=0; i<t; i++) {
      index = (index+data[f+i]+(data[f+t+i]<<8)) & 65535;
      indices[3*i+axis] = index;
    }
  }
  let value=0;
  for (let i=0; i<n; i++) {
    value = (value+data[start+9*n+i]) & 255;
    ao[i] = value/255;
  }
  return {meshes,positions,normals,ao,indices};
}
