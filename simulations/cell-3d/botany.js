// Illustrated sections. Length scales are illustrative, with wall thickness,
// cytoplasmic inclusions and the number of plastids simplified for clarity.
import {kit} from './geometry.js';

export const details={
  palisade:{
    name:'柵状組織', nmPerUnit:9000,
    description:'葉の表側の表皮のすぐ内側に、細長い細胞が並ぶ例です。青い液胞の周りの細胞質に、多くの葉緑体が見えます。細胞の中央と縁では、葉緑体の分布にどんな違いがありますか。',
    source:'https://pmc.ncbi.nlm.nih.gov/articles/PMC4765543/'
  },
  onion:{
    name:'タマネギの鱗葉表皮', nmPerUnit:40000,
    description:'白い鱗葉の内側から薄皮をはがすと、細長い細胞が一層に並んでいます。通常、緑色の葉緑体は見られません。大きな液胞の周りで核を探し、柵状組織との共通点を挙げてみましょう。',
    source:'https://www.jstage.jst.go.jp/article/ajbe/12/0/12_11/_pdf'
  },
  rootHair:{
    name:'根毛', nmPerUnit:16000,
    description:'土の中で根の表皮細胞の一部が細く伸びると、水や無機塩類を吸収する表面積が増えます。通常は葉緑体をもちません。伸びている根毛の先端から付け根まで、途中に細胞を仕切る壁があるかたどりましょう。',
    source:'https://pmc.ncbi.nlm.nih.gov/articles/PMC4075452/'
  },
  guard:{
    name:'孔辺細胞', nmPerUnit:3800,
    description:'葉の表面から見た、腎臓形の孔辺細胞の例です。緑色の葉緑体をもちます。孔辺細胞が吸水して膨圧が高まると、2個の細胞が外側に曲がり、間のすき間が広がります。気孔を通る気体の道を探しましょう。',
    source:'https://pmc.ncbi.nlm.nih.gov/articles/PMC3711358/'
  }
};

export function buildDetail(T,id){
  const group=new T.Group(),labels=[],k=kit(T), PI=Math.PI;
  group.name='botany-'+id;group.userData.labels=labels;
  const label=(name,anchor)=>labels.push({name,anchor});
  const wall='#84a454',cytoplasm='#f4edc5',sap='#88cce2';
  const film={specular:0x243530,shininess:22};
  const curve=(fn,nu,nv,c,options=film)=>k.surface(group,fn,nu,nv,c,options);
  const mix=(a,b,t)=>a+(b-a)*t;
  // Every transverse sample has a position, two opposite boundaries, and
  // a depth. Join the profiles with curved walls and a distinct cut rim.
  function cell(profile,map,n=40){
    const pt=(u,a,layer)=>{
      const [x,lo,hi,d]=profile(u,layer);
      const center=(lo+hi)/2, radius=(hi-lo)/2;
      return map(x,center+radius*Math.cos(a), layer===1.25?0:-d*Math.sin(a));
    };
    curve((u,v)=>pt(u,v*PI,0),n,14,wall);
    for(const a of [0,PI]){
      curve((u,v)=>pt(u,a,v),n,2,'#b0c87c');
      curve((u,v)=>pt(u,a,1+v*.25),n,1,'#648a57');
      // A fitted rim avoids coplanar faces at the vacuole edge.
      curve((u,v)=>{
        const rim=pt(u,a,1.25),inside=pt(u,a,2);
        return rim.map((c,i)=>mix(c,inside[i],v));
      },n,3,cytoplasm);
    }
    // The blue vacuole is a separate, continuous convex surface.
    curve((u,v)=>pt(u,-PI*v,2),n,14,sap,{shininess:26,specular:0x274753});
  }
  // Reuse each colour and level of detail in one draw call, including on
  // screens that use the canvas renderer instead of WebGL.
  const batches=new Map();
  function oval(color,position,size,angle=0,quality=12){
    const name=color+'-'+quality;
    if(!batches.has(name))batches.set(name,{color,quality,items:[]});
    const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),angle);
    batches.get(name).items.push(new T.Matrix4().compose(new T.Vector3(...position),q,new T.Vector3(...size)));
  }
  function nucleus([x,y,z],r){
    oval('#9865be',[x,y,z],[1.13*r,r,.84*r],.2,22);
    oval('#703494',[x+.19*r,y+.14*r,z+.70*r],[.34*r,.31*r,.21*r],0,14);
  }
  function plastid([x,y,z],r,a){
    oval('#357d42',[x,y,z],[r,.56*r,.53*r],a,14);
    oval('#7fbc54',[x,y,z+r*.16],[.89*r,.47*r,.42*r],a,14);
    for(const i of [-1,0,1]){
      const h=r*.45*i;
      oval('#378e46',[x+h*Math.cos(a),y+h*Math.sin(a),z+r*(i ? .48 : .55)],[r*.117,r*.32,r*.06],a,8);
    }
  }
  const mitochondrion=(p,r,a)=>oval('#e79043',p,[r,.43*r,.42*r],a,10);
  const tip=(x,p=8)=>Math.abs(x)>=1-1e-10?0:Math.sqrt(1-Math.pow(Math.abs(x),p));
  const local=(x,y,z)=>[x,y,z];

  if(id==='palisade'){
    // The top ends of three neighbouring cells lie towards the upper epidermis.
    for(const i of [-1,0,1]){
      const h=[2.68,2.91,2.77][i+1],x0=i*2.12,y0=2.88-h;
      const map=(x,y,z)=>[x0+y+i*(2.88-x)*.026,x+y0,z-.08*Math.abs(i)];
      const profile=(u,l)=>{
        const v=-Math.cos(PI*u),cap=tip(v),vac=l===2;
        const x=v*(h-(vac?.55:.098*l));
        const w=(.967+.082*v-(vac?.365:.084*l))*cap;
        return [x,-w,w,cap*(vac?.34:.94)];
      };
      cell(profile,map);
      const side=i===1?1:-1;
      nucleus(map(-h+.439,.16*side,.14),.241);
      for(const s of [-1,1]){
        for(let j=0;j<6;j++){
          const x=(j-2.5)*(h-.704)/2.5+.063*Math.sin(j*2+i+s);
          const w=(.712+.08*x/h)*tip(x/h);
          plastid(map(x,s*w,.082),.28+.033*Math.cos(j+2*i),PI/2+.21*Math.sin(i+2*j+s));
        }
        plastid(map(h-.435,s*.353,.081),.269,-s*.14);
        mitochondrion(map(-h+.91,s*.563,.039),.093,.68*s);
        mitochondrion(map(h-.691,s*.453,.039),.102,.51*s);
      }
    }
    label('葉緑体',[-1.42,1.37,.14]);label('液胞',[.2,.43,.28]);
    label('核',[-.16,-2.5,.26]);label('細胞壁',[3.18,1.06,.01]);
  }else if(id==='onion'){
    // Stagger adjacent cells along a one-cell-thick epidermal sheet.
    for(const [row,shift,h,nx,s] of [[1,-.64,3.85,.54,1],[0,.21,3.95,-1.36,-1],[-1,-.38,3.66,1.54,1]]){
      const map=(x,y,z)=>[x+shift,y+row*1.63+.034*Math.sin((x+shift)*1.1),z];
      const profile=(u,l)=>{
        const v=-Math.cos(PI*u),cap=tip(v,20),vac=l===2;
        const x=v*(h-(vac?.26:.09*l)),w=cap*(.813-(vac?.22:.081*l));
        const dent=vac?.216*cap*Math.exp(-(((x-nx)/.42)**2)):0;
        return [x,-w+(s===-1?dent:0),w-(s===1?dent:0),cap*(vac?.226:.618)];
      };
      cell(profile,map,60);
      nucleus(map(nx,s*.526,.071),.164);
      for(let i=0;i<7;i++) {
        const x=i-3,sgn=(i+row)%2?-1:1;
        if(Math.abs(x-nx)>.36||s!==sgn)mitochondrion(map(x,sgn*.651,.024),.079,.16*Math.cos(i));
      }
    }
    label('細胞壁',[-2.79,.81,0]);label('液胞',[1.46,.21,.2]);label('核',[-1.15,-.55,.18]);
  }else if(id==='rootHair'){
    // One profile extends continuously from the body into the tube. No
    // transverse partition joins them. The nucleus follows the growing tip.
    const hair=x=>.63+.18*Math.sin(.91*x)+.04*x;
    const profile=(u,l)=>{
      const vac=l===2, inset=vac?.151:.054*l;
      const lx=-4.56+inset,rx=-2.76-inset, end=4.61-inset;
      let x,mid,rad,d;
      if(u<.5){
        const a=2*u,v=-Math.cos(PI*a);
        x=mix(lx,rx,(v+1)*.5);
        const s=tip(v,12),f=v<0?1:s;
        mid=(1-f)*hair(x);
        rad=(2.61-inset)*s+(.354-inset)*(1-f);
        d=(.83-inset)*tip(v,4)+(.354-inset)*(1-f);
      }else{
        // Stop the vacuole behind the nucleus. For the remaining
        // samples its profile collapses to the centreline of the hair.
        if(u<.8)x=mix(rx,2,Math.sin(PI*(u-.5)/.6));
        else x=mix(2,end,Math.sin(PI*(u-.8)/.4));
        const cap=.354-inset;
        const tipX=vac?2:end;
        mid=hair(x);rad=cap*tip(Math.max(0,(x-tipX+cap)/cap),2);d=rad;
      }
      return [x,mid-rad,mid+rad,vac?d*.47:d];
    };
    cell(profile,local,100);
    nucleus([2.45,hair(2.45),.07],.215);
    for(const x of [2.95,3.12,3.48,3.76]){
      mitochondrion([x,hair(x)+.141*Math.cos(12*x),.037],.106,-.15);
    }
    for(let i=0;i<17;i++){
      const x=3.98+.027*i,y=hair(x)+.188*Math.sin(i*2.4)*(1-i/31);
      oval('#e6b24d',[x,y,.039+Math.cos(i)*.005],[.043,.043,.043],0,8);
    }
    label('液胞',[-3.65,-.98,.23]);label('根毛',[.88,hair(.88)+.33,.02]);
    label('核',[2.45,hair(2.45),.16]);label('伸びる先端',[4.55,hair(4.55),.02]);
  }else if(id==='guard'){
    for(const s of [-1,1]){
      const map=(x,y,z)=>[s*x,s*y,z];
      const profile=(u,l)=>{
        const v=-Math.cos(PI*u),vac=l===2;
        const x=v*(3.55-(vac?.6:l*.11)),cap=tip(v,2);
        const pore=.745*Math.max(0,1-(x/2.19)**2)**.82;
        // More wall on the pore-facing side than on the convex side.
        if(vac){
          const mid=(pore+2.52*tip(x/3.55,2))*.5+.11;
          const r=.47*tip(v,6);
          const dent=.29*tip(v,18)*Math.exp(-(((x+2.33)/.495)**2));
          return [x,mid-r+dent,mid+r,r*.7];
        }
        const lo=pore+l*.211*cap,hi=(2.52-l*.093)*cap;
        return [x,lo,hi,(hi-lo)*.428];
      };
      cell(profile,map,72);
      nucleus(map(-2.33,.611,.183),.321);
      for(const [x,y,r,a] of [[-2.73,1.241,.246,.6],[-1.46,2.011,.32,.28],[-.49,1.116,.268,.1],[.32,2.248,.27,-.05],[1.29,.981,.292,-.29],[1.97,1.801,.313,-.48],[2.52,.451,.286,-.25]]){
        plastid(map(x,y,.106),r,a);
      }
      for(const [x,y,a] of [[-1.49,.91,.32],[-.59,2.17,.23],[.569,1.11,-.1],[2.11,.45,-.84]]){
        mitochondrion(map(x,y,.039),.134,a);
      }
    }
    label('葉緑体',[-1.46,2.03,.28]);label('核',[-2.33,.611,.21]);label('気孔の開口部',[0,0,0]);
    label('液胞',[.65,-1.65,.22]);label('孔辺細胞',[2.9,-.97,.006]);
  }
  for(const {color,quality,items} of batches.values()){
    const geo=new T.SphereGeometry(1,quality,Math.ceil(quality*.62));
    const mesh=new T.InstancedMesh(geo,k.mat(color,{shininess:36,specular:0x263232}),items.length);
    items.forEach((matrix,index)=>mesh.setMatrixAt(index,matrix));group.add(mesh);
  }
  return {group,labels};
}
