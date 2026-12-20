// Shape examples only. Body dimensions set an illustrative scale; appendages
// are shortened and thickened. No species is diagnosed from its shape alone.
// https://openstax.org/books/microbiology/pages/3-3-unique-characteristics-of-prokaryotic-cells
// https://pmc.ncbi.nlm.nih.gov/articles/PMC7226244/ (flagellar arrangements)
// https://doi.org/10.1002/9781118960608.gbm00993 (Spirillum)
// https://pmc.ncbi.nlm.nih.gov/articles/PMC9025173/ (Synechocystis)
import {kit} from './geometry.js';

export const details={
 rod:{name:'桿菌（大腸菌）',nmPerUnit:400,
   description:'長さを約2 µmとした大腸菌の例です。両端の丸い棒状の菌体を回すと、いろいろな場所から長い鞭毛が伸びています。短い線毛と比べてみましょう。鞭毛と線毛は太く短く示しています。'},
 coccus:{name:'球菌（ブドウ球菌）',nmPerUnit:500,
   description:'ブドウの房のような集まりの、球の一つ一つが細胞です。この例では直径を約1 µmとしました。さまざまな向きに分裂し、分裂した細胞が離れずに残ると、こうした集まりができます。裏側には何個隠れているでしょうか。'},
 spirillum:{name:'らせん菌（スピリルム）',nmPerUnit:2000,
   description:'太いらせん全体が1個の細胞です。長軸の方向から見ると、平面上の波との違いが分かります。両端の細い糸の束は鞭毛です。大型のスピリルムの一例で、鞭毛の本数と長さを省略しています。'},
 vibrio:{name:'ビブリオ',nmPerUnit:450,
   description:'コンマのように曲がった桿菌です。ここでは片方の端から鞭毛が1本伸びる例を示しました。鞭毛は太く短く描いています。大腸菌やスピリルムと、菌体の曲がり方と鞭毛の位置を比べましょう。'},
 cyano:{name:'シアノバクテリア',nmPerUnit:350,
   description:'単細胞で球形のシアノバクテリアの内部です。葉緑体をもたず、細胞質の周辺部にあるチラコイド膜で光エネルギーを変換します。黄褐色の多面体は、二酸化炭素の固定に関わる酵素を含むカルボキシソームです。'},
 bacillus:{name:'芽胞形成細菌（バチルス属）',nmPerUnit:460,
   description:'バチルス属の細菌も桿菌です。ここでは、母細胞の中で芽胞が成熟しつつある時期を示します。厚い層に守られた芽胞は、環境が厳しい時期を乗り切るための休眠状態です。1個の細胞から芽胞が1個でき、数は増えません。'}
};

export function buildDetail(T,id) {
  const group=new T.Group(), labels=[], {ellipsoid,tube,surface,mat}=kit(T);
  group.name='shape-'+id;
  const add=(geo,color,p=[0,0,0])=>{
    const o=new T.Mesh(geo,mat(color,{side:T.FrontSide}));
    o.position.set(...p);group.add(o);return o;
  };
  const label=(name,anchor)=>labels.push({name,anchor});
  const {PI,sin,cos}=Math, tau=PI*2;
  const pts=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
  const ball=(p,r,c,n=18)=>ellipsoid(group,p,typeof r==='number'?[r,r,r]:r,c,{segments:n,side:T.FrontSide});
  const thread=(p,r,c,n,radialSegments=6,closed=false)=>tube(group,p,r,c,{segments:n,radialSegments,closed,side:T.FrontSide});
  function flag(p,d,amp,turns,phase=0,r=.037){
    // An expanding helix around the local axis, continuous with its hook.
    const v=new T.Vector3(...d),a=v.clone().normalize();
    const b=new T.Vector3().crossVectors(a,new T.Vector3(0,0,1)).normalize();
    const c=new T.Vector3().crossVectors(a,b);
    const path=pts(44,t=>{
      const h=turns*t*tau+phase,k=amp*Math.min(1,t*5);
      return new T.Vector3(...p).addScaledVector(v,t).addScaledVector(b,k*cos(h)).addScaledVector(c,k*sin(h)).toArray();
    });
    thread(path,r,'#08797b',54);
    return path[30];
  }
  function chromosome(x,y,width,height){
    const p=pts(96,t=>{
      const a=t*tau;
      return [x+width*(cos(a)+.13*sin(6*a)),y+height*(sin(a)+.35*cos(7*a)),.31*sin(5*a)];
    });
    thread(p.slice(0,-1),.052,'#285dba',128,6,true);
  }
  if(id==='rod'){
    add(new T.CapsuleGeometry(.96,3.08,8,26).rotateZ(PI/2),'#59b9a8');
    const strands=[];
    for(let i=0;i<55;i++){
      const a=i*2.4, y=cos(a),z=sin(a), len=.28+.23*(.5+.5*cos(5.1*i));
      const x=(i/54-.5)*3.04;
      const line=[ [x,.91*y,.91*z], [x+.08*cos(i),(.95+len*.72)*y,(.95+len*.72)*z], [x+.07*cos(i+1),(.96+len)*y,(.96+len)*z] ];
      thread(line,.019,'#9d813c',4,5);strands.push(line[2]);
    }
    const tip=flag([-1.1,.94,.08],[-2.75,1.25,.35],.26,1.75);
    flag([-2.41,.25,-.05],[-2.52,-.82,-.5],.25,1.62,1.2);
    flag([-.72,-.87,-.32],[-2.7,-1.24,-.52],.31,1.95,.5);
    flag([1.32,.9,-.2],[2.68,.92,-.48],.3,1.95,1);
    flag([2.41,-.12,.18],[2.54,-1.18,.51],.32,1.7,.2);
    flag([.98,-.91,.12],[2.31,-1.2,.98],.27,1.8,.6);
    label('周囲の鞭毛',tip);label('線毛',strands[38]);label('菌体',[-.84,0,.96]);
  }else if(id==='coccus'){
    // Short, irregular sections of close-packed spheres. Each sphere is one cell.
    const a=1.4,positions=[
      [-2,0,0],[-1,1,0],[-1,-1,0],[0,0,0],[0,2,0],[1,1,0],[1,-1,0],[2,0,0],
      [0,-1,1],[1,0,1],[-1,0,1],[0,1,1],[0,1,-1],[-1,0,-1],[1,0,-1],[0,-1,-1],[-2,1,-1]
    ];
    const turn=new T.Euler(.24,-.39,-.25);
    const spheres=positions.map((p,i)=>{
      const point=new T.Vector3(...p).multiplyScalar(a).applyEuler(turn).toArray();
      const o=ball(point,1,['#daa16a','#f0b974','#d89b5b','#edab53'][i%4],22);
      o.name='coccus-'+(i+1);
      return point;
    });
    label('1個の細胞',spheres[9]);label('球菌の集まり',spheres[1]);
  }else if(id==='spirillum'){
    const helix=pts(96,t=>{const u=(t-.5)*tau*2.22;return [8*t-4,1.05*sin(u),1.05*cos(u)]});
    thread(helix,.42,'#59b9a8',144,16);
    for(const s of [-1,1]){
      const p=s<0?helix[0]:helix[96];
      ball(p,.42,'#59b9a8');
      for(let i=0;i<6;i++){
        const a=i*tau/6;
        const q=[p[0]+s*.13,p[1]+s*.24+.135*sin(a),p[2]+.14*cos(a)-.18];
        const tip=flag(q,[s*(2.25+.18*sin(a)),s*.88+.44*sin(a),-.26+.41*cos(a)],.4,1.02,a*.14,.029);
        if(i===0&&s>0)label('鞭毛の束',tip);
      }
    }
    label('らせん状の菌体',helix[15]);
  }else if(id==='vibrio'){
    const bend=pts(40,t=>{const a=(t-.5)*1.85;return [-1.62+2.4*sin(a),2.4*cos(a)-1.03,0]});
    thread(bend,.72,'#59b9a8',52,24);
    for(const p of [bend[0],bend[40]])ball(p,.72,'#59b9a8',26);
    const tip=flag([.71,-.025,0],[3.86,-1.24,.31],.39,2.06,.8,.051);
    label('湾曲した菌体',bend[17]);label('片端の鞭毛',tip);
  }else if(id==='cyano'){
    const shell=(radius,color,arc=tau,rotation=0,indent=0)=>{
      const f=(u,v)=>{
        const a=arc*u+rotation,b=PI/2*v,r=radius-indent*(1-cos(3*a))*sin(b)**2;
        return [r*cos(a)*cos(b),r*sin(a)*cos(b),-r*sin(b)];
      };
      surface(group,f,48,12,color);
      thread(pts(56,t=>f(t,0)),.047,color,56);
    };
    shell(2.94,'#278f83');shell(2.82,'#d8ad5f');shell(2.7,'#45949b');
    // Open arcs are separate thylakoid stacks, not a series of sealed spheres.
    for(let i=0;i<4;i++){
      const radius=2.43-.205*i;
      for(const [a,b] of [[.27,2.62],[3.03,4.34],[4.55,6.36]]){
        const path=(u,v)=>{
          const theta=a+(b-a)*u,lat=1.02*v+.08*sin(PI*u);
          const r=radius-.09*sin(theta*4+v);
          return [r*cos(theta)*cos(lat),r*sin(theta)*cos(lat),-r*sin(lat)];
        };
        surface(group,path,25,9,i%2?'#41996c':'#67b652');
        thread(pts(25,u=>path(u,0)),.054,i%2?'#267854':'#438d3c',30);
      }
    }
    chromosome(-.1,.1,1.1,.59);
    for(const [x,y,z] of [[.8,-.72,.44],[-.17,-.95,.22],[-1.18,.67,.36],[.53,1,.33],[.07,-.16,.5]]){
      add(new T.IcosahedronGeometry(.24,0),'#e4a434',[x,y,z]);
    }
    label('チラコイド膜',[-2.04,-.15,0]);label('カルボキシソーム',[.8,-.72,.44]);
    label('DNA',[-.84,.32,.24]);label('細胞表層',[2.47,1.42,0]);
  }else if(id==='bacillus'){
    // Open a longitudinal half capsule through the mother cell.
    const len=2.3;
    for(const [r,color] of [[1.08,'#9971be'],[.96,'#ce9477'],[.88,'#f3ded0']]){
      const shape=(u,v)=>{
        const a=u*PI,x=(2*v-1)*(len+r);
        const y=Math.sqrt(Math.max(0,r*r-Math.max(0,Math.abs(x)-len)**2));
        return [x,y*cos(a),-y*sin(a)];
      };
      surface(group,shape,22,68,color);
      const ring=pts(100,t=>{const a=t*tau;return [len*Math.sign(cos(a))+r*cos(a),r*sin(a),0]});
      thread(ring.slice(0,-1),.049,color,132,7,true);
    }
    chromosome(-1.13,0,1.31,.46);
    for(let j=0;j<18;j++)ball([-2.37+.15*j,.6*cos(j*2.3),-.36],.07,'#9c76ae',9);
    for(const [r,color] of [[.77,'#b87531'],[.63,'#f3b744'],[.49,'#fff0bf']]){
      const shell=(u,v)=>{
        const a=tau*u,b=PI/2*v;
        return [1.57+1.45*r*cos(b)*cos(a),r*cos(b)*sin(a),-r*sin(b)];
      };
      surface(group,shell,32,12,color);
      thread(pts(40,t=>shell(t,0)),.074,color,50);
    }
    chromosome(1.57,0,.51,.19);
    label('母細胞',[-2.4,.95,0]);label('芽胞',[1.85,.7,.05]);label('芽胞内のDNA',[1.51,-.17,.1]);
  }else throw new RangeError('Unknown microbial shape: '+id);
  group.userData.labels=labels;
  return {group,labels};
}
