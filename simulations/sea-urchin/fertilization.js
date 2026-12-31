// A schematic section through the sperm entry site. Both views use the same
// time coordinate so scrubbing backwards also reverses membrane deformation.
(() => {
  'use strict';
  const stages = [
    ['先体反応','精子から先体突起が伸びる',
      '卵のゼリー層に触れると、精子の先端にある<strong>先体</strong>が中身を放出します。伸びた<strong>先体突起</strong>が卵黄膜に結合します。'],
    ['膜融合','精子と卵の細胞膜が融合する',
      '先体突起の先で精子と卵の<strong>細胞膜</strong>がつながり、精子の核が卵の中に入ります。卵の細胞質ではカルシウムイオン濃度の上昇が波のように広がります。'],
    ['表層反応','表層粒が中身を放出する',
      'カルシウムイオン濃度が上がると、卵の<strong>表層粒</strong>の膜が細胞膜と融合します。中身が卵の外に出る様子を見てみましょう。これを<strong>開口放出</strong>といいます。'],
    ['受精膜','受精膜ができ、多精を防ぐ',
      '表層粒から出た物質が働くと、<strong>卵黄膜</strong>が持ち上がって硬くなり、<strong>受精膜</strong>になります。他の精子は卵の細胞膜に届かなくなります（多精拒否）。'],
    ['前核','雌雄の前核が近づく',
      '精子の核が膨らんで<strong>雄性前核</strong>となり、卵に由来する<strong>雌性前核</strong>と近づきます。このあと、２つの前核が融合します。']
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
    const k=Math.min(w/414,h/350), half=w/(2*k), base=h*.615;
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
      const left=side>0?w-width-w*.032:w*.032, edge=side>0?left:left+width;
      const cy=Math.max(height*.6,Math.min(h-height*.6,h*row));
      c.beginPath(); c.moveTo(x,y); c.lineTo(edge-side*font,cy); c.lineTo(edge,cy);
      line('#fff9',3);line('#336f62',1.1);
      disc(x,y,3.1,'#146650');line('white',1.25);
      c.beginPath();c.roundRect(left,cy-height/2,width,height,6);
      fill('#ffffffef');line('#bbd6cc',1);
      c.textAlign='center';c.textBaseline='middle';c.fillStyle='#174d40';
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
    // Coordinates in the close-up are relative to the original egg surface.
    const surface=x=>x*x/(half*12);
    const cone=ease(1.08,1.4,t)*(1-ease(1.46,1.95,t));
    const membrane=x=>surface(x)-cone*30*Math.exp(-((x/30)**2));
    const lift=x=>ease(2.21,3.37,t-.64*Math.abs(x)/half);
    const coat=x=>membrane(x)-13-77*lift(x);
    const entry=ease(1.24,1.97,t), react=ease(.18,.42,t);
    const dist=166-93*ease(0,.94,t)-8*ease(1,1.22,t);
    const angle=.38+.088*Math.sin(11*t)*(1-ease(.18,.95,t));
    const sx=Math.sin(angle)*dist*(1-entry);
    const sy=-Math.cos(angle)*dist*(1-entry)+entry*64+ease(1.95,2.64,t)*135;
    const length=Math.max(0,((dist*(1-entry))-(13*(1-ease(1,1.24,t))+30*cone)/Math.cos(angle)-21)*ease(.32,.94,t));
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
      const pore=19*ease(.90,1.42,t)*(1-ease(1.58,1.90,t));
      for(let x=-half-4;x<half+5;x+=3) {
        if(Math.abs(x)<pore)c.moveTo(x,coat(x));
        else c.lineTo(x,coat(x));
      }
      line('#28778c',5.7+2*lift(0));line('#a6e7e8',2.7+lift(0));
      c.beginPath();
      for(let x=-half-4;x<half+5;x+=3)c.lineTo(x,coat(x));
      c.lineTo(half+5,170);c.lineTo(-half-5,170);fill('#77c5e125');
      // The egg membrane and each open vesicle form a single contour.
      membranePath();line('#9c5926',5.6);line('#ffd779',2.5);
      c.lineTo(half+100,250);c.lineTo(-half-100,250);
      const yolk=c.createLinearGradient(0,-20,0,165);
      yolk.addColorStop(0,'#ffdf94');yolk.addColorStop(.4,'#f8c16e');yolk.addColorStop(1,'#dc9257');
      fill(yolk);
      c.save();c.clip();
      for(let i=0;i<475;i++) {
        const x=half*(2*rand(i)-1);
        disc(x,surface(x)+rand(3*i+104)*155,.8+3*rand(i+477),i%2?'#fffbd74a':'#b5652430');
      }
      if(t>1.3&&t<2.9) {
        const r=half*(t-1.3)*.95;
        c.beginPath();c.arc(0,0,r,0,pi);
        line('#fffbc753',26);line('#fffdd195',9);
      }
      c.restore();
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
        sperm(sx,sy,angle,1,react,length,entry);
        if(t>.19&&t<.73) {
          c.save();c.translate(sx,sy);c.rotate(angle);c.globalAlpha*=1-ease(.36,.73,t);
          for(let j=0;j<14;j++) {
            const f=ease(.18,.63,t-.08*rand(j));
            disc((rand(j+76)-.5)*65*f,20+(8+30*rand(j+9))*f,2.7,'#d8684f');
          }
          c.restore();
        }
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
        point('精子',sx+8,sy-2,1,t<.4?.15:.22);
        if(t<.53) point('先体',sx-Math.sin(angle)*19,sy+18,1,.41);
        else point('先体突起',sx-Math.sin(angle)*(20+length*.72),sy+Math.cos(angle)*(20+length*.72),1,.45);
        point('卵黄膜',-half*.39,coat(-half*.39),-1,.68);
        point('卵の細胞膜',half*.25,membrane(half*.25),1,.83);
      } else if(t<2) {
        point('卵黄膜',-half*.42,coat(-half*.42),-1,.52);
        point('精子の核',sx,sy,1,.31);
        if(t<1.72) point(t<1.18?'卵の細胞膜':'膜の融合',0,membrane(0),1,.71);
        else point('卵の細胞膜',-half*.23,membrane(-half*.23),-1,.79);
        if(t>1.52)point('Ca²⁺の増加',.95*half*(t-1.3)*.98,.95*half*(t-1.3)*.199,1,.86);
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
      const male=[.15*(1-advance),mix(-.8+.21*ease(2,3.8,t),-.133,advance)];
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
      if(t<1.89)sperm(.0015*sx,-1+.002*sy,angle,.0038,react,length,entry);
      if(t>1.65) {
        pearl(...male,.13*ease(1.65,2.04,t),.13,['#dfd8f5','#9781c4','#574576']);
        line('#64457c',.01);
      }
      pearl(...female,.135,.135,['#fbd4e3','#d183a2','#974463']);line('#903c60',.01);
      if(zoom<1) {
        c.save();c.globalAlpha*=1-zoom;
        c.beginPath();c.roundRect(-.46,-1.37,.92,.68,.08);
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
      <div class="fert-explain"><h3 aria-live="polite"></h3><p id="fert-detail"></p>
      <small>緑の枠は拡大している範囲です。精子や膜の大きさ、時間の間隔は観察しやすいように調整しています。</small></div>`;
    document.body.appendChild(dlg);
    const get=s=>dlg.querySelector(s), canvas=get('canvas'), c=canvas.getContext('2d');
    const play=get('[data-play]'), slider=get('[type=range]'), names=get('[type=checkbox]'), rate=get('select');
    const buttons=Array.from(dlg.querySelectorAll('.fert-steps button'));
    let t=0, step=-1, running=false, frame=0, prev=0;
    function update() {
      const next=Math.min(4,Math.floor(t));
      if (step!==next) {
        step=next;
        get('h3').textContent=stages[step][1];
        get('#fert-detail').innerHTML=stages[step][2];
        buttons.forEach((b,i)=>b.setAttribute('aria-current',String(i===step)));
        slider.setAttribute('aria-valuetext',stages[step][0]);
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
      if (prev)t=Math.min(5,t+Math.min(150,now-prev)*Number(rate.value)/5400);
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
      toggle(false);t=[.84,1.36,2.43,3.61,4.55][i];update();
    });
    dlg.onclose=()=>toggle(false);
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
      t=reduced ? .84 : 0;toggle(!reduced);update();
    };
  }
  window.openFertilization=()=>{
    if(!show)show=createViewer();
    show();
  };
})();
