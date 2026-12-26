'use strict';
// 760 × 440, top left origin. Free ATP(4−) / ADP(3−), ChEBI:30616 / 456216.
// Keep the shared atoms fixed when switching structures. The oxygen that
// bridges β and γ stays on ADP; only the terminal PO3 group is highlighted.
function drawNucleotide(c,kind,allAtoms=false){
  const atp=kind==='ATP';
  const base='#604697',sugar='#10745e',phosphate='#925411',bond='#31453f';
  c.save();
  c.lineJoin=c.lineCap='round';
  c.textAlign='center';c.textBaseline='middle';
  function label(text,x,y,ink,size=26,weight=650){
    c.font=weight+' '+size+'px system-ui, "Hiragino Sans", sans-serif';
    c.fillStyle=ink;c.fillText(text,x,y);
  }
  function line(x,y,X,Y,ink=bond,width=3.6){
    c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);
    c.strokeStyle=ink;c.lineWidth=width;c.stroke();
  }
  function face(points,fill){
    c.beginPath();
    for(const [x,y] of points)c.lineTo(x,y);
    c.closePath();c.fillStyle=fill;c.fill();
  }
  function heading(text,x,y,ink,bg){
    const w=text.length*23+32;
    c.fillStyle=bg;c.beginPath();c.roundRect(x-w/2,y-22,w,44,15);c.fill();
    label(text,x,y,ink,23,700);
  }
  function oxygen(x,y,neg=false){
    label('O',x,y,phosphate);
    if(neg)line(x+12,y-12,x+22,y-12,phosphate,3);
  }

  // A single resonance form with one P=O bond per phosphate.
  const gap=allAtoms?49:55, alpha=allAtoms?277:310,py=allAtoms?205:196;
  const start=alpha-gap*(atp?5:3)-10,finish=alpha+gap+9;
  const middle=(start+finish)/2;
  heading(atp?'リン酸基 3個':'リン酸基 2個',middle,40,phosphate,'#fff4d8');
  line(start,82,finish,82,'#c39754',2.4);
  for(const x of [start,finish])line(x,82,x,94,'#c39754',2.4);
  if(atp){
    c.fillStyle='#ffedaa';c.beginPath();c.roundRect(start-14,py-94,gap+59,188,33);c.fill();
  }
  for(let i=0;i<(atp?3:2);i++){
    const x=alpha-i*gap*2;
    const end=i===(atp?2:1);
    const ink=i===2?'#a94809':phosphate;
    label('P',x,py,ink,29,750);
    for(const dx of [-4,4])line(x+dx,py-17,x+dx,py-50);
    oxygen(x,py-67);
    line(x,py+17,x,py+50);oxygen(x,py+67,true);
    line(x+14,py,x+gap-15,py);oxygen(x+gap,py);
    line(x-14,py,x-gap+15,py);
    if(end)oxygen(x-gap,py,true);
    label('αβγ'[i],x,py+119,ink,29,700);
  }

  if(allAtoms){
    // Atom keys follow the purine and sugar numbering. Primes are implicit
    // in the sugar table. Every H is an explicit vertex, including both OH.
    function fragment(atoms,edges,ring,ink,bg){
      face(ring.split(' ').map(k=>atoms[k]),bg);
      for(const edge of edges.split(' ')){
        const [a,b]=edge.split(/[-=]/);
        const [x,y]=atoms[a],[X,Y]=atoms[b],length=Math.hypot(X-x,Y-y);
        const u=(X-x)/length,v=(Y-y)/length;
        for(const d of edge.includes('=')?[-3.6,3.6]:[0]){
          line(x+u*15-v*d,y+v*15+u*d,X-u*15-v*d,Y-v*15+u*d,bond,edge==='C2-C3'?6:3.1);
        }
      }
      for(const [name,[x,y]] of Object.entries(atoms))label(name[0],x,y,ink,24,680);
    }
    heading('アデニン',456,45,base,'#f1eafa');
    line(505,68,538,99,'#a492c9',2.4);
    fragment({
      N1:[703,132],C2:[703,187],N3:[655,215],C4:[607,187],C5:[607,132],
      C6:[655,104],N7:[555,115],C8:[522,160],N9:[555,203],
      N6:[655,52],H6a:[613,24],H6b:[697,24],H8:[469,160],H2:[744,211]
    },'N1-C2 C2=N3 N3-C4 C4=C5 C5-C6 C6=N1 C5-N7 N7=C8 C8-N9 N9-C4 C6-N6 N6-H6a N6-H6b C8-H8 C2-H2',
    'N1 C2 N3 C4 N9 C8 N7 C5 C6',base,'#f1eafa');
    heading('リボース',658,367,sugar,'#dcf5eb');
    line(545,336,583,360,'#62ae98',2.4);
    fragment({
      C1:[555,282],C2:[513,350],C3:[420,350],C4:[378,282],C5:[378,py],O4:[466,247],
      O2:[513,399],O3:[420,399],H2o:[558,420],H3o:[375,420],
      H1:[602,310],H2:[513,298],H3:[420,298],H4:[337,310],H5a:[378,151],H5b:[430,py]
    },'C1-C2 C2-C3 C3-C4 C4-O4 O4-C1 C4-C5 C1-H1 C2-H2 C3-H3 C4-H4 C5-H5a C5-H5b C2-O2 O2-H2o C3-O3 O3-H3o',
    'C1 C2 C3 C4 O4',sugar,'#dcf5eb');
    line(341,py,363,py); // O5′–C5′
    line(555,218,555,267); // N9–C1′
    c.restore();
    return;
  }

  // β-D-ribofuranose, Haworth projection. C2′–C3′ is the near edge.
  face([[418,266],[490,235],[562,266],[526,324],[454,324]],'#dcf5eb');
  line(380,py,397,py);
  label('C',418,py,sugar);label('H',438,py,sugar);label('2',454,py+7,sugar,18);
  line(418,py+17,418,266);
  line(418,266,475,241);label('O',490,235,sugar);line(505,241,562,266);
  line(562,266,526,324,sugar,4);line(418,266,454,324,sugar,4);
  line(454,324,526,324,sugar,7);
  for(const x of [454,526]){
    line(x,324,x,370);label('OH',x+10,388,sugar);
  }
  for(const [n,x,y] of [[1,584,269],[2,517,300],[3,463,300],[4,395,268],[5,397,166]]){
    label(n+'′',x,y,sugar,19,600);
  }
  line(552,309,592,339,'#62ae98',2.4);
  heading('リボース',668,339,sugar,'#dcf5eb');

  // Adenine. Fused C4=C5 bond and N9–C1′ glycosidic linkage.
  face([[620,112],[673,82],[726,112],[726,173],[673,203],[620,173],
    [562,192],[526,142],[562,93]],'#f1eafa');
  heading('アデニン',476,40,base,'#f1eafa');
  line(516,62,542,86,'#a492c9',2.4);
  line(562,209,562,266);
  label('N',562,192,base);label('N',562,93,base);
  line(553,179,526,142);line(526,142,553,106);line(538,142,560,113);
  line(578,98,620,112);line(620,173,578,187);
  line(620,112,620,173);line(629,119,629,166);
  line(620,112,673,82);line(673,82,673,43);
  label('N',673,26,base);label('H',694,26,base);label('2',710,34,base,18);
  line(673,82,712,104);line(673,93,707,112);
  label('N',726,112,base);line(726,129,726,173);
  line(726,173,687,195);line(717,167,683,186);
  label('N',673,203,base);line(659,195,620,173);
  c.restore();
}
