// These diagrams and the original three cells use the same 800 × 600 canvas.
// Each cell owns its labels and text, even when it shares a detail drawing.
import {cells as base, organs as common} from './data.js?v=yeastpaint1'
import {yeast} from './yeast.js?v=yeastpaint1'
import {arch} from './arch.js?v=atlas5a'
import {yeastDetails} from './yeast-detail.js?v=atlas5a'
import {archDetails} from './arch-detail.js?v=atlas5a'

export const cells={
 animal:{...base.animal,tab:'動物'},
 yeast:{...yeast,tab:'酵母',name:'酵母細胞',en:'Budding yeast',
  note:'出芽酵母 Saccharomyces cerevisiae は菌類に属する真核生物です。核分裂前のため、核は母細胞にあり、芽と母細胞の細胞質はつながっています。'},
 plant:{...base.plant,tab:'植物'},
 bacteria:{...base.bacteria,tab:'細菌',name:'細菌細胞'},
 arch:{...arch,tab:'アーキア（古細菌）',name:'アーキア（古細菌）',en:'Archaea',
  note:'好塩性のアーキア Haloferax volcanii の例です。核膜で囲まれた核はありません。細胞膜の外側を覆うS層と、細胞質に広がるDNAに注目しましょう。'}
}
const cyto=(intro,solution)=>({...common.cyto,intro,
 parts:common.cyto.parts.map(p=>p[0]==='solution'?[...p.slice(0,4),solution]:p)})
const rib=type=>({...common.rib,
 intro:'細胞質では'+type+'型のリボソームがmRNAの情報を読み取り、アミノ酸をつないでタンパク質を合成します。図ではtRNAなどを省いています。'})
const yeastOrgans={
 ...common,...yeastDetails,
 nuc:{...common.nuc,intro:'核膜の内側に染色体が収まっています。出芽酵母では核膜を保ったまま核が伸び、母細胞と芽に染色体が分配されます。',
  parts:common.nuc.parts.map(p=>p[0]==='chromatin'?[...p.slice(0,4),'DNAとヒストンなどのタンパク質が結びついたものです。分裂時には複製された染色体が核内の紡錘体によって分配されます。']:p)},
 vac:{...common.vac,en:'Vacuole',intro:'酵母の液胞には、物質を分解したり、アミノ酸やイオンを蓄えたりするはたらきがあります。',
  parts:common.vac.parts.map(p=>p[0]==='sap'?['sap','液胞の内部',p[2],p[3],'内部は酸性に保たれ、分解酵素がタンパク質などを分解します。アミノ酸やイオンの貯蔵にも関わります。']:p)},
 mem:{...common.mem,intro:'細胞壁の内側にあり、母細胞から芽へ続いています。膜にはリン脂質やエルゴステロールなどが含まれます。図の上が細胞壁側、下が細胞質側です。'},
 mito:{...common.mito,intro:'呼吸に関わる細胞小器官です。出芽酵母の内部では管状につながることがあり、その一部が芽に受け渡されます。図は一部分の拡大です。'},
 cyto:cyto('細胞質のうち、細胞小器官の間を満たす部分です。出芽の初期には、くびれを通って母細胞から芽へ続いています。','酵素やイオンなどを含みます。解糖系やアルコール発酵の反応がここで進みます。'),
 rib:rib('80S')
}
const archOrgans={
 ...common,...archDetails,
 cyto:cyto('細胞膜の内側を満たす液状の部分です。核膜はなく、核様体の周囲にはリボソームが分布しています。','この好塩性アーキアは、細胞内にカリウムイオンなどを多く蓄えます。細胞質基質にはさまざまな酵素が溶けています。'),
 rib:rib('70S')
}
export const forCell=type=>type==='arch'?archOrgans:type==='yeast'?yeastOrgans:common
