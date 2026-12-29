// The five views share a single Blender model. Each camera has its own
// projection on the 600 px square at the centre of the 800 × 600 canvas.
const views = {
  para: {file:'pBody', points:{
    cilia:[452,80], waterV:[395,158], foodV:[353,384],
    macro:[364,298], micro:[401,311], groove:[453,254],
    mouth:[419,356], pellicle:[476,460]
  }},
  cilia: {file:'pHair', points:{cilia:[378,90], pellicle:[498,197]}},
  waterV: {file:'pWater', points:{waterV:[400,300], canal:[512,285]}},
  macro: {file:'pNuc', points:{macro:[356,288], micro:[489,352]}},
  groove: {file:'pOral', points:{foodV:[270,421],groove:[504,209],mouth:[444,349]}}
}
export const paramecium = {
  note:'体長約200 µmの単細胞生物です。上が前端です。青色の収縮胞と、オレンジ色の食胞の形や位置を見比べてみましょう。',
  position(view,x,y,key) { return views[view].points[key] },
  observation(type,id,parts) {
    const {file,points}=views[id||type]
    const targets=parts.map(([name])=>{
      const [x,y]=points[name]
      return '<circle data-spot="'+name+'" cx="'+x+'" cy="'+y+'" r="'+(id?29:16)+'" fill="transparent" cursor="pointer"/>'
    }).join('')
    return '<svg class="model paramecium-plate" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">'+
      '<image x="100" y="0" width="600" height="600" pointer-events="none" href="new-art/blender/'+file+'.webp"/>'+targets+'</svg>'
  }
}
