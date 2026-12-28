/* An extended, illustrative L-octapeptide. All coordinates in Å, not PDB data.
 * Backbone internal coordinates as in secondary-geometry.js (φ −145°, ψ 144°,
 * ω 180°). Idealized side chains, planar phenyl ring and neutral end groups.
 * Hydrogen atoms are implicit. The example is not a folding trajectory. */
(() => {
  'use strict';
  const residues = [
    ['Ala','アラニン','−CH₃','#f5c784','CA-CB'],
    ['Gly','グリシン','−H','#acd8a0',''],
    ['Ser','セリン','−CH₂OH','#8ad6cb','CA-CB CB-OG'],
    ['Val','バリン','−CH(CH₃)₂','#bfafe2','CA-CB CB-CG1 CB-CG2'],
    ['Lys','リシン','−(CH₂)₄NH₂','#f5b59f','CA-CB CB-CG CG-CD CD-CE CE-NZ'],
    ['Leu','ロイシン','−CH₂CH(CH₃)₂','#b2c7f0','CA-CB CB-CG CG-CD1 CG-CD2'],
    ['Asp','アスパラギン酸','−CH₂COOH','#8fcce2','CA-CB CB-CG CG=OD1 CG-OD2'],
    ['Phe','フェニルアラニン','−CH₂C₆H₅','#f1cf75','CA-CB CB-CG CG=CD1 CD1-CE1 CE1=CZ CZ-CE2 CE2=CD2 CD2-CG C-OXT']
  ];
  const coordinates = [
    { N: [-14.736, 0.583, 0.185], CA: [-13.502, -0.187, 0.282], C: [-12.279, 0.704, 0.095], O: [-12.301, 1.646, -0.697], CB: [-13.499, -1.324, -0.742] }, // Ala
    { N: [-11.214, 0.4, 0.828], CA: [-9.98, 1.172, 0.744], C: [-8.757, 0.278, 0.916], O: [-8.779, -0.678, 1.692] }, // Gly
    { N: [-7.691, 0.595, 0.188], CA: [-6.457, -0.179, 0.259], C: [-5.234, 0.718, 0.102], O: [-5.256, 1.687, -0.657], CB: [-6.453, -1.28, -0.803], OG: [-5.256, -2.041, -0.744] }, // Ser
    { N: [-4.168, 0.389, 0.825], CA: [-2.934, 1.164, 0.767], C: [-1.711, 0.264, 0.909], O: [-1.733, -0.718, 1.651], CB: [-2.931, 2.247, 1.848], CG1: [-1.667, 3.091, 1.839], CG2: [-4.099, 3.202, 1.666] }, // Val
    { N: [-0.645, 0.606, 0.192], CA: [0.588, -0.17, 0.236], C: [1.812, 0.732, 0.11], O: [1.789, 1.726, -0.615], CB: [0.592, -1.234, -0.863], CG: [1.856, -2.078, -0.868], CD: [1.812, -3.119, -1.976], CE: [3.076, -3.962, -1.981], NZ: [3.033, -4.969, -3.052] }, // Lys
    { N: [2.877, 0.378, 0.821], CA: [4.111, 1.155, 0.79], C: [5.334, 0.251, 0.901], O: [5.312, -0.756, 1.609], CB: [4.114, 2.2, 1.907], CG: [5.379, 3.044, 1.927], CD1: [5.334, 4.065, 3.052], CD2: [6.61, 2.176, 2.132] }, // Leu
    { N: [6.4, 0.617, 0.196], CA: [7.634, -0.16, 0.214], C: [8.857, 0.746, 0.118], O: [8.835, 1.764, -0.573], CB: [7.637, -1.186, -0.921], CG: [8.902, -2.029, -0.955], OD1: [9.864, -1.66, -1.608], OD2: [8.894, -3.15, -0.258] }, // Asp
    { N: [9.923, 0.368, 0.817], CA: [11.156, 1.145, 0.812], C: [12.38, 0.238, 0.892], O: [12.358, -0.793, 1.566], CB: [11.16, 2.151, 1.965], OXT: [13.438, 0.625, 0.205], CG: [12.424, 2.994, 2.013], CD1: [13.52, 2.56, 2.75], CE1: [14.676, 3.331, 2.794], CZ: [14.736, 4.535, 2.103], CE2: [13.64, 4.969, 1.366], CD2: [12.484, 4.198, 1.322] }, // Phe
  ];
  const centers = coordinates.map(row => [0,1,2].map(j=>{
    const axis=Object.values(row).map(pos=>pos[j]);
    return (Math.min(...axis)+Math.max(...axis))/2;
  }));
  const atoms = [], bonds = [];
  const id = (i,name) => i + ':' + name;
  coordinates.forEach((row,i) => {
    for (const [name,pos] of Object.entries(row)) {
      atoms.push({id:id(i,name), pos, i, el:name[0]});
    }
    const edges = ('N-CA CA-C C=O ' + residues[i][4]).trim().split(' ');
    for (const edge of edges) {
      const [a,b] = edge.split(/[-=]/);
      bonds.push({a:id(i,a), b:id(i,b), double:edge.includes('=')});
    }
    if (i) bonds.push({a:id(i-1,'C'), b:id(i,'N'), peptide:true});
  });

  // Orthographic view. The screen Y axis points down, so +Z faces the viewer.
  const palette = {
    C:['#97acb7','#4b5d6d','#172735'],
    N:['#83c9ff','#2572c5','#143575'],
    O:['#ffa48c','#dc493a','#861c24']
  };
  function molecule(canvas, onPick) {
    const ctx = canvas.getContext('2d');
    const pointers = new Map();
    let yaw=0, pitch=0, zoom=1, chosen=-1, mark=false, projected=[], tap=null;
    let width=0, height=0;
    function render() {
      if (!width || !height || canvas.hidden) return;
      const vertical = width < 510;
      const c=Math.cos(yaw), s=Math.sin(yaw), a=Math.cos(pitch), b=Math.sin(pitch);
      function rotate([x,y,z]){
        const [u,v] = vertical ? [y,-x] : [x,y];
        const zx=z*c-u*s;
        return [u*c+z*s, v*a-zx*b, v*b+zx*a];
      }
      // Keep both ends in frame at 1× even after the long chain turns upright.
      const positions=atoms.map(atom=>rotate(atom.pos));
      const extent=axis=>Math.max(...positions.map(p=>Math.abs(p[axis])))+.78;
      const scale=Math.min((vertical ? height : width)/32.2, width/(2*extent(0)), height/(2*extent(1)))*zoom;
      const focus = chosen < 0 ? [0,0,0] : rotate(centers[chosen]);
      const shift = Math.min(1, Math.max(0, 1-1/zoom) * 1.45);
      const byID = new Map();
      projected = atoms.map((atom,index) => {
        const [x,y,z]=positions[index];
        const p = { ...atom, x:width/2+scale*(x-shift*focus[0]), y:height/2-scale*(y-shift*focus[1]),
          z:scale*z, r:scale*(atom.el==='C' ? .355 : .33) };
        byID.set(atom.id,p);
        return p;
      });
      ctx.clearRect(0,0,width,height);
      const queue = [];
      // Sort small bond sections by depth, so crossing bonds stay behind
      // foreground atoms. Keep both lines of a double bond visible on rotation.
      for (const {a,b,double,peptide} of bonds) {
        const p=byID.get(a), q=byID.get(b);
        const dx=q.x-p.x, dy=q.y-p.y, dz=q.z-p.z;
        const len=Math.hypot(dx,dy)||1;
        const gold=peptide && mark;
        const thickness=scale*(gold ? .31 : double ? .085 : .155);
        const start=(p.r-.12*thickness)/len, stop=1-(q.r-.12*thickness)/len;
        if (start>=stop) continue;
        const pieces=Math.max(1,Math.ceil((stop-start)*Math.abs(dz)/(.15*scale)));
        for (const offset of double ? [-.116,.116] : [0]) {
          const x=p.x-offset*scale*dy/len, y=p.y+offset*scale*dx/len;
          for (let i=0;i<pieces;i++) {
            const t=start+(stop-start)*i/pieces, end=start+(stop-start)*(i+1)/pieces;
            queue.push({z:p.z+(t+end)/2*dz-.5*scale, paint(){
              ctx.beginPath(); ctx.moveTo(x+t*dx,y+t*dy);ctx.lineTo(x+end*dx,y+end*dy);
              ctx.lineCap='round';ctx.lineWidth=Math.max(1.1,thickness);
              ctx.strokeStyle=gold ? '#cb7b05' : '#6e8190';ctx.stroke();
            }});
          }
        }
      }
      for (const p of projected) {
        const {x,y,r,z,el} = p, colors=palette[el];
        const active=p.i===chosen;
        if (active) {
          ctx.beginPath();ctx.arc(x,y,r*1.5,0,Math.PI*2);
          ctx.fillStyle='#6cbd7938';ctx.fill();
        }
        queue.push({z:z+r*.74,paint(){
          const g=ctx.createRadialGradient(x-r*.36,y-r*.43,0,x-r*.16,y-r*.22,r*1.21);
          g.addColorStop(0,colors[0]);g.addColorStop(.48,colors[1]);g.addColorStop(1,colors[2]);
          ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=g;ctx.fill();
          if(active) {
            ctx.lineWidth=Math.max(1,r*.12);ctx.strokeStyle='#efffee';ctx.stroke();
            ctx.beginPath();ctx.arc(x,y,r*1.15,0,Math.PI*2);
            ctx.strokeStyle='#127252';ctx.stroke();
          }
          if (r>=7) {
            ctx.textAlign='center';ctx.textBaseline='middle';
            ctx.font='bold '+Math.min(17,r*1.08)+'px sans-serif';ctx.fillStyle='#fff';
            ctx.fillText(el,x,y+r*.085);
          }
        }});
      }
      queue.sort((p,q)=>p.z-q.z).forEach(item=>item.paint());
      // Place end labels outside the projected envelope of the two end groups.
      const ends = [byID.get('0:N'),byID.get('7:C')];
      if (Math.hypot(ends[0].x-ends[1].x,ends[0].y-ends[1].y)<74) return;
      const labels = [];
      ends.forEach((atom,i)=>{
        const {x,y,r}=atom;
        if (x<0 || y<0 || x>width || y>height) return;
        const preferred=vertical ? (i ? .75*Math.PI : 0) : (i ? .25*Math.PI : -.5*Math.PI);
        // Among short leaders, prefer one whose text and line clear all atoms.
        const candidates=[];
        for (let step=0;step<16;step++) {
          const angle=preferred+step*Math.PI/8;
          const dx=(r+58)*Math.cos(angle),dy=(r+40)*Math.sin(angle);
          const lx=x+dx,ly=y+dy;
          if(lx<25 || ly<13 || lx>width-25 || ly>height-13) continue;
          if(labels.some(([a,b])=>Math.abs(lx-a)<50 && Math.abs(ly-b)<26)) continue;
          let cost=Math.min(step,16-step);
          for(const p of projected){
            if(p===atom) continue;
            if(Math.abs(lx-p.x)<p.r+26 && Math.abs(ly-p.y)<p.r+14) cost+=100;
            const t=clamp(((p.x-x)*dx+(p.y-y)*dy)/(dx*dx+dy*dy),0,1);
            if(Math.hypot(p.x-x-t*dx,p.y-y-t*dy)<p.r+2) cost+=12;
          }
          candidates.push({lx,ly,dx,dy,cost});
        }
        if(!candidates.length) return;
        const {lx,ly,dx,dy,cost}=candidates.sort((a,b)=>a.cost-b.cost)[0];
        if(cost>=100) return;
        labels.push([lx,ly]);
        const u=r/Math.hypot(dx,dy);
        ctx.lineWidth=1.4;ctx.strokeStyle='#56786b';
        ctx.beginPath();ctx.moveTo(x+dx*u,y+dy*u);ctx.lineTo(lx,ly);ctx.stroke();
        ctx.fillStyle='#f6faf2';ctx.fillRect(lx-24,ly-11,48,22);
        ctx.fillStyle='#204d3f';ctx.font='bold 12px sans-serif';
        ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(i?'C末端':'N末端',lx,ly);
      });
    }

    const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
    function resize() {
      if (!canvas.offsetWidth) return;
      const dpr=Math.min(3,window.devicePixelRatio || 1);
      width=canvas.clientWidth; height=canvas.clientHeight;
      canvas.width=Math.round(width*dpr); canvas.height=Math.round(height*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);render();
    }
    function magnify(factor){ zoom=clamp(zoom*factor,.55,4);render(); }
    function reset(){ yaw=pitch=0; zoom=1;render(); }
    function distance() {
      const [p,q]=pointers.values();return Math.hypot(p.clientX-q.clientX,p.clientY-q.clientY);
    }
    canvas.onpointerdown=e=>{
      if (e.button!==0) return;
      canvas.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId,e); tap=pointers.size===1 ? e : null;
    };
    canvas.onpointermove=e=>{
      const last=pointers.get(e.pointerId);if(!last) return;
      const dist=pointers.size===2 ? distance() : 0;
      pointers.set(e.pointerId,e);
      if (dist>0) return magnify(distance()/dist);
      if (pointers.size!==1) return;
      if (tap && Math.hypot(tap.clientX-e.clientX,tap.clientY-e.clientY)<4) return;
      const prev=tap||last;tap=null;
      yaw+=(e.clientX-prev.clientX)*.012;pitch+=(e.clientY-prev.clientY)*.012;render();
    };
    canvas.onpointerup=e=>{
      if (tap?.pointerId===e.pointerId) {
        const box=canvas.getBoundingClientRect();
        const x=e.clientX-box.left,y=e.clientY-box.top;
        const nearest=projected.map(p=>({...p,dist:Math.hypot(x-p.x,y-p.y)-p.r}))
          .filter(p=>p.dist<9)
          .sort((a,b)=>Math.max(0,a.dist)-Math.max(0,b.dist)||b.z-a.z)[0];
        if (nearest) onPick(nearest.i);
      }
      pointers.delete(e.pointerId);tap=null;
    };
    canvas.onpointercancel=canvas.onlostpointercapture=e=>{pointers.delete(e.pointerId);tap=null;};
    canvas.addEventListener('wheel',e=>{
      if (e.ctrlKey || e.metaKey) return;
      e.preventDefault();magnify(Math.exp(-e.deltaY*.0015));
    },{passive:false});
    canvas.onkeydown=e=>{
      if(e.key==='ArrowUp') pitch-=.14;
      else if (e.key==='ArrowDown') pitch+=.14;
      else if (e.key==='ArrowLeft') yaw-=.14;
      else if (e.key==='ArrowRight') yaw+=.14;
      else if (e.key==='+' || e.key==='=') magnify(1.2);
      else if (e.key==='-') magnify(1/1.2);
      else if (e.key==='Home') reset();
      else return;
      e.preventDefault();render();
    };
    return { resize, reset, magnify, update(i,emphasis){
      if (i<0 && chosen>=0 && zoom>1) zoom=1;
      chosen=i;mark=emphasis;render();
    }, pause(){ pointers.clear();tap=null; } };
  }

  function mount(scene) {
    const viewer=document.createElement('div');
    viewer.className='pr-viewer';
    viewer.innerHTML=`
      <div class="pr-choices" role="group" aria-label="一次構造の表示">
        <button data-primary="code">3文字表記</button>
        <button data-primary="ja">日本語名</button>
        <button data-primary="model">分子模型</button>
      </div>
      <div class="pr-display">
        <div class="pr-sequence">
          <span class="pr-bond">ペプチド結合</span>
          <div class="pr-chain" role="group" aria-label="N末端から順にアミノ酸を選択">
            ${residues.map(([code,name,,color],i)=>`
              <button data-residue="${i}" style="--pr-color:${color}" aria-label="${i+1}番目　${name}（${code}）">
                <span class="pr-ball">${code}</span>
                <span class="pr-name">${name.replace("フェニル","フェニル<wbr>")}</span>
              </button>`).join('')}
          </div>
          <div class="pr-direction"><span>N末端</span><i></i><span>C末端</span></div>
        </div>
        <div class="pr-model" hidden>
          <canvas tabindex="0" role="img" aria-label="8個のアミノ酸残基をつないだ球棒模型。矢印キーで回転、プラスとマイナスで拡大・縮小、Homeキーでリセット"></canvas>
          <div class="pr-tools">
            <div class="pr-zoom">
              <button data-pr-action="zoom-out" aria-label="縮小">−</button>
              <button data-pr-action="zoom-in" aria-label="拡大">＋</button>
              <button data-pr-action="reset">元に戻す</button>
            </div>
            <span class="pr-elements">
              <span style="--pr-element:#435867">C 炭素</span>
              <span style="--pr-element:#276bbe">N 窒素</span>
              <span style="--pr-element:#d9473c">O 酸素</span>
            </span>
            <button data-pr-action="peptide">ペプチド結合を強調</button>
          </div>
          <p class="pr-peptide" hidden>金色の7か所が、隣り合うアミノ酸残基をつなぐペプチド結合（C–N）です。</p>
        </div>
        <div class="pr-selection" role="status" aria-atomic="true"></div>
      </div>`;
    scene.replaceChildren(viewer);
    const find=s=>viewer.querySelector(s);
    const choices=[...viewer.querySelectorAll('[data-primary]')];
    const buttons=[...viewer.querySelectorAll('[data-residue]')];
    const header=document.getElementById('figure-type');
    const caption=document.getElementById('figure-caption');
    let mode='code', chosen=-1, mark=false;
    const model=molecule(find('canvas'),pick);
    function pick(index) {
      chosen=chosen===index ? -1 : index;
      refresh();
    }
    function refresh(){
      buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===chosen)));
      const info=find('.pr-selection');
      if(chosen<0) {
        info.textContent=mode==='model' ? '配列の丸や模型の原子を選ぶと、対応するアミノ酸残基に緑の枠が付きます。'
          : '丸を選んで、アミノ酸の名前と側鎖を確かめよう。';
      } else {
        const [code,name,sidechain]=residues[chosen];
        info.innerHTML=`<span>${chosen+1}番目</span><strong>${name}（${code}）</strong><span>側鎖　<b>${sidechain}</b></span>`;
      }
      if(mode==='model') model.update(chosen,mark);
    }
    function resize(){
      const isModel=mode==='model';
      if(header) header.textContent='一次構造　｜　8個のアミノ酸がつながった例';
      if(caption) caption.textContent=isModel
        ? 'ドラッグで回転、ピンチで拡大・縮小。水素原子を省略し、イオン化していない形で示した理想化模型です。'
        : '丸は鎖に組み込まれたアミノ酸の部分（アミノ酸残基）、丸をつなぐ線はペプチド結合です。';
      if(isModel) model.resize();
    }
    function show(next) {
      mode=next;
      viewer.dataset.view=mode;
      for(const btn of choices) btn.setAttribute('aria-pressed',String(btn.dataset.primary===mode));
      for(const [i,btn] of buttons.entries()) {
        btn.querySelector('.pr-ball').textContent=mode==='ja' ? String(i+1) : residues[i][0];
      }
      find('.pr-model').hidden=mode!=='model';
      if(mode!=='model') model.pause();
      resize(); refresh();
    }
    choices.forEach(btn=>btn.onclick=()=>show(btn.dataset.primary));
    buttons.forEach((btn,i)=>btn.onclick=()=>pick(i));
    const peptide=find('[data-pr-action=peptide]');
    peptide.setAttribute('aria-pressed','false');
    peptide.onclick=()=>{
      mark=!mark;peptide.setAttribute('aria-pressed',String(mark));
      find('.pr-peptide').hidden=!mark;model.update(chosen,mark);
    };
    find('[data-pr-action=zoom-in]').onclick=()=>model.magnify(1.25);
    find('[data-pr-action=zoom-out]').onclick=()=>model.magnify(.8);
    find('[data-pr-action=reset]').onclick=()=>model.reset();
    const observer=new ResizeObserver(()=>model.resize());
    observer.observe(find('canvas'));
    show('code');
    return {
      resize, pause:model.pause,
      destroy(){observer.disconnect();model.pause();viewer.remove();},
      getState(){return {mode,chosen,mark};}
    };
  }
  window.ProteinPrimaryViewer=Object.freeze({mount});
})();
