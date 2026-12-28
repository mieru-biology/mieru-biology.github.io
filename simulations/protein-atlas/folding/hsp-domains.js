/* Schematic Hsp70 cycle. The NBD has two lobes with two subdomains each.
   The SBD beta sandwich and helical lid dock against different faces of
   the NBD in the ATP state. The linker remains attached upon undocking.
   See Hsp70 family overview, PMC4837186. */
window.HspDomains = (()=>{
  'use strict';
  const {cos,sin,PI,abs}=Math;
  const section=Array.from({length:9},(_,i)=>[cos(i*PI/4),sin(i*PI/4)]);
  const sky=[74,158,218],navy=[44,105,173],aqua=[32,175,166],mint=[63,201,173];
  return function({f,degrade,closed,bind,release,hsp,atp,deep,blue,teal,blob,bead,tag,nt,link,
                   plus,minus,mix,unit,times,cross,ease,screen,narrow,d,vertex,surface}){
    // Thin, rounded ribbons. Width follows the helix axis or runs across a strand.
    function ribbon(count,paint,sample){
      let last;
      for(let i=0;i<=count;i++){
        const [p,u,v,w,t]=sample(i/count);
        const row=section.map(([a,b])=>{
          const q=plus(p,plus(times(u,w*a),times(v,t*b)));
          return vertex(q,unit(plus(times(u,t*a),times(v,w*b))),paint);
        });
        if(last)surface.join(last,row);
        last=row;
      }
    }
    function helix(a,b,turns,r,paint,phase=0){
      const axis=unit(minus(b,a)),u=unit(cross([0,0,1],axis)),v=cross(axis,u);
      const pitch=Math.hypot(...minus(b,a))/turns;
      ribbon(turns*10,paint,t=>{
        const angle=2*PI*turns*t+phase;
        const radial=plus(times(u,cos(angle)),times(v,sin(angle)));
        const across=unit(minus(axis,times(cross(axis,radial),pitch/(2*PI*r))));
        return [plus(mix(a,b,t),times(radial,r)),across,radial,
          pitch*.43*(.1+.9*ease(0,.06,t)*(1-ease(.94,1,t))),r*.32];
      });
    }

    const exchange=degrade?(f-.645)*3.4:f-.438;
    const leave=ease(0,.033,exchange),arrive=ease(.03,.062,exchange);
    const hydro=ease(.304,.343,f),out=ease(.317,.408,f);
    const gap=(leave-arrive)*.2+closed*.055;
    const approach=bind*(1-release)*(1-closed);
    const center=hsp([-1.94-.53*closed,-1.42-.82*closed-.41*approach,-.46+.36*closed-.66*approach]);
    const at=p=>plus(center,p);
    // A continuous interdomain linker is exposed when the two domains separate.
    link([at([.82,-.07,.03]),hsp([-1.12,-1.28-.66*closed-.26*approach,-.38-.53*approach]),
      hsp([-.67,-1.02,-.52]),hsp([-.4,-.61,-.35])],.106,deep);

    // Nucleotide-binding domain. The cleft widens transiently during exchange.
    blob(at([-.47,-.47,-.08]),[.94,.83,.95],blue,4,.26,.93);
    blob(at([ .44,-.51, .04]),[.87,.78,.86],navy,5,-.42);
    blob(at([-.79-gap,.4,0]),[.68,.89,.77],navy,3,-.34);
    blob(at([ .68+gap,.42,-.07]),[.61,.79,.79],blue,1,.26);
    blob(at([-.3,-.34,.42]),[.69,.51,.54],blue,2,-.46);
    blob(at([ .16,-.09,-.34]),[.48,.68,.63],deep,4,.18,.76);
    helix(at([-1.16-gap,.86,.56]),at([-.76-gap,.1,.84]),3,.133,sky);
    helix(at([ .9+gap,.64,.66]),at([.48+gap,-.02,.74]),3,.116,sky);
    helix(at([-.54,-.9,.81]),at([.29,-.74,.91]),3,.13,sky);

    // ATP and ADP share the same pocket. Only the terminal phosphate departs
    // at hydrolysis. The subsequent nucleotide exchange is a separate event.
    function nucleotide(p,scale,ATP,visible){
      if(scale<.02)return;
      blob(p,times([.35,.34,.29],scale),atp,2,-.35);
      if(visible)nt(ATP?'ATP':'ADP',p,ATP?'#6040a2':'#904284');
    }
    if(leave<1){
      const p=at([-.04-1.71*leave,.32-.31*leave,.67+.61*leave]);
      nucleotide(p,1-ease(.71,1,leave),hydro<.3,leave<.84);
      if(hydro>0&&out<1){
        const pi=at([-.13-2.21*out,.62+.73*sin(PI*out)+.42*out,.84+.63*out]);
        bead(pi,.18*hydro*(1-ease(.78,1,out)),[181,119,221]);
        const a=screen(p),b=screen(pi);
        if(out<.94&&(abs(a[1]-b[1])>d*(narrow?18:25)||abs(a[0]-b[0])>d*(narrow?29:38)))
          nt('Pi',pi,'#8e479e');
      }
    }
    if(arrive>0){
      const t=1-arrive;
      nucleotide(at([-.04-1.63*t,.32+.67*t,.67+.55*t]),ease(0,.22,arrive),true,arrive>.16);
    }

    // Two beta sheets support the central groove. Loops on either edge draw
    // inward around the exposed substrate segment as ATP is hydrolysed.
    const tilt=.16-.13*closed;
    const beta=([x,y,z])=>hsp([x*cos(tilt)-y*sin(tilt),y*cos(tilt)+x*sin(tilt),z]);
    blob(beta([0,-.72,-.07]),[1.15,.49,.58],deep,2,tilt,.87);
    for(const side of [-1,1]){
      for(let i=0;i<4;i++){
        const x=(i-1.5)*.43,dir=i%2===0?side:-side;
        ribbon(10,(i%2===0)?aqua:teal,t=>{
          const k=dir*(t-.5), y=-.76+k*.88;
          const p=beta([x+.21*k,y,side*(.51-.18*k*k-.06*x*x)]);
          const w=.15+.065*ease(.6,.7,t)-.21*ease(.7,1,t);
          return [p,[cos(tilt+.22),sin(tilt+.22),0],[0,0,side],w,.061];
        });
      }
      for(const i of [-1,1]){
        const z=side*(.42-.15*closed);
        link([beta([i*.75,-.4,side*.37]),beta([i*.65,-.245,z]),
          beta([i*.41,-.16+.075*closed,z]),beta([i*.22,-.29,z]),beta([i*.18,-.41,side*.42])],.098,teal);
      }
    }

    // The open lid folds back against the NBD. Its long helix pivots over
    // the groove before the bundle settles above the peptide.
    const shut=ease(.315,.382,f)*(1-ease(.057,.101,exchange));
    const a=.03+(1-shut)*2.83;
    const origin=hsp([-.83,.11+.34*shut-.36*approach,-.71+.64*shut-.49*approach]);
    const lid=([x,y,z])=>plus(origin,[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),z]);
    const hinge=beta([-.83,-.54,-.42]);
    link([hinge,lid([0,0,0])],.066,deep);
    helix(hinge,lid([0,0,0]),2,.102,teal);
    helix(lid([0,0,0]),lid([2.06,.04,0]),6,.164,aqua);
    helix(lid([1.92,.31,.17]),lid([.66,.31,.19]),4,.15,mint,PI);
    helix(lid([.63,.27,-.22]),lid([1.84,.36,-.18]),4,.15,teal);
    helix(lid([1.55,.57,-.05]),lid([.72,.61,.01]),3,.131,aqua,PI);
    link([lid([2.05,.2,0]),lid([2.13,.28,.16]),lid([1.92,.44,.17])],.066,teal);
    link([lid([.66,.47,.19]),lid([.51,.38,.06]),lid([.63,.41,-.22])],.072,teal);
    link([lid([1.83,.51,-.18]),lid([1.77,.65,-.14]),lid([1.55,.7,-.05])],.062,aqua);

    if(!degrade||f<.687){
      tag('ATP結合ドメイン',at([-.56,-.64,.66]),-1,2,'#265b93','ATP結合部');
      if(!degrade||f<.45)
        tag('基質結合ドメイン',beta([.45,-.8,.52]),1,2,'#09696d','鎖をつかむ部分');
    }
    if(f>=.307&&f<(degrade?.438:.53)){
      const label=shut>.92?'閉じたふた':f<.438?'閉じるふた':'開くふた';
      tag('αヘリックスのふた',lid([1.21,.48,.23]),1,0,'#08715c',label);
    }
  };
})();
