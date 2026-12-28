(function () {
  'use strict';
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const add = (a, b) => a.map((v, i) => v + b[i]);
  const sub = (a, b) => a.map((v, i) => v - b[i]);
  const mul = (a, k) => a.map(v => v * k);
  const qmul = (a, b) => [
    a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],
    a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],
    a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],
    a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]
  ];
  const axis = (x, y, z, a) => [x*Math.sin(a/2), y*Math.sin(a/2), z*Math.sin(a/2), Math.cos(a/2)];
  const qnorm = q => {const n = Math.hypot(...q); return q.map(v=>v/n);};
  const rotate = (p, q) => {
    const [x,y,z]=p,[a,b,c,d]=q,tx=2*(b*z-c*y),ty=2*(c*x-a*z),tz=2*(a*y-b*x);
    return [x+d*tx+b*tz-c*ty,y+d*ty+c*tx-a*tz,z+d*tz+a*ty-b*tx];
  };
  const {palette}=window.ProteinFoldGeometry;
  const parts=[
    {id:'helix',label:'αヘリックス',color:palette.helix,ink:'#af3825'},
    {id:'sheet',label:'βシート',color:palette.sheet,ink:'#145caa'},
    {id:'loop',label:'その他',color:palette.loop,ink:'#346458'}
  ];
  function mount(container,options) {
    container.foldViewer?.destroy();
    const root=document.createElement('div');
    root.className='fx-viewer';
    root.innerHTML=`
      <div class="fx-heading">
        <div class="fx-name"><h3 class="fx-title"></h3><span class="fx-badge"></span></div>
        <div class="fx-legend" role="group"></div>
      </div>
      <div class="fx-stage">
        <canvas aria-hidden="true"></canvas>
        <svg class="fx-scene" xmlns="http://www.w3.org/2000/svg" role="img" tabindex="0"></svg>
        <div class="fx-zoom">
          <button type="button" data-fx-action="zoom-in" aria-label="立体模型を拡大">＋</button>
          <button type="button" data-fx-action="zoom-out" aria-label="立体模型を縮小">−</button>
        </div>
        <button type="button" class="fx-explode" data-fx-action="explode" aria-pressed="false">鎖を離す</button>
      </div>
      <div class="fx-controls">
        <div class="fx-views" role="group" aria-label="模型を見る方向">
          <button type="button" data-fx-action="front">正面</button>
          <button type="button" data-fx-action="sheet-view">βシート側</button>
          <button type="button" data-fx-action="side">横から</button>
          <button type="button" data-fx-action="top">上から</button>
          <button type="button" data-fx-action="reset">全体に戻す</button>
        </div>
        <span class="fx-help">ドラッグで回転 · ピンチで拡大 · タップで強調</span>
      </div>
      <p class="fx-insight" role="status" aria-live="polite"></p>`;
    container.replaceChildren(root);
    const $=s=>root.querySelector(s),svg=$('.fx-scene');
    const renderer=window.ProteinFoldRenderer.renderer($('canvas'));
    let kind,model,single,q,zoom,center,exploded,spread,selectedChain,region;
    let width=700,height=460,dead=false,pending=0,gesture=null,tap=null,tween=null;
    const pointers=new Map();
    const defaultRotation=()=>single
      ?qnorm([0.03719, -0.79125, 0.10473, 0.6013])
      :qnorm(qmul(axis(0,0,1,-1.57),[.5846,.4517,.4893,.4635]));
    function requestRender(){
      if(!pending&&!dead)pending=requestAnimationFrame(stamp=>{
        pending=0;
        if(tween){
          const t=clamp((stamp-tween.time)/460,0,1);
          spread=tween.from+(tween.to-tween.from)*t*t*(3-2*t);
          if(t<1)requestRender();else tween=null;
        }
        render();
      });
    }
    function info(){
      root.dataset.kind=kind;root.dataset.exploded=String(exploded);
      root.dataset.selectedChain=selectedChain||'';root.dataset.region=region||'';
      $('.fx-explode').hidden=single;
      $('[data-fx-action="sheet-view"]').hidden=!single;
      $('.fx-explode').textContent=exploded?'鎖を戻す':'鎖を離す';
      $('.fx-explode').setAttribute('aria-pressed',String(exploded));
      for(const button of root.querySelectorAll('.fx-legend button')){
        button.setAttribute('aria-pressed',String((button.dataset.fxChain||button.dataset.fxPart||null)===(selectedChain||region)));
      }
      let text;
      if(single){
        text={
          helix:'赤いリボンがらせん状に巻いた部分がαヘリックスです。ユビキチンの23〜34番目のアミノ酸にあたります。',
          sheet:'青い矢印の1本ずつがβストランドです。ユビキチンでは、5本のストランドが並んで1枚のβシートをつくります。',
          loop:'緑の部分も同じ鎖の一部です。鎖が折れ曲がるところや、短い別の種類のらせんが含まれます。'
        }[region]||'赤いらせんと青い矢印の集まりを、緑の部分がつないでいます。N末端からC末端まで、すべて同じ1本の鎖です。';
      }else{
        const chain=model.chains.find(c=>c.id===selectedChain);
        text=chain?chain.label+'（'+chain.points.length+'残基）を強調しています。1本の鎖にも、らせんを含む三次構造が見られます。'
          :exploded?'4本の鎖の形がわかるように、位置をずらしています。「鎖を戻す」で分子内の配置を確かめましょう。'
          :'色の違いは鎖の違いです。α鎖とβ鎖が2本ずつ組み合わさって、1個のヘモグロビンをつくります。';
      }
      $('.fx-insight').textContent=text;
    }
    function reset(){
      q=defaultRotation();zoom=1;exploded=false;spread=0;tween=null;selectedChain=null;region=null;
      info();requestRender();
    }
    function setKind(value){
      kind=value==='quaternary'?'quaternary':'tertiary';
      single=kind==='tertiary';
      model=window.ProteinFoldGeometry.build(kind);
      center=mul(model.chains.map(c=>c.center).reduce(add),1/model.chains.length);
      $('.fx-title').textContent=single?'ユビキチン':'ヘモグロビン';
      $('.fx-badge').textContent=single?'1本の鎖 · 76残基':'4本の鎖 · 574残基';
      $('.fx-legend').setAttribute('aria-label',single?'強調する部分':'強調する鎖');
      $('.fx-legend').innerHTML='<button type="button" data-fx-part="">全体</button>'+
        (single?parts:model.chains).map(c=>`<button type="button" data-fx-${single?'part':'chain'}="${c.id}"><i style="background:${c.color}"></i>${c.label}</button>`).join('');
      svg.setAttribute('aria-label',(single?'ユビキチンの三次構造。赤いリボンはαヘリックス、青い矢印の集まりはβシート。':'ヘモグロビンの四次構造。α鎖2本とβ鎖2本を色分け。')+'ドラッグまたは矢印キーで回転、プラスとマイナスで拡大縮小、Homeで全体に戻します。');
      root.dataset.chains=String(model.chains.length);
      reset();resize();root.dataset.ready='true';container.dataset.foldKind=kind;
    }
    function resize(){
      if(dead)return;
      const r=svg.getBoundingClientRect();
      if(!r.width||!r.height)return;
      width=r.width;height=r.height;
      svg.setAttribute('viewBox','0 0 '+width+' '+height);requestRender();
    }
    function projection(){
      const offsets=model.chains.map(c=>sub(mul(sub(c.center,center),spread*1.16),center));
      const matrix=[0,1,2].flatMap(i=>[[1,0,0],[0,1,0],[0,0,1]].map(v=>rotate(v,q)[i]));
      const camera=single?135:235;
      function project(point,ci){
        const [x,y,z]=rotate(add(point,offsets[ci]),q);
        const mag=camera/(camera-z);
        return [x*mag,-y*mag,z];
      }
      const traces=model.chains.map((c,i)=>c.points.map(p=>project(p,i)));
      const points=traces.flat();
      const bound=(i,fn)=>fn(...points.map(p=>p[i]));
      const [x0,x1,y0,y1]=[bound(0,Math.min),bound(0,Math.max),bound(1,Math.min),bound(1,Math.max)];
      const phone=width<610;
      const frameWidth=width-(phone?14:Math.min(352,width*.45));
      const frameHeight=height-(phone?133:single?58:42);
      const scale=zoom*Math.min(frameWidth/(x1-x0+3.8),frameHeight/(y1-y0+3.8),
        frameHeight/(single?26:53+spread*15));
      const x=width/2-(x0+x1)*scale/2,y=height/2-(y0+y1)*scale/2-(phone?6:0);
      const screen=traces.map(row=>row.map(([a,b,z])=>[x+a*scale,y+b*scale,z]));
      return {width,height,scale,offsets,matrix,camera,x,y,screen,extent:(x1-x0)*scale/2};
    }
    // Pick a visible part of the corresponding ribbon, even after rotation.
    function anchor(id,cx,cy){
      let score=Infinity,best=null;
      const startX=clamp(Math.floor(cx-170),4,width-5),endX=clamp(Math.ceil(cx+170),4,width-5);
      for(let y=Math.max(5,cy-170);y<Math.min(height-5,cy+170);y+=3){
        for(let x=startX;x<endX;x+=3){
          const d=(x-cx)**2+(y-cy)**2;
          if(d>=score||renderer.hit(x,y)!==id)continue;
          const penalty=(renderer.hit(x+3,y)!==id||renderer.hit(x-3,y)!==id||renderer.hit(x,y+3)!==id||renderer.hit(x,y-3)!==id)?800:0;
          if(d+penalty<score){score=d+penalty;best=[x,y];}
        }
      }
      return best;
    }
    function annotations(view){
      const phone=width<610;
      const tags=(single?parts.slice(0,2):model.chains).map((item,i)=>{
        const row=view.screen[single?0:i];
        const points=single?(i===0?row.slice(22,34):row.slice(63,72)):row;
        const [cx,cy]=mul(points.reduce(add),1/points.length);
        return {item,cx,cy,id:i+1};
      });
      // Labels occupy separate lanes around the model, ordered by projection.
      const byX=(a,b)=>a.cx-b.cx,byY=(a,b)=>a.cy-b.cy;
      tags.sort(phone?byY:byX);
      const labels=[],boxes=[];
      for(let side=0;side<2;side++){
        const count=single?1:2;
        tags.slice(side*count,(side+1)*count).sort(phone?byX:byY).forEach(({item,id,cx,cy},j)=>{
          const muted=(region||selectedChain)&&(region||selectedChain)!==item.id;
          const w=single?(item.id==='helix'?118:91):67,h=phone?26:31;
          let x,y;
          if(phone){
            x=single?width/2:width*(j?.76:.24);
            y=side?height-67:24;
          }else{
            x=width/2+(side?1:-1)*Math.min(width*.5-w/2-14,view.extent+w/2+(single?62:42));
            y=single?clamp(cy+(cy<height/2?-56:56),height*.18,height*.82):height*(j?.74:.26);
          }
          boxes.push({x,y,w,h});
          const ink=item.ink||'#244639';
          const from=phone?[x,y+(side?-1:1)*h/2]:[x+(side?-1:1)*w/2,y];
          const shift=single?.34:.21;
          const point=anchor(id,cx+(from[0]-cx)*shift,cy+(from[1]-cy)*shift)||anchor(id,cx,cy);
          const attr=single?'data-chain-id="A" data-region="'+item.id+'"':'data-chain-id="'+item.id+'"';
          let line='';
          if(point&&!muted){
            const [px,py]=point;
            const path='M'+from.join(' ')+' L'+px+' '+py;
            line=`<path d="${path}" stroke="white" stroke-width="3.6" opacity=".85"/><path d="${path}" stroke="${item.color}" stroke-width="1.6"/><circle cx="${px}" cy="${py}" r="4" stroke="white" stroke-width="1.6" fill="${item.color}"/>`;
          }
          labels.push(`<g ${attr} opacity="${muted?.42:1}">${line}<g transform="translate(${x} ${y})">
            <rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="8" fill="#ffffff" stroke="${item.color}" stroke-opacity=".62"/>
            <text y="5" fill="${ink}" text-anchor="middle" font-size="${phone?13:14}" font-weight="700">${item.label}</text>
          </g></g>`);
        });
      }
      if(single&&!region){
        const row=view.screen[0],placed=[];
        for(const [p,name] of [[row[0],'N'],[row[row.length-1],'C']]){
          const [x,y]=p;
          if(x<4||x>width-4||y<4||y>height-4)continue;
          let best=Infinity,pos;
          for(let i=0;i<16;i++){
            const angle=i*Math.PI/8,tx=x+32*Math.cos(angle),ty=y+27*Math.sin(angle);
            if(tx<15||tx>width-15||ty<16||ty>height-16)continue;
            if(boxes.some(b=>Math.abs(tx-b.x)<b.w*.5+15&&Math.abs(ty-b.y)<b.h*.5+15))continue;
            if(ty>height-75&&tx>width-120)continue;
            if(placed.some(([px,py])=>Math.hypot(tx-px,ty-py)<29))continue;
            const score=row.reduce((s,[px,py])=>s+1/(4+(px-tx)**2+(py-ty)**2),0);
            if(score<best){best=score;pos=[tx,ty];}
          }
          if(!pos)continue;
          placed.push(pos);
          labels.push(`<g data-terminal="${name}"><path d="M${x} ${y} L${pos.join(' ')}" stroke="#456857" stroke-width="1.3"/>
            <circle cx="${x}" cy="${y}" r="3.5" fill="#304e47" stroke="#fff" stroke-width="1.5"/>
            <circle cx="${pos[0]}" cy="${pos[1]}" r="11" fill="#fff" stroke="#779989"/>
            <text x="${pos[0]}" y="${pos[1]+4.6}" fill="#2a5246" font-weight="700" font-size="13" text-anchor="middle">${name}</text></g>`);
        }
      }
      return labels.join('');
    }
    function render(){
      if(dead||!model||!svg.clientWidth)return;
      const view=projection();
      renderer.draw(model,view,region||selectedChain,!!gesture||!!tween);
      svg.innerHTML=annotations(view);
    }
    function action(name){
      if(name==='reset')return reset();
      if(name==='zoom-in'||name==='zoom-out')zoom=clamp(zoom*(name==='zoom-in'?1.2:1/1.2),.55,4);
      if(name==='explode'&&!single){
        exploded=!exploded;
        if(matchMedia('(prefers-reduced-motion: reduce)').matches)spread=Number(exploded);
        else tween={from:spread,to:Number(exploded),time:performance.now()};
        info();
      }
      if(name==='front')q=defaultRotation();
      if(name==='sheet-view')q=qnorm([-.5567,.45215,.67326,-.17993]);
      if(name==='side')q=qmul(axis(0,1,0,Math.PI/2),defaultRotation());
      if(name==='top')q=qmul(axis(1,0,0,Math.PI/2),defaultRotation());
      requestRender();
    }
    function select(id){
      if(single)region=region===id?null:id;
      else selectedChain=selectedChain===id?null:id;
      info();requestRender();
    }
    root.addEventListener('click',event=>{
      const button=event.target.closest('button');
      if(!button)return;
      if(button.dataset.fxAction)action(button.dataset.fxAction);
      else select(button.dataset.fxChain||button.dataset.fxPart||null);
    });
    const startGesture=()=>{gesture={points:[...pointers.values()].map(p=>({...p})),q:q.slice(),zoom};};
    svg.addEventListener('pointerdown',event=>{
      if(event.button!==0&&event.pointerType==='mouse')return;
      event.preventDefault();svg.focus({preventScroll:true});svg.setPointerCapture(event.pointerId);
      pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
      const label=event.target.closest('[data-chain-id]');
      tap=pointers.size===1?{x:event.clientX,y:event.clientY,id:single?label?.dataset.region:label?.dataset.chainId}:null;
      startGesture();root.classList.add('fx-dragging');
    });
    svg.addEventListener('pointermove',event=>{
      if(!pointers.has(event.pointerId)||!gesture)return;
      if(tap&&Math.hypot(tap.x-event.clientX,tap.y-event.clientY)<4)return;
      tap=null;
      pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
      const now=[...pointers.values()],old=gesture.points;
      if(now.length>=2&&old.length>=2){
        const d=Math.hypot(now[0].x-now[1].x,now[0].y-now[1].y),d0=Math.hypot(old[0].x-old[1].x,old[0].y-old[1].y)||1;
        zoom=clamp(gesture.zoom*d/d0,.55,4);
      }else if(now.length&&old.length){
        q=qnorm(qmul(qmul(axis(0,1,0,(now[0].x-old[0].x)*.009),axis(1,0,0,(now[0].y-old[0].y)*.009)),gesture.q));
      }
      event.preventDefault();requestRender();
    });
    const release=event=>{
      if(!pointers.has(event.pointerId))return;
      if(tap&&event.type==='pointerup'){
        const r=svg.getBoundingClientRect(),slot=renderer.hit(tap.x-r.left,tap.y-r.top);
        select(tap.id||(single?parts:model.chains)[slot-1]?.id||null);
      }
      tap=null;requestRender();
      pointers.delete(event.pointerId);if(svg.hasPointerCapture(event.pointerId))svg.releasePointerCapture(event.pointerId);
      if(pointers.size)startGesture();else{gesture=null;root.classList.remove('fx-dragging');}
    };
    svg.addEventListener('pointerup',release);svg.addEventListener('pointercancel',release);
    svg.addEventListener('wheel',event=>{event.preventDefault();zoom=clamp(zoom*Math.exp(-event.deltaY*.0015),.55,4);requestRender();},{passive:false});
    svg.addEventListener('keydown',event=>{
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','_','Home'].includes(event.key))return;
      event.preventDefault();
      if(event.key==='Home')return reset();
      if(event.key==='+'||event.key==='=')return action('zoom-in');
      if(event.key==='-'||event.key==='_')return action('zoom-out');
      const horizontal=event.key==='ArrowLeft'||event.key==='ArrowRight',angle=(event.key==='ArrowLeft'||event.key==='ArrowUp'?-1:1)*.16;
      q=qnorm(qmul(axis(horizontal?0:1,horizontal?1:0,0,angle),q));requestRender();
    });
    const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(resize):null;observer?.observe(svg);
    const api={
      setKind,resize,pause(){pointers.clear();gesture=null;root.classList.remove('fx-dragging');},
      getState(){return{kind,rotation:q.slice(),zoom,exploded,selectedChain,region,counts:{chains:model.chains.length,points:model.chains.reduce((n,c)=>n+c.points.length,0)}};},
      destroy(){dead=true;observer?.disconnect();if(pending)cancelAnimationFrame(pending);root.remove();if(container.foldViewer===api)delete container.foldViewer;delete container.dataset.foldKind;}
    };
    container.foldViewer=api;setKind(options&&options.kind);return api;
  }
  window.ProteinFoldViewer={mount};
})();
