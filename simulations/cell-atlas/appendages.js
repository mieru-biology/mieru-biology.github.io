// Diagrammatic sections, viewed obliquely from the extracellular side.
import {repeat,group,move,spot,path,line,oval,rnd,gradient,texture} from './plate-kit.js?v=1'
const sphere=(x,y,r,fill)=>oval(x,y,r,r,'@'+fill)+oval(x-r*.27,y-r*.42,r*.29,r*.16,'white',.7)
const radial=(name,colors)=>gradient(name,colors,'.33 .23 .78')
const defs='<defs>'+texture('54888b')+
  radial('head','f2fff9 adf6e7 6ad7cd 3eb3b6 258393 175369')+
  radial('sugar','ffffd1 ffde8f ffb753 f39032 c05a23')+
  radial('leaf','f2ffbc abdc64 68a839 34782e')+
  radial('strand','e1ffff 88e4ec 32bad6 2184b5 195582')+
  radial('joint','fff3ff ddc5fc b094e0 8a5bc1 583a8c')+
  gradient('water','85c0c3 d2f1ec eafafa e6f8f8 cde9ed')+
  gradient('core','238792 88dcd5 c3edd7 88dcd5 238792')+
  gradient('axle','333283 9390d9 f0ecff 9f96de 54419b 3e2675','0 0 1 0')+
  gradient('violet','574092 b388e2 cca5eb 9161bd 6642a0 482c7d','0 0 1 0')+
  gradient('marine','154d79 479ebe 53bfce 2d91b0 195985','0 0 1 0')+
  gradient('warm','a84532 ee7160 ffaf82 ea765a 943840','0 0 1 0')+'</defs>'

function membrane(y,outer,omit){
  return move(0,y,path('M76 -21H724V21H76Z','@core')+repeat(54,i=>{
    const x=82+i*12
    if(omit(x))return ''
    const d='M-3 -19V-10L-4 -2M3 -19V-8L1 -4L3 -2M-3 19V10L-4 2M3 19V8L1 4L3 2'
    return move(x,0,line(d,'#247589',3.7)+line(d,'#a6e7d3',2.1)+
      (outer?repeat(2+(i*11%7<3?1:0),j=>sphere(j%2*2,-30-8*j,4.7,'sugar')):'')+
      sphere(0,-21,6.3,outer?'sugar':'head')+sphere(0,21,6.3,'head'))
  }))
}
function envelope(y,flag){
  const d='M76 '+y+'H724V'+(y+(flag?250:131))+'H76Z'
  const omit=x=>flag?Math.abs(x-298)<39:[157,310,467,630].some(a=>Math.abs(x-a)<19)
  const pg=move(0,y+89,repeat(36,i=>move(85+i*18,0,
    (i%2?line('M0 -11L-3 -3L3 3L0 11','#9164ae',5):'')+
    [-1,1].map(j=>sphere(0,11*j,9.2,i%2?'head':'leaf')).join(''))))
  return path(d,'@water')+path(d,'@grain')+pg+membrane(y,true,omit)+
    (flag?membrane(y+179,false,x=>Math.abs(x-298)<76):'')
}

// Small overlapping oblique subunits follow the centreline, with their
// long axes perpendicular to the local tangent, including around the hook.
function fibre(curve,n,r,hook=false){
  const xy=Array.from({length:n+1},(_,i)=>curve(i/n).map(rnd))
  const d=xy.map(([x,y],i)=>(i?'L':'M')+x+' '+y).join('')
  const dark=hook?'#51307e':'#13527b',fill=hook?'@joint':'@strand'
  return line(d,dark,2*r+2)+line(d,hook?'#9066bc':'#2078a3',r*2)+
    xy.map(([x,y],i)=>{
      const a=xy[Math.max(i-1,0)],b=xy[Math.min(i+1,n)]
      const angle=rnd(Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI-17)
      return group(oval(0,0,r*.5,r,fill)+oval(-r*.07,-r*.43,r*.12,r*.26,'#fff',.56),
        'transform="translate('+x+' '+y+') rotate('+angle+')"')
    }).join('')
}
function ring(y,r,h,name){
  const ry=r*.255
  const d='M-'+r+' 0V'+h+'a'+r+' '+ry+' 0 0 0 '+(2*r)+' 0V0Z'
  return move(0,y,path(d,'@'+name)+line(d,'#46356c',2)+
    repeat(19,i=>{
      const x=(i-9)*r/9.6,offset=ry*Math.sqrt(1-(x/r)**2)
      return line('M'+x+' '+offset+'v'+(h-3),'#fff7ed',3,.33)
    })+oval(0,0,r,ry,name==='marine'?'#84d7df':'#ceb4ec')+
    oval(0,0,r*.73,ry*.71,'#6e5295')+oval(0,0,r*.57,ry*.5,'#433573')+
    line('M-'+r+' 0a'+r+' '+ry+' 0 0 1 '+2*r+' 0','#faf8ff',2,.83))
}
function flag(){
  const rod=(y,h)=>path('M-20 '+y+'h40v'+h+'h-40Z','@axle')+oval(0,y+h,20,6,'@axle')
  const rotor=move(298,0,
    ring(494,94,30,'violet')+rod(447,46)+ring(443,80,32,'marine')+
    [-1,1].map(j=>move(92*j,450,path('M-14 20V-18Q-13 -32 0 -31Q15 -32 14 -18V20Q0 35 -14 20','@warm')+
      oval(-4,-19,5,8,'#ffdfc4',.74))).join('')+
    rod(368,75)+ring(359,57,22,'violet')+rod(288,71)+ring(263,50,36,'violet')+rod(221,42))
  const hook=fibre(t=>[298+95*(1-Math.cos(t*Math.PI/2)),221-102*Math.sin(t*Math.PI/2)],16,23,true)
  const flank=fibre(t=>[393+340*t,119-50*Math.sin(t*8.9)*Math.min(1,10*t)],58,16)
  return defs+envelope(281,true)+spot('motor',rotor)+spot('hook',hook)+spot('filament',flank)
}
function pili(){
  let tips='',pores=''
  for(const [x,dx,h,bend] of [[157,-65,208,10],[310,-45,294,12],[467,43,242,-9],[630,74,278,9]]){
    const y=405
    const curve=t=>[x+dx*t*t+bend*Math.sin(4*t),y-29-h*t]
    pores+=move(x,y,ring(-24,24,49,'violet'))
    tips+=fibre(curve,Math.round(h/7),13)+move(...curve(1),sphere(0,0,13,'strand'))
  }
  return defs+spot('base',envelope(405,false)+pores)+spot('shaft',tips)
}
export const appendages={
  flag:{points:{hook:[315,163],motor:[252,456],filament:[568,168]},draw:flag},
  pili:{points:{shaft:[305,202],base:[571,418]},draw:pili}
}
