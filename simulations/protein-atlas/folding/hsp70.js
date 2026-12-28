/* Hsp70 in the human cytosol. The client is a schematic helix bundle,
 * not the ubiquitin molecule in the free-energy tab. All geometry and
 * annotations are functions of the playhead, including reverse seeking. */
window.Hsp70Scene=(()=>{
  'use strict';
  const shared=[
    [0,0,'変性する前','赤い鎖が折りたたまれています。熱で立体構造が崩れると、内側にあった疎水性の部分はどうなるでしょうか。'],
    [.061,0,'熱による変性','立体構造が崩れ、疎水性の部分（黄色）が外に出ます。ペプチド結合は切れていません。'],
    [.196,1,'Hsp70が近づく','ATPが結合したHsp70が、外に出た疎水性の部分に結合します。'],
    [.307,1,'鎖の一部をつかむ','ATPがADPとリン酸に分解されると、Hsp70は鎖をしっかり保持します。別の鎖との凝集を防ぎます。']
  ];
  const recover=shared.concat([
    [.438,2,'新しいATPが結合','ADPが離れ、新しいATPが結合すると、Hsp70が開いて鎖が離れやすくなります。'],
    [.54,2,'鎖を離す','Hsp70が離れ、鎖は再び折りたたまれる機会を得ます。つかんだり離したりする過程を何度も繰り返すこともあります。'],
    [.661,3,'折りたたみ直し','疎水性の部分が再び内側に集まり、鎖がまとまっていきます。Hsp70が完成形を指定するわけではありません。'],
    [.899,3,'立体構造が回復','この例では、タンパク質は元の形に戻りました。変性の前後で、赤い鎖は1本につながったままです。']
  ]);
  const discard=shared.concat([
    [.438,2,'CHIPが結合','元の形に戻りにくい場合の一例です。ユビキチンを付ける酵素の一つ、CHIP（オレンジ色）がHsp70に結合します。'],
    [.51,2,'ユビキチン化','CHIPがほかの酵素と協力して、対象のタンパク質にユビキチンの鎖（紫色）を付けます。これが分解の目印になります。'],
    [.662,2,'目印を認識','Hsp70とCHIPが離れます。プロテアソームが、赤い鎖に付いたユビキチンの鎖を認識します。'],
    [.78,3,'鎖を引き込む','プロテアソームは目印を外し、ATPを使って対象のタンパク質をほどきながら内部に引き込みます。ユビキチンは再利用されます。'],
    [.846,3,'ペプチド結合を切る','プロテアソームの内部でペプチド結合が切られ、短いペプチドが出てきます。'],
    [.965,3,'短いペプチドに分解','赤い鎖は短いペプチドに分かれました。Hsp70は分解へ導く過程に関わり、鎖を切ったのはプロテアソームです。']
  ]);
  const steps=degrade=>degrade?discard:recover;
  const labels=degrade=>['変性','結合',...(degrade?['目印を付ける','分解']:['鎖を離す','回復'])];
  const stops=degrade=>[.18,.405,degrade?.644:.614,1];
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
  const native=[];
  const segments=180;
  for(let i=0;i<=segments;i++){
    const t=i/segments*3.4,k=min(2,Math.floor(t/1.2)),u=t-1.2*k,dir=k===1?-1:1;
    const a=6*PI*u;
    if(u<=1)native.push([(k-1)*1.35+.48*sin(a),dir*(u-.5)*2.79,dir*(.48*cos(a)-.41)]);
    else{
      const b=(u-1)*5*PI;
      native.push([(k-.5-.5*cos(b))*1.35,dir*(1.395+.49*sin(b)),dir*.07*cos(b)]);
    }
  }
  function client(f,degrade){
    const t=f*36,unfold=ease(.065,.181,f),fold=degrade?0:ease(.658,.906,f);
    const amount=unfold-fold,motion=amount*(1-ease(.65,.72,f)*Number(degrade));
    const path=[];
    for(let i=0;i<=segments;i++){
      const u=i/segments;
      const p=spline(loose,u*23),wave=motion*ease(.04,.23,Math.abs(u-.47));
      p[0]+=.072*wave*sin(t*2.9+u*30);
      p[1]+=.1*wave*cos(t*2.3+u*29);
      // Keep the released end clear of the open lid in the default view.
      if(!degrade)p[1]+=.83*ease(.525,.658,f)*(1-ease(.15,.44,u));
      p[2]+=.1*wave*sin(t*1.8+u*24);
      const v=native[i],a=.17+.29*amount+.027*sin(t);
      const start=[2.1+v[0]*cos(a)-v[1]*sin(a),.3+v[0]*sin(a)+v[1]*cos(a),v[2]];
      const target=ease(.6,.9,f);
      const end=plus(start,[-.65*target,.03*target,0]);
      const blend=fold?ease(.655+.06*u,.85+.064*u,f):ease(.066+.017*u,.158+.023*u,f);
      path.push(fold?mix(p,end,blend):mix(start,p,blend));
    }
    return {path,amount};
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
    return (f,view,degrade,showLabels)=>{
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
      const s=min(W/(narrow?12.6:15.1),H/9.6)*view.zoom;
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
      // Sweep a circular tube, or broaden helices into a flattened ribbon.
      function tube(points,r,color,ribbon=0){
        if(points.length<2||r<.001)return;
        let v=[0,1,0],last;
        for(let i=0;i<points.length;i++){
          const p=points[i],t=unit(minus(points[min(i+1,points.length-1)],points[max(0,i-1)]));
          if(absDot(v,t)>.998)v=Math.abs(t[2])<.8?[0,0,1]:[1,0,0];
          const n=unit(cross(t,v));
          v=unit(cross(n,t));
          let a=v,b=n,wide=0;
          if(ribbon){
            const u=i/(points.length-1)*3.4%1.2;
            wide=ribbon*ease(0,.095,u)*(1-ease(.92,1,u));
            b=unit(cross(t,[-.17,.986,0]));
            a=unit(cross(b,t));
            if(a[0]*v[0]+a[1]*v[1]+a[2]*v[2]<0){a=times(a,-1);b=times(b,-1)}
            a=unit(mix(v,a,wide));b=unit(cross(t,a));v=a;
          }
          const radius=r*(1+1.61*wide),depth=r*(1-.37*wide);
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
      const {path,amount}=client(f,degrade);
      const release=degrade?ease(.66,.749,f):relax;
      const origin=mix([-2.28,-1.06,-.65],[.04,.89,.38],bind);
      const anchor=plus(origin,times(degrade?[-5.3,-7,-.45]:[-2.63,-2.49,-1.18],release));
      const hsp=p=>plus(p,anchor);

      if(!degrade||f<.75){
        // An ATP-binding lobe (blue) linked to a peptide-binding cleft
        // (teal). The lid closes above a short segment, not the whole chain.
        const nbd=hsp([-1.93-.68*closed,-.89-.91*closed,-.15]);
        const at=p=>plus(nbd,p);
        link([at([.75,-.08,0]),hsp([-1.05,-1.06-.51*closed,-.25]),hsp([-.38,-.67,-.14])],.118,deep);
        blob(nbd,[1.06,.97,.8],deep,3,0,.86);
        blob(at([-.71,.16,.09]),[.73,.91,.76],blue,4,-.26);
        blob(at([.52,.23,.12]),[.61,.75,.7],blue,1,.25);
        blob(at([-.21,-.61,.16]),[.91,.6,.69],blue,5,.17);
        blob(at([-.07,-.27,.47]),[.61,.36,.43],deep,6);
        const exchange=degrade?.65:.44,leave=ease(exchange,exchange+.04,f);
        const incoming=ease(exchange+.035,exchange+.081,f);
        const hydro=ease(.302,.352,f);
        if(leave<1){
          const pos=at([-.05-.65*leave,.31+1.29*leave,.74+.34*leave]);
          bead(pos,.32*(1-leave),atp);
          if(leave<.57)nt(hydro<.6?'ATP':'ADP',pos,'#5e419c');
          if(hydro>0&&f<.43){
            const out=ease(.334,.423,f);
            const phosphate=at([.12+.33*out,.47+1.25*out,.88+.28*out]);
            bead(phosphate,.16*hydro*(1-out),[201,136,234]);
            if(hydro>.66&&out<.9&&Math.abs(screen(pos)[1]-screen(phosphate)[1])>d*(narrow?19:26))nt('Pi',phosphate,'#83469c');
          }
        }
        if(incoming>0){
          const pos=at([-.05-1.17*(1-incoming),.31+1.1*(1-incoming),.74]);
          bead(pos,.32*incoming,atp);
          if(incoming>.56)nt('ATP',pos,'#5e419c');
        }
        blob(hsp([0,-.76,-.11]),[1.37,.62,.76],deep,4,.08);
        blob(hsp([-.1,-.57,-.45]),[1.26,.65,.5],teal,6);
        for(let i=-2;i<=2;i++){
          const y=-.51+.032*i*i;
          blob(hsp([i*.438,y,.18]),[.305,.41,.56],teal,2+i,.14*i);
        }
        const rise=1-closed;
        const lid=hsp([-.36*rise,.42+.82*rise,-.04-.72*rise]);
        link([hsp([-.86,-.51,-.34]),hsp([-.93,.08,-.68]),plus(lid,[-.8,.04,-.18])],.19,deep);
        blob(lid,[1.27,.39,.56],teal,2,.04+.47*rise);
        blob(plus(lid,[.05,.3,-.19]),[1.08,.31,.47],teal,3,.05+.47*rise);
        blob(plus(lid,[-.09,.08,.35]),[1.04,.21,.29],[54,181,173],6,.04+.47*rise);
        if(!degrade||f<.695)tag('Hsp70',hsp([-.29,-.79,.47]),-1,2,'#09696d');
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
      const freeUb=degrade?ease(.781,.829,f):0;
      const mapped=p=>plus(entry,times(minus(p,path[segments]),.452));
      const chainColor=i=>mix(red,yellow,amount*ease(.407,.422,i/segments)*(1-ease(.515,.53,i/segments))*(1-pass));
      if(!degrade||f<.78){
        const moving=path.map(p=>mix(p,mapped(p),toGate));
        tube(moving,.126*(1-.28*toGate),chainColor,1-ease(0,.38,amount));
        if(amount<.4)tag('折りたたまれた鎖',moving[146],1,0,'#ac3246','元の立体構造');
        else if(!degrade||f<.702){
          tag('変性したタンパク質',moving[34],-1,0,'#ac3246','変性した鎖');
          if(f<.32||(!degrade&&f>.516))tag('露出した疎水性部分',moving[87],1,0,'#a5620b','疎水性部分');
          else if(f<.496)tag('鎖をつかむ部分',hsp([.3,.61,.35]),1,0,'#09696d','鎖を保持');
        }
      }
      if(degrade&&f>.505&&f<.927){
        const site=path[148];
        let tail=plus(mix(site,mapped(site),toGate),times([-.71,1.39,.12],freeUb));
        const split=ease(.827,.902,f);
        const fade=1-ease(.883,.927,f);
        const factor=1-.28*toGate;
        let leader;
        for(let i=0;i<4;i++){
          const born=ease(.505+i*.0305,.535+i*.0305,f);
          if(!born)break;
          const dir=[[.55,.46,.52],[.53,.53,.08],[.69,.21,-.24],[.46,.58,-.03]][i];
          const shift=times([-.46-.19*i,.09*cos(i*2)+.37,.11],split);
          const point=plus(tail,plus(times(dir,factor*(1+split*.54)),shift));
          const r=born*fade*factor;
          if(!i?freeUb<1:split<1)tube([tail,point],.079*r*(1-(i?split:freeUb)),ub);
          blob(point,[.4*r,.32*r,.33*r],ub,1+i,i%2?-.48:.4);
          blob(plus(point,[.04*r,-.10*r,.15*r]),[.31*r,.23*r,.24*r],[148,104,222],3+i,-.28);
          if(i===1||!leader)leader=point;
          tail=point;
        }
        if(leader&&fade>.3)tag(freeUb>.56?'ユビキチンを再利用':'ユビキチン鎖',leader,toGate>.67?-1:1,0,'#7142af',freeUb>.56?'再利用へ':'ユビキチン鎖');
      }
      if(degrade&&pass>.01){
        const slide=times([6,-4,-.7],1-pass);
        const bp=(...args)=>plus(barrel(...args),slide);
        const tilt=Math.atan2(axis[1],axis[0]);
        // A 19S particle at the entrance and four stacked heptamer rings
        // of the 20S core. Omit near subunits for the longitudinal cutaway.
        function layer(x,n,r,rx,ry,color,shift){
          for(let i=0;i<n;i++){
            const a=2*PI*(i+shift)/n;
            if(sin(a)>.52)continue;
            const p=bp(x,r*cos(a),r*sin(a));
            blob(p,[rx,ry,ry],color,i%3+2,tilt+.08*sin(a),.82+.16*sin(a));
          }
        }
        layer(.31,6,.86,.59,.57,[27,122,149],.1);
        layer(1.0,6,.78,.62,.52,[36,154,163],.6);
        for(const [x,y,z] of [[.05,1.18,-.77],[.66,1.54,-.55],[1.2,1.42,-.39],[.25,1.32,.14]]){
          blob(bp(x,y,z),[.6,.57,.49],deep,4,tilt);
        }
        for(let i=0;i<4;i++){
          const center=1.8+.91*i;
          const outer=i===0||i===3;
          layer(center,7,.985,.563,.54,outer?[68,149,195]:[61,106,169],i%2?.55:.1);
        }
        if(pass>.82)tag('プロテアソーム',bp(3.42,1.07,.25),1,0,'#295d90');
        if(feed>0&&feed<1){
          const inside=[];
          // Pull the still exposed part towards the pore. Residues that
          // have entered move along the channel up to the catalytic core.
          const length=11.4,head=feed*(length+3.12);
          for(let i=0;i<=segments;i++){
            const u=i/segments,x=head-(1-u)*length;
            if(x>3.12)break;
            if(x>=0)inside.push(barrel(x,.075*sin(x*5-f*95),.09*cos(x*3)));
            else {
              const t=max(0,min(segments,segments*(1+x/length)));
              const coil=mapped(spline(path,t));
              inside.push(mix(coil,barrel(.83*x),ease(-1.02,.0,x)*ease(0,.09,feed)));
            }
          }
          tube(inside,.093,red);
          if(inside.length>20&&feed>.05&&f<.922)tag('引き込まれる鎖',inside[Math.floor(inside.length*.4)],-1,2,'#ac3246','引き込み');
        }
        for(let i=0;i<6;i++){
          const a=ease(.837+i*.020,.913+i*.0168,f);
          if(a<=0)continue;
          const t=ease(.26,1,a);
          const out=barrel(3.12+2.15*min(1,a/.38));
          const pos=mix(out,[2.87-1.11*i,-3.37+.44*sin(i*2.1),.63*cos(i*1.87)],t);
          const points=Array.from({length:13},(_,j)=>{
            const u=j/12,angle=i*1.93*t+tilt;
            const x=.8*(u-.5),y=.12*sin(6.28*u+i);
            return plus(pos,[x*cos(angle)-y*sin(angle),x*sin(angle)+y*cos(angle),.087*cos(u*4)]);
          });
          tube(points,.106*min(1,a*5),red);
          if(i===2&&a>.74)tag('短いペプチド',points[6],-1,2,'#ac3246');
        }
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
