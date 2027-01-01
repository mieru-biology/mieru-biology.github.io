/*! 見える人体 | 3D anatomy viewer · 見える生物学（伊藤 輝）
 * CC BY-SA 4.0 https://creativecommons.org/licenses/by-sa/4.0/
 * From Marrow, Z-Anatomy, BodyParts3D. See CREDITS.md for authors and changes.
 */
'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s)),on=(s,f)=>$(s).addEventListener('click',f),press=(el,b)=>el.setAttribute('aria-pressed',!!b),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const icons={
lock:'M6 10h12a1 1 0 0 1 1 1v9H5v-9a1 1 0 0 1 1-1M8 10V7a4 4 0 0 1 8 0v3m-4 4v2',
book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
body:'M15 4a3 3 0 1 1-6 0 3 3 0 1 1 6 0M5 16l1.5-6q.4-2 3-2h5q2.6 0 3 2l1.5 6M8 22l1-8-.2-3m6.4 0L15 14l1 8M12 16v6',
cycle:'M4 10a8 8 0 0 1 14-4l2 3m-5 0h5V4M20 14a8 8 0 0 1-14 4l-2-3m5 0H4v5M12 9c-4 4-1 6 0 6s4-2 0-6',
heart:'M7 6C3 6 1 13 6 17c4 3 12 6 13 3s2-9-2-11m-6-2V4a3 3 0 0 1 6 0v2M7 2v7m0 3c4-2 7 0 8 5m-4-7c3-5 5-5 10-4l-.6 3c-4-1-5 1-6 3',
lungs:'M11.8 2v7L7 14m5-5 5 5M9.5 7Q8 5 6 8 1 14 2.5 20q1 2 7-1 1-.5 1-3v-4m4-5Q16 5 18 8q5 6 3.5 12-1 2-7-1-1-.5-1-3v-4',
down:'M6 9l6 6 6-6',right:'M9 6l6 6-6 6',arr:'M4 12h16m-6-6 6 6-6 6',expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',small:'M9 3v6H3m18 0h-6V3m0 18v-6h6M3 15h6v6',plus:'M5 12h14M12 5v14',minus:'M5 12h14',x:'M6 6l12 12M18 6 6 18',
pan:'M2 12h20m-3-3 3 3-3 3M5 9l-3 3 3 3M12 2v20M9 5l3-3 3 3M9 19l3 3 3-3',
reset:'M3 4v6h6M3 10a9 9 0 1 1 2.2 8',orbit:'M14 17c5-.4 8-2.3 8-5 0-3-4-5-10-5S2 9 2 12c0 2.3 3 4 7 4.9M6 14l3 3-4 2',zoom:'M16 16l6 6M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M6 10h8m-4-4v8',
bone:'M4 15.5 15.5 4Q18-2 20 4q6 2 0 5L9 20c-2 5-5 2-5 0-4 0-4-4 0-4.5Z',
muscle:'M3 21l4-5c1-6 3-9 10-10l4-4M3 21l5-3c6-1 9-4 10-10l3-6M8 16l8-8',
vessel:'M8 22c1-7-3-9-6-10M8 22c2-9 7-12 7-20M14 8l7-3m-9 8 7 1m-9-6L7 5m3 3-3 6m3-6V2M16 21l-3-4 5-2',
lymph:'M12 22V11m0 3-6-4V7m6 6 6-4V5M4 5a2 2 0 1 0 4 0 2 2 0 1 0-4 0m12-2a2 2 0 1 0 4 0 2 2 0 1 0-4 0m-6 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0m2 10-5-3m5 1 5-3',
nerve:'M3 6 8 8l-2 5M8 8l4 2 3-5 4-1m-4 1V2m-3 8 6 3 3-1m-3 1 2 3m-8-6-2 6-4 4m4-4 3 6M8 8 7 3',
ghost:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 3v18m0-17-7 8m7-2-7 7m7-1-3 4',
play:'M7 4l13 8-13 8Z',pause:'M8 5v14M16 5v14',cut:'M3 8l9-5 9 5-9 5Z M3 12l9 5 9-5M3 16l9 5 9-5',hide:'M3 3l18 18M9 5q7-2 13 7l-3 4M6 7l-4 5q5 9 14 6M10 10q-2 4 3 4',solo:'M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0'};
function icon(k){return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"'+(k==='play'?' fill="currentColor"':k==='pause'?' style="stroke-width:3.3"':'')+'/></svg>'}
$$('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
let mode='atlas',names=true,expanded=false;
function expand(){expanded=!expanded;document.body.classList.toggle('expand',expanded);$('#expand').innerHTML=icon(expanded?'small':'expand');$('#expand').title=expanded?'元の大きさに戻す':'観察画面を広げる';$('#expand').setAttribute('aria-label',$('#expand').title)}
on('#expand',expand);on('#help',()=>{$('#about').showModal();$('#about').scrollTop=0});on('#source',showCredit);on('#sourceData',e=>{e.preventDefault();showCredit()});on('#close',()=>$('#about').close());
function menu(open){$('#pop').hidden=!open;$('#more').setAttribute('aria-expanded',open)}
on('#more',()=>menu($('#pop').hidden));document.addEventListener('click',e=>{if(!e.target.closest('.menu'))menu(false)});
document.addEventListener('keydown',e=>{if($('#about').open||$('#shareBox').open)return;if(e.key==='Escape'){if(!$('#pop').hidden)menu(false);else if(expanded)expand();else if(mode==='atlas'&&active)unselect()}if(e.code==='Space'&&!e.target.closest('select,input,button,[role=button]')&&mode!=='atlas'){e.preventDefault();$('#play').click()}});
on('#showNames',()=>{names=!names;press($('#showNames'),names);if(mode==='atlas')redraw();else drawPanel()});
const layers={bone:['骨格','bone'],muscle:['筋肉','muscle'],organ:['内臓','heart'],vessel:['血管','vessel'],nerve:['神経','nerve'],lymph:['リンパ系','lymph']};
const catalog={
 '心臓':['heart','左右の肺の間にあり、心尖は体の左下を向きます。右心室は肺へ、左心室は全身へ血液を送ります。'],
 '右肺':['lungs','上葉・中葉・下葉の3つに分かれます。肺を半透明にして、内部に広がる気管支を探そう。'],
 '左肺':['lungs','上葉と下葉の2つに分かれます。心臓がある側の前縁には心切痕というくぼみがあります。'],
 '気管':['lungs','食道の前を通り、左右の主気管支に分かれます。軟骨が空気の通り道を支えています。'],
 '気管支':['lungs','左右の肺に入って繰り返し枝分かれし、肺の奥へ空気を運びます。細い末端は省略しています。'],
 '横隔膜':['lungs','胸腔と腹腔を隔てるドーム状の筋肉。収縮して下がると胸腔が広がります。'],
 '大動脈':['cycle','左心室から出て弓状に曲がり、背骨に沿って下ります。枝分かれして全身の組織に血液を届けます。'],
 '肺動脈':['cycle','右心室から肺へ向かう血管。酸素の少ない血液が流れます。'],
 '肺静脈':['cycle','肺で酸素を受け取った血液を左心房へ戻す血管です。'],
 '上大静脈':['cycle','主に頭部・上肢などの血液を集め、右心房へ戻します。'],
 '下大静脈':['cycle','主に腹部や下肢から血液を集め、横隔膜を通って右心房へ戻します。'],
 '冠状動脈':['heart','大動脈の起始部から分岐し、心筋へ酸素や栄養素を供給します。'],
 '心臓の静脈':['heart','心筋を通った血液を集めます。多くは冠状静脈洞を経て右心房に戻ります。'],
 '食道':['digest','気管の後ろを下り、横隔膜を貫いて胃につながる筋肉の管です。'],
 '胃':['digest','腹部の左上にあり、食べ物を一時的に蓄え、胃液と混ぜます。'],
 '肝臓':['digest','横隔膜のすぐ下、体の右側を中心に広がります。栄養素の代謝や胆汁の生成を行います。'],
 '胆のう':['digest','肝臓の下面にあります。肝臓でつくられた胆汁を濃縮、貯蔵し、十二指腸へ送り出します。'],
 'すい臓':['digest','胃の後ろにあり、右側の頭部を十二指腸が囲みます。すい液やインスリンなどを分泌します。'],
 '十二指腸':['digest','小腸の最初の部分で、胃から来た内容物に胆汁やすい液が混ざります。'],
 '小腸':['digest','ここでは主に空腸・回腸を示します。内壁のひだや柔毛が栄養素を吸収する面積を広げます。'],
 '大腸':['digest','小腸を囲むように走り、水分や無機塩類を吸収します。'],
 '脾臓':['cycle','胃の左後方にあり、古くなった赤血球の処理や免疫応答に関わります。'],
 '右腎臓':['kidney','腹腔の背側にあり、肝臓の下に位置します。通常、左腎臓より少し低い位置にあります。'],
 '左腎臓':['kidney','背骨の左側、胃やすい臓の後ろにあります。ネフロンで血液から尿をつくります。'],
 '尿管':['kidney','腎盂に集まった尿を、ぜん動運動によって膀胱へ運びます。'],
 '膀胱':['kidney','骨盤内で尿を一時的に蓄える、伸び縮みする袋状の器官です。'],
 '大脳':['nerve','脳の大部分を占め、感覚や運動、記憶、思考に関わります。'],
 '小脳':['nerve','大脳の後下方にあり、運動を滑らかにし、姿勢を調節します。'],
 '脳幹':['nerve','中脳・橋・延髄からなり、脳と脊髄をつなぎます。呼吸や循環の調節にも関わります。'],
 '脳神経':['nerve','脳と体の各部を結びます。ここでは、眼の周囲の神経など一部を表示しています。'],
 '視神経':['nerve','網膜から脳へ視覚情報を送ります。左右の視神経の線維の一部が視交叉で交差します。'],
 '迷走神経':['nerve','延髄から胸部や腹部に延びる脳神経です。主要な走行を模式的に示し、細かな枝は省略しています。'],
 '脊髄と神経根':['nerve','脊柱管の中を下り、末梢神経と脳の間で情報を伝えます。下端から続く神経根も示しています。'],
 '上腕骨':['joint','肩から肘までの長い骨。前腕の橈骨・尺骨とともに肘関節をつくります。'],
 '上腕二頭筋':['joint','上腕の前側にあり、肘を曲げたり、手のひらを上に向けたりする働きがあります。'],
 '上腕三頭筋':['joint','上腕の後ろ側にあり、収縮すると主に肘を伸ばします。'],
 '肋骨':['lungs','背中側で胸椎につながり、胸郭をつくって心臓と肺を守ります。'],
 '胸骨':['lungs','胸の前面中央にある平たい骨。上部の肋骨と肋軟骨を介してつながります。']
};
const parts={},byId={};
function classify(id,g,box){
 const k=id.split('.')[0],side=id.endsWith('.l')?'左':id.endsWith('.r')?'右':'', y=box.y;
 let name,layer=g,c,ani;if(g==='lymph')return lymphPart(k,side);
 if(g==='trunk'||g==='air'){
  layer='organ';
  [name,c,ani]=({
  lungs:[side+'肺','ea9892','lungs'],bronchi:['気管支','73b3c0','lungs'],trachea:['気管','95c1cc','lungs'],diaphragm:['横隔膜','b96765','lungs'],epiglottis:['喉頭蓋','d18687','lungs'],pharynx:['咽頭','d28475','digest'],
  liver:['肝臓','a74e47','digest'],spleen:['脾臓','884b71','cycle'],stomach:['胃','f3a38b','digest'],gallbladder:['胆のう','71a154','digest'],pancreas:['すい臓','e8b152','digest'],duodenum:['十二指腸','e79966','digest'],'small-intestine':['小腸','e8a074','digest'],colon:['大腸','ca7864','digest'],'vermiform-appendix':['虫垂','b37362','digest'],oesophagus:['食道','bb776a','digest'],tongue:['舌','c36f73','digest'],'salivary-glands':['唾液腺','dfaf80','digest'],'soft-palate':['軟口蓋','d1897e','digest'],
  kidney:[side+'腎臓','a94b40','kidney'],ureter:['尿管','ecbf81','kidney'],'urinary-bladder':['膀胱','d89472','kidney'],'adrenal-gland':['副腎','d7aa55',null],'thyroid-gland':['甲状腺','b76056',null],'parathyroid-glands':['副甲状腺','edbe65',null],'pineal-gland':['松果体','c887a1','nerve'],'pituitary-gland':['下垂体','b87385','nerve']
  })[k]||['その他の器官','db9286','digest'];
 }else if(g==='cardio'){
  layer='vessel';ani='cycle';c=/vein|vena-cava|venous/.test(k)?'396faf':'ce4147';
  name=({'heart':'心臓','heart-valves':'心臓','cardiac-veins':'心臓の静脈','coronary-arteries':'冠状動脈','pulmonary-arteries':'肺動脈','pulmonary-veins':'肺静脈','aorta':'大動脈','superior-vena-cava':'上大静脈','inferior-vena-cava':'下大静脈','subclavian-arteries':'鎖骨下動脈','subclavian-veins':'鎖骨下静脈','hepatic-portal-vein':'肝門脈','hepatic-veins':'肝静脈','axillary-artery':'腋窩動脈','azygos-vein':'奇静脈','basilic-vein':'尺側皮静脈','brachial-artery':'上腕動脈','brachiocephalic-veins':'腕頭静脈','carotid-arteries':'頸動脈','cephalic-vein':'橈側皮静脈','cerebral-arteries':'脳の動脈','coeliac-trunk':'腹腔動脈','dorsalis-pedis-artery':'足背動脈','dural-venous-sinuses':'硬膜静脈洞','facial-artery':'顔面動脈','femoral-artery':'大腿動脈','femoral-vein':'大腿静脈','great-saphenous-vein':'大伏在静脈','iliac-arteries':'腸骨動脈','iliac-veins':'腸骨静脈','jugular-veins':'頸静脈','median-cubital-vein':'肘正中皮静脈','mesenteric-arteries':'腸間膜動脈','palmar-arches':'手掌動脈弓','popliteal-artery':'膝窩動脈','radial-artery':'橈骨動脈','small-saphenous-vein':'小伏在静脈','superficial-temporal-artery':'浅側頭動脈','tibial-arteries':'脛骨動脈','ulnar-artery':'尺骨動脈','vertebral-artery':'椎骨動脈','renal-arteries':'腎動脈','renal-veins':'腎静脈','arm-veins':'上肢の深部静脈','leg-veins':'下肢の深部静脈'})[k];
  if(name==='心臓'){layer='organ';c=k==='heart'?'c34948':'f5c2a7';ani='heart'}
  if(k==='coronary-arteries'||k==='cardiac-veins')ani='heart';
  if(k==='pulmonary-arteries')c='386fae';if(k==='pulmonary-veins')c='db4847';
 }else if(g==='bone'){
  c=/cartilage/.test(k)?'c1c6be':'e7d9bc';ani='joint';
  name=({ribs:'肋骨','costal-cartilages':'肋軟骨',sternum:'胸骨',clavicle:'鎖骨',scapula:'肩甲骨',humerus:'上腕骨',radius:'橈骨',ulna:'尺骨',femur:'大腿骨',fibula:'腓骨',tibia:'脛骨',patella:'膝蓋骨','hip-bone':'寛骨',sacrum:'仙骨',coccyx:'尾骨',mandible:'下顎骨',teeth:'歯','hyoid-bone':'舌骨','thoracic-vertebrae':'胸椎','lumbar-vertebrae':'腰椎'})[k]||(/axis|atlas|cervical/.test(k)?'頸椎':/laryngeal|thyroid|cricoid/.test(k)?'喉頭の軟骨':y>1450?'頭蓋の骨':y>600?'手の骨':'足の骨');
 }else if(g==='nerve'){
  ani='nerve';c='e0a437';
  name=({cerebellum:'小脳','spinal-cord':'脊髄と神経根','spinal-nerve-roots':'脊髄と神経根','sciatic-nerve':'坐骨神経','femoral-nerve':'大腿神経','tibial-nerve':'脛骨神経','median-nerve':'正中神経','ulnar-nerve':'尺骨神経','radial-nerve':'橈骨神経','sympathetic-trunk':'交感神経幹','brachial-plexus':'腕神経叢','vagus-nerve':'迷走神経','optic-nerve':'視神経','intercostal-nerves':'肋間神経',eye:'眼球'})[k]||(/medulla|midbrain|pons/.test(k)?'脳幹':/thalamus/.test(k)?'間脳':/nerve/.test(k)?(y>1510?'脳神経':'末梢神経'): '大脳');
  if(name==='眼球'){c='e2e8dd';layer='organ'}if(name==='大脳')c=k.includes('white')?'e7beb3':'d7918e';if(name==='小脳')c='bf7e7d';if(/脳幹|間脳/.test(name))c='cc996e';
 }else{
  ani='joint';c=/tendon|tract|ligament/.test(k)?'dfd1b4':(['bb5650','b64943','ac4b41','c96456','ba5148'])[k.length%5];
  name=({'biceps-brachii':'上腕二頭筋','triceps-brachii':'上腕三頭筋','pectoralis-major':'大胸筋','pectoralis-minor':'小胸筋','rectus-abdominis':'腹直筋','external-abdominal-oblique':'外腹斜筋','intercostal-muscles':'肋間筋',deltoid:'三角筋','gluteus-maximus':'大殿筋','biceps-femoris':'大腿二頭筋','rectus-femoris':'大腿直筋','latissimus-dorsi':'広背筋',gastrocnemius:'腓腹筋',trapezius:'僧帽筋','calcaneal-tendon':'アキレス腱',soleus:'ヒラメ筋',sternocleidomastoid:'胸鎖乳突筋','tibialis-anterior':'前脛骨筋',brachialis:'上腕筋','iliotibial-tract':'腸脛靱帯','inguinal-ligament':'鼠径靱帯'})[k]||(y>1500?'頭部の筋群':y>1400?'頸部の筋群':Math.abs(box.x)>160?'上肢の筋群':y<830?'下肢の筋群':'体幹・肩の筋群');
 }
 if(!name)throw Error('mapping '+id);
 return {name,layer,c,ani,side};
}

// The anatomy meshes of the lymph nodes use labelled reference centres. Vessel routes are representative.
const lymphTypes={
 'duct-thoracic':['胸管','左右の下半身と左上半身からのリンパを集めます。背骨の前を上がり、左の内頸静脈と鎖骨下静脈が合流する左静脈角付近に注ぎます。'],
 'duct-right':['右リンパ本幹','右の頭頸部・右上肢・胸の右側からのリンパが、右静脈角付近で静脈に戻ります。リンパ本幹が別々に静脈へ注ぐ場合もあります。'],
 'duct-cisterna':['乳び槽','腹部で腰リンパ本幹と腸リンパ本幹が集まり、胸管につながる膨らみです。はっきりした膨らみがない人もいます。'],
 'nodes-neck':['頸部リンパ節','首に並ぶリンパ節の集まりです。頭や首のリンパは主に深い位置にあるリンパ節を経て、頸リンパ本幹へ流れます。'],
 'nodes-axilla':['腋窩リンパ節','わきの下にあり、腕や胸壁、乳房などからのリンパが集まります。ここから鎖骨下リンパ本幹へ向かいます。'],
 'nodes-groin':['鼠径リンパ節','脚の付け根にあるリンパ節です。下肢などからのリンパが集まり、骨盤内のリンパ節へと流れます。'],
 'nodes-head':['頭部リンパ節','耳の周囲やあごの下などに分布し、頭や顔からのリンパを受けて頸部のリンパ節へ送ります。'],
 'nodes-thorax':['胸部リンパ節','左右の肺の間や肺の付け根、胸壁などにあります。肺・気管支などからのリンパが集まる節があります。'],
 'nodes-abdomen':['腹部リンパ節','腸間膜や腹部の太い血管の周りなどに分布します。腸から吸収された脂質の一部もリンパとともに運ばれます。'],
 'nodes-pelvis':['骨盤内リンパ節','骨盤内の器官や、鼠径部から届くリンパが集まります。腰部のリンパ節を経て胸管へ向かいます。'],
 'nodes-elbow':['肘周囲のリンパ節','肘の内側や前腕にあり、手や前腕からのリンパの一部を受けます。さらにわきの下へと流れます。'],
 'nodes-knee':['膝窩リンパ節','膝の裏にあります。足の外側や下腿の深部などから来たリンパを受け、鼠径部へ送ります。'],
 'nodes-calf':['下腿のリンパ節','すねやふくらはぎの深部にあるリンパ節です。深部の血管に沿うリンパ管とつながります。'],
 'duct-jugular':['頸リンパ本幹','首の深部にあるリンパ節から出たリンパを集め、静脈角の近くまで送ります。'],
 'duct-subclavian':['鎖骨下リンパ本幹','腋窩リンパ節からのリンパを集め、鎖骨の下を内側に向かって走ります。'],
 'duct-mediastinal':['気管支縦隔リンパ本幹','胸の中からのリンパを集め、首の付け根に向かいます。静脈への合流のしかたには個人差があります。'],
 'duct-lumbar':['腰リンパ本幹','下肢・骨盤・腹部の一部からリンパを集めて胸管へ送ります。左右の腰リンパ本幹に注目しよう。'],
 'duct-intestinal':['腸リンパ本幹','腸などからのリンパを集めます。食後には小腸で吸収された脂質を多く含むリンパも通ります。'],
 'duct-arm':['上肢のリンパ管','皮下の静脈に沿う経路や、深い位置を通る経路があります。手や腕からわきの下に向かいます。'],
 'duct-leg':['下肢のリンパ管','脚の内側を上がる経路や、膝の裏のリンパ節を経る経路などがあり、脚の付け根へと向かいます。'],
 'duct-chest':['胸部のリンパ管','胸壁や肺の周囲などからリンパを運ぶ管です。胸の中やわきの下にあるリンパ節との位置関係を確かめよう。'],
 'duct-neck':['頭頸部のリンパ管','頭や顔から首へリンパを運び、頸部のリンパ節につながります。'],
 'duct-abdomen':['腹部のリンパ管','腸などの周囲でリンパを集め、リンパ節を経て太いリンパ管へと送ります。'],
 'duct-pelvis':['骨盤のリンパ管','脚の付け根と骨盤の中のリンパ節を結びます。リンパは腰の方へ流れます。'],
 thymus:['胸腺','胸骨の後ろ、心臓の上方に位置します。免疫に関わるＴ細胞が成熟する器官です。年齢とともに多くの部分が脂肪組織に置き換わります。'],
 tonsils:['扁桃','のどの入り口付近にあるリンパ組織です。口や鼻から入る異物に対する免疫に関わります。']
};
function lymphPart(k,side){
 const [label,story]=lymphTypes[k],node=k.startsWith('nodes'),tube=k.startsWith('duct'),main=['duct-thoracic','duct-right','duct-cisterna'].includes(k);
 const name=(k==='duct-abdomen'?'':side||'')+label;
 catalog[name]=['lymph',story];
 return {name,layer:'lymph',c:node?'70ac31':tube?(main?'00765b':'14a477'):k==='thymus'?'ad7a9b':'9c628b',ani:'lymph',side,lyType:node?'nodes':tube?'ducts':'other'};
}
let ly={dim:true,nodes:true,ducts:true,angle:false};
const lyVeins=['頸静脈','鎖骨下静脈','腕頭静脈','上大静脈'];
const lyMain=['胸管','右リンパ本幹','乳び槽'];
const lyLandmarks=['右頸部リンパ節','左腋窩リンパ節','右鼠径リンパ節','左膝窩リンパ節'];
function lyTags(){
 if(ly.angle)return ['右リンパ本幹','胸管','頸静脈','鎖骨下静脈','腕頭静脈','上大静脈'];
 return [ ...({full:['右頸部リンパ節','左腋窩リンパ節','胸管','右鼠径リンパ節','左膝窩リンパ節','右上肢のリンパ管','左下肢のリンパ管','腹部リンパ節','右膝窩リンパ節','右リンパ本幹'],upper:['右頸部リンパ節','左腋窩リンパ節','胸管','右リンパ本幹','乳び槽','右上肢のリンパ管','腹部リンパ節','左鼠径リンパ節','右腋窩リンパ節','左頭部リンパ節'],head:['右頭部リンパ節','左頸部リンパ節','右頭頸部のリンパ管','左扁桃','右頸リンパ本幹','右リンパ本幹'],chest:['胸管','右リンパ本幹','左腋窩リンパ節','右頸部リンパ節','胸部リンパ節','胸腺','右鎖骨下リンパ本幹','左鎖骨下リンパ本幹'],belly:['乳び槽','胸管','右腰リンパ本幹','腸リンパ本幹','腹部リンパ節','骨盤内リンパ節','左鼠径リンパ節','右鼠径リンパ節']})[pose||'upper'],...lyMain,...lyLandmarks,'左上肢のリンパ管','右下肢のリンパ管','左頸リンパ本幹','胸部リンパ節','右上肢のリンパ管','腹部リンパ節','左鼠径リンパ節','左頸部リンパ節','左肘周囲のリンパ節','右腋窩リンパ節'];
}
function lyControl(){
 $('#lyBox').hidden=!enabled.lymph;
 
 for(const id of ['nodes','ducts','dim','angle'])press($('#ly-'+id),ly[id]);
 $('#ly-angle').textContent=ly.angle?'全身に戻る':'静脈との合流';
 $('#layerTip').hidden=!!enabled.lymph;
 if(mode==='atlas')$('#note').textContent=enabled.lymph?'リンパ管の経路は模式図です。太さとリンパ節の大きさを強調しています。左右は本人から見た向きです。':atlasNote;
 $('#quick').innerHTML=(enabled.lymph?['胸管','右リンパ本幹','右腋窩リンパ節','左鼠径リンパ節']:['心臓','右肺','肝臓','左腎臓']).map(x=>'<button data-part="'+x+'">'+x+icon('right')+'</button>').join('');
}
function goLymph(ang=false){
 reset(ang?'chest':'full',false);enabled.lymph=1;ly.angle=ang;ly.nodes=!ang;openChest=false;
 if(ang){pose='chest';move(V(0,1414,12),Math.max(101,164*h/w),0,0,false);$$('[data-view]').forEach(b=>press(b,false))}
 controls();apply();$('#sidebar').scrollTop=0;bringIntoView()
}
function bindLy(){
 for(const k of ['nodes','ducts','dim'])on('#ly-'+k,()=>{
  if(ly.angle&&k==='ducts')ly.angle=false;
  ly[k]=!ly[k];if(!ly.nodes&&!ly.ducts)ly[k==='nodes'?'ducts':'nodes']=true;
  if(active&&parts[active].lyType===k&&!ly[k])unselect();
  controls();apply();bringIntoView()
 });
 on('#ly-angle',()=>goLymph(!ly.angle));on('#ly-all',()=>goLymph(false));
 on('#ly-play',()=>{go('lymph');bringIntoView()});
}

// CPU fallback for machines without hardware accelerated WebGL. Render the same indexed geometry.
let mapPix,mapW=0,mapH=0,soft=false,rt,pickMat;
function makeRenderer(){
 let canvas=document.createElement('canvas'),gl;
 try{gl=canvas.getContext('webgl2',{antialias:true,alpha:false,preserveDrawingBuffer:true})||canvas.getContext('webgl',{antialias:true,alpha:false,preserveDrawingBuffer:true})}catch{}
 if(gl){
  let debug=gl.getExtension('WEBGL_debug_renderer_info'),vendor=debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):'';
  if(!/swiftshader|llvmpipe|software/i.test(vendor)){
    pickMat=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:'varying vec3 wp;void main(){wp=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 id;uniform vec4 cut;varying vec3 wp;void main(){if(dot(wp,cut.xyz)>cut.w)discard;gl_FragColor=vec4(id,1.);}',uniforms:{id:{value:new T.Vector3()},cut:{value:new T.Vector4()}}});
    return new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:true});
  }
  gl.getExtension('WEBGL_lose_context')?.loseContext()
 }
 soft=true;canvas=document.createElement('canvas');
 const ctx=canvas.getContext('2d',{alpha:false}),proj=new Float32Array(65536*7);
 let W,H,img,pix,Z,F,sz=0;
 function paint(){
 const ratio=(auto||tween||pointers.size)?1:Math.min(2,Math.max(1.5,devicePixelRatio||1));
 W=Math.round(w*ratio);H=Math.round(h*ratio);
 if(sz!==W*H||canvas.width!==W){sz=W*H;canvas.width=W;canvas.height=H;img=ctx.createImageData(W,H);pix=img.data;Z=new Float32Array(sz);F=new Float32Array(sz);mapPix=new Uint16Array(sz)}
 mapW=W;mapH=H;pix.fill(255);Z.fill(-1e6);F.fill(-1e6);mapPix.fill(0);
 let mtx=cam.matrixWorldInverse.elements,scale=H/height;
 let aa=mtx[0],ab=mtx[4],ac=mtx[8],ad=mtx[12],ba=mtx[1],bb=mtx[5],bc=mtx[9],bd=mtx[13],ca=mtx[2],cb=mtx[6],cc=mtx[10],cd=mtx[14];
 let frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
 for(let pass=0;pass<2;pass++)for(let idx=0;idx<meshList.length;idx++){
 const m=meshList[idx];
 if(!m.visible||+m.material.transparent!==pass||!frustum.intersectsObject(m))continue;
 const g=m.geometry,u=m.material.uniforms,inx=g.index.array,arr=g.attributes.position.array,ns=g.attributes.normal.array,occ=g.attributes.occ.array,base=u.base.value,alpha=u.alpha.value,sp=u.shine.value,cut=u.cut.value,clipping=cut.w!==1||cut.x||cut.y||cut.z;
 let R=base.r*255,G=base.g*255,B=base.b*255;
 for(let i=0,j=0;i<arr.length;i+=3,j+=7){
 const x=arr[i],y=arr[i+1],z=arr[i+2];
 proj[j]=(aa*x+ab*y+ac*z+ad)*scale+W*.5;
 proj[j+1]=H*.5-(ba*x+bb*y+bc*z+bd)*scale;
 proj[j+2]=ca*x+cb*y+cc*z+cd;
 proj[j+6]=x*cut.x+y*cut.y+z*cut.z-cut.w;
 const nx=(aa*ns[i]+ab*ns[i+1]+ac*ns[i+2])/127,ny=(ba*ns[i]+bb*ns[i+1]+bc*ns[i+2])/127,nz=(ca*ns[i]+cb*ns[i+1]+cc*ns[i+2])/127;
 let l=.53+.51*Math.max(0,.43+.57*(-.45*nx+.64*ny+.62*nz))+.085*Math.max(0,nz)+.12*Math.max(0,.84*nx+.25*ny-.44*nz),ao=occ[i/3]/255;
 let spec=Math.max(0,-.25*nx+.35*ny+.90*nz);spec*=spec;spec*=spec;spec*=spec;spec*=spec;
 let gloss=sp*spec*255+26*(1-Math.abs(nz))**2;
 proj[j+3]=(R*l+gloss)*(1-ao*.40);proj[j+4]=(G*l+gloss*.91)*(1-ao*.49);proj[j+5]=(B*l+gloss*.84)*(1-ao*.51)
 }
 for(let k=0;k<inx.length;k+=3){
 let a=inx[k]*7,b=inx[k+1]*7,c=inx[k+2]*7;
 let x=proj[a],y=proj[a+1],bx=proj[b]-x,by=proj[b+1]-y,cx=proj[c]-x,cy=proj[c+1]-y,d=bx*cy-by*cx;
 if(d===0||d>=0&&!clipping)continue;
 if(clipping&&proj[a+6]>0&&proj[b+6]>0&&proj[c+6]>0)continue;
 let x0=Math.max(0,Math.ceil(x+Math.min(0,bx,cx))),y0=Math.max(0,Math.ceil(y+Math.min(0,by,cy))),x1=Math.min(W-1,Math.floor(x+Math.max(0,bx,cx))),y1=Math.min(H-1,Math.floor(y+Math.max(0,by,cy)));
 if(x0>x1||y0>y1)continue;
 const inv=1/d;
 for(let py=y0;py<=y1;py++)for(let px=x0;px<=x1;px++){
 let q=((px-x)*cy-(py-y)*cx)*inv,r=((py-y)*bx-(px-x)*by)*inv,f=1-q-r;
 if(q<0||r<0||f<0)continue;
 let ix=py*W+px,dep=proj[a+2]*f+proj[b+2]*q+proj[c+2]*r;
 if(dep<=Z[ix]||clipping&&proj[a+6]*f+proj[b+6]*q+proj[c+6]*r>0)continue;
 if(!pass){Z[ix]=dep;mapPix[ix]=idx+1}else{if(dep<F[ix])continue;F[ix]=dep;if(alpha>.28||m.userData.name===active&&(!mapPix[ix]||!active.endsWith('肺')))mapPix[ix]=idx+1}
 let off=ix*4;
 if(d>0){pix[off]=R*.66+64;pix[off+1]=G*.66+32;pix[off+2]=B*.66+24}
 else for(let l=0;l<3;l++)pix[off+l]=(proj[a+l+3]*f+proj[b+l+3]*q+proj[c+l+3]*r)*alpha+(1-alpha)*pix[off+l]
 }
 }
 }
 ctx.putImageData(img,0,0)
 }
 return {domElement:canvas,setPixelRatio(){},setSize(){},setClearColor(){},render:paint}
}
function idMap(){
 if(soft||!names)return;
 const W=Math.round(w*.64),H=Math.round(h*.64);
 if(!rt)rt=new T.WebGLRenderTarget(W,H);
 if(W!==mapW||H!==mapH){mapW=W;mapH=H;mapPix=new Uint16Array(W*H);rt.setSize(W,H)}
 const px=new Uint8Array(W*H*4);
 let skipped=[];
 for(let i=0;i<meshList.length;i++){
 const m=meshList[i];if(!m.visible)continue;
 if(m.material.transparent&&m.userData.name!==active){skipped.push(m);m.visible=false;continue}
 m.onBeforeRender=function(){let j=i+1;pickMat.uniforms.id.value.set((j&255)/255,(j>>8)/255,0);pickMat.uniforms.cut.value.copy(m.material.uniforms.cut.value);pickMat.uniformsNeedUpdate=true};
 }
 scene.overrideMaterial=pickMat;renderer.setClearColor(0);renderer.setRenderTarget(rt);renderer.render(scene,cam);
 renderer.readRenderTargetPixels(rt,0,0,W,H,px);renderer.setRenderTarget(null);renderer.setClearColor(0xffffff);scene.overrideMaterial=null;
 for(let m of meshList)m.onBeforeRender=T.Object3D.prototype.onBeforeRender;
 for(let m of skipped)m.visible=true;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){let a=4*((H-y-1)*W+x);mapPix[y*W+x]=px[a]+256*px[a+1]}
}
function locate(){
 let aims=[],cache={},best={};
 for(let m of meshList){
  if(!m.visible){aims.push(null);continue}
  const k=m.userData.name;
  let at=anchor[k]||m.userData.mid.toArray();
  if(ly.angle){
   const near={'胸管':[20,1420,-3],'右リンパ本幹':[-37,1422,14],'頸静脈':[-26,1440,10],'鎖骨下静脈':[49,1410,15],'腕頭静脈':[3,1398,20]};
   if(near[k])at=near[k];
  }
  if(['冠状動脈','心臓の静脈'].includes(k))at=k==='冠状動脈'?[6,1309,59]:[52,1275,71];
  if(!cache[k]){let [x,y]=point(...at);cache[k]={x:x*mapW/w,y:y*mapH/h,d:Infinity,key:k,bx:0,by:0}}
  aims.push(cache[k])
 }
 const step=mapW>1000?2:1;
 for(let y=0;y<mapH;y+=step)for(let x=0;x<mapW;x+=step){
  let idx=y*mapW+x,n=mapPix[idx];if(!n)continue;
  let a=aims[n-1];if(!a)continue;
  let dist=(x-a.x)**2+(y-a.y)**2;if(dist>=a.d)continue;
  let r=Math.ceil(5*mapW/w);
  let margin=(mapPix[idx+r]===n)+(mapPix[idx-r]===n)+(mapPix[idx-mapW*r]===n)+(mapPix[idx+mapW*r]===n);
  dist+=(4-margin)*r*r*4;
  if(dist<a.d){a.d=dist;a.bx=x;a.by=y}
 }
 for(let k in cache){let a=cache[k];if(a.d!==Infinity)best[k]=[a.bx*w/mapW,a.by*h/mapH]}
 return best
}

const T=THREE,V=(...p)=>new T.Vector3(...p),scene=new T.Scene(),cam=new T.OrthographicCamera(-500,500,500,-500,.1,7000),rc=new T.Raycaster(),boxEl=$('#model');
const defaults={bone:1,organ:1,vessel:1,muscle:0,nerve:0,lymph:0};
const views={upper:[0,1264,0,951,545],full:[0,850,0,1825,820],chest:[0,1290,2,441,510],head:[0,1574,0,329,250],belly:[0,1059,0,560,480]};
let enabled={...defaults},faded=new Set(),hidden=[],active='',solo=false,trans=false,slice=false,axis=2,pos=.48,auto=false,panning=false,pose='upper',focus=null,center=V(),height=951,az=0,el=0,w=0,h=0,renderer,ready=false,dirty=true,frame=0,openChest=true,backFrame=null,tween=null;
const meshList=[],tint=new T.Color();
const shaders={vertexShader:`
attribute float occ;
varying vec3 vn;varying vec3 world;varying float ao;
void main(){vn=normalMatrix*normal;ao=occ;world=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
fragmentShader:`varying vec3 vn;varying float ao;varying vec3 world;
uniform vec3 base;uniform float alpha;uniform float shine;uniform float kind;uniform vec4 cut;uniform float chosen;
float hash(vec3 pos){vec3 p=fract(pos*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
void main(){
if(dot(cut.xyz,world)>cut.w)discard;
vec3 n=normalize(vn);if(!gl_FrontFacing)n=-n;
vec3 key=normalize(vec3(-.52,.74,.72));
float k=max(0.,dot(n,key));float wrap=clamp(.43+.57*dot(n,key),0.,1.);
float rim=pow(1.-abs(n.z),2.2);
float hl=pow(max(0.,dot(n,normalize(key+vec3(0.,0.,1.)))),22.);
float bounce=clamp(dot(n,normalize(vec3(.75,.22,-.4))),0.,1.);
vec3 rgb=base*(.56+.48*wrap+.065*max(n.z,0.)+.12*bounce);
rgb+=vec3(.99,.9,.8)*hl*shine+vec3(.77,.89,.97)*rim*.12;
if(kind>0.5&&kind<1.5){rgb+=.012*sin(21.*world.x+2.*world.y+9.*world.z)+.022*(hash(floor(world*2.))-.5);}
if(kind>1.5){rgb+=.017*sin(4.*world.x+world.y*.67+2.5*world.z);}
rgb*=vec3(1.)-ao*vec3(.40,.49,.51);
rgb+=chosen*vec3(.015,.055,.04);
if(!gl_FrontFacing)rgb=base*.65+vec3(.25,.125,.095)+.025*sin(world.y*2.4+world.x*2.);
gl_FragColor=vec4(rgb,alpha*(.84+.16*rim)+min(alpha,.16)*step(.999,alpha));}`};
async function loadModel(){
 async function get(path){
  for(let attempt=0;attempt<2;attempt++){
   try{const response=await fetch('model/'+path+'?v=2',{cache:attempt?'reload':'default'});if(!response.ok)throw Error('HTTP '+response.status);return response}
   catch(err){if(attempt)throw err;await new Promise(resolve=>setTimeout(resolve,500))}
  }
 }
 const {packs}=await (await get('manifest.json')).json();
 let count=0;
 const buffers=await Promise.all(packs.map(async part=>{
  const b=await (await get(part.file)).arrayBuffer();
  if(b.byteLength!==part.bytes)throw Error('size: '+part.file);
  $('#loading').textContent='3D人体模型を準備しています　'+Math.round(++count/packs.length*100)+'%';
  return new Uint8Array(b);
 }));
 for(let i=0;i<packs.length;i++)decode(packs[i].meshes,buffers[i]);
}
function decode(manifest,data){
 let j=0;
 for(const [id,g,n,len,a,b,c] of manifest){
 const pv=new Uint8Array(n*8),nv=new Uint8Array(n*4),ix=new Uint8Array(len*2);
 MeshoptDecoder.decodeVertexBuffer(pv,n,8,data.subarray(j,j+=a));MeshoptDecoder.decodeVertexBuffer(nv,n,4,data.subarray(j,j+=b));MeshoptDecoder.decodeIndexBuffer(ix,len,2,data.subarray(j,j+=c));
 const p=new Int16Array(pv.buffer),ns=new Int8Array(nv.buffer),xyz=new Float32Array(3*n),norm=new Int8Array(3*n),oc=new Uint8Array(n);
 for(let i=0;i<n;i++){for(let k=0;k<3;k++){xyz[3*i+k]=p[i*4+k]/32+(k===1?850:0);norm[3*i+k]=ns[4*i+k]}oc[i]=p[4*i+3]}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(xyz,3));geo.setAttribute('normal',new T.BufferAttribute(norm,3,true));geo.setAttribute('occ',new T.BufferAttribute(oc,1,true));geo.setIndex(new T.BufferAttribute(new Uint16Array(ix.buffer),1));geo.computeBoundingBox();geo.computeBoundingSphere();
 let mid=geo.boundingBox.getCenter(V()),e=classify(id,g,mid);
 const mat=new T.ShaderMaterial({...shaders,uniforms:{base:{value:new T.Color('#'+e.c).convertLinearToSRGB()},alpha:{value:1},shine:{value:g==='bone'?.065:g==='cardio'?.21:.15},kind:{value:g==='muscle'?2:/lungs|liver|^heart|kidney/.test(id)?1:0},cut:{value:new T.Vector4(0,0,0,1)},chosen:{value:0}}});
 let m=new T.Mesh(geo,mat);m.userData={...e,mid,id};scene.add(m);meshList.push(m);byId[id]=m;
 let part=parts[e.name]??={...e,meshes:[],bounds:new T.Box3()};part.meshes.push(m);part.bounds.union(geo.boundingBox)
 }
}
function bounds(name){return parts[name].bounds}
function state(){return {center:center.clone(),height,az,el}}
function restoreState(s){center.copy(s.center);height=s.height;az=s.az;el=s.el}
function move(c,size,yaw=az,pitch=el,animate=true){
 let start=state();tween=null;center.copy(c);height=clamp(size,34,3100);az=yaw;el=pitch;
 if(animate&&ready&&!matchMedia('(prefers-reduced-motion: reduce)').matches){tween={a:start,b:state(),t:performance.now()};restoreState(start)}
 redraw()
}
function fit(name,smooth=true){
 pose=name;focus=null;let [x,y,z,v,hw]=views[name];
 move(V(x,y,z),Math.max(v,hw*h/w),0,0,smooth);
 $$('[data-view]').forEach(n=>press(n,n.dataset.view===pose))
}
function focusPart(reset=false){
 if(!active)return;
 const b=bounds(active),s=b.getSize(V()),target=b.getCenter(V());
 let pad=solo?1.26:1.77;
 let size=Math.max(s.y,Math.max(s.x,s.z)*h/w)*pad;
 if(!solo)size=Math.max(size,118);
 move(target,size,reset?0:az,reset?0:el);
}
function visible(m){return m.visible&&m.material.uniforms.alpha.value>.23}
function apply(){
 if(!ready)return;clearSections();const b=active&&bounds(active),key=['x','y','z'][axis],plane=active?b.min[key]+pos*(b.max[key]-b.min[key]):0;
 for(const m of meshList){
  let {name,layer,id}=m.userData,selected=name===active;
  const coronary=active==='心臓'&&['冠状動脈','心臓の静脈'].includes(name)&&enabled.vessel;
  m.visible=(solo?selected||coronary:!!enabled[layer])&&!hidden.includes(name);
  if(!selected&&hidden.includes('心臓')&&['冠状動脈','心臓の静脈'].includes(name))m.visible=false;
  if(!m.visible)continue;
  if(layer==='lymph'&&!selected&&!solo&&((m.userData.lyType==='nodes'&&!ly.nodes)||(m.userData.lyType==='ducts'&&!ly.ducts))){m.visible=false;continue}
  let a=1;
  if(faded.has(layer))a=.20;
  if(openChest&&enabled.organ&&['肋骨','胸骨','肋軟骨'].includes(name))a=.17;
  if(enabled.nerve&&['頭蓋の骨','頸椎','胸椎','腰椎'].includes(name))a=.15;
  if(active&&!selected&&!coronary&&!trans){
   if(slice)a=Math.min(a,.10);
   else if(focus===active)a=Math.min(a,layer==='muscle'||layer==='bone'?.063:.135);
  }
  if(enabled.lymph&&!solo&&!trans&&!faded.has('lymph')&&(!active||parts[active].layer==='lymph')){
   if(ly.dim&&layer!=='lymph')a=Math.min(a,layer==='bone'?.13:layer==='vessel'?.22:.09);
   if(ly.angle&&lyVeins.includes(name)&&!faded.has('vessel'))a=1;
   if(ly.angle&&layer==='lymph'&&m.userData.lyType==='ducts'&&!selected&&!lyMain.includes(name))a=.28;
   if(ly.angle&&layer==='lymph'&&m.userData.lyType==='other'&&!selected)a=.10;
   if(layer==='lymph'&&!selected&&(!active||!slice)&&!ly.angle){
    if(m.userData.lyType==='other')a=ly.dim?.45:a;
    else if(!active)a=1;
    else if(parts[active].lyType==='nodes'&&m.userData.lyType==='ducts')a=.54;
    else if(lyMain.includes(name)&&lyMain.includes(active))a=.47;
    else a=.24;
   }
  }
  if(selected||coronary)a=trans?.26:1;
  if(!solo&&!slice&&active==='心臓'&&!trans&&['大動脈','上大静脈','下大静脈','肺動脈','肺静脈'].includes(name))a=1;
  if(!solo&&active.endsWith('肺')&&(slice||trans)&&['気管支','気管','肺動脈','肺静脈'].includes(name))a=1;
  if(active.endsWith('肺')&&slice&&!solo&&selected)a=.37;
  if(!solo&&trans&&layer==='muscle'&&!selected)a=Math.min(a,.16);
  if(!solo&&active&&active!=='肋骨'&&active!=='胸骨'&&active!=='肋軟骨'&&['肋骨','胸骨','肋軟骨'].includes(name))a=Math.min(a,.12);
  if(name==='眼球'&&active!=='眼球'&&pose!=='head')m.visible=false;
  let mat=m.material,u=mat.uniforms;
  let side=slice&&(selected||coronary)?T.DoubleSide:T.FrontSide;
  if(mat.side!==side){mat.side=side;mat.needsUpdate=true}
  mat.transparent=a!==1;mat.depthWrite=a===1;mat.forceSinglePass=true;u.alpha.value=a;u.chosen.value=+selected;
  u.cut.value.set(0,0,0,1);
  if(slice&&(selected||coronary||active.endsWith('肺')&&['気管支','肺動脈','肺静脈'].includes(name))){u.cut.value.setComponent(axis,1);u.cut.value.w=plane}
  m.renderOrder=a===1?0:selected?4:a<.18?1:2;
 }
 makeSections();
 $('#loading').hidden=meshList.some(m=>m.visible);
 if(!$('#loading').hidden)$('#loading').textContent='表示する系統を選んでください。';
 redraw()
}
function redraw(){dirty=true;if(!frame)frame=requestAnimationFrame(render)}
let prev=0;
function render(ts){
 frame=0;if(!ready||mode!=='atlas')return;
 if(tween){let f=clamp((ts-tween.t)/375,0,1),k=f*f*(3-2*f),{a,b}=tween;center.lerpVectors(a.center,b.center,k);height=a.height*Math.pow(b.height/a.height,k);az=a.az+Math.atan2(Math.sin(b.az-a.az),Math.cos(b.az-a.az))*k;el=a.el+(b.el-a.el)*k;if(f===1)tween=null;dirty=true}
 if(live){elapsed+=clamp(ts-liveLast,0,190)*.001*speed3;liveLast=ts;deform(elapsed);dirty=true}
 if(auto&&!tween){az+=Math.min(110,ts-prev)*.00041;dirty=true}prev=ts;
 if(dirty){
  dirty=false;let ratio=w/h;
  Object.assign(cam,{left:-height*ratio/2,right:height*ratio/2,top:height/2,bottom:-height/2});
  cam.position.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(2900).add(center);
  cam.lookAt(center);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  renderer.render(scene,cam);idMap();label();
 }
 if(auto||tween||live)redraw()
}
function resize(){
 if(!renderer||mode!=='atlas')return;let W=boxEl.clientWidth,H=boxEl.clientHeight;if(!W||!H)return;
 let sizeChanged=w!==W||h!==H;w=W;h=H;renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.setSize(w,h,false);renderer.domElement.style.cssText='width:100%;height:100%;display:block;touch-action:none';
 if(ready&&pose&&!focus&&!active&&!auto&&sizeChanged){if(ly.angle)move(V(0,1414,12),Math.max(101,164*h/w),az,el,false);else fit(pose,false)}else redraw()
}
function point(x,y,z){let p=V(x,y,z).project(cam);return [(.5+p.x*.5)*w,(.5-p.y*.5)*h]}
const labelGroups={
 upper:'気管 右肺 心臓 左肺 肝臓 胃 大腸 小腸 頭蓋の骨 鎖骨 大脳 上腕骨 横隔膜 大動脈 肋骨',
 chest:'心臓 右肺 左肺 気管 大動脈 上大静脈 肺動脈 横隔膜 肝臓 肋骨 胸骨',
 head:'大脳 小脳 脳幹 頭蓋の骨 下顎骨 眼球 頸椎 甲状腺 気管 脊髄と神経根',
 belly:'肝臓 胃 大腸 小腸 横隔膜 右腎臓 左腎臓 すい臓 胆のう 膀胱 脾臓',
 full:'心臓 大脳 頭蓋の骨 右肺 肝臓 小腸 寛骨 大腿骨 脛骨 膝蓋骨 上腕骨 橈骨'
};
const anchor={'胸管':[-4,1258,-34],'右リンパ本幹':[-35,1418,17],'右頸部リンパ節':[-34,1460,14],'右腋窩リンパ節':[-141,1340,0],'左腋窩リンパ節':[141,1340,0],'右鼠径リンパ節':[-50,856,47],'左鼠径リンパ節':[50,856,47],'頸静脈':[-30,1440,10],'鎖骨下静脈':[63,1411,12],'腕頭静脈':[5,1390,23],'気管':[0,1422,10],'右肺':[-83,1342,68],'左肺':[85,1347,57],'心臓':[31,1282,69],'胃':[40,1129,69],'肝臓':[-62,1160,72],'小腸':[19,987,78],'大腸':[-92,1002,54],'頭蓋の骨':[-43,1650,38],'横隔膜':[-83,1226,85],'大動脈':[20,1388,14],'上大静脈':[-19,1366,24],'肺動脈':[24,1343,45],'肋骨':[121,1280,73],'大脳':[41,1650,42],'脊髄と神経根':[0,1450,-45],'寛骨':[116,914,-21],'上腕骨':[-171,1250,-17],'鎖骨':[86,1402,12],'大腿骨':[97,675,-9],'脛骨':[-79,251,12],'膝蓋骨':[81,474,27],'橈骨':[250,966,24],'左腎臓':[66,1111,-28],'右腎臓':[-63,1098,-16]};
const labelDiv=$('#labels');
function label(){
 let turn=Math.round(az*180/Math.PI),sg=Math.cos(az),side=sg>=0?1:-1;
 $('#direction').textContent=(Math.abs(el)>1.2?el>0?'上から':'下から':Math.abs(sg)>.90?sg>0?'正面':'背面':Math.sin(az)>0?'左側面':'右側面')+'　'+Math.abs(Math.round(Math.atan2(Math.sin(az),Math.cos(az))*180/Math.PI))+'°';
 if(!names){labelDiv.innerHTML='';return}
 let anchors=locate();let tags=[],lists=[[],[]],cap=w<520?3:5;
 let seq=active?[active,...(active==='心臓'?['冠状動脈','心臓の静脈','大動脈','肺動脈','上大静脈']:active.endsWith('肺')?['気管支','心臓','横隔膜']:[])]:[];
 if(!solo&&!active){
 if(enabled.lymph&&!faded.has("lymph"))seq.push(...lyTags());
 if(enabled.muscle&&!faded.has('muscle'))seq.push(...'三角筋 大胸筋 腹直筋 上腕二頭筋 大腿直筋 腓腹筋 僧帽筋 大殿筋'.split(' '));
 if(enabled.nerve)seq.push(...'大脳 脊髄と神経根 正中神経 坐骨神経 小脳'.split(' '));
 if(sg<-.2)seq.push(...'右腎臓 左腎臓 肩甲骨 胸椎 腰椎 脾臓'.split(' '));
 seq.push(...labelGroups[pose||'upper'].split(' '),...'大動脈 肺動脈 下大静脈 頸動脈 大腿動脈 大伏在静脈 鎖骨 脳幹 上腕骨 大腿骨 寛骨 肩甲骨 脛骨'.split(' '));
 }
 for(let key of new Set(seq)){
  let p=parts[key];if(!p||!p.meshes.some(visible)&&key!==active)continue;
  if(!active&&enabled.lymph&&ly.angle&&!lyTags().includes(key))continue;
  if(key!==active&&!(enabled.lymph&&ly.dim)&&enabled.muscle&&!faded.has('muscle')&&!active&&p.layer!=='muscle'&&key!=='頭蓋の骨')continue;
  if(!active&&key==='横隔膜'&&!hidden.some(n=>n.endsWith('肺'))&&pose!=='chest')continue;
  if(!active&&['すい臓','胆のう','右腎臓','左腎臓'].includes(key)&&sg>.25&&!hidden.length)continue;
  let m=p.meshes[0],at=anchor[key]||m.userData.mid.toArray();if(key===active&&(!anchor[key]||p.meshes.length>2||solo))at=bounds(key).getCenter(V()).toArray();
  if(!anchors[key])continue;let [x,y]=anchors[key];if(x<10||x>w-10||y<24||y>h-18)continue;
  let dir=x<w*.50?0:1;if(Math.abs(x-w*.5)<8)dir=lists[0].length<lists[1].length?0:1;
  if(lists[dir].length>=cap)continue;
  let bw=(w<510?12:15)*key.length+22;
  if(Math.abs(x-w/2)>w/2-bw-12&&active!==key)continue;
  lists[dir].push({key,x,y,bw});
 }
 let lines='',buttons='',gap=w<500?41:49;
 lists.forEach((group,d)=>{
 group.sort((a,b)=>a.y-b.y);let min=d?23:56;
 group.forEach(v=>{v.ly=Math.max(v.y,min);min=v.ly+gap});let max=h-(d?28:40);
 for(let i=group.length-1;i>=0;i--){let v=group[i];v.ly=Math.min(v.ly,max);max=v.ly-gap}
 group.forEach(({key,x,y,bw,ly})=>{
 let s=d?1:-1,reach=Math.min(w*.40,Math.max(h*.39,Math.abs(x-w*.5)+w*.10));
 let lx=d?Math.min(w-bw-9,Math.max(w*.5+reach,x+23)):Math.max(bw+9,Math.min(w*.5-reach,x-23));
 if(!d&&ly>h-167&&lx<bw+59){if(x<bw+70)return;lx=bw+57}
 if(s*(lx-x)<10)return;
 lines+='<path d="M'+x+' '+y+' L'+(x+s*Math.min(30,Math.abs(lx-x)*.48))+' '+ly+' H'+lx+'" fill="none" stroke="#56766f" stroke-width="1.15"/><circle cx="'+x+'" cy="'+y+'" r="3.4" fill="#176750" stroke="white" stroke-width="1.4"/>';
 buttons+='<button data-part="'+key+'" class="'+(key===active?'hot':'')+'" style="'+(d?'left:'+lx:'right:'+(w-lx))+'px;top:'+ly+'px">'+key+'</button>'
 })
 });labelDiv.innerHTML='<svg>'+lines+'</svg>'+buttons;
}
let pointers=new Map(),drag=null;
function stopAuto(){auto=false;press($('#auto'),false)}
function pan(dx,dy){let r=height/h;center.addScaledVector(V().setFromMatrixColumn(cam.matrixWorld,0),-dx*r).addScaledVector(V().setFromMatrixColumn(cam.matrixWorld,1),dy*r)}
function zoom(f,x=w/2,y=h/2){tween=null;let old=height;height=clamp(old*f,34,3100);pan((x-w/2)*(height-old)/height,(y-h/2)*(height-old)/height);redraw()}
function pointer(){
 const c=renderer.domElement;let multi=()=>{let [a,b]=[...pointers.values()];return b?[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])]:null};
 c.oncontextmenu=e=>e.preventDefault();
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);stopAuto();tween=null;pointers.set(e.pointerId,[e.clientX,e.clientY]);drag={x:e.clientX,y:e.clientY,moved:pointers.size>1,pan:panning||e.button!==0||e.shiftKey}};
 c.onpointermove=e=>{if(!drag||!pointers.has(e.pointerId))return;let last=pointers.get(e.pointerId),prev=multi(),dx=e.clientX-last[0],dy=e.clientY-last[1];pointers.set(e.pointerId,[e.clientX,e.clientY]);
 if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>4)drag.moved=true;
 if(prev){let now=multi();pan(now[0]-prev[0],now[1]-prev[1]);let b=c.getBoundingClientRect();zoom(Math.max(1,prev[2])/Math.max(1,now[2]),now[0]-b.x,now[1]-b.y)}
 else if(drag.pan)pan(dx,dy);else{az-=dx*.009;el=clamp(el+dy*.008,-1.54,1.54)}
 redraw()};
 c.onpointerup=e=>{pointers.delete(e.pointerId);if(!drag||drag.moved||pointers.size||e.button!==0)return;
 const v=c.getBoundingClientRect();rc.setFromCamera({x:(e.clientX-v.left)/w*2-1,y:1-(e.clientY-v.top)/h*2},cam);
 let pts=rc.intersectObjects(meshList.filter(m=>m.visible),false).filter(pt=>{let v=pt.object.material.uniforms.cut.value,p=pt.point;return v.x*p.x+v.y*p.y+v.z*p.z<=v.w});
 let hit=pts.find(z=>visible(z.object)&&z.object.material.uniforms.alpha.value>.3)||pts[0];if(hit)choose(hit.object.userData.name);else if(active)unselect()
 };
 c.onpointercancel=e=>{pointers.delete(e.pointerId);drag=null};
 c.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY,-220,220)*.00165),e.offsetX,e.offsetY)},{passive:false});
}
function controls(){
 lyControl();
 $('#layers').innerHTML=Object.entries(layers).map(([k,[ja,ico]])=>'<div class="layerline"><button class="layer" data-layer="'+k+'" aria-pressed="'+!!enabled[k]+'">'+icon(ico)+ja+'<span class="toggle"></span></button><button class="ghost" data-fade="'+k+'" aria-label="'+ja+'を半透明にする" aria-pressed="'+faded.has(k)+'" '+(!enabled[k]?'disabled':'')+'>'+icon('ghost')+'半透明</button></div>').join('');
 $('#choice').value=active;
 $('#restore').disabled=hidden.length===0;$('#restore').textContent='取り外しを戻す（'+hidden.length+'）';
 $('#info').hidden=!active;
 if(!active){$('#info').innerHTML='';return}
 let part=parts[active],ani=part.ani,story=catalog[active]?.[1]||({bone:'周囲の骨や筋肉との位置関係を、向きを変えて観察できます。',muscle:'骨格を重ねて、筋肉が骨のどの位置を通るか観察できます。',vessel:'血管をたどり、心臓と各器官のつながりを見てみよう。',nerve:'神経が通る位置を、周囲の骨や筋肉と重ねて観察できます。',organ:'取り外したり半透明にしたりして、周囲の器官との位置関係を観察できます。'})[part.layer];
 $('#info').innerHTML='<div class="row split"><h3>'+active+'</h3><button class="link" id="unselect">'+icon('x')+'選択を解除</button></div><p>'+story+'</p><div class="btns"><button id="solo" aria-pressed="'+solo+'">'+icon('solo')+'単独表示</button><button id="trans" aria-pressed="'+trans+'">'+icon('ghost')+'半透明</button><button id="cut" aria-pressed="'+slice+'">'+icon('cut')+'断面</button></div>'+
 (slice?'<div class="row slide"><select id="axis" aria-label="断面の向き"><option value="2">前額断</option><option value="0">矢状断</option><option value="1">横断</option></select><input type="range" id="plane" aria-label="断面の位置" min="2" max="98" value="'+(pos*100)+'"></div><small>切断位置を動かして、内部を観察できます。</small>':'')+
 '<div class="btns"><button id="remove">'+icon('hide')+'取り外す</button>'+(ani?'<button class="primary" id="learn">働きを見る'+icon('arr')+'</button>':'')+'</div>';
 on('#unselect',unselect);on('#solo',()=>{solo=!solo;focusPart();apply();controls()});
 on('#trans',()=>{trans=!trans;if(trans)slice=false;apply();controls()});
 on('#cut',()=>{slice=!slice;if(slice){freeze();trans=false;axis=2;pos=.5;stopAuto();focusPart(true)}apply();controls()});
 if(slice){$('#axis').value=axis;$('#axis').onchange=e=>{axis=+e.target.value;stopAuto();move(center.clone(),height,axis===0?Math.PI/2:0,axis===1?1.565:0);apply()};$('#plane').oninput=e=>{pos=+e.target.value/100;apply()}}
 on('#remove',()=>{hidden.push(active);unselect()});if(ani)on('#learn',()=>{const isNode=parts[active].lyType==='nodes';const isMain=lyMain.includes(active);go(ani);if(isNode)seek(9,false);if(isMain)seek(15,false);bringIntoView()})
}
function unselect(){
 active='';trans=false;slice=false;solo=false;focus=null;
 if(backFrame){let s=backFrame;backFrame=null;move(s.center,s.height,s.az,s.el)}
 controls();apply()
}
function choose(key,initial=false){
 if(!ready||!parts[key])return;if(expanded)expand();stopAuto();if(live&&!['心臓','右肺','左肺','横隔膜','気管支','冠状動脈','心臓の静脈','肺動脈','肺静脈'].includes(key))freeze();
 if(!active)backFrame=state();if(key!==active){solo=false;trans=false;slice=false}
 if(parts[key].layer==='lymph'){if(parts[key].lyType==='nodes'){ly.nodes=true;ly.angle=false}if(parts[key].lyType==='ducts')ly.ducts=true;}
 active=key;focus=key;enabled[parts[key].layer]=1;hidden=hidden.filter(x=>x!==key);
 if(key==='大脳'||key==='小脳')enabled.nerve=1;
 controls();focusPart(initial);apply();$('#sidebar').scrollTop=0;bringIntoView()
}
function bringIntoView(){if(matchMedia('(max-width:850px)').matches&&($('#app').getBoundingClientRect().bottom>window.innerHeight||$('#app').getBoundingClientRect().top<0))window.scrollTo({top:$('#app').getBoundingClientRect().top+window.scrollY,behavior:'instant'})}
function reset(v='upper',smooth=true){
 freeze();ly={dim:true,nodes:true,ducts:true,angle:false};enabled={...defaults};openChest=true;faded.clear();hidden=[];backFrame=null;stopAuto();panning=false;press($('#pan'),false);
 active=focus='';solo=trans=slice=false;controls();fit(v,smooth);apply()
}
function createPanel(){
 bindLy();
 let keys=[...new Set([...Object.keys(catalog),...Object.keys(parts)])].filter(x=>parts[x]);
 $('#choice').innerHTML='<option value="">一覧から選択</option>'+Object.entries(layers).map(([k,[name]])=>'<optgroup label="'+name+'">'+keys.filter(x=>parts[x].layer===k).map(x=>'<option>'+x+'</option>').join('')+'</optgroup>').join('');
 $('#count').textContent=keys.length+'項目';
 $('#quick').innerHTML=['心臓','右肺','肝臓','左腎臓'].map(x=>'<button data-part="'+x+'">'+x+icon('right')+'</button>').join('');
 $('#choice').onchange=e=>e.target.value?choose(e.target.value):unselect();
 document.addEventListener('click',e=>{
 let b=e.target.closest('[data-part],[data-layer],[data-fade],[data-view]');if(!b||!ready)return;
 let {part,layer,fade,view}=b.dataset;
 if(part)choose(part);
 if(layer||fade){
 if(solo){solo=false;focus=null}
 if(layer){enabled[layer]=+!enabled[layer];if(layer==='organ'&&!enabled.organ)freeze();if(layer==='bone')openChest=false;if(layer==='lymph'){ly={dim:true,nodes:true,ducts:true,angle:false};if(enabled.lymph){if(active)unselect();if(live)freeze();faded.delete('lymph');bringIntoView()}}if(active&&parts[active].layer===layer&&!enabled[layer])unselect()}
 if(fade){faded.has(fade)?faded.delete(fade):faded.add(fade);if(fade==='bone')openChest=false;if(active&&parts[active].layer===fade)trans=faded.has(fade)}
 controls();apply()
 }
 if(view){if(ly.angle)ly.nodes=true;ly.angle=false;if(!['chest','upper','full'].includes(view))freeze();stopAuto();backFrame=null;unselect();fit(view);apply()}
 });
 on('#restore',()=>{if(hidden.length)hidden.pop();controls();apply()});
 on('#clear',()=>reset());on('#home',()=>reset());on('#zin',()=>zoom(.77));on('#zout',()=>zoom(1.3));on('#pan',()=>{panning=!panning;press($('#pan'),panning)});
 on('#front',()=>{stopAuto();move(center.clone(),height,0,0)});on('#back',()=>{stopAuto();move(center.clone(),height,Math.PI,0)});
 on('#auto',()=>{auto=!auto;press($('#auto'),auto);prev=performance.now();redraw()});
}
async function init(){
 try{
 await MeshoptDecoder.ready;
 renderer=makeRenderer();
 renderer.setClearColor(0xffffff);boxEl.prepend(renderer.domElement);resize();await loadModel();createPanel();pointer();
 ready=true;prepareMotion();
 if(mode==='atlas')reset('upper',false);else{height=951;center.set(0,1264,0);controls();apply()}
 $('#loading').hidden=true;new ResizeObserver(resize).observe($('#stage'));
 }catch(err){console.error(err);$('#loading').innerHTML='<div>3D模型を読み込めませんでした。通信状態を確認し、<br>ページを再読み込みしてください。<br>上部から器官別アニメーションを選べます。</div>'}
}

// Build the exposed cross-section directly from each mesh. The even-odd fill leaves cavities open.
let capCount=0;
function clearSections(){
 while(capCount>0){let m=meshList.pop();scene.remove(m);m.geometry.dispose();m.material.dispose();capCount--}
}
function makeSections(){
 clearSections();if(!slice||!active)return;
 let b=bounds(active),key=['x','y','z'][axis],level=b.min[key]+pos*(b.max[key]-b.min[key]);
 if(parts[active].lyType!=='nodes'&&!['胸腺','左扁桃','右扁桃','心臓','右肺','左肺','肝臓','すい臓','脾臓','右腎臓','左腎臓','副腎','大脳','小脳','脳幹','間脳','甲状腺','上腕骨','大腿骨','脛骨','橈骨','尺骨','上腕二頭筋','上腕三頭筋','大胸筋','三角筋','肋骨','鎖骨','胸骨','腹直筋','横隔膜'].includes(active))return;
 for(let model of parts[active].meshes){
 if(!model.visible||model.userData.id==='heart-valves')continue;
 let geom=model.geometry,pts=geom.attributes.position.array,I=geom.index.array;
 const s=(axis+1)%3,t=(axis+2)%3;
 let segs=[],edges=new Set(), ends=new Map();
 const endpoint=(u,v)=>{let code=Math.round(u*10000)+','+Math.round(v*10000);if(ends.has(code))ends.delete(code);else ends.set(code,[u,v])};
 const join=(u,v,r,q)=>{if(Math.abs(v-q)<.00001)return;segs.push([Math.min(v,q),Math.max(v,q),u,v,(r-u)/(q-v)]);edges.add(v);edges.add(q)};
 for(let i=0;i<I.length;i+=3){
  let a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,x=pts[a+axis]>level,y=pts[b+axis]>level,z=pts[c+axis]>level;
  if(x===y&&y===z)continue;
  if(x===y)[a,c]=[c,a];else if(x===z)[a,b]=[b,a];
  let f=(level-pts[a+axis])/(pts[b+axis]-pts[a+axis]),g=(level-pts[a+axis])/(pts[c+axis]-pts[a+axis]);
  let u=pts[a+s]*(1-f)+pts[b+s]*f,v=pts[a+t]*(1-f)+pts[b+t]*f,
      r=pts[a+s]*(1-g)+pts[c+s]*g,q=pts[a+t]*(1-g)+pts[c+t]*g;
  endpoint(u,v);endpoint(r,q);join(u,v,r,q)
 }
 const open=Array.from(ends.values());
 while(open.length>1&&open.length<=180){
  let nearest=Infinity,a=-1,b=-1;
  for(let i=0;i<open.length;i++)for(let j=i+1;j<open.length;j++){
   let d=(open[i][0]-open[j][0])**2+(open[i][1]-open[j][1])**2;
   if(d<nearest){a=i;b=j;nearest=d}
  }
  if(a<0||nearest>225)break;
  join(...open[a],...open[b]);open.splice(b,1);open.splice(a,1)
 }
 if(segs.length<3)continue;
 let e=Array.from(edges).sort((a,b)=>a-b),V=[],N=[],F=[],occ=[];
 const emit=(x,y)=>{let v=[0,0,0],nv=[0,0,0];v[s]=x;v[t]=y;v[axis]=level+.002;nv[axis]=127;V.push(...v);N.push(...nv);occ.push(26)};
 segs.sort((a,b)=>a[0]-b[0]);
 let pool=[],p=0;
 for(let i=0;i<e.length-1;i++){
  let lo=e[i],hi=e[i+1],m=(lo+hi)/2;if(hi-lo<.0001)continue;
  while(p<segs.length&&segs[p][0]<m)pool.push(segs[p++]);
  pool=pool.filter(a=>a[1]>m);
  if(pool.length%2)continue;
  let x=(a,v)=>a[2]+(v-a[3])*a[4];pool.sort((a,b)=>x(a,m)-x(b,m));
  for(let j=0;j<pool.length;j+=2){
   let l=pool[j],r=pool[j+1],o=V.length/3;
   emit(x(l,lo),lo);emit(x(r,lo),lo);emit(x(r,hi),hi);emit(x(l,hi),hi);
   F.push(o,o+1,o+2,o,o+2,o+3)
  }
  if(occ.length>63000)break
 }
 if(!F.length||occ.length>63000)continue;
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(V,3));geo.setAttribute('normal',new T.Int8BufferAttribute(N,3,true));geo.setAttribute('occ',new T.Uint8BufferAttribute(occ,1,true));geo.setIndex(F);geo.computeBoundingSphere();
 let mat=model.material.clone();mat.side=T.FrontSide;mat.uniforms.cut.value.set(0,0,0,1);mat.uniforms.base.value.lerp(new T.Color(1,.78,.62),.28);mat.uniforms.shine.value=.03;mat.uniforms.kind.value=0;
 let mesh=new T.Mesh(geo,mat);mesh.userData={...model.userData,cap:true};meshList.push(mesh);scene.add(mesh);capCount++
 }
}

let live=false,elapsed=0,speed3=1,liveLast=0,animated=[];
function prepareMotion(){
 for(const mesh of meshList){
 const key=mesh.userData.name;
 const kind=['心臓','冠状動脈','心臓の静脈'].includes(key)?1:['右肺','左肺','肺動脈','肺静脈','気管支'].includes(key)?2:key==='横隔膜'?3:['肝臓','胆のう','胃','脾臓','すい臓','十二指腸','食道'].includes(key)?4:0;
 if(!kind)continue;
 const att=mesh.geometry.attributes.position,base=att.array.slice(),vent=new Float32Array(base.length),contract=new Float32Array(base.length);
 for(let i=0;i<base.length;i+=3){
  let x=base[i],y=base[i+1],z=base[i+2],cap=(v)=>clamp(v,0,1);
  if(kind===1){
   const weight=cap((1335-y)/68)*.87+.13;
   contract[i]=-(x-22)*.085*weight;contract[i+1]=(1321-y)*.082*weight;contract[i+2]=-(z-19)*.12*weight;
   vent[i+1]=-2*weight
  }else if(kind===2){
   let f=cap((1430-y)/210);
   vent[i]=x*.013*f;vent[i+1]=-8*f;vent[i+2]=z*.025*f;
  }else if(kind===3)vent[i+1]=-8.7*cap((y-1090)/120);
  else vent[i+1]=-8*cap((y-1080)/130)*cap((1300-y)/50);
 }
 att.setUsage(T.DynamicDrawUsage);animated.push({att,base,vent,contract,kind})
 }
}
function deform(t){
 let phase=t%5,inhale=.5-.5*Math.cos(Math.PI*(phase<2.1?phase/2.1:(5-phase)/2.9)),beat=t%1.2/1.2;
 let s=clamp((beat-.14)/.25,0,1)-clamp((beat-.45)/.5,0,1);s=s*s*(3-2*s);
 for(let {att,base,vent,contract,kind} of animated){
 const p=att.array;for(let i=0;i<p.length;i++)p[i]=base[i]+vent[i]*inhale+(kind===1?s*contract[i]:0);
 att.needsUpdate=true
 }
}
function syncLive(){
 $('#live').innerHTML=icon(live?'pause':'play')+(live?'一時停止':elapsed?'動きを再開':'拍動と呼吸');
 press($('#live'),live);$('#live').disabled=!ready;
}
function freeze(resetTime=true){live=false;if(resetTime&&elapsed){elapsed=0;deform(0)}syncLive();redraw()}
on('#live',()=>{
 if(live){freeze(false);return}
 if(slice){slice=false;controls();apply()}
 if(!active||!['心臓','左肺','右肺','横隔膜','気管支','冠状動脈','心臓の静脈','肺動脈','肺静脈'].includes(active)){
  if(active){backFrame=null;unselect()}
  enabled.organ=1;if(enabled.muscle)faded.add('muscle');openChest=true;
  if(!elapsed)fit('chest');controls();apply()
 }
 live=true;liveLast=performance.now();syncLive();redraw();bringIntoView()
});
$('#speed3').onchange=e=>speed3=+e.target.value;

const topics={
 lymph:{title:'リンパの流れとリンパ節',target:'胸管',back:'リンパ系を3Dで見る',duration:20,steps:[[0,'組織液の回収'],[4.5,'弁とリンパの流れ'],[9,'リンパ節の断面'],[15,'静脈への合流']],hint:'緑の点はリンパの流れを示す目印です。リンパ節に入る管と出る管の数を比べよう。'},
 cycle:{title:'肺循環と体循環',target:'心臓',back:'血管を3Dでたどる',duration:19.2,steps:['右心室の収縮','肺動脈','肺の毛細血管','肺静脈・左心房','左心室の収縮','大動脈','組織の毛細血管','大静脈・右心房'].map((v,i)=>[i*2.4,v]),hint:'黄色い輪が追跡中の赤血球です。動脈は心臓から出る血管、静脈は心臓に戻る血管です。'},
 heart:{title:'心臓の構造と拍動',target:'心臓',duration:2.4,steps:[[0,'心房が収縮'],[.30,'心室が収縮し始める'],[.432,'心室から血液が出る'],[1.248,'心室が緩み始める'],[1.416,'心室に血液が入る']],hint:'右心室と左心室は同時に収縮します。４つの弁が開く時期と閉じる時期を比べよう。'},
 lungs:{title:'肺の換気とガス交換',target:'右肺',duration:5,steps:[[0,'吸気　横隔膜が下がる'],[2.1,'呼気　横隔膜が上がる']],hint:'息を吐く間も血液は流れています。肺胞の壁を挟んで、酸素と二酸化炭素がどちらへ移るかを追おう。'},
 digest:{title:'消化と吸収',target:'胃',duration:12,steps:[[0,'食道から胃へ'],[2.8,'十二指腸'],[4.7,'小腸での吸収'],[9,'大腸での吸収']],hint:'肝臓やすい臓は消化に関わります。食べ物が通る管とは、どこでつながっているでしょう。'},
 kidney:{title:'腎臓と尿の形成',target:'左腎臓',duration:12,steps:[[0,'糸球体でろ過'],[3,'近位尿細管'],[6,'ヘンレ係蹄'],[9,'集合管']],hint:'赤血球・水・グルコースの３つに注目して、ろ過される物質と、血液に戻る物質を比べよう。'},
 nerve:{title:'脳・脊髄と末梢神経',target:'大脳',duration:12,steps:[[0,'指先から脳へ'],[4,'脳で情報を処理'],[7,'脳から筋肉へ']],hint:'感覚の情報と運動の指令では、脊髄を通る向きがどう変わるでしょう。'},
 joint:{title:'肘関節と筋肉の働き',target:'上腕二頭筋',duration:12,steps:[[0,'肘を曲げる'],[6,'肘を伸ばす']],hint:'肘の角度に注目し、上腕二頭筋と上腕三頭筋の長さがどう変わるかを比べよう。'}
};
let tt=0,playing=false,rate=1,lastTick=0,job=0,tracking=true,current=-1;
const plate=$('#plate'),animPanel=$('#animPanel'),slider=$('#time'),clock=$('#stamp');
const atlasNote='成人の解剖モデルを教材用に簡略化しています。左右は本人から見た向きです。';
const ox='赤は酸素の多い血液、青は少ない血液を示す模式表現です。実際の血液はどちらも赤色です。';
function drawPanel(){
 if(mode==='atlas')return;
 const meta=topics[mode],result=atlasPanels[mode].draw(tt,names,tracking);
 let ix=meta.steps.filter(([start])=>start<=tt+1e-6).length-1;
 if(current!==ix){current=ix;$$('.steps button').forEach((b,i)=>press(b,i===ix))}
 if($('#phase').textContent!==result.phase)$('#phase').textContent=result.phase;
 if($('#detail').textContent!==result.detail)$('#detail').textContent=result.detail;
 slider.value=Math.round(tt/meta.duration*1000);slider.setAttribute('aria-valuetext',tt.toFixed(1)+'秒');clock.value=tt.toFixed(1)+' / '+meta.duration+'秒';
}
function run(now){job=0;if(!playing||mode==='atlas')return;const t=topics[mode];tt=(tt+clamp(now-lastTick,0,120)*.001*rate)%t.duration;lastTick=now;drawPanel();job=requestAnimationFrame(run)}
function play(b){
 playing=b;cancelAnimationFrame(job);job=0;$('#play').innerHTML=icon(b?'pause':'play');$('#play').setAttribute('aria-label',b?'一時停止':'再生');$('#play').title=b?'一時停止':'再生';
 if(b){lastTick=performance.now();job=requestAnimationFrame(run)}
}
function seek(t,stop=true){if(stop)play(false);tt=t;drawPanel()}
function go(next){
 menu(false);if(next===mode)return;
 if(expanded)expand();
 stopAuto();freeze(false);play(false);mode=next;let is3=mode==='atlas',meta=topics[mode];
 $('#app').classList.toggle('anim',!is3);$('#app').classList.toggle('circulation',mode==='cycle');
 for(const id of ['model','views','modelFooter','modelPanel'])$('#'+id).hidden=!is3;
 for(const id of ['plate','player','sceneTitle','animPanel'])$('#'+id).hidden=is3;
 $$('[data-mode]').forEach(b=>press(b,b.dataset.mode===mode));
 let alt=!['atlas','cycle','heart','lungs'].includes(mode);press($('#more'),alt);
 $('#more span').textContent=alt?$('[data-mode="'+mode+'"]').textContent:'その他の器官';
 $('#sidebar').scrollTop=0;
 if(is3){
  plate.replaceChildren();animPanel.replaceChildren();lyControl();resize();redraw();return
 }
 const isCycle=mode==='cycle',cardiac=['cycle','heart','lungs'].includes(mode);
 $('#sceneTitle').innerHTML=meta.title+' <small>模式図</small>';
 let keys=cardiac?'<div class="leg"><span><i style="background:#d8424b"></i>酸素が多い血液</span><span><i style="background:#3477bb"></i>酸素が少ない血液</span></div>':'';
 animPanel.innerHTML='<section><div class="row split"><div class="key">'+(isCycle?'赤血球の現在地':'観察中の動き')+'</div>'+(isCycle?'<button id="tracking" class="switch" aria-pressed="'+tracking+'">追跡<span class="toggle"></span></button>':'')+'</div><h2 id="phase"></h2><p id="detail"></p>'+keys+'</section><section><div class="row split"><h2>'+(isCycle?'循環の経路':'場面を選ぶ')+'</h2><small>選択すると一時停止</small></div><div class="steps">'+meta.steps.map(([t,v],i)=>'<button data-index="'+i+'"><b>'+String(i+1).padStart(2,'0')+'</b>'+v+'</button>').join('')+'</div></section><section><p id="hint">'+meta.hint+'</p><button id="jump" class="wide primary">'+(meta.back||meta.target+'を3Dで見る')+icon('arr')+'</button></section>';
 if(isCycle){on('#tracking',()=>{tracking=!tracking;press($('#tracking'),tracking);$('#hint').textContent=tracking?meta.hint:'動脈は心臓から出る血管、静脈は心臓に戻る血管です。追跡をオンにして、赤血球の通り道を確かめよう。';$('.key').textContent=tracking?'赤血球の現在地':'循環の経路';drawPanel()});if(!tracking){$('.key').textContent='循環の経路';$('#hint').textContent='追跡をオンにして、赤血球の通り道を確かめよう。'}}
 on('#jump',async()=>{
  const nearAngle=tt>=15; go('atlas');
  if(!ready){await modelLoaded;if(!ready||mode!=='atlas')return}
  if(meta===topics.lymph){goLymph(nearAngle);return}
  if(isCycle){reset('full',false);enabled.nerve=0;enabled.muscle=0;enabled.organ=1;enabled.bone=1;faded.add('bone');faded.add('organ');openChest=false;hidden=[];controls();apply();bringIntoView();return}
  reset(modeView(meta.target),false);choose(meta.target,true)
 });
 $$('.steps button').forEach((b,i)=>{b.onclick=()=>{
  let from=meta.steps[i][0],to=meta.steps[i+1]?.[0]||meta.duration;
  if(mode==='heart'&&$('#hb-switch')?.getAttribute('aria-label')?.includes('戻'))$('#hb-switch').dispatchEvent(new MouseEvent('click',{bubbles:true}));
  seek(from+(to-from)*.48)
 }});
 $('#note').textContent=mode==='lymph'?'リンパの流れを緑で示した模式図です。静脈への合流のしかたには個人差があります。':cardiac?ox:'各部の大きさ・距離や現象の速さを変えた模式図です。';
 tt=0;current=-1;plate.replaceChildren();atlasPanels[mode].mount(plate);drawPanel();play(true);
}
function modeView(key){return key==='大脳'?'head':['胃','左腎臓'].includes(key)?'belly':key==='上腕二頭筋'?'upper':'chest'}
$$('[data-mode]').forEach(el=>el.onclick=()=>go(el.dataset.mode));
plate.addEventListener('click',()=>requestAnimationFrame(drawPanel));plate.addEventListener('keydown',()=>requestAnimationFrame(drawPanel));
on('#play',()=>play(!playing));on('#again',()=>seek(0,false));slider.oninput=()=>seek(Math.min(.99998,+slider.value/1000)*topics[mode].duration);
$('#speed').onchange=e=>rate=+e.target.value;
document.addEventListener('visibilitychange',()=>{lastTick=performance.now()});

// A short URL can open a particular organ, layer selection or point in an animation.
const playerModes=new Set(Object.keys(topics));
function sceneURL(){
 const u=new URL(location.pathname,location.origin),p=u.searchParams;
 if(!ready&&mode==='atlas')return u.href;
 if(!names)p.set('n','0');
 if(mode!=='atlas'){
   u.hash=mode;p.set('t',Math.floor(tt*100)/100);if(rate!==1)p.set('s',rate);if(!playing)p.set('pause','1');
   if(mode==='cycle'&&!tracking)p.set('track','0');
   if(mode==='heart'&&$('#hb-switch')?.getAttribute('aria-label')?.includes('戻'))p.set('extra','1');
   if(mode==='lungs'&&$('#lng-toggle')?.getAttribute('aria-pressed')==='true')p.set('extra','1');
 }else{
   u.hash='atlas';p.set('view',pose||'upper');const keys=Object.keys(layers);
   p.set('show',keys.filter(k=>enabled[k]).join(','));if(faded.size)p.set('fade',Array.from(faded).join(','));
   if(!openChest)p.set('ribs','1');
   if(enabled.lymph)p.set('ly',[ly.dim,ly.nodes,ly.ducts,ly.angle].map(Number).join(''));
   if(hidden.length)p.set('off',hidden.map(k=>Object.keys(parts).indexOf(k)).join(','));
   if(active){p.set('part',active);if(solo)p.set('solo','1');if(trans)p.set('ghost','1');if(slice)p.set('cut',[axis,pos.toFixed(2)].join(','))}
   const s=tween?tween.b:state();
   p.set('cam',[...s.center.toArray(),s.height,s.az,s.el].map(v=>+v.toFixed(3)).join(','));
 }
 return u.href
}
function openShare(){
 const url=sceneURL();
 $('#addr').value=url;$('#report').textContent='';$('#qr').replaceChildren();
 try{$('#qr').appendChild(window.MieruQR(url))}catch(e){$('#report').textContent='リンクをコピーして共有できます。'}
 $('#shareBox').showModal()
}
on('#share',openShare);on('#shareClose',()=>$('#shareBox').close());
on('#copyLink',async()=>{
 const inp=$('#addr');inp.focus();inp.select();
 try{await navigator.clipboard.writeText(inp.value);$('#report').textContent='リンクをコピーしました。'}
 catch(e){$('#report').textContent=document.execCommand('copy')?'リンクをコピーしました。':'選択したリンクをコピーしてください。'}
});
function showCredit(){
 if(!$('#about').open)$('#about').showModal();
 $('#credits').focus({preventScroll:true});$('#about').scrollTop=Math.max(0,$('#credits').offsetTop-76);
}
function fromLink(){
 const p=new URLSearchParams(location.search),hash=location.hash.slice(1);
 if(p.get('n')==='0'&&names)$('#showNames').click();
 if(playerModes.has(hash)){
  go(hash);if(p.get('extra')==='1'&&['heart','lungs'].includes(mode))$(mode==='heart'?'#hb-switch':'#lng-toggle')?.dispatchEvent(new MouseEvent('click',{bubbles:true}));
  if(mode==='cycle'&&p.get('track')==='0'&&tracking)$('#tracking').click();
  const choice=Array.from($('#speed').options).find(x=>+x.value===+p.get('s'));if(choice){$('#speed').value=choice.value;rate=+choice.value}
  if(p.has('t')&&Number.isFinite(+p.get('t')))seek(clamp(+p.get('t'),0,topics[mode].duration-.001),p.has('pause'));
  return;
 }
 if(hash==='credits')showCredit();
 if(!ready)return;
 if(hash==='lymph-3d'){goLymph();return}
 if(hash!=='atlas')return;
 if(mode!=='atlas')go('atlas');
 const preset=Object.hasOwn(views,p.get('view'))?p.get('view'):'upper';
 reset(preset,false);
 if(p.has('show'))for(const k in enabled)enabled[k]=+p.get('show').split(',').includes(k);
 const keys=Object.keys(parts);if(p.get('off'))hidden=[...new Set(p.get('off').split(',').map(n=>keys[+n]).filter(Boolean))];
 if(p.has('fade'))faded=new Set(p.get('fade').split(',').filter(k=>Object.hasOwn(layers,k)));
 if(p.get('ribs')==='1')openChest=false;
 const ls=p.get('ly');
 if(enabled.lymph&&/^[01]{4}$/.test(ls)){const [dim,nodes,ducts,angle]=ls.split('').map(n=>n==='1');ly={dim,nodes,ducts,angle}}
 const part=p.get('part');
 if(Object.hasOwn(parts,part)){
   choose(part,true);solo=p.has('solo');trans=p.has('ghost');
   if(p.get('cut')){const [a,b]=p.get('cut').split(',').map(Number);if([0,1,2].includes(a)&&Number.isFinite(b)){axis=a;pos=clamp(b,.02,.98);slice=true;trans=false}}
 }
 const ck=(p.get('cam')||'').split(',').map(Number);
 if(ck.length===6&&ck.every(v=>Number.isFinite(v)&&Math.abs(v)<5000))move(V(...ck.slice(0,3)),ck[3],ck[4],clamp(ck[5],-1.57,1.57),false);
 controls();apply();
}
window.addEventListener('hashchange',fromLink);
async function start(){
 const hash=location.hash.slice(1);let opened=hash==='credits'||playerModes.has(hash);
 // Animation and attribution links do not need to wait for the 3D payload.
 if(opened)fromLink();
 await init();
 if(!opened&&mode==='atlas')fromLink();
}
const modelLoaded=start();
