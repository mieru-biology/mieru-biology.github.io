/* Cutaway illustrations in local coordinates 300 × 168. Each shape is
   rendered once and progressively downsampled for the small cell views. */
(() => {
  'use strict';
  const images = new Map();
  function sheet(scale) {
    const canvas = document.createElement('canvas');
    canvas.width = 300*scale; canvas.height = 168*scale;
    return canvas;
  }
  function illustrate(green) {
    const canvas = sheet(4), c = canvas.getContext('2d');
    c.scale(4,4);
    c.lineCap = c.lineJoin = 'round';
    let seed = green ? 7438 : 21364;
    const rand = () => (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
    function blend(gr, stops) {
      stops.forEach((v,i) => Array.isArray(v) ? gr.addColorStop(...v) : gr.addColorStop(i/(stops.length-1),v));
      return gr;
    }
    const linear = (x,y,a,b,...stops) => blend(c.createLinearGradient(x,y,a,b),stops);
    const radial = (x,y,r,...stops) => blend(c.createRadialGradient(x,y,0,x,y,r),stops);
    function path(p,fill,stroke,w=1) {
      if(typeof p==='string') p=new Path2D(p);
      if(fill) { c.fillStyle=fill; c.fill(p); }
      if(stroke) { c.strokeStyle=stroke; c.lineWidth=w; c.stroke(p); }
    }
    const line=(p,col,w) => path(p,null,col,w);
    function oval(x,y,w,h,col,border,sw=1,angle=0) {
      const p = new Path2D();
      p.ellipse(x,y,w,h,angle,0,Math.PI*2);
      path(p,col,border,sw);
    }
    function bead(x,y,r,light,dark) {
      oval(x+.4*r,y+.7*r,1.21*r,r*.92,'#49241a28');
      oval(x,y,r,r,radial(x-r*.31,y-r*.42,1.5*r,'#ffffff',light,dark));
    }
    function granules(count,colA,colB,r=1) {
      for(let i=0;i<count;i++) {
        const size=(.15+.91*rand())*r;
        oval(300*rand(),168*rand(),size,size*(.5+.66*rand()),rand()>.5?colA:colB);
      }
    }
    function loop(x,y,angle,scale=1) {
      c.save(); c.translate(x,y); c.rotate(angle); c.scale(scale,scale);
      const q = new Path2D('M -13 -1 C-10 -9 -5 5 1 -2 C9 -12 18 -2 9 1 C4 4 7 -3 -2 3 C-10 10 -16 3 -13 -1 Z');
      line(q,'#fffce290',3.2); line(q,'#374d9d',1.65);
      line('M-11 -3 Q-6 2 1 -2 Q6 -7 9 -5','#9dcfff',.6);
      c.restore();
    }
    const shell = new Path2D(green ?
      'M1 82 C1 40 70 6 142 4 C214 2 299 27 299 73 C299 115 230 149 155 150 C74 151 1 129 1 82Z' :
      'M1 79 C1 35 37 4 85 4 C126 4 147 24 186 17 C212 13 233 2 264 16 C287 27 299 48 299 74 C298 111 267 142 217 143 C182 145 170 137 146 139 C112 142 99 150 65 145 C27 139 1 117 1 79Z');
    const edge = green ? '#165a45' : '#a23e29';
    const side = green ?
      linear(0,0,300,0,'#378e5f','#8ad567','#379b63','#147650','#4aa55b','#22724c','#0d543f') :
      linear(0,0,300,0,'#d45131','#ffa459','#f47b42','#cb462a','#ff7545','#d74930','#9f3628');
    const rim = green ?
      linear(85,0,124,145,'#ecffbc','#9ee862','#6abd53','#bcea76','#6eb341') :
      linear(58,0,132,136,'#fff5a7','#ffbc5c','#f98742','#ff9c60','#ffd779');
    // A lower lip and a shaded sidewall, seen slightly from above.
    const depth=green ? 13 : 17;
    for(let z=depth;z>0;z--) {
      c.save(); c.translate(0,z);
      path(shell,side,z===depth ? edge : null,1.6);
      path(shell,z>depth*.66 ? 'rgba(40,17,15,'+((z/depth-.66)*.94)+')' : z<4 ? '#290b1133' : '#ffffff11');
      c.restore();
    }
    c.save(); c.translate(0,depth*.64); c.clip(shell);
    granules(1800,'#ffffff36','#431a1826',1.12);
    c.restore();
    c.save(); c.translate(0,depth*.44);
    line(shell,green?'#cfff9157':'#ffdf9763',1.4);
    c.restore();
    path(shell,rim,edge,1.7);
    c.save(); c.clip(shell);
    line(shell,green ? '#249449' : '#df5634',7.2);
    line(shell,green ? '#317945' : '#b1402a',3.2);
    c.save(); c.translate(.8,1.7);
    line(shell,linear(0,0,30,131,'#ffffe0','#ffffc19c','#fffee330'),1.4);
    c.restore();
    granules(1500,'#fff6c76a','#7a492425',.93);
    c.restore();
    function inset(sx,sy,fill,border,w) {
      c.save(); c.translate(150,77); c.scale(sx,sy); c.translate(-150,-77);
      path(shell,fill,border,w); c.restore();
    }
    // The second boundary is separated from the outer membrane by a narrow gap.
    inset(.95,.904,null,green?'#f5ffb4':'#fff2a3',3);
    inset(.948,.895,green ? '#398450' : '#c44e31',green?'#326e48':'#b7492b',1.45);
    if(!green) {
      inset(.925,.84,linear(0,12,13,136,'#853427','#e5653a','#d84b33','#fa8a4a','#a9342a'), '#ffa462',1.8);
      // A single continuous inner membrane, with irregular opposing cristae.
      const matrix=new Path2D(
        'M16 78 C16 57 27 42 37 36 '+
        'C44 31 46 37 44 46 C41 62 38 76 45 83 C50 88 58 84 57 74 C55 60 55 54 60 41 C65 29 59 24 70 22 '+
        'C74 21 78 20 83 20 C92 20 96 27 93 38 C89 52 85 57 92 72 C96 81 94 92 103 93 C112 94 115 87 109 74 C98 53 114 42 110 28 C109 23 115 22 122 25 '+
        'C133 29 146 29 144 39 C143 52 135 61 142 73 C148 84 145 92 151 97 C159 103 168 95 162 82 C150 58 161 57 162 39 C162 32 169 34 175 34 '+
        'C181 34 188 33 192 32 C204 28 200 37 196 50 C193 67 204 75 202 86 C201 97 216 99 218 86 C221 74 209 63 214 50 C219 37 210 26 223 25 '+
        'C236 23 242 24 249 27 C255 30 244 44 248 61 C251 75 258 86 266 82 C276 76 264 64 263 56 C260 39 266 37 273 44 C288 60 288 87 268 106 '+
        'C258 116 245 122 242 115 C239 107 246 99 240 85 C236 76 241 68 236 61 C230 55 222 59 222 69 C221 82 230 92 226 107 C224 118 232 127 217 128 '+
        'C207 129 198 128 192 127 C184 126 188 114 189 100 C190 86 180 85 186 64 C189 52 175 49 171 59 C164 79 178 92 172 107 C168 118 177 125 164 124 '+
        'C155 123 143 123 137 124 C127 126 136 110 135 97 C134 86 125 78 132 63 C138 50 124 46 119 58 C111 76 122 87 120 101 C119 117 124 127 109 129 '+
        'C98 131 86 133 82 129 C78 124 83 115 81 104 C78 93 72 84 80 67 C87 50 74 47 68 58 C57 78 65 92 66 104 C68 118 62 130 52 125 C29 116 16 97 16 78Z');
      line(matrix,'#76241f60',12);
      line(matrix,'#bc3928',8.2);
      line(matrix,linear(0,0,0,140,'#ffbb6d','#ff8e4c','#fb683c','#ffb25f'),6.4);
      line(matrix,'#ffec9e',3.8);
      path(matrix,linear(62,14,111,136,'#ffbe67','#ffdd91','#ffcd75','#fff1aa','#ffad69'),'#d75d32',1.3);
      c.save(); c.clip(matrix);
      line(matrix,'#8f210c26',14); line(matrix,'#8f210c2b',7); line(matrix,'#8f210c36',4);
      c.save(); c.translate(0,2.3); line(matrix,'#fff9b1a8',1.55); c.restore();
      granules(1800,'#fffddd78','#8e42162f',.88);
      for(let j=0;j<110;j++) bead(rand()*280+10,rand()*108+22,.6+rand()*1.22,'#e9824b','#8c2a26');
      loop(44,101,.35,.79);
      c.restore();
      line('M26 45 Q45 16 80 16 M183 30 C206 28 221 15 244 22 M157 84 Q163 96 155 95 M44 76 Q44 84 51 82','#fff1b6b2',1.45);
    } else {
      const stroma = new Path2D('M14 82 C14 41 83 17 142 16 C201 14 286 32 286 73 C286 108 219 137 154 138 C85 139 14 122 14 82Z');
      line(stroma,'#295f40',6); line(stroma,'#c3ed79',4.2);
      path(stroma,radial(127,70,169,'#edffae','#c8f18b','#7abd5e','#46964e'),'#437f3a',1.4);
      c.save(); c.clip(stroma);
      line(stroma,'#164d392b',19); line(stroma,'#164d3936',9); line(stroma,'#164d393b',5);
      granules(1800,'#ffffd66b','#294a2636',1);
      for(let j=0;j<74;j++) bead(rand()*280+10,rand()*118+18,.7+rand()*1.2,'#5f9e4d','#204938');
      const stacks=[[63,57,24,4,-.11],[128,42,25,5,.04],[191,46,23,4,-.02],[251,68,21,5,.108],
                    [79,95,27,5,.08],[155,98,28,6,-.06],[224,95,23,5,.035]];
      for(const [x,y,r,n] of stacks)
        oval(x+4,y+2.7*n,r*1.56,r*.89,radial(x+4,y+2.7*n,r*1.5,'#103d29a3','#18492e37','#21583700'));
      // Stroma lamellae join discs in neighboring grana at several levels.
      function bridge(q,w) {
        line(q,'#226044',w+1.8); line(q,'#45994b',w);
        c.save(); c.translate(0,-w*.27);
        line(q,'#b3ee79',w*.39); c.restore();
      }
      bridge('M59 62 C87 64 97 42 132 51 S179 61 195 55 S223 77 252 81',6);
      bridge('M59 51 C90 54 96 30 122 37 S162 35 196 44 S228 53 249 64',4.8);
      bridge('M63 57 Q48 79 79 92 T159 99 Q190 93 225 103 Q247 92 256 71',6.5);
      bridge('M123 43 C125 81 165 62 157 95 M197 45 Q188 83 221 90',5.4);
      bridge('M88 86 Q105 96 134 85 T177 91 Q193 97 229 85',5.5);
      function stack([x,y,r,n,tilt]) {
        c.save(); c.translate(x,y); c.rotate(tilt);
        const h=.28*r;
        for(let j=n-1;j>=0;j--) {
          const b=(j-(n-1)*.5)*5.25, a=Math.cos(j*1.62+x)*1.36;
          const rw=r*(.92+.08*rand());
          oval(a,b+3.7,rw+.5,h,linear(-r,0,r,0,'#206343','#379552','#164935','#18472d'),'#174d37',1.45);
          oval(a,b+1.3,rw+.4,h+.2,linear(-r,0,r,0,'#399154','#92cf57','#4c9e47','#126349'),'#215e40',1);
          oval(a,b,rw,h,linear(-r*.3,b-h,2,b+h,'#bef578','#74ca53','#4faa4d','#257e48'),'#a5df69',1.18);
          if(j===0) {
            oval(a,b,rw*.83,h*.7,'#6bd45166','#30784c87',.9);
            for(let i=0;i<18;i++) {
              const u=rand()*2*Math.PI,v=Math.sqrt(rand())*.86;
              oval(a+rw*v*Math.sin(u),b+h*v*Math.cos(u),.85,.57,i%2?'#ecff9b99':'#045e376b');
            }
          }
        }
        c.restore();
      }
      stacks.forEach(stack);
      loop(117,114,-.18,.94);
      for(const [x,y,r] of [[36,82,6.6],[102,65,4.6],[187,118,4.2],[217,70,3.1],[146,68,2.7]])
        bead(x,y,r,'#fff5b4','#bcaa37');
      c.restore();
      line('M39 48 Q67 23 134 17 M106 134 Q136 140 177 135','#efffb789',1.8);
    }
    const sizes=[canvas];
    for(const sc of [2,1,.5]) {
      const small=sheet(sc), ctx=small.getContext('2d');
      ctx.imageSmoothingQuality='high';
      ctx.drawImage(sizes[sizes.length-1],0,0,small.width,small.height);
      sizes.push(small);
    }
    return sizes;
  }
  window.paintOrganelle = function(ctx,kind,x,y,width,radians=0) {
    if (!(width>0)) return;
    const green=kind==='chloro';
    if(!images.has(green)) images.set(green,illustrate(green));
    const mat=ctx.getTransform();
    const pixels=width*Math.max(Math.hypot(mat.a,mat.b),Math.hypot(mat.c,mat.d));
    const pic=images.get(green)[pixels>600 ? 0 : pixels>300 ? 1 : pixels>150 ? 2 : 3];
    ctx.save();
    ctx.translate(x,y); ctx.rotate(radians);
    ctx.imageSmoothingEnabled=true;
    ctx.drawImage(pic,-width*.5,-width*.28,width,width*.56);
    ctx.restore();
  };
})();
