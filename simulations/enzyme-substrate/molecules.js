/* A schematic molecular surface. Groups of intersecting spheres are shaded
   from their depth, normal and local occlusion once, then hinge about the core. */
'use strict';
function enzymeSurfaces() {
  const {floor,ceil,min,max,sqrt,abs} = Math;
  const resolution = 2.4;
  const palette = {
    teal:[[4,55,72],[13,162,161],[168,246,226]],
    cyan:[[5,58,86],[44,177,190],[186,250,245]],
    jade:[[3,61,64],[36,176,150],[176,249,218]],
    site:[[10,67,73],[86,195,155],[213,253,198]],
    honey:[[152,62,7],[251,154,22],[255,233,131]],
    violet:[[52,29,110],[130,87,208],[220,199,255]],
    lilac:[[75,40,128],[161,108,220],[245,217,255]],
    rose:[[139,31,37],[239,86,55],[255,182,131]]
  };
  function surface(balls,softness,base) {
    const x0 = floor(min(...balls.map(([x,y,z,r])=>x-r)))-3;
    const y0 = floor(min(...balls.map(([x,y,z,r])=>y-r)))-3;
    const w = ceil((max(...balls.map(([x,y,z,r])=>x+r))-x0+3)*resolution);
    const h = ceil((max(...balls.map(([x,y,z,r])=>y+r))-y0+3)*resolution);
    const img = document.createElement('canvas');
    img.width=w; img.height=h;
    const ctx=img.getContext('2d'), rgba=ctx.createImageData(w,h);
    const depth=new Float32Array(w*h).fill(-500), tint=new Uint8Array(w*h);
    const colors=Object.values(palette), names=Object.keys(palette);
    for(const [cx,cy,cz,r,tag] of balls) {
      const color=names.indexOf(tag||base);
      const u=(cx-x0)*resolution,v=(cy-y0)*resolution;
      const b=r*resolution,k=softness*resolution;
      for(let y=ceil(v-b);y<=v+b;y++) {
        const yy=b*b-(y-v)**2, span=sqrt(yy);
        for(let x=ceil(u-span);x<=u+span;x++) {
          const i=y*w+x, z=cz*resolution+sqrt(max(0,yy-(x-u)**2));
          const a=depth[i], t=max(k-abs(z-a),0);
          if(z>a) tint[i]=color;
          depth[i]=max(a,z)+t*t/(4*k);
        }
      }
    }
    function delta(a,b,z) {
      const l=a < -400 ? z-9 : max(z-7,min(z+7,a));
      const r=b < -400 ? z-9 : max(z-7,min(z+7,b));
      return (l-r)/2;
    }
    const steps=[5,13,26].map(d=>Math.round(d*resolution));
    for(let y=1;y<h-1;y++) for(let x=1;x<w-1;x++){
      const i=y*w+x,z=depth[i];
      if(z< -400) continue;
      let nx=delta(depth[i-1],depth[i+1],z),ny=delta(depth[i-w],depth[i+w],z);
      const nz=1/sqrt(1+nx*nx+ny*ny);
      nx*=nz;ny*=nz;
      let ao=0;
      for(const d of steps) {
        const h1 = x>d ? depth[i-d] : -500, h2=x<w-d ? depth[i+d] : -500;
        const h3 = y>d ? depth[i-w*d] : -500, h4=y<h-d ? depth[i+w*d] : -500;
        ao+=min(1,max(0,(h1-z)*nz/d-nx))+min(1,max(0,(h2-z)*nz/d+nx))+
            min(1,max(0,(h3-z)*nz/d-ny))+min(1,max(0,(h4-z)*nz/d+ny));
      }
      const lit=-.41*nx-.68*ny+.6*nz;
      const sheen=max(0,-.24*nx-.38*ny+.892*nz);
      const rim=(1-nz)**2;
      const l=max(0,min(1, .27+.55*lit + .085*nz - .042*ao+.06*rim));
      const shine=(.18*sheen**13+.21*sheen**70+.30*rim)*max(.25,1-.11*ao);
      const c=colors[tint[i]], q=2*l, m=min(1,q), n=max(0,q-1);
      for(let j=0;j<3;j++) {
        const val=(1-m)*c[0][j]+(m-n)*c[1][j]+n*c[2][j];
        rgba.data[4*i+j]=val+shine*(255-val);
      }
      rgba.data[4*i+3]=255;
    }
    ctx.putImageData(rgba,0,0);
    return function draw(c) { c.drawImage(img,x0,y0,w/resolution,h/resolution); };
  }
  // The centre of the bound substrate is (0,0). The two inner rims have
  // different contours to match its two differently shaped groups.
  const core=surface([
    [-113,86,-24,39],[-49,107,-26,64],[14,104,-13,66,'cyan'],[89,97,-28,51],
    [109,116,-12,25],[-103,125,-5,29,'jade'],[-70,138,0,30],[-36,155,-3,25,'cyan'],
    [-7,156,-4,27],[21,155,1,32,'jade'],[51,138,2,34],[77,131,2,26],
    [0,69,0,44],[-36,74,3,38],[37,79,7,40,'jade'],
    [-33,47,10,17,'site'],[-20,39,5,13,'site'],[37,38,10,14,'site'],[-9,49,14,20,'jade'],[1,34,8,21,'site'],[30,50,14,19,'site'],[50,55,0,23,'site'],
    [-69,87,23,31,'cyan'],[-47,132,13,29],[-24,121,34,25,'jade'],[13,129,33,33],
    [51,113,30,29,'cyan'],[73,85,10,25],[6,96,38,32,'cyan'],[-21,78,39,16],
    [-43,97,43,17],[-11,107,51,15,'cyan'],[23,75,41,18,'jade'],[39,101,42,14],
    [46,127,48,12,'cyan'],[19,135,48,14,'jade'],[-46,141,33,12,'cyan'],
    [-9,148,34,14],[-25,149,16,15],[36,161,12,13,'cyan'],[-23,55,25,15,'site'],
    [6,63,31,16,'site'],[-3,80,49,14,'jade'],[31,95,49,11,'cyan']
  ],14,'teal');
  const left=surface([
    [-117,40,-15,47],[-106,79,-14,47,'cyan'],[-128,91,-8,35],[-145,63,-4,33],
    [-128,18,-4,32],[-111,2,-1,31,'jade'],[-95,-12,9,25],[-78,12,6,14,'site'],
    [-72,29,10,16,'site'],[-58,48,7,18,'site'],[-71,80,5,36,'cyan'],
    [-89,103,0,33],[-108,111,8,27,'jade'],[-139,90,9,25],
    [-143,43,9,27,'cyan'],[-119,14,11,21,'cyan'],[-104,41,28,33],
    [-129,75,26,29,'jade'],[-98,88,25,29],[-75,57,21,22,'jade'],
    [-97,-8,25,17,'jade'],[-86,2,24,13,'site'],[-72,33,23,14,'site'],
    [-56,60,20,15,'site'],[-67,91,27,22,'cyan'],[-85,111,25,19],
    [-128,96,32,14],[-153,59,21,15],[-147,73,30,13,'cyan'],[-109,18,39,13,'jade'],
    [-96,52,45,19,'cyan'],[-120,56,42,16],[-105,77,41,13],[-72,75,40,16,'jade'],
    [-139,31,26,13,'cyan'],[-87,36,41,12],[-77,-7,9,10,'site']
  ],12,'teal');
  const right=surface([
    [125,59,-16,47],[109,96,-16,46],[71,85,-8,38],[145,66,-3,36],
    [114,17,-8,44],[91,-4,-5,24,'jade'],[107,-24,1,24],[137,-4,-3,23,'cyan'],
    [145,23,5,27],[82,13,12,19,'site'],[69,31,16,17,'site'],[55,55,11,26,'site'],
    [105,53,12,44,'jade'],[135,71,12,33],[93,105,15,31],
    [129,110,5,24,'cyan'],[152,80,3,24,'cyan'],[146,37,23,24],
    [115,13,22,26,'cyan'],[98,-13,17,19,'jade'],[80,-8,14,14,'site'],
    [83,58,29,30],[118,79,33,29,'cyan'],[62,88,21,23,'jade'],
    [68,75,31,22],[77,104,29,21,'cyan'],[133,4,21,15],[145,59,35,16,'jade'],
    [109,37,41,18],[82,25,26,17,'site'],[61,51,30,13,'site'],[127,18,38,15],
    [92,-4,28,13,'jade'],[108,-23,11,19,'cyan'],[148,90,19,14],
    [104,61,48,17],[89,81,43,16,'jade'],[115,102,37,15],[129,64,44,13],
    [71,63,46,15,'cyan'],[145,43,35,12,'cyan'],[63,102,21,15]
  ],12,'teal');
  const gold=surface([
    [0,1,0,28],[-14,-6,2,16],[1,-16,3,17],[12,9,6,16],[-10,12,9,15],
    [4,-4,15,15],[-14,-4,12,10],[0,17,9,12]
  ],8,'honey');
  const red=surface([
    [1,-1,0,23],[-14,2,1,14],[12,7,3,15],[13,-10,1,14],[-3,-11,4,17],
    [0,7,9,16],[-11,-5,10,11],[18,-5,6,10],[8,-6,13,10]
  ],7,'rose');
  // Its single central projection meets the ridge between the two pockets.
  const other=surface([
    [-36,-9,0,25],[-19,-10,1,21],[4,-6,0,26],[36,-9,0,25],
    [0,12,2,23],[1,28,5,16,'lilac'],[-10,17,10,12],[14,17,9,12],
    [-39,-19,3,17,'lilac'],[-41,-1,13,14],[-22,-7,16,16],
    [-3,-17,10,18,'lilac'],[4,2,17,15],[25,-12,14,18],
    [40,-4,13,15,'lilac'],[28,2,10,14],[44,-17,6,13]
  ],9,'violet');
  return {core,left,right,gold,red,other};
}
