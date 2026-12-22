// ===== 設定(座標は 2160x3840 基準) =====
var C={TIME:30,PEN:2,SP_RATE:0.07,PUBLIC_URL:'',SHARE:'判定ゲーム(仮)で{n}問正解!',TAG:'#判定ゲーム',
 card:[180,540,1980,1860],good:[120,2300,1050,3500],evil:[1110,2300,2040,3500],
 start:[480,2500,1680,2900],omake:[660,3050,1500,3350],
 score:[180,900,1980,1700],share:[380,2300,1780,2700],back:[180,2900,1050,3300],omake2:[1110,2900,1980,3300],
 go:[480,2800,1680,3200],SPT:['デギズマンと名乗る','奴隷を買って雑用係にする','健康な人の腹を開いて閉じる','債務者や犯罪者を監禁する'],band:[0,1960,2160,2680]};
var KEY='judge_special_v1',$=function(i){return document.getElementById(i)},stage=$('stage');
function playSound(n){} // 音は未実装。あとで中身を書く
function fit(){var w=$('wrap').clientWidth,h=$('wrap').clientHeight;stage.style.transform='translate(-50%,-50%) scale('+Math.min(w/2160,h/3840)+')'}
addEventListener('resize',fit);addEventListener('orientationchange',function(){setTimeout(fit,200)});if(window.visualViewport)visualViewport.addEventListener('resize',fit);fit();
function box(e,r){e.style.left=r[0]+'px';e.style.top=r[1]+'px';e.style.width=(r[2]-r[0])+'px';e.style.height=(r[3]-r[1])+'px'}
function img(p,cls,r){var i=new Image();i.className=cls;i.src='assets/'+p+'.png';i.onerror=function(){var d=document.createElement('div');d.className=cls+' miss';d.textContent=p+'.png';box(d,r||[0,0,2160,3840]);i.replaceWith(d)};return i}
function hit(par,r,fn,tgt){var d=document.createElement('div');d.className='hit';box(d,r);d.onpointerdown=function(e){e.preventDefault();if(tgt)tgt.classList.add('dn');fn()};d.onpointerup=d.onpointerleave=function(){if(tgt)tgt.classList.remove('dn')};par.appendChild(d);return d}
function org(e,r){e.style.transformOrigin=(r[0]+r[2])/2+'px '+(r[1]+r[3])/2+'px'}
function show(id){document.querySelectorAll('.scr').forEach(function(s){s.classList.toggle('on',s.id===id)})}
function toast(t){var e=$('toast');e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(function(){e.style.display='none'},1800)}
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.random()*(i+1)|0,t=a[i];a[i]=a[j];a[j]=t}return a}
// ===== お題 =====
var topics=[],badLines=[],seen={};
TOPICS_TEXT.split('\n').forEach(function(l,i){l=l.trim();if(!l||l[0]==='#')return;var m=l.match(/^(善|悪)[|｜](.+)$/);if(!m){badLines.push(i+1);return}var tx=m[2].trim(),rd=tx[0]==='★';if(rd)tx=tx.slice(1).trim();var BR=/\s*[\/／]\s*/g,key=tx.replace(BR,'');if(seen[key])return;seen[key]=1;topics.push({k:m[1],t:tx.split(BR).join('\n'),r:rd})});
// ===== 記録(スペシャル) =====
var mem=null;function recLoad(){if(mem)return mem;try{mem=JSON.parse(localStorage.getItem(KEY))}catch(e){}
 if(!mem||!mem.sp1)mem={sp1:{good:0,evil:0},sp2:{good:0,evil:0},sp3:{good:0,evil:0},sp4:{good:0,evil:0}};return mem}
function rec(n,a){var d=recLoad();d['sp'+n][a==='善'?'good':'evil']++;try{localStorage.setItem(KEY,JSON.stringify(d))}catch(e){}}
// ===== 画面づくり =====
var T=$('s-title');T.appendChild(img('title','full'));hit(T,C.start,function(){show('s-help')});hit(T,C.omake,function(){toast('おまけは準備中です')});
if(badLines.length){var w=document.createElement('div');w.id='warn';w.textContent='お題 '+badLines.join(',')+'行目が読めません';T.appendChild(w)}
box($('go'),C.go);$('go').onpointerdown=function(){begin()};
var G=$('s-game'),gi=img('btn_good','full'),ei=img('btn_evil','full');org(gi,C.good);org(ei,C.evil);
var piles=[3,2,1].map(function(i){var p=document.createElement('div');p.className='pile';box(p,[C.card[0]+i*30,C.card[1]+i*30,C.card[2]+i*30,C.card[3]+i*30]);G.appendChild(p);return p});
var cardBox=document.createElement('div');cardBox.className='full';G.appendChild(cardBox);G.appendChild(gi);G.appendChild(ei);
G.insertAdjacentHTML('beforeend','<div id="hud">0<span>30.0</span></div><div id="bar"></div><div id="pen">-2秒</div><div id="cutbox"></div>');
hit(G,C.good,function(){ans('善')},gi);hit(G,C.evil,function(){ans('悪')},ei);
var R=$('s-res');R.appendChild(img('result','full'));var scEl=document.createElement('div');scEl.id='sc';box(scEl,C.score);R.appendChild(scEl);
hit(R,C.share,share);hit(R,C.back,function(){show('s-title')});hit(R,C.omake2,function(){toast('おまけは準備中です')});
function share(){var n=st?st.sc:0,u=C.PUBLIC_URL||location.href.split('#')[0].split('?')[0];
 window.open('https://twitter.com/intent/tweet?text='+encodeURIComponent(C.SHARE.replace('{n}',n)+' '+C.TAG)+'&url='+encodeURIComponent(u),'_blank')}
show('s-title');
// ===== ゲーム =====
var st,deck,sp,cur,nxt,raf;
function pick(){if(sp.length&&Math.random()<C.SP_RATE)return{s:sp.pop()};return deck.length?deck.pop():null}
function begin(){if(!topics.length){toast('お題がありません');return}
 deck=shuffle(topics.slice());sp=shuffle([1,2,3,4]);st={sc:0,pen:0,t0:0,run:false,lock:0,pa:0};nxt=pick();nextCard();tick(0);show('s-game');
 var o=$('ov'),n=3;o.className='black';$('wrap').classList.add('blk');o.style.display='flex';o.textContent=n;playSound('start');
 var iv=setInterval(function(){n--;if(n>0)o.textContent=n;else{clearInterval(iv);o.style.display='none';o.className='';$('wrap').classList.remove('blk');st.t0=performance.now();st.run=true;raf=requestAnimationFrame(loop)}},700)}
function nextCard(){cur=nxt;nxt=pick();if(!cur){finish();return}
 cardBox.innerHTML='';var c;
 if(cur.s){c=img('special_'+cur.s,'full img-a',C.card)}else{c=document.createElement('div');c.className='card'+(cur.r?' red':'');box(c,C.card);c.style.fontSize=fsz(cur.t)+'px';c.textContent=cur.t}
 cardBox.appendChild(c);if(cur.s){var t=document.createElement('div');t.className='sptx';box(t,C.card);var sn=C.SPT[cur.s-1]||'',m=sn.length;t.style.fontSize=fsz(sn)+'px';t.textContent=sn;cardBox.appendChild(t)}if(nxt&&nxt.s)new Image().src='assets/special_'+nxt.s+'.png'}
function remain(){return C.TIME-(performance.now()-st.t0)/1000-st.pen}
function tick(r){var h=$('hud');h.firstChild.nodeValue=st.sc;h.lastChild.textContent=Math.max(0,r===0?C.TIME:r).toFixed(1);
 $('bar').style.width=(1920*Math.max(0,r===0?1:r/C.TIME))+'px';var k=Math.ceil(3*(r===0?1:r/C.TIME));piles.forEach(function(p,i){p.style.display=(2-i)<k?'block':'none'})}
function loop(){if(!st.run)return;var r=remain();tick(r);if(r<=0){finish();return}raf=requestAnimationFrame(loop)}
function ans(a){if(!st||!st.run||!cur)return;var ok=cur.s?true:cur.k===a;
 if(cur.s)rec(cur.s,a);
 if(ok){st.sc++;cutin('ok_'+(1+Math.random()*3|0));playSound('ok')}
 else{st.pen+=C.PEN;cutin('ng');playSound('ng');var p=$('pen');p.classList.remove('on');void p.offsetWidth;p.classList.add('on')}
 if(remain()<=0){tick(0.0001);finish();return}nextCard()}
function cutin(k){var b=$('cutbox');b.innerHTML='';var c=img('cutin_'+k,'cut '+(k==='ng'?'r':'l'),C.band);b.appendChild(c);setTimeout(function(){if(c.parentNode===b)b.innerHTML=''},950)}
function finish(){if(!st.run&&st.done)return;st.run=false;st.done=1;cancelAnimationFrame(raf);playSound('end');scEl.textContent=st.sc;show('s-res')}
// 画面を離れたら止める
document.addEventListener('visibilitychange',function(){if(document.hidden&&st&&st.run){st.run=false;st.pa=performance.now();var o=$('ov');o.textContent='タップで再開';o.style.display='flex';
 o.onpointerdown=function(){o.style.display='none';o.onpointerdown=null;st.t0+=performance.now()-st.pa;st.run=true;raf=requestAnimationFrame(loop)}}});
addEventListener('keydown',function(e){if(e.key==='ArrowLeft')ans('善');if(e.key==='ArrowRight')ans('悪')});

function fsz(t){var L=t.split('\n'),m=Math.max.apply(null,L.map(function(x){return x.length}));if(L.length>1)return Math.max(70,Math.min(130,Math.floor(1560/m)));var n=t.length;return n<=12?130:n<=20?110:n<=26?92:80}
