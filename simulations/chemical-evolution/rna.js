'use strict';
(function(){
  const {sin,cos,PI,min,max}=Math;
  const ramp=(a,b,t)=>{const u=min(1,max(0,(t-a)/(b-a)));return u*u*(3-2*u)};
  const lerp=(a,b,t)=>a+(b-a)*t;
  const match={A:'U',U:'A',C:'G',G:'C'};
  const colors={
    A:['#8ce8ae','#31b984','#117750','#064429'],
    U:['#ffa39f','#eb6064','#b5344f','#6d1530'],
    G:['#ffe692','#ffbc38','#d6850d','#633706'],
    C:['#97d8ff','#439ee8','#2167a9','#093b6f']
  };
  function dot(c,x,y,r,color){
    c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=color;c.fill()
  }
  function line(c,x,y,a,b,color,width=4){
    c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  function tag(c,x,y,text,size=26,col='#194959',alpha=1){
    if(alpha<=0)return;
    c.save();c.globalAlpha*=alpha;c.textAlign='center';c.textBaseline='middle';
    c.fillStyle=col;
    c.font='bold '+size+'px -apple-system,BlinkMacSystemFont,"Hiragino Sans","Noto Sans CJK JP",sans-serif';
    c.fillText(text,x,y);c.restore()
  }
  function pearl(c,x,y,r,light,mid,dark){
    let g=c.createRadialGradient(x-r*.35,y-r*.38,.05*r,x,y,r);
    g.addColorStop(0,light);g.addColorStop(.52,mid);g.addColorStop(1,dark);
    dot(c,x,y+r*.17,r,'#104c6325');dot(c,x,y,r,g)
  }
  function water(c,t,s){
    let g=c.createRadialGradient(450,240,20,440,255,565);
    g.addColorStop(0,'#f8ffff');g.addColorStop(.7,'#e1f7fb');g.addColorStop(1,'#c4e9f4');
    c.fillStyle=g;c.fillRect(0,0,900,510);
    for(let i=1;i<=260;i++){
      let x=450+459*sin(i*41+s+cos(i*57))+sin(t*1.6+i*7)*5;
      let y=255+269*cos(i*15+s+cos(i*65))+cos(t*1.3+i*13)*6;
      let r=1+4*(i%7===0)+1.4*cos(i*34)**2;
      dot(c,x,y,r,i%2?'#ffffffa1':'#58b3cb26')
    }
  }
  function nucleotide(c,key,dir){
    // Local origin at the sugar. The base faces the other strand.
    const [light,mid,dark,ink]=colors[key],y=dir*65;
    line(c,-52*dir,-5*dir,0,0,'#4c8596',7);
    line(c,0,0,0,y,'#47758c',8);
    line(c,0,0,0,y,'#87b5c2',3);
    pearl(c,-52*dir,-5*dir,12,'#fff','#eedcac','#b18a47');
    let g=c.createLinearGradient(0,-22,0,22);g.addColorStop(0,'#fff');g.addColorStop(1,'#a4d8e3');
    c.beginPath();
    for(let j=0;j<5;j++){
      let a=2*PI*j/5;
      c.lineTo(22*sin(a),22*cos(a)*dir)
    }
    c.closePath();c.fillStyle=g;c.fill();c.lineWidth=3.5;c.strokeStyle='#407384';c.stroke();
    const fill=c.createLinearGradient(0,y-30,0,y+30);
    fill.addColorStop(0,light);fill.addColorStop(.44,mid);fill.addColorStop(1,dark);
    c.beginPath();c.roundRect(-35,y-26,70,60,18);c.fillStyle='#16445620';c.fill();
    c.beginPath();c.roundRect(-35,y-30,70,60,18);c.fillStyle=fill;c.fill();
    c.strokeStyle=dark;c.lineWidth=2.5;c.stroke();
    c.beginPath();c.roundRect(-31,y-26,62,52,15);
    c.strokeStyle='#ffffff46';c.lineWidth=2;c.stroke();
    tag(c,0,y+1,key,38,ink,.3);
    tag(c,0,y-1,key,38,key==='G'?ink:'#fff')
  }
  function chain(c,t,s,seq,dir,mode){
    // Incoming strand always extends 5′ to 3′, so the lower row grows right to left.
    let first=mode==='first',second=mode==='second';
    let leave=first?ramp(15.12,17.25,t):0;
    let alpha=first?1-ramp(15.8,17.24,t):second?ramp(7.2,7.84,t):ramp(16.5,17.4,t);
    if(alpha<=0)return;
    const y=first?lerp(213,142,ramp(5.2,7.45,t))-leave*252:second?368:142;
    c.save();c.globalAlpha*=alpha;
    let progress=[];
    for(let j=0;j<6;j++){
      const i=dir===1?j:5-j;
      const start=(first?.48:second?7.65:16.98)+j*(first?.66:second?.86:.735);
      const u=ramp(start,start+(first?1.64:1.35),t),free=1-u;
      const x=190+i*104,b=i*42+s*3+dir;
      let dy=first?95*sin(b)+35*sin(1.2*t+b):dir*(35+10*cos(b+1.4*t));
      if(!first)dy=-dy;
      let angle=(.6*sin(b+1.7*t)+.16*sin(t*4+b))*free;
      progress[i]=u;
      if(j){
        let q=ramp(.87,1,u);
        if(q>0)line(c,x-86*dir,y-1,x+(-86+34*q)*dir,y-5*q,'#4c8596',7);
      }
      c.save();
      c.translate(x+(26*cos(.95*t+b)+6*sin(t*4+b))*free,y+dy*free);
      c.rotate(angle);nucleotide(c,seq[i],dir);c.restore()
    }
    tag(c,78,y,dir===1?'5′':'3′',34,'#184854',progress[0]);
    tag(c,822,y,dir===1?'3′':'5′',34,'#184854',progress[5]);
    c.restore();
    return progress
  }
  function copy(c,t,s,seq){
    const rev=seq.map(v=>match[v]);
    const lower=chain(c,t,s,rev,-1,'second');
    chain(c,t,s,seq,1,'first');
    const upper=chain(c,t,s,seq,1,'copy');
    let p=t<15.8?lower:upper;
    if(p){
      c.save();c.setLineDash([4,6]);
      for(let i=0;i<6;i++){
        let x=190+i*104,n='GC'.includes(seq[i])?3:2;
        c.save();c.globalAlpha*=ramp(.94,1,p[i])*(t<15.8?1-ramp(15,15.31,t):1);
        for(let k=0;k<n;k++){
          let dx=(k-(n-1)/2)*14;
          line(c,x+dx,242,x+dx,268,'#4e727e',3.5)
        }
        c.restore()
      }
      c.restore()
    }
    if(t<7.5){
      tag(c,450,54,t<5.25?'ヌクレオチドがつながる':'１本の RNA 鎖',29);
      if(t>5.32){
        let a=ramp(5.32,5.88,t)*(1-ramp(6.62,7.42,t));
        tag(c,450,418,'糖とリン酸が交互に並び、鎖の骨格になる',25,'#245464',a)
      }
    }else{
      tag(c,450,43,t<15.7?'鋳型の RNA':'元と同じ配列の RNA',29,'#184854',t<15.7?1-ramp(14.94,15.5,t):ramp(17,17.8,t));
      tag(c,450,466,t<15.62?'相補鎖':'相補鎖を新しい鋳型にする',27,'#185f69',t<15.62?1-ramp(15.1,15.62,t):ramp(15.62,16.02,t));
      if((t>9.12&&t<15.1)||(t>21.93&&t<22.5)){
        line(c,739,255,753,255,'#618696',2.5);
        tag(c,814,255,'水素結合',23,'#356071')
      }
    }
  }
  // A separate, longer catalytic RNA. This diagram illustrates ligation,
  // not a claim that the selected six-base strand catalyzes its own replication.
  const enzyme=[[198,265],[176,285],[153,303],[129,289],[104,302],[101,331],[124,349],[150,335],[179,323],[205,309],[229,292],[253,309],[272,331],[258,357],[231,369],[226,397],[250,413],[279,405],[293,382],[303,352],[319,324],[301,296],[315,269],[345,263],[375,267],[405,270],[435,278],[465,278],[495,270],[525,267],[555,263],[585,269],[599,296],[581,324],[597,352],[607,382],[621,405],[650,413],[674,397],[669,369],[642,357],[628,331],[647,309],[671,292],[695,309],[721,323],[750,335],[776,349],[799,331],[796,302],[771,289],[747,303],[724,285],[702,265]];
  function catalyst(c,t,o,s){
    const on=o.catalyst!==false;
    const fold=ramp(22.63,25.6,t),join=on?ramp(25.1,27.58,t):0,release=on?ramp(28.3,29.78,t):0;
    if(on){
      const points=enzyme.map(([x,y],i)=>[
        lerp(46+808*i/(enzyme.length-1),x,fold)+sin(3*t+i*.32)*2.2,
        lerp(344+24*sin(.44*i+t*2),y,fold)+cos(4*t+i*.62)*1.9
      ]);
      for(let i=1;i<points.length;i++)line(c,...points[i-1],...points[i],'#257978',7);
      for(let i=0;i<points.length;i++){
        let [x,y]=points[i];pearl(c,x,y,11,'#d5fffa','#45c4b4','#147270')
      }
    }
    let ends=[];
    for(let d of [-1,1]){
      const cx=450+d*(23+103*(1-join)+11*sin(2*t+s+d)*(1-join));
      const y=lerp(149+16*cos(2.4*t+d+s),213,join)-release*65;
      const a=(1-join)*(.28*sin(1.3*t+d+s))+.035*sin(t*4);
      c.save();c.translate(cx,y);c.rotate(a);
      line(c,0,0,d*138,0,'#665393',10);
      for(let k=0;k<4;k++)pearl(c,k*d*46,0,18,'#fff4ff','#bba1ef','#7355ae');
      c.restore();ends.push([cx,y])
    }
    if(t>=27.5&&on){
      line(c,ends[0][0]+16,ends[0][1],ends[1][0]-16,ends[1][1],'#805598',10);
      const shine=1-ramp(27.56,28.36,t);
      c.save();c.globalAlpha*=shine;c.beginPath();c.arc(450,213,11+46*(1-shine),0,2*PI);c.strokeStyle='#eb9e1e';c.lineWidth=5;c.stroke();c.restore()
    }
    tag(c,450,42,'別の RNA の例  ·  反応を助けるリボザイム',26);
    tag(c,450,93,on&&t>=27.58?'つながった RNA':'２本の RNA 断片',25,'#684695');
    tag(c,450,464,on?(t<25.6?'長い RNA が折りたたまれる':'リボザイムが断片の連結を助ける'):'リボザイムなしでは、連結しにくい',25,'#136561')
  }
  window.lessons.rna={draw(c,t,o,seed){
    const seq=/^[AUGC]{6}$/.test(o.seq)?[...o.seq]:[...'AUGCAG'];
    c.save();c.lineJoin='round';c.lineCap='round';
    const s=((seed||0)%9999)*.371;
    water(c,t,s);
    if(t<22.5){c.globalAlpha*=1-ramp(22.36,22.5,t)*.6;copy(c,t,s,seq)}
    else {c.globalAlpha*=.7+.3*ramp(22.5,22.66,t);catalyst(c,t,o,s)}
    c.restore()
  }};
})();
