/* ================= PRACTICE: drills, routines and the link to the course =================
   Drills for every part of the game, each scored with one thumb (three trays: make or miss, zones, left / fairway / right).
   Routines, saved drills and drills the coach assigns. Every drill has a course twin: the same skill measured from logged
   shots (3–7 ft putts holed, lag putts left inside 3 ft, up and downs, greens from 150–200 yd, wedges inside 20 ft,
   fairways), so practice, casual rounds and events sit side by side. Strokes gained picks the drills for the biggest leak.
   Practice is scored in its own units and compared only with the player's own average and best, not with handicap levels
   or strokes gained. Four tabs: Today, Drills, Routines, Progress. */

IC.drill='<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3"/>';
IC.repeat='<path d="M17 2.5 20.5 6 17 9.5"/><path d="M3.5 11.5V10a4 4 0 0 1 4-4h13M7 21.5 3.5 18 7 14.5"/><path d="M20.5 12.5V14a4 4 0 0 1-4 4h-13"/>';
const PA={putt:['Putting','#2f7a4f'],arg:['Greenside','#ee7a2f'],app:['Approach','#1b1917'],ott:['Off the tee','#a39b92']};
const span=L=>L.length>1?`${L[0]}–${L[L.length-1]}`:String(L[0]);
const listW=L=>L.length<2?String(L[0]):L.slice(0,-1).join(', ')+' and '+L[L.length-1];
const WN=['no','one','two','three','four','five','six','seven','eight','nine'];
/* the drill template, the library and the scoring live in drills.js */
function linkPractice(sid,k){const ss=prS(sid).sessions.filter(s=>drill(s.d,sid).link===k).sort((x,y)=>x.date.localeCompare(y.date));
 const base=ss.filter(s=>!drill(s.d,sid).press),last=(base.length?base:ss).slice(-5),n=last.reduce((t,s)=>t+s.reps.length,0),ok=last.reduce((t,s)=>t+sOk(drill(s.d,sid),s),0);
 const pres=ss.filter(s=>drill(s.d,sid).press),pn=pres.slice(-5).reduce((t,s)=>t+s.reps.length,0);
 return {ss,N:n,rate:n?ok/n:null,press:pn?pres.slice(-5).reduce((t,s)=>t+sOk(drill(s.d,sid),s),0)/pn:null,first:ss[0]&&ss[0].date}}
function linkView(sid,k){const P=linkPractice(sid,k),C=linkCourse(sid,k);let st=null;
 const bi=P.first?C.per.filter(x=>x.r.d<P.first):[],af=P.first?C.per.filter(x=>x.r.d>=P.first):[],rate=a=>a.map(x=>x.ok/x.n);
 const before=bi.length?bi.reduce((t,x)=>t+x.ok,0)/Math.max(1,bi.reduce((t,x)=>t+x.n,0)):null,after=af.length?af.reduce((t,x)=>t+x.ok,0)/Math.max(1,af.reduce((t,x)=>t+x.n,0)):null;
 const conf=inWelch(rate(bi),rate(af)),ref=C.all;
 if(P.rate!=null&&(P.N<20||C.N<15))st=['Too early','thin'];else if(P.rate!=null&&ref!=null&&P.rate-ref>=.1)st=['Not reaching the course','gap'];else if(before!=null&&after!=null&&after-before>=.04&&conf[1]!=='e')st=['Working','ok'];else if(P.rate!=null&&ref!=null&&ref-P.rate>=.1)st=['Ahead on the course','ahead'];else if(P.rate!=null&&ref!=null)st=['Holding','mute'];
 return {k,L:linkDef(sid,k),P,C,before,after,conf,bi,af,st,gap:P.rate!=null&&ref!=null?P.rate-ref:0}}

/* ---------- state: sessions, routines, saved drills, coach-assigned drills ---------- */
function prSeed(){if(FRESH)return {fav:[],sessions:[],routines:[],assigned:[]};
 let x=11;const rnd=()=>{x=(x*16807)%2147483647;return x/2147483647},out=[],day=s=>{const d=pdate(s);return d},iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
 const plan=[['p_clock','2026-09-20',3,.84,.93],['p_lag','2026-09-08',7,.55,.72],['s_ud','2026-09-12',8,.5,.62],['t_fw','2026-09-03',3,.62,.7],['t_shape','2026-10-10',9,.5,.6],['a_prox','2026-10-05',16,.48,.55],['a_wedge','2026-09-26',14,.45,.55],['p_gate','2026-10-01',6,.8,.88],['p_rand','2026-11-22',2,.66,.8]];
 plan.forEach(([id,start,every,p0,p1])=>{const d=drill(id);let t=day(start);const end=NOW;while(t<=end){const f=(t-day(start))/Math.max(1,end-day(start)),p=p0+(p1-p0)*f,seedv=Math.floor(rnd()*9999)+1,lab=prStations(d,seedv);
  const reps=lab.map(()=>{const r=rnd();if(d.ty==='zone'){const n=d.zones.length,q=[p*.45,p*.55,(1-p)*.6];let acc=0;for(let z=0;z<n-1;z++){acc+=q[z]||0;if(r<acc)return z}return n-1}if(d.ty==='dir')return r<p?'F':r<p+(1-p)*.62?'R':'L';return r<p?1:0});
  out.push(prStamp(d,{id:'PS'+out.length,d:id,date:iso(t),reps,seed:seedv}));t=new Date(t.getTime()+(every+(rnd()<.3?1:0))*864e5)}});
 out.sort((a,b)=>a.date.localeCompare(b.date));
 return {fav:['p_clock','p_rand','s_ud'],sessions:out,routines:[{id:'RT1',name:'Putting before a round',items:['p_gate','p_clock','p_lag'],days:[6]},{id:'RT2',name:'Tuesday range',items:['a_wedge','a_prox','t_fw'],days:[2]},{id:'RT3',name:'Monthly check',items:['t_fw','a_prox','s_ud','p_lag','p_clock'],days:[],test:true}],
  assigned:[{d:'p_rand',date:'2026-11-21',note:'After today: hole 8 of 10 before you move on. One ball, full routine.'}]}}
const prS=sid=>{S.pr=S.pr||{};if(sid!=='sk')return S.pr[sid]||(S.pr[sid]={fav:[],sessions:[],routines:[],assigned:[]});return S.pr.sk||(S.pr.sk=prSeed())};
const prSess=(sid,id)=>prS(sid).sessions.filter(s=>s.d===id);
/* best and average use only sessions with the same distances and circles; when those move with the golfer, the record starts again */
const prSame=(sid,id)=>{const k=drill(id,sid).key;return prSess(sid,id).filter(s=>s.key===k)};
const prBest=(sid,id)=>{const d=drill(id,sid),a=prSame(sid,id);return a.length?Math.max(...a.map(s=>prScore(d,s.reps))):null};
const prAvg=(sid,id,n=5)=>{const d=drill(id,sid),a=prSame(sid,id).slice(-n);return a.length?inMean(a.map(s=>prScore(d,s.reps))):null};
const rtMin=rt=>rt.items.reduce((t,i)=>t+drill(i).min,0);
const DAYN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

/* ---------- what strokes gained says to practise ---------- */
function prRx(sid,a){const bk=rbase(a,sid),D=inData(sid,bk);if(!D.n)return prRxCards(sid,bk);
 const [c,v]=CATS.map(c=>[c,inMean(D.per.map(x=>x.res.cats[c[0]]))]).sort((x,y)=>x[1]-y[1])[0];
 return {k:c[0],l:c[1],v,early:D.n<3,nr:D.nr,sid,...prPick4(c[0],D,sid)}}
/* scorecard rounds have no shots, so this is an estimate from fairways, greens, saves and putts against the level they compare with */
function prRxCards(sid,bk){const R=rds(sid).slice(-20);if(rN(R)<1)return null;const g={ott:0,app:0,arg:0,putt:0};R.forEach(r=>{const e=sgEst(r,bk);for(const k in g)g[k]+=e[k]*r18(r)/R.length});
 const [c,v]=CATS.map(c=>[c,g[c[0]]]).sort((x,y)=>x[1]-y[1])[0];return {k:c[0],l:c[1],v,est:bk,early:rN(R)<3,nr:R.length,sid,band:null,list:drillsFor(sid).filter(d=>d.a===c[0]).slice(0,3)}}
/* the drills for one part of the game: the ones whose distances or lies cover its biggest loss; the whole part only if none does.
   A loss needs five shots behind it before it is named */
/* putts are grouped the way this golfer plays them: holing range, in between, and lag. Narrow bands would hide a lag problem */
function puttParts(D,sid){const g=golferFit(sid),hi=g.short[2],lg=Math.max(hi+5,g.lag[0]-3);return [[0,hi,`Putts up to ${hi} ft`,'p37'],[hi,lg-1,`Putts ${hi+1}–${lg-1} ft`,'pmid'],[lg-1,999,`Putts of ${lg} ft or more`,'lag']].map(([a,b,l,lk])=>{const ss=D.shots.filter(s=>s.lie==='G'&&s.d>a&&s.d<=b);return [l,ss.reduce((t,s)=>t+s.sg,0)/D.n,ss.length,lk,a,b]})}
function prPick4(k,D,sid='sk'){const P=!D.n?[]:(k==='putt'?puttParts(D,sid):inParts(D.shots.filter(s=>s.cat===k),k,D.n)).sort((x,y)=>x[1]-y[1]),band=P.find(x=>x[2]>=5)||null,ds=drillsFor(sid).filter(d=>d.a===k);
 const B=band&&k==='app'?BAND[k].find(b=>band[0].endsWith(b[2].toLowerCase())):null,lie={'Chips from the fairway':'F','From the rough':'R','Greenside bunkers':'S'}[band&&band[0]];
 const cov=d=>{if(k==='putt')return d.link===band[3]||d.by!=='fore'&&d.rng&&d.rng[0]<=band[5]&&d.rng[1]>band[4];if(lie)return d.lies&&d.lies.includes(lie);if(!B||!d.rng)return false;const top=Math.min(B[1],Math.max(B[0]+4,d.rng[1])),o=Math.min(top,d.rng[1])-Math.max(B[0],d.rng[0]);return o>=.25*(top-B[0])&&d.rng[1]>B[0]};
 const near=d=>B&&d.rng?Math.abs((d.rng[0]+Math.min(d.rng[1],B[1]))/2-(B[0]+Math.min(B[1],d.rng[1]))/2):0,fit=band&&band[1]<0?ds.filter(cov).sort((x,y)=>(y.by==='coach'?1:0)-(x.by==='coach'?1:0)||(x.press?1:0)-(y.press?1:0)||near(x)-near(y)):[];
 return {band,list:(fit.length?fit:ds).slice(0,3)}}

/* the focus, said the same way everywhere */
const prFocusLine=(rx,me=true)=>{const who=me?'you':esc(meName(rx.sid||'sk')),w=rx.band&&rx.band[1]<=-.05?rx.band[0].replace(/^[A-Z]/,c=>c.toLowerCase()):'',tail=rx.early?` Early sign, from ${rx.nr} round${rx.nr===1?'':'s'}.`:'';
 if(rx.est)return rx.v<=-.05?`From ${me?'your':'the'} scorecards, ${rx.l.toLowerCase()} is furthest behind a ${BASE[rx.est].n.toLowerCase()}.${tail||' Log a round shot by shot to see exactly where.'}`:`From ${me?'your':'the'} scorecards, every part of the game is level with a ${BASE[rx.est].n.toLowerCase()} or better. ${rx.l} is the closest.${tail}`;
 if(rx.v<=-.05)return `${rx.l} costs ${who} ${(-rx.v).toFixed(1)} shots a round.${w?` The biggest loss is ${w}.`:''}${tail}`;
 const g=rx.v<.05?'about level':`+${rx.v.toFixed(1)} a round`,You=me?'You':who;
 return w?`${rx.l} is ${g} overall, but ${me?'you lose':who+' loses'} ${(-rx.band[1]).toFixed(1)} ${w.replace(/^(?!from)/,'on ')}.${tail}`:`${You} ${me?'lose':'loses'} no shots in any part of the game. The smallest gain is ${rx.l.toLowerCase()}, ${g}.${tail}`};
/* ---------- small pieces ---------- */
const prDot=a=>`<i class="pr-ad" style="background:${PA[a][1]}"></i>`;
const prIco=d=>`<span class="ico pr-ic" style="--c:${PA[d.a][1]}">${ic(d.press?'clock':d.a==='putt'?'flag':d.a==='ott'?'arrow':'drill',18,2)}</span>`;
const byName=d=>d.by==='coach'?S.coach.first:d.by==='golfer'?(S.golfer.first||'Golfer'):'';
const prMeta=d=>`${d.by!=='fore'?esc(byName(d))+' · ':''}${PA[d.a][0]} · ${prTotal(d)} ${d.a==='putt'?'putts':'balls'} · ${d.min} min`;
const prRow=(d,sid,right)=>row(prIco(d),esc(d.n)+(d.press?' <span class="pr-pt">Pressure</span>':''),prMeta(d),right!==undefined?right:(()=>{const b=prBest(sid,d.id);return b!=null?`<span class="pr-best"><small>Best</small><b>${prScoreTxt(d,b)}</b></span>`:CHEV})(),goA('pr.drill',{id:d.id,sid}));
function prSpark(vals,max,W=300,H=56){if(vals.length<2)return '';const x=i=>8+i*(W-16)/(vals.length-1),y=v=>H-8-(v/max)*(H-16);
 return `<svg class="pr-spark" viewBox="0 0 ${W} ${H}" aria-hidden="true"><polyline points="${vals.map((v,i)=>x(i)+','+y(v)).join(' ')}"/>${vals.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="${i===vals.length-1?4.5:2.5}" class="${i===vals.length-1?'last':''}"/>`).join('')}</svg>`}
function prDiag(d){const g='#3f8a5c',ln='#ffffff99',b='#fff';
 if(d.diag==='clock')return `<svg viewBox="0 0 340 170" class="pr-diag" aria-hidden="true"><rect width="340" height="170" rx="18" fill="${g}"/>${(()=>{const n=d.nums,m=n[n.length-1];return n.map(v=>v/m*5.8)})().map(r=>`<circle cx="170" cy="85" r="${r*11}" fill="none" stroke="${ln}" stroke-dasharray="2 5"/>`).join('')}${[0,90,180,270].flatMap(a=>(()=>{const n=d.nums,m=n[n.length-1];return uniq([n[0],n[Math.floor(n.length/2)],m]).map(v=>v/m*5.8)})().map(r=>`<circle cx="${170+Math.cos(a*Math.PI/180)*r*11}" cy="${85+Math.sin(a*Math.PI/180)*r*11}" r="4" fill="${b}"/>`)).join('')}<circle cx="170" cy="85" r="5.5" fill="#111"/><text x="170" y="164" fill="#fff" font-size="11" font-weight="700" text-anchor="middle" font-family="Figtree">${uniq([d.nums[0],d.nums[Math.floor(d.nums.length/2)],d.nums[d.nums.length-1]]).join(' · ')} ft</text></svg>`;
 if(d.diag==='gate')return `<svg viewBox="0 0 340 170" class="pr-diag" aria-hidden="true"><rect width="340" height="170" rx="18" fill="${g}"/><circle cx="290" cy="85" r="6" fill="#111"/><path d="M70 85H284" stroke="${ln}" stroke-dasharray="3 6"/><circle cx="62" cy="85" r="5" fill="${b}"/><rect x="92" y="72" width="4" height="8" rx="2" fill="#f6c9a4"/><rect x="92" y="90" width="4" height="8" rx="2" fill="#f6c9a4"/><text x="176" y="128" fill="#fff" font-size="11" font-weight="700" text-anchor="middle" font-family="Figtree">${d.nums[0]} ft</text></svg>`;
 if(d.diag==='lag')return `<svg viewBox="0 0 340 170" class="pr-diag" aria-hidden="true"><rect width="340" height="170" rx="18" fill="${g}"/>${d.circ?`<circle cx="296" cy="85" r="30" fill="#ffffff22" stroke="${ln}"/>`:''}<circle cx="296" cy="85" r="5.5" fill="#111"/>${d.nums.slice(0,3).map((v,i)=>[200-i*70,String(v)]).map(([x,l])=>`<circle cx="${x}" cy="85" r="5" fill="${b}"/><text x="${x}" y="112" fill="#fff" font-size="11" font-weight="700" text-anchor="middle" font-family="Figtree">${l} ft</text>`).join('')}</svg>`;
 if(d.diag==='green'||d.diag==='sand')return `<svg viewBox="0 0 340 170" class="pr-diag" aria-hidden="true"><rect width="340" height="170" rx="18" fill="#2c6b46"/><ellipse cx="170" cy="85" rx="96" ry="58" fill="${g}" stroke="#5aa577" stroke-width="6"/>${d.diag==='sand'?'<ellipse cx="170" cy="148" rx="62" ry="18" fill="#e8dcc4"/>':'<ellipse cx="282" cy="132" rx="34" ry="14" fill="#e8dcc4"/>'}<circle cx="170" cy="85" r="5" fill="#111"/><path d="M170 85V52" stroke="#fff" stroke-width="2"/><path d="M170 52h16l-5 5 5 5h-16" fill="#ee7a2f"/>${(d.diag==='sand'?[[140,148],[170,150],[200,146]]:[[56,60],[52,104],[90,150],[230,22],[300,70],[282,130]]).map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4.5" fill="${b}"/>`).join('')}</svg>`;
 if(d.diag==='fairway')return `<svg viewBox="0 0 340 170" class="pr-diag" aria-hidden="true"><rect width="340" height="170" rx="18" fill="#2c6b46"/><path d="M140 170 L118 0 H222 L200 170Z" fill="${g}"/><path d="M118 20 V0M222 20V0" stroke="#ee7a2f" stroke-width="4"/><text x="170" y="36" fill="#fff" font-size="11" font-weight="700" text-anchor="middle" font-family="Figtree">${d.nums[0]} yd</text><circle cx="170" cy="156" r="5" fill="${b}"/></svg>`;
 return `<svg viewBox="0 0 340 170" class="pr-diag" aria-hidden="true"><rect width="340" height="170" rx="18" fill="#2c6b46"/>${[40,80,120].map((y,i)=>`<ellipse cx="${110+i*60}" cy="${y}" rx="${30-i*4}" ry="${14-i*2}" fill="${g}" stroke="#5aa577" stroke-width="3"/><circle cx="${110+i*60}" cy="${y}" r="3" fill="#111"/>`).join('')}<circle cx="170" cy="158" r="5" fill="${b}"/><path d="M170 152 L110 46M170 152 L170 86M170 152 L230 126" stroke="${ln}" stroke-dasharray="3 5"/></svg>`}

/* ---------- PRACTICE: one place, four tabs ----------
   Today: the one thing to do now, then what your rounds recommend, this week and recent sessions.
   Drills: the library. Routines: your saved sets. Progress: practice next to the course, skill by skill. */
const PR_TABS=[['today','Today'],['drills','Drills'],['routines','Routines'],['progress','Progress']];
const prPlain=v=>!v.st?'':v.st[1]==='thin'?'Too few shots to compare yet':v.st[1]==='gap'?'Better in practice than on the course':v.st[1]==='ok'?'Getting better on the course':v.st[1]==='ahead'?'Better on the course than in practice':'About the same in both';
const prScoreTxt=(d,s)=>`${s}<small>/${prMax(d)}</small>`;
const prAsgN=(P,x)=>P.sessions.filter((s,i)=>s.d===x.d&&(x.at!=null?i>=x.at:s.date>=x.date)).length;
const prOpen=P=>P.assigned.filter(x=>!prAsgN(P,x));
function prUpNext(sid,a){const P=prS(sid),dow=NOW.getDay(),asg=prOpen(P).pop(),rt=P.routines.find(r=>r.days.includes(dow)),rx=prRx(sid,a);
 if(asg){const d=drill(asg.d,sid);return {ey:`From ${S.coach.first}`,t:d.n,m:`${d.min} min · ${prTotal(d)} ${d.a==='putt'?'putts':'balls'}`,why:`“${asg.note}”`,go:goA('pr.run',{id:d.id}),open:goA('pr.drill',{id:d.id,sid})}}
 if(rt)return {ey:`Your ${DAYN[dow]} routine`,t:rt.name,m:`${rt.items.length} drills · ${rtMin(rt)} min`,why:rt.items.map(i=>drill(i,sid).n).join(' · '),go:`data-act="prStartRt2" data-arg="${rt.id}"`,open:goA('pr.rt',{id:rt.id,sid})};
 if(rx){const d=rx.list[0];return {ey:'From your rounds',t:d.n,m:`${d.min} min · ${prTotal(d)} ${d.a==='putt'?'putts':'balls'}`,why:prFocusLine(rx,true),go:goA('pr.run',{id:d.id}),open:goA('pr.drill',{id:d.id,sid}),rx:1}}
 const d=drill('p_clock',sid);return {ey:'A good place to start',t:d.n,m:`${d.min} min · ${prTotal(d)} putts`,why:'Every golfer plays this shot. Log a round and Fore! picks drills from where you lose shots.',go:goA('pr.run',{id:d.id}),open:goA('pr.drill',{id:d.id,sid})}}
function prProgressCard(v,sid){const bar=(l,x,c)=>`<div class="pr-pb2"><span>${l}</span><div><i class="${c}" style="width:${x!=null?Math.round(x*100):0}%"></i></div><b>${x!=null?pct(x):'–'}</b></div>`;
 return `<button class="card pr-pc" ${goA('pr.link',{k:v.k,sid})}><span class="pr-pch"><span><b>${v.L.t}</b><span class="t2">${prPlain(v)}</span></span>${CHEV}</span>${bar('Practice',v.P.rate,'p')}${bar('Rounds',v.C.all,'r')}${bar('Tournaments',v.C.comp,'t')}</button>`}

def('pr.hub',{code:'NG40',name:'Practice',note:'L1 with four tabs. Today: one thing to do now (coach’s drill, today’s routine, or the biggest gain from your rounds), recommended drills, this week, recent. Drills: the library. Routines. Progress: practice next to rounds and tournaments, skill by skill.',
 init:p=>({seg:p.seg||'today',cat:'all',q:''}),
 render(a,p,f){const sid=p.sid||'sk',me=a.role==='golfer',P=prS(sid),nm=meName(sid),rx=prRx(sid,a);let body='';
  if(f.seg==='today'){const up=me?prUpNext(sid,a):null;
   const hero=up?`<div class="pr-up"><button class="pr-upt" ${up.open}><span class="ey">${esc(up.ey)}</span><b class="disp">${esc(up.t)}</b><span class="m">${esc(up.m)}</span><span class="w">${esc(up.why)}</span></button><button class="btn" ${up.go}>${ic('play',16)}Start</button></div>`:'';
   const rec=rx&&(!(up&&up.rx)||rx.list.length>1)?`<div class="sec"><h2 class="disp">${up&&up.rx?'Then try':'Recommended'}</h2></div><div class="card tight">${up&&up.rx?'':`<p class="pr-recw">${prFocusLine(rx,me)}</p>`}${(up&&up.rx?rx.list.slice(1):rx.list).map(d=>prRow(d,sid)).join('')}</div>`:'';
   const asg=!me&&P.assigned.length?`<div class="sec"><h2 class="disp">You sent</h2></div><div class="card tight">${P.assigned.slice().reverse().map(x=>{const d=drill(x.d,sid),n=prAsgN(P,x);return row(prIco(d),esc(d.n),esc(x.note),n?`<span class="t3">Done ${n}×</span>`:chip('Not yet','mute'),goA('pr.drill',{id:d.id,sid}))}).join('')}</div>`:'';
   const mon=new Date(NOW);mon.setDate(NOW.getDate()-((NOW.getDay()+6)%7));const days=[0,1,2,3,4,5,6].map(i=>{const d=new Date(mon.getTime()+i*864e5),iso=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;return {l:DAYN[d.getDay()][0],n:P.sessions.filter(s=>s.date===iso).length,fut:d>NOW}});
   const wk=P.sessions.filter(s=>pdate(s.date)>=new Date(mon.getFullYear(),mon.getMonth(),mon.getDate())),min=wk.reduce((t,s)=>t+drill(s.d,sid).min,0);
   const week=`<div class="sec"><h2 class="disp">This week</h2><span class="t3">${wk.length} session${wk.length===1?'':'s'} · ${min>=60?Math.floor(min/60)+' h ':''}${min%60} min</span></div><div class="card pr-week">${days.map(d=>`<span class="${d.n?'on':''} ${d.fut?'fut':''}"><i>${d.n||''}</i>${d.l}</span>`).join('')}</div>`;
   const recent=P.sessions.slice(-5).reverse();
   const rl=recent.length?`<div class="sec"><h2 class="disp">Recent</h2></div><div class="card tight">${recent.map(s=>{const d=drill(s.d,sid),sc=sScore(d,s),prior=P.sessions.filter(x=>x.d===d.id&&x.key===s.key&&x!==s&&x.date<=s.date&&P.sessions.indexOf(x)<P.sessions.indexOf(s)),nb=prior.length&&sc>Math.max(...prior.map(x=>sScore(d,x)));return row(prIco(d),esc(d.n),fdate(s.date),`<span class="pr-sc2">${nb?'<em>New best</em>':''}<b>${sc}<small>/${sMax(d,s)}</small></b></span>`,goA('pr.drill',{id:d.id,sid}))}).join('')}</div>`:`<div class="empty" style="margin-top:20px"><span class="ico g">${ic('drill',22,2)}</span>${me?'Pick a drill and score it as you go.':esc(nm)+' hasn’t practised yet'}</div>`;
   const more=me?prOpen(P).slice(0,-1).reverse():[],fromC=more.length?`<div class="sec"><h2 class="disp">Also from ${esc(S.coach.first)}</h2></div><div class="card tight">${more.map(x=>{const d=drill(x.d,sid);return row(prIco(d),esc(d.n),esc(x.note),CHEV,goA('pr.drill',{id:d.id,sid}))}).join('')}</div>`:'';
   body=hero+fromC+asg+rec+week+rl}
  else if(f.seg==='drills'){const q=(f.q||'').toLowerCase();let L=drillsFor(sid).filter(d=>f.cat==='all'||(f.cat==='fav'?P.fav.includes(d.id):d.a===f.cat));
   if(q)L=L.filter(d=>(d.n+' '+d.why+' '+PA[d.a][0]+' '+(d.link?linkDef(sid,d.link).t:'')).toLowerCase().includes(q));
   const groups=f.cat==='all'&&!q?[...(P.fav.length?[['Saved',drillsFor(sid).filter(d=>P.fav.includes(d.id))]]:[]),...CATS.slice().reverse().map(([k,l])=>[l,L.filter(d=>d.a===k)])]:[[null,L]];
   body=`<label class="pr-search">${ic('search',17,2)}<input data-f="q" data-live placeholder="Search drills" value="${esc(f.q||'')}" aria-label="Search drills"></label><div class="pills nw" style="margin:10px 0 4px">${[['all','All'],['fav','Saved'],['putt','Putting'],['arg','Greenside'],['app','Approach'],['ott','Off the tee']].map(([k,l])=>`<button class="pill sm ${f.cat===k?'on':''}" data-set="cat=${k}">${k==='fav'?ic('heartf',13):''}${l}</button>`).join('')}</div>
    <button class="pr-new" style="margin-top:10px" ${goA('dr.make',{sid})}>${ic('plus',20,2.2)}<span><b>Create a drill</b><span class="t2">Set the distances, the scoring and what it’s compared with</span></span></button>${L.length?groups.filter(g=>g[1].length).map(([l,ds])=>`${l?`<div class="lbl">${l}</div>`:''}<div class="card tight">${ds.map(d=>prRow(d,sid)).join('')}</div>`).join(''):`<div class="empty">${f.cat==='fav'?'Tap ♥ on a drill to save it here':'No drills match'}</div>`}`}
  else if(f.seg==='routines'){body=`${P.routines.length?`<div class="card tight">${P.routines.map(rt=>row(`<span class="ico o">${ic('repeat',18,2)}</span>`,esc(rt.name),`${rt.days.length?rt.days.map(d=>DAYN[d]).join(', '):rt.test?'Once a month':'Any day'} · ${rt.items.length} drills · ${rtMin(rt)} min`,me?`<span class="ico pr-go" role="button" data-act="prStartRt2" data-arg="${rt.id}" aria-label="Start ${esc(rt.name)}">${ic('play',14)}</span>`:CHEV,goA('pr.rt',{id:rt.id,sid}))).join('')}</div>`:''}
    ${me?`<button class="pr-new" data-act="prNewRt">${ic('plus',20,2.2)}<span><b>New routine</b><span class="t2">Pick drills, put them in order, choose the days</span></span></button>`:''}`}
  else{const keys=linksFor(sid).filter(k=>P.sessions.some(s=>drill(s.d,sid).link===k)),V=keys.map(k=>linkView(sid,k)).sort((x,y)=>y.gap-x.gap);
   const since=new Date(NOW.getTime()-28*864e5),rec=P.sessions.filter(s=>pdate(s.date)>=since),mins={putt:0,arg:0,app:0,ott:0};rec.forEach(s=>mins[drill(s.d,sid).a]+=drill(s.d,sid).min);
   const tot=Object.values(mins).reduce((x,y)=>x+y,0);let bal='';
   if(tot&&rx&&rx.v<=-.05){const D=inData(sid,rbase(a,sid)),loss={};CATS.forEach(([k])=>loss[k]=Math.max(0,-inMean(D.per.map(x=>x.res.cats[k]))));const lt=Object.values(loss).reduce((x,y)=>x+y,0)||1,top=Object.keys(mins).sort((x,y)=>mins[y]-mins[x])[0];
    const bar=(o,t)=>`<div class="pr-bar">${CATS.map(([k])=>o[k]?`<i style="width:${o[k]/t*100}%;background:${PA[k][1]}"></i>`:'').join('')}</div>`;
    bal=`<div class="sec"><h2 class="disp">Where your time goes</h2><span class="t3">Last 4 weeks</span></div><div class="card">${top!==rx.k?`<p class="pr-balp">Most of ${me?'your':esc(nm)+'’s'} practice is ${PA[top][0].toLowerCase()}, but ${rx.l.toLowerCase()} costs the most shots.</p>`:`<p class="pr-balp">${me?'Your':esc(nm)+'’s'} practice matches where the shots are lost.</p>`}<div class="pr-balr"><span class="t2">Practice time</span>${bar(mins,tot)}</div><div class="pr-balr"><span class="t2">Shots lost</span>${bar(loss,lt)}</div><div class="pr-leg">${CATS.slice().reverse().map(([k,l])=>`<span>${prDot(k)}${l}</span>`).join('')}</div></div>`}
   body=V.length?`<p class="pr-intro">Each drill is matched to the same shots in ${me?'your':esc(nm)+'’s'} rounds.</p>${V.map(v=>prProgressCard(v,sid)).join('')}${P.sessions.some(x=>!drill(x.d).link)?`<p class="t3" style="margin:10px 4px 0">Shot-shaping drills have no matching shot in a round, so they aren’t compared here.</p>`:''}${bal}`:`<div class="empty" style="margin-top:20px"><span class="ico g">${ic('chart',22,2)}</span>Practise a drill and this shows how the same shots go on the course.</div>`}
  const tabs=p.only?'':`<div class="seg pr-tabs">${PR_TABS.map(([k,l])=>`<button class="${f.seg===k?'on':''}" data-set="seg=${k}">${l}</button>`).join('')}</div>`;
  return SB()+H1(p.only?{drills:'Drills',routines:'Routines',progress:'Practice vs course'}[f.seg]||'Practice':me?'Practice':esc(nm)+'’s practice')+SCROLL(`<div class="pad">${tabs}<div style="margin-top:${p.only?4:14}px">${body}</div></div>`,102,me?'':'pb-bar')
   +(me?'':ABAR('',`<button class="btn" ${goA('pr.assign',{sid})}>${ic('plus',18,2.2)}Send a drill</button>`))}});

/* ---------- DRILL ---------- */
def('pr.drill',{code:'NG42',name:'Drill',note:'L1. Setup picture, three lines on how, how to score with the buttons you will tap, your scores, and the same shots on the course.',
 render(a,p){const sid=p.sid||'sk',d=drill(p.id,sid),me=a.role==='golfer',P=prS(sid),fav=P.fav.includes(d.id),ss=prSame(sid,d.id),old=prSess(sid,d.id).length-ss.length,best=prBest(sid,d.id),avg=prAvg(sid,d.id),max=prMax(d),v=d.link?linkView(sid,d.link):null;
  const tray=d.ty==='zone'?`<div class="pr-mini z">${d.zones.map(z=>`<span>${z[0]}<b>${z[1]} pt${z[1]===1?'':'s'}</b></span>`).join('')}</div>`:d.ty==='dir'?`<div class="pr-mini d"><span>Left</span><span class="ok">Fairway</span><span>Right</span></div>`:`<div class="pr-mini m"><span>${d.lab[1]}</span><span class="ok">${d.lab[0]}</span></div>`;
  const scoreLine=d.ty==='zone'?`Tap where each ball finished. Score out of ${max}.`:d.ty==='dir'?`Tap where each drive finished. Score is fairways out of ${max}.`:d.ty==='streak'?`Tap after each one. Score is your longest run out of ${max}.`:`Tap after each one. Score out of ${max}.`;
  const hist=ss.length?`<div class="sec"><h2 class="disp">${me?'Your scores':'Scores'}</h2><span class="t3">${ss.length} time${ss.length>1?'s':''}${old?` · ${old} at other distances`:''}</span></div><div class="card"><div class="pr-hst"><span><small>Best</small><b class="disp">${best}</b></span><span><small>Average</small><b class="disp">${avg.toFixed(1)}</b></span><span><small>Last</small><b class="disp">${prScore(d,ss[ss.length-1].reps)}</b></span></div>${prSpark(ss.slice(-12).map(s=>prScore(d,s.reps)),max)}</div>`:'';
  const course=v&&v.C.all!=null?`<button class="card pr-cl" ${goA('pr.link',{k:d.link,sid})}><span class="pr-pch"><span><b>On the course</b><span class="t2">${esc(v.L.t)}, ${esc(v.L.u)}</span></span>${CHEV}</span><span class="pr-clr"><span><small>Practice</small><b>${v.P.rate!=null?pct(v.P.rate):'–'}</b></span><span><small>Rounds</small><b>${pct(v.C.all)}</b></span><span><small>Tournaments</small><b>${v.C.comp!=null?pct(v.C.comp):'–'}</b></span></span></button>`:'';
  return `<div class="ohdr">${SB()}`+H1(esc(d.n),`<button class="cbtn glass" data-act="shareTo" data-arg="Copy" aria-label="Share">${ic('share',18,2)}</button>${d.by===(me?'golfer':'coach')?`<button class="cbtn glass" ${goA('dr.make',{id:d.id,sid})} aria-label="Edit drill">${ic('edit',18,2)}</button>`:''}${me?`<button class="cbtn glass ${fav?'on':''}" data-act="prFav" data-arg="${d.id}" aria-label="${fav?'Remove from saved':'Save drill'}" aria-pressed="${fav}">${ic(fav?'heartf':'heart',19,2)}</button>`:''}`,{glass:true})+'</div>'
   +SCROLL(`<div class="pr-top">${prDiag(d)}</div><div class="pad"><div class="t3" style="margin:14px 2px 2px;display:flex;align-items:center;gap:6px">${prDot(d.a)}${PA[d.a][0]}${d.by!=='fore'?` · by ${esc(byName(d))}`:''}${d.press?' · <span class="pr-pt">Pressure</span>':''}</div><h1 class="disp pr-h">${esc(d.n)}</h1><p class="pr-why">${esc(d.why)}</p>
   <div class="pr-facts"><span>${ic('clock',15,2)}${d.min} min</span><span>${ic('drill',15,2)}${prTotal(d)} ${d.a==='putt'?'putts':'balls'}</span><span>${ic('swing',15,2)}${esc(d.club)}</span></div>
   <div class="sec"><h2 class="disp">How it works</h2></div><ol class="pr-how">${d.how.map(h=>`<li>${esc(h)}</li>`).join('')}</ol>
   <p class="t3 pr-fit">${ic('target',14,2)}${d.off?esc(d.offWhy):d.own?fitNote(sid,me).replace('Distances set',d.a==='ott'||d.tpl.setup.from==='lies'||d.tpl.setup.from==='named'||d.tpl.setup.from==='fixed'?'Set up':'Distances set'):`The same for every golfer, set by ${esc(byName(d)||'Fore!')}.`}</p>
   <div class="sec"><h2 class="disp">How to score</h2></div><div class="card pr-sc"><span class="t1">${scoreLine}</span>${tray}</div>
   ${drTargetCard(sid,d,me,a)}${hist}${drAnalysis(sid,d,me)}${course}</div>`,0,'pb-bar')
   +(me?ABAR(`<button class="btn ghost" ${goA('pr.addTo',{id:d.id})}>${ic('plus',18,2.2)}Routine</button>`,`<button class="btn" ${goA('pr.run',{id:d.id})}>${ic('play',16)}Start</button>`):ABAR('',`<button class="btn" ${goA('pr.assign',{sid,id:d.id})}>Send to ${esc(meName(sid))}</button>`))}});
ACT.prFav=(a,id)=>{const P=prS('sk'),i=P.fav.indexOf(id);commit(()=>{if(i<0)P.fav.push(id);else P.fav.splice(i,1)});a.toast(i<0?'Saved':'Removed from saved')};

/* ---------- SCORING: one thumb, one tap a ball ---------- */
def('pr.run',{lvl:'full',light:true,code:'NG43',name:'Score a drill',note:'L3. The big label is where to hit from; the buttons at the bottom are the score. Undo in the corner; it ends itself after the last ball.',
 init:(p)=>{const d=drill(p.id),seed=Math.floor(Math.random()*9999)+1;const sd=p.seed||seed;return {reps:(p.reps||[]).slice(),seed:sd,lab:prStations(d,sd)}},
 render(a,p,f){const d=drill(p.id),n=f.lab.length,i=f.reps.length,sid='sk',sc=prScore(d,f.reps),best=prBest(sid,d.id),rt=p.rt?prS(sid).routines.find(r=>r.id===p.rt):null;
  const unit=d.a==='putt'?'Putt':d.a==='ott'?'Drive':'Ball',cur=f.lab[Math.min(i,n-1)];
  const stn=[];f.lab.forEach((l,j)=>{const last=stn[stn.length-1];if(!d.rand&&last&&last[0]===l)last[1].push(j);else stn.push([d.rand?'':l,[j]])});
  const dot=j=>{const v=f.reps[j];let c='';if(j===i)c='cur';else if(v!==undefined)c=d.ty==='zone'?'z'+v:prOk(d,v)?'ok':'no';return `<i class="${c}">${d.ty==='dir'&&v!==undefined?v:''}</i>`};
  const grid=d.rand||stn.length===1?`<div class="pr-dots r">${f.lab.map((l,j)=>dot(j)).join('')}</div>`:`<div class="pr-grid">${stn.map(([l,js])=>`<div class="pr-gr ${js.includes(i)?'on':''}"><span>${l}</span><div class="pr-dots">${js.map(dot).join('')}</div></div>`).join('')}</div>`;
  const run=d.ty==='streak'?(()=>{let c=0;for(let j=f.reps.length-1;j>=0&&f.reps[j]===1;j--)c++;return c})():0;
  const tray=d.ty==='zone'?`<div class="pr-tz">${d.zones.map((z,k)=>`<button data-act="prRep" data-arg="${k}" class="z${k}"><span>${z[0]}</span><b>${z[1]}</b></button>`).join('')}</div>`
   :d.ty==='dir'?`<div class="pr-td"><button data-act="prRep" data-arg="L">Left</button><button data-act="prRep" data-arg="F" class="ok">Fairway</button><button data-act="prRep" data-arg="R">Right</button></div>`
   :`<div class="pr-tm"><button data-act="prRep" data-arg="0">${d.lab[1]}</button><button data-act="prRep" data-arg="1" class="ok">${d.lab[0]}</button></div>`;
  return SB()+`<div class="pr-run"><div class="pr-rh"><button class="cbtn" data-act="prStop" aria-label="Stop">${ic('x',20,2.2)}</button><div class="tt"><b>${esc(d.n)}</b><span>${rt?`Drill ${p.k+1} of ${rt.items.length} · `:''}${unit} ${Math.min(i+1,n)} of ${n}</span></div><button class="cbtn" data-act="prUndo" ${i?'':'disabled'} aria-label="Undo">${ic('undo',19,2.2)}</button></div>
  <div class="pr-prog"><i style="width:${i/n*100}%"></i></div>
  <div class="pr-stage"><div class="pr-st">${esc(cur)}</div><div class="t3" style="text-align:center">${d.rand?`New ${d.a==='putt'?'distance':'target'} every time`:d.ty==='streak'?'A miss starts the count again':'&nbsp;'}</div>
  <div class="pr-live"><span><b class="disp">${d.ty==='streak'?run:sc}</b>${d.ty==='streak'?`in a row · longest ${prRun(f.reps)}`:d.ty==='zone'?'points':`${({Yes:'in','Pulled it off':'pulled off'})[d.lab[0]]||esc(d.lab[0].toLowerCase())} out of ${i}`}</span>${(()=>{const t=drillTarget(sid,d);return t?`<span class="t3">${t.t==='Target'?'Target':'To beat your average'} ${t.v}</span>`:best!=null?`<span class="t3">Your best ${best}</span>`:''})()}</div>${grid}</div>
  ${tray}</div>`},
 mount(a,L){const s=L.el.querySelector('.pr-st');if(s&&L.f._pop){s.classList.add('pop');L.f._pop=false}}});
ACT.prRep=(a,v,L,t)=>{const d=drill(L.p.id),val=d.ty==='dir'?v:+v;L.f.reps.push(val);L.f._pop=true;if(navigator.vibrate)try{navigator.vibrate(8)}catch(e){}
 if(t){t.classList.add('hit')}
 if(L.f.reps.length>=L.f.lab.length){const P=prS('sk'),s=prStamp(d,{id:nid('PS'),d:d.id,date:iso(NOW),reps:L.f.reps.slice(),seed:L.f.seed,rt:L.p.rt||null,now:true});
  const prev=prSame('sk',d.id),prevBest=prev.length?Math.max(...prev.map(x=>prScore(d,x.reps))):null,prevAvg=prev.length?inMean(prev.slice(-5).map(x=>prScore(d,x.reps))):null;P.sessions.push(s);if(L.p.rt&&S.pr.run)S.pr.run.ids.push(s.id);
  setTimeout(()=>{commit(()=>{});a.replace('pr.done',{s:s.id,rt:L.p.rt,k:L.p.k,pb:prevBest!=null&&prScore(d,s.reps)>prevBest,avg:prevAvg})},160);return}
 a.paint(L)};
ACT.prUndo=(a,_,L)=>{L.f.reps.pop();a.paint(L)};

ACT.prStop=(a,_,L)=>{if(L.f.reps.length||L.p.k)a.open('pr.stop',{n:L.f.reps.length,of:L.f.lab.length,k:L.p.k||0});else{S.pr.run=null;a.back()}};
def('pr.stop',{lvl:'sheet',short:true,code:'NG43a',name:'Stop the drill',note:'L2. Asked when leaving a drill part way. Drills already finished in a routine stay saved.',
 render(a,p){return SHEET('Stop this drill?',`<p class="t2" style="margin:0 4px 8px;font-size:15px">${p.n?`${p.n} of ${p.of} scored. This drill won’t be saved.`:'Nothing scored on this one yet.'}${p.k?` The ${p.k===1?'drill':p.k+' drills'} you finished ${p.k===1?'stays':'stay'} saved.`:''}</p>`,`<div style="display:flex;gap:10px"><button class="btn w ghost" data-act="prQuit">Stop</button><button class="btn w" data-back>Keep going</button></div>`)}});
ACT.prQuit=a=>{S.pr.run=null;a.back();setTimeout(()=>a.back(),60)};
ACT.prFix=(a,_,L)=>{const P=prS('sk'),i=P.sessions.findIndex(x=>x.id===L.p.s);if(i<0)return;const s=P.sessions[i];P.sessions.splice(i,1);if(S.pr.run)S.pr.run.ids=S.pr.run.ids.filter(x=>x!==s.id);
 a.replace('pr.run',{id:s.d,rt:L.p.rt,k:L.p.k,seed:s.seed,reps:s.reps.slice(0,-1)})};

/* ---------- RESULT ---------- */
def('pr.done',{lvl:'full',dark:true,code:'NG44',name:'Drill result',note:'L3. The score counts up, then how it compares with your own average and best, and the same shots on the course. In a routine: the next drill; at the end, every score.',
 render(a,p){const sid='sk',P=prS(sid),s=P.sessions.find(x=>x.id===p.s),d=drill(s.d),sc=prScore(d,s.reps),max=prMax(d),avg=p.avg;
  const rt=p.rt?P.routines.find(r=>r.id===p.rt):null,next=rt&&p.k<rt.items.length-1?drill(rt.items[p.k+1]):null,v=d.link?linkView(sid,d.link):null,rate=prRate(d,s.reps);
  const diff=avg!=null?sc-avg:null,chipT=p.pb?'<span class="pr-pb">New best</span>':diff==null?'<span>First time</span>':Math.abs(diff)<.5?'<span>Right on your average</span>':`<span class="${diff>0?'hit':''}">${Math.abs(diff).toFixed(1)} ${diff>0?'above':'below'} your average</span>`;
  const course=v&&v.C.all!=null?`<div class="pr-dl pr-in" style="animation-delay:1.3s"><span class="t3">On the course</span><p>${pct(rate)} ${esc(v.L.u)} today. ${pct(v.C.all)} in your rounds${v.C.comp!=null?`, ${pct(v.C.comp)} in tournaments`:''}.</p></div>`:'';
  let summary='';if(rt&&!next&&S.pr.run){const ss=S.pr.run.ids.map(id=>P.sessions.find(x=>x.id===id)).filter(Boolean);
   summary=`<div class="pr-sum pr-in" style="animation-delay:1.1s">${ss.map(x=>{const dd=drill(x.d),c=prScore(dd,x.reps),pr=prSame(sid,dd.id).filter(y=>y!==x).slice(-5),av=pr.length?inMean(pr.map(y=>prScore(dd,y.reps))):null,df=av!=null?c-av:null;return `<div>${prDot(dd.a)}<span class="grow">${esc(dd.n)}</span><b>${c}<small>/${prMax(dd)}</small></b><em class="${df>0?'up':''}">${df==null?'':(df>=0?'+':'−')+Math.abs(df).toFixed(1)}</em></div>`}).join('')}</div>`}
  const cta=next?`<button class="btn w" data-act="prNext">${ic('play',16)}Next: ${esc(next.n)}</button>`:`<button class="btn w" data-act="prDone">Done</button>`;
  return SB(true)+`<div class="pr-done"><div class="pr-in pr-dtop" style="animation-delay:.05s"><span class="t3">${rt?esc(rt.name)+' · ':''}${esc(d.n)}</span><button data-act="prFix">${ic('undo',16,2.2)}Undo last</button></div>
   <div class="pr-big pr-in" style="animation-delay:.15s"><b class="disp" data-count="${sc}">0</b><span>/ ${max}</span></div>
   <div class="pr-chips pr-in" style="animation-delay:.9s">${d.target&&d.target.pct?`<span class="${sc>=drillTarget(sid,d).v?'hit':''}">${sc>=drillTarget(sid,d).v?'Target reached':`${drillTarget(sid,d).v-sc} short of the target`}</span>`:''}${chipT}</div>
   <div class="pr-stats pr-in" style="animation-delay:1s"><span><small>Your average</small><b>${avg!=null?avg.toFixed(1):'–'}</b></span><span><small>Your best</small><b>${prBest(sid,d.id)}</b></span><span><small>Times</small><b>${prSame(sid,d.id).length}</b></span></div>
   ${summary||course}
   <div class="pr-dcta">${S.golfer.joined&&stu('sk')?`<button class="btn ghost dk" data-act="prSend" data-arg="${s.id}">${ic('msg',17,2)}Send to ${esc(S.coach.first)}</button>`:''}${cta}</div></div>`},
 mount(a,L){const b=L.el.querySelector('[data-count]');if(!b)return;const n=+b.dataset.count,t0=performance.now()+150;const step=t=>{const k=Math.min(1,Math.max(0,(t-t0)/700));b.textContent=Math.round(n*(1-Math.pow(1-k,3)));if(k<1&&b.isConnected)requestAnimationFrame(step)};requestAnimationFrame(step)}});
ACT.prNext=(a,_,L)=>{const rt=prS('sk').routines.find(r=>r.id===L.p.rt),k=L.p.k+1;a.replace('pr.run',{id:rt.items[k],rt:rt.id,k})};
ACT.prDone=a=>{S.pr.run=null;a.back()};
ACT.prSend=(a,id)=>{const s=prS('sk').sessions.find(x=>x.id===id),d=drill(s.d),t=`${d.n}: ${prScore(d,s.reps)} / ${prMax(d)} today.`;
 commit(()=>{chatPush('sk',{k:'g',t});S.unread.coach.sk=(S.unread.coach.sk||0)+1},{to:'coach',ic:'drill',t:S.golfer.first||'Savdeep',s:t,go:['pr.hub',{sid:'sk'}]});a.toast('Sent to '+S.coach.first)};

/* ---------- PROGRESS: one skill, practice next to the course ---------- */
def('pr.link',{code:'NG45',name:'Practice vs course',note:'L1. One skill in practice, in rounds and in tournaments; over time with drill starts and lessons marked; on the course before and after you started; what to change when practice runs ahead.',
 render(a,p){const sid=p.sid||'sk',me=a.role==='golfer',v=linkView(sid,p.k),L=v.L,nm=meName(sid);
  const verb=L.u.split(' ')[0];
  const head=v.P.rate!=null&&v.C.all!=null?`${me?'You':esc(nm)} ${me?(p.k==='p37'||p.k==='pmid'?'hole':'get'):(p.k==='p37'||p.k==='pmid'?'holes':'gets')} ${pct(v.P.rate)} in practice and ${pct(v.C.all)} on the course.`:prPlain(v);
  const col=(l,x,c='')=>`<span class="${c}"><small>${l}</small><b class="disp">${x!=null?pct(x):'–'}</b></span>`;
  const t00=[v.P.first,v.C.per[0]&&v.C.per[0].r.d].filter(Boolean).sort()[0]||iso(addDays(NOW,-30)),t0=Math.min(addDays(pdate(t00),-3).getTime(),addDays(NOW,-28).getTime()),mons=(()=>{const o=[],d=new Date(t0);d.setDate(1);d.setMonth(d.getMonth()+1);while(d<=NOW){o.push(iso(d));d.setMonth(d.getMonth()+1)}const st=Math.ceil(o.length/5)||1;return o.filter((_,i)=>i%st===0)})(),t1=NOW.getTime()+3*864e5,W=322,H=150,X=d=>14+(pdate(d).getTime()-t0)/(t1-t0)*(W-28),Y=r=>H-18-r*(H-36);
  const ss=v.P.ss,wk={};ss.filter(s=>!drill(s.d,sid).press).forEach(s=>{const k=Math.floor((pdate(s.date).getTime()-t0)/(7*864e5));(wk[k]=wk[k]||[]).push(s)});
  const pts=Object.keys(wk).sort((x,y)=>x-y).map(k=>{const a2=wk[k],n=a2.reduce((t,s)=>t+s.reps.length,0),ok=a2.reduce((t,s)=>t+s.reps.filter(r=>prOk(drill(s.d,sid),r)).length,0);return [a2[a2.length-1].date,ok/n]});
  const marks=[...new Set(ss.map(s=>s.d))].map(id=>[prSess(sid,id)[0].date,'']).concat(S.lessons.filter(l=>l.sid===sid&&l.status==='done'&&(l.note||l.gnote)&&areaOfNote((l.note||'')+' '+(l.gnote||''))===L.a).map(l=>[l.date,'Lesson']));
  if(ss.length)marks.unshift([v.P.first,'Started']);
  const chart=`<svg viewBox="0 0 ${W} ${H}" class="pr-ch" aria-label="${esc(L.t)}: practice and rounds over time">${[.25,.5,.75,1].map(r=>`<line x1="10" x2="${W-6}" y1="${Y(r)}" y2="${Y(r)}" class="g"/><text x="12" y="${Y(r)-3}" class="yl">${r*100}%</text>`).join('')}
   ${marks.map(([d,l],i)=>`<line x1="${X(d)}" x2="${X(d)}" y1="10" y2="${H-18}" class="mk ${l==='Lesson'?'ls':''}"/><text x="${X(d)>W-90?X(d)-3:X(d)+3}" y="${H-24}" class="ml" text-anchor="${X(d)>W-90?'end':'start'}">${esc(l)}</text>`).join('')}
   ${pts.length>1?`<polyline points="${pts.map(([d,r])=>X(d)+','+Y(r)).join(' ')}" class="pl"/>`:''}${pts.map(([d,r])=>`<circle cx="${X(d)}" cy="${Y(r)}" r="2.6" class="pp"/>`).join('')}
   ${v.C.per.map(x=>`<circle cx="${X(x.r.d)}" cy="${Y(x.ok/x.n)}" r="${isComp(x.r)?5:4}" class="${isComp(x.r)?'ce':'cr'}"/>`).join('')}
   ${mons.map(d=>`<text x="${X(d)}" y="${H-4}" class="xl">${MON[pdate(d).getMonth()]}</text>`).join('')}</svg>
   <div class="pr-leg"><span><i class="pl"></i>Practice, each week</span><span><i class="cr"></i>Round</span><span><i class="ce"></i>Tournament round</span></div>`;
  const ba=v.before!=null&&v.after!=null?`<div class="card"><span class="t1">On the course since ${me?'you':esc(nm)} started</span><span class="t2" style="display:block">${dShort(v.P.first)} · ${v.bi.length} rounds before, ${v.af.length} after</span><div class="pr-ba"><b class="disp">${pct(v.before)}</b><span class="t3" style="font-size:22px">→</span><b class="disp ${v.after>=v.before?'sgp':'sgn'}">${pct(v.after)}</b>${confChip(v.conf)}</div></div>`:'';
  const pd=drillsFor(sid).find(x=>x.press&&x.link===p.k)||drillsFor(sid).find(x=>x.press&&x.a===L.a);
  const fix=v.st&&v.st[1]==='gap'&&pd?`<div class="in-focus"><div class="disp" style="font-size:26px;margin:0 0 4px">Make practice more like the course</div><p style="margin:0 0 12px;font-weight:600">On the course you get one go. Practise the same way: one ball, your full routine, a new ${L.a==='putt'?'distance':'target'} every time.</p><button class="btn ink w" ${goA('pr.drill',{id:pd.id,sid})}>Try ${esc(pd.n)}</button></div>`:'';
  const ds=drillsFor(sid).filter(d=>d.link===p.k);
  return SB()+H1(esc(L.t))+SCROLL(`<div class="pad"><div class="pr-lh"><div class="disp pr-lht">${head}</div><div class="pr-l3">${col('Practice',v.P.rate,'p')}${col('Rounds',v.C.all)}${col('Tournaments',v.C.comp)}</div><div class="t3" style="margin-top:8px">${esc(L.t)}, ${esc(L.u)}</div></div>
  <div class="card" style="padding:12px 12px 10px;margin-top:12px">${chart}</div>${ba?`<div style="margin-top:12px">${ba}</div>`:''}${fix}
  <div class="sec"><h2 class="disp">Drills for this</h2></div><div class="card tight">${ds.map(d=>prRow(d,sid)).join('')}</div></div>`,102,'pb-tab')}});
/* ---------- ROUTINES ---------- */
def('pr.rt',{code:'NG46',name:'Routine',note:'L1. A routine: drills in order with time, the days it repeats, last results. Start runs every drill back to back.',
 render(a,p){const sid=p.sid||'sk',me=a.role==='golfer',rt=prS(sid).routines.find(r=>r.id===p.id);if(!rt)return SB()+H1('');
  const last=id=>{const a2=prSess(sid,id);return a2.length?prScore(drill(id),a2[a2.length-1].reps):null};
  return SB()+H1('',me?`<button class="cbtn" data-act="prEditRt" data-arg="${rt.id}" aria-label="Edit routine">${ic('edit',18,2)}</button>`:'')+SCROLL(`<div class="pad"><div class="t3" style="margin:4px 2px 0">${rt.test?'Once a month':rt.days.length?'Every '+rt.days.map(d=>DAYN[d]).join(', '):'Any day'}</div><h1 class="disp pr-h">${esc(rt.name)}</h1><p class="pr-why">${rt.items.length} drills · ${rtMin(rt)} min</p>
   <div class="card tight">${rt.items.map((id,i)=>{const d=drill(id,sid),l=last(id);return row(`<span class="pr-n">${i+1}</span>`,esc(d.n),prMeta(d),l!=null?`<span class="pr-best"><small>Last</small><b>${prScoreTxt(d,l)}</b></span>`:CHEV,goA('pr.drill',{id,sid}))}).join('')}</div>
   ${rt.test?`<div class="card" style="margin-top:12px"><span class="t1">One drill from each part of the game, the same every month.</span><span class="t2" style="display:block;margin-top:4px">Compare this month’s scores with last month’s.</span></div>`:''}</div>`,102,'pb-bar')
   +(me?ABAR('',`<button class="btn" data-act="prStartRt2" data-arg="${rt.id}">${ic('play',16)}Start routine</button>`):'')}});
ACT.prStartRt2=(a,id)=>{S.pr.run={rt:id,ids:[]};const rt=prS('sk').routines.find(r=>r.id===id);a.open('pr.run',{id:rt.items[0],rt:id,k:0})};
ACT.prNewRt=(a,id)=>{S.pr.draft={id:null,name:'',items:id?[id]:[],days:[]};a.open('pr.rEdit')};
ACT.prEditRt=(a,id)=>{const rt=prS('sk').routines.find(r=>r.id===id);S.pr.draft=JSON.parse(JSON.stringify(rt));a.open('pr.rEdit')};
def('pr.rEdit',{lvl:'sheet',code:'NG46a',name:'Edit routine',note:'L2. Name, drills in order (move, remove, add), the days it repeats with a reminder.',
 render(a,p,f){const D=S.pr.draft;if(!D)return SHEET('Routine','');const min=D.items.reduce((t,i)=>t+drill(i).min,0);
  return SHEET(D.id?'Edit routine':'New routine',`<label class="lbl" style="margin-top:0" for="rtn">Name</label><input id="rtn" class="input" data-f="name" value="${esc(f.name!=null?f.name:D.name)}" placeholder="Putting before a round">
   <div class="lbl">Drills <span>· ${min} min</span></div><div class="card tight">${D.items.length?D.items.map((id,i)=>`<div class="row"><span class="pr-n">${i+1}</span><span class="grow"><span class="t1" style="display:block">${esc(drill(id).n)}</span><span class="t2">${drill(id).min} min</span></span><button class="cbtn sm" data-act="prMv" data-arg="${i}|-1" ${i?'':'disabled'} aria-label="Move up">${ic('back',15,2.4).replace('<path','<path transform="rotate(90 12 12)"')}</button><button class="cbtn sm" data-act="prMv" data-arg="${i}|1" ${i<D.items.length-1?'':'disabled'} aria-label="Move down">${ic('back',15,2.4).replace('<path','<path transform="rotate(-90 12 12)"')}</button><button class="cbtn sm" data-act="prRm" data-arg="${i}" aria-label="Remove">${ic('x',15,2.4)}</button></div>`).join(''):''}${row(`<span class="ico o">${ic('plus',18,2.2)}</span>`,'Add drills','',CHEV,'data-go="pr.pick"')}</div>
   <div class="lbl">Repeat</div><div class="pr-days">${[1,2,3,4,5,6,0].map(d=>`<button class="${D.days.includes(d)?'on':''}" data-act="prDay" data-arg="${d}" aria-pressed="${D.days.includes(d)}">${DAYN[d][0]}</button>`).join('')}</div>${D.days.length?`<p class="t3" style="margin:8px 4px 0">A reminder at 7 AM on ${D.days.map(d=>DAYN[d]).join(', ')}.</p>`:''}
   ${D.id?`<button class="in-link" style="margin:18px 4px 0;color:var(--red)" data-act="prDelRt">Delete routine</button>`:''}`,`<button class="btn w" data-act="prSaveRt" ${D.items.length?'':'disabled'}>Save routine</button>`)}});
ACT.prMv=(a,arg,L)=>{const [i,dd]=arg.split('|').map(Number),it=S.pr.draft.items,j=i+dd;[it[i],it[j]]=[it[j],it[i]];a.paint(L)};
ACT.prRm=(a,i,L)=>{S.pr.draft.items.splice(+i,1);a.paint(L)};
ACT.prDay=(a,d,L)=>{const D=S.pr.draft,k=D.days.indexOf(+d);if(k<0)D.days.push(+d);else D.days.splice(k,1);a.paint(L)};
ACT.prSaveRt=(a,_,L)=>{const D=S.pr.draft,P=prS('sk');if(L.f.name!=null)D.name=L.f.name;if(!D.name.trim())D.name=PA[drill(D.items[0]).a][0]+' routine';
 commit(()=>{if(D.id){const i=P.routines.findIndex(r=>r.id===D.id);P.routines[i]=D}else{D.id=nid('RT');P.routines.push(D)}});a.back();a.toast('Routine saved')};
ACT.prDelRt=a=>{const D=S.pr.draft,P=prS('sk');commit(()=>{P.routines=P.routines.filter(r=>r.id!==D.id)});a.backTo('pr.hub');a.toast('Routine deleted')};
def('pr.pick',{lvl:'sheet',code:'NG46b',name:'Add drills',init:()=>({cat:'all'}),
 render(a,p,f){const D=S.pr.draft,L=drillsFor('sk').filter(d=>f.cat==='all'||(f.cat==='fav'?prS('sk').fav.includes(d.id):d.a===f.cat));
  return SHEET('Add drills',`<div class="pills nw" style="margin:0 0 12px">${[['all','All'],['fav','Saved'],['putt','Putting'],['arg','Greenside'],['app','Approach'],['ott','Off the tee']].map(([k,l])=>`<button class="pill sm ${f.cat===k?'on':''}" data-set="cat=${k}">${l}</button>`).join('')}</div><div class="card tight">${L.map(d=>{const on=D.items.includes(d.id);return row(prIco(d),esc(d.n),prMeta(d),`<span class="pr-ck ${on?'on':''}">${on?ic('check',15,2.6):''}</span>`,`data-act="prPick" data-arg="${d.id}" aria-pressed="${on}"`)}).join('')}</div>`,`<button class="btn w" data-back>Done · ${D.items.length} drill${D.items.length===1?'':'s'}</button>`)}});
ACT.prPick=(a,id,L)=>{const it=S.pr.draft.items,i=it.indexOf(id);if(i<0)it.push(id);else it.splice(i,1);a.paint(L)};
def('pr.addTo',{lvl:'sheet',short:true,code:'NG46c',name:'Add to a routine',render(a,p){const P=prS('sk');
 return SHEET('Add to a routine',`<div class="card tight">${P.routines.filter(r=>!r.test).map(rt=>{const on=rt.items.includes(p.id);return row(`<span class="ico o">${ic('repeat',18,2)}</span>`,esc(rt.name),`${rt.items.length} drills · ${rtMin(rt)} min`,on?`<span class="t3">Added</span>`:`<span class="pr-ck"></span>`,on?'':`data-act="prAddTo" data-arg="${rt.id}|${p.id}"`)}).join('')}${row(`<span class="ico">${ic('plus',18,2.2)}</span>`,'New routine','Starting with this drill',CHEV,`data-act="prNewFrom" data-arg="${p.id}"`)}</div>`)}});
ACT.prAddTo=(a,arg)=>{const [r,id]=arg.split('|'),rt=prS('sk').routines.find(x=>x.id===r);commit(()=>rt.items.push(id));a.back();a.toast('Added to '+rt.name)};
ACT.prNewFrom=(a,id)=>{a.back();setTimeout(()=>ACT.prNewRt(a,id),60)};

/* ---------- COACH: assign a drill ---------- */
def('pr.assign',{lvl:'sheet',code:'NC40',name:'Send a drill',note:'L2. The coach picks a drill (strokes gained suggests one), adds a line, and it lands in the student’s Practice under “From Chiragh”.',
 init:(p)=>({id:p.id||null,note:''}),
 render(a,p,f){const sid=p.sid||'sk',nm=meName(sid),rx=prRx(sid,a),sug=rx?rx.list.map(d=>d.id):[];
  return SHEET('Send a drill',`<button class="pr-new" style="margin:0 0 14px" ${goA('dr.make',{sid})}>${ic('plus',20,2.2)}<span><b>Create a drill</b><span class="t2">Your own, built for each student</span></span></button>${rx?`<div class="lbl" style="margin-top:0">For ${esc(nm)}’s ${rx.l.toLowerCase()}</div>`:''}<div class="card tight">${[...sug,...drillsFor(sid).map(d=>d.id).filter(i=>!sug.includes(i))].map(id=>{const d=drill(id,sid),on=f.id===id;return row(prIco(d),esc(d.n),prMeta(d),`<span class="pr-ck ${on?'on':''}">${on?ic('check',15,2.6):''}</span>`,`data-set="id=${id}" aria-pressed="${on}"`)}).join('')}</div>
   <label class="lbl" for="asn">A line for ${esc(nm)}</label><textarea id="asn" class="input" rows="2" data-f="note" placeholder="Hole 8 of 10 before you move on.">${esc(f.note)}</textarea>`,`<button class="btn w" data-act="prAssign" ${f.id?'':'disabled'}>Send to ${esc(nm)}</button>`)}});
ACT.prAssign=(a,_,L)=>{const sid=L.p.sid||'sk',d=drill(L.f.id,sid),note=L.f.note||d.why;
 commit(()=>{(P=>{P.assigned=P.assigned.filter(x=>x.d!==d.id||prAsgN(P,x));P.assigned.push({d:d.id,date:iso(NOW),at:P.sessions.length,note})})(prS(sid));chatPush(sid,{k:'c',t:`New drill: ${d.n}. ${note}`})},sid==='sk'?{to:'golfer',ic:'drill',t:`${S.coach.first} sent you a drill`,s:d.n,go:['pr.drill',{id:d.id}]}:null);a.back();a.toast('Sent to '+meName(sid))};

/* ---------- entry points ---------- */
function prHomeCard(sid){const P=prS(sid),since=new Date(NOW.getTime()-7*864e5),wk=P.sessions.filter(s=>pdate(s.date)>=since),min=wk.reduce((t,s)=>t+drill(s.d,sid).min,0),dow=NOW.getDay(),today=P.routines.find(r=>r.days.includes(dow)),asg=prOpen(P).pop();
 const lead=asg?`From ${esc(S.coach.first)}: ${esc(drill(asg.d,sid).n)}`:today?`Today: ${esc(today.name)}`:'Drills for every part of your game';
 return `<button class="card pr-home" ${goA('pr.hub',{sid})}><span style="display:flex;justify-content:space-between;align-items:baseline"><span class="t3">Practice</span>${CHEV}</span><span class="pr-homel"><span class="ico pr-ic" style="--c:var(--green)">${ic('drill',20,2)}</span><span class="grow"><span class="t1" style="display:block">${lead}</span><span class="t2" style="display:block">${wk.length?`This week ${min>=60?Math.floor(min/60)+' h ':''}${min%60} min · ${wk.length} session${wk.length>1?'s':''}`:'Score a drill with one thumb'}</span></span></span></button>`}
function prGameCard(a,sid){const rx=prRx(sid,a);if(!rx)return '';const me=a.role==='golfer';
 return `<div class="card pr-gc"><div class="rcardh"><span class="t1">Practise it</span><button class="in-link" ${goA('pr.hub',{sid})}>${me?'Practice':'Their practice'}</button></div><p class="t2" style="margin:2px 0 8px">${esc(prFocusLine(rx,me))}</p>${rx.list.map(d=>prRow(d,sid)).join('')}</div>`}
(function(){
 const gh=SCREENS['g.home'],_gh=gh.render;gh.render=function(a){let h=_gh.apply(this,arguments);if(!S.golfer.joined)return h;const k=`data-go="game" data-p='{"sid":"sk"}'`,i=h.indexOf(k);
  if(i>=0){const j=h.indexOf('</button>',i)+9;h=h.slice(0,j)+prHomeCard('sk')+h.slice(j)}return h};
 const G=SCREENS.game,_g=G.render;G.render=function(a,p,f){let h=_g.apply(this,arguments);if(f.seg!=='over')return h;const sid=p.sid||'sk',c=prGameCard(a,sid);if(!c)return h;
  const fi=h.indexOf('<div class="in-focus">');if(fi>=0){let dep=0,j=fi;do{const o=h.indexOf('<div',j+1),cl=h.indexOf('</div>',j+1);if(o>=0&&o<cl){dep++;j=o}else{dep--;j=cl}}while(dep>=0&&j>0);return h.slice(0,fi)+`<div style="margin-top:12px">${c}</div>`+h.slice(j+6)}
  const ti=h.indexOf('<div class="in-tools">');return ti>=0?h.slice(0,ti)+`<div style="margin-top:12px">${c}</div>`+h.slice(ti):h};
 const SG=SCREENS.sg,_sg=SG.render;SG.render=function(a,p,f){let h=_sg.apply(this,arguments);const sid=p.sid||'sk',k=f.k||p.id,ds=PA[k]?prPick4(k,inData(sid,rbase(a,sid)),sid).list:[],i=h.lastIndexOf('<button class="btn w line" style="margin-top:18px"');
  if(!ds.length||i<0)return h;return h.slice(0,i)+`<div class="sec"><h2 class="disp" style="margin:0;font-size:21px">Practise it</h2><button class="in-link" ${goA('pr.hub',{sid,seg:'drills'})}>All drills</button></div><div class="card tight">${ds.map(d=>prRow(d,sid)).join('')}</div>`+h.slice(i)};
 const GP=SCREENS['g.profile'],_gp=GP.render;GP.render=function(){return _gp.apply(this,arguments).replace('<div class="lbl">My golf</div><div class="card tight">','<div class="lbl">My golf</div><div class="card tight">'+row(`<span class="ico g">${ic('drill',18,2)}</span>`,'Practice',`${prS('sk').sessions.length} sessions · ${prS('sk').routines.length} routines`,CHEV,goA('pr.hub',{sid:'sk'}))).replace(/Drills, tee times/g,'Tee times')};
 const so=SCREENS['soon'],_so=so.render;so.render=function(){const h=_so.apply(this,arguments),k='<button class="opt" data-act="toggleNotify" data-arg="drills">',i=h.indexOf(k);return i<0?h:h.slice(0,i)+h.slice(h.indexOf('</button>',i)+9)};
 const gi=FLOWS.findIndex(f=>f.t==='Book a range bay');
 FLOWS.splice(gi<0?FLOWS.length:gi,0,
  {k:'g',t:'Practice: score a drill',d:'Home → Practice (Today) → Start → tap a button after each ball → result → Progress shows the same shots on the course',start:['golfer','pr.hub'],steps:[['pr.hub','Practice · Today'],['pr.drill','Drill'],['pr.run','Score it'],['pr.done','Result'],['pr.link','Practice vs course']]},
  {k:'g',t:'Practice: routines and saved drills',d:'Practice → Drills → save a drill → add it to a routine → run the routine back to back',start:['golfer','pr.hub'],sp:{seg:'drills'},steps:[['pr.hub','Practice · Drills'],['pr.addTo','Add to a routine'],['pr.rEdit','Edit routine'],['pr.rt','Routine'],['pr.run','Run it']]},
  {k:'c',t:'Send a drill',d:'Student’s game → their practice → send the drill strokes gained suggests → it lands in their Practice',start:['coach','c.student'],sp:{id:'sk'},steps:[['c.student','Student page'],['game','Their game'],['pr.hub','Their practice'],['pr.assign','Send a drill']]});
})();
