/* One 19S regulatory particle and a four-ring 20S core. The profile and
 * subunit surfaces are schematic. Cut and full views use the same axis,
 * substrate path and cleavage times, so a paused event can be inspected. */
window.HspProteasome=(()=>{
  'use strict';
  const {min,max,PI,cos,sin,abs,floor,atan2}=Math;
  const models=new Map();
  // Sweep a rounded cross section through each subunit's angular span.
  // The two sides of the longitudinal section have closed, lit faces.
  const profile=[
    [-.92,.84],[-.72,.98],[-.34,1],[0,1],[.34,1],[.72,.98],[.92,.84],[1,.52],[1,-.59],
    [.92,-.88],[.71,-1],[.33,-1],[0,-1],[-.33,-1],[-.71,-1],[-.92,-.88],[-1,-.59],[-1,.52]
  ];
  function build(cut,barrel,minus,cross,unit){
    const mesh=[];
    function layer(x,width,n,outer,bore,bulge,tint,twist,seed){
      const delta=2*PI/n;
      for(let k=0;k<n;k++){
        const lo=(k+twist)*delta,hi=lo+delta;
        const a=cut?max(PI,lo-.014):lo-.014,b=cut?min(2*PI,hi+.014):hi+.014;
        if(b-a<.02)continue;
        const seedAngle=k*2.37+seed;
        const steps=[[0,0],[0,.84],[.012,.93],[.05,.98],[.17,1],[.34,1],[.5,1],
          [.66,1],[.83,1],[.95,.98],[.988,.93],[1,.84],[1,0]];
        const rows=steps.map(([t,scale])=>{
          const angle=a+t*(b-a),end=(a===PI&&t===0)||(b===2*PI&&t===1);
          return profile.map(([u,v])=>{
            const xn=u*scale;
            const wave=sin(7*angle+seedAngle+xn*2)+.5*cos(14*angle-4*xn);
            const rIn=bore+bulge*xn*xn;
            const rOut=outer+.043*wave+.05*(1-xn*xn);
            const r=rIn+(rOut-rIn)*(.5+.5*v*scale);
            const theta=angle+(end?0:.025*xn*sin(seedAngle)*(cut?abs(sin(angle)):1));
            const dx=x+.5*(width+.058)*xn+.012*wave;
            return barrel(dx,r*cos(theta),r*sin(theta));
          });
        });
        const count=profile.length;
        const rendered=rows.map((row,i)=>{
          const line=row.map((p,j)=>{
            const around=minus(rows[min(i+1,rows.length-1)][j],rows[max(0,i-1)][j]);
            const along=minus(row[(j+1)%count],row[(j+count-1)%count]);
            const section=cut&&((a===PI&&i<2)||(b===2*PI&&i>=rows.length-2));
            const normal=section?unit(minus(barrel(0,0,1),barrel(0))):unit(cross(around,along));
            const shade=section?1.04:(profile[j][1]<-.7?.83:1)*(.97+.045*cos(seedAngle))*(.93+.07*steps[i][1]);
            return [p,normal,tint,shade];
          });
          line.push(line[0]);
          return line;
        });
        mesh.push(rendered);
      }
    }
    // The two tiers of the six ATPase subunits border the 20S entry gate.
    layer(.31,.64,6,.95,.35,.03,[57,182,181],.2,1);
    layer(1.04,.85,6,1.21,.35,.04,[29,146,159],.35,2);
    // Outer alpha rings have a narrow portal, inner beta rings form a
    // common catalytic chamber. Each core ring comprises seven subunits.
    layer(1.94,.96,7,1.35,.64,-.28,[81,160,218],.18,3);
    layer(2.89,.95,7,1.39,.84,-.17,[64,113,185],.30,4);
    layer(3.84,.95,7,1.39,.84,-.17,[64,113,185],.18,5);
    layer(4.79,.96,7,1.35,.64,-.28,[81,160,218],.30,6);
    return mesh;
  }
  return function({f,pass,feed,barrel,axis,mapped,path,segments,spline,red,plus,minus,mix,unit,times,cross,blob,tube,bead,tag,ease,cut,vertex,surface}){
    const origin=barrel(0);
    const key=[cut,...origin,...axis].join();
    if(!models.has(key))models.set(key,build(cut,barrel,minus,cross,unit));
    const follow=ease(.826,.931,f);
    const shift=plus(times([6,-4,-.7],1-pass),times([-1.59,.66,0],follow));
    const bp=(x,y=0,z=0)=>plus(barrel(x,y,z),shift);
    const tilt=atan2(axis[1],axis[0]);
    for(const rows of models.get(key)){
      let previous;
      for(const row of rows){
        const current=row.map(([p,n,color,shade])=>vertex(plus(p,shift),n,color,shade));
        if(previous)surface.join(previous,current);
        previous=current;
      }
    }
    // Asymmetric 19S lid and receptor domains around the ATPase motor.
    const blue=[19,136,151],pale=[48,166,168];
    for(const [x,y,z,rx,ry,rz,r,seed] of [
      [.1,.94,-.64,.72,.46,.53,.34,2],[.54,1.32,-.18,.82,.48,.54,.32,3],
      [1.08,1.5,-.57,.54,.41,.53,-.27,5],[-.12,1.2,.09,.52,.34,.45,.39,6],
      [.62,1.71,-.06,.45,.29,.42,-.09,1],[.88,-1.13,-.62,.6,.49,.47,.28,4]
    ])blob(bp(x,y,z),[rx,ry,rz],seed%2?blue:pale,seed,tilt+r);
    if(pass>.84)tag('プロテアソーム',bp(3.88,1.19,.09),1,0,'#295d90');
    if(f>.926)tag('19S 調節粒子',bp(.66,1.44,.27),-1,0,'#117278','調節粒子');

    // Advance one continuous chain. The first break occurs only after the
    // substrate reaches the catalytic chamber. Each departing piece starts
    // exactly where it was severed, preserving continuity on reverse seek.
    const site=3.04,portion=1.24,count=7,total=count*portion;
    const first=.846,interval=.016,speed=portion/interval;
    const elapsed=f-.779,ramp=2*(first-.779-(site+portion)/speed);
    const head=speed*(elapsed<ramp?.5*elapsed*elapsed/ramp:elapsed-.5*ramp);
    const done=max(0,min(count,floor((f-first)/interval+1.0000001)));
    if(cut){
      // Enlarge one beta-ring catalytic site to make the cleavage visible.
      const when=f-first-(done-1)*interval;
      const flash=done>0&&done<count?1-ease(.0005,.006,when):0;
      blob(bp(site,-.732,-.04),[.33,.227,.23],[212,135,38],2,tilt);
      bead(bp(site,-.526,.006),.122+.043*flash,mix([250,180,48],[255,252,180],flash));
      if(f>=.856&&f<.948)tag('ペプチド結合の切断部位',bp(site,-.53,.176),-1,2,'#995100','切断部位');
    }
    if(!feed)return;
    const through=x=>{
      if(x<0){
        const sample=max(0,min(segments,segments*(1+x/total)));
        const coil=plus(mapped(spline(path,sample)),shift);
        return mix(coil,bp(.83*x),ease(-1.3,0,x)*ease(0,.055,feed));
      }
      const bend=ease(2.31,site,x)*(1-ease(site,4.16,x));
      const wave=ease(0,.5,x)*(1-ease(2.16,2.6,x));
      return bp(x,-.34*bend+wave*.054*sin(5*x-110*f),.046*wave*cos(x*3-f*77));
    };
    if(done<count){
      const lower=head-total,upper=head-done*portion;
      const size=max(16,Math.ceil(segments*(upper-lower)/total));
      const chain=Array.from({length:size+1},(_,i)=>through(lower+(upper-lower)*i/size));
      const atEntry=.126*.72; // match the incoming chain at the end of the approach
      tube(chain,atEntry+(.105-atEntry)*ease(0,.055,feed),red);
      if(feed>.035&&f<.856)tag('引き込まれる鎖',chain[floor(size*.34)],-1,2,'#ac3246','引き込み');
    }
    for(let i=0;i<done;i++){
      const dt=f-first-i*interval;
      // Let the whole fragment pass the gate before curving away. Stagger
      // the free trajectories so consecutive fragments remain distinct.
      const leave=.019,velocity=119,radius=.82,turn=(PI+tilt)*radius/velocity;
      const distance=portion*.5+min(leave,dt)*velocity;
      const theta=max(0,min(PI+tilt,(dt-leave)*velocity/radius));
      const exit=bp(site+distance);
      const arc=plus(exit,[radius*(sin(tilt)-sin(tilt-theta)),radius*(cos(tilt-theta)-cos(tilt)),0]);
      const t=min(1,max(0,(dt-leave-turn)/(.072-.009*i)));
      const u=t*(1+t*(1-t));
      const target=[-4.05+1.16*i,-2.76+.344*sin(i*2.45),.48*cos(i*1.87)];
      const center=mix(arc,target,u);
      const angle=tilt-theta+u*(1.2*sin(2.17*i+.14));
      const curl=ease(.01,.04,dt);
      const product=Array.from({length:17},(_,j)=>{
        const d=j/16,axial=(d-.5)*portion;
        const x=axial*(1-.29*curl),y=.146*sin(6.28*d+i)*curl;
        const bent=plus(center,[x*cos(angle)-y*sin(angle),x*sin(angle)+y*cos(angle),.083*cos(5*d)*curl]);
        return mix(through(site+distance+axial),bent,ease(.006,.017,dt));
      });
      tube(product,.105,red);
      if(i===max(0,min(count-1,floor((f-first-.034)/interval)))&&f>=.88)tag('短いペプチド',product[8],1,2,'#ac3246');
    }
  };
})();
