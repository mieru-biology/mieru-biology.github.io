'use strict';
const opts={spark:true,heat:true,gas:'classic',hydrogen:true,mineral:true,cycle:true,round:1,seq:'AUGCAG',catalyst:true,rna:true,feed:true,shear:true};
let topic='miller',seed=4;
const data={
miller:{
  nav:'ミラーの実験',heading:'ミラーの実験',cover:11,stops:[5,11,18,26],
  question:'生物がいなくても、アミノ酸はできるのだろうか？',
  steps:[['水の蒸発','水を加熱し、水蒸気と混合気体が装置を巡る。'],['火花放電','雷を模した放電で、気体中の分子が反応する。'],['冷却・凝縮','水蒸気が冷えて水滴になり、反応生成物を運ぶ。'],['実験の結果','回収液からグリシンやアラニンなどのアミノ酸が検出された。']],
  tip:'放電を止めて、最後の場面を見てみよう。加熱と放電は、それぞれ何をしている？',
  science:['1953年、ミラーはメタンなどを含む混合気体に火花放電を行い、アミノ酸を検出した。','原始地球でも雷などが有機物をつくるエネルギー源になった可能性がある。当時の大気の組成には諸説がある。','装置と分子を模式的に描き、検出されたアミノ酸のうち２種類を示す。条件を変えた場合の生成物の種類や量は予測していない。'],
  guide:['ミラー・ユーリーの実験','フラスコの水は海、上の容器の気体は大気、放電は雷を表します。水蒸気が冷えて液体に戻ると、反応でできた物質の一部が水に溶けます。気体中で生じた中間体が水中でさらに反応し、アミノ酸などができます。','メタン（CH₄）はそれ自体が有機物です。この実験からわかるのは、生物の助けを借りずに単純な分子からアミノ酸を合成できることです。','気体の組成を変えると、同じエネルギーを与えても進む反応が異なります。比較画面で検出結果を表示していない場合も、生成物がまったくないという意味ではありません。図の分子は結合を見やすくするための模式図です。'],
  refs:[['日本天文学会「ミラーの実験」','https://astro-dic.jp/millers-experiment/'],['Miller（1953）アミノ酸の非生物的合成','https://doi.org/10.1126/science.117.3046.528']]
},
vent:{
  heading:'熱水と鉱物',cover:23,stops:[4,11,20,27],
  question:'無機物の二酸化炭素と水素から、有機物はできる？',
  steps:[['熱水の環境','海底の熱水環境を想定し、水中の分子に注目する。'],['鉱物の表面','二酸化炭素と水素が、鉄を含む鉱物の表面に近づく。'],['炭素の固定','鉱物が触媒となって反応が進み、ギ酸イオンが生じる。'],['生成物','実験では酢酸やピルビン酸なども検出された。']],
  tip:'ミラーの実験と比べてみよう。それぞれの有機物に含まれる炭素は、どの物質に由来する？',
  science:['熱水環境を模した実験で、鉱物の作用により二酸化炭素と水素からギ酸などが生じた。','海底でのこのような反応が、生命の代謝の起源に関わった可能性がある。','海底は想像図。式はアルカリ性水溶液での総反応を示す。途中の反応や生成量は示していない。'],
  guide:['無機物から有機物へ','二酸化炭素（CO₂）と水素（H₂）はともに無機物です。二酸化炭素が還元されると、炭素を含む単純な有機物ができます。','Preinerらは熱水環境を模したアルカリ性の水溶液で、磁鉄鉱などの鉱物が反応を助けることを示しました。ギ酸はアルカリ性の水中では主にギ酸イオン（HCOO⁻）として存在します。','OH⁻ は水酸化物イオンです。式の左右で、原子の種類と数、電荷の合計が同じになることを確認しましょう。この式が表す反応はいくつもの段階を経て進みます。','この実験で有機物ができたことと、生命が海底で誕生したという仮説は区別して考えます。'],
  refs:[['Preiner ほか（2020）熱水環境と炭素の固定','https://doi.org/10.1038/s41559-020-1125-6']]
},
poly:{
  nav:'有機物の重合',heading:'乾燥と湿潤',cover:21.8,stops:[4,13,21.8,28.6],
  question:'水たまりが乾いて、また水が戻ると、分子の鎖はどうなる？',
  steps:[['水中の分子','小さな有機分子が水中を動いている。'],['濃縮','水が蒸発すると、分子どうしの距離が近くなる。'],['重合','条件がそろうと、小さな分子が次々につながり、鎖が伸びる。'],['加水分解','水が戻ると一部の結合が切れ、短くなった鎖が残る。']],
  tip:'１周目と３周目の最後の場面を比べよう。水が戻った後、いくつの粒が鎖につながっているだろう？',
  science:['特定の有機物を使った実験では、加熱・乾燥と再加水を繰り返すと、ペプチド結合を含む鎖ができた。','乾燥と湿潤を繰り返す環境で、生命に関わる分子の鎖が生じた可能性がある。','粒は分子の単位を表す。分子の種類や反応の途中は省いている。つながる個数や切れる位置は模式例で、実測値ではない。'],
  guide:['分子が鎖になるまで','水が蒸発すると、同じ数の分子がより狭い範囲に集まり、濃度が上がります。分子が近づくだけで必ず結合するわけではありません。反応が起きるには、材料となる分子の性質や温度などの条件がそろう必要があります。','小さな分子が次々に結びつき、大きな分子になる反応を重合といいます。図では１つの粒が１つの単位を表し、単位どうしをつなぐ線が結合を表します。','水が関わって結合が切れる反応を加水分解といいます。図では、鎖の一部が切れても残りの部分はつながったままです。２周目以降は、前の周で残った鎖から始まります。'],
  refs:[['Forsythe ほか（2015）乾湿サイクルとペプチド結合','https://doi.org/10.1002/anie.201503792']]
},
lipid:{
  nav:'膜の形成',heading:'小胞ができるまで',cover:21.1,stops:[2,12.3,21.1,27],
  question:'水中の脂肪酸は、どうやって分子を包み込むのだろう？',
  tip:'膜が閉じる少し前に、紫の分子を開口部の近くに置いてみよう。どの分子が内側に残るだろう？',
  science:['水中で脂肪酸が自己集合し、二重層の膜に囲まれた小胞ができることがある。','小胞が分子を閉じ込めることで、外界とは異なる反応の場ができた可能性がある。','膜の形の変化はあらかじめ設定している。紫の分子は、膜が閉じたときの位置によって内側と外側に分かれる。']
},
rna:{
  nav:'RNAの複製',heading:'RNAワールド',cover:13.5,stops:[6.1,13.8,22.15,28.8],
  question:'RNAはどうやって情報を写し、反応を助けるのだろう？',
  steps:[['RNA形成','ヌクレオチドがつながって、１本の鎖ができる。'],['相補鎖','AとU、GとCが対合し、逆向きに新しい鎖が伸びる。'],['再コピー','鎖が離れ、相補鎖を鋳型に元と同じ配列ができる。'],['触媒作用','別の例で、折りたたまれたRNAが断片の連結を助ける。']],
  tip:'最初の鎖の塩基を１つ変えよう。相補鎖と、そこからもう一度コピーした鎖のどこが変わる？',
  science:['RNAは塩基配列として情報をもち、特定の配列は折りたたまれて反応を触媒する。','RNAが遺伝情報の保持と触媒作用を担った時代を想定するのがRNAワールド仮説。','６塩基の例では、材料の活性化や鎖の分離条件を省略。これだけで自律的に増え続けるわけではない。'],
  guide:['RNAと自己複製のしくみ','鋳型のAにはU、GにはCが向き合います。向かい合う２本の鎖の向きは逆で、新しい鎖は５′端から３′端へ伸びます。短い鎖（プライマー）の３′端に材料が加わる例を示します。図では短い鎖を２塩基に簡略化しています。一度相補鎖をつくり、さらにその相補鎖を写すと、元と同じ配列が得られます。','点線は塩基間の水素結合（A–Uは２本、G–Cは３本）、骨格の実線は糖とリン酸をつなぐ共有結合を表します。らせん状の立体構造は省略しています。','塩基対をつくることと、隣り合うヌクレオチドが共有結合でつながることは別の過程です。この図では反応できる状態の材料と適切な反応条件を仮定しています。','触媒として働くRNAをリボザイムといいます。最後の場面では、６塩基の鋳型とは別の長いRNAが、断片どうしをつなぐ例を示しています。','2026年に報告された45ヌクレオチドのリボザイムQT45は、異なる実験条件で、自身の相補鎖と自身と同じ配列をそれぞれ合成しました。原始地球で複製が自律的に続くしくみがどう生じたかは、今も研究されています。'],
  refs:[['Robertson・Scott（2007）RNA断片を連結するリボザイム','https://doi.org/10.1126/science.1136231'],['UKRI（2026）小さなリボザイムQT45','https://www.ukri.org/news/scientists-chemical-breakthrough-sheds-light-on-origins-of-life/'],['O’Flaherty ほか（2018）小胞内でのRNAの鋳型依存的合成','https://doi.org/10.1021/jacs.8b00639']]
},
cell:{
  nav:'原始細胞',heading:'原始細胞のモデル',cover:25.6,stops:[7.15,10.55,21,28.85],
  question:'膜が分かれるとき、内側のRNAはどう受け継がれる？',
  steps:[['区画化','曲がった膜が閉じると、水と一緒にRNAが内側に残る。'],['内部の複製','小さな材料が膜を通り、RNAを鋳型に相補鎖が伸びる。'],['膜の成長','周囲の脂肪酸が膜に加わり、小胞が横に伸びる。'],['分裂と分配','水の流れでくびれが切れ、内容物が別々の小胞に分かれる。']],
  tip:'「再実験」を押し、４番目の場面で止めて比べよう。元と同じ配列のRNAは、毎回両方の小胞に入るだろうか？',
  science:['脂肪酸小胞の内部での短いRNAの鋳型依存的合成と、モデル小胞の成長・分裂は別々の実験で調べられている。','膜の成長・分裂と遺伝情報の複製が結びつくと、性質を受け継ぐ原始細胞が生まれたかもしれない。','別々の現象をつないだ仮説モデル。RNAの本数は相補鎖も含む。膜の形や分配は例であり、原始生命の再現ではない。'],
  guide:['膜と遺伝情報を組み合わせる','「膜の形成」で見た小胞の中に、今度はRNAが入ると仮定します。「RNAの複製」で選んだ配列を使用します。４色の粒がつながったものがRNAです。番号は５′端につけた目印です。①は元の鎖、②は相補鎖、③は再コピーでできた鎖です。','反応できるように活性化した材料が膜を通り、内部で鎖が伸び、２本の鎖が離れると仮定しています。プライマーや反応を助ける分子は省略しました。相補鎖ができた後、さらに元と同じ配列の鎖ができるところまでを仮定します。','脂肪酸が加わって膜の面積が増えると、小胞が細長くなり、水流などの力で分かれることがあります。細胞分裂のように遺伝情報が均等に分けられる保証はありません。研究例では何重にも膜のある小胞が細長く伸び、複数の小胞に分かれました。図では二重層を１枚とし、２個に分かれる例を示します。','３本のRNAが左右どちらに残るかは１本ずつ乱数で決めています。「再実験」では３本すべてが片側に入る場合もあります。実測の確率を表すものではありません。','膜だけでも分かれることがあります。自律的な複製、成長、遺伝が続くために何が必要かを考えてみましょう。'],
  refs:[['Zhu・Szostak（2009）モデル小胞の成長と分裂','https://doi.org/10.1021/ja900919c'],['O’Flaherty ほか（2018）小胞内でのRNAの鋳型依存的合成','https://doi.org/10.1021/jacs.8b00639']]
}};
const baseColors={A:'#208254',U:'#c5434b',C:'#226aba',G:'#a46b00'};
const glyphs={
miller:'<path d="M9 3h6M10 3v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M7.5 14h9"/><path d="M14 6h6v6"/><circle cx="11" cy="17" r=".65"/>',
poly:'<path d="M5 14l4-7 6 10 4-8"/><circle cx="5" cy="15" r="3"/><circle cx="10" cy="6" r="3"/><circle cx="15" cy="18" r="3"/><circle cx="19" cy="8" r="3"/>',
lipid:'<circle cx="12" cy="12" r="9.6" stroke-dasharray="1.2 3.1" stroke-width="3.1"/><circle cx="12" cy="12" r="5.8"/>',
rna:'<path d="M3 4C3 15 20 9 20 21M21 3C21 15 4 9 4 21M5 6h14M5 18h14M8 9h8M8 15h8"/>',
cell:'<path d="M5 5C0 8 1 18 6 19s5-3 7-2 3 3 6 1 5-12-1-13-5 3-7 2S8 3 5 5Z"/><circle cx="7" cy="12" r="2"/><circle cx="17" cy="11" r="2"/>'
};
const icons=name=>'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">'+glyphs[name]+'</svg>';
const currentPhase=()=>topic==='lipid'?phase(t):Math.min(3,Math.floor(t/7.5));
const posCache={};
function initLessons(){
  data.lipid.steps=steps.map(b=>[b.querySelector('strong').textContent,b.querySelector('small').textContent]);
  for(const key of Object.keys(glyphs)){
    let el=document.createElement('a');el.href='#'+key;el.id='tab-'+key;
    el.innerHTML=icons(key)+'<span>'+data[key].nav.replace('の','の<wbr>')+'</span>';
    $('chapters').append(el)
  }
  document.querySelector('.controls').append($('wide'));
  steps.forEach(b=>{b.prepend(document.createElement('i'))});
  function route(){
    const key=location.hash.slice(1);
    if(document.body.dataset.topic)posCache[topic]=[t,cover];
    topic=Object.hasOwn(data,key)?key:'miller';
    if(wide)$('wide').click();
    if($('info').open)$('info').close();if($('explore').open)$('explore').close();
    setPlay(false);
    const d=data[topic],lip=topic==='lipid',item=topic;
    document.body.dataset.topic=topic;
    $('viewer').setAttribute('aria-label',d.heading);
    document.body.classList.add('ready');
    document.title='見える化学進化｜'+d.heading+'｜見える生物学';
    $('world').setAttribute('aria-label',d.question+' '+d.steps.map(s=>s[0]).join('、'));
    $('question').textContent=d.question;$('topic').textContent=lip?'脂肪酸から小胞へ':d.guide[0];
    document.querySelector('.sidehead h2').textContent=d.heading;
    $('trial').title=lip?'分子の配置を変えて最初から再生':topic==='cell'?'RNAの分配を決め直して最初から再生':'選んだ条件で最初から再生';
    document.querySelector('.note span').textContent=d.tip;
    for(let link of $('chapters').children){
      if(link.id==='tab-'+item)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current')
    }
    $('lipKey').hidden=$('lipText').hidden=!lip;$('count').hidden=true;
    $('newText').hidden=lip;$('setting').hidden=lip;
    if(!lip){
      $('world').style.cursor='default';
      $('newText').innerHTML=d.guide.slice(1).map(p=>'<p>'+p+'</p>').join('')+
       '<h3>参考資料</h3>'+d.refs.map(([name,url])=>'<a href="'+url+'" target="_blank" rel="noopener">'+name+'</a>').join('')+
       (topic==='miller'?'<h3>関連する実験</h3><a href="#vent">熱水環境と鉱物の働きを見る</a>':'');
    }
    [ 'observed','hypothesis','simplified' ].forEach((k,i)=>{$(k).textContent=d.science[i]});
    [t,cover]=posCache[topic]||[d.cover,true];
    settings();renderMarks();setPlay(false);draw()
  }
  window.addEventListener('hashchange',route);route()
}
function refreshSteps(){
  let desc=data[topic].steps.map(a=>[...a]),s=opts;
  const change=(i,a,b)=>desc[i]=[a,b];
  if(topic==='miller'){
    if(!s.heat){change(0,'加熱なし','水を加熱せず、装置内の水の循環を止めて比べる。');change(2,'循環の停止','水蒸気が送り込まれず、冷却管に水滴が流れない。')}
    if(!s.spark)change(1,'放電なし','雷に相当するエネルギーを与えない場合を見る。');
    if(!s.heat||!s.spark||s.gas!=='classic')change(3,'条件の比較','元の実験と異なる条件。アミノ酸の検出結果は示していない。')
  }
  if(topic==='vent'&&(!s.hydrogen||!s.mineral)){
    change(1,'条件の変更',!s.hydrogen?'水素を供給しない場合を見る。':'反応を助ける鉱物を取り除いた場合を見る。');
    change(2,'反応の比較','この条件では、モデルが扱う反応経路は表示しない。');
    change(3,'条件の比較','何を戻せば、このモデルの反応が進むだろう？')
  }
  if(topic==='poly'&&!s.cycle){
    change(1,'水中を維持','水が減らないので、乾燥による濃縮は起こらない。');
    change(2,'分散の継続','このモデルでは乾燥時の反応が起こらない。');
    change(3,'条件の比較','乾湿を繰り返したときと、水中の分子の状態を比べよう。')
  }
  if(topic==='rna'&&!s.catalyst)change(3,'触媒なし','連結を助けるRNAがない条件で、２本の断片を観察する。');
  if(topic==='cell'){
    if(!s.rna){
      change(0,'区画化','RNAが入らなくても、膜は閉じて小胞になる。');
      change(1,'鋳型なし','材料があっても、配列を写し取るための鋳型がない。');
      change(3,'分裂','膜は分かれるが、RNAはどちらにも受け継がれない。')
    }
    if(!s.feed){change(2,'供給なし','新たな脂肪酸が加わらないので、膜は大きくならない。');change(3,'分裂なし','このモデルでは小胞は丸いまま、分裂しない。')}
    else if(!s.shear)change(3,'外力なし','水流による力を加えない場合、小胞は伸びたままになる。')
  }
  steps.forEach((b,i)=>{
    b.querySelector('strong').textContent=desc[i][0];
    b.querySelector('small').textContent=desc[i][1];
    b.querySelector('i').textContent=i+1;
    b.setAttribute('aria-label',desc[i].join('。'));
    b.removeAttribute('aria-current')
  })
}
function settings(){
  const s=$('setting'),d=opts;
  s.replaceChildren();refreshSteps();
  if(topic==='lipid')return;
  const row=document.createElement('div');row.className='opts';s.append(row);
  function check(key,label){
    const l=document.createElement('label');
    l.innerHTML='<input type="checkbox" '+(d[key]?'checked':'')+'>'+label;
    let el=l.firstChild;
    el.onchange=()=>{
      d[key]=el.checked;refreshSteps();
      if(key==='cycle')$('round').disabled=!d.cycle;
      if(key==='catalyst')seek(28.8);
      else seek(t)
    };
    row.append(l)
  }
  function select(key,name,values){
    let l=document.createElement('label');l.className='rate';
    l.innerHTML='<select id="'+key+'" aria-label="'+name+'">'+Object.entries(values).map(([v,n])=>'<option value="'+v+'">'+n+'</option>').join('')+'</select>';
    let el=l.firstChild;el.value=d[key];
    el.onchange=()=>{d[key]=key==='round'?+el.value:el.value;refreshSteps();seek(t)};
    row.append(l)
  }
  function colorKey(keys){
    const l=document.createElement('div');l.className='keys';
    for(let [name,col] of keys){
      let a=document.createElement('span');a.innerHTML='<i style="background:'+col+'"></i>'+name;l.append(a)
    }
    s.append(l)
  }
  if(topic==='miller'||topic==='vent'){
    if(topic==='miller'){
      check('heat','加熱');check('spark','放電');select('gas','気体の組成',{classic:'CH₄・NH₃・H₂・水蒸気',neutral:'CO₂・N₂・水蒸気'})
    }else{check('hydrogen','水素');check('mineral','鉱物')}
    colorKey([['炭素','#435361'],['水素','#fff'],['酸素','#e65654'],...(topic==='miller'?[['窒素','#427bd4'],['生成物の目印','#efb233']]:[])])
  }else if(topic==='poly'){
    check('cycle','乾燥と湿潤を繰り返す');select('round','乾湿サイクルの回数',{1:'１周目',2:'２周目',3:'３周目'});$('round').disabled=!d.cycle;
    colorKey([['有機分子の単位','#18aaa5'],['分子どうしの結合','#17636a']])
  }else if(topic==='rna'){
    let edit=document.createElement('div');edit.className='bases';edit.append('5′');
    for(let i=0;i<6;i++){
      let b=document.createElement('button');
      function update(){
        b.textContent=d.seq[i];b.style.background=baseColors[d.seq[i]];
        b.setAttribute('aria-label',(i+1)+'番目の塩基 '+d.seq[i]+' を変更')
      }
      b.onclick=()=>{
        let seq=[...d.seq];seq[i]='AUGC'[('AUGC'.indexOf(seq[i])+1)%4];d.seq=seq.join('');update();if(t>=22.5||t<5)seek(13.7);else seek(t)
      };
      update();edit.append(b)
    }
    edit.append('3′');row.append(edit);check('catalyst','リボザイム');
    colorKey([['A アデニン',baseColors.A],['U ウラシル',baseColors.U],['G グアニン',baseColors.G],['C シトシン',baseColors.C]])
  }else if(topic==='cell'){
    check('rna','RNA');check('feed','脂肪酸の供給');check('shear','水流による力');
    let a=document.createElement('a');a.href='#rna';a.textContent='鋳型 5′–'+d.seq+'–3′';a.title='RNAの配列を変える';row.append(a);
    colorKey([['脂肪酸の頭部','#16abaa'],['尾部','#fac44d'],['A',baseColors.A],['U',baseColors.U],['G',baseColors.G],['C',baseColors.C]])
  }
}
