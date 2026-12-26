// Procedural field-guide silhouettes. The foliage brushes are shared by all individuals.
var treeSprite = (() => {
  const brushes = new Map();
  const TAU = 2*Math.PI;
  const clamp = (x,lo,hi) => Math.max(lo,Math.min(hi,x));
  const canvas = (w,h) => Object.assign(document.createElement('canvas'), {width:w,height:h});
  function seed(s){
    let a = s>>>0;
    return () => ((a=(Math.imul(a,1664525)+1013904223)>>>0)/4294967296);
  }
  const palette = {
    pine:['#233820','#304724','#415b26','#536d2e','#66803b','#779745','#8eac4d','#a4bc58','#b6c864','#c9d574','#e2e894'],
    oak:['#082726','#0b3530','#0f423d','#135347','#176151','#206f57','#2a8264','#37926a','#52a875','#83bd80','#bad887'],
    shrub:['#163427','#234d34','#315f35','#426f35','#588338','#73973e','#89ab44','#a5bc4c','#bdd263','#d9df78','#ecea9b']
  };
  function brush(k,v,light,coarse){
    const key=k+':'+v+':'+light+':'+coarse;
    if (brushes.has(key))return brushes.get(key);
    const r=seed(1784+877*v+43*light+753*k.length+7*coarse),
      p=k==='pine', oak=k==='oak', c=canvas(150,135), g=c.getContext('2d'),
      ink=i=>palette[k][clamp(Math.round(i),0,10)];
    g.scale(.75,.75);g.translate(100,90);
    const lobes=[], count=p?32:coarse?7:11;
    for(let j=0;j<count;j++){
      let a=j*2.4+v, t=.87*Math.sqrt(j/count), x=76*t*Math.cos(a)+(r()-.5)*16,
        y=(p?36:53)*t*Math.sin(a)+(r()-.5)*14+.003*x*x,
        z=light-y*.036-x*.013+(r()-.5)*1.6;
      lobes.push({x,y,z,a});
    }
    lobes.sort((a,b)=>b.y-a.y);
    g.lineCap='round';
    if (p){
      for (let {x,y,z} of lobes){
        const dir=x*.013+(r()-.5)*1.1, len=(12+r()*14)*(coarse?1.28:1);
        g.strokeStyle=ink(z-2);
        g.lineWidth=2.5;
        g.beginPath();g.moveTo(x,y+3);g.lineTo(x*.52,y*.4+23);g.stroke();
        for(let layer=0;layer<3;layer++){
          g.beginPath();
          for(let i=0;i<(layer===0?15:9);i++){
            let a=dir+(r()-.5)*2.4, l=len*(.54+.55*r());
            g.moveTo(x,y+3);
            g.lineTo(x+Math.sin(a)*l,y-Math.cos(a)*l);
          }
          g.lineWidth=(layer===0?3.4:layer===1?2.1:1.16)*(coarse?1.3:1);
          g.strokeStyle=ink(z-1.8+layer*1.4);g.stroke();
        }
      }
    }else{
      for(let {x,y,z} of lobes){
        const angle=r()*TAU, radius=coarse?23:21;
        if (!coarse || oak){
          g.beginPath();
          for(let j=0;j<12;j++){
            const a=angle+j*TAU/12, d=radius*(.52+.48*r());
            g.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d);
          }
          g.closePath();g.fillStyle=ink(z-1.8);g.fill();
        }
        for(let j=0;j<(coarse?9:23);j++){
          const a=angle+j*2.4, d=radius*(.34+.8*r()), dx=Math.cos(a)*d, dy=Math.sin(a)*d,
            X=x+dx,Y=y+dy, l=(coarse?28:15)*(r()*.57+.52),
            t=Math.atan2(dy+8,dx+x*.085)+(r()-.5)*1.75,
            u=l*Math.cos(t), w=l*Math.sin(t),
            f=(oak?.27:.39)*(.7+.5*r()), col=z-.059*dy+(r()-.58)*3.3;
          const bx=X-u*.5,by=Y-w*.5,ex=X+u*.5,ey=Y+w*.5;
          g.fillStyle=ink(col);
          g.beginPath();g.moveTo(bx,by);
          g.quadraticCurveTo(X-w*f,Y+u*f,ex,ey);
          g.quadraticCurveTo(X+w*f,Y-u*f,bx,by);g.fill();
          if(coarse||r()<.28){
            g.beginPath();g.moveTo(bx,by);g.quadraticCurveTo(X+w*f,Y-u*f,ex,ey);g.fillStyle=ink(col+1.35);g.fill();
          }
        }
      }
    }
    brushes.set(key,c); return c;
  }
  return function treeSprite(kind,variant,maturity,damage=0){
    const p=kind==='pine', s=kind==='shrub', m=maturity|0, sap=m===0,
      r=seed(27413*(variant+1)+7489*m+(p?151:s?738:69)),
      rn=(l,h)=>l+(h-l)*r(), flip=()=>r()<.5?-1:1,
      c=canvas(600,660),g=c.getContext('2d'),
      branches=[],sprays=[];
    const lerp=(a,b,t)=>a+(b-a)*t;
    const pt=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];
    const offset=(a,x,y)=>[a[0]+x,a[1]+y];
    function spray([x,y],width,height,sun,rot=0,layer=0){
      sprays.push({x,y,width,height,sun:clamp(Math.round(sun),1,7),
        rot,layer:layer+rn(-.08,.08),v:(r()*3)|0});
    }
    function limb(points,base,tip,layer=0){
      branches.push({points,base,tip,layer});
    }
    function twig(a,b,base,layer=0){
      const span=b[0]-a[0];
      const mid=offset(pt(a,b,rn(.36,.68)),rn(-6,6),rn(-4,5)+Math.abs(span)*.065);
      limb([a,mid,b],base,.45,layer);
      return mid;
    }
    const lean=rn(-30,30), bow=rn(9,p?24:18)*flip(), phase=rn(0,6);
    function stem(y){
      const t=(650-y)/600;
      return [300+t*lean+bow*Math.sin(t*4.5)*t+Math.sin(t*13+phase)*5*t,y];
    }
    function trunk(end,base){
      const points=[];
      for(let j=0;j<=14;j++)points.push(stem(lerp(650,end,j/14)));
      limb(points,base,1.6,0);
      for(const f of [-1,1]){
        const width=base*rn(.9,1.55);
        limb([stem(650-base*2.3),[300+base*.47*f,640],[300+width*f,650]],base*.6,.6,0);
      }
    }
    function pine(){
      const base=[9,16,24][m], end=65, bottom=[567,482,372][m]+rn(-22,20),
        span=[132,170,208][m]*rn(.85,1.09);
      trunk(end,base);
      // A few persistent dead laterals beneath the live crown.
      for(let j=0;j<2+m*2;j++){
        let y=rn(bottom-20,Math.min(582,bottom+152)), a=stem(y), sign=flip();
        const b=offset(a,rn(18,60)*sign,rn(-35,22)), d=twig(a,b,base*rn(.1,.22));
        twig(d,offset(d,rn(7,21)*sign,rn(-23,-4)),1.6);
      }
      const levels=sap?9:8;
      for(let i=0;i<levels;i++){
        const t=i/levels, y=lerp(bottom,114,t);
        const sign0=flip();
        for(let side=0;side<2;side++){
          const sign=side?-sign0:sign0, front=r()>.54?1:-1;
          if(side && r()<(m===2?.27:.13))continue;
          const a=stem(y+rn(-16,16)),
            length=span*rn(.63,1.1)*(.71+.35*Math.sin(Math.PI*t))*(1-t*.38),
            lift=rn(23,61)+t*9+(sap?24:0), fall=rn(-3,11),
            b=offset(a,sign*length*.36,fall-lift*.28),
            d=offset(a,sign*length*.73,rn(-15,10)-lift*.48),
            e=offset(a,sign*length,-lift);
          limb([a,b,d,e],base*rn(.24,.4)*(1-.4*t),.8,front);
          const n=sap?3:5;
          for(let j=0;j<n;j++){
            let u=j/(n-1),
              root=u<.5?pt(b,d,2*u):pt(d,e,(u-.5)*2),
              tip=offset(root,sign*rn(-12,20),rn(-29,-7)),
              size=(sap?62:98)*rn(.71,1.29)*(1-.23*t),
              sun=4.4+1.65*t-rn(0,1.82)-sign*.48;
            twig(root,tip,2.6,front);
            spray(tip,size,size*rn(.74,1.12),sun,rn(-.28,.24)-sign*.12,front);
          }
        }
        if(r()>.24){
          const centre=offset(stem(y),rn(-42,42),rn(-62,-15));
          twig(stem(y),centre,3.5,1);
          spray(centre,rn(87,129),rn(72,112),rn(2.2,4.7)+t,rn(-.28,.28),1);
        }
      }
      if(!sap){
        for(let j=0;j<9;j++){
          const y=rn(106,bottom-45), a=stem(y+29),
            b=offset(stem(y),rn(-102,102),rn(-17,24));
          twig(a,b,rn(2.2,4.1),-1);
          spray(b,rn(81,129),rn(64,106),rn(2.2,4.5),rn(-.27,.27),-1);
        }
      }
      for(let j=0;j<7;j++){
        let u=j/6, x=(u-.5)*rn(sap?69:106,sap?106:172),
          a=stem(rn(103,154)),b=offset(stem(end),x,Math.abs(x)*.45+rn(-12,18));
        twig(a,b,rn(1.5,4.5));
        spray(b,rn(54,96),rn(64,104),rn(4,6.5)-x*.011,x*.003);
      }
    }
    function broadleaf(){
      const base=[9,18,32][m], reach=(s?[158,194,204]:[112,177,193])[m]*rn(.91,1.1),
        bottom=(s?[547,541,550]:[547,464,397])[m]+rn(-20,24),
        count=s?(sap?7:10):9+m, top=76;
      if(!s)trunk(92,base);
      // Primary axes split into finer, ascending lateral shoots.
      const sign0=flip();
      for(let i=0;i<count;i++){
        const t=i/(count-1), sign=(i%2?1:-1)*sign0,
          endY=lerp(bottom,top,t)+rn(-20,20),
          width=Math.sqrt(1-(t-.4)**2*2.59)*reach,
          endX=stem(endY)[0]+sign*width*rn(.71,1.05),
          a=s?[300+rn(-26,26),650]:stem(lerp(bottom+rn(81,118),182,t)),
          tip=[endX,endY],
          b=offset(pt(a,tip,.38),sign*rn(-5,10),rn(-13,8)),
          d=offset(pt(a,tip,.72),sign*rn(0,15),rn(-12,10)),
          z=(r()<.5?-1:1),
          thick=s?rn(6,12):base*(1-.45*t)*rn(.3,.58);
        limb([a,b,d,tip],thick,.85,z);
        const n=s?7:sap?3:6;
        for(let j=0;j<n;j++){
          let u=j/(n-1),
            root=u<.5?pt(b,d,2*u):pt(d,tip,(u-.5)*2),
            branchSign=(j%2?1:-1)*sign,
            end=offset(root,branchSign*rn(15,53),rn(-65,-18)),
            mid=twig(root,end,2+thick*.15,z),
            w=(s?98:120)*(sap?.91:1)*rn(.71,1.18);
          if(s && root[1]>545 && j<1)continue;
          let sun=rn(2.6,4.1)+1.52*t-(end[0]-300)*.006+.42*z;
          spray(end,w,w*rn(.85,1.18),sun,branchSign*rn(0,.58),z);
          if(!sap){
            const side=offset(mid,rn(-30,29),rn(-27,-7));
            twig(mid,side,1.95,z);
            spray(side,w*.74,w*.88,sun+rn(-1.1,.7),rn(-.7,.7),z);
          }
        }
        spray(tip,sap?85:96,sap?88:118,4.1+1.4*t-sign*.74,sign*.25,z);
      }
      if (s) {
        for(let i=0;i<(sap?1:2);i++){
          let a=[300+rn(-14,14),650], b=[300+rn(-49,48),rn(110,219)], z=i?1:-1;
          limb([a,pt(a,b,.36),pt(a,b,.75),b],8,.7,z);
          for(let j=0;j<12;j++){
            let start=pt(a,b,.12+j*.08), end=offset(start,rn(18,85)*(j%2?1:-1),rn(-56,-10));
            twig(start,end,2.75,z);
            spray(end,rn(78,123),rn(77,132),rn(2.3,4.2)+j*.065,rn(-.55,.56),z);
          }
          spray(b,89,113,4.7,0,z);
        }
      }
      if(!s){
        for(let i=0;i<(sap?5:17);i++){
          const t=i/(sap?5:17), y=lerp(bottom,87,t), a=stem(y+41),
            tip=offset(stem(y),rn(-65,66),rn(-32,23)), w=rn(87,128);
          twig(a,tip,3.1,1);
          spray(tip,w,w*1.09,rn(2.7,4.2)+t,rn(-.42,.42),1);
        }
        spray(stem(72),87,109,6);
      }
    }
    p?pine():broadleaf();
    const top=Math.min(...sprays.map(o=>o.y-o.height*(p?.30:.42)));
    const width=Math.max(...sprays.map(o=>Math.abs(o.x-300)+o.width*.53));
    g.translate(300,650);g.scale(Math.min(1,292/width),629/(650-top));g.translate(-300,-650);
    g.lineCap='round';g.lineJoin='round';
    function drawLimb({points,base,tip}){
      // Interpolate between attachment nodes, retaining terminal twig positions.
      const raw=points;
      points=[];
      for(let j=1;j<raw.length;j++){
        const a=raw[j-2]||raw[0], b=raw[j-1], c=raw[j], d=raw[j+1]||c;
        const div=base>4?6:3;
        for(let k=0;k<div;k++){
          const t=k/div, w=1-t;
          points.push([0,1].map(i=>b[i]*(1+2*t)*w*w+c[i]*(1+2*w)*t*t+
            .37*((c[i]-a[i])*w-(d[i]-b[i])*t)*w*t));
        }
      }
      points.push(raw[raw.length-1]);
      const N=points.length-1;
      const path=(u,side)=>{
        const h=Math.min(u*N,N-.00001), j=Math.floor(h), a=points[j],b=points[j+1],
          [x,y]=pt(a,b,h-j), len=Math.max(.1,Math.hypot(b[0]-a[0],b[1]-a[1])),
          w=lerp(base,tip,u)*side;
        return [x-(b[1]-a[1])/len*w,y+(b[0]-a[0])/len*w];
      };
      const wood=p?['#492f25','#693e2c','#985038','#bd7046','#df9861','#efb77b']:
        s?['#403827','#5d5234','#766843','#93845d','#b69e73','#c8b487']:
          ['#332e26','#484035','#605343','#7b6c55','#94866d','#baab90'];
      function band(l,h,color,start=0,end=1){
        g.beginPath();
        g.moveTo(...path(start,l));for(let i=Math.floor(start*N)+1;i<end*N;i++)g.lineTo(...path(i/N,l));
        g.lineTo(...path(end,l));g.lineTo(...path(end,h));
        for(let i=Math.ceil(end*N)-1;i>start*N;i--)g.lineTo(...path(i/N,h));
        g.lineTo(...path(start,h));
        g.fillStyle=wood[color];g.fill();
      }
      band(-.5,.5,0);band(-.46,.24,2);if(base<3)return;
      band(-.41,-.16,3);band(-.13,-.03,1);
      if(base<5)return;
      for(let i=0;i<base*4;i++){
        const u=r()*.91,l=rn(-.47,.36),h=l+rn(.027,.123);
        band(l,h,clamp(Math.floor(1.65-l*4+rn(-2.1,2.1)),0,5),u,Math.min(1,u+rn(.017,.09)));
      }
    }
    // 同じ枝ぶりを保ち、暗くなりやすい下枝から葉を落とす。
    const loss=seed(74591+variant);
    sprays.sort((a,b)=>a.layer-b.layer||b.y-a.y);
    for(let layer=-1;layer<=1;layer++){
      for(let b of branches)if(b.layer===layer)drawLimb(b);
      for(let o of sprays)if(Math.round(o.layer)===layer){
        let density=1;
        if(p&&damage){
          const level=clamp((o.y-top)/350,0,1);
          const threshold=.08+.61*(1-level)+loss()*.51;
          density=clamp((threshold-damage*.235)*5+.42,0,1);
          if(!density)continue;
        }
        g.save();g.globalAlpha=density;g.translate(o.x,o.y);g.rotate(o.rot);
        g.drawImage(brush(kind,o.v,o.sun,sap),-o.width*.5,-o.height*.5,o.width,o.height);
        g.restore();
      }
    }
    if(p&&damage){
      g.resetTransform();g.globalCompositeOperation='source-atop';
      const tint=g.createLinearGradient(0,0,0,410);
      tint.addColorStop(0,'rgba(177,92,27,'+Math.pow(damage/4,1.6)*.75+')');
      tint.addColorStop(.74,'rgba(134,65,20,'+damage*.21+')');
      tint.addColorStop(1,'#79402700');
      g.fillStyle=tint;g.fillRect(0,0,600,660)
    }
    return c;
  };
})();
