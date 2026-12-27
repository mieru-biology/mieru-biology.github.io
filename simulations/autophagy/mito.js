/* Longitudinal section. Each crista is a fold of the same inner membrane. */
function paintMito(ctx) {
  const c=ctx, tau=Math.PI*2;
  c.save();
  c.lineJoin=c.lineCap='round';
  const path=d=>new Path2D(d);
  function fill(p,color){c.fillStyle=color;c.fill(p)}
  function edge(p,w,color,dx=0,dy=0){c.save();c.translate(dx,dy);c.strokeStyle=color;c.lineWidth=w;c.stroke(p);c.restore()}
  function tint(g,stops){for (let i=0;i<stops.length;i++)g.addColorStop(i/(stops.length-1),stops[i]);return g}
  function linear(a,b,d,e,...colors){return tint(c.createLinearGradient(a,b,d,e),colors)}
  function radial(x,y,r,...colors){return tint(c.createRadialGradient(x,y,0,x,y,r),colors)}
  function soften(path,base,extent,col,dx=0,dy=0){
    for(let i=0;i<13;i++){
      let t=i/12;
      edge(path,base+extent*t,col,dx*t,dy*t);
    }
  }
  function dot(x,y,r,col){c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=col;c.fill()}
  let seed=521;
  function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
  const shell=path('M-105 2 C-104 -25 -82 -44 -57 -51 C-22 -62 10 -58 36 -50 C51 -45 60 -49 76 -43 C98 -35 108 -14 104 12 C100 39 78 58 52 56 C36 55 25 47 13 41 C-4 32 -17 33 -32 42 C-54 56 -78 53 -93 35 C-102 24 -106 14 -105 2Z');
  const gap=path('M-101 1 C-100 -23 -78 -41 -56 -47 C-22 -57 9 -54 34 -46 C49 -41 60 -45 74 -39 C94 -31 102 -13 97 10 C93 31 76 48 51 47 C37 46 28 38 15 32 C-4 23 -19 24 -35 34 C-56 46 -75 43 -89 28 C-97 19 -102 10 -101 1Z');
  const folds=path(`M-94 2
    C-94 -11 -87 -22 -78 -29
    C-70 -35 -73 -25 -77 -17 C-82 -8 -84 0 -80 11
    C-78 17 -72 15 -74 9 C-78 -2 -73 -12 -70 -20 C-65 -31 -68 -36 -59 -38
    C-51 -41 -45 -43 -43 -40
    C-39 -35 -47 -28 -47 -15 C-47 -4 -39 4 -42 15
    C-44 23 -37 23 -35 16 C-32 5 -40 -6 -40 -14
    C-40 -26 -31 -34 -36 -41 Q-38 -45 -29 -45
    C-19 -46 -12 -45 -12 -40 C-11 -31 -22 -22 -14 -10 C-10 -4 -16 2 -10 6
    C-3 9 -1 -3 -7 -13 C-12 -28 0 -32 -5 -42 Q-6 -45 1 -44
    C16 -43 27 -39 28 -36
    C29 -29 20 -29 22 -17 C23 -11 30 -8 29 2
    C27 16 36 14 37 5 C38 -6 30 -11 29 -18 C28 -26 38 -28 35 -36
    Q34 -38 40 -37 C48 -36 54 -37 59 -35
    C65 -31 57 -24 58 -15 C59 -5 66 2 59 19
    C56 26 63 29 67 21 C74 7 66 -6 65 -14 C63 -23 71 -26 68 -32
    Q67 -34 72 -32 Q84 -27 87 -17
    C89 -12 77 -11 78 4 C78 12 84 12 84 5 Q84 -4 88 -6 Q90 -7 90 -3
    C91 18 80 32 64 37
    C57 40 51 42 51 36 C52 21 57 16 51 1
    C47 -9 54 -19 48 -21 C41 -23 39 -10 44 3 C50 20 41 24 44 34
    C45 39 39 37 32 33
    C23 29 19 27 21 20 C24 5 13 -3 13 -12 C13 -18 19 -25 14 -27
    C9 -30 3 -19 6 -9 C10 2 17 10 13 19 Q12 24 5 22
    C-5 19 -12 19 -17 20
    C-24 21 -16 10 -21 -6 C-25 -16 -19 -26 -25 -27
    C-30 -28 -33 -16 -29 -5 C-24 9 -28 12 -28 21
    C-28 26 -40 29 -49 33
    C-56 36 -50 24 -54 8 C-57 -3 -49 -9 -55 -12
    C-62 -15 -66 0 -62 10 C-58 24 -59 33 -64 33
    C-81 31 -94 15 -94 2Z`);

  fill(shell,linear(-16,-56,11,56,'#ffb553','#ff552b','#f13720','#e62b21','#b21e22'));
  edge(shell,1.1,linear(0,-55,0,55,'#d94d26','#b9281a','#89151c'));
  c.save();c.clip(shell);
  fill(shell,radial(-66,-38,54,'#fff8bc','#ffbb4c93','#ff5b1500'));
  fill(shell,radial(78,-35,38,'#ffb64a','#ff863b74','#ff5b1500'));
  soften(shell,1,12,'#8f112014',-2,-2.5);
  soften(shell,.3,6,'#fff6b823',1.1,1.7);
  edge(shell,.85,'#fff3c4a6',1.15,1.35);
  edge(shell,.85,'#ffae6480',-1,-1.2);
  for(let i=0;i<2300;i++){
    const x=rand()*210-105,y=rand()*114-57;
    dot(x,y,.13+rand()*.46,rand()<.5?'#fff47b40':'#7c160f2f');
  }
  c.restore();
  edge(path('M-93 -24 Q-74 -48 -37 -52 M-23 -54 Q-8 -55 3 -53 M48 -44 Q68 -46 82 -37'),1.15,'#fff7ccbe');
  fill(path('M-92 28 Q-85 40 -72 44 Q-86 41 -92 28 M36 48 Q45 51 62 49 Q51 53 36 48 M99 -11 Q99 -17 93 -25 Q99 -21 99 -11'), '#ffbe7b70');
  c.translate(-1,-1.4);c.scale(.962,.927);
  soften(gap,1.5,8.5,'#ff702417',1,1);
  edge(gap,3,linear(-40,-45,10,46,'#ff9c3a','#ffa24f','#ff9a43'),.3,1);
  edge(gap,.85,'#ffdab4d6',.7,1.65);
  fill(gap,linear(-23,-48,6,42,'#531025','#b5221a','#9c1510','#8b151c'));
  c.save();c.clip(gap);
  soften(gap,1.5,10,'#3b031729',1,2);
  soften(folds,1,7.5,'#4a041028',1.9,2.3);
  soften(folds,1,6.5,'#ff7b2827',-1.15,-1.45);
  edge(folds,1.3,'#ff8039',-.25,-.55);
  c.restore();
  fill(folds,linear(-54,-39,14,45,'#b42711','#ff8a2c','#e13f10','#c02b13'));
  c.save();c.clip(folds);
  fill(folds,radial(-36,-14,74,'#ffbf43b7','#ffbb5300'));
  fill(folds,radial(56,16,31,'#ffa8458a','#ffa34d00'));
  for(let i=0;i<1250;i++){
    const x=rand()*184-92,y=rand()*92-46,r=.17+rand()**3*1.35;
    dot(x+.23,y+.45,r,'#8f211a5a');dot(x,y,r,rand()<.72?'#ffe89a99':'#a833179a');
    if(r>.65)dot(x-.22,y-.32,.4*r,'#fff8cbd1');
  }
  soften(folds,6,13,'#8a100f1b',1.25,2.1);
  soften(folds,4.8,5.4,'#8c240c14',.6,1.2);
  edge(folds,7.5,'#cc2a1c');
  soften(folds,3.2,3.9,'#ff751f75',.05,.1);
  soften(folds,1.1,4.3,'#ffb44061',-.36,-.52);
  soften(folds,.2,2.8,'#ffe38f2e',-.25,-.27);
  edge(folds,1.35,'#fffacc9d',.04,.1);
  c.restore();
  edge(folds,1.4,'#ffba59');
  edge(folds,.65,'#ffef97',-.2,-.22);
  edge(folds,.8,linear(-31,-55,32,39,'#ffdb7800','#fffacc93','#ffcf6f00','#ffef968a','#ffed8b00'),.22,.48);
  c.restore();
}
