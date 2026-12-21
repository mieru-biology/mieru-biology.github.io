// Original schematic silhouettes for teaching continental drift. These show the
// relative grouping of major continental blocks, not ancient shorelines. The
// view is equatorial. Longitudes are relative, especially in the early scenes.
(() => {
  'use strict';
  window.GLOBE_REFS = [
    ['シドニー大学 EarthByte｜過去10億年間の大陸移動の復元', 'https://www.earthbyte.org/extending-full-plate-tectonic-models-into-deep-time-linking-the-neoproterozoic-and-the-phanerozoic/'],
    ['米国地質調査所｜古生代の大陸と環境', 'https://www.usgs.gov/youth-and-education-in-science/paleozoic/'],
    ['米国地質調査所｜超大陸パンゲアの分裂', 'https://www.usgs.gov/faqs/what-was-pangea'],
    ['米国地質調査所｜中生代の大陸と環境', 'https://www.usgs.gov/youth-and-education-in-science/mesozoic'],
    ['米国地質調査所｜新生代の大陸と環境', 'https://www.usgs.gov/youth-and-education-in-science/cenozoic']
  ];
  window.GLOBE_NOTES = [
    '初期の地殻の多くは、その後の地質活動で姿を変えました。生命が誕生した場所も当時の陸地の広がりも未解明のため、地図は示していません。',
    '古い岩石に残る微生物の活動の痕跡から、当時の海の環境を知ることができます。世界全体の大陸配置には不確実な点が多く、地図は省略しました。',
    '当時の大陸の位置を推定する手がかりの一つは、岩石に記録された地磁気の向きです。復元案によって大陸の位置が異なるため、地図は省略しました。',
    '多細胞化はさまざまな生物の系統で、異なる時期に起こりました。この場面は特定の年代を表さないため、一つの大陸配置に絞っていません。',
    '超大陸ロディニアが分裂した後、複数の大陸が集まり、ゴンドワナ大陸の形成が進みました。当時の配置には複数の復元案があります。',
    '南半球を中心に大きなゴンドワナ大陸が広がりました。現在の北アメリカのもとになった大陸は赤道付近にあり、その一部は浅い海に覆われていました。',
    'ゴンドワナ大陸のうち、現在の北アフリカにあたる地域は南極付近にありました。オルドビス紀末には氷床が広がり、海面が低下しました。',
    '現在の北アメリカと北ヨーロッパのもとになった大陸が衝突し、その間の海が閉じていきました。南半球にはゴンドワナ大陸が広がっていました。',
    '赤道付近には北アメリカとヨーロッパのもとになった大陸、北にはシベリア、南にはゴンドワナがありました。これらの大陸は互いに近づきました。',
    '石炭紀後半にはゴンドワナ大陸と赤道付近の大陸が衝突し、超大陸パンゲアの形成が進みました。南極に近い地域では氷床が発達しました。',
    '陸地の大部分がつながり、超大陸パンゲアが南北に長く広がりました。周囲の広大な海から遠く離れた内陸部には、乾燥した地域がありました。',
    '超大陸パンゲアの東側にはテチス海が広がっていました。三畳紀の後半には、後に大西洋となる地域で大陸を引き裂く動きが進みました。',
    '北アメリカとアフリカの間に、初期の大西洋が広がり始めました。南アメリカとアフリカはまだつながっていました。白亜紀と比べてみましょう。',
    '南アメリカとアフリカの分離が進み、南大西洋が広がりました。インドは南半球から北上を続け、アジアとの間の海が次第に狭くなりました。',
    '北上していたインドがアジアと衝突し、ヒマラヤ山脈の隆起が進みました。オーストラリアは南極大陸から離れて北へ移動しました。',
    '大陸の配置は現在に近づきました。新第三紀の終わりごろには、南北アメリカを結ぶパナマ地峡が形成され、陸上動物の移動経路ができました。',
    '大陸の位置は現在とほぼ同じです。氷期には海面が低下し、アジアと北アメリカの間など、現在は海になっている場所に陸地が現れました。'
  ];

  // Short polygon descriptions: alternating longitude and latitude in degrees.
  const shift = (p, dx, dy) => p.map((v, i) => v + (i % 2 ? dy : dx));
  const laurentia = [-26,1,-24,12,-19,16,-10,13,-7,19,2,16,6,21,10,14,19,12,18,7,22,5,25,-1,21,-3,16,-10,11,-9,7,-17,-4,-20,-9,-16,-14,-16,-16,-9,-25,-7,-23,-1];
  const baltica = [-15,-4,-10,4,-2,12,5,8,12,10,16,-1,9,-9,2,-12,-6,-9];
  const siberia = [-19,5,-13,9,-8,14,-3,12,3,14,9,9,14,10,19,1,14,-10,8,-8,2,-12,-3,-6,-14,-8,-14,-4,-17,0];
  const east = [55,8,59,21,69,25,77,19,85,23,94,15,90,2,82,2,80,-11,69,-10,68,-3,60,-2];
  const gondwana = [-70,-45,-55,-35,-37,-36,-28,-32,-25,-26,-10,-22,-6,-17,4,-19,10,-13,28,-19,36,-14,50,-7,60,-8,63,3,72,6,84,19,94,12,97,3,108,-3,104,-9,112,-16,99,-27,83,-27,75,-31,79,-42,66,-43,57,-57,38,-59,21,-70,-5,-77,-30,-69,-52,-68,-56,-58,-73,-54];
  const euramerica = [-58,12,-54,22,-40,22,-33,15,-29,19,-12,14,-10,20,-3,19,5,12,17,15,26,6,20,-2,11,-6,2,-5,-5,-10,-14,-10,-20,-17,-33,-14,-37,-8,-43,-11,-57,-1];
  const pNorth = [-60,34,-53,43,-41,41,-33,49,-17,47,-4,57,8,53,13,59,26,58,40,68,52,63,69,70,88,62,105,65,123,54,113,46,90,43,80,35,59,36,47,28,39,29,35,22,20,21,9,19,2,20,-8,6,-19,6,-22,-4,-32,1,-36,0,-43,9,-44,15,-51,12,-55,16];
  const pSouth = [-42,-7,-35,6,-24,5,-21,9,-16,15,-9,14,-5,8,4,3,12,6,21,-1,32,-2,35,-6,43,-7,51,-15,46,-18,43,-25,52,-30,64,-29,73,-38,93,-33,114,-42,123,-52,110,-59,88,-61,76,-70,43,-76,19,-72,9,-61,-10,-61,-20,-52,-22,-41,-32,-35,-33,-27,-43,-21,-39,-15];
  const africa = [-17,22,-12,28,-9,32,-6,35,9,37,12,33,17,31,21,33,24,32,33,31,36,24,39,19,43,12,51,12,48,5,41,-3,40,-11,34,-19,36,-23,33,-28,28,-32,18,-35,14,-29,12,-17,13,-12,8,-4,9,4,6,4,0,6,-9,5,-16,12,-17,15,-16,18];
  const south = [-81,8,-74,12,-63,11,-59,8,-51,4,-49,0,-44,-2,-40,-2,-35,-6,-38,-14,-39,-18,-42,-23,-48,-25,-52,-33,-58,-35,-56,-38,-62,-41,-64,-46,-68,-51,-66,-55,-71,-54,-74,-51,-75,-44,-73,-41,-71,-29,-71,-19,-76,-14,-81,-6,-79,1];
  const north = [-168,65,-159,71,-138,69,-125,72,-110,69,-96,74,-77,73,-78,65,-91,61,-88,54,-80,52,-76,61,-67,60,-53,47,-66,44,-76,36,-81,25,-85,30,-94,29,-97,20,-90,18,-86,22,-83,15,-85,12,-94,15,-105,20,-114,29,-122,38,-126,52,-140,60,-150,59,-161,55,-156,62];
  const eurasia = [-10,36,-9,44,-2,44,-5,49,6,54,10,58,4,60,15,68,30,71,36,66,52,69,64,68,78,73,100,77,112,73,139,72,160,69,180,68,190,65,177,61,161,60,156,51,150,59,139,54,135,44,129,36,122,40,121,31,113,22,106,20,108,11,104,10,99,18,96,18,91,23,87,25,81,25,71,25,65,25,58,26,51,30,46,36,37,36,27,40,29,44,18,45,16,39,12,44,6,44,0,39];
  const arabia = [35,31,46,32,51,25,57,24,59,19,46,12,40,20];
  const india = [67,25,75,31,89,27,88,21,81,15,78,7,75,10,71,20];
  const australia = [113,-23,121,-20,127,-14,134,-12,141,-17,143,-11,153,-26,149,-36,140,-38,134,-32,128,-31,116,-35];
  const antarctica = [-180,-77,-150,-72,-122,-74,-95,-72,-64,-63,-68,-74,-43,-78,-8,-70,35,-69,50,-66,67,-70,92,-66,112,-67,132,-66,160,-70,165,-78,180,-77,180,-90,-180,-90];
  const greenland = [-72,79,-51,83,-23,82,-13,75,-21,70,-44,59,-53,61,-59,73];
  const panama = [-86,13,-82,10,-77,8,-78,6,-84,8];
  const islands = [[-9,50,0,51,-5,59], [131,32,140,36,145,44,141,36,135,33], [43,-16,50,-12,47,-24,43,-25], [95,5,106,-6,102,-5], [109,0,117,7,118,-3,112,-4], [131,-3,142,-3,150,-9,140,-8]];
  const oceanIslands = [[117,13,123,19,135,18,134,9,124,6],[98,32,110,37,118,31,112,25,103,26]];
  const layouts = [
    null, null, null, null,
    [shift(laurentia,-43,-15),shift(baltica,-7,-35),shift(siberia,5,9),
      [-37,-60,-27,-49,-15,-56,5,-48,24,-36,31,-45,39,-54,23,-67,4,-75,-20,-70],
      [21,-15,30,1,47,4,52,-7,65,-15,54,-28,44,-26,38,-36,23,-25],shift(east,21,4)],
    [shift(laurentia,-47,0),shift(baltica,-6,-18),shift(siberia,8,8),shift(gondwana,23,-9),...oceanIslands],
    [shift(laurentia,-42,1),shift(baltica,-2,-13),shift(siberia,23,19),shift(gondwana,0,-11),...oceanIslands],
    [shift(euramerica,-4,-4),shift(siberia,27,30),shift(gondwana,-4,-6), ...oceanIslands],
    [euramerica,shift(siberia,34,32),shift(gondwana,-8,-2),shift(east,4,3)],
    [shift(euramerica,-4,7),shift(siberia,31,31),shift(gondwana,-7,16),shift(east,11,2)],
    [shift(pNorth,0,-6),shift(pSouth,0,-7),shift(east,8,1),...oceanIslands],
    [pNorth,pSouth,shift(east,9,7),...oceanIslands],
    [shift(pNorth,-13,12),shift(pSouth,3,-10),shift(east,18,13),shift(oceanIslands[0],8,1)],
    [shift(north,36,3),shift(greenland,27,4),shift(south,26,-8),shift(africa,-3,-11),shift(arabia,-5,-13),
      shift(eurasia,-12,6), shift(india,-15,-47), shift(australia,-17,-32),antarctica,shift(islands[2],-2,-13)],
    [shift(north,13,4),shift(greenland,12,1),shift(south,12,-4),shift(africa,-4,-6),shift(arabia,-5,-6),
      eurasia,shift(india,-3,-5),shift(australia,-12,-17),antarctica,shift(islands[2],-4,-6)],
    [north,greenland,south,africa,arabia,eurasia,india,shift(australia,-2,-4),antarctica,...islands],
    [north,greenland,south,africa,arabia,eurasia,india,australia,antarctica,panama,...islands]
  ];

  // Clip unwrapped surface coordinates to the near hemisphere. Subdivision also
  // follows the visible limb instead of joining opposite shorelines by a chord.
  const rad = Math.PI / 180;
  function clip(poly, bound, side) {
    const next = [];
    for (let i=0, n=poly.length; i<n; i+=2) {
      const j=(i+2)%n, x=poly[i], y=poly[i+1], u=poly[j], v=poly[j+1];
      const inside=(x-bound)*side>=0;
      if(inside) next.push(x,y);
      if(inside !== ((u-bound)*side>=0)) next.push(bound,y+(v-y)*(bound-x)/(u-x));
    }
    return next;
  }
  function project(c,p,closed=true) {
    for (let i=0,n=p.length;i<n;i+=2) {
      const j=(i+2)%n, x=p[i],y=p[i+1],dx=p[j]-x,dy=p[j+1]-y;
      const steps=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/3);
      if(i===0)c.moveTo(100*Math.cos(y*rad)*Math.sin(x*rad),-100*Math.sin(y*rad));
      if(!closed&&j===0)break;
      for(let k=1;k<=steps;k++) {
        const phi=(y+dy*k/steps)*rad;
        c.lineTo(100*Math.cos(phi)*Math.sin((x+dx*k/steps)*rad),-100*Math.sin(phi));
      }
    }
    if(closed)c.closePath();
  }
  window.drawGlobe = function(c,index,rotation=0) {
    const masses=layouts[index];
    if(!masses)return;
    const angle=(rotation/rad%360+540)%360-180+(index>=13?29:0);
    c.save();
    c.beginPath(); c.arc(0,0,100,0,2*Math.PI);c.clip();
    const ocean=c.createLinearGradient(-40,-100,20,100);
    ocean.addColorStop(0,'#397b92');ocean.addColorStop(.55,'#195975');ocean.addColorStop(1,'#2d7383');
    c.fillStyle=ocean;c.fillRect(-100,-100,200,200);
    c.lineJoin='round';
    const land=c.createLinearGradient(-60,-85,60,85);
    land.addColorStop(0,'#d8deb3');land.addColorStop(.56,'#d9c89a');land.addColorStop(1,'#baae86');
    const faces=[];
    for(const poly of masses)for(const copy of [-360,0,360]){
      const p=clip(clip(shift(poly,angle+copy,0),-90,1),90,-1);
      if(p.length>=6)faces.push(p);
    }
    c.lineWidth=3;c.strokeStyle='#539ba0';
    for(const p of faces){c.beginPath();project(c,p);c.stroke();}
    c.fillStyle=land;
    for(const p of faces){c.beginPath();project(c,p);c.fill();}
    c.beginPath();
    for(let x=(angle%30+30)%30-90;x<=90;x+=30)project(c,[x,-90,x,90],false);
    for(const y of [-60,-30,30,60])project(c,[-90,y,90,y],false);
    c.lineWidth=.6;c.strokeStyle='rgba(235,255,252,.28)';c.stroke();
    c.beginPath();c.moveTo(-100,0);c.lineTo(100,0);
    c.setLineDash([3,2]);c.strokeStyle='rgba(253,255,249,.74)';c.lineWidth=.9;c.stroke();c.setLineDash([]);
    const shade=c.createRadialGradient(-35,-44,0,-12,-15,119);
    shade.addColorStop(0,'rgba(248,253,246,.23)');shade.addColorStop(.57,'rgba(188,219,209,0)');
    shade.addColorStop(.83,'rgba(1,37,48,.18)');shade.addColorStop(1,'rgba(1,28,39,.48)');
    c.fillStyle=shade;c.fillRect(-100,-100,200,200);
    c.beginPath();c.arc(0,0,99.35,0,2*Math.PI);c.strokeStyle='rgba(10,62,77,.42)';c.lineWidth=1.3;c.stroke();
    c.restore();
  };
})();
