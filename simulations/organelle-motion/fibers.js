"use strict";
/* Static molecular views of the cytoskeleton. X is the fibre axis.
   Coordinates in the comparison represent nm. The globular proteins are
   schematic subunits, not atomic surface reconstructions. */
window.makeFiberStructure=function(root,api,{T,V,group,material,mesh,balls,tau,sin,cos}){
  const aqua=0x64d9c8,blue=0x00849a,red=0xda294e,coral=0xff857b;
  // A shallow cleft distinguishes each protein from a spherical marker.
  // Its orientation follows the local frame of its filament.
  function proteins(g,count,actin,compact){
    const geo=new T.SphereGeometry(1,compact?14:24,compact?10:18),p=geo.attributes.position;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      if(actin){
        const f=1-.21*Math.exp(-((x+.18+.29*z)**2)*21)*(.65+.35*y);
        p.setXYZ(i,2.85*x+.17*y,2.07*y*f+.12*sin(4*x),2.13*z*f+.17*x)
      }else{
        const f=1+.16*x*x-.1*Math.exp(-((x-.23-.32*z)**2)*16)*(.55+.45*y);
        p.setXYZ(i,2.15*x+.09*z,2.61*y*f+.08*x,2.62*z*f+.11*x)
      }
    }
    geo.computeVertexNormals();
    const mat=material(0xffffff);
    if(!actin&&count>8){
      // On the inside wall, soften the incident light to show the lumen.
      const shades=[];
      for(let i=0;i<p.count;i++){
        const shade=.21+.79*T.MathUtils.smoothstep(p.getY(i),-2.15,-.35);
        shades.push(shade,shade,shade)
      }
      geo.setAttribute('color',new T.Float32BufferAttribute(shades,3));
      mat.vertexColors=true
    }
    const b=new T.InstancedMesh(geo,mat,count),pose=new T.Object3D(),color=new T.Color();
    b.frustumCulled=false;g.add(b);
    let n=0;
    return (c,x,y,z,a)=>{
      pose.position.set(x,y,z);pose.rotation.x=a;pose.updateMatrix();
      b.setMatrixAt(n,pose.matrix);b.setColorAt(n++,color.set(c));
    }
  }
  // Fit the projected length and width, including during a drag from an
  // end view. The same camera remains usable at every intermediate angle.
  function frame(o,length,diameter){
    const dir=V(1,0,0).applyQuaternion(o.rotation);
    const span=t=>length*Math.abs(t)+diameter*Math.sqrt(Math.max(0,1-t*t));
    api.fit(0,0,0,span(dir.x),Math.max(span(dir.y),diameter))
  }
  // Typical 13-protofilament, three-start microtubule. Stagger adjacent
  // rows axially, keeping the alpha-to-beta orientation in every row.
  function tube(g,compact=false){
    const wall=group(g),n=12,put=proteins(wall,13*n,false,compact);
    const site=(j,k,r=10)=>{
      const a=(j+.15)*tau/13;
      const stagger=(6-(j+4)%13)*12/13;
      // Trim whole dimers at the seam for a short representative segment.
      const phase=stagger>4?stagger-8:stagger;
      return [(k-(n-1)/2)*4+phase+1,r*cos(a),r*sin(a),a]
    };
    for(let j=0;j<13;j++)for(let k=0;k<n;k++)put(k%2?blue:aqua,...site(j,k));
    if(compact)return;
    const row=group(g),chain=proteins(row,8,false,false);
    for(let i=0;i<8;i++)chain(i%2?blue:aqua,(i-3.5)*4+(i<2?-1.5:1.5),0,0,.45);
    const mark=(text,j,k,slot,c,r=12.15)=>api.label(text,...site((j+13)%13,k,r).slice(0,3),slot,c);
    return o=>{
      const eye=V(0,0,1).applyQuaternion(o.rotation.clone().invert());
      const end=Math.abs(eye.x)>.978;
      const plus=eye.x>0;
      wall.visible=!o.unit;row.visible=o.unit;
      if(o.unit){
        frame(o,39,7.2);
        if(end)api.label(plus?'βチューブリン':'αチューブリン',plus?15.5:-15.5,0,0,'t50',plus?'#045878':'#00695d');
        else{
          api.label('αチューブリン',-15.5,.6,1.8,'t18','#00695d');
          api.label('βチューブリン',-11.5,-.8,1.8,'b23','#045878');
          api.label('原繊維',7.5,.5,1.65,'t73','#11676a');
        }
        api.status('微小管の構成単位',end?'端からは手前のチューブリンが見えます。「横から」で組の並びを見てみましょう。':'αチューブリンとβチューブリンが対になって二量体をつくります。この組が同じ向きに連なると、1本の原繊維になります。');
      }else if(end){
        frame(o,65,28.6);
        mark('原繊維の端',12,plus?11:0,'t34','#00695d',10);
        api.label('空洞',plus?22:-22,0,0,'b61','#11536c');
        api.status('微小管を端から見る','中央は空洞です。周囲に並ぶ原繊維の端を数えてみましょう。典型的な微小管では、13本の原繊維が管の壁をつくります。')
      }else{
        frame(o,65,28.6);
        // Anchor labels on the exposed wall as the specimen turns.
        const front=Math.round(Math.atan2(eye.z,eye.y)*13/tau-.15);
        mark('αチューブリン',front-1,4,'t28','#00695d');
        mark('βチューブリン',front+1,5,'b42','#045878');
        mark('−端',front,0,'b10','#15565c');
        mark('＋端',front-1,11,'t82','#15565c');
        if(Math.abs(eye.x)>.65)api.label('空洞',plus?22:-22,0,0,'b84','#11536c');
        api.status('微小管','直径は約25 nmです。αとβのチューブリンが交互に並んで原繊維をつくり、通常13本の原繊維が集まって中空の管になります。')
      }
    }
  }
  // The two colours trace the two long-pitch strands of the same F-actin
  // helix. Successive monomers rise 2.76 nm and rotate by about -166.6°.
  function thin(g,compact=false){
    const n=compact?17:24,polymer=group(g);
    const radius=compact?1.45:1.9;
    const point=(i,count,shift=0)=>{
      const a=(count===24?-.04:-.25)-i*166.6*tau/360;
      return [(i-(count-1)/2)*2.76+shift,radius*cos(a),radius*sin(a),a]
    };
    const put=proteins(polymer,n,true,compact);
    for(let i=0;i<n;i++)put(i%2?coral:red,...point(i,n));
    if(compact)return;
    const unit=group(g),m=proteins(unit,7,true,false);
    m(red,-11.9,0,0,.46);
    for(let j=0;j<6;j++)m(j%2?coral:red,...point(j,6,5));
    function mark(txt,i,slot,c){api.label(txt,...point(i,n).slice(0,3),slot,c)}
    return o=>{
      const end=V(1,0,0).applyQuaternion(o.rotation).z<-.978;
      polymer.visible=!o.unit;unit.visible=o.unit;
      if(o.unit){
        frame(o,33,9.7);
        api.label('アクチン分子',-11.9,.4,1,'t22','#a52146');
        if(!end)api.label('フィラメント',6.38,-1.3,0,'b72','#9b3035');
        api.status('球状のアクチン',end?'手前の1分子と、その奥にあるフィラメントが重なって見えます。「横から」で並び方を見てみましょう。':'アクチン分子を1個だけ離して示しています。球状の分子がいくつもつながり、細いフィラメントになります。')
      }else if(end){
        frame(o,76,10);
        mark('アクチン分子',0,'t30','#a52146');
        mark('もう一方の列',1,'b66','#a33e34');
        api.status('アクチンを端から見る','手前の分子の奥に、少しずつ向きを変えた分子が重なっています。「斜め」にして、2列をそれぞれたどってみましょう。')
      }else{
        frame(o,76,10);
        mark('−端',0,'b10','#8d2541');mark('＋端',n-1,'t89','#8d2541');
        mark('アクチン分子',6,'t20','#a52146');
        mark('もう一方の列',19,'b78','#a33e34');
        api.status('アクチンフィラメント','直径は約7 nmです。球状のアクチンがつながり、2列がねじれたようならせんをつくります。濃い赤と薄い赤は、どちらも同じアクチンです。')
      }
    }
  }
  // Schematic cytoplasmic intermediate filament. The number of bundles and
  // helical pitches are illustrative. The exposed pairs stay inside the
  // outer diameter, so that the view down the axis shows the intact end.
  function intermediate(g,compact=false){
    const rope=group(g),unit=compact?null:group(g),mats=new Map();
    const pairs=[[0xffbe35,0xe8761e],[0xf4ab28,0xb86812],[0xe58b1e,0xffcf59]];
    function trace(parent,caps,col,r,n,point,detail){
      const pts=Array.from({length:n+1},(_,i)=>point(i/n));
      if(!mats.has(col))mats.set(col,material(col));
      mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(pts),n,r,detail,false),mats.get(col));
      for(const p of [pts[0],pts[n]])caps.dot(col,p.x,p.y,p.z,r)
    }
    const ends=balls(rope,64,10);
    for(let k=0;k<16;k++)for(let j=0;j<2;j++){
      const col=pairs[k<2?0:k%2+1][j];
      const start=compact?-23.49:-20+.25*sin(k*1.82);
      const stop=compact?23.49:k>=2?4+1.24*cos(k*1.42):k?14.6:20;
      const radius=k===0?0:k<6?1.99:3.94;
      const angle=(k-1)*tau/(k<6?5:10)+tau*.45;
      trace(rope,ends,col,.51,compact?62:k>=2?51:86,t=>{
        const x=start+(stop-start)*t,a=angle+.092*x,h=-.57*x+tau*j/2+1.64*k;
        // Expose two coiled dimers in the teaching model.
        const u=k>=2||compact?0:Math.min(1,Math.max(0,(x-2.8)/9));
        const s=u*u*(3-2*u);
        return V(x,radius*cos(a)*(1-s)+s*(k?-3:3)+.52*cos(h),
                    radius*sin(a)*(1-s)+.52*sin(h))
      },compact?6:9)
    }
    ends.flush();
    if(compact)return;
    const tips=balls(unit,4,14);
    for(let j=0;j<2;j++){
      trace(unit,tips,pairs[0][j],.77,146,t=>{
        const a=(.5-t)*tau*2.5+tau*j/2;
        // A small increase in spacing near the tips separates the chains.
        const r=.8+1.06*Math.pow(2*t-1,8);
        return V(20*t-10,r*cos(a),r*sin(a))
      },14)
    }
    tips.flush();
    return o=>{
      const end=V(1,0,0).applyQuaternion(o.rotation).z<-.978;
      rope.visible=!o.unit;unit.visible=!!o.unit;
      if(o.unit){
        frame(o,24,6.4);
        api.label('タンパク質鎖',end?-10:0,end?0:.8,end?1.86:0,'t38','#965300');
        api.label('もう1本の鎖',end?-10:0,end?0:-.8,end?-1.86:0,'b63','#a74307');
        api.status('2本の鎖からなる二量体','2本のタンパク質鎖が同じ向きに並び、中央の細長い部分が互いに巻きつきます。この組を二量体といいます。')
      }else if(end){
        frame(o,46,12.2);
        api.label('繊維の束',-20,2.4,.7,'t45','#915000');
        api.status('束を端から見る','直径は約10 nmです。端から見ると、細い繊維が寄り集まっている様子がわかります。本数や並び方は簡略化しています。')
      }else{
        frame(o,46,12.2);
        api.label('中間径フィラメント',-13,3.16,2.14,'t24','#915000');
        api.label('二量体',14.2,3,0,'t84','#975000');
        api.label('もう1組の二量体',11.3,-3,0,'b72','#a74307');
        api.status('中間径フィラメント','直径は約10 nmです。2本のタンパク質鎖が巻きついた二量体が集まり、ロープ状の繊維をつくります。束の一部をほぐして示しています。')
      }
    }
  }

  function compare(g){
    const thick=group(g),middle=group(g),fine=group(g);
    tube(thick,true);intermediate(middle,true);thin(fine,true);
    thick.position.y=14;middle.position.y=-8;fine.position.y=-22;
    return o=>{
      const direction=V(1,0,0).applyQuaternion(o.rotation);
      const end=direction.z<-.978;
      const offset=V(14,0,0).applyQuaternion(o.rotation.clone().invert());
      api.fit(...offset.toArray(),60+36*Math.abs(direction.x),61+36*Math.abs(direction.y));
      const x=end?-21:20;
      api.label('微小管 25 nm',x,14,end?9:6,'r25','#005b6a');
      api.label('中間径 10 nm',x,-8,3,'r61','#905100');
      api.label('アクチン 7 nm',x,-22,1,'r85','#a52146');
      api.status('同じ縮尺で太さを比べる','直径の目安は、微小管が25 nm、中間径フィラメントが10 nm、アクチンフィラメントが7 nmです。「端から」で、太さと断面の違いを比べましょう。')
    }
  }
  const build=[tube,thin,intermediate,compare],cache=[];
  return o=>{
    if(!cache[o.fiber]){
      const node=group(root);
      cache[o.fiber]={node,show:build[o.fiber](node)}
    }
    cache.forEach(({node},i)=>node.visible=i===o.fiber);
    cache[o.fiber].show(o)
  }
};
