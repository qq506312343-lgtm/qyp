(()=>{
'use strict';
const A=XX.api,$=A.$,$$=A.$$,esc=A.esc;
const W={};let BK=null;
const INK='#2b3a40';
/* ---------- svg helpers ---------- */
const bg='<rect width="640" height="360" fill="#fdf8ec"/>';
const COL={s:'#2b5d9a',h:'#d63c45',v:'#d9661c',t:'#13895a',r:'#d63c45',b:'#2b5d9a',g:'#13895a',o:'#d9661c',p:'#a23d9c'};
const mk=s=>s.replace(/\[(\w)\|([^\]]+)\]/g,(m,c,t)=>`<tspan fill="${COL[c]}" font-weight="700">${t}</tspan>`);
const tx=(x,y,s,o={})=>`<text x="${x}" y="${y}" font-size="${o.fs||22}" text-anchor="${o.a||'middle'}" fill="${o.c||INK}"${o.e?' class="te"':o.f?' class="tf"':''}${o.k?` data-k="${o.k}"`:''}${o.x?` data-x="${o.x}"`:''}${o.an?` data-a="${o.an}"`:''}>${mk(s)}</text>`;
const box=(x,y,w,h,f='#fff',o='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="${f}" stroke="#e5dcc5" stroke-width="2"${o}/>`;
const pill=(x,y,t,f='#fff',o={})=>{const w=o.w||Math.max(60,t.replace(/\[\w\|([^\]]+)\]/g,'$1').length*(o.e?13:19)+30);return `<g${o.k?` data-k="${o.k}"`:''}${o.x?` data-x="${o.x}"`:''}${o.an?` data-a="${o.an}"`:''}><rect x="${x-w/2}" y="${y-24}" width="${w}" height="38" rx="19" fill="${f}" stroke="${INK}" stroke-opacity=".25" stroke-width="2"/>${tx(x,y+2,t,{fs:o.fs||19,e:o.e})}</g>`;};
const arr=(x1,y1,x2,y2,c='#d63c45')=>{const a=Math.atan2(y2-y1,x2-x1),L=12,p1=[x2-L*Math.cos(a-.45),y2-L*Math.sin(a-.45)],p2=[x2-L*Math.cos(a+.45),y2-L*Math.sin(a+.45)];return `<path d="M${x1} ${y1}L${x2} ${y2}M${p1[0].toFixed(1)} ${p1[1].toFixed(1)}L${x2} ${y2}L${p2[0].toFixed(1)} ${p2[1].toFixed(1)}" stroke="${c}" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;};
const tline=(y,mark)=>`<path d="M60 ${y}H584" stroke="${INK}" stroke-width="3"/><path d="M576 ${y-8}l12 8-12 8z" fill="${INK}"/>`+[['过去',160],['现在',320],['将来',480]].map(([t,x])=>`<circle cx="${x}" cy="${y}" r="${t===mark?11:6}" fill="${t===mark?'#d63c45':INK}"${t===mark?' class="pulse"':''}/><text x="${x}" y="${y+32}" font-size="18" text-anchor="middle" fill="${t===mark?'#d63c45':INK}"${t===mark?' font-weight="700"':''}>${t}</text>`).join('');
const kid=(x,y,c='#3b4fc4',hair='#3a2a20',girl)=>`<g><path d="M${x-30} ${y+70}q30-44 60 0z" fill="${c}"/><circle cx="${x}" cy="${y}" r="26" fill="#ffe2c6"/>${girl?`<path d="M${x-28} ${y+4}q-2-34 28-34t28 34q-6-20-28-22t-28 22z" fill="${hair}"/><path d="M${x-28} ${y}v26M${x+28} ${y}v26" stroke="${hair}" stroke-width="7" stroke-linecap="round"/>`:`<path d="M${x-27} ${y-4}q0-28 27-28t27 28q-10-12-27-12t-27 12z" fill="${hair}"/>`}<circle cx="${x-9}" cy="${y+2}" r="3" fill="${INK}"/><circle cx="${x+9}" cy="${y+2}" r="3" fill="${INK}"/><path d="M${x-8} ${y+12}q8 7 16 0" stroke="#c0563a" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>`;
const bubble=(x,y,w,h,s,o={})=>`<g${o.k?` data-k="${o.k}"`:''}${o.x?` data-x="${o.x}"`:''} data-a="${o.an||'pop'}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="#fff" stroke="${INK}" stroke-opacity=".25" stroke-width="2"/><path d="M${o.tail==='r'?x+w-40:x+30} ${y+h-1}l${o.tail==='r'?14:-6} 18 10-18" fill="#fff" stroke="${INK}" stroke-opacity=".25" stroke-width="2"/><rect x="${o.tail==='r'?x+w-44:x+24}" y="${y+h-4}" width="30" height="6" fill="#fff"/>${tx(x+w/2,y+h/2+8,s,{fs:o.fs||22,e:!o.zh})}</g>`;
const CSS=`.demo.one{grid-template-columns:minmax(0,1fr)}
.c-s{color:light-dark(#2b5d9a,#8fb8ff)}.c-h{color:light-dark(#c62f3a,#ff8a8f)}.c-v{color:light-dark(#c2560f,#ffb070)}.c-t{color:light-dark(#13895a,#6fdcaa)}
.c-s,.c-h,.c-v,.c-t{font-weight:700}
.tmrow{display:grid;grid-template-columns:3em minmax(0,1fr);align-items:center;gap:6px}
.tmrow>b{font-size:15px}.tmrow .seg{margin:3px 0}
.en-f,.tmrow .seg button,.irc .b,.irc .f,.cmp .row{font-family:"Fredoka",system-ui,sans-serif}
.tmout{padding:16px 18px}
.tsent{font-family:"Fredoka",system-ui,sans-serif;font-size:clamp(22px,3.4vw,32px);line-height:1.35;margin:2px 0 6px;font-weight:500}
.tzh{color:var(--soft);margin:0 0 6px;font-size:17px}
.tans{font-family:"Fredoka",system-ui,sans-serif;font-size:19px;margin:6px 0}
.tsteps{margin:10px 0 4px;padding-left:1.4em}.tsteps li{margin:5px 0}
.tmout input,.dcbox input{font:500 20px "Fredoka",system-ui,sans-serif;min-height:48px;border-radius:12px;border:2px solid var(--line);background:var(--bg);color:inherit;padding:0 12px;width:100%;box-sizing:border-box}
.tform,.dform{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;margin:10px 0}
.fbx{margin:8px 0;font-size:16px}
.irc{text-align:center;padding:16px 12px;border-radius:16px;background:var(--bg);border:2px dashed var(--line)}
.irc .b{font-size:clamp(34px,6vw,48px);font-weight:600;line-height:1.2}
.irc .z{color:var(--soft);margin:2px 0 10px}
.irc .f{display:flex;justify-content:center;gap:clamp(14px,4vw,40px);font-size:clamp(22px,4vw,30px);flex-wrap:wrap}
.irc .f span{display:flex;flex-direction:column;align-items:center;min-width:4.5em}
.irc .f small{font-family:inherit;font-size:13px;color:var(--soft)}
.irc.hide .f b{filter:blur(9px);opacity:.5}
.irg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:10px 0}
.irg label{display:grid;gap:4px;font-size:14px}
.irg input{font:500 19px "Fredoka",system-ui,sans-serif;min-height:46px;border-radius:12px;border:2px solid var(--line);background:var(--bg);color:inherit;padding:0 10px}
.cmp .row{display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;font-size:clamp(22px,4.4vw,34px);margin:8px 0}
.cmp .row i{font-style:normal;color:var(--soft);font-size:.7em}
.cmp .rule{display:inline-block;background:var(--tint);border-radius:99px;padding:4px 14px;font-weight:700;color:var(--c)}
.cmp .exs p{margin:6px 0}
.cmp .exs button,.tmout .lnk{border:0;background:none;color:inherit;font:inherit;text-align:left;padding:4px 0;min-height:44px;cursor:pointer}
.cmp .exs button:hover{text-decoration:underline}
.dcbox .cnt{font-size:14px;color:var(--soft)}
.dcbox .wr{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.ok-t{color:var(--ok);font-weight:700}.bad-t{color:var(--bad);font-weight:700}`;

/* ---------- widget: tense machine ---------- */
const SUBJ=[['I','我',1,'you',2],['You','你',2,'I',1],['He','他',3,'he',3],['She','她',3,'she',3],['We','我们',2,'we',2],['They','他们',2,'they',2],['Tom','汤姆',3,'he',3],['My parents','我的父母',2,'they',2]];
const VB=[
['play','plays','playing','played','played','football','踢足球','直接加 s','直接加 ing','规则变化，直接加 ed'],
['go','goes','going','went','gone','to school','去上学','o 结尾加 es','直接加 ing','不规则：go → went → gone'],
['eat','eats','eating','ate','eaten','breakfast','吃早饭','直接加 s','直接加 ing','不规则：eat → ate → eaten'],
['study','studies','studying','studied','studied','English','学英语','辅音字母 + y 结尾，变 y 为 i 加 es','直接加 ing，y 不变','辅音字母 + y 结尾，变 y 为 i 加 ed'],
['watch','watches','watching','watched','watched','TV','看电视','ch 结尾加 es','直接加 ing','规则变化，直接加 ed'],
['have','has','having','had','had','lunch','吃午饭','have 的三单是 has（特殊）','去掉 e 加 ing','不规则：have → had → had'],
['do','does','doing','did','done','homework','做作业','o 结尾加 es','直接加 ing','不规则：do → did → done'],
['write','writes','writing','wrote','written','a letter','写信','直接加 s','去掉 e 加 ing','不规则：write → wrote → written'],
['swim','swims','swimming','swam','swum','in the river','在河里游泳','直接加 s','双写 m 再加 ing','不规则：swim → swam → swum'],
['run','runs','running','ran','run','in the park','在公园跑步','直接加 s','双写 n 再加 ing','不规则：run → ran → run'],
['buy','buys','buying','bought','bought','some apples','买苹果','元音字母 + y 结尾，直接加 s','直接加 ing','不规则：buy → bought → bought'],
['read','reads','reading','read','read','the newspaper','看报纸','直接加 s','直接加 ing','不规则：read → read → read（拼写不变，读音变成 /red/）']];
const TN=[['pres','一般现在时'],['prog','现在进行时'],['past','一般过去时'],['fut','一般将来时'],['perf','现在完成时']];
const FM=[['aff','肯定句'],['neg','否定句'],['q','一般疑问句']];
const BE={1:'am',2:'are',3:'is'},BEN={1:'am not',2:"aren't",3:"isn't"};
const cap=s=>s[0].toUpperCase()+s.slice(1);
function build(si,vi,ti,fi){
  const [S0,Sz,P,aS,aP]=SUBJ[si],v=VB[vi],t=TN[ti][0],f=FM[fi][0],vz=v[6],P3=P===3;
  const sq=(S0==='I'||S0==='Tom')?S0:S0.toLowerCase();
  let obj=v[5];const any=f!=='aff'&&/^some /.test(obj);if(any)obj=obj.replace(/^some /,'any ');
  const parts=[],st=[];let ans='',zh='',alt='';
  const P_=(x,c)=>parts.push([x,c||'']);
  const subj=()=>P_(f==='q'?sq:S0,'s');
  if(t==='pres'){
    st.push('看时间词 <b>every day</b>（每天）：经常做的事、习惯 → <b>一般现在时</b>。');
    st.push(P3?`主语 <b>${S0}</b> 是第三人称单数（简称“三单”）。`:`主语 <b>${S0}</b> 不是三单。`);
    if(f==='aff'){subj();P_(P3?v[1]:v[0],'v');st.push(P3?`三单的肯定句，动词要变：${v[0]} → <b>${v[1]}</b>（${v[7]}）。`:`动词用原形 <b>${v[0]}</b>。`);}
    else if(f==='neg'){subj();P_(P3?"doesn't":"don't",'h');P_(v[0],'v');st.push(`否定句请助动词 ${P3?'does':'do'} 帮忙：<b>${P3?"doesn't":"don't"} + 动词原形</b>。`+(P3?`三单的 s 已经跑到 does 身上了，所以 ${v[1]} 要变回 <b>${v[0]}</b>。`:''));}
    else{P_(P3?'Does':'Do','h');subj();P_(v[0],'v');st.push(`一般疑问句：把 <b>${P3?'Does':'Do'}</b> 放到句首，动词用原形 <b>${v[0]}</b>。`);ans=`Yes, ${aS} ${aP===3?'does':'do'}. / No, ${aS} ${aP===3?"doesn't":"don't"}.`;}
    P_(obj);P_('every day','t');
    zh={aff:`${Sz}每天${vz}。`,neg:`${Sz}不是每天都${vz}。`,q:`${Sz}每天都${vz}吗？`}[f];
  }else if(t==='prog'){
    st.push('看时间词 <b>now</b>（现在）：此刻正在做 → <b>现在进行时</b>，结构是 <b>be + 动词-ing</b>。');
    st.push(`主语是 <b>${S0}</b>，be 用 <b>${BE[P]}</b>（我用 am，你用 are，is 跟着他她它，复数全用 are）。`);
    st.push(`${v[0]} → <b>${v[2]}</b>（${v[8]}）。`);
    if(f==='aff'){subj();P_(BE[P],'h');}
    else if(f==='neg'){subj();P_(BEN[P],'h');st.push(`否定句在 be 后面加 not：<b>${BEN[P]}</b>。`);}
    else{P_(cap(BE[P]),'h');subj();st.push(`一般疑问句把 <b>${cap(BE[P])}</b> 提到句首。`);ans=`Yes, ${aS} ${BE[aP]}. / ${aP===1?"No, I'm not.":`No, ${aS} ${BEN[aP]}.`}`;}
    P_(v[2],'v');P_(obj);P_('now','t');
    const zai=/^在/.test(vz)?'':'在';zh={aff:`${Sz}现在正${zai}${vz}。`,neg:`${Sz}现在没${zai}${vz}。`,q:`${Sz}现在正${zai}${vz}吗？`}[f];
  }else if(t==='past'){
    st.push('看时间词 <b>yesterday</b>（昨天）：过去发生的事 → <b>一般过去时</b>。');
    if(f==='aff'){subj();P_(v[3],'v');st.push(`动词变过去式：${v[0]} → <b>${v[3]}</b>（${v[9]}）。不管主语是谁，过去式都一样。`);}
    else if(f==='neg'){subj();P_("didn't",'h');P_(v[0],'v');st.push(`否定句请 did 帮忙：<b>didn't + 动词原形</b>。did 已经表示“过去”了，所以 ${v[3]} 要变回 <b>${v[0]}</b>。`);}
    else{P_('Did','h');subj();P_(v[0],'v');st.push(`一般疑问句把 <b>Did</b> 放到句首，动词还原成 <b>${v[0]}</b>。`);ans=`Yes, ${aS} did. / No, ${aS} didn't.`;}
    P_(obj);P_('yesterday','t');
    zh={aff:`${Sz}昨天${vz}了。`,neg:`${Sz}昨天没有${vz}。`,q:`${Sz}昨天${vz}了吗？`}[f];
  }else if(t==='fut'){
    st.push('看时间词 <b>tomorrow</b>（明天）：将来的事 → <b>一般将来时</b>，结构是 <b>will + 动词原形</b>。');
    st.push('will 对所有主语都一样，后面的动词永远用原形。');
    if(f==='aff'){subj();P_('will','h');alt=`也可以说：${S0} ${BE[P]} going to ${v[0]} ${obj} tomorrow.（be going to 表示打算）`;}
    else if(f==='neg'){subj();P_("won't",'h');st.push("否定句在 will 后面加 not，缩写成 <b>won't</b>。");alt=`也可以说：${S0} ${BEN[P]} going to ${v[0]} ${obj} tomorrow.`;}
    else{P_('Will','h');subj();st.push('一般疑问句把 <b>Will</b> 提到句首。');ans=`Yes, ${aS} will. / No, ${aS} won't.`;alt=`也可以说：${cap(BE[P])} ${sq} going to ${v[0]} ${obj} tomorrow?`;}
    P_(v[0],'v');P_(obj);P_('tomorrow','t');
    zh={aff:`${Sz}明天会${vz}。`,neg:`${Sz}明天不会${vz}。`,q:`${Sz}明天会${vz}吗？`}[f];
  }else{
    const hv=P3?'has':'have';
    st.push('<b>现在完成时 = have / has + 过去分词</b>，表示“已经做了、到现在为止”。');
    st.push(P3?`主语 <b>${S0}</b> 是三单，用 <b>has</b>。`:`主语 <b>${S0}</b> 不是三单，用 <b>have</b>。`);
    st.push(`${v[0]} 的过去分词是 <b>${v[4]}</b>（${/^规则/.test(v[9])||/^辅音/.test(v[9])?'规则动词，过去分词和过去式一样':v[9]}）。`);
    if(f==='aff'){subj();P_(hv,'h');P_('already','t');P_(v[4],'v');P_(obj);st.push('肯定句常用 <b>already</b>（已经），放在 have / has 和过去分词中间。');}
    else if(f==='neg'){subj();P_(hv+"n't",'h');P_(v[4],'v');P_(obj);P_('yet','t');st.push(`否定句在 ${hv} 后面加 not（${hv}n't），句末常用 <b>yet</b>（还）。`);}
    else{P_(cap(hv),'h');subj();P_(v[4],'v');P_(obj);P_('yet','t');st.push(`一般疑问句把 <b>${cap(hv)}</b> 提到句首，句末常用 <b>yet</b>（已经）。`);ans=`Yes, ${aS} ${aP===3?'has':'have'}. / No, ${aS} ${aP===3?"hasn't":"haven't"}.`;}
    zh={aff:`${Sz}已经${vz}了。`,neg:`${Sz}还没有${vz}。`,q:`${Sz}已经${vz}了吗？`}[f];
  }
  if(any)st.push('否定句和疑问句里，<b>some</b> 要改成 <b>any</b>。');
  if(f==='q')st.push('最后把句号改成问号。');
  const end=f==='q'?'?':'.';
  const plain=cap(parts.map(p=>p[0]).join(' '))+end;
  const html=parts.map(([x,c],i)=>{const s=i===0?cap(x):x;return c?`<span class="c-${c}">${esc(s)}</span>`:esc(s);}).join(' ')+end;
  return {plain,html,st,ans,zh,alt};
}
const nz=s=>String(s).toLowerCase().replace(/[’‘`]/g,"'").replace(/won't/g,'will not').replace(/can't/g,'can not').replace(/n't/g,' not').replace(/'m\b/g,' am').replace(/'re\b/g,' are').replace(/[.,!?;:"]/g,' ').replace(/\s+/g,' ').trim();
W.tense=(el)=>{
  let si=2,vi=0,ti=0,fi=0,test=null;
  const row=(g,arr,cur,lab)=>`<div class="tmrow"><b>${lab}</b><div class="seg" data-g="${g}">${arr.map((x,i)=>`<button type="button" data-i="${i}" aria-pressed="${i===cur}">${esc(x)}</button>`).join('')}</div></div>`;
  el.innerHTML=`<div class="demo one"><div class="ctrl"><h3>时态变形机</h3><p>选主语、动词、时态和句型，看句子怎么一步一步“变”出来。颜色：<span class="c-s">主语</span>　<span class="c-h">助动词 / be</span>　<span class="c-v">动词</span>　<span class="c-t">时间词</span></p>
${row('s',SUBJ.map(s=>s[0]),si,'主语')}${row('v',VB.map(v=>v[0]),vi,'动词')}${row('t',TN.map(t=>t[1]),ti,'时态')}${row('f',FM.map(f=>f[1]),fi,'句型')}</div>
<div class="stage tmout" aria-live="polite"></div></div>`;
  const out=$('.tmout',el);
  const sync=()=>{[['s',si],['v',vi],['t',ti],['f',fi]].forEach(([g,c])=>$$(`[data-g="${g}"] button`,el).forEach((b,i)=>b.setAttribute('aria-pressed',i===c?'true':'false')));};
  const draw=()=>{
    if(test){const r=test.r;out.innerHTML=`<p class="tzh" style="font-size:20px;color:inherit"><b>${r.zh}</b></p><p>用<b>${TN[test.t][1]}</b>写出这句话的<b>${FM[test.f][1]}</b>。</p><form class="tform"><input id="tmIn" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" aria-label="写出句子" placeholder="在这里写英语句子"><button class="btn" type="submit">检查</button></form><div class="fbx"></div><div class="btns"><button type="button" class="btn sm ghost" data-tm="peek">看答案</button><button type="button" class="btn sm ghost" data-tm="next">换一题</button><button type="button" class="btn sm ghost" data-tm="back">回到变形机</button></div>`;return;}
    const r=build(si,vi,ti,fi);
    out.innerHTML=`<p class="tsent">${r.html}</p><p class="tzh">${r.zh}</p>${r.ans?`<p class="tans">答：${esc(r.ans)}</p>`:''}<p style="margin:12px 0 0"><b>一步一步推出来：</b></p><ol class="tsteps">${r.st.map(s=>`<li>${s}</li>`).join('')}</ol>${r.alt?`<p class="tipline en-f">${esc(r.alt)}</p>`:''}<div class="btns"><button type="button" class="btn sm" data-say="${esc(r.plain)}">${A.IC.spk} 读句子</button>${r.ans?`<button type="button" class="btn sm ghost" data-say="${esc(r.ans.replace(' / ',' '))}">${A.IC.spk} 读答语</button>`:''}<button type="button" class="btn sm ghost" data-tm="test">考考我</button></div>`;
  };
  const newTest=()=>{const R=n=>Math.floor(Math.random()*n);const s=R(SUBJ.length),v=R(VB.length),t=R(TN.length),f=R(FM.length);test={s,v,t,f,r:build(s,v,t,f),tries:0};};
  el.addEventListener('click',e=>{
    const b=e.target.closest('[data-g] button');
    if(b){const g=b.closest('[data-g]').dataset.g,i=+b.dataset.i;if(g==='s')si=i;else if(g==='v')vi=i;else if(g==='t')ti=i;else fi=i;test=null;sync();draw();return;}
    const t=e.target.closest('[data-tm]');if(!t)return;const k=t.dataset.tm;
    if(k==='test'||k==='next'){newTest();draw();const i=$('#tmIn',el);i&&matchMedia('(pointer:fine)').matches&&i.focus();}
    else if(k==='back'){test=null;draw();}
    else if(k==='peek'&&test){$('.fbx',el).innerHTML=`<p>答案：<b class="en-f">${esc(test.r.plain)}</b></p><button type="button" class="lnk" data-tm="show">点这里看一步一步的推导</button>`;}
    else if(k==='show'&&test){si=test.s;vi=test.v;ti=test.t;fi=test.f;test=null;sync();draw();}
  });
  el.addEventListener('submit',e=>{e.preventDefault();if(!test)return;const v=$('#tmIn',el).value;if(!v.trim()){A.toast('先写句子再检查');return;}
    const ok=nz(v)===nz(test.r.plain);A.beep(ok);test.tries++;
    if(ok){A.gem(1);$('.fbx',el).innerHTML=`<p class="ok-t">完全正确！+1 宝石</p><p class="en-f">${esc(test.r.plain)}</p>`;A.speak(test.r.plain,{lang:'en'});}
    else $('.fbx',el).innerHTML=`<p class="bad-t">还不对，再检查一下：主语、助动词、动词的形式、时间词。</p>${test.tries>=2?`<p>正确答案：<b class="en-f">${esc(test.r.plain)}</b></p>`:''}`;
  });
  draw();
};

/* ---------- widget: irregular verb flash cards ---------- */
const IRR=[
['cut','cut','cut','切；剪','AAA'],['put','put','put','放','AAA'],['let','let','let','让','AAA'],['read','read','read','读（过去式读 /red/）','AAA'],['hit','hit','hit','打；击','AAA'],['cost','cost','cost','花费（钱）','AAA'],['hurt','hurt','hurt','使受伤','AAA'],
['buy','bought','bought','买','ABB'],['bring','brought','brought','带来','ABB'],['think','thought','thought','想；认为','ABB'],['teach','taught','taught','教','ABB'],['catch','caught','caught','抓住；赶上','ABB'],['feel','felt','felt','感觉','ABB'],['keep','kept','kept','保持','ABB'],['sleep','slept','slept','睡觉','ABB'],['leave','left','left','离开','ABB'],['meet','met','met','遇见','ABB'],['send','sent','sent','发送；寄','ABB'],['spend','spent','spent','花费（时间、钱）','ABB'],['lose','lost','lost','丢失','ABB'],['make','made','made','制作','ABB'],['have','had','had','有；吃','ABB'],['hear','heard','heard','听见','ABB'],['say','said','said','说','ABB'],['tell','told','told','告诉','ABB'],['sell','sold','sold','卖','ABB'],['find','found','found','找到','ABB'],['sit','sat','sat','坐','ABB'],['stand','stood','stood','站','ABB'],['get','got','got','得到','ABB'],['win','won','won','赢','ABB'],['build','built','built','建造','ABB'],
['go','went','gone','去','ABC'],['see','saw','seen','看见','ABC'],['eat','ate','eaten','吃','ABC'],['take','took','taken','拿；乘坐','ABC'],['give','gave','given','给','ABC'],['write','wrote','written','写','ABC'],['drive','drove','driven','驾驶','ABC'],['ride','rode','ridden','骑','ABC'],['speak','spoke','spoken','说（语言）','ABC'],['break','broke','broken','打破','ABC'],['know','knew','known','知道','ABC'],['grow','grew','grown','生长','ABC'],['fly','flew','flown','飞','ABC'],['draw','drew','drawn','画','ABC'],['begin','began','begun','开始','ABC'],['drink','drank','drunk','喝','ABC'],['swim','swam','swum','游泳','ABC'],['sing','sang','sung','唱歌','ABC'],['do','did','done','做','ABC'],['be','was / were','been','是','ABC'],['wear','wore','worn','穿','ABC'],['forget','forgot','forgotten','忘记','ABC'],
['come','came','come','来','ABA'],['become','became','become','变成','ABA'],['run','ran','run','跑','ABA']];
const IRG=[['all','全部'],['AAA','AAA 型'],['ABB','ABB 型'],['ABC','ABC 型'],['ABA','ABA 型']];
const IRGT={all:'一共 '+IRR.length+' 个最常考的不规则动词。',AAA:'AAA 型：三个形式一模一样，最好记。',ABB:'ABB 型：过去式和过去分词一样。',ABC:'ABC 型：三个都不一样，要多读几遍。',ABA:'ABA 型：过去分词又变回了原形。'};
W.irr=(el)=>{
  let g='all',list=IRR.slice(),i=0,mode='card',done=0;
  el.innerHTML=`<div class="demo one"><div class="ctrl"><h3>不规则动词翻翻卡</h3><p>先看原形和意思，自己说出过去式和过去分词，再点“翻开”对答案。点“听一听”，跟着读三遍。</p>
<div class="seg" data-ir="g">${IRG.map(([k,t],j)=>`<button type="button" data-k="${k}" aria-pressed="${j===0}">${t}</button>`).join('')}</div>
<div class="seg" data-ir="m"><button type="button" data-m="card" aria-pressed="true">看卡片</button><button type="button" data-m="test" aria-pressed="false">考考我</button></div>
<p class="tipline irgt">${IRGT.all}</p><div class="irbox" aria-live="polite"></div></div></div>`;
  const bx=$('.irbox',el);
  const shuffle=a=>{for(let k=a.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[a[k],a[j]]=[a[j],a[k]];}return a;};
  const draw=()=>{
    const w=list[i];
    if(mode==='card')bx.innerHTML=`<div class="irc hide"><div class="b">${w[0]}</div><div class="z">${w[3]}</div><div class="f"><span><small>过去式</small><b>${esc(w[1])}</b></span><span><small>过去分词</small><b>${w[2]}</b></span></div></div><p class="tipline" style="text-align:center">第 ${i+1} / ${list.length} 个</p><div class="btns" style="justify-content:center"><button type="button" class="btn sm" data-ic="flip">翻开</button><button type="button" class="btn sm ghost" data-say="${w[0]}, ${w[1].replace(' / ',' or ')}, ${w[2]}">${A.IC.spk} 听一听</button><button type="button" class="btn sm ghost" data-ic="prev">上一个</button><button type="button" class="btn sm ghost" data-ic="next">下一个</button><button type="button" class="btn sm ghost" data-ic="mix">打乱顺序</button></div>`;
    else bx.innerHTML=`<div class="irc"><div class="b">${w[0]}</div><div class="z">${w[3]}</div></div><form class="irg"><label>过去式<input id="ir1" autocomplete="off" autocapitalize="off" spellcheck="false"></label><label>过去分词<input id="ir2" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"></label><button class="btn" type="submit" style="grid-column:1/-1">检查</button></form><div class="fbx"></div><p class="tipline">已经做对 ${done} 个</p>`;
  };
  el.addEventListener('click',e=>{
    const gb=e.target.closest('[data-ir=g] button');if(gb){g=gb.dataset.k;list=IRR.filter(w=>g==='all'||w[4]===g);i=0;$$('[data-ir=g] button',el).forEach(b=>b.setAttribute('aria-pressed',b===gb?'true':'false'));$('.irgt',el).textContent=IRGT[g];draw();return;}
    const mb=e.target.closest('[data-ir=m] button');if(mb){mode=mb.dataset.m;$$('[data-ir=m] button',el).forEach(b=>b.setAttribute('aria-pressed',b===mb?'true':'false'));if(mode==='test')shuffle(list);i=0;draw();return;}
    const c=e.target.closest('[data-ic]');if(!c)return;const k=c.dataset.ic;
    if(k==='flip'){const card=$('.irc',bx);card.classList.toggle('hide');c.textContent=card.classList.contains('hide')?'翻开':'盖上';}
    else if(k==='next'){i=(i+1)%list.length;draw();}
    else if(k==='prev'){i=(i-1+list.length)%list.length;draw();}
    else if(k==='mix'){shuffle(list);i=0;draw();}
    else if(k==='go'){i=(i+1)%list.length;draw();const x=$('#ir1',bx);x&&matchMedia('(pointer:fine)').matches&&x.focus();}
  });
  el.addEventListener('submit',e=>{e.preventDefault();const w=list[i],a=$('#ir1',el).value.trim().toLowerCase(),b=$('#ir2',el).value.trim().toLowerCase();
    if(!a||!b){A.toast('两个空都要填');return;}
    const okA=w[1].split(' / ').concat(w[1]).includes(a)||a.replace(/\s/g,'')===w[1].replace(/\s/g,''),okB=b===w[2];const ok=okA&&okB;A.beep(ok);
    if(ok){done++;A.gem(1);}
    $('.fbx',el).innerHTML=`<p class="${ok?'ok-t':'bad-t'}">${ok?'全对！+1 宝石':'有错，看正确答案：'}</p><p class="en-f" style="font-size:22px">${w[0]} → ${esc(w[1])} → ${w[2]}</p><div class="btns"><button type="button" class="btn sm" data-ic="go">下一个</button><button type="button" class="btn sm ghost" data-say="${w[0]}, ${w[1].replace(' / ',' or ')}, ${w[2]}">${A.IC.spk} 听一听</button></div>`;
    if(ok)A.speak(`${w[0]}, ${w[1].replace(' / ',' or ')}, ${w[2]}`,{lang:'en'});
  });
  draw();
};

/* ---------- widget: comparative machine ---------- */
const CMP=[
['tall','taller','tallest','直接加 er / est','高的','Tom is taller than Sam.','Ben is the tallest in our class.'],
['short','shorter','shortest','直接加 er / est','矮的；短的','My hair is shorter than yours.','Sam is the shortest of the three.'],
['nice','nicer','nicest','e 结尾，只加 r / st','好的；美好的','This dress is nicer than that one.','This is the nicest park in our city.'],
['big','bigger','biggest','重读闭音节，双写 g 再加','大的','An elephant is bigger than a horse.','The whale is the biggest animal in the world.'],
['hot','hotter','hottest','重读闭音节，双写 t 再加','热的','Today is hotter than yesterday.','July is the hottest month of the year.'],
['thin','thinner','thinnest','重读闭音节，双写 n 再加','瘦的；薄的','Lucy is thinner than her sister.','Lucy is the thinnest of the three girls.'],
['happy','happier','happiest','辅音字母 + y，变 y 为 i 再加','开心的','I feel happier today.','This is the happiest day of my life.'],
['funny','funnier','funniest','辅音字母 + y，变 y 为 i 再加','好笑的','My dad is funnier than my mom.','He is the funniest boy in our class.'],
['early','earlier','earliest','辅音字母 + y，变 y 为 i 再加','早的','I get up earlier than my brother.','Grandma gets up the earliest in my family.'],
['outgoing','more outgoing','most outgoing','多音节词，前面加 more / most','外向的','Tara is more outgoing than Tina.','Tara is the most outgoing girl in her class.'],
['interesting','more interesting','most interesting','多音节词，前面加 more / most','有趣的','This book is more interesting than that one.','Math is the most interesting subject for me.'],
['beautiful','more beautiful','most beautiful','多音节词，前面加 more / most','美丽的','Your drawing is more beautiful than mine.','The West Lake is the most beautiful place in Hangzhou.'],
['popular','more popular','most popular','多音节词，前面加 more / most','受欢迎的','Basketball is more popular than tennis in our school.','Ping-pong is the most popular sport in our class.'],
['good / well','better','best','不规则，要背','好的 / 好地','Your English is better than mine.','She is the best singer in our class.'],
['bad','worse','worst','不规则，要背','坏的；差的','The weather today is worse than yesterday.','That was the worst day of my vacation.'],
['many / much','more','most','不规则，要背','多的','I have more books than you.','Who has the most books in your class?'],
['little','less','least','不规则，要背','少的','I have less free time than before.','Who spends the least money?'],
['far','farther','farthest','不规则，要背','远的','My home is farther from school than yours.','Whose home is the farthest from school?']];
W.comp=(el)=>{
  let i=0;
  el.innerHTML=`<div class="demo one cmp"><div class="ctrl"><h3>比较级变形器</h3><p>点一个形容词，看它怎么变成比较级和最高级，再点例句听一听。</p><div class="seg">${CMP.map((c,j)=>`<button type="button" data-ci="${j}" aria-pressed="${j===0}" class="en-f">${c[0]}</button>`).join('')}</div><div class="cbox stage" aria-live="polite" style="padding:14px 16px"></div></div></div>`;
  const draw=()=>{const c=CMP[i];$('.cbox',el).innerHTML=`<div class="row"><span>${c[0]}</span><i>→</i><b class="c-v">${c[1]}</b><i>→</i><b class="c-h">${c[2]}</b></div><p style="text-align:center"><span class="rule">${c[3]}</span>　${c[4]}</p><div class="exs"><p><b>比较级</b>（两个比，后面常跟 than）</p><button type="button" class="en-f" data-say="${esc(c[5])}">${A.IC.spk} ${esc(c[5])}</button><p><b>最高级</b>（三个以上比，前面加 the，后面常跟 in / of）</p><button type="button" class="en-f" data-say="${esc(c[6])}">${A.IC.spk} ${esc(c[6])}</button></div>`;};
  el.addEventListener('click',e=>{const b=e.target.closest('[data-ci]');if(!b)return;i=+b.dataset.ci;$$('[data-ci]',el).forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'));draw();});
  draw();
};

/* ---------- widget: dictation of the lesson's words ---------- */
W.dict=(el)=>{
  const l=BK&&BK.L[location.hash.slice(1)];const ws=(l&&l.words)||[];
  let list=[],i=0,right=0,tries=0,wrong=[];
  el.innerHTML=`<div class="demo one"><div class="ctrl"><h3>单词听写</h3><p>点“开始听写”，听到单词后把它拼出来。没听清就点“再听一遍”；想不起来点“提示”，会告诉你中文意思和第一个字母。</p><div class="dcbox" aria-live="polite"><div class="btns"><button type="button" class="btn" data-dc="go">开始听写（${ws.length} 个词）</button></div></div></div></div>`;
  const bx=$('.dcbox',el);
  const alts=w=>[w].concat(w.split(/\s*\/\s*/)).map(x=>x.toLowerCase().replace(/[’]/g,"'").replace(/\s+/g,' ').trim());
  const say=()=>A.speak(list[i][0],{lang:'en',rate:.85}).then(r=>{if(r===false){const h=$('.dhint',bx);if(h&&h.hidden){h.hidden=false;}}});
  const show=()=>{tries=0;const w=list[i];bx.innerHTML=`<p class="cnt">第 ${i+1} / ${list.length} 个　已对 ${right} 个</p><div class="btns" style="margin-top:6px"><button type="button" class="btn sm" data-dc="again">${A.IC.spk} 再听一遍</button><button type="button" class="btn sm ghost" data-dc="hint">提示</button></div><p class="dhint" hidden>中文：<b>${w[2].replace(/<[^>]+>/g,'')}</b>　首字母：<b class="en-f">${esc(w[0][0])}</b></p><form class="dform"><input id="dcIn" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" aria-label="拼写单词"><button class="btn" type="submit">确定</button></form><div class="fbx"></div>`;const x=$('#dcIn',bx);x&&matchMedia('(pointer:fine)').matches&&x.focus();say();};
  const next=()=>{i++;if(i<list.length)show();else{const pct=list.length?right/list.length:0;if(pct>=.9)A.burst();bx.innerHTML=`<p class="big">听写完成：${right} / ${list.length}</p>${wrong.length?`<p>这些词再多读几遍（点一下听）：</p><div class="wr">${wrong.map(w=>`<button type="button" class="chip en-f" data-say="${esc(w[0])}">${esc(w[0])}　${w[2].replace(/<[^>]+>/g,'')}</button>`).join('')}</div>`:'<p class="ok-t">全部正确，太棒了！</p>'}<div class="btns"><button type="button" class="btn" data-dc="go">再听写一次</button></div>`;}};
  el.addEventListener('click',e=>{const b=e.target.closest('[data-dc]');if(!b)return;const k=b.dataset.dc;
    if(k==='go'){if(!ws.length){A.toast('这一课没有单词表');return;}list=ws.slice().sort(()=>Math.random()-.5);i=0;right=0;wrong=[];show();}
    else if(k==='again')say();
    else if(k==='hint'){$('.dhint',bx).hidden=false;}
    else if(k==='nx')next();});
  el.addEventListener('submit',e=>{e.preventDefault();const x=$('#dcIn',bx);if(!x||x.disabled)return;const v=x.value.toLowerCase().replace(/[’]/g,"'").replace(/\s+/g,' ').trim();if(!v){A.toast('先拼出单词再确定');return;}
    const w=list[i],ok=alts(w[0]).includes(v);tries++;A.beep(ok);
    if(ok){right++;A.gem(1);x.disabled=true;$('.fbx',bx).innerHTML=`<p class="ok-t">对了！${esc(w[0])}　${w[2]}</p><button type="button" class="btn sm" data-dc="nx">下一个</button>`;$('[data-dc=nx]',bx).focus({preventScroll:true});}
    else if(tries<2){$('.fbx',bx).innerHTML='<p class="bad-t">不太对，再听一遍，试试看。</p>';$('.dhint',bx).hidden=false;say();}
    else{wrong.push(w);x.disabled=true;$('.fbx',bx).innerHTML=`<p class="bad-t">正确拼写：<span class="en-f" style="font-size:22px">${esc(w[0])}</span>　${w[2]}</p><button type="button" class="btn sm" data-dc="nx">下一个</button>`;$('[data-dc=nx]',bx).focus({preventScroll:true});}
  });
};

/* =========================================================
   lessons
   ========================================================= */
const LS={};

/* ---------------- 七年级补基础 ---------------- */
LS.be={id:'yy-be',t:'be 动词：am / is / are',sum:'我用 am，你用 are，is 跟着他她它；否定加 not，疑问提前；There be 句型',
goal:'会根据主语选 am / is / are，会把 be 动词的句子改成否定句和疑问句，会用 There be。',
say:'be 动词是英语的地基。很多同学后面时态学不会，其实是 am、is、are 没分清。这一课十分钟就能补上。',
v:{t:'be 动词一张图搞定',svg:`<svg viewBox="0 0 640 360">${bg}
<g data-x="2">${tx(320,70,'英语里的“是”有三个样子',{f:1,fs:26})}<g class="bob">${pill(170,190,'[r|am]','#fde2e2',{fs:40,e:1,w:130})}</g><g class="bob" style="animation-delay:.3s">${pill(320,190,'[r|is]','#fff3d0',{fs:40,e:1,w:130})}</g><g class="bob" style="animation-delay:.6s">${pill(470,190,'[r|are]','#e8f0ff',{fs:40,e:1,w:130})}</g>${tx(320,290,'合起来叫 be 动词',{fs:20})}</g>
<g data-k="2" data-x="4">${tx(320,50,'用哪一个，看主语',{f:1,fs:24})}
${tx(170,112,'[b|I]',{fs:30,e:1})}${arr(290,104,370,104)}${tx(430,114,'[r|am]',{fs:34,e:1})}
${tx(170,177,'[b|he / she / it / Tom]',{fs:24,e:1})}${arr(290,169,370,169)}${tx(430,179,'[r|is]',{fs:34,e:1})}
${tx(170,242,'[b|you / we / they / 复数]',{fs:22,e:1})}${arr(290,234,370,234)}${tx(430,244,'[r|are]',{fs:34,e:1})}
<g data-k="3" data-a="up">${box(70,272,500,56,'#fff3d0')}${tx(320,308,'我用 am，你用 are，is 跟着他她它，复数全用 are',{fs:19})}</g></g>
<g data-k="4" data-x="5">${tx(320,70,'否定句：be 后面加 not',{f:1,fs:26})}${tx(320,150,'He [h|is] a student.',{e:1,fs:34})}${arr(320,175,320,212)}${tx(320,260,'He [h|is not] a student.',{e:1,fs:34})}${tx(320,318,"is not = [r|isn't]　 are not = [r|aren't]　 am not 不能缩写",{fs:18})}</g>
<g data-k="5" data-x="7">${tx(320,64,'一般疑问句：把 be 提到句首',{f:1,fs:26})}${tx(320,140,'[s|He] [h|is] a student.',{e:1,fs:34})}<path d="M346 112Q300 70 236 104" stroke="#d63c45" stroke-width="3" fill="none" stroke-dasharray="6 6" class="flow"/>${arr(320,165,320,198)}${tx(320,244,'[h|Is] [s|he] a student?',{e:1,fs:34})}
<g data-k="6" data-a="up">${box(130,270,380,56,'#e8f6ee')}${tx(320,306,"Yes, he [h|is].　 No, he [h|isn't].",{e:1,fs:26})}</g></g>
<g data-k="7">${tx(320,54,'There be：某处有某物',{f:1,fs:24})}
<g data-x="8">${tx(320,112,'There [h|is] a book on the desk.',{e:1,fs:27})}${tx(320,158,'There [h|are] two books on the desk.',{e:1,fs:27})}</g>
<g data-k="8">${tx(320,112,'There [h|is] [r|a pen] and two books on the desk.',{e:1,fs:25})}${tx(320,156,'就近原则：只看离 be 最近的那个',{fs:20,c:'#d63c45'})}</g>
<rect x="190" y="262" width="260" height="14" rx="4" fill="#c8955a"/><path d="M214 276v60M426 276v60" stroke="#9a6b3a" stroke-width="10"/><rect x="300" y="232" width="56" height="30" rx="3" fill="#3b4fc4"/><rect x="306" y="206" width="50" height="26" rx="3" fill="#e0761c"/><g data-k="8" data-a="pop"><rect x="236" y="250" width="50" height="8" rx="4" fill="#d63c45"/></g></g>
</svg>`,steps:[
{say:'英语里的“是”有三个样子：am、is、are，合起来叫 be 动词。用哪一个，要看前面的主语是谁。'},
{say:[['主语是 I，用 am；主语是他、她、它，或者一个人、一样东西，用 is；主语是 you，或者两个以上，用 are。','zh'],['I am Lisa. He is Tom. They are my friends.','en','airy']]},
{say:'记口诀：我用 am，你用 are，is 跟着他她它，复数全部都用 are。'},
{say:[['否定句最简单：在 be 后面加 not。is not 可以缩写成 isn\'t，are not 缩写成 aren\'t。注意，am not 不能缩写。','zh'],["He is not a student. He isn't a student.",'en','airy']]},
{say:[['一般疑问句：把 be 动词提到句子最前面，首字母大写，句号改成问号。','zh'],['He is a student. Is he a student?','en','airy']]},
{say:[['回答也用 be：肯定回答 Yes, he is；否定回答 No, he isn\'t。','zh'],["Yes, he is. No, he isn't.",'en','rounded']]},
{say:[['表示“某个地方有某样东西”，用 There be。后面的东西是一个，或者不可数，用 There is；两个以上，用 There are。','zh'],['There is a book on the desk. There are two books on the desk.','en','airy']]},
{say:[['如果后面有好几样东西，只看离 be 最近的那一个。a pen 离得最近，所以用 is。这叫【就近原则】。','zh'],['There is a pen and two books on the desk.','en','airy']]}]},
dlg:{t:'新同学',scene:'开学第一天，丽萨认识了新同学王芳。',who:{A:'Lisa',B:'Wang Fang'},lines:[
['A',"Hi! I'm Lisa. **Are** you new here?",'你好！我是丽萨。你是新来的吗？',"I'm = I am。问“你是……吗”，把 are 放到句首：Are you …?"],
['B','Yes, I **am**. My name **is** Wang Fang.','是的。我叫王芳。','肯定的简略回答不能缩写：Yes, I am.（不能说 Yes, I\'m.）'],
['A','Nice to meet you, Wang Fang. **Is** this your schoolbag?','很高兴认识你，王芳。这是你的书包吗？','this 是一个东西，用 is；疑问句把 is 提前。'],
['B',"No, it **isn't**. Mine **is** red.",'不，不是。我的是红色的。',"isn't = is not。"],
['A','Oh, these **are** your books, right?','哦，这些是你的书，对吧？','these（这些）是复数，用 are。'],
['B','Yes, they **are**. Thank you!','是的。谢谢你！'],
['A','**There is** a library on the second floor.','二楼有一个图书馆。','There be 表示“某处有某物”。a library 是一个，用 There is。'],
['B','Great! **Are there** any English books in it?','太好了！里面有英语书吗？','There be 的疑问句：把 are 提前，Are there …? 疑问句里用 any。'],
['A','Yes, **there are** lots of them. Let\'s go!','有，有很多。我们去吧！']]},
words:[['am','/æm/','是（和 I 连用）','I am a student.'],['is','/ɪz/','是（和 he / she / it 连用）','She is my friend.'],['are','/ɑː(r)/','是（和 you / we / they 连用）','We are in Class 3.'],['new','/njuː/','新的','Are you new here?'],['schoolbag','/ˈskuːlbæɡ/','书包','Is this your schoolbag?'],['library','/ˈlaɪbrəri/','图书馆','There is a library in our school.'],['floor','/flɔː(r)/','楼层；地板','It is on the second floor.'],['these','/ðiːz/','这些','These are my books.'],['those','/ðəʊz/','那些','Those are her pens.'],['any','/ˈeni/','一些（用于否定句和疑问句）','Are there any books?']],
cards:[
{t:'be 动词口诀',f:'I → am　　he / she / it / 单数 → is　　you / we / they / 复数 → are',b:'我用 am，你用 are，is 跟着他她它，复数全部都用 are。'},
{t:'否定句和疑问句',b:"否定：be 后面加 not（is not = isn't，are not = aren't）。<br>疑问：把 be 提到句首：He is … → <b>Is he</b> …?<br>回答：Yes, he is. / No, he isn't.",tip:"肯定的简略回答不能缩写：Yes, I am.（不能说 Yes, I'm.）"},
{t:'There be 句型',f:'There is + 单数 / 不可数　　There are + 复数',b:"表示“某处有某物”。<br>否定：There isn't / aren't …　疑问：Is / Are there …?<br><b>就近原则</b>：There is a pen and two books on the desk."},
{t:'some 和 any',b:'肯定句用 <b>some</b>，否定句和疑问句用 <b>any</b>。<br>例外：请别人吃喝东西时用 some：Would you like some tea?'}],
w:'dict',
ex:[
{t:'题型一：改否定句和一般疑问句',q:'把 “My sister is a teacher.” 改成否定句和一般疑问句，并作否定回答。',s:[['先找 be 动词：句子里的 be 是 is。','am / is / are 是变形的“钥匙”，先找到它。'],["否定句：在 is 后面加 not → My sister isn't a teacher.","is not 可以缩写成 isn't。"],['疑问句：把 is 提到句首，首字母大写，句号改问号 → Is your sister a teacher?','问对方时，“我的姐姐”要变成 your sister。'],["否定回答：No, she isn't.",'my sister 用代词 she 来回答。']],a:"My sister isn't a teacher. / Is your sister a teacher? — No, she isn't.",m:'找 be → 加 not 或提前。'},
{t:'题型二：There be 就近原则',q:'用 be 动词的正确形式填空：There ___ some milk and two eggs in the fridge.',s:[['看 There be 后面紧挨着的东西：some milk。','就近原则：只看离 be 最近的那个。'],['milk（牛奶）是不可数名词，当作单数。',''],['所以用 is。','']],a:'is',m:'离谁近，听谁的。'},
{t:'题型三：两个人当主语',q:'选 am / is / are：Tom and I ___ good friends.',s:[['主语是 Tom and I，是两个人。','“A and B” 一定是复数，不要被后面的 I 骗了。'],['复数用 are。','']],a:'are',m:''}],
traps:[["Yes, I'm.",'肯定的简略回答不能缩写：Yes, I am.'],['There have a book on the desk.','“某处有”要用 There be：There is a book on the desk.'],['There are a pen and two books on the desk.','就近原则：离 be 最近的是 a pen，用 There is。'],['Are there some books?','疑问句里用 any：Are there any books?']],
qs:[
{t:'mc',q:'My friends ___ in the classroom.',o:['am','is','are','be'],a:2,e:'my friends 是复数，用 are。'},
{t:'mc',q:'— Is this your pen? — Yes, ___.',o:["it's",'it is','this is',"it isn't"],a:1,e:"肯定简略回答不能缩写，用 it 指代 this：Yes, it is."},
{t:'mc',q:'There ___ a cat and two dogs under the tree.',o:['is','are','am','have'],a:0,e:'就近原则：离 be 最近的是 a cat，用 is。'},
{t:'mc',q:'There ___ some water in the bottle.',o:['is','are','am','be'],a:0,e:'water 不可数，用 is。'},
{t:'fill',q:'用 am / is / are 填空：I ___ thirteen years old.',a:['am']},
{t:'fill',q:'用 am / is / are 填空：Lucy and Lily ___ twins.',a:['are'],e:'Lucy and Lily 是两个人，用 are。'},
{t:'fill',q:"改成否定句（填缩写）：He is at home. → He ___ at home.",a:["isn't","is not"]},
{t:'fill',q:'改成一般疑问句：They are students. → ___ they students?',a:['Are']},
{t:'mc',q:"— Are there ___ apples in the box? — No, there aren't.",o:['some','any','a','an'],a:1,e:'疑问句里用 any。'},
{t:'order',q:'连词成句（你们学校有图书馆吗？）',s:[['Is',1],['there',2],['a library',3],['in your school?',4]]},
{t:'tf',q:"“Yes, I'm.” 是正确的简略回答。",a:false,e:'应该说 Yes, I am.'}]};

LS.pres={id:'yy-pres',t:'一般现在时和第三人称单数',sum:'经常做的事用一般现在时；主语是三单，动词加 s / es；否定和疑问借 do / does',
goal:'会判断什么时候用一般现在时，会写三单形式，会用 do / does 改否定句和疑问句。',
say:'“三单”是初中英语丢分最多的地方之一。记住一句话：主语是三单，动词就要穿上 s 这件衣服；一旦 does 出场，衣服就被 does 拿走了。',
v:{t:'一般现在时：每天都做的事',svg:`<svg viewBox="0 0 640 360">${bg}
<g data-x="3">${tx(320,56,'经常做的事、习惯、事实',{f:1,fs:26})}${['一','二','三','四','五','六','日'].map((d,i)=>`<g data-a="pop" data-k="1"><rect x="${88+i*68}" y="86" width="56" height="64" rx="10" fill="#fff" stroke="#e5dcc5" stroke-width="2"/><text x="${116+i*68}" y="108" font-size="15" text-anchor="middle" fill="${INK}">周${d}</text><circle cx="${116+i*68}" cy="130" r="11" fill="#ffc845"/></g>`).join('')}${tx(320,206,'I [v|get up] at six [t|every day].',{e:1,fs:30})}
<g data-k="2">${['every day','usually','often','always','sometimes','on weekends'].map((w,i)=>pill(110+(i%3)*210,262+Math.floor(i/3)*48,`[t|${w}]`,'#e8f6ee',{e:1,fs:18,w:170})).join('')}</g></g>
<g data-k="3" data-x="4">${tx(320,56,'最关键的是“三单”',{f:1,fs:26})}${tx(320,96,'第三人称单数：不是我，不是你，只有一个',{fs:19})}${['he','she','it','Tom','my mother','the cat'].map((w,i)=>pill(130+(i%3)*190,160+Math.floor(i/3)*56,`[b|${w}]`,'#e8f0ff',{e:1,fs:20,w:150})).join('')}${tx(320,300,'主语是三单 → 动词要加 [r|s] 或 [r|es]',{fs:22})}</g>
<g data-k="4" data-x="5">${tx(320,48,'动词怎么加 s',{f:1,fs:24})}
${tx(60,100,'play → play[v|s]',{e:1,fs:25,a:'start'})}${tx(330,100,'一般情况：直接加 s',{fs:18,a:'start'})}
${tx(60,160,'watch → watch[v|es]',{e:1,fs:25,a:'start',k:4})}${tx(330,160,'s, x, ch, sh, o 结尾：加 es',{fs:18,a:'start'})}
${tx(60,220,'study → stud[v|ies]',{e:1,fs:25,a:'start'})}${tx(330,220,'辅音字母 + y：变 y 为 i 加 es',{fs:18,a:'start'})}
${tx(60,280,'have → [v|has]',{e:1,fs:25,a:'start'})}${tx(330,280,'特殊：have 的三单是 has',{fs:18,a:'start'})}</g>
<g data-k="5" data-x="6">${tx(320,60,'否定句：请 do / does 帮忙',{f:1,fs:26})}${tx(320,130,"I [h|don't] [v|like] milk.",{e:1,fs:32})}${tx(320,200,"He [h|doesn't] [v|like] milk.",{e:1,fs:32})}${box(110,244,420,60,'#fde2e2')}${tx(320,282,"doesn't 后面的动词变回原形（likes → like）",{fs:19})}</g>
<g data-k="6" data-x="7">${tx(320,60,'一般疑问句：Do / Does 放句首',{f:1,fs:26})}${tx(320,130,'[h|Do] you [v|like] milk?',{e:1,fs:32})}${tx(320,196,'[h|Does] he [v|like] milk?',{e:1,fs:32})}${tx(320,262,"Yes, he [h|does].　 No, he [h|doesn't].",{e:1,fs:26})}</g>
<g data-k="7">${box(80,70,480,220,'#fff3d0')}${tx(320,120,'口诀',{f:1,fs:26})}${tx(320,170,'一般现在时，三单要注意；',{fs:22})}${tx(320,210,'动词加 s，否定疑问 does 来帮忙，',{fs:22})}${tx(320,250,'does 一出场，动词变原样。',{fs:22})}</g>
</svg>`,steps:[
{say:[['经常发生的事、习惯和事实，用【一般现在时】。','zh'],['I get up at six every day.','en','airy']]},
{say:'看到这些词就要想到它：every day 每天，usually 通常，often 经常，always 总是，sometimes 有时，on weekends 在周末。'},
{say:'一般现在时最关键的是【三单】：主语是第三人称单数，比如 he、she、it、Tom、my mother。不是我，不是你，而且只有一个。这时动词要变。'},
{say:[['动词怎么变？一般直接加 s；以 s、x、ch、sh、o 结尾的加 es；辅音字母加 y 结尾的，变 y 为 i 再加 es；have 比较特殊，变成 has。','zh'],['He plays. She watches TV. Tom studies English. My mom has a cat.','en','airy']]},
{say:[['否定句要请助动词帮忙：I 和复数用 don\'t，三单用 doesn\'t。注意，doesn\'t 后面的动词要变回原形！','zh'],["I don't like milk. He doesn't like milk.",'en','airy']]},
{say:[['一般疑问句，把 Do 或 Does 放到句首，动词同样用原形。','zh'],["Does he like milk? Yes, he does. No, he doesn't.",'en','rounded']]},
{say:'记口诀：一般现在时，三单要注意；动词加 s，否定疑问 does 来帮忙，does 一出场，动词变原样。'}]},
dlg:{t:'你几点起床？',scene:'课间，丽萨问迈克每天的作息。',who:{A:'Lisa',B:'Mike'},lines:[
['A','What time do you usually **get** up, Mike?','迈克，你通常几点起床？','问习惯用一般现在时。主语 you，助动词用 do。'],
['B','I usually **get** up at six thirty.','我通常六点半起床。','主语 I，动词用原形 get。'],
['A',"Wow, that's early! **Does** your brother **get** up early too?",'哇，好早！你哥哥也起得早吗？','your brother 是三单，疑问句借 does，后面动词用原形 get。'],
['B',"No, he **doesn't**. He **gets** up at eight on weekends.",'不，他不早起。他周末八点才起床。','三单肯定句：get → gets；否定简略回答用 doesn\'t。'],
['A','How **does** he **go** to school?','他怎么去上学？'],
['B','He usually **takes** the bus. But I **walk** to school.','他通常坐公交车。但我走路去上学。','he → takes（加 s）；I → walk（原形）。'],
['A','What does he do after school?','他放学后做什么？'],
['B','He often **watches** TV, and he never **does** his homework first!','他常常看电视，而且从来不先写作业！','watch → watches（ch 结尾加 es）；do → does（o 结尾加 es）。'],
['A',"Ha ha, that's not good.",'哈哈，那可不好。']]},
words:[['get up','/ɡet ʌp/','起床','I get up at six.'],['usually','/ˈjuːʒuəli/','通常','I usually walk to school.'],['early','/ˈɜːli/','早的；早地','He gets up early.'],['weekend','/ˌwiːkˈend/','周末','What do you do on weekends?'],['take','/teɪk/','乘坐（交通工具）','She takes the bus to school.'],['walk','/wɔːk/','走路','I walk to school.'],['often','/ˈɒfn/','经常','He often plays basketball.'],['never','/ˈnevə(r)/','从不','She never eats junk food.'],['homework','/ˈhəʊmwɜːk/','家庭作业','I do my homework after dinner.'],['watch','/wɒtʃ/','观看','He watches TV every evening.']],
cards:[
{t:'什么时候用一般现在时',b:'① 经常发生的事、习惯；② 现在的状态；③ 客观事实。<br>标志词：<b>every day, usually, often, always, sometimes, never, on weekends</b>。'},
{t:'三单变化规则',b:'<table class="ftable"><tr><th>情况</th><th>变法</th><th>例子</th></tr><tr><td>一般情况</td><td>加 s</td><td>play → plays</td></tr><tr><td>s, x, ch, sh, o 结尾</td><td>加 es</td><td>watch → watches，go → goes</td></tr><tr><td>辅音字母 + y</td><td>变 y 为 i 加 es</td><td>study → studies</td></tr><tr><td>特殊</td><td>要记</td><td>have → has</td></tr></table>'},
{t:'否定句和疑问句',f:"don't / doesn't + 动词原形　　Do / Does + 主语 + 动词原形 …?",b:"I / you / we / they / 复数 → <b>do</b>；三单 → <b>does</b>。<br>回答：Yes, he does. / No, he doesn't.",tip:"does 和 doesn't 已经“拿走”了 s，后面的动词必须用原形。"}],
w:['tense','dict'],
ex:[
{t:'题型一：三单句改否定和疑问',q:'把 “He plays basketball on Sundays.” 改成否定句和一般疑问句，并作肯定回答。',s:[['先看主语 he 是三单，动词 plays 带了 s。',''],["否定句：借 doesn't，plays 还原成 play → He doesn't play basketball on Sundays.",'s 已经跑到 does 身上了。'],['疑问句：Does 放句首，plays 还原 → Does he play basketball on Sundays?',''],['肯定回答：Yes, he does.','']],a:"He doesn't play basketball on Sundays. / Does he play basketball on Sundays? — Yes, he does.",m:'does 一出场，动词变原样。'},
{t:'题型二：用所给词的正确形式填空',q:'My mother ___ (watch) TV every evening.',s:[['看时间词：every evening（每天晚上）→ 一般现在时。',''],['看主语：my mother 是三单。',''],['watch 以 ch 结尾 → 加 es → watches。','']],a:'watches',m:'时间词 → 时态；主语 → 要不要加 s。'},
{t:'题型三：对划线部分提问',q:'Tom gets up at <u>six</u>.（对划线部分提问）',s:[['划线部分是时间 six，用 What time 提问。',''],['原句是三单肯定句，要借 does，gets 还原成 get。',''],['What time does Tom get up?','特殊疑问句 = 疑问词 + 一般疑问句。']],a:'What time does Tom get up?',m:''}],
traps:[["He don't like apples.","主语是三单，用 doesn't：He doesn't like apples."],['Does she likes music?','does 后面用原形：Does she like music?'],['My father watchs TV.','ch 结尾加 es：watches。'],['Tom studys hard.','辅音字母 + y：变 y 为 i 加 es → studies。']],
qs:[
{t:'mc',q:'She ___ to school by bike every day.',o:['go','goes','going','went'],a:1,e:'every day 用一般现在时，she 是三单，go → goes。'},
{t:'mc',q:'— ___ your father like coffee? — Yes, he does.',o:['Do','Does','Is','Are'],a:1},
{t:'mc',q:"My cousin doesn't ___ English.",o:['speaks','speak','speaking','to speak'],a:1,e:"doesn't 后面用原形。"},
{t:'fill',q:'写出三单形式：watch → ___',a:['watches']},
{t:'fill',q:'写出三单形式：study → ___',a:['studies']},
{t:'fill',q:'写出三单形式：have → ___',a:['has']},
{t:'fill',q:'写出三单形式：go → ___',a:['goes']},
{t:'fill',q:'写出三单形式：play → ___',a:['plays'],e:'元音字母 a + y 结尾，直接加 s。'},
{t:'mc',q:'下面哪个词 <b>不是</b> 一般现在时的标志词？',o:['usually','every day','now','often'],a:2,e:'now 表示“现在正在”，用现在进行时。'},
{t:'mc',q:'They ___ their homework after dinner.',o:['does','do','doing','is do'],a:1},
{t:'order',q:'连词成句（他通常几点吃早饭？）',s:[['What time',1],['does',2],['he',3],['usually',4],['have',5],['breakfast?',6]]},
{t:'tf',q:'“Does he watches TV?” 是正确的。',a:false,e:'does 后面用原形：Does he watch TV?'}]};

LS.prog={id:'yy-prog',t:'现在进行时',sum:'be + doing 表示“正在做”；动词 -ing 的三种变法',
goal:'会用 be + doing 描述正在发生的事，会写动词的 -ing 形式。',
say:'现在进行时就是给句子拍一张“现场照片”：此时此刻，谁正在做什么。',
v:{t:'现在进行时：此刻正在做',svg:`<svg viewBox="0 0 640 360">${bg}
<g data-x="3"><rect x="0" y="240" width="640" height="120" fill="#d9e6c8"/><g class="drift"><circle cx="150" cy="150" r="22" fill="#ffe2c6"/><path d="M150 172l6 40-26 28M156 212l26 26M152 186l-28 12M152 186l30-14" stroke="#3b4fc4" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M90 160h-30M96 190h-40M90 220h-28" stroke="${INK}" stroke-width="3" stroke-linecap="round" class="blink"/></g>
${tx(410,120,'Look! The boy',{e:1,fs:30})}${tx(410,170,'[h|is] [v|running].',{e:1,fs:34})}
<g data-k="2">${['now','Look!','Listen!',"It's 8 o'clock now."].map((w,i)=>pill(130+i*120+(i===3?40:0),300,`[t|${w}]`,'#e8f6ee',{e:1,fs:17,w:i===3?200:100})).join('')}</g></g>
<g data-k="3" data-x="4">${tx(320,90,'结构',{f:1,fs:26})}${tx(320,170,'[h|be] + 动词[v|-ing]',{fs:46})}${tx(320,240,'[h|am] / [h|is] / [h|are] + [v|doing]',{e:1,fs:28})}${tx(320,300,'be 不能丢，动词要加 ing',{fs:20,c:'#d63c45'})}</g>
<g data-k="4" data-x="7">${tx(320,48,'动词 -ing 的三种变法',{f:1,fs:24})}
${tx(70,110,'play → play[v|ing]　read → read[v|ing]',{e:1,fs:24,a:'start'})}${tx(70,140,'① 一般情况：直接加 ing',{fs:18,a:'start'})}
<g data-k="5">${tx(70,200,'write → writ[v|ing]　make → mak[v|ing]',{e:1,fs:24,a:'start'})}${tx(70,230,'② 不发音的 e 结尾：去掉 e，再加 ing',{fs:18,a:'start'})}</g>
<g data-k="6">${tx(70,290,'swim → swim[v|ming]　run → run[v|ning]',{e:1,fs:24,a:'start'})}${tx(70,320,'③ 重读闭音节（辅元辅）：双写最后的字母，再加 ing',{fs:18,a:'start'})}</g></g>
<g data-k="7" data-x="8">${tx(320,64,'否定和疑问都靠 be',{f:1,fs:26})}${tx(320,140,"He [h|isn't] [v|sleeping].",{e:1,fs:32})}${tx(320,210,'[h|Is] he [v|sleeping]?',{e:1,fs:32})}${tx(320,276,"Yes, he [h|is].　 No, he [h|isn't].",{e:1,fs:26})}</g>
<g data-k="8">${tx(320,56,'别和一般现在时搞混',{f:1,fs:24})}${box(40,86,560,96,'#fff')}${tx(320,126,'I [v|play] football [t|every day].',{e:1,fs:28})}${tx(320,162,'每天都做（习惯）→ 一般现在时',{fs:18})}${box(40,200,560,96,'#fff3d0')}${tx(320,240,'I [h|am] [v|playing] football [t|now].',{e:1,fs:28})}${tx(320,276,'此刻正在做 → 现在进行时',{fs:18})}</g>
</svg>`,steps:[
{say:[['现在进行时，表示说话的这一刻【正在】做的事。','zh'],['Look! The boy is running.','en','airy']]},
{say:'看到 now、Look、Listen，或者“现在是八点钟”这样的话，就用现在进行时。'},
{say:'结构是【be 加动词 ing】。be 用 am、is 还是 are，和上一课一样看主语。be 不能丢，动词要加 ing，两样都不能少。'},
{say:[['动词加 ing 有三种变法。第一种，一般情况直接加 ing。','zh'],['play, playing. read, reading.','en','airy']]},
{say:[['第二种，以不发音的 e 结尾，去掉 e 再加 ing。','zh'],['write, writing. make, making.','en','airy']]},
{say:[['第三种，重读闭音节，也就是“辅音、元音、辅音”结尾，要双写最后一个字母再加 ing。','zh'],['swim, swimming. run, running.','en','airy']]},
{say:[['否定句在 be 后加 not，疑问句把 be 提前。','zh'],["He isn't sleeping. Is he sleeping? Yes, he is.",'en','rounded']]},
{say:[['最后对比一下：每天都做的是一般现在时，此刻正在做的是现在进行时。','zh'],['I play football every day. I am playing football now.','en','airy']]}]},
dlg:{t:'你在做什么？',scene:'周六晚上，汤姆给珍妮打电话。',who:{A:'Tom',B:'Jenny'},lines:[
['A','Hello, Jenny! What **are** you **doing**?','你好，珍妮！你在做什么？','问“正在做什么”：What are you doing?'],
['B',"I**'m watching** a movie with my sister.",'我在和妹妹看电影。',"I'm = I am；be + doing。"],
['A','**Is** your dad **watching** it too?','你爸爸也在看吗？','your dad 是三单，用 is；疑问句把 is 提前。'],
['B',"No, he **isn't**. He**'s cooking** dinner.",'没有。他在做晚饭。','cook → cooking，直接加 ing。'],
['A','What about your mom?','你妈妈呢？'],
['B',"She**'s writing** an email.",'她在写邮件。','write → writing：去掉不发音的 e，再加 ing。'],
['A','Do you want to go **swimming** tomorrow?','你明天想去游泳吗？','swim → swimming：双写 m 再加 ing。'],
['B','Sure! Listen, my sister **is calling** me. Bye!','好啊！听，妹妹在叫我。再见！','Listen! 后面常用现在进行时。']]},
words:[['movie','/ˈmuːvi/','电影',"We're watching a movie."],['cook','/kʊk/','做饭','He is cooking dinner.'],['dinner','/ˈdɪnə(r)/','晚饭','Dinner is ready.'],['write','/raɪt/','写','She is writing an email.'],['email','/ˈiːmeɪl/','电子邮件','I got an email from Tom.'],['swim','/swɪm/','游泳','They are swimming.'],['call','/kɔːl/','叫；打电话','My sister is calling me.'],['listen','/ˈlɪsn/','听','Listen! Someone is singing.'],['look','/lʊk/','看','Look! It is raining.'],['now','/naʊ/','现在','What are you doing now?']],
cards:[
{t:'结构和用法',f:'am / is / are + 动词-ing',b:'表示此刻正在做的事。标志词：<b>now, Look!, Listen!, It\'s … o\'clock now.</b>'},
{t:'-ing 的三种变法',b:'<table class="ftable"><tr><th>情况</th><th>变法</th><th>例子</th></tr><tr><td>一般情况</td><td>直接加 ing</td><td>play → playing</td></tr><tr><td>不发音的 e 结尾</td><td>去 e 加 ing</td><td>write → writing，have → having</td></tr><tr><td>重读闭音节</td><td>双写加 ing</td><td>swim → swimming，run → running，sit → sitting，get → getting</td></tr></table>'},
{t:'否定和疑问',b:"否定：be 后加 not：He isn't reading.<br>疑问：be 提前：Is he reading? — Yes, he is. / No, he isn't.<br>问做什么：What is he doing?"}],
w:['tense','dict'],
ex:[
{t:'题型一：用所给词的正确形式填空',q:'Look! The children ___ (swim) in the river.',s:[['看到 Look! → 正在发生 → 现在进行时，结构 be + doing。',''],['主语 the children（孩子们）是复数 → be 用 are。','children 是 child 的复数。'],['swim 是重读闭音节 → 双写 m → swimming。',''],['合起来：are swimming。','']],a:'are swimming',m:'看标志词 → 找 be → 变 ing。'},
{t:'题型二：改错',q:'She is write a letter now.',s:[['now → 现在进行时，be + doing。',''],['be 有了（is），但动词没加 ing。',''],['write 以不发音的 e 结尾 → 去 e 加 ing → writing。',''],['改正：She is writing a letter now.','']],a:'She is writing a letter now.',m:''},
{t:'题型三：对划线部分提问',q:'They are <u>playing basketball</u>.（对划线部分提问）',s:[['划线部分是“在做的事”，用 What … doing 提问。',''],['be 提前：What are they doing?','']],a:'What are they doing?',m:''}],
traps:[['He reading a book now.','be 不能丢：He is reading a book now.'],['writeing / swiming','write → writing（去 e），swim → swimming（双写）。'],['I am play football now.','be 后面要用 -ing：I am playing football now.'],['Listen! She sings.','Listen! 表示此刻，用现在进行时：She is singing.']],
qs:[
{t:'mc',q:'Look! Two birds ___ in the tree.',o:['sing','sings','are singing','is singing'],a:2},
{t:'fill',q:'写出 -ing 形式：run → ___',a:['running']},
{t:'fill',q:'写出 -ing 形式：make → ___',a:['making']},
{t:'fill',q:'写出 -ing 形式：play → ___',a:['playing']},
{t:'fill',q:'写出 -ing 形式：sit → ___',a:['sitting']},
{t:'mc',q:'— What is your mother doing? — She ___.',o:['cooks','is cooking','cooking','cook'],a:1},
{t:'mc',q:'— Are they reading? — No, they ___.',o:["aren't","don't","isn't","doesn't"],a:0},
{t:'mc',q:'下面哪句是对的？',o:['He is swiming.','He is swimming.','He swimming.','He are swimming.'],a:1},
{t:'mc',q:"It's nine o'clock now. My parents ___ TV.",o:['watch','watches','are watching','is watching'],a:2,e:'now 表示此刻，my parents 是复数，用 are watching。'},
{t:'order',q:'连词成句（你爸爸正在做什么？）',s:[['What',1],['is',2],['your father',3],['doing?',4]]},
{t:'tf',q:"“It's eight now. I'm doing my homework.” 时态用得对。",a:true}]};

LS.pron={id:'yy-pron',t:'代词：I / me / my / mine',sum:'主格作主语，宾格放动词和介词后，形容词性物主代词后跟名词，名词性物主代词单独用',
goal:'分清主格、宾格、形容词性物主代词和名词性物主代词，做题不再选错。',
say:'代词就是“替身”。一张表、四列字，排好队就不会乱。',
v:{t:'代词一张表',svg:`<svg viewBox="0 0 640 360">${bg}
<g data-x="5">${[['主格',['I','you','he','she','it','we','they'],'#e8f0ff'],['宾格',['me','you','him','her','it','us','them'],'#fde2e2'],['形物',['my','your','his','her','its','our','their'],'#fff3d0'],['名物',['mine','yours','his','hers','its','ours','theirs'],'#e8f6ee']].map(([h,ws,f],c)=>`<g data-k="${c+1}" data-a="up"><rect x="${70+c*130}" y="34" width="110" height="300" rx="14" fill="${f}"/>${tx(125+c*130,66,h,{f:1,fs:22})}${ws.map((w,r)=>tx(125+c*130,104+r*33,w,{e:1,fs:23})).join('')}</g>`).join('')}</g>
<g data-k="5" data-x="6">${tx(320,56,'放进句子里看一看',{f:1,fs:24})}${tx(320,116,'[b|I] like [r|him].',{e:1,fs:30})}${tx(320,148,'主格作主语，宾格放在动词后面',{fs:17})}${tx(320,196,'This is [o|my] book.',{e:1,fs:30})}${tx(320,228,'形物后面跟名词 book',{fs:17})}${tx(320,276,"It's [g|mine].",{e:1,fs:30})}${tx(320,308,'名物单独用：mine = my book',{fs:17})}</g>
<g data-k="6">${box(80,80,480,200,'#fff3d0')}${tx(320,124,'口诀',{f:1,fs:26})}${tx(320,170,'主格在前当主语，宾格在后作宾语，',{fs:21})}${tx(320,210,'形物后面跟名词，名物单独站得住。',{fs:21})}${tx(320,254,'介词后面用宾格：with me，to her，for them',{fs:18,c:'#d63c45'})}</g>
</svg>`,steps:[
{say:[['第一列叫【主格】，放在句子开头当主语。','zh'],['I like English. They are my friends.','en','airy']]},
{say:[['第二列叫【宾格】，放在动词或者介词后面。','zh'],['Please help me. Look at him. I play with them.','en','airy']]},
{say:[['第三列叫【形容词性物主代词】，简称形物，表示“谁的”，后面一定要跟名词。','zh'],['my book, her bag, their classroom.','en','airy']]},
{say:[['第四列叫【名词性物主代词】，简称名物，等于“形物加名词”，后面不再跟名词。','zh'],["This book is mine. Is this bag yours?",'en','airy']]},
{say:[['放进句子里看：主格当主语，宾格放动词后，形物后面跟名词，名物单独用。','zh'],["I like him. This is my book. It's mine.",'en','airy']]},
{say:'记口诀：主格在前当主语，宾格在后作宾语，形物后面跟名词，名物单独站得住。另外，介词后面一律用宾格。'}]},
dlg:{t:'失物招领',scene:'下课后，莉莉在桌子下面捡到了东西。',who:{A:'Lily',B:'Ann',C:'Tom'},lines:[
['A','Excuse me, is this **your** pencil box?','打扰一下，这是你的铅笔盒吗？','your 后面跟名词 pencil box，是形物。'],
['B',"No, it isn't **mine**. **Mine** is blue.",'不，不是我的。我的是蓝色的。','mine = my pencil box，后面不再跟名词。'],
['A','Is it **his**?','是他的吗？'],
['B','Let me ask **him**. Tom, is this pencil box **yours**?','我问问他。汤姆，这个铅笔盒是你的吗？','ask 是动词，后面用宾格 him。'],
['C',"Yes, it's **mine**! Thank you.",'是的，是我的！谢谢。'],
['B',"You're welcome. And the keys? Are they **yours** too?",'不客气。那这些钥匙呢？也是你的吗？'],
['C',"No, they're **hers**. I'll give them to **her**.",'不，是她的。我会把它们交给她。','hers = her keys；介词 to 后面用宾格 her。']]},
words:[['excuse me','/ɪkˈskjuːz miː/','打扰一下','Excuse me, is this your pen?'],['pencil box','/ˈpensl bɒks/','铅笔盒','My pencil box is blue.'],['mine','/maɪn/','我的（东西）','The red bag is mine.'],['yours','/jɔːz/','你的（东西）','Is this book yours?'],['his','/hɪz/','他的','This is his ruler.'],['hers','/hɜːz/','她的（东西）','The keys are hers.'],['ask','/ɑːsk/','问','Let me ask him.'],['key','/kiː/','钥匙','Where are my keys?'],['give','/ɡɪv/','给','Give it to her.'],['welcome','/ˈwelkəm/','受欢迎的',"You're welcome."]],
cards:[
{t:'人称代词和物主代词表',b:'<table class="ftable"><tr><th>主格</th><th>宾格</th><th>形物</th><th>名物</th></tr><tr><td>I</td><td>me</td><td>my</td><td>mine</td></tr><tr><td>you</td><td>you</td><td>your</td><td>yours</td></tr><tr><td>he</td><td>him</td><td>his</td><td>his</td></tr><tr><td>she</td><td>her</td><td>her</td><td>hers</td></tr><tr><td>it</td><td>it</td><td>its</td><td>its</td></tr><tr><td>we</td><td>us</td><td>our</td><td>ours</td></tr><tr><td>they</td><td>them</td><td>their</td><td>theirs</td></tr></table>'},
{t:'口诀',b:'主格在前当主语，宾格在后作宾语，形物后面跟名词，名物单独站得住。<br>介词（with, to, for, at …）后面用宾格。',tip:"it's = it is（它是）；its = 它的。"}],
w:'dict',
ex:[
{t:'题型一：一句里两个空',q:'This is ___ (I) book. Please give it to ___ (I).',s:[['第一个空后面有名词 book，要用形物 → my。',''],['第二个空在介词 to 后面，要用宾格 → me。','']],a:'my；me',m:'后面有名词用形物；动词、介词后面用宾格。'},
{t:'题型二：名物还是形物',q:'The red bike is ___ (she).',s:[['空格后面没有名词了。',''],['后面没名词 → 用名物：she → hers。','hers = her bike。']],a:'hers',m:''}],
traps:[['Please help I.','动词后面用宾格：Please help me.'],['This is mine book.','后面有名词用形物：This is my book.'],["The cat is playing with it's ball.","“它的”是 its，不是 it's（it is）。"],['Let we go.','let 后面用宾格：Let us go. / Let\'s go.']],
qs:[
{t:'mc',q:'Please help ___ with my English.',o:['I','my','me','mine'],a:2},
{t:'mc',q:'This is not my book. ___ is on the desk.',o:['My','Me','Mine','I'],a:2},
{t:'mc',q:'Is that ___ new coat?',o:['she','her','hers','herself'],a:1},
{t:'fill',q:"用所给词的适当形式填空：Let ___ (we) go to the park.",a:['us']},
{t:'fill',q:'用所给词的适当形式填空：The cat is playing with ___ (it) ball.',a:['its']},
{t:'fill',q:'用所给词的适当形式填空：These books are ___ (they).',a:['theirs']},
{t:'mc',q:"— Whose bag is this? — It's ___.",o:['he','him','his',"he's"],a:2},
{t:'mc',q:'Mr. Wang teaches ___ math.',o:['we','us','our','ours'],a:1},
{t:'tf',q:"“it's” 和 “its” 意思一样。",a:false,e:"it's = it is（它是），its 是“它的”。"},
{t:'order',q:'连词成句（那把尺子是我的。）',s:[['That',1],['ruler',2],['is',3],['mine.',4]]}]};

/* ---------------- 八年级上册 ---------------- */
LS.past1={id:'yy-past1',t:'一般过去时（一）：规则动词',sum:'过去发生的事；动词加 -ed 的四种变法；-ed 的三种读音',
goal:'看到过去的时间就想到一般过去时，会给规则动词加 -ed，会读 -ed。',
say:'八上第一单元一开学就讲假期去了哪里，用的全是一般过去时。它是这学期最重要的时态，我们分两课来学。',
v:{t:'一般过去时：已经过去的事',svg:`<svg viewBox="0 0 640 360">${bg}
<g data-x="3">${tx(320,56,'过去某个时间发生的事',{f:1,fs:26})}${tline(130,'过去')}${tx(320,232,'I [v|visited] my uncle [t|last week].',{e:1,fs:30})}
<g data-k="2">${['yesterday','last week','two days ago','in 2025','just now'].map((w,i)=>pill(95+i*112,300,`[t|${w}]`,'#e8f6ee',{e:1,fs:16,w:i===2?130:104})).join('')}</g></g>
<g data-k="3" data-x="7">${tx(320,44,'规则动词加 -ed 的四种变法',{f:1,fs:24})}
${tx(50,96,'play → play[v|ed]　visit → visit[v|ed]',{e:1,fs:23,a:'start'})}${tx(50,122,'① 一般情况：直接加 ed',{fs:17,a:'start'})}
<g data-k="4">${tx(50,170,'love → love[v|d]　live → live[v|d]',{e:1,fs:23,a:'start'})}${tx(50,196,'② e 结尾：只加 d',{fs:17,a:'start'})}</g>
<g data-k="5">${tx(50,244,'try → tr[v|ied]　study → stud[v|ied]',{e:1,fs:23,a:'start'})}${tx(50,270,'③ 辅音字母 + y：变 y 为 i 加 ed（play 是元音 + y，直接加）',{fs:17,a:'start'})}</g>
<g data-k="6">${tx(50,314,'stop → stop[v|ped]　plan → plan[v|ned]',{e:1,fs:23,a:'start'})}${tx(50,340,'④ 重读闭音节：双写最后的辅音字母再加 ed',{fs:17,a:'start'})}</g></g>
<g data-k="7" data-x="8">${tx(320,56,'-ed 的三种读音',{f:1,fs:26})}${box(30,90,180,200,'#e8f0ff')}${tx(120,136,'/t/',{e:1,fs:34})}${tx(120,180,'walked',{e:1,fs:24})}${tx(120,212,'liked',{e:1,fs:24})}${tx(120,262,'清辅音后',{fs:17})}${box(230,90,180,200,'#fff3d0')}${tx(320,136,'/d/',{e:1,fs:34})}${tx(320,180,'played',{e:1,fs:24})}${tx(320,212,'loved',{e:1,fs:24})}${tx(320,262,'浊辅音和元音后',{fs:17})}${box(430,90,180,200,'#fde2e2')}${tx(520,136,'/ɪd/',{e:1,fs:34})}${tx(520,180,'visited',{e:1,fs:24})}${tx(520,212,'needed',{e:1,fs:24})}${tx(520,262,'t 和 d 后',{fs:17})}</g>
<g data-k="8">${box(80,80,480,200,'#fff3d0')}${tx(320,126,'口诀',{f:1,fs:26})}${tx(320,176,'直接加，去 e 加，',{fs:24})}${tx(320,220,'变 y 加，双写加。',{fs:24})}${tx(320,258,'过去式不分主语，谁用都一样',{fs:18,c:'#d63c45'})}</g>
</svg>`,steps:[
{say:[['一般过去时，表示过去某个时间发生的事。','zh'],['I visited my uncle last week.','en','airy']]},
{say:'看到这些时间词就要用它：yesterday 昨天，last week 上周，two days ago 两天前，in 2025 在 2025 年，just now 刚才。'},
{say:[['规则动词变过去式，第一种：直接加 ed。','zh'],['play, played. visit, visited.','en','airy']]},
{say:[['第二种：以 e 结尾的，只加 d。','zh'],['love, loved. live, lived.','en','airy']]},
{say:[['第三种：辅音字母加 y 结尾的，变 y 为 i 再加 ed。play 的 y 前面是元音 a，所以直接加 ed。','zh'],['try, tried. study, studied.','en','airy']]},
{say:[['第四种：重读闭音节，双写最后一个辅音字母，再加 ed。','zh'],['stop, stopped. plan, planned.','en','airy']]},
{say:[['ed 有三种读音：在清辅音后面读 t，在浊辅音和元音后面读 d，在 t 和 d 后面读 id。','zh'],['walked, played, visited.','en','airy']]},
{say:'记口诀：直接加，去 e 加，变 y 加，双写加。还有一个好消息：过去式不分主语，我、你、他用的都一样。'}]},
dlg:{t:'假期去哪儿了？',scene:'开学第一天，安娜问杰克假期过得怎么样。',who:{A:'Anna',B:'Jack'},lines:[
['A','Hi, Jack! How **was** your vacation?','嗨，杰克！你的假期过得怎么样？','问过去的事：How is → How was。'],
['B','It **was** great! I **visited** my uncle in Hangzhou.','好极了！我去杭州看望了叔叔。','visit → visited，直接加 ed。'],
['A','Cool! What **did** you **do** there?','酷！你在那里做了什么？','问“做了什么”：What did you do?'],
['B','We **walked** around the West Lake and I **tried** some Longjing tea.','我们绕着西湖散步，我还尝了龙井茶。','walk → walked；try → tried（辅音字母 + y，变 y 为 i 加 ed）。'],
['A','**Did** you **like** it?','你喜欢吗？','疑问句借 did，like 用原形。'],
['B','Yes, I **loved** it. It **tasted** a little bitter but nice.','喜欢极了。尝起来有点苦，但很好喝。','love → loved（e 结尾只加 d）；taste → tasted（读 /ɪd/）。'],
['A','**Did** it **rain** a lot?','下了很多雨吗？'],
['B',"No, it **didn't**. But one day the rain **stopped** our boat trip.",'没有。不过有一天，一场雨让我们的游船泡汤了。','stop → stopped：重读闭音节，双写 p 再加 ed。'],
['A',"Oh, that's too bad!",'哦，太可惜了！']]},
words:[['vacation','/veɪˈkeɪʃn/','假期','How was your vacation?'],['visit','/ˈvɪzɪt/','拜访；参观','I visited my uncle.'],['uncle','/ˈʌŋkl/','叔叔；舅舅','My uncle lives in Hangzhou.'],['walk around','/wɔːk əˈraʊnd/','四处走走','We walked around the lake.'],['try','/traɪ/','尝试','I tried some tea.'],['taste','/teɪst/','品尝；尝起来','It tasted good.'],['bitter','/ˈbɪtə(r)/','苦的','The tea is a little bitter.'],['rain','/reɪn/','下雨；雨','Did it rain?'],['stop','/stɒp/','停止','The rain stopped.'],['trip','/trɪp/','旅行','We had a boat trip.'],['yesterday','/ˈjestədeɪ/','昨天','I played football yesterday.'],['ago','/əˈɡəʊ/','以前','two days ago']],
cards:[
{t:'什么时候用',b:'表示过去某个时间发生的事。<br>标志词：<b>yesterday, last week / month / year, … ago, in 2025, just now, then</b>。'},
{t:'规则动词加 -ed',b:'<table class="ftable"><tr><th>情况</th><th>变法</th><th>例子</th></tr><tr><td>一般情况</td><td>加 ed</td><td>play → played</td></tr><tr><td>e 结尾</td><td>加 d</td><td>love → loved</td></tr><tr><td>辅音字母 + y</td><td>变 y 为 i 加 ed</td><td>study → studied</td></tr><tr><td>重读闭音节</td><td>双写加 ed</td><td>stop → stopped</td></tr></table>',tip:'visit、listen 的重音不在最后，不双写：visited，listened。'},
{t:'-ed 的读音',b:'清辅音后读 <b>/t/</b>：walked, liked, helped<br>浊辅音和元音后读 <b>/d/</b>：played, loved, called<br>t 和 d 后读 <b>/ɪd/</b>：visited, wanted, needed'}],
w:['tense','dict'],
ex:[
{t:'题型一：一句话两个空',q:'Last Sunday I ___ (study) for the math test and my brother ___ (play) computer games.',s:[['看时间词 last Sunday（上周日）→ 一般过去时。',''],['study：y 前面是辅音字母 d → 变 y 为 i 加 ed → studied。',''],['play：y 前面是元音字母 a → 直接加 ed → played。','']],a:'studied；played',m:'先看时间，再看词尾。'},
{t:'题型二：为什么要双写',q:'写出 stop 和 plan 的过去式，并说说为什么。',s:[['stop：s-t-o-p，最后三个字母是“辅音 o 辅音”，而且只有一个音节，重读。','这叫重读闭音节。'],['重读闭音节要双写最后的辅音字母 → stopped。',''],['plan 同理 → planned。','']],a:'stopped；planned',m:''},
{t:'题型三：ed 读音辨析',q:'下面哪个单词划线部分的读音和其他不同？A. wanted　B. visited　C. played　D. needed',s:[['wanted、visited、needed 的 ed 前面都是 t 或 d → 读 /ɪd/。',''],['played 的 ed 前面是元音 → 读 /d/。','']],a:'C',m:''}],
traps:[['studyed','辅音字母 + y：变 y 为 i 加 ed → studied。'],['playd / plaied','元音字母 + y 直接加 ed → played。'],['stoped','重读闭音节要双写：stopped。'],['visitted','visit 的重音在前面，不双写：visited。']],
qs:[
{t:'fill',q:'写出过去式：play → ___',a:['played']},
{t:'fill',q:'写出过去式：study → ___',a:['studied']},
{t:'fill',q:'写出过去式：stop → ___',a:['stopped']},
{t:'fill',q:'写出过去式：live → ___',a:['lived']},
{t:'fill',q:'写出过去式：carry → ___',a:['carried']},
{t:'fill',q:'写出过去式：enjoy → ___',a:['enjoyed'],e:'元音字母 o + y，直接加 ed。'},
{t:'fill',q:'写出过去式：visit → ___',a:['visited']},
{t:'mc',q:'I ___ my grandparents last weekend.',o:['visit','visits','visited','am visiting'],a:2},
{t:'mc',q:'They ___ basketball two days ago.',o:['play','played','plays','playing'],a:1},
{t:'mc',q:'哪个单词的 -ed 读 /ɪd/？',o:['walked','played','wanted','loved'],a:2},
{t:'mc',q:'Which word is the sign of the simple past tense?（哪个是一般过去时的标志词）',o:['every day','tomorrow','yesterday','now'],a:2},
{t:'tf',q:'“He studyed English last night.” 拼写正确。',a:false,e:'应该是 studied。'}]};

LS.past2={id:'yy-past2',t:'一般过去时（二）：不规则动词和句型',sum:'go → went 这类要背；was / were；否定和疑问借 did，动词还原',
goal:'记住常考的不规则动词，会用 was / were，会把过去时的句子改成否定句和疑问句。',
say:'不规则动词没有规律，只能靠多读多用。下面的翻翻卡每天刷 5 分钟，一周就能记住一大半。',
v:{t:'过去时的句型',svg:`<svg viewBox="0 0 640 360">${bg}
<g data-x="2">${tx(320,52,'不规则动词：没有规律，要背',{f:1,fs:24})}${[['go','went'],['see','saw'],['eat','ate'],['take','took'],['buy','bought'],['have','had']].map(([a,b],i)=>`<g data-a="pop" data-k="1">${box(52+(i%3)*186,84+Math.floor(i/3)*110,166,92,'#fff')}${tx(135+(i%3)*186,124+Math.floor(i/3)*110,a,{e:1,fs:26})}${tx(135+(i%3)*186,160+Math.floor(i/3)*110,`[v|${b}]`,{e:1,fs:26})}</g>`).join('')}${tx(320,330,'下面的“翻翻卡”每天刷 5 分钟',{fs:18,c:'#d63c45'})}</g>
<g data-k="2" data-x="3">${tx(320,60,'be 的过去式：was 和 were',{f:1,fs:26})}${tx(200,130,'am / is',{e:1,fs:30})}${arr(270,122,340,122)}${tx(420,132,'[h|was]',{e:1,fs:34})}${tx(200,200,'are',{e:1,fs:30})}${arr(270,192,340,192)}${tx(420,202,'[h|were]',{e:1,fs:34})}${tx(320,276,'I [h|was] tired.　They [h|were] happy.',{e:1,fs:26})}</g>
<g data-k="3" data-x="4">${tx(320,60,'否定句：didn\'t + 动词原形',{f:1,fs:26})}${tx(320,136,'I [v|went] to the zoo.',{e:1,fs:32})}${arr(320,158,320,192)}${tx(320,236,"I [h|didn't] [v|go] to the zoo.",{e:1,fs:32})}${box(110,262,420,54,'#fde2e2')}${tx(320,296,"didn't 已经表示“过去”，went 变回 go",{fs:19})}</g>
<g data-k="4" data-x="6">${tx(320,60,'一般疑问句：Did + 主语 + 动词原形',{f:1,fs:24})}${tx(320,136,'[h|Did] you [v|go] to the zoo?',{e:1,fs:32})}<g data-k="5">${tx(320,206,"Yes, I [h|did].　 No, I [h|didn't].",{e:1,fs:28})}${tx(320,268,'[r|Where] [h|did] you [v|go]?　[r|What] [h|did] you [v|see]?',{e:1,fs:24})}${tx(320,300,'特殊疑问句 = 疑问词 + 一般疑问句',{fs:17})}</g></g>
<g data-k="6">${box(70,80,500,200,'#fff3d0')}${tx(320,126,'口诀',{f:1,fs:26})}${tx(320,176,'肯定句用过去式，否定疑问借 did；',{fs:22})}${tx(320,220,'did 一出现，动词变原形。',{fs:22})}</g>
</svg>`,steps:[
{say:[['很多常用动词的过去式是不规则的，没有规律，只能背。','zh'],['go, went. see, saw. eat, ate. take, took. buy, bought. have, had.','en','airy']]},
{say:[['be 动词的过去式有两个：am 和 is 变成 was，are 变成 were。','zh'],['I was tired. They were happy.','en','airy']]},
{say:[['否定句要请 did 帮忙：didn\'t 加动词原形。didn\'t 已经表示“过去”了，所以 went 要变回 go。','zh'],["I went to the zoo. I didn't go to the zoo.",'en','airy']]},
{say:[['一般疑问句把 Did 放到句首，动词也用原形。','zh'],['Did you go to the zoo?','en','airy']]},
{say:[['回答用 did 或 didn\'t。特殊疑问句就是在前面加上疑问词。','zh'],["Yes, I did. No, I didn't. Where did you go? What did you see?",'en','rounded']]},
{say:'记口诀：肯定句用过去式，否定疑问借 did；did 一出现，动词变原形。'}]},
dlg:{t:'上周末去哪儿了？',scene:'周一早上，凯特问琳达周末的事。',who:{A:'Kate',B:'Linda'},lines:[
['A','Where **did** you **go** last weekend, Linda?','琳达，你上周末去哪里了？','特殊疑问句：Where + did + 主语 + 动词原形？'],
['B','I **went** to the zoo with my classmates.','我和同学去了动物园。','go → went（不规则）。'],
['A','Sounds fun! What **did** you **see**?','听起来很有趣！你看到了什么？'],
['B','We **saw** pandas and monkeys. The monkeys **were** really funny.','我们看到了熊猫和猴子。猴子真是太逗了。','see → saw；the monkeys 是复数，用 were。'],
['A','**Did** you **take** any photos?','你拍照片了吗？'],
['B',"Yes, I **took** a lot. But I **didn't buy** anything.",'拍了，拍了很多。但我什么也没买。',"take → took；否定 didn't + 原形 buy。"],
['A','Why not?','为什么没买？'],
['B','Because I **forgot** my wallet at home!','因为我把钱包忘在家里了！','forget → forgot。'],
['A','Oh no! **Was** it a long day?','哎呀！那天很漫长吧？'],
['B','Yes, it **was**. I **was** very tired, so I **went** to bed early.','是的。我累坏了，所以早早就睡了。']]},
words:[['zoo','/zuː/','动物园','I went to the zoo.'],['classmate','/ˈklɑːsmeɪt/','同学','She is my classmate.'],['went','/went/','去（go 的过去式）','We went home.'],['saw','/sɔː/','看见（see 的过去式）','I saw a panda.'],['monkey','/ˈmʌŋki/','猴子','The monkeys were funny.'],['funny','/ˈfʌni/','好笑的','It was very funny.'],['photo','/ˈfəʊtəʊ/','照片','I took some photos.'],['bought','/bɔːt/','买（buy 的过去式）','She bought a dress.'],['forgot','/fəˈɡɒt/','忘记（forget 的过去式）','I forgot my wallet.'],['wallet','/ˈwɒlɪt/','钱包','Where is my wallet?'],['tired','/ˈtaɪəd/','累的','I was tired.'],['was','/wɒz/','是（am / is 的过去式）','It was great.']],
cards:[
{t:'be 的过去式',f:'am / is → was　　are → were',b:"否定：wasn't / weren't　　疑问：Was / Were + 主语 …?"},
{t:'行为动词的句型',f:"肯定：主语 + 过去式　　否定：主语 + didn't + 原形　　疑问：Did + 主语 + 原形 …?",b:"回答：Yes, I did. / No, I didn't.<br>特殊疑问：Where / What / How … did you …?",tip:'did 和 didn\'t 后面的动词一定要用原形。'},
{t:'常考不规则动词',b:'go → went，see → saw，eat → ate，take → took，buy → bought，have → had，do → did，make → made，get → got，come → came，say → said，tell → told，think → thought，write → wrote，swim → swam，run → ran，sit → sat，feel → felt，leave → left，forget → forgot'}],
w:['irr','tense','dict'],
ex:[
{t:'题型一：一句话改三次',q:'She bought a new dress yesterday.（① 改否定句　② 改一般疑问句并作肯定回答　③ 对 a new dress 提问）',s:[['先找动词：bought 是 buy 的过去式。',''],["① 否定：didn't + 原形 → She didn't buy a new dress yesterday.",'bought 还原成 buy。'],['② 疑问：Did she buy a new dress yesterday? — Yes, she did.',''],['③ 对“东西”提问用 What，再接一般疑问句 → What did she buy yesterday?','a new dress 被 What 替代，要去掉。']],a:"She didn't buy a new dress yesterday. / Did she buy a new dress yesterday? — Yes, she did. / What did she buy yesterday?",m:'did 一出现，动词变原形。'},
{t:'题型二：was 还是 were',q:'I ___ (be) at home last night, but my parents ___ (be) at the cinema.',s:[['last night → 一般过去时。',''],['主语 I → was。',''],['主语 my parents 是复数 → were。','']],a:'was；were',m:''}],
traps:[['Did you went to the park?','did 后面用原形：Did you go to the park?'],["I didn't saw him.","didn't 后面用原形：I didn't see him."],['They was at home.','主语是复数，用 were：They were at home.'],['buyed / goed / eated','不规则动词要背：bought / went / ate。']],
qs:[
{t:'fill',q:'写出过去式：go → ___',a:['went']},
{t:'fill',q:'写出过去式：see → ___',a:['saw']},
{t:'fill',q:'写出过去式：buy → ___',a:['bought']},
{t:'fill',q:'写出过去式：take → ___',a:['took']},
{t:'fill',q:'写出过去式：eat → ___',a:['ate']},
{t:'mc',q:'— Where ___ you go on vacation? — I went to Beijing.',o:['do','did','are','was'],a:1},
{t:'mc',q:"He didn't ___ to school yesterday.",o:['go','went','goes','going'],a:0},
{t:'mc',q:'There ___ many people in the park last Sunday.',o:['is','are','was','were'],a:3,e:'last Sunday 用过去时；many people 是复数，用 were。'},
{t:'mc',q:'— Did you have a good time? — ___',o:["Yes, I did.","Yes, I do.","Yes, I was.","Yes, I had."],a:0},
{t:'mc',q:'My mother ___ a nice dinner for us last night.',o:['makes','make','made','making'],a:2},
{t:'order',q:'连词成句（你昨天做了什么？）',s:[['What',1],['did',2],['you',3],['do',4],['yesterday?',5]]},
{t:'tf',q:'“Did you saw the movie?” 是正确的。',a:false,e:'应该是 Did you see the movie?'}]};

LS.comp={id:'yy-comp',t:'形容词的比较级和最高级',sum:'两者比较用比较级 + than，三者以上用 the + 最高级；-er / -est 和 more / most',
goal:'会写比较级和最高级，知道什么时候用 than，什么时候用 the … in / of。',
say:'比较级就是“比一比”。两个人比用比较级，三个以上比出第一名用最高级。',
v:{t:'比一比：比较级和最高级',svg:`<svg viewBox="0 0 640 360">${bg}
<g data-x="3"><rect x="0" y="282" width="640" height="78" fill="#d9e6c8"/>
<g>${kid(140,190,'#3b4fc4','#3a2a20')}<rect x="126" y="256" width="28" height="26" fill="#3b4fc4"/>${tx(140,316,'Tom',{e:1,fs:20})}${tx(140,342,'1.50 m',{e:1,fs:16})}</g>
<g>${kid(320,166,'#13895a','#3a2a20')}<rect x="306" y="232" width="28" height="50" fill="#13895a"/>${tx(320,316,'Sam',{e:1,fs:20})}${tx(320,342,'1.60 m',{e:1,fs:16})}</g>
<g>${kid(500,140,'#d63c45','#3a2a20')}<rect x="486" y="206" width="28" height="76" fill="#d63c45"/>${tx(500,316,'Ben',{e:1,fs:20})}${tx(500,342,'1.70 m',{e:1,fs:16})}</g>
${bubble(150,40,250,52,'Sam is [v|taller] than Tom.',{k:1,fs:21})}<g data-k="2">${bubble(300,14,320,52,'Ben is [h|the tallest] of the three.',{fs:21,tail:'r'})}</g></g>
<g data-k="3" data-x="4">${tx(320,56,'两个比 vs 三个以上比',{f:1,fs:26})}${box(40,90,270,190,'#e8f0ff')}${tx(175,130,'两个比',{f:1,fs:22})}${tx(175,180,'比较级 + [r|than]',{fs:22})}${tx(175,236,'taller than',{e:1,fs:24})}${box(330,90,270,190,'#fde2e2')}${tx(465,130,'三个以上比',{f:1,fs:22})}${tx(465,180,'[r|the] + 最高级 + in / of',{fs:20})}${tx(465,236,'the tallest in …',{e:1,fs:24})}</g>
<g data-k="4" data-x="6">${tx(320,40,'怎么变',{f:1,fs:24})}
${tx(40,86,'tall → tall[v|er] → tall[h|est]',{e:1,fs:22,a:'start'})}${tx(420,86,'直接加',{fs:17,a:'start'})}
${tx(40,136,'nice → nice[v|r] → nice[h|st]',{e:1,fs:22,a:'start'})}${tx(420,136,'e 结尾加 r / st',{fs:17,a:'start'})}
${tx(40,186,'big → big[v|ger] → big[h|gest]',{e:1,fs:22,a:'start'})}${tx(420,186,'重读闭音节双写',{fs:17,a:'start'})}
${tx(40,236,'happy → happ[v|ier] → happ[h|iest]',{e:1,fs:22,a:'start'})}${tx(420,236,'辅音 + y 变 i',{fs:17,a:'start'})}
<g data-k="5">${tx(40,296,'outgoing → [v|more] outgoing → [h|most] outgoing',{e:1,fs:21,a:'start'})}${tx(40,326,'多音节词：前面加 more / most（interesting, beautiful, popular）',{fs:17,a:'start'})}</g></g>
<g data-k="6" data-x="7">${tx(320,56,'不规则的要背',{f:1,fs:26})}${[['good / well','better','best'],['bad','worse','worst'],['many / much','more','most'],['little','less','least'],['far','farther','farthest']].map(([a,b,c],i)=>tx(320,108+i*46,`${a} → [v|${b}] → [h|${c}]`,{e:1,fs:24})).join('')}</g>
<g data-k="7">${tx(320,52,'两个小规则',{f:1,fs:26})}${box(40,80,560,110,'#fff')}${tx(320,122,'as + [r|原级] + as：和……一样',{fs:20})}${tx(320,162,'I am [r|as tall as] you.',{e:1,fs:26})}${box(40,206,560,120,'#fff3d0')}${tx(320,248,'修饰比较级用 much / a little / even，不用 very',{fs:20})}${tx(320,290,'Ben is [r|much] taller than Tom.',{e:1,fs:26})}</g>
</svg>`,steps:[
{say:[['Tom 一米五，Sam 一米六。两个人比，用【比较级】，后面跟 than。','zh'],['Sam is taller than Tom.','en','airy']]},
{say:[['三个人里 Ben 最高。三个以上比，用【最高级】，前面加 the。','zh'],['Ben is the tallest of the three.','en','rounded']]},
{say:'总结：两个比，比较级加 than；三个以上比，the 加最高级，后面常跟 in 或 of。'},
{say:[['怎么变？一般直接加 er、est；e 结尾只加 r、st；重读闭音节双写；辅音字母加 y，变 y 为 i。','zh'],['tall, taller, tallest. big, bigger, biggest. happy, happier, happiest.','en','airy']]},
{say:[['多音节的长单词，前面加 more 和 most。','zh'],['outgoing, more outgoing, most outgoing.','en','airy']]},
{say:[['还有几个不规则的，必须背下来。','zh'],['good, better, best. bad, worse, worst. many, more, most.','en','airy']]},
{say:[['两个小规则：as 和 as 中间用原级，表示“一样”；修饰比较级用 much、a little、even，不能用 very。','zh'],['I am as tall as you. Ben is much taller than Tom.','en','airy']]}]},
dlg:{t:'双胞胎姐妹',scene:'艾米在操场上看到一个高个子女生。',who:{A:'Amy',B:'Tina'},lines:[
['A',"Who's that tall girl, Tina?",'蒂娜，那个高个子女生是谁？'],
['B',"That's my sister Tara. She's **taller than** me.",'那是我姐姐塔拉。她比我高。','两个人比：比较级 taller + than。'],
['A','You two look the same!','你们俩看起来一模一样！'],
['B',"Yes, but she's **more outgoing than** me.",'是的，但她比我外向。','outgoing 是多音节词，前面加 more。'],
['A',"Who's **the best** singer in your family?",'你家谁唱歌最好？','good 的最高级是 best，最高级前加 the。'],
['B','My mom. She sings **better than** all of us.','我妈妈。她唱得比我们都好。','well 的比较级是 better。'],
['A',"And who's **the funniest**?",'那谁最搞笑？','funny → funniest：变 y 为 i 加 est。'],
['B',"My dad, of course! He's **as funny as** a clown.",'当然是我爸爸！他和小丑一样好笑。','as + 原级 + as：和……一样。']]},
words:[['tall','/tɔːl/','高的','She is tall.'],['taller','/ˈtɔːlə(r)/','更高的','He is taller than me.'],['outgoing','/ˈaʊtɡəʊɪŋ/','外向的','Tara is outgoing.'],['same','/seɪm/','相同的','We look the same.'],['singer','/ˈsɪŋə(r)/','歌手','She is a good singer.'],['better','/ˈbetə(r)/','更好的','Your English is better than mine.'],['best','/best/','最好的','She is the best student.'],['funny','/ˈfʌni/','好笑的','My dad is funny.'],['than','/ðæn/','比','I am taller than you.'],['clown','/klaʊn/','小丑','He is as funny as a clown.']],
cards:[
{t:'怎么用',b:'两者比较：<b>比较级 + than</b>：Sam is taller than Tom.<br>三者以上：<b>the + 最高级 + in / of</b>：Ben is the tallest in our class / of the three.<br>一样：<b>as + 原级 + as</b>；不如：<b>not as + 原级 + as</b>。'},
{t:'规则变化',b:'<table class="ftable"><tr><th>情况</th><th>变法</th><th>例子</th></tr><tr><td>一般</td><td>加 er / est</td><td>tall → taller → tallest</td></tr><tr><td>e 结尾</td><td>加 r / st</td><td>nice → nicer → nicest</td></tr><tr><td>重读闭音节</td><td>双写再加</td><td>big → bigger，hot → hotter，thin → thinner</td></tr><tr><td>辅音 + y</td><td>变 y 为 i 再加</td><td>happy → happier，funny → funnier</td></tr><tr><td>多音节</td><td>more / most</td><td>interesting → more interesting</td></tr></table>'},
{t:'不规则（必背）',b:'good / well → better → best<br>bad → worse → worst<br>many / much → more → most<br>little → less → least<br>far → farther → farthest',tip:'修饰比较级用 much、a little、even、far，不能用 very。'}],
w:['comp','dict'],
ex:[
{t:'题型一：看到 than',q:'Lucy is ___ (thin) than her sister.',s:[['看到 than → 两个比 → 用比较级。',''],['thin：t-h-i-n，“辅音 i 辅音”结尾，重读闭音节。',''],['要双写 n 再加 er → thinner。','']],a:'thinner',m:'than 前面一定是比较级。'},
{t:'题型二：看到 of all / in the class',q:'This is ___ (interesting) book of all.',s:[['of all（所有当中）→ 三个以上比 → 最高级。',''],['interesting 是多音节词 → 前面加 most。',''],['最高级前面加 the → the most interesting。','']],a:'the most interesting',m:''},
{t:'题型三：as … as',q:'My brother is as ___ (tall) as my father.',s:[['看到 as … as → 中间用原级。',''],['所以填 tall。','不能填 taller。']],a:'tall',m:''}],
traps:[['more taller','单音节词不能再加 more：taller。'],['very taller','修饰比较级用 much / a little / even：much taller。'],['the most good','good 是不规则变化：the best。'],['as taller as','as … as 中间用原级：as tall as。']],
qs:[
{t:'fill',q:'写出比较级：big → ___',a:['bigger']},
{t:'fill',q:'写出比较级：happy → ___',a:['happier']},
{t:'fill',q:'写出最高级：good → ___',a:['best','the best']},
{t:'fill',q:'写出比较级：bad → ___',a:['worse']},
{t:'mc',q:'Tom is ___ than his brother.',o:['tall','taller','tallest','the tallest'],a:1},
{t:'mc',q:'She is ___ student in our class.',o:['outgoing','more outgoing','the most outgoing','most outgoing'],a:2},
{t:'mc',q:'This box is ___ heavier than that one.',o:['very','much','more','most'],a:1,e:'修饰比较级用 much。'},
{t:'mc',q:'I am as ___ as my sister.',o:['tall','taller','tallest','the tallest'],a:0},
{t:'mc',q:'Which is ___, the sun, the moon or the earth?',o:['big','bigger','biggest','the biggest'],a:3,e:'三个比，用 the + 最高级。'},
{t:'fill',q:'用所给词的适当形式填空：My English is ___ (good) than before.',a:['better']},
{t:'order',q:'连词成句（她是我们班最受欢迎的女孩。）',s:[['She is',1],['the most popular',2],['girl',3],['in our class.',4]]},
{t:'tf',q:'“He is more taller than me.” 是正确的。',a:false,e:'应该是 He is taller than me.'}]};

LS.fut={id:'yy-fut',t:'一般将来时：will 和 be going to',sum:'will + 原形、be going to + 原形；There will be；if 从句“主将从现”',
goal:'会用 will 和 be going to 谈论将来，会用 There will be，会用“主将从现”。',
say:'将来时的动词永远是原形，这是它最友好的地方。',
v:{t:'说说将来的事',svg:`<svg viewBox="0 0 640 360">${bg}
<g data-x="3">${tx(320,56,'将来要发生的事',{f:1,fs:26})}${tline(130,'将来')}${tx(320,232,'I [h|will] [v|visit] my grandma [t|tomorrow].',{e:1,fs:28})}
<g data-k="2">${['tomorrow','next week','in 2030','in the future','soon'].map((w,i)=>pill(95+i*112,300,`[t|${w}]`,'#e8f6ee',{e:1,fs:16,w:i===3?130:104})).join('')}</g></g>
<g data-k="3" data-x="5">${tx(320,52,'两种说法，动词都用原形',{f:1,fs:24})}${box(30,80,280,220,'#e8f0ff')}${tx(170,120,'[h|will] + 动词原形',{fs:22})}${tx(170,160,'预测、临时决定',{fs:18})}${tx(170,210,'It [h|will] [v|rain].',{e:1,fs:22})}${tx(170,250,'People [h|will] [v|live] longer.',{e:1,fs:20})}
<g data-k="4">${box(330,80,280,220,'#fff3d0')}${tx(470,120,'[h|be going to] + 原形',{fs:21})}${tx(470,160,'打算、计划；有迹象',{fs:18})}${tx(470,210,"I'm [h|going to] [v|visit] Beijing.",{e:1,fs:19})}${tx(470,250,"Look! It's [h|going to] [v|rain].",{e:1,fs:19})}</g></g>
<g data-k="5" data-x="6">${tx(320,56,'否定和疑问',{f:1,fs:26})}${tx(320,120,"I [h|won't] [v|be] late.",{e:1,fs:28})}${tx(320,150,"won't = will not",{e:1,fs:18})}${tx(320,210,'[h|Will] you [v|come]?　Yes, I will.',{e:1,fs:26})}${tx(320,270,"[h|Are] you [h|going to] [v|play]?　No, I'm not.",{e:1,fs:24})}</g>
<g data-k="6" data-x="7">${tx(320,60,'将来会有：There will be',{f:1,fs:26})}${tx(320,140,'There [h|will be] more trees in our city.',{e:1,fs:26})}${box(120,190,400,60,'#fde2e2')}${tx(320,228,'不能说 There will have',{fs:20,c:'#d63c45'})}</g>
<g data-k="7">${tx(320,56,'if 从句：主将从现',{f:1,fs:26})}${tx(320,136,'If it [b|rains] tomorrow,',{e:1,fs:28})}${tx(320,180,'I [h|will stay] at home.',{e:1,fs:28})}${box(70,214,240,70,'#e8f0ff')}${tx(190,256,'从句（if）用一般现在时',{fs:17})}${box(330,214,240,70,'#fde2e2')}${tx(450,256,'主句用一般将来时',{fs:17})}</g>
</svg>`,steps:[
{say:[['一般将来时，表示将来要发生的事。','zh'],['I will visit my grandma tomorrow.','en','airy']]},
{say:'标志词：tomorrow 明天，next week 下周，in 2030 在 2030 年，in the future 将来，soon 很快。'},
{say:[['第一种说法：will 加动词原形，常用来预测，或者临时决定。','zh'],['It will rain. People will live longer.','en','airy']]},
{say:[['第二种说法：be going to 加动词原形，表示打算、计划，或者看到了迹象。','zh'],["I'm going to visit Beijing. Look! It's going to rain.",'en','airy']]},
{say:[['否定句：will not 缩写成 won\'t。疑问句：把 will 或 be 提到句首。','zh'],["I won't be late. Will you come? Yes, I will.",'en','rounded']]},
{say:[['表示“将来会有”，用 There will be，不能说 There will have。','zh'],['There will be more trees in our city.','en','airy']]},
{say:[['最后一个考点：if 引导的条件句，【主将从现】。if 那一半用一般现在时，另一半用一般将来时。','zh'],['If it rains tomorrow, I will stay at home.','en','airy']]}]},
dlg:{t:'长大以后',scene:'班会课上，老师让大家聊聊自己的未来。',who:{A:'Jill',B:'Ken'},lines:[
['A','What **are** you **going to be** when you grow up, Ken?','肯，你长大后打算做什么？','be going to + 动词原形，表示打算、计划。'],
['B',"I**'m going to be** a doctor.",'我打算当一名医生。'],
['A','How **are** you **going to do** that?','你打算怎么做到呢？'],
['B',"I**'m going to study** biology really hard.",'我打算努力学习生物。'],
['A','Do you think there **will be** robots in every home in the future?','你觉得将来每个家庭都会有机器人吗？','There will be：将来会有……'],
['B','Yes, I think there **will**. And people **will live** longer.','是的，我觉得会。而且人们会活得更久。','will + 动词原形。'],
['A','**Will** you **move** to another city?','你会搬到别的城市去吗？'],
['B',"Maybe. But I **won't forget** my old friends!",'也许吧。但我不会忘记老朋友的！',"won't = will not。"],
['A','If you **become** a doctor, I**\'ll visit** you!','如果你当了医生，我会去看你的！','主将从现：if 后面用一般现在时，主句用将来时。']]},
words:[['grow up','/ɡrəʊ ʌp/','长大','I want to be a doctor when I grow up.'],['doctor','/ˈdɒktə(r)/','医生','She is going to be a doctor.'],['biology','/baɪˈɒlədʒi/','生物（学科）','I like biology.'],['robot','/ˈrəʊbɒt/','机器人','There will be robots in every home.'],['future','/ˈfjuːtʃə(r)/','将来','in the future'],['move','/muːv/','搬家；移动','We will move to Shanghai.'],['another','/əˈnʌðə(r)/','另一个','another city'],['forget','/fəˈɡet/','忘记',"I won't forget you."],['tomorrow','/təˈmɒrəʊ/','明天','See you tomorrow.'],['won\'t','/wəʊnt/','不会（will not）',"It won't rain."]],
cards:[
{t:'will 和 be going to',f:'will + 动词原形　　am / is / are going to + 动词原形',b:'will：预测、临时决定、客观会发生的事。<br>be going to：打算、计划；根据迹象判断要发生的事。<br>标志词：<b>tomorrow, next …, in + 将来的年份, in the future, soon</b>。'},
{t:'否定和疑问',b:"will not = <b>won't</b>　　Will you …? — Yes, I will. / No, I won't.<br>I'm not going to …　Are you going to …? — Yes, I am. / No, I'm not."},
{t:'There will be 和主将从现',b:'将来会有：<b>There will be …</b>（不说 There will have）。<br>if 条件句：<b>主将从现</b>：If it rains tomorrow, I will stay at home.',tip:'if 从句里不能用 will：If it will rain … 是错的。'}],
w:['tense','dict'],
ex:[
{t:'题型一：用所给词的正确形式填空',q:'I ___ (visit) my aunt next Sunday.',s:[['看时间词 next Sunday（下周日）→ 一般将来时。',''],['可以用 will + 原形 → will visit。',''],['也可以用 be going to：主语 I → am going to visit。','两个都对。']],a:'will visit / am going to visit',m:''},
{t:'题型二：There be 的将来时',q:'There ___ (be) a sports meeting in our school next week.',s:[['next week → 将来。',''],['There be 的将来时：There will be（或 There is going to be）。','不能写 There will have。']],a:'will be / is going to be',m:''},
{t:'题型三：主将从现',q:"If it ___ (rain) tomorrow, we ___ (not go) to the park.",s:[['看到 if 条件句 → 主将从现。',''],['if 后面用一般现在时：主语 it 是三单 → rains。',''],["主句用将来时的否定：won't go。",'']],a:"rains；won't go",m:'if 那半句“现在”，另一半“将来”。'}],
traps:[['I will to go there.','will 后面直接跟原形：I will go there.'],['There will have a party.','将来会有：There will be a party.'],['If it will rain tomorrow, I will stay at home.','if 从句用一般现在时：If it rains tomorrow …'],['She is going to visits her aunt.','be going to 后面用原形：is going to visit。']],
qs:[
{t:'mc',q:'I ___ my grandparents next weekend.',o:['visit','visited','will visit','visits'],a:2},
{t:'mc',q:'There ___ a football match tomorrow.',o:['will have','will be','is having','has'],a:1},
{t:'mc',q:"— Will you come to my party? — Sorry, I ___.",o:["don't","won't","didn't","am not"],a:1},
{t:'mc',q:'Look at the dark clouds! It ___ rain.',o:['is going to','will be','was','is'],a:0,e:'看到乌云这个迹象，用 be going to。'},
{t:'mc',q:"If you ___ hard, you'll pass the exam.",o:['study','will study','studied','studying'],a:0,e:'主将从现：if 从句用一般现在时。'},
{t:'mc',q:'She is going to ___ a teacher.',o:['be','is','being','been'],a:0},
{t:'fill',q:"写出缩写：will not = ___",a:["won't"]},
{t:'fill',q:'用所给词的适当形式填空：He ___ (be) 15 years old next year.',a:['will be','is going to be']},
{t:'fill',q:"用所给词的适当形式填空：If it ___ (not rain) tomorrow, we will go hiking.",a:["doesn't rain","does not rain"]},
{t:'order',q:'连词成句（你明年打算做什么？）',s:[['What',1],['are you going to',2],['do',3],['next year?',4]]},
{t:'tf',q:'“There will have more cars in the future.” 是正确的。',a:false,e:'应该是 There will be more cars in the future.'}]};

LS.freq={id:'yy-freq',t:'频率副词和 How often',sum:'always > usually > often > sometimes > hardly ever > never；once / twice / three times a week',
goal:'会按频率排列频率副词，会用 How often 提问和回答，知道频率副词放在句子的哪个位置。',
say:'这一课的题目很好拿分：记住一张“频率梯子”，再记住频率副词站在哪里。',
v:{t:'频率梯子',svg:`<svg viewBox="0 0 640 360">${bg}
<g data-x="3">${tx(320,44,'多久做一次？',{f:1,fs:26})}${[['always','总是','100%',540],['usually','通常','80%',440],['often','经常','60%',340],['sometimes','有时','40%',240],['hardly ever','几乎从不','5%',150],['never','从不','0%',90]].map(([w,z,p,len],i)=>`<g data-k="1" data-a="right"><rect x="60" y="${68+i*44}" width="${len*.82}" height="34" rx="8" fill="${['#13895a','#3b8f6a','#6aa86e','#c9a400','#e0761c','#d63c45'][i]}" opacity=".85"/><text x="70" y="${91+i*44}" font-size="19" fill="#fff" class="te" font-weight="600">${w}</text><text x="${70+len*.82}" y="${91+i*44}" font-size="17" fill="${INK}">${z} ${p}</text></g>`).join('')}</g>
<g data-k="3" data-x="4">${tx(320,56,'站在哪里？',{f:1,fs:26})}${tx(320,130,'I [t|always] [v|get up] early.',{e:1,fs:30})}${tx(320,166,'行为动词的前面',{fs:18})}${tx(320,236,'He [h|is] [t|always] late.',{e:1,fs:30})}${tx(320,272,'be 动词的后面',{fs:18})}${tx(320,326,'口诀：行前 be 后',{fs:22,c:'#d63c45'})}</g>
<g data-k="4" data-x="6">${tx(320,56,'具体次数',{f:1,fs:26})}${tx(320,120,'[t|once] a week　一周一次',{e:1,fs:26})}${tx(320,170,'[t|twice] a month　一月两次',{e:1,fs:26})}${tx(320,220,'[t|three times] a year　一年三次',{e:1,fs:26})}<g data-k="5">${box(100,250,440,64,'#fff3d0')}${tx(320,290,'三次及以上：数字 + times',{fs:20})}</g></g>
<g data-k="6">${tx(320,56,'How often 问频率',{f:1,fs:26})}${bubble(70,90,360,56,'[r|How often] do you exercise?',{fs:22})}${bubble(210,190,360,56,'[t|Twice a week].',{fs:22,tail:'r'})}${tx(320,310,'How long 问多长时间，How often 问多久一次',{fs:18,c:'#d63c45'})}</g>
</svg>`,steps:[
{say:[['频率副词表示“多久做一次”。从高到低是：always 总是，usually 通常，often 经常，sometimes 有时，hardly ever 几乎从不，never 从不。','zh'],['always, usually, often, sometimes, hardly ever, never.','en','airy']]},
{say:'记住这个梯子，做排序题、选择题都不会错。'},
{say:[['频率副词放在哪里？行为动词的前面，be 动词的后面。口诀：行前 be 后。','zh'],['I always get up early. He is always late.','en','airy']]},
{say:[['说具体次数：一次 once，两次 twice，三次以上用数字加 times。','zh'],['once a week, twice a month, three times a year.','en','airy']]},
{say:'注意：三次和三次以上，都是数字加 times。'},
{say:[['问“多久一次”用 How often。别和 How long 搞混，How long 问的是多长时间。','zh'],['How often do you exercise? Twice a week.','en','rounded']]}]},
dlg:{t:'你多久锻炼一次？',scene:'学校做“健康生活”调查，莉莉采访托尼。',who:{A:'Lily',B:'Tony'},lines:[
['A','What do you **usually** do on weekends?','你周末通常做什么？','usually 通常。'],
['B','I **always** exercise. I play tennis **twice a week**.','我总是锻炼身体。我一周打两次网球。','twice a week 一周两次。'],
['A','**How often** do you go to the movies?','你多久去看一次电影？','How often 问频率。'],
['B','**Once a month**. What about you?','一个月一次。你呢？'],
['A','I **hardly ever** go to the movies. I **often** read at home.','我几乎不去看电影。我常在家看书。','hardly ever 几乎从不。'],
['B','Do you eat junk food?','你吃垃圾食品吗？'],
['A','**Sometimes**. But I **never** drink coffee.','有时候吃。但我从不喝咖啡。','never 从不。'],
['B',"That's healthy! You **are always** full of energy.",'真健康！难怪你总是精力充沛。','be 动词后面放频率副词：are always。']]},
words:[['always','/ˈɔːlweɪz/','总是','I always get up early.'],['usually','/ˈjuːʒuəli/','通常','I usually walk to school.'],['often','/ˈɒfn/','经常','She often reads books.'],['sometimes','/ˈsʌmtaɪmz/','有时','Sometimes I go swimming.'],['hardly ever','/ˈhɑːdli ˈevə(r)/','几乎从不','He hardly ever watches TV.'],['never','/ˈnevə(r)/','从不','I never drink coffee.'],['once','/wʌns/','一次','once a week'],['twice','/twaɪs/','两次','twice a month'],['exercise','/ˈeksəsaɪz/','锻炼','I exercise every day.'],['junk food','/dʒʌŋk fuːd/','垃圾食品','Junk food is bad for you.'],['healthy','/ˈhelθi/','健康的','Eat healthy food.'],['energy','/ˈenədʒi/','精力；能量','He is full of energy.']],
cards:[
{t:'频率梯子',f:'always > usually > often > sometimes > hardly ever > never',b:'100% → 0%，从高到低。'},
{t:'位置：行前 be 后',b:'行为动词的前面：I <b>often</b> play tennis.<br>be 动词和助动词的后面：He is <b>always</b> late. / I can <b>never</b> forget it.'},
{t:'次数和提问',b:'once（一次）、twice（两次）、three times（三次）…… + a day / week / month / year。<br><b>How often</b>（多久一次）↔ <b>How long</b>（多长时间）↔ <b>How soon</b>（多久以后）。'}],
w:'dict',
ex:[
{t:'题型一：对划线部分提问',q:'She goes to the library <u>twice a week</u>.（对划线部分提问）',s:[['划线部分是“一周两次”，是频率 → 用 How often。',''],['原句是三单的一般现在时 → 借 does，goes 还原成 go。',''],['How often does she go to the library?','']],a:'How often does she go to the library?',m:'次数 → How often；时长 → How long。'},
{t:'题型二：频率副词放哪里',q:'把 usually 放进句子：He is late for school.',s:[['句子里的动词是 is，是 be 动词。',''],['频率副词放在 be 动词后面 → He is usually late for school.','行前 be 后。']],a:'He is usually late for school.',m:''}],
traps:[['two times a week','两次用 twice：twice a week。'],['I go always to school by bike.','行为动词前面：I always go to school by bike.'],['How long do you go swimming? — Once a week.','问频率用 How often。']],
qs:[
{t:'mc',q:'— ___ do you watch TV? — Twice a week.',o:['How long','How often','How many','How much'],a:1},
{t:'mc',q:'按频率从高到低排列，正确的是（　）',o:['always, often, usually, never','usually, always, often, never','always, usually, often, never','never, often, usually, always'],a:2},
{t:'mc',q:'He ___ late for school. He is a good student.',o:['is always','is never','always is','never is'],a:1,e:'好学生从不迟到；频率副词放在 be 动词后面。'},
{t:'fill',q:'一周三次：___ a week',a:['three times']},
{t:'fill',q:'一月两次：___ a month',a:['twice']},
{t:'mc',q:'I ___ eat junk food because it is bad for my health.',o:['always','usually','often','hardly ever'],a:3},
{t:'mc',q:'— How often does your father exercise? — ___',o:['For two hours.','Every day.','In the morning.','Two years ago.'],a:1},
{t:'order',q:'连词成句（我通常步行上学。）',s:[['I',1],['usually',2],['walk',3],['to school.',4]]},
{t:'tf',q:'“Sometimes”的频率比“often”高。',a:false,e:'often（经常）比 sometimes（有时）高。'}]};

LS.modal={id:'yy-modal',t:'情态动词和发出邀请',sum:'can / could / should / must / have to；邀请、接受和拒绝怎么说',
goal:'会用 can、could、should、must、have to，会发出邀请，会礼貌地接受和拒绝。',
say:'情态动词有个共同点：后面的动词永远用原形，而且不随主语变化。',
v:{t:'情态动词',svg:`<svg viewBox="0 0 640 360">${bg}
<g data-x="2">${tx(320,56,'情态动词的共同点',{f:1,fs:26})}${tx(320,140,'情态动词 + [v|动词原形]',{fs:36})}${tx(320,210,'He [h|can] [v|swim].（不是 cans，也不是 swims）',{e:1,fs:22})}${tx(320,276,'否定直接加 not，疑问直接提前',{fs:20})}</g>
<g data-k="2" data-x="5">${tx(320,40,'各自的意思',{f:1,fs:24})}
${[['can','能、会；可以（请求）','I [h|can] swim.'],['could','能（can 的过去式）；可以（更礼貌）','[h|Could] you help me?'],['should','应该（建议）','You [h|should] drink more water.'],['must','必须（自己觉得要做）','I [h|must] finish my homework.'],['have to','不得不（客观上要做）','She [h|has to] look after her sister.']].map(([m,z,e],i)=>`<g data-k="${i<2?2:i<4?3:4}" data-a="left">${tx(50,88+i*56,`[h|${m}]`,{e:1,fs:24,a:'start'})}${tx(170,88+i*56,z,{fs:17,a:'start'})}${tx(50,112+i*56,e,{e:1,fs:17,a:'start'})}</g>`).join('')}</g>
<g data-k="5" data-x="6">${tx(320,56,"mustn't 和 don't have to 不一样",{f:1,fs:24})}${box(30,90,280,200,'#fde2e2')}${tx(170,136,"[r|mustn't]",{e:1,fs:30})}${tx(170,178,'禁止，不许',{fs:20})}${tx(170,236,"You mustn't smoke here.",{e:1,fs:18})}${box(330,90,280,200,'#e8f6ee')}${tx(470,136,"[g|don't have to]",{e:1,fs:26})}${tx(470,178,'不必',{fs:20})}${tx(470,236,"You don't have to hurry.",{e:1,fs:18})}${tx(320,330,"Must I …? 的否定回答：No, you needn't / don't have to.",{e:1,fs:18})}</g>
<g data-k="6">${tx(320,48,'邀请、接受和拒绝',{f:1,fs:24})}${bubble(40,74,380,52,'[r|Can you come] to my party?',{fs:21})}${bubble(220,150,380,52,"Sure, [g|I'd love to].",{fs:21,tail:'r'})}${bubble(220,232,380,52,"Sorry, I can't. I [h|have to] study.",{fs:20,tail:'r'})}${tx(130,320,'接受',{fs:17,c:'#13895a'})}${tx(130,250,'拒绝要说理由',{fs:17,c:'#d63c45'})}</g>
</svg>`,steps:[
{say:[['情态动词的共同点：后面的动词永远用原形，而且不随主语变化。否定直接加 not，疑问直接提到句首。','zh'],['He can swim.','en','airy']]},
{say:[['can 表示能、会，也可以用来请求；could 是 can 的过去式，也可以表示更礼貌的请求。','zh'],['I can swim. Could you help me?','en','airy']]},
{say:[['should 表示应该，用来提建议；must 表示必须，是说话人自己觉得一定要做。','zh'],['You should drink more water. I must finish my homework.','en','airy']]},
{say:[['have to 表示不得不，是客观情况要求的。它会随主语和时态变化：has to、had to。','zh'],['She has to look after her sister.','en','airy']]},
{say:[['两个容易混的：mustn\'t 是禁止、不许；don\'t have to 是不必。用 Must 提问，否定回答要用 needn\'t 或 don\'t have to。','zh'],["You mustn't smoke here. You don't have to hurry.",'en','airy']]},
{say:[['发出邀请可以说 Can you come to my party? 接受说 Sure, I\'d love to。拒绝要说 Sorry, I can\'t，再说出理由。','zh'],["Can you come to my party? Sure, I'd love to. Sorry, I can't. I have to study.",'en','rounded']]}]},
dlg:{t:'来参加我的聚会吧',scene:'周四放学，艾伦邀请萨姆周末来家里玩。',who:{A:'Alan',B:'Sam'},lines:[
['A','Hey, Sam! **Can** you **come** to my party on Saturday?','嘿，萨姆！你周六能来参加我的聚会吗？','Can you …? 发出邀请；can 后面用原形。'],
['B',"I'd love to, but I **can't**. I **have to visit** my grandparents.",'我很想去，但去不了。我得去看望爷爷奶奶。',"拒绝：I'd love to, but … ；have to 不得不（客观需要）。"],
['A',"That's too bad. What about Sunday?",'太可惜了。那周日呢？'],
['B','Sunday is OK. What **should** I **bring**?','周日可以。我应该带点什么？','should 应该。'],
['A','You **could bring** some fruit.','你可以带点水果。','could 表示委婉的建议。'],
['B','Sure. **Must** I **wear** something special?','好的。我必须穿得很正式吗？'],
['A',"No, you **don't have to**. Just be yourself!",'不用，不必。做你自己就好！',"Must …? 的否定回答用 needn't 或 don't have to，不用 mustn't。"],
['B','Great. See you then!','太好了。到时见！']]},
words:[['party','/ˈpɑːti/','聚会','Can you come to my party?'],["I'd love to",'/aɪd lʌv tuː/','我很愿意',"Sure, I'd love to."],['have to','/hæv tə/','不得不','I have to study.'],['grandparent','/ˈɡrænpeərənt/','祖父母；外祖父母','I visit my grandparents.'],['bring','/brɪŋ/','带来','Please bring some fruit.'],['fruit','/fruːt/','水果','I like fruit.'],['must','/mʌst/','必须','You must be careful.'],['should','/ʃʊd/','应该','You should sleep early.'],['wear','/weə(r)/','穿；戴','What should I wear?'],['special','/ˈspeʃl/','特别的','something special'],['invite','/ɪnˈvaɪt/','邀请','I want to invite you.'],['accept','/əkˈsept/','接受','I accept your invitation.']],
cards:[
{t:'情态动词 + 动词原形',b:'不随主语变化（没有 cans、musts）；否定直接加 not（can\'t, shouldn\'t, mustn\'t）；疑问直接提前（Can you …?）。<br>例外：<b>have to</b> 会变：has to / had to，否定和疑问要借 do：don\'t have to，Do you have to …?'},
{t:'各自的意思',b:'<b>can</b> 能、会；可以　<b>could</b> 能（过去）；委婉请求<br><b>should</b> 应该（建议）　<b>must</b> 必须（主观）　<b>have to</b> 不得不（客观）<br><b>mustn\'t</b> 禁止　<b>don\'t have to / needn\'t</b> 不必'},
{t:'邀请和回答',b:"邀请：Can you come to …? / Would you like to …?<br>接受：Sure, I'd love to. / That sounds great.<br>拒绝：Sorry, I can't. I have to … / I'd love to, but I …",tip:"Must I …? — Yes, you must. / No, you needn't (don't have to)."}],
w:'dict',
ex:[
{t:'题型一：Must 的否定回答',q:"— Must I finish the work today? — No, you ___.  A. mustn't　B. needn't　C. can't　D. shouldn't",s:[['问“必须吗”，否定回答意思是“不必”。',''],["mustn't 是“禁止”，意思不对。","这是最常见的陷阱。"],["“不必”用 needn't 或 don't have to → 选 B。",'']],a:'B',m:'Must 问，needn\'t 答。'},
{t:'题型二：have to 的变化',q:'My sister ___ (have to) look after our grandma yesterday.',s:[['yesterday → 一般过去时。',''],['have to 会随时态变化：过去式是 had to。','情态动词里只有 have to 会这样变。']],a:'had to',m:''},
{t:'题型三：写一个拒绝',q:'同学邀请你周六去看电影，你要去上钢琴课。用英语礼貌地拒绝。',s:[["先表示感谢或遗憾：Sorry, I can't. / I'd love to, but I can't.",''],['再说出理由，用 have to：I have to take a piano lesson on Saturday.','拒绝时一定要说理由，这样更礼貌。']],a:"I'd love to, but I can't. I have to take a piano lesson on Saturday.",m:''}],
traps:[['He cans swim.','情态动词不随主语变化：He can swim.'],['You should to go now.','情态动词后面直接跟原形：You should go now.'],["— Must I go now? — No, you mustn't.","不必要用 needn't / don't have to。mustn't 是禁止。"],['She have to do her homework.','have to 随主语变化：She has to do her homework.']],
qs:[
{t:'mc',q:'You look tired. You ___ go to bed early.',o:['should','can','must',"needn't"],a:0},
{t:'mc',q:"— Must I clean the room now? — No, you ___.",o:["mustn't","needn't","can't","shouldn't"],a:1},
{t:'mc',q:'Students ___ run in the hallways. It is dangerous.',o:['must',"mustn't","don't have to",'should'],a:1},
{t:'mc',q:"— Can you come to my birthday party? — ___",o:["Sure, I'd love to.","Yes, I can't.","No, I don't.","Yes, you can."],a:0},
{t:'mc',q:'My father ___ work on weekends. He is very busy.',o:['have to','has to','having to','to have'],a:1},
{t:'mc',q:'___ you help me with my English, please?',o:['Could','Should','Must','Need'],a:0},
{t:'fill',q:'用所给词的适当形式填空：She can ___ (dance) very well.',a:['dance']},
{t:'order',q:'连词成句（我得去看医生。）',s:[['I',1],['have to',2],['see',3],['the doctor.',4]]},
{t:'tf',q:"“don't have to” 的意思是“禁止”。",a:false,e:"don't have to 是“不必”；mustn't 才是“禁止”。"}]};

LS.noun={id:'yy-noun',t:'可数名词、不可数名词和祈使句',sum:'how many / how much；a few / a little；First, Next, Then, Finally；感叹句 What / How',
goal:'分清可数和不可数名词，会用 how many / how much，会用祈使句描述做事的步骤，会写感叹句。',
say:'这一课我们来做一杯香蕉奶昔：边做边学，学完你也能做一杯。',
v:{t:'做一杯香蕉奶昔',svg:`<svg viewBox="0 0 640 360">${bg}
<g data-x="3">${tx(320,48,'可数还是不可数？',{f:1,fs:26})}${box(30,72,280,214,'#e8f0ff')}${tx(170,108,'可数：能一个一个数',{fs:19})}${tx(170,152,'a banana → [b|bananas]',{e:1,fs:22})}${tx(170,190,'an egg → [b|eggs]',{e:1,fs:22})}${tx(170,228,'an apple → [b|apples]',{e:1,fs:22})}${tx(170,266,'有单复数',{fs:17})}
${box(330,72,280,214,'#fde2e2')}${tx(470,108,'不可数：没法数',{fs:19})}${tx(470,152,'[r|milk]　[r|water]',{e:1,fs:22})}${tx(470,190,'[r|bread]　[r|rice]',{e:1,fs:22})}${tx(470,228,'[r|honey]　[r|tea]',{e:1,fs:22})}${tx(470,266,'没有复数，不加 s',{fs:17})}
<g data-k="2">${box(80,298,480,50,'#fff3d0')}${tx(320,330,'不可数的东西用量词来数：a cup of milk, two bottles of water',{fs:17})}</g></g>
<g data-k="3" data-x="5">${tx(320,56,'问数量',{f:1,fs:26})}${tx(320,130,'[b|How many] [b|bananas] do we need?',{e:1,fs:27})}${tx(320,166,'how many + 可数名词复数',{fs:18})}${tx(320,232,'[r|How much] [r|milk] do we need?',{e:1,fs:27})}${tx(320,268,'how much + 不可数名词',{fs:18})}
<g data-k="4">${tx(320,326,'一些：[b|a few] + 可数　　[r|a little] + 不可数',{fs:20})}</g></g>
<g data-k="5" data-x="7">${tx(320,40,'祈使句：动词原形开头',{f:1,fs:24})}${[['First','peel the bananas.','剥香蕉'],['Next','cut them up.','切碎'],['Then','put them in the blender.','放进搅拌机'],['Finally','turn on the blender.','打开搅拌机']].map(([a,b,z],i)=>`<g data-k="${5+(i>1?1:0)}" data-a="left">${tx(50,90+i*64,`[t|${a},] [v|${b.split(' ')[0]}] ${b.split(' ').slice(1).join(' ')}`,{e:1,fs:24,a:'start'})}${tx(50,114+i*64,z,{fs:16,a:'start'})}</g>`).join('')}<g class="bob"><path d="M520 180h70l-10 110h-50z" fill="#e6f3fa" stroke="${INK}" stroke-width="3"/><rect x="527" y="230" width="56" height="58" fill="#ffe37a"/><rect x="530" y="290" width="50" height="22" rx="4" fill="${INK}"/></g></g>
<g data-k="7">${tx(320,56,'感叹句',{f:1,fs:26})}${tx(320,128,'[r|What] a delicious milk shake!',{e:1,fs:28})}${tx(320,162,'What + a / an + 形容词 + 名词！',{fs:18})}${tx(320,232,'[r|How] sweet it is!',{e:1,fs:28})}${tx(320,266,'How + 形容词 + 主语 + 动词！',{fs:18})}${tx(320,326,'后面有名词用 What，没有名词用 How',{fs:19,c:'#d63c45'})}</g>
</svg>`,steps:[
{say:[['名词分两类：能一个一个数的叫可数名词，有单数和复数；没法数的叫不可数名词，没有复数。','zh'],['bananas, eggs, apples. milk, water, bread, rice.','en','airy']]},
{say:[['不可数的东西，要用量词来数。','zh'],['a cup of milk, two bottles of water.','en','airy']]},
{say:[['问数量：可数名词用 how many 加复数，不可数名词用 how much。','zh'],['How many bananas do we need? How much milk do we need?','en','airy']]},
{say:'“一些”也分两种：a few 跟可数名词，a little 跟不可数名词。'},
{say:[['告诉别人怎么做，用【祈使句】，动词原形开头，没有主语。步骤用 First、Next、Then、Finally 串起来。','zh'],['First, peel the bananas. Next, cut them up.','en','airy']]},
{say:[['Then, put them in the blender. Finally, turn on the blender.','en','airy']]},
{say:[['做好了，感叹一下！后面有名词用 What，没有名词用 How。','zh'],['What a delicious milk shake! How sweet it is!','en','rounded']]}]},
dlg:{t:'做香蕉奶昔',scene:'周末下午，凯蒂和哥哥一起在厨房做奶昔。',who:{A:'Katie',B:'Ben'},lines:[
['A',"Let's **make** a banana milk shake!",'我们来做香蕉奶昔吧！',"Let's + 动词原形。"],
['B','OK. **How many** bananas do we need?','好。我们需要几根香蕉？','banana 可数，用 How many + 复数。'],
['A','Two bananas. And **how much** milk?','两根香蕉。牛奶要多少？','milk 不可数，用 How much。'],
['B','One cup of milk, and **a little** honey.','一杯牛奶，再加一点蜂蜜。','honey 不可数，用 a little。'],
['A','What do we do first?','我们先做什么？'],
['B','**First, peel** the bananas. **Next, cut** them up.','首先，剥香蕉皮。接着，把它们切碎。','祈使句用动词原形开头。'],
['A','**Then put** them in the blender and **pour** the milk in.','然后把它们放进搅拌机，倒入牛奶。'],
['B',"**Finally, turn on** the blender. **Don't forget** the lid!",'最后，打开搅拌机。别忘了盖盖子！',"否定的祈使句：Don't + 动词原形。"],
['A','**What a** delicious milk shake!','多么好喝的奶昔啊！','What + a / an + 形容词 + 名词！'],
['B','**How** sweet it is!','真甜啊！','How + 形容词 + 主语 + 动词！']]},
words:[['milk shake','/mɪlk ʃeɪk/','奶昔',"Let's make a milk shake."],['banana','/bəˈnɑːnə/','香蕉','two bananas'],['honey','/ˈhʌni/','蜂蜜','a little honey'],['peel','/piːl/','剥（皮）','Peel the bananas.'],['cut up','/kʌt ʌp/','切碎','Cut them up.'],['blender','/ˈblendə(r)/','搅拌机','Turn on the blender.'],['pour','/pɔː(r)/','倒','Pour the milk in.'],['turn on','/tɜːn ɒn/','打开（电器）','Turn on the light.'],['finally','/ˈfaɪnəli/','最后','Finally, drink it!'],['delicious','/dɪˈlɪʃəs/','美味的','What a delicious cake!'],['sweet','/swiːt/','甜的','How sweet it is!'],['bottle','/ˈbɒtl/','瓶子','two bottles of water']],
cards:[
{t:'可数和不可数',b:'可数：有单复数（a banana / two bananas）。<br>不可数：没有复数（milk, water, bread, rice, honey, tea, juice, yogurt …），用量词：<b>a cup of tea, two bottles of water, three pieces of bread</b>。'},
{t:'问数量和“一些”',b:'<b>how many</b> + 可数复数　<b>how much</b> + 不可数<br><b>a few</b> + 可数　<b>a little</b> + 不可数<br>some / a lot of / lots of 两种都能修饰。'},
{t:'祈使句和感叹句',b:"祈使句：动词原形开头：<b>Peel</b> the bananas.　否定：<b>Don't</b> + 原形。<br>步骤：First, … Next, … Then, … Finally, …<br>感叹句：<b>What</b> (a / an) + 形容词 + 名词 (+ 主语 + 谓语)!　<b>How</b> + 形容词 / 副词 + 主语 + 谓语!"}],
w:'dict',
ex:[
{t:'题型一：how many 还是 how much',q:'— ___ yogurt do we need? — Two cups.',s:[['看名词：yogurt（酸奶）是不可数名词。','虽然回答是 two cups，但 cup 是量词，问的仍然是 yogurt。'],['不可数用 How much。','']],a:'How much',m:'看被问的东西本身。'},
{t:'题型二：What 还是 How',q:'___ interesting the book is!',s:[['看感叹的部分：interesting 后面紧跟 the book is，没有紧跟名词。','书在主语位置，不算“形容词后面的名词”。'],['没有名词紧跟 → 用 How。','']],a:'How',m:'形容词后面紧跟名词用 What，否则用 How。'},
{t:'题型三：What a 还是 What',q:'___ fine weather it is today!',s:[['形容词 fine 后面有名词 weather → 用 What。',''],['weather 是不可数名词 → 不能加 a。',''],['What fine weather it is today!','']],a:'What',m:''}],
traps:[['How many milk do you want?','milk 不可数：How much milk …?'],['two breads','不可数名词不加 s：two pieces of bread。'],['What sweet it is!','形容词后面没有名词，用 How：How sweet it is!'],['Don\'t to forget the lid.','否定祈使句：Don\'t + 原形：Don\'t forget the lid.']],
qs:[
{t:'mc',q:'— ___ apples do you want? — Three, please.',o:['How much','How many','How long','How often'],a:1},
{t:'mc',q:'There is ___ water in the bottle.',o:['a few','a little','many','few'],a:1},
{t:'mc',q:'___ beautiful flowers they are!',o:['What','What a','How','How a'],a:0,e:'形容词后有名词 flowers（复数），用 What。'},
{t:'mc',q:'___ hard he works!',o:['What','What a','How','How a'],a:2},
{t:'mc',q:"___ late for school again, Tom.",o:["Don't be","Not be","Don't","Doesn't be"],a:0},
{t:'mc',q:'Which word is uncountable?（哪个是不可数名词）',o:['banana','egg','bread','apple'],a:2},
{t:'fill',q:'两瓶水：two ___ of water',a:['bottles']},
{t:'fill',q:'用所给词的适当形式填空：How many ___ (tomato) do we need?',a:['tomatoes'],e:'tomato 的复数加 es：tomatoes。'},
{t:'order',q:'把做奶昔的步骤排好顺序',s:[['First, peel the bananas.',1],['Next, cut them up.',2],['Then, put them in the blender.',3],['Finally, turn on the blender.',4]]},
{t:'tf',q:'“How many milk” 是正确的说法。',a:false,e:'milk 不可数，应说 How much milk。'}]};

LS.perf={id:'yy-perf',t:'现在完成时（预习）',sum:'have / has + 过去分词；already / yet / ever / never；for / since',
goal:'认识现在完成时的结构和标志词，会区分 for 和 since，会区分 have been to 和 have gone to。',
say:'现在完成时是八下的重点。先认个脸：have 或 has，加上过去分词。',
v:{t:'现在完成时',svg:`<svg viewBox="0 0 640 360">${bg}
<g data-x="2">${tx(320,56,'结构',{f:1,fs:26})}${tx(320,140,'[h|have / has] + [v|过去分词]',{fs:40})}${tx(320,214,'I [h|have] [v|finished] my homework.',{e:1,fs:28})}${tx(320,256,'She [h|has] [v|been] to Beijing.',{e:1,fs:28})}${tx(320,318,'过去的事，对现在有影响；或者一直持续到现在',{fs:18})}</g>
<g data-k="2" data-x="4">${tx(320,56,'四个标志词',{f:1,fs:26})}${tx(170,120,'[t|already]　已经',{e:1,fs:24})}${tx(170,150,'用于肯定句',{fs:16})}${tx(470,120,'[t|yet]　还；已经',{e:1,fs:24})}${tx(470,150,'用于否定句和疑问句，放句末',{fs:16})}
<g data-k="3">${tx(170,220,'[t|ever]　曾经',{e:1,fs:24})}${tx(170,250,'Have you ever …?',{e:1,fs:16})}${tx(470,220,'[t|never]　从来没有',{e:1,fs:24})}${tx(470,250,'I have never …',{e:1,fs:16})}</g></g>
<g data-k="4" data-x="5">${tx(320,52,'for 和 since',{f:1,fs:26})}<path d="M70 170H570" stroke="${INK}" stroke-width="3"/><circle cx="140" cy="170" r="8" fill="#d63c45"/><circle cx="500" cy="170" r="8" fill="${INK}"/>${tx(140,140,'2021',{e:1,fs:20})}${tx(500,140,'now',{e:1,fs:20})}<path d="M150 200H490" stroke="#2b5d9a" stroke-width="4" stroke-dasharray="8 6" class="flow"/>${tx(320,226,'[b|for] five years（一段时间）',{e:1,fs:21})}${tx(140,110,'[r|since] 2021（时间点）',{e:1,fs:19})}${tx(320,300,"I've lived here [b|for] five years / [r|since] 2021.",{e:1,fs:22})}</g>
<g data-k="5">${tx(320,56,'have been to 和 have gone to',{f:1,fs:24})}${box(30,90,280,200,'#e8f6ee')}${tx(170,134,'[g|has been to]',{e:1,fs:26})}${tx(170,174,'去过（已经回来了）',{fs:19})}${tx(170,236,'He has been to Beijing.',{e:1,fs:17})}${box(330,90,280,200,'#fde2e2')}${tx(470,134,'[r|has gone to]',{e:1,fs:26})}${tx(470,174,'去了（人还在那里）',{fs:19})}${tx(470,236,'He has gone to Beijing.',{e:1,fs:17})}</g>
</svg>`,steps:[
{say:[['现在完成时的结构是 have 或 has，加上动词的过去分词。它表示过去的事对现在有影响，或者一直持续到现在。','zh'],['I have finished my homework. She has been to Beijing.','en','airy']]},
{say:[['already 表示已经，用于肯定句；yet 用于否定句和疑问句，放在句末。','zh'],["I have already finished it. I haven't finished it yet.",'en','airy']]},
{say:[['ever 表示曾经，常用在疑问句里；never 表示从来没有。','zh'],["Have you ever been to Beijing? I have never seen snow.",'en','airy']]},
{say:[['for 加一段时间，since 加过去的一个时间点。','zh'],["I've lived here for five years. I've lived here since 2021.",'en','airy']]},
{say:[['have been to 表示去过，人已经回来了；have gone to 表示去了，人还没回来。','zh'],['He has been to Beijing. He has gone to Beijing.','en','airy']]}]},
dlg:{t:'你去过北京吗？',scene:'课间，彼得和小雨在聊旅行。',who:{A:'Peter',B:'Xiaoyu'},lines:[
['A','**Have** you ever **been** to Beijing?','你去过北京吗？','have been to 去过（已经回来）。'],
['B',"Yes, I **have**. I**'ve been** there twice.",'去过。我去过两次。'],
['A','**Have** you **seen** the Great Wall?','你看过长城吗？','see → saw → seen。'],
['B',"Of course! But I **haven't visited** the Palace Museum **yet**.",'当然！但我还没去过故宫。','yet 用于否定句和疑问句，放在句末。'],
['A',"I**'ve already finished** my homework. Let's watch a video about it!",'我已经写完作业了。我们一起看个故宫的视频吧！','already 用于肯定句。'],
['B','Good idea. How long **have** you **lived** here?','好主意。你在这里住了多久了？'],
['A',"I**'ve lived** here **for** five years, **since** 2021.",'我在这里住了五年了，从 2021 年开始。','for + 一段时间；since + 过去的时间点。']]},
words:[['ever','/ˈevə(r)/','曾经','Have you ever been there?'],['been','/biːn/','be 的过去分词',"I've been to Beijing."],['twice','/twaɪs/','两次',"I've been there twice."],['the Great Wall','/ðə ɡreɪt wɔːl/','长城','We saw the Great Wall.'],['Palace Museum','/ˈpæləs mjuˈziːəm/','故宫博物院','the Palace Museum'],['already','/ɔːlˈredi/','已经',"I've already done it."],['yet','/jet/','还；已经',"I haven't done it yet."],['finish','/ˈfɪnɪʃ/','完成','Have you finished?'],['since','/sɪns/','自从','since 2021'],['for','/fɔː(r)/','（表示一段时间）','for five years']],
cards:[
{t:'结构',f:'have / has + 过去分词',b:"否定：haven't / hasn't + 过去分词　疑问：Have / Has + 主语 + 过去分词 …?<br>回答：Yes, I have. / No, I haven't."},
{t:'标志词',b:'<b>already</b>（肯定句）、<b>yet</b>（否定 / 疑问句，句末）、<b>ever</b>、<b>never</b>、<b>just</b>、<b>so far</b><br><b>for</b> + 一段时间（for three years）　<b>since</b> + 时间点（since 2021 / since three years ago）'},
{t:'have been to / have gone to',b:'have been to：<b>去过</b>（已经回来）<br>have gone to：<b>去了</b>（还在那里或在路上）',tip:'过去分词：规则动词和过去式一样；不规则的看“翻翻卡”里的第三列。'}],
w:['irr','tense','dict'],
ex:[
{t:'题型一：for 还是 since',q:"I have studied English ___ six years.",s:[['six years 是“一段时间”。',''],['一段时间用 for → for six years。','']],a:'for',m:'段 for，点 since。'},
{t:'题型二：been 还是 gone',q:"— Where is your father? — He ___ to Shanghai. He will be back next week.",s:[['爸爸现在不在，下周才回来 → 人还在那边。',''],['“去了还没回来”用 has gone to。','']],a:'has gone',m:''}],
traps:[["I haven't finished it already.","否定句用 yet：I haven't finished it yet."],['I have lived here since five years.','一段时间用 for：for five years。'],['He has been to Shanghai. He is not here now.','人不在这里，要用 has gone to。']],
qs:[
{t:'mc',q:'I ___ my homework. Can I watch TV now?',o:['finish','finished','have finished','will finish'],a:2},
{t:'mc',q:"— Have you cleaned your room ___? — Not yet.",o:['already','yet','ever','never'],a:1},
{t:'mc',q:'She has lived in Hangzhou ___ 2020.',o:['for','since','in','at'],a:1},
{t:'mc',q:'They have been friends ___ ten years.',o:['for','since','in','ago'],a:0},
{t:'mc',q:"— Where is Tom? — He ___ to the library.",o:['has been','has gone','have been','have gone'],a:1},
{t:'fill',q:'写出过去分词：see → ___',a:['seen']},
{t:'fill',q:'写出过去分词：do → ___',a:['done']},
{t:'fill',q:'写出过去分词：have → ___',a:['had']},
{t:'tf',q:'already 常用于否定句和疑问句。',a:false,e:'already 用于肯定句；yet 用于否定句和疑问句。'}]};

BK={id:'yy',
intro:'按人教版（Go for it!）的语法和话题编排。每一课都有能听的对话、单词发音、语法讲课动画和一步一步的推演，还有“时态变形机”“不规则动词翻翻卡”和单词听写。',
notice:'新版人教版每个单元的话题和老版不完全一样，但语法点基本相同。这本书按语法点排课：先补“七年级”的四课（be 动词、一般现在时、现在进行时、代词），再学“八年级上册”。听不到声音的话，先点右上角的“讲解声音”打开，再看看手机有没有静音。',
exam:{g:'八上',t:'八上期末模拟卷（英语语法）',n:20},
css:CSS,widgets:W,
wt:{tense:'时态变形机',irr:'不规则动词翻翻卡',comp:'比较级变形器',dict:'单词听写'},
grades:[
{g:'七年级',t:'先补地基：七年级学过的',note:'基础弱先学这里',units:[
{t:'句子的骨架',ls:[LS.be,LS.pron]},
{t:'两个最基本的时态',ls:[LS.pres,LS.prog]}]},
{g:'八上',t:'八年级上册',note:'期末重点',units:[
{t:'一般过去时',ls:[LS.past1,LS.past2]},
{t:'比较和频率',ls:[LS.comp,LS.freq]},
{t:'将来、情态和祈使',ls:[LS.fut,LS.modal,LS.noun]}]},
{g:'预习',t:'预习：八下和九年级',note:'提前看看',units:[
{t:'八年级下册',ls:[LS.perf,'过去进行时','反身代词和不定代词']},
{t:'九年级',ls:['被动语态','宾语从句','定语从句']}]}]};
XX.reg(BK);
})();
