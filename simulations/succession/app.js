const el=id=>document.getElementById(id),many=s=>Array.from(document.querySelectorAll(s)),pressed=(b,v)=>b.setAttribute('aria-pressed',String(v));
const icons={
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 5 2.3q-2 1.2-2 2.7M12 17h.01',
 sliders:'M3 6h3m4 0h11M3 18h11m4 0h3M3 12h10m4 0h4M10 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0M17 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0M18 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
 hill:'M1.5 19 9 6l7 13H1.5Zm12-5 3-5 6 10h-7M20 5a1.8 1.8 0 1 1-3.6 0 1.8 1.8 0 0 1 3.6 0',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 layers:'M12 2 1.5 7.5 12 13l10.5-5.5L12 2ZM2 12l10 5.5L22 12M2 16.5 12 22l10-5.5',
 expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',shrink:'M9 3v6H3m12-6v6h6m-6 12v-6h6M9 21v-6H3',
 minus:'M5 12h14',plus:'M5 12h14M12 5v14',reset:'M3 10a9 9 0 1 1 2 8M3 4v6h6',
 leaf:'M3 21q1-5 11-10M6 18C1 8 10 5 14 5q5-.5 7-3Q23 23 6 18Z',
 chart:'M3 3V21H22M7 15l5-6 3 3 6-7',search:'M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0M16 16l5.5 5.5M7 10h7m-3.5-3.5v7',x:'M5 5L19 19M19 5L5 19',play:'M6 4 20 12 6 20Z',pause:'M6 4h4v16H6ZM14 4h4v16h-4Z'
};
function ico(k){return '<svg width="19" height="19" viewBox="0 0 24 24" fill="'+(['play','pause'].includes(k)?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'}
many('[data-i]').forEach(a=>a.innerHTML=ico(a.dataset.i));
const stages=['裸地','地衣類・コケ','草原','低木林','陽樹林','混交林','陰樹林'];
const story=[
'溶岩の表面には、まだ土壌がほとんどありません。強い光が届いても、水分を保ちにくいため、多くの植物は根を張れません。',
'岩の表面に地衣類やコケ植物が広がります。風化した岩の粒がたまり、枯れた生物の分解物も加わって、薄い土壌ができます。',
'薄い土壌にススキなどの草本が根を張ります。枯れた葉や根が有機物を供給し、木本も定着できる土壌へと変わります。',
'土壌が発達し、低木が広がります。葉の下は暗くなりますが、光が届くすき間では成長の速い陽樹が伸びてきます。',
'アカマツなどの陽樹が林冠をつくります。暗い林床では陽樹の幼木が育ちにくく、弱い光にも耐える陰樹の幼木が残りやすくなります。',
'アカマツの間でスダジイが伸び、枝葉が重なります。十分な光を受けるアカマツが残る一方で、光不足が続く木は葉が減り、やがて枯れることがあります。',
'スダジイなどの陰樹が優占します。暗い林床で生き残った幼木が、上の木が枯れて光が届いたときに成長し、世代交代が続きます。'
];
const series=new Map();
function getRun(a,b){
 let id=a*3+b;
 if(!series.has(id))series.set(id,simulate({weather:[.5,1,1.5][a],shade:[.65,1,1.35][b]}));
 return series.get(id)
}
let A=1,B=1,rows=getRun(A,B),year=location.hash==='#climax'?350:150,playing=false,speed=1,gmode=0,selected=[new Set(['grass','shrub','pine','oak']),new Set(['light','soil','organic'])],positions=[];
const meta={moss:['地衣類・コケ','#7f9758'],grass:['草本','#85a72f'],shrub:['低木','#ad7047'],pine:['陽樹','#c9560b'],oak:['陰樹','#00747a'],light:['地表の相対照度','#d98710'],soil:['土壌の厚さ','#925631'],organic:['有機物量','#087d76']};
const groups=[['grass','shrub','pine','oak','moss'],['light','soil','organic']];
function timeline(){
 positions=stages.map((s,i)=>{
 let years=rows.map((q,j)=>q.stage===i?j:null).filter(a=>a!==null);
 return years[Math.round((years.length-1)*[0,.62,.55,.56,.38,.46,.21][i])]??0;
 });
 positions[5]=mixedExample(rows).year;
 many('#stages button').forEach((b,i)=>b.title=positions[i]+'年後の'+stages[i]+'へ移動')
}
function miniature(i,ca){
 ca.width=300;ca.height=150;let c=ca.getContext('2d'),r=rng(365423);
 oval(c,150,132,107,11,'#9a91764a');oval(c,150,129,91,10,i>0?'#839855':'#96897c');
 for(let j=0;j<16;j++)stone(c,60+r()*175,133-r()*10,12+r()*26,5+r()*11,r);
 if(i<=1){stone(c,184,127,113,42,r);stone(c,111,131,94,62,r);stone(c,68,133,45,25,r)}
 function draw(k,x,b,h,v=1){let w=h*(['shrub','moss','susuki'].includes(k)?1.15:.95);c.drawImage(sprite(k,v),x-w/2,b-h,w,h)}
 if(i===1)for(let j=0;j<11;j++)draw('moss',86+r()*130,81+r()*54,65+r()*33,j%2);
 if(i===2)for(let j=0;j<9;j++)draw('susuki',79+18*j,133,58+65*r(),j%3);
 if(i===3)for(let j=0;j<4;j++)draw('shrub',89+j*40,131,j===1?114:64+r()*28,j%3);
 if(i>3){
 draw(i===6?'oak':'pine',113,131,124,0);
 draw(i===4?'pine':'oak',184,133,106,2);
 draw(i===6?'oak':'shrub',76,133,56,1);
 draw(i===4?'shrub':'oak',220,131,51,1);
 }
 if(i>1)for(let j=0;j<8;j++)draw('herb',72+j*22,137,16+r()*22,j%2)
}
stages.forEach((a,i)=>{
 let b=document.createElement('button'),ca=document.createElement('canvas');
 ca.setAttribute('aria-hidden','true');miniature(i,ca);b.append(ca,document.createTextNode(a));b.onclick=()=>i===5?goMixed():seek(positions[i]);el('stages').append(b);
});
for(let i=0;i<=10;i++)el('ticks').innerHTML+='<span style="left:'+10*i+'%">'+(i*50)+(i===10?'年':'')+'</span>';
function format(x){return x.toFixed(1)}
function render(){
 let s=rows[year];
 el('time').value=year;el('time').style.setProperty('--v',100*year/500+'%');el('time').setAttribute('aria-valuetext',year+'年後');
 el('year').textContent=year;el('phase').textContent=stages[s.stage]+(year>=350&&s.stage===6?'（極相）':'');el('story').textContent=story[s.stage];
 el('cm').textContent=format(s.soil);el('sun').textContent=format(s.light);
 el('scene').setAttribute('aria-label',year+'年後の'+stages[s.stage]+'。地表の平均相対照度'+format(s.light)+'%、土壌の厚さ'+format(s.soil)+'cm。植物を押すと詳しく表示。');
 el('modeInfo').hidden=forest.mode===0;el('modeInfo').textContent=forest.mode===1?'地表の相対照度　平均 '+format(s.light)+'%':'土壌の厚さ '+format(s.soil)+' cm（縦に拡大）';
 updateKey(s);many('#stages button').forEach((b,i)=>pressed(b,i===s.stage));
 drawLand(s);chart();
}
function setPlaying(v){
 playing=v;
 el('play').innerHTML=ico(v?'pause':'play')+'<span>'+(v?'一時停止':'再生')+'</span>';
 el('play').setAttribute('aria-label',v?'一時停止':'再生');
}
function seek(t){forest.falling=1;setPlaying(false);year=clamp(Math.round(t),0,500);render()}
let last=0,acc=0,frame=0;
function tick(now){
 if(!playing)return;
 const elapsed=min(250,now-last);last=now;
 if(forest.falling<1){
  forest.falling=clamp(forest.falling+elapsed*Math.sqrt(speed)/1230);
  drawLand(rows[year])
 }else{
  acc+=elapsed*speed*.005;
  if(acc>=1){
   while(acc>=1&&year<500){
    ++year;--acc;
    if(year<500&&rows[year].fallen.some(p=>!p.since&&p.kind!=='shrub'&&
      p.x*1200>forest.tr.left&&p.x*1200<forest.tr.left+forest.tr.rw)){
       forest.falling=0;acc=0;break
    }
   }
   render();if(year>=500){setPlaying(false);return}
  }
 }
 frame=requestAnimationFrame(tick)
}
el('play').onclick=()=>{
 if(year===500)seek(0);
 setPlaying(!playing);cancelAnimationFrame(frame);
 if(playing){last=performance.now();acc=0;frame=requestAnimationFrame(tick)}
};
el('time').oninput=e=>seek(+e.target.value);
el('reset').onclick=()=>{forest.focus=null;zoom(1,true);seek(0)};
el('speed').onclick=()=>{speed=({.5:1,1:2,2:4,4:.5})[speed];el('speed').textContent=speed+'×'};
many('#modes button').forEach((b,i)=>b.onclick=()=>{
 forest.mode=i;el('marks').disabled=i===2;many('#modes button').forEach((a,j)=>pressed(a,j===i));zoom(1,true);render();
});
function zoom(q,center=false){
 let a=forest;a.zoom=clamp(q,1,3);
 if(center||q===1){a.cx=600;a.cy=225}
 el('scale').textContent=a.zoom+'×';el('plus').disabled=a.zoom===3;el('minus').disabled=a.zoom===1;
 el('scene').style.touchAction=a.zoom>1?'none':'pan-y';
 el('scene').style.cursor=a.zoom>1?'grab':'pointer';
 drawLand(rows[year])
}
el('plus').onclick=()=>zoom(forest.zoom+.5);el('minus').onclick=()=>zoom(forest.zoom-.5);el('scale').onclick=()=>zoom(1);
el('wide').onclick=()=>{
 let on=el('sim').classList.toggle('big');el('wide').innerHTML=ico(on?'shrink':'expand');el('wide').title=on?'元の表示に戻す':'大きく表示';el('wide').setAttribute('aria-label',el('wide').title);
};
document.addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]'))return;
 if(e.key==='Escape'&&el('sim').classList.contains('big'))el('wide').click();
 if(e.target===document.body&&e.code==='Space'){e.preventDefault();el('play').click()}
});
many('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
many('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){let r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)d.close()}}));
el('help').onclick=()=>{setPlaying(false);el('helpDlg').showModal()};
let drag=null;
const field=el('scene');
field.onpointerdown=e=>{
 if(!e.isPrimary)return;
 field.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,cx:forest.cx,cy:forest.cy,moved:false};
};
field.onpointermove=e=>{
 if(!drag||!e.isPrimary)return;
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y,t=forest.tr;
 if(abs(dx)+abs(dy)>6)drag.moved=true;
 if(drag.moved){
 forest.cx=drag.cx-dx/t.scale;forest.cy=drag.cy-dy/t.scale;drawLand(rows[year])
 }
};
field.onpointercancel=()=>drag=null;
field.onpointerup=e=>{
 if(!drag||!e.isPrimary)return;
 let was=drag;drag=null;if(was.moved)return;
 let r=field.getBoundingClientRect(),t=forest.tr,x=(e.clientX-r.left)/t.scale+t.left,y=(e.clientY-r.top)/t.scale+t.top;
 let nearest=forest.pins.map(t=>({t,d:Math.hypot(t.x-x,t.y-y)*forest.tr.scale})).sort((a,b)=>a.d-b.d)[0];
 if(nearest&&nearest.d<15){const q=nearest.t.o;showPlant(q.kind,q.p,q.v,q.m);return}
 for(let o of [...forest.logs].reverse()){
  let d=(x-o.x)*o.dir;
  if(d>=0&&d<o.l&&abs(y-o.y+o.d*.37)<max(o.d*.7,8/t.scale)){openLog(o.p,year-o.p.since);return}
 }
 let candidate=null;
 for(let o of [...forest.hits].reverse()){
  let u=(x-o.X)/o.w,v=(y-o.T)/o.h;
  if(u<0||v<0||u>=1||v>=1)continue;
  if(o.pic.getContext('2d').getImageData(Math.floor(u*o.pic.width),Math.floor(v*o.pic.height),1,1).data[3]>30){showPlant(o.kind,o.p,o.v,o.m);return}
  if(o.p&&abs(u-.5)<.27&&!candidate)candidate=o
 }
 if(candidate)showPlant(candidate.kind,candidate.p,candidate.v,candidate.m);
};
const info={
 fern:['林床のシダ植物','林床の弱い光でも生育できる草本の例です。土壌の発達とともに、樹冠の下で適度な光が届く場所に広がります。'],
 moss:['地衣類・コケ植物','土壌が少ない岩の表面にも広がります。地衣類は菌類と藻類などの共生体で、コケ植物とは異なる生物です。'],
 susuki:['ススキ｜草本','株の根元から細長い葉が伸びます。明るい場所で群落をつくり、枯れた葉や根が土壌に有機物を供給します。'],
 herb:['草原の草本','日当たりのよい地表で育つ草本の模式図です。木本が上を覆って暗くなると、光を多く必要とする草本は減っていきます。'],
 shrub:['先駆性の低木','比較的浅い土でも根を張り、地表近くで枝を広げます。背の高い木に覆われて光が不足すると、成長しにくくなります。'],
 pine:['アカマツ｜陽樹','赤褐色の幹と、枝先に集まる針状の葉が特徴です。明るい場所では速く伸びますが、自らつくった林冠の下で次世代の幼木が育ちにくくなります。'],
 oak:['スダジイ｜陰樹','常緑広葉樹の一例です。幼木は弱い光でも生き残りやすく、林冠にすき間ができて受ける光が増えると、成長が速まります。']
};
function showPlant(k,p,v=0,m=2){
 setPlaying(false);let box=el('specimen');
 box.replaceChildren();let ca=document.createElement('canvas');ca.width=600;ca.height=660;let c=ca.getContext('2d'),im=sprite(k,v,m,false,damageOf(p));
 if(k==='moss')c.drawImage(im,0,193,360,127,0,212,600,212);
 else c.drawImage(im,0,(660-600*im.height/im.width)/2,600,600*im.height/im.width);
 box.append(ca);
 let title=document.createElement('h3');title.textContent=info[k][0];box.append(title);
 if(p){
 let data=document.createElement('p');data.textContent=(p.kind==='oak'&&year>=350?(year-p.age>350?'350年より後に定着　':'350年時点から生育　'):'')+'樹齢 '+p.age+' 年　樹高 '+format(p.h)+' m　樹頂の相対照度 '+format(p.light)+'%';data.style.color='#06755b';box.append(data);
 if(p.zones){
   let light=document.createElement('p');
   light.textContent='樹冠の平均相対照度 '+format(p.received)+'%（上・中・下の順に '+p.zones.map(q=>Math.round(q)+'%').join('、')+'）';
   if(p.kind==='pine')light.textContent+='。同じ年に陰樹の遮光だけを除くと平均 '+format(p.withoutOak)+'%。'+(p.decline>.12?'この木は光不足で葉が減っています。':'');
   box.append(light)
 }
 const after=rows[min(500,year+10)].plants.find(q=>q.id===p.id);
 let future=document.createElement('p');future.className='growth';
 if(year<500){
 const n=min(10,500-year);
 future.textContent=n+'年後　'+(after?'樹高 '+format(after.h)+' m（＋'+format(Number(format(after.h))-Number(format(p.h)))+' m）':'この個体は枯死しています。');
 const log=rows[year+n].fallen.find(q=>q.id===p.id);
 if(!after&&log)future.textContent=(n-log.since)+'年後に'+(log.cause==='shade'?'光不足が続いて':'モデル上の寿命を迎えて')+'枯死します。';
 box.append(future)
 }
 }
 let desc=document.createElement('p');desc.textContent=info[k][1];box.append(desc);
 el('species').replaceChildren();
 Object.keys(info).forEach((a,i)=>{let b=document.createElement('button');b.textContent=['シダ','地衣類・コケ','ススキ','草本','低木','陽樹','陰樹'][i];pressed(b,a===k);b.onclick=()=>{let f=rows[year].plants.filter(p=>p.kind===a).sort((a,b)=>b.h-a.h)[0];showPlant(a,f,f?f.id%5:0,f?(f.h<(a==='shrub'?1:3)?0:f.h<(a==='shrub'?2.7:8)?1:2):2)};el('species').append(b)});
 if(p&&['pine','oak'].includes(p.kind)){
 const others=rows[year].plants.filter(q=>q.kind===p.kind).sort((a,b)=>a.h-b.h);
 const young=others[0],tall=others[others.length-1];
 if(young!==tall){
 let b=document.createElement('button');b.className='outline';b.style.marginTop='12px';
 let next=p.id===young.id?tall:young;
 b.textContent=next===young?'同じ種類で最も低い木を見る':'同じ種類で最も高い木を見る';
 b.onclick=()=>showPlant(next.kind,next,next.id%5,next.h<3?0:next.h<8?1:2);
 box.append(b)
 }
 }
 if(!el('bio').open)el('bio').showModal()
}
el('inspect').onclick=()=>{
 let stage=rows[year].stage;let k=['moss','moss','susuki','shrub','pine','oak','oak'][stage];
 let t=forest.hits.filter(o=>o.kind===k).sort((a,b)=>b.h-a.h)[0];
 showPlant(k,t?.p,t?.v,t?.m)
};
function legend(){
 el('legend').replaceChildren();
 groups[gmode].forEach(k=>{
 let b=document.createElement('button'),sel=selected[gmode];b.textContent=meta[k][0];b.style.setProperty('--color',meta[k][1]);pressed(b,sel.has(k));
 b.onclick=()=>{if(sel.has(k)){if(sel.size<2)return;sel.delete(k)}else sel.add(k);pressed(b,sel.has(k));chart()};
 el('legend').append(b)
 });
 el('gNote').textContent=gmode?'相対照度（%）・土壌の厚さ（cm）・有機物量（指数）。薄緑は350〜500年。':'縦軸は現存量（指数）。薄緑は350〜500年。凡例で表示を切り替え、グラフを押してその年に移動できます。';
}
many('#graphMode button').forEach((b,i)=>b.onclick=()=>{gmode=i;many('#graphMode button').forEach((a,j)=>pressed(a,j===i));legend();chart()});
const plot=el('graph');
function chart(){
 let w=plot.clientWidth,h=plot.clientHeight,r=min(3,max(1.5,devicePixelRatio));
 if(!w)return;
 plot.width=w*r;plot.height=h*r;let c=plot.getContext('2d');c.scale(r,r);
 let limit=gmode?100:Math.ceil(max(60,...rows.map(p=>max(p.oak,p.pine)))/20)*20;
 let X=t=>33+(w-58)*t/500,Y=v=>h-27-(h-41)*v/limit;
 c.fillStyle='#e8f4ef';c.fillRect(X(350),Y(limit),X(500)-X(350),Y(0)-Y(limit));
 c.font='12px sans-serif';c.fillStyle='#5d706a';c.lineWidth=1;c.textAlign='right';
 for(let j=0;j<=limit;j+=gmode?25:20){
 c.fillText(j,26,Y(j)+4);
 c.beginPath();c.moveTo(33,Y(j));c.lineTo(w-25,Y(j));c.strokeStyle='#dce5e0';c.stroke();
 }
 c.textAlign='center';for(let t=0;t<=500;t+=50){if(w<500&&t%100&&t!==500)continue;c.fillText(t+(t===500?'年':''),X(t),h-5)}
 c.lineJoin='round';c.lineCap='round';
 const all=[...selected[gmode]];
 for(let k of all){
  c.strokeStyle=meta[k][1];c.lineWidth=2.35;
  c.beginPath();rows.forEach((p,i)=>c.lineTo(X(i),Y(p[k])));c.stroke()
 }
 c.setLineDash([3,4]);c.lineWidth=1.5;c.strokeStyle='#21463a';c.beginPath();c.moveTo(X(year),8);c.lineTo(X(year),Y(0));c.stroke();c.setLineDash([]);
 for(let k of all){oval(c,X(year),Y(rows[year][k]),5,5,'white');if(k==='pine'){let x=X(year),y=Y(rows[year][k]);poly(c,[[x,y-5],[x-5,y+3.5],[x+5,y+3.5]],meta[k][1])}else oval(c,X(year),Y(rows[year][k]),3.9,3.9,meta[k][1])}
 el('readout').textContent=all.map(k=>meta[k][0]+' '+format(rows[year][k])+({light:'%',soil:' cm'}[k]||'')).join('　');
 plot.setAttribute('aria-label',year+'年後 '+all.map(k=>meta[k][0]+' '+format(rows[year][k])).join('、'))
}
function graphSeek(e){seek((e.clientX-plot.getBoundingClientRect().left-33)*500/(plot.clientWidth-58))}
plot.onpointerdown=e=>{plot.setPointerCapture(e.pointerId);graphSeek(e)};plot.onpointermove=e=>{if(plot.hasPointerCapture(e.pointerId))graphSeek(e)};
let ta=1,tb=1;
function compare(){
 many('#weather button').forEach((a,j)=>pressed(a,j===ta));many('#shade button').forEach((a,j)=>pressed(a,j===tb));
 let model=getRun(ta,tb),base=getRun(1,1);
 const tr=[['植生',a=>stages[a[year].stage]],['土壌の厚さ',a=>format(a[year].soil)+' cm'],['地表の相対照度',a=>format(a[year].light)+'%'],['陽樹林の成立',a=>a.findIndex(s=>s.stage===4)+'年後'],['混交林の成立',a=>a.findIndex(s=>s.stage===5)+'年後']];
 el('table').innerHTML='<table><tr><th>'+year+'年後</th><th>標準</th><th>選択した条件</th></tr>'+tr.map(([title,f])=>'<tr><th>'+title+'</th><td>'+f(base)+'</td><td>'+f(model)+'</td></tr>').join('')+'</table>'
}
el('settings').onclick=()=>{setPlaying(false);ta=A;tb=B;compare();el('env').showModal()};
many('#weather button').forEach((a,j)=>a.onclick=()=>{ta=j;compare()});many('#shade button').forEach((a,j)=>a.onclick=()=>{tb=j;compare()});
el('normal').onclick=()=>{ta=tb=1;compare()};
el('apply').onclick=()=>{A=ta;B=tb;rows=getRun(A,B);timeline();el('env').close();el('changed').hidden=A===1&&B===1;forest.falling=1;render()};
for(let k of ['pine','oak']){
 el(k).onclick=()=>{
  forest.focus=forest.focus===k?null:k;
  if(forest.focus){forest.marks=true;el('marks').checked=true}
  render()
 }
}
el('marks').onchange=e=>{forest.marks=e.target.checked;if(!forest.marks)forest.focus=null;render()};
many('#samples button').forEach((b,j)=>b.onclick=()=>{forest.focus=null;forest.marks=true;el('marks').checked=true;seek(350+j*50)});
function updateKey(s){
 let oaks=s.plants.filter(q=>q.kind==='oak'),pines=s.plants.filter(q=>q.kind==='pine');
 el('nPine').textContent=pines.length+'本';el('nOak').textContent=oaks.length+'本';
 for(let k of ['pine','oak'])pressed(el(k),forest.focus===k);
 let newer=oaks.filter(p=>year-p.age>350).length;
 let old=oaks.length-newer;
 el('renewal').textContent=year<350?'350年から500年までを比べてみよう。陰樹が優占する森で、同じ木がずっと生きているだろうか。':
 year===350?'この時点で陰樹は'+old+'本。ここから再生すると、新たに定着した陰樹に白抜きの丸が付きます。':
 year+'年後の陰樹'+oaks.length+'本のうち、350年時点から残る木は'+old+'本、その後に定着した木は'+newer+'本です。';
 many('#samples button').forEach((b,j)=>pressed(b,year===350+50*j));
 if(forest.mode===0){
 el('modeInfo').hidden=!(year>=350&&forest.marks&&forest.focus!=='pine');
 el('modeInfo').innerHTML='<span class="mark ring"></span>350年より後に定着';
 if(year<350&&forest.focus!=='oak'){
   const log=s.fallen.find(p=>p.kind==='pine'&&p.since===0);
   const affected=pines.some(p=>damageOf(p)>0);
   if(log||affected){
      el('modeInfo').hidden=false;
      el('modeInfo').textContent=log?(log.cause==='shade'?'光不足で陽樹が枯死':'寿命で陽樹が枯死'):(forest.marks?'↓ 光不足の陽樹':'褐色の陽樹は光不足');
   }
 }
 }
}
timeline();legend();setPlaying(false);zoom(1);render();
initObservation();
new ResizeObserver(()=>{drawLand(rows[year]);chart()}).observe(el('land'));
new ResizeObserver(chart).observe(plot);

// Series are encoded by a bit for each entry in the existing graph legends.
window.MieruLesson={
 capture:()=>[
  A,B,year,speed,forest.mode,forest.marks,forest.focus||'',forest.zoom,
  Math.round(forest.cx),Math.round(forest.cy),gmode,
  ...groups.map((g,i)=>g.reduce((bits,k,j)=>bits|(selected[i].has(k)?1<<j:0),0)),
  ...(el('crownDlg').open?['crown',plate.t,viewChoice,el('overlap').checked]:
      el('rotDlg').open?['log',specimen.start,specimen.p.id,Math.round(rotTime*100000)]:[])
 ],
 restore(a){
  if(!Array.isArray(a)||![13,17].includes(a.length))return false;
  const [weather,shade,at,rate,mode,marks,focus,z,cx,cy,graph]=a;
  const bits=a.slice(11,13),[detail,t,choice,setting]=a.slice(13);
  const inRange=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max;
  if(![weather,shade,mode].every(v=>inRange(v,2))||!inRange(at,500)||
     ![.5,1,2,4].includes(rate)||typeof marks!=='boolean'||!['','oak','pine'].includes(focus)||
     ![1,1.5,2,2.5,3].includes(z)||!inRange(cx,1200)||!inRange(cy,450)||!inRange(graph,1)||
     !bits.every((v,i)=>inRange(v,(1<<groups[i].length)-1)&&v>0))return false;
  let log;
  if(a.length===17){
   const data=getRun(weather,shade);
   if(!inRange(t,500))return false;
   if(detail==='crown'){
    const pair=mixedExample(data);
    if(!pair.a||t<pair.steps[0]||t>=pair.death||!inRange(choice,2)||typeof setting!=='boolean')return false;
   }else if(detail==='log'){
    log=data[t].fallen.find(p=>!p.since&&p.id===choice);
    if(!log||!inRange(setting,100000))return false;
   }else return false;
  }
  for(const id of ['crownDlg','rotDlg'])if(el(id).open)el(id).close();
  cancelAnimationFrame(frame);setPlaying(false);
  A=weather;B=shade;rows=getRun(A,B);timeline();el('changed').hidden=A===1&&B===1;
  speed=rate;el('speed').textContent=speed+'×';
  Object.assign(forest,{mode,marks,focus:focus||null,cx,cy,falling:1});
  el('marks').checked=marks;el('marks').disabled=mode===2;
  many('#modes button').forEach((b,i)=>pressed(b,i===mode));
  gmode=graph;selected=groups.map((g,i)=>new Set(g.filter((_,j)=>bits[i]&(1<<j))));
  many('#graphMode button').forEach((b,i)=>pressed(b,i===graph));
  year=at;legend();zoom(z);forest.cx=cx;forest.cy=cy;render();
  if(detail==='crown'){
   playCrown(false);viewChoice=choice;el('overlap').checked=setting;
   crownYear(t);el('crownDlg').showModal();
  }else if(detail==='log'){
   openLog(log,t);startRot(false);rotTime=setting/100000;paintRot();
  }
  return true
 }
};
