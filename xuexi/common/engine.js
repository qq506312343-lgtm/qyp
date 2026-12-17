{
'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const strip=h=>String(h==null?'':h).replace(/<br\s*\/?>/gi,'，').replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ').replace(/\*\*/g,'');
const app=$('#app');
const ORD='ABCDEFGH';

/* ---------------- icons ---------------- */
const IC={
play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z" fill="currentColor"/></svg>',
pause:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor"/></svg>',
prev:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h2v14H6zM20 5v14L9 12z" fill="currentColor"/></svg>',
next:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 5h2v14h-2zM4 5v14l11-7z" fill="currentColor"/></svg>',
re:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5V1L7 6l5 5V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z" fill="currentColor"/></svg>',
spk:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z" fill="currentColor"/></svg>'
};
const TEACHER='<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="29" fill="#ffc845"/><path d="M12 30c0-13 8-20 18-20s18 7 18 20c-3-6-8-9-18-9s-15 3-18 9z" fill="#3b2a22"/><circle cx="30" cy="33" r="14" fill="#ffe2c6"/><circle cx="24.5" cy="32" r="4.2" fill="none" stroke="#3b2a22" stroke-width="1.6"/><circle cx="35.5" cy="32" r="4.2" fill="none" stroke="#3b2a22" stroke-width="1.6"/><path d="M28.7 32h2.6" stroke="#3b2a22" stroke-width="1.6"/><circle cx="24.5" cy="32" r="1.4" fill="#3b2a22"/><circle cx="35.5" cy="32" r="1.4" fill="#3b2a22"/><path d="M25 39q5 4 10 0" stroke="#c0392b" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M16 60c2-8 7-11 14-11s12 3 14 11z" fill="#0f6c73"/></svg>';

/* ---------------- state ---------------- */
const KEY='xuexi-shelf-v1';
const dkey=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
let S={gems:0,days:[],books:{},voice:true,rate:1,last:null};
try{const o=JSON.parse(localStorage.getItem(KEY)||'null');if(o&&typeof o==='object')S=Object.assign(S,o);}catch(e){}
if(!S.mig){try{const old=JSON.parse(localStorage.getItem('xihu-math8-v1')||'null');if(old&&typeof old==='object'){S.gems+=(+old.gems|0);if(Array.isArray(old.days))S.days=[...new Set(S.days.concat(old.days))];}}catch(e){}S.mig=1;}
if(!Array.isArray(S.days))S.days=[];
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
function bs(id){if(!S.books[id]||typeof S.books[id]!=='object')S.books[id]={};const o=S.books[id];if(!o.stars)o.stars={};if(!Array.isArray(o.wrong))o.wrong=[];return o;}
function markDay(){const t=dkey(new Date());if(!S.days.includes(t)){S.days.push(t);S.days=S.days.slice(-500);}}
function streak(){const d=new Date();let n=0;if(!S.days.includes(dkey(d)))d.setDate(d.getDate()-1);while(S.days.includes(dkey(d))){n++;d.setDate(d.getDate()-1);}return n;}
function starSum(id){const o=bs(id).stars;return Object.values(o).reduce((a,b)=>a+(+b||0),0);}
function stats(){
  const all=SHELF.reduce((a,b)=>a+starSum(b.id),0);
  $('#sGem').textContent=S.gems;$('#sStar').textContent=all;$('#sDay').textContent=streak();
  const v=$('#voice');v.setAttribute('aria-pressed',S.voice?'true':'false');v.lastChild.textContent=S.voice?' 讲解声音 开':' 讲解声音 关';
  $('#rate').value=String(S.rate);
}

/* ---------------- toast, sound, confetti ---------------- */
function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>el.classList.remove('on'),2200);}
let AC=null;
function audio(){try{if(!AC){const C=self.AudioContext||self.webkitAudioContext;if(!C)return null;AC=new C();}if(AC.state==='suspended')AC.resume().catch(()=>{});return AC;}catch(e){return null;}}
function beep(ok){
  const a=audio();if(!a)return;
  try{const t=a.currentTime,notes=ok?[523,659,784]:[330,247];
    notes.forEach((f,i)=>{const o=a.createOscillator(),g=a.createGain();o.type=ok?'triangle':'sawtooth';o.frequency.value=f;g.gain.setValueAtTime(.0001,t+i*.09);g.gain.exponentialRampToValueAtTime(ok?.16:.08,t+i*.09+.02);g.gain.exponentialRampToValueAtTime(.0001,t+i*.09+.22);o.connect(g).connect(a.destination);o.start(t+i*.09);o.stop(t+i*.09+.25);});}catch(e){}
}
function burst(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const fx=$('#fx'),cols=['#e8457a','#ffc845','#0f6c73','#3d56c9','#e0761c','#13895a'];
  for(let i=0;i<70;i++){const p=document.createElement('i');p.style.left=Math.random()*100+'vw';p.style.background=cols[i%cols.length];p.style.animationDelay=Math.random()*.4+'s';p.style.animationDuration=1.2+Math.random()*1.1+'s';fx.appendChild(p);setTimeout(()=>p.remove(),2800);}
}
function gem(n=1){S.gems+=n;markDay();save();stats();}

/* ---------------- speech: Claude voice if offered, else the browser's voice ---------------- */
const SP={c:null,gen:0,p:null};
function initTTS(){
  try{if(!SP.p&&self.claude&&typeof self.claude.use==='function'){SP.p=self.claude.use('tts').then(t=>{if(t)SP.c=t;}).catch(()=>{});}}catch(e){}
}
let VO=null;
function voices(){try{const v=speechSynthesis.getVoices();if(v&&v.length)VO=v;}catch(e){}return VO||[];}
try{if(self.speechSynthesis){voices();speechSynthesis.addEventListener('voiceschanged',voices);}}catch(e){}
function pickVoice(lang,who){
  const v=voices().filter(x=>x.lang&&x.lang.replace('_','-').toLowerCase().startsWith(lang==='en'?'en':'zh'));
  if(!v.length)return null;
  if(lang==='en'){const us=v.filter(x=>/en-us|en-gb/i.test(x.lang.replace('_','-')));const L=us.length?us:v;return L[(who==='rounded'?1:0)%L.length];}
  const cn=v.filter(x=>/zh-cn|cmn/i.test(x.lang.replace('_','-')));return (cn.length?cn:v)[0];
}
function synth(text,lang,rate,voice,my){
  return new Promise(res=>{
    const ss=self.speechSynthesis;if(!ss||!self.SpeechSynthesisUtterance)return res(false);
    try{ss.cancel();}catch(e){}
    const u=new SpeechSynthesisUtterance(text);u.lang=lang==='en'?'en-US':'zh-CN';
    const vv=pickVoice(lang,voice);if(vv)u.voice=vv;
    u.rate=Math.max(.5,Math.min(1.6,rate*(lang==='en'?.92:1)));u.pitch=voice==='rounded'?.85:voice==='airy'?1.12:1;
    let done=false;const fin=ok=>{if(!done){done=true;clearTimeout(h);res(ok);}};
    u.onend=()=>fin(true);u.onerror=()=>fin(false);
    const est=estimate(text,lang)/rate;
    const h=setTimeout(()=>fin(false),est*1.8+3500);
    try{ss.speak(u);}catch(e){fin(false);}
  });
}
function estimate(text,lang){
  const t=strip(text);
  if(lang==='en'){const w=t.split(/\s+/).filter(Boolean).length;return Math.max(1300,w*430+500);}
  const n=t.replace(/[\s，。、；：！？“”（）《》,.!?;:()"']/g,'').length;return Math.max(1800,n*245+600);
}
/* returns true (spoken), false (no voice available or voice off) or 'stop' (cancelled) */
async function speak(text,o={}){
  text=strip(text).trim();if(!text)return false;
  if(!S.voice)return false;
  initTTS();
  const my=SP.gen,lang=o.lang||'zh',rate=Math.max(.7,Math.min(1.5,(o.rate||1)*S.rate));
  if(SP.c){
    try{const opt={language:lang==='en'?'en':'zh-CN',rate};if(o.voice)opt.voice=o.voice;await SP.c.speak(text,opt);return true;}
    catch(e){if(my!==SP.gen)return 'stop';const c=e&&e.code;if(c==='not_granted')SP.c=null;if(c==='busy')return false;}
  }
  if(my!==SP.gen)return 'stop';
  const r=await synth(text,lang,rate,o.voice,my);
  return my!==SP.gen?'stop':r;
}
function stopSpeech(){SP.gen++;try{SP.c&&SP.c.stop();}catch(e){}try{self.speechSynthesis&&speechSynthesis.cancel();}catch(e){}}
/* speak a whole list in order; onLine(i) highlights; returns when done or stopped */
async function speakList(items,onLine){
  stopSpeech();const my=SP.gen;
  for(let i=0;i<items.length;i++){
    if(my!==SP.gen)return;onLine&&onLine(i);
    const it=items[i],t0=Date.now();
    const r=await speak(it.text,it);
    if(my!==SP.gen||r==='stop')return;
    if(r!==true){const e=estimate(it.text,it.lang)/S.rate-(Date.now()-t0);if(e>0)await sleep(e);}
    await sleep(it.gap||350);
  }
  if(my===SP.gen)onLine&&onLine(-1);
}

/* ---------------- shelf ---------------- */
const SHELF=[
{id:'sx',dir:'shuxue',name:'数学',sub:'浙教版 · 西湖寻宝',color:'#0f7f86'},
{id:'yw',dir:'yuwen',name:'语文',sub:'统编版 · 动漫古诗文',color:'#c0392b'},
{id:'yy',dir:'yingyu',name:'英语',sub:'人教版 · 有声课堂',color:'#3b4fc4'},
{id:'wl',dir:'wuli',name:'科学·物理',sub:'浙教版 · 动画实验室',color:'#d9661c'}];
const coverBase=(c,art,title,sub,cls='')=>`<svg class="cov" viewBox="0 0 300 400" role="img" aria-label="${title}课本封面"><rect width="300" height="400" fill="${c}"/>${art}<text x="160" y="80" font-size="${title.length>2?52:68}" text-anchor="middle" fill="#fff" class="${cls}">${title}</text><text x="160" y="110" font-size="15" text-anchor="middle" fill="#fff" opacity=".9">${sub}</text><rect y="356" width="300" height="44" fill="#000" opacity=".22"/><text x="160" y="384" font-size="16" text-anchor="middle" fill="#fff">七年级 → 九年级 · 补基础</text><rect width="16" height="400" fill="#000" opacity=".22"/><rect x="16" width="3" height="400" fill="#fff" opacity=".18"/></svg>`;
const COVER={
sx:()=>{let g='<g stroke="#fff" stroke-opacity=".09">';for(let i=25;i<300;i+=25)g+=`<line x1="${i}" y1="120" x2="${i}" y2="356"/>`;for(let j=125;j<356;j+=25)g+=`<line x1="0" y1="${j}" x2="300" y2="${j}"/>`;g+='</g>';
  return coverBase('#0f7f86',g+'<circle cx="238" cy="160" r="30" fill="#ffc845"/><path d="M62 260V150l110 110z" fill="#ffc845" fill-opacity=".22" stroke="#ffc845" stroke-width="5" stroke-linejoin="round"/><path d="M62 244h16v16" fill="none" stroke="#ffc845" stroke-width="3"/><text x="150" y="196" font-size="22" fill="#fff" font-style="italic">a²+b²=c²</text><path d="M0 300q75-14 150 0t150 0v56H0z" fill="#0a5f65"/><path d="M40 300q70-62 140 0" fill="none" stroke="#fff" stroke-width="7"/><path d="M58 288v14M162 288v14M110 262v40" stroke="#fff" stroke-width="4"/><path d="M0 326q75-12 150 0t150 0" fill="none" stroke="#7fd3cf" stroke-width="3" opacity=".7"/>','数学','浙教版 · 西湖寻宝');},
yw:()=>coverBase('#c0392b','<circle cx="226" cy="168" r="38" fill="#fbe3c4"/><path d="M0 290 60 210 110 262 170 186 240 270 300 220V356H0z" fill="#8f2417" opacity=".75"/><path d="M0 320 70 262 140 312 210 258 300 300V356H0z" fill="#6e1a10"/><path d="M20 300h260" stroke="#fff" stroke-opacity=".25" stroke-width="10" stroke-linecap="round"/><path d="M118 334q32 10 64 0l-8 10h-48z" fill="#2a0f0a"/><path d="M150 334v-26l14 20z" fill="#fbe3c4"/><circle cx="140" cy="326" r="4" fill="#2a0f0a"/><rect x="236" y="214" width="30" height="30" rx="3" fill="#fff" opacity=".9"/><text x="251" y="237" font-size="20" text-anchor="middle" fill="#c0392b" class="cvb">诗</text>','语文','统编版 · 动漫古诗文','cvb'),
yy:()=>coverBase('#3b4fc4','<text x="150" y="340" font-size="120" text-anchor="middle" fill="#fff" opacity=".1" class="cve">ABC</text><rect x="34" y="146" width="150" height="58" rx="22" fill="#fff"/><path d="M60 204l-6 20 26-20z" fill="#fff"/><text x="109" y="184" font-size="24" text-anchor="middle" fill="#3b4fc4" class="cve">Hello!</text><rect x="104" y="232" width="170" height="54" rx="22" fill="#ffc845"/><path d="M250 286l8 18-26-18z" fill="#ffc845"/><text x="189" y="266" font-size="16" text-anchor="middle" fill="#2a2a55" class="cve">Nice to meet you!</text><g fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"><path d="M236 150q12 14 0 28"/><path d="M248 140q22 24 0 48"/></g>','英语','人教版 · 有声课堂'),
wl:()=>coverBase('#d9661c','<rect x="48" y="150" width="204" height="150" rx="10" fill="none" stroke="#fff" stroke-width="5"/><rect x="48" y="150" width="204" height="150" rx="10" fill="none" stroke="#ffe08a" stroke-width="5" class="flow slow"/><rect x="36" y="206" width="24" height="38" fill="#d9661c"/><path d="M38 212h20M43 224h10M38 236h20" stroke="#fff" stroke-width="4"/><circle cx="150" cy="150" r="24" fill="#fff6c2"/><circle cx="150" cy="150" r="24" fill="#ffd23f" class="pulse"/><path d="M142 158q8-16 16 0" stroke="#a86a00" stroke-width="2.5" fill="none"/><g stroke="#fff6c2" stroke-width="4" stroke-linecap="round"><path d="M150 112v-12M122 124l-9-8M178 124l9-8"/></g><rect x="128" y="290" width="44" height="20" fill="#d9661c"/><circle cx="132" cy="300" r="4" fill="#fff"/><circle cx="168" cy="300" r="4" fill="#fff"/><path d="M132 300l34-12" stroke="#fff" stroke-width="4"/><path d="M196 214q8-10 16 0t16 0" fill="none" stroke="#fff" stroke-width="3"/>','科学·物理','浙教版 · 动画实验室')
};

/* ---------------- books ---------------- */
const B={},LOAD={};
function reg(b){
  const meta=SHELF.find(x=>x.id===b.id)||{};Object.assign(b,{name:meta.name,color:meta.color,sub:meta.sub,dir:meta.dir});
  b.L={};b.order=[];
  (b.grades||[]).forEach(g=>g.units.forEach(u=>u.ls.forEach(l=>{if(typeof l!=='object')return;l.book=b.id;l.grade=g.g;l.gradeT=g.t;l.unit=u.t;l.n=b.order.length+1;b.L[l.id]=l;b.order.push(l);})));
  if(b.css){const st=document.createElement('style');st.textContent=b.css;document.head.appendChild(st);}
  B[b.id]=b;
}
function loadBook(id){
  if(B[id])return Promise.resolve(B[id]);
  if(LOAD[id])return LOAD[id];
  const sh=SHELF.find(x=>x.id===id);if(!sh)return Promise.reject(new Error('no book'));
  LOAD[id]=new Promise((res,rej)=>{const s=document.createElement('script');s.src=sh.dir+'/book.js';s.onload=()=>B[id]?res(B[id]):(delete LOAD[id],rej(new Error('empty')));s.onerror=()=>{delete LOAD[id];s.remove();rej(new Error('load'));};document.body.appendChild(s);});
  return LOAD[id];
}
const lessonTotal=b=>b.order.length*3;
function starsHTML(n){n=n|0;return `<span class="stars" aria-label="${n} 颗星">${'★'.repeat(n)}<span class="no">${'★'.repeat(3-n)}</span></span>`;}
function tagsOf(l){const t=[];if(l.v||l.vs)t.push('讲课动画');if(l.poem)t.push('动漫注释');if(l.dlg)t.push('有声对话');if(l.words)t.push('单词发音');if(l.w)t.push('动手实验');if(l.ex)t.push('题型推演');if(l.qs)t.push(l.qs.length+' 道题');return t;}

/* ---------------- views: home ---------------- */
function setColor(c){document.documentElement.style.setProperty('--c',c||'#0f6c73');}
function home(){
  setColor('#0f6c73');document.title='初中补基础学习书架';
  app.innerHTML=`<section class="shelf"><div class="wrap">
<div class="shead"><div><h1>我的学习书架</h1><p>四本会说话的课本。每一课都有老师讲课动画、一步一步的解题推演、能动手的小实验，还有闯关题。今天想翻开哪一本？</p></div>
<div class="sstat"><div class="sbox"><b>${S.gems}</b><span>宝石</span></div><div class="sbox"><b>${SHELF.reduce((a,b)=>a+starSum(b.id),0)}</b><span>星星</span></div><div class="sbox"><b>${streak()}</b><span>连续学习天数</span></div></div></div>
<div class="books">${SHELF.map(b=>`<a class="book" href="#${b.id}">${COVER[b.id]()}<span class="bl"><b>${b.name}</b><span data-prog="${b.id}">★ ${starSum(b.id)}</span></span></a>`).join('')}</div>
<div class="plank"></div><div class="under"></div></div></section>
<section class="band"><div class="wrap"><h2>今天的小任务</h2><p>每门课挑一节没学过的，做完一节再做下一节。一次 20 分钟左右就够了。</p><div class="tasks" id="tasks"><p>正在把书翻到今天这一页……</p></div></div></section>
<section class="band alt"><div class="wrap duo"><a class="tile p" href="#wrong"><h3>错题本</h3><p>做错的题自动收进来，重新做对就拿出去。现在有 <b>${SHELF.reduce((a,b)=>a+bs(b.id).wrong.length,0)}</b> 道。</p></a><a class="tile" href="#plan"><h3>给家长</h3><p>怎么用这套书、每天学多久、离期末五周的复习计划和寒假补基础计划。</p></a></div></section>`;
  Promise.allSettled(SHELF.map(b=>loadBook(b.id))).then(()=>{
    if(!$('#tasks'))return;
    SHELF.forEach(s=>{const b=B[s.id],el=$(`[data-prog="${s.id}"]`);if(b&&el)el.textContent=`★ ${starSum(s.id)} / ${lessonTotal(b)}`;});
    const items=[];
    if(S.last){const [bid]=S.last.split('-');const b=B[bid],l=b&&b.L[S.last];if(l)items.push(`<a class="task" href="#${l.id}"><span class="ic" style="background:${b.color}">续</span><span><b>接着上次：${esc(l.t)}</b><small>${b.name} · ${esc(l.gradeT)}</small></span></a>`);}
    SHELF.forEach(s=>{const b=B[s.id];if(!b)return;const st=bs(s.id).stars;const pri=b.exam?b.order.filter(l=>l.grade===b.exam.g):[];const nx=pri.find(l=>!st[l.id])||b.order.find(l=>!st[l.id]);
      if(nx)items.push(`<a class="task" href="#${nx.id}"><span class="ic" style="background:${b.color}">${b.name[0]}</span><span><b>${esc(nx.t)}</b><small>${b.name} · ${esc(nx.gradeT)} · ${esc(nx.unit)}</small></span></a>`);
      else items.push(`<a class="task" href="#${b.id}"><span class="ic" style="background:${b.color}">${b.name[0]}</span><span><b>${b.name}全部学完了！</b><small>去挑三星没拿满的课再刷一遍</small></span></a>`);});
    $('#tasks').innerHTML=items.join('');
  });
}

/* ---------------- views: book ---------------- */
async function bookView(id){
  const sh=SHELF.find(x=>x.id===id);setColor(sh.color);
  app.innerHTML='<p class="loading wrap">正在翻开《'+sh.name+'》……</p>';
  let b;try{b=await loadBook(id);}catch(e){app.innerHTML=`<div class="wrap loading"><p>这本书没翻开，可能是网络慢。</p><button class="btn" type="button" id="retry">再试一次</button></div>`;$('#retry').onclick=route;return;}
  if(location.hash.slice(1)!==id)return;
  document.title=b.name+' · 学习书架';
  const st=bs(id),got=starSum(id),tot=lessonTotal(b),nx=b.order.find(l=>!st.stars[l.id]&&(!b.exam||l.grade===b.exam.g))||b.order.find(l=>!st.stars[l.id]);
  app.innerHTML=`<section class="bhead" style="--c:${b.color}"><div class="wrap bh">${COVER[id]()}<div>
<p class="crumb"><a href="#home">书架</a> / ${b.name}</p><h1>${b.name}</h1><p class="intro">${b.intro||''}</p>
<div class="meter" aria-hidden="true"><i style="width:${tot?got/tot*100:0}%"></i></div><p style="font-size:14px">已经拿到 ★ ${got} / ${tot}　错题本里 ${st.wrong.length} 道</p>
<div class="btns">${nx?`<a class="btn light" href="#${nx.id}">开始学：${esc(nx.t)}</a>`:''}${b.exam?`<a class="btn ghost" href="#${id}-exam">${esc(b.exam.t)}</a>`:''}${st.wrong.length?`<a class="btn ghost" href="#wrong">错题本</a>`:''}</div></div></div></section>
<div class="wrap">${b.notice?`<p class="notice">${b.notice}</p>`:''}
${b.grades.map(g=>`<section class="grade"><h2>${esc(g.t)}<small>${esc(g.note||'')}</small></h2>${g.units.map(u=>`<div class="unit"><h3>${esc(u.t)}</h3><div class="lgrid">${u.ls.map(l=>typeof l==='object'?`<a class="lc" href="#${l.id}"><span class="ln">${l.n}</span><b>${esc(l.t)}</b><span class="ls">${esc(l.sum||'')}</span><span class="tg">${tagsOf(l).slice(0,3).map(t=>`<span class="tag">${t}</span>`).join('')}${starsHTML(st.stars[l.id])}</span></a>`:`<div class="lc soon"><b>${esc(l)}</b><span class="ls">正在编写，很快上线</span></div>`).join('')}</div></div>`).join('')}</section>`).join('')}
</div>`;
}

/* ---------------- views: lesson ---------------- */
async function lessonView(bid,lid){
  const sh=SHELF.find(x=>x.id===bid);setColor(sh.color);
  app.innerHTML='<p class="loading wrap">正在翻到这一课……</p>';
  let b;try{b=await loadBook(bid);}catch(e){app.innerHTML=`<div class="wrap loading"><p>这一课没加载出来，可能是网络慢。</p><button class="btn" type="button" id="retry">再试一次</button></div>`;$('#retry').onclick=route;return;}
  if(location.hash.slice(1)!==lid)return;
  const l=b.L[lid];if(!l){location.hash=bid;return;}
  S.last=lid;save();document.title=l.t+' · '+b.name;
  const idx=b.order.indexOf(l),prev=b.order[idx-1],next=b.order[idx+1];
  const sec=[];
  const vids=l.vs||(l.v?[l.v]:[]);
  vids.forEach((v,i)=>sec.push(['v'+i,'讲课动画'+(vids.length>1?' '+(i+1):''),`<h2><span class="k">讲课动画</span>${esc(v.t||l.t)}</h2><div class="vhost" data-v="${i}"></div>`]));
  if(l.poem)l.poem.forEach((p,i)=>sec.push(['p'+i,p.t,`<h2><span class="k">${p.kind||'原文'}·注释</span>${esc(p.t)}</h2>${poemHTML(p,i)}`]));
  if(l.dlg)[].concat(l.dlg).forEach((d,i)=>sec.push(['d'+i,'对话'+(i?i+1:''),`<h2><span class="k">有声对话</span>${esc(d.t)}</h2>${dlgHTML(d,i)}`]));
  if(l.words)sec.push(['wd','单词',`<h2><span class="k">单词发音</span>${esc(l.wordsT||'本课单词')}</h2><p>点单词听发音，点例句听整句。点“全部跟读”，每个单词读两遍，跟着大声读。</p><div class="btns" style="margin:0 0 12px"><button type="button" class="btn sm" data-act="wall">全部跟读</button></div>${wordsHTML(l.words)}`]);
  if(l.cards)sec.push(['kc',l.cardsT||'重点',`<h2><span class="k">重点</span>${esc(l.cardsT||'这一课必须记住的')}</h2><div class="cards">${l.cards.map(cardHTML).join('')}</div>`]);
  if(l.html)sec.push(['hx',l.htmlT||'拓展',`<h2><span class="k">拓展</span>${esc(l.htmlT||'看一看')}</h2>${l.html}`]);
  if(l.w)[].concat(l.w).forEach((w,i)=>sec.push(['w'+i,'动手实验',`<h2><span class="k">动手</span>${esc((b.wt&&b.wt[w])||'动手试一试')}</h2><div class="wgt" data-w="${esc(w)}"></div>`]));
  if(l.ex)sec.push(['ex','题型推演',`<h2><span class="k">题型推演</span>一步一步跟着做</h2><p>先自己想一想，再点“下一步”。每一步下面的小字是“为什么这样做”。</p><div class="exl">${l.ex.map(exHTML).join('')}</div>`]);
  if(l.traps)sec.push(['tp','易错点',`<h2><span class="k">易错</span>这些坑别踩</h2><div class="traps">${l.traps.map(([w,r])=>`<div class="trap"><div class="w">${w}</div><div class="r">${r}</div></div>`).join('')}</div>`]);
  if(l.qs)sec.push(['qz','闯关',`<h2><span class="k">闯关</span>${l.qs.length} 道题</h2><div id="qzhost"><p>答对一题得 1 颗宝石。正确率 90% 以上得 ★★★，70% 以上得 ★★。做错的题会自动进错题本。</p><div class="btns"><button type="button" class="btn pink" data-act="qstart">开始闯关</button></div></div>`]);
  app.innerHTML=`<section class="lhead" style="--c:${b.color}"><div class="wrap"><p class="crumb"><a href="#home">书架</a> / <a href="#${bid}">${b.name}</a> / ${esc(l.gradeT)} · ${esc(l.unit)}</p><h1>第 ${l.n} 课　${esc(l.t)}</h1>${l.goal?`<p class="goal">${l.goal}</p>`:''}<nav class="jump" aria-label="跳到">${sec.map(s=>`<button type="button" data-jump="${s[0]}">${esc(s[1])}</button>`).join('')}</nav></div></section>
<div class="wrap">${l.say?`<div class="teacher">${TEACHER}<p><b>老师的话：</b>${l.say}</p></div>`:''}${sec.map(s=>`<section class="blk" id="b-${s[0]}">${s[2]}</section>`).join('')}
<nav class="lnav">${prev?`<a class="btn ghost sm" href="#${prev.id}">上一课：${esc(prev.t)}</a>`:'<span></span>'}${next?`<a class="btn sm" href="#${next.id}">下一课：${esc(next.t)}</a>`:`<a class="btn sm" href="#${bid}">回到目录</a>`}</nav></div>`;
  $$('.vhost',app).forEach(h=>player(h,vids[+h.dataset.v]));
  $$('.wgt',app).forEach(h=>{const f=b.widgets&&b.widgets[h.dataset.w];if(f){try{f(h,API);}catch(e){h.textContent='这个实验没加载出来。';console.error(e);}}});
  $$('.poem',app).forEach((el,i)=>bindPoem(el,l.poem[i]));
  $$('.dlg',app).forEach((el,i)=>bindDlg(el,[].concat(l.dlg)[i],l.words));
  $$('.ex',app).forEach((el,i)=>bindEx(el,l.ex[i]));
  app.onclick=e=>{
    const j=e.target.closest('[data-jump]');if(j){const t=$('#b-'+j.dataset.jump);t&&t.scrollIntoView({behavior:'smooth',block:'start'});return;}
    const a=e.target.closest('[data-act]');
    if(a&&a.dataset.act==='qstart'){quiz($('#qzhost'),l.qs.map((q,i)=>({q,lid,qi:i,bid})),{mode:'lesson',lid,bid});return;}
    if(a&&a.dataset.act==='wall'){const items=[];l.words.forEach(w=>{items.push({text:w[0],lang:'en',gap:700});items.push({text:w[0],lang:'en',gap:900});});const cards=$$('.wd',app);speakList(items,i=>{cards.forEach(c=>c.style.outline='');if(i>=0){const c=cards[i>>1];if(c){c.style.outline='3px solid var(--sun)';}}});return;}
    const sp=e.target.closest('[data-say]');if(sp){stopSpeech();speak(sp.dataset.say,{lang:sp.dataset.lang||'en'}).then(r=>{if(r===false&&!S.voice)toast('讲解声音关着，点上面的“讲解声音”打开');});return;}
  };
}
function cardHTML(c){return `<div class="kc">${c.t?`<h3>${c.t}</h3>`:''}${c.f?`<div class="fbox">${c.f}</div>`:''}${c.b?`<div class="kb">${c.b}</div>`:''}${c.ex?`<p class="kex"><b>例</b>${c.ex}</p>`:''}${c.tip?`<p class="tip">${c.tip}</p>`:''}</div>`;}
function exHTML(x){return `<div class="ex"><h3>${x.t}</h3><div class="exq">${x.q}</div>${x.fig||''}<ol class="exs">${x.s.map(s=>`<li hidden><p>${s[0]}</p>${s[1]?`<p class="why">${s[1]}</p>`:'<p class="why"></p>'}</li>`).join('')}</ol><div class="exa" hidden><b>答案：</b>${x.a}${x.m?`<p class="mnem">${x.m}</p>`:''}</div><div class="exbtn"><button type="button" class="btn sm" data-e="next">下一步</button><button type="button" class="btn sm ghost" data-e="all">全部展开</button><button type="button" class="btn sm ghost" data-e="say">听老师讲</button></div></div>`;}
function bindEx(el,x){
  const li=$$('li',el),ans=$('.exa',el),nb=$('[data-e=next]',el);let n=0;
  const upd=()=>{li.forEach((e,i)=>e.hidden=i>=n);ans.hidden=n<li.length;nb.textContent=n>=li.length?'再看一遍':'下一步（'+(n+1)+'/'+li.length+'）';};
  upd();
  el.addEventListener('click',e=>{const b=e.target.closest('[data-e]');if(!b)return;const k=b.dataset.e;
    if(k==='next'){if(n>=li.length){n=0;stopSpeech();}else n++;upd();}
    else if(k==='all'){n=li.length;upd();}
    else if(k==='say'){n=0;upd();const items=[{text:x.q}].concat(x.s.map(s=>({text:s[2]||(strip(s[0])+'。'+strip(s[1]||''))})),[{text:'答案：'+strip(x.a)+(x.m?'。'+strip(x.m):'')}]);
      speakList(items,i=>{if(i<0)return;n=Math.min(i,li.length);upd();});}
  });
}

/* ---------------- poems / classical texts ---------------- */
function markNotes(t,notes){let s=esc(t);(notes||[]).forEach(([w])=>{const k=esc(w);const i=s.indexOf(k);if(k&&i>=0&&!s.slice(0,i).includes('<u>'+k))s=s.slice(0,i)+'<u>'+k+'</u>'+s.slice(i+k.length);});return s;}
function poemHTML(p){
  return `<article class="poem"><header><p class="pa">${p.d?'〔'+esc(p.d)+'〕':''}${esc(p.a||'')}</p><div class="pbtns"><button type="button" class="btn sm" data-pp="read">朗读全文</button><button type="button" class="btn sm ghost" data-pp="slow">逐句讲解</button><button type="button" class="btn sm ghost" data-pp="tog" aria-pressed="false">遮住翻译自测</button></div></header>
${p.intro?`<p class="pintro">${p.intro}</p>`:''}<div class="plines">${p.lines.map((ln,j)=>`<div class="pl" data-j="${j}"><button type="button" class="plt" data-pl="${j}" aria-label="朗读这一句">${markNotes(ln.t,ln.n)}</button>${ln.y?`<p class="py">${ln.y}</p>`:''}${ln.n&&ln.n.length?`<p class="pn">${ln.n.map(([w,m])=>`<span><b>${esc(w)}</b>${m}</span>`).join('')}</p>`:''}</div>`).join('')}</div>
${p.sense?`<div class="psense"><b>读懂它</b>${p.sense}</div>`:''}${p.key?`<div class="pkey"><b>默写必背（点一下听）</b>${p.key.map(k=>`<span data-say="${esc(k)}" data-lang="zh" role="button" tabindex="0">${esc(k)}</span>`).join('')}</div>`:''}</article>`;
}
function bindPoem(el,p){
  const rows=$$('.pl',el);
  const hl=i=>rows.forEach((r,j)=>r.classList.toggle('reading',j===i));
  el.addEventListener('click',e=>{
    const b=e.target.closest('[data-pp]'),one=e.target.closest('[data-pl]');
    if(one){const ln=p.lines[+one.dataset.pl];speakList([{text:ln.t,rate:.85},...(ln.y?[{text:strip(ln.y)}]:[])],i=>hl(i<0?-1:+one.dataset.pl));return;}
    if(!b)return;const k=b.dataset.pp;
    if(k==='tog'){const on=el.classList.toggle('notr');b.setAttribute('aria-pressed',on?'true':'false');b.textContent=on?'显示翻译':'遮住翻译自测';}
    else if(k==='read'){const items=[{text:p.t+'。'+(p.d?p.d+'，':'')+(p.a||''),rate:.85}].concat(p.lines.map(ln=>({text:ln.t,rate:.82,gap:450})));speakList(items,i=>hl(i<=0?-1:i-1));}
    else if(k==='slow'){const items=[];p.lines.forEach(ln=>{items.push({text:ln.t,rate:.82});if(ln.y)items.push({text:'意思是：'+strip(ln.y)});});speakList(items,i=>hl(i<0?-1:Math.floor(i/(p.lines[0].y?2:1))));}
  });
}

/* ---------------- English dialogs & words ---------------- */
const enWrap=s=>String(s).split('**').map((seg,k)=>{const w=esc(seg).replace(/[A-Za-z][A-Za-z'’]*/g,m=>`<span class="w">${m}</span>`);return k%2?`<b>${w}</b>`:w;}).join('');
function dlgHTML(d){
  const first=d.lines[0][0];
  return `<article class="dlg"><header>${d.scene?`<p>${d.scene}</p>`:''}<button type="button" class="btn sm" data-dd="all" style="--c:#3b4fc4">${IC.play} 全部播放</button><button type="button" class="btn sm ghost" data-dd="slow">慢速跟读</button><button type="button" class="btn sm ghost" data-dd="zh" aria-pressed="false">遮住中文</button></header>
${d.lines.map(([sp,en,zh,note],j)=>`<div class="dl ${sp===first?'L':'R'}" data-j="${j}"><span class="who">${esc((d.who&&d.who[sp])||sp)}</span><div class="bub"><p class="en">${enWrap(en)}</p>${zh?`<p class="zh">${zh}</p>`:''}${note?`<p class="note">${note}</p>`:''}<button type="button" class="say1" data-dl="${j}" aria-label="播放这一句">${IC.play}</button></div></div>`).join('')}
<p class="tipline">点对话里的任意一个单词，可以单独听它的发音。</p></article>`;
}
function bindDlg(el,d,words){
  const rows=$$('.dl',el),first=d.lines[0][0];
  const W={};(words||[]).forEach(w=>{W[w[0].toLowerCase()]=w[2];});
  const voiceOf=sp=>sp===first?'airy':'rounded';
  const hl=i=>rows.forEach((r,j)=>r.classList.toggle('reading',j===i));
  el.addEventListener('click',e=>{
    const w=e.target.closest('.w');if(w){const t=w.textContent.replace(/’/g,"'");stopSpeech();speak(t,{lang:'en'});const m=W[t.toLowerCase()];toast(m?t+'　'+strip(m):t);return;}
    const one=e.target.closest('[data-dl]');if(one){const j=+one.dataset.dl,ln=d.lines[j];speakList([{text:ln[1],lang:'en',voice:voiceOf(ln[0])}],i=>hl(i<0?-1:j));return;}
    const b=e.target.closest('[data-dd]');if(!b)return;const k=b.dataset.dd;
    if(k==='zh'){const on=el.classList.toggle('nozh');b.setAttribute('aria-pressed',on?'true':'false');b.textContent=on?'显示中文':'遮住中文';}
    else{const slow=k==='slow';speakList(d.lines.map(ln=>({text:ln[1],lang:'en',voice:voiceOf(ln[0]),rate:slow?.75:1,gap:slow?2200:450})),i=>hl(i));}
  });
}
function wordsHTML(ws){return `<div class="words">${ws.map(([w,ph,m,ex])=>`<div class="wd"><button type="button" class="spk" data-say="${esc(w)}"><span class="ic">${IC.spk}</span><b>${esc(w)}</b>${ph?`<span class="ph">${esc(ph)}</span>`:''}</button><p>${m}</p>${ex?`<button type="button" class="wex" data-say="${esc(ex)}">${esc(ex)}</button>`:''}</div>`).join('')}</div>`;}

/* ---------------- lesson video player ---------------- */
let CURP=null;
function player(host,v){
  const st=v.steps,N=st.length;
  host.innerHTML=`<div class="vp"><div class="vstage">${v.svg}<div class="vcap${v.capCls?' '+v.capCls:''}"></div><button type="button" class="vbig">${IC.play}<span>点我开始上课</span></button></div><div class="vsub" aria-live="polite">${esc(v.intro||'一共 '+N+' 步。点播放，老师会一边讲一边画；也可以点“下一步”自己翻。')}</div>
<div class="vctl"><button type="button" class="vb" data-c="prev" aria-label="上一步">${IC.prev}</button><button type="button" class="vb main" data-c="play">${IC.play}<span>播放</span></button><button type="button" class="vb" data-c="next" aria-label="下一步">${IC.next}</button><div class="vdots">${st.map((_,k)=>`<button type="button" class="vd" data-c="dot" data-k="${k}" aria-label="第 ${k+1} 步"></button>`).join('')}</div><button type="button" class="vb" data-c="re">${IC.re}<span>重播</span></button></div></div>`;
  const svg=$('.vstage>svg',host),cap=$('.vcap',host),sub=$('.vsub',host),big=$('.vbig',host),pb=$('[data-c=play]',host),dots=$$('.vd',host),stage=$('.vstage',host);
  svg.classList.add('vs');const base=svg.getAttribute('class');
  const P={i:-1,on:false,tok:0,end:null};
  const subText=s=>s.sub||(Array.isArray(s.say)?s.say.map(x=>x[0]).join(' '):s.say);
  function show(n){
    P.i=Math.max(0,Math.min(N-1,n));const k=P.i+1;
    $$('[data-k],[data-x]',svg).forEach(e=>{const a=+(e.getAttribute('data-k')||0),x=+(e.getAttribute('data-x')||1e9),vis=k>=a&&k<x;e.classList.toggle('on',vis);e.classList.toggle('off',!vis);});
    const cl=new Set();for(let j=0;j<=P.i;j++){(st[j].cls||'').split(' ').forEach(c=>c&&cl.add(c));(st[j].rm||'').split(' ').forEach(c=>c&&cl.delete(c));}
    svg.setAttribute('class',base+' s'+k+' '+[...cl].join(' '));
    const s=st[P.i];cap.innerHTML=s.cap||'';cap.classList.toggle('on',!!s.cap);
    sub.innerHTML=esc(subText(s)).replace(/【(.+?)】/g,'<b>$1</b>');
    dots.forEach((d,j)=>{d.classList.toggle('cur',j===P.i);d.classList.toggle('done',j<P.i);});
    if(P.end){P.end.remove();P.end=null;}
  }
  function ui(){pb.innerHTML=(P.on?IC.pause:IC.play)+`<span>${P.on?'暂停':'播放'}</span>`;}
  async function say(s,my){
    const parts=Array.isArray(s.say)?s.say:[[s.say]];
    for(const [t,lang,voice] of parts){
      if(my!==P.tok)return;const t0=Date.now();
      const r=await speak(t.replace(/【|】/g,''),{lang:lang||'zh',voice});
      if(my!==P.tok||r==='stop')return;
      if(r!==true){const left=estimate(t,lang)/S.rate-(Date.now()-t0);if(left>0)await sleep(left);}
    }
  }
  async function run(){
    if(CURP&&CURP!==api)CURP.pause();CURP=api;
    const my=++P.tok;P.on=true;ui();big.hidden=true;initTTS();
    if(P.i<0||P.end)show(P.i<0||P.end?0:P.i);
    while(my===P.tok&&P.on){
      show(P.i);await say(st[P.i],my);
      if(my!==P.tok||!P.on)return;
      await sleep(st[P.i].wait||500);
      if(my!==P.tok||!P.on)return;
      if(P.i>=N-1){P.on=false;ui();finish();return;}
      P.i++;
    }
  }
  function finish(){
    const d=document.createElement('div');d.className='vend';d.innerHTML=`<h3>这一段讲完啦</h3><p>记住了吗？没记住就再看一遍，记住了就往下做题。</p><div class="btns" style="justify-content:center"><button type="button" class="btn light" data-c="re">再看一遍</button><button type="button" class="btn pink" data-c="go">往下学</button></div>`;
    stage.appendChild(d);P.end=d;
  }
  function pause(){P.on=false;P.tok++;stopSpeech();ui();}
  const api={pause};
  host.addEventListener('click',e=>{
    if(e.target.closest('.vbig')){run();return;}
    const c=e.target.closest('[data-c]');if(!c)return;const k=c.dataset.c,was=P.on;
    if(k==='play'){P.on?pause():run();}
    else if(k==='prev'||k==='next'||k==='dot'){pause();big.hidden=true;show(k==='dot'?+c.dataset.k:P.i+(k==='next'?1:-1));if(was)run();}
    else if(k==='re'){pause();P.i=0;if(P.end){P.end.remove();P.end=null;}show(0);run();}
    else if(k==='go'){if(P.end){P.end.remove();P.end=null;}const s=host.closest('.blk'),n=s&&s.nextElementSibling;n&&n.scrollIntoView({behavior:'smooth',block:'start'});}
  });
  show(0);dots.forEach(d=>d.classList.remove('cur'));
  return api;
}

/* ---------------- quiz ---------------- */
const nNum=s=>String(s).trim().replace(/[−—–﹣－]/g,'-').replace(/＋/g,'+').replace(/．|。/g,'.').replace(/[，、]/g,',').replace(/[（]/g,'(').replace(/[）]/g,')').replace(/\s+/g,'');
function numVal(s){s=s.replace(/^\+/,'');let m=s.match(/^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/);if(m)return +m[1]/+m[2];m=s.match(/^-?\d+(?:\.\d+)?$/);return m?+s:NaN;}
function checkNum(inp,a){
  let s=nNum(inp);const t=nNum(a);
  if(s===t)return true;
  const sv=numVal(s.replace(/[^0-9.\-+/]+$/,'').replace(/^[^0-9.\-+]+/,'')),tv=numVal(t);
  if(!isNaN(sv)&&!isNaN(tv))return Math.abs(sv-tv)<1e-6;
  return s.toLowerCase()===t.toLowerCase();
}
const nTxt=s=>String(s).toLowerCase().replace(/[’‘`]/g,"'").replace(/[\s，。、；;,.!?！？：:“”"《》（）()·…—\-_]/g,'');
function checkFill(inp,a){const v=nTxt(inp);return [].concat(a).some(x=>nTxt(x)===v);}
function ansText(q){
  if(q.t==='mc')return ORD[q.a]+'. '+q.o[q.a];
  if(q.t==='tf')return q.a?'对':'错';
  if(q.t==='order')return '<br>'+q.s.filter(s=>s[1]>0).sort((x,y)=>x[1]-y[1]).map(s=>s[0]).join('<br>');
  return esc([].concat(q.a)[0])+(q.u?' '+esc(q.u):'');
}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function quiz(host,list,opt){
  stopSpeech();
  let i=0,right=0,hintShown=false;const res=[];
  host.innerHTML='<div class="qzbox"></div>';const box=$('.qzbox',host);
  host.scrollIntoView({behavior:'smooth',block:'start'});
  function render(){
    const it=list[i],q=it.q;hintShown=false;let body='';
    if(q.t==='mc')body=`<div class="opts">${q.o.map((o,j)=>`<button type="button" class="opt" data-o="${j}"><span class="L">${ORD[j]}</span><span>${o}</span></button>`).join('')}</div>`;
    else if(q.t==='tf')body=`<div class="opts">${['对','错'].map((o,j)=>`<button type="button" class="opt" data-o="${j}"><span class="L">${j?'✗':'✓'}</span><span>${o}</span></button>`).join('')}</div>`;
    else if(q.t==='order'){it.sh=it.sh||shuffle(q.s.map((s,j)=>j));it.pick=[];body=`<div class="ordpick" aria-live="polite"><p class="tipline">按顺序点下面的卡片，排出正确的步骤。</p></div><div class="ord">${it.sh.map(j=>`<button type="button" class="ordc" data-p="${j}">${q.s[j][0]}</button>`).join('')}</div><div class="btns"><button type="button" class="btn sm ghost" data-q="undo">撤销一步</button><button type="button" class="btn sm" data-q="chk">检查</button></div>`;}
    else body=`<form class="qin" data-q="form"><input id="qa" autocomplete="off" enterkeyhint="done" placeholder="${q.t==='num'?'填一个数'+(q.u?'（单位 '+esc(q.u)+' 可以不写）':''):'在这里填答案'}" aria-label="答案"><button type="submit" class="btn">确定</button></form>`;
    box.innerHTML=`<div class="qtop"><span>第 ${i+1} / ${list.length} 题${it.src?' · '+esc(it.src):''}</span><div class="qbar"><i style="width:${i/list.length*100}%"></i></div><span>答对 ${right}</span></div>
<div class="qq">${q.q}</div>${q.fig||''}${body}<div class="hintp" hidden>${q.h||''}</div><div class="fbh"></div>
<div class="btns">${q.h?'<button type="button" class="btn sm ghost" data-q="hint">给我一点提示</button>':''}<button type="button" class="btn sm ghost" data-q="read">${IC.spk} 读题</button></div>`;
    const inp=$('#qa',box);if(inp&&matchMedia('(pointer:fine)').matches)inp.focus();
  }
  function answer(ok,shown){
    $$('.opt,.ordc,.qin input,.qin button,[data-q=chk],[data-q=undo]',box).forEach(b=>b.disabled=true);
    const it=list[i],q=it.q,key=it.lid+'|'+it.qi,st=bs(it.bid);
    if(ok){right++;gem(1);}
    if(!ok&&!st.wrong.includes(key))st.wrong.push(key);
    if(ok&&opt.mode==='wrong')st.wrong=st.wrong.filter(k=>k!==key);
    save();beep(ok);res.push(ok);
    $('.fbh',box).innerHTML=`<div class="fb ${ok?'y':'n'}"><h4 class="${ok?'ok':'bad'}">${ok?'答对了！+1 宝石':'这题没做对，没关系'}</h4>${ok?'':`<p><b>正确答案：</b>${ansText(q)}</p>`}${q.e?`<p>${q.e}</p>`:''}<div class="btns"><button type="button" class="btn sm" data-q="nx">${i+1<list.length?'下一题':'看成绩'}</button>${q.e?`<button type="button" class="btn sm ghost" data-q="sayx">${IC.spk} 听讲解</button>`:''}</div></div>`;
    const n=$('[data-q=nx]',box);n&&n.focus({preventScroll:true});
  }
  function finish(){
    const pct=list.length?right/list.length:0,stars=pct>=.9?3:pct>=.7?2:1;
    let extra='';
    if(opt.mode==='lesson'){const st=bs(opt.bid);if((st.stars[opt.lid]|0)<stars)st.stars[opt.lid]=stars;save();stats();extra=`<div class="bigstars">${'★'.repeat(stars)}<span style="opacity:.25">${'★'.repeat(3-stars)}</span></div>`;}
    if(opt.mode==='exam'){const sc=Math.round(pct*100);const st=bs(opt.bid);st.best=Math.max(st.best|0,sc);save();extra=`<p>历史最高分 ${st.best} 分</p>`;}
    if(pct>=.9)burst();
    box.innerHTML=`<div class="result"><p class="sc">${opt.mode==='exam'?Math.round(pct*100)+' 分':right+' / '+list.length}</p>${extra}<p>${pct>=.9?'太厉害了！这一关你已经吃透了。':pct>=.7?'很不错！把错的那几道再看看解析，下次冲三星。':'别灰心，先回到上面再看一遍讲课动画和推演，然后再来一次。每多做一次，就多会一点。'}</p>
<div class="btns" style="justify-content:center"><button type="button" class="btn" data-q="again">再来一次</button>${res.includes(false)?'<a class="btn ghost" href="#wrong">去错题本</a>':''}${opt.back?`<a class="btn ghost" href="${opt.back}">返回</a>`:''}</div></div>`;
  }
  box.addEventListener('click',e=>{
    const it=list[i],q=it&&it.q;
    const o=e.target.closest('[data-o]');
    if(o&&!o.disabled){const j=+o.dataset.o,ok=q.t==='tf'?(j===0)===!!q.a:j===q.a;o.classList.add(ok?'right':'wrong');if(!ok){const c=q.t==='tf'?(q.a?0:1):q.a;const cb=$(`[data-o="${c}"]`,box);cb&&cb.classList.add('right');}answer(ok);return;}
    const p=e.target.closest('[data-p]');
    if(p&&!p.disabled){it.pick.push(+p.dataset.p);p.disabled=true;$('.ordpick',box).innerHTML=it.pick.map(j=>`<p>${q.s[j][0]}</p>`).join('');return;}
    const b=e.target.closest('[data-q]');if(!b)return;const k=b.dataset.q;
    if(k==='hint'){$('.hintp',box).hidden=false;}
    else if(k==='read'){stopSpeech();speak(strip(q.q)+(q.o?'。'+q.o.map((x,j)=>ORD[j]+'，'+strip(x)).join('。'):''));}
    else if(k==='sayx'){stopSpeech();speak(strip(q.e));}
    else if(k==='undo'){const j=it.pick.pop();if(j!=null){const c=$(`[data-p="${j}"]`,box);c&&(c.disabled=false);$('.ordpick',box).innerHTML=it.pick.length?it.pick.map(j=>`<p>${q.s[j][0]}</p>`).join(''):'<p class="tipline">按顺序点下面的卡片，排出正确的步骤。</p>';}}
    else if(k==='chk'){const need=q.s.filter(s=>s[1]>0).map(s=>s[1]).sort((a,b)=>a-b);const got=it.pick.map(j=>q.s[j][1]);const ok=got.length===need.length&&got.every((r,j)=>r===need[j]);answer(ok);}
    else if(k==='nx'){stopSpeech();i++;if(i<list.length)render();else finish();box.scrollIntoView({behavior:'smooth',block:'nearest'});}
    else if(k==='again'){i=0;right=0;res.length=0;list=opt.redo?opt.redo():list;list.forEach(x=>{delete x.sh;});render();}
  });
  box.addEventListener('submit',e=>{e.preventDefault();const inp=$('#qa',box);if(!inp||inp.disabled)return;const v=inp.value.trim();if(!v){toast('先填上答案再确定');return;}const q=list[i].q;const ok=q.t==='num'?[].concat(q.a).some(a=>checkNum(v,a)):checkFill(v,q.a);answer(ok);});
  render();
}

/* ---------------- exam, wrong book, plan ---------------- */
async function examView(bid){
  const sh=SHELF.find(x=>x.id===bid);setColor(sh.color);app.innerHTML='<p class="loading wrap">正在出卷……</p>';
  let b;try{b=await loadBook(bid);}catch(e){app.innerHTML='<p class="loading wrap">没加载出来，刷新再试一次。</p>';return;}
  if(!b.exam){location.hash=bid;return;}
  const make=()=>{const ls=b.order.filter(l=>l.grade===b.exam.g&&l.qs&&l.qs.length);const per=Math.max(1,Math.ceil((b.exam.n||20)/ls.length));let out=[];ls.forEach(l=>{shuffle(l.qs.map((q,i)=>i)).slice(0,per).forEach(i=>out.push({q:l.qs[i],lid:l.id,qi:i,bid,src:l.t}));});return shuffle(out).slice(0,b.exam.n||20);};
  document.title=b.exam.t;
  app.innerHTML=`<section class="lhead" style="--c:${b.color}"><div class="wrap"><p class="crumb"><a href="#home">书架</a> / <a href="#${bid}">${b.name}</a></p><h1>${esc(b.exam.t)}</h1><p class="goal">从每一课里随机抽题，满分 100 分。每次抽到的题都不一样，可以反复练。做错的题自动进错题本。</p></div></section><div class="wrap blk"><div id="exhost"></div></div>`;
  quiz($('#exhost'),make(),{mode:'exam',bid,back:'#'+bid,redo:make});
}
async function wrongView(){
  setColor('#e8457a');document.title='错题本 · 学习书架';
  const rows=SHELF.map(s=>({s,n:bs(s.id).wrong.length}));
  app.innerHTML=`<section class="lhead" style="--c:#e8457a"><div class="wrap"><p class="crumb"><a href="#home">书架</a> / 错题本</p><h1>错题本</h1><p class="goal">做错的题会自动收到这里。重新做对一次，它就会从错题本里拿出去。每天先清几道错题，再学新课。</p></div></section>
<div class="wrap blk"><div class="wlist">${rows.map(({s,n})=>`<div class="wrow"><span><b>${s.name}</b>　${n?n+' 道错题':'没有错题，真棒'}</span>${n?`<button type="button" class="btn sm" style="--c:${s.color}" data-redo="${s.id}">重做这 ${n} 道</button>`:''}</div>`).join('')}</div><div id="whost" style="margin-top:20px"></div></div>`;
  app.onclick=async e=>{const b=e.target.closest('[data-redo]');if(!b)return;const id=b.dataset.redo;let bk;try{bk=await loadBook(id);}catch(err){toast('没加载出来，再点一次');return;}
    const list=bs(id).wrong.map(k=>{const [lid,qi]=k.split('|');const l=bk.L[lid],q=l&&l.qs&&l.qs[+qi];return q?{q,lid,qi:+qi,bid:id,src:l.t}:null;}).filter(Boolean);
    bs(id).wrong=list.map(x=>x.lid+'|'+x.qi);save();
    if(!list.length){toast('这本书的错题都清完了');route();return;}
    setColor(bk.color);quiz($('#whost'),list,{mode:'wrong',bid:id,back:'#wrong',redo:()=>bs(id).wrong.map(k=>{const [lid,qi]=k.split('|');const l=bk.L[lid],q=l&&l.qs&&l.qs[+qi];return q?{q,lid,qi:+qi,bid:id,src:l.t}:null;}).filter(Boolean)});};
}
function planView(){
  setColor('#0f6c73');document.title='给家长 · 学习书架';
  const W=[['第 1 周','12/17 – 12/23','数学：图形与坐标、一元一次不等式（最容易拿分，先找回信心）；物理：电荷与电流、电流的测量；英语：一般过去时；语文：唐诗五首、《三峡》默写。'],
  ['第 2 周','12/24 – 12/30','数学：三角形与全等证明（最难，放在状态好的时候）；物理：电阻与变阻器、电压；英语：比较级和最高级；语文：短文二篇、《与朱元思书》、说明文阅读答题。'],
  ['第 3 周','12/31 – 1/6','数学：等腰三角形、勾股定理；物理：欧姆定律、串并联计算；英语：一般将来时、情态动词；语文：《孟子》三章、《愚公移山》、《周亚夫军细柳》、诗词五首。'],
  ['第 4 周','1/7 – 1/13','数学：一次函数；物理：声音、光的反射和折射、透镜；英语：时态变形机综合练习；语文：新闻阅读、记叙文和散文阅读、名著。'],
  ['第 5 周','1/14 – 期末','每科做 2 到 3 次“期末模拟卷”，错题本清零；语文古诗文默写每天过一遍。'],
  ['寒假','期末后','每科学“七年级补基础”那一组：数学方程和乘法公式，物理密度、速度、力和压强，英语三种基本时态，语文七年级古诗文。']];
  app.innerHTML=`<section class="lhead" style="--c:#0f6c73"><div class="wrap"><p class="crumb"><a href="#home">书架</a> / 给家长</p><h1>给家长的一页说明</h1><p class="goal">基础薄弱的孩子，最怕一上来就做难题。这套书的顺序是：先看动画听懂，再跟着推演做一遍，最后自己闯关。</p></div></section>
<div class="wrap blk plan">
<h3>每一课怎么学（20 到 25 分钟）</h3><ol><li><b>讲课动画</b>（5 分钟）：点“开始上课”，老师一边讲一边画，下面有字幕。没听懂就点“上一步”。</li><li><b>重点卡</b>（3 分钟）：公式和口诀让孩子大声读一遍。</li><li><b>题型推演</b>（7 分钟）：先遮住步骤自己想，再一步一步点开。可以点“听老师讲”。</li><li><b>动手实验</b>（3 分钟）：物理和数学的小实验，拖一拖、点一点。</li><li><b>闯关</b>（7 分钟）：拿到 ★★★ 再学下一课。没到就回去再看一遍。</li></ol>
<h3>每天的安排</h3><ul><li>放学后 40 分钟：两门课各学一节。周末可以多学一节，再清一次错题本。</li><li>语文古诗文和英语单词适合早上读：打开对应的课，点“朗读全文”或“全部跟读”，跟着念两遍。</li><li>每次开始先做错题本里的 3 到 5 道。</li></ul>
<h3>离期末五周的计划</h3><div class="weeks">${W.map(w=>`<div class="week"><span><b>${w[0]}</b><br><small>${w[1]}</small></span><span>${w[2]}</span></div>`).join('')}</div>
<h3>陪孩子的几个小建议</h3><ul><li>多夸“过程”：“你这一步推得很清楚”比“你真聪明”更管用。</li><li>错了先问“你是怎么想的”，再一起看解析。很多错不是不会，是步骤跳了。</li><li>一次只盯一个目标，比如“这周把欧姆定律计算题拿下”。</li><li>拿到 ★★★ 和宝石时一起庆祝，连续学习天数可以换一个小奖励。</li></ul>
<h3>关于声音和进度</h3><ul><li>讲课声音要在页面上点一下才会出来。iPhone 如果没声音，看看侧面的静音开关有没有打开，再把音量调大。</li><li>右上角“讲解声音”可以关掉声音，只看字幕；“语速”可以调慢。</li><li>星星、宝石和错题本存在这台设备的浏览器里，换手机就看不到了，尽量固定用一台设备。</li></ul>
<h3>关于教材版本</h3><ul><li>杭州初中的物理在《科学》（浙教版）里，这本书只讲其中的物理部分。</li><li>英语按人教版的语法和话题编排，语文按统编版。新版课本每年都有小调整，如果哪一课和孩子课本对不上，以课本为准。</li></ul></div>`;
}

/* ---------------- router ---------------- */
function route(){
  stopSpeech();if(CURP){CURP.pause();CURP=null;}app.onclick=null;
  const h=decodeURIComponent(location.hash.slice(1))||'home';
  window.scrollTo(0,0);
  if(h==='wrong')return wrongView();
  if(h==='plan')return planView();
  if(SHELF.some(b=>b.id===h))return bookView(h);
  const m=h.match(/^(sx|yw|yy|wl)-([a-z0-9-]+)$/);
  if(m)return m[2]==='exam'?examView(m[1]):lessonView(m[1],h);
  home();
}

/* ---------------- header ---------------- */
$('#voice').addEventListener('click',()=>{S.voice=!S.voice;if(!S.voice)stopSpeech();save();stats();toast(S.voice?'讲解声音已打开':'讲解声音已关闭，只看字幕');});
$('#rate').addEventListener('change',e=>{S.rate=+e.target.value||1;save();try{SP.c&&SP.c.setRate&&SP.c.setRate(S.rate);}catch(err){}});
addEventListener('pointerdown',()=>{initTTS();audio();},{once:true,capture:true});
addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){const t=e.target.closest&&e.target.closest('[data-say][role=button]');if(t){e.preventDefault();t.click();}}});
addEventListener('hashchange',route);

const API={speak,stopSpeech,speakList,beep,burst,toast,esc,$,$$,sleep,gem,audio,strip,IC,get S(){return S;},save,stats};
window.XX={reg,api:API};
initTTS();stats();route();
}
