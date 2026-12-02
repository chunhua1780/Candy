/* ================= Test paper practice: question types from the school paper =================
   Five types (bar charts, averages, divisibility and Venn diagrams, factors/HCF/LCM, frequency and
   histograms). Every set is made fresh: the same kinds of question with new numbers each time.
   Each question carries step-by-step working (q.steps): a wrong first try shows the first steps,
   a second wrong try shows them all. Generated questions live only in memory (ids "g:..."), so the
   saved record is one summary per type in book.maths.q under "p:<type>". */
const PR=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const PK=a=>a[Math.floor(Math.random()*a.length)];
const pn=n=>(+n).toLocaleString("en-GB",{maximumFractionDigits:2});
const DAYS=["Mon","Tue","Wed","Thu","Fri"], DAYN={Mon:"Monday",Tue:"Tuesday",Wed:"Wednesday",Thu:"Thursday",Fri:"Friday"};
const sum=a=>a.reduce((s,x)=>s+x,0);
function pq(t,o,q,k,a,steps,extra={}){return {t,o,q,k,a,steps,w:steps[steps.length-1],...extra};}
function pmc(t,o,q,correct,wrong,steps,extra={}){
  const opts=[correct,...[...new Set(wrong.map(String))].filter(w=>w!==String(correct))].slice(0,4);
  if(opts.length<2)return null;
  const sh=shuffle(opts); return pq(t,o,q,"c",sh.indexOf(correct),steps,{c:sh,...extra});
}

/* ---------- 1. compound and comparative bar charts ---------- */
function genBars(){
  const stacked=Math.random()<.55;
  const [title,names,unit,ph]=PK(stacked
    ?[["Phone calls each day",["Made","Received"],"calls",["calls made","calls received"]],["Books borrowed and returned",["Borrowed","Returned"],"books",["books borrowed","books returned"]],["Lunches each day",["Hot dinners","Packed lunches"],"lunches",["hot dinners","packed lunches"]]]
    :[["Cinema visitors",["Men","Women"],"people",["men","women"]],["Goals scored",["Team A","Team B"],"goals",["goals by Team A","goals by Team B"]],["Ice creams sold",["Vanilla","Chocolate"],"ice creams",["vanilla ice creams","chocolate ice creams"]]]);
  const step=PK([1,2,2,5]), top=step===5?10:step===1?6:9;
  const vals=[0,1].map(()=>DAYS.map(()=>PR(1,top)*step));
  const fig={t:"p-bar",mode:stacked?"stack":"group",title,labels:DAYS,series:names.map((n,i)=>({name:n,values:vals[i]}))};
  const T="Statistics", O=stacked?"Read a compound bar chart":"Read a comparative bar chart";
  const key=`Check the key: ${names[0]} is the ${stacked?"bottom":"left"} bar${stacked?" part":""} (dark), ${names[1]} the ${stacked?"top part":"right bar"} (light).`;
  const d=PR(0,4), day=DAYN[DAYS[d]], a=vals[0], b=vals[1];
  const kinds=[
    ()=>pq(T,O,`How many ${ph[1]} were there on ${day}?`,"n",b[d],stacked
      ?[key,`On ${day} the whole bar reaches ${a[d]+b[d]}. The ${names[0]} part ends at ${a[d]}.`,`${names[1]} = top of the bar − top of the bottom part = ${a[d]+b[d]} − ${a[d]} = ${b[d]}.`]
      :[key,`Find ${day}, then the ${names[1]} (right) bar.`,`Read across to the scale: it reaches ${b[d]}.`],{f:fig}),
    ()=>pq(T,O,`How many ${ph[0]} were there altogether from Monday to Friday?`,"n",sum(a),
      [key,`Read only the ${names[0]} ${stacked?"parts":"bars"}: ${a.join(", ")}.`,`Add them: ${a.join(" + ")} = ${sum(a)}.`],{f:fig}),
    ()=>pq(T,O,`How many ${unit} were there in total on ${day}?`,"n",a[d]+b[d],
      stacked?[key,`For a compound bar the total is the top of the whole bar.`,`On ${day} the bar reaches ${a[d]+b[d]} (${a[d]} + ${b[d]}).`]
      :[key,`Read both bars for ${day}: ${a[d]} and ${b[d]}.`,`Total = ${a[d]} + ${b[d]} = ${a[d]+b[d]}.`],{f:fig}),
    ()=>{const diff=DAYS.map((_,i)=>Math.abs(a[i]-b[i])), mx=Math.max(...diff); if(diff.filter(x=>x===mx).length>1)return null;
      const i=diff.indexOf(mx);
      return pmc(T,O,`On which day was the difference between ${ph[0]} and ${ph[1]} the greatest?`,DAYN[DAYS[i]],DAYS.map(x=>DAYN[x]),
        [key,`Work out the difference for each day: ${DAYS.map((x,k)=>`${x} ${Math.max(a[k],b[k])} − ${Math.min(a[k],b[k])} = ${diff[k]}`).join("; ")}.`,`The biggest difference is ${mx}, on ${DAYN[DAYS[i]]}.`],{f:fig});},
    ()=>{const mx=Math.max(...b); if(b.filter(x=>x===mx).length>1)return null; const i=b.indexOf(mx);
      return pmc(T,O,`On which day were there the most ${ph[1]}?`,DAYN[DAYS[i]],DAYS.map(x=>DAYN[x]),
        [key,stacked?`Each ${names[1]} part = top of the bar − top of the bottom part: ${DAYS.map((x,k)=>`${x} ${a[k]+b[k]} − ${a[k]} = ${b[k]}`).join("; ")}.`:`Read the ${ph[1]}: ${DAYS.map((x,k)=>`${x} ${b[k]}`).join(", ")}.`,`The largest is ${mx}, on ${DAYN[DAYS[i]]}.`],{f:fig});},
    ()=>{const A=sum(a),B=sum(b); if(A===B)return null; const [hi,lo]=A>B?[ph[0],ph[1]]:[ph[1],ph[0]];
      return pq(T,O,`Over the whole week, how many more ${hi} than ${lo} were there?`,"n",Math.abs(A-B),
        [key,`${names[0]}: ${a.join(" + ")} = ${A}.`,`${names[1]}: ${b.join(" + ")} = ${B}.`,`Difference = ${Math.max(A,B)} − ${Math.min(A,B)} = ${Math.abs(A-B)}.`],{f:fig});},
  ];
  return PK(kinds)();
}

/* ---------- 2. mean, median, range, mode ---------- */
function genStats(){
  const T="Statistics";
  const n=PR(5,9), data=Array.from({length:n},()=>PR(1,30)), srt=d=>d.slice().sort((x,y)=>x-y);
  const kinds=[
    ()=>{const d=data.slice(); d[n-1]+=(n-sum(d)%n)%n; const S=sum(d);
      return pq(T,"Calculate the mean",`Find the mean of: ${d.join(", ")}`,"n",S/n,
        [`Mean = sum of all the values ÷ how many values there are.`,`Sum: ${d.join(" + ")} = ${S}.`,`There are ${n} values.`,`Mean = ${S} ÷ ${n} = ${pn(S/n)}.`]);},
    ()=>{const d=data.length%2?data:data.slice(0,n-1), m=d.length, s=srt(d), mid=(m+1)/2;
      return pq(T,"Find the median",`Find the median of: ${d.join(", ")}`,"n",s[mid-1],
        [`Put the numbers in order first: ${s.join(", ")}.`,`There are ${m} numbers (odd), so the median is the middle one: number ${mid} in the list.`,`Median = ${s[mid-1]}.`]);},
    ()=>{const d=data.length%2?data.slice(0,n-1):data, m=d.length, s=srt(d), A=s[m/2-1], B=s[m/2];
      return pq(T,"Find the median",`Find the median of: ${d.join(", ")}`,"n",(A+B)/2,
        [`Put the numbers in order first: ${s.join(", ")}.`,`There are ${m} numbers (even), so take the two middle ones: ${A} and ${B}.`,`Median = (${A} + ${B}) ÷ 2 = ${pn((A+B)/2)}.`]);},
    ()=>{const s=srt(data);if(s[0]===s[n-1])return null;
      return pq(T,"Find the range",`Find the range of: ${data.join(", ")}`,"n",s[n-1]-s[0],
        [`Range = largest value − smallest value.`,`Largest = ${s[n-1]}, smallest = ${s[0]}.`,`Range = ${s[n-1]} − ${s[0]} = ${s[n-1]-s[0]}.`]);},
    ()=>{const m=PR(2,20), d=shuffle([m,m,m,...data.slice(0,n-3).map(x=>x===m?x+1:x)]); const c={};d.forEach(x=>c[x]=(c[x]||0)+1);
      if(Object.values(c).filter(x=>x>=3).length>1)return null;
      return pq(T,"Find the mode",`Find the mode of: ${d.join(", ")}`,"n",m,
        [`The mode is the value that appears most often.`,`Count them: ${Object.entries(c).filter(([,k])=>k>1).map(([v,k])=>`${v} appears ${k} times`).join(", ")}; the rest appear once.`,`Mode = ${m}.`]);},
    ()=>{const k=n, d=data.slice(0,k); let S=sum(d); const fix=(k+1-S%(k+1))%(k+1); d[k-1]+=fix; S+=fix; if(S/k%1&&String(S/k).split(".")[1].length>2)return null;
      return pq(T,"Understand how the mean changes",`The numbers are ${d.join(", ")}. A score of 0 is added to the list. What is the new mean?`,"n",S/(k+1),
        [`Adding 0 does not change the total, but it adds one more value, so the mean goes down.`,`Sum = ${d.join(" + ")} = ${S} (still ${S} with the 0).`,`Now there are ${k} + 1 = ${k+1} values.`,`New mean = ${S} ÷ ${k+1} = ${pn(S/(k+1))}.`]);},
    ()=>{const A=Array.from({length:6},()=>PR(8,20)), B=Array.from({length:6},()=>PR(2,30));const rA=Math.max(...A)-Math.min(...A), rB=Math.max(...B)-Math.min(...B);if(rA===rB)return null;
      const who=rA<rB?"Amir":"Ben";
      return pmc(T,"Compare data using the range","Amir's scores: "+A.join(", ")+". Ben's scores: "+B.join(", ")+". Who is the more consistent player?",who,["Amir","Ben"],
        [`Consistent means the scores are close together, so compare the ranges. A smaller range is more consistent.`,`Amir: ${Math.max(...A)} − ${Math.min(...A)} = ${rA}.`,`Ben: ${Math.max(...B)} − ${Math.min(...B)} = ${rB}.`,`${who} has the smaller range, so ${who} is more consistent.`]);},
    ()=>{const m=PR(4,15), k=PR(4,6), others=Array.from({length:k-1},()=>PR(1,2*m)), last=m*k-sum(others); if(last<0||last>40)return null;
      return pq(T,"Use the mean to find a missing value",`The mean of ${k} numbers is ${m}. ${k-1} of them are ${others.join(", ")}. What is the missing number?`,"n",last,
        [`Total of all ${k} numbers = mean × how many = ${m} × ${k} = ${m*k}.`,`Total of the ones you know = ${others.join(" + ")} = ${sum(others)}.`,`Missing number = ${m*k} − ${sum(others)} = ${last}.`]);},
    ()=>{const cls=["0–9","10–19","20–29","30–39","40–49"], f=cls.map(()=>PR(1,12)), mx=Math.max(...f); if(f.filter(x=>x===mx).length>1)return null;
      return pmc(T,"Find the modal class",`The table shows the marks pupils scored in a quiz. What is the modal class?`,cls[f.indexOf(mx)],cls,
        [`The modal class is the group with the highest frequency.`,`Frequencies: ${cls.map((c,i)=>`${c}: ${f[i]}`).join(", ")}.`,`The highest is ${mx}, so the modal class is ${cls[f.indexOf(mx)]}.`],{f:{t:"table",head:["Marks","Frequency"],rows:cls.map((c,i)=>[c,String(f[i])])}});},
  ];
  return PK(kinds)();
}

/* ---------- 3. divisibility rules and Venn diagrams ---------- */
const dsum=n=>String(n).split("").reduce((s,c)=>s+ +c,0);
const RULE={3:n=>`digit sum ${String(n).split("").join(" + ")} = ${dsum(n)}, ${dsum(n)%3?"not ":""}a multiple of 3`,
  9:n=>`digit sum ${String(n).split("").join(" + ")} = ${dsum(n)}, ${dsum(n)%9?"not ":""}a multiple of 9`,
  4:n=>`last two digits ${String(n%100).padStart(2,"0")}, ${n%100%4?"not ":""}divisible by 4`};
const RULE_TEXT={3:"A number divides by 3 when the sum of its digits is a multiple of 3.",9:"A number divides by 9 when the sum of its digits is a multiple of 9.",4:"A number divides by 4 when the number made by its last two digits divides by 4."};
function genVenn(){
  const T="Factors, multiples and primes";
  const num=()=>PR(100,9999);
  const kinds=[
    ()=>{const d=PK([3,9,4]); let x=num(); if(Math.random()<.5)x=x-x%d+(x%d?d:0); const yes=x%d===0;
      return pmc(T,"Use divisibility rules",`Is ${pn(x)} divisible by ${d}?`,yes?"Yes":"No",["Yes","No"],[RULE_TEXT[d],`${pn(x)}: ${RULE[d](x)}.`,`So ${pn(x)} ${yes?"is":"is not"} divisible by ${d}.`]);},
    ()=>{const d=PK([3,9,4]); const good=num(), g=good-good%d+d, bad=[];while(bad.length<3){const b=num();if(b%d&&!bad.includes(b))bad.push(b);}
      return pmc(T,"Use divisibility rules",`Which of these numbers is divisible by ${d}?`,pn(g),bad.map(pn),[RULE_TEXT[d],...[g,...bad].map(x=>`${pn(x)}: ${RULE[d](x)}.`),`Only ${pn(g)} works.`]);},
    ()=>{const [A,B]=PK([[3,4],[4,9],[3,5],[2,9]]), x=PR(20,400), inA=x%A===0, inB=x%B===0;
      const R={a:`a (divisible by ${A} only)`,b:`b (divisible by both)`,c:`c (divisible by ${B} only)`,d:`d (neither: outside the circles)`}, r=inA&&inB?"b":inA?"a":inB?"c":"d";
      const why=n=>A===5||A===2||B===5||B===2?`${x} ÷ ${n} = ${pn(x/n)}${x%n?" (not a whole number)":""}`:`${RULE[n]?RULE[n](x):`${x} ÷ ${n} = ${pn(x/n)}`}`;
      return pmc(T,"Sort numbers in a Venn diagram",`${x} is put in the Venn diagram. Which region does it go in?`,R[r],Object.values(R),
        [`Test each circle. Circle A: divisible by ${A}? ${why(A)}, so ${inA?"yes":"no"}.`,`Circle B: divisible by ${B}? ${why(B)}, so ${inB?"yes":"no"}.`,`${inA&&inB?"It is in both circles, so it goes in the overlap":inA||inB?"It is in one circle only":"It is in neither circle, so it goes outside the circles but inside the box"}: region ${r}.`],
        {f:{t:"p-venn2",A:`Divisible by ${A}`,B:`Divisible by ${B}`}});},
    ()=>{const x=PR(10,300), m=[x%3===0,x%4===0,x%9===0];
      const L={"100":"a","010":"b","001":"c","110":"d","101":"e","011":"f","111":"g","000":"h"}, r=L[m.map(Number).join("")];
      const names={a:"a",b:"b",c:"c",d:"d",e:"e",f:"f",g:"g",h:"h (outside)"}, opts=shuffle(Object.keys(L).map(k=>L[k]).filter(v=>v!==r&&v!=="c"&&v!=="f")).slice(0,3);
      return pmc(T,"Sort numbers in a Venn diagram",`Which region does ${x} go in?`,names[r],opts.map(o=>names[o]),
        [`Test all three: ÷3? ${RULE[3](x)}. ÷4? ${RULE[4](x)}. ÷9? ${RULE[9](x)}.`,`So it is ${m[0]?"":"not "}in "divisible by 3", ${m[1]?"":"not "}in "divisible by 4" and ${m[2]?"":"not "}in "divisible by 9".`,`Remember every number that divides by 9 also divides by 3. That gives region ${names[r]}.`],
        {f:{t:"p-venn3",A:"÷ 3",B:"÷ 4",C:"÷ 9"}});},
    ()=>pmc(T,"Reason about Venn diagrams","In this Venn diagram, which two regions must be empty?","c and f",["a and b","d and g","e and h","b and d"],
        ["Look at the circle for ÷ 9.","Every number that divides by 9 also divides by 3 (9 = 3 × 3).","So no number can be in ÷ 9 but outside ÷ 3: regions c and f must be empty."],{f:{t:"p-venn3",A:"÷ 3",B:"÷ 4",C:"÷ 9"}}),
    ()=>{const [A,B]=PK([[3,4],[4,9],[2,3],[3,5]]), list=Array.from({length:7},()=>PR(10,120)); const both=list.filter(x=>x%A===0&&x%B===0);
      return pq(T,"Sort numbers in a Venn diagram",`These numbers go in a Venn diagram with circles "divisible by ${A}" and "divisible by ${B}": ${list.join(", ")}. How many go in the overlap?`,"n",both.length,
        [`The overlap holds numbers divisible by ${A} AND by ${B} (that is, by ${A*B/((x,y)=>{while(y)[x,y]=[y,x%y];return x;})(A,B)}).`,`Check each: ${list.map(x=>`${x} ${x%A===0&&x%B===0?"✓":"✗"}`).join(", ")}.`,`${both.length} number${both.length===1?"":"s"} go${both.length===1?"es":""} in the overlap${both.length?`: ${both.join(", ")}`:""}.`]);},
  ];
  return PK(kinds)();
}

/* ---------- 4. factors, multiples, HCF and LCM ---------- */
const facs=n=>{const f=[];for(let i=1;i<=n;i++)if(n%i===0)f.push(i);return f;};
const pairs=n=>facs(n).filter(a=>a*a<=n).map(a=>`${a} × ${n/a}`).join(", ");
const pgcd=(a,b)=>b?pgcd(b,a%b):a;
function genFactors(){
  const T="Factors, multiples and primes", RICH=[12,16,18,20,24,28,30,32,36,40,42,45,48,54,56,60,63,64,72,80,84,90,96,100];
  const kinds=[
    ()=>{const n=PK(RICH), f=facs(n), miss=PK(f.slice(1,-1)), extra=PK([5,7,8,9,11,12,14].filter(x=>n%x));
      return pmc(T,"List factors in pairs",`Which list shows all the factors of ${n}?`,f.join(", "),[f.filter(x=>x!==miss).join(", "),[...f,extra].sort((a,b)=>a-b).join(", "),f.slice(1,-1).join(", ")],
        [`Find factors in pairs, starting from 1: ${pairs(n)}.`,`Stop when the pairs meet.`,`Factors of ${n}: ${f.join(", ")}.`]);},
    ()=>{const n=PK(RICH), f=facs(n);
      return pq(T,"List factors in pairs",`How many factors does ${n} have?`,"n",f.length,[`Find factors in pairs: ${pairs(n)}.`,`List them: ${f.join(", ")}.`,`That is ${f.length} factors.`]);},
    ()=>{const n=PK(RICH), a=PK(facs(n).slice(1,-1));
      return pq(T,"List factors in pairs",`${n} = ${a} × ?`,"n",n/a,[`Factors come in pairs that multiply to ${n}.`,`${n} ÷ ${a} = ${n/a}.`,`So ${n} = ${a} × ${n/a}.`]);},
    ()=>{const g=PK([2,3,4,5,6,8,9,12]), a=g*PR(2,8), b=g*PR(2,8); if(a===b)return null; const h=pgcd(a,b), c=facs(a).filter(x=>b%x===0);
      return pq(T,"Find the highest common factor",`What is the highest common factor (HCF) of ${a} and ${b}?`,"n",h,
        [`Factors of ${a}: ${facs(a).join(", ")}.`,`Factors of ${b}: ${facs(b).join(", ")}.`,`Common factors: ${c.join(", ")}.`,`The highest is ${h}, so HCF = ${h}.`]);},
    ()=>{const a=PR(3,12), b=PR(3,15); if(a===b)return null; const l=a*b/pgcd(a,b), ma=[],mb=[];for(let k=1;k*a<=l;k++)ma.push(k*a);for(let k=1;k*b<=l;k++)mb.push(k*b);
      return pq(T,"Find the lowest common multiple",`What is the lowest common multiple (LCM) of ${a} and ${b}?`,"n",l,
        [`Multiples of ${a}: ${ma.join(", ")}…`,`Multiples of ${b}: ${mb.join(", ")}…`,`The first number in both lists is ${l}, so LCM = ${l}.`]);},
    ()=>{const [a,b]=PK([[24,36],[18,30],[20,30],[16,24],[12,18],[28,42],[30,45],[32,48],[36,48],[40,60]]), c=facs(a).filter(x=>b%x===0);
      const wrong=[facs(a).join(", "),c.slice(0,-1).join(", "),[...c,PK(facs(a).filter(x=>b%x))].sort((x,y)=>x-y).join(", ")];
      return pmc(T,"Use a Venn diagram of factors",`The factors of ${a} and the factors of ${b} are put in a Venn diagram. Which numbers go in the overlap?`,c.join(", "),wrong,
        [`Factors of ${a}: ${facs(a).join(", ")}.`,`Factors of ${b}: ${facs(b).join(", ")}.`,`The overlap holds the numbers in both lists: ${c.join(", ")}. (The biggest, ${c[c.length-1]}, is the HCF.)`],{f:{t:"p-venn2",A:`Factors of ${a}`,B:`Factors of ${b}`,plain:true}});},
    ()=>{const [a,b]=PK([[6,8],[4,10],[12,15],[6,9],[8,12],[10,15],[9,12],[14,21],[20,30],[6,10]]), l=a*b/pgcd(a,b);
      return pq(T,"Solve problems with HCF and LCM",`Bus A leaves every ${a} minutes and bus B every ${b} minutes. Both leave at 9:00. How many minutes until they next leave together?`,"n",l,
        [`They leave together at times that are multiples of both ${a} and ${b}: that is the LCM.`,`Multiples of ${a}: ${Array.from({length:l/a},(_,k)=>(k+1)*a).join(", ")}. Multiples of ${b}: ${Array.from({length:l/b},(_,k)=>(k+1)*b).join(", ")}.`,`LCM = ${l}, so after ${l} minutes.`],{u:"min"});},
    ()=>{const g=PK([3,4,5,6,8]), x=g*PR(3,9), y=g*PR(3,9); if(x===y)return null; const h=pgcd(x,y);
      return pq(T,"Solve problems with HCF and LCM",`${x} pencils and ${y} rubbers are shared into identical packs with none left over. What is the greatest number of packs?`,"n",h,
        [`The number of packs must divide both ${x} and ${y}: that is the HCF.`,`Factors of ${x}: ${facs(x).join(", ")}. Factors of ${y}: ${facs(y).join(", ")}.`,`HCF = ${h}, so ${h} packs.`]);},
  ];
  return PK(kinds)();
}

/* ---------- 5. tally charts, frequency tables and histograms ---------- */
function genFreq(){
  const T="Statistics";
  const [thing,unit,w,start]=PK([["apples","g",100,100],["parcels","g",100,200],["pupils' heights","cm",10,120],["journeys","min",10,0]]);
  const k=5, cls=Array.from({length:k},(_,i)=>[start+i*w,start+(i+1)*w]), f=cls.map(()=>PR(1,12));
  const lab=([a,b])=>`${a} ≤ x < ${b}`, tot=sum(f);
  const tally={t:"p-tally",head:[`${unit==="g"?"Mass":unit==="cm"?"Height":"Time"} (${unit})`,"Tally","Frequency"],rows:cls.map((c,i)=>[lab(c),f[i]])};
  const hist={t:"p-hist",title:`${thing[0].toUpperCase()+thing.slice(1)}`,unit,edges:[...cls.map(c=>c[0]),cls[k-1][1]],f};
  const kinds=[
    ()=>{const i=PR(0,k-1); return pq(T,"Read a tally chart",`The tally chart shows the ${thing}. What is the frequency for ${lab(cls[i])}?`,"n",f[i],
      [`Each ⧸ crossing four lines is a bundle of 5.`,`For ${lab(cls[i])}: ${Math.floor(f[i]/5)} bundle${Math.floor(f[i]/5)===1?"":"s"} of 5 and ${f[i]%5} more.`,`Frequency = ${Math.floor(f[i]/5)} × 5 + ${f[i]%5} = ${f[i]}.`],{f:{...tally,hide:true}});},
    ()=>{const i=PR(1,k-1), t=cls[i][0], s=f.slice(i);
      return pq(T,"Use cumulative frequency",`Use the ${Math.random()<.5?"frequency diagram":"tally chart"}. How many ${thing} are at least ${t} ${unit}?`,"n",sum(s),
        [`"At least ${t}" means ${t} or more: every group from ${lab(cls[i])} upwards.`,...(s.length>1?[`Those frequencies: ${s.join(", ")}.`,`Add them: ${s.join(" + ")} = ${sum(s)}.`]:[`That frequency is ${s[0]}, so the answer is ${s[0]}.`])],{f:Math.random()<.5?hist:tally});},
    ()=>{const i=PR(1,k-1), t=cls[i][0], s=f.slice(0,i);
      return pq(T,"Use cumulative frequency",`Use the frequency diagram. How many ${thing} are less than ${t} ${unit}?`,"n",sum(s),
        [`"Less than ${t}" means every group below ${t}: ${cls.slice(0,i).map(lab).join(", ")}.`,...(s.length>1?[`Those frequencies: ${s.join(", ")}.`,`Add them: ${s.join(" + ")} = ${sum(s)}.`]:[`That frequency is ${s[0]}, so the answer is ${s[0]}.`])],{f:hist});},
    ()=>{const mx=Math.max(...f); if(f.filter(x=>x===mx).length>1)return null; const i=f.indexOf(mx);
      return pmc(T,"Find the modal class","Use the frequency diagram. What is the modal class?",lab(cls[i]),cls.map(lab),
        [`The modal class is the tallest bar (the highest frequency).`,`Frequencies: ${cls.map((c,j)=>`${lab(c)}: ${f[j]}`).join("; ")}.`,`The highest is ${mx}: ${lab(cls[i])}.`],{f:hist});},
    ()=>pq(T,"Read a frequency diagram",`Use the frequency diagram. How many ${thing} were there altogether?`,"n",tot,
        [`Read the height of every bar: ${f.join(", ")}.`,`Add them: ${f.join(" + ")} = ${tot}.`],{f:hist}),
    ()=>{const i=PR(1,k-1), v=cls[i][0];
      return pmc(T,"Group continuous data",`One of the ${thing} measures exactly ${v} ${unit}. Which group does it go in?`,lab(cls[i]),[lab(cls[i-1]),...cls.filter((_,j)=>j!==i&&j!==i-1).map(lab)],
        [`Read the signs: a ≤ x < b includes a but not b.`,`${v} is not less than ${v}, so it does not go in ${lab(cls[i-1])}.`,`${v} ≤ x < ${cls[i][1]} includes ${v}: it goes in ${lab(cls[i])}.`]);},
    ()=>pmc(T,"Draw frequency diagrams","When you draw a frequency diagram for grouped continuous data (like masses or times), what must the bars do?","Touch, with no gaps between them",["Have equal gaps between them","Be different colours","Be drawn in order of height"],
        ["Continuous data has no gaps: one group ends exactly where the next begins.","So the bars sit side by side.","The bars must touch, with no gaps between them."]),
  ];
  return PK(kinds)();
}

/* ---------- 6. line graphs: starting values, differences, time gaps ---------- */
function genLine(){
  const T="Statistics", O="Read a line graph";
  const [title,names,unit,lo,hi]=PK([["Temperature in two cities",["London","Paris"],"°C",2,24],["Temperature in a classroom and outside",["Inside","Outside"],"°C",0,22],["Water in two tanks",["Tank A","Tank B"],"litres",10,80]]);
  const times=["08:00","10:00","12:00","14:00","16:00","18:00"], n=times.length;
  const st=unit==="litres"?10:2, mk=()=>{let v=PR(lo,Math.floor((lo+hi)/2));return times.map(()=>{v=Math.max(lo,Math.min(hi,v+PK([-2,-1,0,1,2,3])*st/2*2));return Math.round(v/st)*st;});};
  const a=mk(), b=mk(); if(a.join()===b.join())return null;
  const fig={t:"p-line",title,unit,labels:times,series:[{name:names[0],values:a},{name:names[1],values:b}]};
  const key=`Check the key: ${names[0]} is the dark line with round dots, ${names[1]} the light line with squares.`;
  const i=PR(0,n-1), j=PR(0,n-1);
  const kinds=[
    ()=>pq(T,O,`What was the ${unit==="°C"?"temperature":"amount of water"} in ${names[1]} at the start (${times[0]})?`,"n",b[0],[key,`The start is the first point, at ${times[0]}.`,`Read across from the ${names[1]} point to the scale: ${b[0]} ${unit}.`],{f:fig,u:unit==="°C"?"°C":""}),
    ()=>{if(a[i]===b[i])return null;return pq(T,O,`At ${times[i]}, how much ${unit==="°C"?"warmer":"more"} was ${a[i]>b[i]?names[0]:names[1]} than ${a[i]>b[i]?names[1]:names[0]}?`,"n",Math.abs(a[i]-b[i]),
      [key,`At ${times[i]}: ${names[0]} = ${a[i]}, ${names[1]} = ${b[i]}.`,`Difference = ${Math.max(a[i],b[i])} − ${Math.min(a[i],b[i])} = ${Math.abs(a[i]-b[i])} ${unit}.`],{f:fig});},
    ()=>{if(i===j||a[i]===a[j])return null;const [x,y]=i<j?[i,j]:[j,i];const d=a[y]-a[x];
      return pq(T,O,`By how much did ${names[0]} ${d>0?"rise":"fall"} between ${times[x]} and ${times[y]}?`,"n",Math.abs(d),
        [key,`${names[0]} at ${times[x]}: ${a[x]}. At ${times[y]}: ${a[y]}.`,`Change = ${Math.max(a[x],a[y])} − ${Math.min(a[x],a[y])} = ${Math.abs(d)} ${unit}.`],{f:fig});},
    ()=>{const mx=Math.max(...b);if(b.filter(v=>v===mx).length>1)return null;const k=b.indexOf(mx);
      return pmc(T,O,`At what time was ${names[1]} at its highest?`,times[k],times,[key,`Find the highest point on the ${names[1]} line.`,`It is ${mx} ${unit}, at ${times[k]}.`],{f:fig});},
    ()=>{const k=a.findIndex((v,x)=>v>=a[0]+2*st&&x>0);if(k<1)return null;const hrs=(k)*2;
      return pq(T,O,`How many hours after ${times[0]} did ${names[0]} first reach ${a[k]} ${unit}?`,"n",hrs,
        [key,`Follow the ${names[0]} line from ${times[0]}: it first reaches ${a[k]} at ${times[k]}.`,`Time difference = ${times[k]} − ${times[0]} = ${hrs} hours.`],{f:fig});},
  ];
  return PK(kinds)();
}

/* ---------- 7. reasoning: the traps from the test (mean with a 0, choosing a player, median and range together, HCF or LCM) ---------- */
function genReason(){
  const kinds=[
    ()=>{const d=Array.from({length:5},()=>PR(1,5)), S=sum(d), m=S/5;
      return pmc("Statistics","Understand how the mean changes",`Five houses have ${d.join(", ")} children. A sixth house with 0 children is added. What happens to the mean?`,"It goes down",["It goes up","It stays the same","You cannot tell"],
        [`Use the numbers in the question, not a guess about the new house: it has 0 children.`,`Mean now = ${S} ÷ 5 = ${pn(m)}. With the sixth house: ${S} + 0 = ${S}, divided by 6 = ${pn(S/6)}.`,`The total stays the same but is shared by more houses, so the mean goes down.`]);},
    ()=>{const mA=PR(12,18), mB=mA+PR(1,3), rA=PR(2,5), rB=rA+PR(8,15);
      return pmc("Statistics","Compare data using the mean and the range",`Amy: mean score ${mA}, range ${rA}. Beth: mean score ${mB}, range ${rB}. The coach needs someone who scores well every time. Who should she choose and why?`,
        `Amy: her range is smaller, so she is more consistent`,[`Beth: her mean is higher`,`Beth: her range is bigger`,`Amy: her mean is lower`],
        [`"Scores well every time" is about consistency, and consistency is shown by the range.`,`Amy's range ${rA} is much smaller than Beth's ${rB}: Amy's scores are close together.`,`Beth's mean is a little higher (${mB} vs ${mA}), but her scores vary a lot. Choose Amy, and give the reason using the range.`]);},
    ()=>{const A=Array.from({length:7},()=>PR(10,30)).sort((x,y)=>x-y), B=Array.from({length:7},()=>PR(5,35)).sort((x,y)=>x-y);
      const mA=A[3], mB=B[3], rA=A[6]-A[0], rB=B[6]-B[0]; if(mA===mB||rA===rB)return null;
      const hi=mA>mB?"Class A":"Class B", con=rA<rB?"Class A":"Class B";
      const right=`${hi} has the higher median, so did better on average; ${con} has the smaller range, so was more consistent`;
      return pmc("Statistics","Compare two sets of data",`Test marks. Class A: ${shuffle(A).join(", ")}. Class B: ${shuffle(B).join(", ")}. Which is the best comparison?`,right,
        [`${hi} did better because its top mark is higher`,`${hi===con?(hi==="Class A"?"Class B":"Class A"):con} has the higher median and the smaller range`,`They are the same because they both have 7 marks`],
        [`A full comparison talks about two things: an average (median) and the spread (range).`,`Class A in order: ${A.join(", ")}: median ${mA}, range ${A[6]} − ${A[0]} = ${rA}. Class B in order: ${B.join(", ")}: median ${mB}, range ${B[6]} − ${B[0]} = ${rB}.`,`Higher median → better on average (${hi}). Smaller range → more consistent (${con}).`]);},
    ()=>{const d=Array.from({length:5},()=>PR(1,20)); const s=d.slice().sort((x,y)=>x-y); if(d[2]===s[2]||new Set(d).size<5)return null;
      return pmc("Statistics","Find the median",`Sam says the median of ${d.join(", ")} is ${d[2]}, because it is in the middle. What did Sam do wrong?`,`He did not put the numbers in order first: the median is ${s[2]}`,
        [`Nothing: the median is ${d[2]}`,`He should have added them: the median is ${sum(d)}`,`He should take the largest: the median is ${s[4]}`],
        [`Always put the numbers in order before finding the middle one.`,`In order: ${s.join(", ")}.`,`The middle (3rd) number is ${s[2]}, so the median is ${s[2]}.`]);},
    ()=>{const [a,b]=PK([[12,18],[8,12],[6,15],[10,15],[9,12],[14,21],[16,24],[20,30]]), h=pgcd(a,b), l=a*b/h, want=Math.random()<.5?"HCF":"LCM";
      return pmc("Factors, multiples and primes","Tell HCF and LCM apart",`What is the ${want==="HCF"?"highest common factor (HCF)":"lowest common multiple (LCM)"} of ${a} and ${b}?`,String(want==="HCF"?h:l),
        [String(want==="HCF"?l:h),String(a*b),String(want==="HCF"?Math.min(a,b):Math.max(a,b))],
        [`HCF = the biggest number that divides into both (a factor, so it is small). LCM = the smallest number both divide into (a multiple, so it is big).`,`Factors of ${a}: ${facs(a).join(", ")}; of ${b}: ${facs(b).join(", ")} → HCF = ${h}.`,`Multiples of ${a}: ${Array.from({length:l/a},(_,k)=>(k+1)*a).join(", ")}; of ${b}: ${Array.from({length:l/b},(_,k)=>(k+1)*b).join(", ")} → LCM = ${l}.`]);},
    ()=>{const x=PK([36,72,108,144,180,216,252,288]);
      return pmc("Factors, multiples and primes","Sort numbers in a Venn diagram",`Which region does ${x} go in?`,"g",["d","e","a","h (outside)"],
        [`Test all three: ${RULE[3](x)}; ${RULE[4](x)}; ${RULE[9](x)}.`,`It divides by 3, by 4 and by 9.`,`A number in all three circles goes in the middle, where all three overlap: region g.`],{f:{t:"p-venn3",A:"÷ 3",B:"÷ 4",C:"÷ 9"}});},
  ];
  return PK(kinds)();
}


/* ---------- 8. pie charts: angle per item, each angle, checking that they add to 360° ---------- */
function genPie(){
  const T="Statistics", O1="Pie charts: angle for one item", O2="Pie charts: work out the angles", O3="Pie charts: read a pie chart", O4="Pie charts: check the angles";
  const [title,unit,cats]=PK([["Favourite sports","pupils",["Football","Swimming","Tennis","Netball","Rugby"]],["How pupils travel to school","pupils",["Walk","Car","Bus","Bike","Train"]],
    ["Favourite fruit","people",["Apples","Bananas","Grapes","Oranges","Pears"]],["Pets owned","children",["Dogs","Cats","Fish","Rabbits","Birds"]],["Lunch choices","pupils",["Pizza","Pasta","Salad","Soup","Sandwiches"]]]);
  const N=PK([12,18,20,24,30,36,40,45,60,72,90,120]), per=360/N, k=PR(3,Math.min(5,N>=20?5:4));
  let f=[]; for(let g=0;g<200;g++){const cut=[...new Set(Array.from({length:k-1},()=>PR(1,N-1)))].sort((a,b)=>a-b);if(cut.length!==k-1)continue;f=[cut[0],...cut.slice(1).map((c,i)=>c-cut[i]),N-cut[k-2]];if(f.every(x=>x*per>=24))break;f=[];}
  if(f.length!==k)return null; // every slice at least 24°, so it can be read and labelled
  const names=cats.slice(0,k), ang=f.map(x=>x*per), i=PR(0,k-1), tbl={t:"table",head:["Category","Frequency"],rows:[...names.map((c,j)=>[c,String(f[j])]),["Total",String(N)]]};
  const kinds=[
    ()=>pq(T,O1,`${N} ${unit} were asked about "${title.toLowerCase()}". You draw a pie chart. How many degrees stand for one person?`,"n",per,
      [`A whole pie chart (a full circle) is 360°.`,`Share the 360° between all ${N} ${unit}: 360 ÷ ${N}.`,`360 ÷ ${N} = ${pn(per)}°, so each person is ${pn(per)}°.`],{u:"°"}),
    ()=>pq(T,O2,`The table shows ${title.toLowerCase()} for ${N} ${unit}. You draw a pie chart. What is the angle for ${names[i]}?`,"n",ang[i],
      [`Angle for one person: 360° ÷ ${N} = ${pn(per)}°.`,`${names[i]} has ${f[i]} ${unit}.`,`Angle = ${f[i]} × ${pn(per)}° = ${pn(ang[i])}°.`],{u:"°",f:tbl}),
    ()=>pq(T,O3,`This pie chart shows ${title.toLowerCase()} for ${N} ${unit}. How many ${unit} chose ${names[i]}?`,"n",f[i],
      [`The whole circle (360°) is all ${N} ${unit}, so one person is 360 ÷ ${N} = ${pn(per)}°.`,`The ${names[i]} slice is ${pn(ang[i])}°.`,`Number = ${pn(ang[i])} ÷ ${pn(per)} = ${f[i]} ${unit}.`],{f:{t:"p-pie",title,names,ang,show:true}}),
    ()=>{const known=ang.filter((_,j)=>j!==i);
      return pq(T,O4,`In a pie chart the angles for ${names.filter((_,j)=>j!==i).join(", ")} are ${known.map(a=>pn(a)+"°").join(", ")}. What must the angle for ${names[i]} be?`,"n",ang[i],
        [`All the angles in a pie chart add up to 360°.`,`Add the ones you know: ${known.map(pn).join(" + ")} = ${pn(sum(known))}°.`,`${names[i]} = 360 − ${pn(sum(known))} = ${pn(ang[i])}°.`],{u:"°"});},
    ()=>{const bad=ang.slice(); bad[i]+=PK([-10,10,-5,5,20]); const tot=sum(bad); if(tot===360)return null;
      return pmc(T,O4,`Sam worked out these pie chart angles: ${names.map((c,j)=>`${c} ${pn(bad[j])}°`).join(", ")}. What does this tell you?`,"There is a mistake: the angles must add up to 360°",
        ["The pie chart is correct","There is a mistake: the angles must add up to 180°","It is correct because every slice has an angle"],
        [`Check a pie chart by adding all the angles: they must make a full turn, 360°.`,`${bad.map(pn).join(" + ")} = ${pn(tot)}°, not 360°.`,`So at least one angle is wrong. (Each angle = frequency × ${pn(per)}°.)`]);},
    ()=>{const j=(i+1)%k; if(f[i]===f[j])return null; const more=f[i]>f[j]?names[i]:names[j];
      return pq(T,O3,`In this pie chart of ${N} ${unit}, how many more ${unit} chose ${more} than ${more===names[i]?names[j]:names[i]}?`,"n",Math.abs(f[i]-f[j]),
        [`One person = 360 ÷ ${N} = ${pn(per)}°.`,`${names[i]}: ${pn(ang[i])} ÷ ${pn(per)} = ${f[i]}. ${names[j]}: ${pn(ang[j])} ÷ ${pn(per)} = ${f[j]}.`,`Difference = ${Math.abs(f[i]-f[j])} ${unit}.`],{f:{t:"p-pie",title,names,ang,show:true}});},
  ];
  return PK(kinds)();
}

/* ---------- 9. spreadsheets: cell references and formulas ---------- */
function genSheet(){
  const T="Spreadsheets";
  const cols=["A","B","C","D"], R=5, item=PK([["Item","Price (£)","Number","Cost (£)"],["Pupil","Maths","English","Science"],["Day","Cakes","Cookies","Pies"]]);
  const names=item[0]==="Item"?shuffle(["Pens","Rulers","Books","Glue","Paper"]):item[0]==="Pupil"?shuffle(["Amy","Ben","Chen","Dina","Eli"]):["Mon","Tue","Wed","Thu","Fri"];
  const rows=Array.from({length:R-1},(_,r)=>[names[r],...[1,2].map(()=>PR(2,30))]);
  const grid=[item.slice(0,3),...rows.map(r=>r.map(String))]; // rows 1..R, columns A..C
  const cell=(c,r)=>grid[r-1][cols.indexOf(c)], fig=hl=>({t:"p-sheet",grid,hl});
  const c=PK(["B","C"]), r1=2, rN=R, vals=[...Array(rN-r1+1)].map((_,k)=>+cell(c,r1+k)), rr=PR(2,R), nm=cell("A",rr);
  const kinds=[
    ()=>pmc(T,"Spreadsheets: cell references",`Which cell contains "${nm}"?`,`A${rr}`,[`${rr}A`,`B${rr}`,`A${rr===2?3:rr-1}`,`${rr}`],
      [`A cell reference is the column letter, then the row number.`,`"${nm}" is in column A.`,`It is in row ${rr}, so the cell is A${rr}.`],{f:fig([`A${rr}`])}),
    ()=>pq(T,"Spreadsheets: cell references",`What number is in cell ${c}${rr}?`,"n",+cell(c,rr),
      [`Go to column ${c} (across the top).`,`Go down to row ${rr} (down the side).`,`Cell ${c}${rr} contains ${cell(c,rr)}.`],{f:fig([])}),
    ()=>pq(T,"Spreadsheets: SUM formulas",`Cell ${c}${R+1} contains the formula =SUM(${c}${r1}:${c}${rN}). What number does it show?`,"n",sum(vals),
      [`=SUM(${c}${r1}:${c}${rN}) adds every cell from ${c}${r1} down to ${c}${rN}.`,`Those cells are ${vals.join(", ")}.`,`${vals.join(" + ")} = ${sum(vals)}.`],{f:fig([`${c}${r1}:${c}${rN}`])}),
    ()=>pmc(T,"Spreadsheets: SUM formulas",`Which formula adds up all the numbers from ${c}${r1} to ${c}${rN}?`,`=SUM(${c}${r1}:${c}${rN})`,[`SUM(${c}${r1}:${c}${rN})`,`=SUM(${c}${r1}-${c}${rN})`,`=${c}${r1}+${c}${rN}`,`=SUM(${r1}${c}:${rN}${c})`],
      [`A formula always starts with = .`,`SUM( … ) adds up a range of cells. A range is written first cell : last cell.`,`So =SUM(${c}${r1}:${c}${rN}). (=${c}${r1}+${c}${rN} would add only the first and last cells.)`],{f:fig([])}),
    ()=>{const a=PR(2,R); let b=PR(2,R); if(a===b)b=a===R?2:a+1; const x=+cell(c,a),y=+cell(c,b);
      return pq(T,"Spreadsheets: formulas",`Cell D2 contains =${c}${a}+${c}${b}. What number does it show?`,"n",x+y,[`${c}${a} is ${x} and ${c}${b} is ${y}.`,`=${c}${a}+${c}${b} adds them: ${x} + ${y} = ${x+y}.`],{f:fig([`${c}${a}`,`${c}${b}`])});},
    ()=>{const x=+cell("B",rr),y=+cell("C",rr);
      return pq(T,"Spreadsheets: formulas",`Cell D${rr} contains =B${rr}*C${rr}. What number does it show?`,"n",x*y,[`In a spreadsheet * means × (multiply).`,`B${rr} is ${x} and C${rr} is ${y}.`,`${x} × ${y} = ${x*y}.`],{f:fig([`B${rr}`,`C${rr}`])});},
    ()=>pmc(T,"Spreadsheets: formulas",`What does ${c}${r1}:${c}${rN} mean in a formula?`,`All the cells from ${c}${r1} to ${c}${rN}`,[`Only cells ${c}${r1} and ${c}${rN}`,`${c}${r1} divided by ${c}${rN}`,`Row ${r1} to row ${rN} of every column`],
      [`A colon : between two cells means a range: every cell from the first to the last.`,`So ${c}${r1}:${c}${rN} is ${[...Array(rN-r1+1)].map((_,k)=>c+(r1+k)).join(", ")}.`]),
  ];
  return PK(kinds)();
}

/* ---------- 10. range and consistency: comparing two sets of data ---------- */
function genRange(){
  const T="Statistics";
  const P=shuffle(["Amir","Ben","Chloe","Dev","Ella","Finn"]).slice(0,2);
  const mk=(lo,hi,n=6)=>Array.from({length:n},()=>PR(lo,hi));
  const rng=a=>Math.max(...a)-Math.min(...a), mean=a=>sum(a)/a.length;
  const kinds=[
    ()=>{const a=mk(3,40,PR(6,8));if(!rng(a))return null;return pq(T,"Range: find the range",`${P[0]}'s quiz scores are ${a.join(", ")}. What is the range?`,"n",rng(a),
      [`Range = largest value − smallest value.`,`Largest = ${Math.max(...a)}, smallest = ${Math.min(...a)}.`,`Range = ${Math.max(...a)} − ${Math.min(...a)} = ${rng(a)}.`]);},
    ()=>{const lo=PR(2,20), r=PR(5,25);return pq(T,"Range: find a missing value",`A set of data has a range of ${r}. The smallest value is ${lo}. What is the largest value?`,"n",lo+r,
      [`Range = largest − smallest, so largest = smallest + range.`,`Largest = ${lo} + ${r} = ${lo+r}.`]);},
    ()=>{const A=mk(12,18),B=mk(4,30);if(rng(A)===rng(B))return null;const w=rng(A)<rng(B)?P[0]:P[1];
      return pmc(T,"Range: who is more consistent",`${P[0]}'s scores: ${A.join(", ")}. ${P[1]}'s scores: ${B.join(", ")}. Who is more consistent?`,w,[P[0],P[1]],
        [`Consistent = the scores stay close together. Use the range: the smaller range is more consistent.`,`${P[0]}: ${Math.max(...A)} − ${Math.min(...A)} = ${rng(A)}. ${P[1]}: ${Math.max(...B)} − ${Math.min(...B)} = ${rng(B)}.`,`${w} has the smaller range, so ${w} is more consistent.`]);},
    ()=>{let A,B;for(let g=0;g<200;g++){A=mk(14,18);B=mk(8,30);if(mean(B)>mean(A)+1&&rng(B)>rng(A))break;}if(!(mean(B)>mean(A)&&rng(B)>rng(A)))return null;
      return pmc(T,"Range: consistent or higher scores",`${P[0]}: ${A.join(", ")} (mean ${pn(mean(A))}). ${P[1]}: ${B.join(", ")} (mean ${pn(mean(B))}). Which statement is true?`,
        `${P[1]} has higher scores on average, but ${P[0]} is more consistent`,[`${P[1]} is more consistent because the mean is higher`,`${P[0]} has higher scores and is more consistent`,`They are equally consistent`],
        [`Two different questions: "higher scores" → compare the means; "more consistent" → compare the ranges.`,`Means: ${P[0]} ${pn(mean(A))}, ${P[1]} ${pn(mean(B))}, so ${P[1]} scores higher on average.`,`Ranges: ${P[0]} ${rng(A)}, ${P[1]} ${rng(B)}, so ${P[0]} is more consistent.`]);},
    ()=>{const r1=PR(3,9),r2=PR(15,30);return pmc(T,"Range: what the range tells you",`Class X's test marks have a range of ${r1}. Class Y's have a range of ${r2}. What does this tell you?`,
      `Class X's marks are closer together (more consistent)`,[`Class X did better in the test`,`Class Y did better in the test`,`Class Y's marks are more consistent`],
      [`The range shows how spread out the data is, not how high it is.`,`A smaller range (${r1}) means the marks are closer together: more consistent.`,`To say who did better you would compare an average (mean or median), not the range.`]);},
  ];
  return PK(kinds)();
}


/* ---------- 11. estimating: round each number to 1 significant figure, then work it out ---------- */
const sf1=x=>{const m=Math.pow(10,Math.floor(Math.log10(Math.abs(x))));return Math.round(x/m)*m;};
const sfStep=x=>`${pn(x)} ≈ ${pn(sf1(x))}`;
function genEst(){
  const T="Rounding and estimation", O="Estimate by rounding to 1 significant figure";
  const nice=(lo,hi)=>{for(let g=0;g<50;g++){const v=+(PR(lo*10,hi*10)/10).toFixed(1);const f=String(v).replace(".","").replace(/^0+/,"");if(Math.abs(v-sf1(v))/sf1(v)>.03&&f[1]!=="5")return v;}return PR(lo,hi)+.3;};
  const kinds=[
    ()=>{const a=nice(11,95),b=nice(11,95),A=sf1(a),B=sf1(b);return pq(T,O,`Estimate ${pn(a)} × ${pn(b)} by rounding each number to 1 significant figure.`,"n",A*B,
      [`Round each number to 1 significant figure (look at the second digit: 5 or more rounds up).`,`${sfStep(a)} and ${sfStep(b)}.`,`${pn(A)} × ${pn(B)} = ${pn(A*B)}.`]);},
    ()=>{const B=PK([2,4,5,20,40,50]),Q=PK([3,4,6,7,8,9]),A=B*Q*PK([1,10]);const a=A+PR(-A*.08,A*.08)|0,b=+(B+(B>=20?PR(-3,3):PR(-4,4)/10)).toFixed(1);if(sf1(a)!==A||sf1(b)!==B||a===A)return null;
      return pq(T,O,`Estimate ${pn(a)} ÷ ${pn(b)} by rounding each number to 1 significant figure.`,"n",A/B,[`Round each number to 1 significant figure.`,`${sfStep(a)} and ${sfStep(b)}.`,`${pn(A)} ÷ ${pn(B)} = ${pn(A/B)}.`]);},
    ()=>{const a=PR(310,890),b=PR(110,490),c=nice(11,49),A=sf1(a),B=sf1(b),C=sf1(c);if((A+B)%C)return null;
      return pq(T,O,`Estimate (${pn(a)} + ${pn(b)}) ÷ ${pn(c)} by rounding each number to 1 significant figure.`,"n",(A+B)/C,
        [`Round every number to 1 significant figure first.`,`${sfStep(a)}, ${sfStep(b)}, ${sfStep(c)}.`,`Brackets first: ${pn(A)} + ${pn(B)} = ${pn(A+B)}.`,`${pn(A+B)} ÷ ${pn(C)} = ${pn((A+B)/C)}.`]);},
    ()=>{const a=+(PR(31,89)/10).toFixed(1),b=+(PR(110,490)/10).toFixed(1),A=sf1(a),B=sf1(b);const est=A*B,real=a*b,over=est>real;
      return pmc(T,"Decide if an estimate is too big or too small",`Freya estimates ${pn(a)} × ${pn(b)} as ${pn(A)} × ${pn(B)} = ${pn(est)}. Is her estimate bigger or smaller than the real answer?`,over?"Bigger (an overestimate)":"Smaller (an underestimate)",["Bigger (an overestimate)","Smaller (an underestimate)","Exactly the same"],
        [`Compare each rounded number with the real one: ${pn(a)} → ${pn(A)} (${A>a?"rounded up":"rounded down"}), ${pn(b)} → ${pn(B)} (${B>b?"rounded up":"rounded down"}).`,`The real answer is ${pn(+real.toFixed(2))}.`,`${pn(est)} is ${over?"bigger":"smaller"}, so it is an ${over?"overestimate":"underestimate"}.`]);},
  ];
  return PK(kinds)();
}
/* ---------- 12. writing expressions: words into algebra ---------- */
function genExpr(){
  const T="Algebra", O="Write expressions from words";
  const v=PK(["n","x","y","a","m","t"]), k=PR(2,9), j=PR(2,9);
  const L=[
    [`${k} more than ${v}`,`${v} + ${k}`,[`${k}${v}`,`${v} − ${k}`,`${k} − ${v}`],`“More than” means add: ${v} + ${k}.`],
    [`${k} less than ${v}`,`${v} − ${k}`,[`${k} − ${v}`,`${v} + ${k}`,`${k}${v}`],`“${k} less than ${v}” means start with ${v} and take away ${k}: ${v} − ${k} (not ${k} − ${v}).`],
    [`${v} multiplied by ${k}`,`${k}${v}`,[`${v} + ${k}`,`${v}${k}`,`${v}^${k}`],`Multiplying: write the number first, with no × sign: ${k}${v}.`],
    [`${v} divided by ${k}`,`${v}/${k}`,[`${k}/${v}`,`${k}${v}`,`${v} − ${k}`],`Dividing is written as a fraction: ${v}/${k}.`],
    [`double ${v}, then add ${k}`,`2${v} + ${k}`,[`2(${v} + ${k})`,`${v}² + ${k}`,`2 + ${v} + ${k}`],`Double first: 2${v}. Then add ${k}: 2${v} + ${k}.`],
    [`add ${k} to ${v}, then double the answer`,`2(${v} + ${k})`,[`2${v} + ${k}`,`${v} + 2${k}`,`2${v}${k}`],`The adding happens first, so it goes in brackets: (${v} + ${k}), then × 2: 2(${v} + ${k}).`],
    [`${v} squared`,`${v}²`,[`2${v}`,`${v} + 2`,`${v}/2`],`Squared means times itself: ${v} × ${v} = ${v}².`],
    [`${k} times ${v}, take away ${j}`,`${k}${v} − ${j}`,[`${k}(${v} − ${j})`,`${j} − ${k}${v}`,`${k} + ${v} − ${j}`],`${k} times ${v} is ${k}${v}; then take away ${j}: ${k}${v} − ${j}.`],
  ];
  const ctx=Math.random()<.3;
  if(ctx){const p=PR(2,9),f=PR(2,6);
    return pmc(T,O,`Cinema tickets cost £${v} each. Sam buys ${p} tickets and pays a £${f} booking fee. Write an expression for the total cost in pounds.`,`${p}${v} + ${f}`,[`${p} + ${v} + ${f}`,`${p}(${v} + ${f})`,`${f}${v} + ${p}`],
      [`${p} tickets at £${v} each cost ${p} × ${v} = ${p}${v}.`,`Add the one booking fee of £${f}.`,`Total = ${p}${v} + ${f}.`]);}
  const [w,a,wr,why]=PK(L);
  return pmc(T,O,`Write an expression for: ${w}.`,a,wr,[`Read the words in order and turn each one into maths.`,why]);
}
/* ---------- 13. expanding brackets: multiply everything inside by the term outside ---------- */
function genExpand(){
  const T="Algebra", O="Expand brackets", v=PK(["x","y","n","a"]);
  const sg=n=>n<0?`− ${-n}`:`+ ${n}`, t=(c,s)=>c===1?s:c===-1?`−${s}`:`${c}${s}`;
  const kinds=[
    ()=>{const a=PR(2,9),b=PR(2,7),c=PR(1,9),neg=Math.random()<.4,cc=neg?-c:c;
      return pq(T,O,`Expand ${a}(${b}${v} ${sg(cc)}). The answer is ${a*b}${v} ${cc<0?"−":"+"} ?. What is the missing number?`,"n",a*c,
        [`Multiply everything inside the bracket by ${a}.`,`${a} × ${b}${v} = ${a*b}${v}.`,`${a} × ${cc<0?"−":""}${c} = ${cc<0?"−":""}${a*c}.`,`So ${a}(${b}${v} ${sg(cc)}) = ${a*b}${v} ${sg(a*cc)}.`]);},
    ()=>{const a=PR(2,9),b=PR(1,6),c=PR(1,9),cc=Math.random()<.4?-c:c, right=`${t(a*b,v)} ${sg(a*cc)}`;
      return pmc(T,O,`Expand ${a}(${t(b,v)} ${sg(cc)}).`,right,[`${t(a*b,v)} ${sg(cc)}`,`${t(b,v)} ${sg(a*cc)}`,`${t(a+b,v)} ${sg(a+cc)}`],
        [`Multiply both terms inside by ${a} (not just the first one).`,`${a} × ${t(b,v)} = ${t(a*b,v)}; ${a} × ${cc} = ${a*cc}.`,`Answer: ${right}.`]);},
    ()=>{const a=PR(2,6),c=PR(1,9), right=`−${t(a,v)} + ${a*c}`;
      return pmc(T,O,`Expand −${a}(${v} − ${c}).`,right,[`−${t(a,v)} − ${a*c}`,`${t(a,v)} − ${a*c}`,`−${t(a,v)} − ${c}`],
        [`Multiply each term by −${a}.`,`−${a} × ${v} = −${t(a,v)}.`,`−${a} × −${c} = +${a*c} (negative × negative = positive).`,`Answer: ${right}.`]);},
    ()=>{const c=PR(2,9), right=`${v}² + ${c}${v}`;
      return pmc(T,O,`Expand ${v}(${v} + ${c}).`,right,[`${v}² + ${c}`,`2${v} + ${c}${v}`,`${v} + ${c}${v}`],
        [`Multiply each term by ${v}.`,`${v} × ${v} = ${v}².`,`${v} × ${c} = ${c}${v}.`,`Answer: ${right}.`]);},
    ()=>{const a=PR(2,5),b=PR(1,6),c=PR(2,5),d=PR(1,6), X=a+c, K=a*b-c*d;
      return pq(T,"Expand and simplify",`Expand and simplify ${a}(${v} + ${b}) + ${c}(${v} − ${d}). The answer is ${X}${v} ${K<0?"−":"+"} ?. What is the missing number?`,"n",Math.abs(K),
        [`Expand each bracket: ${a}(${v} + ${b}) = ${a}${v} + ${a*b}; ${c}(${v} − ${d}) = ${c}${v} − ${c*d}.`,`Collect the ${v} terms: ${a}${v} + ${c}${v} = ${X}${v}.`,`Collect the numbers: ${a*b} − ${c*d} = ${K}.`,`Answer: ${X}${v} ${sg(K)}.`]);},
  ];
  return PK(kinds)();
}
/* ---------- 14. roots and negatives: work it out, and "show that" with every step ---------- */
function genRoots(){
  const T="Powers and roots";
  const sq=PK([4,9,16,25,36,49,64,81,100,121,144]), cb=PK([8,27,64,125]), n=PR(2,5), m=PR(2,4);
  const parts=[
    {s:`√${sq}`,v:Math.sqrt(sq),w:`√${sq} = ${Math.sqrt(sq)} (because ${Math.sqrt(sq)} × ${Math.sqrt(sq)} = ${sq})`},
    {s:`∛${cb}`,v:Math.cbrt(cb),w:`∛${cb} = ${Math.round(Math.cbrt(cb))} (because ${Math.round(Math.cbrt(cb))} × ${Math.round(Math.cbrt(cb))} × ${Math.round(Math.cbrt(cb))} = ${cb})`},
    {s:`(−${n})²`,v:n*n,w:`(−${n})² = −${n} × −${n} = ${n*n} (negative × negative = positive)`},
    {s:`(−${m})³`,v:-(m**3),w:`(−${m})³ = −${m} × −${m} × −${m} = −${m**3} (three negatives make a negative)`},
    {s:`∛−${cb}`,v:-Math.round(Math.cbrt(cb)),w:`∛−${cb} = −${Math.round(Math.cbrt(cb))} (because −${Math.round(Math.cbrt(cb))} × −${Math.round(Math.cbrt(cb))} × −${Math.round(Math.cbrt(cb))} = −${cb})`},
  ].map(p=>({...p,v:Math.round(p.v)}));
  const [A,B]=shuffle(parts).slice(0,2), op=PK(["+","−","×"]), val=op==="+"?A.v+B.v:op==="−"?A.v-B.v:A.v*B.v, ex=`${A.s} ${op} ${B.s}`;
  const mn=x=>x<0?"−"+pn(-x):pn(x), sv=x=>x<0?`(${mn(x)})`:pn(x), line=`${sv(A.v)} ${op} ${sv(B.v)} = ${mn(val)}`; // a real minus sign
  if(Math.random()<.5)return pq(T,"Roots and negatives: work it out",`Work out ${ex}.`,"n",val,[`Work out each part first.`,A.w+".",B.w+".",`Then ${line}.`]);
  const wrongs=[`${sv(-A.v)} ${op} ${sv(B.v)} = ${mn(op==="+"?-A.v+B.v:op==="−"?-A.v-B.v:-A.v*B.v)}`,`${sv(A.v)} ${op} ${sv(-B.v)} = ${mn(op==="+"?A.v-B.v:op==="−"?A.v+B.v:-A.v*B.v)}`,`${sv(A.v*2)} ${op} ${sv(B.v)} = ${mn(op==="+"?2*A.v+B.v:op==="−"?2*A.v-B.v:2*A.v*B.v)}`].filter(w=>w!==line);
  return pmc(T,"Roots and negatives: show that",`Show that ${ex} = ${mn(val)}. Which working is correct?`,line,wrongs,[`To “show that”, write every step: first each root or power, then the calculation.`,A.w+".",B.w+".",`${line}, as required.`]);
}

const PAPER_TYPES=[
  {k:"bars",name:"Bar charts",about:"Compound and comparative bar charts: read the key, totals, differences",gen:genBars},
  {k:"stats",name:"Mean, median, range and mode",about:"Averages, comparing two sets of data, the modal class",gen:genStats},
  {k:"venn",name:"Divisibility and Venn diagrams",about:"Rules for 3, 4 and 9; sorting numbers into Venn diagrams",gen:genVenn},
  {k:"factors",name:"Factors, HCF and LCM",about:"Factor pairs, factor Venn diagrams, highest common factor, lowest common multiple",gen:genFactors},
  {k:"freq",name:"Tally charts and frequency diagrams",about:"Tallies, grouped data, histograms, \"at least\" questions",gen:genFreq},
  {k:"line",name:"Line graphs",about:"Starting values, differences, rises and falls, time gaps",gen:genLine},
  {k:"pie",name:"Pie charts",about:"Angle for one item (360 ÷ total), each angle, reading a pie chart, checking the angles add up to 360°",gen:genPie},
  {k:"sheet",name:"Spreadsheets and formulas",about:"Cell references (column letter + row number), =SUM(A1:A6), =A1+A2, =B2*C2",gen:genSheet},
  {k:"range",name:"Range and consistency",about:"Range = largest − smallest; the smaller range is more consistent; higher scores ≠ more consistent",gen:genRange},
  {k:"est",name:"Estimating",about:"Round each number to 1 significant figure, then work it out; overestimate or underestimate",gen:genEst},
  {k:"expr",name:"Writing expressions",about:"Turn words into algebra: 5 more than n → n + 5, double then add, brackets",gen:genExpr},
  {k:"expand",name:"Expanding brackets",about:"3(2x + 5) = 6x + 15, −2(x − 4), x(x + 3), expand and simplify",gen:genExpand},
  {k:"roots",name:"Roots and negatives (show that)",about:"√, ∛, (−3)², (−2)³ and mixed calculations, with every step written",gen:genRoots},
  {k:"reason",name:"Explain and compare",about:"Mean with a 0 added, choosing a player, median and range together, HCF or LCM",gen:genReason},
];
const PAPER_BY=Object.fromEntries(PAPER_TYPES.map(p=>[p.k,p]));
let paperSeq=0;
/* A fresh set of n questions of one type (or all types mixed), registered in MQ for this session */
function paperSet(key,n=MTOPIC){
  const types=key==="mix"?PAPER_TYPES:[PAPER_BY[key]], ids=[], seen=new Set();
  for(let g=0;ids.length<n&&g<500;g++){
    const p=key==="mix"?types[ids.length%types.length]:types[0], q=p.gen();
    if(!q||seen.has(q.q+JSON.stringify(q.f||""))||(q.k==="n"&&!Number.isFinite(q.a)))continue;
    seen.add(q.q+JSON.stringify(q.f||"")); const id=`g:${p.k}:${Date.now().toString(36)}:${++paperSeq}`;
    MQ[id]={...q,id,gen:p.k}; ids.push(id);
  }
  return ids;
}
/* ---------- 每日试卷题 · 16 test-paper questions a day ----------
   Up to 5 test-paper questions got wrong before come back first (until they are answered right), then new
   ones, taking the types in turn with more of the harder ones (statistics, averages and reasoning).
   The set is saved with the day (book.maths.days["y7:pp-<date>"]) so it is the same on every device. */
const PP_N=16, PP_ORDER=["est","expr","expand","roots","stats","pie","sheet","range","est","expr","expand","roots","bars","reason","freq","venn","line","factors"];
const ppKey=d=>"pp-"+d;
function paperDaily(date=today()){
  const M=MB(), key=ppKey(date), ex=dayOf(key);
  if(ex&&(ex.ids||[]).length&&!(ex.v<2&&!Object.keys(ex.ans||{}).length)){if(ex.gq)for(const [id,q] of Object.entries(ex.gq))MQ[id]=q;return ex;} // v2: with estimating, expressions, brackets, roots
  registerMistakes();
  const retry=Object.entries(M.q).filter(([id,s])=>id.startsWith("w:")&&s.ok===false&&s.q&&s.q.pg&&PAPER_BY[s.q.pg]&&(s.last||"")<date).sort((a,b)=>(a[1].last||"")<(b[1].last||"")?-1:1).slice(0,5).map(x=>x[0]);
  retry.push(...Object.entries(M.q).filter(([id,s])=>id.startsWith("w:")&&s.ok===true&&s.fx&&!s.cf&&s.q&&s.q.pg&&PAPER_BY[s.q.pg]&&dayDiff(s.fx,date)>=6).slice(0,2).map(x=>x[0])); // put right a week ago: check it has stuck
  registerMistakes(); for(const id of retry)if(!MQ[id]&&M.q[id].q)MQ[id]={...M.q[id].q,id};
  const gq={}, ids=[...retry], seen=new Set(); let k=0;
  for(let g=0;ids.length<PP_N&&g<600;g++){
    const p=PAPER_BY[PP_ORDER[(k+Math.floor(pdate(date)/864e5))%PP_ORDER.length]], q=p.gen();
    if(!q||seen.has(q.q)||(q.k==="n"&&!Number.isFinite(q.a)))continue;
    seen.add(q.q); k++; const id=`g:pp:${date}:${ids.length}`; gq[id]={...q,id,gen:p.k}; MQ[id]=gq[id]; ids.push(id);
  }
  M.days[DAYP+key]={ids,ans:{},gq,u:Date.now(),v:2}; Store.save();
  return M.days[DAYP+key];
}
function openPaperDaily(){const d=paperDaily(), left=d.ids.filter(id=>!(id in d.ans)&&MQ[id]);
  openMaths({kind:"topic",topic:"Test paper daily · 每日试卷题",ids:left.length?left:d.ids.filter(id=>MQ[id]),ppDay:ppKey(today())});}
function paperDailyCard(){
  const d=dayOf(ppKey(today())), n=d?d.ids.length:PP_N, a=d?Object.values(d.ans||{}):[], r=a.filter(x=>x.ok).length;
  return `<div class="card maths-card"><div class="badge lg" style="background:var(--c-purple,#7a5af8);color:#fff">${ic("doc")}</div>
    <div class="grow stack tight" style="gap:4px"><span class="kind-tag">Test paper daily · 每日试卷题</span><h3 style="margin:0">${PP_N} questions like the school test</h3>
      <div class="muted small">${a.length?`${a.length} of ${n} done · ${r} right`:"Charts, averages, Venn diagrams, HCF and LCM, line graphs, explaining. Wrong ones come back until right."}</div></div>
    <button class="btn primary" data-ppdaily>${a.length>=n?"See again":a.length?"Continue":"Start"}</button></div>`;
}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-ppdaily]");if(b&&Store.book){e.preventDefault();openPaperDaily();}});
const paperStat=k=>MB().q["p:"+k]||{n:0,r:0};
function paperSection(){
  return `<div class="section-title"><h3 style="margin:0">Test paper practice</h3><span class="muted small">New numbers every time · step-by-step working</span></div>
    <div class="topics">${PAPER_TYPES.map(p=>{const s=paperStat(p.k);return `<button class="topic" data-paper="${p.k}" style="--tc:var(--c-purple)"><b>${esc(p.name)}</b><span class="muted small">${esc(p.about)}</span><span class="muted small">${s.n?`${Math.round(s.r/s.n*100)}% correct · ${s.n} answered`:"Not tried yet"}</span></button>`;}).join("")}
      <button class="topic" data-paper="mix" style="--tc:var(--c-purple)"><b>Whole paper mixed</b><span class="muted small">Two of each type</span><span class="muted small">${MTOPIC} questions</span></button></div>`;
}
function bindPaper(){
  document.querySelectorAll("#view [data-paper]").forEach(b=>b.onclick=()=>{
    const k=b.dataset.paper; openMaths({kind:"topic",topic:k==="mix"?"Test paper: mixed":`Test paper: ${PAPER_BY[k].name}`,ids:paperSet(k)});});
}

/* ---------- figures ---------- */
function paperFig(f){
  let s="", vb="0 0 380 250";
  const tx=(x,y,t,c="tick",a="middle")=>`<text x="${x}" y="${y}" text-anchor="${a}" class="${c}">${esc(t)}</text>`;
  if(f.t==="p-bar"){
    const L=44,R=360,T=44,B=200, totals=f.labels.map((_,i)=>f.mode==="stack"?f.series[0].values[i]+f.series[1].values[i]:Math.max(f.series[0].values[i],f.series[1].values[i]));
    const mx=Math.max(...totals), step=mx>40?10:mx>20?5:2, top=Math.ceil(mx/step)*step, Y=v=>B-v/top*(B-T), bw=(R-L)/f.labels.length;
    for(let v=0;v<=top;v+=step)s+=`<line x1="${L}" x2="${R}" y1="${Y(v)}" y2="${Y(v)}" class="${v?"grid":"axis"}"/>`+tx(L-6,Y(v)+4,String(v),"tick","end");
    f.labels.forEach((l,i)=>{const x=L+i*bw;
      if(f.mode==="stack"){const a=f.series[0].values[i],b=f.series[1].values[i],w=bw*.5,x0=x+bw*.25;
        s+=`<rect x="${x0}" y="${Y(a)}" width="${w}" height="${Y(0)-Y(a)}" class="p-s0"/><rect x="${x0}" y="${Y(a+b)}" width="${w}" height="${Y(a)-Y(a+b)}" class="p-s1"/>`;}
      else{const w=bw*.32;f.series.forEach((sr,j)=>{const v=sr.values[i];s+=`<rect x="${x+bw*.16+j*w}" y="${Y(v)}" width="${w}" height="${Y(0)-Y(v)}" class="p-s${j}"/>`;});}
      s+=tx(x+bw/2,B+18,l);});
    s=tx(L,16,f.title,"ttl","start")+f.series.map((sr,j)=>`<rect x="${L+j*120}" y="24" width="12" height="12" rx="2" class="p-s${j}"/>`+tx(L+j*120+18,34,sr.name,"tick","start")).join("")+s;
    vb="0 0 380 226";
  }else if(f.t==="p-pie"){
    const cx=130,cy=128,R=92; let a0=-90; vb="0 0 380 240";
    s=tx(16,18,f.title,"ttl","start");
    f.ang.forEach((ang,j)=>{const a1=a0+ang,r=d=>d*Math.PI/180,x0=cx+R*Math.cos(r(a0)),y0=cy+R*Math.sin(r(a0)),x1=cx+R*Math.cos(r(a1)),y1=cy+R*Math.sin(r(a1));
      s+=ang>=360?`<circle cx="${cx}" cy="${cy}" r="${R}" class="p-pie${j%5}"/>`:`<path d="M${cx} ${cy}L${x0.toFixed(1)} ${y0.toFixed(1)}A${R} ${R} 0 ${ang>180?1:0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}Z" class="p-pie${j%5}"/>`;
      const m=r(a0+ang/2); if(f.show)s+=tx(cx+R*.62*Math.cos(m),cy+R*.62*Math.sin(m)+5,pn(ang)+"°","p-pl");
      s+=`<rect x="250" y="${48+j*30}" width="14" height="14" rx="3" class="p-pie${j%5}"/>`+tx(272,60+j*30,f.names[j],"tick","start");
      a0=a1;});
  }else if(f.t==="p-sheet"){
    const cols=["","A","B","C","D"], hl=new Set(); (f.hl||[]).forEach(h=>{const m=h.match(/^([A-D])(\d+)(?::([A-D])(\d+))?$/);if(!m)return;const c1=m[1],r1=+m[2],c2=m[3]||c1,r2=+(m[4]||m[2]);for(let r=r1;r<=r2;r++)for(let c=c1.charCodeAt(0);c<=c2.charCodeAt(0);c++)hl.add(String.fromCharCode(c)+r);});
    return `<div class="m-table p-sheet"><table><thead><tr>${cols.map(c=>`<th>${c}</th>`).join("")}</tr></thead><tbody>${[...f.grid,...Array(Math.max(0,6-f.grid.length)).fill([])].map((row,ri)=>`<tr><th>${ri+1}</th>${[0,1,2,3].map(ci=>{const id=cols[ci+1]+(ri+1);return `<td class="${hl.has(id)?"hl":""}">${esc(row[ci]==null?"":row[ci])}</td>`;}).join("")}</tr>`).join("")}</tbody></table></div>`;
  }else if(f.t==="p-line"){
    const L=44,R=360,T=44,B=200, all=[...f.series[0].values,...f.series[1].values], lo=Math.min(0,...all), mx=Math.max(...all);
    const step=mx-lo>40?10:mx-lo>20?5:2, top=Math.ceil(mx/step)*step+step, Y=v=>B-(v-lo)/(top-lo)*(B-T), n=f.labels.length, X=i=>L+14+i*(R-L-28)/(n-1);
    for(let v=lo;v<=top;v+=step)s+=`<line x1="${L}" x2="${R}" y1="${Y(v)}" y2="${Y(v)}" class="${v===lo?"axis":"grid"}"/>`+tx(L-6,Y(v)+4,String(v),"tick","end");
    f.labels.forEach((l,i)=>s+=tx(X(i),B+18,l));
    f.series.forEach((sr,j)=>{s+=`<polyline points="${sr.values.map((v,i)=>`${X(i)},${Y(v)}`).join(" ")}" class="p-ln${j}" fill="none"/>`;
      sr.values.forEach((v,i)=>s+=j?`<rect x="${X(i)-4}" y="${Y(v)-4}" width="8" height="8" class="p-s1"/>`:`<circle cx="${X(i)}" cy="${Y(v)}" r="4.5" class="p-s0"/>`);});
    s=tx(L,16,`${f.title} (${f.unit})`,"ttl","start")+f.series.map((sr,j)=>(j?`<rect x="${L+j*120}" y="25" width="10" height="10" class="p-s1"/>`:`<circle cx="${L+5}" cy="30" r="5" class="p-s0"/>`)+tx(L+j*120+18,34,sr.name,"tick","start")).join("")+s;
    vb="0 0 380 226";
  }else if(f.t==="p-venn2"){
    vb="0 0 360 230";
    s=`<rect x="6" y="6" width="348" height="218" rx="8" class="p-box"/><circle cx="135" cy="122" r="80" class="p-c0"/><circle cx="225" cy="122" r="80" class="p-c1"/>`
      +tx(110,30,f.A,"ttl")+tx(250,30,f.B,"ttl");
    if(!f.plain)s+=tx(95,128,"a","p-reg")+tx(180,128,"b","p-reg")+tx(265,128,"c","p-reg")+tx(28,212,"d","p-reg");
  }else if(f.t==="p-venn3"){
    vb="0 0 360 290";
    s=`<rect x="6" y="6" width="348" height="278" rx="8" class="p-box"/><circle cx="140" cy="115" r="72" class="p-c0"/><circle cx="220" cy="115" r="72" class="p-c1"/><circle cx="180" cy="183" r="72" class="p-c2"/>`
      +tx(80,34,f.A,"ttl")+tx(280,34,f.B,"ttl")+tx(180,276,f.C,"ttl");
    [["a",110,100],["b",250,100],["c",180,222],["d",180,88],["e",135,168],["f",225,168],["g",180,140],["h",26,272]].forEach(([l,x,y])=>s+=tx(x,y,l,"p-reg"));
  }else if(f.t==="p-hist"){
    const L=44,R=360,T=26,B=196, mx=Math.max(...f.f), step=mx>10?2:1, top=Math.ceil((mx+1)/step)*step, Y=v=>B-v/top*(B-T), n=f.f.length, bw=(R-L-10)/n;
    for(let v=0;v<=top;v+=step)s+=`<line x1="${L}" x2="${R}" y1="${Y(v)}" y2="${Y(v)}" class="${v?"grid":"axis"}"/>`+tx(L-6,Y(v)+4,String(v),"tick","end");
    f.f.forEach((v,i)=>s+=`<rect x="${L+5+i*bw}" y="${Y(v)}" width="${bw}" height="${Y(0)-Y(v)}" class="p-s0 p-hb"/>`);
    f.edges.forEach((e,i)=>s+=tx(L+5+i*bw,B+16,String(e)));
    s=tx(L,16,`${f.title}: frequency diagram`,"ttl","start")+s+tx((L+R)/2,B+34,`(${f.unit})`)+`<text x="12" y="${(T+B)/2}" transform="rotate(-90 12 ${(T+B)/2})" text-anchor="middle" class="tick">Frequency</text>`;
    vb="0 0 380 240";
  }else if(f.t==="p-tally"){
    const tal=n=>{let o="",x=4;for(let g=0;g<Math.floor(n/5);g++){for(let i=0;i<4;i++)o+=`<line x1="${x+i*6}" y1="4" x2="${x+i*6}" y2="22"/>`;o+=`<line x1="${x-3}" y1="20" x2="${x+21}" y2="6"/>`;x+=34;}for(let i=0;i<n%5;i++)o+=`<line x1="${x+i*6}" y1="4" x2="${x+i*6}" y2="22"/>`;return `<svg class="p-tal" viewBox="0 0 ${Math.max(40,x+(n%5)*6+6)} 26" height="26">${o}</svg>`;};
    return `<div class="m-table"><table><thead><tr>${f.head.map(h=>`<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${f.rows.map(([l,n])=>`<tr><td>${esc(l)}</td><td>${tal(n)}</td><td>${f.hide?"":n}</td></tr>`).join("")}</tbody></table></div>`;
  }
  return `<svg class="m-fig p-fig" viewBox="${vb}" role="img" aria-label="Diagram">${s}</svg>`;
}

/* ---------- step-by-step working ---------- */

