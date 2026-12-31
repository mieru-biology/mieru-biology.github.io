// All guides use the same world units, camera and section as the model.
function drawTrajectory(ctx,t,opt,project,scale,models){
  const [cleavage,gastrula,larva]=models;
  const tau=2*Math.PI;
  ctx.save();
  ctx.lineJoin='round';
  ctx.lineCap='round';
  function stroke(ink,width){
    ctx.strokeStyle='rgba(255,255,255,.94)';
    ctx.lineWidth=width+2.6;
    ctx.stroke();
    ctx.strokeStyle=ink;
    ctx.lineWidth=width;
    ctx.stroke();
  }
  if(opt.outline&&t>=1&&t<=7){
    // The reference follows zoom, not the growing number of cells. The
    // envelope is a separate, larger structure and must never set this radius.
    ctx.save();
    ctx.setLineDash([5,5]);
    ctx.beginPath();
    ctx.arc(...project(0,0,0),scale*cleavage.guide.eggRadius,0,tau);
    stroke('#30596b',1.65);
    ctx.restore();
  }

  if(opt.focus==='lineage'){
    const seen=[];
    function mark(center,amount){
      const [x,y]=project(center.x,center.y,center.z);
      const radius=Math.max(4.6,Math.min(8,scale*.044));
      if(seen.some(([a,b])=>Math.hypot(a-x,b-y)<radius*2.25))return;
      seen.push([x,y]);
      ctx.save();
      ctx.globalAlpha=amount;
      ctx.beginPath();
      ctx.arc(x,y,radius,0,tau);
      stroke('#df3162',2.2);
      ctx.restore();
    }
    if(t<=7){
      for(const {center,amount} of cleavage.guide.markers)mark(center,amount);
    }else if(t>11){
      for(const center of larva.guide.joints){
        if(opt.mode!=='cut'||opt.plane.distanceToPoint(center)>=0)mark(center,Math.min(1,(t-11)/.17));
      }
    }
  }

  // Project a 3D lip onto the screen. Give the thin dimension a minimum
  // visual margin so that a side-on opening is still legible as a marker.
  function halo({center,u,v},ink,alpha=1,dashed=false,pulse=0){
    // In the larval model the cut removes the outer epithelium but leaves
    // the digestive tract visible as the camera turns to the ventral side.
    if(t<=11&&opt.mode==='cut'&&opt.plane.distanceToPoint(center)<-.012)return;
    const [x,y]=project(center.x,center.y,center.z);
    const [a,b]=project(center.x+u.x,center.y+u.y,center.z+u.z);
    const [c,d]=project(center.x+v.x,center.y+v.y,center.z+v.z);
    const xx=(a-x)**2+(c-x)**2, yy=(b-y)**2+(d-y)**2, xy=(a-x)*(b-y)+(c-x)*(d-y);
    const delta=Math.hypot(xx-yy,2*xy);
    const angle=Math.atan2(2*xy,xx-yy)*.5;
    const major=Math.sqrt((xx+yy+delta)*.5),minor=Math.sqrt(Math.max(0,(xx+yy-delta)*.5));
    ctx.save();
    ctx.globalAlpha=alpha;
    if(dashed)ctx.setLineDash([4,4]);
    ctx.beginPath();
    ctx.ellipse(x,y,Math.max(7,major+3)+pulse,Math.max(5,minor+3)+pulse,angle,0,tau);
    ctx.shadowColor=ink;
    ctx.shadowBlur=6;
    stroke(ink,dashed?1.7:2.5);
    ctx.restore();
  }
  if(opt.rings&&t>=9.56){
    const aperture=gastrula.guide.mouth;
    if(t<=11){
      if(aperture){
        const {y,r}=aperture;
        halo({center:new THREE.Vector3(0,y,0),u:new THREE.Vector3(r,0,0),v:new THREE.Vector3(0,0,r)},
             '#d54423',Math.min(1,.28+(t-9.56)/.12));
      }
    }else{
      const {anus,mouth,opened}=larva.guide;
      // Match the cross-fade between the cellular and larval meshes.
      if(t<11.17&&aperture?.r){
        const f=(t-11)/.17,h=f*f*(3-2*f),{y,r}=aperture;
        halo({center:new THREE.Vector3(0,y,0).lerp(anus.center,h),
              u:new THREE.Vector3(r,0,0).lerp(anus.u,h),
              v:new THREE.Vector3(0,0,-r).lerp(anus.v,h)},'#d54423');
      }else halo(anus,'#d54423');
      if(t>11.55)halo(mouth,'#007e79',Math.min(1,(t-11.55)/.21),t<=12,4*Math.sin(opened*Math.PI));
    }
  }
  ctx.restore();
}
