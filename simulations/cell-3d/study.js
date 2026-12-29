export const layers={
 arch:{layer:'S層',shell:'細胞膜',cyto:'細胞質基質',rib:'リボソーム',dna:'核様体',plasmid:'プラスミド'},
 yeast:{wall:'細胞壁',shell:'細胞膜',vac:'液胞',cyto:'細胞質基質',er:'小胞体',rib:'リボソーム',bud:'芽・出芽痕'},
 animal:{shell:'細胞膜',nucOuter:'核の外膜',mitoOuter:'ミトコンドリアの外膜'},
 plant:{wall:'細胞壁',shell:'細胞膜',tonoplast:'液胞膜',sap:'細胞液',cyto:'細胞質基質',chlInner:'葉緑体の内膜',chlOuter:'葉緑体の外膜',nucOuter:'核の外膜',mitoOuter:'ミトコンドリアの外膜'},
 bacteria:{capsule:'莢膜',outer:'外膜',peri:'ペリプラズム',pg:'細胞壁',shell:'細胞膜',pili:'付着線毛',flag:'鞭毛',plasmid:'プラスミド'}
};
const common={nuc:['nuc','chromosome','chromatin','nucleosome','dna'],mito:['mito','crista','atp'],mem:['mem','bilayer','lipid']};
export const paths={
 arch:{mem:['mem','surface','bonds','backbone','chains','monolayer'],layer:['layer','archLayer','surface'],dna:['dna','archDNA','dna'],rib:['rib','r70arch']},
 yeast:{wall:['wall','yeastWall'],gol:['gol','yeastGolgi'],rib:['rib','r80'],...common,nuc:['nuc','chromatin','nucleosome','dna']},
 animal:common,plant:{chl:['chl','chloroplast','grana','thylakoid','psii','chla'],wall:['wall','wall','cellulose','glucose'],pd:['pd','plasmodesma'],...common},bacteria:{pg:['pg','envelope','glycan','surfaceChains'],flag:['flag','basal','motor'],dna:['dna','dnaLoop','supercoil','dna','nucleotide'],plasmid:['plasmid','plasmidLoop','dna','nucleotide'],rib:['rib','r70'],mem:['mem','bilayer','lipid','respiratory']}};
export const lengths={arch:3,yeast:5,animal:20,plant:40,bacteria:2};
export const unitNM={arch:500,yeast:1000,animal:2000,plant:40000/10.1,bacteria:2000/6.66};
