window.atpDiagram=(()=>{// ATP(4−), PubChem CID 5461108. The two views share one layout.
// Haworth projection: N9 and C5′ are above the ring, both OH groups below it.
// Only the end-to-end span of the small schematic is used for comparison.
const blue='#154f82',violet='#634393',gold='#874c08',red='#b43f22'
const outline='M640 169L600 114L640 59L704 80L763 46L822 80V148L763 182L704 148Z'
const ribose='M424 254L525 218L621 254L566 324H478Z'
const phosphates=[74,186,298]
const draw=(d,c,w,f='none')=>`<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}"/>`
const disc=(x,y,r,fill,stroke='none',width=0)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`
const label=(x,y,t,fill,size=31)=>`<text x="${x}" y="${y+size*.35}" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="${size}" fill="${fill}">${t}</text>`
const gradient=(id,light,mid,dark)=>`<radialGradient id="${id}" cx=".32" cy=".21" r=".85"><stop stop-color="${light}"/><stop offset=".46" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></radialGradient>`
function compact(){
 const sphere=(x,y,r,id,c)=>disc(x,y,r,'url(#'+id+')',c,4)+disc(x-r*.32,y-r*.43,r*.2,'#ffffffaa')
 const base=(x,y,r=16)=>sphere(x,y,r,'a',blue)
 const sugar=(x,y,r=16)=>sphere(x,y,r,'r',violet)
 const oxygen=(x,y)=>sphere(x,y,15,'o','#a96710')
 const defs=gradient('a','#f5fdff','#88cafa','#4487c3')+gradient('r','#faf5ff','#c7adef','#8661ba')+
  gradient('p','#fffacc','#ffcf4f','#ef930e')+gradient('o','#fffde9','#ffe5a7','#e9ac3f')
 const chain=draw('M18 160H415',gold,12)+phosphates.map(x=>
  draw('M'+x+' 99V222',gold,11)+oxygen(x,99)+oxygen(x,222)+sphere(x,160,32,'p',gold)).join('')+
  [18,130,242,354].map(x=>oxygen(x,160)).join('')
 const ring=draw('M415 160L424 254M478 324V390M566 324V390',violet,12)+
  draw(ribose,violet,11,'url(#r)')+draw('M478 324H566',violet,16)+
  sugar(415,160,14)+sugar(525,218)+sugar(478,390)+sugar(566,390)
 const adenine=draw(outline,blue,11,'url(#a)')+draw('M704 80V148M763 46V-16',blue,11)+
  draw('M613 114L640 77M686 95V135M763 65L802 87M805 140L776 157',blue,6)+
  base(640,59)+base(822,80)+base(763,182)+base(763,-16,18)
 return '<defs>'+defs+'</defs>'+chain+ring+adenine+draw('M621 254L640 169',red,14)+base(640,169)+sugar(621,254,12)
}
function structure(){
 const atom=(x,y,s,c)=>disc(x,y,17,'white')+label(x,y,s,c)
 const negative=(x,y,side=1)=>atom(x,y,'O',gold)+label(x+side*21,y-11,'−',gold,24)
 // The two bridging O atoms between P centres and the ester O at C5′
 // are distinct from the terminal (nonbridging) oxygens.
 const chain=draw('M18 160H397',gold,4)+negative(18,160,-1)+
  phosphates.map((x,i)=>
   draw(`M${x-5} 116V149M${x+5} 116V149M${x} 171V207`,gold,3.5)+
   disc(x,160,22,'#ffe497')+label(x,160,'P',gold)+
   atom(x,99,'O',gold)+negative(x,222)+atom(x+56,160,'O',gold)+
   label(x,49,['γ','β','α'][i],gold,29)).join('')
 const ring=draw(ribose,violet,4,'#eee5ff')+draw('M478 324H566',violet,9)+
  draw('M416 178L424 254M478 324V372M566 324V372',violet,4)+
  atom(525,218,'O',violet)+label(415,160,'C',violet)+label(443,160,'H₂',violet)+
  label(478,390,'O',violet)+label(454,390,'H',violet)+label(566,390,'O',violet)+label(590,390,'H',violet)+
  [[651,256],[596,324],[449,324],[394,255],[415,118]].map(([x,y],i)=>label(x,y,(i+1)+'′',violet,26)).join('')
 // Purine ring: N7=C8, C4=C5, C6=N1 and C2=N3. The exocyclic
 // amino group is attached at C6, and N9 is bonded to C1′.
 const adenine=draw(outline,blue,4,'#deefff')+draw('M704 80V148M763 46V0',blue,4)+
  draw('M614 114L641 78M693 88V140M763 59L803 82M811 142L773 164',blue,3.5)+
  label(763,-18,'N',blue)+label(791,-18,'H₂',blue)+
  atom(640,59,'N',blue)+atom(822,80,'N',blue)+atom(763,182,'N',blue)
 const glycosidic=draw('M621 254L640 169',red,8)+atom(640,169,'N',blue)+label(658,189,'9',blue,23)
 return chain+ring+adenine+glycosidic
}
function atpArt(detail=false){
 // The compact drawing runs from x=1 to x=840 including the end strokes.
 const box=detail?'-14 -45 866 464':'-3 -40 847 452'
 const title=detail?'ATP⁴⁻の構造式。赤い線はアデニンのN9とリボースの1′炭素の間の結合。':'ATPの模式図'
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" stroke-linecap="round" stroke-linejoin="round"><title>${title}</title>${detail?structure():compact()}</svg>`
 return {svg,reference:839}
}

return atpArt(true).svg})();
;(()=>{
'use strict';
const $=k=>document.getElementById(k),clamp=(x,l,h)=>Math.max(l,Math.min(h,x)),mix=(a,b,r)=>a+(b-a)*r,smooth=t=>t*t*(3-2*t)
const shapes={
 help:'<circle cx="12" cy="12" r="9.4"/><path d="M9 9a3 3 0 1 1 4 2.9c-1 .4-1 1.1-1 2M12 17h.01"/>',
 cube:'<path d="M12 2 3 7v10l9 5 9-5V7Zm0 20V12L3 7m9 5 9-5"/>',
 ruler:'<path d="M2 6h20v12H2zM6 6v5m4-5v3m4-3v5m4-5v3"/>',pair:'<circle cx="6" cy="14" r="4"/><circle cx="16" cy="10" r="6"/>',
 share:'<circle cx="5" cy="12" r="2.8"/><circle cx="18" cy="5" r="2.8"/><circle cx="18" cy="19" r="2.8"/><path d="m7.5 10.5 8-4m-8 7 8 4"/>',
 full:'<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/>',
 reset:'<path d="M3 4v6h6M3 10a9 9 0 1 1 1 7"/>',prev:'<path d="m15 5-7 7 7 7"/>',next:'<path d="m9 5 7 7-7 7"/>',
 plus:'<path d="M4 12h16M12 4v16"/>',minus:'<path d="M4 12h16"/>',
 pause:'<path d="M8 5v14M16 5v14" stroke-width="4"/>',play:'<path fill="currentColor" d="M6 4v16l13-8Z"/>',
 slide:'<path d="M2 12h20m-5-5 5 5-5 5M7 7l-5 5 5 5"/>',
 zoom:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M6 10h8M10 6v8"/>',
 spin:'<path d="M19.5 7.5C14 4 2 6.5 2 12c0 4 7 7 13 5.8s9-6 6-9M18 3l2 5-5 .5"/><circle cx="12" cy="12" r="2"/>'
}
function icon(id){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+shapes[id]+'</svg>'}
for(const e of document.querySelectorAll('[data-icon]'))e.insertAdjacentHTML('afterbegin',icon(e.dataset.icon))
const measures={atom:'幅',water:'幅',atp:'長さ',dna:'直径',mem:'厚さ',rib:'幅',tube:'外径',flu:'直径',phage:'全長',mito:'長径',ecoli:'菌体長',platelet:'本体の直径',chl:'長径',yeast:'母細胞の直径',nucleus:'直径',red:'直径',neutrophil:'横幅',animal:'横幅',sperm:'全長',hair:'直径',egg:'直径',para:'体長',frog:'直径',yolk:'直径'}
const items=[...[
 ['atom','原子',.1,'原子の大きさは元素や測り方によって変わります。ここでは長さの基準として示しています。'],
 ['water','水分子',.3,'酸素原子1個と水素原子2個からなる分子です。細胞の中には大量の水があります。'],
 ['atp','ATP分子',1.5,'アデニン（青）にリボース（紫）が結合し、リボースの5′側にリン酸基（黄）が3つ連なります。分子の形によって長さは変わり、ここでは約1.5 nmの例を示しています。'],
 ['rib','リボソーム',25,'RNAとタンパク質でできた、タンパク質合成の場です。この図ではATP分子の長さの約17倍です。'],
 ['phage','T4ファージ',220,'大腸菌に感染するウイルスです。頭部には二本鎖DNAが収まり、尾部には尾鞘や基盤があります。長尾繊維を除き、頭部の先から尾部の先までを比べます。'],
 ['mito','ミトコンドリア',2000,'呼吸に関わる細胞小器官です。形や長さは変化します。ここでは長径を2 µmとしました。内部のクリステは内膜の折り込みです。'],
 ['ecoli','大腸菌',2000,'菌体の長さは約2 µm。菌体の幅はこの例で約0.72 µm。鞭毛や線毛は長さに含めません。ミトコンドリアの例と同じ長さです。'],
 ['platelet','血小板',2500,'血小板は巨核球からできる核のない細胞の断片です。静止時は薄い円盤状で、活性化すると突起を伸ばします。比較するのは突起を除いた本体の代表径（約2.5 µm）です。'],
 ['chl','葉緑体',5000,'光合成を行う細胞小器官です。二重膜に囲まれ、グラナをストロマラメラがつないでいます。赤血球と同じオーダーの大きさです。'],
 ['red','ヒトの赤血球',7000,'直径は約7 µm。ミトコンドリアの長径の約3.5倍です。両面の中央がくぼんだ円盤形で、厚い部分は約2 µmです。成熟したヒト赤血球には核がありません。'],
 ['neutrophil','白血球（好中球）',12000,'白血球の一種、好中球の例です。分葉した核と細胞質の顆粒が特徴です。移動するときは仮足を伸ばします。ここでは丸みのある状態の横幅を約12 µmとしています。'],
 ['animal','肝細胞',20000,'ヒトの肝細胞は多角形で、丸い核をもちます。糖の貯蔵やタンパク質の合成などを担い、ミトコンドリアや小胞体が豊富です。図は横幅約20 µmの例です。'],
 ['egg','ヒトの卵細胞',100000,'直径約0.1 mm。肉眼で見分けられるかどうかの境目に近い大きさです。'],
 ['para','ゾウリムシ',200000,'体長は約0.2 mm。ヒトの赤血球を約29個並べた長さです。全体が1つの細胞です。'],
 ['frog','ヒキガエルの卵',3000000,'ゼリー状の部分を除いた卵の直径の例です。ゾウリムシの長さの約15倍です。'],
 ['yolk','ニワトリの卵黄',30000000,'直径約3 cm。卵黄の直径に沿ってヒキガエルの卵を約10個並べられます。']
],
['dna','DNAの二重らせん',2,'2本の鎖がらせん状に巻いています。ここで比べるのはらせんの直径です。鎖は上下に続いています。'],
['mem','細胞膜',7,'厚さは約5〜10 nm。ここでは7 nmを例に、膜を垂直に横切る距離を示します。膜から突き出たタンパク質は含めません。'],
['tube','微小管',25,'チューブリンが並んでできた中空の管です。ここでは13本の原繊維を示し、管の外径を比べます。'],
['flu','インフルエンザウイルス',100,'大きさや形は粒子によって異なります。ここでは表面の突起を含む球状粒子を例にしました。'],
['yeast','酵母',5000,'出芽酵母の例です。母細胞から小さな芽が出ています。芽を除いた母細胞の直径を比べます。'],
['nucleus','細胞核',6000,'動物細胞にある核の一例です。染色質と核小体を包む核膜には、物質が出入りする核膜孔があります。'],
['sperm','ヒトの精子',60000,'全長は尾を伸ばしたときの値です。頭部の長さは約5 µmで、全長の大半を尾が占めます。'],
['hair','ヒトの毛髪',80000,'毛の太さには個人差や部位による違いがあります。身近な比較の目安として、毛幹の直径を示します。']
].sort((a,b)=>a[2]-b[2]).map(([key,name,n,desc],i)=>({i,key,name,n,desc,z:Math.log10(n),dim:measures[key]}))
const by=k=>items.find(d=>d.key===k),end=items.length-1,last=items[end].z
for(let i=1;i<=end;i++)if(items[i].n===items[i-1].n)items[i].z+=Math.min(.04,(items[i+1].z-items[i].z)*.4)
by('atp').desc='アデニンとリボースに3つのリン酸基がつながった分子です。ここでは長さ約1.5 nmの例を示します。水素原子は省略しています。'
by('red').desc='両面の中央がくぼんだ円盤形です。厚い部分は約2 µm。成熟したヒトの赤血球には核がありません。'
by('egg').desc='直径約0.1 mm。肉眼で見分けられるかどうかの境目に近い大きさです。透明帯を除いた細胞本体を示しています。'
function unit(n){const [f,u]=n>=1e7?[1e7,'cm']:n>=1e6?[1e6,'mm']:n>=1e3?[1e3,'µm']:[1,'nm'];return +(n/f).toPrecision(5)+' '+u}
const short={red:'赤血球',neutrophil:'好中球',egg:'卵細胞',sperm:'精子',flu:'インフルエンザ',dna:'DNA',hair:'毛髪',yolk:'卵黄',frog:'ヒキガエルの卵'}
const brief=d=>short[d.key]||d.name
const stage=$('stage'),out=$('overlay'),ctx=out.getContext('2d'),canvas=$('surface'),range=$('range'),T=THREE;
for(const d of items){
 for(const f of ['target','a','b'])$(f).add(new Option(d.name,d.key))
}
$('a').value='egg';$('b').value='sperm'
range.max=last
for(let p=-1;p<=7;p++){const e=document.createElement('span');e.style.left=100*(p+1)/(last+1)+'%';e.textContent=unit(10**p);$('ticks').append(e)}
for(const e of document.querySelectorAll('details a')){e.target='_blank';e.rel='noopener'}
const data=window.cellSizeModels;delete window.cellSizeModels
let mode='scale',v=by('red').i,index=v,active=true,playing=false,paused=false,moving=false,spinning=false,head=false,zoom=1,job=null,journey=null
let W,H,D,dirty=true,ready=false,time=0,hits=[],drawn=[],prevPanel='',drag=null,tipText='',dpr=1,gl,soft,playTime=0
const Q=new T.Quaternion(),nq=new T.Quaternion(),rot=(dx,dy)=>Q.premultiply(nq.setFromEuler(new T.Euler(dy,dx,0,'YXZ'))).normalize()
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const modelKey=d=>d.key==='platelet'&&!active?'rest':d.key
const sizeInfo=d=>data[modelKey(d)]
const box=d=>{let [,,,a,b]=sizeInfo(d);return {l:-a[0]*.5,r:b[0]*.5,t:b[1]*.5,b:-a[1]*.5}}
let lab=[],bank={},scene=new T.Scene(),cam=new T.OrthographicCamera(0,1,1,0,1,40000)
cam.position.z=20000
const vertex=`
attribute vec3 tint;
attribute float ao;
varying vec3 N;
varying vec3 base;
varying vec3 wp;
void main(){
 wp=position;
 N=normalMatrix*normal;
 base=tint*ao;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
const fragment=`
varying vec3 N;varying vec3 base;varying vec3 wp;
uniform float skin;
float hash(vec3 u){
 u=fract(u*.1031);u+=dot(u,u.yzx+33.33);return fract((u.x+u.y)*u.z);
}
void main(){
 vec3 n=normalize(N); if(!gl_FrontFacing)n=-n;
 float f=max(0.,n.z);
 float key=dot(n,normalize(vec3(-.48,.71,.68)));
 float l=.66+.30*key+.134*f+.09*max(0.,n.x);
 float shine=.19*pow(max(0.,dot(n,normalize(vec3(-.33,.44,.84)))),38.)+.15*pow(max(0.,dot(n,normalize(vec3(.65,.56,.48)))),36.);
 float rim=pow(1.-f,2.);
 vec3 c=base*clamp(l,.39,1.18);
 if(skin>0.5){
  float gr=hash(floor(wp*95.))-.5;
  c+=gr*.086;
  if(skin<1.5)c=mix(c,vec3(1.,.91,.76),.09+smoothstep(.55,.96,1.-f)*.64);
 }
 c+=vec3(shine)+rim*vec3(.18,.24,.25);
 gl_FragColor=vec4(c,1.);
}`
async function unpack(k){
 const [count,num,scale,low,high,str]=data[k],packed=Uint8Array.from(atob(str),c=>c.charCodeAt(0))
 const buf=await new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 const p=new Int16Array(buf,0,3*count),n=new Int8Array(buf,6*count,3*count),a=new Uint8Array(buf,9*count,count*4),ao=new Uint8Array(buf,13*count,count)
 const idx=new (count<65536?Uint16Array:Uint32Array)(buf,14*count,num)
 const xyz=Float32Array.from(p,x=>x/scale),normal=Float32Array.from(n,x=>x/126),tint=new Float32Array(3*count),mark=[]
 for(let i=0;i<count;i++){for(let j=0;j<3;j++)tint[i*3+j]=a[i*4+j]/255;if(a[i*4+3])mark.push(i*3)}
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(xyz,3));g.setAttribute('normal',new T.BufferAttribute(normal,3));g.setAttribute('tint',new T.BufferAttribute(tint,3));g.setAttribute('ao',new T.BufferAttribute(ao,1,true));g.setIndex(new T.BufferAttribute(idx,1))
 const m=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide,uniforms:{skin:{value:k==='egg'?1:['frog','yolk'].includes(k)?2:0}}})
 bank[k]={g,m,mark,orig:xyz.slice(),rawN:normal.slice(),pool:[],used:0};data[k][5]=null
}
function setupRender(){
 const context=canvas.getContext('webgl2',{alpha:true,antialias:true})||canvas.getContext('webgl',{alpha:true,antialias:true})
 if(context){gl=new T.WebGLRenderer({canvas,context,antialias:true,alpha:true});gl.setClearColor(0,0);gl.outputColorSpace=T.LinearSRGBColorSpace}
 else soft=canvas.getContext('2d')
}
function resize(){
 const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return
 W=w;H=h;D=Math.min(2,window.devicePixelRatio||1)
 dpr=gl?D:Math.min(D,1.35)
 out.width=Math.round(W*D);out.height=Math.round(H*D);ctx.setTransform(D,0,0,D,0,0)
 cam.right=W;cam.top=H;cam.updateProjectionMatrix()
 if(gl){gl.setPixelRatio(dpr);gl.setSize(W,H,false)}else{canvas.width=W*dpr;canvas.height=H*dpr}
 dirty=true
}
function addModel(d,x,y,r,opts={}){
 if(r<.25)return
 const k=modelKey(d),b=bank[k];let obj=b.pool[b.used++]
 if(!obj){obj=new T.Mesh(b.g,b.m);obj.frustumCulled=false;b.pool.push(obj);scene.add(obj)}
 obj.visible=true;obj.position.set(x,H-y,0);obj.scale.setScalar(r)
 obj.rotation.set(k==='red'?-.84:k==='mem'&&opts.orbit? .16:0,0,0)
 if(opts.orbit){
  obj.quaternion.premultiply(Q)
  if(head&&k==='sperm')obj.position.add(new T.Vector3(r*.89,0,0).applyQuaternion(obj.quaternion))
 }
 obj.updateMatrix();drawn.push(obj)
}
// A software depth buffer keeps the actual rotated mesh available without WebGL.
function cpuDraw(){
 const w=canvas.width,h=canvas.height,im=soft.createImageData(w,h),pix=new Uint32Array(im.data.buffer),zbuf=new Float32Array(w*h).fill(-1e9)
 for(const ob of drawn){
  const {position:{array:p},normal:{array:n},tint:{array:t},ao:{array:a}}=ob.geometry.attributes
  const ii=ob.geometry.index.array,M=ob.matrix.elements,scale=ob.scale.x
  const X=new Float32Array(p.length),C=new Float32Array(p.length)
  for(let i=0;i<p.length;i+=3){
   const x=p[i],y=p[i+1],z=p[i+2]
   X[i]=(x*M[0]+y*M[4]+z*M[8]+M[12])*dpr;X[i+1]=(H-(x*M[1]+y*M[5]+z*M[9]+M[13]))*dpr;X[i+2]=x*M[2]+y*M[6]+z*M[10]
   let u=n[i],v=n[i+1],b=n[i+2],nx=(u*M[0]+v*M[4]+b*M[8])/scale,ny=(u*M[1]+v*M[5]+b*M[9])/scale,nz=(u*M[2]+v*M[6]+b*M[10])/scale
   if(nz<0){nx=-nx;ny=-ny;nz=-nz}
   const l=(.66+(-.48*nx+.71*ny+.68*nz)*.28+.134*nz+.09*Math.max(0,nx))*a[i/3]
   const s=48*Math.max(0,-.33*nx+.44*ny+.84*nz)**38+53*(1-nz)**2
   for(let c=0;c<3;c++)C[i+c]=Math.min(255,t[i+c]*l+s)
   if(ob.material.uniforms.skin.value===1){
    let rim=.10+.66*(1-nz)**3,grain=5*Math.sin(i*91)
    C[i]=mix(C[i],255,rim)+grain;C[i+1]=mix(C[i+1],232,rim)+grain;C[i+2]=mix(C[i+2],194,rim)+grain
    for(let c=0;c<3;c++)C[i+c]=Math.min(255,C[i+c])
   }
  }
  for(let j=0;j<ii.length;j+=3){
   const A=ii[j]*3,B=ii[j+1]*3,F=ii[j+2]*3,x=X[A],y=X[A+1],dx=X[B]-x,dy=X[B+1]-y,ex=X[F]-x,ey=X[F+1]-y,det=dx*ey-dy*ex
   if(Math.abs(det)<1e-6)continue
   const x0=Math.max(0,Math.floor(x+Math.min(0,dx,ex))),x1=Math.min(w-1,Math.ceil(x+Math.max(0,dx,ex))),y0=Math.max(0,Math.floor(y+Math.min(0,dy,ey))),y1=Math.min(h-1,Math.ceil(y+Math.max(0,dy,ey)))
   for(let b=y0;b<=y1;b++)for(let f=x0;f<=x1;f++){
    let rx=f+.5-x,ry=b+.5-y,u=(rx*ey-ry*ex)/det,v=(ry*dx-rx*dy)/det,l=1-u-v
    if(u<0||v<0||l<0)continue
    const z=X[A+2]*l+X[B+2]*u+X[F+2]*v,k=b*w+f
    if(z<=zbuf[k])continue
    zbuf[k]=z;pix[k]=0xff000000|((C[A]*l+C[B]*u+C[F]*v)|0)|((C[A+1]*l+C[B+1]*u+C[F+1]*v)<<8)|((C[A+2]*l+C[B+2]*u+C[F+2]*v)<<16)
   }
  }
 }
 soft.putImageData(im,0,0)
}
function deform(k,t){
 const {g,orig:p,rawN,mark}=bank[k],pos=g.attributes.position,pts=pos.array,n=g.attributes.normal.array
 pts.set(p);n.set(rawN)
 if(t!==null){
  if(k==='sperm'){
   // Integrate tangent angle over arc length so the flagellum keeps its length.
   const s=-.685,l=1-s,N=220,ds=l/N,xx=[s],yy=[0],ang=[0]
   for(let j=1;j<=N;j++){let v=j/N,a=.61*Math.sin(9.3*v-t*5.9)*Math.min(1,v*4);ang.push(a);xx.push(xx[j-1]+Math.cos(a)*ds);yy.push(yy[j-1]+Math.sin(a)*ds)}
   for(let i of mark){let q=clamp((p[i]-s)/ds,0,N-.001),j=Math.floor(q),u=q-j,a=mix(ang[j],ang[j+1],u)
    pts[i]=mix(xx[j],xx[j+1],u)-p[i+1]*Math.sin(a);pts[i+1]=mix(yy[j],yy[j+1],u)+p[i+1]*Math.cos(a);pts[i+2]+=.024*Math.sin(10*q/N-t*5)*q/N
    n[i]=rawN[i]*Math.cos(a)-rawN[i+1]*Math.sin(a);n[i+1]=rawN[i]*Math.sin(a)+rawN[i+1]*Math.cos(a)
   }
  }else if(k==='mem'){
   let offset=Math.sin(t*.85)*.19
   for(let i=0;i<p.length;i+=3){
     const x=p[i],y=p[i+1],z=p[i+2]
     pts[i]+=offset*Math.exp(-.52*(x+.5)**2)+.033*Math.sin(5*z+1.8*t)*Math.tanh(y*4)
     pts[i+1]+=.024*Math.sin(x*3+t*2+z)
     pts[i+2]+=.018*Math.cos(3*x+1.7*t)
   }
   for(let i of mark){pts[i]=p[i]+offset;pts[i+1]=p[i+1]+.016*Math.sin(t*1.4);pts[i+2]=p[i+2]}
  }else if(k==='para'||k==='ecoli'){
   for(let i of mark){let x=p[i],y=p[i+1],zz=p[i+2],a=t*10+x*19+zz*4
    if(k==='para'){pts[i]+=.024*Math.sin(a);pts[i+1]+=.015*Math.cos(a);pts[i+2]+=.012*Math.cos(a*1.03)}
    else {let u=clamp((Math.abs(x)-.8)*1.5,0,1);pts[i+1]+=.064*u*Math.cos(a);pts[i+2]+=.06*u*Math.sin(a)}
   }
  }
 }
 pos.needsUpdate=true;g.attributes.normal.needsUpdate=true
}
function pt(n){
 const step=10**Math.floor(Math.log10(n));return +([5,2,1].find(f=>f*step<=n+.000000001)*step).toPrecision(5)
}
function scaleBar(px){
 const len=pt((W<550?65:111)/px),width=len*px
 $('bar').firstElementChild.textContent=unit(len);$('bar').lastElementChild.style.width=width+'px'
 const u=width<39?width:width/2
 $('grid').style.backgroundSize=u+'px '+u+'px'
}
function tip(a,t){if(tipText!==t){$('tip').innerHTML=icon(a)+t;tipText=t}}
function line(x,y,xx,yy,c='#007970',width=1.7,dash=[]){
 ctx.beginPath();ctx.setLineDash(dash);ctx.strokeStyle=c;ctx.lineWidth=width;ctx.moveTo(x,y);ctx.lineTo(xx,yy);ctx.stroke();ctx.setLineDash([])
}
function circle(x,y,r,color,dashed=false){
 ctx.beginPath();ctx.strokeStyle=color;ctx.setLineDash(dashed?[3,3]:[]);ctx.lineWidth=1.8;ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke();ctx.setLineDash([])
}
function txt(x,y,t,c='#006b69',size=14){
 ctx.textAlign='center';ctx.font='650 '+size+'px system-ui,sans-serif';ctx.strokeStyle='#fbfefd';ctx.lineWidth=4;ctx.strokeText(t,x,y);ctx.fillStyle=c;ctx.fillText(t,x,y)
}
function bracket(x,y,width,col='#00847a',vertical=false){
 ctx.save();ctx.translate(x,y)
 if(vertical)ctx.rotate(Math.PI/2)
 let r=width/2;line(-r,0,r,0,col,1.7)
 for(let i of [-r,r])line(i,-4,i,4,col,1.7)
 ctx.restore()
}
function tag(x,y,text,measure,sel=false){
 let ix=lab.length,el=$('tags').children[ix]
 if(!el){el=document.createElement('div');$('tags').append(el)}
 el.hidden=false;el.className='tag'+(sel?' sel':'');el.style.left=x+'px';el.style.top=y+'px'
 const html=text+'<span>'+measure+'</span>'
 if(el.innerHTML!==html)el.innerHTML=html
 lab.push(el)
}
function calcZ(x){let l=Math.min(end-1,Math.floor(x)),u=x-l;return mix(items[l].z,items[l+1].z,u)}
function fromZ(z){let i=clamp(items.findLastIndex(d=>d.z<=z),0,end-1);return i+clamp((z-items[i].z)/(items[i+1].z-items[i].z),0,1)}
function fit(d){
 const {l,r,t,b}=box(d),height=H-129
 let width=Math.min(W*(W<580?.39:.235),height*1.08)
 if(d.key==='sperm')width=W*(W<580?.59:.36)
 if(d.key==='mem')width=Math.min(W*.27,height*.64)
 return Math.min(width,height/(2*Math.max(t,b)),W*.74/(2*Math.max(l,r)))/d.n
}
function equalFit(i){let a=items[i];return Math.min(fit(a),...[items[i-1],items[i+1]].filter(d=>d&&d.n===a.n).map(fit))}
function place(d,x,y,width){
 const q=box(d),left=x-width*q.l,right=x+width*q.r,top=y-width*q.t,bottom=y+width*q.b
 if(right<0||left>W||width<.7||width>W*9)return
 addModel(d,x,y,width/2)
 const r={d,x,y,width,left,right,top,bottom}
 hits.push(r);return r
}
function caption(h,sel,center,base,labelY){
 const {d,x,width,top,bottom}=h
 const isMem=d.key==='mem',s=sel?'#007970':'#789b9e'
 if(d.key==='sperm'&&width>20&&width<310)line(x-width*.33,h.y,x+width*.5,h.y,'#28556fbb',.77)
 if(width>=5){
  if(isMem){let vx=x+1.41*width; bracket(vx,h.y,width,s,true)}
  else {
   bracket(x,base,width,s)
   if(sel&&width>38)for(let k of [-1,1]){let a=x+width/2*k;line(a,Math.min(base-6,h.y+Math.max(4,width*.04)),a,base-5,'#669a984c',1,[3,4])}
  }
 }else circle(x,h.y,8,'#488888',true)
 tag(center,labelY,brief(d),(width<1?'1px未満 · ':'')+(isMem?'厚さ ':'')+unit(d.n),sel)
}
function renderScale(){
 const i=Math.min(end-1,Math.floor(v)),u=v-i
 const px=Math.exp(mix(Math.log(equalFit(i)),Math.log(equalFit(i+1)),u))
 const x=[],y=(H-12)*.46,base=H-61
 for(let j=0;j<=end;j++){
  if(!j){x.push(0);continue}
  const d=items[j],p=items[j-1]
  const gap=clamp(Math.min(d.n,p.n)*px*.23,W<510?19:32,W<510?40:72)
  x.push(x[j-1]+box(p).r*p.n*px+gap+box(d).l*d.n*px)
 }
 // Anchor the view while crossing large differences in scale.
 const rel=items[i+1].n/items[i].n;const offset=mix(x[i],x[i+1],rel>1.25?(rel**u-1)/(rel-1):u)
 for(const d of items)place(d,W/2+x[d.i]-offset,y,d.n*px)
 let used=[]
 for(const h of [...hits].sort((a,b)=>Math.abs(a.d.i-v)-Math.abs(b.d.i-v))){
  const d=h.d,sel=d.i===index
  if(h.x<2||h.x>W-2||(!sel&&h.width<7))continue
  const half=Math.max((sel?17:15)*brief(d).length/2,(d.key==='mem'?25:0)+unit(d.n).length*4.55,29)+6
  const mid=clamp(h.x,half+2,W-half-2)
  if(Math.abs(h.x-mid)>26||used.some(([x,w])=>Math.abs(x-mid)<w+half))continue
  if(h.bottom>base+1&&!sel){
    if(h.x>30&&h.x<W-30){tag(mid,H-51,brief(d),unit(d.n));lab.at(-1).classList.add('cover');used.push([mid,half])}
    continue
  }
  used.push([mid,half]);caption(h,sel,mid,base,H-51)
 }
 // Fade the cropped neighbours into the white border.
 for(const edge of [0,W]){const g=ctx.createLinearGradient(edge,0,edge===0?W*.055:W*.945,0);g.addColorStop(0,'#f9fcfcf5');g.addColorStop(1,'#f9fcfc00');ctx.fillStyle=g;ctx.fillRect(edge?W*.945:0,0,W*.055,H)}
 scaleBar(px);tip('slide',W<510?'左右に動かす':'左右にドラッグ・中央をタップで回転')
 const z=calcZ(v);range.value=z;range.style.setProperty('--p',100*(z+1)/(last+1)+'%')
}
function renderOrbit(){
 let d=items[index],q=box(d),s=1/(2*Math.max(q.t,q.b)),cx=W/2,cy=H/2+4
 let width=Math.min(W*.79/(2*Math.max(q.l,q.r)),(H-103)*s)*zoom
 if(d.key==='sperm')width=Math.min(W*.82,(H-60)*3)*zoom
 if(head)width=Math.min(W*4.2,(H-120)*15)*zoom
 let tx=0,ty=0
 if(moving&&d.key==='para'){tx=.059*W*Math.sin(time*1.46);ty=.03*H*Math.cos(time*2)}
 if(moving&&d.key==='sperm'&&!head){tx=.03*W*Math.cos(time*2.8);ty=.021*H*Math.sin(time*5.9)}
 addModel(d,cx+tx,cy+ty,width/2,{orbit:true})
 scaleBar(width/d.n);tip('spin',head?'精子の頭部を観察':W<510?'ドラッグで回転':'ドラッグで回転・ピンチで拡大')
 if(head&&Math.abs(Q.w)>.99999&&zoom===1){
  let dx=cx-.055*width;let by=cy+width*.035
  bracket(dx+width/24,by,width/12);txt(dx+width/24,by+23,'頭部 約5 µm')
 }
}
function renderPair(){
 let a=by($('a').value),b=by($('b').value),qa=box(a),qb=box(b)
 const small=W<560,pad=small?18:44,gap=small?28:72
 const widthScale=(W-pad*2-gap)/((qa.l+qa.r)*a.n+(qb.l+qb.r)*b.n)
 let px=Math.min(widthScale,(H-128)/(2*Math.max(qa.t*a.n,qa.b*a.n,qb.t*b.n,qb.b*b.n)))
 const widths=[a,b].map(d=>d.n*px)
 let ext=[qa,qb].map((q,i)=>widths[i]*Math.max(q.l,q.r)*2)
 let min=small?105:Math.min(206,W*.25)
 let fitPair=(k)=>Math.max(min,ext[0]*k)+Math.max(min,ext[1]*k)+gap+pad*2
 for(let i=0;i<4&&fitPair(1)>W;i++){
  const f=(W-pad*2-gap)/(fitPair(1)-pad*2-gap)
  px*=f;ext=ext.map(n=>n*f)
 }
 const l=Math.max(ext[0],min),r=Math.max(ext[1],min),extra=W-l-r
 const start=extra*.24,xA=start+l/2,xB=W-start-r/2
 for(let [d,x] of [[a,xA],[b,xB]]){
  const detail=d.key==='sperm'&&[a.key,b.key].includes('egg')
  let y=detail?H*.64:(H-13)*.46,width=px*d.n
  if(detail){
   const el=$('inset'),available=Math.min(W*.43,(H*.64-91)*2.75,(Math.min(x,W-x)-6)*2)
   const ratio=Math.max(1,Math.min(10,Math.floor(available/(width*14/60))))
   const iw=ratio*width*14/60,iy=Math.min(58,y-56-iw*.36),left=x-iw*.5,xh=x-width*11/24
   el.hidden=false;el.style.width=iw+'px';el.style.left=left+'px';el.style.top=iy+'px'
   el.lastElementChild.textContent=iw<150?'頭部 約5 µm・拡大':'頭部 約5 µm（'+ratio+'倍拡大）'
   const from=iy+iw*.35+25
   line(left+iw*.11,from,xh-5,y-8,'#47a19a',1.3,[3,3])
   line(left+iw*.57,from,xh+5,y-8,'#47a19a',1.3,[3,3])
   circle(xh,y,Math.max(8,width/16),'#008074',true)
  }
  let h=place(d,x,y,width)
  if(!h){h={d,x,y,width,left:x,right:x,top:y,bottom:y};hits.push(h)}
  caption(h,true,x,H-63,H-52)
 }
 scaleBar(px);tip('pair',W<500?'同じ縮尺':'同じ縮尺・タップで自由観察')
}
function renderJourney(){
 const t=journey.progress,progress=clamp((t-.07)/.86,0,1),u=smooth(progress),d=by('red'),m=by('mem')
 const dia=Math.min(W*.61,(H-108)*1.15),fin=Math.min(W*.289,(H-115)*.64),mult=(1000*fin/dia)**u,px=dia*mult/7000
 const x=W/2,y=H*.5,dy=.38959*dia*mult,shift=smooth(clamp(t/.24,0,1))
 const pos=y+dy*shift
 if(dia*mult<W*14&&u<.52)addModel(d,x,pos,dia*mult/2)
 const k=y-dy*(1-shift)
 if(u<.44){
  circle(x,k,12,'white');circle(x,k,14,'#005f5d')
 }
 let a=smooth(clamp((u-.27)/.23,0,1))
 if(a>0&&u<.91){
   ctx.save();ctx.globalAlpha=a*(1-smooth(clamp((u-.68)/.23,0,1)))
   ctx.fillStyle='#f9fcfc';ctx.fillRect(0,0,W,H);ctx.fillStyle='#ffe8df';ctx.fillRect(0,y,W,H-y);line(0,y,W,y,'#c45346',Math.max(1,7*px))
   ctx.restore()
 }
 if(u>.44){
  let mw=px*7
  for(let i=-3;i<=3;i++){
   let x1=x+i*mw*2.665
   if(i&&u>.84)continue
   if(x1>=-mw*1.4&&x1<=W+mw*1.4)addModel(m,x1,y,mw/2)
  }
 }
 if(u>.72&&u<.945){
  const fade=Math.sin(Math.PI*clamp((u-.72)/.225,0,1))
  for(let side of [-1,1]){
    let a=x+side*1.285*px*7,b=x+side*1.35*px*7,gradient=ctx.createLinearGradient(a,0,b,0)
    gradient.addColorStop(0,'rgba(249,252,252,0)');gradient.addColorStop(1,'rgba(249,252,252,'+Math.min(1,fade*1.7)+')')
    ctx.fillStyle=gradient;ctx.fillRect(a,0,side*W,H)
  }
 }
 if(u>.87){bracket(x+1.415*7*px,y,7*px,'#007970',true);txt(x,H-28,'細胞膜の厚さ　約7 nm',undefined,16)}
 else if(u<.16)txt(x,H-23,'赤血球の直径　約7 µm',undefined,16)
 else txt(x,H-23,'細胞膜に近づいています',undefined,15)
 scaleBar(px);tip('zoom',u>.55?'細胞膜の断面を拡大':'赤血球の表面を拡大')
}
function render(){
 if(!ready||!W)return
 $('inset').hidden=true;hits=[];lab=[];drawn=[];ctx.clearRect(0,0,W,H)
 for(let k in bank)bank[k].used=0
 if(journey)renderJourney();else if(mode==='scale')renderScale();else if(mode==='pair')renderPair();else renderOrbit()
 for(let i=lab.length;i<$('tags').children.length;i++)$('tags').children[i].hidden=true
 for(let b of Object.values(bank))for(let i=b.used;i<b.pool.length;i++)b.pool[i].visible=false
 if(gl)gl.render(scene,cam);else cpuDraw()
 dirty=false
}
function pairInfo(){
 const [big,small]=[by($('a').value),by($('b').value)].sort((a,b)=>b.n-a.n),r=big.n/small.n
 const num=x=>Number(x.toPrecision(4)).toLocaleString('ja-JP',{maximumFractionDigits:3}),unitName=d=>d.name+'の'+d.dim+'（'+unit(d.n)+'）'
 $('result').innerHTML=unitName(big)+'は、'+unitName(small)+'の <b>約'+num(r)+'倍</b> です。'
 const shortcut=$('inspectNow');shortcut.replaceChildren()
 function action(text,fn){const el=document.createElement('button');el.textContent=text;el.onclick=fn;shortcut.append(el)}
 if(big.key==='egg'&&small.key==='sperm'){
  $('result').textContent='精子の全長（60 µm）は卵細胞の直径（100 µm）の約6割。頭部だけなら約20分の1です。'
  action('頭部を拡大',()=>headView(true))
  action('鞭毛の動き',()=>{change('orbit',small.i);toggleMotion()})
 }else if(big.key==='red'&&small.key==='mem')action('膜まで拡大',startJourney)
 else if(r===1)$('result').textContent=unitName(big)+'と'+unitName(small)+'は、この例では同じ長さです。'
 const group=r>100?10**Math.floor(Math.log10(r/10)):1,whole=Math.floor(r/group)
 $('strips').innerHTML='<small>'+big.name+'　'+big.dim+' '+unit(big.n)+'</small><div class="strip"><i style="width:100%"></i></div><small>'+small.name+'　'+small.dim+' '+unit(small.n)+'</small><div class="strip orange">'+('<i style="width:'+100*group/r+'%"></i>').repeat(whole)+'</div>'
 $('barNote').textContent='橙色の1区切りは'+num(group)+'個分です。'+(whole*group<r?'薄い部分は端数です。':'')+' 長さだけを比べています。'
}
function updatePlay(){
 $('play').innerHTML=icon(playing||spinning?'pause':'play')+(playing||spinning?'一時停止':mode==='orbit'?'自動回転':paused?'再開':'自動再生')
}
function panel(force=false){
 const d=items[index],k=d.key,key=[mode,index,active,moving,head,!!journey].join('/')
 dirty=true
 if(key===prevPanel&&!force)return
 prevPanel=key
 document.querySelectorAll('[data-mode]').forEach(e=>e.setAttribute('aria-pressed',e.dataset.mode===mode))
 $('pickers').hidden=$('ratio').hidden=mode!=='pair'
 $('controls').hidden=$('focus').hidden=mode==='pair'
 $('ruler').hidden=mode!=='scale'||!!journey
 $('zoomTools').hidden=mode!=='orbit'
 $('target').value=k;$('prev').disabled=index===0;$('next').disabled=index===end
 $('title').textContent=d.name
 $('measure').textContent=d.dim+' 約'+unit(d.n)
 const method=d.n<.2?'原子の尺度':d.n<200||k==='phage'?'電子顕微鏡':d.n<1e5?'光学顕微鏡':'肉眼の目安'
 $('method').textContent=method
 document.querySelectorAll('.bands span').forEach((e,i)=>e.classList.toggle('on',i===['電子顕微鏡','光学顕微鏡','肉眼の目安'].indexOf(method)))
 $('desc').textContent=d.desc+(k==='platelet'?(active?'（活性化状態）':'（静止状態）'):'')
 if(mode==='pair')pairInfo()
 let ac=$('actions');ac.replaceChildren()
 const btn=(label,fn,ic=null,pressed=null,feature=false)=>{const el=document.createElement('button');el.innerHTML=(ic?icon(ic):'')+label;el.onclick=fn;if(pressed!=null)el.setAttribute('aria-pressed',pressed);if(feature)el.className='feature';ac.append(el)}
 const link=(txt,url)=>{const a=document.createElement('a');a.href='https://mieru-biology.github.io/simulations/'+url;a.target='_blank';a.rel='noopener';a.className='link';a.textContent=txt;ac.append(a)}
 if(journey){
  $('title').textContent='赤血球から細胞膜へ';$('measure').textContent='7 µm と 7 nm';$('method').textContent='直径と厚さ'
  $('desc').textContent='7 µm は 7,000 nm。赤血球の直径は、ここで示す細胞膜の厚さの約1,000倍です。'
  btn('膜まで進む',()=>finishJourney(), 'zoom');btn('赤血球に戻る',()=>go(by('red').i,true))
 }else{
  if(k==='red')btn('細胞膜まで拡大',startJourney,'zoom',null,true)
  if(k==='platelet')btn(active?'静止状態を見る':'活性化状態を見る',()=>{stop();active=!active;panel()},null,!active)
  if(k==='atp')btn('ATPの結合を見る',()=>modal('molecule'))
  if(k==='sperm'||k==='egg')btn('卵細胞と精子を比較',()=>preset('egg','sperm'),'pair')
  if(k==='sperm')btn(head?'全体を見る':'頭部を拡大',()=>headView(!head),'zoom',head)
  if(k==='mem')btn('赤血球と比較',()=>preset('red','mem'),'pair')
  if(['sperm','para','mem','ecoli'].includes(k)){
   const l={sperm:'鞭毛の動き',mem:'膜の流動性',para:'繊毛と遊泳',ecoli:'鞭毛の動き'}[k]
   btn(moving?'動きを止める':l,()=>toggleMotion(),moving?'pause':'play',moving,true)
  }
  if(mode==='scale')btn('3Dで回す',()=>change('orbit'),'cube')
  if(k==='para')link('原生生物の自由観察','protist-observe.html#para')
  if(k==='phage'||k==='flu')link('ウイルスの自由観察','virus-structure/#'+(k==='phage'?'t4':'flu'))
  if(k==='mem')link('流動モザイクモデル','membrane/3d.html')
 }
 updatePlay()
}
function stop(keep=false){
 if(playing&&keep)paused=true
 if(!keep){paused=false;playTime=0}
 playing=spinning=false;job=null;updatePlay()
}
function restPose(){
 if(moving){if(ready)deform(modelKey(items[index]),null);moving=false}
 head=false;Q.identity();zoom=1;spinning=false;time=0;dirty=true
}
function moveTo(x){
 v=clamp(x,0,end);index=Math.round(v);panel()
 range.setAttribute('aria-valuetext',items[index].name+' 約'+unit(items[index].n))
}
function change(m,i=index){
 stop();restPose();journey=null;mode=m;moveTo(i);panel(true)
}
function headView(state){
 change('orbit',by('sperm').i);head=state;panel();reveal()
}
function toggleMotion(){
 if(head){headView(false)}
 let was=moving
 if(mode!=='orbit')change('orbit')
 stop();moving=!was
 if(!moving&&ready)deform(modelKey(items[index]),null)
 panel()
}
function glide(to,duration,done){
 if(duration===0||v===to){moveTo(to);if(done)done();return}
 job={from:v,to,duration,t:0,done}
}
function go(i,instant=false){
 let was=!!journey;stop();restPose();journey=null
 if(mode==='pair')mode='scale'
 let j=clamp(i,0,end)
 if(mode==='orbit'||instant||was||reduced.matches)moveTo(j)
 else glide(j,Math.min(1800,285+Math.abs(j-v)*102))
 panel()
}
function startJourney(){
 change('scale',by('red').i);journey={progress:0};playing=true;panel(true);reveal()
}
function finishJourney(){change('orbit',by('mem').i);reveal()}
function reveal(){
 const y=$('lesson').getBoundingClientRect().top
 if(y<0||y>innerHeight*.48)document.querySelector('.intro').scrollIntoView({block:'start'})
}
$('inset').onclick=()=>headView(true)
function preset(x,y){
 $('a').value=x;$('b').value=y;change('pair',by(x).i);reveal()
}
function reset(){change('scale',by('red').i)}
function zoomBy(z){zoom=clamp(zoom*z,.32,10);dirty=true}
function modal(id){stop(true);$(id).showModal()}
function play(){
 if(mode==='orbit'){spinning=!spinning;updatePlay();return}
 if(playing){stop(true);return}
 if(!journey){
  job=null;if(!paused||v<=0)moveTo(end)
  if(v%1!==0)glide(Math.floor(v),650)
 }
 playing=true;paused=false;updatePlay()
}
$('play').onclick=play
$('reset').onclick=reset
$('toEgg').onclick=()=>preset('egg','sperm');$('toMem').onclick=startJourney
$('toBacteria').onclick=()=>preset('animal','ecoli');$('toSame').onclick=()=>preset('mito','ecoli')
for(const el of document.querySelectorAll('[data-mode]'))el.onclick=()=>change(el.dataset.mode)
$('target').onchange=e=>go(by(e.target.value).i)
$('prev').onclick=()=>go(index-1);$('next').onclick=()=>go(index+1)
for(let k of ['a','b'])$(k).onchange=()=>{panel(true)}
$('plus').onclick=()=>zoomBy(1.28);$('minus').onclick=()=>zoomBy(1/1.28)
$('level').onclick=()=>{Q.identity();zoom=1;spinning=false;updatePlay();dirty=true}
range.oninput=()=>{stop();moveTo(fromZ(+range.value))}
range.onchange=()=>go(index)
range.onkeydown=e=>{if(['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();go(index+(['ArrowRight','ArrowUp'].includes(e.key)?1:-1),true)}}
$('structure').src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(window.atpDiagram)
$('help').onclick=()=>modal('guide')
const fingers=new Map(),pinch=()=>{let [a,b]=[...fingers.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
function tap(x,y){
 if(journey){play();return}
 if(mode==='orbit')return
 const h=hits.filter(h=>x>=h.left-12&&x<=h.right+12&&y>=h.top-24&&y<=h.bottom+24||Math.abs(x-h.x)<Math.max(38,h.width/2)&&y>H-67).sort((a,b)=>Math.abs(x-a.x)-Math.abs(x-b.x))[0]
 if(!h)return
 if(mode==='pair'||h.d.i===index)change('orbit',h.d.i)
 else go(h.d.i)
}
stage.onpointerdown=e=>{
 if(e.target.closest('button')||e.button!==0||!ready)return
 const a=stage.getBoundingClientRect(),x=e.clientX-a.left,y=e.clientY-a.top
 fingers.set(e.pointerId,{x,y});stage.setPointerCapture(e.pointerId)
 if(fingers.size===1){
   if(!journey)stop()
   drag={x,y,ox:x,oy:y,start:v,moved:false}
 }else if(fingers.size===2&&drag){drag.moved=true;drag.dist=pinch();drag.zoom=zoom}
}
stage.onpointermove=e=>{
 if(!drag||!fingers.has(e.pointerId)||journey)return
 const a=stage.getBoundingClientRect(),x=e.clientX-a.left,y=e.clientY-a.top
 fingers.set(e.pointerId,{x,y})
 if(fingers.size>1){
  if(mode==='orbit'&&drag.dist){zoom=clamp(drag.zoom*pinch()/drag.dist,.32,10);dirty=true}
  return
 }
 if(!drag.moved&&Math.hypot(x-drag.ox,y-drag.oy)<4)return
 drag.moved=true
 if(mode==='scale')moveTo(drag.start+(drag.ox-x)/Math.min(240,W*.33))
 if(mode==='orbit'){rot((x-drag.x)*.012,(y-drag.y)*.012);dirty=true}
 drag.x=x;drag.y=y
}
stage.onpointerup=stage.onpointercancel=e=>{
 if(!fingers.delete(e.pointerId)||!drag)return
 if(fingers.size===1){Object.assign(drag,[...fingers.values()][0]);return}
 if(fingers.size===0){
  if(!drag.moved&&e.type!=='pointercancel')tap(drag.ox,drag.oy)
  else if(mode==='scale'&&!journey){let to=Math.round(v);if(Math.abs(v-drag.start)>.17&&Math.abs(v-drag.start)<.5&&Number.isInteger(drag.start))to=drag.start+Math.sign(v-drag.start);go(to)}
  drag=null
 }
}
stage.addEventListener('wheel',e=>{
 if(journey||mode==='pair'||e.metaKey)return
 if(mode==='orbit'){e.preventDefault();zoomBy(Math.exp(-e.deltaY*.0016));return}
 if(e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)){
  e.preventDefault();stop();moveTo(v+(e.deltaX||e.deltaY)*.006)
 }
},{passive:false})
stage.onkeydown=e=>{
 if(e.target!==stage||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','=', ' '].includes(e.key)||mode==='pair')return
 e.preventDefault()
 if(e.key===' '){play();return}
 let dx=(e.key==='ArrowRight')-(e.key==='ArrowLeft'),dy=(e.key==='ArrowDown')-(e.key==='ArrowUp')
 if(mode==='orbit'){if(dx||dy)rot(dx*.25,dy*.25);else zoomBy(e.key==='-'?.82:1.22);dirty=true}
 else if(dx||dy)go(index+dx-dy)
}
$('full').onclick=async()=>{
 document.body.classList.add('wide');window.scrollTo(0,0)
 try{await document.documentElement.requestFullscreen?.()}catch{}
}
$('exit').onclick=()=>{document.body.classList.remove('wide');if(document.fullscreenElement)document.exitFullscreen()}
if(location.protocol==='file:')$('offline').hidden=true
else {
 $('download').onclick=saveOffline
 $('saveChart').onclick=saveChart
}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)document.body.classList.remove('wide')})
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.body.classList.remove('wide')})
window.MieruLesson={
 capture(){return [calcZ(v),$('a').value,$('b').value,active,$('speed').value,$('molecule').open,mode,head,Number(zoom.toFixed(3)),...Q.toArray().map(x=>+x.toFixed(4)),moving]},
 restore(a){
  if(!Array.isArray(a)||![6,14].includes(a.length))return false
  let [z,x,y,ac,rate,mol,m='scale',hd=false,zm=1]=a
  if(!Number.isFinite(z)||z< -1||z>last+.00001||!by(x)||!by(y)||typeof ac!=='boolean'||!['0.5','1','2'].includes(rate)||!['pair','scale','orbit'].includes(m)||!Number.isFinite(zm)||zm<.32||zm>10)return false
  const d=items[Math.round(fromZ(z))]
  if(mol&&d.key!=='atp'||hd&&d.key!=='sperm')return false
  $('a').value=x;$('b').value=y;$('speed').value=rate;active=ac;change(m,fromZ(z))
  if(m==='orbit'){head=!!hd;zoom=zm;if(a.slice(9,13).every(q=>Number.isFinite(q)&&Math.abs(q)<=1))Q.fromArray(a,9).normalize();if(a[13]&&['mem','sperm','para','ecoli'].includes(d.key))moving=true}
  if(mol)modal('molecule');panel(true);return true
 }
}
$('share').onclick=()=>{
 modal('sharing');const state=JSON.stringify(MieruLesson.capture())
 let url=location.href.split('#')[0]+'#s='+btoa(state)
 const offline=location.protocol==='file:'
 $('address').value=url;$('qr').replaceChildren()
 if(offline)$('shareNote').textContent='この端末の同じファイルで場面を再現するためのリンクです。他の端末にはHTMLファイルも必要です。'
 else try{$('qr').append(MieruQR(url))}catch{}
 $('copyLink').textContent='リンクをコピー'
 $('sendLink').hidden=!navigator.share||offline
}
$('copyLink').onclick=async()=>{try{await navigator.clipboard.writeText($('address').value);$('copyLink').textContent='コピーしました'}catch{$('address').select();document.execCommand('copy')}}
$('sendLink').onclick=async()=>{try{await navigator.share({title:document.title,url:$('address').value})}catch{}}
async function saveChart(){
 const button=$('saveChart'),label=button.querySelector('span'),view=$('chartView')
 button.disabled=true
 $('chartError').textContent=''
 try{
  if(!view.href){
   label.textContent='画像を準備中…'
   // The two static parts are consecutive byte ranges of the original PNG.
   // Fetch only on request, then reuse the same object URL for saving and viewing.
   const parts=await Promise.all([7662368,7662367].map(async(size,index)=>{
    const response=await fetch('cell-size-chart-f723c5df.png.part'+index)
    if(!response.ok)throw Error('Chart unavailable')
    const part=await response.blob()
    if(part.size!==size)throw Error('Incomplete chart')
    return part
   }))
   view.href=URL.createObjectURL(new Blob(parts,{type:'image/png'}))
   view.hidden=false
  }
  const a=document.createElement('a')
  a.href=view.href
  a.download='見える細胞の大きさ_縦版_大腸菌とウイルスの拡大図.png'
  document.body.append(a);a.click();a.remove()
 }catch{
  $('chartError').textContent='画像を保存できませんでした。もう一度お試しください。'
 }finally{
  label.textContent='画像をダウンロード'
  button.disabled=false
 }
}

async function saveOffline(){
 const button=$('download'),label=button.textContent
 button.disabled=true;button.textContent='準備中…'
 try{
  const read=async url=>{const response=await fetch(url);if(!response.ok)throw Error('Download failed');return response.text()}
  const source=await read(new URL('./',location.href))
  const page=new DOMParser().parseFromString(source,'text/html')
  page.querySelectorAll('script:not([data-bundle])[src], link[rel="icon"],#offline button,#sizeChart').forEach(e=>e.remove())
  await Promise.all(Array.from(page.querySelectorAll('script[data-bundle]'),async el=>{
   const js=await read(new URL(el.getAttribute('src'),location.href))
   el.removeAttribute('defer');el.removeAttribute('src');el.removeAttribute('data-bundle')
   el.textContent=js.replace(/<\/script/gi,'<\\/script')
  }))
  const url=URL.createObjectURL(new Blob(['<!doctype html>\n',page.documentElement.outerHTML],{type:'text/html;charset=utf-8'}))
  const a=document.createElement('a')
  a.href=url;a.download='見える細胞の大きさ_3D操作版.html'
  document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),60000)
  button.textContent=label
 }catch{button.textContent='保存できませんでした。もう一度試す'}
 finally{button.disabled=false}
}

function restore(){
 try{const h=location.hash.slice(1);if(h.startsWith('s='))MieruLesson.restore(JSON.parse(atob(h.slice(2))));else if(by(h))go(by(h).i,true)}catch{}
}
window.addEventListener('hashchange',restore)
let before=0
function frame(now){
 let dt=Math.min(now-before,350);before=now
 const step=dt*+$('speed').value
 if(playing&&journey){
  journey.progress=Math.min(1,journey.progress+step/6300);dirty=true
  if(journey.progress>=1)finishJourney()
 }else if(job){
  let a=job;a.t+=playing?step:dt
  let r=clamp(a.t/a.duration,0,1);moveTo(mix(a.from,a.to,smooth(r)))
  if(r===1){job=null;if(a.done)a.done()}
 }else if(playing){
  playTime+=step
  if(playTime>=1450){playTime=0;if(index===0)stop();else glide(index-1,1250)}
 }
 if(spinning){rot(.00058*step,0);dirty=true}
 if(moving){time+=step/1000;deform(modelKey(items[index]),time);dirty=true}
 if(dirty)render()
 requestAnimationFrame(frame)
}
async function boot(){
 try{
  panel(true);setupRender();resize()
  if(Object.keys(data).length!==items.length+1)throw new Error('Model data unavailable')
  await Promise.all(Object.keys(data).map(unpack))
  ready=true;panel(true);restore();render();$('wait').hidden=true
  new ResizeObserver(resize).observe(stage)
  requestAnimationFrame(frame)
 }catch(err){$('wait').textContent='立体表示を開始できませんでした。最新版のSafariまたはChromeで開いてください。';console.error(err)}
}
boot()

})();
