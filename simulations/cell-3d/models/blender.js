import {decode} from './decode.js?v=2';
import * as anatomy from './anatomy.js?v=1';

// Use the same view-space lights and baked occlusion as in the Blender study.
// The main renderer draws these materials directly to its sRGB canvas.
export function lighting(shader){
  shader.uniforms.fade=this.userData.fade;
  shader.vertexShader=`
    attribute float ambient;
    varying float occlusion;
    varying vec3 direction;
    void main(){
      direction=normalMatrix*normal;
      occlusion=1.-ambient;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`;
  shader.fragmentShader=`
    uniform vec3 diffuse;
    uniform float opacity,fade;
    varying vec3 direction;
    varying float occlusion;
    void main(){
      vec3 N=normalize(direction);
      if(N.z<0.)N=-N;
      vec3 L=normalize(vec3(-.58,.78,1.02));
      vec3 S=normalize(vec3(.76,.25,.65));
      vec3 V=vec3(0.,0.,1.);
      float light=.768+.315*max(0.,dot(N,L))+.047*dot(N,S)+.036*N.y;
      float ao=1.-(.50*occlusion+.185*occlusion*occlusion);
      float spec=.115*pow(max(0.,dot(N,normalize(L+V))),34.)+.05*pow(max(0.,dot(N,normalize(S+V))),21.);
      float rim=.14*pow(max(0.,1.-N.z),2.2);
      vec3 base=mix(12.92*diffuse,1.055*pow(diffuse,vec3(1./2.4))-.055,step(vec3(.0031308),diffuse));
      vec3 col=base*light*ao+vec3(spec*ao*ao)+rim*vec3(.96,.962,1.)*ao;
      col+=base*vec3(.045,.01,.0)*occlusion;
      gl_FragColor=vec4(mix(col,vec3(.981,.989,.985),fade),opacity);
    }`;
}

function idFor(k,plant){
  if(/^(prot|cap|mpatch|patch)/.test(k))return 'mp';
  if(k.startsWith('rib'))return 'rib';
  if(k.startsWith('pore'))return 'pore';
  return ({cell:'mem',skin:'mem',full:plant?'wall':'mem',sample:'pd',young:'vac',
    cytoY:'cyto',plasm:'nuc',ves:'gol',mt:'micro',if:'inter',act:'actin'})[k]||k.replace(/\d+$/,'');
}

function layerFor(id,k,c){
  if(id==='mem'||/^prot|^cap/.test(k))return 'shell';
  if(id==='nuc'&&c==='9469c8')return 'nucOuter';
  if(id==='mito'&&['e65822','ff7634'].includes(c))return 'mitoOuter';
  if(id==='chl'&&['379d59','52bd63'].includes(c))return 'chlOuter';
  if(id==='chl'&&c==='85c946')return 'chlInner';
  if(id==='vac')return ['45b1cd','85dbec','4dbdd9'].includes(c)?'tonoplast':'sap';
  if(id==='pd'&&k!=='sample')return 'wall';
  return id;
}

// Keep one labelled granum and one individual thylakoid independently selectable.
function ranges(k,c,n){
  if(k!=='chl0'||!['51b843','2d9d4a'].includes(c))return [[0,n]];
  const tail=c==='51b843'?n-420:n;
  return [[0,840,'グラナ'],[840,tail],[tail,n,'チラコイド']].filter(([a,b])=>b>a);
}

function visible(u,mode,wall,young){
  const {art:k,partId:id}=u;
  if(u.isolatedOnly)return false;
  if(u.envelope)return mode!=='cut'&&k===(u.plant&&!wall?'skin':'full');
  if(mode==='outer')return id==='mp'&&(!u.plant||!wall);
  if(mode==='clear'&&['cell','wall','cyto','cytoY'].includes(k))return false;
  if(mode==='cut'&&k.startsWith('cap'))return false;
  if(k==='cytoY')return young;
  if(k==='cyto'&&u.tint==='e6efb5')return !young;
  if(id==='vac')return k===(young?'young':'vac');
  return true;
}

export async function loadBlender(key){
  const {meshes,positions,normals,ao,indices}=await decode(key);
  const plant=key==='plant';
  const catalog=anatomy[key];
  // Match the physical scale in study.js to the long axis of the closed shell.
  const [,,start,count]=meshes.find(([k])=>k==='full');
  let min=Infinity,max=-Infinity;
  for(let j=start*3;j<(start+count)*3;j+=3){
    min=Math.min(min,positions[j]);max=Math.max(max,positions[j]);
  }
  const unit=(plant?10.1:10)/(max-min);
  for(let i=0;i<positions.length;i++)positions[i]*=unit;
  const scaled=a=>a.map(x=>x*unit);
  const links={pore:'nuc/pore',chrom:'nuc/chromatin',nucleolus:'nuc/core',micro:plant?null:'cent/mt',
    cyto:null,actin:null,inter:null,perox:null,mp:'mem'};
  const parts=catalog.parts.map(p=>({...p,anchor:scaled(p.anchor),detailKey:links[p.id],noDetail:links[p.id]===null}));
  const pieces=new Map(parts.map(p=>[p.id,new Set(p.pieces)]));
  const details={};
  for(const [id,entries] of Object.entries(catalog.details)){
    details[id]=entries.map(([name,a,side,hue,colors])=>({name,anchor:scaled(a),side,hue,colors}));
  }
  const angles={link:[.14,.43],cent:[.76,.06],pore:[.66,.61],rib:[.27,.12],
    mp:plant?[.94,.235]:[.15,.095],mito:[.24,-.14],lys:[.185,-.055],perox:[.185,-.055],
    gol:[.433,-.13],chrom:[.19,-.18],nuc:[.19,-.18],chl:[.265,.075],pd:[.44,.16],
    wall:[.49,.22],vac:[.32,.07],mem:plant?[.49,.22]:[.337,.09]};
  function includes(u,selected,linked,young){
    if(linked)return ['nuc','pore','nucleolus','chrom','rer','ser'].includes(u.partId)||u.attached;
    if(selected==='vac'&&young)return u.art==='young';
    if(selected==='cyto'&&young&&u.partId==='cyto')return u.tint!=='e6efb5'||u.art==='cytoY';
    return !!pieces.get(selected)?.has(u.art);
  }
  return T=>{
    const group=new T.Group();
    group.userData.blender=true;
    for(const [k,c,a,n,t,l] of meshes){
      const id=idFor(k,plant);
      const attributes={
        position:new T.BufferAttribute(positions.subarray(3*a,3*(a+n)),3),
        normal:new T.BufferAttribute(normals.subarray(3*a,3*(a+n)),3),
        ambient:new T.BufferAttribute(ao.subarray(a,a+n),1)
      };
      for(const [first,last,feature] of ranges(k,c,l)){
        const geo=new T.BufferGeometry();
        for(const [name,attr] of Object.entries(attributes))geo.setAttribute(name,attr);
        geo.setIndex(new T.BufferAttribute(indices.subarray(3*(t+first),3*(t+last)),1));
        const mat=new T.MeshBasicMaterial({color:'#'+c,side:T.DoubleSide});
        mat.onBeforeCompile=lighting;
        const o=new T.Mesh(geo,mat);
        o.name=k+'-'+c;
        o.userData={art:k,tint:c,plant,partId:id,feature,layer:layerFor(id,k,c),
          isolatedOnly:k.endsWith('Hi')||k==='sample'||k==='mpatch',
          attached:k==='rib',envelope:k==='full'||k==='skin',visible};
        group.add(o);
      }
    }
    return {group,parts,blender:true,details,includes,angles,initial:plant?[.31,.115]:[.337,.09]};
  };
}
