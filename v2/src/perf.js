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
const pfWeek=P=>{const m=new Date(NOW);m.setDate(NOW.getDate()-((NOW.getDay()+6)%7));m.setHours(0,0,0,0);return P.sessions.filter(s=>pdate(s.date)>=m).length};
/* take the body of a module page: everything inside its scrolling .pad, minus the parts the tab already provides */
function pfBody(id,p,f,strip,a){pfTpl.innerHTML=SCREENS[id].render(a,p,f);const el=pfTpl.querySelector('.scroll-y .pad')||pfTpl.querySelector('.scroll-y');if(!el)return '';
 (strip||[]).forEach(sel=>el.querySelectorAll(sel).forEach(x=>x.remove()));return el}
function pfOverview(a){const sid='sk',P=prS(sid),R=rds(sid),rx=prRx(sid,a);let h='';
 if(rx){  h+=`<div class="pf-focus"><span class="ey">Your focus</span><b class="disp">${esc(rx.l)}</b><span class="m">Costs you ${(-rx.v).toFixed(1)} shots a round${rx.band&&rx.band[1]<0?`, most of it ${esc(rx.band[0].replace(/^From/,'from').replace(/^Putts/,'on putts'))}`:''}.</span>
   <div class="pf-acts"><button ${goA('pr.drill',{id:rx.list[0].id,sid})}>${ic('target',18,2)}<span>Practise</span></button><button ${goA('g.capture',{mode:'review'})}>${ic('video',18,2)}<span>Film it</span></button><button data-act="sgAsk" data-arg="${rx.k}">${ic('msg',18,2)}<span>Ask ${esc(S.coach.first)}</span></button></div></div>`}
 else h+=`<div class="pf-focus"><span class="ey">Your focus</span><b class="disp">Log a round</b><span class="m">Strokes gained shows where you lose shots, and what to practise.</span><div class="pf-acts one"><button data-go="g.addRound">${ic('plus',18,2.2)}<span>Add a round</span></button></div></div>`;
 /* one line per module */
 const last=R[R.length-1],avg=R.length?inMean(R.slice(-10).map(r=>rstat(r).score)):null;
 const wk=pfWeek(P),up=prUpNext(sid,a);
 const nv=S.reviews.filter(r=>r.sid==='sk'&&r.status==='replied'&&!r.watched).length+S.videos.filter(v=>v.to.includes('sk')&&v.fresh).length,inrev=S.reviews.filter(r=>r.sid==='sk'&&r.status!=='replied'&&r.status!=='declined').length;
 const mod=(seg,icn,cls,t,s1,s2,badge)=>`<button class="row pf-mod" data-act="perfSeg" data-arg="${seg}"><span class="ico ${cls}">${ic(icn,19,2)}</span><span class="grow"><span class="t1" style="display:block">${t}</span><span class="t2" style="display:block">${s1}</span>${s2?`<span class="t3" style="display:block">${s2}</span>`:''}</span>${badge||CHEV}</button>`;
 h+=`<div class="card tight" style="margin-top:12px">
  ${mod('rounds','flag','g','Rounds',last?`Last: ${rstat(last).score} at ${esc(last.course)} · ${dShort(last.d)}`:'No rounds yet',avg?`Scoring average ${avg.toFixed(1)} · last ${Math.min(R.length,10)}`:'')}
  ${mod('practice','target','o','Practice',`This week: ${wk} session${wk===1?'':'s'}`,up?`Up next: ${esc(up.t)}`:'')}
  ${mod('swings','video','','Swings',nv?`${nv} new from ${esc(S.coach.first)}`:inrev?`${inrev} with ${esc(S.coach.first)} for review`:`${S.swings.length} swing${S.swings.length===1?'':'s'} saved`,'',nv?chip('New','solid'):'')}</div>`;
 /* is it working? practice against the course, and lessons against the course */
 const keys=Object.keys(LINK).filter(k=>P.sessions.some(s=>drill(s.d).link===k)),V=keys.map(k=>linkView(sid,k)).sort((x,y)=>y.gap-x.gap);
 if(V.length||R.length){h+=`<div class="sec"><h2 class="disp">Is it working?</h2></div>${V.length?prProgressCard(V[0],sid):''}<div class="card tight">${V.length>1?row(`<span class="ico o">${ic('target',18,2)}</span>`,'Practice vs course',`${V.length} skills · ${V.filter(v=>v.st&&v.st[1]==='gap').length} better in practice`,CHEV,goA('pr.hub',{sid,seg:'progress'})):''}${row(`<span class="ico g">${ic('line',18,2)}</span>`,'Lesson impact','What each lesson changed on the course',CHEV,goA('impact',{sid}))}</div>`}
 return h}
function pfRounds(a){const sid='sk',R=rds(sid),el=pfBody('game',{sid},{seg:'over'},['.seg'],a);let h=el?el.innerHTML:'';
 if(R.length)h+=`<div class="sec"><h2 class="disp">Recent rounds</h2><button class="in-link" ${goA('game',{sid,seg:'rounds'})}>All ${R.length}</button></div><div class="card tight">${R.slice(-3).reverse().map(r=>roundRow(r,sid)).join('')}${row(`<span class="ico">${ic('pin',18,2)}</span>`,'Courses','How you play each course, and a plan for it',CHEV,goA('game',{sid,seg:'courses'}))}</div>`;
 return h}
function pfPractice(a){const sid='sk',P=prS(sid),el=pfBody('pr.hub',{sid},{seg:'today',cat:'all',q:''},['.pr-tabs'],a);if(!el)return '';
 const nav=`<div class="card tight pf-nav">${row(`<span class="ico">${ic('search',18,2)}</span>`,'Drills',`${DRILLS.length} drills${P.fav.length?' · '+P.fav.length+' saved':''}`,CHEV,goA('pr.hub',{sid,seg:'drills'}))}${row(`<span class="ico o">${ic('repeat',18,2)}</span>`,'Routines',`${P.routines.length} routine${P.routines.length===1?'':'s'}`,CHEV,goA('pr.hub',{sid,seg:'routines'}))}${row(`<span class="ico g">${ic('line',18,2)}</span>`,'Practice vs course','How your practice shows up in your rounds',CHEV,goA('pr.hub',{sid,seg:'progress'}))}</div>`;
 const upEl=el.querySelector('.pr-up');if(upEl)upEl.insertAdjacentHTML('afterend',nav);else el.firstElementChild?el.firstElementChild.insertAdjacentHTML('afterbegin',nav):el.insertAdjacentHTML('afterbegin',nav);
 return el.innerHTML}
function pfSwings(a){const el=pfBody('g.swings',{},{},['.h0'],a);return el?el.innerHTML:''}

def('g.perf',{lvl:'tab',code:'NG50',name:'Performance',note:'L0 tab root, in place of Swings. Overview (the focus from strokes gained with Practise · Film it · Ask the coach, one line per module, is it working?), Rounds (strokes gained), Practice (drills and routines), Swings (video). + adds a round, a practice session or a swing from anywhere in the tab.',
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
  const rx=prRx('sk',a),P=prS('sk'),R=rds('sk'),last=R[R.length-1];
  const card=`<button class="card pf-home" data-act="perfSeg" data-arg="over"><span class="pf-hh"><span class="t3">Performance</span>${CHEV}</span><span class="pf-hf">${rx?`<span class="t3">Your focus</span><b>${esc(rx.l)}</b>`:`<b>Rounds, practice and swings</b>`}</span><span class="pf-hs">${last?`<span><small>Last round</small><b>${rstat(last).score}</b></span>`:''}<span><small>Practice this week</small><b>${pfWeek(P)}</b></span><span><small>Swings</small><b>${S.swings.length}</b></span></span></button>`;
  if(at>=0)h=h.slice(0,at)+card+h.slice(at);return h};
})();
