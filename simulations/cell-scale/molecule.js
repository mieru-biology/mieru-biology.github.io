// Orthographic view in nanometres, screen y down.
function molecule(c,x,y,k,ax,ay){
 const C=Math.cos(ay),S=Math.sin(ay),U=Math.cos(ax),V=Math.sin(ax);
 const projected=ATPatoms.map(([sym,a,b,d])=>{
  const z=d*U+b*V;
  return [x+(a*C+z*S)*k,y-(b*U-d*V)*k,z*C-a*S,sym];
 });
 const col={P:['#ffbf42','#bb5905'],N:['#6686ea','#2047ad'],C:['#73879a','#304559'],O:['#fa7461','#b72531']};
 const mesh=[];
 for(const [i,j,order] of ATPbonds){
  const [a,b,z]=projected[i], [u,v,t]=projected[j];
  for(let n=0;n<6;n++){
   const f=n/6, end=(n+1)/6;
   mesh.push([z+(t-z)*(n+.5)/6,()=>{
    c.strokeStyle='#8397a1';c.lineWidth=k*.036;c.lineCap='round';
    c.beginPath();c.moveTo(a+f*(u-a),b+f*(v-b));c.lineTo(a+end*(u-a),b+end*(v-b));c.stroke();
    
   }])
  }
 }
 for(const [a,b,z,sym] of projected){
  const r=k*({P:.077,C:.058,N:.058,O:.054}[sym]);
  mesh.push([z+.049,()=>{
   const g=c.createRadialGradient(a-r*.36,b-r*.41,r*.02,a,b,r*1.06);
   g.addColorStop(0,'#ffffff');g.addColorStop(.23,col[sym][0]);g.addColorStop(.66,col[sym][0]);g.addColorStop(1,col[sym][1]);
   c.fillStyle=g;c.beginPath();c.arc(a,b,r,0,Math.PI*2);c.fill();
   c.lineWidth=Math.min(.85,r*.06);c.strokeStyle=col[sym][1];c.stroke();
  }]);
 }
 c.save();mesh.sort((a,b)=>a[0]-b[0]).forEach(t=>t[1]());c.restore();
 return projected;
}
