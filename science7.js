/* ================= Year 7 science · 科学 (Key Stage 3, National Curriculum in England) =================
   Questions and key facts come from science-bank.js (tools/build_science.py): 14 units in course order —
   cells, reproduction, muscles & bones, ecosystems, mixtures, acids & alkalis, particles, atoms & elements,
   energy, electricity, forces, sound, light, space.
   Every day (must-do block "sci7"): a key-facts card for the current unit (can be read aloud), then 15 questions
   in the maths player — 10 from the current unit, 5 from earlier units (wrong answers first). The current unit
   is the first one not yet mostly done (80% of its questions answered, 70% of those right the last time).
   Answers are saved like maths answers (book.maths.q, hist), so mistakes go to 错题本 and the parent page shows
   them; the day's count is book.maths.log["sc:<date>"] (maths.js), kept out of the maths accuracy. */
"use strict";
const SCI_DAY=15, SCI_NEW=10;
if(typeof MQ!=="undefined")SCIENCE.forEach(q=>{MQ[q.id]=q;});
const sciIds=u=>SCIENCE.filter(q=>q.t===u).map(q=>q.id);
function sciUnitState(u){const st=MB().q,ids=sciIds(u),seen=ids.filter(id=>st[id]),right=seen.filter(id=>st[id].ok);
  return {n:ids.length,seen:seen.length,right:right.length,done:seen.length>=Math.ceil(ids.length*.8)&&right.length>=Math.ceil(seen.length*.7)};}
function sciUnit(){
  const u=SCI_TOPICS.find(t=>!sciUnitState(t).done); if(u)return u;
  // all units done: the weakest one comes round again
  return SCI_TOPICS.slice().sort((a,b)=>{const A=sciUnitState(a),B2=sciUnitState(b);return A.right/Math.max(1,A.seen)-B2.right/Math.max(1,B2.seen);})[0];
}
function sciSet(){
  const st=MB().q, t=today(), u=sciUnit(), notToday=id=>!(st[id]&&st[id].last===t), old=id=>(st[id]&&st[id].u)||0;
  const pick=(ids,n)=>{const w=shuffle(ids.filter(id=>st[id]&&st[id].ok===false&&notToday(id))),f=shuffle(ids.filter(id=>!st[id])),
    s=ids.filter(id=>st[id]&&st[id].ok!==false&&notToday(id)).sort((a,b)=>old(a)-old(b));return [...w,...f,...s].slice(0,n);};
  const before=SCI_TOPICS.slice(0,Math.max(0,SCI_TOPICS.indexOf(u))).flatMap(sciIds);
  let ids=pick(sciIds(u),before.length?SCI_NEW:SCI_DAY); // the first unit: all from it (nothing earlier to review yet)
  if(before.length)ids=ids.concat(pick(before,SCI_DAY-ids.length));
  if(ids.length<SCI_DAY)ids=ids.concat(pick(sciIds(u).filter(id=>!ids.includes(id)),SCI_DAY-ids.length));
  return shuffle(ids.slice(0,SCI_NEW)).concat(ids.slice(SCI_NEW));
}
function sciStatus(t=today()){const g=mLog("sc:"+t)||{n:0,r:0},u=sciUnit();
  return {done:g.n>=SCI_DAY,p:Math.min(1,g.n/SCI_DAY),sub:`${Math.min(SCI_DAY,g.n)} of ${SCI_DAY} · ${u}`,acc:g.n?{r:g.r,n:g.n}:null};}

/* ---------- key-facts card, then the questions ---------- */
function sciEl(){
  let el=document.getElementById("sciOv"); if(el)return el;
  if(!document.getElementById("sciCss")){const s=document.createElement("style");s.id="sciCss";s.textContent=
    `#sciOv{position:fixed;inset:0;z-index:30;background:var(--bg);display:flex;flex-direction:column}#sciOv[hidden]{display:none}#sciOv .s-body{flex:1;overflow:auto;padding:16px;max-width:680px;margin:0 auto;width:100%}
     .sci-area{display:inline-block;font-size:13px;font-weight:700;padding:2px 10px;border-radius:99px;background:var(--chip,#eef2f7)}
     .sci-facts{margin:12px 0;padding:0;list-style:none}.sci-facts li{background:var(--card,#fff);border:1px solid var(--line,#ddd);border-radius:12px;padding:10px 12px;margin:8px 0;line-height:1.45}
     .sci-units{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}.sci-units span{font-size:12px;padding:3px 8px;border-radius:99px;border:1px solid var(--line,#ddd)}.sci-units span.done{background:#e6f4ea;border-color:#9ad0a8}.sci-units span.now{background:#1565c0;color:#fff;border-color:#1565c0}`;
    document.head.appendChild(s);}
  el=document.createElement("section"); el.id="sciOv"; el.hidden=true; el.setAttribute("aria-label","Science");
  el.innerHTML=`<div class="s-top"><button class="icon-btn" id="sciClose" aria-label="Close">${ic("x")}</button><span class="s-label">Science · 科学</span></div><div class="s-body" id="sciBody"></div>`;
  document.body.appendChild(el); el.querySelector("#sciClose").onclick=sciClose; return el;
}
function sciClose(){if(typeof stopAudio==="function")stopAudio();window.__busy=false;sciEl().hidden=true;document.body.style.overflow="";if(typeof render==="function")render();}
function sciLaunch(){
  const u=sciUnit(), F=SCI_FACTS[u]||[], s=sciUnitState(u), g=mLog("sc:"+today())||{n:0};
  window.__busy=true; sciEl().hidden=false; document.body.style.overflow="hidden";
  $("#sciBody").innerHTML=`<span class="sci-area">${esc(SCI_AREA[u]||"Science")}</span>
    <h2 style="margin:8px 0 2px">${esc(u)}</h2>
    <div class="muted small">Unit ${SCI_TOPICS.indexOf(u)+1} of ${SCI_TOPICS.length} · ${s.seen} of ${s.n} questions answered${s.seen?` · ${s.right} right`:""}</div>
    <p style="margin:12px 0 4px"><b>Key facts — read them first</b> <span class="muted small">先读重点，再做题</span></p>
    <ul class="sci-facts">${F.map(f=>`<li>${esc(f)}</li>`).join("")}</ul>
    <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn" id="sciRead">🔊 Read aloud</button>
      <button class="btn primary" id="sciGo">${g.n>=SCI_DAY?"More questions":`Start: ${SCI_DAY-Math.min(SCI_DAY,g.n)} questions`}</button></div>
    <div class="muted small" style="margin-top:14px">All units:</div>
    <div class="sci-units">${SCI_TOPICS.map(t=>`<span class="${t===u?"now":sciUnitState(t).done?"done":""}">${esc(t)}</span>`).join("")}</div>`;
  $("#sciRead").onclick=e=>readAloud(F.join(" "),e.currentTarget);
  $("#sciGo").onclick=()=>{const M=MB();M.log["sf:"+today()]={u:Date.now(),unit:u};if(typeof stopAudio==="function")stopAudio();
    sciEl().hidden=true; openMaths({kind:"topic",topic:`Science · ${u}`,ids:sciSet()});};
}

/* ---------- Help (teach.js) for a science question: the matching key fact, a nudge, then the explanation ---------- */
function sciSteps(q){
  const words=t=>new Set(String(t).toLowerCase().match(/[a-z]{4,}/g)||[]), Q=words(q.q+" "+(q.k==="c"?q.c[q.a]:"")+" "+(q.w||""));
  const F=(SCI_FACTS[q.t]||[]).map(f=>({f,s:[...words(f)].filter(w=>Q.has(w)).length})).sort((a,b)=>b.s-a.s);
  const fact=F.length&&F[0].s?F[0].f:(SCI_FACTS[q.t]||[])[0]||"";
  return [fact?`Remember: ${fact}`:`Think about what you learned in “${q.t}”.`,
    q.k==="c"?"Now read each choice again. Which one matches this fact? 再读一遍选项，哪一个和这条重点一致？":"Use the formula from the key facts and work it out. 用重点里的公式算一算。",
    q.w||""].filter(Boolean);
}

