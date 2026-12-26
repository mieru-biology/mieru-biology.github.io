const min=Math.min,max=Math.max,abs=Math.abs,sin=Math.sin,cos=Math.cos,PI=Math.PI,clamp=(x,a=0,b=1)=>max(a,min(b,x));
function rng(s){return ()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)}
function surface(w,h,s=1){let ca=document.createElement('canvas');ca.width=w*s;ca.height=h*s;let c=ca.getContext('2d');c.scale(s,s);return c}
function grad(c,a,b,...cs){let g=c.createLinearGradient(0,a,0,b);cs.forEach((s,i)=>g.addColorStop(i/(cs.length-1),s));return g}
function oval(c,x,y,w,h,color,angle=0){c.beginPath();c.ellipse(x,y,w,h,angle,0,2*PI);c.fillStyle=color;c.fill()}
function poly(c,ps,color){c.beginPath();ps.forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.fillStyle=color;c.fill()}
function curve(c,x,y,xc,yc,xx,yy,w,color){c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(xc,yc,xx,yy);c.lineWidth=w;c.strokeStyle=color;c.stroke()}
const samples=(()=>{let r=rng(444);return Array.from({length:2048},()=>2*r()-1)})();
function noise(t){let k=Math.floor(t),u=t-k;return samples[k&2047]+(samples[(k+1)&2047]-samples[k&2047])*u*u*(3-2*u)}
function profile(x){return 357+5*noise(x*.012)+2*noise(x*.044)+1.4*noise(x*.18)+.8*noise(x*.66)}
const spriteCache=new Map();
function damageOf(p){return p?.kind==='pine'?Math.round(4*(p.decline||0)):0}
function sprite(k,v=0,m=2,small=false,damage=0){
 let id=k+'-'+v+'-'+m+(small?'s':'')+'-'+damage;
 if(!spriteCache.has(id)){
 let im;
 if(small){let full=sprite(k,v,m,false,damage),ct=surface(108,Math.round(108*full.height/full.width));ct.imageSmoothingQuality='high';ct.drawImage(full,0,0,108,ct.canvas.height);im=ct.canvas}
 else im=['oak','pine','shrub'].includes(k)?treeSprite(k,v,m,damage):groundSprite(k,v);
 spriteCache.set(id,im)
 }return spriteCache.get(id)
}
function sky(){
 const c=surface(1200,385,2),r=rng(145);
 c.fillStyle=grad(c,0,285,'#82c8ef','#b3dff6','#e8f4f0','#fff4d4');c.fillRect(0,0,1200,385);
 let gl=c.createRadialGradient(90,-70,0,90,-70,520);gl.addColorStop(0,'#fffdefda');gl.addColorStop(1,'#fffdf000');c.fillStyle=gl;c.fillRect(0,0,1200,350)
 function cloud(x,y,w,h,opacity){
  c.save();c.translate(x,y);c.scale(w/280,h/100);c.globalAlpha=opacity;
  let p=surface(500,165,2);
  for(let i=0;i<100;i++){
   let u=r()*2-1,b=1-u*u,X=245+u*175,Y=110-b*(16+32*r()+20*cos(7*u)),a=4+31*r()*b;
   oval(p,X,Y,a*1.75,a,grad(p,Y-a,Y+a,'#fffffc','#f9fbf8','#e5f1f8'))
  }
  p.globalCompositeOperation='source-in';p.fillStyle=grad(p,30,136,'#fffffc','#ffffff','#ffffffb0','#edf6fa00');p.fillRect(0,0,500,165);
  c.drawImage(p.canvas,-245,-115,500,165);
  for(let i=0;i<30;i++)oval(c,(r()-.5)*410,-10+r()*19,r()*64,r()*2,'#ffffff50',-.01)
  c.restore()
 }
 cloud(1070,142,390,132,.89);cloud(665,95,201,44,.63);cloud(94,159,410,95,.93);cloud(506,167,225,41,.74);cloud(870,181,260,51,.7);cloud(340,70,160,31,.53)
 function ridge(offset,f,top,bottom,trees){
  let line=x=>f(x)+13*noise(x/75+offset)+6*noise(x/29+offset)+2.4*noise(x/10+offset)+1.5*noise(x/4+offset)+noise(x/.84);
  let points=[[-1,360]];for(let x=0;x<1201;x+=.75)points.push([x,line(x)]);points.push([1200,360]);poly(c,points,grad(c,f(600)-40,330,top,bottom));
  if(trees)for(let x=0;x<1200;x+=.75){
    let y=line(x),h=trees*(.45+r()*.6);oval(c,x,y,h*.48,h*.78,top);for(let k=0;k<8;k++)oval(c,x+r()*6,y+r()*43,1+r()*3,.5+r()*2,r()>.4?'#37615c10':'#e2efab1a')
  }
 }
 ridge(31,x=>207+24*sin(x/148),'#a8c5d3','#eef4ed');
 // 溶岩台地の遠方に見える成層火山。斜面の尾根は頂上から放射状に下ろす。
 const v=x=>132+174*(1-Math.exp(-max(0,abs(x-373)-28)/208))+2.3*noise(x/17)+noise(x/2.6);
 let pp=[[0,337]];for(let x=0;x<=900;x++)pp.push([x,v(x)]);pp.push([900,337]);poly(c,pp,grad(c,132,290,'#728faa','#96b0c4','#c7d8dd'));
 c.save();c.clip();
 for(let i=0;i<220;i++){
 let a=r()*2-1,b=373+28*a,x=b+a*(88+365*r()),y=219+r()*80;
 poly(c,[[b,122],[b+(x-b)*.45,173],[x+6+r()*22,y],[x,y],[b+(x-b)*.32,161]],a<.2?'#ecf3ec22':'#4868821a')
 }
 c.restore();
 ridge(444,x=>235+20*sin(x/117+.39),'#7fabb7','#d3e0df',2);
 ridge(164,x=>252+28*sin(x/220-1.8),'#6898a0','#adc9bd',5);
 ridge(90,x=>296+12*sin(x/97),'#659180','#9abb90',8);
 c.fillStyle=grad(c,211,355,'#fffbea00','#fefff524','#d9ead16b');c.fillRect(0,211,1200,150);
 for(let i=0;i<5;i++){
 let x=730+29*i,y=115+sin(i*2)*8-i*3,s=2+r()*4;
 curve(c,x-s,y-2,x-2,y-3,x,y+1,.9,'#405e72');curve(c,x,y+1,x+2,y-3,x+s,y-3,.9,'#405e72')
 }
 return c.canvas;
}
function stone(c,x,y,w,h,r,pale=false){
 let a=r(),v=pale?113+a*57:55+a*53;
 let col=f=>'rgb('+v*f+','+(v+2)*f+','+(v+4)*f+')';
 let aa=[x-w*.52,y-h*.34],b=[x-w*(.31+r()*.12),y-h*(.58+r()*.28)],d=[x+w*(r()*.55-.28),y-h],e=[x+w*.38,y-h*(.37+.48*r())],f=[x+w*.51,y-h*.11],g=[x+w*.29,y+h*.02],j=[x-w*.35,y-h*.04],k=[x+w*(r()*.36-.15),y-h*(.3+r()*.38)];
 oval(c,x+w*.1,y,w*.63,h*.138,'#1f1f22a8');
 poly(c,[aa,b,d,e,f,g,j],col(.78));poly(c,[aa,b,d,k],col(1.35));poly(c,[d,e,k],col(1.08));poly(c,[e,f,g,k],col(.58));poly(c,[aa,k,j],col(.98));
 for(let i=0;i<w*.55;i++)oval(c,x+w*(r()-.5)*.74,y-h*(.16+r()*.48),.23+r()*1.23,r()*.85,'#14191954')
}
function texture(rock){
 let c=surface(1200,265,1.5),r=rng(743);
 c.fillStyle=rock?'#433f40':'#956446';c.fillRect(0,0,1200,265);
 if(rock){
 for(let j=-1;j<7;j++)for(let i=-1;i<25;i++){
 let x=i*55+23*r()+(j%2)*27,y=38*j+20*r();
 stone(c,x,y+49,65+58*r(),49+34*r(),r)
 }
 }else{
 for(let i=0;i<3200;i++)oval(c,r()*1200,r()*265,1+r()*15,1+r()*6,r()<.5?'#58352127':'#d9975924',r()-.5)
 for(let i=0;i<860;i++)stone(c,r()*1200,r()*265,2+r()*10,2+5*r(),r,true)
 }
 for(let i=0;i<40000;i++)oval(c,r()*1200,r()*265,r()*1.4+.22,r()*.93+.15,r()<.54?'#20180740':'#ffe6b43b',r()*PI)
 return c.canvas
}
let bg,rockTex,earthTex;
function cutout(c,y,d,scale=1){
 c.beginPath();c.moveTo(-1,600);
 for(let x=0;x<=1200;x+=2)c.lineTo(x,y+profile(x)-357+d+min(1,d/10)*scale*(3.3*noise(x*.033)+1.8*noise(x/6)));
 c.lineTo(1201,600);c.closePath()
}
function roots(c,x,y,h,w,i){
 let r=rng(321+i*3637);
 c.lineCap='round';
 function root(X,Y,L,dx,dy,t,order){
  for(let j=0;j<7;j++){
    let a=X+L*(dx+.75*(r()-.5))/7,b=Y+L*(dy+.66*(r()-.5))/7;
    let weight=t*(1-j*.125);
    curve(c,X,Y,(X+a)/2+1,(Y+b)/2,a,b,weight+.6,'#2c160d7d');
    curve(c,X,Y-.25,(X+a)/2+1,(Y+b)/2-.4,a,b,weight,order>0?'#c19662':'#d8b47d');
    if(order>0 && (j===1||j===4||r()<.22))root(a,b,L*(.24+r()*.29),dx*(r()+.17)+(r()-.5),.4+r()*.74,t*.38,order-1);
    X=a;Y=b
  }
 }
 root(x,y,h*.94,.12*(r()-.5),1,w,2);
 for(let j=0;j<6;j++)root(x,y,h*(.5+.5*r()),(j%2?1:-1)*(.34+r()*1.14),.14+r()*.67,w*.61,j<2?2:1)
}
function soil(c,S,Y,detail){
 const r=rng(46281),depth=S.soil*(detail?3.28:1.49);
 rockTex??=texture(true);earthTex??=texture(false);
 c.save();cutout(c,Y,0);c.clip();
 c.drawImage(earthTex,0,Y-15,1200,265);
 const humus=clamp(S.organic*.007,0,.64)*depth;
 c.fillStyle=grad(c,Y,Y+max(4,depth),'#38251ad1','#56301c75','#b77a4327','#d495504d');c.fillRect(0,Y-16,1200,280);
 if(humus>0){
 c.fillStyle=grad(c,Y,Y+humus+4,'#211510ee','#33190e8a','#43231800');c.fillRect(0,Y-14,1200,250)
 }
 c.save();cutout(c,Y,depth);c.clip();
 c.drawImage(rockTex,0,Y-15,1200,265);
 c.fillStyle=grad(c,Y+depth,Y+depth+94,'#2119124a','#17131ba2');c.fillRect(0,Y-15,1200,280);
 c.restore();
 if(depth>0){
 c.save();cutout(c,Y,depth,1);c.rect(0,Y-16,1200,300);c.clip('evenodd');
 for(let i=0;i<110;i++){
 let x=r()*1200,h=depth*(.17+r()*.25)*S.groundGrass[Math.round(x*.06)]/100;
 if(h>.7)for(let j=0;j<8;j++)curve(c,x,Y+profile(x)-359,x+5*r()-2,Y+h*r(),x+21*r()-10,Y+h*(.45+.55*r()),.57,'#dfc289aa')
 }
 for(let p of S.plants){
 if(p.h<.55)continue;
 let x=p.x*1200;
 roots(c,x,Y+profile(x)-358,min(depth*(.78+.21*noise(p.id*4)),(detail?15:9)*p.h)+2,min(6,.7+p.h*.23)*(detail?1.22:.92),p.id);
 }
 c.restore();
 for(let i=0;i<min(1650,S.organic*21);i++){
 let x=r()*1200,y=Y+profile(x)-357+r()*min(7,humus*.64);
 oval(c,x,y,r()*3+.9,.4+r()*.65,['#b77930','#e1b867','#856026','#59351b'][i%4],r()-.54)
 }
 }
 c.restore();
 return depth
}
const forest={falling:1,logs:[],focus:null,marks:true,pins:[],mode:0,zoom:1,cx:600,cy:225,hits:[],tr:null};
function placeScene(){
 let a=document.querySelector('#scene'),w=a.clientWidth,h=a.clientHeight,dpr=min(2.5,max(1.45,devicePixelRatio));
 if(a.width!==Math.round(w*dpr)||a.height!==Math.round(h*dpr)){a.width=Math.round(w*dpr);a.height=Math.round(h*dpr)}
 let c=a.getContext('2d'),u=forest;
 let scale=max(w/1200,h/450)*u.zoom;
 let rw=w/scale,rh=h/scale;
 u.cx=clamp(u.cx,rw/2,1200-rw/2);u.cy=clamp(u.cy,rh/2,450-rh/2);
 let left=u.cx-rw/2,top=u.cy-rh/2;
 u.tr={scale,left,top,w,h,dpr,rw,rh};
 c.setTransform(scale*dpr,0,0,scale*dpr,-left*scale*dpr,-top*scale*dpr);
 c.imageSmoothingQuality='medium';
 return c
}
function label(c,x,y,t,bg='#133d36e8',fg='#fff'){
 let a=forest.tr.scale,sz=clamp(13/a,8,23);
 c.save();c.font='bold '+sz+'px sans-serif';c.textAlign='center';c.textBaseline='middle';
 let w=c.measureText(t).width+sz*1.36,h=sz*1.91;
 c.fillStyle=bg;c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,sz*.48);c.fill();
 c.fillStyle=fg;c.fillText(t,x,y+sz*.04);c.restore()
}
function treeWidth(p,h){
 if(p.kind==='shrub')return h*1.41;
 // Young broadleaf crowns spread laterally before reaching mature height.
 return h*(p.kind==='pine'?1.04:1.08+.24*clamp(1-p.h/18));
}
function fallAngle(f){
 const q=clamp((f-.06)/.79);
 return PI*.5*(q*q*(1.5-.5*q)-.026*Math.sin(PI*clamp((f-.85)/.15)));
}
function fallingSprite(c,p,f,h,w){
 let a=fallAngle(f);
 c.save();
 c.rotate(a);
 // The yielding crown folds against the ground on impact.
 const k=1-.76*clamp((f-.68)/.24);
 c.scale(k,1);
 c.globalAlpha*=1-clamp((f-.81)/.19);
 c.drawImage(sprite(p.kind,p.id%5,p.h<8?1:2,false,damageOf(p)),-w/2,-h*.985,w,h);
 c.restore()
}
function fallenTree(c,o){
 let p=o.dead;
 const dir=p.x>.72?-1:p.x<.28?1:(p.id%2?1:-1);
 const h=p.h*(12.1+1.64*p.z),l=h*.8,d=4+p.h*.56;
 const f=p.since===0?forest.falling:1;
 if(p.since>=p.duration)return;
 c.save();c.translate(o.x,o.y);c.scale(dir,1);
 if(f<1)fallingSprite(c,p,f,h,treeWidth(p,h));
 if(f>.78){
   c.globalAlpha=clamp((f-.78)/.18);
   if(p.since<3){
    // Remnant branches settle by the trunk.
    c.save();c.translate(0,-d*.25);c.rotate(PI*.5);c.scale(.13,.96);
    c.globalAlpha*=.48*(1-p.since/3);c.drawImage(sprite(p.kind,p.id%5,p.h<8?1:2,false,damageOf(p)),-h*.5,-h*.985,h,h);c.restore()
   }
   paintLog(c,l,d,p.since/p.duration,p.id,p.kind,false);
   forest.logs.push({x:o.x,y:o.y,dir,l,d,p})
 }
 c.restore()
}
function drawLand(S){
 let c=placeScene(),u=forest,tr=u.tr,detail=u.mode===2,light=u.mode===1,Y=detail?198:357,dy=Y-357;
 bg??=sky();c.drawImage(bg,0,dy,1200,385);
 u.hits=[];u.logs=[];
 let r=rng(47231),cover=clamp((S.grassCover+.55*S.mossCover+S.shrubCover)/100);
 function base(x,z){return Y+profile(x)-357-(1-z)*46}
 // 堆積面
 c.fillStyle=grad(c,Y-62,Y+15,'#9a9b88','#716653','#574635');c.fillRect(0,Y-47,1200,67);
 c.fillStyle='rgba(99,126,56,'+cover*.92+')';c.fillRect(0,Y-47,1200,67)
 for(let i=0;i<1700;i++){
 let x=r()*1200,z=r(),a=r()*4,l=base(x,z);oval(c,x,l,a*2,a*.4,r()>.5?'#1b281e45':'#fff2bd34')
 }
 let shade=grad(c,Y-120,Y,'#293e3900','#122c28c9');c.fillStyle=shade;c.globalAlpha=(1-S.light/100)*.9;c.fillRect(0,Y-120,1200,135);c.globalAlpha=1;
 let layers=[];
 // 混ざり合う落ち葉と木漏れ日。光は各地点の値を使う。
 let rr=rng(654);let maturity=clamp(S.organic/46);
 for(let i=0;i<2200*maturity;i++){
   let x=rr()*1200,z=rr(),y=base(x,z),light=S.ground[Math.round(x*.06)]*.01;
   let scatter=rr(),d=(.5+z)*(.4+2*rr());
   oval(c,x,y,d,d*.28,scatter<.36?'#edba663f':scatter<.7?'#1e0c0846':'#bb895959',rr()*1.6-.8);
   if(i%4===0)oval(c,x,y,rr()*13+1,.4+rr()*2,'rgba(255,234,122,'+(.02+.21*light)+')')
 }
 for(let dead of S.fallen){
 let x=dead.x*1200;layers.push({x,y:base(x,dead.z),w:dead.h*16,z:dead.z,kind:'snag',dead})
 }
 for(let i=0;i<255;i++){
 let x=r()*1200,z=r(),s=(.35+r()*.8)*(.38+.62*z)*(i%15===0?2.15:1),size=(12+r()*54)*s*(.17+.83*max(0,1-S.soil/12));
 layers.push({x,z,y:base(x,z),w:size,h:size*(.29+r()*.37),kind:'rock',i})
 }
 for(let i=0;i<670;i++){
 let x=r()*1200,z=r(),t=Math.round(x*.06),j=r(),k=r(),v=i%5,d=.55+.55*z;
 let m=clamp((S.groundMoss[t]/100-j)*4);
 if(m>0)layers.push({x,z,y:base(x,z),h:(k*24+21)*m*d,kind:'moss',v})
 let f=clamp((S.groundFern[t]*.72-k)*5);
 if(f>0&&i<365)layers.push({x,z,y:base(x,z),h:(9+19*j)*d*f,kind:'fern',v});
 let g=clamp((S.groundGrass[t]/100-j)*5);
 if(g>0&&i<440){
 let kind=k>.27?'susuki':'herb',h=d*(kind==='susuki'?27+k*27:18+k*36)*(.22+.78*g);
 layers.push({x,z,y:base(x,z),h,kind,v})
 }
 }
 for(let p of S.plants){
 let x=p.x*1200,y=base(x,p.z),h=p.h*(12.1+1.64*p.z),w=treeWidth(p,h);
 let m=p.h<(p.kind==='shrub'?1:3)?0:p.h<(p.kind==='shrub'?2.7:8)?1:2;
 layers.push({x,z:p.z,y,h,w,kind:p.kind,v:p.id%5,p,m});
 if(p.h>1)oval(c,x+w*.14,y,w*.39,max(1,w*.034),'#13201b82',-.014)
 }
 layers.sort((a,b)=>a.z-b.z);
 let haze=false;
 for(let o of layers){
 let {x,y,w,h,kind,v,m,p}=o;
 if(x+(w||h)<tr.left||x-(w||h)>tr.left+tr.rw)continue;
 if(!haze && o.z>.33){c.fillStyle='rgba(239,248,250,.10)';c.fillRect(0,dy,1200,360);haze=true}
 if(kind==='snag'){fallenTree(c,o);continue}
 if(kind==='rock'){stone(c,x,y,w,h,rng(o.i*36632+2));continue}
 if(h<1)continue;
 let pic=sprite(kind,v,m,h*tr.scale*tr.dpr<115,damageOf(p));
 if(!p){w=h*1.125}
 let X=x-w*.5,T=y-h*(p?.985:.96875);
 let fade=p?(kind==='shrub'?m===0?(p.h-.64)/.36:(p.h-2.1)/.6:m===0?(p.h-2)/1:(p.h-6)/2):0;
 if(p&&m<2&&fade>0){
  fade=clamp(fade);c.globalAlpha=(1-fade)*(u.focus&&kind!==u.focus?.19:1);c.drawImage(pic,X,T,w,h);
  c.globalAlpha=fade;pic=sprite(kind,v,m+1,h*tr.scale*tr.dpr<115,damageOf(p));
 }
 if(p&&u.focus&&kind!==u.focus)c.globalAlpha*=.19;
 c.drawImage(pic,X,T,w,h);c.globalAlpha=1;
 u.hits.push({...o,X,T,w,pic})
 }
 if(!light&&S.light<65){
  let rn=rng(2835);
  c.save();c.globalCompositeOperation='screen';
  for(let i=0;i<73;i++){
   let x=i*1200/72,d=S.ground[i]/100,w=rn()*15+2;
   if(d<.13)continue;
   let g=c.createLinearGradient(x,Y-232,x,Y);
   g.addColorStop(0,'#fff5b500');g.addColorStop(.6,'#fff8c937');g.addColorStop(1,'#fff3ac1f');
   c.globalAlpha=clamp((65-S.light)*.045)*(.3+.65*d);
   poly(c,[[x-121,Y-232],[x-121+w*.25,Y-232],[x+w,Y],[x-w*.5,Y]],g)
  }
  c.restore()
 }
 let depth=soil(c,S,Y,detail);
 if(depth>5){
  c.save();cutout(c,Y,0);c.clip();
  for(const {x,dir,l,p} of u.logs){
   const t=p.since/p.duration;if(t<=0)continue;
   const r=rng(43+p.id);
   c.globalAlpha=clamp(6*(1-t))*.82;
   for(let i=0;i<110*t;i++){
    let a=x+dir*l*r(),b=profile(a)+dy+depth*.36*r()*r()*t;
    oval(c,a,b,1.1+r()*2,.45+r()*.9,i%3?'#372015':'#ca8751',r()-.5)
   }
  }
  c.restore()
 }
 u.pins=[];
 if(light){
 c.save();c.fillStyle='#102e4066';c.fillRect(0,0,1200,Y);
 for(let i=0;i<S.ground.length;i++){
 let x=i/72*1200,a=S.ground[i]/100,top=Y-46;
 for(let p of S.plants)if(abs(p.x*1200-x)<p.h*4.15)top=min(top,base(p.x*1200,p.z)-p.h*12);
 let g=c.createLinearGradient(0,0,0,Y);
 g.addColorStop(0,'#fff2a117');g.addColorStop(clamp(top/Y-.1),'#ffef968c');g.addColorStop(clamp(top/Y+.03),'rgba(255,235,104,'+(.015+.53*a)+')');g.addColorStop(1,'rgba(255,227,90,'+(.03+.79*a)+')');
 poly(c,[[x-90,0],[x-73.2,0],[x+8.4,Y],[x-8.4,Y]],g);
 c.fillStyle='hsl('+(47+146*(1-a))+' 85% '+(36+31*a)+'%)';c.fillRect(x-8.4,Y,16.9,7)
 }c.restore();
 let n=tr.w<600?3:7;
 for(let i=0;i<n;i++){
 let x=tr.left+tr.rw*(i+.5)/n,L=S.ground[Math.round(x*.06)];
 label(c,x,Y-27,(L<1?'<1':Math.round(L))+'%',L>45?'#ffec9c':'#164a59ed',L>45?'#332909':'#fff')
 }
 }
 if(u.marks&&!detail)drawPins(c,u,light);
 if(detail){
 let x=tr.left+tr.rw*.5;
 if(depth>26) label(c,x,Y+depth*.5,'土壌　'+S.soil.toFixed(1)+' cm','#3b2519dc');
 if(depth<155)label(c,x,Y+depth+40,'岩盤','#242727cd');
 if(depth>55)label(c,x,Y-27,'落ち葉・枯死体','#3b2519dc')
 }
}
// Markers follow the simulated individuals, including seedlings under taller trees.
function drawPins(c,u,light){
 const {scale,left,top,w,h}=u.tr;
 const r=(w<550?6:7.2)/scale;
 const placed=[];
 c.save();c.lineJoin='round';c.lineCap='round';
 for(let o of u.hits.filter(t=>['pine','oak'].includes(t.kind)).sort((a,b)=>b.h-a.h)){
  if(u.focus&&u.focus!==o.kind)continue;
  const pine=o.kind==='pine',x=o.x,y=o.T+o.h*(pine?.25:.32),X=(x-left)*scale;
  if(X<4||X>w-4)continue;
  let yy=y-max(r*1.8-o.h*.28,0);
  // Leave room for the year display and the light measurements.
  const safeTop=top+((X<(w<660?200:260)?(w<660?65:90):X>w-70?72:14)/scale);
  if(y<top-r||y>top+h/scale+r)continue;
  yy=max(yy,safeTop);
  if(light)yy=min(yy,330-r*4.8);
  let tries=0;
  while(placed.some(t=>Math.hypot(x-t.x,yy-t.y)<r*2.8)&&tries++<7)yy-=r*2.8;
  if(yy<top+r)continue;
  const tone=pine?'#de620e':'#00777d';
  if(abs(y-yy)>r*.8){
   curve(c,x,yy,x,y,x,y,3/scale,'#ffffffdb');curve(c,x,yy,x,y,x,y,1.45/scale,tone)
  }
  c.save();c.translate(x,yy);c.shadowColor='#0e211a85';c.shadowBlur=3;
  c.beginPath();
  if(pine){c.moveTo(0,-r*1.21);c.lineTo(-r*1.1,r*.84);c.lineTo(r*1.1,r*.84);c.closePath()}
  else c.arc(0,0,r,0,2*PI);
  c.fillStyle=tone;c.fill();c.shadowBlur=0;c.strokeStyle='white';c.lineWidth=2.1/scale;c.stroke();
  if(pine&&damageOf(o.p)>0){
    // Keep the tracked pine visible where another crown has grown in front.
    const bottom=-r*1.65;
    for(const [col,width] of [['white',5],['#a63f0a',2.2]]){
     c.strokeStyle=col;c.lineWidth=width/scale;
     c.beginPath();c.moveTo(0,bottom-r*2.1);c.lineTo(0,bottom);
     c.moveTo(-r*.8,bottom-r*.85);c.lineTo(0,bottom);c.lineTo(r*.8,bottom-r*.85);c.stroke()
    }
  }
  if(!pine&&year-o.p.age>350)oval(c,0,0,r*.51,r*.51,'white');
  c.restore();
  placed.push({x,y:yy,o})
 }
 u.pins=placed;c.restore()
}
