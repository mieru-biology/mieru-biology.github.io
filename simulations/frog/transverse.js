// Only annotations use the HUD. Anchor each leader in world space
// and project it with the same camera that renders the section.
function drawSectionLabels(ctx,section,project,scale,width,height,focus,legend,crestHits){
 const {labels,center,sign}=section;
 const rx=scale*section.width;
 const [cx]=project(...center),narrow=width<580;
 const anchor=(u,v)=>project(center[0],center[1]-section.height*v,center[2]-sign*section.width*u);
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
     const [s,u,v,,slot,alpha]=items[i],[tx,ty]=anchor(u,v);
     if(tx<0||tx>width||ty<0||ty>height)continue;
     let ly=Math.max(prev+h+5,Math.min(bottom-(items.length-i-1)*(h+5),yMin+(bottom-yMin)*slot));
     const w=ctx.measureText(s).width+pad*2;
     let lx=side<0?x+columnWidth-w:x;
     if(side>0&&lx+w>magL-4&&Math.abs(ly-height/2)<mag.height/2+h/2+4){
       lx=magL-w-5;
     }
     prev=ly;bubbles.push({s,tx,ty,ly,lx,w,side,alpha,selected:focus===s||(focus==='腎節'&&s==='前腎原基')});
   }
 }
 ctx.save();
 for(const b of bubbles){
   ctx.globalAlpha=b.alpha;
   const crest=b.s==='神経堤細胞';
   const {tx,ty,side,lx,ly,w,selected}=b,bx=side<0?lx+w:lx;
   if(crest)crestHits.push([lx+w/2,ly,w/2,h/2]);
   const k=bx-side*Math.min(narrow?5:18,Math.abs(bx-tx)*.4);
   ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(k,ly);ctx.lineTo(bx,ly);
   ctx.lineJoin='round';ctx.lineWidth=selected?4:2.8;ctx.strokeStyle='#ffffffde';ctx.stroke();
   ctx.lineWidth=selected?2.2:1.15;ctx.strokeStyle=crest?'#69349c':selected?'#00583e':'#285e53';ctx.stroke();
   ctx.beginPath();ctx.arc(tx,ty,selected?4.2:Math.min(3.35,rx*.022),0,Math.PI*2);
   ctx.fillStyle=crest?'#8240b7':'#12624f';ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1.2;ctx.stroke();
 }
 for(const {s,lx,ly,w,selected,alpha} of bubbles){
   ctx.globalAlpha=alpha;
   const crest=s==='神経堤細胞';
   ctx.fillStyle=selected?'#08664e':'rgba(255,255,255,.962)';
   ctx.strokeStyle=crest?'#b69ad6':selected?'#075f4c':'#c4dcd4';ctx.lineWidth=1;
   ctx.beginPath();ctx.roundRect(lx,ly-h/2,w,h,6);ctx.fill();ctx.stroke();
   ctx.fillStyle=crest?'#5f2f95':selected?'#fff':'#164f42';ctx.textBaseline='middle';ctx.textAlign='center';
   ctx.fillText(s,lx+w/2,ly+.5);
 }
 ctx.restore();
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
