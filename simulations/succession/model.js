// 暖温帯の乾性一次遷移の概念モデル。係数は教材用の仮定で、実測値や将来予測ではない。
// 1 ステップ = モデル上の 1 年。年数による植生の切替は行わない。
function simulate(opts = {}) {
  const weather = opts.weather ?? 1, shade = opts.shade ?? 1;
  const cap = x => Math.max(0, Math.min(1, x));
  function ramp(a, b, x) { const u = cap((x-a)/(b-a)); return u*u*(3-2*u); }
  let seed = 71623, uid = 0;
  function rand() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const W=55, N=73, snapshots=[];
  let soil=0, organic=0, plants=[], fallen=[];
  // 地衣類・コケ植物と草本を被度で表し、木本は個体ごとに追跡する。
  const bed = Array.from({length:N}, (_,i)=>({
    x:i/(N-1), moss:0, grass:0, fern:0, texture:.75+.50*rand()
  }));
  // H 樹高の目安 (m)、speed 最大伸長速度 (m/年)、min / opt 受光応答の下限と飽和域 (%)。
  // soil / limit は定着に必要な土壌の範囲 (cm)。いずれも樹種群の違いを表すモデル係数。
  const traits = {
    shrub: { H:4.7, speed:.42, opt:65, min:19, soil:2.6, limit:5.0, radius:1.95, extinction:1.12, life:48, bw:1.1 },
    pine: { H:18, speed:.57, opt:76, min:18, soil:5.3, limit:8.5, radius:3.8, extinction:1.95, life:196, bw:7.1 },
    oak: { H:23, speed:.43, opt:35, min:1.5, soil:10.5, limit:14, radius:4.9, extinction:3.45, life:350, bw:9.3 }
  };
  // 樹冠の重なりを、横方向の葉の分布と受光点より上にある葉の割合で近似。
  function lightAt(x,h,skip,noOak=false) {
    let lai=0;
    for(const p of plants){
      if(p===skip || h>=p.h || (noOak && p.kind==="oak")) continue;
      const dist = Math.abs(x-p.x)*W;
      if(dist>=p.r) continue;
      const vertical = cap((p.h-h)/(.32*p.h));
      lai += p.k * (1-ramp(.46,1,dist/p.r)) * vertical;
    }
    return 100*Math.exp(-shade*lai);
  }
  // 樹頂だけでなく、樹冠の上・中・下部それぞれで左右・中央の受光を近似。
  function crownLight(p,noOak=false){
    if(p.h<2)return lightAt(p.x,p.h,p,noOak)
    let light=0;
    if(!noOak)p.zones=[];
    for(const h of [.97,.80,.64]){
      let dx=p.r*(h>.9?.33:.68)/W;
      let band=0;
      for(const offset of [-dx,0,dx])band+=lightAt(cap(p.x+offset),p.h*h,p,noOak);
      if(!noOak)p.zones.push(band/3);
      light+=band;
    }
    return light/9;
  }
  function size(p) {
    const t=traits[p.kind], u=cap(p.h/t.H);
    p.r = .12+t.radius*Math.pow(u,.70);
    // 光不足が長引くと葉が減り、下層への遮光も弱まる。幹の現存量は維持する。
    p.decline = p.kind==='pine'&&p.h>5 ? cap(p.stress/(5+p.h*.35)) : 0;
    p.k = t.extinction*Math.min(1,.08+u*1.9)*(1-.50*p.decline);
    p.mass=t.bw*Math.pow(u,1.9);
  }
  function newborn(type, x,z,shape,span){
    const t=traits[type];
    // 同時期に定着した木にも寿命のばらつきを与え、老木の枯死と更新を個体別に扱う。
    const lifeVariation = type==='oak' ? .65+.70*span : .76+.48*span;
    const p={kind:type,id:++uid,x,z,h:.13,age:0,stress:0, vigor:.9+.20*shape,life:t.life*lifeVariation};
    size(p); plants.push(p);
  }
  for (let year=0;year<=500;year++) {
    const floor=bed.map(b=>lightAt(b.x,.1));
    let light=0, grassCover=0, mossCover=0, shrubCover=0;
    for (let i=0;i<N;i++){
      const b=bed[i];
      light+=floor[i]; grassCover+=100*b.grass; mossCover+=100*b.moss;
      if(plants.some(p=>p.kind==='shrub' && Math.abs(p.x-b.x)*W<p.r)) shrubCover+=100;
    }
    light/=N; grassCover/=N; mossCover/=N; shrubCover/=N;
    const biomass={pine:0,shrub:0,oak:0};
    const treeData=plants.map(p=>{
      p.top=lightAt(p.x,p.h,p);
      p.light=p.kind==='shrub'?p.top:crownLight(p);
      p.open=p.kind==='pine'?crownLight(p,true):p.light;
      // 成木の樹冠平均に対する衰退の目安。光補償点や樹種固有の実測値ではない。
      p.need=p.kind==='pine'?18+21*ramp(4,12,p.h):traits[p.kind].min;
      p.tolerance=(p.kind==='oak'?16:5)+p.h*.35;
      biomass[p.kind]+=p.mass;
      return {id:p.id,kind:p.kind,x:p.x,z:p.z,h:p.h,age:p.age,light:p.top,received:p.light,zones:p.zones,withoutOak:p.open,stress:p.stress,decline:p.decline,need:p.need,tolerance:p.tolerance};
    });
    const moss=mossCover*.032, grass=grassCover*.138,
          pine=Math.min(100,biomass.pine), oak=Math.min(100,biomass.oak), shrub=Math.min(100,biomass.shrub);
    // ステージ名は被度・現存量に後から付ける表示用ラベル。個体の更新計算には用いない。
    const oakShare=oak/Math.max(1,pine+oak);
    const stage= pine+oak>=Math.max(7,shrub*.80) ? (oakShare<.22 ? 4:oakShare<.75 ? 5:6) :
       shrub>4?3:grassCover>=27?2:mossCover>4?1:0;
    // 林床の小型草本は低い現存量で、リターへの寄与はこの簡易モデルでは省く。
    const fern=bed.reduce((s,b)=>s+b.fern,0)/N;
    snapshots.push({soil,organic,light,moss,grass:grass+fern*1.8,groundFern:bed.map(b=>b.fern),fallen:fallen.map(a=>({...a})),pine,oak,shrub,grassCover,mossCover,shrubCover,plants:treeData,ground:floor,groundGrass:bed.map(b=>100*b.grass),groundMoss:bed.map(b=>100*b.moss),stage});

    // 岩石の風化と植物による細粒物質の捕捉。落葉・枯死 → 分解 → 腐植・土壌。
    let litter = moss*.072 + grass*.098 + shrub*.078 + pine*.031 + oak*.041;
    for(let i=0;i<N;i++){
      const b=bed[i], sun=floor[i], local=soil*b.texture;
      const cm = (.04 + .94*ramp(3,24,sun))*(1-.93*b.grass)*(1-.82*ramp(2,6,local));
      b.moss=cap(b.moss+(.025+.22*b.moss)*(cm-b.moss));
      const cg = ramp(1,2.5,local)*ramp(8,60,sun);
      const shadeHerbs = ramp(8,16,local)*ramp(.3,6,sun)*(1-ramp(23,62,sun));
      b.fern=cap(b.fern+.10*(shadeHerbs-b.fern));
      b.grass=cap(b.grass+(.075+.32*b.grass)*(cg-b.grass));
    }
    // 倒木は落葉と区別し、毎年崩れた分だけを移す。fraction は元の木に対する残存割合。
    // 分解分の一部は土壌有機物に、残りは分解者の呼吸による CO₂ 放出などに回ると簡略化。
    // 0.48 は有機物指数への換算係数で、実測した炭素の移行率ではない。
    fallen=fallen.filter(t=>t.since<t.duration);
    for(const t of fallen){
      const previous=t.fraction;
      t.since++;
      t.fraction=Math.pow(1-t.since/t.duration,1.5);
      t.litterInput=(previous-t.fraction)*t.mass*.48;
      litter+=t.litterInput;
    }
    // 受光と土壌の両方が成長を制限する。光不足の累積や寿命によって枯死する。
    const live=[];
    for(const p of plants){
      const t=traits[p.kind], lightFactor=p.kind==='oak'?p.light/(p.light+12):ramp(t.min*.58,t.opt,p.light);
      const water=ramp(t.soil*.35,t.limit,soil+organic*.05);
      const growth=water*ramp(t.min*.75,t.min*1.25,p.light)*(.048+.952*lightFactor);
      const low = p.light<p.need;
      p.age++;
      p.stress=Math.max(0,p.stress+(low?1:-1));
      if(p.age>=p.life || p.stress>p.tolerance){
        if(p.h>5){
          // 大きな木ほど長く残り、局所的な土壌条件によっても期間が変わる模式例。
          const local=bed[Math.round(p.x*(N-1))].texture;
          const duration=25+Math.round(10*cap((p.h-5)/18)+5*cap((1.25-local)*2));
          fallen.push({x:p.x,z:p.z,h:p.h,id:p.id,kind:p.kind,age:p.age,mass:p.mass,decline:p.decline,
                       cause:p.stress>p.tolerance?"shade":"age",since:0,duration,fraction:1,litterInput:0});
        }else litter+=p.mass*.48;
        continue;
      }
      p.h+=t.speed*p.vigor*growth*(1-p.h/(t.H*p.vigor));
      size(p); live.push(p);
    }
    plants=live;
    const decayed = organic*.043;
    soil += (weather*(.028+.053*mossCover/100+.035*grassCover/100+.018*shrubCover/100) + decayed*.067)*(1-soil/65);
    organic=Math.min(100,organic-decayed+litter);

    // 毎年到来する種子を微地形上の発芽地点に配る。林冠下でも陰樹は定着できる。
    for (const type of ['shrub','pine','oak']){
      const t=traits[type], sites=type==='shrub'?22:12;
      for(let j=0;j<sites;j++){
        // 発芽の成否によらず同数の乱数を使用。条件を変えても種子の到来と個体差が同じになる。
        const x=(j+(type==='oak'?.98:.5)+(rand()-.5)*.60)/sites%1, z=rand(), ticket=rand(), shape=rand(),span=rand();
        if(soil<t.soil) continue;
        if(type!=='shrub'&&plants.some(p=>p.kind!=='shrub'&&Math.abs(x-p.x)*W<1.15))continue;
        const b=bed[Math.round(x*(N-1))];
        const sun=lightAt(x,.15);
        const enough=ramp(t.soil,t.limit,soil*(.8+.2*b.texture));
        const chance=type==='oak'? .08*ramp(.8,8,sun) : .15*ramp(t.min,t.opt*.85,sun);
        if(ticket>enough*chance) continue;
        // 陽樹は狭いすき間の直下だけが明るくても定着しにくい。
        // 左右3.5 m・高さ10 mの受光量を使い、林冠の開口の広さを簡略に表す。
        if(type==='pine'){
          const sideLight=Math.min(lightAt(cap(x-3.5/W),10),lightAt(cap(x+3.5/W),10));
          if(sideLight<t.min) continue;
        }
        if(plants.some(p=>p.kind===type && Math.abs(p.x-x)*W<(type==='shrub'?1.55:type==='oak'&&p.h>=8 ? .95 : 3.25))) continue;
        newborn(type,x,z,shape,span);
      }
    }
  }
  return snapshots;
}
