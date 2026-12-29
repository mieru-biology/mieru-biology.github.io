'use strict';
const opts={spark:true,heat:true,example:'cycle',material:'glycine',hydrolysis:false,hydrogen:true,mineral:true,cycle:true,round:1,seq:'AUGCAG',catalyst:true,rna:true,feed:true,shear:true};
let topic='miller',seed=4;
const data={
miller:{
  nav:'ミラーの実験',heading:'ミラーの実験',cover:11,stops:[5,11,18,26],
  question:'生物がいなくても、アミノ酸はできるのだろうか？',
  steps:[['水の蒸発','水を加熱し、水蒸気と混合気体が装置を巡る。'],['火花放電','雷を模した放電で、気体中の分子が反応する。'],['冷却・凝縮','水蒸気が冷えて水滴になり、反応生成物を運ぶ。'],['実験の結果','回収液からグリシンやアラニンなどのアミノ酸が検出された。']],
  tip:'放電を止めて、最後の場面を見てみよう。加熱と放電は、それぞれ何をしている？',
  science:['1953年、ミラーは混合気体に火花放電を行い、アミノ酸を検出した。後の実験では、水素が少ない条件でメタンを二酸化炭素に替えると、アミノ酸の生成量が減った。','原始地球でも雷などが有機物をつくるエネルギー源になった可能性がある。当時の大気の組成には諸説がある。','装置と分子を模式的に描き、検出されたアミノ酸のうち２種類を示す。条件を変えた場合の生成物の種類や量は予測していない。'],
  guide:['ミラー・ユーリーの実験','フラスコの水は海、上の容器の気体は大気、放電は雷を表します。水蒸気が冷えて液体に戻ると、反応でできた物質の一部が水に溶けます。気体中で生じた中間体が水中でさらに反応し、アミノ酸などができます。','メタン（CH₄）はそれ自体が有機物です。この実験からわかるのは、生物の助けを借りずに単純な分子からアミノ酸を合成できることです。','後の放電実験では、水素の割合が低いとき、炭素源をメタンから二酸化炭素に変えると、アミノ酸の生成量が減りました。水素の割合が高いと、生成量が同程度になる場合もありました。'],
  refs:[['日本天文学会「ミラーの実験」','https://astro-dic.jp/millers-experiment/'],['Miller（1953）アミノ酸の非生物的合成','https://doi.org/10.1126/science.117.3046.528'],['Schlesinger・Miller（1983）気体の組成とアミノ酸の生成量','https://doi.org/10.1007/BF02101642']]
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
  nav:'有機物の重合',heading:'乾湿と重合',cover:26.9,stops:[1.48,3.99,6.89,9.62],
  question:'水たまりが乾いて、また水が戻ると、グリシンの鎖はどうなる？',
  steps:[['水中','ミラーの実験でもできたアミノ酸、グリシンに注目する。'],['濃縮','水が蒸発すると、狭い範囲にグリシンが集まる。'],['脱水縮合','カルボキシ基とアミノ基から水１分子分が取れ、ペプチド結合ができる。'],['再び湿潤','水が戻っても結合の一部は残り、次の乾燥で鎖が伸びることがある。']],
  tip:'水が戻ったとき、つながっているグリシンは何個？　１回目と３回目で比べよう。画面上部の3Dボタンで、そのときの鎖を回して観察できる。',
  science:['グリシンと塩類を含む混合物を、加熱して乾かし、再び水を含ませる操作を繰り返すと、グリシンが数個つながった短いペプチドができた。','原始地球の水辺で乾燥と湿潤が繰り返され、短い分子の鎖ができた可能性がある。','１本の鎖が伸びる例を示す。１回ごとに必ず１個ずつ増えるわけではない。鎖の長さや反応の進み方は温度や共存する物質に左右される。'],
  guide:['乾湿を繰り返すと鎖が伸びるのはなぜ？','ミラーの実験で検出されたアミノ酸の一つがグリシン（H₂N−CH₂−COOH）です。ここでは、グリシンが水辺に集まったと仮定し、次にどんな変化が起こりうるかを考えます。','水が蒸発すると分子が濃縮されます。加熱などの条件がそろい、水が少なくなると、分子がつながる脱水縮合が進みやすくなります。図の黄色い枠はカルボキシ基（−COOH）、青い枠はアミノ基（−NH₂）です。','一方の −OH と、もう一方の −H に相当する水１分子分が取れて、炭素と窒素の間にペプチド結合ができます。小さな分子が次々につながり、大きな分子になる反応が重合です。','水が戻ると、残った鎖や未反応の分子が再び動き、混ざります。結合が残れば、次に乾いたときに鎖がさらに伸びる可能性があります。一方で、水が関わって結合が切れる加水分解も起こりえます。','図では２個がつながるとジペプチド、３個でトリペプチド、４個でテトラペプチドになります。構造式は反応の前後を比べるため、電離の状態や途中の反応を省いています。水たまりは想像図です。','ほかの４項目では分子のつながり方や集まり方を比較できます。同じ水たまりでRNAやデンプン、膜がすべて生じたという意味ではありません。'],
  refs:[['Campbell ほか（2019）乾湿の繰り返しによるグリシンの重合','https://doi.org/10.1038/s41467-019-11834-1']]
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
// The first three examples compare covalent links. The fourth compares self-assembly.
const chainRefs=[['Cooper『The Cell』細胞を構成する分子','https://www.ncbi.nlm.nih.gov/books/NBK9879/']];
const examples={
 cycle:{...data.poly,label:'乾湿と重合'},
 peptide:{
  label:'アミノ酸',heading:'ポリペプチド',cover:12.5,stops:[4,12.5,21.95,28.6],
  question:'アミノ酸どうしは、どの部分でつながる？',
  steps:[['アミノ酸','一方のグリシンのカルボキシ基と、もう一方のアミノ基に注目。'],['脱水縮合','水１分子が取れ、炭素と窒素の間にペプチド結合ができる。'],['鎖の伸長','グリシンやアラニンなどが次々につながっていく。'],['長い鎖','多数のアミノ酸がつながった鎖をポリペプチドという。']],
  tip:'「脱水縮合」で止めて、左右のアミノ酸の間にできた結合を探そう。水になる原子はどこから来たかな？',
  science:['アミノ酸が２個つながるとジペプチドになる。多数のアミノ酸がつながったポリペプチドはタンパク質を構成する。','原始地球では乾燥と湿潤を繰り返す環境などで、短いペプチドが生じた可能性がある。','見やすいように鎖を折り返している。反応に必要な条件は省略しており、アミノ酸を水に溶かすだけでは長い鎖はできにくい。'],
  guide:['アミノ酸からポリペプチドへ','「ミラーの実験」で検出されたグリシンを２個並べました。一方のカルボキシ基（−COOH）と、もう一方のアミノ基（−NH₂）から水１分子分が取れ、−CO−NH− ができます。ここにできる結合がペプチド結合です。','２つのグリシンからできたジペプチドをグリシルグリシンといいます。３番目の場面からは、グリシン（Gly）やアラニン（Ala）に由来する部分を１つずつ球で表しています。','これは結合前後の構造の比較です。実際に反応が進むには、材料の活性化などの条件が必要です。現代の細胞ではリボソームがポリペプチドを合成します。原始地球で長い鎖がどのようにできたかについては研究が続いています。'],
  refs:[...chainRefs,['Forsythe ほか（2015）乾湿サイクルとペプチド結合','https://doi.org/10.1002/anie.201503792']]
 },
 nucleotide:{
  label:'ヌクレオチド',heading:'ヌクレオチド鎖',cover:12.5,stops:[4,12.5,21.9,28],
  question:'ヌクレオチドのどの部分がつながってRNAになる？',
  steps:[['構成単位','RNAのヌクレオチドはリン酸・糖（リボース）・塩基からなる。'],['結合','１つ目の糖と２つ目のリン酸がつながる。'],['鎖の伸長','次のヌクレオチドが３′末端に加わる。'],['RNA鎖','糖とリン酸が交互に並び、塩基の並び順が情報をもつ。']],
  tip:'リン酸と糖を５′端から順にたどろう。「RNAの複製」で配列を変えると、この鎖のどこが変わる？',
  science:['RNAでは、隣り合う糖がリン酸を介してつながっている。この結合をホスホジエステル結合という。','情報を記録できるRNAのような鎖が、初期の生命で重要な役割を果たした可能性がある。','現在のRNAに見られる３′–５′結合を示す。材料の活性化や触媒、反応に伴って離れる分子は省略。'],
  guide:['ヌクレオチドからRNAへ','RNAをつくるヌクレオチドには、糖としてリボースが含まれます。塩基にはアデニン（A）、ウラシル（U）、グアニン（G）、シトシン（C）の４種類があります。','鎖の端の糖の３′位と、次のヌクレオチドの糖の５′位がリン酸を介してつながります。これを繰り返すと、鎖は５′端から３′端に向かって伸びます。１本の鎖の骨格をつくるのは、糖とリン酸です。','図は「RNAの複製」と同じ６塩基の配列です。活性化された材料を想定した模式図で、図の順番に自然に並ぶことを示すものではありません。原始地球で同じ形の鎖がどのように生じたかは未解決です。'],
  refs:chainRefs
 },
 sugar:{
  label:'単糖',heading:'多糖のアミロース',cover:12.5,stops:[4,12.5,21.95,28.6],
  question:'グルコースがいくつもつながると、何ができる？',
  steps:[['単糖','単糖の一つ、グルコースを２つ並べる。'],['二糖','酸素原子を介してつながり、マルトース（麦芽糖）ができる。'],['鎖の伸長','同じ位置でさらにグルコースがつながる。'],['多糖','多数が鎖状につながったアミロースはデンプンの成分の一つ。']],
  tip:'「二糖」で止めて、２つの環の間を見てみよう。輪の中の酸素と、輪をつなぐ酸素を見分けられる？',
  science:['デンプンに含まれるアミロースは、グルコースが主にα-1,4-グリコシド結合でつながった多糖。','原始地球で糖がどのようにつながり、生命に利用され始めたかは、まだよくわかっていない。','現代の生物がつくる多糖を重合の例として示す。原始地球でデンプンができたことを示す図ではない。'],
  guide:['グルコースから多糖へ','グルコースは単糖の一種です。１つ目のグルコースの１位の炭素と、２つ目の４位の炭素が酸素原子を介してつながる例です。ここでできるα-1,4-グリコシド結合で、グルコースが２個つながったものがマルトースです。','この結合が繰り返されると長い鎖になります。アミロースはデンプンを構成する多糖の一つです。同じグルコースでも、結合の向きや位置が変わると、できる多糖の性質が変わります。','鎖は見やすいように折り返して描きました。図では環と結合部分を拡大し、それ以外の水素原子やヒドロキシ基などを省いています。実際の生物では活性化された糖と酵素が合成に関わります。'],
  refs:chainRefs
 },
 fatty:{
  label:'脂肪酸',heading:'脂肪酸から膜へ',cover:11,stops:[6.38,11,20.5,28],
  question:'脂肪酸のどの部分が水になじみ、どの部分が膜の内側を向く？',
  steps:[['鎖の長さ','脂肪酸の炭素・水素・酸素に注目し、鎖の長さが違う４種類を比べる。'],['頭部と尾部','デカン酸の頭部はカルボキシ基（−COOH）、尾部は炭化水素鎖。'],['自己集合','水中で脂肪酸が集まり、疎水性の尾部が向き合う。'],['二重層','頭部が両側の水に接し、尾部が内側に並ぶ。']],
  tip:'脂肪酸を１分子だけ目で追ってみよう。二重層ができるとき、水に触れているのは頭部と尾部のどちら？',
  science:['条件がそろうと脂肪酸は水中で自己集合し、脂質二重層をつくる。分子どうしは共有結合でつながっていない。','初期の細胞は、脂肪酸のような単純な分子が集まってできた膜に囲まれていた可能性がある。','最初の４種類は脂肪酸の構造を比べたもの。合成の反応経路は省き、膜ができる条件を想定した。'],
  guide:['脂肪酸の構造と膜の自己集合','炭素（C）と水素（H）と酸素（O）をすべて示しています。酪酸、ヘキサン酸、オクタン酸、デカン酸の順に比べると、炭素が２個多くなるごとに水素は４個多くなり、酸素は２個のままです。','デカン酸（C₁₀H₂₀O₂）は炭素を10個含む脂肪酸です。親水性の頭部にはカルボキシ基があり、残り９個の炭素を含む炭化水素鎖が疎水性の尾部になります。カルボキシ基の炭素は、酸素１個と二重結合し、もう１個の酸素は水素とつながっています。','小さな分子が共有結合で次々につながり、大きな分子になる反応を重合といいます。一方、脂肪酸が膜をつくるとき、一つひとつの分子は独立したまま、尾部と水の接触が少なくなるように集まります。これが自己集合です。','「膜の形成」では、二重層が曲がって閉じ、水中の分子を包み込む様子を観察できます。'],
  refs:[['原始地球で膜をつくる脂肪酸の起源に関する総説','https://doi.org/10.1021/acsearthspacechem.2c00168'],['Black・Blosser（2016）脂肪酸の膜と原始細胞の起源','https://doi.org/10.3390/life6030033']]
 },
};
for(const scene of Object.values(examples))scene.nav=data.poly.nav;
data.poly=examples.cycle;
const nucleotideCycle={
  ...examples.cycle,
  question:'乾燥と湿潤を繰り返すと、RNAの鎖はどう伸びる？',
  steps:[['水中','リン酸・糖・塩基をもつヌクレオチドが水中を動く。'],['濃縮','水が蒸発し、糖の −OH と隣のヌクレオチドのリン酸が近づく。'],['脱水縮合','糖とリン酸の間に結合ができ、鎖が伸びる。'],['再び湿潤','水が戻っても、つながった鎖が残ることがある。']],
  tip:'水が戻るたび、鎖に含まれる塩基の文字を数えよう。次のヌクレオチドが加わるのは、５′端と３′端のどちらだろう？　「分子3D」で「最後の結合」を選ぶと、その部分が強調される。',
  science:['ヌクレオチドを含む溶液を加熱して乾かし、再び水を加える操作を繰り返すと、RNAに似た鎖ができたという報告がある。'],
  guide:['乾湿を繰り返すとRNAの鎖はどう伸びる？','黄色の丸（P）はリン酸、五角形は糖（リボース）、色の違う四角形は塩基です。この３つが１組でヌクレオチドになります。Aはアデニン、Uはウラシル、Gはグアニン、Cはシトシンです。','水が蒸発すると、ヌクレオチドが濃縮されます。条件がそろうと、鎖の端にある糖の３′位の −OH と、次のヌクレオチドの５′位にあるリン酸が反応します。図では反応の前後を比べ、糖から H、リン酸から OH に相当する水１分子分が取れる様子を示しました。','糖と糖がリン酸を介してつながる結合をホスホジエステル結合といいます。緑の線は新しくできた結合です。３′端に次のヌクレオチドが加わると、鎖は５′端から３′端へと伸びます。','水が戻ると、残った鎖や未反応の分子が再び混ざります。「加水分解を見る」では、最後にできた結合が切れて短い鎖に戻る例を示します。','図では現在のRNAに見られる３′–５′結合に注目しました。乾湿を繰り返した研究では、２′–５′結合も混ざる可能性が示されています。ここでは電離や反応の途中の状態、ほかの結合や分解の経路は省いています。','「RNAの複製」で選んだ配列の先頭４文字を、鎖の伸び方を見る例に使っています。ここでは鋳型を使わず、配列を写し取る過程は扱いません。'],
  refs:[['乾湿の繰り返しとRNAに似た鎖の結合（2024）','https://doi.org/10.1016/j.bbrc.2024.149938'],['乾湿の繰り返しによるヌクレオチドの重合（2024）','https://doi.org/10.1073/pnas.2412784121']]
};
nucleotideCycle.science.push('原始地球で、乾いたり水が戻ったりする場所が、RNAのような鎖の形成を助けた可能性がある。','１回に１個ずつつながる様子と塩基の順番は説明用の例。実際にできる鎖の長さや結合の位置は条件によって異なる。');
const cycleScene=()=>opts.material==='rna'?nucleotideCycle:examples.cycle;
const baseColors={A:'#208254',U:'#c5434b',C:'#226aba',G:'#a46b00'};
const glyphs={
miller:'<path d="M9 3h6M10 3v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M7.5 14h9"/><path d="M14 6h6v6"/><circle cx="11" cy="17" r=".65"/>',
poly:'<path d="M5 14l4-7 6 10 4-8"/><circle cx="5" cy="15" r="3"/><circle cx="10" cy="6" r="3"/><circle cx="15" cy="18" r="3"/><circle cx="19" cy="8" r="3"/>',
lipid:'<circle cx="12" cy="12" r="9.6" stroke-dasharray="1.2 3.1" stroke-width="3.1"/><circle cx="12" cy="12" r="5.8"/>',
rna:'<path d="M3 4C3 15 20 9 20 21M21 3C21 15 4 9 4 21M5 6h14M5 18h14M8 9h8M8 15h8"/>',
cell:'<path d="M5 5C0 8 1 18 6 19s5-3 7-2 3 3 6 1 5-12-1-13-5 3-7 2S8 3 5 5Z"/><circle cx="7" cy="12" r="2"/><circle cx="17" cy="11" r="2"/>'
};
const icons=name=>'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">'+glyphs[name]+'</svg>';
const wetDryView=()=>topic==='poly'&&opts.example==='cycle';
const wetRound=()=>Math.min(3,1+Math.floor(t/10));
const wetTime=()=>t-10*(wetRound()-1);
const currentPhase=()=>{
  if(topic==='lipid')return phase(t);
  if(!wetDryView())return Math.min(3,Math.floor(t/7.5));
  const tm=wetTime();return tm<1.8?0:tm<4.25?1:tm<7.5?2:3
};
const cacheKey=()=>wetDryView()?'wetDry':topic;
const posCache={};
function initLessons(){
  data.lipid.steps=steps.map(b=>[b.querySelector('strong').textContent,b.querySelector('small').textContent]);
  for(const key of Object.keys(glyphs)){
    let el=document.createElement('a');el.href='#'+key;el.id='tab-'+key;
    el.innerHTML=icons(key)+'<span>'+data[key].nav.replace('の','の<wbr>')+'</span>';
    $('chapters').append(el)
  }
  document.querySelector('.controls').append($('wide'));
  const chooser=$('examples'),materials=$('wetMaterial');
  // Links to a specific view also work on reload. The main tab retains its previous view.
  function showExample(key,material=opts.material){
    posCache[cacheKey()]=[t,cover];
    opts.example=key;opts.material=material;
    data.poly=key==='cycle'?cycleScene():examples[key];
    const href=key==='cycle'?'poly-'+material:'poly-'+key;
    history.replaceState(null,'','#'+href);
    route(true)
  }
  for(const b of materials.children){
    b.onclick=()=>{
      if(wetDryView()&&opts.material!==b.dataset.material)showExample('cycle',b.dataset.material)
    }
  }
  for(const [key,scene] of Object.entries(examples)){
    const b=document.createElement('button');
    b.textContent=scene.label;b.dataset.example=key;
    b.onclick=()=>{
      if(topic!=='poly'||opts.example===key)return;
      // Molecule examples share a time position. The three-cycle timeline is independent.
      showExample(key);
    };
    chooser.append(b)
  }
  steps.forEach(b=>{b.prepend(document.createElement('i'))});
  function route(fromExample=false,key=location.hash.slice(1)){
    if(fromExample!==true&&document.body.dataset.topic)posCache[cacheKey()]=[t,cover];
    const section=key.startsWith('poly-')?key.slice(5):'';
    const materialLink=section==='rna'||section==='glycine';
    if(materialLink||Object.hasOwn(examples,section)){
      topic='poly';
      if(materialLink)opts.material=section;
      opts.example=materialLink?'cycle':section;
      data.poly=opts.example==='cycle'?cycleScene():examples[section]
    }else topic=Object.hasOwn(data,key)?key:'miller';
    materials.hidden=!wetDryView();
    if(wetDryView()){
      for(const b of materials.children)b.setAttribute('aria-pressed',String(b.dataset.material===opts.material))
    }
    if(wide)$('wide').click();
    if($('info').open)$('info').close();if($('explore').open)$('explore').close();
    setPlay(false);
    const d=data[topic],lip=topic==='lipid',item=topic;
    document.body.dataset.topic=topic;
    chooser.hidden=topic!=='poly';
    if(topic==='poly'){
      for(const b of chooser.children)b.setAttribute('aria-pressed',String(b.dataset.example===opts.example))
    }
    $('viewer').setAttribute('aria-label',d.heading);
    document.body.classList.add('ready');
    document.title='見える化学進化｜'+d.heading+'｜見える生物学';
    $('world').setAttribute('aria-label',d.question+' '+d.steps.map(s=>s[0]).join('、'));
    $('question').textContent=d.question;$('topic').textContent=lip?'脂肪酸から小胞へ':d.guide[0];
    document.querySelector('.sidehead h2').textContent=d.heading;
    $('trial').lastChild.textContent=topic==='poly'?'再生し直す':'再実験';
    document.querySelector('.evidence h3').textContent=topic==='poly'?'確かめられていること':'実験で確認されたこと';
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
    [t,cover]=posCache[cacheKey()]||[d.cover,true];
    if(cover)t=d.cover;
    if(wetDryView())opts.round=wetRound();
    settings();renderMarks();setPlay(false);draw()
  }

  // Share one lesson. Keep only the seed and the added molecules' start
  // positions, then let the original model compute their trajectories.
  const switches=['heat','spark','hydrogen','mineral','cycle','hydrolysis','catalyst','rna','feed','shear'];
  window.MieruLesson={
    capture(){
      const flags=switches.reduce((n,k,i)=>n|(opts[k]?1<<i:0),0);
      const extras=topic==='lipid'?run.particles.filter(p=>p.manual).flatMap(p=>
        [p.k0,Math.round(p.path[p.k0*2]*1000),Math.round(p.path[p.k0*2+1]*1000)]):[];
      return [topic,opts.example,opts.material,Math.round(t*1000),cover,$('speed').value,
        flags,opts.seq,topic==='lipid'?run.seed:seed,...extras]
    },
    restore(a){
      if(!Array.isArray(a)||a.length<9||a.length>129||a.length%3)return false;
      const [section,example,material,ms,preview,rate,flags,bases,trial,...extras]=a;
      const integer=(v,low,high)=>Number.isInteger(v)&&v>=low&&v<=high;
      if(!Object.keys(data).includes(section)||!Object.keys(examples).includes(example)||
        !['glycine','rna'].includes(material)||!integer(ms,0,END*1000)||
        typeof preview!=='boolean'||![...$('speed').options].some(o=>o.value===rate)||
        !integer(flags,0,(1<<switches.length)-1)||typeof bases!=='string'||!/^[AUGC]{6}$/.test(bases)||
        !integer(trial,0,4294967295)||(extras.length&&section!=='lipid'))return false;
      for(let i=0;i<extras.length;i+=3){
        if(!integer(extras[i],0,CLOSE*FPS-1)||!integer(extras[i+1],12000,888000)||
           !integer(extras[i+2],12000,498000))return false
      }
      if(section==='lipid'){
        const simulation=makeRun(trial);
        for(let i=0;i<extras.length;i+=3){
          if(!simulation.add(extras[i+1]/1000,extras[i+2]/1000,extras[i],true))return false
        }
        run=simulation;added=extras.length/3;
      }else seed=trial;
      switches.forEach((k,i)=>opts[k]=!!(flags&(1<<i)));
      opts.seq=bases;opts.example=example;opts.material=material;
      data.poly=example==='cycle'?cycleScene():examples[example];
      $('speed').value=rate;speed=Number(rate);
      posCache[section==='poly'&&example==='cycle'?'wetDry':section]=[ms/1000,preview];
      route(true,section);
      return true
    }
  };

  window.addEventListener('hashchange',route);route()
}
function refreshSteps(){
  let desc=data[topic].steps.map(a=>[...a]),s=opts;
  const change=(i,a,b)=>desc[i]=[a,b];
  if(topic==='miller'){
    if(!s.heat){change(0,'加熱なし','水を加熱せず、装置内の水の循環を止めて比べる。');change(2,'循環の停止','水蒸気が送り込まれず、冷却管に水滴が流れない。')}
    if(!s.spark)change(1,'放電なし','雷に相当するエネルギーを与えない場合を見る。');
    if(!s.heat||!s.spark)change(3,'条件の比較','元の実験と異なる条件。アミノ酸の検出結果は示していない。')
  }
  if(topic==='vent'&&(!s.hydrogen||!s.mineral)){
    change(1,'条件の変更',!s.hydrogen?'水素を供給しない場合を見る。':'反応を助ける鉱物を取り除いた場合を見る。');
    change(2,'反応の比較','この条件では、モデルが扱う反応経路は表示しない。');
    change(3,'条件の比較','何を戻せば、このモデルの反応が進むだろう？')
  }
  if(wetDryView()){
    const r=s.round,nu=s.material==='rna';
    if(!s.cycle){
      change(1,'水中のまま','水が蒸発しないと、乾燥による濃縮は起きない。');
      change(2,'分散','この図では、２個の'+(nu?'ヌクレオチド':'グリシン')+'が離れたまま動いている。');
      change(3,'比較','同じ場面で、乾湿を繰り返す条件に戻して比べよう。')
    }else if(nu){
      if(r>1)change(0,'水中','前の回でできた'+r+'塩基のRNA鎖に、次のヌクレオチドが近づく。');
      change(1,'濃縮','水が蒸発し、糖の −OH と次のヌクレオチドのリン酸が近づく。');
      change(2,'脱水縮合','糖とリン酸がつながる。ホスホジエステル結合ができ、鎖が伸びる。');
      change(3,'再び湿潤','水が戻っても、ヌクレオチドが'+(r+1)+'個つながった鎖が残る。');
      if(r===3&&s.hydrolysis)change(3,'加水分解','水が加わり、最後の結合が切れる。ヌクレオチドが１個離れる。')
    }else{
      if(r>1)change(0,'水中','前の回でグリシンが'+r+'個つながった鎖に、別のグリシンが近づく。');
      change(1,'濃縮','水が蒸発し、'+(r===1?'グリシンどうし':'鎖の末端と次のグリシン')+'が近づく。');
      change(2,'脱水縮合','水１分子分が取れ、炭素と窒素の間にペプチド結合ができる。');
      change(3,'再び湿潤','水が戻ってもグリシン'+(r+1)+'個の鎖が残る。'+(r<3?'次の乾燥でさらに伸びる。':''));
      if(r===3&&s.hydrolysis)change(3,'加水分解','水が加わってペプチド結合が１か所切れ、グリシンが１個離れる。')
    }
    document.querySelector('.note span').textContent=s.cycle?data.poly.tip:'「乾湿を繰り返す」にチェックを入れ、同じ時点で水の量と分子の位置を比べよう。'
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
      if(key==='cycle'){
        $('round').disabled=!d.cycle;$('hydrolysis').disabled=!d.cycle;
        if(!d.cycle){d.hydrolysis=false;branchLabel()}
      }
      if(key==='catalyst')seek(28.8);
      else seek(t)
    };
    row.append(l)
  }
  function select(key,name,values){
    let l=document.createElement('label');l.className='rate';
    l.innerHTML='<select id="'+key+'" aria-label="'+name+'">'+Object.entries(values).map(([v,n])=>'<option value="'+v+'">'+n+'</option>').join('')+'</select>';
    let el=l.firstChild;el.value=d[key];
    el.onchange=()=>{
      const num=+el.value;
      seek((num-1)*10+Math.min(9.9,wetTime()))
    };
    row.append(l)
  }
  function branchLabel(){
    $('hydrolysis').textContent=d.hydrolysis?'鎖が残る場合':'加水分解を見る';
    $('hydrolysis').title='３回目に水が戻ったときの変化を比較する'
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
      check('heat','加熱');check('spark','放電');
      const mixture=document.createElement('span');mixture.className='mixture';
      mixture.textContent='CH₄・NH₃・H₂・水蒸気';row.append(mixture)
    }else{check('hydrogen','水素');check('mineral','鉱物')}
    colorKey([['炭素','#435361'],['水素','#fff'],['酸素','#e65654'],...(topic==='miller'?[['窒素','#427bd4'],['生成物の目印','#efb233']]:[])])
  }else if(topic==='poly'&&d.example!=='cycle'){
    const [bond,label,target]={
      peptide:['ペプチド結合','ジペプチドを3Dで見る','gly2'],
      nucleotide:['ホスホジエステル結合','RNAの複製へ','#rna'],
      sugar:['グリコシド結合','グルコースを3Dで見る','glucose'],
      fatty:['分子の自己集合','膜の形成へ','#lipid']
    }[d.example];
    row.classList.add('exampleFoot');
    const k=document.createElement('span');k.textContent=bond;row.append(k);
    const link=target[0]==='#',el=document.createElement(link?'a':'button');
    if(link)el.href=target;else el.onclick=()=>window.openStructure(target);
    el.textContent=label;row.append(el)
  }else if(topic==='poly'){
    row.classList.add('wetOptions');
    check('cycle','乾湿を繰り返す');
    select('round','乾湿の回を選ぶ',{1:'１回目',2:'２回目',3:'３回目'});$('round').disabled=!d.cycle;
    const branch=document.createElement('button');branch.id='hydrolysis';
    branch.disabled=!d.cycle;row.append(branch);branchLabel();
    branch.onclick=()=>{
      d.hydrolysis=!d.hydrolysis;branchLabel();refreshSteps();seek(27.15,true)
    }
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
