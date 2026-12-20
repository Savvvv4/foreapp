/* ================= PERFORMANCE TAB (golfer) =================
   One tab for everything about getting better: Strokes gained · Practice · Swings (Overview and Your focus removed 20 Dec 2026).
   Strokes gained opens on your game, each area opening in place, then your rounds, under pressure and clubs.
   The benchmark is a setting (avatar › My golf), not a control on every page. Everything is at most two taps from the tab.
   Rounds, Practice and Swings reuse the module pages, so a change there shows here too. Anything that used to open
   Your game, Practice or Swings for the golfer now lands on the matching section of this tab; their sub-pages
   (all rounds, courses, drills, routines, practice vs course) still open on top as L1. */
IC.perf='<path d="M3 20h18"/><path d="M6 16v-4M11 16V8M16 16v-6M21 4l-5 4-5-3-5 4"/>';
const PERF_SEGS=[['rounds','Strokes gained'],['practice','Practice'],['swings','Swings']];
const pfTpl=document.createElement('div');
/* take the body of a module page: everything inside its scrolling .pad, minus the parts the tab already provides */
function pfBody(id,p,f,strip,a){pfTpl.innerHTML=SCREENS[id].render(a,p,f);const el=pfTpl.querySelector('.scroll-y .pad')||pfTpl.querySelector('.scroll-y');if(!el)return '';
 (strip||[]).forEach(sel=>el.querySelectorAll(sel).forEach(x=>x.remove()));return el}
/* each area, opened in place: what we found, a picture and three numbers */
const pfHcW=h=>{const l=hcL(h);return l==='Tour'?'a tour pro':/^\+/.test(l)?'a '+l:'a '+l+' handicap'};
function pfArea(D,k){const n=D.n,sh=D.shots,tot=ss=>ss.reduce((t,s)=>t+s.sg,0),pc=(a,b)=>b?Math.round(a/b*100):0;let tiles=[],vis='';
 if(k==='ott'){const dr=sh.filter(s=>s.cat==='ott'),dd=dr.filter(s=>s.next&&!s.pen&&s.next.lie!=='G').map(s=>s.d-s.next.d);vis=inTarget(tSide(dr,s=>s.next&&s.next.lie==='F','Fairway'));tiles=[[dd.length?Math.round(inMean(dd))+' yd':'–','average drive'],[pc(dr.filter(s=>s.next&&s.next.lie==='F'&&!s.pen).length,dr.length)+'%','fairways'],[(dr.filter(s=>s.pen).length/n).toFixed(1),'penalties a round']]}
 if(k==='app'){const sw=sh.filter(s=>s.cat==='app'),g=sw.filter(s=>s.next&&s.next.lie==='G');vis=`<div class="in-ladder sm">${BAND.app.map(([lo,hi,l])=>{const ss=sw.filter(s=>s.d>lo&&s.d<=hi);return ss.length?inMeter(l,ss.filter(s=>s.next&&s.next.lie==='G').length/ss.length*100,APP_TOUR[l]):''}).join('')}<p class="t3" style="margin:4px 0 0">Greens hit by distance. The line is tour.</p></div>`;tiles=[[pc(g.length,sw.length)+'%','greens hit'],[g.length?Math.round(inMean(g.map(s=>s.next.d)))+' ft':'–','proximity'],[sg1(tot(sw)/n),'a round']]}
 if(k==='arg'){const grp={};sh.forEach(s=>{const q=s.ri+'-'+s.hole;(grp[q]=grp[q]||[]).push(s)});const ud=[];Object.values(grp).forEach(ss=>{const j=ss.findIndex(s=>s.cat==='arg');if(j>=0)ud.push({lie:ss[j].lie,left:ss.length-j,leave:ss[j].next&&ss[j].next.lie==='G'?ss[j].next.d:null})});
  const by=L=>{const u=ud.filter(x=>x.lie===L);return u.length?pc(u.filter(x=>x.left<=2).length,u.length):null},lv=ud.filter(x=>x.leave!=null);
  vis=`<div class="in-ladder sm">${[['F','From the fairway',65],['R','From the rough',50],['S','From sand',50]].map(([L,l,t])=>by(L)==null?'':inMeter(l,by(L),t)).join('')}<p class="t3" style="margin:4px 0 0">Up and down. The line is tour.</p></div>`;tiles=[[pc(ud.filter(u=>u.left<=2).length,ud.length)+'%','up and down'],[lv.length?Math.round(inMean(lv.map(x=>x.leave)))+' ft':'–','left to putt'],[sg1(tot(sh.filter(s=>s.cat==='arg'))/n),'a round']]}
 if(k==='putt'){const pt=sh.filter(s=>s.lie==='G'),holes=D.R.flatMap(r=>r.holes).filter(h=>h.pt>0);vis=inPuttCurve(pt,true);tiles=[[(holes.reduce((t,h)=>t+h.pt,0)/n).toFixed(1),'putts a round'],[pc(holes.filter(h=>h.pt>=3).length,holes.length)+'%','three-putts'],[pc(pt.filter(s=>s.d>3&&s.d<=6&&!s.next).length,pt.filter(s=>s.d>3&&s.d<=6).length)+'%','holed 4–6 ft']]}
 return {tiles,vis}}
function pfGame(a,f,D){const sid='sk',bk=rbase(a,sid),ov=sxEquiv(D.shots,null),rows=CATS.map(([k,l])=>[k,l,inMean(D.per.map(p=>p.res.cats[k])),sxEquiv(D.shots,k)]),M=Math.max(.8,...rows.map(r=>Math.abs(r[2])));
 return `<div class="card pf-game"><div class="rcardh"><span class="t1">Strokes a round</span><span class="t3">vs ${BASE[bk].n.toLowerCase()}</span></div>
 ${rows.map(([k,l,v,h])=>{const op=f.open===k;let body='';if(op){const fd=areaFindData(D,k),A=pfArea(D,k);
   body=`<div class="pf-ao"><p class="pf-al">Plays like ${pfHcW(h)}${fd?`. <b>${fd[1]}</b>`:''}</p>${A.vis}<div class="in-rstats pf-at">${A.tiles.map(([v2,l2])=>`<div><b class="disp">${v2}</b><span>${l2}</span></div>`).join('')}</div><button class="pf-all" ${goA('sg',{id:k,sid})}>Everything on ${l.toLowerCase()}${CHEV}</button></div>`}
  return `<button class="in-gr pf-gr ${op?'op':''}" data-set="open=${op?'':k}" aria-expanded="${op}"><span class="t2">${l}</span><span class="tr"><i class="${v>=0?'p':'n'}" style="width:${(Math.abs(v)/M*50).toFixed(1)}%;${v>=0?'left:50%':'right:50%'}"></i><u></u></span><b class="${v>=0?'sgp':'sgn'}">${sg1(v)}</b><span class="pf-cv ${op?'up':''}">${ic('chev',14,2.4)}</span></button>${body}`}).join('')}
 <p class="t3" style="margin:10px 0 0">Overall you play like <b style="color:var(--ink)">${pfHcW(ov)}</b>. ${D.n} shot-by-shot rounds. Tap a part of the game to open it.</p></div>`}

/* Strokes gained: your game → your rounds → under pressure → clubs. Two taps to anything. */
function pfRounds(a,f){const sid='sk',R=rds(sid),bk=rbase(a,sid),D=inData(sid,bk);
 const H=(t,right='')=>`<div class="sec"><h2 class="disp" style="margin:0;font-size:21px">${t}</h2>${right}</div>`;
 const resume=S.se?`<button class="card" style="display:flex;gap:12px;align-items:center;margin-bottom:12px;box-shadow:inset 0 0 0 2px var(--orange)" data-go="g.se"><span class="ico o">${ic('flag',20,2)}</span><span class="grow" style="text-align:left"><span class="t1" style="display:block">Finish your round</span><span class="t2" style="display:block">${esc(S.se.c.n)}, hole ${S.se.h+1}</span></span>${CHEV}</button>`:'';
 if(!R.length)return resume+`<div class="card" style="text-align:center;padding:26px 20px"><span class="ico g" style="margin:0 auto 12px;width:56px;height:56px;border-radius:18px">${ic('flag',24,2)}</span><div class="disp" style="font-size:28px">Log a round to see where you gain and lose shots</div><button class="btn w" style="margin-top:16px" data-go="g.addRound">${ic('plus',18,2.2)}Add a round</button></div>`;
 const L6=R.slice(-6),hs=R.flatMap(r=>r.holes),pr=fn=>(hs.filter(fn).length/R.length).toFixed(1);
 const trend=`<div class="card" style="padding:12px">${lineChart(L6.map(r=>rstat(r).score),L6.map(r=>r.d),v=>String(v),'Score by round',{avg:inMean(R.slice(-10).map(r=>rstat(r).score))})}<div class="in-scl"><span><b>${pr(h=>h.s<h.p)}</b> birdies</span><span><b>${pr(h=>h.s===h.p)}</b> pars</span><span><b>${pr(h=>h.s===h.p+1)}</b> bogeys</span><span><b>${pr(h=>h.s>=h.p+2)}</b> doubles+</span><span class="t3">a round</span></div></div>`;
 const P=pressureData(sid,bk),cl=P&&P.close,gap=P&&P.gap;
 const tools=`<div class="card tight" style="margin-top:12px">${row(`<span class="ico o">${ic('clock',18,2)}</span>`,'Under pressure',gap?`${gap.c-gap.p>=0?'+':'−'}${Math.abs(gap.c-gap.p).toFixed(1)} a round in events against practice`:cl?`Closing holes ${sg1(cl.c)} a hole`:'Mark a round as a tournament to start',CHEV,goA('pressure',{sid}))}${D.per.some(x=>x.r.detail==='tour')?row(`<span class="ico">${ic('flag',18,2)}</span>`,'Clubs','Every club: strokes gained and dispersion',CHEV,goA('clubs',{sid})):''}</div>`;
 return `${resume}${D.n?pfGame(a,f,D).replace('class="card pf-game"','class="card pf-game" style="margin-top:0"'):''}
  ${H('Your rounds',`<button class="in-link" ${goA('game',{sid,seg:'rounds'})}>All ${R.length}</button>`)}${trend}
  <div class="card tight" style="margin-top:10px">${R.slice(-3).reverse().map(r=>roundRow(r,sid)).join('')}</div>
  ${tools}`}

/* Practice: up next, the three places to go, then the focus drills */
function pfPractice(a){const sid='sk',P=prS(sid),el=pfBody('pr.hub',{sid},{seg:'today',cat:'all',q:''},['.pr-tabs'],a);if(!el)return '';
 const nav=`<div class="pf-tiles">${[['search','Drills',`${DRILLS.length}${P.fav.length?' · '+P.fav.length+' saved':''}`,'drills'],['repeat','Routines',`${P.routines.length}`,'routines'],['line','Progress','vs the course','progress']].map(([i,t,s,seg])=>`<button ${goA('pr.hub',{sid,seg})}><span class="ico">${ic(i,18,2)}</span><b>${t}</b><span>${s}</span></button>`).join('')}</div>`;
 const upEl=el.querySelector('.pr-up');if(upEl)upEl.insertAdjacentHTML('afterend',nav);else el.insertAdjacentHTML('afterbegin',nav);
  return el.innerHTML}
function pfSwings(a){const el=pfBody('g.swings',{},{},['.h0'],a);if(!el)return '';
 return el.innerHTML}

def('g.perf',{lvl:'tab',code:'NG50',name:'Performance',note:'L0 tab root. Strokes gained (your game, each area opening in place; your rounds; under pressure; clubs), Practice (today, drills, routines, progress), Swings (video). + adds a round, a practice session or a swing from anywhere in the tab.',
 init:p=>({seg:[p.seg,S.perfSeg].find(x=>x&&x!=='over')||'rounds'}),
 render(a,p,f){S.perfSeg=f.seg;if(f.seg==='over')f.seg='rounds';const body=f.seg==='practice'?pfPractice(a):f.seg==='swings'?pfSwings(a):pfRounds(a,f);
  return SB()+SCROLL(H0('Performance','',`<button class="cbtn pf-add" data-go="g.perfAdd" aria-label="Add">${ic('plus',20,2.4)}</button>`)+`<div class="pad"><div class="seg pf-seg">${PERF_SEGS.map(([k,l])=>`<button class="${f.seg===k?'on':''}" data-act="perfSeg" data-arg="${k}">${l}</button>`).join('')}</div><div class="pf-body" style="margin-top:14px">${body}</div></div>`)+tabbar('golfer','Performance',gBadges())}});
ACT.perfSeg=(a,k)=>{if(k==='over')k='rounds';const L=a.stack[0];if(L&&L.id==='g.perf'&&a.stack.length===1){L.f.seg=k;S.perfSeg=k;a.paint(L);const sc=L.el.querySelector('.scroll-y');if(sc)sc.scrollTop=0}else a.open('g.perf',{seg:k})};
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
  const R=rds('sk'),last=R[R.length-1];let body=`<span class="pf-hf"><b>Rounds, practice and swings</b><span class="t2">Log a round to see your strokes gained.</span></span>`;
  if(last){const st=rstat(last),dd=st.score-st.par,bk=rbase(a,'sk'),g=isSbs(last)?sxRound(last,sxH(bk)):null,avg=inMean(R.slice(-10).map(r=>rstat(r).score));
   body=`<span class="pf-hf"><span class="t3">Latest round · ${fdate(last.d)}</span><b>${esc(last.course)} · ${st.score} <small>${dd===0?'E':(dd>0?'+':'−')+Math.abs(dd)}</small></b><span class="t2">${g?`${sg1(g.total)} vs ${BASE[bk].n.toLowerCase()} · `:''}scoring average ${avg.toFixed(1)}</span></span>`}
  const card=`<button class="card pf-home" data-act="perfSeg" data-arg="rounds"><span class="pf-hh"><span class="t3">Performance</span>${CHEV}</span>${body}</button>`;
  if(at>=0)h=h.slice(0,at)+card+h.slice(at);return h};
})();
