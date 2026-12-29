(function (global) {
  'use strict';

  // Coordinates are the orthographic projection of the Blender model. The
  // membrane and endoplasm follow the same periodic displacement field.
  var cycleMs = 18000, tau = Math.PI * 2, side = 724, n = 152, range = 104;
  var pins = [[0, 428, 122], [4, 420, 336], [5, 94, 500]];
  // Centre, radius of influence, excursion, phase lag, curl, frequency.
  var lobes = [
    [422, 108, 154, 34, -.11, 12, 1],
    [218, 128, 166, 26,  .42, -9, 2],
    [108, 251, 145, 28,  .34, 12, 1],
    [122, 482, 153, 25,  .42, 10, 2],
    [269, 620, 170, 26,  .86, -9, 1],
    [476, 593, 146, 33,  .22, 10, 2],
    [590, 435, 163, 35, -.05,-11, 1],
    [490, 255, 129, 25, -.20,  6, 2]
  ];
  // Keep the nucleus, vesicles and the free bacterium rigid. Taper the
  // velocity over a wider band so that the surrounding stream stays smooth.
  var protectedParts = [[305,342,64,54],[229,279,26,46],[235,431,42,44],
    [365,448,39,44],[588,309,35,72]];

  function ease(x) {
    var u = Math.max(0, Math.min(1, x));
    return u * u * (3 - 2 * u);
  }

  function harmonics(ms) {
    var p = ((Number.isFinite(ms) ? ms : 0) % cycleMs) * tau / cycleMs;
    return [Math.sin(p), Math.cos(p)-1, Math.sin(2*p), Math.cos(2*p)-1];
  }

  // Four basis vectors per grid point. Every component vanishes at the
  // original pose. This also makes scrubbing and lesson restoration exact.
  function basis(x, y, out, j) {
    var free = 1, i, a, u, v, d;
    for (i = 0; i < protectedParts.length; i++) {
      a = protectedParts[i];
      free *= ease((Math.hypot(x-a[0],y-a[1])-a[2])/a[3]);
    }
    if (!free) return;
    u = x-334; v = y-355; d = Math.hypot(u,v);
    var flow = .55 * free * ease((272-d)/105);
    var t = .012*v + .004*x, r = .013*x - .003*y;
    out[j] = flow * 8 * Math.cos(t);
    out[j+1] = flow * 10 * Math.sin(r);
    out[j+2] = flow * 7 * Math.sin(t);
    out[j+3] = flow * -9 * Math.cos(r);
    out[j+4] = flow * 3 * Math.cos(r-t);
    out[j+5] = flow * 3 * Math.sin(t);
    out[j+6] = flow * 3 * Math.sin(r-t);
    out[j+7] = flow * 2 * Math.cos(t);
    for (i = 0; i < lobes.length; i++) {
      a = lobes[i];
      var dist = Math.hypot(x-a[0],y-a[1]);
      if (dist >= a[2]) continue;
      var f = ease(1 - dist/a[2]) * free;
      var dx = a[0]-334, dy = a[1]-355, length = Math.hypot(dx,dy);
      var c = Math.cos(a[4]), s = Math.sin(a[4]);
      var k = j + (a[6]-1)*4;
      var normal = f*a[3]/length, tangent = f*a[5]/length;
      out[k]   += normal*dx*c + tangent*dy*s;
      out[k+1] += normal*dy*c - tangent*dx*s;
      out[k+2] += normal*dx*s - tangent*dy*c;
      out[k+3] += normal*dy*s + tangent*dx*c;
    }
  }

  function field() {
    var table = new Float32Array(8*n*n);
    for (var y=0,j=0; y<n; y++) {
      for (var x=0; x<n; x++, j+=8) {
        basis((x+.5)*side/n, (y+.5)*side/n, table, j);
      }
    }
    return table;
  }

  function sample(table, h, rgba) {
    for (var j=0,i=0; j<table.length; j+=8,i+=4) {
      var dx = table[j]*h[0]+table[j+2]*h[1]+table[j+4]*h[2]+table[j+6]*h[3];
      var dy = table[j+1]*h[0]+table[j+3]*h[1]+table[j+5]*h[2]+table[j+7]*h[3];
      rgba[i] = 127.5 - dx * 255/range;
      rgba[i+1] = 127.5 - dy * 255/range;
      rgba[i+3] = 255;
    }
  }

  // feDisplacementMap is an inverse map. Invert that same bilinear grid
  // for the membrane line and the numbered leaders.
  function project(x, y, rgba) {
    var px=x, py=y;
    for (var step=0; step<9; step++) {
      var u = px*n/side-.5, v = py*n/side-.5;
      var i = 4*((u|0)+n*(v|0));
      u -= (u|0); v -= (v|0);
      var l=i+n*4;
      var a=(1-u)*(1-v), b=u*(1-v), c=(1-u)*v, d=u*v;
      var rx = rgba[i]*a+rgba[i+4]*b+rgba[l]*c+rgba[l+4]*d;
      var ry = rgba[i+1]*a+rgba[i+5]*b+rgba[l+1]*c+rgba[l+5]*d;
      var ax = x - range*(rx/255-.5);
      var ay = y - range*(ry/255-.5);
      if (Math.abs(ax-px)+Math.abs(ay-py)<.015) break;
      px = ax; py = ay;
    }
    return [px,py];
  }

  function prepare(art, diagram, options) {
    var image = art.querySelector('[data-amo-cell]');
    var map = art.querySelector('[data-amo-field]');
    var edge = art.querySelector('[data-amo-outline]');
    if (!image || !map || !edge) throw new Error('Missing amoeba model');
    var rest = edge.getAttribute('d');
    var points = rest.slice(1,-1).split('L').map(function (p) {
      return p.split(' ').map(Number);
    });
    var canvas = document.createElement('canvas');
    canvas.width = canvas.height = n;
    var ctx = canvas.getContext('2d',{willReadFrequently:true});
    if (!ctx || typeof SVGFEDisplacementMapElement === 'undefined') {
      throw new Error('SVG displacement is unavailable');
    }
    var data = ctx.createImageData(n,n);
    var table = field();
    var setAnchor = options && options.setAnchor;
    return {
      draw: function (timeMs) {
        var zero = !(timeMs % cycleMs);
        if (zero) {
          image.removeAttribute('filter');
          edge.setAttribute('d',rest);
        } else {
          sample(table, harmonics(timeMs), data.data);
          ctx.putImageData(data,0,0);
          map.setAttributeNS('http://www.w3.org/1999/xlink','xlink:href',canvas.toDataURL());
          if (!image.hasAttribute('filter')) image.setAttribute('filter','url(#amoeba-flux)');
          var contour = '';
          for (var i=0; i<points.length; i++) {
            var q = project(points[i][0],points[i][1],data.data);
            contour += (i?'L':'M')+q[0].toFixed(2)+' '+q[1].toFixed(2);
          }
          edge.setAttribute('d',contour+'Z');
        }
        if (typeof setAnchor === 'function') {
          pins.forEach(function (p) {
            var m = zero ? p.slice(1) : project(p[1],p[2],data.data);
            setAnchor(p[0],m[0],m[1]);
          });
        }
      }
    };
  }

  var model = {
    asset:'amo',
    note:'仮足の伸び縮みと細胞質の流れを、観察しやすい速さで表した模式図です。',
    prepare:prepare
  };
  if (global) {
    global.ProtistMotionModels = global.ProtistMotionModels || {};
    global.ProtistMotionModels.amo = model;
  }

  // Keep the offline contour checks usable with both cubic and sampled outlines.
  if (typeof module === 'object' && module.exports) {
    function parseContour(pathData) {
      var tokens = pathData.match(/[MLCZ]|[-+]?(?:\d*\.\d+|\d+\.?\d*)(?:[eE][-+]?\d+)?/g) || [];
      var segments = [];
      for (var i = 0; i < tokens.length;) {
        var command = tokens[i++];
        var count = command === 'M' || command === 'L' ? 2 : command === 'C' ? 6 : command === 'Z' ? 0 : -1;
        if (count < 0 || i + count > tokens.length) throw new Error('Unexpected amoeba contour');
        var points = [];
        for (var j = 0; j < count; j += 2) {
          var x = Number(tokens[i++]);
          var y = Number(tokens[i++]);
          if (!Number.isFinite(x) || !Number.isFinite(y)) throw new Error('Invalid amoeba contour point');
          points.push({ x: x, y: y });
        }
        segments.push({ command: command, points: points });
      }
      return segments;
    }

    var grid, pixels, previous;
    function warpPoint(x, y, timeMs) {
      var t = Number.isFinite(timeMs) ? timeMs % cycleMs : 0;
      if (!t || x<4 || y<4 || x>side-4 || y>side-4) return {x:x, y:y};
      if (!grid) {
        grid = field();
        pixels = new Uint8ClampedArray(n*n*4);
      }
      if (previous !== t) {
        sample(grid, harmonics(t), pixels);
        previous = t;
      }
      var pos = project(x, y, pixels);
      return {x:pos[0], y:pos[1]};
    }

    function contourAtTime(pathData, timeMs) {
      return parseContour(pathData).map(function (seg) {
        return seg.command + seg.points.map(function (point) {
          var p = warpPoint(point.x, point.y, timeMs);
          return +p.x.toFixed(3) + ' ' + +p.y.toFixed(3);
        }).join(' ');
      }).join('');
    }
    // Membrane and cytoplasm now share the same velocity field.
    module.exports = {
      cycleMs:cycleMs, model:model, parseContour:parseContour,
      contourAtTime:contourAtTime, warpPoint:warpPoint, flowPoint:warpPoint
    };
  }
})(typeof window !== 'undefined' ? window : null);
