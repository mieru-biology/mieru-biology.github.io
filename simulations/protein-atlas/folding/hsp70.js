/* Hsp70 in the human cytosol. The client is a schematic alpha/beta protein,
 * not the ubiquitin molecule in the free-energy tab. All geometry and
 * annotations are functions of the playhead, including reverse seeking. */
window.Hsp70Scene=(()=>{
  'use strict';
  const shared=[
    [0,0,'変性する前','赤い鎖が折りたたまれています。熱で立体構造が崩れると、内側にあった疎水性の部分はどうなるでしょうか。'],
    [.061,0,'熱による変性','立体構造が崩れ、疎水性の部分（黄色）が外に出ます。ペプチド結合は切れていません。'],
    [.196,1,'Hsp70が近づく','ATPが結合したHsp70が、外に出た疎水性の部分に結合します。'],
    [.307,1,'鎖の一部をつかむ','ATPがADPと無機リン酸（Pi）に分解され、ふたが閉じます。Hsp70が疎水性部分をおおい、別の鎖との凝集を防ぎます。']
  ];
  const recover=shared.concat([
    [.438,2,'新しいATPが結合','ADPが離れ、新しいATPが結合すると、ふたが再び開きます。黄色い部分はどうなるでしょう。'],
    [.54,2,'鎖を離す','Hsp70が離れ、鎖は再び折りたたまれる機会を得ます。つかんだり離したりする過程を何度も繰り返すこともあります。'],
    [.661,3,'折りたたみ直し','離れた鎖の一部がらせん状に巻き、ほかの部分も折り返して並び始めます。'],
    [.796,3,'二次構造が集まる','αヘリックス（らせん）とβシート（並んだ矢印）が近づき、疎水性の部分が内側に集まります。'],
    [.899,3,'立体構造が回復','この例では、タンパク質は元の形に戻りました。変性の前後で、赤い鎖は1本につながったままです。']
  ]);
  const discard=shared.concat([
    [.438,2,'CHIPが結合','元の形に戻りにくい場合の一例です。ユビキチンを付ける酵素の一つ、CHIP（オレンジ色）がHsp70に結合します。'],
    [.51,2,'ユビキチン化','CHIPがほかの酵素と協力して、対象のタンパク質にユビキチンの鎖（紫色のリボン）を付けます。これが分解の目印になります。'],
    [.662,2,'目印を認識','Hsp70とCHIPが離れます。プロテアソームが、赤い鎖に付いたユビキチンの鎖を認識します。'],
    [.78,3,'鎖を引き込む','プロテアソームが目印を外し、ATPを使って赤い鎖を内部に引き込みます。外れたユビキチンは再利用されます。'],
    [.846,3,'ペプチド結合を切る','プロテアソームの内部でペプチド結合が切られ、短いペプチドが出てきます。'],
    [.965,3,'短いペプチドに分解','赤い鎖は短いペプチドに分かれました。Hsp70は分解へ導く過程に関わり、鎖を切ったのはプロテアソームです。']
  ]);
  const aggregate=shared.slice(0,2).concat([
    [.196,1,'別の鎖が近づく','Hsp70がない場合です。赤い鎖に、別の変性したタンパク質が近づいてきます。'],
    [.395,2,'疎水性部分が接触','異なる鎖の黄色い部分どうしがくっつきました。この状態で「折りたたみ直す」に切り替えると、何が違うでしょう。'],
    [.633,3,'さらに鎖が集まる','ほかの鎖の疎水性部分も加わり、鎖どうしが集まっていきます。'],
    [.904,3,'凝集','別の鎖とくっついて、元の形に戻りにくくなりました。これは一例で、Hsp70がなくても自力で折りたためる場合があります。']
  ]);
  const steps=route=>route==='aggregate'?aggregate:route==='degrade'?discard:recover;
  const labels=route=>route==='aggregate'?['変性','接近','接触','凝集']:['変性','結合',...(route==='degrade'?['目印を付ける','分解']:['鎖を離す','回復'])];
  const stops=route=>route==='aggregate'?[.18,.308,.405,1]:[.18,.405,route==='degrade'?.644:.614,1];
  const {max,min,sin,cos,PI,hypot,pow}=Math;
  const {fit,Surface,spline}=FoldingViews;
  function ease(a,b,x){const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
  const plus=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
  const minus=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const times=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
  const mix=(a,b,k)=>plus(times(a,1-k),times(b,k));
  const unit=a=>times(a,1/(hypot(...a)||1));
  const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
  const red=[237,67,86],yellow=[255,181,24],teal=[30,169,162],deep=[27,131,155],
    blue=[57,132,188],ub=[141,91,219],chip=[235,131,55],atp=[120,79,188];
  const ring=n=>Array.from({length:n+1},(_,i)=>[cos(i*2*PI/n),sin(i*2*PI/n)]);
  const circle=ring(12),around=ring(24);
  // The same stretch of substrate stays under the lid through binding.
  const loose=[
    [-4.95,1.02,-.09],[-4.56,.6,.4],[-3.96,1.03,.62],[-4.3,1.91,.12],
    [-3.39,2.17,-.22],[-2.8,1.43,-.3],[-3.18,.65,.2],[-2.5,.25,.38],
    [-1.8,.67,.15],[-1.24,.93,.32],[-.54,.9,.39],[.52,.89,.38],
    [1.2,.94,.33],[1.78,1.37,.24],[1.69,2.13,-.14],[2.53,2.43,-.31],
    [3.2,1.78,.14],[2.76,1.04,.42],[2.49,.37,.29],[2.88,-.18,.21],
    [3.86,.05,-.25],[4.19,.84,-.13],[4.76,1.14,.38],[5.06,.49,.5]
  ];
  const segments=180,strands=[[78,104],[112,138],[146,172]];
  // A single idealised alpha/beta fold. The series index never changes:
  // the same residues are followed from native ribbon to extended chain.
  function nativePoint(i){
    if(i<=64){
      const t=i/64,a=6*PI*t;
      return [-1.22+.545*sin(a),3.14*t-1.67,.46+.545*cos(a)];
    }
    if(i<78){
      const b=(i-64)*PI/14;
      return [-.66-.56*cos(b),1.47+.64*sin(b),.33+.675*cos(b)];
    }
    const k=min(2,Math.floor((i-78)/34)),j=i-78-34*k,dir=k===1?-1:1;
    const edge=-.1+1.01*k;
    if(j<=26){
      const y=(1-2*j/26)*dir;
      return [edge+.08*(y*y-1),1.47*y,-.355+.26*y*k+.11*(1-y*y)];
    }
    if(k===2){
      const a=(j-26)/8;
      return [edge+.58*a,-1.47-.46*sin(a*1.86),-.875+.65*a];
    }
    const a=(j-26)*PI/8,d=(1-cos(a))/2;
    return [edge+1.01*d,-dir*(1.47+.52*sin(a)),-.355-dir*.26*(k+d)];
  }
  const native=Array.from({length:segments+1},(_,i)=>nativePoint(i));
  const gold=i=>ease(73,76,i)*(1-ease(93,96,i));
  function client(f,degrade,absent){
    const t=f*36,unfold=ease(.066,.18,f);
    const fold=!degrade&&!absent,wrap=fold?ease(.662,.815,f):0;
    const dock=fold?ease(.773,.905,f):0;
    const motion=unfold*(1-wrap)*(1-ease(.65,.72,f)*Number(degrade));
    const path=[],widths=[];
    for(let i=0;i<=segments;i++){
      const u=i/segments,p=spline(loose,u*23),wave=motion*ease(.04,.23,Math.abs(u-.47));
      p[0]+=.072*wave*sin(t*2.9+u*30);
      p[1]+=.1*wave*cos(t*2.3+u*29);
      p[2]+=.1*wave*sin(t*1.8+u*24);
      // Leave the open lid visible behind the client as it docks.
      if(!absent){
        const lift=ease(.196,.282,f)*(1-ease(.54,.64,f));
        p[1]+=1.68*lift*ease(.15,.285,u)*(1-ease(.31,.41,u));
        p[0]-=.55*lift*ease(.1,.19,u)*(1-ease(.22,.27,u));
      }
      if(fold)p[1]+=.83*ease(.525,.658,f)*(1-ease(.15,.44,u));
      const v=native[i],a=.13+.033*sin(t*.65)+.08*unfold*(1-dock);
      const x=v[0]*cos(a)-v[1]*sin(a),y=v[0]*sin(a)+v[1]*cos(a);
      const nativePose=[1.9+x,.32+y,v[2]];
      const looseAt=ease(.066+.012*u,.154+.026*u,f);
      // First organise short stretches. Later bring the helix to the sheet
      // and bury their contact surface. Each phase can be scrubbed backwards.
      const local=fold?ease(.654+.062*u,.78+.073*u,f):0;
      const separate=(1-dock)*local;
      const sheet=ease(63,80,i);
      const q=[1.57+x+(-1.19+1.55*sheet+.51*ease(104,176,i))*(1-dock),
        .39+y+.55*(1-dock),v[2]+.65*separate*sin(u*14)];
      const from=mix(nativePose,p,looseAt);
      const pos=mix(from,q,local);
      pos[2]+=.91*(sin(PI*looseAt)+sin(PI*local))*sin(i*.113+.3);
      path.push(pos);
      widths.push(1-ease(.04,.58,looseAt)+ease(.55,.97,local));
    }
    return {path,widths,exposed:unfold*(1-dock)};
  }

  // Matched aggregation example. The first hydrophobic contact occurs at
  // the same slider position as the closed, protective Hsp70 conformation.
  const partners=[
    [[-4.8,-.79,-.3],[-4.26,-1.29,-.16],[-3.87,-.36,.31],[-3.24,-.26,.13],[-2.82,-.78,-.28],
     [-3.03,-1.57,.07],[-2.45,-2.04,.63],[-1.6,-1.67,.68],[-1.78,-.73,.4],[-1.55,.33,.27],
     [-.93,.58,.28],[.14,.59,.33],[1.04,.57,.3],[1.55,.16,-.41],[1.38,-.67,-.37],
     [1.9,-.94,.32],[2.46,-.57,.92],[3.16,-.99,.3],[3.12,-1.81,-.33],[3.86,-2.09,-.55],
     [4.36,-1.48,-.12],[4.12,-.73,.28],[4.45,-.35,.08],[4.95,-.56,-.04]],
    [[-3.35,.66,1.6],[-3.5,-.42,1.24],[-4.1,-1.25,.82],[-3.65,-2.26,.13],[-2.9,-2.64,-.44],
     [-2.18,-2.29,-.71],[-2.25,-1.28,-.51],[-1.33,-.86,-.11],[-1.35,-.3,.35],[-1.06,.12,.61],
     [-.54,.33,.49],[.28,.32,.47],[.91,.33,.47],[1.32,-.28,.58],[.8,-.94,.22],
     [.91,-1.89,-.27],[1.54,-2.4,-.62],[2.22,-2.32,-.39],[2.55,-1.48,.12],[2.12,-.64,.62],
     [2.41,.23,1.26],[3.48,.53,1.49],[3.9,-.22,1.02],[3.55,-.76,.86]]
  ];
  function aggregatePaths(f,main){
    const crowd=ease(.428,.94,f);
    function gather([x,y,z],u,k){
      const a=crowd*ease(.065,.34,Math.abs(u-.47));
      const b=1.38*a*(k===1?-1:1);
      return [x*(1-.36*a)+.4*z*sin(b),y+.45*a*cos(14*u+k*2.42)-.5*crowd,
              z*cos(b)+.43*x*sin(b)+a*.21*sin(u*22+k)];
    }
    const all=[main.map((p,i)=>gather(p,i/segments,0))];
    for(let k=0;k<2;k++){
      const t=k?ease(.62,.821,f):ease(.196,.403,f);
      if(t<=0)break;
      const points=[];
      for(let i=0;i<=segments;i++){
        const u=i/segments,p=spline(partners[k],u*23);
        const drift=(1-t)*1.25,side=k?1:-1;
        p[0]+=side*drift+.09*sin(14*f+23*u)*ease(.08,.31,Math.abs(u-.47));
        p[1]-=(1-t)*(k?4.8:3.8);
        p[2]+=side*(1-t)*1.38;
        points.push(gather(p,u,k+1));
      }
      all.push(points);
    }
    return all;
  }
  // Parametric domain envelopes shared across frames. Small surface
  // undulations distinguish protein domains from nucleotide symbols.
  const shapes=new Map();
  function shell(seed){
    if(!shapes.has(seed)){
      const rows=[];
      for(let i=0;i<=15;i++){
        const lat=PI*(i/15-.5),v=sin(lat),r=cos(lat);
        rows.push(around.map(([x,z],j)=>{
          const a=j*PI/12;
          const q=seed?r*(.082*sin(3*a+seed+v*2)+.058*cos(5*a-4*v+seed)+.028*cos(7*a+5*v)):0;
          return [x*r*(1+q),v+q*.44,z*r*(1+q)];
        }));
      }
      shapes.set(seed,rows.map((row,i)=>row.map((point,j)=>{
        const a=minus(rows[min(15,i+1)][j],rows[max(0,i-1)][j]);
        const b=minus(row[(j+1)%24],row[(j+23)%24]);
        return [point,i===0||i===15?point:unit(cross(a,b))];
      })));
    }
    return shapes.get(seed);
  }
  function viewer(canvas){
    let surface;
    return (f,view,route,showLabels,cut=true)=>{
      const degrade=route==='degrade',absent=route==='aggregate';
      const size=fit(canvas,1.85);
      if(!size)return;
      const {W,H,w,h,ctx,d}=size;
      if(!surface||surface.W!==W||surface.H!==H)surface=new Surface(canvas);
      else surface.clear();
      const narrow=w<590,marks=[],badges=[];
      const cx=cos(view.x),sx=sin(view.x),cy=cos(view.y),sy=sin(view.y);
      const spin=([x,y,z])=>{
        const u=z*cy-x*sy;
        return [x*cy+z*sy,u*sx-y*cx,u*cx+y*sx];
      };
      const pass=degrade?ease(.662,.776,f):0;
      const relax=ease(.53,.65,f);
      const bind=ease(.16,.297,f),closed=ease(.298,.382,f)*(1-(degrade?ease(.65,.701,f):ease(.477,.54,f)));
      const focus=narrow?0:ease(.16,.284,f)*(1-ease(.443,.58,f));
      const s=min(W/(narrow?12.6:15.1),H/(9.6-1.14*focus))*view.zoom*(degrade?1+.12*ease(.83,.945,f):1);
      function screen(p){
        const [x,y,z]=spin(p);
        return [W*.5+x*s,H*.5+y*s,z*s];
      }
      function vertex(p,n,c,ao=1){
        const [x,y,z]=spin(n);
        const light=max(0,-.42*x-.6*y+.68*z);
        const spec=pow(max(0,-.252*x-.36*y+.896*z),25);
        const [X,Y,Z]=screen(p),depth=max(.78,min(1.06,.94+.062*Z/s));
        const b=(.55+.57*light)*ao*depth,k=5+49*spec*ao+7*light;
        return [X,Y,Z,c[0]*b+k,c[1]*b+k,c[2]*b+k];
      }
      function blob(at,radii,color,seed=0,angle=0,shade=1){
        if(radii[0]<.006)return;
        const a=cos(angle),b=sin(angle);
        const roll=([x,y,z])=>[x*a-y*b,y*a+x*b,z];
        const [rx,ry,rz]=radii;
        let previous;
        for(const line of shell(seed)){
          const row=line.map(([[x,y,z],[u,v,w]])=>{
            const p=plus(at,roll([x*rx,y*ry,z*rz]));
            return vertex(p,unit(roll([u/rx,v/ry,w/rz])),color,shade);
          });
          if(previous)surface.join(previous,row);
          previous=row;
        }
      }
      function bead(at,r,color){blob(at,[r,r,r],color)}
      // Sweep a tube and continuously broaden ordered stretches into ribbons and arrows.
      function tube(points,r,color,ribbon=null){
        if(points.length<2||r<.001)return;
        let v=[0,1,0],last;
        for(let i=0;i<points.length;i++){
          const p=points[i],t=unit(minus(points[min(i+1,points.length-1)],points[max(0,i-1)]));
          if(absDot(v,t)>.998)v=Math.abs(t[2])<.8?[0,0,1]:[1,0,0];
          const n=unit(cross(t,v));
          v=unit(cross(n,t));
          let a=v,b=n,wide=0;
          let breadth=1.61;
          if(ribbon&&ribbon[i]){
            const strand=strands.find(([a,b])=>i>=a&&i<=b);
            let axis;
            if(i<=64){
              wide=ribbon[i]*ease(0,4,i)*(1-ease(60,64,i));
              axis=[-.13,.991,0];
            }else if(strand){
              const [lo,hi]=strand,k=hi-i;
              wide=ribbon[i]*ease(lo,lo+2,i)*ease(0,2,k);
              breadth=k<6?2.82*k/5:1.59;
              axis=[1,.14,(i-lo-13)*.019];
            }
            if(wide){
              const across=unit(cross(cross(t,axis),t));
              const sign=across[0]*v[0]+across[1]*v[1]+across[2]*v[2]<0?-1:1;
              a=unit(mix(v,times(across,sign),wide));
              b=unit(cross(t,a));v=a;
            }
          }
          const radius=r*(1+breadth*wide),depth=r*(1-.51*wide);
          const paint=typeof color==='function'?color(i):color;
          const row=circle.map(([x,y])=>vertex(plus(p,plus(times(a,x*radius),times(b,y*depth))),
            unit(plus(times(a,x*depth),times(b,y*radius))),paint));
          if(last)surface.join(last,row);
          last=row;
        }
        bead(points[0],r,typeof color==='function'?color(0):color);
        bead(points[points.length-1],r,typeof color==='function'?color(points.length-1):color);
      }
      function absDot(a,b){return Math.abs(a[0]*b[0]+a[1]*b[1]+a[2]*b[2])}
      function link(points,r,color){
        tube(Array.from({length:1+5*(points.length-1)},(_,i)=>spline(points,i/5)),r,color);
      }
      function tag(text,p,side,row,color,short=text){
        marks.push({text:narrow?short:text,p,side,row,color});
      }
      function nt(text,p,color){
        badges.push({text,p,color});
      }
      const {path,widths,exposed}=client(f,degrade,absent);
      const release=degrade?ease(.675,.749,f):relax;
      const origin=mix([-2.28,-1.06,-.65],[.04,.89,.38],bind);
      const anchor=plus(origin,times(degrade?[-5.3,-7,-.45]:[-2.63,-2.49,-1.18],release));
      const hsp=p=>plus(p,anchor);

      if(!absent&&(!degrade||f<.75)){
        HspDomains({f,degrade,closed,bind,release,hsp,atp,deep,blue,teal,blob,tube,bead,tag,nt,link,plus,minus,mix,unit,times,cross,ease,screen,narrow,d,vertex,surface});
      }
      // A distinct E3 ligase docks on the chaperone's C-terminal region.
      // E1 and E2 are omitted. The Ub chain is attached to the client only.
      const chipIn=degrade?ease(.435,.503,f):0;
      const chipOut=degrade?ease(.652,.717,f):0;
      if(chipIn>0&&chipOut<1){
        const dock=hsp([1.72+.37*(1-chipIn),-1.68-1.8*(1-chipIn)-1.17*chipOut,.06]);
        const c=p=>plus(dock,p),size=chipIn*(1-chipOut);
        const lobe=(p,r,j,angle)=>blob(c(times(p,size)),times(r,size),chip,j,angle);
        link([hsp([.77,-.76,.12]),hsp([1.11,-1.15,.12]),c([-.4*size,.08*size,0])],.092*size,deep);
        lobe([-.25,.03,0],[.62,.63,.5],4,.24);
        lobe([.29,.17,.13],[.51,.7,.43],3,-.52);
        lobe([.58,.58,.28],[.47,.49,.34],1,0);
        if(size>.37)tag('CHIP（酵素）',c([.25,-.16,.43]),1,2,'#ac5116','CHIP');
      }

      // The camera pulls back to show the two ends of the proteasome.
      // The client enters from a free end. The ubiquitin chain is released
      // outside the entrance before the tagged segment reaches the pore.
      const base=[-.58,.44,0],axis=unit([1,-.42,-.07]),up=unit([.42,1,0]),front=unit(cross(axis,up));
      const barrel=(x,y=0,z=0)=>plus(base,plus(times(axis,x),plus(times(up,y),times(front,z))));
      const entry=barrel(0);
      const toGate=degrade?ease(.683,.779,f):0;
      const feed=degrade?ease(.779,.973,f):0;
      const freeUb=degrade?ease(.779,.813,f):0;
      const mapped=p=>plus(entry,times(minus(p,path[segments]),.452));
      const chainColor=i=>mix(red,yellow,exposed*gold(i)*(1-pass));
      if(!feed){
        const group=absent?aggregatePaths(f,path):null;
        const moving=group?group[0]:path.map(p=>mix(p,mapped(p),toGate));
        tube(moving,.126*(1-.28*toGate),chainColor,widths);
        if(f<.103||(!absent&&!degrade&&f>=.799)){
          tag('αヘリックス',moving[26],-1,0,'#ac3246');
          tag('βシート',moving[119],1,0,'#ac3246');
        }else if(!degrade||f<.702){
          tag('変性したタンパク質',moving[34],-1,0,'#ac3246','変性した鎖');
          if(absent||f<.307||(!degrade&&f>=.53))
            tag(absent&&f>=.395?'疎水性部分の接触':'露出した疎水性部分',moving[87],1,0,'#9a5904',absent&&f>=.395?'疎水性部分の接触':'疎水性部分');
        }
        if(group&&group.length>1){
          const colors=[[98,112,195],[111,143,208]];
          for(let k=1;k<group.length;k++)tube(group[k],.126,i=>mix(colors[k-1],yellow,gold(i)));
          if(f>.242)tag('別のタンパク質',group[1][45],-1,2,'#47559f','別の鎖');
          if(f>.697)tag('さらに別の鎖',group[2][132],1,2,'#375da5');
        }
      }
      if(degrade&&f>.505&&f<.927){
        HspUb({f,path,mapped,toGate,freeUb,ub,plus,minus,mix,unit,times,cross,ease,screen,narrow,d,vertex,surface,tag,blob,bead,tube,link,spline});
      }
      if(degrade&&pass>.01){
        HspProteasome({f,pass,feed,barrel,axis,mapped,path,segments,spline,red,plus,minus,mix,unit,times,cross,blob,tube,bead,tag,ease,cut,narrow,link,vertex,surface});
      }
      ctx.putImageData(surface.image,0,0);
      if(!showLabels)return;
      ctx.save();
      ctx.setTransform(d,0,0,d,0,0);
      ctx.lineJoin='round';ctx.lineCap='round';ctx.textBaseline='middle';
      const px=narrow?(w<345?11:12):w>845?16:14;
      ctx.font='700 '+px+'px "Noto Sans JP",sans-serif';
      for(const {text,p,side,row,color} of marks){
        const [X,Y]=screen(p),x=X/d,y=Y/d;
        if(x<1||x>w-1||y<1||y>h-1)continue;
        const span=ctx.measureText(text).width;
        const pad=narrow?5:max(10,(w-905)/2),tx=side===-1?pad:w-pad;
        const ty=row===0?(narrow?17:h*.11):(narrow?h-17:h*.88);
        const end=tx-side*(span+5);
        ctx.beginPath();ctx.moveTo(x,y);
        ctx.lineTo(end-side*min(28,w*.027),ty);ctx.lineTo(end,ty);
        ctx.strokeStyle='#ffffffd9';ctx.lineWidth=3.5;ctx.stroke();
        ctx.strokeStyle=color;ctx.lineWidth=1.3;ctx.stroke();
        ctx.beginPath();ctx.arc(x,y,3.3,0,PI*2);
        ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='white';ctx.stroke();
        ctx.textAlign=side<0?'left':'right';
        ctx.lineWidth=4;ctx.strokeText(text,tx,ty);ctx.fillText(text,tx,ty);
      }
      ctx.font='bold '+(px-1)+'px system-ui,sans-serif';ctx.textAlign='center';
      for(const {text,p,color} of badges){
        const [X,Y]=screen(p),x=X/d,y=Y/d;
        if(x<20||x>w-20||y<13||y>h-13)continue;
        const half=ctx.measureText(text).width/2+5;
        ctx.fillStyle=color;ctx.strokeStyle='white';ctx.lineWidth=1.4;
        ctx.beginPath();
        if(ctx.roundRect)ctx.roundRect(x-half,y-px*.71,2*half,px*1.42,px*.6);
        else ctx.rect(x-half,y-px*.71,2*half,px*1.42);
        ctx.fill();ctx.stroke();ctx.fillStyle='white';ctx.fillText(text,x,y+.5);
      }
      ctx.restore();
    };
  }
  return {viewer,steps,labels,stops};
})();
