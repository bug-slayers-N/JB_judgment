// ===== 設定(座標は 2160x3840 基準) =====
var C={TIME:30,PEN:2,SP_RATE:0.07,PUBLIC_URL:'https://bug-slayers-n.github.io/JB_judgment/',SHARE:'【非公式】審判ゲームで{n}人を裁きました。君も聖夜の神を手伝おう！→{url}',
 card:[180,540,1980,1860],good:[120,2300,1050,3500],evil:[1110,2300,2040,3500],
 start:[380,2820,1780,3110],
 rTitle:[180,150,1980,400],score:[180,540,1980,1860],type:[180,1920,1980,2100],desc:[180,2120,1980,2580],back:[380,2660,1780,2950],share:[380,3020,1780,3310],
 go:[380,2660,1780,2950],SPT:['デギズマンと名乗る','奴隷を買って雑用係にする','健康な人の腹を開いて閉じる','債務者や犯罪者を監禁する'],band:[0,1960,2160,2680]};
var KEY='judge_special_v1',$=function(i){return document.getElementById(i)},stage=$('stage');
// 効果音(ok:成功 / ng:失敗)。連打しても遅れないように Web Audio で鳴らす
var AC=window.AudioContext||window.webkitAudioContext,ac=AC?new AC():null,se={};
if(ac)['ok','ng'].forEach(function(n){fetch('assets/se_'+n+'.mp3').then(function(r){return r.arrayBuffer()}).then(function(b){ac.decodeAudioData(b,function(d){se[n]=d},function(){})}).catch(function(){})});
function seWake(){if(ac&&ac.state!=='running')ac.resume()}
function playSound(n){if(!se[n])return;seWake();var s=ac.createBufferSource();s.buffer=se[n];s.connect(ac.destination);s.start()}
var bgm=new Audio('assets/bgm.mp3');bgm.preload='auto';
function bgmPlay(){var p=bgm.play();if(p)p.catch(function(){})}
// スマホはタップ操作の中で一度再生しないと後から鳴らせないので、無音で準備する
function bgmUnlock(){bgm.muted=true;var p=bgm.play();if(p)p.then(function(){if(!st.run){bgm.pause();bgm.currentTime=0}}).catch(function(){})}
function bgmStart(){bgm.muted=false;bgm.currentTime=0;if(!document.hidden)bgmPlay()}
function fit(){var w=$('wrap').clientWidth,h=$('wrap').clientHeight;stage.style.transform='translate(-50%,-50%) scale('+Math.min(w/2160,h/3840)+')'}
addEventListener('resize',fit);addEventListener('orientationchange',function(){setTimeout(fit,200)});if(window.visualViewport)visualViewport.addEventListener('resize',fit);fit();
function box(e,r){e.style.left=r[0]+'px';e.style.top=r[1]+'px';e.style.width=(r[2]-r[0])+'px';e.style.height=(r[3]-r[1])+'px'}
function img(p,cls,r){var i=new Image();i.className=cls;i.src='assets/'+p+'.png';i.onerror=function(){var d=document.createElement('div');d.className=cls+' miss';d.textContent=p+'.png';box(d,r||[0,0,2160,3840]);i.replaceWith(d)};return i}
function hit(par,r,fn,tgt){var d=document.createElement('div');d.className='hit';box(d,r);d.onpointerdown=function(e){e.preventDefault();if(tgt)tgt.classList.add('dn');fn()};d.onpointerup=d.onpointerleave=function(){if(tgt)tgt.classList.remove('dn')};par.appendChild(d);return d}
function org(e,r){e.style.transformOrigin=(r[0]+r[2])/2+'px '+(r[1]+r[3])/2+'px'}
function show(id){document.querySelectorAll('.scr').forEach(function(s){s.classList.toggle('on',s.id===id)})}
function toast(t){var e=$('toast');e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(function(){e.style.display='none'},1800)}
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.random()*(i+1)|0,t=a[i];a[i]=a[j];a[j]=t}return a}
// ===== 審判タイプ =====
var TYPES={
 mafutsu:{name:'真経津晨',card:1,desc:'飽きっぽいあなたの審判タイプは真経津晨。途中でめんどくさくなって適当にポチポチしてませんか？'},
 shishigami:{name:'獅子神敬一',card:2,desc:'比較的まともな感覚を持っているあなたの審判タイプは獅子神敬一。さらなるキラキラを目指して頑張りましょう。'},
 murasame:{name:'村雨礼二',card:3,desc:'冷徹に嘘や欺瞞と切り捨てるあなたの審判タイプは村雨礼二。紙に書き留め切れる程、人間は単純ではありませんよ！'},
 kano:{name:'叶黎明',card:4,desc:'倫理観が独特過ぎるあなたの審判タイプは叶黎明。オレの世界のルールはオレが決めるをやって許されるのは二次元だけです。'},
 tendo:{name:'天堂弓彦',card:5,desc:'審判を全く間違わずに行えるあなたの審判タイプは天堂弓彦。良き隣人として明日も素晴らしい一日をお過ごしください。'}};
var LOW=15,TOP=24; // 正解がLOW以下は真経津。TOP以上で間違い0は天堂
// score:正解数 / miss:間違えたお題の正しい答え(古い順) / good:「善」を選んだスペシャル番号(出た順)
// ここでの増減はタイプ判定だけに使い、画面の人数は変えない
function judge(score,miss,good){var n=score,m=miss.slice(),has=function(x){return good.indexOf(x)>=0};
 if(has(1))n-=7;
 if(has(2)){var rest=m.slice(0,-2);if(!(n+2>=TOP&&!rest.length)){n+=2;m=rest}}
 var g=m.filter(function(k){return k==='善'}).length,e=m.length-g; // g:善を悪と回答 e:悪を善と回答
 if(has(3))g+=2;if(has(4))e+=2;
 if(n<=LOW)return'mafutsu';
 if(g+e===0&&n>=TOP)return'tendo';
 if(g+e<=2)return'shishigami';
 if(g!==e)return g>e?'murasame':'kano';
 if(m.length)return m[0]==='善'?'murasame':'kano';
 return good.filter(function(x){return x===3||x===4})[0]===3?'murasame':'kano'}
// ===== お題 =====
var topics=[],badLines=[],seen={};
TOPICS_TEXT.split('\n').forEach(function(l,i){l=l.trim();if(!l||l[0]==='#')return;var m=l.match(/^(善|悪)[|｜](.+)$/);if(!m){badLines.push(i+1);return}var tx=m[2].trim(),rd=tx[0]==='★';if(rd)tx=tx.slice(1).trim();var BR=/\s*[\/／]\s*/g,key=tx.replace(BR,'');if(seen[key])return;seen[key]=1;topics.push({k:m[1],t:tx.split(BR).join('\n'),r:rd})});
// ===== 記録(スペシャル) =====
var mem=null;function recLoad(){if(mem)return mem;try{mem=JSON.parse(localStorage.getItem(KEY))}catch(e){}
 if(!mem||!mem.sp1)mem={sp1:{good:0,evil:0},sp2:{good:0,evil:0},sp3:{good:0,evil:0},sp4:{good:0,evil:0}};return mem}
function rec(n,a){var d=recLoad();d['sp'+n][a==='善'?'good':'evil']++;try{localStorage.setItem(KEY,JSON.stringify(d))}catch(e){}}
// ===== 画面づくり =====
var T=$('s-title');T.appendChild(img('title','full'));var sb=hit(T,C.start,function(){show('s-help')});sb.id='st';sb.textContent='スタート';
if(badLines.length){var w=document.createElement('div');w.id='warn';w.textContent='お題 '+badLines.join(',')+'行目が読めません';T.appendChild(w)}
box($('go'),C.go);// 音を鳴らせるように、指を離した時に開始(タイトルからの押しっぱなしは無視)
var goDown=false;$('go').onpointerdown=function(){goDown=true};$('go').onpointerup=function(){if(goDown){goDown=false;seWake();begin()}};$('go').onpointercancel=$('go').onpointerleave=function(){goDown=false};
var G=$('s-game'),gi=img('btn_good','full'),ei=img('btn_evil','full');org(gi,C.good);org(ei,C.evil);
var piles=[3,2,1].map(function(i){var p=document.createElement('div');p.className='pile';box(p,[C.card[0]+i*30,C.card[1]+i*30,C.card[2]+i*30,C.card[3]+i*30]);G.appendChild(p);return p});
var cardBox=document.createElement('div');cardBox.className='full';G.appendChild(cardBox);G.appendChild(gi);G.appendChild(ei);
G.insertAdjacentHTML('beforeend','<div id="hud">0<span>30.0</span></div><div id="bar"></div><div id="pen">-2秒</div><div id="cutbox"></div>');
hit(G,C.good,function(){ans('善')},gi);hit(G,C.evil,function(){ans('悪')},ei);
var R=$('s-res');
function part(id,r,text){var d=document.createElement('div');d.id=id;box(d,r);d.textContent=text||'';R.appendChild(d);return d}
part('rh',C.rTitle,'RESULT');var rsp=part('rsp',C.card);
part('rcredit',[0,3660,2160,3760],'制作:らき(@fanmadegame_JB)').className='credit';
var scEl=part('sc',C.score),tyEl=part('rtype',C.type),dsEl=part('rdesc',C.desc);
[['rback',C.back,'タイトルへ',function(){if(Date.now()>=openAt)show('s-title')}],['rshare',C.share,'Xで布教する',function(){if(Date.now()>=openAt)share()}]].forEach(function(b){var d=hit(R,b[1],b[3]);d.id=b[0];d.textContent=b[2]});
// リザルトの2つのボタンは、表示から LAG ミリ秒後に有効になる
var LAG=1500,openAt=0,lagT;
function lockBtns(){var bs=[$('rback'),$('rshare')];openAt=Date.now()+LAG;bs.forEach(function(b){b.classList.add('off')});clearTimeout(lagT);lagT=setTimeout(function(){bs.forEach(function(b){b.classList.remove('off')})},LAG)}
function share(){var n=st?st.sc:0,u=C.PUBLIC_URL||location.href.split('#')[0].split('?')[0];
 window.open('https://twitter.com/intent/tweet?text='+encodeURIComponent(C.SHARE.replace('{n}',n).replace('{url}',u)),'_blank')}
show('s-title');
// ===== ゲーム =====
var st,deck,sp,cur,nxt,raf;
function pick(){if(sp.length&&Math.random()<C.SP_RATE)return{s:sp.pop()};if(!deck.length)refill();return st.last=deck.pop()}
// お題を使い切ったら混ぜ直してループ(同じお題が続けて出ないようにする)
function refill(){deck=shuffle(topics.slice());var e=deck.length-1;if(e>0&&deck[e]===st.last){deck[e]=deck[0];deck[0]=st.last}}
function begin(){if(!topics.length){toast('お題がありません');return}
 deck=shuffle(topics.slice());sp=shuffle([1,2,3,4]);st={miss:[],good:[],sc:0,pen:0,t0:0,run:false,lock:0,pa:0};nxt=pick();nextCard();tick(0);show('s-game');bgmUnlock();
 var o=$('ov'),n=3;o.className='black';$('wrap').classList.add('blk');o.style.display='flex';o.textContent=n;playSound('start');
 var iv=setInterval(function(){n--;if(n>0)o.textContent=n;else{clearInterval(iv);o.style.display='none';o.className='';$('wrap').classList.remove('blk');st.t0=performance.now();st.run=true;bgmStart();raf=requestAnimationFrame(loop)}},700)}
function nextCard(){cur=nxt;nxt=pick();if(!cur){finish();return}
 cardBox.innerHTML='';var c;
 if(cur.s){c=img('special_'+cur.s,'full img-a',C.card)}else{c=document.createElement('div');c.className='card'+(cur.r?' red':'');box(c,C.card);c.style.fontSize=fsz(cur.t)+'px';c.textContent=cur.t}
 cardBox.appendChild(c);if(cur.s){var t=document.createElement('div');t.className='sptx';box(t,C.card);var sn=C.SPT[cur.s-1]||'',m=sn.length;t.style.fontSize=fsz(sn)+'px';t.textContent=sn;cardBox.appendChild(t)}if(nxt&&nxt.s)new Image().src='assets/special_'+nxt.s+'.png'}
function remain(){return C.TIME-(performance.now()-st.t0)/1000-st.pen}
function tick(r){var h=$('hud');h.firstChild.nodeValue=st.sc;h.lastChild.textContent=Math.max(0,r===0?C.TIME:r).toFixed(1);
 $('bar').style.width=(1920*Math.max(0,r===0?1:r/C.TIME))+'px';var k=Math.ceil(3*(r===0?1:r/C.TIME));piles.forEach(function(p,i){p.style.display=(2-i)<k?'block':'none'})}
function loop(){if(!st.run)return;var r=remain();tick(r);if(r<=0){finish();return}raf=requestAnimationFrame(loop)}
function ans(a){if(!st||!st.run||!cur)return;var ok=cur.s?true:cur.k===a;
 if(cur.s){rec(cur.s,a);if(a==='善')st.good.push(cur.s)}
 if(ok){st.sc++;cutin('ok_'+(1+Math.random()*3|0));playSound('ok')}
 else{st.miss.push(cur.k);st.pen+=C.PEN;cutin('ng');playSound('ng');var p=$('pen');p.classList.remove('on');void p.offsetWidth;p.classList.add('on')}
 if(remain()<=0){tick(0.0001);finish();return}nextCard()}
function cutin(k){var b=$('cutbox');b.innerHTML='';var c=img('cutin_'+k,'cut '+(k==='ng'?'r':'l'),C.band);b.appendChild(c);setTimeout(function(){if(c.parentNode===b)b.innerHTML=''},950)}
function finish(){if(!st.run&&st.done)return;st.run=false;st.done=1;cancelAnimationFrame(raf);bgm.pause();playSound('end');scEl.innerHTML='<b>'+st.sc+'<small>人</small></b>';
 var t=TYPES[judge(st.sc,st.miss,st.good)];tyEl.innerHTML='<em>審判タイプ</em>《'+t.name+'》';dsEl.textContent=t.desc;
 rsp.innerHTML='';rsp.appendChild(img('special_'+t.card,'art',[0,0,1800,1320]));show('s-res');lockBtns()}
// 画面を離れたら止める
document.addEventListener('visibilitychange',function(){if(document.hidden&&st&&st.run){st.run=false;st.pa=performance.now();bgm.pause();var o=$('ov');o.textContent='タップで再開';o.style.display='flex';
 o.onpointerdown=function(){seWake();o.style.display='none';o.onpointerdown=null;st.t0+=performance.now()-st.pa;st.run=true;bgmPlay();raf=requestAnimationFrame(loop)}}});
addEventListener('pointerup',seWake);
addEventListener('keydown',function(e){if(e.key==='ArrowLeft')ans('善');if(e.key==='ArrowRight')ans('悪')});

function fsz(t){var L=t.split('\n'),m=Math.max.apply(null,L.map(function(x){return x.length}));if(L.length>1)return Math.max(70,Math.min(130,Math.floor(1560/m)));var n=t.length;return n<=12?130:n<=20?110:n<=26?92:80}
