// Histological details are drawn in the coordinate system of the cross-section.
// Every tissue outline is sampled from the current 3D surface in larva.js.
function drawFrogSection(ctx,section,center,scale,width,height,showLabels,focus,legend){
 const {data,paint,tube,labels,nephric}=section;
 const rx=scale*section.width,ry=scale*section.height;
 const [cx,cy]=center,narrow=width<580;
 const color={
  skin:['#f6d4b5','#804f3d','#94d9f6','#297bac'],
  nerve:['#987184','#543852','#387bc6','#103f83'],
  yolk:['#f9da90','#996136','#ffdb76','#ac6828'],
  somite:['#e8a285','#964c39','#ff9780','#b4413c'],
  rod:['#b85e55','#7c3737','#ca4b57','#942641'],
  kidney:['#d87565','#893334','#ed6291','#a21f56'],
  lateral:['#df927f','#9f4a41','#f88974','#a0393a'],
  visceral:['#df927f','#9f4a41','#f88974','#a0393a']
 };
 const groups={rod:'脊索',somite:'体節',kidney:'腎節',lateral:'側板',visceral:'側板'};
 const active=nephric&&focus;
 const half=points=>points.slice(0,points.length/2);
 const path=(points,closed=true)=>{
   const p=new Path2D();
   if(!points.length)return p;
   p.moveTo(...points[0]);for(let i=1;i<points.length;i++)p.lineTo(...points[i]);
   if(closed)p.closePath();
   return p;
 };
 ctx.save();ctx.translate(cx,cy);ctx.scale(rx,ry);
 ctx.lineJoin='round';ctx.lineCap='round';
 // Close the body at the dorsal lip, preserving the U-shaped opening.
 const border=half(data.skin);
 if(!tube)border.push(...half(data.nerve).reverse());
 ctx.fillStyle='#fff9ed';ctx.fill(path(border));
 function cavity(points){
   if(!points.length)return;
   const g=ctx.createLinearGradient(-.01,Math.min(...points.map(p=>p[1])),0,Math.max(...points.map(p=>p[1])));
   g.addColorStop(0,'#b9d2db');g.addColorStop(.42,'#edfaf9');g.addColorStop(1,'#ffffff');
   ctx.fillStyle=g;ctx.fill(path(points));
 }
 cavity(data.yolk.slice(data.yolk.length/2));
 if(tube)cavity(half(data.nerve));
 if(section.split>0)cavity([...data.lateral.slice(data.lateral.length/2),...half(data.visceral)]);
 const highlights=[];
 function tissue(name,pts,loop=false){
   if(!pts.length)return;
   const p=path(pts);
   const ink=color[name],selected=active&&groups[name]===focus;
   ctx.fillStyle=ink[paint?2:0];ctx.fill(p,'evenodd');
   ctx.save();ctx.clip(p,'evenodd');
   drawSectionCells(ctx,name,pts,Math.min(rx,ry));
   if(active&&!selected){ctx.fillStyle='rgba(255,251,244,.43)';ctx.fillRect(-2,-2,4,4)}
   ctx.restore();
   const outline=loop?[path(half(pts)),path(pts.slice(pts.length/2))]:[p];
   ctx.lineWidth=.003+.68/rx;ctx.strokeStyle=ink[paint?3:1];
   for(let line of outline)ctx.stroke(line);
   if(selected)highlights.push(...outline);
 }
 tissue('yolk',data.yolk,true);
 if(section.split<.002){
   tissue('lateral',[...half(data.lateral),...data.visceral.slice(data.visceral.length/2)]);
 }else{
   tissue('visceral',data.visceral);
   tissue('lateral',data.lateral);
 }
 for(const pts of data.somite)tissue('somite',pts);
 if(section.late>.055)for(const pts of data.kidney)tissue('kidney',pts);
 tissue('rod',data.rod);
 tissue('nerve',data.nerve,tube);
 tissue('skin',data.skin,tube);
 for(let line of highlights){
   ctx.lineWidth=4/rx;ctx.strokeStyle='#fff8d9';ctx.stroke(line);
   ctx.lineWidth=2.2/rx;ctx.strokeStyle='#07614d';ctx.stroke(line);
 }
 ctx.restore();
 if(!showLabels)return;
 const compact=width<740,fs=narrow?12:compact?13:15;
 ctx.font='600 '+fs+'px -apple-system,BlinkMacSystemFont,"Hiragino Sans","Noto Sans CJK JP",sans-serif';
 const smallHeight=height<360;
 const h=smallHeight?21:narrow?24:29,pad=narrow?5:9;
 const top=(narrow?54:width<700?61:73)+h/2;
 const bottom=height-(narrow?legend.hidden?54:83:68)-h/2;
 const edge=narrow?7:compact?12:20;
 const offset=rx+Math.min(width*.10,68);
 const mag=document.getElementById('magnify').getBoundingClientRect(),magL=mag.left-ctx.canvas.getBoundingClientRect().left;
 const legendBottom=!legend.hidden&&getComputedStyle(legend).flexDirection==='column'?legend.offsetTop+legend.offsetHeight+10:0;

 const bubbles=[];
 // Preserve anatomical order on each side; reserve a column for the zoom buttons.
 for(const side of [-1,1]){
   const items=labels.filter(l=>l[3]===side);
   const columnWidth=fs*Math.max(...items.map(l=>l[0].length))+2*pad;
   let x=side<0?Math.max(edge,cx-offset-columnWidth):Math.min(width-edge-columnWidth,cx+offset);
   let yMin=top;
   if(side<0&&legendBottom&&x<legend.offsetLeft+legend.offsetWidth+8){
     if(cx-rx>legend.offsetLeft+legend.offsetWidth+columnWidth+28)x=legend.offsetLeft+legend.offsetWidth+14;
     else yMin=Math.max(top,Math.min(legendBottom+h/2,bottom-(items.length-1)*(h+6)));
   }
   for(let i=0,prev=yMin-h-5;i<items.length;i++){
     const [s,u,v,,slot]=items[i],tx=cx+rx*u,ty=cy+ry*v;
     if(tx<0||tx>width||ty<0||ty>height)continue;
     let ly=Math.max(prev+h+5,Math.min(bottom-(items.length-i-1)*(h+5),yMin+(bottom-yMin)*slot));
     const w=ctx.measureText(s).width+pad*2;
     let lx=side<0?x+columnWidth-w:x;
     if(side>0&&lx+w>magL-4&&Math.abs(ly-height/2)<mag.height/2+h/2+4){
       lx=magL-w-5;
     }
     prev=ly;bubbles.push({s,tx,ty,ly,lx,w,side,selected:active&&focus===s});
   }
 }
 for(const b of bubbles){
   const {tx,ty,side,lx,ly,w,selected}=b,bx=side<0?lx+w:lx;
   const k=bx-side*Math.min(narrow?5:18,Math.abs(bx-tx)*.4);
   ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(k,ly);ctx.lineTo(bx,ly);
   ctx.lineJoin='round';ctx.lineWidth=selected?4:2.8;ctx.strokeStyle='#ffffffde';ctx.stroke();
   ctx.lineWidth=selected?2.2:1.15;ctx.strokeStyle=selected?'#00583e':'#285e53';ctx.stroke();
   ctx.beginPath();ctx.arc(tx,ty,selected?4.2:Math.min(3.35,rx*.022),0,Math.PI*2);
   ctx.fillStyle='#12624f';ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1.2;ctx.stroke();
 }
 for(const {s,lx,ly,w,selected} of bubbles){
   ctx.fillStyle=selected?'#08664e':'rgba(255,255,255,.962)';
   ctx.strokeStyle=selected?'#075f4c':'#c4dcd4';ctx.lineWidth=1;
   ctx.beginPath();ctx.roundRect(lx,ly-h/2,w,h,6);ctx.fill();ctx.stroke();
   ctx.fillStyle=selected?'#fff':'#164f42';ctx.textBaseline='middle';ctx.textAlign='center';
   ctx.fillText(s,lx+w/2,ly+.5);
 }
}

// Dorsal locator follows both the head–tail contour and the neural folds.
function drawSectionLocator(canvas,section){
 const ctx=canvas.getContext('2d'),{body,folds}=section.dorsalMap();
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,162,110);
 const length=body[body.length-1][0],u=Math.min(55,70/length);
 ctx.translate(81,55);ctx.scale(u,u);
 function area(data,fill,stroke){
   ctx.beginPath();
   for(const p of data)ctx.lineTo(...p);
   for(let i=data.length-1;i>=0;i--)ctx.lineTo(data[i][0],-data[i][1]);
   ctx.closePath();ctx.lineWidth=1.9/u;ctx.fillStyle=fill;ctx.fill();
   ctx.strokeStyle=stroke;ctx.stroke();
 }
 area(body,'#d0e8ee','#608d97');area(folds,'#417bb7','#427287');
 const x=section.center[0];
 ctx.beginPath();ctx.moveTo(x,-51/u);ctx.lineTo(x,51/u);
 ctx.lineWidth=6/u;ctx.strokeStyle='white';ctx.stroke();
 ctx.setLineDash([10/u,4/u]);ctx.lineWidth=3.8/u;ctx.strokeStyle='#aa3036';ctx.stroke();ctx.setLineDash([]);
}
