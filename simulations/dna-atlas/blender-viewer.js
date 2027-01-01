// 11 Blender scenes, with independent annotations and camera controls.
import DATA from './structures.js';
export function createViewer(host,showDiagram){
const root=host.attachShadow({mode:'open'});
root.innerHTML=`<style>
*{box-sizing:border-box}:host{margin:0;color:#132e2b;background:white;font-family:-apple-system,BlinkMacSystemFont,"Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans CJK JP",sans-serif;line-height:1.6;-webkit-font-smoothing:antialiased;--green:#10664f;--line:#dce8e3;--muted:#58716c;--tint:#edf7f3}button,a{cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}button{font:inherit;border:0;color:inherit;background:transparent;font-weight:600;font-size:14px;display:inline-flex;gap:7px;align-items:center;justify-content:center;white-space:nowrap;user-select:none;min-height:40px;padding:7px 12px;border-radius:10px;transition:background .15s,box-shadow .15s}button:focus-visible,a:focus-visible{outline:3px solid #21a68b;outline-offset:2px}button:disabled{opacity:.44;cursor:default}button svg{width:19px;height:19px;flex-shrink:0;display:block}button:hover:not(:disabled){background:#ecf5f1}button.active,button[aria-pressed=true]{color:var(--green);background:var(--tint)}.primary,.primary[aria-pressed=true]{background:var(--green);color:white;padding-inline:18px}.primary:hover:not(:disabled){background:#085240}.line{border:1px solid var(--line);background:#fff}.wrap{max-width:1472px;margin:auto;padding:0 clamp(18px,4.6vw,76px)}header{height:78px;display:flex;align-items:center;gap:10px;border-bottom:1px solid var(--line)}h1{margin:0 auto 0 0;display:flex;align-items:center;gap:12px;letter-spacing:-.04em;font-size:clamp(20px,2.2vw,26px);font-weight:750}h1 svg{width:42px;height:38px}header span{font-size:12px;color:#427769;border:1px solid #cae0d7;border-radius:6px;padding:2px 7px;letter-spacing:0;font-weight:600}main{display:grid;grid-template-columns:minmax(0,1fr) minmax(295px,30.5%);grid-template-areas:"view aside" "rail rail";gap:14px 2.2vw;margin-top:18px}#view{grid-area:view;position:relative;min-width:0;display:flex;flex-direction:column;height:clamp(494px,calc(100svh - 276px),850px);overflow:hidden}#stage{position:relative;flex:1;min-height:0;touch-action:none;cursor:grab;-webkit-user-select:none;user-select:none}#stage:active{cursor:grabbing}#stage>*{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}#poster{object-fit:contain;z-index:0}#gl{z-index:1}#overlay{z-index:2}#loading{pointer-events:none;position:absolute;top:15px;right:8px;color:var(--green);font-size:13px;font-weight:600;z-index:3}#tools{display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:3px;padding:6px 0 0}#tools button{font-size:13px}#tools .ico{padding:7px;min-width:40px}#tools b{width:1px;height:23px;background:var(--line);margin:0 5px}#pct{font-size:13px;text-align:center;min-width:45px;color:#4b6762;font-variant-numeric:tabular-nums}#tip{text-align:center;font-size:12px;color:var(--muted);padding:6px 0 1px}
aside{grid-area:aside;padding:clamp(10px,3.3vw,48px) 0 10px;display:flex;flex-direction:column;align-self:center;min-width:0}#step{font-size:13px;font-weight:650;color:var(--green);display:flex;align-items:center;gap:12px;letter-spacing:.01em}#step small{font-size:15px;font-variant-numeric:tabular-nums;letter-spacing:.07em}#step i{display:inline-block;width:23px;height:1px;background:#87ae9f}h2{font-size:clamp(25px,2.45vw,36px);margin:12px 0 13px;font-weight:750;letter-spacing:-.045em;line-height:1.36;text-wrap:balance;line-break:strict}#desc{margin:0;font-size:clamp(15px,1.3vw,17px);line-height:1.95;color:#354d49;letter-spacing:.02em}strong{color:var(--green)}#key{display:flex;flex-wrap:wrap;align-items:center;gap:6px 17px;margin:16px 0}#key span{display:flex;align-items:center;gap:6px;font-size:13px;font-weight:600}#key i{width:12px;height:12px;border-radius:50%;display:inline-block;box-shadow:inset 0 0 0 1px #0001}#key i.dash{background:radial-gradient(circle,#ef920f 2px,transparent 2.5px) center left/7px 9px;width:23px;border-radius:0;box-shadow:none}.choice{display:flex;flex-wrap:wrap;gap:5px;margin:5px 0}.choice button{font-size:13px;min-height:36px;border:1px solid #d5e3de;padding:6px 11px}.choice button.active{box-shadow:inset 0 0 0 .6px #177358;border-color:#177358}.choice button:hover{color:var(--green)}#note{font-size:13px;color:#54746b;margin:12px 0 4px}#nav{display:flex;gap:8px;margin-top:20px}#nav button{height:47px}#next{flex:1}#next svg{margin-left:auto}#next span{margin-right:auto;color:#c4e5dc;font-size:12px;font-weight:500}#prev{min-width:50px}
#rail{grid-area:rail;border-top:1px solid var(--line);display:flex;gap:6px;padding:16px 0 10px;scrollbar-width:thin;scroll-snap-type:x proximity;overflow-x:auto}#rail button{flex:1 0 0;flex-direction:column;min-width:116px;gap:0;position:relative;padding:7px 4px 10px;line-height:1.6;font-size:13px;scroll-snap-align:center;border:1.5px solid transparent;background:white}#rail button:hover{border-color:#b3d4c9}#rail button.active{border-color:var(--green);color:var(--green);background:#eef8f4;box-shadow:inset 0 0 0 .6px var(--green)}#rail button small{position:absolute;top:6px;left:9px;color:#79948b;font-size:11px}#rail button.active small{color:var(--green)}#rail img{width:102px;max-width:100%;height:73px;object-fit:contain;mix-blend-mode:multiply}footer{display:flex;gap:1em;justify-content:space-between;padding:4px 0 18px;color:#637a74;font-size:12px}
dialog{border:1px solid var(--line);border-radius:18px;padding:24px 28px;width:min(530px,93vw);color:inherit;max-height:84svh;box-shadow:0 15px 65px #0b2c2830}dialog h3{font-size:20px;margin:4px 0 16px}dialog p{font-size:14px;color:#415b54;line-height:1.8}dialog a{color:var(--green);font-weight:bold}dialog::backdrop{background:#0b312d66}#close{float:right}
[hidden]{display:none!important}
@media(max-width:920px){.wrap{padding:0 20px}h1 span{display:none}#tools button{padding-inline:7px}#rail button{min-width:104px;font-size:12px}#rail img{height:60px}aside{padding-top:14px}}
@media(max-width:760px){.wrap{padding:0 16px}header{height:58px;gap:3px}h1{font-size:19px;gap:7px}h1 svg{width:30px}header button{padding:6px 9px;font-size:12px;gap:4px}header button svg{width:17px}#info{font-size:0;gap:0;padding:7px}main{margin-top:5px;grid-template-columns:100%;grid-template-areas:"rail" "view" "aside";gap:5px}#rail{border-top:0;border-bottom:1px solid var(--line);padding:2px 0 6px;gap:5px;scrollbar-width:none}#rail button{min-width:81px;font-size:11px;line-height:1.5;padding:2px 5px 4px;border-radius:9px}#rail button small{display:none}#rail img{height:39px;width:62px}#view{height:clamp(290px,42svh,490px)}#tools{padding-top:2px;gap:1px}#tools button{min-height:35px;font-size:12px;padding:5px 7px;gap:4px}#tools button svg{width:17px}#tools .ico{min-width:33px;padding:6px}#tools b{margin:0 4px}#tip{display:none}aside{padding:11px 1px 6px;border-top:1px solid var(--line);width:100%}#step,#step small{font-size:12px}h2{margin:5px 0 7px;font-size:23px}#desc{font-size:15px;line-height:1.7}#key{margin:10px 0;gap:5px 13px}#key span{font-size:12px}.choice{margin:3px 0}.choice button{padding:5px 10px;font-size:12px;min-height:36px}#note{margin:6px 0;font-size:12px}#nav{margin-top:8px}#nav button{height:42px}footer{font-size:11px;padding-top:6px}#play{padding:6px 10px;min-height:36px}}
@media(max-width:385px){.wrap{padding:0 10px}h1{font-size:17px}#tools b{margin:0 1px}#tools button svg{width:15px}#pct{min-width:37px}#tools button{padding-inline:4px}#rail button{min-width:73px}#tools .ico{min-width:30px}}
@media(max-width:413px){.choice button{padding-inline:8px}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
#magnify{z-index:4;position:absolute;inset:auto 10px 10px auto;width:auto;height:auto;display:inline-flex;pointer-events:auto;color:#0b5d4a;background:rgba(241,250,246,.97);border:1px solid #a9d7c6;border-radius:22px;font-size:13px;min-height:36px;padding:6px 14px;box-shadow:0 2px 7px #0835260d}
#magnify:hover{background:#e0f5ed}#magnify[aria-pressed=true]{background:#0a674ff7;color:white;border-color:#fff9}#key .duo{display:inline-flex;width:21px;box-shadow:none}#key .duo i+i{margin-left:-3px}
#gl{border-radius:12px}
@media (max-width:760px){#magnify{font-size:12px;bottom:7px;right:4px;padding:5px 12px}}

:host{display:block}:host([hidden]){display:none!important}
.wrap{padding:0 clamp(10px,1.55vw,22px);margin:0}
header{height:auto;min-height:50px;gap:5px;padding:5px 0}
header button{font-size:13px;min-height:36px}header button svg{width:17px}
#info{margin-right:auto;color:#256352}#play{min-width:125px}
main{margin:8px 0 0;align-items:center;gap:8px 2vw}
#view{height:clamp(422px,calc(100svh - 365px),740px)}
aside{padding:7px 0 10px}#rail{padding:7px 0;align-self:stretch}
#rail img{height:58px}#rail button{min-width:86px}
footer{padding:5px 0 10px}#nav{margin-top:12px}
#jump{width:100%;margin:5px 0 0;color:var(--green);font-size:13px;text-decoration:underline;text-underline-offset:4px}
#retry{display:block;margin:8px auto}#key{gap:5px 10px}
#desc{line-height:1.75}#heading{margin:8px 0}#options button{padding:5px 9px}
#view,#stage,#rail{min-width:0;max-width:100%}
@media(max-width:760px){
 .wrap{padding:0 8px}header{min-height:40px;padding:4px 0}
 #info,#play{font-size:12px;min-height:32px;gap:4px;padding:4px 9px}
 #play{min-width:106px}main{margin-top:0;gap:4px}
 #tools button{padding-inline:5px}#rail{padding:4px 0}
 #rail button{min-width:76px}#rail img{height:35px}
 #view{height:clamp(274px,38svh,440px)}
 aside{padding:7px 3px}#heading{font-size:22px;margin:3px 0 5px}
 #step{gap:7px}#desc{font-size:14px;line-height:1.65}
 #key{margin:7px 0}#options button{padding:5px 8px}
 #nav{margin-top:8px}footer{font-size:11px;flex-wrap:wrap}
}
@media(max-width:365px){#tools .ico{min-width:27px}#tools b{margin:0 1px}#tools button{padding-inline:3px}#tools{gap:0}#pct{min-width:34px}#options button{padding:5px 6px}}
</style><div class="wrap">
<header>

<button id="info" aria-label="モデルと出典" title="モデルと出典">モデルと出典</button>
<button id="play" class="primary">通して見る</button></header>
<main>
<section id="view" aria-label="立体モデル"><div id="stage" tabindex="0" aria-label="ドラッグで回転、ピンチで拡大"><img id="poster" alt=""><canvas id="gl" aria-label="回転、拡大できる立体模型"></canvas><svg id="overlay" xmlns="http://www.w3.org/2000/svg"></svg><button hidden id="magnify" aria-pressed="false"></button></div><span id="loading">読み込み中…</span>
<div id="tools"><button id="labels">名称</button><button id="spin">自動回転</button><b></b><button class="ico" id="minus" aria-label="縮小" title="縮小"></button><span id="pct">100%</span><button class="ico" id="plus" aria-label="拡大" title="拡大"></button><b></b><button class="ico" id="reset" aria-label="視点を戻す" title="視点を戻す"></button></div>
<button id="retry" hidden class="line">3Dモデルの読み込みを再試行</button><div id="tip">ドラッグで回転　・　ホイールで拡大　・　Shift＋ドラッグで移動</div></section>
<aside><div id="step"></div><h2 id="heading" aria-live="polite"></h2><p id="desc"></p><div id="key"></div><div id="options"></div><div id="note"></div><nav id="nav" aria-label="順に見る"><button class="line" id="prev" aria-label="前の段階"></button><button class="primary" id="next"></button></nav><button id="jump">全体図で位置を確認</button></aside>
<nav id="rail" aria-label="観察する構造"></nav>
</main><footer><span>段階ごとに縮尺を変えています。</span><span>Blender 3Dモデル</span></footer>
<dialog id="sources" aria-label="モデルと出典"><button id="close" class="line" aria-label="閉じる">閉じる</button><h3>モデルと出典</h3>
<p>染色体から塩基対まで、異なる縮尺のモデルを順に観察します。色は構造を識別するためのものです。操作欄の倍率は各モデルの初期表示に対する値です。</p>
<p><strong>染色体とクロマチン</strong><br>表面の線は凝縮したクロマチンを表す模式表現です。ループの数や配置は一例で、実際の染色体ではさらに密に詰まっています。<br><a target="_blank" rel="noopener" href="https://doi.org/10.1038/emboj.2012.35">Nishino et al. (2012)</a>　<a target="_blank" rel="noopener" href="https://doi.org/10.1126/science.aao6135">Gibcus et al. (2018)</a></p>
<p><strong>密に並んだクロマチン繊維</strong><br>リンカーヒストンH5を含む12個のヌクレオソームを試験管内で再構成した例です。「12粒の構造」は<a href="https://www.rcsb.org/structure/8XJV" target="_blank" rel="noopener">PDB 8XJV</a> の座標から、DNAの中心を通る経路とヒストンの表面を滑らかに描きました。「密な繊維」は中央4粒の配置を繰り返して38粒に延長した模式図です。<br><a target="_blank" rel="noopener" href="https://doi.org/10.1038/s41422-024-01009-z">Li et al. (2024)</a></p>
<p><strong>繊維の中の二重らせん</strong><br>ピンクと紫はDNAの2本の鎖、淡い黄色の棒は塩基対です。DNAの中心を通る曲線に沿って、約10.5塩基対で1回転する右巻きのらせんを描きました。らせんの細部と粒をつなぐ部分は模式的に示し、塩基配列は省略しています。</p>
<p>「比較」では、粒の直径を約11 nmとし、2つのモデルを同じ縮尺で表示します。試験管内での構造例であり、細胞内のクロマチンすべてが規則的な30 nm繊維をつくるわけではありません。</p>
<p><strong>ヌクレオソーム</strong><br><a target="_blank" rel="noopener" href="https://www.rcsb.org/structure/1KX5">PDB 1KX5</a> のDNAとヒストンの座標を使用しました。表面を滑らかにし、ヒストンの末端の一部は省略しています。粒子の並び方や粒子間を結ぶDNAは模式化しています。</p>
<p><a target="_blank" rel="noopener" href="https://www.rcsb.org/structure/5NL0">PDB 5NL0</a> は別の試料です。DNAは座標のある193塩基対、H1は球状ドメインのモデルを表示しています。切り替えは結合前後の動きを表すものではありません。</p>
<p><strong>二重らせんと塩基対</strong><br><a target="_blank" rel="noopener" href="https://www.ncbi.nlm.nih.gov/books/NBK6545/">B型DNAの幾何学的な特徴</a>をもとに30塩基対を模式化しました。原子モデルは<a target="_blank" rel="noopener" href="https://www.rcsb.org/structure/1BNA">PDB 1BNA</a> の12塩基対をもとにした<a target="_blank" rel="noopener" href="https://mieru-biology.github.io/simulations/dna-atlas/">現行教材</a>の座標を使用。水素原子は補ったものです。A–Tは5番目、G–Cは4番目の塩基対です。</p>
<p>立体モデルはBlender 4.3で作成しました。端末での回転表示にWebGL 2を使用します。対応していない環境では静止画で各段階を確認できます。</p></dialog>
</div>
`;

const $=id=>root.getElementById(id), icons={
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v.3"/>',play:'<path d="M6 4l13 8-13 8z" fill="currentColor"/>',stop:'<path stroke-width="4" d="M8 5v14M16 5v14"/>',labels:'<path d="M3 4h10l8 8-9 9-9-9z"/><circle cx="8" cy="9" r="1.3"/>',spin:'<path d="M22 12c0 3-4.5 5-10 5s-10-2-10-5 4.5-5 10-5c2.4 0 4.6.38 6.3 1.1M17 4l2 4-4 1.5"/><path d="M12 11v2"/>',minus:'<path d="M5 12h14"/>',plus:'<path d="M5 12h14M12 5v14"/>',reset:'<path d="M3 10a9 9 0 119 11 9 9 0 01-8-5M3 4v6h6"/>',prev:'<path d="M20 12H4m7-7-7 7 7 7"/>',next:'<path d="M4 12h16m-7-7 7 7-7 7"/>'};
const ico=id=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[id]+'</svg>';
for(let id of ['info','labels','spin','plus','minus','reset','prev'])$(id).insertAdjacentHTML('afterbegin',ico(id));
const coreKey=[['DNA','#e34283'],['コアヒストン','#1ca8af']],atoms=[['C','#8995ab'],['H','#f6f6fa'],['O','#f04442'],['N','#4076ef'],['P','#ffbb26']],hb=['水素結合','dash'];
const slides=['chr','dense','string','core','helix','bna','at'],tour=['chr','dense','native','fold','string','core','h1','helix','bna','at','gc'];
const short=['染色体','クロマチン','粒の連なり','ヌクレオソーム','二重らせん','原子モデル','塩基対'];
const fiberKey=[...coreKey,['H5','#a4cf44']];
const story={
 dense:['直径約30 nmの構造例','クロマチン繊維','<strong>38個のヌクレオソーム</strong>が密に並んでいます。ピンクと紫の2本の鎖が二重らせんをつくり、そのDNAがヒストンに巻きついています。',fiberKey,'再構成した繊維の配置を繰り返した模式図です。細胞内では不規則な折り畳みも見られます。'],
 native:['12個のヌクレオソーム','密な繊維の内側','二重らせんをつくるDNAが、向かい合う列をジグザグにつないでいます。黄緑の<strong>リンカーヒストンH5</strong>は、DNAの出入り口付近に結合しています。',fiberKey,'PDB 8XJV に基づく、試験管内で再構成した繊維の例です。'],
 compare:['同じ縮尺で比べる','折り畳みと広がり','どちらも<strong>ヌクレオソームは38個</strong>です。隣の粒との間隔や、粒が重なっている場所を比べてみましょう。',fiberKey,'粒の大きさをそろえた比較です。リンカーDNAの長さと配置は模式化しています。'],
 chr:['分裂中期','分裂中期の染色体','左右の姉妹染色分体には、それぞれ<strong>ひと続きの二本鎖DNAが1分子</strong>ずつ収まっています。片方に注目して、その中をたどってみましょう。',[['姉妹染色分体','#9962bf']],'表面の線は、凝縮したクロマチンを模式的に示しています。'],
 fold:['ヌクレオソーム38個','広げたクロマチン','DNAとタンパク質の複合体をクロマチンと呼びます。<strong>粒と粒の間</strong>でも、DNAの二重らせんが続いています。',coreKey,'密な繊維と同じ数の粒を、間隔を広げて示した模式図です。'],
 string:['粒と粒をつなぐ部分','ヌクレオソームの連なり','一つひとつの粒がヌクレオソームです。粒と粒の間をつなぐ部分は<strong>リンカーDNA</strong>。ピンクの鎖をたどると、隣の粒までつながっています。',coreKey,'コア粒子はPDB 1KX5をもとに簡略化。粒子の配置と連結部は模式図です。'],
 core:['コア粒子の直径は約11 nm','ヌクレオソーム','4種類のヒストンが2分子ずつ集まった芯に、<strong>147塩基対のDNAが約1.7周</strong>巻きついています。真横から見ると、巻きついたDNAの重なりが分かります。',coreKey,'PDB 1KX5 に基づく立体モデル'],
 h1:['DNAの出入り口','リンカーヒストンH1','コアをつくる8分子とは別に、<strong>ヒストンH1</strong>がDNAの出入り口付近に結合し、DNAの配置を安定させます。',[...coreKey,['H1','#a4cf44']],'PDB 5NL0 に基づく別の構造例。H1は球状部分を表示しています。'],
 helix:['直径は約2 nm','DNAの二重らせん','外側は<strong>糖とリン酸</strong>が交互につながる骨格です。2本の鎖は互いに逆向きで、内側の塩基はAとT、GとCで対をつくります。',[['A','#f57299'],['T','#5397ee'],['G','#ffa635'],['C','#35c595']],'B型DNAの模式図。右巻きで、約10.5塩基対で1回転します。'],
 bna:['12塩基対','DNAの原子モデル','骨格の間には、幅の広い<strong>主溝</strong>と幅の狭い<strong>副溝</strong>があります。らせんを回しながら、溝の幅を比べてみましょう。',[...atoms,hb],'PDB 1BNA に基づくモデル。水素原子は計算で補っています。'],
 at:['アデニンとチミン','塩基対 A–T','中央のオレンジ色の点線は水素結合を表します。アデニンとチミンの間には<strong>2本の水素結合</strong>があります。',[...atoms,hb],'PDB 1BNA の5番目の塩基対を抜粋しています。'],
 gc:['グアニンとシトシン','塩基対 G–C','グアニンとシトシンの間には<strong>3本の水素結合</strong>があります。A–Tに切り替えて、塩基の形と結合の位置も比べてみましょう。',[...atoms,hb],'PDB 1BNA の4番目の塩基対を抜粋しています。']};

DATA.compare={...DATA.dense,s:['比較',[0,0,0],2250,1770,[0,0,0],56]};
const canvas=$('gl'),stage=$('stage'),svg=$('overlay'),cache=new Map(),pointers=new Map();
let G=canvas.getContext('webgl2',{antialias:true,alpha:false,preserveDrawingBuffer:true}),prog,U={},seq=0,idx=0,k='chr',zoom=1,tx=0,ty=0,mat,mode=0,spinning=false,marks=true,playing=false,loaded=false,dirty=true,last=0,t0=0,current=null,scale=1,side=false;
const mm=(a,b)=>a.map((_,i)=>{let j=Math.floor(i/3)*3,h=i%3;return a[j]*b[h]+a[j+1]*b[3+h]+a[j+2]*b[6+h]});
const mv=(m,v)=>[0,3,6].map(i=>m[i]*v[0]+m[i+1]*v[1]+m[i+2]*v[2]);
function rot(x=0,y=0,z=0){let [a,b,c]=[x,y,z].map(x=>x*Math.PI/180),s=Math.sin,r=Math.cos;
return mm([r(c),-s(c),0,s(c),r(c),0,0,0,1],mm([r(b),0,s(b),0,1,0,-s(b),0,r(b)],[1,0,0,0,r(a),-s(a),0,s(a),r(a)]))}
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
function init(){
 if(!G||!('DecompressionStream' in window))throw Error('WebGL2 or DecompressionStream unavailable');
 const vert=`#version 300 es
 layout(location=0) in vec3 pos;
 layout(location=1) in vec3 nor;
 layout(location=2) in float occl;
 uniform mat3 R;uniform vec3 sc;uniform vec2 shift;
 out vec3 normal;out float ao;
 void main(){gl_Position=vec4((R*pos)*sc+vec3(shift,0.),1.);normal=R*nor;ao=occl;}`;
 const frag=`#version 300 es
 precision highp float;
 in vec3 normal;in float ao;uniform vec3 color;out vec4 result;
 // Interpolate vertex normal after rotation. Color is sRGB, AO is 1 for unoccluded.
// Output *directly* to WebGL framebuffer, without further gamma conversion.
vec3 studio(vec3 normal, vec3 color, float ao) {
    vec3 n = normalize(normal);
    float x = n.x, y = n.y, z = max(0., n.z);
    float key = -.51*x + .71*y + .48*z;
    float softLight = .5*(key + sqrt(key*key+.095));
    float bounce = max(0., .88*x+.17*y-.45*z);
    float diffuse = .585 + .485*softLight + .105*z + .09*bounce;
    float fresnel = pow(1.-min(z,1.), 3.);
    float gloss = max(0., -.343*x+.425*y+.8376*z);
    float shine = .135*pow(gloss,16.)+.165*pow(gloss,64.);
    float rim = .39*pow(bounce,4.) + (.14+.09*y)*fresnel;
    float visibility = .54 + .46*ao;
    vec3 tint = (color*diffuse + vec3(.006,.011,.025)*(1.-softLight))*visibility;
    return tint + (shine*vec3(1.,.985,.954) + rim*vec3(.84,.928,1.))*visibility*visibility;
}

 void main(){result=vec4(studio(normal,color,ao),1.);}`;
 prog=G.createProgram();
 for(let [kind,src] of [[G.VERTEX_SHADER,vert],[G.FRAGMENT_SHADER,frag]]){
 let sh=G.createShader(kind);G.shaderSource(sh,src);G.compileShader(sh);
 if(!G.getShaderParameter(sh,G.COMPILE_STATUS)) throw Error(G.getShaderInfoLog(sh));G.attachShader(prog,sh)}
 G.linkProgram(prog);if(!G.getProgramParameter(prog,G.LINK_STATUS))throw Error(G.getProgramInfoLog(prog));
 G.useProgram(prog);for(let name of ['R','sc','shift','color'])U[name]=G.getUniformLocation(prog,name);
 G.enable(G.DEPTH_TEST);G.depthFunc(G.LEQUAL);G.clearColor(1,1,1,1)
}
async function make(key){
 const d=DATA[key],n=d.nv;
 // The selected mesh is gzipped independently of HTTP compression.
 const response=await fetch(d.src);
 if(!response.ok)throw Error('model '+key+' HTTP '+response.status);
 const out=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 const end=d.indices[d.indices.length-1];
 if(out.byteLength!==10*n+2*(end[2]+end[3]))throw Error('invalid model length');
 const ar=new Uint16Array(out,10*n),ix=new Uint32Array(ar.length),vao=G.createVertexArray();G.bindVertexArray(vao);
 for(const [id,c,j,size,start] of d.indices){let a=0;for(let i=j;i<j+size;i++){a=(a+ar[i])&65535;ix[i]=start+a}}
 let vb=G.createBuffer();G.bindBuffer(G.ARRAY_BUFFER,vb);G.bufferData(G.ARRAY_BUFFER,new Uint8Array(out,0,10*n),G.STATIC_DRAW);
 for(let [loc,dim,type,norm,off] of [[0,3,G.SHORT,false,0],[1,3,G.BYTE,true,6*n],[2,1,G.UNSIGNED_BYTE,true,9*n]]){
 G.enableVertexAttribArray(loc);G.vertexAttribPointer(loc,dim,type,norm,0,off)}
 let eb=G.createBuffer();G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,eb);G.bufferData(G.ELEMENT_ARRAY_BUFFER,ix,G.STATIC_DRAW);
 G.bindVertexArray(null);
 let cloud=null;
 if(key==='native'||key==='dense'){
  const xyz=new Int16Array(out,0,3*n),points=new Float32Array(xyz.length),type=new Uint8Array(n);
  for(let i=0;i<points.length;i++)points[i]=xyz[i]*d.unit;
  for(const [name,,,,first,count] of d.indices)type.fill(name.startsWith('Core · H5')?3:name.startsWith('Core')?2:1,first,first+count);
  cloud={points,type,last:{},z:new Float32Array(256*256),hit:new Int32Array(256*256),field:new Uint8Array(256*256)}
 }
 return {vao,vb,eb,cloud}
}
function fallback(){
 stop();
 G=null;loaded=false;canvas.hidden=true;svg.hidden=true;$('poster').hidden=false;$('loading').hidden=true;$('tools').hidden=true;
 $('tip').style.display='block';$('tip').textContent='静止画で表示中です。3D操作にはWebGL 2対応のブラウザが必要です。';options()
}

canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
canvas.addEventListener('webglcontextrestored',()=>location.reload());
const rail=$('rail');
slides.forEach((id,i)=>{
 let el=document.createElement('button');el.innerHTML='<small>0'+(i+1)+'</small><img alt="" src="'+DATA[id].mini+'">'+short[i];el.onclick=()=>go(id);rail.appendChild(el)
});
function optgroup(labels,selected,fn){
 const ctrl=document.createElement('div');ctrl.className='choice';
 labels.forEach((a,i)=>{let b=document.createElement('button');b.textContent=a;b.classList.toggle('active',i===selected);b.setAttribute('aria-pressed',i===selected);b.onclick=()=>{stop();fn(i)};ctrl.appendChild(b)});
 $('options').appendChild(ctrl)
}
function options(){
 $('options').replaceChildren();
 if(idx===1)optgroup(G?['密な繊維','12粒の構造','広げる','比較']:['密な繊維','12粒の構造','広げる'],['dense','native','fold','compare'].indexOf(k),i=>go(['dense','native','fold','compare'][i]));
 if(idx===3)optgroup(['コア粒子','H1を含む構造'],+(k==='h1'),i=>go(i?'h1':'core'));
 if(idx===6)optgroup(['A–T','G–C'],+(k==='gc'),i=>go(i?'gc':'at'));
 magnifier();
 if(!G)return;
 const setMode=i=>{if(mode===i)return;mode=i;dirty=true;options()};
 if(!idx)optgroup(['両方を見る','片方に注目'],mode,setMode);
 if(['dense','native'].includes(k))optgroup(['全体','DNAだけ','ヒストンだけ','1粒に注目'],mode,setMode);
 else if([1,2,3].includes(idx))optgroup(['全体','DNAだけ','ヒストンだけ'],mode,setMode);
 if(idx===4)optgroup(['全体','骨格だけ','塩基対だけ','鎖を色分け'],mode,setMode);
 if(idx>=5)optgroup(['全原子','水素結合を強調'],mode,setMode);
 if(idx===3)optgroup(['斜めから','真横から','正面から'],side===false?0:side,i=>{reset();mat=rot(...[DATA[k].s[4],[90,0,0],[0,0,0]][i]);side=i;options()});
 if((mode===1||mode===2)&&[1,2,3].includes(idx))$('key').innerHTML=story[k][3].filter(([name])=>mode===1?name==='DNA':name!=='DNA').map(([n,c])=>'<span><i style="background:'+c+'"></i>'+n+'</span>').join('');
 else if(idx===4&&mode===3)$('key').innerHTML='<span><i style="background:#da367b"></i>一方の鎖</span><span><i style="background:#147bb0"></i>相補鎖</span>';
 else if(idx===4&&mode===1)$('key').innerHTML='<span><i style="background:#ee5088"></i>糖・リン酸骨格</span>';
 else $('key').innerHTML=story[k][3].map(([n,c])=>'<span><i '+(c==='dash'?'class="dash"':'style="background:'+c+'"')+'></i>'+n+'</span>').join('');
 if(idx===1&&mode===3)$('key').innerHTML='<span><i style="background:#e34283"></i>巻きついたDNA</span><span><i style="background:#1ca8af"></i>コアヒストン</span>';
 if(idx===1) {
  let keys='<span><i class="duo"><i style="background:#f24d87"></i><i style="background:#9942b6"></i></i>DNAの2本の鎖</span><span><i style="background:#f4be70"></i>塩基対</span>';
  let hist='<span><i style="background:#1ca8af"></i>コアヒストン</span>';
  if(k!=='fold'&&mode!==3)hist+='<span><i style="background:#a4cf44"></i>H5</span>';
  $('key').innerHTML=(mode===2?'':keys)+(mode===1?'':hist);
 }
 if(mode===2&&idx===3){
 let extra='<div id="hist" style="font-size:13px;color:#395d57;margin-top:8px">';['H3','H4','H2A','H2B'].forEach((h,i)=>extra+='<span style="color:#'+DATA[k].indices[i][1]+'">●</span> '+h+'　');$('options').insertAdjacentHTML('beforeend',extra+'各2分子</div>')}
}
const macroTargets={dense:[-111,127,-6],native:[-16,13,134],fold:[89,292,222]};
let macro=false,origin=[0,0,0],travel=null,markTimer;
function zoomCap(){return ({dense:17,native:10,fold:40,compare:12})[k]||5}
function magnifier(){
 const b=$('magnify');
 b.hidden=!G||!(k in macroTargets);
 if(b.hidden)return;
 b.setAttribute('aria-pressed',macro);
 b.innerHTML=(macro?ico('reset'):'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10" cy="10" r="7.3"/><path d="M15.4 15.4L21 21M10 7v6M7 10h6"/></svg>')+(macro?'全体に戻す':mode===2?'ヒストンを拡大':'二重らせんを拡大')
}
$('magnify').onpointerdown=e=>e.stopPropagation();
$('magnify').onclick=e=>{
 stop();macro=!macro;
 const s=DATA[k].s,w=stage.clientWidth,h=stage.clientHeight;
 const factor=Math.min(w/s[2],h/s[3]);
 const extent=k==='fold'?154:118;
 const dest=macro?Math.min(zoomCap(),Math.min(w,h)/extent/factor):1;
 if(!macro)mode=0;
 const base=rot(...s[4]);mat=base;
 travel={start:performance.now(),from:zoom,to:dest,at:origin.slice(),end:macro?macroTargets[k]:[0,0,0],px:tx,py:ty,duration:matchMedia('(prefers-reduced-motion: reduce)').matches?0:890};
 options();dirty=true
};
function reset(){travel=null;macro=false;origin=[0,0,0];zoom=1;tx=ty=0;mat=k==='helix'?mm(rot(0,0,21),rot(57,0,-21)):rot(...DATA[k].s[4]);side=false;dirty=true}
function stop(){travel=null;playing=false;spinning=false;buttons()}
function buttons(){
 $('spin').setAttribute('aria-pressed',spinning);$('labels').setAttribute('aria-pressed',marks);
 $('play').innerHTML=ico(playing?'stop':'play')+(playing?'一時停止':'通して見る')
}
async function go(id,auto=false){
 if(!Object.hasOwn(story,id))return;
 if(!auto)stop();
 host.dataset.stage=id;host.dataset.ready="loading";
 $('retry').hidden=true;$('tools').hidden=!G;
 const check=++seq;k=id;idx=slides.indexOf(['native','fold','compare'].includes(id)?'dense':id==='h1'?'core':id==='gc'?'at':id);mode=0;reset();loaded=false;t0=performance.now();
 const [tag,title,text,legend,note]=story[k];
 $('jump').textContent=['全体図で染色体を見る','全体図で位置を確認','全体図で位置を確認','ヒストンを図で確認','12塩基対を個別に観察','12塩基対を個別に観察','糖・リン酸と塩基の図を見る'][idx];
 for(let i=0;i<rail.children.length;i++){rail.children[i].classList.toggle('active',i===idx);rail.children[i].setAttribute('aria-current',i===idx?'step':'false')}
 const on=rail.children[idx];rail.scrollLeft+=on.getBoundingClientRect().left-rail.getBoundingClientRect().left-(rail.clientWidth-on.clientWidth)/2;
 $('step').innerHTML='<small>0'+(idx+1)+' / 07</small><i></i>'+tag;$('heading').textContent=title;$('desc').innerHTML=text;
 $('key').innerHTML=legend.map(([n,c])=>'<span><i '+(c==='dash'?'class="dash"':'style="background:'+c+'"')+'></i>'+n+'</span>').join('');
 $('note').textContent=note;$('prev').disabled=idx===0;
 $('next').innerHTML=idx===6?'染色体に戻る'+ico('reset'):'<span>次へ</span>'+short[idx+1]+ico('next');
 options();buttons();canvas.hidden=true;svg.replaceChildren();$('poster').src=DATA[k].img;$('poster').alt=title;$('poster').hidden=false;
 $('pct').textContent='100%';if(!G){host.dataset.ready='poster';return}$('loading').hidden=cache.has(k);
 try{
 let ids=k==='compare'?['dense','fold']:[k];
 for (let key of ids)if(!cache.has(key))cache.set(key,make(key).catch(err=>{cache.delete(key);throw err}));
 let obs=await Promise.all(ids.map(key=>cache.get(key)));let ob=ids.length===2?obs:obs[0];
 if(check!==seq||!G)return;
 current=ob;if(ob.cloud)ob.cloud.last={};loaded=true;dirty=true;draw();$('loading').hidden=true;canvas.hidden=false;$('poster').hidden=true;t0=performance.now();
 host.dataset.ready='model';
 }catch(e){
  if(check!==seq)return;
  console.warn(e);stop();loaded=false;host.dataset.ready='poster';
  $('tools').hidden=true;$('retry').hidden=false;$('loading').hidden=true;
 }
}
function visible(name){
 if(!mode||idx===0||(idx===1&&mode===3))return true;
 if(idx<4){let hist=idx===1?name.startsWith('Core'):idx===2?name.includes(' · H'):name.startsWith('H');return mode===1?!hist:hist}
 if(idx===4){if(mode===3)return true;let bones=name.includes(' · ');return mode===1?bones:!bones}
 return true
}
function draw(){
 if(!loaded||!G)return;dirty=false;
 let w=stage.clientWidth,h=stage.clientHeight;if(w<8||h<8)return;
 const d=DATA[k],s=d.s,f=Math.min(devicePixelRatio||1,2,1680/Math.max(w,h));
 let cw=Math.round(w*f),ch=Math.round(h*f);if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}
 G.viewport(0,0,cw,ch);G.clear(G.COLOR_BUFFER_BIT|G.DEPTH_BUFFER_BIT);const split=k==='compare';
 const batches=split?[['dense',current[0],.292],['fold',current[1],-.142]]:[[k,current,0]];
 for(const [key,object,dy] of batches){
 G.bindVertexArray(object.vao);
 const t=marks&&w<550?((idx===4||idx===5)?.858:.938):1;
 scale=Math.min(w/s[2],h/s[3])*zoom*t;
 const x=scale*DATA[key].unit;
 G.uniform3f(U.sc,2*x/w,2*x/h,-.000014);const off=mv(mat,origin);G.uniform2f(U.shift,2*(tx-off[0]*scale)/w,2*(-ty-off[1]*scale)/h+2*dy);
 const m=split?mm(mat,key==='dense'?rot(44,23,1):rot(11,-15,0)):mat;G.uniformMatrix3fv(U.R,false,[m[0],m[3],m[6],m[1],m[4],m[7],m[2],m[5],m[8]]);
 for(let [name,col,a,b] of DATA[key].indices){
 if(!visible(name))continue;
 let rgb=col.match(/../g).map(x=>parseInt(x,16)/255);
 if(!idx&&mode&&name.includes(' L '))rgb=rgb.map(v=>1.05+.05*v);
 if(idx===1&&mode===3&&!name.includes('focus'))rgb=[.96,1.005,1.03];
 if(idx===4&&mode===3){rgb=name.endsWith(' · 1')?[.91,.23,.51]:name.endsWith(' · 2')?[.09,.50,.77]:[.83,.83,.85]}
 if(idx>=5&&mode){if(name==='Hydrogen bonds')rgb=[1.58,.59,.015];else rgb=rgb.map(v=>.55+.38*v)}
 G.uniform3fv(U.color,rgb);G.drawElements(G.TRIANGLES,b,G.UNSIGNED_INT,a*4)
 }
 }
 G.bindVertexArray(null);$('pct').textContent=Math.round(zoom*100)+'%';
 $('plus').disabled=zoom>=zoomCap();$('minus').disabled=zoom<=.5;annotate(w,h)
}
// Find a visible surface for each label. Keep following that surface until occluded.
function fiberLabels(points,w,h){
 if(!current.cloud||mode===3)return;
 const {points:v,type,last,z,hit,field}=current.cloud,m=mat;
 const grid=k==='dense'?4.5:3.15;
 z.fill(-1e6);hit.fill(-1);field.fill(0);
 for(let i=0,j=0;i<v.length;i+=3,j++){
  const g=type[j];if(mode===1&&g!==1||mode===2&&g===1)continue;
  const x=v[i],y=v[i+1],a=v[i+2],ix=128+Math.round((m[0]*x+m[1]*y+m[2]*a)/grid),iy=128+Math.round((m[3]*x+m[4]*y+m[5]*a)/grid),depth=m[6]*x+m[7]*y+m[8]*a;
  let index=ix+iy*256;
  if(depth>z[index]){z[index]=depth;hit[index]=j;field[index]=g}
 }
 for(let l of points){
  const g=l[0]==='DNA'?1:l[0]==='コアヒストン'?2:3,prev=last[g];
  if(mode===1&&g!==1||mode===2&&g===1)continue;
  let best=-1e6,vert=-1;
  const ax=(k==='dense'?(g===1?170:-150):(g===1?-80:45))/grid,ay=(k==='dense'?68:(g===1?78:-8))/grid;
  let px=-200,py=-200,pz=0;
  if(prev!==undefined){
   const x=prev*3,p=mv(mat,[v[x],v[x+1],v[x+2]]);px=p[0]/grid;py=p[1]/grid;pz=p[2];
  }
  for(let index=2*256+2;index<65536-514;index++){
   if(field[index]!==g)continue;
   const u=(index&255)-128,vv=(index>>8)-128;
   if(Math.abs(u*grid*scale+tx)>w*.475||Math.abs(vv*grid*scale-ty)>h*.47)continue;
   let cells=0,inner=0;
   for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){
    const q=index+i+j*256;
    if(field[q]===g&&Math.abs(z[q]-z[index])<18){
     cells++;if(Math.abs(i)<=1&&Math.abs(j)<=1)inner++
    }
   }
   const stable=Math.abs(z[index]-pz)<11&&Math.abs(u-px)<1.6&&Math.abs(vv-py)<1.6;
   const score=cells+inner*1.5-.32*Math.hypot(u-ax,vv-ay)+.022*z[index]+(stable&&inner>5?28:0);
   if(score>best){best=score;vert=hit[index]}
  }
  if(vert>=0){last[g]=vert;l[1]=[v[vert*3],v[vert*3+1],v[vert*3+2]]}
 }
}
function detailMarks(w,h){
 if(!marks||!G||!loaded||host.hidden||!(k in macroTargets))return;
 const W=canvas.width,H=canvas.height,lum=new Uint8Array(W*H*4);
 G.readPixels(0,0,W,H,G.RGBA,G.UNSIGNED_BYTE,lum);
 // Place the leader on a visible area of its material, including after the model is rotated.
 function target(name,bx,by,cx,cy,kind){
  let xx=-1,yy=-1,best=-1e9;
  const right=bx>.5,fs=w>550?14:12;
  const len=fs*(name==='塩基対'?3:5)+18;
  const test=(i)=>{
   let r=lum[i],g=lum[i+1],b=lum[i+2];
   if(kind===1)return r-g>48&&r-b>26&&b-g>21;
   if(kind===2)return r-b>43&&g-b>20&&r-g>10;
   if(kind===3)return g-r>41&&b-r>22;
   return b-g>50&&b-r>12&&r-g>24
  }
  const jump=Math.max(1,Math.round(W/770));
  for(let y=Math.floor(.11*H);y<H*.9;y+=jump)for(let x=Math.floor(.09*W);x<W*.91;x+=jump){
   let i=(y*W+x)*4;
   if(!test(i))continue;
   let score=-Math.hypot((x-cx*W)/W,(H-y-cy*H)/H)*460+.10*(lum[i]+lum[i+1]+lum[i+2]);
   if(score+16<best)continue;
   if(test(i-4)&&test(i+4)&&test(i+W*4)&&test(i-W*4))score+=16;
   if(score>best){best=score;xx=(x+.5)*w/W;yy=(H-y-.5)*h/H}
  }
  if(xx<0)return '';
  let px=right?w-9-len:9,py=by*h,ex=right?px:px+len;
  let ink=['','#a62358','#845314','#095f5e','#732692'][kind];
  return '<path d="M'+xx+' '+yy+' L'+ex+' '+py+'" fill="none" stroke="white" stroke-width="4"/><path d="M'+xx+' '+yy+' L'+ex+' '+py+'" fill="none" stroke="'+ink+'" stroke-width="1.45"/><circle cx="'+xx+'" cy="'+yy+'" r="3.7" fill="'+ink+'" stroke="white" stroke-width="1.6"/><rect x="'+px+'" y="'+(py-14)+'" rx="7" width="'+len+'" height="28" fill="#fffffff7"/><text x="'+(px+len/2)+'" y="'+(py+.6)+'" dominant-baseline="central" text-anchor="middle" font-size="'+fs+'" fill="'+ink+'" font-weight="700">'+name+'</text>'
 }
 svg.innerHTML=mode===2?target('ヒストン',0,.145,.38,.38,3):target('DNAの鎖',0,.14,.36,.32,1)+target('塩基対',1,.26,.62,.45,2)+target('相補鎖',0,.805,.43,.7,4)
}
function annotate(w,h){
 clearTimeout(markTimer);
 if(idx===1&&k!=='compare'&&(travel||macro||zoom>2.6||origin.some(x=>x!==0))){
  svg.replaceChildren();
  if(!travel&&marks)markTimer=setTimeout(()=>detailMarks(w,h),95);
  return
 }
 if(!marks){svg.replaceChildren();return}
 const d=DATA[k],s=d.s,ff=w<500?12:14,small=w<500;
 if(k==='compare'){
  const x0=w-15,l=300*scale;
  svg.innerHTML='<g font-size="'+ff+'" fill="#185f4d" font-weight="600" stroke="#fff" stroke-width="4" paint-order="stroke"><text x="10" y="23">密な繊維</text><text x="10" y="'+(.35*h+15)+'">広げた状態</text><text text-anchor="end" x="'+x0+'" y="22">30 nm</text></g><path d="M'+(x0-l)+' 29h'+l+'m0 -3v6M'+(x0-l)+' 26v6" fill="none" stroke="#235846" stroke-width="1.8"/>';
  return
 }
 const points={
 dense:mode===3?[['ヌクレオソーム',d.pts.focus,-1,.145]]:[['コアヒストン',[-152,111,1.9],-1,.13,2],['DNA',[128.55,129.6,29.85],1,.17,1]],
 native:mode===3?[['ヌクレオソーム',d.pts.focus,-1,.82]]:[['DNA',[-66,91,21],-1,.14,1],['ヒストンH5',[54.9,27,37.8],1,.8,2]],
 chr:[['セントロメア',[0,.15,.034],-1,.41],[(mode?'注目する染色分体':'染色分体'),[.395,.73,.094],1,.14]],
 fold:[['ヒストン',[-638,424,-47],-1,.10,2],['DNA',[331,372,-11],1,.16,1]],
 string:[['ヒストン',[-.7,36,42],-1,.17,2],['リンカーDNA',[71,-32,-22],1,.83,1]],
 core:[['DNA',[-34,25,15],-1,.19,1],['ヒストン',[11,18,22],1,.63,2]],
 h1:[['DNA',[-31,-15,19],-1,.69,1],['ヒストン H1',[-1,-62,3],1,.83,2]],
 at:[['アデニン',[-2.8,0,0],-1,.16],['チミン',[3.1,0,0],1,.16],['水素結合',[.3,.51,-.5],1,.87]],
 gc:[['グアニン',[-3,0,0],-1,.16],['シトシン',[3.1,0,0],1,.16],['水素結合',[1.42,-1.85,-.75],1,.87]]
 };
 if(idx===4||idx===5){
  const pts=d.pts,sides=idx===4?[[0,2],[1,3]]:[[0,3],[1,2]],ends=idx===4?['5′','3′','3′','5′']:['5′','3′','5′','3′'];
  points[k]=[];
  const projected=q=>mv(mat,pts[q]);
  sides.sort((a,b)=>projected(a[0])[0]+projected(a[1])[0]-projected(b[0])[0]-projected(b[1])[0]);
  for(let i=0;i<2;i++){
    const ids=sides[i].sort((a,b)=>projected(b)[1]-projected(a)[1]);
    const yc=.5-(projected(ids[0])[1]+projected(ids[1])[1])*scale*.5/h,delta=Math.max(.139,(projected(ids[0])[1]-projected(ids[1])[1])*scale*.5/h+.09);
    ids.forEach((q,j)=>points[k].push([ends[q],pts[q],i?1:-1,clamp(yc+(j?delta:-delta),.067,.933)]))
  }
 }
 if(current.cloud)fiberLabels(points[k],w,h);
 let z='';
 for(const [text,v,dir,ratio,mask] of points[k]||[]){
 if((mode&&mask&&mode!==mask)||(idx===4&&mode===2))continue;
 const p=mv(mat,v.map((val,i)=>val-s[1][i])),x=w/2+tx+p[0]*scale,y=h/2+ty-p[1]*scale;
 if(x<3||y<3||x>w-3||y>h-3)continue;
 let right=dir>0;
 const width=Array.from(text).reduce((a,c)=>a+(c.charCodeAt(0)<130?.64:1),0)*ff+15,by=h*ratio,bx=right?w-6:6,ax=right?bx-width:bx+width,xx=right?bx-width:bx;
 const hydrogen=text==='水素結合',vx=ax-x,vy=by-y,delta=hydrogen?Math.min(.95,10/Math.max(1,Math.hypot(vx,vy))):0;
 const line='M'+(x+delta*vx).toFixed(1)+' '+(y+delta*vy).toFixed(1)+' L'+ax.toFixed(1)+' '+by.toFixed(1);
 const ink=idx===4&&mode===3?(v===d.pts[0]||v===d.pts[1]?'#bc175b':'#035f99'):'#165e4e';
 z+='<path d="'+line+'" stroke="white" opacity=".93" stroke-width="3.6"/><path d="'+line+'" stroke="#488074" stroke-width="1.25"/><circle cx="'+x+'" cy="'+y+'" r="'+(hydrogen?0:3.7)+'" fill="'+ink+'" stroke="white" stroke-width="1.6"/><rect x="'+xx+'" y="'+(by-13)+'" width="'+width+'" height="26" rx="6" fill="#fff" fill-opacity=".95"/><text x="'+(xx+width/2)+'" y="'+(by+.7)+'" text-anchor="middle" dominant-baseline="central" font-size="'+ff+'" font-weight="600" fill="'+ink+'">'+text+'</text>'
 }
 svg.innerHTML=z
}
function animate(now){
 if(host.hidden){running=false;return}
 let dt=Math.min(75,now-last);last=now;
 if(playing&&(loaded||!G)){
 let a=(now-t0)/5900;
 if(a>1){let j=tour.indexOf(k);if(j===tour.length-1){stop()}else go(tour[j+1],true)}
 else{
 let t=Math.sin(Math.PI*2*a);let base=rot(...DATA[k].s[4]);
 mat=k==='dense'?rot(19+a*116,23,7):k==='native'?rot(-12+76*a,19,8):k==='core'?rot(8+79*(1-Math.cos(Math.PI*a))/2,-16+32*a,10):k==='helix'?mm(rot(0,0,21),rot(57+a*272,0,-21)):k==='bna'?mm(rot(0,0,24),rot(a*184,0,-29)):mm(rot(t*(idx===6?11:14),t*(idx===6?4:28),0),base);dirty=true
 }
 }else if(spinning&&loaded){mat=mm(k==='dense'?rot(dt*.021,0,0):rot(0,dt*.021,0),mat);dirty=true}
 if(travel&&loaded){
  let a=travel.duration?clamp((now-travel.start)/travel.duration,0,1):1;
  const p=a*a*(3-2*a);
  zoom=travel.from*Math.pow(travel.to/travel.from,p);
  origin=travel.at.map((v,i)=>v+(travel.end[i]-v)*p);
  tx=travel.px*(1-p);ty=travel.py*(1-p);dirty=true;
  if(a>=1){zoom=travel.to;origin=travel.end;travel=null}
 }
 if(dirty&&loaded){
  if(fence&&G.clientWaitSync(fence,0,0)===G.TIMEOUT_EXPIRED){requestAnimationFrame(animate);return}
  if(fence){G.deleteSync(fence);fence=null}
  draw();
  if(playing||spinning||travel||pointers.size){fence=G.fenceSync(G.SYNC_GPU_COMMANDS_COMPLETE,0);G.flush()}
 }
 requestAnimationFrame(animate)
}
function enlarge(n,x=0,y=0){let z=clamp(n,.5,zoomCap());tx=x+(tx-x)*z/zoom;ty=y+(ty-y)*z/zoom;zoom=z;dirty=true}
function change(i){if(i>=0&&i<slides.length)go(slides[i])}
$('next').onclick=()=>change((idx+1)%7);$('prev').onclick=()=>change(idx-1);
$('spin').onclick=()=>{travel=null;playing=false;spinning=!spinning;buttons()};
$('play').onclick=()=>{if(playing){stop();return}spinning=false;playing=true;go('chr',true);buttons()};
$('info').onclick=()=>{stop();$('sources').showModal()};$('close').onclick=()=>$('sources').close();
$('labels').onclick=()=>{marks=!marks;buttons();dirty=true};
$('reset').onclick=()=>{stop();reset();options()};
$('plus').onclick=()=>{stop();enlarge(zoom*1.23)};$('minus').onclick=()=>{stop();enlarge(zoom/1.23)};
stage.onwheel=e=>{if(!G)return;e.preventDefault();stop();let r=stage.getBoundingClientRect();enlarge(zoom*Math.exp(-e.deltaY*.00142),e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)};
stage.oncontextmenu=e=>e.preventDefault();
stage.onpointerdown=e=>{if(!G)return;stop();pointers.set(e.pointerId,[e.clientX,e.clientY]);stage.setPointerCapture(e.pointerId)};
function pinch(){
 let [[x,y],[a,b]]=[...pointers.values()],r=stage.getBoundingClientRect();
 return [Math.hypot(x-a,y-b),(x+a-r.width)/2-r.left,(y+b-r.height)/2-r.top]
}
stage.onpointermove=e=>{
 if(!pointers.has(e.pointerId))return;
 let [x,y]=pointers.get(e.pointerId),dx=e.clientX-x,dy=e.clientY-y;
 const before=pointers.size===2?pinch():null;pointers.set(e.pointerId,[e.clientX,e.clientY]);
 if(before){const p=pinch();enlarge(zoom*p[0]/Math.max(1,before[0]),before[1],before[2]);tx+=p[1]-before[1];ty+=p[2]-before[2]}
 else if(pointers.size===1){if(e.shiftKey||e.buttons===2){tx+=dx;ty+=dy}else{mat=mm(rot(dy*.51,dx*.51,0),mat);if(idx===3&&side!==-1){side=-1;options()}}}
 dirty=true
};
stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=e=>pointers.delete(e.pointerId);
stage.ondblclick=()=>$('reset').click();
document.addEventListener('keydown',e=>{if(host.hidden||document.activeElement?.tagName==='MIERU-CONTROLS'||e.defaultPrevented)return;if($('sources').open||e.ctrlKey||e.altKey||e.metaKey)return;if(e.key==='ArrowRight')change(idx+1);if(e.key==='ArrowLeft')change(idx-1);if(e.key==='+'||e.key==='=')$('plus').click();if(e.key==='-')$('minus').click();if(e.key==='0')$('reset').click()});
new ResizeObserver(()=>{dirty=true}).observe(stage);

let running=false,fence=null;
function resume(){
 dirty=true;
 if(!running){running=true;last=performance.now();requestAnimationFrame(animate)}
}
$('jump').onclick=()=>showDiagram([1,2,3,4,5,5,6][idx],k==='gc'?2:k==='at'?1:0);
$('retry').onclick=()=>go(k);
try{init()}catch(e){console.warn(e);fallback()}
const round=x=>Math.round(x*100000)/100000;
function frameScale(){
 const s=DATA[k].s,w=stage.clientWidth,h=stage.clientHeight;
 return Math.min(w,h)/Math.max(.00001,Math.min(w/s[2],h/s[3]));
}
// Keep share links independent of screen size. Restore a paused camera.
function capture(){
 const size=Math.max(1,Math.min(stage.clientWidth,stage.clientHeight));
 return ['blender1',k,mode,marks,macro,side,round(zoom),round(tx/size),round(ty/size),
   ...origin.map(round),...mat.map(round),round(frameScale())];
}
async function restore(a){
 if(a.length!==22||a[0]!=='blender1'||!Object.hasOwn(story,a[1])||
    !Number.isInteger(a[2])||a[2]<0||a[2]>3||typeof a[3]!=='boolean'||typeof a[4]!=='boolean'||
    ![false,-1,0,1,2].includes(a[5])||!a.slice(6).every(Number.isFinite)||
    a[6]<.5||a[6]>41||a[21]<=0||a.slice(12,21).some(v=>Math.abs(v)>1.001)||
    a.slice(7,12).some(v=>Math.abs(v)>2500))return false;
 if(k!==a[1])await go(a[1]);
 if(host.hidden||k!==a[1])return false;
 if(!G)return true;
 stop();mode=a[2];marks=a[3];macro=a[4]&&Object.hasOwn(macroTargets,k);side=a[5];
 const size=Math.min(stage.clientWidth,stage.clientHeight);
 zoom=clamp(a[6]*(macro?frameScale()/a[21]:1),.5,zoomCap());tx=a[7]*size;ty=a[8]*size;
 origin=a.slice(9,12);mat=a.slice(12,21);
 options();buttons();dirty=true;return true;
}
return {
 capture,restore,
 begin(id){resume();return go(Object.hasOwn(story,id)?id:'chr')},
 resume,
 pause(){stop();clearTimeout(markTimer);pointers.clear()},
 get stage(){return k}
};
}
