// A schematic section through the sperm entry site. Both views use the same
// time coordinate so scrubbing backwards also reverses membrane deformation.
(() => {
  'use strict';
  const stages = [
    ['先体反応','精子から先体突起が伸びる',
      'ゼリー層に触れると、<strong>先体の膜と精子の細胞膜</strong>が融合し、先体の中身が放出されます。やがて先体突起が伸び、卵黄膜に結合します。'],
    ['膜融合','精子の細胞膜と卵の細胞膜が融合する',
      '<strong>先体突起を覆う膜</strong>が卵の細胞膜とつながり、両者の細胞質が連続します。つながった部分が広がると、精子の核が卵の中に入ります。'],
    ['表層反応','表層粒が中身を放出する',
      'カルシウムイオン濃度が上がると、卵の<strong>表層粒</strong>の膜が細胞膜と融合します。中身が卵の外に出る様子を見てみましょう。これを<strong>開口放出</strong>といいます。'],
    ['受精膜','受精膜ができ、多精を防ぐ',
      '表層粒から出た物質が働くと、<strong>卵黄膜</strong>が持ち上がって硬くなり、<strong>受精膜</strong>になります。他の精子は卵の細胞膜に届かなくなります（多精拒否）。'],
    ['前核','雌雄の前核が近づく',
      '精子の核が膨らんで<strong>雄性前核</strong>となり、卵に由来する<strong>雌性前核</strong>と近づきます。このあと、２つの前核が融合します。']
  ];
  const phases=[
    [1.105,'接近','先体突起の先が卵の細胞膜に近づく','先体突起が水色の<strong>卵黄膜</strong>を通り抜けます。紫の<strong>精子の細胞膜</strong>と黄色の<strong>卵の細胞膜</strong>は、まだ別々です。'],
    [1.33,'融合','２つの細胞膜がつながる','先体突起の先で、<strong>精子の細胞膜と卵の細胞膜</strong>が融合します。両者の間に小さな通り道が開き、細胞質がつながります。'],
    [1.695,'核の移動','つながった部分を精子の核が通る','紫と黄色の線をたどってみましょう。<strong>膜がつながった部分</strong>が広がり、そこを通って精子の核が卵の中へ移動します。'],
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
  function draw(c,w,h,t,names) {
    const zoom=ease(3.98,4.26,t);
    const mag=ease(.1,.94,t)*(1-ease(1.78,2.21,t));
    const k=Math.min(w/414,h/350)*(1+.58*mag), half=w/(2*k), base=h*.615;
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
      if (!names) return;
      c.font='600 '+font+'px "Hiragino Sans","Noto Sans JP","Noto Sans CJK JP",sans-serif';
      const width=c.measureText(text).width+font*1.14,height=font*1.86;
      const color=({'精子の細胞膜':'#70398a','精子由来の膜':'#70398a','卵の細胞膜':'#904811','卵黄膜':'#15637d','受精膜':'#15637d'})[text]||'#195f54';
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
    // Head points along +y. The midpiece follows the head and the bend
    // propagates towards the free end of the flagellum.
    function sperm(x,y,angle,size,react,length,entry) {
      c.save(); c.translate(x,y); c.rotate(angle); c.scale(size,size);
      const membrane=1-ease(.08,.64,entry);
      c.save();c.globalAlpha*=1-ease(.28,1,entry);
      c.beginPath();c.moveTo(0,-29);
      for (let i=1;i<=72;i++) {
        const u=i/72;
        c.lineTo(u*(31*Math.sin(10*u-35*t)+21*Math.cos(7*t)),-29-204*u);
      }
      line('#493f77',3);line('#aaadd6',1.1);
      pearl(0,-26,10.5,8,['#ddd5f2','#8c7bb1','#524578']);
      c.restore();
      if (length>0) {
        c.save();c.globalAlpha*=membrane;
        c.beginPath();c.moveTo(0,18);c.lineTo(0,21+length);
        line('#604882',7);line('#c6b8dd',4);
        disc(0,21+length,4.6,'#b24b70',3.5);
        c.restore();
      }
      c.save();c.globalAlpha*=membrane;
      c.beginPath();c.moveTo(0,24);
      c.bezierCurveTo(-14,19,-25,-22,0,-23);
      c.bezierCurveTo(25,-22,14,19,0,24);
      fill('#ccc2e6');line('#665586',2.2);
      c.restore();
      pearl(0,-3,12+entry*3,17,['#ddd4f5','#877bb7','#574186']);
      disc(-4,-9,3,'#fff7',5);
      if (react<1) {
        c.globalAlpha*=1-react;
        pearl(0,18,7,6,['#ffc7b7','#eb695c','#a2354e']);
      }
      c.restore();
    }
    // Section normal to the egg at the point of contact. Once the membranes
    // have fused, one contour bounds both cytoplasms. The nucleus has its own
    // trajectory and does not touch the contour.
    const surface=x=>x*x/(half*12);
    const calciumRadius=half*Math.max(0,t-1.4)*.97;
    const lift=x=>ease(2.21,3.37,t-.64*Math.abs(x)/half);
    const rise=ease(1.09,1.51,t)*(1-ease(1.60,1.99,t));
    const membrane=x=>surface(x)-rise*13*Math.exp(-((x/44)**2));
    const coat=x=>surface(x)-17-73*lift(x);
    const react=ease(.256,.44,t);
    const approach=ease(0,.93,t);
    const fused=t>=1.225, open=ease(1.225,1.55,t);
    const sink=ease(1.50,1.985,t);
    const entry=ease(1.46,1.93,t);
    const angle=.27*(1-ease(.05,.84,t));
    const sx= Math.sin(angle)*(174-94*approach);
    const center=-174+94*approach+8*ease(.95,1.34,t);
    const sy=center+entry*126+ease(1.93,2.67,t)*137;
    const tip=mix(center+26,-21,ease(.34,.91,t))+ease(.98,1.225,t)*(16.5+membrane(0));
    const length=tip-center-24;
    const width=fused?2.2+19.8*ease(1.225,1.535,t):5.4, join=width+6+8*sink;
    const cap=center-29, top=cap*(1-sink);
    const shoulder=center*(1-sink), rad=21+open*3-sink*2;
    const sideY=membrane(join);
    // Each half of the head is traversed in the opposite direction so that
    // the stroke runs continuously from one edge of the egg to the other.
    function headPath(continuous){
      const shoulderY=shoulder, shoulderX=rad;
      const neck=mix(tip-6,sideY-(1-sink)*12,continuous?1:0);
      const factor=1-sink;
      if(continuous) {
        c.bezierCurveTo(-join+6,sideY,-width,sideY-4*factor,-width,neck);
      }else{
        c.moveTo(0,tip);
        c.bezierCurveTo(-3,tip,-width,tip-1,-width,neck);
      }
      const low=mix(neck,shoulderY,.58);
      c.bezierCurveTo(-width,low,-shoulderX,mix(low,shoulderY,.11),-shoulderX,shoulderY);
      c.bezierCurveTo(-shoulderX,top+7*factor,-13,top,0,top);
      c.bezierCurveTo(13,top,shoulderX,top+7*factor,shoulderX,shoulderY);
      c.bezierCurveTo(shoulderX,mix(low,shoulderY,.11),width,low,width,neck);
      if(continuous)c.bezierCurveTo(width,sideY-4*factor,join-6,sideY,join,sideY);
      else c.bezierCurveTo(width,tip-1,3,tip,0,tip);
    }
    function tail() {
      c.save();
      c.globalAlpha*=1-ease(1.61,1.93,t);
      const root=mix(top,-2,sink*.1);
      c.beginPath();c.moveTo(0,root);
      for(let j=1;j<=90;j++){
        const f=j/90;
        c.lineTo(Math.sqrt(f)*(23*Math.sin(f*11-31*t)+18*Math.cos(9*t)),root-205*f);
      }
      line('#524475',3.1);line('#b2acd4',1.2);
      pearl(0,root,11,8,['#eee7fb','#a594c9','#55477c']);
      c.restore();
    }
    function contents(){
      pearl(0,sy,13+entry*2.5,18,['#e0d9ff','#8775bb','#503980']);
      disc(-4,sy-6,3,'#fffc',4);
      if (react<1) {
        c.save();c.globalAlpha*=1-react;
        pearl(0,center+18,6.4,6,['#ffc7b7','#eb695c','#a2354e']);
        c.restore();
      }
      if(t>.258&&t<.73) {
        c.save();c.globalAlpha*=1-ease(.36,.73,t);
        for(let j=0;j<14;j++){
          const f=ease(.256,.63,t-.08*rand(j));
          disc((rand(j+76)-.5)*64*f,center+24+(10+32*rand(j+9))*f,2.45,'#d8684f');
        }
        c.restore();
      }
    }
    const pitch=67, granules=[];
    for(let j=-Math.ceil(half/pitch)-1;j<=Math.ceil(half/pitch);j++) {
      const x=(j+.5)*pitch;
      const u=t-1.94-.68*Math.abs(x)/half-.085*rand(j);
      granules.push({x,u,y:surface(x)+31-14*ease(0,.14,u)});
    }
    function membranePath() {
      let prevX=-half-100;
      c.beginPath(); c.moveTo(prevX,membrane(prevX));
      function follow(to) {
        for(let x=prevX+4;x<to;x+=4)c.lineTo(x,membrane(x));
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
        follow(-join);headPath(true);prevX=join;
      }
      follow(half+100);
    }
    function local() {
      c.save();c.translate(w/2,base);c.scale(k,k);
      // The jelly coat is shown as a hydrated layer of fine fibres.
      c.save();c.globalAlpha*=1-ease(1.9,3.32,t);
      c.beginPath();
      for(let x=-half;x<half+5;x+=3)c.lineTo(x,surface(x)-130+Math.sin(x*.06)*3);
      line('#8fc8c69c',1.4);
      c.lineTo(half,88);c.lineTo(-half,88);fill('#9ee0d948');
      for(let i=0;i<125;i++) {
        const x=half*(2*rand(i)-1),y=surface(x)-29-rand(i+42)*94;
        c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+8,y-14,x+14,y+15,x+33,y-2);
        line('#6bb7ae42',1.15);
      }
      c.restore();
      c.beginPath();
      const pore=(fused?Math.max(14,join+3):14)*ease(.94,1.13,t)*(1-ease(1.84,1.97,t));
      for(let x=-half-4;x<half+5;x+=3) {
        if(Math.abs(x)<pore)c.moveTo(x,coat(x));
        else c.lineTo(x,coat(x));
      }
      line('#28778c',5.7+2*lift(0));line('#a6e7e8',2.7+lift(0));
      c.beginPath();
      for(let x=-half-4;x<half+5;x+=3)c.lineTo(x,coat(x));
      c.lineTo(half+5,170);c.lineTo(-half-5,170);fill('#77c5e125');
      if(t<1.96) {
        c.save();c.translate(sx,center);c.rotate(angle);c.translate(0,-center);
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
        c.save();c.globalAlpha*=1-sink;c.fillStyle=cyt;c.fillRect(-46,-150,92,180);c.restore();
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
      membranePath();
      line('#a25220',5.6);line('#ffdc72',2.45);
      if(fused&&t<2.36){
        c.save();c.globalAlpha*=1-ease(2,2.36,t);
        c.beginPath();
        if(t<1.985){c.moveTo(-join,sideY);headPath(true)}
        else for(let x=-join;x<=join;x+=1)c.lineTo(x,surface(x));
        line('#6b3288',5.6);line('#dbabff',2.45);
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
        c.save();c.translate(sx,center);c.rotate(angle);c.translate(0,-center);
        if(!fused){
          c.beginPath();headPath(false);c.closePath();fill('#e4dcf4');
          line('#6b3288',4.6);line('#dbabff',1.95);
        }
        contents();c.restore();
      }
      let otherX,otherY;
      if(t>=2.93) {
        const back=ease(3.7,4.38,t), approach=ease(2.93,3.57,t);
        otherX=half*(.76-.57*approach-.36*back);
        otherY=coat(otherX)-24-179*(1-approach)-95*back;
        sperm(otherX,otherY,.35+.1*Math.sin(13*t)+.8*back,.85,1,0,0);
      }
      c.restore();
      const point=(s,x,y,side,row)=>label(s,w*.5+k*x,base+k*y,side,row);
      if(t<1) {
        point('ゼリー層',-half*.31,-84,-1,.48);
        point('精子',sx+6,sy-2,1,t<.4?.15:.22);
        if(t<.35) point('先体',sx-Math.sin(angle)*19,sy+18,1,.41);
        else point('先体突起',sx-Math.sin(angle)*(20+length*.72),sy+Math.cos(angle)*(20+length*.72),1,.45);
        point('卵黄膜',-half*.39,coat(-half*.39),-1,.68);
        point('卵の細胞膜',half*.25,membrane(half*.25),1,.83);
      } else if(t<2) {
        point('卵黄膜',-half*.45,coat(-half*.45),-1,.505);
        point('卵の細胞膜',-half*.43,membrane(-half*.43),-1,.815);
        if(t<1.79) {
          point('精子の細胞膜',rad,shoulder,1,.18);
          point('精子の核',0,sy,1,t<1.61?.385:.74);
          if(fused) point('融合部',join,sideY,1,t<1.61?.715:.435);
          else point('先体突起',0,tip-10,1,.58);
        } else {
          point('精子由来の膜',0,top,1,.36);
          point('精子の核',0,sy,1,.84);
          const cy=Math.min(.75*calciumRadius,.27*h/k);
          point('Ca²⁺の増加',-Math.sqrt(calciumRadius**2-cy**2),cy,-1,.938);
        }
      } else if(t<3) {
        const releasing=granules.find(g=>g.u>=.15&&g.u<.53&&g.x>0&&g.x<half*.9);
        if(releasing)point('開口放出',releasing.x,membrane(releasing.x),1,.36);
        const closed=granules.find(g=>g.u<.12&&g.x>-half*.68&&g.x<0);
        if(closed)point('表層粒',closed.x,closed.y,-1,.89);
        point('卵黄膜',-half*.31,coat(-half*.31),-1,.49);
        point('卵の細胞膜',0,surface(0),1,.83);
      } else {
        point('受精膜',-half*.22,coat(-half*.22),-1,.51);
        if(t>=3.34)point('別の精子',otherX,otherY,1,.18);
        point('卵の細胞膜',half*.18,surface(half*.18),1,.78);
      }
    }
    function overview() {
      // At the last step, expand the overview itself to follow both nuclei.
      const small=Math.min(52,w*.091,h*.102), big=Math.min(w*.286,h*.378);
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
        c.save(); c.translate(.0026*sx,-1+.0026*center);c.rotate(angle);c.scale(.0026,.0026);c.translate(0,-center);
        tail(); c.beginPath();if(fused)c.moveTo(-join,sideY);headPath(fused);
        fill('#e4dcf4');line('#6b3288',3.5);contents();c.restore();
      }
      if(t>=1.91) {
        pearl(...male,.04+.09*ease(1.91,2.4,t),.048+.082*ease(1.91,2.4,t),['#dfd8f5','#9781c4','#574576']);
        line('#64457c',.01);
      }
      pearl(...female,.135,.135,['#fbd4e3','#d183a2','#974463']);line('#903c60',.01);
      if(zoom<1) {
        c.save();c.globalAlpha*=1-zoom;
        c.beginPath();const range=mix(1,.70,mag);c.roundRect(-.46*range,-1-.37*range,.92*range,.68*range,.08);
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
      <div class="fusion-steps" role="group" aria-label="膜融合の前後を比較" hidden>
        ${phases.map(([,name])=>'<button type="button">'+name+'</button>').join('')}
      </div>
      <div class="fert-explain"><h3 aria-live="polite"></h3><p id="fert-detail"></p>
      <small>緑の枠は拡大した範囲です。膜の由来を色で示した模式図です。大きさや時間の比率を変え、鞭毛の取り込みは省略しています。</small></div>`;
    document.body.appendChild(dlg);
    const get=s=>dlg.querySelector(s), canvas=get('canvas'), c=canvas.getContext('2d');
    const play=get('[data-play]'), slider=get('[type=range]'), names=get('[type=checkbox]'), rate=get('select');
    const buttons=Array.from(dlg.querySelectorAll('.fert-steps button'));
    const phasesBox=get('.fusion-steps'),details=Array.from(phasesBox.querySelectorAll('button'));
    let current=-1;
    let t=0, step=-1, running=false, frame=0, prev=0;
    function update() {
      const next=Math.min(4,Math.floor(t));
      const ph=next!==1?-1:t<1.225?0:t<1.55?1:t<1.79?2:3;
      if (step!==next||current!==ph) {
        phasesBox.hidden=ph===-1;
        current=ph;
        step=next;
        get('h3').textContent=ph<0?stages[step][1]:phases[ph][2];
        get('#fert-detail').innerHTML=ph<0?stages[step][2]:phases[ph][3];
        details.forEach((b,i)=>b.setAttribute('aria-current',String(i===ph)));
        buttons.forEach((b,i)=>b.setAttribute('aria-current',String(i===step)));
        slider.setAttribute('aria-valuetext',ph<0?stages[step][0]:phases[ph][2]);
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
      if (prev)t=Math.min(5,t+Math.min(150,now-prev)*Number(rate.value)/(t>=1&&t<2?11200:5400));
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
      toggle(false);t=[.84,1.33,2.43,3.61,4.55][i];update();
    });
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
      t=startAtFusion?phases[0][0]:(reduced ? .84 : 0);
      toggle(!reduced&&!startAtFusion);startAtFusion=false;
      update();play.focus({preventScroll:true});
    };
  }
  window.openFertilization=()=>{
    if(!show)show=createViewer();
    show();
  };
})();
