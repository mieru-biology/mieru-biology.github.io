// Native viewer adapters for the two additional cells. Every frame is evaluated
// from the time slider, so a reverse scrub and a direct chapter jump agree.
import {kit} from './geometry.js';
import {buildBudding,chapters} from '../microbe-3d/models.js?v=five1';

export const processes=[
  {id:'archFission',cell:'arch',name:'古細菌の二分裂',duration:16,
    source:'https://www.nature.com/articles/s41467-021-23686-9',
    steps:[
      {at:0,title:'扁平な細胞の内部',text:'好塩性古細菌 H. volcanii の例です。紫色の糸は核膜に包まれていないDNAです。主染色体のコピーが複数あります。糸の本数は模式的に示しています。'},
      {at:.23,title:'分裂する位置',text:'細胞の中央付近、細胞膜の内側にある赤い輪に注目しましょう。この種ではFtsZなどのタンパク質が細胞分裂に関わります。'},
      {at:.48,title:'中央のくびれ',text:'細胞の中央が内側へくびれます。細胞膜とその外のS層をたどり、左右にDNAがあることを確かめましょう。'},
      {at:.72,title:'細くなるつながり',text:'2つの部分をつなぐ場所が細くなります。細胞を回して、くびれの幅と厚さがどう変わるか観察しましょう。'},
      {at:.91,title:'2つの娘細胞',text:'それぞれの娘細胞がDNAとリボソームを受け継ぎます。ここでは細胞の形の変化を中心に示し、DNA複製や分配の詳細は省いています。'}
    ]
  },
  {id:'budding',cell:'yeast',name:'出芽と核分裂',duration:20,
    source:'https://pmc.ncbi.nlm.nih.gov/articles/PMC3512134/',
    steps:chapters.map(([title,at,text])=>({at,title,text}))}
];

const {sin,cos,sqrt,PI}=Math;
const smooth=(t,a,b)=>{const x=Math.min(1,Math.max(0,(t-a)/(b-a)));return x*x*(3-2*x);};
const mix=(a,b,x)=>a+(b-a)*x;
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));

export function createMotion(T,id){
  if(id==='budding'){
    const {group,update}=buildBudding(T);
    group.name='process-budding';
    group.userData.frameBounds=[[-3.5,-2.5,-2],[4.1,2.5,2]];
    const front=[];
    group.traverse(o=>{if(o.userData.front)front.push(o)});
    // Follow the compartments that pass through the neck. The annotation
    // layer keeps references to the anchor arrays while the timeline moves.
    const axis=group.getObjectByName('mother-bud-axis');
    const tracks=[];
    const track=(name,obj)=>{
      if(obj)tracks.push({name,object:obj,anchor:[0,0,0]});
    };
    if(axis){
      axis.updateMatrix();
      track('染色体DNA',axis.getObjectByName('chromatin'));
      track('ミトコンドリア',axis.getObjectByName('mitochondrial-transfer'));
      track('液胞',axis.getObjectByName('vacuole-transfer')||axis.children.find(o=>o.isMesh&&o.material?.color?.getHexString()==='83c5db'));
    }
    group.userData.labels=tracks.map(({name,anchor})=>({name,anchor}));
    const point=new T.Vector3();
    function cutView(t){
      update(t);
      for(const o of front)o.visible=false;
      for(const {object,anchor} of tracks)point.copy(object.position).applyMatrix4(axis.matrix).toArray(anchor);
    }
    cutView(0);
    return {group,update:cutView};
  }
  if(id!=='archFission')throw new RangeError('Unknown cell process: '+id);
  const K=kit(T),group=new T.Group();
  group.name='process-archFission';
  group.userData.frameBounds=[[-4.2,-2.6,-2],[4.2,2.6,2]];
  const labels=[{name:'S層',anchor:[0,0,0]},{name:'細胞膜',anchor:[0,0,0]},{name:'DNA',anchor:[0,0,0]},{name:'リボソーム',anchor:[0,0,0]}];
  group.userData.labels=labels;
  const setLabel=(i,x,y,z)=>{const a=labels[i].anchor;a[0]=x;a[1]=y;a[2]=z;};
  // The two half-discs share an open median cross-section until its radius
  // reaches zero. Only then do the two closed daughters separate.
  const nx=36,na=18,sides=[];
  for(const sign of [-1,1]){
    const makeSurface=()=>{
      const m=K.surface(group,(u,v)=>[u,v,0],nx,na,'#539e95');
      m.frustumCulled=false;
      return m;
    };
    const membrane=makeSurface();
    const cytoplasm=K.surface(group,(u,v)=>[u,v,0],nx,na,'#b9d7bc');
    cytoplasm.frustumCulled=false;
    const inside=K.part(group,'cytoplasm-'+sign);
    for(let i=0;i<3;i++){
      const pts=seq(65,j=>{
        const a=2*PI*j/65,phase=i*1.4+sign*.39;
        return [(.55+.16*cos(7*a+phase))*cos(2*a+phase),.44*sin(3*a+.7*phase)+.17*(i-1),.31*sin(5*a+phase)+.10*(i-1)];
      });
      K.tube(inside,pts,.027,i%2?'#7350a1':'#9b68bc',{segments:76,radialSegments:6,closed:true});
    }
    for(let j=0;j<19;j++){
      const a=2*PI*j/19+.07*sign;
      K.ribosome(inside,[.815*cos(a),.77*sin(a),.15*sin(2.4*j)],.054,'#4a6599',[a,j,0]);
    }
    // Small peripheral marks indicate the surface layer, not individual molecules.
    const count=48;
    const surfaceLayer=new T.InstancedMesh(new T.SphereGeometry(1,8,5),K.mat('#b37bad'),2*count);
    surfaceLayer.frustumCulled=false;group.add(surfaceLayer);
    sides.push({sign,membrane,cytoplasm,inside,surfaceLayer,count});
  }
  const ring=new T.Mesh(new T.TorusGeometry(1,.039,8,48),K.mat('#da4f43'));
  ring.rotation.y=PI/2;group.add(ring);
  const xGrid=seq(nx+1,i=>(1-cos(i*PI/nx))*.5);
  const cGrid=seq(na+1,j=>cos(PI*j/na)),sGrid=seq(na+1,j=>-sin(PI*j/na));
  const mat=new T.Matrix4();
  function update(t){
    const grow=smooth(t,0,.47),pinch=smooth(t,.35,.86),separate=smooth(t,.86,1);
    const span=mix(2.55,3.37,grow),height=mix(1.97,2.26,grow),gap=.44*separate;
    // At the end of cytokinesis each half is an ellipsoidal disc.
    const profile=u=>mix(height*sqrt(1-u*u),1.54*sqrt(4*u*(1-u)),pinch);
    for(const {sign,membrane,cytoplasm,inside,surfaceLayer,count} of sides){
      const geometry=membrane.geometry,positions=geometry.attributes.position;
      for(let i=0;i<=nx;i++){
        const u=mix(sin(i*PI/(2*nx)),xGrid[i],pinch),x=sign*(gap+span*u),r=profile(u);
        for(let j=0;j<=na;j++){
          const index=j*(nx+1)+i;
          positions.setXYZ(index,x,r*cGrid[j],.45*r*sGrid[j]);
          cytoplasm.geometry.attributes.position.setXYZ(index,sign*(gap+span*u*.961),.953*r*cGrid[j],.40*r*sGrid[j]);
        }
      }
      positions.needsUpdate=true;geometry.computeVertexNormals();
      const distributed=smooth(t,.03,.43);
      const cx=sign*(gap+span*(.277+.223*distributed)),ry=mix(height*.78,1.48,pinch);
      inside.position.set(cx,0,.05);inside.scale.set(span*mix(.65,.48,distributed),ry,.95);
      cytoplasm.geometry.attributes.position.needsUpdate=true;cytoplasm.geometry.computeVertexNormals();
      for(let i=0;i<count;i++){
        const k=(i+.5)*PI/count,u=mix(sin(.5*k),(1-cos(k))*.5,pinch),x=sign*(gap+u*span),y=profile(u);
        for(let side=0;side<2;side++){
          mat.makeScale(.066,.068,.076);
          mat.setPosition(x,(side?1:-1)*(y+.048),-.01);
          surfaceLayer.setMatrixAt(i*2+side,mat);
        }
      }
      surfaceLayer.instanceMatrix.needsUpdate=true;
      if(sign===1){
        setLabel(0,gap+.68*span,profile(.68)+.052,0);
        setLabel(3,cx+.815*inside.scale.x,0,.05);
      }else{
        setLabel(1,-gap-.65*span,-profile(.65),0);
        setLabel(2,cx+.24*inside.scale.x,ry*.2,.08);
      }
    }
    const radius=Math.max(.003,profile(0)*.957);
    ring.visible=t>.145&&t<.84;
    ring.scale.set(radius*.45,radius,1.24*smooth(t,.145,.23)*Math.min(1,radius*4));
  }
  update(0);return {group,update};
}
