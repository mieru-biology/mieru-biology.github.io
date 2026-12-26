// 1本の倒木を同じ位置で追う。t は倒れてからの経過時間を分解期間で割った値。
function paintLog(c, length, girth, t, id, kind, detailed=false) {
  if (t>=1 || !(length>0 && girth>0)) return;
  c.save();
  const pi=Math.PI, tau=2*pi, W=100*length/girth, b=24, L=W-b;
  c.scale(girth/100,girth/100);
  c.lineCap=c.lineJoin='round';
  const alpha=c.globalAlpha;
  const sm=(a,z)=>{let v=Math.max(0,Math.min(1,(t-a)/(z-a)));return v*v*(3-2*v)};
  let s=(id+13)*276071;
  const seed=i=>s=Math.imul(id+13,276071)+i*13729, r=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
  const fade=v=>{c.globalAlpha=alpha*Math.min(1,Math.max(0,v))};
  const poly=(v,f,stroke,w=1)=>{c.beginPath();for(let p of v)c.lineTo(...p);c.closePath();
    if(f){c.fillStyle=f;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}};
  const oval=(x,y,a,d,f,rot=0)=>{c.beginPath();c.ellipse(x,y,a,d,rot,0,tau);c.fillStyle=f;c.fill()};
  const line=(v,f,w)=>{c.beginPath();for(let p of v)c.lineTo(...p);c.strokeStyle=f;c.lineWidth=w;c.stroke()};
  const grad=(y,h,colors)=>{let g=c.createLinearGradient(0,y,0,y+h);colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g};
  const pine=kind==='pine', upper=x=>-99+34*(x-b)/L+2.6*Math.sin(x*.024+id)+1.4*Math.sin(x*.16);
  const collapse=sm(.27,.74), broken=sm(.37,.58);
  const woodTint=pine?['#e5ab64','#b36f3a','#99502e','#592e1f','#372119']:['#c3a573','#907350','#684c37','#493225','#30201a'];
  fade(.51*(1-sm(.43,.89)));
  oval(W*.505,-1,W*.503,10,'#1c110c');
  // Coarse woody debris becomes a scatter of fine particles below the surface.
  if(t>.25){
    seed(95);
    for(let i=0;i<(detailed?430:27);i++){
      let u=r(),v=r(),j=r(),from=.25+.39*j,drop=sm(from,.90+.09*u),f=sm(from,from+.09)*(1-sm(.87+.07*v,1));
      let a=(detailed?1.5:4)+r()*(detailed?6:9),x=W*u+(v-.5)*50*drop,y=-3+(8+86*r())*drop;
      let rot=r()*pi,fill=['#dbac6e','#aa7841','#875138','#502d1b','#301c17'][i%5];
      if(f<.002)continue;
      fade(f*(.93-.48*drop));oval(x,y,a*(1-.42*drop),a*.46,fill,rot);
    }
  }
  // Bark, resin streaks and snapped secondary limbs.
  if(t<.62){
    seed(7);
    c.save();c.translate(0,5*collapse);c.scale(1,1-.40*collapse);
    const visible=1-sm(.4,.62);
    fade(visible);
    for(let i=0;i<5;i++){
      const x=b+L*(.085+.161*i+.145*r()),y=upper(x)+12,h=(18+53*r())*(1-.84*sm(.13,.45)),dx=(.42+r()*.68)*h;
      const d=7+r()*5;
      poly([[x-d,y+6],[x+dx*.27-d*.62,y-.5*h],[x+dx-d*.4,y-h],[x+dx+2,y-h+3],[x+dx+d*.48,y-h],[x+dx*.41+d*.75,y-.39*h],[x+d,y+9]],pine?'#7b4529':'#503a28','#38251c',1.5);
      line([[x-d+1,y],[x+.3*dx-.62*d,y-.49*h],[x+dx-.33*d,y-h]],'#d99555',2.7);
      oval(x+dx,y-h,d*.53,2.9,'#f1c380',.35);
      if(i%2)line([[x+dx*.39,y-.4*h],[x+dx*1.13,y-.58*h],[x+dx*1.42,y-.7*h]],'#69412c',4);
    }
    seed(9);
    let v=[];
    const steps=detailed?85:28;
    for(let j=0;j<=steps;j++){let x=b+L*j/steps;v.push([x,upper(x)+r()*4-2])}
    const top=v.slice();
    for(let j=steps;j>=0;j--)v.push([b+L*j/steps-2,r()*6-5]);
    poly(v,grad(-99,97,woodTint),'#37261a',2);
    c.save();c.clip();
    for(let i=0;i<(detailed?355:26);i++){
      let x=b+r()*L,y=upper(x)*r(),a=8+61*r(),h=1+9*r(),q=r()*6-3;
      let vv=[[x,y],[x+12,y-h*.4],[x+a*.64,y-h*.7+q],[x+a,y+q],[x+a*.69,y+h*.39+q],[x+.23*a,y+.29*h]];
      poly(vv,['#ffca7133','#3c1c1270','#4c291f85','#ffc88753','#e09c4f49'][i%5]);
      if(i%4===0)line(vv.slice(0,4),'#f5bb7a7a',1.2);
    }
    for(let i=0;i<(detailed?82:7);i++){
      let x=b+r()*L,y=upper(x)*r(),z=[[x,y]];
      for(let j=1;j<7;j++)z.push([x+=2+11*r(),y+=(r()-.48)*6]);
      line(z,'#24150f99',1+r()*2);
    }
    if(detailed){
      for(let i=0;i<5;i++){
        let x=b+L*(.06+.18*i+.11*r()),y=upper(x)*(.28+.46*r()),size=.51+.53*r();
        for(let j=3;j>0;j--)oval(x,y,7*j*size,3.2*j*size,['','#462820','#c1834f','#68452d'][j],.09);
      }
    }
    fade(visible*sm(.1,.54)*.54);c.fillStyle='#432418';c.fillRect(0,-114,W,120);
    c.restore();fade(visible);line(top,'#efc07d99',2);
    // Uneven concentric growth rings on the broken base.
    seed(31);
    for(let j=0;j<(detailed?15:4);j++){
      let a=1-j*(detailed?.063:.25),rr=[];
      for(let k=0;k<37;k++){
        let th=tau*k/37,g=1+.025*Math.sin(5*th+id)+(r()-.5)*(j?.04:.15);
        rr.push([b+Math.cos(th)*24*a*g-3*(1-a),-50+Math.sin(th)*49*a*g+4*(1-a)]);
      }
      poly(rr,j===0?'#5b361e':j===1?'#efd39b':j===4?'#d39760':null,j===0?'#372218':'#7c411f95',j<=1?2:1);
    }
    line([[16,-88],[21,-65],[18,-58],[22,-46],[26,-47],[30,-26],[42,-21]],'#683820',2);
    if(t>.04){fade(visible*.65*sm(.04,.48));oval(b,-50,23,48,'#482f1c')}
    c.restore();
  }
  // Cracks divide the trunk into coarse angular pieces. Each piece settles separately.
  if(t>.23&&t<.93){
    seed(62);
    const n=detailed?14:9;
    let xs=[4];
    for(let i=1;i<n;i++)xs.push(W*(i+.42*(r()-.5))/n);
    xs.push(W);
    for(let j=0;j<n;j++){
      const x=xs[j],w=xs[j+1]-x,k=r(),depth=sm(.31+.18*k,.79+.13*k);
      const y=-upper(x)*(1-.17*collapse),g=w*(.5-.18*depth);
      const tint=['#6c4227','#774d30','#895735','#794325','#553424'][j%5];
      c.save();c.translate(x+w*.5+depth*(12-24*r()),1+depth*13);
      c.rotate((r()-.5)*1.08*depth);c.scale(1-.24*depth,1-depth*.79);
      const v=[[-g,0],[-g*.82,-y*.27],[-g*1.04,-y*.44],[-g*.81,-y*.68],[-g,-y*.94],[-.13*g,-y],[g*.86,-y*.87],[g*.8,-y*.63],[g,-y*.36],[g*.89,1]];
      fade(sm(.34+.10*k,.55)*(1-sm(.68+.12*k,.93)));
      poly(v,grad(-y,y,['#bb8552',tint,'#3f2017']),'#382314',2);
      for(let i=1;i<5;i++){
        let dy=-y*i/6;
        line([[-g*.69,dy],[0,dy-3],[g*.82,dy+2]],i%2?'#421d13af':'#ffcd823d',i%2?2:3);
      }
      fade(sm(.23+.11*k,.51)*(1-sm(.62,.92)));
      line(v.slice(1,5),'#24140e',1+4*broken);
      c.restore();
    }
  }
  // A gradual cover of moss and clusters of shelf fungi on damp wood.
  if(t>.05&&t<.83){
    const cover=sm(.05,.30)*(1-sm(.46,.665)),fungi=sm(.08,.29)*(1-sm(.41,.7));
    seed(42);
    for(let i=0;i<(detailed?248:33);i++){
      let x=b+L*r(),y=upper(x)*(1-.3*collapse)*(1-sm(.5,.88)*.91);
      let a=(4+r()*9)*cover;
      if(Math.cos(28*x/L)+.36<0)continue;
      fade(cover);oval(x,y,a*1.34,a*.71,'#42601e');
      oval(x-1,y-a*.46,a,a*.65,i%2?'#86a438':'#63862e');
      if(detailed)oval(x-2,y-a*.81,a*.58,a*.35,'#b2c859');
    }
    if(fungi>.01){
      seed(44);
      for(let j=0;j<3;j++){
        const px=b+L*(.095+.304*j+.16*r()),py=upper(px)*(.57+.21*r()-.16*collapse)*(1-sm(.5,.86)*.91);
        for(let i=0;i<3;i++){
          const x=px+(i===1?17:-11)+6*r(),y=py+i*11;
          const a=18*fungi*(.7+.55*r())*(detailed?1:1.6);
          fade(fungi);oval(x+3,y+4,a,a*.48,'#3723189c',.09);
          oval(x,y,a*1.04,a*.5,'#f3ddab',.11);
          oval(x,y-3,a*.94,a*.40,'#aa5a32',.11);
          oval(x,y-4,a*.7,a*.32,'#e4a362',.11);
          oval(x,y-5,a*.49,a*.21,'#7e4930',.11);
        }
      }
    }
  }
  if(detailed&&t>.10&&t<.86){
    seed(18);fade(sm(.1,.38)*(1-sm(.54,.86))*.94);
    function thread(x,y,angle,len,k){
      let v=[[x,y]];
      for(let j=0;j<5;j++){
        angle+=(r()-.5)*1.22;
        x+=Math.cos(angle)*len/5;y+=Math.sin(angle)*len/5;
        v.push([x,y]);
        if(k>0&&(j===1||j===3))thread(x,y,angle+(j===1?1:-1)*(.45+.9*r()),len*.58,k-1);
      }
      line(v,'#fff4db',.56+k*.39);
    }
    for(let i=0;i<9;i++)thread(b+L*(.07+.85*r()),-r()*13,pi*(.1+.75*r()),13+27*r(),2);
  }
  if(t>.39){
    seed(21);
    for(let j=0;j<(detailed?175:20);j++){
      const x=W*r(),dy=-upper(x)*(.08+.53*r()),k=r(),d=sm(.38+.26*k,.80+.17*k),a=(detailed?4+12*r():9+23*r())*(1-.74*d);
      const y=-dy*(1-d)*(1-sm(.54,.74))+27*r()*d;
      fade(sm(.39+.27*k,.73)*(1-sm(.73+.11*k,.99))*(1-.64*d));
      poly([[x-a,y+2],[x-.53*a,y-.49*a],[x+.4*a,y-.57*a],[x+a,y],[x+.2*a,y+.26*a]],['#ac6d3b','#60351e','#4b2b1d','#c58a52'][j%4]);
    }
  }
  c.restore();
}
