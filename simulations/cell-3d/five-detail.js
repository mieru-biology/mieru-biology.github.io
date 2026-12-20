// Educational close-ups. The tessellation, molecule counts and relative
// dimensions are schematic. The separate phospholipid lesson is entirely 2D.
import {kit} from './geometry.js';

export const details={
  yeastWall:{
    name:'細胞壁の網目',
    description:'出芽酵母の細胞壁は、外側にマンノタンパク質が多く、内側では主にβ-1,3-グルカンが網目をつくります。β-1,6-グルカンは網目とタンパク質などをつなぎます。キチンはとくに隔壁や出芽痕に多く含まれます。',
    source:'https://pmc.ncbi.nlm.nih.gov/articles/PMC7730094/'
  },
  yeastGolgi:{
    name:'分散したゴルジ体',
    description:'出芽酵母では、扁平な膜の袋（シス槽）が細胞質内に散らばっています。色の違いは成熟段階の違いを示します。個々の袋は時間とともに性質が変わり、タンパク質の加工や仕分けを担います。',
    source:'https://pmc.ncbi.nlm.nih.gov/articles/PMC2788027/'
  },
  archLayer:{
    name:'S層の六量体',
    description:'好塩性古細菌 H. volcanii の表面の一部です。糖タンパク質が6個集まった六量体を基本に、隣の六量体と接して格子をつくります。濃い紫色で1組を強調しました。曲面では五量体が加わる場所もあります。',
    source:'https://pmc.ncbi.nlm.nih.gov/articles/PMC8640222/'
  },
  archDNA:{
    name:'核様体と染色体DNA',
    description:'H. volcanii は主染色体を複数コピーもちます。主染色体の例を色分けしました。DNAは折りたたまれており、周囲に核膜はありません。糸の太さや本数、配置は模式的に示しています。',
    source:'https://pmc.ncbi.nlm.nih.gov/articles/PMC12186497/'
  },
  r70arch:{
    name:'古細菌の70Sリボソーム',nmPerUnit:5,
    description:'大きい50Sと小さい30Sのサブユニットからなります。小サブユニットはmRNAの読み取り、大サブユニットはペプチド結合の形成に関わります。Sは沈降係数の単位で、数値は単純に足せません。',
    source:'https://pmc.ncbi.nlm.nih.gov/articles/PMC3608112/'
  },
  r80:{
    name:'酵母の80Sリボソーム',nmPerUnit:5.6,
    description:'出芽酵母の細胞質のリボソームです。大きい60Sと小さい40Sのサブユニットが組み合わさって翻訳を行います。Sは沈降係数の単位で、数値は単純に足せません。',
    source:'https://pmc.ncbi.nlm.nih.gov/articles/PMC3608112/'
  }
};

const tau=Math.PI*2,{cos,sin}=Math;
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));

export function buildDetail(T,id){
  const K=kit(T),group=new T.Group(),labels=[];
  group.name='detail-'+id;
  const mark=(name,...anchor)=>labels.push({name,anchor});
  const bead=(p,r,c)=>K.ellipsoid(group,p,Array.isArray(r)?r:[r,r,r],c,{segments:10});
  const chain=(points,r,c,n=20)=>K.tube(group,points,r,c,{segments:n,radialSegments:7});
  if(id==='yeastWall'){
    // Cross-section of a patch. Positive y points out of the cell.
    for(let j=0;j<6;j++){
      const z=j%2?.42:-.47,y=-1.42+.36*j;
      chain(seq(23,i=>[-3.2+i*.29,y+.17*sin(i*.90+j),z+.25*cos(i*1.45+j)]),.088,'#c28131',45);
    }
    for(let i=0;i<11;i++){
      const x=-2.9+.58*i,z=.38*sin(i*2.4);
      chain(seq(12,j=>[x+.17*sin(1.05*j+i),-1.58+j*.21,z+.51*cos(.83*j)]),.065,'#db9e49');
      if(i%2===0){
        chain([[x-.30,-.34,z],[x-.28,.23,z-.10],[x,.47,z],[x,.79,z]],.076,'#b95737');
        bead([x,1,z],[.23,.39,.22],'#8461a4');
        for(const d of [-1,1]){
          const path=seq(4,k=>[x+d*(.08+.094*k),1.25+.20*k+.04*cos(i),z+.085*sin(k+i)]);
          chain(path,.034,'#8554a6',10);
          for(const p of path)bead(p,.093,'#bd91ce');
        }
      }
    }
    for(const k of [-1,0,1]){
      chain(seq(17,j=>[-3.12+j*.39,-1.64+.105*k+.08*cos(.75*j),.39+.27*k+.14*sin(j*.8)]),.059,'#2c9490',30);
    }
    mark('マンノタンパク質',-1.74,1.3,.18);
    mark('β-1,3-グルカン',-2.1,-.76,.44);
    mark('β-1,6-グルカン',1.65,.50,-.06);
    mark('キチン',2.2,-1.65,.40);
  }else if(id==='yeastGolgi'){
    // Independent curved, closed cisternae with peripheral transport vesicles.
    const locations=[[-2.12,1.07,.38,.27],[-1.15,-1.08,-.58,-.28],[.51,1.01,-.62,-.42],[2.12,-.60,.55,.44]];
    for(let i=0;i<locations.length;i++){
      const [x,y,z,r]=locations[i],g=K.part(group,'cisterna-'+i,[x,y,z]);
      g.rotation.set(.39+.11*i,-.20+.18*i,r);
      const color=['#4798a6','#587fba','#bc74a2','#c15b83'][i];
      K.surface(g,(u,v)=>{
        const theta=tau*u,b=Math.PI*v,rad=sin(b)*(1+.08*cos(theta*5+i)+.07*sin(theta*3));
        const ax=rad*cos(theta),az=rad*sin(theta);
        return [1.08*ax,.168*cos(b)+.25*ax*ax+.09*sin(3*az+ax),.84*az];
      },38,22,color);
      for(const d of [-1,1]){
        K.ellipsoid(g,[.92*d,.57,.14],[.14,.14,.14],color,{segments:12});
        K.ellipsoid(g,[1.24*d,.22,-.17],[.095,.095,.095],color,{segments:12});
      }
    }
    mark('初期のシス槽',-2.12,1.07,.38);
    mark('後期のシス槽',2.12,-.60,.55);
    mark('輸送小胞',-.82,.95,.52);
  }else if(id==='archLayer'){
    // Triangular lattice of hexamers with a gently curved upper surface.
    const h=(x,y)=>-.060*x*x-.036*y*y;
    const step=1.32;
    for(let row=-2;row<=2;row++)for(let col=-2;col<=2;col++){
      const cx=step*(col+.5*(Math.abs(row)%2)),cy=row*.8660254*step;
      if(Math.abs(cx)>3||Math.abs(cx)+Math.abs(cy)>4.9)continue;
      const focus=!row&&!col;
      for(let k=0;k<6;k++){
        const a=k*tau/6,x=cx+.405*cos(a),y=cy+.405*sin(a),z=h(x,y);
        const body=bead([x,y,z],[.292,.184,.152],focus?'#77439d':(k%2?'#be91c7':'#b685b8'));
        body.rotation.z=a;
        bead([x+.047*sin(a),y-.047*cos(a),z+.145],.073,focus?'#f5ac53':'#f1cc8c');
        // Lower face of the sheet – membrane-proximal domains only.
        bead([x+.08*cos(a),y+.08*sin(a),z-.146],[.085,.085,.155],focus?'#67418a':'#95699f');
      }
    }
    mark('六量体',-.37,.03,.04);
    mark('六量体中央の孔',1.32,0,h(1.32,0));
    mark('糖鎖の位置',-1.78,1.49,-.11);
  }else if(id==='archDNA'){
    const colors=['#547ab3','#8d68b7','#2f989f','#af699a'];
    for(let i=0;i<4;i++){
      const phase=i*1.37,cx=i%2?1.28:-1.28,cy=i<2?.69:-.69;
      const path=seq(150,j=>{
        const a=tau*j/150,r=.94+.28*cos(7*a+phase);
        return [cx+1.26*r*cos(2*a+phase),cy+.70*r*sin(3*a+phase),.52*sin(5*a+.44*i)+.29*(i-1.5)];
      });
      K.tube(group,path,.05,colors[i],{closed:true,segments:175,radialSegments:7});
      if(!i)mark('主染色体の1コピー',...path[22]);
      if(i===3)mark('別のコピー',...path[8]);
    }
  }else if(id==='r80'||id==='r70arch'){
    const yeast=id==='r80',large=yeast?'#9271b9':'#427eae',small=yeast?'#dc9554':'#d2a446';
    // Two contoured bodies. The projected mRNA lies in the intersubunit cleft.
    const body=(y,rx,ry,rz,color,phase)=>{
      K.surface(group,(u,v)=>{
        const a=tau*u,b=Math.PI*v,s=sin(b),x=cos(a)*s,z=sin(a)*s;
        const radius=1+.072*cos(a*4+phase)*s+.046*sin(b*6+3*a)*s+.024*cos(a*8+b*3)*s;
        return [x*rx*radius,y+ry*cos(b)*radius+.16*x*x+.08*sin(3*x+phase),z*rz*radius];
      },52,35,color);
    };
    body(.89,2.18,1.29,1.59,large,.2);
    body(-1.15,1.80,.87,1.18,small,2.1);
    const channel=seq(27,i=>[-3.2+.245*i,-.28+.12*cos(i*.31),.58+.58*sin(i*.155)]);
    chain(channel,.071,'#25866a',44);
    for(let i=0;i<27;i++)bead(channel[i],.086,i%3?'#47986d':'#275e50');
    mark(yeast?'60S 大サブユニット':'50S 大サブユニット',-.94,1.28,1.23);
    mark(yeast?'40S 小サブユニット':'30S 小サブユニット',.57,-1.27,.94);
    mark('mRNA',...channel[3]);
  }else throw new RangeError('Unknown cell detail: '+id);
  return {group,labels};
}
