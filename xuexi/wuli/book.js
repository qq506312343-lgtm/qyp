(()=>{
'use strict';
const A=XX.api,$=A.$,$$=A.$$;
const f2=n=>{const r=Math.round(n*100)/100;return String(r);};
const W={};
const INK='#2b3a40';

/* ---------- small svg pieces used in the lesson videos ---------- */
const bulb=(x,y,g='glow',lab='')=>`<g><circle cx="${x}" cy="${y}" r="34" fill="#ffe27a" class="${g}"/><circle cx="${x}" cy="${y}" r="16" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M${x-11} ${y-11}l22 22m0-22l-22 22" stroke="${INK}" stroke-width="3"/>${lab?`<text x="${x}" y="${y-24}" font-size="15" text-anchor="middle" fill="${INK}">${lab}</text>`:''}</g>`;
const batV=(x,y)=>`<g><rect x="${x-24}" y="${y-14}" width="48" height="28" fill="#fdf8ec"/><path d="M${x-22} ${y-7}h44M${x-12} ${y+7}h24" stroke="${INK}" stroke-width="4"/><text x="${x+28}" y="${y-4}" font-size="16" fill="#d63c45">+</text><text x="${x+28}" y="${y+16}" font-size="18" fill="#2b7bd6">−</text></g>`;
const meter=(x,y,t,c='#fff')=>`<g><circle cx="${x}" cy="${y}" r="15" fill="${c}" stroke="${INK}" stroke-width="3"/><text x="${x}" y="${y+6}" font-size="17" font-weight="700" text-anchor="middle" fill="${INK}">${t}</text></g>`;
const res=(x,y,lab='')=>`<g><rect x="${x-22}" y="${y-9}" width="44" height="18" fill="#fff" stroke="${INK}" stroke-width="3"/>${lab?`<text x="${x}" y="${y-16}" font-size="15" text-anchor="middle" fill="${INK}">${lab}</text>`:''}</g>`;
const cap=(x,y,s,o='')=>`<text x="${x}" y="${y}" font-size="20" text-anchor="middle" fill="${INK}" ${o}>${s}</text>`;
const bg='<rect width="640" height="360" fill="#fdf8ec"/>';

/* ---------- widget: circuit lab ---------- */
W.circuit=(el)=>{
  let mode='s',on=true,off2=false;
  el.innerHTML=`<div class="demo"><div class="stage"><svg viewBox="0 0 360 270" role="img" aria-label="电路实验台"></svg></div>
<div class="ctrl"><h3>电路实验台</h3><p>选串联或并联，改电池节数和两个灯泡的电阻，看电流和电压怎么变。橙色虚线流得越快，电流越大。</p>
<div class="seg"><button type="button" data-m="s" aria-pressed="true">串联</button><button type="button" data-m="p" aria-pressed="false">并联</button></div>
<label>电池节数<input type="range" id="cN" min="1" max="4" value="2"><b id="cNv"></b></label>
<label>灯 L1 电阻<input type="range" id="cR1" min="2" max="30" value="5"><b id="cR1v"></b></label>
<label>灯 L2 电阻<input type="range" id="cR2" min="2" max="30" value="10"><b id="cR2v"></b></label>
<div class="chips"><button type="button" class="chip on" id="cS">开关：闭合</button><button type="button" class="chip" id="cB">拧下灯 L2</button></div>
<div class="read" id="cRd"></div></div></div>`;
  const svg=$('svg',el);
  const draw=()=>{
    const n=+$('#cN',el).value,U=1.5*n,R1=+$('#cR1',el).value,R2=+$('#cR2',el).value;
    $('#cNv',el).textContent=n+' 节';$('#cR1v',el).textContent=R1+'Ω';$('#cR2v',el).textContent=R2+'Ω';
    let I=0,I1=0,I2=0,U1=0,U2=0,lines=[];
    if(mode==='s'){
      if(on&&!off2){I=U/(R1+R2);I1=I2=I;U1=I*R1;U2=I*R2;lines=[`电源电压 U = 1.5 V × ${n} = ${f2(U)} V`,`总电阻 R = R1 + R2 = ${R1} + ${R2} = ${R1+R2} Ω`,`电流 I = U ÷ R = ${f2(U)} ÷ ${R1+R2} ≈ ${f2(I)} A（处处相等）`,`U1 = I × R1 ≈ ${f2(U1)} V，U2 = I × R2 ≈ ${f2(U2)} V`,`检查：U1 + U2 = ${f2(U1+U2)} V = 电源电压`];}
      else lines=[on?'L2 拧下来，整条路断了：串联电路一个用电器坏了，其他的也不工作。':'开关断开，电路是断路，没有电流。'];
    }else{
      if(on){U1=U2=U;I1=U/R1;I2=off2?0:U/R2;I=I1+I2;lines=[`电源电压 U = ${f2(U)} V，每条支路两端电压都等于 ${f2(U)} V`,`I1 = U ÷ R1 = ${f2(U)} ÷ ${R1} ≈ ${f2(I1)} A`,off2?'L2 拧下来了，它那条支路断开，I2 = 0，L1 照样亮：并联互不影响。':`I2 = U ÷ R2 = ${f2(U)} ÷ ${R2} ≈ ${f2(I2)} A`,`干路电流 I = I1 + I2 ≈ ${f2(I)} A`];if(!off2)lines.push(`总电阻 R = U ÷ I ≈ ${f2(U/I)} Ω，比每个支路的电阻都小`);if(off2)U2=0;}
      else lines=['干路开关断开，两条支路都没有电流。'];
    }
    const dur=i=>i>0?Math.min(3,Math.max(.22,.32/i)).toFixed(2)+'s':'0s';
    const glow=(i,r)=>Math.min(1,i*i*r/.6);
    const bl=(x,y,i,r,lab,gone)=>gone?`<g><circle cx="${x}" cy="${y}" r="15" fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="4 4"/><text x="${x}" y="${y+5}" font-size="12" text-anchor="middle" class="ink">拧下了</text></g>`:`<g><circle cx="${x}" cy="${y}" r="30" fill="#ffd23f" opacity="${glow(i,r).toFixed(2)}"/><circle cx="${x}" cy="${y}" r="14" fill="${i>0?'#fff6c2':'#fff'}" stroke="${INK}" stroke-width="3"/><path d="M${x-10} ${y-10}l20 20m0-20l-20 20" stroke="${INK}" stroke-width="2.6"/><text x="${x}" y="${y-22}" font-size="13" text-anchor="middle" class="ink">${lab}</text></g>`;
    const flow=(d,i)=>i>0?`<path d="${d}" fill="none" stroke="#ff8a1f" stroke-width="4" stroke-dasharray="6 10" style="animation:vflow ${dur(i)} linear infinite"/>`:'';
    const W1=`stroke="${INK}" stroke-width="3.5" fill="none" stroke-linejoin="round"`;
    let g='';
    const sw=(x,y,horiz)=>on?`<circle cx="${x-14}" cy="${y}" r="4" fill="${INK}"/><circle cx="${x+14}" cy="${y}" r="4" fill="${INK}"/><path d="M${x-14} ${y}H${x+14}" stroke="${INK}" stroke-width="3.5"/>`:`<circle cx="${x-14}" cy="${y}" r="4" fill="${INK}"/><circle cx="${x+14}" cy="${y}" r="4" fill="${INK}"/><path d="M${x-14} ${y}l26 -14" stroke="${INK}" stroke-width="3.5"/>`;
    if(mode==='s'){
      g+=`<rect x="0" y="0" width="360" height="270" fill="#fbf8ef"/><path d="M40 118V40H116M144 40H226M254 40H320V220H194M166 220H134M106 220H40V142" ${W1}/>`;
      g+=flow('M40 118V40H320V220H40V142',I);
      g+=`<rect x="16" y="116" width="48" height="28" fill="#fbf8ef"/><path d="M18 123h44M28 137h24" stroke="${INK}" stroke-width="4"/><text x="70" y="128" font-size="15" fill="#d63c45">+</text><text x="12" y="186" font-size="13" class="ink">${f2(U)} V</text>`;
      g+=bl(130,40,I1,R1,'L1 '+R1+'Ω',false)+bl(240,40,I2,R2,'L2 '+R2+'Ω',off2);
      g+=`<rect x="104" y="212" width="32" height="16" fill="#fbf8ef"/>`+sw(120,220)+`<circle cx="180" cy="220" r="14" fill="#fff" stroke="${INK}" stroke-width="3"/><text x="180" y="226" font-size="15" text-anchor="middle" font-weight="700" fill="${INK}">A</text><text x="180" y="256" font-size="14" text-anchor="middle" fill="#c0392b" font-weight="700">${f2(I)} A</text>`;
      g+=`<text x="130" y="84" font-size="13" text-anchor="middle" fill="#3b4fc4">U1=${f2(U1)}V</text><text x="240" y="84" font-size="13" text-anchor="middle" fill="#3b4fc4">U2=${f2(U2)}V</text>`;
    }else{
      g+=`<rect x="0" y="0" width="360" height="270" fill="#fbf8ef"/><path d="M40 118V40H96M124 40H300V220H40V142M180 40V220" ${W1}/>`;
      g+=flow('M40 118V40H180',I)+flow('M180 40V220',I1)+flow('M180 40H300V220H180',I2)+flow('M180 220H40V142',I);
      g+=`<rect x="16" y="116" width="48" height="28" fill="#fbf8ef"/><path d="M18 123h44M28 137h24" stroke="${INK}" stroke-width="4"/><text x="70" y="128" font-size="15" fill="#d63c45">+</text><text x="12" y="186" font-size="13" class="ink">${f2(U)} V</text>`;
      g+=`<rect x="94" y="32" width="32" height="16" fill="#fbf8ef"/>`+sw(110,40);
      g+=`<rect x="160" y="100" width="40" height="60" fill="#fbf8ef"/>`+bl(180,130,I1,R1,'L1',false)+`<rect x="280" y="100" width="40" height="60" fill="#fbf8ef"/>`+bl(300,130,I2,R2,'L2',off2);
      g+=`<text x="196" y="176" font-size="13" fill="#c0392b" font-weight="700">I1=${f2(I1)}A</text><text x="316" y="176" font-size="13" fill="#c0392b" font-weight="700" text-anchor="end">I2=${f2(I2)}A</text>`;
      g+=`<circle cx="110" cy="220" r="14" fill="#fff" stroke="${INK}" stroke-width="3"/><text x="110" y="226" font-size="15" text-anchor="middle" font-weight="700" fill="${INK}">A</text><text x="110" y="256" font-size="14" text-anchor="middle" fill="#c0392b" font-weight="700">干路 ${f2(I)} A</text>`;
    }
    svg.innerHTML=g;
    $('#cRd',el).innerHTML=`<p class="big">${mode==='s'?'串联':'并联'}：电流 ${f2(I)} A</p>${lines.map(t=>`<p>${t}</p>`).join('')}<p class="tipline">${mode==='s'?'串联：电流处处相等，电压按电阻分（电阻大的分得多）。':'并联：各支路电压相等，干路电流等于各支路电流之和（电阻小的分得电流多）。'}</p>`;
  };
  el.addEventListener('click',e=>{const m=e.target.closest('[data-m]');if(m){mode=m.dataset.m;$$('[data-m]',el).forEach(b=>b.setAttribute('aria-pressed',b===m?'true':'false'));draw();return;}
    if(e.target.closest('#cS')){on=!on;const b=$('#cS',el);b.textContent='开关：'+(on?'闭合':'断开');b.classList.toggle('on',on);draw();}
    if(e.target.closest('#cB')){off2=!off2;const b=$('#cB',el);b.textContent=off2?'把 L2 装回去':'拧下灯 L2';b.classList.toggle('on',off2);draw();}});
  $$('input',el).forEach(i=>i.addEventListener('input',draw));draw();
};

/* ---------- widget: sliding rheostat ---------- */
W.rheo=(el)=>{
  let mode='ok';
  el.innerHTML=`<div class="demo"><div class="stage"><svg viewBox="0 0 360 250" role="img" aria-label="滑动变阻器调灯泡亮度"></svg></div>
<div class="ctrl"><h3>滑动变阻器</h3><p>拖动滑片 P，看接入电路的那一段电阻丝（橙色）变长还是变短，灯泡变亮还是变暗。电源 3 V，灯泡 10 Ω，变阻器最大 20 Ω。</p>
<label>滑片 P<input type="range" id="rP" min="0" max="100" value="50"><b id="rPv"></b></label>
<div class="seg"><button type="button" data-m="ok" aria-pressed="true">一上一下（正确）</button><button type="button" data-m="up" aria-pressed="false">两个都接上面</button><button type="button" data-m="down" aria-pressed="false">两个都接下面</button></div>
<div class="read" id="rRd"></div></div></div>`;
  const svg=$('svg',el);
  const draw=()=>{
    const p=+$('#rP',el).value,x=90+p*2.1;
    const Rp=mode==='ok'?20*p/100:mode==='up'?0:20,R=10+Rp,I=3/R,glow=Math.min(1,I*I*10/.9);
    $('#rPv',el).textContent=Math.round(Rp*10)/10+'Ω';
    let g=`<rect width="360" height="250" fill="#fbf8ef"/><path d="M40 118V40H164M196 40H330V100" stroke="${INK}" stroke-width="3.5" fill="none"/><path d="M40 142V220H164M196 220H${mode==='up'?330:90}" stroke="${INK}" stroke-width="3.5" fill="none"/>`;
    g+=`<rect x="16" y="116" width="48" height="28" fill="#fbf8ef"/><path d="M18 123h44M28 137h24" stroke="${INK}" stroke-width="4"/><text x="70" y="128" font-size="15" fill="#d63c45">+</text>`;
    g+=`<circle cx="180" cy="40" r="32" fill="#ffd23f" opacity="${glow.toFixed(2)}"/><circle cx="180" cy="40" r="14" fill="#fff6c2" stroke="${INK}" stroke-width="3"/><path d="M170 30l20 20m0-20l-20 20" stroke="${INK}" stroke-width="2.6"/>`;
    g+=`<circle cx="180" cy="220" r="14" fill="#fff" stroke="${INK}" stroke-width="3"/><text x="180" y="226" font-size="15" text-anchor="middle" font-weight="700" fill="${INK}">A</text><text x="180" y="248" font-size="14" text-anchor="middle" fill="#c0392b" font-weight="700">${f2(I)} A</text>`;
    // coil
    let coil='';for(let k=0;k<22;k++){const cx=92+k*9.5;coil+=`<line x1="${cx}" y1="150" x2="${cx}" y2="178" stroke="${mode==='ok'&&cx<=x?'#ff8a1f':mode==='down'?'#ff8a1f':'#9aa7ab'}" stroke-width="3"/>`;}
    g+=`<rect x="86" y="146" width="218" height="36" rx="6" fill="#efe7d4" stroke="${INK}" stroke-width="2"/>${coil}<rect x="86" y="104" width="248" height="8" fill="#6d7b80"/><text x="78" y="196" font-size="14" class="ink">A</text><text x="306" y="196" font-size="14" class="ink">B</text><text x="338" y="102" font-size="14" class="ink">C</text>`;
    g+=`<path d="M${x} 112V146" stroke="#c0392b" stroke-width="4"/><path d="M${x-9} 134l9 12 9-12z" fill="#c0392b"/><text x="${x}" y="98" font-size="14" text-anchor="middle" fill="#c0392b" font-weight="700">P</text>`;
    if(mode==='ok')g+=`<path d="M90 182V220" stroke="${INK}" stroke-width="3.5"/>`;
    if(mode==='down')g+=`<path d="M90 182V220M300 182V200H330V220H196" stroke="${INK}" stroke-width="3.5" fill="none"/>`;
    if(mode==='up')g+=`<path d="M330 112V220" stroke="${INK}" stroke-width="3.5"/>`;
    svg.innerHTML=g;
    const tx=mode==='ok'?`接 A 和 C：电流从金属杆经过滑片 P，再走过 P 左边的电阻丝到 A。<b>滑片向右移，橙色那段变长，电阻变大，电流变小，灯变暗。</b>`:mode==='up'?'两个接线柱都接在上面的金属杆上：电阻丝根本没接进电路，相当于一根导线，电阻是 0，滑片怎么动都没用，灯一直最亮。':'两个接线柱都接在下面电阻丝的两端：整根电阻丝都接入电路，相当于一个 20 Ω 的定值电阻，滑片怎么动都没用，灯一直最暗。';
    $('#rRd',el).innerHTML=`<p>接入电阻 R滑 = <b>${f2(Rp)} Ω</b>，总电阻 = 10 + ${f2(Rp)} = ${f2(R)} Ω</p><p>电流 I = 3 V ÷ ${f2(R)} Ω ≈ <b>${f2(I)} A</b></p><p>${tx}</p><p class="tipline">口诀：一上一下，看下面；滑片离下面接的那个接线柱越远，电阻越大。</p>`;
  };
  el.addEventListener('click',e=>{const m=e.target.closest('[data-m]');if(!m)return;mode=m.dataset.m;$$('[data-m]',el).forEach(b=>b.setAttribute('aria-pressed',b===m?'true':'false'));draw();});
  $('#rP',el).addEventListener('input',draw);draw();
};

/* ---------- widget: Ohm's law graph and formula triangle ---------- */
W.ohm=(el)=>{
  let hide='I';
  el.innerHTML=`<div class="demo"><div class="stage"><svg viewBox="0 0 360 260" role="img" aria-label="电流与电压关系图"></svg></div>
<div class="ctrl"><h3>欧姆定律实验</h3><p>选一个电阻，拖动电压，看电流怎么变。三条线是三个不同电阻的 I-U 图像。</p>
<label>电压 U<input type="range" id="oU" min="0" max="6" step="0.5" value="3"><b id="oUv"></b></label>
<div class="seg">${[5,10,20].map((r,i)=>`<button type="button" data-r="${r}" aria-pressed="${i===1}">R = ${r} Ω</button>`).join('')}</div>
<p style="margin:10px 0 4px"><b>公式三角：</b>点一个字母把它遮住，剩下的就是求它的公式。</p>
<div class="seg">${['U','I','R'].map(k=>`<button type="button" data-h="${k}" aria-pressed="${k==='I'}">遮住 ${k}</button>`).join('')}</div>
<div class="read" id="oRd"></div></div></div>`;
  let R=10;const svg=$('svg',el);
  const X=u=>40+u*50,Y=i=>220-i*150;
  const draw=()=>{
    const U=+$('#oU',el).value,I=U/R;$('#oUv',el).textContent=U+' V';
    let g='<rect width="360" height="260" fill="#fbf8ef"/>';
    for(let u=0;u<=6;u++)g+=`<line x1="${X(u)}" y1="20" x2="${X(u)}" y2="220" stroke="#e1dccd"/><text x="${X(u)}" y="238" font-size="12" text-anchor="middle" fill="#56676c">${u}</text>`;
    for(let i=0;i<=12;i+=2)g+=`<line x1="40" y1="${Y(i/10)}" x2="340" y2="${Y(i/10)}" stroke="#e1dccd"/><text x="34" y="${Y(i/10)+4}" font-size="12" text-anchor="end" fill="#56676c">${i/10}</text>`;
    g+=`<path d="M40 220H344M40 220V14" stroke="${INK}" stroke-width="2"/><text x="346" y="254" font-size="13" text-anchor="end" fill="${INK}">U / V</text><text x="44" y="14" font-size="13" fill="${INK}">I / A</text>`;
    const col={5:'#e8457a',10:'#d9661c',20:'#3b4fc4'};
    [5,10,20].forEach(r=>{const um=Math.min(6,1.3*r);g+=`<line x1="${X(0)}" y1="${Y(0)}" x2="${X(um)}" y2="${Y(um/r)}" stroke="${col[r]}" stroke-width="${r===R?4:2}" opacity="${r===R?1:.45}"/><text x="${X(um)-4}" y="${Y(um/r)-6}" font-size="12" text-anchor="end" fill="${col[r]}">${r}Ω</text>`;});
    g+=`<line x1="${X(U)}" y1="220" x2="${X(U)}" y2="${Y(I)}" stroke="${col[R]}" stroke-dasharray="4 4"/><line x1="40" y1="${Y(I)}" x2="${X(U)}" y2="${Y(I)}" stroke="${col[R]}" stroke-dasharray="4 4"/><circle cx="${X(U)}" cy="${Y(I)}" r="6" fill="${col[R]}" stroke="#fff" stroke-width="2"/>`;
    // triangle
    g+=`<g transform="translate(262 34)"><path d="M40 0L80 70H0Z" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M14 46H66M40 46V70" stroke="${INK}" stroke-width="2"/>${[['U',40,36],['I',22,64],['R',58,64]].map(([k,x,y])=>`<text x="${x}" y="${y}" font-size="17" text-anchor="middle" font-weight="700" fill="${k===hide?'#fbf8ef':INK}">${k}</text>${k===hide?`<rect x="${x-9}" y="${y-15}" width="18" height="19" rx="3" fill="#ffc845"/>`:''}`).join('')}</g>`;
    svg.innerHTML=g;
    const F={U:'U = I × R（遮住 U，剩下 I 和 R 并排，相乘）',I:'I = U ÷ R（遮住 I，剩下 U 在上、R 在下，相除）',R:'R = U ÷ I（遮住 R，剩下 U 在上、I 在下，相除）'};
    $('#oRd',el).innerHTML=`<p class="big">I = U ÷ R = ${U} ÷ ${R} = ${f2(I)} A</p><p>电阻不变时，电压变成几倍，电流也变成几倍：<b>电流与电压成正比</b>。</p><p>电压不变时，电阻越大，电流越小（看三条线，越平的电阻越大）：<b>电流与电阻成反比</b>。</p><p class="ok"><b>${F[hide]}</b></p>`;
  };
  el.addEventListener('click',e=>{const r=e.target.closest('[data-r]'),h=e.target.closest('[data-h]');if(r){R=+r.dataset.r;$$('[data-r]',el).forEach(b=>b.setAttribute('aria-pressed',b===r?'true':'false'));draw();}if(h){hide=h.dataset.h;$$('[data-h]',el).forEach(b=>b.setAttribute('aria-pressed',b===h?'true':'false'));draw();}});
  $('#oU',el).addEventListener('input',draw);draw();
};

/* ---------- widget: sound lab ---------- */
W.sound=(el)=>{
  let type='sine';
  el.innerHTML=`<div class="demo"><div class="stage"><svg viewBox="0 0 360 200" role="img" aria-label="声音的波形"></svg></div>
<div class="ctrl"><h3>声音实验室</h3><p>拖动滑块，再点“听一听”。看波形，也用耳朵听：</p>
<label>频率（音调）<input type="range" id="sF" min="150" max="1200" step="10" value="440"><b id="sFv"></b></label>
<label>振幅（响度）<input type="range" id="sA" min="1" max="10" value="5"><b id="sAv"></b></label>
<div class="seg">${[['sine','音色一'],['triangle','音色二'],['square','音色三'],['sawtooth','音色四']].map(([k,t],i)=>`<button type="button" data-t="${k}" aria-pressed="${i===0}">${t}</button>`).join('')}</div>
<div class="btns"><button type="button" class="btn" id="sPlay">听一听</button></div>
<div class="read" id="sRd"></div></div></div>`;
  const svg=$('svg',el);
  const wave=(ph)=>{ph=ph-Math.floor(ph);if(type==='sine')return Math.sin(ph*2*Math.PI);if(type==='square')return ph<.5?1:-1;if(type==='sawtooth')return 2*ph-1;return ph<.25?4*ph:ph<.75?2-4*ph:4*ph-4;};
  const draw=()=>{
    const f=+$('#sF',el).value,a=+$('#sA',el).value;$('#sFv',el).textContent=f+' Hz';$('#sAv',el).textContent=a;
    const cyc=f/120,amp=a*8;let d='';for(let x=0;x<=320;x+=1){const y=100-amp*wave(x/320*cyc);d+=(x?'L':'M')+(20+x)+' '+y.toFixed(1);}
    svg.innerHTML=`<rect width="360" height="200" fill="#fbf8ef"/><line x1="20" y1="100" x2="340" y2="100" stroke="#cfc8b6" stroke-dasharray="4 4"/><path d="${d}" fill="none" stroke="#d9661c" stroke-width="3"/><text x="20" y="24" font-size="13" fill="#56676c">波形（时间 →）</text><path d="M346 ${100-amp}v${2*amp}" stroke="#3b4fc4" stroke-width="2"/><text x="350" y="104" font-size="12" fill="#3b4fc4" writing-mode="tb">振幅</text>`;
    $('#sRd',el).innerHTML=`<p>频率 ${f} Hz：每秒振动 ${f} 次。${f<300?'比较低沉':f>800?'很尖、很高':'中等高度'}。</p><p><b>频率越高，音调越高</b>（波形挤得越密）。</p><p><b>振幅越大，响度越大</b>（波形上下越高）。</p><p><b>波形的形状不同，音色不同</b>。四种音色音调一样，听起来却不一样，就像钢琴和小提琴弹同一个音。</p><p class="tipline">人耳能听到 20 Hz 到 20000 Hz 的声音。高于 20000 Hz 是超声波，低于 20 Hz 是次声波。</p>`;
  };
  el.addEventListener('click',e=>{const t=e.target.closest('[data-t]');if(t){type=t.dataset.t;$$('[data-t]',el).forEach(b=>b.setAttribute('aria-pressed',b===t?'true':'false'));draw();}
    if(e.target.closest('#sPlay')){const ac=A.audio();if(!ac){A.toast('这台设备放不出声音');return;}try{const o=ac.createOscillator(),g=ac.createGain(),t0=ac.currentTime,a=+$('#sA',el).value/10;o.type=type;o.frequency.value=+$('#sF',el).value;g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(.02+a*a*.25,t0+.05);g.gain.setValueAtTime(.02+a*a*.25,t0+1.1);g.gain.exponentialRampToValueAtTime(.0001,t0+1.4);o.connect(g).connect(ac.destination);o.start(t0);o.stop(t0+1.45);}catch(err){}}});
  $$('input',el).forEach(i=>i.addEventListener('input',draw));draw();
};

/* ---------- widget: mirror ---------- */
W.mirror=(el)=>{
  let mode='r';
  el.innerHTML=`<div class="demo"><div class="stage"><svg viewBox="0 0 360 250" role="img" aria-label="光的反射与平面镜成像"></svg></div>
<div class="ctrl"><h3>镜子实验</h3><div class="seg"><button type="button" data-m="r" aria-pressed="true">光的反射</button><button type="button" data-m="i" aria-pressed="false">平面镜成像</button></div>
<label id="mL1">入射角<input type="range" id="mA" min="0" max="80" value="40"><b id="mAv"></b></label>
<label id="mL2" hidden>蜡烛到镜子<input type="range" id="mD" min="4" max="30" value="12"><b id="mDv"></b></label>
<div class="read" id="mRd"></div></div></div>`;
  const svg=$('svg',el);
  const draw=()=>{
    let g='<rect width="360" height="250" fill="#fbf8ef"/>';
    if(mode==='r'){
      const a=+$('#mA',el).value,r=a*Math.PI/180,L=150,ox=180,oy=210;$('#mAv',el).textContent=a+'°';
      const sx=ox-L*Math.sin(r),sy=oy-L*Math.cos(r),ex=ox+L*Math.sin(r),ey=oy-L*Math.cos(r);
      g+=`<line x1="30" y1="${oy}" x2="330" y2="${oy}" stroke="#6d7b80" stroke-width="5"/>`;for(let x=34;x<330;x+=12)g+=`<line x1="${x}" y1="${oy+3}" x2="${x-8}" y2="${oy+13}" stroke="#6d7b80" stroke-width="1.5"/>`;
      g+=`<line x1="${ox}" y1="${oy}" x2="${ox}" y2="40" stroke="#3b4fc4" stroke-dasharray="6 5" stroke-width="2"/><text x="${ox+4}" y="36" font-size="13" fill="#3b4fc4">法线</text>`;
      g+=`<line x1="${sx}" y1="${sy}" x2="${ox}" y2="${oy}" stroke="#e8457a" stroke-width="3.5"/><line x1="${ox}" y1="${oy}" x2="${ex}" y2="${ey}" stroke="#d9661c" stroke-width="3.5"/>`;
      const mid=(x1,y1,x2,y2,c)=>{const mx=(x1+x2)/2,my=(y1+y2)/2,an=Math.atan2(y2-y1,x2-x1);return `<path d="M${mx} ${my}l${-12*Math.cos(an-.45)} ${-12*Math.sin(an-.45)}M${mx} ${my}l${-12*Math.cos(an+.45)} ${-12*Math.sin(an+.45)}" stroke="${c}" stroke-width="3.5" fill="none"/>`;};
      g+=mid(sx,sy,ox,oy,'#e8457a')+mid(ox,oy,ex,ey,'#d9661c');
      if(a>3){const R=46;g+=`<path d="M${ox} ${oy-R}A${R} ${R} 0 0 0 ${ox-R*Math.sin(r)} ${oy-R*Math.cos(r)}" fill="none" stroke="#e8457a" stroke-width="2"/><path d="M${ox} ${oy-R}A${R} ${R} 0 0 1 ${ox+R*Math.sin(r)} ${oy-R*Math.cos(r)}" fill="none" stroke="#d9661c" stroke-width="2"/><text x="${ox-12}" y="${oy-R-6}" font-size="14" text-anchor="end" fill="#e8457a">i</text><text x="${ox+12}" y="${oy-R-6}" font-size="14" fill="#d9661c">r</text>`;}
      g+=`<text x="${sx}" y="${sy-6}" font-size="13" fill="#e8457a" text-anchor="middle">入射光线</text><text x="${ex}" y="${ey-6}" font-size="13" fill="#d9661c" text-anchor="middle">反射光线</text><text x="${ox}" y="236" font-size="13" text-anchor="middle" class="ink">O</text>`;
      $('#mRd',el).innerHTML=`<p class="big">入射角 i = ${a}°，反射角 r = ${a}°</p><p>入射角是入射光线和<b>法线</b>的夹角，不是和镜面的夹角！和镜面的夹角是 ${90-a}°。</p><p>${a===0?'光垂直射到镜面上，入射角是 0°，光沿原路反射回去。':'反射光线和入射光线分居法线两侧，反射角等于入射角。'}</p><p class="tipline">口诀：三线共面，两线分居，两角相等。</p>`;
    }else{
      const d=+$('#mD',el).value,k=5,mx=180,ox=mx-d*k,ix=mx+d*k;$('#mDv',el).textContent=d+' cm';
      g+=`<rect x="${mx-3}" y="30" width="6" height="190" fill="#8fb7c9"/><text x="${mx}" y="24" font-size="13" text-anchor="middle" class="ink">平面镜（玻璃板）</text>`;
      const candle=(x,ghost)=>`<g opacity="${ghost?.5:1}"><rect x="${x-8}" y="150" width="16" height="60" fill="${ghost?'none':'#e8457a'}" stroke="#e8457a" stroke-width="2" ${ghost?'stroke-dasharray="4 3"':''}/><path d="M${x} 128q-9 12 0 22q9-10 0-22z" fill="${ghost?'none':'#ffb020'}" stroke="#ffb020" stroke-width="2" ${ghost?'stroke-dasharray="3 3"':''}/></g>`;
      g+=candle(ox,false)+candle(ix,true);
      g+=`<line x1="${ox}" y1="225" x2="${ix}" y2="225" stroke="#3b4fc4" stroke-dasharray="5 4"/><text x="${(ox+mx)/2}" y="242" font-size="13" text-anchor="middle" fill="#3b4fc4">${d} cm</text><text x="${(ix+mx)/2}" y="242" font-size="13" text-anchor="middle" fill="#3b4fc4">${d} cm</text><text x="${ix}" y="118" font-size="13" text-anchor="middle" fill="#e8457a">像（虚像）</text><text x="${ox}" y="118" font-size="13" text-anchor="middle" class="ink">蜡烛</text>`;
      $('#mRd',el).innerHTML=`<p class="big">物距 ${d} cm，像距也是 ${d} cm</p><p>像和物到镜面的距离相等，像和物的连线跟镜面垂直：<b>像和物关于镜面对称</b>。</p><p>像的大小始终和蜡烛一样大，走近走远都不变。觉得“近大远小”，只是眼睛看的感觉。</p><p>镜子后面放一张白纸，纸上看不到像，所以是<b>虚像</b>。</p><p class="tipline">平面镜成像：正立、等大、虚像，像物对称。</p>`;
    }
    svg.innerHTML=g;
  };
  el.addEventListener('click',e=>{const m=e.target.closest('[data-m]');if(!m)return;mode=m.dataset.m;$$('[data-m]',el).forEach(b=>b.setAttribute('aria-pressed',b===m?'true':'false'));$('#mL1',el).hidden=mode!=='r';$('#mL2',el).hidden=mode==='r';draw();});
  $$('input',el).forEach(i=>i.addEventListener('input',draw));draw();
};

/* ---------- widget: refraction ---------- */
W.refract=(el)=>{
  let dir='in',n=1.33;
  el.innerHTML=`<div class="demo"><div class="stage"><svg viewBox="0 0 360 250" role="img" aria-label="光的折射"></svg></div>
<div class="ctrl"><h3>折射实验</h3><div class="seg"><button type="button" data-d="in" aria-pressed="true">从空气射入</button><button type="button" data-d="out" aria-pressed="false">从里面射出到空气</button></div>
<div class="seg"><button type="button" data-n="1.33" aria-pressed="true">水</button><button type="button" data-n="1.5" aria-pressed="false">玻璃</button></div>
<label>入射角<input type="range" id="fA" min="0" max="80" value="45"><b id="fAv"></b></label><div class="read" id="fRd"></div></div></div>`;
  const svg=$('svg',el);
  const draw=()=>{
    const a=+$('#fA',el).value,ar=a*Math.PI/180;$('#fAv',el).textContent=a+'°';
    const n1=dir==='in'?1:n,n2=dir==='in'?n:1,sr=n1*Math.sin(ar)/n2,tir=sr>1,rr=tir?0:Math.asin(sr),rd=Math.round(rr*180/Math.PI);
    const O=[180,125],L=110,top=dir==='in';
    const nm=n===1.33?'水':'玻璃';
    let g=`<rect width="360" height="250" fill="#fbf8ef"/><rect x="0" y="125" width="360" height="125" fill="${n===1.33?'#cfe6f5':'#dfe9ea'}"/><text x="10" y="24" font-size="14" class="ink">空气</text><text x="10" y="244" font-size="14" fill="#2b5d7a">${nm}</text><line x1="180" y1="15" x2="180" y2="235" stroke="#3b4fc4" stroke-dasharray="6 5" stroke-width="2"/><text x="184" y="28" font-size="12" fill="#3b4fc4">法线</text>`;
    const sgn=top?-1:1;
    const S=[O[0]-L*Math.sin(ar),O[1]+sgn*L*Math.cos(ar)];
    g+=`<line x1="${S[0]}" y1="${S[1]}" x2="${O[0]}" y2="${O[1]}" stroke="#e8457a" stroke-width="3.5"/>`;
    const Rf=[O[0]+L*Math.sin(ar),O[1]+sgn*L*Math.cos(ar)];
    g+=`<line x1="${O[0]}" y1="${O[1]}" x2="${Rf[0]}" y2="${Rf[1]}" stroke="#e8457a" stroke-width="${tir?3.5:1.5}" opacity="${tir?1:.35}"/>`;
    if(!tir){const T=[O[0]+L*Math.sin(rr),O[1]-sgn*L*Math.cos(rr)];g+=`<line x1="${O[0]}" y1="${O[1]}" x2="${T[0]}" y2="${T[1]}" stroke="#d9661c" stroke-width="3.5"/><text x="${T[0]}" y="${T[1]+(top?16:-6)}" font-size="13" fill="#d9661c" text-anchor="middle">折射光线</text>`;}
    g+=`<text x="${S[0]}" y="${S[1]+(top?-6:16)}" font-size="13" fill="#e8457a" text-anchor="middle">入射光线</text>`;
    svg.innerHTML=g;
    $('#fRd',el).innerHTML=tir?`<p class="big">入射角 ${a}°：光射不出去了！</p><p>光从${nm}射向空气，入射角太大时会全部反射回${nm}里，这叫全反射（高中会学，知道就行）。</p>`:`<p class="big">入射角 ${a}°，折射角 ≈ ${rd}°</p><p>${a===0?'光垂直射到界面上，传播方向不改变。':dir==='in'?`光从空气斜射入${nm}，折射光线<b>靠近法线</b>，折射角<b>小于</b>入射角。`:`光从${nm}斜射入空气，折射光线<b>远离法线</b>，折射角<b>大于</b>入射角。`}</p><p class="tipline">记法：谁在空气里，谁的角就大。光路可逆。</p>`;
  };
  el.addEventListener('click',e=>{const d=e.target.closest('[data-d]'),m=e.target.closest('[data-n]');if(d){dir=d.dataset.d;$$('[data-d]',el).forEach(b=>b.setAttribute('aria-pressed',b===d?'true':'false'));draw();}if(m){n=+m.dataset.n;$$('[data-n]',el).forEach(b=>b.setAttribute('aria-pressed',b===m?'true':'false'));draw();}});
  $('#fA',el).addEventListener('input',draw);draw();
};

/* ---------- widget: convex lens ---------- */
W.lens=(el)=>{
  el.innerHTML=`<div class="demo"><div class="stage"><svg viewBox="0 0 420 240" role="img" aria-label="凸透镜成像"></svg></div>
<div class="ctrl"><h3>凸透镜成像</h3><p>焦距 f = 10 cm。拖动蜡烛，看像在哪里、是什么样子。</p>
<label>物距 u<input type="range" id="lU" min="4" max="38" value="25"><b id="lUv"></b></label>
<div class="chips">${[[30,'u＞2f'],[20,'u=2f'],[15,'f＜u＜2f'],[10,'u=f'],[6,'u＜f']].map(([u,t])=>`<button type="button" class="chip" data-u="${u}">${t}</button>`).join('')}</div>
<div class="read" id="lRd"></div></div></div>`;
  const svg=$('svg',el),f=10,k=5,cx=210,ay=130,h=8;
  const draw=()=>{
    const u=+$('#lU',el).value;$('#lUv',el).textContent=u+' cm';
    const ox=cx-u*k,X=v=>cx+v*k,Y=y=>ay-y*k;
    let g=`<rect width="420" height="240" fill="#fbf8ef"/><line x1="0" y1="${ay}" x2="420" y2="${ay}" stroke="#9aa7ab"/><path d="M${cx} 30q22 100 0 200q-22-100 0-200z" fill="#bfe1f0" stroke="#3b7ea1" stroke-width="2"/>`;
    [[-2,'2F'],[-1,'F'],[1,'F'],[2,'2F']].forEach(([m,t])=>{g+=`<circle cx="${cx+m*f*k}" cy="${ay}" r="3.5" fill="${INK}"/><text x="${cx+m*f*k}" y="${ay+18}" font-size="12" text-anchor="middle" class="ink">${t}</text>`;});
    g+=`<line x1="${ox}" y1="${ay}" x2="${ox}" y2="${Y(h)}" stroke="#e8457a" stroke-width="4"/><path d="M${ox-6} ${Y(h)+9}l6-10 6 10z" fill="#e8457a"/><text x="${ox}" y="${Y(h)-8}" font-size="12" text-anchor="middle" fill="#e8457a">物体</text>`;
    let txt='';
    const ray=(x1,y1,x2,y2,dash)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#d9661c" stroke-width="2" ${dash?'stroke-dasharray="5 4"':''}/>`;
    if(u===f){
      g+=ray(ox,Y(h),cx,Y(h))+ray(cx,Y(h),420,Y(h)+(420-cx)*(h*k)/(f*k))+ray(ox,Y(h),420,Y(h)+(420-ox)*(h*k)/(u*k));
      txt='<p class="big">u = f：不成像</p><p>从焦点发出的光经过凸透镜变成平行光，永远不会相交，所以不成像。</p>';
    }else{
      const v=u*f/(u-f),hi=-h*v/u;
      const ix=X(v),iy=Y(hi);
      g+=ray(ox,Y(h),cx,Y(h));
      if(v>0){g+=ray(cx,Y(h),ix,iy)+ray(ox,Y(h),ix,iy);if(ix<=420)g+=`<line x1="${ix}" y1="${ay}" x2="${ix}" y2="${iy}" stroke="#3b4fc4" stroke-width="4"/><text x="${Math.min(ix,400)}" y="${iy+(hi<0?16:-8)}" font-size="12" text-anchor="middle" fill="#3b4fc4">像</text>`;}
      else{const fx=X(f),fy=ay;const sl=(fy-Y(h))/(fx-cx);g+=ray(cx,Y(h),420,Y(h)+sl*(420-cx))+ray(ox,Y(h),420,Y(h)+(420-ox)*(Y(h)-ay)/(ox-cx))+ray(cx,Y(h),ix,iy,1)+ray(ox,Y(h),ix,iy,1);g+=`<line x1="${ix}" y1="${ay}" x2="${ix}" y2="${iy}" stroke="#3b4fc4" stroke-width="4" stroke-dasharray="6 4"/><text x="${ix}" y="${iy-8}" font-size="12" text-anchor="middle" fill="#3b4fc4">虚像</text>`;}
      const C=u>2*f?['倒立、缩小、实像','像在 f 和 2f 之间','照相机、人眼']:u===2*f?['倒立、等大、实像','像在 2f 处','测焦距']:u>f?['倒立、放大、实像','像在 2f 以外','投影仪、幻灯机']:['正立、放大、虚像','像和物在同一侧','放大镜'];
      txt=`<p class="big">${C[0]}</p><p>${C[1]}${v>0&&ix>420?'（像太远，跑到画面外面了）':''}，像距 v ≈ ${f2(Math.abs(v))} cm</p><p>应用：<b>${C[2]}</b></p>`;
    }
    svg.innerHTML=g;
    $('#lRd',el).innerHTML=txt+'<p class="tipline">口诀：一倍焦距分虚实，二倍焦距分大小；成实像时物近像远像变大。</p>';
  };
  el.addEventListener('click',e=>{const c=e.target.closest('[data-u]');if(c){$('#lU',el).value=c.dataset.u;draw();}});
  $('#lU',el).addEventListener('input',draw);draw();
};

/* ---------- widget: density ---------- */
W.density=(el)=>{
  const M=[['水',1.0,'#7fc4ea'],['冰',0.9,'#dff3fb'],['木头',0.5,'#c8955a'],['酒精',0.8,'#f1f4c9'],['铝',2.7,'#c9d1d6'],['铁',7.9,'#6d7b80']];
  let m=4;
  el.innerHTML=`<div class="demo"><div class="stage"><svg viewBox="0 0 360 240" role="img" aria-label="不同物质的密度"></svg></div>
<div class="ctrl"><h3>密度小实验</h3><p>选一种物质，改变它的体积，看质量和密度怎么变。</p>
<div class="seg">${M.map((x,i)=>`<button type="button" data-i="${i}" aria-pressed="${i===m}">${x[0]}</button>`).join('')}</div>
<label>体积 V<input type="range" id="dV" min="10" max="100" step="10" value="40"><b id="dVv"></b></label>
<div class="read" id="dRd"></div></div></div>`;
  const svg=$('svg',el);
  const draw=()=>{
    const [nm,rho,col]=M[m],V=+$('#dV',el).value,mass=rho*V;$('#dVv',el).textContent=V+' cm³';
    const side=18+Math.cbrt(V)*9,liq=nm==='水'||nm==='酒精';
    let g=`<rect width="360" height="240" fill="#fbf8ef"/><path d="M40 60v160h150V60" fill="#cfe6f5" fill-opacity=".55" stroke="${INK}" stroke-width="3"/><rect x="42" y="100" width="146" height="118" fill="#7fc4ea" opacity=".55"/><text x="115" y="54" font-size="13" text-anchor="middle" class="ink">一缸水</text>`;
    if(!liq){const sub=Math.min(1,rho/1.0),y=rho<1?100-side*(1-sub):218-side;g+=`<rect x="${115-side/2}" y="${y}" width="${side}" height="${side}" fill="${col}" stroke="${INK}" stroke-width="2"/>`;}
    else g+=`<text x="115" y="160" font-size="13" text-anchor="middle" class="ink">${nm==='水'?'水本身':'酒精会浮在水上面一层'}</text>`;
    g+=`<g transform="translate(215 60)"><rect width="130" height="150" rx="10" fill="#fff" stroke="${INK}" stroke-width="2"/><text x="65" y="30" font-size="15" text-anchor="middle" fill="${INK}">${nm}</text><text x="65" y="62" font-size="14" text-anchor="middle" fill="${INK}">m = ${f2(mass)} g</text><text x="65" y="90" font-size="14" text-anchor="middle" fill="${INK}">V = ${V} cm³</text><text x="65" y="124" font-size="16" text-anchor="middle" font-weight="700" fill="#d9661c">ρ = ${rho} g/cm³</text></g>`;
    svg.innerHTML=g;
    $('#dRd',el).innerHTML=`<p class="big">ρ = m ÷ V = ${f2(mass)} ÷ ${V} = ${rho} g/cm³</p><p>体积变大，质量跟着变大，可是两者的比值（密度）<b>一直是 ${rho}</b>。密度是物质的一种特性，和质量、体积无关。</p><p>${rho<1?nm+'的密度比水小，所以浮在水面上。':rho>1?nm+'的密度比水大，所以沉到水底。':'水的密度是 1.0 g/cm³ = 1.0×10³ kg/m³，要背下来。'}</p><p class="tipline">换算：1 g/cm³ = 1000 kg/m³。</p>`;
  };
  el.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(!b)return;m=+b.dataset.i;$$('[data-i]',el).forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'));draw();});
  $('#dV',el).addEventListener('input',draw);draw();
};

/* ---------- widget: speed race ---------- */
W.speed=(el)=>{
  el.innerHTML=`<div class="demo"><div class="stage"><svg viewBox="0 0 360 250" role="img" aria-label="两人赛跑和路程时间图"></svg></div>
<div class="ctrl"><h3>赛跑实验</h3><p>设定两个人的速度，点“开跑”，跑 10 秒。下面的图是路程-时间图像。</p>
<label>小明 v1<input type="range" id="v1" min="1" max="10" value="5"><b id="v1v"></b></label>
<label>小红 v2<input type="range" id="v2" min="1" max="10" value="8"><b id="v2v"></b></label>
<div class="btns"><button type="button" class="btn" id="vGo">开跑</button></div><div class="read" id="vRd"></div></div></div>`;
  const svg=$('svg',el);let t=10,raf=0;
  const draw=()=>{
    const a=+$('#v1',el).value,b=+$('#v2',el).value;$('#v1v',el).textContent=a+' m/s';$('#v2v',el).textContent=b+' m/s';
    const X=s=>20+s*3.2;
    let g=`<rect width="360" height="250" fill="#fbf8ef"/><rect x="20" y="14" width="320" height="56" fill="#e9c9a2"/><line x1="20" y1="42" x2="340" y2="42" stroke="#fff" stroke-dasharray="8 6"/><text x="22" y="86" font-size="11" class="ink">0 m</text><text x="338" y="86" font-size="11" text-anchor="end" class="ink">100 m</text>`;
    g+=`<circle cx="${X(Math.min(100,a*t))}" cy="28" r="9" fill="#3b4fc4"/><text x="${X(Math.min(100,a*t))}" y="32" font-size="10" text-anchor="middle" fill="#fff">明</text><circle cx="${X(Math.min(100,b*t))}" cy="56" r="9" fill="#e8457a"/><text x="${X(Math.min(100,b*t))}" y="60" font-size="10" text-anchor="middle" fill="#fff">红</text>`;
    const GX=s=>60+s*26,GY=d=>232-d*1.3;
    g+=`<path d="M60 232H330M60 232V100" stroke="${INK}" stroke-width="1.5"/><text x="330" y="246" font-size="11" text-anchor="end" class="ink">t / s</text><text x="64" y="104" font-size="11" class="ink">s / m</text>`;
    for(let s=2;s<=10;s+=2)g+=`<text x="${GX(s)}" y="245" font-size="10" text-anchor="middle" class="ink">${s}</text>`;
    for(let d=0;d<=100;d+=50)g+=`<text x="56" y="${GY(d)+4}" font-size="10" text-anchor="end" class="ink">${d}</text>`;
    g+=`<line x1="${GX(0)}" y1="${GY(0)}" x2="${GX(t)}" y2="${GY(Math.min(100,a*t))}" stroke="#3b4fc4" stroke-width="3"/><line x1="${GX(0)}" y1="${GY(0)}" x2="${GX(t)}" y2="${GY(Math.min(100,b*t))}" stroke="#e8457a" stroke-width="3"/>`;
    svg.innerHTML=g;
    $('#vRd',el).innerHTML=`<p>跑了 ${f2(t)} 秒：小明跑了 ${f2(Math.min(100,a*t))} m，小红跑了 ${f2(Math.min(100,b*t))} m。</p><p><b>s = v × t</b>。速度大的那条线更陡。</p><p>小明的速度 ${a} m/s = ${f2(a*3.6)} km/h（1 m/s = 3.6 km/h）。</p>`;
  };
  $$('input',el).forEach(i=>i.addEventListener('input',()=>{cancelAnimationFrame(raf);t=10;draw();}));
  $('#vGo',el).addEventListener('click',()=>{cancelAnimationFrame(raf);if(matchMedia('(prefers-reduced-motion: reduce)').matches){t=10;draw();return;}const t0=performance.now();const step=now=>{t=Math.min(10,(now-t0)/400);draw();if(t<10)raf=requestAnimationFrame(step);};raf=requestAnimationFrame(step);});
  draw();
};

/* ---------- widget: pressure with a brick ---------- */
W.press=(el)=>{
  const P=[['平放',20,10,'20 cm × 10 cm'],['侧放',20,5,'20 cm × 5 cm'],['竖放',10,5,'10 cm × 5 cm']];let k=0,two=false;
  el.innerHTML=`<div class="demo"><div class="stage"><svg viewBox="0 0 360 230" role="img" aria-label="砖块压海绵"></svg></div>
<div class="ctrl"><h3>砖块压海绵</h3><p>一块砖重 20 N，长 20 cm、宽 10 cm、厚 5 cm。换一种放法，看海绵陷下去多深。</p>
<div class="seg">${P.map((p,i)=>`<button type="button" data-k="${i}" aria-pressed="${i===0}">${p[0]}</button>`).join('')}</div>
<div class="chips"><button type="button" class="chip" id="pTwo">上面再叠一块砖</button></div><div class="read" id="pRd"></div></div></div>`;
  const svg=$('svg',el);
  const draw=()=>{
    const [nm,w,h,ar]=P[k],S=w*h/10000,F=two?40:20,p=F/S,dent=Math.min(40,p/200);
    const sc=two?3.4:6.5,bw=(k===2?5:w===20?20:10)*sc*1.6,bh=(k===0?5:k===1?10:20)*sc;
    const x0=180-bw/2,top=150+dent-bh*(two?2:1);
    let g=`<rect width="360" height="230" fill="#fbf8ef"/><path d="M30 150H${x0}V${150+dent}H${x0+bw}V150H330V210H30Z" fill="#ffe37a" stroke="#c9a400" stroke-width="2"/>`;
    g+=`<rect x="${x0}" y="${150+dent-bh}" width="${bw}" height="${bh}" fill="#c0563a" stroke="#7a2e1c" stroke-width="2"/>`;
    if(two)g+=`<rect x="${x0}" y="${top}" width="${bw}" height="${bh}" fill="#c0563a" stroke="#7a2e1c" stroke-width="2"/>`;
    g+=`<text x="180" y="226" font-size="13" text-anchor="middle" class="ink">海绵陷下去 ${f2(dent/4)} 格</text>`;
    svg.innerHTML=g;
    $('#pRd',el).innerHTML=`<p>受力面积 S = ${ar} = ${w*h} cm² = ${S} m²</p><p>压力 F = ${F} N</p><p class="big">p = F ÷ S = ${F} ÷ ${S} = ${f2(p)} Pa</p><p>压力一样时，<b>受力面积越小，压强越大</b>，陷得越深；面积一样时，<b>压力越大，压强越大</b>。</p><p class="tipline">单位要换成 m²：1 cm² = 0.0001 m²。</p>`;
  };
  el.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b){k=+b.dataset.k;$$('[data-k]',el).forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'));draw();}if(e.target.closest('#pTwo')){two=!two;const c=$('#pTwo',el);c.classList.toggle('on',two);c.textContent=two?'拿掉上面那块砖':'上面再叠一块砖';draw();}});
  draw();
};

/* ---------- more svg helpers ---------- */
const chip=(x,y,t,c='#fff',tc=INK,w)=>{w=w||t.replace(/<[^>]+>/g,'').length*17+28;return `<g><rect x="${x-w/2}" y="${y-22}" width="${w}" height="36" rx="18" fill="${c}" stroke="${tc}" stroke-opacity=".3" stroke-width="2"/><text x="${x}" y="${y+3}" font-size="17" text-anchor="middle" fill="${tc}">${t}</text></g>`;};
const board=(x,y,w,lines,o={})=>`<g><rect x="${x}" y="${y}" width="${w}" height="${lines.length*(o.lh||36)+26}" rx="16" fill="${o.fill||'#fff'}" stroke="#e5dcc5" stroke-width="2"/>${lines.map((l,i)=>`<text x="${o.c?x+w/2:x+18}" y="${y+40+i*(o.lh||36)}" font-size="${o.fs||20}" fill="${INK}"${o.c?' text-anchor="middle"':''}>${l}</text>`).join('')}</g>`;
const red=s=>`<tspan fill="#d63c45" font-weight="700">${s}</tspan>`,blue=s=>`<tspan fill="#2b5d9a" font-weight="700">${s}</tspan>`,org=s=>`<tspan fill="#d9661c" font-weight="700">${s}</tspan>`;
const sw=(x,y,closed)=>`<g><rect x="${x-20}" y="${y-8}" width="40" height="16" fill="#fdf8ec"/><circle cx="${x-16}" cy="${y}" r="5" fill="${INK}"/><circle cx="${x+16}" cy="${y}" r="5" fill="${INK}"/>${closed?`<path d="M${x-16} ${y}H${x+16}" stroke="${INK}" stroke-width="4"/>`:`<path d="M${x-16} ${y}l30-18" stroke="${INK}" stroke-width="4"/>`}</g>`;
const dial=(cx,cy,r,n,lo,hi,u)=>{
  const ang=k=>(150-k*4)*Math.PI/180,P=(a,rr)=>[(cx+rr*Math.cos(a)).toFixed(1),(cy-rr*Math.sin(a)).toFixed(1)];
  let g=`<rect x="${cx-r-24}" y="${cy-r-34}" width="${2*r+48}" height="${r+70}" rx="18" fill="#fff" stroke="${INK}" stroke-width="3"/>`;
  for(let k=0;k<=30;k++){const a=ang(k),L=k%10===0?14:k%5===0?10:6,p1=P(a,r),p2=P(a,r-L);g+=`<line x1="${p1[0]}" y1="${p1[1]}" x2="${p2[0]}" y2="${p2[1]}" stroke="${INK}" stroke-width="${k%10?1.4:2.4}"/>`;}
  [0,10,20,30].forEach((k,i)=>{const a=ang(k),p=P(a,r-30),q=P(a,r+15);g+=`<text x="${p[0]}" y="${+p[1]+5}" font-size="14" text-anchor="middle" fill="#2b5d9a">${lo[i]}</text><text x="${q[0]}" y="${+q[1]+5}" font-size="14" text-anchor="middle" fill="#c0392b">${hi[i]}</text>`;});
  g+=`<text x="${cx}" y="${cy-r*.32}" font-size="30" font-weight="700" text-anchor="middle" fill="${INK}">${u}</text>`;
  if(n!=null){const p=P(ang(n),r-6);g+=`<line x1="${cx}" y1="${cy}" x2="${p[0]}" y2="${p[1]}" stroke="#d63c45" stroke-width="3.5"/>`;}
  return g+`<circle cx="${cx}" cy="${cy}" r="7" fill="#d63c45"/>`;
};
const tick=(x,y)=>`<path d="M${x-16} ${y}l12 12 22-26" stroke="#13895a" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const cross=(x,y)=>`<path d="M${x-14} ${y-14}l28 28m0-28l-28 28" stroke="#d63c45" stroke-width="7" stroke-linecap="round"/>`;
const CSS=`.vs .cur{opacity:0;transition:opacity .4s}.vs.pw .cur{opacity:1}
.vs .glow{opacity:0;transition:opacity .6s}.vs.pw .glow{opacity:.85}
.vs .amp{fill:none;stroke:#ff8a1f;stroke-width:5;stroke-dasharray:6 10;animation:vflow .7s linear infinite}
.vs .ele{fill:none;stroke:#2b7bd6;stroke-width:9;stroke-linecap:round;stroke-dasharray:.1 15.9;animation:vflow 1.1s linear infinite reverse}
.vs .wire{fill:none;stroke:#2b3a40;stroke-width:4;stroke-linejoin:round}
.vs .drop{fill:none;stroke:#fff;stroke-width:8;stroke-linecap:round;stroke-dasharray:.1 15.9;animation:vflow .45s linear infinite}
.vs .drop.sl{animation-duration:1.6s}
.vs .wave{fill:none;stroke:#d9661c;stroke-width:3}
.vs .ray{stroke:#e8457a;stroke-width:3.5;fill:none}
.vs .ray2{stroke:#d9661c;stroke-width:3.5;fill:none}
.vs .nrm{stroke:#3b4fc4;stroke-width:2;stroke-dasharray:7 6;fill:none}`;

/* =========================================================
   第3章 电路探秘
   ========================================================= */
const LS={};
LS.charge={id:'wl-charge',t:'电荷与电流',sum:'摩擦起电、电路的组成、电流方向、串联和并联',
goal:'学完这一课，你能说出两种电荷的规律，看懂一个电路，分清串联和并联。',
say:'电学是八上科学最大的一块，也是期末分数最多的地方。别怕，我们从最简单的“电从哪里来”讲起。',
v:{t:'电从哪里来？',svg:`<svg viewBox="0 0 640 360">${bg}
<g data-x="4"><path d="M84 360q66-74 132 0z" fill="#3b4fc4"/><circle cx="150" cy="250" r="52" fill="#ffe2c6"/><path d="M98 238 92 180l24 30 6-50 18 46 12-50 12 50 18-46 4 50 24-30-6 58q-52-26-104 0z" fill="#3b2a22"/><circle cx="132" cy="258" r="5" fill="#3b2a22"/><circle cx="168" cy="258" r="5" fill="#3b2a22"/><path d="M134 280q16 12 32 0" stroke="#c0392b" stroke-width="3" fill="none"/>
<g class="bob"><ellipse cx="272" cy="168" rx="42" ry="52" fill="#e8457a"/><path d="M264 218l8 10 8-10z" fill="#c43062"/><path d="M272 228q-10 30 6 70" stroke="#888" stroke-width="2" fill="none"/><g data-k="2" font-size="30" font-weight="700" fill="#fff"><text x="246" y="160">−</text><text x="272" y="146">−</text><text x="284" y="182">−</text><text x="256" y="196">−</text></g></g>
<g data-k="2" font-size="30" font-weight="700" fill="#d63c45"><text x="112" y="206">+</text><text x="142" y="194">+</text><text x="174" y="206">+</text></g>
<text data-k="2" x="272" y="84" font-size="17" fill="#2b7bd6" text-anchor="middle">得到电子 → 带负电</text><text data-k="2" x="150" y="150" font-size="17" fill="#d63c45" text-anchor="middle">失去电子 → 带正电</text>
<g data-k="3"><rect x="352" y="62" width="270" height="270" rx="18" fill="#fff" stroke="#e5dcc5" stroke-width="2"/>
<circle cx="420" cy="110" r="24" fill="#fde2e2" stroke="#d63c45" stroke-width="3"/><text x="420" y="120" font-size="28" text-anchor="middle" fill="#d63c45" font-weight="700">+</text><circle cx="554" cy="110" r="24" fill="#fde2e2" stroke="#d63c45" stroke-width="3"/><text x="554" y="120" font-size="28" text-anchor="middle" fill="#d63c45" font-weight="700">+</text>
<path d="M392 110h-26m0 0 9-7m-9 7 9 7M582 110h26m0 0-9-7m9 7-9 7" stroke="#d63c45" stroke-width="3" fill="none"/><text x="487" y="168" font-size="18" text-anchor="middle" fill="${INK}">同种电荷：相互排斥</text>
<circle cx="440" cy="240" r="24" fill="#fde2e2" stroke="#d63c45" stroke-width="3"/><text x="440" y="250" font-size="28" text-anchor="middle" fill="#d63c45" font-weight="700">+</text><circle cx="534" cy="240" r="24" fill="#dcebfb" stroke="#2b7bd6" stroke-width="3"/><text x="534" y="249" font-size="30" text-anchor="middle" fill="#2b7bd6" font-weight="700">−</text>
<path d="M468 240h14m0 0-8-6m8 6-8 6M506 240h-14m0 0 8-6m-8 6 8 6" stroke="${INK}" stroke-width="3" fill="none"/><text x="487" y="298" font-size="18" text-anchor="middle" fill="${INK}">异种电荷：相互吸引</text></g></g>
<g data-k="4" data-x="7"><path class="wire" d="M200 176V90H500V290H200V204"/><path class="amp cur" d="M200 176V90H500V290H200V204"/><path class="ele" data-k="6" d="M200 176V90H500V290H200V204"/>
${batV(200,190)}${bulb(350,90)}<g data-x="5">${sw(350,290,false)}</g><g data-k="5">${sw(350,290,true)}</g>
<text x="132" y="196" font-size="18" fill="${INK}">电源</text><text x="350" y="40" font-size="18" text-anchor="middle" fill="${INK}">用电器（灯泡）</text><text x="350" y="334" font-size="18" text-anchor="middle" fill="${INK}">开关</text><text x="514" y="196" font-size="18" fill="${INK}">导线</text>
<g data-k="5"><path d="M260 90l-12-7v14z M440 290l12-7v14z M500 160l-7 12h14z" fill="#ff8a1f" class="cur"/></g>
<g data-k="6"><rect x="236" y="128" width="228" height="78" rx="12" fill="#fff" stroke="#e5dcc5"/><path d="M252 152h40" stroke="#ff8a1f" stroke-width="5" stroke-dasharray="6 6"/><text x="302" y="158" font-size="16" fill="${INK}">电流方向</text><path d="M252 184h40" stroke="#2b7bd6" stroke-width="9" stroke-linecap="round" stroke-dasharray=".1 14"/><text x="302" y="190" font-size="16" fill="${INK}">电子移动方向（相反）</text></g></g>
<g data-k="7"><text x="175" y="74" font-size="22" text-anchor="middle" class="tf" fill="${INK}">串联</text><path class="wire" d="M60 191V110H290V300H60V219"/><path class="amp cur" d="M60 191V110H290V300H60V219"/>${batV(60,205)}${bulb(140,110)}${bulb(220,110)}<text x="175" y="336" font-size="16" text-anchor="middle" fill="${INK}">只有一条路：一个灭，全都灭</text>
<text x="475" y="74" font-size="22" text-anchor="middle" class="tf" fill="${INK}">并联</text><path class="wire" d="M360 191V110H590V300H360V219M470 110V300"/><path class="amp cur" d="M360 191V110H470V300H360V219"/><path class="amp cur" d="M470 110H590V300H470"/>${batV(360,205)}${bulb(470,205)}${bulb(590,205)}<text x="475" y="336" font-size="16" text-anchor="middle" fill="${INK}">好几条路：各走各的，互不影响</text></g>
</svg>`,steps:[
{say:'同学们好！冬天脱毛衣的时候，常常听到噼啪的响声，有时还能看到小火花。气球在头发上蹭几下，头发会竖起来。这些都是【摩擦起电】。',cap:'摩擦起电'},
{say:'摩擦的时候，电子从一个物体跑到了另一个物体上。【得到电子】的带负电，【失去电子】的带正电。电荷没有被创造出来，只是搬了家。'},
{say:'电荷只有两种：正电荷和负电荷。它们之间的规律就一句话：【同种电荷相互排斥，异种电荷相互吸引】。另外，带电的物体还能吸引纸屑这样的轻小物体。',cap:'同斥异吸'},
{say:'电要为我们干活，得有一条闭合的路，这条路叫【电路】。最简单的电路有四样东西：电源、开关、用电器和导线。现在开关断开着，灯不亮，这叫【断路】。'},
{say:'把开关闭合，电路接通，灯泡亮了，这叫【通路】。看橙色箭头：在电源外部，电流从电源【正极】出发，经过灯泡，回到【负极】。',cls:'pw'},
{say:'注意！我们规定【正电荷定向移动的方向】是电流方向。可金属导线里真正在跑的是带负电的电子，蓝色小点就是电子，它跑的方向和电流方向【相反】。'},
{say:'两个灯泡有两种连法。左边一条路走到底，叫【串联】：一个灯坏了，另一个也不亮。右边分成两条岔路，叫【并联】：各走各的路，互不影响。家里的电灯、电视都是并联的。'},
{say:'今天记住三句话：电荷同斥异吸；电流从正极出发，经过用电器回到负极；串联只有一条路，并联有好几条路。'}]},
cards:[
{t:'摩擦起电',b:'用摩擦的方法使物体带电。实质是<b>电子的转移</b>：得到电子的带<b>负电</b>，失去电子的带<b>正电</b>。',ex:'丝绸摩擦过的玻璃棒带<b>正电</b>；毛皮摩擦过的橡胶棒带<b>负电</b>。'},
{t:'电荷间的作用',f:'同种电荷相互排斥<br>异种电荷相互吸引',b:'带电体还能<b>吸引轻小物体</b>。验电器的原理是同种电荷相互排斥：金属箔张开，说明物体带电。'},
{t:'电路的三种状态',b:'电路由<b>电源、用电器、开关、导线</b>组成。<br><b>通路</b>：处处接通，有电流。<br><b>断路</b>：某处断开，没有电流。<br><b>短路</b>：导线不经过用电器直接把电源两极连起来，电流很大，会烧坏电源，绝对不允许。'},
{t:'电流的方向',f:'电源外部：正极 → 用电器 → 负极',b:'规定<b>正电荷定向移动的方向</b>为电流方向。金属导线里移动的是自由电子，电子移动方向和电流方向<b>相反</b>。'},
{t:'串联和并联',b:'<b>串联</b>：首尾依次连接，只有一条电流路径；一个用电器断了，其他都不工作。<br><b>并联</b>：并列连接，有多条路径；各支路<b>互不影响</b>。干路开关控制全部，支路开关只控制自己那一条。',tip:'判断方法：用手指顺着电流从正极走一遍，一路不分岔是串联，有分岔是并联。'}],
w:'circuit',
ex:[
{t:'题型一：连环推断带电情况',q:'甲、乙、丙三个轻质小球，甲带正电。甲吸引乙，乙排斥丙。丙带什么电？',s:[['先看“排斥”：乙排斥丙。','只有同种电荷才会互相排斥，所以乙、丙<b>一定都带电</b>，而且带同种电荷。'],['再看“吸引”：甲吸引乙。','吸引有两种可能：带异种电荷，或者一个带电、一个不带电。'],['乙已经确定带电，甲带正电，所以乙带负电。','两个都带电的物体互相吸引，只能是异种电荷。'],['丙和乙带同种电荷，所以丙带负电。','']],a:'丙带负电。',m:'口诀：排斥一定同种电，吸引可能不带电。'},
{t:'题型二：判断串联还是并联',q:'教室里一个开关同时控制 4 盏日光灯，其中一盏灯坏了，其他 3 盏照样亮。这 4 盏灯是怎样连接的？开关接在哪里？',s:[['抓关键句：“一盏坏了，其他照样亮”。','说明它们互不影响，所以是<b>并联</b>。'],['再看“一个开关同时控制 4 盏灯”。','并联电路里，能同时控制所有灯的开关只能装在<b>干路</b>上。'],['合起来：4 盏灯并联，开关在干路上。','“同时亮、同时灭”不能说明是串联，这是最常见的陷阱。']],a:'并联，开关接在干路上。',m:'口诀：互不影响是并联，同时控制看干路。'},
{t:'题型三：电流方向和电子方向',q:'一根金属导线中，自由电子从 A 端向 B 端移动，导线中电流的方向是怎样的？',s:[['电流方向是规定好的：正电荷定向移动的方向。','这是规定，背下来就行。'],['电子带负电，移动方向和电流方向相反。','电子从 A 到 B，电流就从 B 到 A。']],a:'电流方向从 B 到 A。',m:'电子和电流，方向反着走。'}],
traps:[['电子移动的方向就是电流方向。','规定正电荷定向移动的方向为电流方向，电子带负电，方向和电流相反。'],['两个小球互相吸引，一定带异种电荷。','也可能一个带电、一个不带电。只有“互相排斥”才能确定两个都带电，而且是同种电荷。'],['一个开关能同时控制两盏灯，两盏灯一定是串联。','开关装在并联电路的干路上，也能同时控制两盏灯。要看一盏坏了另一盏还亮不亮。'],['短路就是电路断了。','短路是电流不经过用电器，直接从导线流回电源，电流很大很危险；断开叫断路。']],
qs:[
{t:'mc',q:'用丝绸摩擦过的玻璃棒带（　）',o:['正电','负电','不带电','无法确定'],a:0,h:'记两句：丝绸摩擦玻璃棒，毛皮摩擦橡胶棒。',e:'丝绸摩擦过的玻璃棒失去电子，带正电；毛皮摩擦过的橡胶棒得到电子，带负电。'},
{t:'mc',q:'摩擦起电的实质是（　）',o:['创造了电荷','电子从一个物体转移到另一个物体','质子发生了转移','原子核发生了转移'],a:1,h:'电荷能被创造出来吗？',e:'摩擦起电没有创造电荷，只是电子从一个物体转移到了另一个物体。'},
{t:'mc',q:'A、B 两个轻质小球靠近时互相吸引，已知 A 带正电，那么 B（　）',o:['一定带负电','一定带正电','可能带负电，也可能不带电','一定不带电'],a:2,h:'带电体能吸引轻小物体。',e:'异种电荷相互吸引；带电体也能吸引不带电的轻小物体。所以 B 可能带负电，也可能不带电。'},
{t:'tf',q:'金属导线中，自由电子定向移动的方向就是电流的方向。',a:false,h:'电流方向是按哪种电荷规定的？',e:'规定正电荷定向移动的方向为电流方向。电子带负电，移动方向与电流方向相反。'},
{t:'mc',q:'用导线直接把电源的正极和负极连接起来，这种情况叫（　）',o:['通路','断路','短路','开路'],a:2,e:'电流不经过用电器直接回到电源负极，叫短路。电流很大，会损坏电源。'},
{t:'mc',q:'家里的电灯、电视机、电冰箱之间的连接方式是（　）',o:['串联','并联','有的串联有的并联','无法判断'],a:1,h:'关掉电视，电灯还亮吗？',e:'家用电器可以各自独立工作、互不影响，所以是并联。'},
{t:'mc',q:'马路上的路灯，傍晚同时亮、早上同时灭，其中一盏坏了，其他的照常亮。路灯的连接方式是（　）',o:['串联','并联','可能串联也可能并联','都不是'],a:1,h:'先看“一盏坏了，其他照常亮”。',e:'一盏坏了其他照常亮，说明互不影响，是并联。同时亮灭是因为开关装在干路上。'},
{t:'mc',q:'甲、乙、丙三个小球都带电，甲吸引乙，乙排斥丙。如果丙带正电，那么甲（　）',o:['带正电','带负电','不带电','无法判断'],a:1,h:'先从丙推到乙，再从乙推到甲。',e:'乙排斥丙，乙和丙同种，乙带正电；甲吸引乙，而且甲带电，所以甲带负电。'},
{t:'fill',q:'在电源外部，电流从电源的____极流出，经过用电器，流回____极。（两个空都填，中间用逗号隔开）',a:['正，负','正极，负极'],h:'正出负回。',e:'电源外部，电流从正极流出，经过用电器回到负极。'}]};

LS.amp={id:'wl-amp',t:'电流的测量',sum:'电流的单位、电流表的读数和使用、串并联电路的电流规律',
goal:'会换算电流单位，会读电流表，记住串联和并联电路里电流的规律。',
say:'电流表读数是每次考试必考的送分题。只要记住“先看量程，再看分度值”，这两分就稳了。',
v:{t:'电流表怎么用',svg:`<svg viewBox="0 0 640 360">${bg}
<g data-x="2"><path d="M70 130H570" stroke="#7fc4ea" stroke-width="46"/><path class="drop" d="M70 118H570M70 142H570"/><text x="320" y="88" font-size="18" text-anchor="middle" fill="${INK}">粗水管：每秒流过的水多 → 电流大</text>
<path d="M70 250H570" stroke="#7fc4ea" stroke-width="16"/><path class="drop sl" d="M70 250H570"/><text x="320" y="300" font-size="18" text-anchor="middle" fill="${INK}">细水管：每秒流过的水少 → 电流小</text></g>
<g data-k="2" data-x="3">${chip(140,190,'安 A','#fff3d0')}${chip(320,190,'毫安 mA','#fff3d0')}${chip(500,190,'微安 μA','#fff3d0')}<text x="230" y="160" font-size="18" text-anchor="middle" fill="#d63c45">×1000</text><text x="410" y="160" font-size="18" text-anchor="middle" fill="#d63c45">×1000</text><path d="M196 172h64m-10-7 10 7-10 7M392 172h48m-10-7 10 7-10 7" stroke="#d63c45" stroke-width="3" fill="none"/><text x="320" y="260" font-size="19" text-anchor="middle" fill="${INK}">1 A = 1000 mA　　1 mA = 1000 μA</text></g>
<g data-k="3" data-x="5"><g data-x="4">${dial(230,250,120,0,[0,0.2,0.4,0.6],[0,1,2,3],'A')}</g><g data-k="4">${dial(230,250,120,12,[0,0.2,0.4,0.6],[0,1,2,3],'A')}</g>
<circle cx="170" cy="318" r="9" fill="${INK}"/><circle cx="230" cy="318" r="9" fill="#d63c45"/><circle cx="290" cy="318" r="9" fill="#d63c45"/><text x="170" y="350" font-size="16" text-anchor="middle" fill="${INK}">−</text><text x="230" y="350" font-size="16" text-anchor="middle" fill="${INK}">0.6</text><text x="290" y="350" font-size="16" text-anchor="middle" fill="${INK}">3</text>
${board(400,60,220,[blue('0 ~ 0.6 A'),'每小格 0.02 A',red('0 ~ 3 A'),'每小格 0.1 A'])}
<g data-k="4">${board(400,236,220,['指针在第 12 小格',blue('0.6 量程：0.24 A'),red('3 量程：1.2 A')],{lh:30,fs:18})}</g></g>
<g data-k="5" data-x="6"><path class="wire" d="M60 176V90H270V270H60V204"/>${batV(60,190)}${bulb(165,90)}${meter(270,180,'A')}${tick(165,200)}<text x="165" y="320" font-size="18" text-anchor="middle" fill="${INK}">串联在电路里 ✓</text>
<path class="wire" d="M380 176V120H560V260H380V204"/>${batV(380,190)}${meter(560,190,'A')}${cross(470,190)}<text x="470" y="320" font-size="18" text-anchor="middle" fill="#d63c45">直接接电源两极：烧表 ✗</text></g>
<g data-k="6" data-x="7"><text x="320" y="44" font-size="22" text-anchor="middle" class="tf" fill="${INK}">串联：电流处处相等</text><path class="wire" d="M120 186V110H520V290H120V214"/><path class="amp cur" d="M120 186V110H520V290H120V214"/>${batV(120,200)}${bulb(250,110)}${bulb(400,110)}${meter(325,110,'A')}${meter(520,200,'A')}${meter(320,290,'A')}
<text x="325" y="150" font-size="16" text-anchor="middle" fill="#c0392b" font-weight="700">0.3 A</text><text x="470" y="205" font-size="16" fill="#c0392b" font-weight="700">0.3 A</text><text x="320" y="330" font-size="16" text-anchor="middle" fill="#c0392b" font-weight="700">0.3 A</text></g>
<g data-k="7"><text x="320" y="44" font-size="22" text-anchor="middle" class="tf" fill="${INK}">并联：干路电流 = 各支路电流之和</text><path class="wire" d="M120 186V90H520V300H120V214M320 90V300"/><path class="amp cur" d="M120 186V90H320V300H120V214"/><path class="amp cur" d="M320 90H520V300H320"/>${batV(120,200)}${bulb(320,160)}${bulb(520,160)}${meter(320,240,'A')}${meter(520,240,'A')}${meter(200,300,'A')}
<text x="340" y="245" font-size="16" fill="#c0392b" font-weight="700">I1 = 0.2 A</text><text x="540" y="245" font-size="16" fill="#c0392b" font-weight="700">I2 = 0.3 A</text><text x="200" y="340" font-size="16" text-anchor="middle" fill="#c0392b" font-weight="700">I = 0.5 A</text></g>
</svg>`,steps:[
{say:'电流有大有小。就像水管里的水，粗水管每秒流过的水多，细水管流过的少。电流用字母【I】表示，单位是【安培】，简称安，符号是大写的 A。',cap:'电流 I　单位：安培 A'},
{say:'比安小的单位还有毫安和微安。1 安等于 1000 毫安，1 毫安等于 1000 微安。从大单位换到小单位，就乘 1000。'},
{say:'测电流要用【电流表】，表盘中间有个大大的 A。它有三个接线柱：一个负接线柱，两个正接线柱，对应两个量程：0 到 0.6 安，每小格 【0.02 安】；0 到 3 安，每小格【0.1 安】。'},
{say:'读数分两步：先看接的是哪个量程，再数格子。指针停在第 12 小格：接 0.6 量程，读数是 12 乘 0.02，等于【0.24 安】；接 3 量程，读数是 12 乘 0.1，等于【1.2 安】。同一个位置，大量程的读数正好是小量程的 5 倍。'},
{say:'电流表的使用规则：第一，要【串联】在电路里；第二，电流【正进负出】，接反了指针会反着偏；第三，先用大量程试触，再选合适的量程；第四，绝对不能不经过用电器，直接接在电源两极上，会烧坏电流表。'},
{say:'规律一：串联电路里，电流【处处相等】。三个电流表接在不同地方，读数都是 0.3 安。I 等于 I1 等于 I2。',cls:'pw'},
{say:'规律二：并联电路里，干路电流等于各支路电流【之和】。支路一 0.2 安，支路二 0.3 安，干路就是 0.5 安。I 等于 I1 加 I2。'}]},
cards:[
{t:'电流的单位',f:'1 A = 1000 mA<br>1 mA = 1000 μA',b:'电流用 <b>I</b> 表示，国际单位是<b>安培（A）</b>。大单位化小单位乘 1000，小单位化大单位除以 1000。'},
{t:'电流表读数两步走',b:'<table class="ftable"><tr><th>量程</th><th>每大格</th><th>每小格（分度值）</th></tr><tr><td>0 ~ 0.6 A</td><td>0.2 A</td><td><b>0.02 A</b></td></tr><tr><td>0 ~ 3 A</td><td>1 A</td><td><b>0.1 A</b></td></tr></table>',tip:'同一指针位置，0~3 A 的读数是 0~0.6 A 读数的 5 倍。'},
{t:'电流表使用规则',b:'① 必须和被测用电器<b>串联</b>；<br>② 电流从“+”接线柱流入、“−”接线柱流出；<br>③ 被测电流不能超过量程，不知道大小时先用<b>大量程试触</b>；<br>④ 绝对不允许不经过用电器直接接到电源两极上。'},
{t:'串并联电流规律',f:'串联：I = I1 = I2<br>并联：I = I1 + I2',b:'串联电路中电流<b>处处相等</b>；并联电路中干路电流等于各支路电流<b>之和</b>。'}],
w:'circuit',
ex:[
{t:'题型一：电流表读数',q:'电流表的指针从 0 开始偏转了 12 小格。如果接的是 0~0.6 A 量程，读数是多少？如果接的是 0~3 A 量程呢？',s:[['先确定分度值：0~0.6 A 量程每小格 0.02 A。','30 小格对应 0.6 A，0.6 ÷ 30 = 0.02。'],['读数 = 格数 × 分度值 = 12 × 0.02 = 0.24 A。',''],['0~3 A 量程每小格 0.1 A，读数 = 12 × 0.1 = 1.2 A。','检查：1.2 正好是 0.24 的 5 倍。']],a:'0.24 A；1.2 A。',m:'先看量程，再看分度值，最后数格子。'},
{t:'题型二：并联电路求支路电流',q:'两灯并联，干路电流表示数是 0.8 A，通过 L1 的电流是 0.3 A，通过 L2 的电流是多少？',s:[['判断电路：并联。','并联要用“干路电流 = 各支路电流之和”。'],['写公式：I = I1 + I2，所以 I2 = I − I1。',''],['代入：I2 = 0.8 A − 0.3 A = 0.5 A。','']],a:'0.5 A',m:'并联求支路：干路减去另一条支路。'},
{t:'题型三：单位换算',q:'0.25 A = ____ mA；500 μA = ____ A。',s:[['A 化 mA 是大化小，乘 1000：0.25 × 1000 = 250 mA。',''],['μA 化 A 要跨两级，除以 1000 再除以 1000：500 ÷ 1000 ÷ 1000 = 0.0005 A。','也可以先化成 mA：500 μA = 0.5 mA = 0.0005 A。']],a:'250 mA；0.0005 A。',m:'大化小乘，小化大除，每跨一级就是 1000。'}],
traps:[['电流表读数时，不看接的哪个量程，直接看上面那排数字。','先看导线接在哪个正接线柱上，确定量程和分度值，再读数。'],['两盏灯一亮一暗，通过亮灯的电流大。','如果是串联，电流一定处处相等。亮暗不同是因为它们的电阻和电压不同。'],['电流表可以并联在用电器两端测电流。','电流表电阻很小，相当于一根导线，必须串联。并联会把用电器短路。']],
qs:[
{t:'mc',q:'使用电流表时，下列做法正确的是（　）',o:['电流表与被测用电器并联','电流从“−”接线柱流入','不经过用电器直接接在电源两极上','不知道电流大小时，先用大量程试触'],a:3,e:'电流表要串联、正进负出、不能直接接电源两极；不知道电流大小时先用大量程试触。'},
{t:'num',q:'0.6 A = ? mA',a:'600',u:'mA',h:'大化小，乘 1000。',e:'0.6 × 1000 = 600 mA。'},
{t:'num',q:'200 mA = ? A',a:'0.2',u:'A',h:'小化大，除以 1000。',e:'200 ÷ 1000 = 0.2 A。'},
{t:'num',q:'电流表接 0~3 A 量程，指针偏转了 15 小格，读数是多少 A？',a:'1.5',u:'A',h:'0~3 A 量程每小格是多少？',e:'0~3 A 量程每小格 0.1 A，15 × 0.1 = 1.5 A。'},
{t:'num',q:'电流表接 0~0.6 A 量程，指针偏转了 15 小格，读数是多少 A？',a:'0.3',u:'A',h:'0~0.6 A 量程每小格 0.02 A。',e:'15 × 0.02 = 0.3 A。'},
{t:'mc',q:'两灯串联，通过 L1 的电流是 0.2 A，通过 L2 的电流是（　）',o:['0.1 A','0.2 A','0.4 A','无法确定'],a:1,e:'串联电路中电流处处相等。'},
{t:'num',q:'两灯并联，通过 L1 的电流是 0.3 A，通过 L2 的电流是 0.5 A，干路电流是多少 A？',a:'0.8',u:'A',e:'并联：I = I1 + I2 = 0.3 + 0.5 = 0.8 A。'},
{t:'mc',q:'闭合开关后，电流表指针向左（反方向）偏转，原因是（　）',o:['量程选小了','正负接线柱接反了','电流表被短路','电路断路'],a:1,e:'电流从“−”接线柱流进去，指针就会反偏。'},
{t:'mc',q:'两只灯泡串联，一只亮一只暗，通过它们的电流（　）',o:['亮的大','暗的大','一样大','无法比较'],a:2,e:'串联电路电流处处相等。亮暗不同是因为电阻不同、分到的电压不同。'}]};

LS.res={id:'wl-res',t:'导体、绝缘体与电阻',sum:'导体和绝缘体、电阻的影响因素、滑动变阻器',
goal:'分清导体和绝缘体，说出电阻和哪些因素有关，会判断滑动变阻器的接法和滑片移动后的变化。',
say:'滑动变阻器是电学的“方向盘”，后面欧姆定律、动态电路都要用到它。一定要动手拖一拖下面的实验。',
v:{t:'电阻是什么',svg:`<svg viewBox="0 0 640 360">${bg}
<g data-x="3"><text x="170" y="60" font-size="24" text-anchor="middle" class="tf" fill="#13895a">导体：容易导电</text><text x="470" y="60" font-size="24" text-anchor="middle" class="tf" fill="#d63c45">绝缘体：不容易导电</text>
${['金属','人体','大地','石墨（铅笔芯）','盐水、酸碱溶液'].map((t,i)=>chip(170,110+i*46,t,'#e3f5ec','#13895a')).join('')}${['橡胶','玻璃','塑料','陶瓷','干木头、油'].map((t,i)=>chip(470,110+i*46,t,'#fde8ea','#d63c45')).join('')}
<g data-k="2"><rect x="200" y="300" width="240" height="46" rx="14" fill="#fff3d0" stroke="#d9a400" stroke-width="2"/><text x="320" y="330" font-size="18" text-anchor="middle" fill="${INK}">半导体：硅、锗（做芯片）</text></g></g>
<g data-k="3" data-x="4"><path d="M60 180H250" stroke="#7fc4ea" stroke-width="56"/><path d="M250 180H390" stroke="#7fc4ea" stroke-width="18"/><path d="M390 180H580" stroke="#7fc4ea" stroke-width="56"/><path class="drop" d="M60 168H250M60 192H250M390 168H580M390 192H580"/><path class="drop sl" d="M250 180H390"/><text x="320" y="130" font-size="19" text-anchor="middle" fill="${INK}">细的地方阻碍水流 ↔ 电阻阻碍电流</text>${board(150,240,340,['电阻 R，单位：欧姆 Ω','1 kΩ = 1000 Ω　1 MΩ = 10⁶ Ω'],{c:1,fs:19})}</g>
<g data-k="4" data-x="6"><text x="320" y="44" font-size="22" text-anchor="middle" class="tf" fill="${INK}">电阻的大小和什么有关？</text>
<path d="M80 110H260" stroke="#b5651d" stroke-width="6"/><path d="M80 150H420" stroke="#b5651d" stroke-width="6"/><text x="440" y="118" font-size="18" fill="${INK}">短</text><text x="440" y="158" font-size="18" fill="${INK}">长 → 电阻${red('大')}</text>
<path d="M80 220H380" stroke="#b5651d" stroke-width="4"/><path d="M80 262H380" stroke="#b5651d" stroke-width="14"/><text x="400" y="228" font-size="18" fill="${INK}">细</text><text x="400" y="270" font-size="18" fill="${INK}">粗 → 电阻${blue('小')}</text>
<text data-x="5" x="320" y="320" font-size="18" text-anchor="middle" fill="${INK}">还和${org('材料')}、${org('温度')}有关</text>
<g data-k="5"><rect x="90" y="290" width="460" height="58" rx="14" fill="#fff3d0"/><text x="320" y="326" font-size="18" text-anchor="middle" fill="${INK}">控制变量法：每次只改变一个因素，其他都不变</text></g></g>
<g data-k="6"><rect x="120" y="190" width="400" height="56" rx="10" fill="#efe7d4" stroke="${INK}" stroke-width="2"/>${Array.from({length:30},(_,i)=>`<line x1="${132+i*13}" y1="196" x2="${132+i*13}" y2="240" stroke="${i<14?'#ff8a1f':'#9aa7ab'}" stroke-width="4"/>`).join('')}<rect x="120" y="120" width="440" height="12" fill="#6d7b80"/><path d="M308 132V186" stroke="#c0392b" stroke-width="5"/><path d="M296 170l12 18 12-18z" fill="#c0392b"/><text x="308" y="112" font-size="18" text-anchor="middle" fill="#c0392b" font-weight="700">滑片 P</text>
<circle cx="120" cy="262" r="8" fill="${INK}"/><text x="104" y="292" font-size="18" fill="${INK}">A</text><circle cx="560" cy="126" r="8" fill="${INK}"/><text x="572" y="112" font-size="18" fill="${INK}">C</text><text x="320" y="320" font-size="18" text-anchor="middle" fill="${INK}">接 A、C（一上一下）：橙色那段电阻丝接入电路</text>
<g data-k="7"><rect x="200" y="30" width="240" height="60" rx="14" fill="#fff" stroke="${INK}" stroke-width="2"/><text x="320" y="70" font-size="26" text-anchor="middle" font-weight="700" fill="${INK}">20 Ω　2 A</text></g></g>
</svg>`,steps:[
{say:'先认识两类东西。容易导电的叫【导体】：金属、人体、大地、铅笔芯里的石墨，还有盐水。不容易导电的叫【绝缘体】：橡胶、玻璃、塑料、陶瓷、干木头和油。'},
{say:'导电能力在两者之间的叫【半导体】，比如硅，手机芯片就是用它做的。导体和绝缘体之间没有绝对的界限：干木头不导电，湿木头就会导电。'},
{say:'导体对电流有【阻碍作用】，就像水管细的地方会挡住水流。这种阻碍作用叫【电阻】，用字母 R 表示，单位是欧姆，符号是希腊字母 Ω。',cap:'电阻 R　单位：欧姆 Ω'},
{say:'电阻大小和什么有关？第一是【材料】；第二是【长度】，越长电阻越大；第三是【横截面积】，越粗电阻越小；第四是【温度】。口诀：长大粗小。'},
{say:'研究这些因素时，要用【控制变量法】：比如研究长度的影响，就要选材料一样、粗细一样、只有长度不同的两根导线。'},
{say:'滑动变阻器就是一根绕起来的长电阻丝。它靠改变接入电路的【电阻丝长度】来改变电阻。接线要【一上一下】：现在接的是 A 和 C，橙色那一段电阻丝接进了电路。滑片离 A 越远，橙色越长，电阻越大。'},
{say:'变阻器上的铭牌“20 欧 2 安”，意思是它的【最大阻值】是 20 欧，允许通过的【最大电流】是 2 安。闭合开关前，滑片要移到阻值最大的地方，保护电路。'}]},
cards:[
{t:'导体和绝缘体',b:'<b>导体</b>：金属、人体、大地、石墨、酸碱盐的水溶液。<br><b>绝缘体</b>：橡胶、玻璃、塑料、陶瓷、干木头、油、空气。<br><b>半导体</b>：硅、锗等，导电能力介于两者之间。',tip:'导体和绝缘体没有绝对界限，条件改变时绝缘体也可能导电。'},
{t:'电阻',f:'1 MΩ = 1000 kΩ　1 kΩ = 1000 Ω',b:'导体对电流的阻碍作用叫电阻，用 <b>R</b> 表示，单位<b>欧姆（Ω）</b>。电阻是导体本身的性质。'},
{t:'影响电阻大小的因素',b:'① 材料；② 长度：材料粗细相同时，<b>越长电阻越大</b>；③ 横截面积：材料长度相同时，<b>越粗电阻越小</b>；④ 温度：多数金属温度越高电阻越大。',tip:'口诀：长大粗小。研究方法：控制变量法。'},
{t:'滑动变阻器',b:'原理：改变接入电路中<b>电阻丝的长度</b>来改变电阻。<br>接法：<b>一上一下</b>。<br>作用：改变电路中的电流和部分电压；<b>保护电路</b>。<br>铭牌“20 Ω 2 A”：最大阻值 20 Ω，允许通过的最大电流 2 A。',tip:'闭合开关前，滑片要移到阻值最大处。'}],
w:'rheo',
ex:[
{t:'题型一：控制变量法选导线',q:'要研究导体电阻与长度的关系，应该选哪两根导线？<br>A. 镍铬合金 1 m、0.5 mm²　B. 镍铬合金 2 m、0.5 mm²<br>C. 镍铬合金 1 m、1 mm²　D. 锰铜合金 1 m、0.5 mm²',s:[['研究“长度”，就只让长度不同。','控制变量法：要研究谁，就只改变谁。'],['材料要相同：排除 D（锰铜）。',''],['粗细要相同：排除 C（1 mm²）。',''],['剩下 A 和 B：材料、粗细都一样，长度不同。','']],a:'选 A 和 B。',m:'研究谁就变谁，其他全相同。'},
{t:'题型二：滑片移动，电阻怎么变',q:'滑动变阻器接了左下角的 A 和上面的 C，滑片 P 向左移动，接入电路的电阻怎么变？串联的灯泡亮度怎么变？',s:[['先找“下面接的是哪个”：A，在左边。','上面的金属杆没有电阻，只看下面的电阻丝。'],['接入电路的是 A 到滑片 P 之间的那段电阻丝。',''],['P 向左移，靠近 A，这段电阻丝变短。',''],['电阻变小 → 电流变大 → 灯泡变亮。','']],a:'电阻变小，灯泡变亮。',m:'一上一下看下面，滑片离下面接线柱越远，电阻越大。'},
{t:'题型三：读懂铭牌',q:'一个滑动变阻器标有“50 Ω 1.5 A”。它的电阻变化范围是多少？允许通过的最大电流是多少？',s:[['“50 Ω”是最大阻值。','滑片从一端滑到另一端，电阻从 0 变到 50 Ω。'],['“1.5 A”是允许通过的最大电流。','超过它，变阻器可能被烧坏。']],a:'0 ~ 50 Ω；1.5 A。',m:''}],
traps:[['导体不接入电路、没有电流时，电阻是 0。','电阻是导体本身的性质，只由材料、长度、横截面积和温度决定，和有没有电流、电压无关。'],['滑动变阻器接两个上面的接线柱，滑片越往右电阻越大。','两个都接上面，电阻丝没接入，电阻始终是 0；两个都接下面，电阻始终最大。'],['只要是金属就一定比别的东西电阻小。','电阻还和长度、粗细有关，很长很细的金属丝电阻也可以很大。']],
qs:[
{t:'mc',q:'下列物体中，通常情况下属于绝缘体的是（　）',o:['铅笔芯','盐水','橡皮擦','铜钥匙'],a:2,e:'铅笔芯（石墨）、盐水、铜都是导体；橡皮擦是橡胶做的，是绝缘体。'},
{t:'mc',q:'导体的电阻大小与下列哪个因素无关？（　）',o:['导体的材料','导体的长度','导体的横截面积','导体两端的电压'],a:3,e:'电阻由材料、长度、横截面积、温度决定，与电压、电流无关。'},
{t:'mc',q:'同种材料制成的两根导线，长度相同，甲比乙粗，那么（　）',o:['甲的电阻大','乙的电阻大','一样大','无法确定'],a:1,h:'长大粗小。',e:'材料、长度相同时，越粗电阻越小，所以乙（细的）电阻大。'},
{t:'num',q:'2 kΩ = ? Ω',a:'2000',u:'Ω',e:'2 × 1000 = 2000 Ω。'},
{t:'mc',q:'滑动变阻器改变电阻，是改变了接入电路的电阻丝的（　）',o:['材料','长度','横截面积','温度'],a:1},
{t:'mc',q:'滑动变阻器标有“20 Ω 1 A”，其中“1 A”表示（　）',o:['正常工作时的电流是 1 A','允许通过的最大电流是 1 A','最小电流是 1 A','电阻为 1 Ω 时的电流'],a:1},
{t:'mc',q:'把滑动变阻器下面的两个接线柱接入电路，移动滑片时（　）',o:['电阻变大','电阻变小','电阻不变，相当于一个定值电阻','电阻为零'],a:2,e:'两个都接下面，整根电阻丝都接入电路，滑片不起作用，相当于定值电阻（最大值）。'},
{t:'tf',q:'闭合开关前，滑动变阻器的滑片应该移到阻值最大的位置。',a:true,e:'这样电路中电流最小，可以保护电路。'},
{t:'tf',q:'导体不接入电路时，它的电阻就是零。',a:false,e:'电阻是导体本身的性质，和是否接入电路无关。'}]};

LS.volt={id:'wl-volt',t:'电压及其测量',sum:'电压的作用和单位、电压表的使用、串并联电路的电压规律',
goal:'知道电压是形成电流的原因，会读电压表，会用串联和并联的电压规律做计算。',
say:'电压表和电流表长得像，用法却正好相反。这一课最重要的一句：电流表串联，电压表并联。',
v:{t:'电压：推动电流的“水压”',svg:`<svg viewBox="0 0 640 360">${bg}
<g data-x="3"><rect x="40" y="70" width="110" height="80" fill="#7fc4ea" stroke="${INK}" stroke-width="3"/><rect x="40" y="230" width="110" height="40" fill="#7fc4ea" stroke="${INK}" stroke-width="3"/><path d="M150 140H230V250H150" stroke="#7fc4ea" stroke-width="14" fill="none"/><path class="drop" d="M150 140H230V250H150"/><circle cx="230" cy="196" r="22" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M230 176v40M210 196h40" stroke="${INK}" stroke-width="3" class="spin"/><text x="95" y="60" font-size="16" text-anchor="middle" fill="${INK}">水位高</text><text x="95" y="296" font-size="16" text-anchor="middle" fill="${INK}">水位低</text><text x="280" y="200" font-size="16" fill="${INK}">水轮机转</text>
<path class="wire" d="M400 176V100H600V290H400V204"/><path class="amp" d="M400 176V100H600V290H400V204"/>${batV(400,190)}<circle cx="500" cy="100" r="34" fill="#ffe27a" opacity=".85"/>${bulb(500,100,'nog')}
<g data-k="2">${chip(160,330,'水压差 ↔ 电压','#fff3d0')}${chip(480,330,'水流 ↔ 电流','#fff3d0')}</g></g>
<g data-k="3" data-x="4">${board(60,70,240,['一节干电池',red('1.5 V')],{c:1,fs:22})}${board(340,70,240,['家庭电路',red('220 V')],{c:1,fs:22})}${board(160,210,320,['对人体安全的电压',red('不高于 36 V')],{c:1,fs:22})}</g>
<g data-k="4" data-x="5">${dial(230,250,120,24,[0,1,2,3],[0,5,10,15],'V')}${board(400,60,220,[blue('0 ~ 3 V'),'每小格 0.1 V',red('0 ~ 15 V'),'每小格 0.5 V'])}${board(400,236,220,['指针在第 24 小格',blue('3 量程：2.4 V'),red('15 量程：12 V')],{lh:30,fs:18})}</g>
<g data-k="5" data-x="6"><path class="wire" d="M120 176V100H520V290H120V204M240 100V40H400V100"/>${batV(120,190)}${bulb(320,100)}${meter(320,40,'V','#e8f0ff')}<text x="320" y="200" font-size="20" text-anchor="middle" fill="${INK}">电压表${red('并联')}在灯泡两端</text><text x="320" y="240" font-size="18" text-anchor="middle" fill="${INK}">也可以直接接在电源两极，测电源电压</text></g>
<g data-k="6" data-x="7"><text x="320" y="40" font-size="22" text-anchor="middle" class="tf" fill="${INK}">串联：U = U1 + U2</text><path class="wire" d="M120 186V130H520V300H120V214M180 130V80H300V130M340 130V80H460V130"/><path class="amp cur" d="M120 186V130H520V300H120V214"/>${batV(120,200)}${bulb(240,130)}${bulb(400,130)}${meter(240,80,'V','#e8f0ff')}${meter(400,80,'V','#e8f0ff')}
<text x="240" y="186" font-size="17" text-anchor="middle" fill="#c0392b" font-weight="700">U1 = 1.2 V</text><text x="400" y="186" font-size="17" text-anchor="middle" fill="#c0392b" font-weight="700">U2 = 1.8 V</text><text x="320" y="340" font-size="18" text-anchor="middle" fill="${INK}">电源电压 3 V = 1.2 V + 1.8 V</text></g>
<g data-k="7"><text x="320" y="40" font-size="22" text-anchor="middle" class="tf" fill="${INK}">并联：U = U1 = U2</text><path class="wire" d="M120 186V90H520V300H120V214M320 90V300"/><path class="amp cur" d="M120 186V90H320V300H120V214"/><path class="amp cur" d="M320 90H520V300H320"/>${batV(120,200)}${bulb(320,195)}${bulb(520,195)}<text x="345" y="250" font-size="17" fill="#c0392b" font-weight="700">U1 = 3 V</text><text x="545" y="250" font-size="17" fill="#c0392b" font-weight="700" text-anchor="end">U2 = 3 V</text><text x="320" y="340" font-size="18" text-anchor="middle" fill="${INK}">每条支路两端的电压都等于电源电压</text></g>
</svg>`,steps:[
{say:'水为什么会流？因为两边有水位差，也就是【水压】。电荷定向移动形成电流，也需要一个“压”，它就是【电压】。电源的作用，就是提供电压。',cap:'电压是形成电流的原因'},
{say:'水压推动水流，电压推动电流。电压用字母【U】表示，单位是【伏特】，简称伏，符号 V。1 千伏等于 1000 伏。'},
{say:'有三个电压必须背下来：一节干电池是【1.5 伏】；我国家庭电路是【220 伏】；对人体安全的电压是【不高于 36 伏】。'},
{say:'测电压用【电压表】，表盘上是大写的 V。两个量程：0 到 3 伏，每小格【0.1 伏】；0 到 15 伏，每小格【0.5 伏】。指针在第 24 小格：小量程读 2.4 伏，大量程读 12 伏，也是 5 倍关系。'},
{say:'电压表的用法和电流表正好相反：电压表要【并联】在被测用电器的两端。同样要正进负出、选对量程。和电流表不同的是，电压表可以直接接在电源两极上，测出来的就是电源电压。'},
{say:'规律一：串联电路中，总电压等于各部分电压【之和】。灯一分到 1.2 伏，灯二分到 1.8 伏，加起来正好是电源的 3 伏。',cls:'pw'},
{say:'规律二：并联电路中，各支路两端的电压【都相等】，都等于电源电压。记住：串联分电压，并联分电流。'}]},
cards:[
{t:'电压',f:'1 kV = 1000 V',b:'电压是形成电流的原因，<b>电源提供电压</b>。电压用 <b>U</b> 表示，单位<b>伏特（V）</b>。',tip:'一节干电池 1.5 V；家庭电路 220 V；对人体安全的电压不高于 36 V。'},
{t:'电压表读数',b:'<table class="ftable"><tr><th>量程</th><th>每大格</th><th>每小格</th></tr><tr><td>0 ~ 3 V</td><td>1 V</td><td><b>0.1 V</b></td></tr><tr><td>0 ~ 15 V</td><td>5 V</td><td><b>0.5 V</b></td></tr></table>'},
{t:'电压表使用规则',b:'① 与被测用电器<b>并联</b>；② 电流从“+”进、“−”出；③ 不超过量程，先用大量程试触；④ <b>可以</b>直接接在电源两极上，测电源电压。'},
{t:'串并联电压规律',f:'串联：U = U1 + U2<br>并联：U = U1 = U2',b:'串联电路总电压等于各部分电压之和；并联电路各支路两端电压相等。'},
{t:'电流表和电压表对比',b:'<table class="ftable"><tr><th></th><th>电流表</th><th>电压表</th></tr><tr><td>连接</td><td>串联</td><td>并联</td></tr><tr><td>直接接电源两极</td><td>绝对不行</td><td>可以</td></tr><tr><td>相当于</td><td>一根导线</td><td>断开的开关</td></tr></table>'}],
w:'circuit',
ex:[
{t:'题型一：电压表读数',q:'电压表指针偏转了 24 小格。接 0~3 V 量程时读数是多少？接 0~15 V 量程时呢？',s:[['0~3 V 量程每小格 0.1 V：24 × 0.1 = 2.4 V。',''],['0~15 V 量程每小格 0.5 V：24 × 0.5 = 12 V。','12 正好是 2.4 的 5 倍。']],a:'2.4 V；12 V。',m:'先看量程，再看分度值，最后数格子。'},
{t:'题型二：串联电路求电压',q:'灯 L1 和 L2 串联在 6 V 的电源上，电压表测得 L1 两端的电压是 2.5 V，L2 两端的电压是多少？',s:[['判断：串联。','串联电路总电压等于各部分电压之和。'],['U2 = U − U1 = 6 V − 2.5 V = 3.5 V。','']],a:'3.5 V',m:'串联求一个：总电压减另一个。'},
{t:'题型三：电表填空',q:'电路图里有两个空圆圈，一个和灯泡在同一条路上首尾相接，另一个跨接在灯泡两端。这两个圆圈里分别该填什么电表？',s:[['和灯泡首尾相接、在同一条路上：这是串联。','串联的是电流表。'],['跨接在灯泡两端：这是并联。','并联的是电压表。'],['检查：如果把电压表串联进去，相当于电路断开，灯不亮；如果把电流表并联到灯泡两端，会把灯泡短路。','']],a:'串联的填电流表 A，并联的填电压表 V。',m:'串 A 并 V。'}],
traps:[['电压表也必须串联在电路里。','电压表要并联在被测用电器两端。电压表电阻很大，串联进去相当于把电路断开。'],['两盏灯两端电压相等，它们一定是并联。','串联时如果两盏灯电阻相同，电压也相等，所以不一定。'],['电压表不能直接接在电源两极上。','电压表可以直接接在电源两极上，测的就是电源电压；不能这样接的是电流表。']],
qs:[
{t:'mc',q:'一节新干电池的电压是（　）',o:['1.5 V','2 V','36 V','220 V'],a:0},
{t:'mc',q:'我国家庭电路的电压是（　）',o:['1.5 V','36 V','110 V','220 V'],a:3},
{t:'mc',q:'对人体安全的电压是（　）',o:['36 V','不高于 36 V','220 V','不低于 36 V'],a:1},
{t:'num',q:'电压表用 0~15 V 量程，指针偏转了 10 小格，读数是多少 V？',a:'5',u:'V',e:'0~15 V 量程每小格 0.5 V，10 × 0.5 = 5 V。'},
{t:'num',q:'两灯串联在 4.5 V 的电源上，L1 两端电压是 1.5 V，L2 两端电压是多少 V？',a:'3',u:'V',e:'串联：U2 = U − U1 = 4.5 − 1.5 = 3 V。'},
{t:'num',q:'两灯并联在 3 V 的电源上，L1 两端电压是多少 V？',a:'3',u:'V',e:'并联电路各支路两端电压都等于电源电压。'},
{t:'mc',q:'关于电压表的使用，下列说法错误的是（　）',o:['电压表要与被测用电器并联','电流要从“+”接线柱流入','电压表可以直接接在电源两极上','电压表要与被测用电器串联'],a:3},
{t:'mc',q:'一个电路中，两只灯泡两端的电压相等，这两只灯泡（　）',o:['一定是并联','一定是串联','可能串联也可能并联','无法连接'],a:2,e:'并联时电压一定相等；串联时如果两灯电阻相同，电压也相等。'},
{t:'num',q:'3 kV = ? V',a:'3000',u:'V'}]};

LS.ohm={id:'wl-ohm',t:'欧姆定律',sum:'电流与电压、电阻的关系，I=U/R 和它的变形，伏安法测电阻',
goal:'记住 I = U/R，会用公式三角求 I、U、R，会写电学计算题的完整格式。',
say:'欧姆定律是整个初中电学的核心公式。一个公式三个用法，学会了，计算题就能拿分。',
v:{t:'欧姆定律：I = U / R',svg:`<svg viewBox="0 0 640 360">${bg}
<g data-x="2"><text x="320" y="110" font-size="40" text-anchor="middle" class="tf" fill="${INK}">电流 · 电压 · 电阻</text>${chip(180,200,'I 电流 A','#fff3d0')}${chip(320,200,'U 电压 V','#e8f0ff')}${chip(460,200,'R 电阻 Ω','#fde8ea')}<text x="320" y="280" font-size="19" text-anchor="middle" fill="${INK}">它们之间有什么关系？</text></g>
<g data-k="2" data-x="4"><g data-x="3"><text x="320" y="56" font-size="20" text-anchor="middle" fill="${INK}">R = 10 Ω 不变</text>${board(120,80,400,['U / V　　1　　2　　3','I / A　 0.1　 0.2　 0.3'],{fs:22})}<text x="320" y="230" font-size="20" text-anchor="middle" fill="${INK}">电压变成 2 倍，电流也变成 2 倍</text><text x="320" y="280" font-size="22" text-anchor="middle" class="tf" fill="#d63c45">电阻一定，电流与电压成正比</text></g>
<g data-k="3"><text x="320" y="56" font-size="20" text-anchor="middle" fill="${INK}">U = 3 V 不变</text>${board(120,80,400,['R / Ω　　5　　10　　20','I / A　 0.6　 0.3　 0.15'],{fs:22})}<text x="320" y="230" font-size="20" text-anchor="middle" fill="${INK}">电阻变成 2 倍，电流变成一半</text><text x="320" y="280" font-size="22" text-anchor="middle" class="tf" fill="#3b4fc4">电压一定，电流与电阻成反比</text></g></g>
<g data-k="4" data-x="6"><text x="320" y="150" font-size="80" text-anchor="middle" fill="${INK}" font-style="italic">I = <tspan fill="#3b4fc4">U</tspan> / <tspan fill="#d63c45">R</tspan></text><g data-k="5"><text x="320" y="230" font-size="24" text-anchor="middle" fill="${INK}">单位要配套：</text><text x="320" y="280" font-size="28" text-anchor="middle" fill="${INK}">A　=　V　÷　Ω</text><text x="320" y="326" font-size="18" text-anchor="middle" fill="#d63c45">mA、kΩ 要先换成 A、Ω</text></g></g>
<g data-k="6" data-x="8"><path d="M320 50 440 250H200Z" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M243 178H397M320 178V250" stroke="${INK}" stroke-width="4"/><text x="320" y="160" font-size="40" text-anchor="middle" font-weight="700" fill="#3b4fc4">U</text><text x="272" y="232" font-size="36" text-anchor="middle" font-weight="700" fill="#d9661c">I</text><text x="370" y="232" font-size="36" text-anchor="middle" font-weight="700" fill="#d63c45">R</text>
${board(470,90,150,['U = I R','I = U / R','R = U / I'],{fs:22})}<g data-k="7"><rect x="60" y="280" width="520" height="56" rx="14" fill="#fde8ea"/><text x="320" y="316" font-size="18" text-anchor="middle" fill="${INK}">R = U/I 只是算电阻的方法，电阻不随 U、I 改变</text></g></g>
<g data-k="8"><text x="140" y="44" font-size="22" text-anchor="middle" class="tf" fill="${INK}">伏安法测电阻</text><path class="wire" d="M100 176V90H540V290H100V204M240 90V40H400V90"/><path class="amp cur" d="M100 176V90H540V290H100V204"/>${batV(100,190)}${res(320,90,'')}${meter(320,40,'V','#e8f0ff')}${meter(540,190,'A')}
<rect x="250" y="276" width="140" height="28" fill="#efe7d4" stroke="${INK}" stroke-width="2"/><path d="M320 250v26" stroke="#c0392b" stroke-width="4"/><path d="M312 268l8 10 8-10z" fill="#c0392b"/><text x="320" y="244" font-size="15" text-anchor="middle" fill="#c0392b">滑动变阻器</text><text x="320" y="340" font-size="17" text-anchor="middle" fill="${INK}">改变电压、多测几次、求平均值</text></g>
</svg>`,steps:[
{say:'电流、电压、电阻是电学三兄弟。它们之间到底有什么关系？德国物理学家欧姆做了很多实验，找到了答案。'},
{say:'先让电阻保持 10 欧不变，电压从 1 伏加到 2 伏、3 伏，电流也从 0.1 安变成 0.2 安、0.3 安。结论：【电阻一定时，电流与电压成正比】。'},
{say:'再让电压保持 3 伏不变，电阻从 5 欧变成 10 欧、20 欧，电流从 0.6 安变成 0.3 安、0.15 安。结论：【电压一定时，电流与电阻成反比】。'},
{say:'把两句合起来，就是【欧姆定律】：导体中的电流，跟导体两端的电压成正比，跟导体的电阻成反比。公式：I 等于 U 除以 R。',cap:'欧姆定律'},
{say:'用公式时单位一定要配套：电压用伏，电阻用欧，算出来的电流才是安。如果题目给的是毫安或千欧，要先换算。'},
{say:'欧姆定律还能变形：U 等于 I 乘 R，R 等于 U 除以 I。用【公式三角】最好记：U 在上面，I 和 R 在下面。遮住谁就求谁：遮住 U，剩下 I 和 R 并排，相乘；遮住 I，剩下 U 比 R，相除。'},
{say:'特别注意：R 等于 U 除以 I，只是计算电阻的一种方法。电阻是导体本身的性质，电压变成零，电阻也不会变成零。不能说电阻和电压成正比！'},
{say:'利用 R 等于 U 除以 I，可以测电阻，这叫【伏安法】：电压表并联在电阻两端测电压，电流表串联测电流。滑动变阻器用来保护电路、改变电压，多测几组求平均值，减小误差。',cls:'pw'}]},
cards:[
{t:'欧姆定律',f:'I = U / R<small>I：安（A）　U：伏（V）　R：欧（Ω）</small>',b:'导体中的电流，跟导体两端的电压成<b>正比</b>，跟导体的电阻成<b>反比</b>。'},
{t:'两个变形公式',f:'U = IR　　R = U / I',b:'公式三角：U 在上，I、R 在下。遮住要求的那个，剩下的上下就除、并排就乘。',tip:'R = U/I 只是算电阻的方法，不能说“电阻与电压成正比、与电流成反比”。'},
{t:'计算题格式（必须写全）',b:'① <b>已知</b>：把题目里的量写出来，单位换成 A、V、Ω；<br>② <b>求</b>：要求的量；<br>③ <b>解</b>：写公式 → 代入数字带单位 → 算出结果；<br>④ <b>答</b>：一句话回答。'},
{t:'伏安法测电阻',b:'原理：<b>R = U / I</b>。电压表与待测电阻并联，电流表串联。<br>滑动变阻器的作用：<b>保护电路</b>；<b>改变</b>待测电阻两端的电压和电流，多次测量<b>求平均值</b>，减小误差。'}],
w:'ohm',
ex:[
{t:'题型一：已知 U、R，求 I',q:'一个电阻是 20 Ω 的电炉丝，接在 220 V 的电路中，通过它的电流是多大？',s:[['已知：U = 220 V，R = 20 Ω。求：I。','先把已知量和要求的量写清楚，单位都是标准单位。'],['解：由欧姆定律 I = U / R。','遮住 I，剩下 U 在上 R 在下。'],['I = 220 V ÷ 20 Ω = 11 A。','数字和单位一起代入。'],['答：通过电炉丝的电流是 11 A。','']],a:'11 A',m:'已知 → 求 → 公式 → 代入 → 答，五步一步不能少。'},
{t:'题型二：已知 I、R，求 U（含单位换算）',q:'通过一个 15 Ω 电阻的电流是 200 mA，它两端的电压是多少？',s:[['先换单位：200 mA = 0.2 A。','公式里的电流必须用安。'],['由 I = U / R 得 U = IR。','遮住 U，I 和 R 并排相乘。'],['U = 0.2 A × 15 Ω = 3 V。','']],a:'3 V',m:'看到 mA、kΩ，第一步先换算。'},
{t:'题型三：求电阻，再追问',q:'某导体两端电压 6 V 时，通过它的电流是 0.3 A。它的电阻是多少？如果它两端的电压变为 0，电阻又是多少？',s:[['R = U / I = 6 V ÷ 0.3 A = 20 Ω。',''],['电压变为 0 时，电流也是 0，但电阻是导体本身的性质。','材料、长度、粗细、温度都没变。'],['所以电阻仍然是 20 Ω。','这是最常见的陷阱。']],a:'20 Ω；仍然是 20 Ω。',m:'电阻不跟着电压电流变。'}],
traps:[['由 R = U/I 可知，电阻与电压成正比、与电流成反比。','电阻是导体本身的性质，R = U/I 只是计算方法。电压为 0 时电阻也不变。'],['I = U/R 里，电流用 mA 直接代入。','必须先换成 A：1 mA = 0.001 A。'],['计算题直接写一个数字作为答案。','要写“已知、求、解、答”，公式和单位都要写，否则会扣分。']],
qs:[
{t:'num',q:'一个定值电阻是 10 Ω，两端电压是 5 V，通过它的电流是多少 A？',a:'0.5',u:'A',e:'I = U/R = 5 ÷ 10 = 0.5 A。'},
{t:'num',q:'通过一个 20 Ω 电阻的电流是 0.2 A，它两端的电压是多少 V？',a:'4',u:'V',e:'U = IR = 0.2 × 20 = 4 V。'},
{t:'num',q:'某导体两端电压 12 V，通过的电流是 0.4 A，它的电阻是多少 Ω？',a:'30',u:'Ω',e:'R = U/I = 12 ÷ 0.4 = 30 Ω。'},
{t:'num',q:'上一题的导体，两端电压变为 0 时，它的电阻是多少 Ω？',a:'30',u:'Ω',h:'电阻会跟着电压变吗？',e:'电阻是导体本身的性质，和电压无关，仍是 30 Ω。'},
{t:'mc',q:'由 R = U/I 可知（　）',o:['导体电阻与电压成正比','导体电阻与电流成反比','电压为零时电阻为零','电阻是导体本身的性质，与电压、电流无关'],a:3},
{t:'num',q:'一个电阻两端电压 3 V 时电流 0.3 A；电压增大到 6 V 时，电流是多少 A？',a:'0.6',u:'A',h:'先求电阻，电阻不变。',e:'R = 3 ÷ 0.3 = 10 Ω；I = 6 ÷ 10 = 0.6 A。电阻不变，电压翻倍，电流也翻倍。'},
{t:'num',q:'通过灯泡的电流是 300 mA，灯丝电阻是 10 Ω，灯泡两端电压是多少 V？',a:'3',u:'V',h:'先把 mA 换成 A。',e:'300 mA = 0.3 A，U = 0.3 × 10 = 3 V。'},
{t:'mc',q:'伏安法测电阻的实验中，滑动变阻器的作用不包括（　）',o:['保护电路','改变待测电阻两端的电压','便于多次测量求平均值','改变待测电阻的阻值'],a:3,e:'待测电阻的阻值是它本身的性质，滑动变阻器改变不了它。'}]};

LS.calc={id:'wl-calc',t:'串联和并联电路的计算',sum:'串并联电阻规律、分压分流、动态电路分析（难点）',
goal:'记住串联、并联各四条规律，会一步一步算出电流、电压和电阻，会分析滑片移动后电表怎么变。',
say:'这一课是电学的难点，也是期末压轴题的来源。我们不靠背，靠“画图、标量、一步一步算”。',
v:{t:'串并联电路计算三步走',svg:`<svg viewBox="0 0 640 360">${bg}
<g data-x="3"><text x="320" y="46" font-size="24" text-anchor="middle" class="tf" fill="${INK}">串联</text>${res(200,110,'R1')}${res(300,110,'R2')}<path d="M120 110H178M222 110H278M322 110H400" stroke="${INK}" stroke-width="4"/><path d="M410 110h30m-10-8 10 8-10 8" stroke="#d63c45" stroke-width="3" fill="none"/><rect x="460" y="98" width="120" height="24" fill="#fff" stroke="${INK}" stroke-width="3"/><text x="520" y="88" font-size="16" text-anchor="middle" fill="${INK}">更长的电阻</text><text x="320" y="180" font-size="28" text-anchor="middle" fill="#d63c45">R = R1 + R2</text>
<g data-k="2">${board(100,206,440,['① 电流处处相等 I = I1 = I2','② 总电压 U = U1 + U2','③ 分压：U1 : U2 = R1 : R2（电阻大的分得多）'],{fs:18,lh:32})}</g></g>
<g data-k="3" data-x="5"><text x="320" y="46" font-size="24" text-anchor="middle" class="tf" fill="${INK}">并联</text><path d="M120 110H200M200 80V140M200 80H260M304 80H360M200 140H260M304 140H360M360 80V140M360 110H420" stroke="${INK}" stroke-width="4" fill="none"/>${res(282,80,'')}${res(282,140,'')}<text x="250" y="72" font-size="14" fill="${INK}">R1</text><text x="250" y="168" font-size="14" fill="${INK}">R2</text><path d="M430 110h30m-10-8 10 8-10 8" stroke="#3b4fc4" stroke-width="3" fill="none"/><rect x="480" y="94" width="90" height="32" fill="#fff" stroke="${INK}" stroke-width="3"/><text x="525" y="84" font-size="16" text-anchor="middle" fill="${INK}">更粗的电阻</text><text x="320" y="210" font-size="26" text-anchor="middle" fill="#3b4fc4">R = R1·R2 ÷ (R1 + R2)</text>
<g data-k="4">${board(100,232,440,['① 各支路电压相等 U = U1 = U2','② 干路电流 I = I1 + I2','③ 分流：I1 : I2 = R2 : R1（电阻小的分得多）'],{fs:18,lh:30})}</g></g>
<g data-k="5" data-x="7"><text x="320" y="56" font-size="26" text-anchor="middle" class="tf" fill="${INK}">解题三步走</text>${chip(140,130,'① 画：画出电路图','#fff3d0',INK,220)}${chip(320,200,'② 标：已知量、未知量标在图上','#e8f0ff',INK,330)}${chip(500,270,'③ 算：先求能求的量','#fde8ea',INK,240)}
<g data-k="6"><path class="wire" d="M60 330H600" opacity="0"/></g></g>
<g data-k="6" data-x="7"><text x="320" y="330" font-size="17" text-anchor="middle" fill="#d63c45">“先求能求的”：哪个量的两个条件都知道了，就先求它</text></g>
<g data-k="7" data-x="8"><text x="320" y="40" font-size="22" text-anchor="middle" class="tf" fill="${INK}">例：R1 = 10 Ω，R2 = 20 Ω 串联在 6 V 电源上</text><path class="wire" d="M80 176V110H560V250H80V204"/>${batV(80,190)}${res(240,110,'R1=10Ω')}${res(400,110,'R2=20Ω')}<text x="40" y="240" font-size="16" fill="${INK}">6 V</text>
${board(140,190,360,['R = 10 + 20 = '+red('30 Ω'),'I = U / R = 6 ÷ 30 = '+red('0.2 A'),'U1 = I R1 = 0.2 × 10 = '+red('2 V')+'，U2 = '+red('4 V')],{fs:17,lh:30})}</g>
<g data-k="8"><text x="320" y="52" font-size="24" text-anchor="middle" class="tf" fill="${INK}">动态电路：滑片移动后怎么变？</text>${chip(90,140,'R滑 ↑','#fde8ea',INK,110)}${chip(230,140,'R总 ↑','#fde8ea',INK,110)}${chip(370,140,'I ↓','#e8f0ff',INK,90)}${chip(510,140,'U定 = I R定 ↓','#e8f0ff',INK,170)}<path d="M146 140h24M286 140h34M416 140h14" stroke="${INK}" stroke-width="3"/>
<text x="320" y="230" font-size="20" text-anchor="middle" fill="${INK}">U滑 = U − U定 ↑</text><text x="320" y="290" font-size="19" text-anchor="middle" fill="#d63c45">顺序：先电阻 → 再电流 → 最后电压</text></g>
</svg>`,steps:[
{say:'两个电阻串联，就像把电阻丝接长了，总电阻变大：总电阻等于 R1 加 R2。'},
{say:'串联电路要记三条：电流处处相等；总电压等于各部分电压之和；电压按电阻分配，电阻大的分得电压多，U1 比 U2 等于 R1 比 R2。'},
{say:'两个电阻并联，相当于把导线变粗了，总电阻变小，比任何一个支路的电阻都小。两个电阻并联，总电阻等于两个电阻的积除以和。'},
{say:'并联电路也记三条：各支路电压相等；干路电流等于各支路电流之和；电流按电阻的反比分配，电阻小的分得电流多，I1 比 I2 等于 R2 比 R1。'},
{say:'做计算题不要慌，三步走：第一步画，画出电路图；第二步标，把已知量和要求的量都标在图上；第三步算，找到能求的量先求出来。'},
{say:'什么叫“能求的量”？比如同一个电阻的电压和电阻都知道了，它的电流就能求。哪个量的两个条件齐了，就先求它，一步一步往下推。'},
{say:'看一个例子：10 欧和 20 欧串联在 6 伏电源上。先求总电阻 30 欧；再求电流，6 除以 30 等于 0.2 安；最后求电压，U1 等于 2 伏，U2 等于 4 伏。检查一下，2 加 4 正好是 6 伏。',cls:'pw'},
{say:'最后是难点：动态电路。滑片移动，滑动变阻器电阻变大，总电阻变大，电流变小，定值电阻两端电压变小，滑动变阻器两端电压就变大。顺序记牢：先看电阻，再看电流，最后看电压。'}]},
cards:[
{t:'串联电路四规律',b:'<table class="ftable"><tr><td>电流</td><td><b>I = I1 = I2</b></td></tr><tr><td>电压</td><td><b>U = U1 + U2</b></td></tr><tr><td>电阻</td><td><b>R = R1 + R2</b></td></tr><tr><td>分压</td><td><b>U1 : U2 = R1 : R2</b></td></tr></table>',tip:'串联分压：电阻大的分得的电压大。'},
{t:'并联电路四规律',b:'<table class="ftable"><tr><td>电压</td><td><b>U = U1 = U2</b></td></tr><tr><td>电流</td><td><b>I = I1 + I2</b></td></tr><tr><td>电阻</td><td><b>1/R = 1/R1 + 1/R2</b>，两个时 R = R1R2/(R1+R2)</td></tr><tr><td>分流</td><td><b>I1 : I2 = R2 : R1</b></td></tr></table>',tip:'并联总电阻比任何一个支路电阻都小。两个相同电阻 R 并联，总电阻是 R/2。'},
{t:'计算三步走',b:'① <b>画</b>：画电路图，看清串联还是并联；<br>② <b>标</b>：已知量和未知量标在图上；<br>③ <b>算</b>：同一个电阻的 I、U、R 知道两个就能求第三个；先求能求的。'},
{t:'动态电路分析',b:'滑片移动 → <b>R滑</b>怎么变 → <b>R总</b>怎么变 → <b>I</b>怎么变 → 定值电阻电压 <b>U定 = I R定</b> 怎么变 → 变阻器电压 <b>U滑 = U − U定</b> 怎么变。',tip:'先电阻，再电流，后电压。'}],
w:'circuit',
ex:[
{t:'题型一：串联电路全求',q:'R1 = 10 Ω 与 R2 = 20 Ω 串联在 6 V 的电源上。求电路中的电流、R1 和 R2 两端的电压。',s:[['画图、标量：串联，U = 6 V，R1 = 10 Ω，R2 = 20 Ω。',''],['先求总电阻：R = R1 + R2 = 10 Ω + 20 Ω = 30 Ω。','总电压和总电阻都知道了，就能求电流。'],['I = U / R = 6 V ÷ 30 Ω = 0.2 A。','串联电流处处相等，I1 = I2 = 0.2 A。'],['U1 = I R1 = 0.2 A × 10 Ω = 2 V；U2 = I R2 = 0.2 A × 20 Ω = 4 V。','检查：2 V + 4 V = 6 V，对了。']],a:'I = 0.2 A，U1 = 2 V，U2 = 4 V。',m:'串联：先总电阻，再电流，再分电压。'},
{t:'题型二：并联电路全求',q:'R1 = 10 Ω 与 R2 = 15 Ω 并联在 6 V 的电源上。求通过各电阻的电流、干路电流和总电阻。',s:[['并联：每条支路两端电压都是 6 V。','这是并联题的突破口。'],['I1 = U / R1 = 6 V ÷ 10 Ω = 0.6 A；I2 = U / R2 = 6 V ÷ 15 Ω = 0.4 A。',''],['干路电流 I = I1 + I2 = 0.6 A + 0.4 A = 1 A。',''],['总电阻 R = U / I = 6 V ÷ 1 A = 6 Ω。','也可以用 R1R2/(R1+R2) = 150 ÷ 25 = 6 Ω 检查。6 Ω 比 10 Ω、15 Ω 都小，对了。']],a:'I1 = 0.6 A，I2 = 0.4 A，I = 1 A，R = 6 Ω。',m:'并联：电压都一样，先求各支路电流。'},
{t:'题型三：动态电路',q:'定值电阻 R 与滑动变阻器串联，电压表测 R 两端电压，电源电压不变。滑片移动使变阻器接入电阻变大，电流表和电压表的示数怎么变？',s:[['先看电阻：变阻器电阻变大，总电阻变大。',''],['再看电流：电源电压不变，总电阻变大，I = U / R总，电流变小。','电流表示数变小。'],['最后看电压：R 是定值电阻，U_R = I R，电流变小，U_R 变小。','电压表示数变小。'],['补充：变阻器两端电压 = 总电压 − U_R，变大。','']],a:'电流表示数变小，电压表示数变小。',m:'先电阻 → 再电流 → 后电压。'},
{t:'题型四：比例题',q:'R1 : R2 = 2 : 3。把它们串联时，U1 : U2 = ?　把它们并联时，I1 : I2 = ?',s:[['串联分压：U1 : U2 = R1 : R2 = 2 : 3。','串联电流相等，电压和电阻成正比。'],['并联分流：I1 : I2 = R2 : R1 = 3 : 2。','并联电压相等，电流和电阻成反比，要倒过来。']],a:'2 : 3；3 : 2。',m:'串联正比分电压，并联反比分电流。'}],
traps:[['并联电路总电阻等于各电阻之和。','并联总电阻比任何一个支路电阻都小；两个电阻并联 R = R1R2/(R1+R2)。'],['串联时电阻大的分到的电流多。','串联电流处处相等，电阻大的分到的是电压多。'],['动态电路一看滑片就直接说“电压变大”。','按顺序推：先电阻，再电流，最后电压，一步都不要跳。']],
qs:[
{t:'num',q:'R1 = 5 Ω 与 R2 = 15 Ω 串联，总电阻是多少 Ω？',a:'20',u:'Ω',e:'R = R1 + R2 = 5 + 15 = 20 Ω。'},
{t:'num',q:'把上一题的两个电阻串联在 4 V 的电源上，电路中的电流是多少 A？',a:'0.2',u:'A',e:'I = U/R = 4 ÷ 20 = 0.2 A。'},
{t:'num',q:'R1 = 10 Ω 与 R2 = 10 Ω 并联，总电阻是多少 Ω？',a:'5',u:'Ω',h:'两个相同电阻并联，总电阻是一个的一半。',e:'R = 10 × 10 ÷ (10 + 10) = 5 Ω。'},
{t:'num',q:'R1 = 6 Ω 与 R2 = 3 Ω 并联，总电阻是多少 Ω？',a:'2',u:'Ω',e:'R = 6 × 3 ÷ (6 + 3) = 18 ÷ 9 = 2 Ω。'},
{t:'mc',q:'R1 = 10 Ω、R2 = 20 Ω 串联，它们两端的电压之比 U1 : U2 是（　）',o:['1 : 2','2 : 1','1 : 1','1 : 3'],a:0,e:'串联分压，电压之比等于电阻之比：10 : 20 = 1 : 2。'},
{t:'mc',q:'R1 = 10 Ω、R2 = 20 Ω 并联，通过它们的电流之比 I1 : I2 是（　）',o:['1 : 2','2 : 1','1 : 1','1 : 3'],a:1,e:'并联分流，电流之比等于电阻的反比：20 : 10 = 2 : 1。'},
{t:'num',q:'R1 = 4 Ω 和 R2 = 6 Ω 串联，测得 R1 两端电压是 2 V，电源电压是多少 V？',a:'5',u:'V',h:'先用 R1 求出电流。',e:'I = U1/R1 = 2 ÷ 4 = 0.5 A；U2 = 0.5 × 6 = 3 V；U = 2 + 3 = 5 V。'},
{t:'mc',q:'定值电阻和滑动变阻器串联，滑片移动使变阻器接入电阻变大，电路中的电流（　）',o:['变大','变小','不变','无法判断'],a:1,e:'变阻器电阻变大 → 总电阻变大 → 电流变小。'},
{t:'mc',q:'几个电阻并联后的总电阻（　）',o:['比最大的电阻还大','比最小的电阻还小','介于最大和最小之间','等于各电阻之和'],a:1}]};

/* =========================================================
   第1章 对环境的察觉（声和光）
   ========================================================= */
const sine=(x0,y0,w,amp,cyc)=>{let d='';for(let i=0;i<=w;i+=2){d+=(i?'L':'M')+(x0+i)+' '+(y0-amp*Math.sin(i/w*cyc*2*Math.PI)).toFixed(1);}return d;};
LS.sound={id:'wl-sound',t:'声音的产生、传播和特性',sum:'振动发声、介质传声、声速与回声、音调响度音色、噪声控制',
goal:'说出声音怎么产生、怎么传播，分清音调、响度、音色，会用回声算距离。',
say:'这一课在生活里处处能用上。下面的“声音实验室”可以真的发出声音，记得把手机音量打开。',
v:{t:'声音从哪里来，到哪里去',svg:`<svg viewBox="0 0 640 360">${bg}
<g data-x="2"><rect x="150" y="70" width="14" height="150" fill="#9aa7ab"/><rect x="190" y="70" width="14" height="150" fill="#9aa7ab"/><path d="M157 220q20 40 20 70h0q0-30 20-70" fill="#9aa7ab"/><rect x="170" y="280" width="14" height="50" fill="#6d7b80"/><g class="blink"><path d="M136 90q-10 50 0 100M218 90q10 50 0 100" stroke="#d9661c" stroke-width="3" fill="none"/></g>
<line x1="210" y1="80" x2="300" y2="40" stroke="#999" stroke-width="2"/><g class="bob"><circle cx="300" cy="62" r="18" fill="#fff" stroke="${INK}" stroke-width="2"/></g><text x="420" y="130" font-size="20" text-anchor="middle" fill="${INK}">音叉振动</text><text x="420" y="166" font-size="20" text-anchor="middle" fill="${INK}">把乒乓球弹开</text><text x="420" y="230" font-size="22" text-anchor="middle" class="tf" fill="#d63c45">声音由物体振动产生</text></g>
<g data-k="2" data-x="3"><path d="M200 300V140q0-80 120-80t120 80V300z" fill="#e6f3fa" stroke="${INK}" stroke-width="3"/><rect x="180" y="300" width="280" height="20" fill="#6d7b80"/><circle cx="320" cy="200" r="26" fill="#ffc845" stroke="${INK}" stroke-width="3"/><path d="M460 310h80v-60" stroke="${INK}" stroke-width="6" fill="none"/><text x="548" y="240" font-size="16" fill="${INK}">抽气机</text>
<g data-x="3"><path d="M360 170q14 30 0 60M376 160q22 40 0 80M220 170q-14 30 0 60" stroke="#d9661c" stroke-width="3" fill="none" class="blink"/></g><text x="320" y="350" font-size="19" text-anchor="middle" fill="${INK}">空气越抽越少，铃声越来越小 → 真空不能传声</text></g>
<g data-k="3" data-x="4"><text x="320" y="56" font-size="24" text-anchor="middle" class="tf" fill="${INK}">声音在不同介质中的速度</text><rect x="120" y="100" width="340" height="40" fill="#9aa7ab"/><rect x="120" y="170" width="100" height="40" fill="#7fc4ea"/><rect x="120" y="240" width="32" height="40" fill="#e8d7f5"/><text x="110" y="128" font-size="18" text-anchor="end" fill="${INK}">钢铁</text><text x="110" y="198" font-size="18" text-anchor="end" fill="${INK}">水</text><text x="110" y="268" font-size="18" text-anchor="end" fill="${INK}">空气</text><text x="470" y="128" font-size="17" fill="${INK}">约 5200 m/s</text><text x="230" y="198" font-size="17" fill="${INK}">约 1500 m/s</text><text x="164" y="268" font-size="17" fill="#d63c45" font-weight="700">340 m/s（15 ℃）</text><text x="320" y="330" font-size="19" text-anchor="middle" fill="${INK}">一般：固体 ＞ 液体 ＞ 气体</text></g>
<g data-k="4" data-x="5"><rect x="0" y="120" width="640" height="240" fill="#7fc4ea" opacity=".6"/><path d="M0 330q160-20 320 0t320 0V360H0z" fill="#b08a5a"/><path d="M230 120h120l-20 26h-80z" fill="#c0563a"/><rect x="270" y="96" width="30" height="24" fill="#fff"/><path d="M290 150V320" stroke="#d63c45" stroke-width="3" stroke-dasharray="8 6"/><path d="M300 320V150" stroke="#3b4fc4" stroke-width="3" stroke-dasharray="8 6"/><path d="M284 300l6 18 6-18M294 170l6-18 6 18" stroke="${INK}" stroke-width="2" fill="none"/><text x="380" y="210" font-size="20" fill="${INK}">发出 → 碰到海底 → 反射回来</text><text x="380" y="250" font-size="24" fill="#d63c45">s = v t ÷ 2</text><text x="380" y="284" font-size="16" fill="${INK}">声音走了一个来回，要除以 2</text></g>
<g data-k="5" data-x="9"><text x="320" y="44" font-size="24" text-anchor="middle" class="tf" fill="${INK}">声音的三个特性</text><g data-x="6">${chip(150,170,'音调：高低','#fff3d0')}${chip(320,170,'响度：大小','#e8f0ff')}${chip(490,170,'音色：品质','#fde2e2')}<text x="320" y="250" font-size="19" text-anchor="middle" fill="${INK}">三个特性，分别由三样东西决定</text></g>
<g data-k="6" data-x="7"><path class="wave" d="${sine(60,130,240,30,2)}"/><path class="wave" d="${sine(340,130,240,30,7)}" stroke="#3b4fc4"/><text x="180" y="200" font-size="18" text-anchor="middle" fill="${INK}">振动慢，频率低 → 音调低</text><text x="460" y="200" font-size="18" text-anchor="middle" fill="${INK}">振动快，频率高 → 音调高</text><text x="320" y="270" font-size="24" text-anchor="middle" class="tf" fill="#d63c45">音调由频率决定</text></g>
<g data-k="7" data-x="8"><path class="wave" d="${sine(60,140,240,14,3)}"/><path class="wave" d="${sine(340,140,240,50,3)}" stroke="#3b4fc4"/><text x="180" y="230" font-size="18" text-anchor="middle" fill="${INK}">振幅小 → 响度小</text><text x="460" y="230" font-size="18" text-anchor="middle" fill="${INK}">振幅大 → 响度大</text><text x="320" y="290" font-size="22" text-anchor="middle" class="tf" fill="#d63c45">响度由振幅决定，还和距离远近有关</text></g>
<g data-k="8"><path class="wave" d="${sine(40,140,170,30,3)}"/><path d="M240 140${Array.from({length:6},(_,i)=>`L${240+i*28} 110L${254+i*28} 170`).join('')}L410 140" class="wave" stroke="#3b4fc4"/><path d="M440 140${Array.from({length:6},(_,i)=>`V110H${454+i*28}V170H${468+i*28}`).join('')}V140" class="wave" stroke="#13895a"/><text x="320" y="240" font-size="18" text-anchor="middle" fill="${INK}">三种乐器：音调、响度一样，波形不一样</text><text x="320" y="292" font-size="22" text-anchor="middle" class="tf" fill="#d63c45">音色由发声体的材料、结构决定</text></g></g>
<g data-k="9"><text x="320" y="50" font-size="24" text-anchor="middle" class="tf" fill="${INK}">人耳能听到 20 Hz ～ 20000 Hz</text><rect x="60" y="90" width="120" height="50" rx="10" fill="#e8f0ff"/><rect x="200" y="90" width="240" height="50" rx="10" fill="#fff3d0"/><rect x="460" y="90" width="120" height="50" rx="10" fill="#fde8ea"/><text x="120" y="122" font-size="17" text-anchor="middle" fill="${INK}">次声波</text><text x="320" y="122" font-size="17" text-anchor="middle" fill="${INK}">人耳能听见的声音</text><text x="520" y="122" font-size="17" text-anchor="middle" fill="${INK}">超声波</text>
${board(100,170,440,['减弱噪声的三条路：','① 在声源处（禁止鸣笛）','② 在传播过程中（隔音墙、植树）','③ 在人耳处（戴耳塞）'],{fs:18,lh:32})}</g>
</svg>`,steps:[
{say:'用手摸着喉咙说话，能感到它在振动。敲响的音叉碰一下乒乓球，乒乓球会被弹开。这说明：声音是由物体【振动】产生的，振动停止，发声也停止。'},
{say:'把正在响的闹钟放进玻璃罩，用抽气机抽气，铃声越来越小。声音的传播需要【介质】，固体、液体、气体都能传声，【真空不能传声】。宇航员在太空要靠无线电对话。'},
{say:'声音在不同介质里跑得一样快吗？不一样。一般在固体中最快，液体其次，气体最慢。15 摄氏度时，声音在空气中的速度是【340 米每秒】，一定要记住。'},
{say:'声音碰到障碍物会被反射回来，这就是【回声】。用回声可以测距离，比如测海深：距离等于声速乘时间再除以 2，因为声音走了一个来回。'},
{say:'接下来是重点：声音有三个特性，叫【音调】、【响度】和【音色】。很多同学会把它们搞混，我们一个一个看。'},
{say:'第一个，音调，就是声音的高低。它由【频率】决定：物体振动得越快，频率越高，音调越高。频率的单位是赫兹，符号 Hz。女高音、男低音说的都是音调。'},
{say:'第二个，响度，就是声音的大小。它由【振幅】决定：振动的幅度越大，响度越大。离发声体越远，听到的响度越小。“大声喧哗”“轻声细语”说的都是响度。'},
{say:'第三个，音色。钢琴和小提琴弹同一个音，我们也能分出来，靠的就是【音色】。音色由发声体的材料和结构决定。“闻其声知其人”就是靠音色。'},
{say:'人耳能听到的频率范围是 20 赫兹到 20000 赫兹。高于 20000 赫兹的叫【超声波】，蝙蝠和 B 超用它；低于 20 赫兹的叫【次声波】，地震时会产生。减弱噪声有三条路：在声源处、在传播过程中、在人耳处。'}]},
cards:[
{t:'声音的产生和传播',b:'声音是由物体<b>振动</b>产生的。<br>声音的传播需要<b>介质</b>，固体、液体、气体都能传声，<b>真空不能传声</b>。'},
{t:'声速和回声',f:'v空气 = 340 m/s（15 ℃）<br>s = v t ÷ 2',b:'一般：v固 ＞ v液 ＞ v气。回声测距时，声音走了一个来回，所以路程要除以 2。'},
{t:'声音的三个特性',b:'<table class="ftable"><tr><th>特性</th><th>由什么决定</th><th>生活中的说法</th></tr><tr><td>音调（高低）</td><td><b>频率</b></td><td>女高音、尖细、低沉</td></tr><tr><td>响度（大小）</td><td><b>振幅</b>、距离</td><td>大声、轻声、震耳欲聋</td></tr><tr><td>音色（品质）</td><td><b>材料和结构</b></td><td>闻其声知其人</td></tr></table>',tip:'“高声喧哗”的高是响度，不是音调！'},
{t:'超声波和次声波',b:'人耳听觉范围：<b>20 Hz ~ 20000 Hz</b>。<br>高于 20000 Hz：<b>超声波</b>（蝙蝠、B 超、声呐）。<br>低于 20 Hz：<b>次声波</b>（地震、台风）。'},
{t:'减弱噪声的三条路',b:'① 在<b>声源处</b>：禁止鸣笛、安消声器；<br>② 在<b>传播过程中</b>：隔音墙、植树；<br>③ 在<b>人耳处</b>：戴耳塞、耳罩。'}],
w:'sound',
ex:[
{t:'题型一：回声测距',q:'科考船向海底发出超声波，经过 4 s 收到回声。已知海水中声速是 1500 m/s，海水有多深？',s:[['声音从船到海底，再从海底回到船，走了一个来回。','这是回声题最关键的一步。'],['来回总路程 s总 = v t = 1500 m/s × 4 s = 6000 m。',''],['海深 h = s总 ÷ 2 = 6000 m ÷ 2 = 3000 m。','']],a:'3000 m',m:'回声测距：s = v t ÷ 2。'},
{t:'题型二：分清三个特性',q:'说出下面的“高”“低”“大”分别指声音的哪个特性：① 引吭高歌；② 女高音歌唱家；③ 请不要大声喧哗。',s:[['“引吭高歌”是放开喉咙大声唱。','声音大 → 响度。'],['“女高音”说的是声音尖、高。','声音高低 → 音调。'],['“大声喧哗”是声音大。','响度。']],a:'① 响度；② 音调；③ 响度。',m:'问自己：说的是“大小”还是“高低”？大小是响度，高低是音调。'},
{t:'题型三：在空气中的回声',q:'对着远处的高墙大喊一声，0.6 s 后听到回声。人离高墙多远？（声速 340 m/s）',s:[['声音来回走了 0.6 s。',''],['s = v t ÷ 2 = 340 m/s × 0.6 s ÷ 2 = 102 m。','']],a:'102 m',m:''}],
traps:[['“高声喧哗”的“高”说的是音调。','“高声”是声音大，指响度。音调说的是声音尖细还是低沉。'],['回声测距直接用 s = v t。','声音走了一个来回，要除以 2。'],['只要物体振动，我们就一定能听到声音。','还需要介质传播，而且频率要在 20~20000 Hz 之间，响度也要够大。']],
qs:[
{t:'mc',q:'下列关于声音的说法正确的是（　）',o:['声音可以在真空中传播','一切发声的物体都在振动','声音在空气中传播最快','只要物体振动，我们就一定能听到声音'],a:1},
{t:'mc',q:'“闻其声而知其人”，主要是根据声音的（　）',o:['音调','响度','音色','频率'],a:2},
{t:'mc',q:'“请勿大声喧哗”中的“大声”是指声音的（　）',o:['音调','响度','音色','频率'],a:1},
{t:'mc',q:'男低音歌唱家中的“低”指的是（　）',o:['音调低','响度小','音色差','振幅小'],a:0},
{t:'num',q:'15 ℃ 时，声音在空气中的传播速度是多少 m/s？',a:'340',u:'m/s'},
{t:'num',q:'对着一座大山喊话，2 s 后听到回声，人离大山多少米？（声速 340 m/s）',a:'340',u:'m',h:'声音走了一个来回。',e:'s = 340 × 2 ÷ 2 = 340 m。'},
{t:'mc',q:'在教室周围植树来减弱噪声，属于（　）',o:['在声源处减弱','在传播过程中减弱','在人耳处减弱','以上都不是'],a:1},
{t:'mc',q:'蝙蝠在夜间飞行时，利用什么来确定目标的位置？（　）',o:['次声波','超声波','可见光','红外线'],a:1},
{t:'mc',q:'敲鼓时用力越大，鼓面振幅越大，声音的（　）越大',o:['音调','响度','音色','频率'],a:1}]};

LS.reflect={id:'wl-reflect',t:'光的反射与平面镜成像',sum:'光的直线传播、反射定律、镜面反射和漫反射、平面镜成像特点',
goal:'会画反射光路，会算入射角和反射角，说出平面镜成像的四个特点。',
say:'这一课的易错点只有一个：入射角是和法线的夹角，不是和镜面的夹角。做题时先画法线！',
v:{t:'光的反射',svg:`<svg viewBox="0 0 640 360">${bg}
<g data-x="3"><circle cx="110" cy="110" r="30" fill="#ffd23f"/><g stroke="#ffd23f" stroke-width="4"><path d="M110 60v-16M60 110H44M75 75 64 64M145 75l11-11"/></g><path d="M130 100 560 60M130 120 560 250" stroke="#ffe27a" stroke-width="2" stroke-dasharray="6 6"/><circle cx="300" cy="150" r="34" fill="#3b4fc4"/><path d="M560 60V250" stroke="${INK}" stroke-width="4"/><path d="M500 108 560 103V214L500 200z" fill="#3b2a52" opacity=".6"/><text x="500" y="290" font-size="18" text-anchor="middle" fill="${INK}">影子：光被挡住了</text><text x="320" y="330" font-size="20" text-anchor="middle" fill="#d63c45">光在同种均匀介质中沿直线传播</text>
<g data-k="2"><rect x="150" y="20" width="340" height="40" rx="12" fill="#fff"/><text x="320" y="48" font-size="20" text-anchor="middle" fill="${INK}">真空中光速 c = 3 × 10⁸ m/s</text></g></g>
<g data-k="3" data-x="7"><line x1="90" y1="280" x2="550" y2="280" stroke="#6d7b80" stroke-width="6"/>${Array.from({length:38},(_,i)=>`<line x1="${96+i*12}" y1="284" x2="${88+i*12}" y2="296" stroke="#6d7b80" stroke-width="1.5"/>`).join('')}<text x="560" y="276" font-size="16" fill="${INK}">镜面</text>
<path class="nrm" d="M320 280V60"/><text x="326" y="58" font-size="16" fill="#3b4fc4">法线（垂直镜面）</text>
<path class="ray" d="M180 110 320 280" data-a="draw" pathLength="1"/><text x="160" y="100" font-size="16" fill="#e8457a">入射光线</text>
<path class="ray2" d="M320 280 460 110" data-k="4" data-a="draw" pathLength="1"/><text x="470" y="100" font-size="16" fill="#d9661c" data-k="4">反射光线</text>
<g data-k="4"><path d="M320 220A60 60 0 0 0 282 234" fill="none" stroke="#e8457a" stroke-width="3"/><path d="M320 220A60 60 0 0 1 358 234" fill="none" stroke="#d9661c" stroke-width="3"/><text x="296" y="212" font-size="18" fill="#e8457a">i</text><text x="334" y="212" font-size="18" fill="#d9661c">r</text></g>
<g data-k="5"><rect x="400" y="160" width="200" height="40" rx="12" fill="#fff3d0"/><text x="500" y="188" font-size="22" text-anchor="middle" fill="#d63c45">∠r = ∠i</text></g>
<g data-k="6"><path d="M460 110 320 280 180 110" stroke="#13895a" stroke-width="2" fill="none" stroke-dasharray="4 6"/><text x="320" y="330" font-size="18" text-anchor="middle" fill="#13895a">光路可逆：沿反射光线射回去，会沿入射光线射出</text></g></g>
<g data-k="7" data-x="8"><text x="170" y="60" font-size="22" text-anchor="middle" class="tf" fill="${INK}">镜面反射</text><path d="M60 250H280" stroke="#6d7b80" stroke-width="6"/>${[0,1,2].map(i=>`<path class="ray" d="M${70+i*30} ${110} ${130+i*30} 250 ${190+i*30} 110"/>`).join('')}<text x="170" y="300" font-size="17" text-anchor="middle" fill="${INK}">表面光滑：平行光反射后仍平行</text>
<text x="470" y="60" font-size="22" text-anchor="middle" class="tf" fill="${INK}">漫反射</text><path d="M360 250l20-8 20 10 20-12 20 12 20-8 20 10 20-6 20 8 20-6" stroke="#6d7b80" stroke-width="5" fill="none"/>${[[400,110,390,250,350,140],[430,110,430,248,470,120],[460,110,470,246,540,150]].map(a=>`<path class="ray" d="M${a[0]} ${a[1]} ${a[2]} ${a[3]} ${a[4]} ${a[5]}"/>`).join('')}<text x="470" y="300" font-size="17" text-anchor="middle" fill="${INK}">表面粗糙：反射光射向四面八方</text><text x="320" y="342" font-size="18" text-anchor="middle" fill="#d63c45">两种反射都遵守反射定律</text></g>
<g data-k="8"><rect x="316" y="50" width="8" height="250" fill="#8fb7c9"/><g><rect x="182" y="200" width="20" height="90" fill="#e8457a"/><path d="M192 172q-12 16 0 28q12-12 0-28z" fill="#ffb020"/></g><g opacity=".5"><rect x="438" y="200" width="20" height="90" fill="none" stroke="#e8457a" stroke-width="2" stroke-dasharray="4 3"/><path d="M448 172q-12 16 0 28q12-12 0-28z" fill="none" stroke="#ffb020" stroke-width="2"/></g><path d="M192 316H448" stroke="#3b4fc4" stroke-dasharray="6 5" stroke-width="2"/><text x="256" y="338" font-size="16" text-anchor="middle" fill="#3b4fc4">u</text><text x="384" y="338" font-size="16" text-anchor="middle" fill="#3b4fc4">v = u</text><text x="192" y="160" font-size="16" text-anchor="middle" fill="${INK}">蜡烛</text><text x="448" y="160" font-size="16" text-anchor="middle" fill="#e8457a">虚像</text>
${board(40,40,240,['正立　等大','虚像　对称'],{fs:22,c:1})}</g>
</svg>`,steps:[
{say:'先复习一句：光在【同种均匀介质】中沿直线传播。影子、日食、小孔成像，都是因为光沿直线传播。',cap:'光沿直线传播'},
{say:'光在真空中跑得最快，大约每秒 30 万千米，也就是 3 乘 10 的 8 次方米每秒。'},
{say:'光照到镜子上会被反射回来。先认识三个名字：照过去的叫入射光线；过入射点、【垂直于镜面】的虚线叫【法线】。'},
{say:'反射回来的叫反射光线。入射光线和【法线】的夹角叫入射角 i，反射光线和法线的夹角叫反射角 r。注意：是和法线的夹角，不是和镜面的夹角！'},
{say:'光的反射定律：反射光线、入射光线和法线在同一平面内；反射光线和入射光线分居法线两侧；【反射角等于入射角】。口诀：三线共面，两线分居，两角相等。'},
{say:'在反射现象中，【光路是可逆的】：如果光逆着原来的反射光线射过去，就会逆着原来的入射光线射出去。'},
{say:'表面光滑的镜子发生【镜面反射】，平行光反射后还是平行的，黑板“反光”就是这个原因。表面粗糙的书本发生【漫反射】，所以我们从各个方向都能看到它。两种反射都遵守反射定律。'},
{say:'最后是平面镜成像：像和物【大小相等】；像和物到镜面的【距离相等】；像和物的连线和镜面垂直；成的是【正立的虚像】。一句话：像和物关于镜面对称。'}]},
cards:[
{t:'光的直线传播',f:'c = 3 × 10⁸ m/s',b:'光在<b>同种均匀介质</b>中沿直线传播。例子：影子、日食月食、小孔成像（倒立的实像）。'},
{t:'光的反射定律',b:'三线共面；两线分居法线两侧；<b>反射角等于入射角</b>。光路可逆。',tip:'入射角是入射光线与<b>法线</b>的夹角。入射光线与镜面夹角是 30°，入射角就是 60°。'},
{t:'镜面反射和漫反射',b:'<b>镜面反射</b>：光滑表面，平行光反射后仍平行（黑板反光）。<br><b>漫反射</b>：粗糙表面，反射光射向各个方向（从各个方向看到书）。<br>两者<b>都遵守</b>反射定律。'},
{t:'平面镜成像',b:'① 像与物<b>大小相等</b>；② 像与物到镜面<b>距离相等</b>；③ 像与物的连线与镜面<b>垂直</b>；④ 成<b>正立的虚像</b>。',tip:'人走近镜子，像的大小不变，只是看起来大了。实验用玻璃板代替镜子，是为了确定像的位置。'}],
w:'mirror',
ex:[
{t:'题型一：算反射角',q:'入射光线与镜面的夹角是 30°。入射角、反射角各是多少？反射光线与入射光线的夹角是多少？',s:[['先画法线：法线和镜面垂直，夹角 90°。','所有角度都从法线量起。'],['入射角 = 90° − 30° = 60°。','题目给的是和镜面的夹角，要转换。'],['反射角 = 入射角 = 60°。',''],['反射光线与入射光线的夹角 = 60° + 60° = 120°。','']],a:'入射角 60°，反射角 60°，夹角 120°。',m:'先画法线，再找角。'},
{t:'题型二：平面镜成像距离',q:'小明站在平面镜前 2 m 处，他的像离他多远？他向镜子走近 0.5 m 后，像离他多远？像的大小怎么变？',s:[['像到镜面的距离等于小明到镜面的距离：2 m。','像距 = 物距。'],['像离小明 = 2 m + 2 m = 4 m。','问的是“像离他”，要把两段加起来。'],['走近 0.5 m 后，物距 1.5 m，像距也是 1.5 m，像离他 3 m。',''],['像和人始终一样大，大小不变。','']],a:'4 m；3 m；大小不变。',m:'像距等于物距，像离人是两倍。'}],
traps:[['入射角是入射光线和镜面的夹角。','入射角是入射光线和法线的夹角，要用 90° 减去和镜面的夹角。'],['人走近平面镜，像变大。','平面镜的像始终和物体等大，只是视角变大，看起来大了。'],['漫反射不遵守光的反射定律。','镜面反射和漫反射都遵守反射定律。']],
qs:[
{t:'mc',q:'下列现象中，由光的直线传播形成的是（　）',o:['水中倒影','小孔成像','雨后彩虹','海市蜃楼'],a:1,e:'水中倒影是反射；彩虹、海市蜃楼和折射有关；小孔成像是光沿直线传播。'},
{t:'num',q:'入射光线与平面镜的夹角是 40°，反射角是多少度？',a:'50',u:'°',h:'先算入射角：90° 减去和镜面的夹角。',e:'入射角 = 90° − 40° = 50°，反射角 = 50°。'},
{t:'num',q:'入射光线与反射光线的夹角是 100°，入射角是多少度？',a:'50',u:'°',e:'两角相等，100° ÷ 2 = 50°。'},
{t:'num',q:'光垂直射到平面镜上，反射角是多少度？',a:'0',u:'°',e:'垂直入射时，入射光线与法线重合，入射角和反射角都是 0°。'},
{t:'mc',q:'平面镜所成的像是（　）',o:['正立、等大的实像','正立、等大的虚像','倒立、等大的虚像','正立、缩小的虚像'],a:1},
{t:'num',q:'小红站在穿衣镜前 1.5 m 处，她的像离她多少 m？',a:'3',u:'m',e:'像距 = 物距 = 1.5 m，像离她 1.5 + 1.5 = 3 m。'},
{t:'mc',q:'小红向镜子走近时，她在镜中的像（　）',o:['变大','变小','大小不变','先变大后变小'],a:2},
{t:'mc',q:'我们能从不同方向看到本身不发光的书本，是因为光在书本表面发生了（　）',o:['镜面反射','漫反射','折射','直线传播'],a:1},
{t:'tf',q:'漫反射不遵守光的反射定律。',a:false,e:'镜面反射和漫反射都遵守光的反射定律。'}]};

LS.refract={id:'wl-refract',t:'光的折射',sum:'折射规律、折射现象（筷子折断、池水变浅、叉鱼）',
goal:'记住光从空气射入水中、从水中射入空气时怎么偏折，会解释生活中的折射现象。',
say:'折射只要记一句：哪边是空气，哪边的角就大。',
v:{t:'光为什么会“拐弯”',svg:`<svg viewBox="0 0 640 360">${bg}
<g data-x="2"><path d="M220 120H420L400 330H240Z" fill="#e6f3fa" stroke="${INK}" stroke-width="3"/><rect x="226" y="190" width="188" height="136" fill="#7fc4ea" opacity=".6"/><path d="M270 60 330 190" stroke="#c0563a" stroke-width="10" stroke-linecap="round"/><path d="M330 190 352 300" stroke="#c0563a" stroke-width="10" stroke-linecap="round" opacity=".8"/><path d="M330 190 390 300" stroke="#c0563a" stroke-width="6" stroke-linecap="round" stroke-dasharray="6 6" opacity=".35"/><text x="500" y="160" font-size="19" text-anchor="middle" fill="${INK}">筷子好像</text><text x="500" y="190" font-size="19" text-anchor="middle" fill="${INK}">在水面“折断”了</text></g>
<g data-k="2" data-x="5"><rect x="0" y="180" width="640" height="180" fill="#cfe6f5"/><text x="20" y="40" font-size="18" fill="${INK}">空气</text><text x="20" y="344" font-size="18" fill="#2b5d7a">水</text><path class="nrm" d="M320 30V340"/>
<g data-x="3"><path class="ray" d="M200 60 320 180"/><path class="ray2" d="M320 180 390 330" data-a="draw" pathLength="1"/><text x="200" y="52" font-size="16" fill="#e8457a">入射光线</text><text x="400" y="330" font-size="16" fill="#d9661c">折射光线</text><text x="380" y="230" font-size="18" fill="${INK}">靠近法线</text><text x="320" y="120" font-size="22" text-anchor="middle" fill="#d63c45" dx="140">折射角 ＜ 入射角</text></g>
<g data-k="3" data-x="4"><path class="ray" d="M250 330 320 180"/><path class="ray2" d="M320 180 440 60" data-a="draw" pathLength="1"/><text x="230" y="344" font-size="16" fill="#e8457a" dx="-30">入射光线</text><text x="450" y="60" font-size="16" fill="#d9661c">折射光线</text><text x="420" y="140" font-size="18" fill="${INK}">远离法线</text><text x="180" y="120" font-size="22" text-anchor="middle" fill="#d63c45">折射角 ＞ 入射角</text></g>
<g data-k="4"><path class="ray" d="M320 40V180"/><path class="ray2" d="M320 180V330"/><text x="440" y="120" font-size="20" text-anchor="middle" fill="${INK}">垂直射入：方向不变</text></g></g>
<g data-k="5" data-x="6"><rect x="0" y="170" width="640" height="190" fill="#cfe6f5"/><g><ellipse cx="300" cy="300" rx="40" ry="16" fill="#e0761c"/><path d="M340 300l20-14v28z" fill="#e0761c"/></g><g opacity=".45"><ellipse cx="320" cy="250" rx="40" ry="16" fill="none" stroke="#e0761c" stroke-width="3" stroke-dasharray="5 4"/></g><circle cx="560" cy="60" r="16" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="556" cy="60" r="6" fill="${INK}"/><path class="ray" d="M300 300 400 170 552 66"/><path d="M400 170 320 250" stroke="#e8457a" stroke-width="2" stroke-dasharray="6 5"/><text x="160" y="250" font-size="18" fill="${INK}">看到的“鱼”在这里（虚像，变浅）</text><text x="140" y="336" font-size="18" fill="${INK}">真的鱼在更深的地方</text><text x="320" y="120" font-size="22" text-anchor="middle" class="tf" fill="#d63c45">叉鱼要往看到的鱼的下方叉</text></g>
<g data-k="6"><text x="320" y="110" font-size="30" text-anchor="middle" class="tf" fill="${INK}">记法：空气里的角总是大的</text>${board(120,160,400,['① 先画法线','② 看光从哪里进、到哪里去','③ 空气那边的角大，另一边的角小'],{fs:20})}</g>
</svg>`,steps:[
{say:'把筷子斜插进水杯里，从侧面看，筷子好像在水面处“折断”了。这是因为光从一种介质斜射入另一种介质时，传播方向会发生偏折，这叫【光的折射】。',cap:'光的折射'},
{say:'光从空气斜射入水中或玻璃中，折射光线【向法线偏折】，折射角小于入射角。'},
{say:'反过来，光从水中斜射入空气，折射光线【远离法线】，折射角大于入射角。在折射中，光路也是可逆的。'},
{say:'特殊情况：光【垂直】射到水面上，传播方向不改变，入射角和折射角都是 0 度。'},
{say:'站在岸上看水里的鱼，鱼反射的光从水中斜射入空气，在水面处偏折，我们逆着光看过去，看到的是鱼变浅了的【虚像】。所以叉鱼要往看到的鱼的【下方】叉。池水看起来比实际浅，也是这个原因。'},
{say:'折射作图三步：先画法线；再看光从哪里进、到哪里去；最后记住一句话：【空气里的角总是大的】。',cap:'空气里的角大'}]},
cards:[
{t:'折射规律',b:'光从空气<b>斜射</b>入水或玻璃：折射光线<b>靠近法线</b>，折射角<b>小于</b>入射角。<br>光从水或玻璃斜射入空气：折射光线<b>远离法线</b>，折射角<b>大于</b>入射角。<br>光<b>垂直</b>入射：方向不变。',tip:'口诀：空气里的角大。光路可逆。'},
{t:'生活中的折射',b:'筷子在水面“折断”；池水看起来变浅；看到水里的鱼是变浅的虚像，叉鱼要往下叉；海市蜃楼；彩虹（光的色散）。'},
{t:'三种光现象怎么分',b:'<table class="ftable"><tr><th>现象</th><th>原因</th></tr><tr><td>影子、日食、小孔成像</td><td>直线传播</td></tr><tr><td>倒影、平面镜成像、看见书</td><td>反射</td></tr><tr><td>筷子折断、池水变浅、海市蜃楼、彩虹、凸透镜成像</td><td>折射</td></tr></table>'}],
w:'refract',
ex:[
{t:'题型一：判断折射角大小',q:'光从空气斜射入玻璃，入射角是 60°，折射角可能是（　）<br>A. 0°　B. 40°　C. 60°　D. 70°',s:[['光从空气射入玻璃，空气那边的角大。','入射角在空气里，所以入射角 ＞ 折射角。'],['折射角小于 60°，排除 C、D。',''],['斜射时方向会偏折，但不会变成 0°（只有垂直入射才是 0°），排除 A。','']],a:'B',m:'空气里的角大。'},
{t:'题型二：叉鱼为什么要往下叉',q:'渔民叉鱼时，为什么要对准看到的鱼的下方？',s:[['鱼反射的光从水中斜射入空气，发生折射。',''],['光从水中射入空气，折射光线远离法线，往水面方向偏。',''],['人眼逆着折射光线看过去，看到的是鱼的虚像，位置比鱼的实际位置浅。','所以真的鱼在看到的鱼的下方。']],a:'因为看到的是变浅的虚像，真实的鱼在下方。',m:''}],
traps:[['光从水中射入空气，折射角小于入射角。','光从水中射入空气，折射角大于入射角：空气里的角总是大的。'],['光射到水面上一定会改变方向。','垂直射入时方向不变。'],['看到水里的鱼是实像。','看到的是光折射后形成的虚像，比实际位置浅。']],
qs:[
{t:'mc',q:'下列现象属于光的折射的是（　）',o:['平静的水面映出蓝天白云','插入水中的筷子好像在水面处折断了','阳光下树的影子','小孔成像'],a:1},
{t:'mc',q:'光从空气斜射入水中，折射角（　）入射角',o:['大于','等于','小于','可能大于也可能小于'],a:2},
{t:'mc',q:'光从水中斜射入空气中，折射光线（　）',o:['靠近法线','远离法线','方向不变','与法线重合'],a:1},
{t:'num',q:'光从空气垂直射入水中，折射角是多少度？',a:'0',u:'°'},
{t:'mc',q:'站在岸上看到水中的鱼，看到的是（　）',o:['鱼的实像，比实际位置深','鱼的虚像，比实际位置浅','鱼的虚像，比实际位置深','鱼本身'],a:1},
{t:'mc',q:'渔民叉鱼时，应该对准（　）',o:['看到的鱼','看到的鱼的上方','看到的鱼的下方','任意位置'],a:2},
{t:'mc',q:'光从空气斜射入玻璃中，入射角为 50°，折射角可能是（　）',o:['0°','30°','50°','70°'],a:1}]};

LS.lens={id:'wl-lens',t:'透镜和凸透镜成像',sum:'凸透镜和凹透镜、焦点焦距、凸透镜成像规律、近视远视',
goal:'记住凸透镜成像的三种情况和应用，会根据物距判断成什么像。',
say:'凸透镜成像规律是光学最难的地方。先看动画，再拖一拖下面的实验，看像怎么跟着跑。',
v:{t:'凸透镜成像规律',svg:`<svg viewBox="0 0 640 360">${bg}
<g data-x="3"><path d="M180 60q24 90 0 180q-24-90 0-180z" fill="#bfe1f0" stroke="#3b7ea1" stroke-width="3"/>${[90,130,170,210].map(y=>`<path d="M40 ${y}H180L320 150" stroke="#e8457a" stroke-width="2.5" fill="none"/>`).join('')}<text x="180" y="290" font-size="20" text-anchor="middle" fill="${INK}">凸透镜：中间厚</text><text x="180" y="322" font-size="20" text-anchor="middle" fill="#d63c45">会聚光线</text>
<path d="M460 60q-20 0-14 90q-6 90 14 90h30q20 0 14-90q6-90-14-90z" fill="#bfe1f0" stroke="#3b7ea1" stroke-width="3"/>${[90,130,170,210].map(y=>`<path d="M380 ${y}H475L600 ${150+(y-150)*2.2}" stroke="#e8457a" stroke-width="2.5" fill="none"/>`).join('')}<text x="475" y="290" font-size="20" text-anchor="middle" fill="${INK}">凹透镜：中间薄</text><text x="475" y="322" font-size="20" text-anchor="middle" fill="#3b4fc4">发散光线</text>
<g data-k="2"><circle cx="320" cy="150" r="7" fill="#d63c45"/><text x="320" y="132" font-size="18" text-anchor="middle" fill="#d63c45">焦点 F</text><path d="M180 34H320" stroke="#3b4fc4" stroke-width="2"/><text x="250" y="28" font-size="16" text-anchor="middle" fill="#3b4fc4">焦距 f</text></g></g>
<g data-k="3"><line x1="20" y1="200" x2="620" y2="200" stroke="#9aa7ab" stroke-width="2"/><path d="M320 70q22 130 0 260q-22-130 0-260z" fill="#bfe1f0" stroke="#3b7ea1" stroke-width="3"/>${[[200,'2F'],[260,'F'],[380,'F'],[440,'2F']].map(([x,t])=>`<circle cx="${x}" cy="200" r="4" fill="${INK}"/><text x="${x}" y="222" font-size="15" text-anchor="middle" fill="${INK}">${t}</text>`).join('')}
<g data-k="4" data-x="5"><path d="M170 200V160" stroke="#e8457a" stroke-width="5"/><path d="M164 168l6-10 6 10z" fill="#e8457a"/><path d="M170 160H320L420 226.7M170 160 420 226.7" stroke="#d9661c" stroke-width="2" fill="none"/><path d="M420 200V226.7" stroke="#3b4fc4" stroke-width="5"/>${board(20,250,260,['u ＞ 2f：倒立、'+red('缩小')+'、实像','应用：照相机'],{fs:18,lh:32})}</g>
<g data-k="5" data-x="6"><path d="M230 200V160" stroke="#e8457a" stroke-width="5"/><path d="M224 168l6-10 6 10z" fill="#e8457a"/><path d="M230 160H320L500 280M230 160 500 280" stroke="#d9661c" stroke-width="2" fill="none"/><path d="M500 200V280" stroke="#3b4fc4" stroke-width="5"/>${board(20,250,270,['f＜u＜2f：倒立、'+red('放大')+'、实像','应用：投影仪'],{fs:18,lh:32})}</g>
<g data-k="6" data-x="7"><path d="M290 200V160" stroke="#e8457a" stroke-width="5"/><path d="M284 168l6-10 6 10z" fill="#e8457a"/><path d="M290 160H320L440 240M290 160 350 240" stroke="#d9661c" stroke-width="2" fill="none"/><path d="M320 160 260 120M290 160 260 120" stroke="#d9661c" stroke-width="2" stroke-dasharray="5 4"/><path d="M260 200V120" stroke="#3b4fc4" stroke-width="5" stroke-dasharray="7 4"/>${board(380,40,250,['u ＜ f：正立、'+red('放大')+'、虚像','应用：放大镜'],{fs:18,lh:32})}</g>
<g data-k="7" data-x="8">${board(60,240,520,['一倍焦距分虚实，二倍焦距分大小','成实像时：物近 → 像远 → 像变大'],{fs:22,c:1})}</g></g>
<g data-k="8"><rect x="0" y="0" width="640" height="360" fill="#fdf8ec"/><text x="160" y="60" font-size="22" text-anchor="middle" class="tf" fill="${INK}">近视眼</text><ellipse cx="160" cy="180" rx="90" ry="80" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M80 140q-14 40 0 80" stroke="#3b7ea1" stroke-width="10" fill="none"/><path d="M30 150 84 150 200 180M30 210 84 210 200 180" stroke="#e8457a" stroke-width="2" fill="none"/><text x="160" y="300" font-size="17" text-anchor="middle" fill="${INK}">像成在视网膜前</text><text x="160" y="330" font-size="18" text-anchor="middle" fill="#3b4fc4">戴凹透镜矫正</text>
<text x="480" y="60" font-size="22" text-anchor="middle" class="tf" fill="${INK}">远视眼</text><ellipse cx="480" cy="180" rx="90" ry="80" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M400 140q-6 40 0 80" stroke="#3b7ea1" stroke-width="6" fill="none"/><path d="M350 150 404 150 600 205M350 210 404 210 600 155" stroke="#e8457a" stroke-width="2" fill="none"/><text x="480" y="300" font-size="17" text-anchor="middle" fill="${INK}">像成在视网膜后</text><text x="480" y="330" font-size="18" text-anchor="middle" fill="#d63c45">戴凸透镜矫正</text></g>
</svg>`,steps:[
{say:'透镜有两种：中间厚、边缘薄的叫【凸透镜】，对光有【会聚】作用；中间薄、边缘厚的叫【凹透镜】，对光有【发散】作用。',cap:'凸会聚　凹发散'},
{say:'平行于主光轴的光经过凸透镜，会聚到一点，这个点叫【焦点 F】。焦点到透镜中心的距离叫【焦距 f】。'},
{say:'现在把蜡烛放在凸透镜左边。蜡烛到透镜的距离叫物距 u，像到透镜的距离叫像距 v。成什么样的像，关键看蜡烛放在哪儿。图上标出了 F 和 2F 两个重要的位置。'},
{say:'第一种：物距大于 2 倍焦距，成【倒立、缩小的实像】，像在 1 倍和 2 倍焦距之间。照相机就是这样，把大大的风景缩小到底片上。'},
{say:'第二种：物距在 1 倍和 2 倍焦距之间，成【倒立、放大的实像】，像在 2 倍焦距以外。投影仪就是这样，把小小的胶片放大到屏幕上。'},
{say:'第三种：物距小于 1 倍焦距，成【正立、放大的虚像】，像和物体在同一侧。这就是放大镜。物距正好等于焦距时，不成像。'},
{say:'记住口诀：【一倍焦距分虚实，二倍焦距分大小】。成实像时，物体离透镜越近，像离透镜越远，像越大：物近像远像变大。',cap:'一倍焦距分虚实　二倍焦距分大小'},
{say:'眼睛的晶状体也相当于凸透镜。近视眼看不清远处，像成在视网膜【前面】，要戴【凹透镜】；远视眼看不清近处，像成在视网膜【后面】，要戴【凸透镜】。'}]},
cards:[
{t:'凸透镜和凹透镜',b:'<b>凸透镜</b>：中间厚、边缘薄，对光有<b>会聚</b>作用。<br><b>凹透镜</b>：中间薄、边缘厚，对光有<b>发散</b>作用。<br>平行光经凸透镜会聚的点叫<b>焦点 F</b>，焦点到光心的距离叫<b>焦距 f</b>。'},
{t:'凸透镜成像规律表',b:'<table class="ftable"><tr><th>物距 u</th><th>像的性质</th><th>像距 v</th><th>应用</th></tr><tr><td>u ＞ 2f</td><td>倒立 缩小 实像</td><td>f ＜ v ＜ 2f</td><td>照相机</td></tr><tr><td>u = 2f</td><td>倒立 等大 实像</td><td>v = 2f</td><td>测焦距</td></tr><tr><td>f ＜ u ＜ 2f</td><td>倒立 放大 实像</td><td>v ＞ 2f</td><td>投影仪</td></tr><tr><td>u = f</td><td>不成像</td><td>—</td><td>—</td></tr><tr><td>u ＜ f</td><td>正立 放大 虚像</td><td>同侧</td><td>放大镜</td></tr></table>'},
{t:'两句口诀',f:'一倍焦距分虚实<br>二倍焦距分大小',b:'成实像时：<b>物近像远像变大</b>。实像都是倒立的，虚像都是正立的。'},
{t:'近视和远视',b:'<b>近视</b>：晶状体太厚，像成在视网膜<b>前</b>，戴<b>凹透镜</b>。<br><b>远视</b>：晶状体太薄，像成在视网膜<b>后</b>，戴<b>凸透镜</b>。'}],
w:'lens',
ex:[
{t:'题型一：已知物距判断像',q:'凸透镜焦距 f = 10 cm，蜡烛放在距透镜 25 cm 处，成什么像？有什么应用？',s:[['先算 2f = 20 cm。','把 f 和 2f 两个“分界线”找出来。'],['u = 25 cm ＞ 2f = 20 cm。',''],['u ＞ 2f：成倒立、缩小的实像，应用是照相机。','']],a:'倒立、缩小的实像；照相机。',m:'找 f 和 2f，看物距落在哪一段。'},
{t:'题型二：根据像求焦距范围',q:'物体距凸透镜 20 cm 时，在光屏上得到倒立、放大的实像。这个透镜的焦距范围是多少？',s:[['倒立、放大的实像 → f ＜ u ＜ 2f。','反过来用规律表。'],['代入 u = 20 cm：f ＜ 20 cm，且 20 cm ＜ 2f。',''],['由 20 ＜ 2f 得 f ＞ 10 cm。所以 10 cm ＜ f ＜ 20 cm。','两个不等式要同时满足。']],a:'10 cm ＜ f ＜ 20 cm',m:'由像定位置，再列不等式。'},
{t:'题型三：照相时让像变大',q:'用照相机给同学拍照，想让同学的像大一些，照相机应该靠近还是远离同学？镜头应该向前伸还是往后缩？',s:[['想让实像变大，用“物近像远像变大”。',''],['物距要变小：照相机靠近同学。',''],['像距要变大：镜头向前伸（离底片远一些）。','']],a:'照相机靠近同学，镜头向前伸。',m:'物近像远像变大。'}],
traps:[['凸透镜成的像都是倒立的。','u ＜ f 时成正立、放大的虚像（放大镜）。'],['近视眼戴凸透镜。','近视眼像成在视网膜前，要用发散的凹透镜矫正。'],['物体离凸透镜越近，像越小。','成实像时，物体越近，像越远、越大。']],
qs:[
{t:'mc',q:'凸透镜对光有（　）作用',o:['会聚','发散','既不会聚也不发散','反射'],a:0},
{t:'mc',q:'照相机成像的特点是（　）',o:['倒立、缩小的实像','倒立、放大的实像','正立、放大的虚像','正立、等大的虚像'],a:0},
{t:'mc',q:'投影仪的镜头相当于凸透镜，投影片应放在（　）',o:['一倍焦距以内','一倍焦距和二倍焦距之间','二倍焦距处','二倍焦距以外'],a:1},
{t:'mc',q:'用放大镜看书上的字，书到放大镜的距离应（　）',o:['小于一倍焦距','等于一倍焦距','在一倍和二倍焦距之间','大于二倍焦距'],a:0},
{t:'mc',q:'凸透镜焦距 10 cm，物体距透镜 15 cm，成（　）',o:['倒立、缩小的实像','倒立、放大的实像','正立、放大的虚像','不成像'],a:1,e:'f = 10 cm，2f = 20 cm，15 cm 在两者之间，成倒立、放大的实像。'},
{t:'mc',q:'近视眼应该配戴（　）',o:['凸透镜','凹透镜','平面镜','三棱镜'],a:1},
{t:'mc',q:'物体距凸透镜 30 cm 时，成倒立、缩小的实像，透镜焦距可能是（　）',o:['10 cm','15 cm','20 cm','30 cm'],a:0,h:'缩小实像要求 u ＞ 2f。',e:'30 ＞ 2f，所以 f ＜ 15 cm，只有 10 cm 符合。f = 15 cm 时成等大的像。'},
{t:'tf',q:'凸透镜成实像时，物体离透镜越近，像越大，像离透镜越远。',a:true}]};

/* =========================================================
   七年级补基础 & 预习
   ========================================================= */
LS.density={id:'wl-density',t:'密度',sum:'ρ=m/V、单位换算、密度是物质的特性、量筒排水法测体积',
goal:'会用 ρ = m/V 和它的变形做计算，会单位换算，会用排水法测石块的体积。',
say:'密度是七年级科学最重要的公式，八年级学压强、浮力都要用到它，现在补上正好。',
v:{t:'密度：物质有多“紧实”',svg:`<svg viewBox="0 0 640 360">${bg}
<g data-x="2"><path d="M120 280H520M320 280V120M180 150H460" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><g><path d="M180 150l-50 70h100z" fill="none" stroke="${INK}" stroke-width="3"/><rect x="146" y="176" width="68" height="44" fill="#6d7b80"/><text x="180" y="204" font-size="18" text-anchor="middle" fill="#fff">铁</text></g><g><path d="M460 150l-50 70h100z" fill="none" stroke="${INK}" stroke-width="3"/><rect x="426" y="176" width="68" height="44" fill="#c8955a"/><text x="460" y="204" font-size="18" text-anchor="middle" fill="#fff">木</text></g><text x="320" y="330" font-size="20" text-anchor="middle" fill="${INK}">一样大的铁块和木块，铁块重得多</text></g>
<g data-k="2" data-x="4"><text x="320" y="130" font-size="80" text-anchor="middle" font-style="italic" fill="${INK}">ρ = m / V</text><text x="320" y="200" font-size="20" text-anchor="middle" fill="${INK}">ρ 读作“肉”　m：质量　V：体积</text>
<g data-k="3">${board(110,226,420,['1 g/cm³ = 1000 kg/m³','ρ水 = 1.0 × 10³ kg/m³ = 1 g/cm³'],{fs:20,c:1})}</g></g>
<g data-k="4" data-x="6"><text x="320" y="56" font-size="22" text-anchor="middle" class="tf" fill="${INK}">密度是物质的特性</text>${[[120,30],[240,60],[400,90]].map(([x,s],i)=>`<rect x="${x}" y="${200-s}" width="${s}" height="${s}" fill="#c9d1d6" stroke="${INK}" stroke-width="2"/><text x="${x+s/2}" y="230" font-size="15" text-anchor="middle" fill="${INK}">铝 ${[10,40,90][i]} cm³</text><text x="${x+s/2}" y="254" font-size="15" text-anchor="middle" fill="${INK}">${[27,108,243][i]} g</text>`).join('')}<text x="320" y="300" font-size="20" text-anchor="middle" fill="#d63c45">质量 ÷ 体积 都是 2.7 g/cm³</text>
<g data-k="5"><rect x="80" y="314" width="480" height="40" rx="12" fill="#e8f0ff"/><text x="320" y="341" font-size="18" text-anchor="middle" fill="${INK}">水结成冰：质量不变，体积变大，密度变小</text></g></g>
<g data-k="6"><path d="M180 70V300q0 20 20 20h40q20 0 20-20V70" fill="#e6f3fa" stroke="${INK}" stroke-width="3"/><rect x="182" y="180" width="76" height="138" fill="#7fc4ea" opacity=".7" data-x="7"/><rect x="182" y="140" width="76" height="178" fill="#7fc4ea" opacity=".7" data-k="7"/><g data-k="7"><rect x="200" y="250" width="40" height="34" rx="8" fill="#6d7b80"/></g>${[0,1,2,3,4,5].map(i=>`<line x1="180" y1="${300-i*40}" x2="196" y2="${300-i*40}" stroke="${INK}" stroke-width="2"/><text x="170" y="${305-i*40}" font-size="13" text-anchor="end" fill="${INK}">${i*20}</text>`).join('')}<text x="220" y="60" font-size="15" text-anchor="middle" fill="${INK}">mL</text>
<text x="420" y="120" font-size="20" text-anchor="middle" fill="${INK}">放石块前：${blue('60 mL')}</text><g data-k="7"><text x="420" y="160" font-size="20" text-anchor="middle" fill="${INK}">放石块后：${red('80 mL')}</text><text x="420" y="210" font-size="22" text-anchor="middle" fill="${INK}">V石 = 80 − 60 = 20 cm³</text><text x="420" y="250" font-size="16" text-anchor="middle" fill="${INK}">1 mL = 1 cm³</text><text x="420" y="300" font-size="17" text-anchor="middle" fill="#d63c45">读数：视线与凹液面最低处相平</text></g></g>
</svg>`,steps:[
{say:'一样大的铁块和木块放在天平上，铁块重得多。同样的体积，不同物质的质量不同。为了比较这一点，我们引入【密度】。'},
{say:'某种物质单位体积的质量，叫这种物质的密度。公式：ρ 等于 m 除以 V。ρ 是希腊字母，读作“肉”。',cap:'ρ = m / V'},
{say:'密度的单位是千克每立方米，或者克每立方厘米。1 克每立方厘米等于 1000 千克每立方米。水的密度是 1.0 乘 10 的 3 次方千克每立方米，也就是 1 克每立方厘米，一定要背下来。'},
{say:'同一种物质，体积变大，质量也跟着变大，但质量除以体积的结果不变。所以【密度是物质的一种特性】，和质量、体积无关。不能说密度和质量成正比。'},
{say:'不过物质的状态变了，密度会变。水结成冰，质量不变，体积变大，密度变小。冬天水管会冻裂，就是这个原因。'},
{say:'测密度要测两个量：用天平测质量，用量筒测体积。形状不规则的石块，用【排水法】：先读出水的体积，再放入石块读一次。'},
{say:'两次读数的差，就是石块的体积：80 减 60 等于 20 立方厘米。读量筒时，视线要与凹液面的【最低处】相平。',cap:'V物 = V2 − V1'}]},
cards:[
{t:'密度公式',f:'ρ = m / V　　m = ρV　　V = m / ρ',b:'单位体积某种物质的质量叫这种物质的密度。'},
{t:'单位和常用数据',f:'1 g/cm³ = 1000 kg/m³',b:'ρ水 = <b>1.0×10³ kg/m³</b> = 1 g/cm³；ρ冰 = 0.9×10³ kg/m³；ρ酒精 = 0.8×10³ kg/m³；ρ铁 = 7.9×10³ kg/m³。<br>体积换算：1 L = 1 dm³ = 1000 cm³；1 mL = 1 cm³；1 m³ = 10⁶ cm³。'},
{t:'密度是物质的特性',b:'同种物质密度一般不变，与质量、体积<b>无关</b>。<br>但和<b>状态、温度</b>有关：水结冰，质量不变，体积变大，密度变小。'},
{t:'测石块密度',b:'① 天平测质量 m；② 量筒装适量水，读 V1；③ 放入石块，读 V2；④ ρ = m / (V2 − V1)。',tip:'量筒读数：视线与凹液面最低处相平。'}],
w:'density',
ex:[
{t:'题型一：排水法求密度',q:'一块石头质量 60 g，放入装有 50 mL 水的量筒中，水面升到 70 mL。石头的密度是多少？合多少 kg/m³？',s:[['石头体积 V = 70 mL − 50 mL = 20 mL = 20 cm³。','1 mL = 1 cm³。'],['ρ = m / V = 60 g ÷ 20 cm³ = 3 g/cm³。',''],['3 g/cm³ = 3 × 1000 kg/m³ = 3 × 10³ kg/m³。','']],a:'3 g/cm³ = 3×10³ kg/m³',m:'先求体积差，再除。'},
{t:'题型二：同一个瓶子装不同液体',q:'一个瓶子最多能装 500 g 水。它的容积是多少？用它装酒精（ρ = 0.8 g/cm³），最多能装多少克？',s:[['瓶子容积 = 能装的水的体积：V = m水 / ρ水 = 500 g ÷ 1 g/cm³ = 500 cm³。','突破口：瓶子的容积不变。'],['装酒精时体积也是 500 cm³。',''],['m酒精 = ρV = 0.8 g/cm³ × 500 cm³ = 400 g。','']],a:'500 cm³；400 g。',m:'同一个瓶子，体积不变。'},
{t:'题型三：冰化成水',q:'1 m³ 的冰（ρ冰 = 0.9×10³ kg/m³）完全化成水，水的质量和体积各是多少？',s:[['m冰 = ρ冰 V冰 = 0.9×10³ kg/m³ × 1 m³ = 900 kg。',''],['冰化成水，质量不变：m水 = 900 kg。','质量是物体本身的属性，不随状态改变。'],['V水 = m水 / ρ水 = 900 kg ÷ 1000 kg/m³ = 0.9 m³。','体积变小了。']],a:'900 kg；0.9 m³。',m:'状态变，质量不变。'}],
traps:[['由 ρ = m/V 可知，密度与质量成正比。','密度是物质的特性，同种物质质量变大，体积也按比例变大，密度不变。'],['g/cm³ 化成 kg/m³ 要除以 1000。','是乘 1000：1 g/cm³ = 1000 kg/m³。'],['量筒读数从上往下看液面最高处。','视线要与凹液面的最低处相平。']],
qs:[
{t:'mc',q:'关于密度，下列说法正确的是（　）',o:['密度与质量成正比','密度与体积成反比','密度是物质的特性，与质量和体积无关','一瓶水喝掉一半，密度也变成一半'],a:2},
{t:'num',q:'一块金属质量 54 g，体积 20 cm³，它的密度是多少 g/cm³？',a:'2.7',u:'g/cm³',e:'ρ = 54 ÷ 20 = 2.7 g/cm³（这是铝）。'},
{t:'num',q:'2.7 g/cm³ = ? kg/m³',a:'2700',u:'kg/m³',e:'2.7 × 1000 = 2700 kg/m³。'},
{t:'num',q:'水的密度是多少 kg/m³？',a:'1000',u:'kg/m³'},
{t:'mc',q:'一瓶水喝掉一半后，剩下的水（　）',o:['质量、体积、密度都减半','质量减半，密度不变','密度减半','质量不变'],a:1},
{t:'mc',q:'水结成冰后（　）',o:['质量变小，密度变小','质量不变，体积变大，密度变小','质量不变，体积变小','质量变大'],a:1},
{t:'num',q:'量筒中原有水 40 mL，放入一块石头后水面到 55 mL，石头的体积是多少 cm³？',a:'15',u:'cm³'},
{t:'num',q:'一个容积 2 L 的瓶子装满水，水的质量是多少 kg？',a:'2',u:'kg',h:'2 L = 2000 cm³。',e:'m = ρV = 1 g/cm³ × 2000 cm³ = 2000 g = 2 kg。'}]};

LS.speed={id:'wl-speed',t:'机械运动和速度',sum:'参照物、运动的相对性、v=s/t、单位换算、平均速度',
goal:'会选参照物判断运动和静止，会用 v = s/t 计算，会 m/s 和 km/h 换算。',
say:'速度公式和密度公式长得很像，都是“一个量除以另一个量”。学会一个，另一个就会了。',
v:{t:'速度：运动有多快',svg:`<svg viewBox="0 0 640 360">${bg}
<g data-x="3"><rect x="0" y="250" width="640" height="110" fill="#d9e6c8"/><g class="drift"><rect x="140" y="160" width="300" height="80" rx="14" fill="#3b4fc4"/>${[0,1,2,3].map(i=>`<rect x="${160+i*70}" y="176" width="50" height="34" rx="6" fill="#dff1fb"/>`).join('')}<circle cx="200" cy="246" r="14" fill="${INK}"/><circle cx="380" cy="246" r="14" fill="${INK}"/><circle cx="252" cy="190" r="9" fill="#ffe2c6"/></g><path d="M540 250V180" stroke="#7a4a1e" stroke-width="10"/><circle cx="540" cy="160" r="36" fill="#5aa05a"/>
<text x="320" y="60" font-size="20" text-anchor="middle" fill="${INK}">车里的乘客是运动的还是静止的？</text>
<g data-k="2"><text x="190" y="110" font-size="18" text-anchor="middle" fill="#3b4fc4">以车厢为参照物：静止</text><text x="500" y="110" font-size="18" text-anchor="middle" fill="#13895a">以树为参照物：运动</text></g></g>
<g data-k="3" data-x="5"><text x="320" y="130" font-size="80" text-anchor="middle" font-style="italic" fill="${INK}">v = s / t</text><text x="320" y="190" font-size="20" text-anchor="middle" fill="${INK}">v：速度　s：路程　t：时间</text>
<g data-k="4">${board(130,220,380,['1 m/s = 3.6 km/h','m/s → km/h：×3.6　　km/h → m/s：÷3.6'],{fs:19,c:1})}</g></g>
<g data-k="5"><text x="320" y="56" font-size="22" text-anchor="middle" class="tf" fill="${INK}">平均速度 = 总路程 ÷ 总时间</text><path d="M60 180H580" stroke="${INK}" stroke-width="4"/><path d="M60 170v20M320 170v20M580 170v20" stroke="${INK}" stroke-width="4"/><text x="190" y="160" font-size="18" text-anchor="middle" fill="${INK}">60 m，用 15 s</text><text x="450" y="160" font-size="18" text-anchor="middle" fill="${INK}">60 m，用 10 s</text>${board(110,220,420,['v = (60 + 60) ÷ (15 + 10) = '+red('4.8 m/s'),'不是 (4 + 6) ÷ 2 = 5 m/s ✗'],{fs:19})}</g>
</svg>`,steps:[
{say:'物体位置的变化叫【机械运动】。坐在行驶的火车上，你是运动的还是静止的？答案是：要看和谁比。被选作标准的物体叫【参照物】。'},
{say:'以车厢为参照物，你的位置没变，是静止的；以路边的树为参照物，你的位置在变，是运动的。同一个物体，参照物不同，结论可能不同，这叫运动和静止的【相对性】。'},
{say:'比较快慢：相同时间比路程，或者相同路程比时间。物理学用【速度】表示快慢：速度等于路程除以时间，v 等于 s 除以 t。',cap:'v = s / t'},
{say:'速度的单位有米每秒和千米每时。1 米每秒等于 3.6 千米每时。从米每秒化成千米每时乘 3.6，反过来除以 3.6。'},
{say:'速度会变化的运动，用【平均速度】：总路程除以总时间。注意，不是把几段速度加起来求平均数！前 60 米用 15 秒，后 60 米用 10 秒，平均速度是 120 除以 25，等于 4.8 米每秒。'}]},
cards:[
{t:'参照物',b:'判断物体运动还是静止时，被选作标准的物体叫<b>参照物</b>。相对参照物位置变了就是运动，没变就是静止。',tip:'不能选研究对象自己当参照物。'},
{t:'速度公式',f:'v = s / t　　s = vt　　t = s / v',b:'单位：m/s、km/h。<b>1 m/s = 3.6 km/h</b>。'},
{t:'平均速度',f:'v平均 = s总 / t总',b:'一定是总路程除以总时间，不能把几段的速度相加除以段数。'}],
w:'speed',
ex:[
{t:'题型一：基本计算',q:'小明家到学校 1.2 km，他骑车用了 5 min。他的平均速度是多少 m/s？',s:[['先统一单位：s = 1.2 km = 1200 m，t = 5 min = 300 s。','路程用 m，时间用 s，算出来就是 m/s。'],['v = s / t = 1200 m ÷ 300 s = 4 m/s。','']],a:'4 m/s',m:'先换单位，再代公式。'},
{t:'题型二：单位换算',q:'36 km/h = ____ m/s；15 m/s = ____ km/h。',s:[['km/h 化 m/s 除以 3.6：36 ÷ 3.6 = 10 m/s。',''],['m/s 化 km/h 乘 3.6：15 × 3.6 = 54 km/h。','m/s 是“大单位”，化成 km/h 数字变大。']],a:'10；54。',m:'大化小乘 3.6，小化大除 3.6（m/s 是大单位）。'},
{t:'题型三：平均速度陷阱',q:'小华跑 120 m，前 60 m 用了 15 s，后 60 m 用了 10 s。全程的平均速度是多少？',s:[['总路程 s = 60 m + 60 m = 120 m。',''],['总时间 t = 15 s + 10 s = 25 s。',''],['v = s / t = 120 m ÷ 25 s = 4.8 m/s。','前一半 4 m/s、后一半 6 m/s，平均不是 5 m/s。']],a:'4.8 m/s',m:'平均速度 = 总路程 ÷ 总时间。'}],
traps:[['平均速度就是几段速度的平均数。','平均速度 = 总路程 ÷ 总时间。'],['km/h 化成 m/s 要乘 3.6。','km/h 化 m/s 是除以 3.6，例如 72 km/h = 20 m/s。'],['说一个物体运动还是静止，不用说明参照物。','运动和静止是相对的，必须先选参照物。']],
qs:[
{t:'mc',q:'坐在行驶汽车里的乘客说自己是静止的，他选的参照物是（　）',o:['路边的树','迎面开来的车','他乘坐的汽车','路面'],a:2},
{t:'num',q:'一辆汽车 2 h 行驶了 120 km，它的平均速度是多少 km/h？',a:'60',u:'km/h'},
{t:'num',q:'10 m/s = ? km/h',a:'36',u:'km/h'},
{t:'num',q:'72 km/h = ? m/s',a:'20',u:'m/s'},
{t:'num',q:'小明以 1.5 m/s 的速度走了 60 s，走了多少 m？',a:'90',u:'m',e:'s = vt = 1.5 × 60 = 90 m。'},
{t:'num',q:'声音在空气中的速度是 340 m/s，传播 1020 m 需要多少 s？',a:'3',u:'s',e:'t = s/v = 1020 ÷ 340 = 3 s。'},
{t:'mc',q:'甲的速度是 5 m/s，乙的速度是 18 km/h，则（　）',o:['甲快','乙快','一样快','无法比较'],a:2,e:'18 km/h ÷ 3.6 = 5 m/s，一样快。'}]};

LS.force={id:'wl-force',t:'力、重力、二力平衡和摩擦力',sum:'力的作用效果和三要素、G=mg、惯性、二力平衡条件、摩擦力',
goal:'会算重力，会用二力平衡求摩擦力，说出增大和减小摩擦的方法。',
say:'“推不动的箱子，摩擦力等于推力”，这是考试里最常见的一道题。看完这一课你就不会错了。',
v:{t:'力和运动',svg:`<svg viewBox="0 0 640 360">${bg}
<g data-x="3"><rect x="0" y="300" width="640" height="60" fill="#cfe0ef"/><g><circle cx="265" cy="190" r="22" fill="#ffe2c6"/><path d="M265 212v56l-20 32M265 268l20 32M265 230l52 6" stroke="#3b4fc4" stroke-width="10" stroke-linecap="round" fill="none"/></g><g><circle cx="375" cy="190" r="22" fill="#ffe2c6"/><path d="M375 212v56l-20 32M375 268l20 32M375 230l-52 6" stroke="#e8457a" stroke-width="10" stroke-linecap="round" fill="none"/></g>
<path d="M200 140h-80m0 0 12-9m-12 9 12 9M440 140h80m0 0-12-9m12 9-12 9" stroke="#d63c45" stroke-width="4" fill="none"/><text x="320" y="80" font-size="20" text-anchor="middle" fill="${INK}">你推我，我也推你：力的作用是相互的</text>
<g data-k="2"><rect x="80" y="320" width="480" height="34" rx="10" fill="#fff"/><text x="320" y="343" font-size="17" text-anchor="middle" fill="${INK}">作用效果：改变物体的形状、改变物体的运动状态</text></g></g>
<g data-k="3" data-x="4"><rect x="250" y="120" width="140" height="100" rx="8" fill="#c8955a"/><path d="M320 220V320" stroke="#d63c45" stroke-width="6"/><path d="M308 304l12 20 12-20z" fill="#d63c45"/><text x="340" y="300" font-size="22" fill="#d63c45">G</text><text x="320" y="80" font-size="44" text-anchor="middle" font-style="italic" fill="${INK}">G = mg</text>${board(420,140,200,['g ≈ 9.8 N/kg','题目常取 10 N/kg','方向：竖直向下'],{fs:17,lh:30})}</g>
<g data-k="4" data-x="5"><rect x="0" y="290" width="640" height="70" fill="#9aa7ab"/><g><rect x="160" y="150" width="320" height="120" rx="20" fill="#e0761c"/><circle cx="220" cy="280" r="22" fill="${INK}"/><circle cx="420" cy="280" r="22" fill="${INK}"/></g><g class="sway"><circle cx="330" cy="170" r="16" fill="#ffe2c6"/><path d="M330 186v50" stroke="#3b4fc4" stroke-width="10" stroke-linecap="round"/></g><text x="320" y="70" font-size="20" text-anchor="middle" fill="${INK}">急刹车，人向前倾：人有惯性</text><text x="320" y="110" font-size="17" text-anchor="middle" fill="#d63c45">惯性只和质量有关，质量越大惯性越大</text></g>
<g data-k="5" data-x="7"><rect x="100" y="250" width="440" height="20" fill="#c8955a"/><rect x="250" y="150" width="140" height="100" fill="#3b4fc4"/><text x="320" y="210" font-size="20" text-anchor="middle" fill="#fff">书</text><path d="M320 250V340" stroke="#d63c45" stroke-width="6"/><path d="M308 324l12 20 12-20z" fill="#d63c45"/><text x="336" y="330" font-size="18" fill="#d63c45">重力 G</text><path d="M320 150V60" stroke="#13895a" stroke-width="6"/><path d="M308 76l12-20 12 20z" fill="#13895a"/><text x="336" y="80" font-size="18" fill="#13895a">支持力 F</text>
<g data-k="6">${board(410,110,220,['二力平衡条件：','同一物体','大小相等','方向相反','在同一直线'],{fs:17,lh:28})}</g></g>
<g data-k="7"><rect x="40" y="250" width="560" height="30" fill="#b08a5a"/><rect x="250" y="170" width="140" height="80" fill="#c8955a"/><path d="M390 210H500" stroke="#3b4fc4" stroke-width="6"/><path d="M486 198l20 12-20 12z" fill="#3b4fc4"/><text x="460" y="190" font-size="18" fill="#3b4fc4">拉力 F</text><path d="M250 246H150" stroke="#d63c45" stroke-width="6"/><path d="M164 234l-20 12 20 12z" fill="#d63c45"/><text x="140" y="230" font-size="18" fill="#d63c45">摩擦力 f</text>
${board(120,290,400,['匀速直线运动：f = F'],{fs:19,c:1,lh:30})}<text x="320" y="80" font-size="19" text-anchor="middle" fill="${INK}">滑动摩擦力的大小只和：${red('压力')}、${red('接触面粗糙程度')} 有关</text><text x="320" y="120" font-size="16" text-anchor="middle" fill="${INK}">和速度快慢、接触面积大小无关</text></g>
</svg>`,steps:[
{say:'力是物体对物体的作用。两个同学互相推，两个人都会后退，说明【力的作用是相互的】。力的单位是牛顿，简称牛，符号 N。'},
{say:'力有两个作用效果：可以改变物体的【形状】，比如捏扁橡皮泥；也可以改变物体的【运动状态】，比如踢飞足球。力的大小、方向、作用点叫【力的三要素】。'},
{say:'地球对物体的吸引叫【重力】。重力等于质量乘 g，g 约等于 9.8 牛每千克，题目里常取 10。重力的方向总是【竖直向下】。'},
{say:'公交车急刹车，乘客会向前倾，因为人要保持原来的运动状态。物体保持原来运动状态不变的性质叫【惯性】。一切物体都有惯性，惯性只和【质量】有关。'},
{say:'书静止在桌面上，受到向下的重力和向上的支持力。物体受两个力作用，保持静止或匀速直线运动，叫【二力平衡】。'},
{say:'二力平衡的条件是：作用在【同一物体】上，【大小相等】，【方向相反】，并且在【同一直线】上。',cap:'同体 · 等大 · 反向 · 共线'},
{say:'用测力计拉木块做匀速直线运动，拉力和摩擦力是一对平衡力，所以摩擦力等于拉力。滑动摩擦力的大小只跟【压力大小】和【接触面的粗糙程度】有关，跟拉得快慢、接触面积大小都没关系。'}]},
cards:[
{t:'力',b:'力是物体对物体的作用，力的作用是<b>相互的</b>。单位：牛顿（N）。<br>作用效果：改变物体的<b>形状</b>；改变物体的<b>运动状态</b>（速度大小或方向）。<br>三要素：<b>大小、方向、作用点</b>。'},
{t:'重力',f:'G = mg',b:'g ≈ 9.8 N/kg（常取 10 N/kg）。重力方向<b>竖直向下</b>（不是“垂直向下”）。'},
{t:'惯性和牛顿第一定律',b:'一切物体在没有受到力的作用时，总保持静止或匀速直线运动状态。<br>物体保持原来运动状态的性质叫<b>惯性</b>，一切物体都有，大小只和<b>质量</b>有关。',tip:'不能说“受到惯性”“惯性力”，只能说“具有惯性”。'},
{t:'二力平衡',f:'同体 · 等大 · 反向 · 共线',b:'物体处于<b>静止</b>或<b>匀速直线运动</b>状态时，受到的力是平衡力。'},
{t:'摩擦力',b:'滑动摩擦力大小与<b>压力</b>和<b>接触面粗糙程度</b>有关。<br>增大摩擦：增大压力、使接触面更粗糙（鞋底花纹）。<br>减小摩擦：减小压力、使接触面更光滑、加润滑油、<b>用滚动代替滑动</b>、使接触面分离（气垫船）。'}],
ex:[
{t:'题型一：算重力',q:'一个同学的质量是 50 kg，他受到的重力是多少？（g 取 10 N/kg）',s:[['G = mg = 50 kg × 10 N/kg = 500 N。','质量用 kg，重力用 N。']],a:'500 N',m:''},
{t:'题型二：推不动的箱子',q:'用 20 N 的水平力推一个箱子，箱子没有动。箱子受到的摩擦力是多大？',s:[['箱子没动 → 静止 → 受平衡力。','很多同学以为“推不动是因为推力小于摩擦力”，这是错的。'],['水平方向只有推力和摩擦力，它们是一对平衡力。',''],['摩擦力 = 推力 = 20 N，方向与推力相反。','']],a:'20 N',m:'静止或匀速，就找平衡力。'},
{t:'题型三：拉力变大，摩擦力变吗',q:'用测力计水平拉木块做匀速直线运动，示数是 3 N。把拉力增大到 5 N，木块受到的摩擦力是多少？',s:[['匀速时：摩擦力 = 拉力 = 3 N。',''],['拉力增大到 5 N，木块加速，但压力和接触面粗糙程度都没变。','滑动摩擦力只和这两样有关。'],['所以摩擦力仍是 3 N。','']],a:'3 N',m:'滑动摩擦力只看压力和粗糙程度。'}],
traps:[['推箱子没推动，是因为推力小于摩擦力。','箱子静止，推力和摩擦力是平衡力，大小相等。'],['重力的方向是垂直向下。','重力方向是竖直向下（指向地心方向），不是垂直于接触面。'],['速度越大，惯性越大。','惯性只和质量有关，和速度无关。']],
qs:[
{t:'mc',q:'下列关于力的说法错误的是（　）',o:['力是物体对物体的作用','物体间力的作用是相互的','一个物体也能产生力','力可以改变物体的运动状态'],a:2},
{t:'num',q:'质量为 2 kg 的物体，受到的重力是多少 N？（g 取 10 N/kg）',a:'20',u:'N'},
{t:'mc',q:'重力的方向是（　）',o:['垂直向下','竖直向下','指向地心以外','沿斜面向下'],a:1},
{t:'mc',q:'汽车突然刹车时，乘客会向前倾，这是因为（　）',o:['乘客受到向前的力','乘客具有惯性','汽车具有惯性','乘客受到的重力'],a:1},
{t:'mc',q:'静止在桌面上的书，与书受到的重力是一对平衡力的是（　）',o:['书对桌面的压力','桌面对书的支持力','桌子受到的重力','地面对桌子的支持力'],a:1},
{t:'num',q:'用 30 N 的水平推力推讲台，讲台没有动，讲台受到的摩擦力是多少 N？',a:'30',u:'N'},
{t:'mc',q:'下列措施中，为了减小摩擦的是（　）',o:['鞋底有花纹','自行车刹车时用力捏闸','给门轴加润滑油','雪天在路上撒沙子'],a:2},
{t:'mc',q:'惯性的大小只与物体的（　）有关',o:['速度','质量','受力','运动状态'],a:1}]};

LS.press={id:'wl-press',t:'压强（八下预习）',sum:'压力和压强、p=F/S、增大减小压强、液体压强',
goal:'会用 p = F/S 计算，说出增大和减小压强的办法，知道液体压强随深度增大。',
say:'压强是八年级下册的内容，提前学一点，开学就轻松了。',
v:{t:'压强：压得有多“狠”',svg:`<svg viewBox="0 0 640 360">${bg}
<g data-x="2"><rect x="0" y="250" width="640" height="110" fill="#c8955a"/><g><path d="M180 120h40v20h-14v80l-6 30-6-30v-80h-14z" fill="#9aa7ab"/></g><text x="200" y="100" font-size="18" text-anchor="middle" fill="${INK}">钉尖朝下：扎进去</text><g><path d="M420 230h40v-20h-14v-80l-6-30-6 30v80h-14z" fill="#9aa7ab"/></g><text x="440" y="90" font-size="18" text-anchor="middle" fill="${INK}">钉帽朝下：扎不进</text><text x="320" y="310" font-size="20" text-anchor="middle" fill="#fff">压力一样，受力面积越小，效果越明显</text></g>
<g data-k="2" data-x="3"><text x="320" y="140" font-size="80" text-anchor="middle" font-style="italic" fill="${INK}">p = F / S</text>${board(130,190,380,['F：压力（N）　S：受力面积（m²）','p：压强，单位 帕斯卡 Pa','1 Pa = 1 N/m²'],{fs:18,lh:30})}</g>
<g data-k="3" data-x="4">${board(40,60,270,[red('增大压强'),'增大压力','减小受力面积','（刀磨锋利、图钉尖）'],{fs:19,lh:34})}${board(330,60,270,[blue('减小压强'),'减小压力','增大受力面积','（书包带做宽、坦克履带）'],{fs:19,lh:34})}</g>
<g data-k="4"><path d="M160 80V320H400V80" fill="#cfe6f5" stroke="${INK}" stroke-width="3"/><rect x="162" y="100" width="236" height="218" fill="#7fc4ea" opacity=".7"/>${[[140,1],[200,2],[260,3]].map(([y,i])=>`<path d="M400 ${y}q${30*i} 0 ${50*i} ${30+10*i}" stroke="#3b8fd0" stroke-width="5" fill="none"/>`).join('')}<text x="320" y="56" font-size="19" text-anchor="middle" fill="${INK}">越深的小孔，水喷得越远</text><text x="530" y="140" font-size="18" fill="${INK}">深度越大</text><text x="530" y="170" font-size="18" fill="${INK}">压强越大</text><g data-k="5"><text x="280" y="350" font-size="24" text-anchor="middle" fill="#d63c45">p = ρ g h</text><text x="530" y="250" font-size="16" fill="${INK}">h：从液面往下</text><text x="530" y="274" font-size="16" fill="${INK}">量的深度</text></g></g>
</svg>`,steps:[
{say:'钉子尖朝下，一按就扎进木头；钉帽朝下，怎么按都扎不进。压力一样，【受力面积越小】，压力的作用效果越明显。'},
{say:'压力的作用效果用【压强】表示：p 等于 F 除以 S。压强的单位是帕斯卡，简称帕，1 帕等于 1 牛每平方米。注意面积一定要用平方米。',cap:'p = F / S'},
{say:'想增大压强：增大压力，或者减小受力面积，比如把刀磨锋利。想减小压强：减小压力，或者增大受力面积，比如书包带做得宽、坦克装履带。'},
{say:'液体内部也有压强。容器侧面越深的小孔，水喷得越远，说明液体压强【随深度增加而增大】。同一深度，液体向各个方向的压强相等。'},
{say:'液体压强的公式是 p 等于 ρ g h，h 是从液面往下量的深度。所以拦河坝要修成上窄下宽。'}]},
cards:[
{t:'压强公式',f:'p = F / S',b:'单位：帕斯卡（Pa），1 Pa = 1 N/m²。<br>面积换算：1 cm² = 10⁻⁴ m²。',tip:'水平面上静止的物体，压力 F = 重力 G。'},
{t:'增大和减小压强',b:'<b>增大</b>：增大压力；减小受力面积（磨刀、图钉尖、针头细）。<br><b>减小</b>：减小压力；增大受力面积（书包带宽、铁轨下铺枕木、坦克履带）。'},
{t:'液体压强',f:'p = ρgh',b:'液体内部向各个方向都有压强；同一深度各方向压强相等；深度越大压强越大；还与液体密度有关。'}],
w:'press',
ex:[
{t:'题型一：人站在地上的压强',q:'一个人重 600 N，双脚站立时与地面的总接触面积是 0.04 m²。他对地面的压强是多少？单脚站立时呢？',s:[['水平地面上，压力 F = G = 600 N。',''],['双脚：p = F / S = 600 N ÷ 0.04 m² = 15000 Pa。',''],['单脚：面积变成一半 0.02 m²，p = 600 ÷ 0.02 = 30000 Pa。','压力不变，面积减半，压强加倍。']],a:'15000 Pa；30000 Pa。',m:'面积一定要用 m²。'},
{t:'题型二：液体压强',q:'水深 2 m 处，水产生的压强是多少？（ρ水 = 1.0×10³ kg/m³，g 取 10 N/kg）',s:[['p = ρgh。','h 是从水面往下的深度：2 m。'],['p = 1.0×10³ kg/m³ × 10 N/kg × 2 m = 2×10⁴ Pa。','']],a:'2×10⁴ Pa（20000 Pa）',m:''}],
traps:[['压强计算时面积直接用 cm²。','必须换成 m²：1 cm² = 0.0001 m²。'],['压力就是重力。','只有物体放在水平面上、只受重力和支持力时，压力大小才等于重力。']],
qs:[
{t:'mc',q:'下列做法中，为了减小压强的是（　）',o:['菜刀磨得很锋利','书包带做得很宽','图钉尖做得很尖','注射器针头很细'],a:1},
{t:'num',q:'100 N 的压力作用在 0.5 m² 的面积上，压强是多少 Pa？',a:'200',u:'Pa'},
{t:'num',q:'一块砖重 20 N，平放时与地面接触面积是 0.02 m²，它对地面的压强是多少 Pa？',a:'1000',u:'Pa'},
{t:'mc',q:'拦河坝修成上窄下宽的形状，是因为（　）',o:['液体压强随深度增加而增大','可以节约材料','看起来好看','水的重力大'],a:0},
{t:'num',q:'水深 3 m 处，水产生的压强是多少 Pa？（ρ水=1.0×10³ kg/m³，g 取 10 N/kg）',a:'30000',u:'Pa'},
{t:'tf',q:'同一深度处，液体向各个方向的压强相等。',a:true}]};

XX.reg({id:'wl',
intro:'杭州初中的物理在《科学》（浙教版）里。这本书只讲物理部分：八上的声、光、电，还有七年级学过的密度、速度和力。每一课都有会动的实验动画。',
notice:'八上新教材的物理在第 1 章（声和光）和第 3 章（电路探秘）。期末先学“八年级上册”那一组，寒假再补“七年级”那一组。',
exam:{g:'八上',t:'八上期末模拟卷（物理部分）',n:20},
css:CSS,widgets:W,
wt:{circuit:'电路实验台',rheo:'滑动变阻器',ohm:'欧姆定律实验',sound:'声音实验室',mirror:'镜子实验',refract:'折射实验',lens:'凸透镜成像',density:'密度小实验',speed:'赛跑实验',press:'砖块压海绵'},
grades:[
{g:'八上',t:'八年级上册',note:'期末重点',units:[
{t:'第 3 章 电路探秘',ls:[LS.charge,LS.amp,LS.res,LS.volt,LS.ohm,LS.calc]},
{t:'第 1 章 对环境的察觉（声和光）',ls:[LS.sound,LS.reflect,LS.refract,LS.lens]}]},
{g:'七年级',t:'补基础：七年级学过的',note:'寒假补',units:[
{t:'物质的特性',ls:[LS.density]},
{t:'运动和力',ls:[LS.speed,LS.force]}]},
{g:'预习',t:'预习：八下和九年级',note:'提前看看',units:[
{t:'八年级下册',ls:[LS.press,'大气压强','浮力']},
{t:'九年级',ls:['电功和电功率','杠杆和滑轮','功、功率和机械能']}]}]});
})();
