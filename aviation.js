/* ================= Aviation Knowledge · 航空知识 (Candy's site only) =================
   The lessons are in aviation-data.js. How she learns here:
   - Lessons open one after another (the next one unlocks when the last quiz is passed): simple to advanced,
     with a pilot rank for each 3 lessons passed (Cadet → Student pilot → First officer → Captain → Chief pilot).
   - Each lesson: short explanations, interactive diagrams and simulations (AVW below), a "predict first" question
     before each key idea, and a safe experiment to try at home.
   - Quiz: 5 questions drawn from the lesson's pool, 4 right to pass. A wrong choice is explained (what that choice
     shows she was thinking), with the right idea and the step to look back at. Not passed: read the lesson again;
     the quiz opens again after 10 minutes, with other questions.
   - Flight check (spaced review): every question answered comes back after 1, 3, 7, 16 and 35 days while it is
     remembered; a wrong one comes back the next day. Up to 6 a day.
   Saved with her book: book.maths.q["av:<lesson>-<n>"] (answers and review dates), book.maths.log["avl:<lesson>"]
   (best quiz, passed) and book.maths.log["av:<date>"] (today's count: the optional must-do block "avi"). Every answer
   also goes into the day's history (hist, s:"Aviation") for the parent page. Not part of the maths accuracy. */
"use strict";
const AVB={lesson:4,per:2,max:10}; // bonus minutes, the same rule as crewdeck bonus.js AVI_DEF
function avBonusNow(){const b=typeof BONUS!=="undefined"&&BONUS&&BONUS.today&&BONUS.d===today()?BONUS.today:null;if(!b||!b.avAll)return "";return b.avWait?`Today: ${b.avAll} min waiting for the must-do. 今天 ${b.avAll} 分等必做完成后计入。`:`Today: <b>+${b.av} min</b> from aviation. 今天航空知识 +${b.av} 分。`;}
const AV_PASS=.8, AV_QN=5, AV_GAP=10*60e3, AV_INT=[1,3,7,16,35], AV_DAY=5, AV_REVIEW=6;
const AVQ={}; AV_LESSONS.forEach((L,li)=>L.quiz.forEach(q=>{AVQ[L.id+"-"+q.id]={...q,key:L.id+"-"+q.id,L:L.id,li};}));
let AV=null; // {view:"home"|"lesson"|"quiz", li, s, quiz:{keys,i,first,res,ans,kind}}
const avM=()=>MB();
const avLog=k=>(avM().log||{})[k];
const avPassed=id=>!!(avLog("avl:"+id)||{}).pass;
const avNPassed=()=>AV_LESSONS.filter(L=>avPassed(L.id)).length;
const avRank=()=>{const n=avNPassed();let r=AV_RANKS[0];for(const x of AV_RANKS)if(n>=x[0])r=x;return r;};
const avOpen=li=>li===0||avPassed(AV_LESSONS[li-1].id);
const avNext=()=>AV_LESSONS.findIndex(L=>!avPassed(L.id));
function avDue(t=today()){
  const st=avM().q, out=[];
  for(const [k,s] of Object.entries(st)){if(!k.startsWith("av:")||!s)continue;const key=k.slice(3);if(!AVQ[key])continue;
    if(s.due&&s.due<=t&&(s.last||"")<t)out.push([key,s.due]);}
  return out.sort((a,b)=>a[1]<b[1]?-1:1).map(x=>x[0]);
}
function avStatus(t=today()){const g=avLog("av:"+t)||{n:0,r:0},n=g.n||0;
  return {done:n>=AV_DAY,p:Math.min(1,n/AV_DAY),sub:`${Math.min(AV_DAY,n)} of ${AV_DAY} questions · a lesson quiz or flight check`,acc:n?{r:g.r||0,n}:null};}
/* ---------- the home-page card ---------- */
function aviCard(){
  if(typeof Store==="undefined"||!Store.book)return "";
  const n=avNPassed(), r=avRank(), nx=avNext(), due=avDue().length, L=nx>=0?AV_LESSONS[nx]:null;
  return `<div class="card maths-card av-card"><div class="badge lg" style="font-size:28px">✈️</div>
    <div class="grow stack tight" style="gap:4px"><span class="kind-tag">Aviation Knowledge · 航空知识</span>
      <h3 style="margin:0">${L?`Lesson ${nx+1}: ${esc(L.t)}`:"All 12 lessons passed!"}</h3>
      <div class="muted small">${esc(r[1])} ${esc(r[2])} · ${n} of ${AV_LESSONS.length} lessons passed${due?` · ${due} to review in a flight check`:""}</div></div>
    <button class="btn primary" data-avopen>${due&&!L?"Flight check":"Open"}</button></div>`;
}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-avopen]");if(!b)return;e.preventDefault();avLaunch();});
function avLaunch(){AV={view:"home"};window.__busy=true;avEl().hidden=false;document.body.style.overflow="hidden";avRender();}
function avClose(){AV=null;avStop();window.__busy=false;avEl().hidden=true;document.body.style.overflow="";try{Store.save();}catch(e){}if(typeof render==="function")render();}
let AV_RAF=0; const avStop=()=>{if(AV_RAF)cancelAnimationFrame(AV_RAF);AV_RAF=0;};
function avEl(){
  let el=document.getElementById("avOv"); if(el)return el;
  const s=document.createElement("style"); s.textContent=AV_CSS; document.head.appendChild(s);
  el=document.createElement("section"); el.id="avOv"; el.hidden=true; el.setAttribute("aria-label","Aviation Knowledge");
  el.innerHTML=`<div class="av-top"><button class="icon-btn" id="avX" aria-label="Close">✕</button><b id="avTitle">Aviation Knowledge</b><span class="grow"></span><span class="muted small" id="avRank"></span></div><div class="av-body" id="avBody"></div>`;
  document.body.appendChild(el); el.querySelector("#avX").onclick=avClose; return el;
}
const AV_CSS=`#avOv{position:fixed;inset:0;z-index:30;background:var(--bg,#f4f6fb);display:flex;flex-direction:column}#avOv[hidden]{display:none}
#avOv .av-top{display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid var(--line,#e3e7ee);background:var(--card,#fff)}#avOv .grow{flex:1}
#avOv .av-body{flex:1;overflow:auto;padding:16px;max-width:720px;margin:0 auto;width:100%;box-sizing:border-box}
.av-unit{margin:18px 0 6px;font-weight:800;font-size:18px}.av-l{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:var(--card,#fff);border:1px solid var(--line,#e3e7ee);border-radius:14px;padding:12px;margin:6px 0;font:inherit;cursor:pointer}
.av-l[disabled]{opacity:.5;cursor:default}.av-l .n{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:#e8eefb;font-weight:700;flex:none}.av-l.ok .n{background:#1f9d55;color:#fff}.av-l.now{border-color:#1d63c9;box-shadow:0 0 0 2px #1d63c933}
.av-step{background:var(--card,#fff);border:1px solid var(--line,#e3e7ee);border-radius:16px;padding:16px;line-height:1.55;font-size:17px}.av-step h2{margin:0 0 8px;font-size:22px}.av-step p{margin:8px 0}
.av-zh{color:#667;font-size:14px;margin-top:8px}.av-dots{display:flex;gap:5px;justify-content:center;margin:10px 0}.av-dots i{width:9px;height:9px;border-radius:50%;background:#cfd6e3}.av-dots i.on{background:#1d63c9}
.av-nav{display:flex;justify-content:space-between;gap:10px;margin-top:14px}.av-opt{display:block;width:100%;text-align:left;margin:8px 0;padding:12px 14px;border-radius:12px;border:1px solid var(--line,#d5dbe6);background:var(--card,#fff);font:inherit;font-size:16px;cursor:pointer}
.av-opt.right{background:#e6f6ec;border-color:#1f9d55}.av-opt.wrong{background:#fdecec;border-color:#d64545}.av-opt[disabled]{cursor:default}
.av-fb{border-radius:12px;padding:10px 12px;margin:10px 0;line-height:1.45}.av-fb.ok{background:#e6f6ec}.av-fb.bad{background:#fff3e0}.av-home{background:#eef7ff;border:1px dashed #7fb0e6;border-radius:12px;padding:12px;margin-top:6px}
.av-w{margin:12px 0;background:#f7faff;border:1px solid #dbe6f5;border-radius:14px;padding:10px}.av-w svg{width:100%;height:auto;display:block}.av-w input[type=range]{width:100%}
.av-w .row2{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:6px 0}.av-w .lbl{font-size:14px;color:#445}.av-w .out{font-size:15px;line-height:1.45;margin-top:6px}
.av-w button.ctl{padding:8px 10px;border-radius:10px;border:1px solid #c9d4e6;background:#fff;font:inherit;font-size:14px;cursor:pointer}.av-w button.ctl.on{background:#1d63c9;color:#fff;border-color:#1d63c9}
.av-part{cursor:pointer}.av-part:hover,.av-part.hl{filter:brightness(.85)}.av-flow{stroke-dasharray:7 9;animation:avflow 1s linear infinite}@keyframes avflow{to{stroke-dashoffset:-32}}
.av-bob{animation:avbob 3s ease-in-out infinite}@keyframes avbob{50%{transform:translateY(-4px)}}.av-t{transition:transform .6s ease}
.av-tok{display:inline-block;margin:3px;padding:6px 8px;border-radius:8px;background:#fff;border:1px solid #c9d4e6;font-family:ui-monospace,Menlo,monospace;cursor:pointer}.av-tok.on{background:#1d63c9;color:#fff}
.av-score{font-size:42px;font-weight:800;text-align:center}.av-bar{height:10px;border-radius:6px;background:#e3e8f0;overflow:hidden}.av-bar b{display:block;height:100%;background:#1d63c9}`;
function avRender(){
  avStop(); const body=document.getElementById("avBody"); if(!body||!AV)return;
  const r=avRank(); document.getElementById("avRank").textContent=`${r[1]} · ${r[2]}`;
  if(AV.view==="home")return avHome(body);
  if(AV.view==="lesson")return avLesson(body);
  if(AV.view==="quiz")return avQuiz(body);
}
/* ---------- home ---------- */
function avHome(body){
  document.getElementById("avTitle").textContent="Aviation Knowledge · 航空知识";
  const n=avNPassed(), due=avDue(), nx=avNext(), g=avLog("av:"+today())||{n:0};
  let h=`<div class="av-step"><h2>✈️ How do aeroplanes fly?</h2>
    <p>Learn the science of flight step by step: the parts of an aeroplane, the four forces, how wings make lift, how pilots control the aeroplane, and the weather pilots need to understand.</p>
    <div class="av-bar"><b style="width:${n/AV_LESSONS.length*100}%"></b></div><div class="muted small" style="margin-top:4px">${n} of ${AV_LESSONS.length} lessons passed · today ${g.n||0} question${(g.n||0)===1?"":"s"} answered</div>
    <div class="row2" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">${nx>=0?`<button class="btn primary" data-avl="${nx}">${avLog("avl:"+AV_LESSONS[nx].id)?"Continue":"Start"} lesson ${nx+1}</button>`:""}
      ${due.length?`<button class="btn" id="avRev">🧭 Flight check: ${Math.min(AV_REVIEW,due.length)} to review</button>`:`<span class="muted small">No flight check due today. 今天没有要复习的题。</span>`}</div>
    <div class="av-home" style="margin-top:10px">⭐ <b>Bonus minutes:</b> pass a new lesson <b>+${AVB.lesson}</b> · flight check <b>+1</b> for every ${AVB.per} right · up to ${AVB.max} a day. They count once today’s must-do is 80% done. ${avBonusNow()}<div class="av-zh">奖励时间：新过关一课 +${AVB.lesson} 分，复习每答对 ${AVB.per} 题 +1 分，每天最多 ${AVB.max} 分；今天的必做完成 80% 后计入。</div></div>
    <div class="av-zh">每课：先学、动手试、先猜再学，最后小测（5 题对 4 题过关，过关才解锁下一课）。学过的题会隔 1、3、7、16、35 天再出现，帮你牢牢记住。</div></div>`;
  for(const U of AV_UNITS){h+=`<div class="av-unit">${U.icon} ${esc(U.t)} <span class="muted small">${esc(U.zh)}</span></div>`;
    AV_LESSONS.forEach((L,li)=>{if(L.u!==U.id)return;const ok=avPassed(L.id),open=avOpen(li),lg=avLog("avl:"+L.id);
      h+=`<button class="av-l ${ok?"ok":""} ${li===nx?"now":""}" data-avl="${li}" ${open?"":"disabled"}><span class="n">${ok?"✓":li+1}</span><span style="flex:1"><b>${esc(L.t)}</b><br><span class="muted small">${esc(L.zh)}${lg&&lg.n?` · best ${lg.r}/${lg.n}`:""}${open?"":" · 🔒 pass the lesson before"}</span></span></button>`;});}
  body.innerHTML=h;
  body.querySelectorAll("[data-avl]").forEach(b=>b.onclick=()=>{AV={view:"lesson",li:+b.dataset.avl,s:0,pred:{}};avRender();body.scrollTop=0;});
  const rv=document.getElementById("avRev"); if(rv)rv.onclick=()=>avStartQuiz("review");
}
/* ---------- a lesson ---------- */
function avLesson(body){
  const L=AV_LESSONS[AV.li], S=L.steps[AV.s], n=L.steps.length, last=AV.s===n-1;
  document.getElementById("avTitle").textContent=`Lesson ${AV.li+1}: ${L.t}`;
  const pr=S.pr, answered=pr&&AV.pred[AV.s]!=null;
  let h=`<div class="av-dots">${L.steps.map((x,i)=>`<i class="${i<=AV.s?"on":""}"></i>`).join("")}</div><div class="av-step">
    <h2>${S.pr?"🤔 ":S.home?"🏠 ":S.w?"🛠️ ":""}${esc(S.h)}</h2>${(S.p||[]).map(p=>`<p>${p}</p>`).join("")}`;
  if(S.w)h+=`<div class="av-w" id="avW"></div>`;
  if(S.home)h+=`<div class="av-home"><b>Try it at home</b> (ask an adult first)<p style="margin:6px 0 0">${S.home}</p></div>`;
  if(pr){h+=`<p><b>${esc(pr.q)}</b></p><div class="muted small">Make a guess first: it is fine to be wrong. Thinking first helps you remember. 先猜一猜，猜错也没关系。</div>
    ${pr.c.map((c,i)=>`<button class="av-opt ${answered&&i===pr.a?"right":""} ${answered&&AV.pred[AV.s]===i&&i!==pr.a?"wrong":""}" data-avp="${i}" ${answered?"disabled":""}>${esc(c)}</button>`).join("")}
    ${answered?`<div class="av-fb ${AV.pred[AV.s]===pr.a?"ok":"bad"}"><b>${AV.pred[AV.s]===pr.a?"Good thinking!":"Interesting guess. Here is what really happens:"}</b> ${pr.ex}</div>`:""}`;}
  if(S.zh)h+=`<div class="av-zh">${esc(S.zh)}</div>`;
  h+=`<div class="av-nav"><button class="btn" id="avBack">${AV.s?"‹ Back":"‹ All lessons"}</button>
    ${!S.pr&&(S.p||S.home)?`<button class="btn" id="avSay">🔊 Read aloud</button>`:""}
    <button class="btn primary" id="avFwd" ${pr&&!answered?"disabled":""}>${last?"Take the quiz ›":"Next ›"}</button></div></div>`;
  body.innerHTML=h;
  if(S.w&&AVW[S.w])AVW[S.w](document.getElementById("avW"));
  body.querySelectorAll("[data-avp]").forEach(b=>b.onclick=()=>{AV.pred[AV.s]=+b.dataset.avp;avRender();});
  document.getElementById("avBack").onclick=()=>{if(AV.s){AV.s--;avRender();}else{AV={view:"home"};avRender();}body.scrollTop=0;};
  document.getElementById("avFwd").onclick=()=>{if(last){avStartQuiz(L.id);}else{AV.s++;avRender();}body.scrollTop=0;};
  const sy=document.getElementById("avSay"); if(sy)sy.onclick=()=>{const t=[S.h,...(S.p||[]),S.home||""].join(". ").replace(/<[^>]+>/g,"");if(typeof readAloud==="function")readAloud(t,sy);};
  const lg=avM().log["avl:"+L.id]=avM().log["avl:"+L.id]||{n:0,r:0}; lg.seen=Math.max(lg.seen||0,AV.s+1); lg.u=Date.now();
}
/* ---------- quiz and flight check ---------- */
function avStartQuiz(kind){
  const st=avM().q, t=today(); let keys;
  if(kind==="review")keys=avDue(t).slice(0,AV_REVIEW);
  else{const lg=avLog("avl:"+kind)||{}; if(!lg.pass&&lg.tf&&Date.now()-lg.tf<AV_GAP){const m=Math.ceil((AV_GAP-(Date.now()-lg.tf))/60e3);
      toast(`Read the lesson again first. The quiz opens again in ${m} min, with other questions. ${m} 分钟后可以再测，题目会不一样。`);AV={view:"lesson",li:AV_LESSONS.findIndex(L=>L.id===kind),s:0,pred:{}};avRender();return;}
    const all=Object.keys(AVQ).filter(k=>AVQ[k].L===kind), score=k=>{const s=st["av:"+k];return !s?0:s.ok===false?1:2;}; // new questions first, then ones she got wrong, then the rest
    keys=shuffle(all).sort((a,b)=>score(a)-score(b)).slice(0,AV_QN);}
  if(!keys.length){toast("Nothing to review today. 今天没有要复习的。");return;}
  AV={view:"quiz",kind,quiz:{keys:shuffle(keys),i:0,res:{},pick:{},perm:{}}};avRender();
}
function avQuiz(body){
  const Q=AV.quiz, n=Q.keys.length;
  if(Q.i>=n)return avResults(body);
  const q=AVQ[Q.keys[Q.i]], L=AV_LESSONS[q.li], done=q.key in Q.res;
  document.getElementById("avTitle").textContent=AV.kind==="review"?"🧭 Flight check · 复习":`Quiz: ${AV_LESSONS.find(x=>x.id===AV.kind).t}`;
  if(q.c&&!Q.perm[q.key])Q.perm[q.key]=shuffle(q.c.map((c,i)=>i));
  let h=`<div class="av-dots">${Q.keys.map((k,i)=>`<i class="${i<=Q.i?"on":""}"></i>`).join("")}</div><div class="av-step">
    <div class="muted small">${AV.kind==="review"?`From lesson ${q.li+1}: ${esc(L.t)} · `:""}Question ${Q.i+1} of ${n}</div><h2 style="font-size:20px;margin-top:6px">${esc(q.q)}</h2>`;
  if(q.c)h+=Q.perm[q.key].map(i=>`<button class="av-opt ${done&&i===q.a?"right":""} ${done&&Q.pick[q.key]===i&&i!==q.a?"wrong":""}" data-avq="${i}" ${done?"disabled":""}>${esc(q.c[i])}</button>`).join("");
  else h+=`<div class="row" style="gap:8px;margin:10px 0"><input id="avN" inputmode="decimal" autocomplete="off" style="font-size:20px;padding:10px;border-radius:10px;border:1px solid #c9d4e6;width:160px" ${done?`disabled value="${esc(Q.pick[q.key])}"`:""}>${q.u?`<span>${esc(q.u)}</span>`:""}
    ${done?"":`<button class="btn primary" id="avChk">Check</button>`}</div>`;
  if(done){const ok=Q.res[q.key], S=L.steps[q.see||0], pick=Q.pick[q.key];
    h+=ok?`<div class="av-fb ok"><b>✓ Right!</b> ${esc(q.ex)}</div>`
      :`<div class="av-fb bad"><b>Not quite. The answer is ${esc(q.c?q.c[q.a]:String(q.a)+(q.u?" "+q.u:""))}.</b>
        ${q.c&&q.why&&q.why[pick]?`<div style="margin-top:6px">🔍 <b>Why that choice is wrong:</b> ${esc(q.why[pick])}</div>`:!q.c?`<div style="margin-top:6px">🔍 ${esc(avNumWhy(q,pick))}</div>`:""}
        <div style="margin-top:6px">💡 <b>The idea:</b> ${esc(q.ex)}</div>
        ${S?`<details style="margin-top:6px"><summary>📖 Look back: “${esc(S.h)}”</summary><div class="small" style="margin-top:4px">${S.pr?S.pr.ex:(S.p||[S.home||""]).join(" ")}</div></details>`:""}
        <div class="muted small" style="margin-top:6px">This one comes back in tomorrow’s flight check, so you can show you have got it. 明天的复习里会再考这题。</div></div>`;
    h+=`<div class="av-nav"><span></span><button class="btn primary" id="avNx">${Q.i+1<n?"Next ›":"See results ›"}</button></div>`;}
  h+=`</div>`; body.innerHTML=h;
  body.querySelectorAll("[data-avq]").forEach(b=>b.onclick=()=>avAnswer(q,+b.dataset.avq));
  const c=document.getElementById("avChk"), inp=document.getElementById("avN");
  if(c){c.onclick=()=>{const v=inp.value.trim();if(v)avAnswer(q,v);};inp.onkeydown=e=>{if(e.key==="Enter")c.click();};setTimeout(()=>inp.focus(),50);}
  const nx=document.getElementById("avNx"); if(nx)nx.onclick=()=>{Q.i++;avRender();body.scrollTop=0;};
}
function avNumWhy(q,v){const x=parseFloat(String(v).replace(/[−–]/g,"-").replace(/[^\d.\-]/g,"")),a=q.a;
  if(!Number.isFinite(x))return "Write just a number.";
  if(a!==0&&x===-a)return "Check the sign: should it be below zero or above?";
  if(a!==0&&[10,100,1000].some(p=>x===a*p||x===a/p))return "The digits are right but the size is out by 10, 100 or 1000: check the units and place value.";
  return "Work it out step by step, using the idea below.";}
function avAnswer(q,v){
  const Q=AV.quiz; if(q.key in Q.res)return;
  const ok=q.c?v===q.a:(()=>{const x=parseFloat(String(v).replace(/[−–]/g,"-").replace(/[^\d.\-]/g,""));return Number.isFinite(x)&&Math.abs(x-q.a)<=(q.tol||0)+1e-9;})();
  Q.res[q.key]=ok; Q.pick[q.key]=v; if(typeof beep==="function")try{beep(ok,false);}catch(e){}
  const M=avM(), t=today(), k="av:"+q.key, s=M.q[k]||{};
  const o={n:(s.n||0)+1,r:(s.r||0)+(ok?1:0),ok,last:t,u:Date.now()};
  if(!ok){o.bx=0;o.due=addDays(t,AV_INT[0]);}                                                   // wrong: back tomorrow
  else if(s.bx==null||s.ok===false){o.bx=0;o.due=addDays(t,AV_INT[0]);}                         // first time right (or just put right): check tomorrow
  else if(!s.due||t>=s.due){o.bx=Math.min((s.bx||0)+1,AV_INT.length-1);o.due=addDays(t,AV_INT[o.bx]);} // remembered when due: a longer gap
  else{o.bx=s.bx;o.due=s.due;}
  M.q[k]=o;
  const G=M.log["av:"+t]=M.log["av:"+t]||{n:0,r:0}; G.n++; if(ok)G.r++; if(ok&&AV.kind==="review")G.rr=(G.rr||0)+1; G.u=Date.now(); // rr: right in a flight check (bonus minutes)
  try{const H=M.hist[t]=M.hist[t]||[],d=new Date();if(H.length<400)H.push({q:String(q.q).slice(0,240),a:String(q.c?q.c[q.a]:q.a).slice(0,40),v:String(q.c?q.c[v]:v).slice(0,40),ok,t:"Aviation",s:"Aviation",tr:1,
    ...(ok?{}:{w:String(q.ex).slice(0,320)}),tm:String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")});}catch(e){}
  try{Store.save();}catch(e){} avRender();
}
function avResults(body){
  const Q=AV.quiz, n=Q.keys.length, r=Q.keys.filter(k=>Q.res[k]).length, review=AV.kind==="review";
  let msg="";
  if(!review){const id=AV.kind, M=avM(), lg=M.log["avl:"+id]=M.log["avl:"+id]||{n:0,r:0}, pass=r/n>=AV_PASS, was=!!lg.pass;
    if(!Q.saved){Q.saved=1;if(r>=(lg.r||0)){lg.r=r;lg.n=n;}lg.u=Date.now();if(pass){if(!lg.pass)lg.pf=today();lg.pass=1;}else lg.tf=Date.now();try{Store.save();}catch(e){}} // pf: the day it was first passed (bonus minutes, crewdeck)
    const li=AV_LESSONS.findIndex(L=>L.id===id), nxt=AV_LESSONS[li+1];
    msg=pass?`<p><b>Lesson passed! 🎉</b> ${!was?`<b>+${AVB.lesson} bonus minutes.</b> `:""}${!was&&nxt?`Lesson ${li+2}, “${esc(nxt.t)}”, is now open.`:""}</p><div class="av-zh">过关了！${!was&&nxt?"下一课已经解锁。":""}</div>`
      :`<p><b>Not passed yet: you need ${Math.ceil(AV_PASS*n)} of ${n}.</b> Read the lesson again, especially the parts you got wrong. In 10 minutes you can take the quiz again, with other questions. That is how real understanding grows.</p><div class="av-zh">还没过关（要 ${n} 题对 ${Math.ceil(AV_PASS*n)} 题）。把课再看一遍，10 分钟后再测，题目会不一样。</div>`;
  }else msg=`<p>${r===n?"Perfect: you have remembered all of them! They will come back after a longer gap.":"The ones you missed come back tomorrow; the ones you knew come back after a longer gap. Spacing like this makes memories last."}</p><div class="av-zh">答对的题以后隔更久再复习；答错的明天再来。这样间隔复习，记得最牢。</div>`;
  const rk=avRank();
  body.innerHTML=`<div class="av-step" style="text-align:center"><div class="av-score">${r} / ${n}</div>${msg}
    <div class="muted small">Your rank: ${esc(rk[1])} · ${esc(rk[2])}</div>
    <div class="av-nav"><button class="btn" id="avHome">‹ All lessons</button>${!review&&r/n<AV_PASS?`<button class="btn primary" id="avAgain">Read the lesson again</button>`:""}</div></div>`;
  document.getElementById("avHome").onclick=()=>{AV={view:"home"};avRender();};
  const ag=document.getElementById("avAgain"); if(ag)ag.onclick=()=>{AV={view:"lesson",li:AV_LESSONS.findIndex(L=>L.id===AV.kind),s:0,pred:{}};avRender();};
}

/* ================= interactive diagrams and simulations ================= */
const SIDE_PARTS={ // side view of an airliner, nose to the left
  fuselage:{n:"Fuselage",z:"机身",d:"The body: it carries the passengers, crew and cargo."},
  deck:{n:"Flight deck",z:"驾驶舱",d:"Where the two pilots sit, with the controls and instruments, and windows to see ahead."},
  wing:{n:"Wing",z:"机翼",d:"Makes the lift. It also holds the fuel tanks, the ailerons, the flaps and the slats."},
  engine:{n:"Engine",z:"发动机",d:"A jet engine sucks air in, squeezes it, burns fuel in it and blasts it out of the back: thrust."},
  gear:{n:"Landing gear",z:"起落架",d:"The wheels and their legs, with strong brakes. Folded away in flight to cut drag."},
  fin:{n:"Fin (vertical stabiliser)",z:"垂直尾翼",d:"Keeps the nose pointing straight, like the feathers on an arrow."},
  rudder:{n:"Rudder",z:"方向舵",d:"The hinged back of the fin: swings the nose left or right (yaw)."},
  tailplane:{n:"Tailplane (horizontal stabiliser)",z:"水平尾翼",d:"The small wing at the back: stops the nose bobbing up and down."},
  elevator:{n:"Elevator",z:"升降舵",d:"The hinged back of the tailplane: moves the nose up or down (pitch)."},
};
function sideSvg(){return `<svg viewBox="0 0 420 170" role="img" aria-label="Side view of an airliner">
  <rect x="0" y="0" width="420" height="170" fill="#eaf3ff"/><line x1="0" y1="150" x2="420" y2="150" stroke="#9bb" stroke-width="2"/>
  <g class="av-part" data-part="gear"><line x1="72" y1="100" x2="72" y2="136" stroke="#555" stroke-width="5"/><circle cx="72" cy="140" r="9" fill="#333"/><line x1="205" y1="102" x2="205" y2="134" stroke="#555" stroke-width="6"/><circle cx="198" cy="140" r="10" fill="#333"/><circle cx="214" cy="140" r="10" fill="#333"/></g>
  <path class="av-part" data-part="fin" d="M318 62 L352 10 L376 10 L372 62 Z" fill="#7aa7d9"/>
  <path class="av-part" data-part="rudder" d="M364 12 L376 10 L372 62 L360 62 Z" fill="#e08a3c"/>
  <path class="av-part" data-part="fuselage" d="M22 84 Q24 62 62 60 L330 60 Q356 60 392 52 L398 70 Q380 92 330 100 L62 102 Q24 100 22 84 Z" fill="#fff" stroke="#5a7ea8" stroke-width="2"/>
  <g fill="#9cc3ea">${[...Array(16)].map((_,i)=>`<rect x="${96+i*14}" y="70" width="7" height="9" rx="3"/>`).join("")}</g>
  <path class="av-part" data-part="deck" d="M28 76 Q32 64 58 62 L64 74 Z" fill="#2d4f7c"/>
  <path class="av-part" data-part="tailplane" d="M334 74 L392 68 L396 76 L340 80 Z" fill="#7aa7d9"/>
  <path class="av-part" data-part="elevator" d="M384 69 L392 68 L396 76 L386 77 Z" fill="#e08a3c"/>
  <path class="av-part" data-part="wing" d="M150 86 L236 80 L262 90 L160 94 Z" fill="#7aa7d9"/>
  <rect class="av-part" data-part="engine" x="150" y="94" width="58" height="20" rx="10" fill="#c9d3df" stroke="#5a7ea8"/>
</svg>`;}
const AVW={
  parts(el){el.innerHTML=sideSvg()+`<div class="out" id="avPO"><b>Tap a part of the aeroplane.</b> 点飞机的一个部分。</div>`;
    el.querySelectorAll("[data-part]").forEach(p=>p.onclick=()=>{el.querySelectorAll(".hl").forEach(x=>x.classList.remove("hl"));p.classList.add("hl");const P=SIDE_PARTS[p.dataset.part];
      el.querySelector("#avPO").innerHTML=`<b>${P.n}</b> · ${P.z}<br>${P.d}`;});},
  partsgame(el){const ks=shuffle(Object.keys(SIDE_PARTS)).slice(0,6);let i=0,right=0,tries=0;
    el.innerHTML=sideSvg()+`<div class="out" id="avPO"></div>`;const out=el.querySelector("#avPO");
    const ask=()=>{out.innerHTML=i<ks.length?`Find the <b>${SIDE_PARTS[ks[i]].n}</b> (${SIDE_PARTS[ks[i]].z}). <span class="muted small">${i+1} of ${ks.length}</span>`:`<b>${right} of ${ks.length} found first time.</b> ${right===ks.length?"Excellent! 全对！":"Tap around the picture again to learn the ones you missed. 再点点看没找对的部分。"}`;};
    el.querySelectorAll("[data-part]").forEach(p=>p.onclick=()=>{if(i>=ks.length)return AVW.parts(el);const ok=p.dataset.part===ks[i];tries++;
      p.classList.add("hl");setTimeout(()=>p.classList.remove("hl"),500);
      if(ok){if(tries===1)right++;i++;tries=0;ask();}else out.innerHTML=`That is the <b>${SIDE_PARTS[p.dataset.part].n}</b>. Find the <b>${SIDE_PARTS[ks[i]].n}</b>. Hint: ${SIDE_PARTS[ks[i]].d}`;});ask();},
  forces(el){
    el.innerHTML=`<svg viewBox="0 0 420 240"><defs>${[["g","#1f9d55"],["r","#d64545"],["b","#1d63c9"],["o","#e08a3c"]].map(([k,c])=>`<marker id="avA${k}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="${c}"/></marker>`).join("")}</defs>
      <rect width="420" height="240" fill="#eaf3ff"/><g id="fcCl" fill="#fff" opacity=".9"><ellipse cx="60" cy="40" rx="30" ry="10"/><ellipse cx="260" cy="200" rx="40" ry="12"/><ellipse cx="380" cy="70" rx="26" ry="9"/></g>
      <g id="fcP"><g transform="translate(210 120) scale(.45) translate(-210 -80)">${sideSvg().replace(/<svg[^>]*>|<\/svg>/g,"").replace(/<rect x="0" y="0"[^>]*\/>|<line x1="0" y1="150"[^>]*\/>/g,"")}</g>
      <line id="fL" x1="210" y1="112" x2="210" y2="40" stroke="#1f9d55" stroke-width="6" marker-end="url(#avAg)"/><line id="fW" x1="210" y1="128" x2="210" y2="200" stroke="#d64545" stroke-width="6" marker-end="url(#avAr)"/>
      <line id="fT" x1="190" y1="120" x2="110" y2="120" stroke="#1d63c9" stroke-width="6" marker-end="url(#avAb)"/><line id="fD" x1="300" y1="120" x2="360" y2="120" stroke="#e08a3c" stroke-width="6" marker-end="url(#avAo)"/>
      <text id="tL" x="218" y="48" font-size="13" fill="#1f9d55">Lift</text><text id="tW" x="218" y="198" font-size="13" fill="#d64545">Weight</text><text id="tT" x="104" y="112" font-size="13" fill="#1d63c9">Thrust</text><text id="tD" x="330" y="112" font-size="13" fill="#e08a3c">Drag</text></g></svg>
      <div class="row2"><span class="lbl" style="width:150px">Engine thrust 推力</span><input type="range" id="fcT" min="0" max="100" value="50"></div>
      <div class="row2"><span class="lbl" style="width:150px">Lift 升力</span><input type="range" id="fcLs" min="0" max="100" value="50"></div>
      <div class="row2"><button class="ctl" id="fcBal">Balance them 平衡</button></div><div class="out" id="fcO"></div>`;
    const W=50; let v=50,y=0,cx=0; const g=id=>el.querySelector("#"+id);
    g("fcBal").onclick=()=>{g("fcT").value=Math.round(v);g("fcLs").value=W;};
    const step=()=>{if(!document.body.contains(el))return;
      const T=+g("fcT").value, L=+g("fcLs").value, D=v; v+=(T-D)*.02; v=Math.max(0,Math.min(110,v)); y+=(L-W)*.02; y=Math.max(-60,Math.min(60,y)); cx=(cx+v*.03)%420;
      g("fcP").setAttribute("transform",`translate(0 ${-y})`); g("fcCl").setAttribute("transform",`translate(${cx} 0)`);
      const len=x=>18+x*.9; g("fL").setAttribute("y2",112-len(L));g("tL").setAttribute("y",112-len(L)+6);g("fW").setAttribute("y2",128+len(W));
      g("fT").setAttribute("x2",190-len(T));g("tT").setAttribute("x",190-len(T)-4);g("fD").setAttribute("x2",300+len(D)*.8);
      const sp=Math.abs(T-D)<2?"thrust = drag, so the speed stays the same":T>D?"thrust > drag, so it is speeding up (drag grows as it speeds up)":"thrust < drag, so it is slowing down";
      const ht=Math.abs(L-W)<2?"lift = weight, so it stays at the same height":L>W?"lift > weight, so it is climbing":"lift < weight, so it is coming down";
      g("fcO").innerHTML=`Speed ${Math.round(v*3)} knots: <b>${sp}</b>.<br><b>${ht[0].toUpperCase()+ht.slice(1)}</b>.${Math.abs(T-D)<2&&Math.abs(L-W)<2?" <b style='color:#1f9d55'>Balanced: steady, level flight!</b>":""}`;
      AV_RAF=requestAnimationFrame(step);};
    AV_RAF=requestAnimationFrame(step);},
  aoa(el){avWing(el,false);}, aoa2(el){avWing(el,true);},
  controls(el){avControls(el,false);}, ctlgame(el){avControls(el,true);},
  alt(el){
    el.innerHTML=`<svg viewBox="0 0 420 260"><defs><linearGradient id="avSky" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#bfe0ff"/><stop offset="1" stop-color="#0b2a5b"/></linearGradient></defs>
      <rect x="0" y="0" width="160" height="260" fill="url(#avSky)"/><g id="alD"></g><path d="M0 250 L40 200 L70 230 L100 180 L160 250 Z" fill="#7d8b6a"/>
      <text x="166" y="${250-29032/45000*240}" font-size="11" fill="#445">— Everest 29,032 ft</text><text x="166" y="${250-36000/45000*240}" font-size="11" fill="#445">— tropopause ~36,000 ft</text><text x="166" y="${250-18000/45000*240}" font-size="11" fill="#445">— half the air is below</text>
      <text id="alP" font-size="22" x="60" y="0">✈️</text></svg>
      <div class="row2"><span class="lbl" style="width:110px">Height 高度</span><input type="range" id="alH" min="0" max="45000" step="1000" value="0"></div><div class="out" id="alO"></div>`;
    const h=el.querySelector("#alH"), up=()=>{const H=+h.value, T=H<=36089?15-1.98*H/1000:-56.5, P=H<=36089?1013.25*Math.pow(1-6.8756e-6*H,5.2559):226.3*Math.exp(-4.806e-5*(H-36089)), rho=P/1013.25*288.15/(T+273.15);
      const yy=250-H/45000*240; el.querySelector("#alP").setAttribute("y",yy+8); el.querySelector("#alP").setAttribute("x",70);
      let dots="";const r=seedRand("air");for(let i=0;i<70;i++){const x=r()*160,y=r()*250,hh=(250-y)/240*45000,dens=hh<=36089?Math.pow(1-6.8756e-6*hh,4.2559):.3*Math.exp(-4.806e-5*(hh-36089));if(r()<dens)dots+=`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="1.8" fill="#fff" opacity=".7"/>`;}el.querySelector("#alD").innerHTML=dots;
      el.querySelector("#alO").innerHTML=`<b>${H.toLocaleString("en-GB")} ft</b> (${Math.round(H*.3048).toLocaleString("en-GB")} m)<br>🌡️ Temperature about <b>${Math.round(T)} °C</b> · 🧭 Pressure about <b>${Math.round(P)} hPa</b> · 🫧 Air <b>${Math.round(rho*100)}%</b> as thick as at sea level
        <div class="muted small">${H===0?"Sea level: 15 °C and 1013 hPa on a standard day.":H<12000?"People can breathe here, but it is getting colder.":H<=36000?"Too thin to breathe well: airliner cabins are pressurised.":"Above the tropopause: no longer getting colder."}</div>`;};
    h.oninput=up; up();},
  wind(el){
    el.innerHTML=`<svg viewBox="0 0 420 250"><rect width="420" height="250" fill="#e9f2e4"/><text x="206" y="18" font-size="13" font-weight="700">N</text><text x="404" y="130" font-size="13" font-weight="700">E</text><text x="6" y="130" font-size="13" font-weight="700">W</text><text x="206" y="244" font-size="13" font-weight="700">S</text>
      <rect x="70" y="105" width="280" height="40" fill="#555"/><g stroke="#fff" stroke-width="3">${[...Array(8)].map((_,i)=>`<line x1="${110+i*28}" y1="125" x2="${122+i*28}" y2="125"/>`).join("")}</g>
      <text x="76" y="131" font-size="16" fill="#fff" font-weight="700">09</text><text x="322" y="131" font-size="16" fill="#fff" font-weight="700">27</text>
      <g id="wnA" transform="translate(210 60)"><line x1="0" y1="-28" x2="0" y2="22" stroke="#1d63c9" stroke-width="5"/><path d="M-9 14 L0 30 L9 14 Z" fill="#1d63c9"/></g>
      <g id="wnS" transform="translate(360 190)"><line x1="0" y1="0" x2="0" y2="40" stroke="#444" stroke-width="3"/><path d="M0 0 L32 -5 L32 5 Z" fill="#f08a24"/></g></svg>
      <div class="row2"><span class="lbl" style="width:150px">Wind from 风向</span><input type="range" id="wnD" min="0" max="350" step="10" value="250"></div>
      <div class="row2"><span class="lbl" style="width:150px">Wind speed 风速</span><input type="range" id="wnV" min="0" max="40" step="1" value="15"></div><div class="out" id="wnO"></div>`;
    const g=id=>el.querySelector("#"+id), up=()=>{const d=+g("wnD").value, s=+g("wnV").value, to=d+180;
      g("wnA").setAttribute("transform",`translate(210 60) rotate(${d})`); g("wnS").setAttribute("transform",`translate(360 190) rotate(${to-90})`);
      const comp=H=>{const a=(d-H)*Math.PI/180;return {hw:Math.round(s*Math.cos(a)),xw:Math.abs(Math.round(s*Math.sin(a)))};}, r27=comp(270), r09=comp(90), best=r27.hw>=r09.hw?["27",r27]:["09",r09];
      const hw=t=>t.hw>0?`${t.hw} kt headwind`:t.hw<0?`${-t.hw} kt <b style="color:#d64545">tailwind</b>`:"no head/tail wind";
      g("wnO").innerHTML=`Wind <b>${String(d).padStart(3,"0")}° at ${s} knots</b> (blowing from ${["N","NE","E","SE","S","SW","W","NW"][Math.round(d/45)%8]}).<br>Runway 27: ${hw(r27)}, ${r27.xw} kt crosswind · Runway 09: ${hw(r09)}, ${r09.xw} kt crosswind.<br>
        ✅ Use <b>runway ${best[0]}</b>. An aeroplane needing 150 kt of airspeed lifts off at <b>${150-best[1].hw} kt</b> over the ground.${best[1].xw>=15?" ⚠️ Strong crosswind: harder to handle.":""}`;};
    g("wnD").oninput=up; g("wnV").oninput=up; up();},
  clouds(el){const C={ci:["Cirrus","卷云","High (20,000–40,000 ft), thin wisps made of ice crystals. Fair weather now, but they can mean a change is coming. No problem for flying."],
      ac:["Altocumulus","高积云","Middle level (6,500–20,000 ft): rows of small puffs. Usually fine; can carry ice in winter."],
      cu:["Cumulus","积云","Low, puffy heaps from rising warm air on sunny days. Bumpy underneath and inside, but fair weather. If they grow very tall, watch out!"],
      st:["Stratus","层云","A low, flat grey layer, sometimes only a few hundred feet up. Drizzle and poor visibility: hills can be hidden in cloud."],
      cb:["Cumulonimbus","积雨云","The thunderstorm cloud: from near the ground to over 40,000 ft, with an anvil top. Severe turbulence, hail, lightning, icing, microbursts. Pilots always keep well away."],
      fg:["Fog","雾","A cloud touching the ground, visibility under 1,000 m. Forms on calm, clear nights when the air cools to its dew point."]};
    el.innerHTML=`<svg viewBox="0 0 420 260"><defs><linearGradient id="avSk2" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#cfe6ff"/><stop offset="1" stop-color="#6fa8e8"/></linearGradient></defs><rect width="420" height="260" fill="url(#avSk2)"/>
      <g class="av-part" data-c="ci" stroke="#fff" stroke-width="3" fill="none" opacity=".95"><path d="M20 30 q30 -14 60 0 t50 -4"/><path d="M40 44 q30 -10 70 -2"/><path d="M150 26 q30 -10 60 2"/></g>
      <g class="av-part" data-c="ac" fill="#fff">${[...Array(7)].map((_,i)=>`<ellipse cx="${40+i*22}" cy="${100+(i%2)*6}" rx="12" ry="7"/>`).join("")}</g>
      <g class="av-part" data-c="cu" fill="#fff"><circle cx="70" cy="170" r="18"/><circle cx="92" cy="160" r="22"/><circle cx="116" cy="172" r="16"/><rect x="52" y="170" width="80" height="16" rx="8"/></g>
      <rect class="av-part" data-c="st" x="150" y="186" width="120" height="16" rx="8" fill="#d9dee6"/>
      <g class="av-part" data-c="cb" fill="#eef1f6" stroke="#9aa6b6"><path d="M300 240 Q290 170 316 120 Q300 80 330 60 L300 30 L410 30 L380 60 Q406 110 392 160 Q410 200 400 240 Z"/><path d="M340 200 l-10 22 l10 -4 l-8 20" stroke="#f5c400" stroke-width="3" fill="none"/></g>
      <rect x="0" y="238" width="420" height="22" fill="#7d9a5e"/><rect class="av-part" data-c="fg" x="140" y="226" width="150" height="20" rx="10" fill="#fff" opacity=".85"/>
      <text x="4" y="14" font-size="10" fill="#234">high</text><text x="4" y="92" font-size="10" fill="#234">middle</text><text x="4" y="160" font-size="10" fill="#234">low</text></svg><div class="out" id="clO"><b>Tap a cloud.</b> 点一朵云。</div>`;
    el.querySelectorAll("[data-c]").forEach(p=>p.onclick=()=>{const c=C[p.dataset.c];el.querySelector("#clO").innerHTML=`<b>${c[0]}</b> · ${c[1]}<br>${c[2]}`;});},
  storm(el){const S=[["1. Cumulus stage","Warm, moist air rises fast (up-draughts). The cloud grows taller. No rain yet.","积云阶段：只有上升气流，云快速长高，还没下雨。",.55,1,0],
      ["2. Mature stage","The cloud reaches up to 40,000 ft with an anvil top. Heavy rain and hail fall, pulling air down (down-draughts) beside the up-draughts. Lightning, severe turbulence: the most dangerous stage.","成熟阶段：上升和下沉气流并存，大雨、冰雹、闪电、强颠簸，最危险。",1,1,1],
      ["3. Dissipating stage","Down-draughts take over and cut off the warm rising air. The rain eases and the cloud slowly falls apart.","消散阶段：下沉气流为主，雨变小，云慢慢散开。",.85,0,1]];
    el.innerHTML=`<div class="row2">${S.map((s,i)=>`<button class="ctl" data-st="${i}">${s[0]}</button>`).join("")}</div><svg viewBox="0 0 420 240" id="stS"></svg><div class="out" id="stO"></div>`;
    const show=i=>{const [t,en,zh,h,up,dn]=S[i],top=230-200*h;el.querySelectorAll("[data-st]").forEach(b=>b.classList.toggle("on",+b.dataset.st===i));
      el.querySelector("#stS").innerHTML=`<rect width="420" height="240" fill="#dfeaf6"/><rect y="226" width="420" height="14" fill="#7d9a5e"/>
        <path d="M130 226 Q120 ${top+60} 160 ${top+30} Q170 ${top} 210 ${top} Q250 ${top} 262 ${top+30} Q300 ${top+60} 290 226 Z" fill="${i===1?"#c9d0db":"#f3f5f9"}" stroke="#97a3b5"/>
        ${h===1?`<path d="M150 ${top+4} L120 ${top-10} L300 ${top-10} L270 ${top+4} Z" fill="#c9d0db" stroke="#97a3b5"/>`:""}
        ${up?[180,210].map(x=>`<g stroke="#d64545" stroke-width="4"><line x1="${x}" y1="210" x2="${x}" y2="${top+40}" class="av-flow"/><path d="M${x-7} ${top+48} L${x} ${top+34} L${x+7} ${top+48}" fill="#d64545"/></g>`).join(""):""}
        ${dn?[245,265].map(x=>`<g stroke="#1d63c9" stroke-width="4"><line x1="${x}" y1="${top+40}" x2="${x}" y2="215" class="av-flow"/><path d="M${x-7} 207 L${x} 221 L${x+7} 207" fill="#1d63c9"/></g>`).join(""):""}
        ${i===1?`<path d="M300 120 l-14 30 l12 -4 l-10 28" stroke="#f5c400" stroke-width="4" fill="none"/>${[...Array(9)].map((_,k)=>`<line x1="${150+k*14}" y1="232" x2="${146+k*14}" y2="240" stroke="#1d63c9"/>`).join("")}`:""}
        <text x="10" y="20" font-size="12" fill="#d64545">▲ red = up-draught</text><text x="10" y="36" font-size="12" fill="#1d63c9">▼ blue = down-draught</text>`;
      el.querySelector("#stO").innerHTML=`<b>${t}</b><br>${en}<div class="muted small">${zh}</div>`;};
    el.querySelectorAll("[data-st]").forEach(b=>b.onclick=()=>show(+b.dataset.st)); show(0);},
  metar(el){const T=[["EGLL","Where: the airport code. EGLL is London Heathrow (EG = United Kingdom).","机场代码：EGLL 是伦敦希思罗。"],
      ["291150Z","When: day 29 of the month at 11:50, in UTC (Z = “Zulu”, the time pilots use everywhere).","时间：29 日 11:50（世界协调时 UTC）。"],
      ["24015G25KT","Wind from 240° at 15 knots, gusting to 25 knots.","风从 240° 吹来，15 节，阵风 25 节。"],
      ["9999","Visibility 10 km or more.","能见度 10 公里以上。"],
      ["FEW030","A few clouds (1–2 eighths of the sky) with their base at 3,000 ft.","少云（1–2 成），云底 3000 英尺。"],
      ["BKN045","Broken cloud (5–7 eighths) at 4,500 ft.","多云（5–7 成），云底 4500 英尺。"],
      ["12/07","Temperature 12 °C, dew point 7 °C. 5 degrees apart: no fog now.","气温 12°C，露点 7°C，相差 5 度，不会起雾。"],
      ["Q1008","QNH: the pressure is 1008 hPa. Pilots set it on the altimeter.","修正海压 1008 百帕，设在高度表上。"]];
    el.innerHTML=`<div>${T.map((t,i)=>`<span class="av-tok" data-tk="${i}">${t[0]}</span>`).join("")}</div><div class="out" id="mtO"><b>Tap each group.</b> 点每一段代码。</div>`;
    const seen=new Set();el.querySelectorAll("[data-tk]").forEach(b=>b.onclick=()=>{const t=T[+b.dataset.tk];seen.add(b.dataset.tk);el.querySelectorAll(".av-tok").forEach(x=>x.classList.toggle("on",x===b));
      el.querySelector("#mtO").innerHTML=`<b>${t[0]}</b>: ${t[1]}<div class="muted small">${t[2]}</div>${seen.size===T.length?`<div style="margin-top:6px;color:#1f9d55"><b>You have decoded the whole report!</b></div>`:""}`;});},
};
/* the wing in the airflow: angle of attack (and speed and flaps in lesson 4) */
function avWing(el,adv){
  el.innerHTML=`<svg viewBox="0 0 420 220"><rect width="420" height="220" fill="#eef6ff"/><g id="wgF"></g>
    <g id="wgW" transform="translate(200 110)"><path d="M-90 0 C-90 -15 -45 -24 0 -22 C45 -20 85 -7 100 0 C70 4 0 9 -45 9 C-80 9 -90 5 -90 0 Z" fill="#7aa7d9" stroke="#3d6797" stroke-width="2"/>
      <path id="wgFl" d="M100 0 L132 14 L126 18 L96 5 Z" fill="#e08a3c" opacity="0"/></g>
    <text x="150" y="40" font-size="13" fill="#1d63c9" id="wgLo">lower pressure −</text><text x="170" y="170" font-size="13" fill="#d64545" id="wgHi">higher pressure +</text>
    <line id="wgL" x1="200" y1="110" x2="200" y2="60" stroke="#1f9d55" stroke-width="6"/><text id="wgLt" x="208" y="60" font-size="13" fill="#1f9d55" font-weight="700">Lift</text>
    <text id="wgSt" x="300" y="30" font-size="18" fill="#d64545" font-weight="800"></text></svg>
    <div class="row2"><span class="lbl" style="width:170px">Angle of attack 迎角</span><input type="range" id="wgA" min="0" max="22" value="5"><b id="wgAv"></b></div>
    ${adv?`<div class="row2"><span class="lbl" style="width:170px">Speed 速度</span><input type="range" id="wgV" min="60" max="260" step="10" value="160"><b id="wgVv"></b></div>
      <div class="row2"><button class="ctl" id="wgFb">Flaps: up</button></div>`:""}<div class="out" id="wgO"></div>`;
  let flaps=false; const g=id=>el.querySelector("#"+id);
  if(adv)g("wgFb").onclick=()=>{flaps=!flaps;g("wgFb").textContent="Flaps: "+(flaps?"down":"up");g("wgFb").classList.toggle("on",flaps);up();};
  const up=()=>{const a=+g("wgA").value, v=adv?+g("wgV").value:160, crit=flaps?13:15;
    let cl=a<=crit?.25+.1*a:Math.max(.35,.95-.2*(a-crit-1)); /* past the critical angle the lift falls suddenly */ if(flaps)cl+=.8; const stall=a>crit;
    const lift=Math.round(cl/.75*Math.pow(v/160,2)*100); // 5° at 160 kt = level flight
    g("wgW").setAttribute("transform",`translate(200 110) rotate(${-a})`); g("wgFl").setAttribute("opacity",flaps?1:0);
    const L=Math.min(95,18+lift*.3); g("wgL").setAttribute("y2",110-L); g("wgLt").setAttribute("y",110-L);
    g("wgAv").textContent=a+"°"; if(adv)g("wgVv").textContent=v+" kt";
    const dw=stall?6:Math.min(40,lift*.25), dur=(160/v).toFixed(2); let f="";
    for(const y0 of [-75,-50,-28,28,50,75]){const above=y0<0, bend=above?(-6-a*.8):(4+a*.3), wob=stall&&above&&y0>-60;
      f+=wob?`<path d="M0 ${110+y0} L150 ${110+y0+bend}" stroke="#7a8aa0" stroke-width="2" fill="none" class="av-flow" style="animation-duration:${dur}s"/>${[0,1,2].map(i=>`<circle cx="${240+i*45}" cy="${110+y0+8+i*4}" r="${9+i*3}" stroke="#d64545" fill="none" stroke-dasharray="4 4" class="av-flow"/>`).join("")}`
        :`<path d="M0 ${110+y0} C140 ${110+y0} 170 ${110+y0+bend} 220 ${110+y0+bend} S330 ${110+y0+dw} 420 ${110+y0+dw*1.2}" stroke="#7a8aa0" stroke-width="2" fill="none" class="av-flow" style="animation-duration:${dur}s"/>`;}
    g("wgF").innerHTML=f; g("wgSt").textContent=stall?"STALL!":"";
    const verdict=stall?`<b style="color:#d64545">Stalled!</b> Past about ${crit}° the air breaks away from the top of the wing and the lift falls. Lower the angle to recover.`
      :lift>=105?"Lift is bigger than the weight: the aeroplane climbs.":lift>=95?"<b style='color:#1f9d55'>Lift about equals the weight: level flight.</b>":"Lift is less than the weight: the aeroplane sinks. More speed or more angle needed.";
    g("wgO").innerHTML=`Lift = <b>${lift}%</b> of the weight. ${verdict}<br><span class="muted small">The wing turns the air downwards behind it (downwash); the air pushes the wing up.${adv?" Lift grows with speed × speed. Flaps give more lift at low speed, but the wing stalls at a smaller angle.":""}</span>`;};
  g("wgA").oninput=up; if(adv)g("wgV").oninput=up; up();
}
/* the controls: stick (roll, pitch) and pedals (yaw), three views of the aeroplane */
function avControls(el,game){
  el.innerHTML=`<svg viewBox="0 0 420 170"><rect width="420" height="170" fill="#eaf3ff"/>
    <text x="10" y="16" font-size="12" fill="#445">From behind: ROLL</text><text x="150" y="16" font-size="12" fill="#445">From the side: PITCH</text><text x="292" y="16" font-size="12" fill="#445">From above: YAW</text>
    <g transform="translate(70 95)"><g id="cR" class="av-t"><rect x="-62" y="-3" width="124" height="7" rx="3" fill="#7aa7d9"/><rect id="aL" x="-62" y="-6" width="22" height="5" fill="#e08a3c"/><rect id="aR" x="40" y="-6" width="22" height="5" fill="#e08a3c"/><circle r="13" fill="#fff" stroke="#5a7ea8" stroke-width="2"/><rect x="-2" y="-30" width="4" height="18" fill="#7aa7d9"/></g></g>
    <g transform="translate(210 95)"><g id="cP" class="av-t"><path d="M-60 0 Q-58 -9 -44 -10 L44 -10 Q56 -10 62 -16 L64 -6 Q56 6 44 8 L-44 8 Q-58 8 -60 0 Z" fill="#fff" stroke="#5a7ea8" stroke-width="2"/><path d="M38 -10 L54 -34 L62 -34 L60 -10 Z" fill="#7aa7d9"/><rect id="eV" x="52" y="-5" width="16" height="4" fill="#e08a3c"/><path d="M-12 2 L22 0 L28 4 L-8 6 Z" fill="#7aa7d9"/></g></g>
    <g transform="translate(352 92)"><g id="cY" class="av-t"><rect x="-6" y="-62" width="12" height="118" rx="6" fill="#fff" stroke="#5a7ea8" stroke-width="2"/><path d="M0 -12 L-56 12 L-56 18 L0 6 L56 18 L56 12 Z" fill="#7aa7d9"/><path d="M0 40 L-22 50 L-22 54 L0 48 L22 54 L22 50 Z" fill="#7aa7d9"/><rect id="rD" x="-2" y="44" width="4" height="16" fill="#e08a3c"/></g></g></svg>
    <div class="row2"><b class="lbl">Stick 驾驶杆:</b><button class="ctl" data-c="L">◀ Left</button><button class="ctl" data-c="R">Right ▶</button><button class="ctl" data-c="B">Pull back ▼</button><button class="ctl" data-c="F">Push forward ▲</button></div>
    <div class="row2"><b class="lbl">Pedals 脚蹬:</b><button class="ctl" data-c="YL">Left pedal</button><button class="ctl" data-c="YR">Right pedal</button><button class="ctl" data-c="C">Centre all 回中</button></div><div class="out" id="cO"></div>`;
  const g=id=>el.querySelector("#"+id), S={roll:0,pitch:0,yaw:0};
  const T={L:["roll",-1,"Stick left: the <b>left aileron goes up</b> and the right one goes down. The right wing makes more lift, so the aeroplane <b>rolls left</b>.","杆向左：左副翼上偏、右副翼下偏，向左滚转。"],
    R:["roll",1,"Stick right: the <b>right aileron goes up</b> and the left one goes down, so the aeroplane <b>rolls right</b>.","杆向右：右副翼上偏，向右滚转。"],
    B:["pitch",1,"Stick back: the <b>elevator goes up</b>, the air pushes the tail down, so the <b>nose pitches up</b>.","拉杆：升降舵上偏，机尾下压，机头抬起。"],
    F:["pitch",-1,"Stick forward: the <b>elevator goes down</b>, the tail rises, so the <b>nose pitches down</b>.","推杆：升降舵下偏，机头下俯。"],
    YL:["yaw",-1,"Left pedal: the <b>rudder moves left</b>, the tail is pushed right, so the <b>nose yaws left</b>.","踩左舵：方向舵左偏，机头向左偏。"],
    YR:["yaw",1,"Right pedal: the <b>rudder moves right</b>, so the <b>nose yaws right</b>.","踩右舵：方向舵右偏，机头向右偏。"]};
  const draw=()=>{g("cR").style.transform=`rotate(${S.roll*25}deg)`;g("cP").style.transform=`rotate(${-S.pitch*14}deg)`;g("cY").style.transform=`rotate(${S.yaw*20}deg)`;
    g("aL").setAttribute("y",S.roll<0?-11:S.roll>0?1:-6);g("aR").setAttribute("y",S.roll>0?-11:S.roll<0?1:-6);
    g("eV").setAttribute("transform",S.pitch?`rotate(${S.pitch>0?-25:25} 52 -3)`:"");g("rD").setAttribute("transform",S.yaw?`rotate(${S.yaw>0?-30:30} 0 44)`:"");};
  const tasks=[["Roll the aeroplane to the right","R"],["Make the nose go up","B"],["Yaw the nose to the left","YL"],["Roll to the left","L"],["Make the nose go down","F"],["Yaw the nose to the right","YR"]];
  let ti=0,right=0,first=true; const ask=()=>{g("cO").innerHTML=ti<tasks.length?`🎯 <b>${tasks[ti][0]}.</b> <span class="muted small">${ti+1} of ${tasks.length}</span>`:`<b>${right} of ${tasks.length} right first time.</b> ${right===tasks.length?"You are ready to fly! 全对！":"Look at the surfaces again and try the ones you missed. 再看看舵面怎么动。"}`;};
  el.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{const c=b.dataset.c;
    if(c==="C"){S.roll=S.pitch=S.yaw=0;draw();if(!game)g("cO").innerHTML="All controls centred: the aeroplane flies straight.";return;}
    const [ax,dir,en,zh]=T[c]; S.roll=S.pitch=S.yaw=0; S[ax]=dir; draw();
    if(!game){g("cO").innerHTML=`${en}<div class="muted small">${zh}</div>`;return;}
    if(ti>=tasks.length)return; const ok=c===tasks[ti][1];
    if(ok){if(first)right++;ti++;first=true;setTimeout(()=>{S.roll=S.pitch=S.yaw=0;draw();ask();},900);g("cO").innerHTML=`✅ ${en}`;}
    else{first=false;g("cO").innerHTML=`Not that one. ${en} Try again: <b>${tasks[ti][0]}</b>.`;}});
  draw(); if(game)ask(); else g("cO").innerHTML="Press a control to see what it does. 按一个操纵看看效果。";
}
