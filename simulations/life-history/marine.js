// Right-facing reconstructions. Time is in seconds, local body length ~200.
// External colours, soft parts and movement are illustrative.
(() => {
  'use strict';
  const {sin:S, cos:C, PI, sqrt, abs} = Math;
  const TAU=2*PI, ink='#152533aa', shine='#fff4d990';
  // Reuse fixed contours. Animated paths are drawn directly.
  const paths = new Map();
  function paintMarine(c, id, t=0){
    c.save(); c.lineCap=c.lineJoin='round';
    function fill(g,colors){colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k)); return g}
    const grad=(a,b,...colors)=>fill(c.createLinearGradient(0,a,0,b),colors);
    function radial(x,y,r,...colors){return fill(c.createRadialGradient(x,y,.1,x,y,r),colors)}
    function draw(p,f,s,w=.75){
      if(f){c.fillStyle=f;c.fill(p)}
      if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}
    }
    function P(str,f,s=ink,w){
      if(!paths.has(str))paths.set(str,new Path2D(str));
      draw(paths.get(str),f,s,w)
    }
    function E(x,y,a,b,f,s,w,r=0){
      const p=new Path2D();p.ellipse(x,y,a,b,r,0,TAU);draw(p,f,s,w)
    }
    function L(points,s,w=1){
      const p=new Path2D();p.moveTo(points[0],points[1]);
      for(let i=2;i<points.length;i+=2)p.lineTo(points[i],points[i+1]);
      draw(p,null,s,w)
    }
    function at(x,y,r=0,w=1,h=w){c.save();c.translate(x,y);c.rotate(r);c.scale(w,h)}
    const done=()=>c.restore();
    function eye(x,y,r,arthropod=false){
      E(x,y,r*1.24,r*1.18,grad(y-r,y+r,'#2d190f','#53362d','#e7ce94'),ink,.5);
      E(x,y,r,r,radial(x-r*.26,y-r*.56,r*1.32,arthropod?'#619d9f':'#f8dc95',arthropod?'#1e3c4a':'#bb7731','#071820'));
      if(!arthropod)E(x,y,.7*r,.7*r,'#08171d');
      E(x-.36*r,y-.43*r,.28*r,.22*r,'#fffdebbf');
    }
    function mottles(str,x,y,w,h,n,r,colors){
      c.save();c.clip(paths.get(str));
      for(let i=0;i<n;i++){
        const u=x+w*(.5+.5*S(i*348.62)),v=y+h*(.5+.5*S(25.035*i+32));
        const a=r*(.63+.37*C(i*33));
        E(u,v,a,a*.64,colors[i%colors.length],null,0,.57*S(i))
      }
      done()
    }
    // Three-quarter view: far fins rise across the back, near fins sweep down.
    function radiodont(op){
      const tail=-65, head=op?30:54, q=4.45*t;
      const shell=op?['#f0ddb0','#94b996','#477879','#273e4c']:['#ffdeb0','#ce6e42','#8a3f35','#433034'];
      const rim=op?'#346368':'#72382b';
      const wave=i=>S(q+i*.46);
      function flaps(side){
        const count=op?15:16;
        for(let i=0;i<count;i++){
          const u=i/(count-1),x=tail+4+u*(head-tail-13);
          const k=(op?.8:1)*(.38+.69*S(.15+u*2.54))*(i>count-4?.86:1);
          at(x,-2+side*k*5+2*wave(i),-.07+side*(.12-.15*wave(i)),k,side*k*(.79+.33*wave(i)+(side>0?.28:0)));
          P('M-4 -3 Q2 -7 8 -2 C11 7 5 22 -13 24 Q-8 17 -11 10Z',
            side>0?grad(-1,23,shell[1],shell[2],op?'#99c4ab':'#efaf73',rim):grad(0,23,rim,shell[2],shell[1]),ink,.7);
          P('M6 0 Q7 17 -10 23 M2 4 Q2 15 -9 20 M-2 5 Q-3 13 -8 17',null,'#fff0bf88',.66);
          if(op)for(let j=0;j<6;j++)L([-5+j*1.45,3,-9+j*1.3,14-j*.52],'#eeb393',.86);
          done()
        }
      }
      function arm(far){
        at(far?head+1:head-5,far?-4:4,far?-.18:.34+S(q*.57)*.15,far?1.08:1,far?.98:1);
        let x=0,y=0,ang=0;
        for(let i=0;i<14;i++){
          let k=1-i*.052,d=4.5-.153*i;
          ang+=(.009+i*.022)*(.85+.2*S(t*1.8-.1*i));
          at(x,y,ang,1,k);
          P('M0 1L-1 13 2 8 3 9 3 2Z',far?'#5b3234':'#daa364',ink,.75);
          E(1.8,0,d*.7,4.8,far?'#824037':grad(-4,4,'#fdd696','#bd5a31','#6a3024'),ink,.65);
          done();x+=C(ang)*d;y+=S(ang)*d
        }
        done()
      }
      at(tail,0,.14*wave(0));
      for(let j=0;j<3;j++){
        at(3-j*2,0,.37*j-.18,1-j*.12);
        P('M4 6 C-9 3 -28 -7 -34 -28 Q-8 -22 5 -5Z',grad(-26,6,shell[0],shell[2],shell[1]),ink);
        P('M-30 -24 Q-16 -9 -2 -5 M-25 -23 L-9 -13',null,shine,.75);
        done()
      }
      done();
      flaps(-1);
      if(!op)arm(true);
      for(let i=0;i<(op?5:1);i++){
        const x=head-11+(op?i*6.2:6),y=(op?-21-9*S(i*PI/4):-21);
        L([head-1,-5,x,y],rim,op?3.8:5.6);
        L([head-1,-5,x-1,y],shell[0],.8);
        eye(x,y,op?2.62:5,true)
      }
      at(-65,0,0,(head+65)/120,op?.9:1);
      const body='M-8 1 C0 -9 46 -17 97 -16 Q123 -17 126 -4 Q131 13 114 14 C80 22 11 13 -8 1Z';
      P(body,grad(-18,15,...shell),ink);
      mottles(body,0,-17,120,29,74,2.15,[rim+'bb',shell[0]+'99']);
      for(let i=0;i<13;i++){
        at(2+i*7.9,-3,0,1,.35+.7*S(.2+i*.113));
        P('M0 -12 Q-7 -4 1 11',null,ink,1.28);
        P('M1 -12 Q-5 -4 2 11',null,shine,.77);
        done()
      }
      P('M5 -6 Q52 -19 111 -15',null,shine,1.3);
      done(); flaps(1);
      at(head-10,-3);
      P('M-10 -12 C-2 -17 13 -14 17 -4 Q16 7 3 5 Q-5 2 -10 -12',grad(-13,5,...shell),ink);
      if(!op){
        P('M-3 -4Q4 -12 12 -4 L5 5Z',grad(-9,4,...shell),ink);
        L([-2,-3,10,-6],rim,6.3);eye(11,-6,5.6,true);
        E(2,17,8,4,'#401e19','#efc591',1.7);
        for(let j=0;j<12;j++)L([2+7*C(j*PI/6),17+4*S(j*PI/6),2+4*C(j*PI/6),17+2*S(j*PI/6)],'#d29760',.9)
      }
      done();
      if(op){
        at(head-1,5,.11+.11*S(t*1.96));
        const p='M0 0 C23 -1 35 13 59 5';
        P(p,null,ink,7);P(p,null,grad(-4,10,...shell),5.8);
        for(let i=0;i<13;i++)L([4+i*4,5*S(i*.17)-2,3+i*4,5*S(i*.17)+3],ink,.6);
        for(let sign of [-1,1]){
          at(57,6,sign*(.22+S(q)*.16),1,sign);
          P('M0 -1Q7 -2 14 0L11 2L10 0L7 3L5 1L4 3Z',shell[1]);done()
        }
        done()
      }else arm(false);
    }
    function pikaia(){
      const y=x=>S(t*5.28+x*.048)*(94-x)*.11;
      const w=x=>9*sqrt(Math.max(0,1-((x-5)/101)**2));
      const p=new Path2D();
      for(let x=-96;x<=86;x+=2)p.lineTo(x,y(x)-w(x));
      for(let x=86;x>=-96;x-=2)p.lineTo(x,y(x)+w(x));p.closePath();
      draw(p,grad(-15,16,'#5c7985cc','#eee9becc','#ba9266cc','#4e6981cc'),ink,.8);
      for(let x=-91;x<72;x+=4){
        L([x,y(x)-w(x)+1,x+4,y(x),x,y(x)+w(x)-1],'#514b4077',.9);
        L([x,y(x)-1,x+4,y(x+4)-1],'#fffbd2',1.3)
      }
      at(82,y(82));
      E(1,0,11,5,grad(-5,5,'#795746','#e4ceb1','#74533c'),ink);
      for(let i=0;i<7;i++)L([-i*3,4,-i*3-4,11+S(t*3+i*.5)],'#dabb9e',1.3);
      P('M7 0 Q13 4 18 12 M8 -1 Q16 0 19 7',null,'#ddc79f',1.8);done()
    }
    function trilobite(){
      const bronze=grad(-37,36,'#473d39','#d6a65a','#78512f','#d3954d','#523d2e','#261f20');
      for(let sign of [-1,1]){
        at(68,9,sign*(.15+.09*S(3*t)),1,sign);
        P('M-9 0Q22 -2 32 15',null,'#52321d',1.7);
        done()
      }
      for(let i=0;i<17;i++){
        const x=-78+i*8,d=3*S(t*9+i*.7);
        L([x,16,x-7+d,23+i*.43,x-11+d,24+i*.52+Math.min(0,C(t*9+i*.7)*3)],'#33221c',1.9);
      }
      E(-71,0,25,14,bronze,ink);
      for(let i=0;i<14;i++){
        const k=.48+.54*S(.22+i*.105);
        at(-83+9*i,0,0,1,k);
        P('M-11 -26Q5 -28 12 -11L12 8Q7 29 -20 29Q-6 14 -7 0Z',bronze,ink,1);
        P('M2 7Q4 20 -15 27 M3 -6Q4 -18 -7 -24',null,shine,1);
        E(3,-1,7.4,13,grad(-14,11,'#6d4a2f','#e7c58a','#8e562c','#42251e'),ink,.9);
        done()
      }
      P('M5 -33Q58 -40 75 -13Q88 12 58 25Q40 33 0 34Q42 3 5 -33Z',bronze,ink,1);
      P('M31 -17Q61 -24 69 -6Q74 13 32 14Q42 1 31 -17Z',grad(-17,14,'#d0a069','#90522c','#512c23'));
      for(let i=0;i<3;i++)L([40+7*i,-10,43+7*i,-1,42+7*i,7],ink,1);
      for(let sign of [-1,1])eye(53,sign*16,5.2,true);
      P('M7 -32 Q69 -37 76 -7 M5 32 Q40 28 50 25',null,shine,1.4)
    }
    function cephalopod(coil){
      const cream=grad(-23,22,'#774739','#ffefb8','#dfac71','#603827');
      if(coil){
        at(-28,0,-.22);
        E(0,0,69,68,radial(-10,-19,83,'#512923','#ab6840','#e4b36b','#5f392e'),ink,1.1);
        // Spiral shell whose growth ribs taper inwards.
        for(let i=159;i>=0;i--){
          const a=.58-i*.118,k=Math.exp(-Math.max(i-53,0)*.019);
          at(69*C(a)*k,68*S(a)*k,a,k);
          P('M-2 -4Q-8 0 -39 -5L-42 0Q-10 8 -2 4Z',grad(-4,5,'#6c3729','#c47f4d','#fce5aa','#82462e'),null);
          done()
        }
        E(0,0,68,68,radial(-28,-38,97,'#fffcc273','#fff4cb00','#341d2eb0'),ink,.8);
        P('M-65 -15Q-46 -72 10 -66',null,shine,2);
        done();at(31,27,.15);
      }else{
        P('M-102 -4Q-32 -11 27 -23L32 24Q-35 8 -102 -2Z',cream,ink,1.2);
        for(let i=0;i<16;i++){
          const k=(i+1)/16,x=-100+129*k;
          at(x,-3+3*k,0,.4+.6*k,k);
          P('M-5 -19Q5 0 0 20 L-5 19Q-1 5 -10 -18Z',i%3?'#6f443163':'#71392dcc',null);
          P('M-6 -20Q3 0 -2 19',null,shine,.9);done()
        }
        P('M-93 -4Q-16 -10 24 -18',null,shine,1.6);
        E(28,0,6,23,'#44271b','#ffeece',2);at(32,1)
      }
      for(let i=0;i<10;i++){
        const a=(i-4.5)*.113+.12*S(2.5*t+i*.62);
        at(11,0,a,(.82+.16*C(i*2.825))*(coil?.89:1),1);
        const p=new Path2D(),w=10*S(2*t+i);
        p.moveTo(0,1);p.bezierCurveTo(27,-5,38,w+6,58,w);
        p.bezierCurveTo(38,w+10,28,1,0,8);
        draw(p,grad(-2,6,i%2?'#d48545':'#a45440','#e1b881','#9f523c'),ink,.64);done()
      }
      E(8,0,19,15,grad(-15,15,'#864336','#d88655','#efc886','#9a5939'),ink);
      P('M-4 9Q3 15 25 13L23 19Q6 21 -4 15Z',cream,ink);
      for(let i=0;i<11;i++)E(8+14*S(16*i),-7+3*C(i),1.3,.8,'#ffe9a4c7');
      eye(13,-2,6);done()
    }
    function brachiopod(){
      at(-10,26,.07,1.28,1.14);
      P('M-6 -21Q6 9 -22 20Q6 24 9 -14',grad(-21,17,'#503926','#dec8a0','#7b6142'));
      E(5,-5,67,16,'#402920','#eed8b1',2.8);
      at(0,0,.016*S(2*t),1,.91+.076*S(t*1.7));
      P('M-55 1Q-87 -54 -52 -63Q0 -80 60 -58Q93 -45 58 1L5 -13Z',grad(-71,2,'#8d422d','#f2c983','#ba6139','#eed7a2','#633b2e'));
      for(let i=-15;i<=15;i++){
        at(3,-5,i*.09,1,.95);
        P('M0 0Q-6 -28 0 -64',null,'#76371caa',3.8);
        P('M1 0Q-3 -28 2 -64',null,'#ffeeb1c9',1.75);done()
      }
      P('M-63 -12Q-57 -1 3 -13Q57 2 68 -12 M-57 -34Q-9 -72 60 -31',null,'#fff5c587',1.5);
      done();done()
    }
    function eurypterid(){
      const amber=grad(-28,25,'#261f26','#85502a','#d9964b','#71462a','#352521');
      for(let s of [-1,1]){
        at(46,0,0,1,s);
        for(let i=0;i<4;i++){
          at(i*6,17,.3-i*.39+.24*S(i+6*t+s));
          const leg=[0,0,3,11,10,17,14,24];
          L(leg,'#392720',4);L(leg,'#da9956',2);
          L([10,16,17,20,14,22],'#422d1e',1.3);done()
        }
        at(1,17,.15+.49*S(3.8*t),1,1);
        L([0,0,-7,15,-22,21],'#41291e',7);L([0,0,-7,15,-22,21],'#bd7742',4.6);
        P('M-19 17 Q-40 10 -59 27Q-33 36 -19 23Z',grad(16,29,'#542f26','#e2a268','#694232'),ink);
        P('M-21 21L-53 26',null,shine);done();
        at(34,4,-.16*S(3*t));
        P('M-5 0Q6 -5 18 1L9 0L14 6Q1 8 -5 4Z',amber);done();done()
      }
      at(-66,0,.14*S(2.4*t));P('M6 -4L-36 1L5 4Z',amber,ink);done();
      for(let i=0;i<12;i++){
        let k=.21+.8*Math.pow(S(i*.15),2.5);
        at(-66+i*9.5,0,0,1,k);
        P('M-6 -23Q2 -27 9 -23Q12 0 8 25L-7 24Q-12 0 -6 -23Z',amber,ink,1);
        P('M-5 -21Q-9 -2 -6 20',null,shine,1);
        for(let s of [-1,1])E(2,13*s,3,2,'#37272888');done()
      }
      P('M35 -25Q68 -33 79 -15Q89 0 78 18Q63 30 35 24Z',amber,ink);
      P('M40 -23Q69 -28 77 -15 M40 21Q65 25 75 17',null,shine,1.6);
      for(let s of [-1,1])eye(62,s*12,4.5,true)
    }
    function fin(x,y,angle,w,h,fillColor,flip=1){
      at(x,y,angle,w/34,flip*h/24);
      P('M1 -3Q-9 18 -35 25Q-26 14 -28 -1Z',fillColor,ink,1);
      for(let i=1;i<6;i++)L([-i*3,-1,-12-i*4,11+2.2*i],'#ffe6b971',.77);done()
    }
    function fish(){
      const dunk=id==='dunkleosteus',ich=id==='ichthyosaur',lob=id==='lobe',jaw=id==='jawless',tet=id==='tetrapod';
      const q=t*(ich?4.8:3.64),r=.21*S(q);
      const palette=dunk?['#305463','#3d6d77','#649696','#aec1a5','#e5d9b8']:ich?['#112d42','#245269','#358597','#acd8ca','#f6f3e0']:jaw?['#885132','#daa467','#93603b','#c9844e','#fed39d']:['#3c4830','#727e3e','#a2a362','#e7ca8d','#eee0ba'];
      const [dark,mid,hi,wash]=palette;
      const h=dunk?37:ich?23:jaw?15:17;
      const finColor=grad(0,25,mid,dark,hi,dark);
      // The lower lobe supports the vertebral axis in ichthyosaurs.
      if(ich||dunk){
        at(-66,0,r,1+.11*C(q),ich?-1:1);
        P('M3 6Q-8 10 -27 32Q-15 0 -33 -41Q-12 -21 -3 -9L5 -5Z',grad(-40,30,dark,mid,dark,hi,dark),ink,.95);
        P('M-29 -34Q-5 -3 -6 3M-20 23L-7 5',null,shine,.87);done();
        at(dunk?6:0,-h+4,.05);
        P('M6 0Q-6 -19 -27 -24 Q-19 -9 -27 6Z',grad(-25,1,dark,mid,dark),ink);
        P('M1 0Q-10 -16 -23 -21',null,shine,.84);done()
      }else{
        at(-54,0,r,1+.12*C(q),1);
        P(tet?'M6 -10Q-24 -21 -46 0Q-24 15 8 10Z':jaw?'M12 -4Q-32 0 -42 -23Q-51 10 2 6Z':'M13 -8Q-11 -14 -38 -16L-35 -6L-47 0L-36 5L-33 15Q-7 13 9 7Z',grad(-19,16,dark,hi,mid,wash,mid),ink);
        for(let i=-4;i<=4;i++)L([0,1, (jaw?-35:-31)+abs(i),i*(jaw?2.25:tet?1.2:2.58)+(jaw?-10:0)],'#45332655',.96);done();
        if(!tet)fin(-22,-9,-.24,27,20,finColor,-1);
        if(lob)fin(9,-14,0,20,14,finColor,-1)
      }
      if(!tet&&!jaw)fin(32,h*.65,-.45-r,23,16,grad(0,17,dark,mid,dark),1);
      const shape=ich?'M-70 -4 C-42 -9 -12 -28 25 -23 Q49 -24 60 -9 L100 -3Q105 2 96 3L57 8 C36 30 4 22 -12 19 Q-44 7 -69 5Z':
        dunk?'M-73 -6C-43 -10 -17 -33 17 -37Q61 -40 93 -19L99 -6L92 20Q74 36 44 37C-13 39 -32 8 -72 6Z':
        jaw?'M-63 -4 Q-10 -8 19 -14Q70 -20 94 -3Q102 9 87 11Q21 15 -64 4Z':
        tet?'M-64 -8 Q-17 -17 26 -13Q45 -10 55 -13Q88 -18 99 0Q99 11 55 10C31 15 -25 20 -65 7Z':
        'M-63 -7 Q1 -23 57 -15Q82 -12 98 0Q97 13 62 13Q34 19 -6 15L-65 6Z';
      P(shape,grad(-h,h,...palette),ink,1.1);
      mottles(shape,-66,-h,156,1.56*h,ich?48:116,ich?1.14:2.25,[dark+'ae',wash+'ab',dark+'9f']);
      if(!ich&&!dunk){
        c.save();c.clip(paths.get(shape));
        for(let j=0;j<11;j++) {
          at(-54+12*j,-h,.08*S(j*8.2));
          P('M-5 -2Q-8 7 1 23L5 12L8 0Z','#26281057',null);done()
        }
        for(let i=0;i<5;i++)for(let j=0;j<18;j++){
          at(-58+6*j+(i%2)*3,-9+i*4);P('M0 0Q-3 2 0 4',null,'#f6e6bf63',.58);done()
        }
        done();
      }
      if(ich){
        P('M-48 -9 C-8 -21 26 -28 46 -16M57 -8L98 -3',null,shine,.86);
        P('M32 12C46 8 49 2 62 2L100 0',null,ink,1.4);
        E(59,-5,2,.9,dark);
        eye(42,-4,8.6);
        for(let [x,y,z] of [[-24,13,.57],[21,12,1]]){
          at(x,y,r,z);P('M4 -3Q-1 21 -28 29Q-18 19 -14 -1',grad(0,30,mid,dark,mid,dark),ink,1);
          P('M2 0Q-1 15 -22 26',null,shine,.9);done()
        }
      }else if(dunk){
        const armor=grad(-39,33,'#c8d2b5','#718e8a','#345364','#25404b','#637c76','#c0baa0');
        P('M11 -35 Q51 -43 92 -18L99 -5 L85 1 L68 5 L46 17 Q27 26 -12 15 Q3 -3 11 -35Z',armor,ink,1);
        P('M9 -33L37 -23L48 -33M37 -23 L45 -5L73 0 M45 -5L37 12 L18 20 M7 -25L18 -5L0 4 M51 -31L55 -16L80 -13L86 -19',null,'#102333c2',1.4);
        P('M13 -35Q55 -40 85 -20 M8 -33L35 -22 M46 -6L72 -1 M36 10L19 18',null,shine,.9);
        for(let i=0;i<52;i++)E(44+34*S(i*31.48),-12+13*C(i*47),1,.64,'#e4dfa273');
        at(49,9,.06+.1*S(t*1.34));
        P('M0 1Q28 -5 48 -13L44 11Q22 30 0 26Z','#491e20');
        P('M1 3L24 6L40 2L47 -12Q48 9 39 16Q18 28 -6 26Z',grad(-13,24,'#fce6b7',mid,hi,wash),ink,1.2);
        P('M6 3L30 -6L40 1L47 -12L41 6L26 8Z','#d1c29d',ink,.83);
        done();
        P('M57 6L74 -1L83 5L88 -3L99 -7L95 5L91 1L86 8L72 4Z','#eadbb1',ink,1);
        eye(70,-11,6.3);fin(15,12,-.14+r,45,30,finColor);
        fin(-16,12,.1,19,11,finColor)
      }else{
        if(jaw){
          P('M21 -14Q71 -22 94 -3Q99 5 91 9Q63 14 18 12L2 18L13 2Z',grad(-16,16,...palette));
          for(let i=0;i<9;i++) {
            const x=19+i*3.4;
            L([x+3,-9,x,5],ink,1.34);L([x+4,-9,x+1,5],shine,.7)
          }
          P('M20 -13Q64 -19 89 -4 M70 7L90 10',null,shine);
          E(81,10,7,1.5,ink)
        }else{
          P('M66 4Q77 8 98 2M55 -10Q46 1 57 11',null,ink,1.3);
          P('M51 -10Q43 1 54 11M57 -13 Q81 -14 93 -4',null,shine,.9);
          if(tet){
            for(let x of [-32,40]){
              at(x,6,r);
              P('M4 -1Q1 13 -10 13L-20 22L-26 18L-16 6L-5 -3',grad(-4,21,...palette),ink);
              for(let j=0;j<8;j++){
                const u=(j-3.5)*.29+2.1;
                L([-22,19,-22+10*C(u),19+9*S(u)],dark,2.5);
                L([-22,19,-22+10*C(u),19+9*S(u)],hi,1.3)
              }done()
            }
          }else{
            fin(38,5,r,27,14,finColor);fin(-5,12,.16+r,18,13,finColor)
          }
        }
        eye(jaw?67:76,-6,jaw?3.7:3.4)
      }
    }
    switch(id){
      case 'anomalocaris':case 'opabinia':radiodont(id==='opabinia');break;
      case 'trilobite':trilobite();break;
      case 'pikaia':pikaia();break;
      case 'orthocone':case 'ammonite':cephalopod(id==='ammonite');break;
      case 'brachiopod':brachiopod();break;
      case 'eurypterid':eurypterid();break;
      case 'jawless':case 'dunkleosteus':case 'lobe':case 'tetrapod':case 'ichthyosaur':fish();break;
    }
    c.restore()
  }
  window.paintMarine=paintMarine;
})();
