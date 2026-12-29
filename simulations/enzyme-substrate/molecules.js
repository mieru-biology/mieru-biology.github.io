/* Same scale, geometry and palette as 見える酵素反応速度.
   Coordinates are relative to the centre of the bound substrate. */
'use strict';
function enzymeSurfaces() {
  const pocket='M-96 -9 C-95 1 -92 9 -86 19 L-80 29 Q-72 43 -60 43 H-38 C-17 43 -17 11 0 11 C17 11 17 43 38 43 H60 Q72 43 80 29 L86 19 C92 9 95 1 96 -9';
  const bowl=' C101 -40 141 -38 149 3 C168 101 101 171 0 171 C-101 171 -168 101 -149 3 C-141 -38 -101 -40 -96 -9 Z';
  // In induced fit only, the lips of the unoccupied pocket are farther
  // apart. The centre stays fixed and the entire outline remains continuous.
  const openPocket='M-130 -3 C-129 9 -125 17 -117 26 L-107 37 Q-96 51 -78 51 H-46 C-18 51 -18 11 0 11 C18 11 18 51 46 51 H78 Q96 51 107 37 L117 26 C125 17 129 9 130 -3';
  const openBowl=' C138 -34 175 -26 177 17 C181 104 101 171 0 171 C-101 171 -181 104 -177 17 C-175 -26 -138 -34 -130 -3 Z';
  // Same path commands as the native shape. The pocket becomes wider,
  // shallower and asymmetric, and the body spreads out without breaking.
  const changedPocket='M-125 52 C-111 57 -98 64 -82 68 L-67 71 Q-57 73 -48 73 H-37 C-2 73 15 37 53 37 C69 37 77 42 92 42 H99 Q110 42 119 35 L126 29 C133 23 142 22 151 26';
  const changedBowl=' C183 40 205 65 192 96 C174 140 94 166 -6 163 C-118 160 -214 133 -193 75 C-183 47 -155 41 -125 52 Z';
  const contours=new Map();
  function outline(open) {
    // A negative value represents loss of the native structure, while
    // a positive one still represents the normal induced-fit movement.
    const index=Math.round(120*open);
    if(!contours.has(index)){
      function blend(a,b){
        if(index===0)return a;
        if(Math.abs(index)===120)return b;
        const pattern=/-?\d+(?:\.\d+)?/g, end=b.match(pattern);
        let n=0;
        return a.replace(pattern,v=>String(+v+(+end[n++]-v)*Math.abs(index)/120));
      }
      const top=blend(pocket,index<0?changedPocket:openPocket);
      contours.set(index,{rim:new Path2D(top),body:new Path2D(top+blend(bowl,index<0?changedBowl:openBowl))});
    }
    return contours.get(index);
  }
  const unitShape=new Path2D('M-38 -8 L-27 -26 Q-21 -36 -9 -36 H9 Q21 -36 27 -26 L38 -8 Q43 0 38 8 L27 26 Q21 36 9 36 H-9 Q-21 36 -27 26 L-38 8 Q-43 0 -38 -8Z');
  const otherShape=new Path2D('M-80 -9 Q-80 -34 -55 -34 H55 Q80 -34 80 -9 V-5 Q80 12 62 12 H38 C21 12 20 40 0 40 C-20 40 -21 12 -38 12 H-62 Q-80 12 -80 -5 Z');
  function paint(c,path,fill,edge){
    c.lineJoin='round';c.fillStyle=fill;c.fill(path);
    c.lineWidth=5;c.strokeStyle=edge;c.stroke(path);
  }
  function unit(c){paint(c,unitShape,'#ffba80','#b85523')}
  function other(c){paint(c,otherShape,'#c797da','#80439d')}
  function enzyme(c,open) {
    const {rim,body}=outline(open);
    c.save();
    c.fillStyle='#c6ecbb';c.fill(body);
    c.lineJoin='round';c.lineCap='round';
    c.save();c.clip(body);c.strokeStyle='#54ae7e';c.lineWidth=35;c.stroke(rim);c.restore();
    c.strokeStyle='#337754';c.lineWidth=5.2;c.stroke(body);
    c.restore();
  }
  function reference(c,open,whole=false) {
    const outlineBefore=outline(open);
    const rim=whole?outlineBefore.body:outlineBefore.rim;
    c.save();c.lineCap='round';c.lineJoin='round';
    c.lineWidth=5.5;c.strokeStyle='rgba(255,255,255,.92)';c.stroke(rim);
    c.setLineDash([5,6]);c.lineWidth=2.9;c.strokeStyle='#194e40';c.stroke(rim);
    c.restore();
  }
  return {enzyme,unit,other,reference};
}
