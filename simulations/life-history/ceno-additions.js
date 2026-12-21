// Additional Cenozoic animals. The ground plane is y = 0, the muzzle points right.
(() => {
  'use strict';
  const {sin,cos,PI,hypot,atan2}=Math, tau=PI*2;
  const paths=new Map(), coats=new Map();
  function outline(d) {
    if(typeof d!=='string') return d;
    if(!paths.has(d)) paths.set(d,new Path2D(d));
    return paths.get(d);
  }
  // Hair is laid out once, in the coordinate system of each moving body part.
  function hair(bounds,length,slant) {
    const k=[...bounds,length,slant].join(',');
    if(!coats.has(k)){
      const [x,y,w,h]=bounds, layers=[new Path2D(),new Path2D()];
      let state=2387;
      const rnd=()=>((state=state*16807%2147483647)/2147483647);
      for(let i=0;i<w*h/(length*1.8);i++){
        const a=x+w*rnd(), b=y+h*rnd(), l=length*(.4+rnd()*.65);
        const dx=l*(slant+.42*rnd()-.2);
        layers[i%2].moveTo(a,b);
        layers[i%2].quadraticCurveTo(a+dx*.62,b+l*.31,a+dx,b+l);
      }
      coats.set(k,layers);
    }
    return coats.get(k);
  }
  function step(q,stride,rise){
      q-=Math.floor(q);
      if(q<.62) return [(.31-q)*stride,0];
      const a=(q-.62)/.38*PI;
      return [-.31*stride*cos(a),-rise*sin(a)];
    }
  // Shared pivots keep moving landmarks in frame while inspecting.
  function joints(id,t,pose){
    const {action=0,effort=0,seed=0,yaw=0}=pose;
    const z=sin(.7*yaw), side=cos(.7*yaw);
    const phase=t+seed, look=sin(phase*2.18), breathe=sin(phase*3.1);
    const primate=id==='notharctus', deer=id==='reindeer', cat=id==='machairodus';
    const stride=primate?35:deer?66:cat?54:53;
    const speed=primate?39:deer?38:cat?29:21;
    const cycle=t*speed/stride+seed;
    const bob=sin(cycle*tau*2)*(.91+effort*.55);
    const y=primate?bob+action*2:deer?bob*1.45+action*4:cat?action*12+bob:.45*breathe+7*action;
    const reach=sin(PI*action);
    const angle=-.63+1.78*action+.03*look*(1-action),base=-80-7*action;
    const head=primate?[65,-40-action*3+breathe*.75,-.11-action*.33+look*.08]:
      cat?[61,-61+action*6+look*.83,.025*look+.06*action]:
      deer?[15+52*cos(angle),base+52*sin(angle),.04+action*.39+.035*look]:
      [15+51*action+15*reach+look*1.4,-163+116*action-9*reach+look*1.5,.12+.89*action+.055*look];
    const foot=(near,front)=>{
      const depth=(near?1:-1)*(deer?13:primate?7:10);
      const q=cycle+(near?0:.5)+(front?.24:0);
      const recovery=Math.max(0,(q-Math.floor(q)-.62)/.38);
      const roll=sin(tau*recovery)*sin(PI*recovery);
      const [dx,fy]=step(q,stride,
        (primate?8:deer?13:9)*(1+.25*effort-.35*action));
      const x=primate?(front?59:10):deer?(front?13:-65):(front?37:-43);
      return {depth,dx,fy,x,roll,footX:x+dx-(deer&&!front?5:0)};
    };
    return {action,effort,phase,look,breathe,z,side,y,primate,cat,deer,angle,base,head,foot,cycle};
  }
  window.paintCeno=function(c,id,t,variant,pose={}){
    const {action,effort,phase,look,breathe,z,side,y,primate,cat,deer,angle,base,head,foot,cycle}=joints(id,t,pose);
    const fine=c.canvas.id==='large';
    const blink=cos(phase*1.47)>.996 ? .12 : 1;
    const shade=typeof variant==='number'?variant%3:0;
    function place(x,y,a,fn,sx=1,sy=1){
      c.save();c.translate(x,y);c.rotate(a);c.scale(sx,sy);fn();c.restore();
    }
    function gradient(x,y,X,Y,...palette){
      const g=c.createLinearGradient(x,y,X,Y);
      palette.forEach((color,i)=>g.addColorStop(i/(palette.length-1),color));
      return g;
    }
    const grad=(y,Y,...p)=>gradient(0,y,0,Y,...p);
    function fill(d,col){c.fillStyle=col;c.fill(outline(d))}
    function stroke(d,col,w){
      c.strokeStyle=col;c.lineWidth=w;c.stroke(outline(d));
    }
    function oval(x,y,r,h,col,a=0){
      c.beginPath();c.ellipse(x,y,r,h,a,0,tau);c.fillStyle=col;c.fill();
    }
    function pelage(d,bounds,l=3,slant=-.55){
      c.save();c.clip(outline(d));
      const layers=hair(bounds,l,slant);
      stroke(layers[0],'#fff1c74a',.43);stroke(layers[1],'#22130f39',.39);c.restore();
    }
    function eye(x,y,r,iris='#d49c49'){
      place(x,y,0,()=>{
        oval(0,0,1.54,1.16,'#241611',-.15);
        oval(.16,0,.86,.88,iris);
        if(fine){
          for(let i=0;i<32;i++){
            const a=i*tau/32;
            oval(.16+.74*cos(a),.73*sin(a),.13,.032,i%3?'#53250f99':'#f9dc889a',a);
          }
          stroke('M-1.4 .2Q-.3 1.9 1.5 .3','#ffe5ca83',.16);
          stroke('M-1.47 -.29Q-.5 -1.87 1.39 -.56','#331d19d6',.25);
          oval(-.25,.64,.21,.055,'#f7ecbf9a',.33);
        }
        oval(.32,-.02,deer?.76:.56,deer?.27:.65,'#16100e');
        oval(.49,-.4,.25,.23,'#fff7d6');
      },r,r*blink);
    }
    function curve(x,y,...coords){
      const d=new Path2D(); d.moveTo(x,y);
      for(let i=0;i<coords.length;i+=6)d.bezierCurveTo(...coords.slice(i,i+6));
      return d;
    }
    // Rounded tapered muscles and bones connect the projected joints without gaps.
    function bone([x,y],[X,Y],a,b,palette){
      const l=hypot(X-x,Y-y);
      place(x,y,atan2(Y-y,X-x),()=>{
        const d=new Path2D();
        d.moveTo(0,-a);d.lineTo(l,-b);d.arc(l,0,b,-PI/2,PI/2);
        d.lineTo(0,a);d.arc(0,0,a,PI/2,PI*1.5);
        fill(d,grad(-a,a,...palette));
      });
    }
    // The proximal section broadens over the hip or shoulder. The tendon
    // narrows between joints. Both ends are anchored to the same skeleton.
    function muscle([x,h],[X,H],a,b,colors,near,front,upper){
      const l=hypot(X-x,H-h),bend=(front?-1:1)*(upper?.24:-.17);
      place(x,h,atan2(H-h,X-x),()=>{
        const d=new Path2D();
        d.moveTo(0,-a);
        d.bezierCurveTo(l*.34,-a*(1.13+bend),l*.73,-b*.8,l,-b);
        d.bezierCurveTo(l+b*1.31,-b,l+b*1.31,b,l,b);
        d.bezierCurveTo(l*.61,b*.86,l*.55,a*(1.18-bend),0,a);
        d.bezierCurveTo(-a*1.22,a,-a*1.29,-a,0,-a);d.closePath();
        fill(d,grad(-a,a,...colors));
        if(!near)return;
        c.save();c.clip(d);
        const light=c.createRadialGradient(0,0,0,0,0,a*1.63);
        light.addColorStop(0,'#ffe0a953');light.addColorStop(1,'#fce3b900');
        fill(d,light);
        if(fine){
          stroke(curve(-.1*l,-a*.46,.25*l,-a*.79,.58*l,.38*a,l,-b*.32),'#ffebbd55',a*.22);
          stroke(curve(-.11*l,a*.37,.18*l,a*.55,.4*l,a*.05,l*.94,b*.43),'#3214043b',a*.16);
          if(cat&&upper)for(let j=0;j<6;j++){
            oval(.081*l*j,.57*a*sin(j*4.5),1.8,1.3,'#70301342',j*.55);
          }
        }
        // Stable clipped fur in bone coordinates as the joint turns.
        const layers=hair([-14,-16,60,32],2.26,1.78);
        stroke(layers[0],'#fff1c73a',.38);stroke(layers[1],'#22130f30',.37);
        c.restore();
      });
    }
    function paw(near,fy){
      const lift=Math.min(1,-fy/7),load=1-lift;
      const top='M-3.85 -5 Q-3.5 -8.15 -.74 -8 Q2.16 -8 3.63 -5.9 Q8.1 -5.8 9.38 -2 Q9 -.16 6 -.52 L-1 -.23 Q-4.11 -.21 -3.85 -5Z';
      const fur=near?grad(-8,0,'#a96432','#bd763b','#db9950','#d9a36a','#724322'):'#48332a';
      // The central pad flattens during stance. Toes spread under load.
      oval(.49,-.56-.17*lift,3.68+.31*load,.62+.15*lift,'#37201d');
      fill(top,fur);
      if(fine&&near){
        pelage(top,[-4,-8,14,8],1.17,.31);
        stroke('M-3.4 -4 Q-2.8 -2 -.1 -1.5 M-1.5 -6.8 Q-.12 -5.3 2 -5.2','#ffe1a372',.31);
        fill('M-3.21 -6.91 Q-4.37 -7.22 -4.59 -5.72 Q-4.3 -5.33 -3.11 -5.52Z','#804020');
        stroke('M-4.29 -6.15 Q-4.12 -6.6 -3.68 -6.47','#ffdcaa9c',.22);
      }
      for(let k=3;k>=0;k--){
        const x=.43+k*(2.27+.22*load),h=2.05+.51*sin(k*1.04);
        place(x,0,0,()=>{
          const sole='M-1.56 -1.2 Q-.86 -.1 .71 -.24 Q2.14 -.42 2.31 -1.35 Q2.74 -.61 1.63 -.14 Q.42 .22 -.81 -.09 Q-1.53 -.37 -1.56 -1.2Z';
          const crown=curve(-1.84,-1.19,-2.64,-h-.46,-1.73,-2*h-.11,-1.09,-2*h,
            .27,-2*h-.56,1.7,-h-.6,2.36,-1.1,1.88,.06,-.73,.04,-1.84,-1.19);
          fill(crown,near?gradient(-1.2,-2*h,1.83,-.22,'#b9794085','#e3ad6a','#e6bb82','#ab7044'):'#514035');
          fill(sole,near?'#4b2b24':'#261d1b');
          if(!fine||!near)return;
          stroke(curve(2.05,-.61,2.57,-1.88,1.13,-h-1.36,.27,-2*h+.39),'#692f1dad',.26);
          stroke('M-.34 -.38 Q1.04 -.17 1.84 -.87','#b87e6159',.18);
          c.save();c.clip(crown);
          for(let m=0;m<16;m++){
            const u=-2+(m%7)*.59,v=-2*h+.57+.56*Math.floor(m/7)+.38*sin(m*3.7);
            stroke(curve(u,v,u+.6,v+.43,u+1,v+.94,u+1,v+1.51+.46*cos(m)),m%3?'#fff0bf80':'#743b235e',.13);
          }
          c.restore();
        });
      }
    }
    function grasp(near,fy){
      const open=Math.min(1,-fy/5),skin=near?grad(-4,3,'#5c3930','#b27b5e','#d69a76','#754630'):'#3a2821';
      const palm='M-2.61 -2.81 Q-2.76 -5.04 -.22 -4.82 Q1.24 -4.3 2.21 -3.99 Q4.74 -4.05 4.31 -.7 Q1.18 .99 -1.83 -.67Z';
      fill(palm,skin);
      if(fine&&near)pelage(palm,[-3,-5,8,5],.99,.37);
      // The shorter first digit curls back towards the long fingers when the
      // palm reaches the branch. Finger tips uncurl on the recovery stroke.
      for(let k=4;k>=0;k--){
        const thumb=k===0,n=k-1;
        const x=thumb?-4.11-open*1.79:2.49+n*1.63+.48*sin(n*1.33)+2.01*open;
        const h=thumb?1.34-open*1.82:1.87+.86*sin(n*1.14)-3.16*open;
        const r=thumb?.8:.61-.025*n;
        const d=thumb?curve(-.13,-2.33,-2.6,-3.23,x-1.16,-.47-open,x,h):
          curve(.02+n*.62,-2.47-n*.16,1.72+n*.86,-3.4-n*.04,x+.25-open*1.27,-2.14-open*.49,x,h);
        stroke(d,'#41251e',2*r+.33);stroke(d,skin,2*r);
        if(fine&&near){
          stroke(d,'#f7d7ab77',.22);
          place(x,h,(thumb?-.58+.86*open:-.54*open),()=>{
            const nail='M-.4 -.17 Q-.48 -.94 .03 -.99 Q.52 -.9 .4 -.08 Q.12 .52 -.4 -.17Z';
            fill(nail,gradient(-.45,-1,.47,-.1,'#b57b5e','#eed0b5','#b67961'));
            stroke('M-.23 -.38 Q-.24 -.78 .03 -.8','#fff8e2a6',.13);
            stroke('M-.39 -1.39 Q.01 -1.27 .31 -1.36 M-.32 -1.56 Q.03 -1.47 .27 -1.58','#50271995',.1);
          });
        }
      }
    }
    // Stagger ipsilateral limbs. Slower, flatter steps give the cat a stalking gait.
    function legs(near,dy){
      const colors=!near?['#32251f','#624739','#392b22']:
        deer?['#39281d','#795942','#38271f']:cat?['#74401f','#d7a159','#99562c']:
          ['#422d26','#956448','#57382c'];
      for(const front of [false,true]){
        const {depth,dx,fy,x,roll,footX}=foot(near,front);
        const ankleY=fy-(primate?2.8:deer?6:4);
        const origin=[x+.17*dx,dy-(primate?34:deer?77:54)];
        const bend=(front?-1:1)*(primate?7:deer?11:front?8:10);
        const joint=[x+.37*dx+bend*(1-fy*.04)+(front?-dy*.25:dy*.39),
          dy*.65+fy*.51-(primate?19:deer?52:31)];
        const heel=[footX*.76+x*.24+(front?-1:primate?-11:-13)+fy*.32,
          (primate?-8.5:deer?-28:-16)+fy*.76+dy*.32];
        const wrist=[footX,ankleY];
        place(-z*depth,0,0,()=>{
          const width=primate?4.95:deer?10:10.4;
          const load=Math.max(0,1+fy*.25);
          if(!primate&&load>.01){
            c.save();c.globalAlpha*=load*.48;
            oval(footX+1.8,.04,deer?6.48:8.3,.81,'#3728176c');c.restore();
          }
          muscle(origin,joint,width*(front?1:1.26),width*.63,colors,near,front,true);
          muscle(joint,heel,width*.64,width*(deer?.3:.45),colors,near,front,false);
          bone(heel,wrist,width*(deer?.32:.46),width*(deer?.26:.39),colors);
          if(near&&fine){
            const r=width*.26;
            stroke(curve(heel[0]-r,heel[1],heel[0]+1,heel[1]+1,wrist[0]-r*.63,wrist[1]-2,wrist[0],wrist[1]),'#fff3bd3d',r*.41);
          }
          place(footX,fy,roll*(cat?.56:deer?.42:.27),()=>{
            if(primate){
              grasp(near,fy);
            }else if(deer){
              const spread=1+fy*.025;
              const sock='M-4.1 -8.01 Q-.47 -10.16 3 -7.82 L5.7 -4.15 3.7 -4.7 1 -3.7 -4.9 -4.65Z';
              fill(sock,near?grad(-9,-4,'#695140','#94705b','#ebd7b6'):'#9a8979');
              if(fine&&near)pelage(sock,[-5,-9,11,6],1.74,-.2);
              // Paired main hoof capsules and smaller lateral dewclaws.
              for(const d of [-1,1]){
                place(-3.1+d*1.03,-6.4+d*.43,-.18,()=>{
                  fill('M1 -2 Q-2 -1 -3.7 1.48 Q-.63 2.45 1 -2Z',grad(-2,2,'#39231d','#837263','#251c16'));
                  stroke('M-.55 -.46 Q-2.1 .24 -2.58 1.1','#dcc496a4',.25);
                });
                place(1+d*3.07*spread,0,0,()=>{
                  const hoof='M-2.8 -4.85 Q-.35 -5.73 2 -4.87 Q3.8 -1.9 4 -.13 Q1 .4 -3 -.14 Q-3.5 -2 -2.8 -4.85Z';
                  fill(hoof,near?gradient(-3,0,4,-1,'#30231c','#645247','#282220','#8c7a60','#3e3328'):'#2c2321');
                  stroke(hoof,'#2f211d',.38);
                  if(fine){
                    stroke('M-2.7 -.7Q1 -.22 3.62 -.73','#eed8b685',.24);
                    for(let k=0;k<8;k++){
                      const yy=-4.8+k*.49;
                      stroke(curve(-2.8,yy,-1,yy+.34,2,yy-.08,2+k*.16,yy+.19),'#ebd4b644',.12);
                    }
                  }
                });
              }
              if(fine)for(let n=0;n<19;n++){
                const x=n*.34-3;
                stroke(curve(x,-7.2,x,-6,x-.4,-5.2,x-.6,-4.6+.64*sin(n*4.8)),n%3?'#fde6c492':'#ad82529c',.32);
              }
            }else{
              paw(near,fy);
            }
          });
        });
      }
    }
    function notharctus(){
      if(fine&&pose.detail===2){
        // Bark scrolls at stance speed beneath the grasping hand.
        c.save();c.beginPath();c.rect(-112,0,224,10);c.clip();
        c.fillStyle=grad(0,10,'#99904d','#b29459','#8a6139','#593a26','#34251a','#463423');c.fillRect(-112,0,224,10);
        for(let k=0;k<72;k++){
          const x=(k*11.426-35*cycle%192+192)%192-82,v=4.5+4.4*sin(53*k);
          stroke(curve(x,v,x+5,v-.46,x+9,v+.54,x+14,v+.12),k%2?'#54332187':'#ebc28886',.19+.48*(k%4)/4);
        }
        for(let j=0;j<84;j++){
          const x=(j*5.37-35*cycle%128+128)%128-33,h=1.56+5.5*(j*.30887%1);
          const k=.82+.48*sin(j*87);
          place(x,h,-.12*cos(j),()=>{
            fill('M-3 .38 Q-.79 -.67 2.27 -.19 L.56 .21 L2.1 .34 Q-1.57 .62 -3 .38',j%2?'#3c1e1462':'#dbc1865e');
            stroke('M-3 .26 Q-.44 -.49 1.97 -.2','#ffeda946',.086);
            if(j%8===1){
              oval(1,-.14,1.17,.48,'#e7c9898a');
              oval(1,-.19,.81,.35,'#69472d');oval(1,-.27,.49,.21,'#39231d');
            }
          },k*1.4,k);
        }
        c.restore();
        const f=foot(true,true);
        const x=f.footX-z*f.depth;
        c.save();c.globalAlpha=.48*Math.max(0,1+f.fy/4);
        oval(x+1.3,.68,6.84,.82,'#33170ea1');oval(x+2.1,1.02,5.22,1.15,'#34201694');c.restore();
      }
      if(pose.detail!==2)legs(false,y);
      place(0,y,0,()=>{
        const tip=-36+7*look;
        const tail=curve(13,-39,-18,-48,-47,-8,-73,-14+look*4,
          -96,-18+look*5,-90,tip-7,-98,tip-6);
        stroke(tail,grad(-44,-14,'#50362b','#a47453','#4a3128'),7.3);
        stroke(tail,'#ffcf883f',3);
        stroke(curve(-84,-20+look*4,-94,-28+look*5,-91,tip-6,-98,tip-6),'#35251f',6);
        const body='M1 -29 C-5 -47 11 -54 26 -51 Q44 -51 58 -47 L72 -50 73 -30 Q60 -15 39 -22 Q29 -25 18 -20 Q5 -19 1 -29Z';
        fill(body,grad(-52,-20,'#d2a36c',shade===1?'#926849':'#ae7247','#6c422e','#dbb990'));
        fill('M6 -40 Q13 -53 42 -45 Q23 -45 17 -36 L15 -39 11 -33Z','#4c2c2180');
        fill('M21 -26 Q39 -27 57 -30 L69 -40 Q61 -17 45 -22 L37 -21 39 -23Z','#f2d09c76');
        pelage(body,[0,-52,76,33],4,-.94);
        place(...head,()=>{
          const face='M-9 5 Q-10 -16 6 -16 Q18 -19 23 -7 L26 -2 34 3 Q34 11 25 11 Q7 18 -3 11Z';
          fill(face,grad(-17,12,'#e3b87d','#875839','#52342c','#e4c396'));
          fill('M5 6 Q6 -16 20 -10 L25 -1 34 4 Q33 10 18 11 L8 8 10 5Z','#efcd9f');
          fill('M9 -4 Q18 -14 24 -3 Q23 7 13 4 L4 8Z','#392926');
          pelage(face,[-9,-17,44,33],2.6,-.38);
          oval(2,-6,5.2,7,'#37221e',-.4);
          oval(1,-6,3.4,4.8,'#a66a54',-.4);
          stroke('M0 -2 Q-3 -9 2 -9 Q5 -9 5 -5','#e9bc8a',.8);
          if(fine){
            const a=18-z*3;
            stroke(curve(a-5,-4,a-4,-9,a+3,-9,a+4,-4),'#d79a64',.9);
            stroke(curve(a-4,-1,a-2,2.5,a+2,2.35,a+4,-1),'#f9dcb8',.64);
            for(let k=0;k<18;k++){
              oval(24+(k%6)*1.06,3+Math.floor(k/6)*1.19+.24*sin(k),.27,.22,'#644031ad');
            }
            stroke('M-1 -3 C-4 -10 1 -12 3 -8 Q0 -9 2 -5','#592e23',.72);
            stroke('M-1 -3 Q3 -2 3 -6','#efb797',.6);
          }
          eye(18-z*3,-3,3.1);
          oval(32,3.8,2.6,1.86,'#241b1b',.2);
          oval(33.35,3.42,.93,.58,'#5c4b41',.3);
          oval(33,3.04,.38,.17,'#fff0d1',.1);
          stroke('M23 8 Q29 9 32 7','#422e24',.88);
          stroke('M12 -8 Q17 -12 22 -8','#ffdf9a',1.15);
          if(fine){
            for(let k=0;k<7;k++){
              const v=5.51+.44*k,dx=cos(k*3.9);
              stroke(curve(25+dx,v,28+dx,v-.8,34,v-1.7,37+2*dx,v+.33*k-1),'#4928187a',.18);
              stroke(curve(25+dx,v-.13,28+dx,v-.93,34,v-1.83,37+2*dx,v+.33*k-1.13),'#fff2cccd',.11);
            }
            for(let k=0;k<22;k++){
              const h=-14+(k%6)*.89,x=7+k*.7;
              stroke(curve(x,h,x-.46,h+.13,x-1.51,h+1.88,x-2.23,h+2.01),k%2?'#f7c885a3':'#5933227b',.21);
            }
          }
        });
      });
      legs(true,y);
    }
    function machairodus(){
      if(pose.detail!==2)legs(false,y);
      place(0,y,0,()=>{
        const tail=curve(-41,-57,-75,-63,-67,-21+look*6,-96,-30+look*7);
        stroke(tail,grad(-57,-22,'#915027','#d38e44','#54301e'),6);
        stroke(curve(-85,-29+look*6,-90,-27+look*7,-94,-29+look*7,-96,-30+look*7),'#372520',6.3);
        const body='M-57 -44 Q-63 -66 -46 -70 C-32 -73 -22 -65 -1 -67 Q22 -75 40 -73 L67 -74 75 -48 Q69 -39 54 -37 L56 -34 48 -36 50 -33 C21 -22 -4 -38 -21 -35 Q-42 -22 -57 -44Z';
        fill(body,grad(-74,-30,'#f1bf75',shade===2?'#aa6d37':'#ba7232','#d29346','#edbd79','#f7e4b8'));
        fill('M-46 -68 Q-29 -67 -14 -64 Q21 -69 41 -72 L55 -62 Q27 -68 1 -61 Q-32 -56 -46 -68','#73361742');
        fill('M19 -67 Q43 -67 35 -41 Q37 -58 19 -67 M-30 -58 Q-20 -51 -26 -39 Q-24 -52 -30 -58','#6936196e');
        for(let k=0;k<25;k++){
          const x=-47+(k*31)%96,v=-58+5*sin(k*7.3)+(k%3)*6;
          oval(x,v,1.3+(k%3)*.29,1.9,'#55311758',k);
        }
        pelage(body,[-59,-74,135,48],3.15,-.98);
        place(...head,()=>{
          const gape=1+5.6*action+.55*breathe;
          place(13,9,gape*.033,()=>{
            fill('M-10 -2 L22 -3 20 6 Q7 11 -1 7Z','#34201a');
            fill('M-2 4 C3 3 5 5 8 4 Q12 2 17 3 L17 6 L1 9Z',grad(3,7,'#974b47','#643433'));
            fill('M15 4 L15.7 2.53 L16.5 4 L17.9 2.58 L18.46 3.68 L20.12 .32 L20.88 4Z','#f7edd4');
            const chin='M-7 3 Q3 6 9 4.7 Q17 3.37 21 3 Q21.41 10.38 12 10 L9 11 8.72 10 Q.51 10 -12 7 L-14 3Z';
            fill(chin,grad(3,10,'#93532e','#efd59a','#fae2b6','#be8d5d'));
            stroke('M-3.1 3.79 Q2.4 6.13 9 4.7 Q17 3.37 21 3','#4f271f',.58);
            if(fine)pelage(chin,[-6,3,28,8],1.47,-.47);
          });
          const farTooth='M28 6 Q29 16 25 22 Q31 19 32 6Z';
          fill(farTooth,gradient(27,14,32,15,'#806040','#d4b78a','#a68357'));
          stroke(farTooth,'#67462c',.31);
          const face='M-15 9 Q-23 -11 -3 -16 Q14 -21 23 -9 L29 -3 38 1 Q39 11 32 12 L20 10 Q9 18 1 17 L2 21 -7 16 -7 19Z';
          fill(face,grad(-17,17,'#efb460','#ab6327','#cf934f','#eac693'));
          fill('M-3 -12 Q5 -17 11 -13 L7 -8Z M-6 -8 L6 -6 -1 -2Z M-9 0 L3 3 -5 4Z','#5a311e8a');
          fill('M11 -6 Q21 -11 25 -6 Q20 -6 14 -2Z M9 11 Q10 3 24 -1 L38 3 Q39 12 27 12Z','#ffe3ad');
          pelage(face,[-15,-17,54,37],2.7,-.82);
          place(-2,-12,-.4-action*.6+.1*look,()=>{
            oval(0,-3,6.7,7.5,'#4c2e20');
            oval(1,-4,4.2,5.6,'#a46b48');
            oval(2,-3,2.8,3.1,'#5d3926');
            stroke('M-6 -4 Q-5 -15 4 -8','#efb976',1.7);
          });
          eye(19-z*4,-4,1.85,'#deb943');
          stroke('M12 -7 L21 -5 25 -8 M21 -2 Q22 1 27 3','#492519',1.3);
          fill('M32 0 Q38 -2 39 2 L36 5 33 4Z','#37201a');
          stroke('M12 8 Q19 12 28 10 Q35 12 36 5','#402320',1.52);
          fill('M19 9 Q24 10 30 9 Q25 13 20 12Z','#8e5033');
          const tooth='M20.4 10 Q21.2 19 17 25 Q24.7 21.2 27 10.3 Q24 11.1 20.4 10Z';
          fill(tooth,gradient(19,15,26,17,'#8a6844','#f8e2b4','#fff9dc','#e1ca9f','#917355'));
          stroke(tooth,'#68462b',.47);
          if(fine){
            c.save();c.clip(outline(tooth));
            for(let k=0;k<13;k++)stroke(curve(20+k*.55,10,21+k*.3,14,18+k*.5,22,16+k*.21,25),'#8a6a4036',.13);
            stroke('M21.5 11.1 Q21.8 18 18.5 23.4','#fff7ce',.44);
            c.restore();
            for(let i=0;i<12;i++)oval(22+i%4*2.66,4+Math.floor(i/4)*1.86+.25*sin(i),.46,.31,'#724027a8');
            stroke('M34 1 Q38 .4 38 2 M34 2 L35 2.5','#af8262',.52);
            fill('M34.3 2.17 Q36.22 1.19 37.41 2.27 L36.34 3.56 Q36.11 2.17 34.3 2.17','#140f0b');
            stroke('M19.23 9.67 Q24 10.07 27.69 9.24','#542820',.49);
            stroke('M20.16 8.94 Q24.09 9.46 27.59 8.83','#f1a271',.27);
            for(let k=0;k<33;k++){
              const x=13+.91*(k%7)+.57*sin(k*3.46),h=2.23+Math.floor(k/7)*1.7+.56*cos(k);
              stroke(curve(x,h,x-1,h+.23,x-1.39,h+.58,x-2.51,h+1.82),k%2?'#fff4c2aa':'#85442568',.17);
            }
          }
          for(let k=0;k<6;k++){
            const a=5.1+k*.86;
            const x=23+sin(k*7.2)*2,tx=44+3*cos(k*8),ty=a-3+k*1.55+.32*breathe;
            if(fine)stroke(curve(x,a,29,a-1.3,35,a-.76,tx,ty),'#45211685',.27);
            stroke(curve(x,a-.17,29,a-1.47,35,a-.93,tx,ty-.17),'#fff6e1c7',.19);
          }
        });
      });
      legs(true,y);
    }
    function antler(near){
      const stem='M0 0 C-2 -22 -37 -18 -44 -41 Q-49 -57 -31 -67';
      const tine='M-40 -56 Q-49 -61 -45 -73 M-36 -64 Q-27 -62 -22 -75 M-32 -66 L-30 -77 M-39 -35 Q-62 -42 -60 -60 M-53 -42 L-65 -48 M-12 -15 L-8 -39 M-10 -30 L-19 -42 M-2 -7 Q9 -17 26 -13';
      const palm='M21 -13 Q27 -19 24 -26 Q30 -24 30 -20 L34 -25 34 -18 40 -22 Q39 -11 22 -11Z';
      const dark=near?'#64452d':'#453329', light=near?'#dfb881':'#907453';
      stroke(stem,dark,4.4);
      stroke(tine,dark,2.86);
      stroke(palm,dark,1.15);
      fill(palm,near?grad(-26,-11,'#ffebc1','#c19865','#a37342'):light);
      if(fine){
        stroke('M22 -13 Q31 -13 26 -22 M23 -13 Q30 -14 33 -21 M24 -12 Q34 -13 37 -18',near?'#ffedba9b':'#dec9aa77',.78);
        stroke('M-5 -7 Q-6 -16 -16 -18 M-41 -38 Q-44 -44 -41 -50',near?'#eddaa2':'#b39669',.8);
      }
      stroke(stem,light,2.2);stroke(tine,light,1.3);
      if(fine&&near){
        for(let j=0;j<13;j++){
          const x=-j*.34;
          stroke(curve(x,-.74*j,x+2.6,-.8-.74*j,x+2.7,-2-.74*j,x+2,-2.9-.74*j),'#50362254',.43);
        }
      }
      stroke('M-31 -67 L-30 -77 M-39 -35 Q-62 -42 -60 -60',near?'#f0d9ae':'#baa184',.76);
    }
    function reindeer(){
      if(pose.detail!==2)legs(false,y);
      place(0,y,0,()=>{
        place(-82,-86,-look*.18,()=>{
          fill('M8 -7 Q-12 -7 -15 11 L-10 8 -11 13 5 6Z',grad(-7,11,'#594435','#efe0bc','#a38a72'));
        });
        const body='M-87 -74 Q-89 -94 -71 -97 Q-47 -94 -21 -96 C-1 -97 10 -108 26 -97 Q43 -74 26 -56 L22 -51 21 -55 Q-6 -40 -35 -53 Q-45 -58 -59 -54 Q-86 -46 -87 -74Z';
        fill(body,grad(-102,-47,'#ddc49e',shade===2?'#866c54':'#775440','#4c352c','#392b25','#e1cfad'));
        fill('M-87 -76 Q-89 -92 -72 -96 Q-58 -94 -58 -71 L-68 -79 -63 -68 -76 -77 -72 -71Z','#f1dfbf');
        fill('M-49 -59 Q-30 -57 -19 -58 Q1 -58 20 -65 L17 -53 Q-9 -41 -49 -59','#f2dfba');
        pelage(body,[-88,-101,120,58],5,-.78);
        // The neck sweeps from the shoulder towards the snow, maintaining its length.
        place(15,base,angle,()=>{
          const ruff='M-9 -18 Q14 -28 55 -10 L56 11 42 13 29 21 31 17 11 28 14 23 -3 30 0 25 -18 24 Q-7 7 -9 -18Z';
          fill(ruff,grad(-23,27,'#7b5a43','#ccb596','#fcf1d8','#d2b994','#866b56'));
          pelage(ruff,[-17,-23,75,52],6,-.69);
          stroke('M39 -10 Q21 -17 1 -17','#fae6bca8',.82);
        });
        place(...head,()=>{
          place(0,-8,.16+.41*action,()=>antler(false),.84,1);
          const face='M-14 0 Q-14 -16 3 -16 C17 -15 16 -4 26 0 L41 5 Q48 11 42 20 L33 21 14 14 Q-10 13 -14 0Z';
          fill(face,grad(-16,21,'#b6936f','#684632','#896147','#ead3b3'));
          fill('M11 0 Q26 7 37 6 L41 17 Q27 12 11 0','#41302a');
          pelage(face,[-14,-16,59,37],3.7,-.32);
          fill('M33 6 Q42 2 45 9 L44 14 Q39 16 34 13Z','#2f2321');
          oval(42,10,2.3,1.4,'#171214',-.33);
          stroke('M26 14 Q38 19 43 16','#3b2922',1.34);
          stroke('M6 -4 Q11 -9 16 -4','#efd6aa',1.55);
          eye(12-z*4,-2,2.17,'#97683e');
          place(-2,-12,-.085+.41*action,()=>antler(true),1+z*.14,1);
          place(-6,-7,.18*look,()=>{
            fill('M2 2 Q-8 -16 -26 -12 Q-19 6 2 2',grad(-12,2,'#d9bd90','#5d4031','#b89672'));
            stroke('M-19 -9 L-5 -2','#e1c5a2',1.72);
          });
        });
      });
      legs(true,y);
    }
    function heron(){
      for(const near of [false,true]){
        // Both feet stay planted as the bird strikes.
        const dx=near?6:-7,dy=0;
        const x=-42+(near?-1:1)*z*9;
        const knee=[x-12+.4*dx+.5*dy,-47+dy*.71+y*.53],toe=[x+dx,dy-2];
        const color=near?['#51402b','#c9ac63','#705836']:['#423427','#837247','#413729'];
        bone([x,-91+y],knee,3.6,2,color);bone(knee,toe,2,1.55,color);
        oval(...knee,2.72,3.33,color[1]);
        if(fine)for(let j=1;j<28;j++){
          const u=j/28;
          oval(knee[0]*(1-u)+toe[0]*u,knee[1]*(1-u)+toe[1]*u,1.55,.34,j%2?'#eed89568':'#6e421760',-.15);
        }
        place(...toe,dy*-.028,()=>{
          for(const [x,h] of [[-10,2.1],[12,-1.7],[19,1],[11,3.7]]){
            const toe=curve(0,0,.29*x,-1.67,.7*x,h+.57,x,h);
            stroke(toe,color[0],1.99);stroke(toe,color[1],1.41);
            stroke(curve(x,h,x+.46*Math.sign(x),h-.45,x+1.52*Math.sign(x),h+.3,x+1.88*Math.sign(x),h+1.51),'#49362b',.63);
            if(fine)for(let k=1;k<10;k++){
              const a=k*.1,b=1-a;
              oval((.87*b*b*a+2.1*a*a*b+a*a*a)*x,-5.01*b*b*a+3*a*a*b*(h+.57)+a*a*a*h,.21,.6,k%3?'#e7ce858c':'#684826ad',-.26);
            }
          }
        });
      }
      place(-42,-94+y,.24*action,()=>{
        fill('M-18 -14 L-60 0 -45 1 -53 5 -13 12Z','#253446');
        fill('M-33 -6 Q-27 27 2 19 L6 22 10 20 17 22 17 17 Q54 20 53 -2 Q29 -28 -33 -6Z',
          grad(-10,22,'#6f8292','#d6dcd9','#f7f1e5','#767c7c'));
        fill('M-21 11 Q-18 23 -9 31 L-7 27 -4 31 Q1 23 5 12Z','#b5bfc6');
        const wing='M-55 3 C-41 -14 0 -34 27 -15 Q43 1 20 11 Q-6 17 -34 10 L-47 9 -42 6 -57 6Z';
        fill(wing,grad(-22,15,'#c2d4dd','#8ca1b2','#4f657c','#26374b'));
        for(let i=0;i<8;i++){
          place(i*6-31,1-i*.53,-.38+i*.032,()=>{
            fill('M-22 0 Q-1 -13 9 -3 Q10 6 -22 0Z',grad(-7,3,'#acbfce','#617b93','#34475b'));
            stroke('M-19 .1 Q1 -2 5 -4','#e8ebdf75',.68);
          });
        }
        pelage(wing,[-49,-21,80,34],2.35,-1.85);
        fill('M21 -13 Q39 -12 42 2 Q38 11 27 12 Q32 2 21 -13','#202f40');
      });
      const [x,h]=head;
      const neck=curve(3,-93+y,20,-96+y+action*8,x-42+7*action,h+50-70*action,
        x-20,h+29-43*action,x-9,h+10-21*action,x-12+5*action,h+4-14*action,x,h);
      stroke(neck,'#5a6771',15);
      stroke(neck,grad(-161,-71,'#f8f2e4','#c7cfce','#f1f1e5','#aeb6bc'),13.7);
      c.save(); c.translate(3,-.5);stroke(neck,'#fffbea',3.3);c.restore();
      c.save(); c.setLineDash([3.4,5.5]); stroke(neck,'#394654',1.75); c.restore();
      place(0,-93+y,action*-.57,()=>{
        fill('M-9 -6 Q-4 5 -15 29 L-4 17 -5 26 6 13 5 21 Q19 10 12 -6Z',
          grad(-6,24,'#dde4df','#fffbeb','#8d9eaa'));
        stroke('M3 1 Q6 10 -4 19 M8 -3 Q11 7 5 13 M-3 4 L-6 13','#394758',1.65);
      });
      place(...head,()=>{
        fill('M-11 2 Q-10 -13 9 -10 L21 -3 19 4 Q8 11 -8 7Z',grad(-11,9,'#fffff2','#eaece5','#bbc3c4'));
        fill('M-44 11 Q-27 1 -14 -1 Q-10 -12 7 -7 L12 -3 Q-1 -3 -8 3 Q-25 3 -44 11Z','#1c2938');
        stroke('M-7 -3 Q-27 -2 -38 12','#162434',1.35);
        fill('M12 -3 L24 -4 60 1 22 2 14 1Z',grad(-4,2,'#fff0a8','#eba83a','#795224'));
        fill('M12 2 L60 1 19 6Z',grad(1,6,'#d5963e','#efca75'));
        stroke('M12 2 L60 1','#80502b',.59);
        if(fine){
          stroke('M19 -2.5 L26 -3.25 56 .8 M22 2.1 L53 1.5','#fff3b5',.53);
          stroke('M22 4.7 L48 2.6','#986131',.36);
          for(let j=0;j<21;j++){
            const x=13*sin(j*14)-1.8, y=4.4*cos(j*3);
            stroke(curve(x,y,x-2.3,y+.04,x-4.3,y+.49,x-5.62,y+1.14),j%3?'#ffffff9e':'#7a899564',.27);
          }
          stroke('M3 1 Q10 5 13 -.6 L19 -.5','#96a18d',1.13);
        }
        eye(9-z*3,-2,2.36,'#ffdf59');
        oval(24,-1.8,2.46,.48,'#87572b');
      });
    }
    c.save();
    c.lineJoin=c.lineCap='round';
    c.scale(side,1);
    if(primate)notharctus();
    else if(cat)machairodus();
    else if(deer)reindeer();
    else if(id==='heron')heron();
    c.restore();
  };
  window.paintCeno.beakPoint=(t,pose)=>{
    const {head:[x,h,a],side}=joints('heron',t,pose);
    return [(x+60*cos(a)-sin(a))*side,h+60*sin(a)+cos(a)];
  };
  window.paintCeno.inspectPoint=function(id,t,pose,i){
    const {primate,cat,deer,head,foot,y,z,side}=joints(id,t,pose||{});
    if(i===2){
      if(id==='heron')return [(-32-9*z)*side,-8];
      const f=foot(true,true);
      return [(f.footX-z*f.depth+(primate?2:deer?1:3))*side,primate?.62*f.fy-1.4:f.fy-(deer?5.3:4)];
    }
    const [x,h,a]=head;
    const [u,v]=primate?[14,-1]:cat?[25,12.9]:deer?[-4,-51]:[33,0];
    return [(x+u*cos(a)-v*sin(a))*side,(id==='heron'?0:y)+h+u*sin(a)+v*cos(a)];
  };
})();
