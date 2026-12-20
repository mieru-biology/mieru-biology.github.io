export const layers={
 animal:{shell:'細胞膜',nucOuter:'核の外膜',mitoOuter:'ミトコンドリアの外膜'},
 plant:{wall:'細胞壁',shell:'細胞膜',tonoplast:'液胞膜',chlOuter:'葉緑体の外膜',nucOuter:'核の外膜',mitoOuter:'ミトコンドリアの外膜'},
 bacteria:{capsule:'莢膜',outer:'外膜',peri:'ペリプラズム',pg:'細胞壁',shell:'細胞膜',pili:'線毛',flag:'鞭毛',plasmid:'プラスミド'}
};
const common={nuc:['nuc','chromosome','chromatin','nucleosome','dna'],mito:['mito','crista','atp'],mem:['mem','bilayer','lipid']};
export const paths={animal:common,plant:{chl:['chl','chloroplast','grana','thylakoid'],wall:['wall','wall','cellulose','glucose'],pd:['pd','plasmodesma'],...common},bacteria:{pg:['pg','envelope','glycan'],flag:['flag','basal','motor'],dna:['dna','dnaLoop','dna'],plasmid:['plasmid','plasmidLoop','dna'],rib:['rib','r70'],mem:['mem','bilayer','lipid','respiratory']}};
export const lengths={animal:20,plant:40,bacteria:2};
export const unitNM={animal:2000,plant:40000/10.1,bacteria:2000/6.66};
export const guide={animal:'核小体が見えなくなる位置を探そう。',plant:'液胞と核を同時に見られる切り方を探そう。葉緑体の見える数はどう変わりますか。',bacteria:'菌体を横切る場合と長軸に沿う場合で輪郭はどう変わりますか。外側から細胞膜までの層をたどりましょう。'};
export const inquiry={
 animal:[
 ['核膜はどこに続く？','青い膜と核の境界を横から見よう。','核膜の外膜は粗面小胞体につながります。表面の粒はリボソームです。','nuc'],
 ['分泌するタンパク質はどこを通る？','粗面小胞体から細胞膜まで、途中にある袋を探そう。','輸送小胞でゴルジ体に送られ、加工・仕分け後、分泌小胞に入って細胞膜へ移動します。','gol'],
 ['内膜のひだは何に役立つ？','内側の膜を広げたときの面積を想像しよう。','膜の面積が広がり、電子伝達系やATP合成酵素を配置する場所が増えます。','mito']
 ],
 plant:[
 ['核はなぜ端にある？','正面と横から、細胞の中央を占める構造を確かめよう。','この成熟した葉肉細胞では中央液胞が発達し、核や葉緑体が周辺の薄い細胞質にあります。','vac'],
 ['高張液で離れるのはどの境界？','細胞壁と細胞膜を探し、変化を予想しよう。','水が出ると液胞と原形質が縮み、細胞膜が細胞壁から離れます。「動き」で確かめましょう。','mem'],
 ['葉緑体内の緑色の重なりは何？','葉緑体を横から見て、円盤の並びを描こう。','扁平な袋状のチラコイドが重なった部分をグラナといいます。光エネルギーの変換はチラコイド膜で起こります。','chl'],
 ['葉の細胞も呼吸する？','葉緑体のほかに、内膜がひだをつくる構造を探そう。','植物細胞もミトコンドリアをもち、明るいときにも暗いときにも呼吸します。','mito']
 ],
 bacteria:[
 ['DNAはどんな場所にある？','長い糸の周囲に核膜があるか確かめよう。','染色体DNAが集まる領域は核様体です。核膜がないため、転写中のmRNAで翻訳が始まることがあります。','dna'],
 ['線毛と鞭毛を見分けられる？','長さ・本数・形状を比べよう。','この例では短い線毛が付着に、長いらせん状の鞭毛が回転による移動に関わります。種類によって有無や本数が異なります。','flag'],
 ['呼吸鎖はどこにある？','ミトコンドリアが見当たらない。細胞質を囲む膜を探そう。','酸素呼吸をする細菌の例では、細胞膜上に呼吸鎖とATP合成酵素があります。','mem'],
 ['表層のどこを比較すればよい？','細胞膜の外側で、壁の厚さと外膜の有無に注目しよう。','典型的なグラム陽性菌は厚いペプチドグリカン層をもち、陰性菌は薄い層の外側に外膜ももちます。','pg']
 ]};
