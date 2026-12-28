'use strict';
(()=>{
function draw(c,t,o,seed){
 const R=random(seed),f=(a,b)=>smooth(a,b,t),ink='#114356';
 const works=o.hydrogen&&o.mineral;
 const font=n=>{c.font='bold '+n+'px "Hiragino Sans","Noto Sans CJK JP",sans-serif'};
 function label(s,x,y,z=24,color='#fff'){
   c.fillStyle=color;font(z);c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y)
 }
 function grad(x,y,X,Y,...cols){
   let g=c.createLinearGradient(x,y,X,Y);
   cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g
 }
 function rock(x,y,r,col,ratio=.72){
   const pts=[];
   for(let j=0;j<7;j++){
     let a=j*TAU/7,d=r*(.74+.36*R());
     pts.push([x+d*cos(a),y+d*sin(a)*ratio])
   }
   c.beginPath();for(let p of pts)c.lineTo(...p);c.closePath();
   c.fillStyle=grad(x-r*.6,y-r*ratio,x+r*.45,y+r*ratio,col,'#344f59','#091e32');
   c.fill();c.strokeStyle='#deffff20';c.lineWidth=1;c.stroke();
   c.beginPath();c.moveTo(...pts[3]);c.lineTo(...pts[4]);c.lineTo(...pts[5]);c.lineTo(x-.14*r,y+.07*r);c.closePath();
   c.fillStyle='#efffff22';c.fill()
 }
 // Imagined carbonate chimneys and a rising, eddying plume. What appears
 // at right represents an analogue experiment, not direct seafloor evidence.
 c.fillStyle=grad(0,0,180,510,'#0b324a','#155269','#096279','#09253a');c.fillRect(0,0,900,510);
 for(let i=0;i<165;i++){
   let x=R()*360,y=(R()*510+510-t*5%510)%510;
   circle(c,x+5*sin(i+t),y,R()*1.9+.5,'#d1ffff56')
 }
 for(let j=0;j<3;j++){
   const x=[55,261,157][j],y=[294,257,164][j];
   for(let i=0;i<110;i++){
     const q=(R()+t*.146)%1,u=x+q*(38+26*sin(t*.8+q*7))+(10+q*46)*sin(i*11+q*4+t);
     const v=y-244*q,r=6+q*40;
     const mist=c.createRadialGradient(u,v,0,u,v,r);
     mist.addColorStop(0,'rgba(194,245,255,'+(.22*(1-q))+')');mist.addColorStop(1,'#c2f5ff00');
     circle(c,u,v,r,mist)
   }
   for(let k=0;k<(540-y)/12;k++){
     const w=14+1.96*k+5*sin(k*.64)+R()*5;
     const cx=x+7*sin(k*.42)+k*(j-1)*.36;
     for(let i=-1;i<=1;i++)rock(cx+w*i+R()*13-6,y+k*12+R()*9,13+w*.55+R()*9,i<0?'#bbe4de':'#7d9b9c',.68+R()*.45);
     for(let i=0;i<8;i++)rock(cx+w*(R()-.5)*2.9,y+k*12-2+R()*15,5+R()*11,i%2?'#bbd3c1':'#73959b',.64+R()*.5)
   }
   for(let k=0;k<16;k++)rock(x-27+R()*54,y-18+R()*11,7+R()*8,'#f0e4b1');
   for(let i=0;i<9;i++)rock(x-48+R()*12,y+45+i*11,15+i,'#a3bfb4',1.1);
   for(let i=0;i<6;i++)rock(x+42+R()*10,y+76+i*12,14+i*1.5,'#88aaa0',1.2)
 }
 for(let i=0;i<56;i++)rock(R()*352,468+R()*70,20+R()*47,'#7d9a99');
 c.strokeStyle='#c1ffff';c.lineWidth=2.3;c.beginPath();c.arc(157,159,50,0,TAU);c.stroke();
 c.beginPath();c.moveTo(206,148);c.lineTo(313,104);c.stroke();
 label('海底の熱水環境',154,47,29);label('想像図',154,85,21,'#bde5ed');

 c.save();c.beginPath();c.roundRect(305,19,576,472,23);c.clip();
 c.fillStyle=grad(0,19,0,490,'#ffffff','#d6f3f6','#bfe6ed');c.fillRect(305,19,576,472);
 const q=o.mineral?f(7.5,12.5):0;
 const transition=works?f(15,18.4):0,release=works?f(18.4,22.5):0;
 const x=450+41*transition+sin(t*1.3)*5,y=226+39*q-12*release+2.5*cos(t*1.9);
 const hx=603+6*cos(t*.81),ox=763+7*sin(t*1.1);
 const reactants=works?1-f(15.15,16.36):1,products=works?f(17.05,18.4):0;

 // Formula typesetting uses ordinary digits for reliable subscripts on mobile.
 function equation(){
   const parts=['C','O2',' + H2 + OH⁻ ','→',' H','C','OO⁻ + H2O'];
   const width=ch=>{font(ch==='2'?21:31);return c.measureText(ch).width};
   let u=593-[...parts.join('')].reduce((v,k)=>v+width(k),0)/2;
   for(let part of parts)for(let ch of part){
     let w=width(ch);
     if(part==='C'){
       c.save();c.globalAlpha=1-reactants-products;
       c.strokeStyle='#ec9f12';c.lineWidth=3;c.beginPath();c.ellipse(u+w/2,102,12,18,0,0,TAU);c.stroke();c.restore()
     }
     label(ch,u+w/2,ch==='2'?111:102,ch==='2'?21:31,part==='C'?'#aa5d00':ink);u+=w
   }
 }
 label(works?'アルカリ性水溶液での総反応':'熱水環境を模した実験',593,53,27,ink);
 if(works)equation();
 else label([!o.hydrogen?'水素なし':'',!o.mineral?'鉱物なし':''].filter(Boolean).join(' ・ '),593,103,28,'#83531d');
 c.fillStyle='#2d809733';c.fillRect(334,134,518,2);
 if(o.mineral){
   c.fillStyle='#19344b';c.fillRect(305,357,576,69);
   for(let k=0;k<3;k++)for(let i=0;i<13;i++)rock(305+i*49+R()*16,364+k*30+R()*8,36,'#95acb0');
   c.fillStyle='#0e263cd6';c.fillRect(305,365,576,52);
   label('鉄を含む鉱物（触媒）',593,390,26)
 }else label('鉱物なし',593,390,26,ink);
 c.fillStyle='#f2fcff';c.fillRect(305,425,576,69);
 label(!works?'この条件では反応の表示を省略':t>=22.5?'実験では酢酸やピルビン酸も検出':'金色の輪で炭素原子を追おう',593,457,25,ink);
 function atom(a,u,v){
   const r={C:24,O:21,H:15}[a];
   const g=c.createRadialGradient(u-.36*r,v-.44*r,0,u-.16*r,v-.2*r,r*1.25);
   const cols={C:['#8b9cae','#42536a','#1c2d40'],O:['#ffb9a8','#f3594b','#ac2828'],H:['#ffffff','#f5fcff','#9bbdcb']}[a];
   g.addColorStop(0,'white');g.addColorStop(.24,cols[0]);g.addColorStop(.6,cols[1]);g.addColorStop(1,cols[2]);
   circle(c,u,v+2,r,'#0e385925');circle(c,u,v,r,g);c.strokeStyle=cols[2];c.lineWidth=1.2;c.stroke();
   label(a,u,v+1,a==='H'?18:23,a==='H'?ink:'white')
 }
 function bond(x1,y1,x2,y2,w=6){
   c.strokeStyle='#476470';c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()
 }
 // The non-carbon atoms are shown only before and after the net reaction.
 // No atom-by-atom mechanism or source of the product hydrogen is implied.
 if(reactants>0){
   c.save();c.globalAlpha=reactants;
   label('二酸化炭素',449,166,24,ink);
   if(o.hydrogen)label('水素',602,166,24,ink);
   label('水酸化物イオン',768,166,23,ink);
   const a=.23*sin(t*.86);
   for(let h of [-1,1])bond(x-51*cos(a),y-51*sin(a)+h*5,x+51*cos(a),y+51*sin(a)+h*5,3);
   for(let h of [-1,1])atom('O',x+h*51*cos(a),y+h*51*sin(a))
   if(o.hydrogen){
     let angle=t*.95;
     for(let h of [-1,1])atom('H',hx+h*14*cos(angle),y+h*14*sin(angle))
   }
   bond(ox-12,y,ox+21,y+12*sin(t),5);atom('O',ox-12,y);atom('H',ox+21,y+12*sin(t));label('−',ox+38,y-29,28,ink);
   c.restore()
 }
 if(products>0){
   c.save();c.globalAlpha=products;
   label('ギ酸イオン',491,166,25,ink);label('水',723,166,25,ink);
   bond(x-44,y,x,y);
   for(let h of [-1,1]){
     bond(x,y,x+25,y+h*43.3);
     atom('O',x+25,y+h*43.3)
   }
   atom('H',x-44,y);label('−',x+64,y-39,30,ink);
   const wx=724+6*sin(t*1.3);
   for(let h of [-1,1]){bond(wx,y,wx+h*30,y+23);atom('H',wx+h*30,y+23)}
   atom('O',wx,y);c.restore()
 }
 c.save();c.globalAlpha=reactants+products;atom('C',x,y);c.strokeStyle='#f4ac1a';c.lineWidth=4;c.beginPath();c.arc(x,y,27,0,TAU);c.stroke();c.restore();
 if(works&&t>15.25&&t<18.3){
   c.save();c.globalAlpha=f(15.25,16.3)*(1-f(17.1,18.3));
   label('ギ酸イオンの炭素は二酸化炭素に由来',593,211,26,ink);
   label('途中の反応は省略',593,264,23,'#486972');c.restore()
 }
 c.restore()
}
window.lessons.vent={draw}
})();
