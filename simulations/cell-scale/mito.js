/* Mitochondrial section. The crista lumen is continuous with the
   intermembrane space. The lower edge of the central crista is at (500,10). */
function paintMito(c) {
  c.save();
  c.lineJoin = c.lineCap = 'round';
  const outer = [
    [7,17],[7,-90,113,-149,233,-163],[370,-180,460,-216,618,-216],
    [832,-216,993,-125,993,24],[993,149,882,212,743,212],
    [581,212,525,155,398,167],[285,177,241,206,153,177],[61,147,7,92,7,17]
  ];
  const inner = [
    [44,17],[44,-46,102,-88,142,-99],
    [157,-104,161,-94,159,-77],[152,-38,146,2,164,37],
    [174,55,201,47,196,27],[185,-16,186,-56,195,-93],
    [201,-117,216,-125,262,-129],
    [284,-131,284,-121,281,-99],[277,-67,275,-7,294,58],
    [301,82,338,75,332,50],[319,-5,312,-73,323,-116],
    [328,-137,337,-142,364,-147],
    [387,-151,405,-157,409,-131],[413,-100,403,-57,416,-22],
    [426,6,447,10,473,10],[487,10,531,10,543,10],
    [572,10,572,-27,543,-27],[520,-27,505,-23,490,-24],
    [462,-25,452,-36,450,-62],[448,-87,454,-103,452,-143],
    [451,-166,459,-168,503,-173],[556,-179,597,-180,621,-179],
    [649,-178,651,-166,642,-139],[625,-90,619,-9,627,53],
    [633,94,672,88,669,50],[664,-25,663,-69,683,-138],
    [690,-162,700,-174,733,-167],[763,-161,784,-154,800,-146],
    [818,-138,815,-128,806,-108],[793,-80,780,-31,782,0],
    [784,28,816,27,819,3],[824,-33,833,-75,850,-99],
    [859,-113,867,-109,881,-100],[928,-69,955,-21,955,25],
    [955,65,932,96,910,111],[894,122,886,114,885,98],
    [884,54,897,15,904,-10],[911,-36,879,-46,869,-20],
    [855,17,846,56,849,111],[851,149,829,170,771,172],
    [746,173,739,161,737,133],[734,80,742,4,754,-46],
    [762,-79,725,-84,717,-56],[702,-8,695,60,697,127],
    [698,156,690,171,666,168],[646,166,636,164,622,161],
    [593,155,594,147,597,120],[600,93,606,74,604,46],
    [602,20,569,21,567,47],[564,83,555,123,548,133],
    [541,144,529,141,508,136],[484,132,453,129,437,129],
    [417,129,414,116,413,99],[411,59,399,9,388,-24],
    [379,-51,345,-42,351,-14],[361,26,372,76,372,107],
    [372,131,355,135,341,137],[316,141,291,146,279,146],
    [259,147,257,135,254,120],[248,85,246,31,251,-8],
    [255,-39,221,-43,216,-16],[209,23,208,70,215,125],
    [218,144,209,150,188,146],[106,129,44,81,44,17]
  ];
  const trace = path => {
    c.beginPath(); c.moveTo(...path[0]);
    for(let i=1;i<path.length;i++) c.bezierCurveTo(...path[i]);
    c.closePath();
  };
  const fill = color => { c.fillStyle=color; c.fill(); };
  const line = (width,color) => { c.lineWidth=width; c.strokeStyle=color; c.stroke(); };
  const linear = (...stops) => {
    const g=c.createLinearGradient(455,215,545,-215);
    stops.forEach(([p,k]) => g.addColorStop(p,k)); return g;
  };
  const oval = (x,y,rx,ry,a,col) => {
    c.beginPath();c.ellipse(x,y,rx,ry,a,0,Math.PI*2);fill(col);
  };
  let seed=3477;
  const rnd=() => ((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  // A continuous, shaded space inside the outer membrane.
  trace(outer);
  fill(linear([0,'#ffd695'],[.48,'#ffbf75'],[1,'#f68b4a']));
  c.save(); c.clip();
  line(42,'#d26b332b'); line(29,'#be532728');
  trace(inner);
  line(29,'#fd9a582a'); line(21,'#cd5d3330'); line(16,'#cb522d22');
  for(let i=0;i<850;i++){
    const x=40+rnd()*920,y=rnd()*398-199,r=.65+rnd()*1.7;
    oval(x,y,r,r,0,i%2?'#fff4cd52':'#cd5e242d');
  }
  c.restore();
  // Matrix, lit from the upper left after the viewer flips y.
  trace(inner);
  fill(linear([0,'#ffdfaf'],[.36,'#fff2d9'],[.67,'#ffe9c7'],[1,'#ffc593']));
  c.save(); c.clip();
  line(41,'#f68c5920');line(31,'#ef755525');line(21,'#c8563b25');line(15,'#e1734c36');
  for(let i=0;i<2100;i++){
    const x=35+rnd()*930,y=rnd()*386-193,r=.5+rnd()*1.9;
    oval(x,y,r,r,0,['#ffffffb3','#db7e4f42','#d48b483b','#fffaf09c'][i%4]);
  }
  for(let i=0;i<154;i++){
    const x=55+rnd()*890,y=rnd()*334-167,r=1.6+rnd()*2.3;
    oval(x,y,r,r*.94,0,'#b35d415c');
    oval(x-r*.23,y-r*.24,r*.66,r*.61,0,'#fff2d798');
  }
  c.restore();
  // Two distinct membrane profiles with a fine highlight.
  trace(inner);
  line(12,linear([0,'#cc542e'],[.5,'#d35c34'],[1,'#ac4428']));
  line(8.5,linear([0,'#ff9b5f'],[.5,'#ff8056'],[1,'#eb5c39']));
  c.save();c.translate(-1,1.65);trace(inner);line(3.1,'#ffcc995e');c.restore();
  trace(outer);
  line(14,linear([0,'#d57e31'],[.53,'#ce6024'],[1,'#af4c1b']));
  line(10.2,linear([0,'#ffe395'],[.39,'#ffb94a'],[1,'#ff912e']));
  c.save();c.translate(-1,1.7);trace(outer);line(4.1,'#ffebadab');c.restore();
  // Reflections follow the natural curvature of the section.
  c.beginPath(); c.moveTo(50,99);c.bezierCurveTo(103,154,195,187,254,171);
  c.moveTo(352,157);c.bezierCurveTo(415,147,481,151,536,162);
  c.moveTo(640,186);c.bezierCurveTo(693,196,762,204,810,190);
  line(4.7,'#fff4c99c');
  c.restore();
}
