/* ================= PERFORMANCE TAB (golfer) =================
   One tab for everything about getting better, in place of Swings: Overview · Rounds · Practice · Swings.
   Overview joins them up: the focus from strokes gained with three ways to work on it (practise, film it, ask the coach),
   one line per module, and whether practice is showing up on the course.
   Rounds, Practice and Swings reuse the module pages, so a change there shows here too. Anything that used to open
   Your game, Practice or Swings for the golfer now lands on the matching section of this tab; their sub-pages
   (all rounds, courses, drills, routines, practice vs course) still open on top as L1. */
IC.perf='<path d="M3 20h18"/><path d="M6 16v-4M11 16V8M16 16v-6M21 4l-5 4-5-3-5 4"/>';
const PERF_SEGS=[['over','Overview'],['rounds','Rounds'],['practice','Practice'],['swings','Swings']];
const pfTpl=document.createElement('div');
/* take the body of a module page: everything inside its scrolling .pad, minus the parts the tab already provides */
function pfBody(id,p,f,strip,a){pfTpl.innerHTML=SCREENS[id].render(a,p,f);const el=pfTpl.querySelector('.scroll-y .pad')||pfTpl.querySelector('.scroll-y');if(!el)return '';
 (strip||[]).forEach(sel=>el.querySelectorAll(sel).forEach(x=>x.remove()));return el}
/* ---------- the focus and this week's plan: the thread through the whole tab ----------
   One focus (the biggest leak from strokes gained), said the same way everywhere, and three steps for the week:
   practise it, film it for the coach, play a round and see if it moved. Each step ticks itself from real activity. */
const pfMon=()=>{const m=new Date(NOW);m.setDate(NOW.getDate()-((NOW.getDay()+6)%7));m.setHours(0,0,0,0);return m};
const pfWeek=P=>P.sessions.filter(s=>pdate(s.date)>=pfMon()).length;
function pfFocus(a){const rx=prRx('sk',a);if(!rx)return null;const bk=rbase(a,'sk'),vs=bk==='tour'?'a tour pro':'a '+BASE[bk].n.toLowerCase(),b=rx.band&&rx.band[1]<0?rx.band[0]:'';
 const title=!b?rx.l:rx.k==='app'?'Approach '+b.replace(/^From/,'from'):rx.k==='putt'?b:b;
 return {...rx,area:rx.l,cost:-rx.v,vs,title,line:`${rx.l} loses you ${(-rx.v).toFixed(1)} shots a round to ${vs}${b?`, and the most comes ${rx.k==='app'||rx.k==='putt'?'from here':'from '+b.toLowerCase()}`:''}.`,short:b?`${rx.l}, ${b.toLowerCase()}`:rx.l}}
function pfPlan(a){const F=pfFocus(a);if(!F)return null;const P=prS('sk'),mon=pfMon(),R=rds('sk');
 const prac=P.sessions.filter(s=>pdate(s.date)>=mon&&drill(s.d).a===F.k).length;
 const wkRev=S.reviews.filter(r=>r.sid==='sk'&&(/Today|Yesterday/.test(r.sent||'')||(()=>{const m=/(\d{1,2}) Nov/.exec(r.sent||'');return m&&+m[1]>=mon.getDate()&&NOW.getMonth()===10})())).length;
 const wkR=R.filter(r=>pdate(r.d)>=mon),last=wkR[wkR.length-1];let rsub='';
 if(last){const D=inData('sk',rbase(a,'sk')),pr=D.per.find(x=>x.r===last);const v=pr?pr.res.cats[F.k]:null;
  rsub=v==null?`${rstat(last).score} on ${dShort(last.d)}`:`${dShort(last.d)}: ${F.area.toLowerCase()} ${v<0?'lost '+(-v).toFixed(1):'gained '+v.toFixed(1)} (you usually lose ${F.cost.toFixed(1)})`}
 const what=F.k==='putt'?'putting stroke':F.k==='ott'?'driver swing':F.k==='arg'?'chip':'wedge swing';
 const steps=[
  {k:'prac',done:prac>=3,t:'Practise it three times',s:prac>=3?'Done this week':`${prac} done · next: ${F.list[0].n}`,btn:'Start',go:goA('pr.drill',{id:F.list[0].id,sid:'sk'})},
  {k:'film',done:wkRev>0,t:`Film it for ${S.coach.first}`,s:wkRev>0?'Sent this week':`Send a ${what} for a review`,btn:'Film',go:goA('g.capture',{mode:'review'})},
  {k:'play',done:!!last,t:'Play a round',s:last?rsub:'Then see if it moved',btn:'Add',go:'data-go="g.addRound"'}];
 return {F,steps,n:steps.filter(s=>s.done).length,prac}}
function pfPlanCard(a){const pl=pfPlan(a);
 if(!pl)return `<div class="pf-focus"><span class="ey">Your focus</span><b class="disp">Log a round</b><span class="m">Strokes gained finds where you lose shots. Then you get a plan for the week.</span><div class="pf-acts one"><button data-go="g.addRound">${ic('plus',18,2.2)}<span>Add a round</span></button></div></div>`;
 const {F,steps,n}=pl;
 return `<div class="pf-focus"><button class="pf-fh" ${goA('sg',{id:F.k,sid:'sk'})}><span class="ey">Your focus</span><b class="disp">${esc(F.title)}</b><span class="m">${esc(F.line)}</span></button>
  <div class="pf-plan"><div class="pf-ph"><span>This week</span><b>${n} of 3 done</b></div>
  ${steps.map((s,i)=>`<div class="pf-step ${s.done?'done':''}"><span class="pf-ck">${s.done?ic('check',14,3):i+1}</span><span class="grow"><span class="t1">${s.t}</span><span class="t2">${esc(s.s)}</span></span>${s.done?'':`<button class="pf-sb" ${s.go}>${s.btn}</button>`}</div>`).join('')}
  ${n===3?`<p class="pf-alldone">Plan done for this week.</p>`:''}</div></div>`}

function pfOverview(a){const sid='sk',P=prS(sid),R=rds(sid);let h=pfPlanCard(a);
 const last=R[R.length-1],avg=R.length?inMean(R.slice(-10).map(r=>rstat(r).score)):null,wk=pfWeek(P),up=prUpNext(sid,a);
 const nv=S.reviews.filter(r=>r.sid==='sk'&&r.status==='replied'&&!r.watched).length+S.videos.filter(v=>v.to.includes('sk')&&v.fresh).length,inrev=S.reviews.filter(r=>r.sid==='sk'&&r.status!=='replied'&&r.status!=='declined').length;
 const mod=(seg,icn,cls,t,s1,s2,badge)=>`<button class="row pf-mod" data-act="perfSeg" data-arg="${seg}"><span class="ico ${cls}">${ic(icn,19,2)}</span><span class="grow"><span class="t1" style="display:block">${t}</span><span class="t2" style="display:block">${s1}</span>${s2?`<span class="t3" style="display:block">${s2}</span>`:''}</span>${badge||CHEV}</button>`;
 h+=`<div class="sec"><h2 class="disp">Your game</h2></div><div class="card tight">
  ${mod('rounds','flag','g','Rounds',last?`Last: ${rstat(last).score} at ${esc(last.course)} · ${dShort(last.d)}`:'No rounds yet',avg?`Scoring average ${avg.toFixed(1)} · last ${Math.min(R.length,10)}`:'')}
  ${mod('practice','target','o','Practice',`This week: ${wk} session${wk===1?'':'s'}`,up?`Up next: ${esc(up.t)}`:'')}
  ${mod('swings','video','','Swings',nv?`${nv} new from ${esc(S.coach.first)}`:inrev?`${inrev} with ${esc(S.coach.first)} for review`:`${S.swings.length} swing${S.swings.length===1?'':'s'} saved`,'',nv?chip('New','solid'):'')}</div>`;
 const keys=Object.keys(LINK).filter(k=>P.sessions.some(s=>drill(s.d).link===k)),V=keys.map(k=>linkView(sid,k)).sort((x,y)=>y.gap-x.gap);
 if(V.length)h+=`<div class="sec"><h2 class="disp">Is practice working?</h2>${V.length>1?`<button class="in-link" ${goA('pr.hub',{sid,seg:'progress'})}>All ${V.length}</button>`:''}</div>${prProgressCard(V[0],sid)}`;
 return h}

/* Rounds: what happened → where the shots go → what we found → more. The focus lives on Overview, so no second hero here. */
function pfRounds(a){const sid='sk',R=rds(sid),el=pfBody('game',{sid},{seg:'over'},['.seg','.sghero','.in-focus'],a);if(!el)return '';
 const kids=[...el.children],find=fn=>kids.find(fn),txt=n=>n.textContent||'';
 const lens=find(n=>n.classList.contains('in-lens')),game=find(n=>/^Your game/.test(txt(n).trim())&&!n.classList.contains('sec')),pr=find(n=>n.querySelector&&n.querySelector('.pr-gc')),tools=find(n=>n.classList.contains('in-tools'));
 const after=t=>{const i=kids.findIndex(n=>n.classList.contains('sec')&&txt(n).trim().startsWith(t));return i>=0?kids[i+1]:null};
 const found=after('What we found'),trend=after('Score trend'),more=find(n=>/Player profile/.test(txt(n)));const tourB=find(n=>n.classList.contains('in-tourblk'));
 if(!game&&!R.length)return el.innerHTML;
 const H=(t,right='')=>`<div class="sec"><h2 class="disp" style="margin:0;font-size:21px">${t}</h2>${right}</div>`,o=n=>n?n.outerHTML:'';
 const recent=R.length?`<div class="card tight" style="margin-top:10px">${R.slice(-3).reverse().map(r=>roundRow(r,sid)).join('')}</div>`:'';
 if(more)more.insertAdjacentHTML('beforeend',row(`<span class="ico">${ic('pin',18,2)}</span>`,'Courses','How you play each course, and a plan for it',CHEV,goA('game',{sid,seg:'courses'})));
 return `${o(lens)}${S.se?`<button class="card" style="display:flex;gap:12px;align-items:center;margin-top:12px;box-shadow:inset 0 0 0 2px var(--orange)" data-go="g.se"><span class="ico o">${ic('flag',20,2)}</span><span class="grow" style="text-align:left"><span class="t1" style="display:block">Finish your round</span><span class="t2" style="display:block">${esc(S.se.c.n)}, hole ${S.se.h+1}</span></span>${CHEV}</button>`:''}
  ${H('Your rounds',R.length?`<button class="in-link" ${goA('game',{sid,seg:'rounds'})}>All ${R.length}</button>`:'')}${o(trend)}${recent}
  ${game?H('Where your shots go')+o(game.firstElementChild&&game.children.length===1?game.firstElementChild:game)+o(tools):''}
  ${o(tourB)}${found?H('What we found')+o(found):''}${more?H('More')+o(more):''}`}

/* Practice: up next, the three places to go, then the focus drills */
function pfPractice(a){const sid='sk',P=prS(sid),el=pfBody('pr.hub',{sid},{seg:'today',cat:'all',q:''},['.pr-tabs'],a);if(!el)return '';
 const nav=`<div class="pf-tiles">${[['search','Drills',`${DRILLS.length}${P.fav.length?' · '+P.fav.length+' saved':''}`,'drills'],['repeat','Routines',`${P.routines.length}`,'routines'],['line','Progress','vs the course','progress']].map(([i,t,s,seg])=>`<button ${goA('pr.hub',{sid,seg})}><span class="ico">${ic(i,18,2)}</span><b>${t}</b><span>${s}</span></button>`).join('')}</div>`;
 const upEl=el.querySelector('.pr-up');if(upEl)upEl.insertAdjacentHTML('afterend',nav);else el.insertAdjacentHTML('afterbegin',nav);
 const pl=pfPlan(a);el.querySelectorAll('.sec h2').forEach(h=>{if(h.textContent.trim()==='Recommended'){h.textContent='For your focus';if(pl)h.insertAdjacentHTML('afterend',`<span class="t3">${Math.min(pl.prac,3)} of 3 this week</span>`)}});
 return el.innerHTML}
function pfSwings(a){const el=pfBody('g.swings',{},{},['.h0'],a);if(!el)return '';const pl=pfPlan(a);
 if(pl&&!pl.steps[1].done)el.insertAdjacentHTML('afterbegin',`<button class="pf-nudge" ${goA('g.capture',{mode:'review'})}><span class="ico o">${ic('target',18,2)}</span><span class="grow"><span class="t1">For your focus: ${esc(pl.F.area.toLowerCase())}</span><span class="t2">${esc(pl.steps[1].s)}. ${esc(S.coach.first)} replies with a voice-over.</span></span>${CHEV}</button>`);
 return el.innerHTML}

def('g.perf',{lvl:'tab',code:'NG50',name:'Performance',note:'L0 tab root, in place of Swings. Overview (the focus from strokes gained with Practise · Film it · Ask the coach, one line per module, is practice showing up on the course?), Rounds (strokes gained), Practice (drills and routines), Swings (video). + adds a round, a practice session or a swing from anywhere in the tab.',
 init:p=>({seg:p.seg||S.perfSeg||'over'}),
 render(a,p,f){S.perfSeg=f.seg;const body=f.seg==='rounds'?pfRounds(a):f.seg==='practice'?pfPractice(a):f.seg==='swings'?pfSwings(a):pfOverview(a);
  return SB()+SCROLL(H0('Performance','',`<button class="cbtn pf-add" data-go="g.perfAdd" aria-label="Add">${ic('plus',20,2.4)}</button>`)+`<div class="pad"><div class="seg pf-seg">${PERF_SEGS.map(([k,l])=>`<button class="${f.seg===k?'on':''}" data-act="perfSeg" data-arg="${k}">${l}</button>`).join('')}</div><div class="pf-body" style="margin-top:14px">${body}</div></div>`)+tabbar('golfer','Performance',gBadges())}});
ACT.perfSeg=(a,k)=>{const L=a.stack[0];if(L&&L.id==='g.perf'&&a.stack.length===1){L.f.seg=k;S.perfSeg=k;a.paint(L);const sc=L.el.querySelector('.scroll-y');if(sc)sc.scrollTop=0}else a.open('g.perf',{seg:k})};
def('g.perfAdd',{lvl:'sheet',short:true,code:'NG50a',name:'Add',note:'L2. One place to start anything: a round, practice, a swing to analyse or a swing for review.',
 render(a){const P=prS('sk'),dow=NOW.getDay(),rt=P.routines.find(r=>r.days.includes(dow));
  return SHEET('Add',`<div class="card tight">${row(`<span class="ico g">${ic('flag',18,2)}</span>`,S.se?'Finish your round':'Add a round',S.se?`${esc(S.se.c.n)}, hole ${S.se.h+1}`:'Score or shot by shot',CHEV,`data-act="perfAddGo" data-arg="${S.se?'g.se':'g.addRound'}"`)}
   ${row(`<span class="ico o">${ic('target',18,2)}</span>`,'Start practice',rt?`Today: ${esc(rt.name)}`:'A routine or one drill',CHEV,rt?`data-act="perfRt" data-arg="${rt.id}"`:`data-act="perfAddGo" data-arg="practice"`)}
   ${row(`<span class="ico">${ic('swing',18,2)}</span>`,'Analyse a swing','Slow it down, zoom, draw',CHEV,`data-act="perfAddGo" data-arg="g.capture|analyse"`)}
   ${row(`<span class="ico" style="background:var(--ink);color:#fff">${ic('share',18,2)}</span>`,'Get a review',`Voice-over and a demo from ${esc(S.coach.first)}`,CHEV,`data-act="perfAddGo" data-arg="g.capture|review"`)}</div>`)}});
ACT.perfAddGo=(a,arg)=>{a.back();setTimeout(()=>{if(arg==='practice')return ACT.perfSeg(a,'practice');const [id,mode]=arg.split('|');a.open(id,mode?{mode}:{})},120)};
ACT.perfRt=(a,id)=>{a.back();setTimeout(()=>ACT.prStartRt2(a,id),120)};

/* golfer: Your game, Practice and Swings now live in the tab; their sub-pages open on top without their own tabs */
(function(){
 const _open=App.prototype.open;
 App.prototype.open=function(id,p={},instant){
  if(this.role==='golfer'&&(!p.sid||p.sid==='sk')){const m={'g.swings':'swings',game:'rounds','pr.hub':'practice'}[id];
   const root=m&&!p.only&&(id!=='game'||!p.seg||p.seg==='over')&&(id!=='pr.hub'||!p.seg||p.seg==='today');
   if(root){S.perfSeg=m;const t=this.stack[0];if(t&&t.id==='g.perf'&&this.stack.length===1){t.f.seg=m;this.paint(t);return}return _open.call(this,'g.perf',{seg:m},instant)}
   if(m&&id!=='g.swings')p={...p,only:1}}
  return _open.call(this,id,p,instant)};
 const G=SCREENS.game,_g=G.render;G.render=function(a,p,f){let h=_g.apply(this,arguments);if(!p.only)return h;
  const i=h.indexOf('<div class="seg" style="margin-bottom:12px">');if(i>=0){const j=h.indexOf('</div>',i)+6;h=h.slice(0,i)+h.slice(j)}
  return h.replace(/<h1([^>]*)>Your game<\/h1>/,`<h1$1>${f.seg==='courses'?'Courses':'Rounds'}</h1>`).replace('>Your game<',`>${f.seg==='courses'?'Courses':'Rounds'}<`)};
 /* Home: one Performance card in place of the separate Your game and Practice cards */
 const gh=SCREENS['g.home'],_gh=gh.render;gh.render=function(a){let h=_gh.apply(this,arguments);if(!S.golfer.joined)return h;
  const cut=(s,startTok)=>{const i=s.indexOf(startTok);if(i<0)return [s,-1];const st=s.lastIndexOf('<button',i),e=s.indexOf('</button>',i)+9;return [s.slice(0,st)+s.slice(e),st]};
  let at;[h]=cut(h,'class="card pr-home"');[h,at]=cut(h,`data-go="game" data-p='{"sid":"sk"}'`);
  const pl=pfPlan(a);
  const card=`<button class="card pf-home" data-act="perfSeg" data-arg="over"><span class="pf-hh"><span class="t3">Performance</span>${CHEV}</span>${pl?`<span class="pf-hf"><span class="t3">Your focus</span><b>${esc(pl.F.title)}</b><span class="t2">${esc(pl.F.line)}</span></span><span class="pf-hp"><span class="pf-pd dk">${[0,1,2].map(i=>`<i class="${i<pl.n?'on':''}"></i>`).join('')}</span><span class="t2">This week: <b>${pl.n} of 3</b> done${pl.n<3?` · next: ${esc(pl.steps.find(x=>!x.done).t.toLowerCase())}`:''}</span></span>`:`<span class="pf-hf"><b>Rounds, practice and swings</b><span class="t2">Log a round to get your focus for the week.</span></span>`}</button>`;
  if(at>=0)h=h.slice(0,at)+card+h.slice(at);return h};
})();
