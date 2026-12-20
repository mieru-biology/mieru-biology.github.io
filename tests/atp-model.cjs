// Deterministic Canvas and DOM smoke test. Run with node tests/atp-model.cjs
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict')
const {createCanvas}=require('@napi-rs/canvas')
const code=fs.readFileSync(path.join(__dirname,'../simulations/atp-synthesis/app.js'),'utf8')
function setup(width,height){
 const canvas=createCanvas(width,height),nodes={},buttons=['mito','chl'].map(kind=>({dataset:{kind},setAttribute(k,v){this[k]=v}}))
 const $=id=>nodes[id]??={style:{},checked:['labels','membrane','substrate'].includes(id),value:id==='gradient'?'2':id==='speed'?'1':'',textContent:''}
 const c=$('model');Object.assign(c,{getContext:()=>canvas.getContext('2d'),getBoundingClientRect:()=>({width,height}),addEventListener(){},setPointerCapture(){},set width(v){},set height(v){}});
 // Canvas is preallocated at DPR 1.
 const doc={getElementById:$,querySelectorAll:()=>buttons,addEventListener(){},hidden:false}
 let cb,now=0;vm.runInNewContext(code,{document:doc,matchMedia:()=>({matches:false}),ResizeObserver:class{observe(){}},devicePixelRatio:1,requestAnimationFrame:f=>cb=f})
 const frame=(n=1)=>{for(let i=0;i<n;i++){now+=50;cb(now)}}
 return {canvas,$,buttons,frame,c}
}
for(const width of [360,700]){
 const {canvas,$,buttons,frame,c}=setup(width,width===360?430:550);
 frame(100);assert.ok(+$('atp').textContent>=3);assert.ok(+$('protons').textContent>=8);
 assert.equal($('ringN').textContent,'8 H⁺');assert.equal($('cost').textContent,'2.67');
 if(process.env.ATP_SAMPLE)fs.writeFileSync('/tmp/atp-'+width+'.png',canvas.toBuffer('image/png'))
 $('gradient').value=0;$('gradient').oninput();const before=$('atp').textContent;frame(50);assert.equal($('atp').textContent,before);assert.equal($('rate').textContent,'0.00')
 buttons[1].onclick();assert.equal($('ringN').textContent,'14 H⁺');assert.equal($('cost').textContent,'4.67');assert.equal($('atp').textContent,'0');
 $('gradient').value=3;$('gradient').oninput();frame(100);assert.ok(+$('protons').textContent>=14)
 $('play').onclick();const stop=$('turns').textContent;frame(40);assert.equal($('turns').textContent,stop)
 $('reset').onclick();assert.equal($('atp').textContent,'0');$('play').onclick();$('substrate').checked=false;$('substrate').onchange();frame(80);assert.equal($('atp').textContent,'0');
 $('topView').onclick();frame();$('zoomOut').onclick();frame();$('resetView').onclick();frame();$('cut').checked=true;$('cut').onchange();frame();
 c.onkeydown({key:'ArrowLeft',preventDefault(){}});frame();console.log('PASS',width,'px, 3D render, autoplay, gradient, switching, pause, reset, substrate, views')
}
