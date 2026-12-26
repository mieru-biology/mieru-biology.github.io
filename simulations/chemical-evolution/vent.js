(()=>{
function draw(c,t,o,seed){
 const R=random(seed),f=(a,b)=>smooth(a,b,t);
 let g=c.createLinearGradient(0,0,0,510);
 g.addColorStop(0,'#247896');g.addColorStop(1,'#082f49');c.fillStyle=g;c.fillRect(0,0,900,510);
 function label(s,x,y,z=24,color='#fff'){
  c.fillStyle=color;c.font='bold '+z+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y)
 }
 function rock(x,y,r,col){
  c.beginPath();for(let j=0;j<7;j++){let a=j*TAU/7,d=r*(.72+.36*R());c.lineTo(x+d*cos(a),y+d*sin(a))}c.closePath();
  let g=c.createLinearGradient(x-r,y-r,x+r*.6,y+r);g.addColorStop(0,col);g.addColorStop(1,'#09263b');c.fillStyle=g;c.fill();c.lineWidth=1;c.strokeStyle='#b7e8ef33';c.stroke()
 }
 for(let i=0;i<105;i++){
   let x=R()*410,y=(R()*510+510-t*6%510)%510;circle(c,x,y,R()*2.2+1,'#c9f9ff50')
 }
 for(let j=0;j<3;j++){
   let x=[86,209,324][j],y=[290,196,339][j];
   for(let i=0;i<94;i++){
     let q=(R()+t*.17)%1;
     circle(c,x+(25+q*76)*sin(i*11+t*.8+q*2),y-260*q,4+q*27,'rgba(213,249,255,'+(.08*(1-q))+')')
   }
   for(let k=0;k<(527-y)/14;k++)for(let i=-1;i<=1;i++)rock(x+i*(20+k*1.7)+R()*15,y+k*14,23+k,'#839695');
   for(let k=0;k<14;k++)rock(x-30+R()*60,y-10+R()*13,10,'#e9bf74')
 }
 for(let j=0;j<31;j++)rock(R()*420,478+R()*45,38+R()*30,'#6c93a0');
 label('海底の熱水環境',197,43,26);
 c.strokeStyle='#c1ffff';c.lineWidth=2;c.beginPath();c.arc(210,188,47,0,TAU);c.stroke();c.beginPath();c.moveTo(257,188);c.lineTo(400,135);c.stroke();
 c.fillStyle='#e6f7f9';c.beginPath();c.roundRect(383,24,492,462,22);c.fill();
 const ink='#174358';
 label('鉱物の表面を拡大',625,60,25,ink);
 function atom(a,x,y,r=14){
   let g=c.createRadialGradient(x-5,y-6,1,x,y,r);
   g.addColorStop(0,'#fff');g.addColorStop(.44,({O:'#ff8077',C:'#64727e',H:'#fff'})[a]);
   g.addColorStop(1,({O:'#bc342d',C:'#182e3a',H:'#acc7d9'})[a]);
   circle(c,x,y,r,g);c.strokeStyle='#173e4e55';c.lineWidth=1;c.stroke()
 }
 function gas(x,y,a,type){
   c.save();c.translate(x,y);c.rotate(a);
   if(type){atom('H',-9,0,11);atom('H',9,0,11)}
   else{atom('O',-24,0);atom('O',24,0);atom('C',0,0,15)}
   c.restore()
 }
 gas(507,116,-.24,false);if(o.hydrogen)gas(753,116,.2,true);
 label('二酸化炭素',507,163,22,ink);label(o.hydrogen?'水素':'水素なし',753,163,22,ink);
 if(o.mineral)for(let i=0;i<10;i++)for(let j=0;j<2;j++)rock(424+i*45,380+j*31,31,'#879a99');
 let works=o.hydrogen&&o.mineral;
 if(!o.mineral)label('鉱物なし',625,396,22,ink)
 let q=f(6,13),z=works?f(15,20):0;
 for(let j=0;j<(o.hydrogen?4:2);j++){
   let x=450+j*119+12*cos(t+j),y=232+12*sin(t+j);
   if(o.mineral){y=mix(y,324,q);x=mix(x,[480,666,572,760][j],q)}
   c.save();c.globalAlpha=1-z;gas(x,y,(1-q)*t*.57+j,j>1);c.restore()
 }
 if(z>0){
   c.save();c.globalAlpha=z;let y=285-54*f(17,23);
   atom('H',585,y,11);atom('C',605,y,16);atom('O',624,y-17);atom('O',624,y+17);label('−',648,y+9,23,ink);
   label('ギ酸イオン（HCOO⁻）',622,y+57,22,ink);c.restore()
 }
 if(o.mineral)label('鉄を含む鉱物',625,395,23);
 c.fillStyle='#e6f7f9';c.fillRect(390,439,480,31);
 label(!works?'選択した条件では反応を省略':t<21?'熱水環境を模した実験':'ほかに酢酸やピルビン酸など',628,459,21,ink)
}
window.lessons.vent={draw}
})();
