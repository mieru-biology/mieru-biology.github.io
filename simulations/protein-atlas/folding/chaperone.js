/* Original, rotatable schematic of one asymmetric GroEL/GroES cycle.
   Positions are illustrative. ATP is tracked on the two rings, separately
   from the client protein. Neither view changes the ubiquitin energy model. */
window.GroScene = (() => {
  'use strict';
  const {sin,cos,PI,pow,max,min,abs,hypot}=Math;
  const {Surface,fit,spline}=FoldingViews;
  const step=2*PI/7;
  const smooth=(a,b,t)=>{const u=min(1,max(0,(t-a)/(b-a)));return u*u*(3-2*u)};
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const unit=v=>{const d=hypot(...v)||1;return [v[0]/d,v[1]/d,v[2]/d]};
  const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
  const polar=(r,a,y)=>[r*sin(a),y,r*cos(a)];
  const client=[245,79,84],other=[104,106,218],patch=[255,180,38];
  const ringTop=[41,161,162],ringBase=[60,131,178],lid=[236,168,49];
  const atp=[159,79,221],adp=[115,92,169],phosphate=[194,141,248];

  function cycle(f){
    return {
      bind:smooth(.02,.14,f),catch:smooth(.025,.208,f),
      close:smooth(.23,.388,f),expand:smooth(.265,.405,f),
      drop:smooth(.33,.455,f),fold:smooth(.425,.71,f),
      hydrolysis:smooth(.59,.636,f),leavePi:smooth(.651,.712,f),
      trans:smooth(.697,.774,f),open:smooth(.763,.875,f),
      exit:smooth(.833,.975,f),reset:smooth(.865,.97,f)
    };
  }

  // Generate smooth outlines from the same profiles for all seven subunits.
  // The coordinates of each row are height, radius, radial depth, half-angle
  // and twist. The apical lobes tilt and rotate away from the occupied cavity.
  function wall(sign,e){
    return [
      [.02,2.40,.13,.13,0],[.12,2.38,.79,.38,0],
      [.37,2.38,1.01,.456,.015],[.76,2.34,1.01,.45,-.05],
      [1.02,2.43,.89,.421,-.12],[1.15,2.45,.73,.364,-.17],
      [1.39,2.51,.77,.39,-.19],[1.66,2.47,.72,.405,-.11],
      [1.91+.11*e,2.46,.64,.38,.01],[2.09+.13*e,2.43,.74,.395,.06+.04*e],
      [2.38+.22*e,2.36+.21*e,.96-.14*e,.45,.13+.13*e],
      [2.72+.41*e,2.29+.29*e,.99-.20*e,.439,.145+.21*e],
      [3.01+.52*e,2.26+.21*e,.87-.18*e,.396,.08+.23*e],
      [3.21+.58*e,2.29+.11*e,.54,.29,.025+.22*e],
      [3.31+.60*e,2.29+.07*e,.025,.007,.19*e]
    ].map(([h,r,d,w,a])=>[h*sign,r,d,w,a*sign]);
  }
  const roof=[[0,2.38,.04,.03,0],[.10,2.32,.35,.33,0],[.34,2.12,.61,.43,.05],
    [.56,1.84,.74,.46,.08],[.82,1.41,.89,.47,.12],
    [.99,1.02,.95,.468,.14],[1.15,.72,.79,.437,.15],
    [1.24,.47,.42,.37,.15],[1.27,.4,.02,.035,.15]];
  const circles={};
  function circle(n){
    return circles[n] ||= Array.from({length:n+1},(_,j)=>[cos(j*2*PI/n),sin(j*2*PI/n)]);
  }
  function viewer(canvas){
    let surface,scaffold;
    return (f,view,helper,cut,labels)=>{
      const size=fit(canvas,1.8);
      if(!size)return;
      const {w,h,W,H,ctx,d}=size,small=w<580;
      if(!surface||surface.W!==W||surface.H!==H)surface=new Surface(canvas);
      else surface.clear();
      const s=cycle(f),t=f*30;
      const cx=cos(view.x),sx=sin(view.x),cy=cos(view.y),sy=sin(view.y);
      const spin=([x,y,z])=>{
        const depth=z*cy-x*sy;
        return [x*cy+z*sy,depth*sx-y*cx,depth*cx+y*sx];
      };
      const enclosed=s.drop*(1-s.open);
      const boost=1+enclosed*(cut?.15:.03);
      const scale=(helper?min(W/14.6,H/11.5)*boost:min(W/15.9,H/9.6)*(1+s.catch*.075+s.drop*.14))*view.zoom;
      const centerY=helper?1.48-.60*enclosed:0;
      const screen=p=>{
        const [x,y,z]=spin([p[0],p[1]-centerY,p[2]]);
        return [W/2+x*scale,H/2+y*scale,z*scale];
      };
      function vertex(p,n,color,shade=1){
        const [x,y,z]=spin(n);
        const light=max(0,-.42*x-.59*y+.69*z);
        const spec=pow(max(0,-.22*x-.32*y+.921*z),25);
        const b=(.56+.54*light)*shade,k=6+61*spec*shade;
        return [...screen(p),color[0]*b+k,color[1]*b+k,color[2]*b+k];
      }
      function sphere([x,y,z],r,color,ratio=1){
        if(r<.004)return;
        let last;
        for(let i=0;i<=9;i++){
          const angle=PI*(i/9-.5),ny=sin(angle),rho=cos(angle);
          const row=circle(14).map(([a,b])=>{
            const nx=a*rho,nz=b*rho;
            return vertex([x+nx*r,y+ny*r*ratio,z+nz*r],[nx,ny,nz],color);
          });
          if(last)surface.join(last,row);
          last=row;
        }
      }
      function tube(path,radius,color,sections=4){
        let across=[0,1,0],last;
        const n=path.length-1;
        for(let i=0;i<=n*sections;i++){
          const u=i/sections,at=spline(path,u);
          const tangent=unit(sub(spline(path,u+.06),spline(path,u-.06)));
          if(!i&&abs(tangent[1])>.9)across=[1,0,0];
          const normal=unit(cross(tangent,across));
          across=unit(cross(normal,tangent));
          const row=circle(11).map(([a,b])=>{
            const v=across.map((x,j)=>x*a+normal[j]*b);
            return vertex(at.map((c,j)=>c+v[j]*radius),v,color);
          });
          if(last)surface.join(last,row);
          last=row;
        }
        sphere(path[0],radius,color);sphere(path[n],radius,color);
      }
      function subunit(profile,theta,color,j,isLid=false){
        const N=16,m=(profile.length-1)*2,rows=[];
        for(let i=0;i<=m;i++){
          const [y,r,dr,da,twist]=spline(profile,i/2);
          rows.push(circle(N).map(([a,b])=>{
            const round=v=>Math.sign(v)*pow(abs(v),.73);
            const radius=r+dr*round(a)*(1+.061*sin(7*y+3*b)+.043*cos(2*y-8*b));
            const p=polar(radius,theta+twist+da*round(b),y+.06*sin(3*b+4*y)*dr);
            if(isLid){
              const tilt=-.34*free;
              return [p[0]*cos(tilt)-p[1]*sin(tilt)+lidX,p[0]*sin(tilt)+p[1]*cos(tilt)+lidY,p[2]];
            }
            return p;
          }));
        }
        let last;
        for(let i=0;i<=m;i++){
          const row=rows[i].map((p,k)=>{
            const u=sub(rows[min(m,i+1)][k],rows[max(0,i-1)][k]);
            const v=sub(rows[i][(k+1)%N],rows[i][(k+N-1)%N]);
            const n=unit(profile[1][0]<0?cross(u,v):cross(v,u));
            const depth=isLid?1:min(1,.61+.39*smooth(1.35,2.85,hypot(p[0],p[2])));
            const groove=1-.14*pow(cos(PI*(i/m)*3),10);
            return vertex(p,n,color,(1+.06*cos(j*2.69))*depth*groove);
          });
          if(last)surface.join(last,row);
          last=row;
        }
      }
      const free=1-s.close+s.open;
      const lidX=4.15*free;
      const lidY=3.77+.95*free+1.05*sin(PI*free);
      const annotations=[];
      function label(text,p,side,level,color,short=text){
        annotations.push({text:small?short:text,p,side,level,color});
      }
      // Recessed surfaces at the seams keep the chamber enclosed between
      // the lobes. The exposed edge of the cutaway retains the ATP domains.
      function lining(top,expand){
        const back=top&&cut,edges=back?1.78:0,extent=2*PI-2*edges;
        const sign=top?1:-1;
        let prev;
        for(const [r,y] of [[2.26,0],[2.3,.84],[2.24,1.56],[2.30,2.16],[2.24+.19*expand,3.02+.43*expand]]){
          const row=[];
          for(let i=0;i<=54;i++){
            const a=edges+extent*i/54;
            row.push(vertex(polar(r,a,sign*y),polar(-1,a,0),top?ringTop:ringBase,.42));
          }
          if(prev)surface.join(prev,row);
          prev=row;
        }
      }
      if(helper){
        const expand=s.expand*(1-s.reset);
        // The shell is stationary during capture and most of the folding
        // interval. Reuse both colour and depth so the moving chain can
        // still go behind the rim when the viewing angle changes.
        const steady=f<=.23||(f>=.455&&f<=.697)||f>=.97;
        const key=steady?[W,H,scale,centerY,view.x,view.y,expand,free,s.trans,cut].join(','):null;
        if(steady&&scaffold?.key===key){
          surface.image.data.set(scaffold.color);
          surface.depth.set(scaffold.depth);
        }else{
          const upper=wall(1,expand),lower=wall(-1,.15*s.trans);
          const base=[...upper.slice(0,4),[.87,2.37,.71,.395,-.065],[.88,2.37,.03,.02,0]];
          lining(true,expand);lining(false,0);
          for(let i=-3;i<=3;i++){
            subunit(lower,i*step+step/2,ringBase,i);
            subunit(cut&&abs(i)<=1?base:upper,i*step,ringTop,i);
          }
          // A shallow floor represents the boundary between the two cavities.
          sphere([0,.27,0],1.89,[60,144,159],.12);
          for(let i=0;i<7;i++)subunit(roof,i*step,lid,i,true);
          const capCenter=[lidX+.26*free,lidY+.90,0];
          sphere(capCenter,.48,lid,.63);

          if(steady){
            if(!scaffold||scaffold.depth.length!==surface.depth.length){
              scaffold={color:surface.image.data.slice(),depth:surface.depth.slice()};
            }else{
              scaffold.color.set(surface.image.data);
              scaffold.depth.set(surface.depth);
            }
            scaffold.key=key;
          }
        }

        // Bound nucleotides are drawn as enlarged symbols on the outside
        // of each equatorial domain for visibility in the cutaway.
        const discharge=smooth(.77,.87,f);
        for(let i=-3;i<=3;i++){
          const a=i*step-.06;
          {
            const pos=polar(3.35+1.2*(1-s.bind)+1.3*discharge,a,.63);
            sphere(pos,.218*s.bind*(1-discharge),s.hydrolysis>.5?adp:atp);
            if(s.hydrolysis>0&&s.leavePi<1)
              sphere(polar(3.64+s.leavePi,a,.94+.4*s.leavePi),.143*s.hydrolysis*(1-s.leavePi),phosphate);
          }
          sphere(polar(3.35+1.1*(1-s.trans),a+step/2,-.60),.215*s.trans,atp);
        }
        const q=.25*s.catch+.15*s.drop;
        const rise=s.exit;
        const x=-1.64*(1-s.catch)-1.53*smooth(.91,.986,f);
        const y=5.25-2.52*s.catch-.58*s.drop+3.11*rise+.04*sin(4*t);
        const coil=ClientChain.sample(q,t);
        let path;
        if(s.fold>0){
          path=DapA.inChamber(surface,vertex,coil,s.fold,x,y);
        }else{
          path=coil.map(([a,b,c])=>[x+a,y+b,c]);
          tube(path,.119,client);
        }
        // The yellow marker denotes one exposed region of the schematic coil.
        const marker=path[Math.round(49*(path.length-1)/(coil.length-1))];
        sphere(marker,.206*(1-smooth(0,.5,s.fold)),patch);
        if(labels){
          // Keep the leader on a visible stretch of chain when it passes
          // behind the rim. Omit it if the shell is blocking the view.
          let edge,left=Infinity;
          for(const point of path){
            const [x,y,z]=screen(point);
            if(x<0||x>=W-1||y<0||y>=H-1||x>=left)continue;
            const index=Math.round(y)*W+Math.round(x);
            if(surface.depth[index]-z>.15*scale)continue;
            if(surface.image.data[4*index]<surface.image.data[4*index+1]*1.6)continue;
            left=x;edge=point;
          }
          if(edge)label(s.fold>.95?'DapA（1本の鎖）':'ポリペプチド鎖',edge,-1,.105,'#b63445',s.fold>.95?'DapAの鎖':'鎖');
        }
        label('GroES（ふた）',[lidX+1.37,lidY+.68,1.28],1,.105,'#906014','GroES');
        label('GroEL（本体）',[-2.95,-1.28,1.1],-1,.81,'#136879','GroEL');
        if(s.trans>.25)label('反対側に ATP が結合',polar(3.35,step*1.5-.06,-.6),1,.81,'#7743a5','ATP');
        else if(s.bind>.35)label(s.hydrolysis>.5?'ADP ＋ リン酸':'ATP が結合',
          polar(3.35,step-.06,.63),1,.71,'#7743a5',s.hydrolysis>.5?'ADP ＋ リン酸':'ATP');
      }else{
        // One possible off-pathway association. Keep both chains separate
        // even when their exposed hydrophobic surfaces are in contact.
        const approach=smooth(.10,.61,f),turn=-.69+.22*sin(t*.75);
        const path=ClientChain.sample(.10*s.catch+.095*approach,t);
        const tip=path[49];
        const advance=.96*(1-approach)+.186;
        const left=path.map(([x,y,z])=>[x-tip[0]-advance,y-tip[1]+1.18*(1-approach),z-tip[2]]);
        const second=ClientChain.sample(.13+.081*approach,t+3.12);
        const right=second.map(point=>{
          const [x,y,z]=sub(point,second[49]);
          return [advance-x,-y*cos(turn)+z*sin(turn)-1.18*(1-approach),
                  y*sin(turn)+z*cos(turn)];
        });
        tube(left,.121,client);tube(right,.121,other);
        const a=left[49],b=right[49];
        sphere(a,.196,patch);sphere(b,.196,patch);
        label('折りたたみ途中の鎖',left[9],-1,.10,'#b63445','鎖 1');
        label('別の鎖',right[9],1,.10,'#534ea0','鎖 2');
        label(approach<.99?'露出した疎水性部分':'疎水性部分が接触',a,-1,.87,'#90550d','疎水性部分');
      }
      ctx.putImageData(surface.image,0,0);
      if(!labels)return;
      ctx.save();ctx.setTransform(d,0,0,d,0,0);
      const px=small?12:w>900?16:14;
      ctx.font='700 '+px+'px "Noto Sans JP",system-ui,sans-serif';
      ctx.lineCap='round';ctx.lineJoin='round';ctx.textBaseline='middle';
      for(const {text,p,side,level,color} of annotations){
        const span=ctx.measureText(text).width;
        const [X,Y]=screen(p),x=X/d,y=Y/d;
        if(x<0||x>w||y<0||y>h)continue;
        const pad=small?5:max(8,(w-830)/2);
        const tx=side===-1?pad:w-pad,ty=small?(level<.15?13:level>.75?h-16:h-54):h*level;
        const end=tx-side*(span+6);
        ctx.textAlign=side===-1?'left':'right';
        ctx.beginPath();ctx.moveTo(x,y);
        ctx.lineTo(end-side*min(31,w*.035),ty);ctx.lineTo(end,ty);
        ctx.strokeStyle='#ffffffd9';ctx.lineWidth=3.2;ctx.stroke();
        ctx.lineWidth=1.25;ctx.strokeStyle=color;ctx.stroke();
        ctx.beginPath();ctx.arc(x,y,3,0,2*PI);ctx.fillStyle=color;ctx.fill();
        ctx.strokeStyle='white';ctx.lineWidth=1.3;ctx.stroke();
        ctx.lineWidth=4;ctx.strokeText(text,tx,ty);ctx.fillText(text,tx,ty);
      }
      ctx.restore();
    };
  }
  return {viewer};
})();
