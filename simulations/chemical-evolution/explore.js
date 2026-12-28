// A trackball-style, depth-sorted ball-and-stick view. No network or WebGL required.
(()=>{
  'use strict';
  const dialog=$('explore'), view=$('structure'), c=view.getContext('2d');
  const menus={
    miller:['methane','ammonia','h2','h2o','gly','ala'],vent:['co2','h2','formate','h2o'],
    poly:['gly','ala','gly2'],lipid:['dec','decIon'],
    rna:['A','U','G','C'],cell:['dec','decIon','A','U','G','C']
  };
  const elements={
    C:['炭素','#495c70','#192c41',.37],H:['水素','#fff','#8cabb8',.245],
    O:['酸素','#f65b4e','#9c221f',.34],N:['窒素','#4485eb','#23479f',.36],P:['リン','#ffae23','#b76007',.43]
  };
  let mol,xyz,group,zoom,drag;
  function choices(el,items,chosen,action){
    el.replaceChildren();
    for(let [key,text] of items){
      const b=document.createElement('button');b.textContent=text;b.dataset.key=key;
      b.setAttribute('aria-pressed',String(key===chosen));
      b.onclick=()=>{
        for(let item of el.children)item.setAttribute('aria-pressed',String(item===b));
        action(key)
      };
      el.append(b)
    }
  }
  function choose(key){
    mol=chemStructures[key];
    $('molName').textContent=mol.name;$('formula').textContent=mol.formula;
    $('molNote').textContent=mol.note;
    const labels=Object.keys(mol.groups);
    choices($('groups'),labels.length?[['','全体'],...labels.map(k=>[k,k])]:[],'',k=>{
      group=mol.groups[k];paint()
    });
    $('molKey').replaceChildren();
    for(let [k,[label,col]] of Object.entries(elements))if(mol.atoms.some(a=>a[0]===k)){
      let el=document.createElement('span');el.innerHTML='<i style="background:'+col+'"></i>'+label+' '+k;
      $('molKey').append(el)
    }
    group=null;reset()
  }
  function reset(){
    drag=null;zoom=1;// Canvas y points down and the nearest atoms have positive depth.
    // Flip depth to preserve the handedness of the 3D molecular coordinates.
    xyz=mol.atoms.map(([,x,y,z])=>[x,y,-z]);
    if(mol===chemStructures.methane)rotate(.35,-.32);
    else paint()
  }
  function rotate(dx,dy){
    const u=cos(dx),v=sin(dx),p=cos(dy),q=sin(dy);
    xyz=xyz.map(([x,y,z])=>{
      let d=z*u-x*v;
      return [x*u+z*v,y*p+d*q,d*p-y*q]
    });
    paint()
  }
  function paint(){
    if(!dialog.open||!xyz)return;
    const w=view.clientWidth,h=view.clientHeight,r=min(window.devicePixelRatio||1,3);
    if(!w||!h)return;
    view.width=Math.round(w*r);view.height=Math.round(h*r);
    c.setTransform(r,0,0,r,view.width*.5,view.height*.5+2*r);
    const range=max(...xyz.map(([x,y,z])=>hypot(x,y,z)))+.48;
    const scale=min(102,(w-34)/(range*2),(h-90)/(range*1.08),
      (h-88)/(2*max(...xyz.map((p,i)=>abs(mol.atoms[i][2])+.45))))*zoom;
    // Preserve apparent size while turning the model, adjusting only for tall views.
    const fit=min(scale,(h-80)*zoom/(2*max(...xyz.map(p=>abs(p[1])+.44))));
    const points=xyz.map(([x,y,z],i)=>{
      const [label,mid,edge,radius]=elements[mol.atoms[i][0]];
      const projection=1/(1-z/(5*range));
      return {x:x*fit*projection,y:y*fit*projection,z:z*fit,r:radius*fit*projection,mid,edge,on:!group||group.includes(i)}
    });
    const render=[];
    for(let [i,j,order] of mol.bonds){
      const a=points[i],b=points[j],dx=b.x-a.x,dy=b.y-a.y,len=hypot(dx,dy);
      if(!len)continue;
      const lit=a.on&&b.on,n=Math.ceil(order),unit=fit*.085;
      // Divide the projected bond by depth so its far end goes behind nearer atoms.
      for(let l=0;l<n;l++){
        const offset=(l-(n-1)/2)*unit*1.92,ox=dy/len*offset,oy=-dx/len*offset;
        const radius=max(.55,unit*(n===1?1.02:.59));
        const bright=lit?'#c0d6df':'#e1eef0',dark=lit?'#526d7c':'#b3cbcf';
        const bx=a.x+ox,by=a.y+oy,sx=dy/len*radius,sy=-dx/len*radius;
        const stroke=c.createLinearGradient(bx-sx,by-sy,bx+sx,by+sy);
        stroke.addColorStop(0,dark);stroke.addColorStop(.32,bright);stroke.addColorStop(1,dark);
        for(let j=0;j<12;j++){
          if(order===1.5&&l&&j%3===1)continue;
          const f=j/12,d=(j+1)/12;
          render.push({z:mix(a.z,b.z,(f+d)*.5),draw(){
            c.lineCap='butt';c.strokeStyle=stroke;c.lineWidth=radius*2;
            c.beginPath();c.moveTo(a.x+dx*f+ox,a.y+dy*f+oy);
            const end=d+min(.04,1.1/len);
            c.lineTo(a.x+dx*end+ox,a.y+dy*end+oy);c.stroke()
          }})
        }
      }
    }
    for(let {x,y,z,r,mid,edge,on} of points)render.push({z:z+r*.72,draw(){
      const g=c.createRadialGradient(x-r*.36,y-r*.46,0,x-r*.16,y-r*.2,r*1.24);
      g.addColorStop(0,'#fff');g.addColorStop(.45,on?mid:'#e1edef');g.addColorStop(1,on?edge:'#bed3d8');
      circle(c,x,y,r,g);c.lineWidth=max(.6,r*.038);c.strokeStyle=on?edge:'#c4dbe0';c.stroke();
      if(group&&on){c.lineWidth=1.55;c.strokeStyle='#078466';c.beginPath();c.arc(x,y,r+2.2,0,TAU);c.stroke()}
    }});
    render.sort((a,b)=>a.z-b.z).forEach(o=>o.draw());
    $('molMinus').disabled=zoom<=.61;$('molPlus').disabled=zoom>=1.99
  }
  function magnify(d){zoom=limit(zoom+d,.6,2);paint()}
  $('molPlus').onclick=()=>magnify(.2);$('molMinus').onclick=()=>magnify(-.2);$('molReset').onclick=reset;
  view.onpointerdown=e=>{
    if(drag)return;
    view.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY}
  };
  view.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    rotate((e.clientX-drag.x)*.014,(e.clientY-drag.y)*.014);drag.x=e.clientX;drag.y=e.clientY
  };
  view.onlostpointercapture=()=>drag=null;
  view.onkeydown=e=>{
    const dir={ArrowDown:[0,.18],ArrowUp:[0,-.18],ArrowLeft:[-.18,0],ArrowRight:[.18,0]}[e.key];
    if(dir){e.preventDefault();rotate(...dir)}
  };
  window.openStructure=(requested)=>{
    setPlay(false);
    let menu=menus[topic],key=menu[0];
    if(topic==='poly'){
      menu={peptide:menus.poly,nucleotide:menus.rna,sugar:['glucose'],fatty:['but','hex','oct',...menus.lipid],cycle:['gly','gly2','gly3','gly4']}[opts.example];
      key=opts.example==='nucleotide'?opts.seq[0]:menu[0];
      if(opts.example==='fatty')key=menu[window.lessons.poly.fattyStage(t)];
      if(wetDryView()){
        const length=window.lessons.poly.wetState(t,opts).length;
        if(opts.material==='rna'){
          const chains=[2,3,4].map(n=>{
            const id='chain'+n;
            chemStructures[id]=shortRNA(opts.seq.slice(0,n));
            return id
          });
          menu=[...menus.rna,...chains];
          key=length===1?opts.seq[0]:chains[length-2]
        }else key=menu[length-1]
      }
    }
    if(topic==='miller')key=t>=22.5&&opts.heat&&opts.spark?'gly':t>=15?'h2o':'methane';
    if(topic==='vent'&&opts.mineral&&opts.hydrogen&&t>18)key='formate';
    if(topic==='rna')key=opts.seq[0];
    if(menu.includes(requested))key=requested;
    choices($('molecules'),menu.map(k=>[k,chemStructures[k].name]),key,choose);
    dialog.showModal();$('molFoot').open=false;dialog.scrollTop=0;choose(key)
  };
  $('models').onclick=()=>window.openStructure();
  $('molDismiss').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
  new ResizeObserver(paint).observe(view)
})();
