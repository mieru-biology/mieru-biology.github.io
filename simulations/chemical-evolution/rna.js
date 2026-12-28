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
  const step=104, xOf=i=>190+step*i;
  const top=133,bottom=377,ink='#184853',teal='#007970',bond='#386b7f';
  function ribose(c,x,y,dir){
    let g=c.createLinearGradient(x,y-24,x,y+24);
    g.addColorStop(0,'#fff');g.addColorStop(1,'#8fd2df');
    c.beginPath();
    for(let j=0;j<5;j++){
      let a=2*PI*j/5;
      c.lineTo(x+24*sin(a),y+24*cos(a)*dir)
    }
    c.closePath();c.fillStyle=g;c.fill();c.lineWidth=3.6;c.strokeStyle=bond;c.stroke();
  }
  function phosphate(c,x,y){
    pearl(c,x,y,14,'#fff9d5','#ffce6b','#b07c22')
  }
  function tile(c,x,y,key){
    const [light,mid,dark,fg]=colors[key];
    const g=c.createLinearGradient(x,y-32,x,y+32);
    g.addColorStop(0,light);g.addColorStop(.44,mid);g.addColorStop(1,dark);
    c.beginPath();c.roundRect(x-37,y-28,74,64,17);c.fillStyle='#16445626';c.fill();
    c.beginPath();c.roundRect(x-37,y-32,74,64,17);c.fillStyle=g;c.fill();
    c.strokeStyle=dark;c.lineWidth=2.5;c.stroke();
    c.beginPath();c.roundRect(x-33,y-28,66,56,14);
    c.strokeStyle='#ffffff50';c.lineWidth=2;c.stroke();
    tag(c,x,y+2,key,42,fg,.6);
    tag(c,x,y,key,42,key==='G'?fg:'#fff')
  }
  function nucleotide(c,key,dir){
    // The lower strand is rotated 180 degrees; only the letter stays upright.
    // Sugar vertices from the base around to the phosphate: 1′, 2′, 3′, 4′.
    line(c,-52*dir,-8*dir,-32*dir,-19*dir,bond,7);
    line(c,-32*dir,-19*dir,-14*dir,-19*dir,bond,7);
    line(c,0,20*dir,0,46*dir,bond,8);
    phosphate(c,-52*dir,-8*dir);
    ribose(c,0,0,dir);
    tile(c,0,67*dir,key)
  }
  function bridge(c,x,y,dir,join,flare){
    if(join<=0)return;
    // From the previous sugar's 3′ corner to this unit's 5′ phosphate.
    const a=x-90*dir,b=y-19*dir,end=x-52*dir;
    line(c,a,b,lerp(a,end,join),lerp(b,y-8*dir,join),flare>.15?teal:bond,8);
    if(flare>0){
      c.save();c.globalAlpha*=flare;
      c.beginPath();c.ellipse(x-72*dir,y-13*dir,31,24,.25,0,2*PI);
      c.strokeStyle=teal;c.lineWidth=4;c.stroke();c.restore()
    }
  }
  function pairs(c,i,key,alpha){
    if(alpha<=0)return;
    c.save();c.globalAlpha*=alpha;
    const n='GC'.includes(key)?3:2;
    c.setLineDash([4,8]);
    for(let k=0;k<n;k++){
      const x=xOf(i)+(k-(n-1)/2)*14;
      line(c,x,235,x,275,'#47637b',4.5)
    }
    c.restore()
  }
  function ends(c,y,d,complete=1){
    tag(c,73,y,d===1?'5′':'3′',38,ink,d===1?1:complete);
    tag(c,827,y,d===1?'3′':'5′',38,ink,d===1?complete:1)
  }
  function direction(c,x,y,end,d){
    if((end-x)*d<25)return;
    line(c,x,y,end,y,teal,5);
    line(c,end-14*d,y-8,end,y,teal,5);
    line(c,end-14*d,y+8,end,y,teal,5)
  }
  function key(c,seq){
    const y=446;
    phosphate(c,150,y);tag(c,217,y,'リン酸',30);
    ribose(c,343,y,1);tag(c,495,y,'糖（リボース）',30);
    c.save();c.translate(655,y);c.scale(.74,.74);tile(c,0,0,seq[0]);c.restore();
    tag(c,735,y,'塩基',30)
  }
  function formation(c,t,s,seq){
    const y=lerp(207,top,ramp(5.5,7.5,t));
    tag(c,450,44,t<5.35?'ヌクレオチドがつながる':'１本の RNA 鎖',32);
    for(let i=0;i<6;i++){
      const b=i*42+s*3,arrival=.91+i*.83;
      const u=ramp(arrival-1.08,arrival,t),free=1-u,x=xOf(i);
      const dx=free*((i%2?20:0)+6*cos(2*t+b)+3*sin(t*4+b));
      const dy=free*((i%2?1:-1)*71+14*sin(1.7*t+b));
      const join=ramp(arrival,arrival+.22,t);
      if(i)bridge(c,x,y,1,join,join*(1-ramp(arrival+.28,arrival+.67,t)));
      c.save();
      c.translate(x+dx,y+dy);c.rotate(.17*free*sin(1.6*t+b));
      nucleotide(c,seq[i],1);c.restore()
    }
    c.save();c.globalAlpha*=ramp(.94,1.24,t);ends(c,y,1,ramp(5.25,5.55,t));c.restore();
    key(c,seq)
  }
  function strand(c,seq,y,d){
    for(let j=0;j<6;j++){
      const i=d===1?j:5-j,x=xOf(i);
      if(j)bridge(c,x,y,d,1,0);
      c.save();c.translate(x,y);nucleotide(c,seq[i],d);c.restore()
    }
    ends(c,y,d)
  }
  function extension(c,t,s,seq,d){
    // Both copying passes begin with a short primer. Pairing and covalent
    // incorporation have separate time windows, including when scrubbing.
    const y=d===1?top:bottom,start=d===1?16.66:7.5,period=d===1?1.04:1.17;
    const i0=d===1?0:5,approach=ramp(start,start+.88,t);
    const origin=xOf(i0),arrival=start+.88;
    if(t<start)return;
    c.save();c.globalAlpha*=ramp(start,start+.4,t);
    c.translate(0,-d*(1-approach)*49);
    bridge(c,origin+d*step,y,d,1,0);
    for(let i of [i0,i0+d]){
      c.save();c.translate(xOf(i),y);
      nucleotide(c,seq[i],d);c.restore()
    }
    ends(c,y,d,ramp(arrival+4*period-.14,arrival+4*period+.02,t));
    c.restore();
    for(let i of [i0,i0+d])pairs(c,i,seq[i],ramp(.92,1,approach));
    let tip=origin+d*step;
    for(let j=2;j<6;j++){
      const i=i0+j*d,x=xOf(i),a=(t-arrival)/period-(j-2);
      if(a<=0)continue;
      const free=1-ramp(0,.46,a),paired=ramp(.44,.57,a),join=ramp(.72,.87,a);
      pairs(c,i,seq[i],paired);
      bridge(c,x,y,d,join,join*(1-ramp(.95,1.25,a)));
      c.save();c.globalAlpha*=ramp(0,.26,a);
      c.translate(x+free*d*(20+7*sin(t*4+i+s)),y-free*d*(41+5*cos(t*5+i+s)));
      c.rotate(free*.20*sin(t*2+s+i));nucleotide(c,seq[i],d);c.restore();
      tip+=step*d*join
    }
    direction(c,origin,y-d*54,lerp(origin,tip,approach),d)
  }
  function bondLabels(c,d,alpha){
    if(alpha<=0)return;
    c.save();c.globalAlpha*=alpha;
    tag(c,830,255,'水素結合',28);
    line(c,740,255,760,255,bond,2.5);
    // Use the stationary template for the backbone callout.
    const y=d===1?top:bottom;
    const x=d===1?224:264;
    tag(c,95,y-d*88,'共有結合',28);
    line(c,95,y-d*64,x,y-d*49,bond,2.5);
    line(c,x,y-d*49,x,y-d*19,bond,2.5);
    dot(c,x,y-d*15,5,teal)
    c.restore()
  }
  function copy(c,t,s,seq){
    if(t<7.5){formation(c,t,s,seq);return}
    const comp=seq.map(v=>match[v]);
    if(t<15){
      strand(c,seq,top,1);
      extension(c,t,s,comp,-1);
      tag(c,450,42,'鋳型の RNA',32);
      tag(c,450,469,t<8.52?'短い鎖（プライマー）':t<13.06?'相補鎖が伸びる':'相補鎖',31,teal);
      bondLabels(c,1,ramp(8.38,8.75,t))
    }else{
      strand(c,comp,bottom,-1);
      const leave=ramp(15.29,16.65,t);
      if(leave<1){
        for(let i=0;i<6;i++)pairs(c,i,seq[i],1-ramp(15,15.3,t));
        c.save();c.globalAlpha*=1-ramp(15.6,16.59,t);
        strand(c,seq,top-255*leave,1);c.restore()
      }
      tag(c,450,469,t<16.32?'２本の鎖が離れる':'相補鎖が新しい鋳型になる',31);
      extension(c,t,s,seq,1);
      tag(c,450,38,t<17.69?'短い鎖（プライマー）':t<21.69?'相補鎖を写す':'元と同じ配列の RNA',31,teal,ramp(16.48,16.79,t));
      bondLabels(c,-1,ramp(21.15,21.45,t))
    }
  }
  // A separate, longer catalytic RNA. This diagram illustrates ligation,
  // not a claim that the selected six-base strand catalyzes its own replication.
  const enzyme=[[198,265],[176,285],[153,303],[129,289],[104,302],[101,331],[124,349],[150,335],[179,323],[205,309],[229,292],[253,309],[272,331],[258,357],[231,369],[226,397],[250,413],[279,405],[293,382],[303,352],[319,324],[301,296],[315,269],[345,263],[375,267],[405,270],[435,278],[465,278],[495,270],[525,267],[555,263],[585,269],[599,296],[581,324],[597,352],[607,382],[621,405],[650,413],[674,397],[669,369],[642,357],[628,331],[647,309],[671,292],[695,309],[721,323],[750,335],[776,349],[799,331],[796,302],[771,289],[747,303],[724,285],[702,265]];
  function catalyst(c,t,o,s){
    const on=o.catalyst!==false;
    const fold=ramp(22.72,25.14,t);
    const dock=on?ramp(24.96,26.72,t):0;
    const link=on?ramp(27.1,27.46,t):0;
    const release=on?ramp(28.29,29.58,t):0;
    const bound=dock*(1-release);
    if(on){
      const points=enzyme.map(([x,y],i)=>[
        lerp(46+808*i/(enzyme.length-1),x,fold)+sin(3*t+i*.32)*2,
        lerp(339+31*sin(.44*i+t*2),y,fold)+cos(4*t+i*.62)*1.9
      ]);
      for(let i=1;i<points.length;i++)line(c,...points[i-1],...points[i],'#257978',7);
      // Temporary contacts hold the fragments in position for ligation.
      c.save();c.globalAlpha*=ramp(.83,1,bound);c.setLineDash([3,7]);
      for(let k=0;k<6;k++)line(c,335+46*k,229,...points[[23,24,26,27,29,30][k]],'#427880',4);
      c.restore();
      for(let [x,y] of points)pearl(c,x,y,11,'#d5fffa','#45c4b4','#147270')
    }
    const cy=lerp(163,210,dock)-release*47;
    for(let d of [-1,1]){
      const x=450+d*(23+103*(1-dock)+11*sin(2*t+s+d)*(1-dock));
      const y=cy+(1-dock)*8*cos(2.4*t+d+s);
      const a=.125*sin(1.3*t+d+s)*(1-dock);
      tag(c,x-d*44,y,d===-1?'3′':'5′',31,'#684695',1-ramp(.46,.78,dock));
      tag(c,x+d*186,y+d*138*sin(a),d===-1?'5′':'3′',31,'#684695');
      c.save();c.translate(x,y);c.rotate(a);
      line(c,0,0,d*138,0,'#665393',10);
      for(let k=0;k<4;k++)pearl(c,k*d*46,0,18,'#fff4ff','#bba1ef','#7355ae');
      c.restore()
    }
    if(link>0){
      line(c,442,cy,442+16*link,cy,'#665393',10);
      const shine=link*(1-ramp(27.6,28.3,t));
      c.save();c.globalAlpha*=shine;c.beginPath();c.arc(450,cy,14+34*(1-shine),0,2*PI);
      c.strokeStyle='#e99a16';c.lineWidth=5;c.stroke();c.restore()
    }
    tag(c,450,41,'別の例　触媒として働く RNA',31);
    tag(c,450,96,link===1?'つながった RNA':'２本の RNA 断片',29,'#684695');
    const message=!on?'リボザイムがないと、断片はつながりにくい':
      t<25.14?'特定の RNA が折りたたまれる':
      t<27.1?'２本の断片がリボザイムに結合する':
      t<28.43?'断片の端どうしに共有結合ができる':
      'つながった RNA がリボザイムから離れる';
    tag(c,450,465,message,30,'#136561')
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
