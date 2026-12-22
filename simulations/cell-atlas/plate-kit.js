// Enlarged anatomical plates only. The small icons and the true-size comparison
// keep their own simplified artwork. All local coordinates are in SVG units.
const repeat = (n, fn) => Array.from({length:n}, (_,i) => fn(i)).join('')
const paint = c => c.startsWith('@') ? 'url(#ca-'+c.slice(1)+')' : c
const group = (body,attrs='') => '<g '+attrs+'>'+body+'</g>'
const move = (x,y,body) => group(body,'transform="translate('+x+' '+y+')"')
const spot = (key,body) => group(body,'data-spot="'+key+'"')
const clip = (name,body) => group(body,'clip-path="url(#ca-'+name+')"')
const defClip = (name,d) => '<clipPath id="ca-'+name+'"><path d="'+d+'"/></clipPath>'
const path = (d,c,alpha=1) => '<path d="'+d+'" fill="'+paint(c)+'" opacity="'+alpha+'"/>'
const line = (d,c,w,alpha=1) => '<path d="'+d+'" fill="none" stroke="'+paint(c)+'" stroke-width="'+w+'" opacity="'+alpha+'"/>'
const oval = (x,y,rx,ry,c,a=1) => '<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+paint(c)+'" opacity="'+a+'"/>'
const rnd = n => Math.round(n*100)/100
function gradient(name, colors, coords='0 0 0 1') {
  const [x,y,u,v]=coords.split(' ')
  const radial=v===undefined
  const kind=radial?'radialGradient':'linearGradient'
  const attrs=radial?'cx="'+x+'" cy="'+y+'" r="'+u+'"':'x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'"'
  return '<'+kind+' id="ca-'+name+'" '+attrs+'>'+colors.split(' ').map((c,i,list)=>{
    const [color,alpha=1]=c.split('/')
    return '<stop offset="'+rnd(i/(list.length-1))+'" stop-color="#'+color+'" stop-opacity="'+alpha+'"/>'
  }).join('')+'</'+kind+'>'
}

// Repeat a small, stable fleck pattern, instead of creating hundreds of
// individual interactive elements or applying a filter over the zoomed view.
function texture(ink) {
  let seed=17213
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  return gradient('wash','ffffff/.6 ffffff/.25 ffffff/0','.5 .5 .5')+
    gradient('dapple',ink+'/.22 '+ink+'/.09 '+ink+'/0','.5 .5 .5')+
    '<pattern id="ca-grain" patternUnits="userSpaceOnUse" width="173" height="157">'+
    repeat(52,i=>oval(rnd(rand()*173),rnd(rand()*157),rnd(3+rand()*14),rnd(3+rand()*12),i%2?'@wash':'@dapple',.26))+
    repeat(168,i=>{
      const x=rnd(rand()*173),y=rnd(rand()*157),r=rnd(.25+Math.pow(rand(),3)*1.5)
      return oval(x,y,r,r*.84,i%2?'#fff':'#'+ink,rnd((.13+rand()*.58)*(i%2?1:.47)))
    })+'</pattern>'
}

// A cut edge catches the light above a narrow darker lip.
function edge(d,w,colors) {
  return line(d,colors[0],w+2)+line(d,colors[1],w)+
    move(0,-w*.17,line(d,colors[2],w*.47,.88))+
    move(0,-w*.28,line(d,'#ffffeb',w*.13,.81))
}
function cutWall(d,mask,dx,dy,colors) {
  // Recede into the open face. Clipping keeps the wall on the inside.
  return clip(mask,colors.map((color,i)=>{
    const u=(colors.length-i)/colors.length
    return move(rnd(dx*u),rnd(dy*u),'<path fill-rule="evenodd" fill="'+color+'" d="M-500 -360H500V360H-500Z '+d+'"/>')
  }).join(''))
}

export {repeat,paint,group,move,spot,clip,defClip,path,line,oval,rnd,gradient,texture,edge,cutWall}
