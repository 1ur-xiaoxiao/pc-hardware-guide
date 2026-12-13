const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const symbols = {
  book:'<path d="M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1Zm0 0v14"/>',
  compass:'<circle cx="12" cy="12" r="9.6"/><path d="m16.6 7.4-3 6.2-6.2 3 3-6.2z"/>',
  blocks:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  game:'<path d="M8 5.5h8c3.7 0 4.6 3.5 5.8 10.6.6 3.6-2.5 4.6-4.5 2l-2-2.5H8.7l-2 2.5c-2 2.6-5.1 1.6-4.5-2C3.4 9 4.3 5.5 8 5.5Z"/><path d="M6 10.8h4m-2-2v4m7.2-1.1h.2m2-2.1h.2"/>',
  briefcase:'<rect x="2.5" y="7" width="19" height="13.5" rx="2"/><path d="M8 7V4.5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1V7M3 12c5 2 13 2 18 0m-9 0v3"/>',
  code:'<path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16"/>',
  film:'<rect x="2.5" y="3" width="19" height="18" rx="2"/><path d="m10 9 5 3-5 3ZM6 3v18M18 3v18M3 8h3m-3 4h3m-3 4h3M18 8h3m-3 4h3m-3 4h3"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  help:'<circle cx="12" cy="12" r="9.5"/><path d="M9.3 9a2.7 2.7 0 1 1 4.2 2.2c-1 .7-1.5 1-1.5 2.2m0 3.2v.2"/>',
  info:'<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5m0-9v.2"/>',
  plus:'<path d="M5 12h14M12 5v14"/>',
  check:'<path d="m4 12 5.2 5.5L20 6.7"/>',
  list:'<path d="M5 4h14a1 1 0 0 1 1 1v15H4V5a1 1 0 0 1 1-1ZM8 9h8M8 13h8M8 17h4"/>'
};
function icon(name) {
  return '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+symbols[name]+'</svg>';
}
all('[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));

const menu=$('#menu'), nav=$('#navigation');
function toggleNav(open) {
  nav.classList.toggle('shown',open);
  menu.setAttribute('aria-expanded',open);
  menu.setAttribute('aria-label', open?'收起导航':'展开导航');
  menu.innerHTML=icon(open?'close':'menu');
}
menu.onclick=()=>toggleNav(menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{ if(!e.composedPath().includes(menu)&&nav.classList.contains('shown')) toggleNav(false); });
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('shown')){ toggleNav(false); menu.focus(); }});
const sections=all('main section');
const navlinks=all('nav a');
let sectionId;
function markNav() {
  let current=sections.filter(section=>section.getBoundingClientRect().top<=window.innerHeight*.3).at(-1) || sections[0];
  if(window.scrollY<5) current=sections[0];
  else if(window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-3)current=sections.at(-1);
  if(current.id===sectionId) return;
  sectionId=current.id;
  navlinks.forEach(a=>a.hash==='#'+sectionId?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
}
addEventListener('scroll',markNav,{passive:true});
addEventListener('resize',markNav);

// Coordinates use the diagram's 720 x 520 design space.
const points = [
  [0,'处理器','CPU',67,98,214,325,175],
  [2,'内存','RAM',658,87,482,388,146],
  [1,'显卡','GPU',53,247,165,251,294],
  [6,'散热风扇','',667,223,607,533,187],
  [5,'电源','PSU',72,412,161,220,391],
  [7,'机箱','',663,418,600,457,444]
];
$('#hotspots').innerHTML=points.map(([id,title,abbr,x,y,k,x2,y2])=>{
  const turn=k+Math.sign(x2-x)*Math.abs(y2-y);
  return `<div class="hot">
    <button class="pin" data-part="${id}" style="left:${x/7.2}%;top:${y/5.2}%" aria-label="了解${title} ${abbr}">${title}${abbr?`<span>${abbr}</span>`:''}</button>
    <svg viewBox="0 0 720 520" aria-hidden="true" class="leader">
      <path d="M${x},${y}H${k}L${turn},${y2}H${x2}"/>
      <circle class="ping" cx="${x2}" cy="${y2}" r="13"/>
      <circle class="dot" cx="${x2}" cy="${y2}" r="6.7"/>
    </svg>
    <button class="hit" data-part="${id}" style="left:${x2/7.2}%;top:${y2/5.2}%" aria-label="${title}位置" tabindex="-1"></button>
  </div>`;
}).join('');
$('#parts').innerHTML=hardware.map((part,i)=>`
  <button class="part" data-part="${i}" aria-label="了解${part.name} ${part.code}">
    <span class="part-art"><img src="${part.id}.webp" loading="lazy" alt=""></span>
    <span class="part-text"><b>${part.name}</b><span class="abbr">${part.code}</span></span>
    <span class="summary">${part.summary}</span>
    <span class="more">${icon('plus')}</span>
  </button>`).join('');
all('[data-filter]').forEach(btn=>btn.onclick=()=>{
  const group=btn.dataset.filter;
  all('[data-filter]').forEach(item=>item.setAttribute('aria-pressed',item===btn));
  all('.part').forEach(card=>card.hidden=!(group==='all'||group.split(',').includes(card.dataset.part)));
  $('#filter-result').textContent='共显示 '+all('.part:not([hidden])').length+' 个部件';
  markNav();
});
const modal=$('#modal'), body=$('#modal-body');
const closeBtn=$('#close');
let focusBack;
function showDialog(symbol,category,html) {
  $('#topic').innerHTML=icon(symbol)+category;
  body.innerHTML=html;
  if(!modal.open) {
    focusBack=document.activeElement;
    document.documentElement.classList.add('locked');
    modal.showModal();
    closeBtn.focus({preventScroll:true});
  } else {
    const heading=$('#modal-title');
    heading.setAttribute('tabindex','-1');
    heading.focus({preventScroll:true});
  }
  body.scrollTop=0;
}
closeBtn.onclick=()=>modal.close();
modal.addEventListener('close',()=>{
  document.documentElement.classList.remove('locked');
  focusBack?.focus({preventScroll:true});
});
modal.addEventListener('click',e=>{
  if(e.target!==modal)return;
  const r=modal.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
});
function openPart(i,review=false) {
  const p=hardware[i], next=(i+1)%hardware.length;
  showDialog('blocks','硬件图鉴',`
    <div class="detail-head">
      <div><h2 id="modal-title">${p.name} <span class="abbr">${p.code}</span></h2><p>${p.formal}</p></div>
      <img src="${p.id}.webp" alt="${p.name}示意图">
    </div>
    <div class="detail-copy">
      <h3>它负责什么？</h3><p>${p.job}</p>
      <h3>在主机里怎么找？</h3><p>${p.look}</p>
      <h3>挑选时看什么？</h3><p>${p.buy}</p>
      <aside>${icon('info')}<p>${p.tip}</p></aside>
    </div>
    <div class="actions"><button class="btn light" id="end-detail">${review?'返回成绩':'关闭'}</button><button class="btn dark" data-part="${next}">接着看${hardware[next].name}</button></div>
  `);
  $('#end-detail').onclick=review?showScore:()=>modal.close();
}
document.addEventListener('click',e=>{
  const btn=e.target.closest('[data-part]');
  if(btn)openPart(Number(btn.dataset.part),!!btn.closest('.review'));
});

$('#targets').innerHTML=scenarios.map((s,i)=>`<button data-scene="${i}" aria-pressed="false">${icon(s.icon)}${s.label}</button>`).join('');
function chooseScenario(i) {
  const s=scenarios[i];
  all('[data-scene]').forEach((b,n)=>b.setAttribute('aria-pressed',i===n));
  $('#picks').innerHTML=`<h3>${s.title}</h3><p>${s.intro}</p><dl>${s.specs.map(([t,d])=>`<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>`;
}
all('[data-scene]').forEach((b,i)=>b.onclick=()=>chooseScenario(i));
chooseScenario(0);
$('#questions').innerHTML=questions.map(([q,a])=>`<details><summary>${q}${icon('plus')}</summary><p>${a}</p></details>`).join('');
markNav();

const sources=[
  ['英特尔','游戏电脑的硬件选择与组装','https://www.intel.cn/content/www/cn/zh/gaming/resources/how-to-build-a-gaming-pc.html'],
  ['金士顿','内存与存储器之间有什么区别？','https://www.kingston.com/cn/blog/pc-performance/difference-between-memory-storage'],
  ['华硕','如何查询主板支持的处理器与内存（英文）','https://www.asus.com/global/support/faq/1043883/'],
  ['英特尔','哪些部件会限制电脑性能？','https://www.intel.cn/content/www/cn/zh/gaming/resources/what-is-bottlenecking-my-pc.html']
];
$('#sources').onclick=()=>showDialog('book','延伸阅读',`<h2 id="modal-title">参考资料</h2><p class="subtitle">以下厂商资料需要联网查看。主机插图为教学示意，具体位置与兼容规格以产品手册为准。</p><ul class="sources">${sources.map(([name,title,url])=>`<li><strong>${name}</strong><a href="${url}" target="_blank" rel="noopener noreferrer">${title}</a></li>`).join('')}</ul>`);

let step=0, answers=[];
function startQuiz() { step=0; answers=[]; renderQuiz(); }
all('[data-quiz]').forEach(b=>b.onclick=startQuiz);
function renderQuiz() {
  const item=quiz[step];
  showDialog('game','知识小测',`
    <div class="meter"><span>第 ${step+1} / ${quiz.length} 题</span><progress value="${step+1}" max="${quiz.length}"></progress></div>
    <h2 id="modal-title" class="question">${item.q}</h2>
    <div class="options">${item.options.map((opt,i)=>`<button data-choice="${i}"><span>${'ABC'[i]}</span>${opt}</button>`).join('')}</div>
    <div role="status" id="feedback"></div>
    <div class="actions"><button class="btn dark" disabled id="next">${step===quiz.length-1?'查看成绩':'下一题'}</button></div>
  `);
  const opts=all('[data-choice]');
  const next=$('#next');
  opts.forEach((opt,index)=>opt.onclick=()=>{
    if(answers.length>step)return;
    answers.push(index);
    const good=index===item.correct;
    opts.forEach((b,i)=>{
      b.disabled=true;
      if(i===item.correct){b.classList.add('correct');b.insertAdjacentHTML('beforeend',icon('check'));}
      else if(i===index){b.classList.add('wrong');b.insertAdjacentHTML('beforeend',icon('close'));}
    });
    const feedback=$('#feedback');
    feedback.innerHTML=`<h3>${good?'答对了！':'正确答案是 '+ 'ABC'[item.correct]}</h3><p>${item.why}</p>`;
    next.disabled=false;
    next.focus({preventScroll:true});
    next.scrollIntoView({block:'nearest'});
  });
  next.onclick=()=>{if(answers.length===step)return;step++; if(step===quiz.length)showScore();else renderQuiz();};
}
function showScore() {
  const wrong=quiz.filter((q,i)=>answers[i]!==q.correct);
  showDialog('game','知识小测',`<h2 id="modal-title">答对了 <em>${quiz.length-wrong.length} / ${quiz.length}</em> 题</h2>
    <p class="subtitle">${wrong.length?'点击下列部件，再看一遍相关知识。':'全部答对！现在试着用自己的话，解释一下内存和硬盘的区别吧。'}</p>
    <div class="review">${wrong.map(q=>`<button data-part="${q.part}"><b>${hardware[q.part].name}</b><span>${q.why}</span></button>`).join('')}</div>
    <div class="actions"><button class="btn light" id="finish">完成</button><button id="retry" class="btn dark">再测一次</button></div>`);
  $('#finish').onclick=()=>modal.close();
  $('#retry').onclick=startQuiz;
}
