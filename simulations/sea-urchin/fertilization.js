// A schematic section through the sperm entry site. Both views use the same
// time coordinate so scrubbing backwards also reverses membrane deformation.
(() => {
  'use strict';
  const stages = [
    ['先体反応','精子の先端から先体突起が伸びる',
      'ゼリー層に触れると、<strong>先体の膜と精子の細胞膜</strong>が融合し、先体の中身が放出されます。やがて先体突起が伸び、卵黄膜に結合します。'],
    ['膜融合','精子の細胞膜と卵の細胞膜が融合する',
      '<strong>先体突起を覆う膜</strong>が卵の細胞膜とつながり、両者の細胞質が連続します。つながった部分が広がると、精子の核が卵の中に入ります。'],
    ['表層反応','表層粒が中身を放出する',
      '卵の中でカルシウムイオン濃度が上がると、<strong>表層粒</strong>の膜と卵の細胞膜が融合し、<strong>開口放出</strong>が起こります。卵の外では、別の精子が先体の中身を放出します。'],
    ['受精膜','受精膜ができ、多精を防ぐ',
      '表層粒から出た物質が働くと、<strong>卵黄膜</strong>が持ち上がって硬くなり、<strong>受精膜</strong>になります。他の精子は卵の細胞膜に届かなくなります（多精拒否）。'],
    ['前核','雌雄の前核が近づく',
      '精子の核が膨らんで<strong>雄性前核</strong>となり、卵に由来する<strong>雌性前核</strong>と近づきます。このあと、２つの前核が融合します。']
  ];
  const acroPhases=[
    [.20,'反応前','精子の先端にある先体','<strong>先体</strong>は膜で包まれた袋です。核の先端のくぼみには、先体突起のもとになる<strong>球状アクチン</strong>が集まっています。'],
    [.385,'膜の融合','先体の膜と精子の細胞膜がつながる','ゼリー層の成分が刺激となり、精子にカルシウムイオンが流れ込みます。<strong>先体の膜</strong>（赤橙色）と<strong>精子の細胞膜</strong>（紫色）が融合し、開口部ができます。'],
    [.545,'開口放出','先体の中身が外に出る','開口部が広がり、分解酵素などが外に出ます。これを<strong>開口放出</strong>といいます。酵素は精子がゼリー層を進むのを助けます。'],
    [.875,'先体突起','アクチンの束が膜を押し、先体突起が伸びる','球状アクチンが重合して繊維の束ができ、膜を内側から押し出します。<strong>先体突起</strong>の表面に現れた<strong>バインディン</strong>が、卵黄膜への接着を助けます。']
  ];
  const intro=[0,'反応前','精子がゼリー層に近づく','精子の核の先にある袋を<strong>先体</strong>といいます。鞭毛の付け根を囲む１個のミトコンドリアは、縦断面では左右に分かれて見えます。'];
  const attachment=[.96,'先体突起','先体突起が卵黄膜に接着する','先体突起の表面にあるタンパク質、<strong>バインディン</strong>が卵黄膜への接着に働きます。卵黄膜の内側に、黄色の<strong>卵の細胞膜</strong>が見えます。'];
  const jellyContact=2.09;
  const blockPhases=[
    [2,'別の精子','別の精子がゼリー層に近づく','卵の中には最初の精子の核が見えます。<strong>ゼリー層</strong>に近づく別の精子では、先体がまだ閉じています。'],
    [2.555,'突起形成','別の精子にも先体突起ができる','ゼリー層の成分に触れた別の精子も<strong>先体反応</strong>を起こし、先体突起を伸ばします。卵では<strong>表層粒</strong>が中身を放出しています。'],
    [2.96,'膜の上昇','卵黄膜が持ち上がる','表層粒から出た物質の働きで、<strong>卵黄膜</strong>（水色）が卵の細胞膜（黄色）から離れていきます。別の精子の先端は、卵黄膜の外側にあります。'],
    [3.78,'多精拒否','別の精子は卵に入れない','先体突起を伸ばした精子も、<strong>受精膜</strong>の外側で卵から離れていきます。こうして複数の精子の侵入を防ぐしくみを<strong>多精拒否</strong>といいます。']
  ];
  const contactInfo=[0,'','ゼリー層に触れて先体反応が始まる','ゼリー層の成分に触れた別の精子にも、<strong>先体反応</strong>が起こります。'];
  const barrierInfo=[0,'',stages[3][1],stages[3][2]];
  const releaseInfo=[0,'',stages[2][1],stages[2][2]];
  const phases=[
    [1.105,'接近','先体突起の先が卵の細胞膜に近づく','先体突起が水色の<strong>卵黄膜</strong>を通り抜けます。突起を覆う<strong>先体由来の膜</strong>（赤橙色）が、黄色の<strong>卵の細胞膜</strong>に近づきます。'],
    [1.33,'融合','２つの細胞膜がつながる','先体突起の先で、<strong>精子の細胞膜と卵の細胞膜</strong>が融合します。両者の間に小さな通り道が開き、細胞質がつながります。'],
    [1.695,'核の移動','つながった部分を精子の核が通る','赤橙色と黄色の線をたどってみましょう。<strong>膜がつながった部分</strong>が広がり、そこを通って精子の核が卵の中へ移動します。'],
    [1.965,'融合後','精子の膜はどこへ行った？','精子の核は卵の中に入ります。紫で示した<strong>精子由来の膜</strong>は、卵の表面の一部になります。卵の中ではカルシウムイオン濃度の上昇が波のように広がります。']
  ];
  const pi=Math.PI, tau=pi*2;
  const mix=(a,b,t)=>a+(b-a)*t;
  function ease(a,b,t) {
    const f=Math.max(0,Math.min(1,(t-a)/(b-a)));
    return f*f*(3-2*f);
  }
  function rand(i) {
    const u=Math.sin(53.93*i+17.248)*35746;
    return u-Math.floor(u);
  }
  const actinSites=[[-.1,-75],[-2.4,-70.8],[2.1,-70.8],[.1,-66.8],[-4.3,-66.8],[4.5,-66.9],[-2.1,-62.8],[2.4,-62.8],[-5.4,-58.7],[-1,-58.7],[3.7,-58.7],[-3.2,-54.5],[1.2,-54.5],[5.6,-54.5],[-6.2,-50.5],[-1.75,-50.5],[2.7,-50.5],[7,-50.5],[-7.9,-46.5],[-3.5,-46.5],[1,-46.5],[5.55,-46.5],[-6,-42.4],[-1.5,-42.4],[3,-42.4],[7.5,-42.4]];
  const enzymeSites=[[-1,-26],[4,-25],[-6,-25],[-11,-23],[-3,-21],[2,-20],[9,-22],[13,-20],[-13.8,-17.7],[-9,-19],[-6,-16],[-1,-16],[5,-16],[10,-16],[-11,-14],[-7,-10.7],[-3,-12],[2,-12],[7,-11],[12,-13],[-1,-8],[4,-8.5]];
  const bindinShape=new Path2D('M-1.55 -.3 C-1.7 -1.5 -.6 -2.2 .3 -1.4 C1.9 -1.6 2.25 -.2 1.24 .7 Q1.05 1.99 -.35 1.2 C-1.8 1.62 -2.26 .6 -1.55 -.3Z');
  function draw(c,w,h,t,names) {
    const zoom=ease(3.98,4.26,t);
    const cellScale=.32; // Local drawing units of the longitudinal sperm section.
    const approach=ease(0,.10,t), travel=ease(.69,.946,t);
    const angle=.18*(1-approach);
    const detail=ease(.107,.201,t)*(1-ease(1.21,1.52,t));
    const mag=ease(.88,1.49,t)*(1-ease(1.78,2.21,t));
    const surface=x=>x*x/(half*12);
    const rise=ease(1.09,1.51,t)*(1-ease(1.60,1.99,t));
    const lifted=-13*rise;
    const fused=t>=1.225, open=ease(1.225,1.545,t);
    const sink=ease(1.54,1.985,t), entry=ease(1.445,1.93,t);
    // The process meets the outside of the vitelline layer first, then
    // progresses through it to the raised egg membrane.
    const tipLength=91;
    const resting=-161+31*approach+2*ease(.102,.201,t)+15*ease(.204,.369,t);
    const target=mix(-17-7.42*cellScale,lifted-1.35,ease(1.012,1.225,t));
    const apex=mix(resting,target-tipLength*cellScale,travel);
    const sx=Math.sin(angle)*(-apex)*.6;
    const closedView=ease(.212,.315,t), lengthView=ease(.67,.866,t);
    const contactView=ease(.876,.961,t);
    const hUnits=mix(132,111,closedView)+95*lengthView+108*contactView;
    const kDetail=Math.min(w/(cellScale*(186-18*closedView+44*lengthView+39*contactView)),h/(hUnits*cellScale));
    const portrait=ease(.031,.096,t);
    const broadK=mix(Math.min(w/347,h/380),Math.min(w/208,h/186),portrait);
    // Pull back in time to see the second intact acrosome above the jelly.
    const broader=ease(1.765,1.995,t)*(1-ease(3.915,4.26,t));
    const sceneK=mix(Math.min(w/414,h/350)*(1+.58*mag),Math.min(w/418,h/390),broader);
    const k=mix(mix(broadK,sceneK,ease(.88,1.43,t)),kDetail,detail);
    const half=w/(2*k);
    // Compose the camera in world coordinates, then project. The selected
    // cell stays centred as the scale changes in either direction.
    const focus=mix(-39,-13,closedView)+15*lengthView+57*contactView;
    const wideFocus=mix(mix(-104,apex-46,portrait),-(.115+.085*broader)*h/k,ease(.72,1.49,t));
    const base=h/2-k*mix(wideFocus,apex+focus*cellScale,detail);
    const font=Math.max(11,Math.min(15,w*.022,h*.044));
    c.clearRect(0,0,w,h);
    c.lineCap='round'; c.lineJoin='round';
    function line(color,width) {
      c.lineWidth=width;c.strokeStyle=color;c.stroke();
    }
    function fill(color) { c.fillStyle=color;c.fill() }
    function disc(x,y,r,color,ry=r) {
      c.beginPath();c.ellipse(x,y,r,ry,0,0,tau);fill(color);
    }
    function pearl(x,y,rx,ry,colors) {
      const g=c.createRadialGradient(x-rx*.32,y-ry*.39,0,x,y,Math.max(rx,ry));
      colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
      disc(x,y,rx,g,ry);
    }
    function label(text,x,y,side,row) {
      if (!names || !Number.isFinite(x+y) || y<1 || y>h-1 || x<0 || x>w) return;
      c.font='600 '+font+'px "Hiragino Sans","Noto Sans JP","Noto Sans CJK JP",sans-serif';
      const width=c.measureText(text).width+font*1.14,height=font*1.86;
      const color=({'先体の膜':'#a1351b','先体由来の膜':'#a1351b','分解酵素など':'#9d371b','バインディン':'#234f9e','ミトコンドリア':'#91480b','精子の核':'#513b74','開口部':'#184653','融合部':'#713787','精子の細胞膜':'#70398a','精子由来の膜':'#70398a','卵の細胞膜':'#904811','別の精子':'#593481','先体':'#ac3816','卵黄膜':'#15637d','受精膜':'#15637d'})[text]||'#195f54';
      const left=side>0?w-width-w*.032:w*.032, edge=side>0?left:left+width;
      const cy=Math.max(height*.6,Math.min(h-height*.6,h*row));
      c.beginPath(); c.moveTo(x,y); c.lineTo(edge-side*font,cy); c.lineTo(edge,cy);
      line('#fff9',3);line(color,1.1);
      disc(x,y,3.1,color);line('white',1.25);
      c.beginPath();c.roundRect(left,cy-height/2,width,height,6);
      fill('#ffffffef');line('#bbd6cc',1);
      c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;
      c.fillText(text,left+width/2,cy+.5);
    }
    const calciumRadius=half*Math.max(0,t-1.4)*.97;
    // The elevation spreads outwards from a rounded region around the entry point.
    const lift=x=>ease(2.21,3.37,t-.64*(Math.hypot(x/half,.155)-.155)/.857);
    const membrane=x=>surface(x)+lifted*Math.exp(-((x/44)**2))+villi(x);
    const coat=x=>surface(x)-17-73*lift(x)+villi(x);
    const join=cellScale*14+open*23+sink*8, sideY=membrane(join);
    const top=mix(apex-345*cellScale,0,sink);
    const blend=(a,b,q)=>a.map((v,i)=>mix(v,b[i],q));
    const tween=(p,q,f)=>p.map((v,i)=>blend(v,q[i],f));
    // The two sperm share one geometry, parameterized by progress through
    // the acrosome reaction rather than by the stage of the egg.
    function acrosomeAt(t){
      const dock=ease(.21,.3,t), aperture=ease(.3,.523,t);
      const unfold=ease(.648,.761,t), grow=ease(.726,.902,t);
      const isOpen=t>=.30;
      const poreR=1.65+9.35*aperture;
      const seamY=-.9-8.1*aperture;
      // The common start of each curve is the posterior pole. Left and
      // mirrored right halves share endpoints, including at both fusion pores.
      const outer=[
        [0,-345],[-18,-345],[-53,-347],[-55,-320],
        [-56,-311],[-54,-304],[-48,-297],[-70,-264],[-54,-154],[-40,-87],
        [-35,-62],[-30,-44],[-26,-29]
      ];
      const cone=[
        [-26,-29],[-20,-4],[-9,0],[0,0]
      ];
      const lip=[
        [-26,-29],[-23,-11],[-poreR-2.3,seamY+6*aperture+1],[-poreR,seamY]
      ];
      const root=[
        [-26,-29],[-23,-20],[-20,-16],[-16,-14]
      ];
      const casing=outer.concat((isOpen?tween(lip,root,unfold):cone).slice(1));
      // Inside the vesicle is outside the cell as soon as the pore opens.
      // Turn the pocket outwards over the elongating bundle, keeping its
      // membrane patch continuously attached at both lips.
      const vault=[
        [-poreR,seamY],[-poreR,seamY-5],[-18,-7-aperture*6],[-18,-22],
        [-18,-30.7],[-10,-37.75],[0,-37.75]
      ];
      const shallow=[[-16,-14],[-10,-15],[-10,-20],[-7,-22],[-5,-24],[-3,-25],[0,-25]];
      const shaft=[[-16,-14],[-7,-9],[-7.2,-4],[-7.2,tipLength-7],
        [-7.2,tipLength-2.7],[-4.4,tipLength],[0,tipLength]];
      const exposed=tween(tween(vault,shallow,unfold),shaft,grow);
      if(isOpen)exposed[0]=casing[casing.length-1];
      const before=[[0,-5.3+5.3*dock],[-9.94,-5.3+5.3*dock],[-18,-12.5+2*dock],[-18,-22],
        [-18,-30.7],[-10,-37.75],[0,-37.75]];
      const patch=isOpen?exposed:before;
      const tipLine=isOpen?casing.concat(exposed.slice(1)):casing;
      return {casing,isOpen,exposed,patch,tipLine,grow,poreR,seamY};
    }
    const {casing,isOpen,exposed,patch,tipLine,grow,poreR,seamY}=acrosomeAt(t);
    // Once the egg and sperm have fused, the egg path makes a detour
    // around the sperm. The widening neck never crosses the moving nucleus.
    const waist=7.2+open*62;
    const joinedHead=casing.map(([x,y],i)=>{
      const expanded=[0,-39,-56,-61,-64,-64,-64,-77,-76,-69,-66,-65,-65,-65,-65,-65][i];
      const flatX=-21*i/15;
      const X=mix(cellScale*mix(x,expanded,open),flatX,sink);
      return [X,mix(apex+y*cellScale,surface(X),sink)];
    });
    const joinedTip=[
      joinedHead[15],
      [-cellScale*waist, mix(apex-1,sideY,sink)],
      [-cellScale*waist, mix(apex+3,sideY,sink)],
      [-cellScale*waist,sideY-4*(1-sink)],
      [-cellScale*waist,sideY-1.3*(1-sink)],[-join+2,sideY],[-join,sideY]
    ];
    const joined=joinedHead.concat(joinedTip.slice(1));
    function trace(pts,sign=1,reverse=false,move=true) {
      const first=reverse?pts.length-1:0, inc=reverse?-1:1;
      if(move)c.moveTo(sign*pts[first][0],pts[first][1]);
      for(let i=first+inc;i>=0&&i<pts.length;i+=3*inc){
        const a=pts[i],b=pts[i+inc],d=pts[i+2*inc];
        c.bezierCurveTo(sign*a[0],a[1],sign*b[0],b[1],sign*d[0],d[1]);
      }
    }
    function both(pts) {
      c.beginPath();trace(pts);trace(pts,-1,true,false);
    }
    function headPath() {
      trace(joined,1,true,false);trace(joined,-1,false,false);
    }
    const colors={
      plasma:['#543075','#ad7fd0','#efd9ff'],acrosome:['#982f18','#f46533','#ffd08a'],
      egg:['#9d5017','#ef9c27','#ffe69a']
    };
    function bilayer(type,width){
      const col=colors[type];line(col[0],width);line(col[1],width*.73);line(col[2],width*.34);
    }
    const weight=2.2+2.3*(1-detail);
    // Cross-section of one ring-shaped mitochondrion and the centrioles.
    function midpiece(){
      for(const sign of [-1,1]){
        c.save();c.scale(sign,1);
        c.beginPath();c.moveTo(11,-326);
        c.bezierCurveTo(15,-345,45,-341,49,-320);
        c.bezierCurveTo(53,-303,38,-300,26,-305);
        c.quadraticCurveTo(6,-310,11,-326);
        const m=c.createLinearGradient(20,-339,36,-301);
        m.addColorStop(0,'#fff2c3');m.addColorStop(.45,'#f4b76c');m.addColorStop(1,'#bd6033');
        fill(m);line('#954623',2);
        c.clip();c.beginPath();
        for(let i=0;i<4;i++){
          const x=14+7*i;
          c.moveTo(x,-311+2*i);c.bezierCurveTo(x+12,-320,x+1,-325,x+10,-339);
        }
        line('#ac5028',3.2);line('#fff4b6',1.4);c.restore();
      }
      c.fillStyle='#826397';c.fillRect(-5,-345,10,63);
      c.fillStyle='#d9cdea';c.fillRect(-3,-345,2,60);c.fillRect(1,-345,2,60);
      c.fillStyle='#35455f';c.fillRect(-6,-302,12,27);
      c.fillStyle='#a998d2';c.fillRect(-4,-300,2,23);c.fillRect(1,-300,2,23);
      disc(-19,-301,5.5,'#ccc3e1');line('#433961',2);disc(-19,-301,2,'#433961');
    }
    function tail(){
      c.save();c.globalAlpha*=1-ease(1.56,1.925,t);
      c.beginPath();c.moveTo(0,top);
      for(let j=1;j<=84;j++) {
        const u=j/84;
        c.lineTo(Math.sqrt(u)*(22*Math.sin(u*12-33*t)+16*Math.cos(10*t)),top-221*u);
      }
      line('#59407c',3.5);line('#c2afdc',2.35);line('#8263ac',1.1);
      c.restore();
    }
    // The nucleus retains its anterior fossa until entry. Its longitudinal
    // dimensions then relax towards those of the pre-existing pronucleus view.
    const sy=mix(apex-169*cellScale,53,entry)+137*ease(1.93,2.67,t);
    const nY=mix(cellScale,18/127,ease(1.57,1.93,t));
    function contents(small=false,other=false) {
      c.save();
      if(!other){c.translate(0,sy);c.scale(cellScale,nY);c.translate(0,169)}
      const soften=other?0:ease(1.55,1.94,t);
      const left=[ [0,-263],[-9,-263],[-8,-274],[-10,-283],
        [-15,-312],[-50,-297],[-52,-265],[-56,-222],[-45,-147],[-33,-91],
        [-28,-64],[-26,-42],[-18,-42],[-10,-42],[-13,-79],[0,-80] ];
      const round=[[0,-296],[-5,-296],[-9,-295],[-14,-291],
        [-28,-282],[-42,-249],[-46,-214],[-53,-173],[-47,-125],[-40,-99],
        [-35,-78],[-27,-58],[-18,-51],[-12,-45],[-7,-42],[0,-42]];
      if(!small&&t<1.93) {
        c.save();c.globalAlpha*=1-ease(1.72,1.93,t);midpiece();c.restore();
      }
      both(tween(left,round,soften));
      const n=c.createRadialGradient(-22,-222,4,0,-191,163);
      n.addColorStop(0,'#baadd9');n.addColorStop(.44,'#8671ae');n.addColorStop(1,'#433461');
      fill(n);line('#3c2d62',3.3);line('#afa1ce',1.25);
      if(!small){
        c.clip();
        for(let i=0;i<170;i++){
          const x=108*rand(370+i)-54, y=-304+265*rand(9*i+6);
          disc(x,y,.25+1.28*rand(7*i),i%2?'#f5e8ff35':'#23153828');
          if(!(i%5)){
            c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x-9,y-9,x+9,y-4,x+4,y-12);
            line('#f4ecff20',.97);
          }
        }
      }
      c.restore();
    }
    // Twenty-two representative enzyme particles. Each starts in the lumen,
    // converges on the aperture, passes it, then disperses in the jelly.
    function cargo(j,phase=t){
      const [x,y]=enzymeSites[j];
      const start=.392+(-y-8)*.0078+.016*rand(122+j);
      const align=ease(start,start+.051,phase);
      const exit=ease(start+.026,start+.104,phase);
      const drift=Math.max(0,Math.min(1,(phase-start-.078)/.209));
      const side=x<0?-1:1;
      return {
        x:mix(x,x*.39,align)+side*(15+rand(90+j)*29)*drift**1.32,
        y:mix(y,-13,align)+exit*16+(19+42*rand(203+j))*drift,
        r:1.26+.44*rand(j+372), alpha:1-ease(.57,1,drift)
      };
    }
    function enzymes(){
      if(t>.86)return;
      for(let i=0;i<enzymeSites.length;i++){
        const p=cargo(i);
        if(p.alpha<=0)continue;
        c.save();c.globalAlpha*=p.alpha;
        pearl(p.x,p.y,p.r,p.r,['#ffdca8','#ed813f','#be3b1b']);line('#9d3215',.22);
        c.restore();
      }
    }
    // Sample the curved luminal face by arc length. Bindin follows the
    // OUTSIDE of the same membrane as it turns from a cup into a projection.
    function bindingSites(){
      const curve=fused?joinedTip.map(([x,y])=>[x/cellScale,(y-apex)/cellScale]):patch;
      const sites=[],edge=curve[0];
      let prev=edge, len=0;
      for(let j=0;j<6;j+=3)for(let a=1;a<=22;a++){
        const u=a/22,v=1-u;
        const p=[0,1].map(i=>v**3*curve[j][i]+3*v*v*u*curve[j+1][i]+
          3*v*u*u*curve[j+2][i]+u**3*curve[j+3][i]);
        const dx=p[0]-prev[0],dy=p[1]-prev[1],d=Math.hypot(dx,dy);
        len+=d;sites.push({p,dx,dy,d,len});prev=p;
      }
      const visible=mix(14,len-6,ease(.738,.898,t));
      const retreat=12*ease(1.05,1.219,t);
      const offset=weight*.5+1.35;
      const positions=[];
      for(let i=0;i<=18;i++){
        const distance=i*mix(4.32,5.76,grow);
        const alpha=1-ease(visible-2.2,visible+2.2,distance);
        if(alpha<=0||distance+retreat>=len)continue;
        const at=len-distance-retreat, q=sites.find(s=>s.len>=at);
        if(!q||q.d<.0001)continue;
        const dx=q.dx/q.d,dy=q.dy/q.d;
        positions.push({x:i===0?0:q.p[0]+dx*(at-q.len)-dy*offset,
          y:q.p[1]+dy*(at-q.len)+dx*offset,
          alpha:alpha*(1-ease(.999,1.10,t)*(1-ease(0,19,distance)))*(1-ease(1.234,1.378,t))});
      }
      return positions;
    }
    const bound=t<1.378?bindingSites():[];
    function bindin(points){
      for(let j=0;j<points.length;j++){
        const p=points[j];
        if(p.alpha<=0)continue;
        for(const sign of (j===0?[1]:[-1,1])){
          c.save();c.globalAlpha*=p.alpha;
          c.translate(p.x*sign,p.y);c.rotate(j*2.25);
          const dye=c.createRadialGradient(-.48,-.75,.04,0,0,2.15);
          dye.addColorStop(0,'#b1dbff');dye.addColorStop(.6,'#568dd6');dye.addColorStop(1,'#214ca2');
          c.fillStyle=dye;c.fill(bindinShape);c.strokeStyle='#234b84';c.lineWidth=.24;c.stroke(bindinShape);
          c.restore();
        }
      }
    }
    // G-actin starts in the anterior nuclear fossa, outside the vesicle.
    // It aligns into a bundle while the lumen is still emptying.
    const assemble=ease(.493,.732,t);
    const front=mix(-40,exposed[6][1]-4.2,assemble)-19*ease(1.082,1.224,t);
    function actin() {
      if(t>1.44)return;
      c.save();c.globalAlpha*=1-ease(1.235,1.438,t);
      const bead=(x,y,r)=>{
        pearl(x,y,r,r,['#b3f9d7','#37bc94','#03715c']);
        line('#095849',.23);
      };
      for(let i=0;i<actinSites.length;i++){
        const [x,y]=actinSites[i];
        const v=ease(.466+(1-i/26)*.1,.635+(1-i/26)*.134,t);
        const column=i%3-1,row=Math.floor(i/3);
        bead(mix(x,column*3.56+.41*Math.cos(1.9*row),v),
          mix(y,-62.5+2.28*row+column*.47,v),mix(1.94,1.29,v));
      }
      if(assemble>0){
        for(let i=-1;i<=1;i++){
          const x=i*3.56,end=front-.5*Math.abs(i);
          c.save();c.globalAlpha*=assemble;
          c.beginPath();c.moveTo(x,-45);c.lineTo(x,end);line('#126857',2.1);
          for(let j=0,y=-42+i*.44;y<=end;j++,y+=2.29){
            bead(x+.43*Math.cos(j*1.9),y,1.29*Math.min(1,(end-y+.22)/2.29));
          }
          c.restore();
        }
      }
      c.restore();
    }
    function drawHead(small=false){
      c.save();c.translate(0,apex);c.scale(cellScale,cellScale);
      if(!fused){
        both(tipLine);
        const cytoplasm=c.createLinearGradient(-52,0,52,0);
        cytoplasm.addColorStop(0,'#c1afd9');cytoplasm.addColorStop(.5,'#f2eaff');
        cytoplasm.addColorStop(1,'#ccbadf');fill(cytoplasm);bilayer('plasma',weight);
        both(patch);
        const lumen=c.createRadialGradient(-6,-27,0,0,-22,22);
        lumen.addColorStop(0,'#fff0c7');lumen.addColorStop(.63,'#fac28f');lumen.addColorStop(1,'#ec8358');
        if(!isOpen)fill(lumen);
        else if(t<.69){
          c.save();c.globalAlpha*=1-ease(.389,.69,t);
          fill(lumen);c.restore();
        }
        bilayer('acrosome',weight);
      }
      if(!small){
        actin();
        if(!fused)enzymes();
        bindin(bound);
      }
      c.restore();contents(small);
    }
    function sectionLabels(){
      const at=(text,X,Y,side,row)=>{
        const x=X*cellScale,y=Y*cellScale;
        label(text,w*.5+k*(sx+x*Math.cos(angle)-y*Math.sin(angle)),
          base+k*(apex+x*Math.sin(angle)+y*Math.cos(angle)),side,row);
      };
      const egg=(text,x,y,side,row)=>label(text,w*.5+k*x,base+k*y,side,row);
      if(t<.134){
        at('鞭毛',0,-354,1,.092);
        at('ミトコンドリア',-34,-320,-1,.39);
        at('中心小体',0,-296,1,.255);
        at('精子の核',16,-181,1,.45);
        at('先体',0,-20,1,mix(.54,.755,portrait));
        egg('ゼリー層',-half*.35,-100,-1,mix(.61,.856,ease(.05,.085,t)));
        if(t<.055){
          egg('卵黄膜',-half*.38,coat(-half*.38),-1,.794);
          egg('卵の細胞膜',half*.39,membrane(half*.39),1,.88);
        }
      }else if(t<.165){
        at('球状アクチン',4,-56,1,.415);
        at('先体',0,-20,1,.72);
        at('精子の細胞膜',-26,-29,-1,.59);
      }else if(t<.30){
        at('球状アクチン',4,-56,1,.19);
        at('先体の膜',-17.8,-23,-1,.437);
        at('精子の細胞膜',-18,-9,-1,.686);
        at('バインディン',9,-33,1,.418);
        at('分解酵素など',6,-16,1,.62);
        at('ゼリー層',-20,15,-1,.91);
      }else if(t<.688){
        at('精子の細胞膜',-26,-29,-1,.414);
        at('先体の膜',-exposed[3][0],exposed[3][1],1,.273);
        if(t<.428){
          at('融合部',poreR,seamY,1,.594);
          at('開口部',0,seamY+.8,-1,.799);
        }else{
          at('開口部',poreR*.63,seamY,1,.693);
          const p=cargo(t<.48?16:t<.55?10:3);
          at('分解酵素など',p.x,p.y,-1,.835);
        }
      }else if(t<.926){
        at('アクチンの束',0,mix(-46,front,.39),-1,.385);
        at('先体由来の膜',-exposed[3][0],exposed[3][1],1,t<.78?.61:.722);
        const b=bound[Math.min(3,bound.length-1)];
        at('バインディン',b.x,b.y,-1,.808);
        if(t>.793)at('先体突起',7.7,front*.32,1,.33);
      }else if(t<1.385){
        egg('卵黄膜',-half*.39,coat(-half*.39),-1,.56);
        egg('卵の細胞膜',-half*.39,membrane(-half*.39),-1,.855);
        if(!fused){
          at('先体由来の膜',7.4,32,1,.184);
          if(t<1.07)at('バインディン',10,78,1,.44);
          else at('先体突起',0,69,1,.47);
        }else{
          egg('先体由来の膜',joinedTip[3][0]*-1,joinedTip[3][1],1,.308);
          egg('融合部',join,sideY,1,.753);
        }
      }else if(t<1.79){
        egg('卵黄膜',-half*.45,coat(-half*.45),-1,.50);
        egg('卵の細胞膜',-half*.43,membrane(-half*.43),-1,.815);
        const side=joinedHead[6];
        egg('精子の細胞膜',-side[0],side[1],1,.126);
        egg('精子の核',0,sy,1,t<1.68?.36:.794);
        egg('融合部',join,sideY,1,t<1.68?.715:.452);
      }else{
        egg('卵黄膜',-half*.45,coat(-half*.45),-1,.505);
        egg('卵の細胞膜',-half*.43,membrane(-half*.43),-1,.815);
        egg('精子由来の膜',0,top,1,.36);
        egg('精子の核',0,sy,1,.84);
        const cy=Math.min(.95*calciumRadius,.301*h/k,(h*.94-base)/k);
        egg('Ca²⁺の増加',-Math.sqrt(calciumRadius**2-cy**2),cy,-1,.938);
      }
    }
    // Both contours follow these small projections. Leave the entry site
    // smooth and blend back into the cortical-granule geometry before release.
    function villi(x) {
      const gap=48-34*detail*(1-open);
      if(t>=1.95||Math.abs(x)<=gap)return 0;
      const a=x*.188+.54*Math.sin(x*.124);
      const tall=Math.max(0,Math.cos(a))**6;
      const short=.68*Math.max(0,Math.cos(1.34*a-1.8))**9;
      return -(4.2+.8*Math.sin(x*.097))*Math.max(tall,short)
        *ease(gap,gap+24-15*detail,Math.abs(x))*(1-ease(1.56,1.95,t));
    }
    const jellyAt=x=>surface(x)-130+3*Math.sin(x*.06);
    // Keep this sperm on its own reaction clock. Its unopened tip reaches the
    // visible jelly boundary before the acrosome opens. Only the first sperm fuses.
    function secondSperm(){
      if(t<1.765||t>=4.25)return null;
      const contact=jellyContact;
      const arrival=ease(1.765,contact,t), swim=ease(2.295,2.74,t);
      const slide=ease(2.74,3.36,t), leave=ease(3.315,4.17,t);
      const phase=.2*arrival+.73*Math.min(1,Math.max(0,(t-contact)/.5));
      const turn=.36-.12*arrival-.066*swim+.074*slide+1.17*leave+.034*Math.sin(19*t);
      const sn=Math.sin(turn),cs=Math.cos(turn);
      const x=half*(.39-.20*arrival-.041*swim-.046*slide-.31*leave);
      // Anchor the tip to the same moving surface used for the fertilization
      // envelope. Allow for the thickness of both outlines, even on small screens.
      const tipX=x-tipLength*cellScale*sn;
      const gap=14+4*slide+68*leave;
      const limit=coat(tipX)-gap-tipLength*cellScale*cs;
      const y=mix(jellyAt(x)-119*(1-arrival)+13*ease(contact,2.41,t),limit,swim);
      const shape=acrosomeAt(phase);
      const at=localY=>[x-sn*cellScale*localY,y+cs*cellScale*localY];
      const center=at(-158);
      center[0]+=cs*11;center[1]+=sn*11;
      return {x,y,turn,phase,shape,center,process:at(shape.exposed[6][1]*.6)};
    }
    const second=secondSperm();
    function drawSecond({x,y,turn,phase,shape}){
      const {tipLine,patch,exposed,grow}=shape;
      c.save();c.translate(x,y);c.rotate(turn);c.scale(cellScale,cellScale);
      c.beginPath();c.moveTo(0,-345);
      for(let i=1;i<=72;i++){
        const u=i/72;
        c.lineTo(Math.sqrt(u)*(65*Math.sin(12*u-31*t)+38*Math.cos(9*t)),-345-765*u);
      }
      line('#59407c',8);line('#cab5df',4);
      both(tipLine);
      const cyt=c.createLinearGradient(-51,0,51,0);
      cyt.addColorStop(0,'#beaad8');cyt.addColorStop(.5,'#f4ecff');cyt.addColorStop(1,'#cdb9e5');
      fill(cyt);bilayer('plasma',5.5);
      both(patch);
      if(phase<.69){
        c.save();c.globalAlpha*=1-ease(.389,.69,phase);fill('#ffc075');c.restore();
      }
      bilayer('acrosome',5);
      // At this scale simplify the bundle to a solid strand. Particles move
      // through the same aperture and use the same paths as in the first close-up.
      if(phase<.86){
        for(let i=0;i<enzymeSites.length;i+=2){
          const p=cargo(i,phase);
          if(p.alpha<=0)continue;
          c.save();c.globalAlpha*=p.alpha;
          const r=p.r+2.6*ease(-8,10,p.y);
          disc(p.x,p.y,r,'#dc5928');line('#a23412',.85);c.restore();
        }
      }
      const bundle=ease(.49,.735,phase);
      for(const [ax,ay] of actinSites){
        disc(mix(ax,ax*.5,bundle),mix(ay,ay*.68-15,bundle),2.3,'#08896b');
      }
      if(bundle>0){
        c.beginPath();c.moveTo(0,-54);
        c.lineTo(0,mix(-40,exposed[6][1]-5,bundle));
        line('#058364',7.8);line('#6bd7aa',2.5);
      }
      if(grow>0){
        for(let i=0;i<12;i++){
          const py=-2+7.45*i;
          if(py>exposed[6][1]-8)break;
          for(const side of [-1,1])disc(side*11,py,2.35,'#366eca');
        }
      }
      midpiece();contents(true,true);c.restore();
    }
    function renderJelly() {
      if(t>=3.56) return;
      const limit=Math.ceil(half)+5;
      c.save();
      c.globalAlpha*=1-ease(2.51,3.56,t);
      c.beginPath();
      for(let x=-limit;x<=limit;x+=2)
        c.lineTo(x,jellyAt(x));
      line('#5db4a9ba',1.24-.8*detail);
      for(let x=limit;x>=-limit;x-=2)c.lineTo(x,coat(x));
      c.closePath();
      const gel=c.createLinearGradient(0,-130,0,-12);
      gel.addColorStop(0,'#b4e8e162');
      gel.addColorStop(.63,'#85d3cf64');
      gel.addColorStop(1,'#b8eee34f');
      fill(gel);
      c.clip();

      // World-space tiles: zooming and scrubbing never reshuffle the mesh.
      const count=Math.ceil((half+68)/32);
      c.globalAlpha*=1-.47*detail;
      const inks=['#3d9b903b','#ffffff8a','#429f9c32','#6ebfb955'];
      for(let layer=0;layer<4;layer++){
        c.beginPath();
        for(let j=-count;j<=count;j++){
          for(let n=0;n<2;n++){
            const i=j*151+layer*23+n*11+4800;
            const x=32*(j+rand(i)),y=surface(x)-17-116*rand(i+1);
            const dx=12+rand(i+2)*17,dy=26*rand(i+3)-13;
            const bow=(4+rand(i+4)*11)*(n?1:-1);
            c.moveTo(x,y);
            c.bezierCurveTo(x+dx*.38,y+bow,x+dx*.61,y+dy-bow,x+dx,y+dy);
            c.bezierCurveTo(x+dx*1.39,y+dy+bow,x+dx*1.61,y+2*dy-.52*bow,x+2*dx,y+2*dy);
          }
        }
        line(inks[layer],(.72+.25*(layer%2))*(1-.41*detail));
      }
      for(let layer=0;layer<2;layer++){
        c.beginPath();
        for(let j=-count;j<=count;j++){
          for(let n=0;n<9;n++){
            const i=j*157+layer*58+6*n+8700;
            const x=32*(j+rand(i)),y=surface(x)-17-116*rand(i+1);
            const r=.34+.72*rand(i+2);
            c.moveTo(x+r,y);c.arc(x,y,r,0,tau);
          }
        }
        fill(layer?'#ffffff8a':'#318d8034');
      }
      c.restore();
    }
    function renderCoat(pore) {
      if(base-k*98>h) return;
      const limit=Math.ceil(half)+5, step=t<1.95?1.25:3;
      const elevated=lift(0);
      function span(from,to) {
        c.moveTo(from,coat(from));
        for(let x=Math.ceil(from/step)*step;x<to;x+=step)c.lineTo(x,coat(x));
        c.lineTo(to,coat(to));
      }
      c.save();
      c.beginPath();span(-limit,limit);
      c.lineTo(limit,170);c.lineTo(-limit,170);c.closePath();fill('#77c5e125');
      // Fine tethers disappear locally as granule contents reach the coat.
      if(t<3.1) {
        c.beginPath();
        for(let j=-Math.ceil(limit/16);j<=Math.ceil(limit/16);j++) {
          const x=j*16+rand(j+302)*5, len=1-ease(2,2.4,t-.65*Math.abs(x)/half);
          if(Math.abs(x)<48-30*detail*(1-open)||len<=0)continue;
          const y=membrane(x);
          c.moveTo(x,y);c.lineTo(x+(rand(j+304)-.5)*3,y+(coat(x)-y)*len);
        }
        line('#908f6a66',1.32-.81*detail);
      }
      c.beginPath();
      if(pore>0) { span(-limit,-pore);span(pore,limit) }
      else span(-limit,limit);
      line('#1d7793',5.7-3.35*detail+2*elevated);line('#abe6e9',2.7-1.66*detail+elevated);
      c.restore();
    }
    const pitch=67, granules=[];
    for(let j=-Math.ceil(half/pitch)-1;j<=Math.ceil(half/pitch);j++) {
      const x=(j+.5)*pitch;
      const u=t-1.94-.68*Math.abs(x)/half-.085*rand(j);
      granules.push({x,u,y:surface(x)+31-14*ease(0,.14,u)});
    }
    function membranePath(outline=false) {
      let prevX=-half-100;
      c.beginPath(); c.moveTo(prevX,membrane(prevX));
      function follow(to) {
        const step=t<1.95?1.25:4;
        for(let x=prevX+step;x<to;x+=step)c.lineTo(x,membrane(x));
        c.lineTo(to,membrane(to));prevX=to;
      }
      for(const {x,u} of granules) {
        const y=surface(x), radius=17*(1-ease(.42,.94,u)), gap=radius*ease(.12,.56,u);
        if (u<.12 || radius<.1) continue;
        follow(x-gap);prevX=x+gap;
        c.bezierCurveTo(x-gap,y+radius*.48,x-radius,y+radius*.36,x-radius,y+radius);
        c.bezierCurveTo(x-radius,y+radius*2.27,x+radius,y+radius*2.27,x+radius,y+radius);
        c.bezierCurveTo(x+radius,y+radius*.36,x+gap,y+radius*.48,x+gap,y);
      }
      if(fused&&t<1.985) {
        follow(-join);
        if(outline)c.moveTo(join,sideY);else headPath();
        prevX=join;
      }
      follow(half+100);
    }
    function local() {
      c.save();c.translate(w/2,base);c.scale(k,k);
      renderJelly();
      const pore=Math.max(7,join+2.5)*ease(.998,1.057,t)*(1-ease(1.84,1.97,t));
      renderCoat(pore);
      if(t<1.96) {
        c.save();c.translate(sx,apex);c.rotate(angle);c.translate(0,-apex);
        tail();c.restore();
      }
      // Fill inside the union only. The two halves of the membrane meet
      // at the neck; there is no independent egg stroke below the sperm.
      membranePath();
      c.save();
      c.lineTo(half+100,260);c.lineTo(-half-100,260);c.closePath();
      const yolk=c.createLinearGradient(0,-20,0,165);
      yolk.addColorStop(0,'#ffdf94');yolk.addColorStop(.4,'#f8c16e');yolk.addColorStop(1,'#dc9257');
      fill(yolk);c.clip();
      if(fused&&t<2) {
        const cyt=c.createLinearGradient(0,-80,0,29);
        cyt.addColorStop(0,'#e5def7');cyt.addColorStop(.46,'#eee3ed');cyt.addColorStop(1,'#ffe6c000');
        c.save();c.globalAlpha*=1-sink;c.fillStyle=cyt;c.fillRect(-46,-180,92,210);c.restore();
      }
      for(let i=0;i<475;i++) {
        const x=half*(2*rand(i)-1);
        disc(x,surface(x)+rand(3*i+104)*155,.8+3*rand(i+477),i%2?'#fffbd74a':'#b5652430');
      }
      if(t>1.4&&t<2.9) {
        const r=calciumRadius;
        c.beginPath();c.arc(0,0,r,0,pi);
        line('#fffbc753',20);line('#fffdd195',7);
      }
      c.restore();
      membranePath(true);
      bilayer('egg',5.6-3.6*detail);
      if(fused&&t<2.36){
        c.save();c.globalAlpha*=1-ease(2,2.36,t);
        c.beginPath();
        if(t<1.985){c.moveTo(-join,sideY);headPath()}
        else for(let x=-join;x<=join;x+=1)c.lineTo(x,surface(x));
        const thickness=mix(weight*cellScale,5.6,ease(1.312,1.61,t));
        bilayer('plasma',thickness);
        c.beginPath();trace(joinedTip);trace(joinedTip,-1);
        bilayer('acrosome',thickness);
        c.restore();
      }
      for(const {x,y,u} of granules) {
        if(u<.12) {
          pearl(x,y,16,16,['#ffe5d6','#f59c7e','#e96656']);line('#a53f34',1.8);
        }
        if(u>.93)continue;
        c.save();c.globalAlpha*=1-ease(.62,.93,u);
        for(let j=0;j<12;j++) {
          const seed=x+j*307, a=tau*rand(seed), r=11*Math.sqrt(rand(seed+23));
          const out=ease(.125,.45,u-.095*rand(seed+8));
          const dx=(rand(seed+54)-.5)*62;
          const fx=x+(1-out)*r*Math.cos(a)+ease(.72,1,out)*dx;
          const fy=mix(y+r*Math.sin(a),Math.min(surface(fx)-4,coat(fx)+5+6*rand(seed+3)),out);
          disc(fx,fy,2.3+rand(seed+5)*.7,'#b53730');
        }
        c.restore();
      }
      if(t<2.64) {
        c.save();c.translate(sx,apex);c.rotate(angle);c.translate(0,-apex);
        drawHead();c.restore();
      }
      if(second)drawSecond(second);
      c.restore();
      const point=(s,x,y,side,row)=>label(s,w*.5+k*x,base+k*y,side,row);
      if(t<2) {
        if(names)sectionLabels();
        if(second&&t>=1.94)point('別の精子',...second.center,1,.104);
      } else if(t<4){
        point('別の精子',...second.center,1,.12+.258*ease(3.57,3.87,t));
        if(t<2.28)point('ゼリー層',-half*.21,-101,-1,.405);
        if(second.phase>.812&&t<3.68)point('先体突起',...second.process,1,.352);
        else if(t<2.16)point('先体',second.x,second.y-5,1,.312);
        else if(t>=2.28&&t<2.45){
          const grain=cargo(second.phase<.595?20:6,second.phase);
          const dx=grain.x*cellScale,dy=grain.y*cellScale;
          point('分解酵素など',second.x+dx*Math.cos(second.turn)-dy*Math.sin(second.turn),
            second.y+dx*Math.sin(second.turn)+dy*Math.cos(second.turn),-1,.46);
        }
        const here=-half*.315;
        point(t<3?'卵黄膜':'受精膜',here,coat(here),-1,t<2.45?.615:.52);
        if(t<3){
          const releasing=granules.find(g=>g.u>=.15&&g.u<.53&&g.x>0&&g.x<half*.9);
          if(releasing)point('開口放出',releasing.x,membrane(releasing.x),1,.575);
          const closed=granules.find(g=>g.u<.12&&g.x>-half*.68&&g.x<0);
          if(closed)point('表層粒',closed.x,closed.y,-1,.89);
        }
        // The lipid membrane stays intact between adjacent granules.
        point('卵の細胞膜',pitch,membrane(pitch),1,.866);
      } else {
        point('受精膜',-half*.22,coat(-half*.22),-1,.51);
        point('卵の細胞膜',pitch,membrane(pitch),1,.78);
      }
    }
    function overview() {
      // At the last step, expand the overview itself to follow both nuclei.
      const small=Math.min(52,w*.091,h*.098)*(1-.16*detail), big=Math.min(w*.286,h*.378);
      const r=mix(small,big,zoom), cx=mix(small*1.7,w/2,zoom), cy=mix(small*1.88,h/2,zoom);
      const advance=ease(4.23,4.96,t);
      const male=[.15*ease(1.91,3.42,t)*(1-advance),mix(-.855+.265*ease(1.91,3.8,t),-.133,advance)];
      const female=[-.28*(1-advance),mix(.31,.135,advance)];
      c.save();c.translate(cx,cy);c.scale(r,r);
      if(zoom<1) {
        c.save();c.globalAlpha*=1-zoom;
        c.beginPath();c.roundRect(-1.49,-1.64,2.98,3.05,.33);fill('#ffffffde');line('#c4ded8',1/r);
        c.restore();
      }
      c.beginPath();
      for(let i=-90;i<=90;i++) {
        const a=pi*i/90;
        const R=1.035+.135*ease(2.16,3.21,t-.78*Math.abs(a/pi));
        c.lineTo(R*Math.sin(a),-R*Math.cos(a));
      }
      c.closePath();fill('#8ce0ea3a');line('#529aaa',.028);line('#c1f6fd',.011);
      pearl(0,0,1,1,['#fff1bd','#ffcb7c','#e4994b']);line('#b66b33',.018);
      for(let i=0;i<300;i++) {
        const a=tau*rand(i),d=.97*Math.sqrt(rand(i+13));
        disc(d*Math.cos(a),d*Math.sin(a),.007+.018*rand(i+432),i%2?'#fff5b669':'#b2652c42');
      }
      for(let i=0;i<58;i++) {
        const a=tau*i/58;
        const u=t-1.97-.86*Math.min(i,58-i)/29;
        const radial=.92+.06*ease(0,.25,u);
        if(u<.25) disc(radial*Math.sin(a),-radial*Math.cos(a),.041*(1-ease(.02,.25,u)),'#ca5943');
      }
      if(t<1.91){
        c.save();c.translate(.0026*sx,-1+.0026*apex);c.rotate(angle);
        c.scale(.0026,.0026);c.translate(0,-apex);
        tail();
        if(fused){
          c.beginPath();c.moveTo(-join,sideY);headPath();fill('#e4dcf4');line('#6b3288',3.5);
        }
        drawHead(true);c.restore();
      }
      if(t>=1.91) {
        pearl(...male,.04+.09*ease(1.91,2.4,t),.048+.082*ease(1.91,2.4,t),['#dfd8f5','#9781c4','#574576']);
        line('#64457c',.01);
      }
      pearl(...female,.135,.135,['#fbd4e3','#d183a2','#974463']);line('#903c60',.01);
      if(zoom<1) {
        c.save();c.globalAlpha*=1-zoom;
        c.beginPath();const range=mix(mix(1,.70,mag),.245,detail);const cy=-1+.0026*(h/2-base)/k;
        c.roundRect(-.46*range,Math.max(-1.60,cy-.34*range),.92*range,.68*range,.05);
        line('#fff',4/r);line('#106854',2/r);
        c.restore();
      }
      c.restore();
      if(zoom>.95) {
        label('雄性前核',cx+male[0]*r,cy+male[1]*r,1,.29);
        label('雌性前核',cx+female[0]*r,cy+female[1]*r,-1,.69);
        label('受精膜',cx-.84*r,cy-.814*r,-1,.13);
      }
    }
    if(zoom<1) { c.save(); c.globalAlpha=1-zoom;local();c.restore() }
    overview();
  }

  let show;
  const query=new URLSearchParams(location.search);
  let startAtBlock=query.get('study')==='fertilization'&&query.get('step')==='polyspermy';
  let startAtAcrosome=query.get('study')==='fertilization'&&query.get('step')==='acrosome';
  let startAtFusion=query.get('study')==='fertilization'&&query.get('step')==='fusion';
  function createViewer() {
    const dlg=document.createElement('dialog');
    dlg.id='fertilization';
    dlg.setAttribute('aria-labelledby','fert-title');
    const svg=path=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg>';
    dlg.innerHTML=`
      <div class="modalHead"><h2 id="fert-title">受精のしくみ</h2>
      <button type="button" aria-label="閉じる" data-close>${svg('M6 6l12 12M18 6L6 18')}</button></div>
      <canvas role="img" aria-describedby="fert-detail" aria-label="卵全体と卵表面の断面を連動させた受精の模式図"></canvas>
      <div class="fert-controls">
        <button type="button" data-play></button>
        <button type="button" data-reset title="最初から再生" aria-label="最初から再生">${svg('M3 11a9 9 0 1 1 2.5 7M3 4v7h7')}</button>
        <input type="range" min="0" max="5" step=".005" value="0" aria-label="受精の進み具合">
        <select aria-label="拡大図の再生速度"><option value=".25">0.25 倍</option><option value=".5">0.5 倍</option><option value="1" selected>1 倍</option><option value="2">2 倍</option></select>
        <label class="fert-names">名称<input type="checkbox" checked></label>
      </div>
      <div class="fert-steps" role="group" aria-label="受精段階を選択">
        ${stages.map(([name])=>'<button type="button">'+name+'</button>').join('')}
      </div>
      <div class="acro-steps" role="group" aria-label="先体反応の前後を比較" hidden>
        ${acroPhases.map(([,name])=>'<button type="button">'+name+'</button>').join('')}
      </div>
      <div class="fusion-steps" role="group" aria-label="膜融合の前後を比較" hidden>
        ${phases.map(([,name])=>'<button type="button">'+name+'</button>').join('')}
      </div>
      <div class="block-steps" role="group" aria-label="別の精子と多精拒否の過程" hidden>
        ${blockPhases.map(([,name])=>'<button type="button">'+name+'</button>').join('')}
      </div>
      <div class="fert-explain"><h3 aria-live="polite"></h3><p id="fert-detail"></p>
      <small>緑の枠は拡大した範囲です。膜の由来を色で示した模式図です。大きさ・粒の数・時間は模式的に示し、鞭毛の取り込みは省略しています。別の精子の動きは一例です。</small></div>`;
    document.body.appendChild(dlg);
    const get=s=>dlg.querySelector(s), canvas=get('canvas'), c=canvas.getContext('2d');
    const play=get('[data-play]'), slider=get('[type=range]'), names=get('[type=checkbox]'), rate=get('select');
    const buttons=Array.from(dlg.querySelectorAll('.fert-steps button'));
    const phasesBox=get('.fusion-steps'),details=Array.from(phasesBox.querySelectorAll('button'));
    const acroBox=get('.acro-steps'),acroButtons=Array.from(acroBox.querySelectorAll('button'));
    const blockBox=get('.block-steps'),blockButtons=Array.from(blockBox.querySelectorAll('button'));
    let current=-1,caption=null;
    let t=0, step=-1, running=false, frame=0, prev=0;
    function phaseAt(stage){
      if(stage===0)return t<.30?0:t<.428?1:t<.699?2:3;
      if(stage===1)return t<1.225?0:t<1.55?1:t<1.79?2:3;
      if(stage===2||stage===3)return t<2.465?0:t<2.735?1:t<3.335?2:3;
      return -1;
    }
    function stepInfo(stage,ph) {
      if(stage===0)return t<.132?intro:t>=.926?attachment:acroPhases[ph];
      if(stage===1)return phases[ph];
      if(stage===2||stage===3){
        if(t>=jellyContact&&t<2.225)return contactInfo;
        if(t>=2.225&&t<2.465)return releaseInfo;
        if(t>=3.335&&t<3.695)return barrierInfo;
        return blockPhases[ph];
      }
      return null;
    }
    function update() {
      const next=Math.min(4,Math.floor(t));
      const block=next===2||next===3;
      const ph=phaseAt(next),info=stepInfo(next,ph);
      if (step!==next||current!==ph||caption!==info) {
        caption=info;
        acroBox.hidden=next!==0;
        phasesBox.hidden=next!==1;
        blockBox.hidden=!block;
        get('.fert-explain').scrollTop=0;
        current=ph;
        step=next;
        get('h3').textContent=ph<0?stages[step][1]:info[2];
        get('#fert-detail').innerHTML=ph<0?stages[step][2]:info[3];
        details.forEach((b,i)=>b.setAttribute('aria-current',String(step===1&&i===ph)));
        acroButtons.forEach((b,i)=>b.setAttribute('aria-current',String(step===0&&i===ph)));
        blockButtons.forEach((b,i)=>b.setAttribute('aria-current',String(block&&i===ph)));
        buttons.forEach((b,i)=>b.setAttribute('aria-current',String(i===step)));
        slider.setAttribute('aria-valuetext',ph<0?stages[step][0]:info[2]);
      }
      slider.value=t;
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if (!w||!h)return;
      const dpr=Math.min(2,window.devicePixelRatio||1);
      if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)) {
        canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
      }
      c.setTransform(dpr,0,0,dpr,0,0);
      draw(c,w,h,t,names.checked);
    }
    function tick(now) {
      if (!running||!dlg.open) return;
      if (prev)t=Math.min(5,t+Math.min(150,now-prev)*Number(rate.value)/(t<.132?30600:t<1?15600:t<2?11200:t<2.74?10000:t<4?6600:5400));
      prev=now;
      update();
      if(t===5)toggle(false);
      else frame=requestAnimationFrame(tick);
    }
    function toggle(on) {
      cancelAnimationFrame(frame);running=on;
      if(on) {
        if(t===5)t=0;
        prev=0;frame=requestAnimationFrame(tick);
      }
      play.title=on?'一時停止':'再生';
      play.setAttribute('aria-label',play.title);
      play.innerHTML=svg(on?'M6 4h4v16H6zM14 4h4v16h-4z':'M6 3L21 12 6 21Z');
    }
    play.onclick=()=>toggle(!running);
    get('[data-reset]').onclick=()=>{t=0;toggle(true);update()};
    get('[data-close]').onclick=()=>dlg.close();
    names.onchange=update;
    slider.oninput=()=>{toggle(false);t=Number(slider.value);update()};
    buttons.forEach((b,i)=>b.onclick=()=>{
      toggle(false);t=[acroPhases[0][0],1.33,2.43,3.61,4.55][i];update();
    });
    acroButtons.forEach((b,i)=>b.onclick=()=>{toggle(false);t=acroPhases[i][0];update()});
    blockButtons.forEach((b,i)=>b.onclick=()=>{toggle(false);t=blockPhases[i][0];update()});
    details.forEach((b,i)=>b.onclick=()=>{toggle(false);t=phases[i][0];update()});
    dlg.onclose=()=>{if(!dlg.open)toggle(false)};
    dlg.onclick=e=>{
      if(e.target!==dlg)return;
      const r=dlg.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close();
    };
    new ResizeObserver(()=>{if(dlg.open)update()}).observe(canvas);
    return ()=>{
      if(dlg.open)return;
      dlg.showModal();dlg.scrollTop=0;
      const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
      t=startAtBlock?blockPhases[0][0]:startAtFusion?phases[0][0]:(startAtAcrosome||reduced?acroPhases[0][0]:0);
      toggle(!reduced&&!startAtFusion&&!startAtAcrosome&&!startAtBlock);startAtBlock=false;startAtFusion=false;startAtAcrosome=false;
      update();play.focus({preventScroll:true});
    };
  }
  window.openFertilization=()=>{
    if(!show)show=createViewer();
    show();
  };
})();
