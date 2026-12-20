/* ================= PERFORMANCE TAB (golfer) =================
   One tab for everything about getting better: Strokes gained · Practice · Swings (Overview and Your focus removed 20 Dec 2026).
   Strokes gained opens on every number across all rounds, grouped by part of the game (tap one for its page), then your rounds, under pressure and clubs.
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
/* ---------- Strokes gained tab (v5, 20 Dec 2026) ----------
   Filters at the top (round type, dates, benchmark), then one card per part of the game (Scoring, Off the tee, Approach,
   Greenside, Putting) with strokes gained and the core numbers, then Rounds, Under pressure and Clubs.
   Every number on the tab, and on the pages it opens, follows the filters (see rFilt). */
const SGF_T=[['all','All rounds'],['comp','Tournaments and qualifiers'],['tour','Tournaments'],['qual','Qualifiers'],['casual','Casual'],['prac','Practice']];
const SGF_D=[['all','All time'],['10','Last 10 rounds'],['20','Last 20 rounds'],['3m','Last 3 months'],['12m','Last 12 months'],['yr','This year']];
const sgF=()=>S.sgF||(S.sgF={t:'all',d:'all'});
function sgfApply(R){const F=sgF();let X=R;
 if(F.t!=='all')X=X.filter(r=>{const t=r.ctx&&r.ctx.type||'casual';return F.t==='comp'?(t==='tour'||t==='qual'):t===F.t});
 if(F.d==='10'||F.d==='20')X=X.slice(-(+F.d));
 else if(F.d!=='all'){const from=F.d==='yr'?new Date(NOW.getFullYear(),0,1):new Date(NOW.getTime()-(F.d==='3m'?91:365)*864e5);X=X.filter(r=>pdate(r.d)>=from)}
 return X}
const sgfLabel=(L,v)=>L.find(x=>x[0]===v)[1];
function sgfBar(a){const F=sgF(),bk=rbase(a,'sk'),chip=(t,on)=>`<button class="pf-fchip ${on?'on':''}" ${goA('sgf',{sid:'sk'})}>${t}${ic('chev',12,2.6)}</button>`;
 return `<div class="pf-fbar">${chip(F.t==='all'?'All rounds':sgfLabel(SGF_T,F.t).replace('Tournaments and qualifiers','Competitive'),F.t!=='all')}${chip(sgfLabel(SGF_D,F.d),F.d!=='all')}${chip('vs '+BASE[bk].n.replace(' handicap','').replace('Tour pro','tour pro'),false)}</div>`}
def('sgf',{lvl:'sheet',short:true,code:'NG50f',name:'Filters',note:'L2. Strokes gained filters: round type, dates and who you are compared with. Everything on the Strokes gained tab and the pages it opens follows them.',
 render(a,p){const F=sgF(),sid=p.sid||'sk',pills=(k,L)=>`<div class="pills pf-fp">${L.map(([v,l])=>`<button class="pill sm ${F[k]===v?'on':''}" data-act="sgF" data-arg="${k}:${v}">${l}</button>`).join('')}</div>`;
  return SHEET('Filters',`<div class="lbl" style="margin-top:0">Round type</div>${pills('t',SGF_T)}<div class="lbl">Dates</div>${pills('d',SGF_D)}<div class="lbl">Compare with</div>${baseSeg(a,sid)}<p class="t3" style="margin:10px 4px 0">${sgfApply(rds(sid)).length} of ${rds(sid).length} rounds match.</p>`,`<div style="display:flex;gap:10px"><button class="btn w ghost" data-act="sgF" data-arg="reset">Reset</button><button class="btn w" data-back>Done</button></div>`)}});
ACT.sgF=(a,arg)=>{if(arg==='reset')S.sgF={t:'all',d:'all'};else{const [k,v]=arg.split(':');S.sgF={...sgF(),[k]:v}}a.refresh()};

/* hole-level helpers: every round has scores, so these work for score-only rounds too */
const toPar=hs=>hs.length?hs.reduce((t,h)=>t+h.s-h.p,0)/hs.length:0;
const pm2=v=>(v>=0?'+':'−')+Math.abs(v).toFixed(2);
function pfCard(title,sg,bk,cells,more,go,extra=''){
 return `<div class="card pf-acard"><div class="pf-ach"><span class="t1">${title}</span>${sg==null?'':`<span class="pf-sgv"><b class="${sg>=.05?'sgp':sg<=-.05?'sgn':''}">${sg1(sg)}</b><small>strokes a round vs ${BASE[bk].n.toLowerCase().replace(' handicap','')}</small></span>`}</div>
 <div class="pf-cells">${cells.map(([v,l])=>`<div><b>${v}</b><span>${l}</span></div>`).join('')}</div>${extra}<button class="pf-more" ${go}>${more}${CHEV}</button></div>`}

function pfRounds(a,f){const sid='sk',all=rds(sid),R=rFilt(all),bk=rbase(a,sid),D=inData(sid,bk),n=R.length;
 const resume=S.se?`<button class="card" style="display:flex;gap:12px;align-items:center;margin-bottom:12px;box-shadow:inset 0 0 0 2px var(--orange)" data-go="g.se"><span class="ico o">${ic('flag',20,2)}</span><span class="grow" style="text-align:left"><span class="t1" style="display:block">Finish your round</span><span class="t2" style="display:block">${esc(S.se.c.n)}, hole ${S.se.h+1}</span></span>${CHEV}</button>`:'';
 if(!all.length)return resume+`<div class="card" style="text-align:center;padding:26px 20px"><span class="ico g" style="margin:0 auto 12px;width:56px;height:56px;border-radius:18px">${ic('flag',24,2)}</span><div class="disp" style="font-size:28px">Log a round to see where you gain and lose shots</div><button class="btn w" style="margin-top:16px" data-go="g.addRound">${ic('plus',18,2.2)}Add a round</button></div>`;
 if(!n)return resume+sgfBar(a)+`<div class="card" style="text-align:center;padding:24px 20px"><div class="t1">No rounds match these filters</div><button class="btn w ghost" style="margin-top:14px" data-act="sgF" data-arg="reset">Show all rounds</button></div>`;
 const H=R.flatMap(r=>r.holes),st=R.map(rstat),sum=k=>st.reduce((t,x)=>t+x[k],0),pc=(x,y)=>y?Math.round(x/y*100)+'%':'–',pr=fn=>(H.filter(fn).length/n).toFixed(1);
 const g=sgAvg(sid,bk),sh=D.n?D.shots:[],sc=st.map(x=>x.score),avg=inMean(sc),ap=inMean(st.map(x=>x.score-x.par));
 const tee=sh.filter(s=>s.cat==='ott'),dd=tee.filter(s=>s.next&&!s.pen&&s.next.lie!=='G').map(s=>s.d-s.next.d),app=sh.filter(s=>s.cat==='app'),on=app.filter(s=>s.next&&s.next.lie==='G');
 const grp={};sh.forEach(s=>{const q=s.ri+'-'+s.hole;(grp[q]=grp[q]||[]).push(s)});const ud=[];Object.values(grp).forEach(ss=>{const j=ss.findIndex(s=>s.cat==='arg');if(j>=0)ud.push({lie:ss[j].lie,ok:ss.length-j<=2})});const sand=ud.filter(u=>u.lie==='S');
 const p36=sh.filter(s=>s.lie==='G'&&s.d>3&&s.d<=6),tot=g?g.ott+g.app+g.arg+g.putt:null;
 const cards=[
  pfCard('Scoring',tot,bk,[[avg.toFixed(1),'scoring average'],[(ap>=0?'+':'−')+Math.abs(ap).toFixed(1),'to par a round'],[Math.min(...sc),'best round'],[pr(h=>h.s<h.p),'birdies a round'],[pr(h=>h.s===h.p+1),'bogeys a round'],[pr(h=>h.s>=h.p+2),'doubles+ a round']],'Scoring stats',goA('g.scoring',{sid})),
  pfCard('Off the tee',g&&g.ott,bk,[[dd.length?Math.round(inMean(dd))+' yd':'–','average drive'],[pc(sum('fwH'),sum('fwN')),'fairways'],[D.n?(tee.filter(s=>s.pen).length/D.n).toFixed(1):'–','penalties a round']],'Tee shot stats',goA('sg',{id:'ott',sid})),
  pfCard('Approach',g&&g.app,bk,[[pc(sum('gir'),H.length),'greens hit'],[(sum('gir')/n).toFixed(1),'greens a round'],[on.length?Math.round(inMean(on.map(s=>s.next.d)))+' ft':'–','proximity']],'Approach stats',goA('sg',{id:'app',sid})),
  pfCard('Greenside',g&&g.arg,bk,[[pc(sum('saved'),sum('miss')),'scrambling'],[pc(ud.filter(u=>u.ok).length,ud.length),'up and down'],[pc(sand.filter(u=>u.ok).length,sand.length),'sand saves']],'Greenside stats',goA('sg',{id:'arg',sid})),
  pfCard('Putting',g&&g.putt,bk,[[(sum('putts')/n).toFixed(1),'putts a round'],[pr(h=>h.pt>=3),'three-putts a round'],[pc(p36.filter(s=>!s.next).length,p36.length),'holed 4–6 ft']],'Putting stats',goA('sg',{id:'putt',sid}))];
 return `${resume}${sgfBar(a)}${cards.join('')}${pfRoundsCard(a,R,sid)}${pfPressCard(a,R,D,sid)}${pfClubsCard(a,D,bk,sid)}`}

/* Rounds: scoring average by month (scales to years of golf), best, and the trend. No recent-rounds list: one button to all of them. */
function pfRoundsCard(a,R,sid){const st=R.map(rstat),avg=inMean(st.map(x=>x.score)),M={};R.forEach(r=>{const k=r.d.slice(0,7);(M[k]=M[k]||[]).push(rstat(r).score)});
 const ms=Object.keys(M).sort().slice(-12),vals=ms.map(k=>inMean(M[k])),lo=Math.min(...vals)-1.5,hi=Math.max(...vals)+.5,W=300,Hh=128,bw=Math.min(34,(W-20)/ms.length-8),x=i=>10+(i+.5)*(W-20)/ms.length,y=v=>16+(1-(v-lo)/(hi-lo))*(Hh-52);
 const half=Math.floor(R.length/2),last5=R.slice(-5),prev5=R.slice(-10,-5),d5=prev5.length?inMean(last5.map(r=>rstat(r).score))-inMean(prev5.map(r=>rstat(r).score)):null;
 const chart=`<svg class="pf-mbars" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Scoring average by month">${ms.map((k,i)=>`<rect x="${x(i)-bw/2}" y="${y(vals[i])}" width="${bw}" height="${Hh-36-y(vals[i])}" rx="6" class="${i===ms.length-1?'cur':''}"/><text class="v" x="${x(i)}" y="${y(vals[i])-5}">${vals[i].toFixed(1)}</text><text class="m" x="${x(i)}" y="${Hh-20}">${MON[+k.slice(5)-1]}</text><text class="c" x="${x(i)}" y="${Hh-6}">${M[k].length} rd${M[k].length>1?'s':''}</text>`).join('')}</svg>`;
 return `<div class="card pf-acard"><div class="pf-ach"><span class="t1">Rounds</span><span class="t3">${R.length} round${R.length>1?'s':''}</span></div>
 <div class="pf-cells"><div><b>${avg.toFixed(1)}</b><span>scoring average</span></div><div><b>${Math.min(...st.map(x=>x.score))}</b><span>best round</span></div><div><b class="${d5==null?'':d5<=-.05?'sgp':d5>=.05?'sgn':''}">${d5==null?'–':(d5>0?'+':d5<0?'−':'')+Math.abs(d5).toFixed(1)}</b><span>last 5 vs the 5 before</span></div></div>
 <div class="pf-sub">Scoring average by month</div>${chart}
 <button class="pf-more" ${goA('game',{sid,seg:'rounds'})}>All ${R.length} rounds${CHEV}</button></div>`}

/* Under pressure: from the holes of every round, so it never waits on practice rounds to fill up */
function pressStats(R,D){const RH=R.map(r=>r.holes),H=RH.flat(),av=toPar(H),hs=i=>RH.map(h=>h[i]).filter(Boolean),fin=R.filter(r=>r.ctx&&r.ctx.rd&&r.ctx.of>1&&r.ctx.rd===r.ctx.of),early=R.filter(r=>r.ctx&&r.ctx.rd&&r.ctx.of>1&&r.ctx.rd<r.ctx.of);
 let bb=[0,0],hang=[0,0],runs=0,dbl=[0,0];RH.forEach(h=>{for(let i=1;i<h.length;i++){const a=h[i-1].s-h[i-1].p,b=h[i].s-h[i].p;if(a>=1){bb[1]++;if(b<=0)bb[0]++;dbl[1]++;if(b>=1)dbl[0]++}if(a<=-1){hang[1]++;if(b>=1)hang[0]++}}let k=0;h.forEach(x=>{if(x.s>x.p){k++;if(k===2)runs++}else k=0})});
 const good=RH.filter(h=>h.length===18&&h.slice(0,9).reduce((t,x)=>t+x.s-x.p,0)<=0),back=hs=>toPar(hs.flatMap(h=>h.slice(9)));
 const sh=D&&D.n?D.shots:[],pt=sh.filter(s=>s.lie==='G'&&s.d>3&&s.d<=6),pc=ss=>ss.length?ss.filter(s=>!s.next).length/ss.length:null,firstT=sh.filter(s=>s.hole===0&&s.cat==='ott'),allT=sh.filter(s=>s.cat==='ott'),fw=ss=>ss.length?ss.filter(s=>s.next&&s.next.lie==='F'&&!s.pen).length/ss.length:null;
 return {n:R.length,av,first:toPar(hs(0)),open:toPar([0,1,2].flatMap(hs)),close:toPar([15,16,17].flatMap(hs)),mid:toPar([3,4,5,6,7,8,9,10,11,12,13,14].flatMap(hs)),
  bb:bb[1]?bb[0]/bb[1]:null,bbN:bb[1],hang:hang[1]?hang[0]/hang[1]:null,hangN:hang[1],runs:runs/R.length,dbl:dbl[1]?dbl[0]/dbl[1]:null,
  good:good.length,goodBack:good.length?back(good):null,allBack:back(RH.filter(h=>h.length===18)),
  fin:fin.length?inMean(fin.map(r=>rstat(r).score)):null,finN:fin.length,early:early.length?inMean(early.map(r=>rstat(r).score)):null,
  sp:pc(pt),spN:pt.length,spClose:pc(pt.filter(s=>s.hole>=15)),spCloseN:pt.filter(s=>s.hole>=15).length,ft:fw(firstT),ftN:firstT.length,fwAll:fw(allT)}}
function pfPressCard(a,R,D,sid){const P=pressStats(R,D),cmp=(v,base)=>`<em class="${v-base<=-.03?'sgp':v-base>=.03?'sgn':''}">${pm2(v)}</em>`;
 return `<div class="card pf-acard"><div class="pf-ach"><span class="t1">Under pressure</span><span class="t3">to par a hole</span></div>
 <div class="pf-cells c2"><div><b>${cmp(P.first,P.av)}</b><span>first hole</span></div><div><b>${cmp(P.close,P.av)}</b><span>closing three holes</span></div><div><b>${P.bb==null?'–':Math.round(P.bb*100)+'%'}</b><span>par or better after a bogey</span></div><div><b>${P.runs.toFixed(1)}</b><span>bogey runs a round (2+ in a row)</span></div></div>
 <button class="pf-more" ${goA('pressure',{sid})}>Pressure stats${CHEV}</button></div>`}

/* Clubs: the best and costliest club, from rounds logged with clubs */
function pfClubsCard(a,D,bk,sid){const sh=D.n?D.shots.filter(s=>s.club&&s.lie!=='G'):[];if(!sh.length)return `<div class="card pf-acard"><div class="pf-ach"><span class="t1">Clubs</span></div><p class="t2" style="margin:0">Turn on “Add clubs and putt misses” when you log a round to see every club.</p></div>`;
 const G={};sh.forEach(s=>{(G[s.club]=G[s.club]||[]).push(s)});const L=Object.entries(G).filter(([c,ss])=>ss.length>=8).map(([c,ss])=>[c,inMean(ss.map(s=>s.sg)),ss.length]).sort((x,y)=>y[1]-x[1]),best=L[0],worst=L[L.length-1],dr=G['Driver'];
 return pfCard('Clubs',null,bk,[[Object.keys(G).length,'clubs logged'],[best?`<span class="sgp">${best[0]}</span>`:'–',best?`best · ${sx2(best[1])} a shot`:'best'],[worst?`<span class="sgn">${worst[0]}</span>`:'–',worst?`costliest · ${sx2(worst[1])} a shot`:'costliest']],'Club stats',goA('clubs',{sid}))}

/* Scoring stats: the in-depth page behind the Scoring card */
def('g.scoring',{code:'NG50s',name:'Scoring',note:'L1. Scoring in depth across the filtered rounds: par 3/4/5, front and back nine, how each hole ends, bogey avoidance, consistency, event rounds.',
 render(a,p){const sid=p.sid||'sk',R=rFilt(rds(sid));if(!R.length)return SB()+H1('Scoring')+`<div class="empty" style="margin-top:120px">No rounds match these filters</div>`;
  const H=R.flatMap(r=>r.holes),n=R.length,st=R.map(rstat),sc=st.map(x=>x.score),avg=inMean(sc),sd=Math.sqrt(inMean(sc.map(v=>(v-avg)**2))),par=q=>{const h=H.filter(x=>x.p===q);return h.length?[(h.reduce((t,x)=>t+x.s,0)/h.length).toFixed(2),pm2(toPar(h)),h.length]:null};
  const nine=k=>{const r18=R.filter(r=>r.holes.length===18);return r18.length?inMean(r18.map(r=>r.holes.slice(k*9,k*9+9).reduce((t,h)=>t+h.s,0))).toFixed(1):'–'};
  const dist=[['Eagles or better',h=>h.s<=h.p-2],['Birdies',h=>h.s===h.p-1],['Pars',h=>h.s===h.p],['Bogeys',h=>h.s===h.p+1],['Doubles or worse',h=>h.s>=h.p+2]].map(([l,fn])=>{const c=H.filter(fn).length;return [l,(c/n).toFixed(1),Math.round(c/H.length*100)]});
  const ev=R.filter(r=>r.ctx&&r.ctx.rd),byRd=[1,2,3,4].map(k=>{const rr=ev.filter(r=>r.ctx.rd===k);return rr.length?[`Round ${k}`,inMean(rr.map(r=>rstat(r).score)).toFixed(1),rr.length]:null}).filter(Boolean);
  const T=(head,rows,cls='c3')=>`<div class="card" style="padding:4px 16px"><div class="in-tbl ${cls} pf-wt">${head.map(h=>`<b>${h}</b>`).join('')}${rows.map(r=>r.map(c=>`<span>${c}</span>`).join('')).join('')}</div></div>`;
  const S2=(t)=>`<div class="sec"><h2 class="disp" style="margin:0;font-size:21px">${t}</h2></div>`;
  return SB()+H1('Scoring')+SCROLL(`<div class="pad">${sgfBar(a)}
  <div class="card pf-acard" style="margin-top:0"><div class="pf-cells"><div><b>${avg.toFixed(1)}</b><span>scoring average</span></div><div><b>${Math.min(...sc)}</b><span>best · worst ${Math.max(...sc)}</span></div><div><b>±${sd.toFixed(1)}</b><span>round to round</span></div><div><b>${Math.round(H.filter(h=>h.s<=h.p).length/H.length*100)}%</b><span>holes at par or better</span></div><div><b>${Math.round(H.filter(h=>h.s>h.p).length/H.length*100)}%</b><span>bogey or worse</span></div><div><b>${st.filter(x=>x.score<x.par).length} of ${n}</b><span>rounds under par</span></div></div></div>
  ${S2('By par')}${T(['Par','Average','To par'],[3,4,5].map(q=>{const v=par(q);return v?[`Par ${q}s <small class="t3">${v[2]}</small>`,v[0],v[1]]:null}).filter(Boolean))}
  ${S2('How holes end')}${T(['Score','A round','Of holes'],dist.map(([l,a2,p2])=>[l,a2,p2+'%']))}
  ${S2('Front and back')}${T(['Nine','Average'],[['Front nine',nine(0)],['Back nine',nine(1)]],'c2')}
  ${byRd.length?S2('Event rounds')+T(['Round','Average','Rounds'],byRd.map(r=>[r[0],r[1],r[2]])):''}
  <button class="btn w ghost" style="margin-top:18px" ${goA('game',{sid,seg:'rounds'})}>All ${n} rounds</button></div>`,102,'pb-tab')}});

/* Practice: up next, the three places to go, then the focus drills */
function pfPractice(a){const sid='sk',P=prS(sid),el=pfBody('pr.hub',{sid},{seg:'today',cat:'all',q:''},['.pr-tabs'],a);if(!el)return '';
 const nav=`<div class="pf-tiles">${[['search','Drills',`${DRILLS.length}${P.fav.length?' · '+P.fav.length+' saved':''}`,'drills'],['repeat','Routines',`${P.routines.length}`,'routines'],['line','Progress','vs the course','progress']].map(([i,t,s,seg])=>`<button ${goA('pr.hub',{sid,seg})}><span class="ico">${ic(i,18,2)}</span><b>${t}</b><span>${s}</span></button>`).join('')}</div>`;
 const upEl=el.querySelector('.pr-up');if(upEl)upEl.insertAdjacentHTML('afterend',nav);else el.insertAdjacentHTML('afterbegin',nav);
  return el.innerHTML}
function pfSwings(a){const el=pfBody('g.swings',{},{},['.h0'],a);if(!el)return '';
 return el.innerHTML}

def('g.perf',{lvl:'tab',code:'NG50',name:'Performance',note:'L0 tab root. Strokes gained (filters; Scoring, Off the tee, Approach, Greenside and Putting cards; Rounds; Under pressure; Clubs), Practice (today, drills, routines, progress), Swings (video). + adds a round, a practice session or a swing from anywhere in the tab.',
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
