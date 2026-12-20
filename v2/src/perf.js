/* ================= PERFORMANCE TAB (golfer) =================
   One tab for everything about getting better: Rounds · Practice · Swings (Overview removed 20 Dec 2026).
   Rounds opens on the focus (one skill, a number to move, a target and the trend), then your game with each area
   opening in place, your rounds, and the closing-holes strip. Everything is at most two taps from the tab.
   Rounds, Practice and Swings reuse the module pages, so a change there shows here too. Anything that used to open
   Your game, Practice or Swings for the golfer now lands on the matching section of this tab; their sub-pages
   (all rounds, courses, drills, routines, practice vs course) still open on top as L1. */
IC.perf='<path d="M3 20h18"/><path d="M6 16v-4M11 16V8M16 16v-6M21 4l-5 4-5-3-5 4"/>';
const PERF_SEGS=[['rounds','Rounds'],['practice','Practice'],['swings','Swings']];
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
 const bc=rx.band&&rx.band[1]<0?-rx.band[1]:-rx.v,M=pfMetric(a,rx,b);
 return {...rx,area:rx.l,cost:-rx.v,bcost:bc,vs,title,M,line2:`Loses ${bc.toFixed(1)} a round${M?` · ${M.name} ${M.cur}%, tour ${M.tour}%`:''}`,line:`${rx.l} loses you ${(-rx.v).toFixed(1)} shots a round to ${vs}${b?`, and the most comes ${rx.k==='app'||rx.k==='putt'?'from here':'from '+b.toLowerCase()}`:''}.`,short:b?`${rx.l}, ${b.toLowerCase()}`:rx.l}}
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

/* the number the focus moves: greens hit from that distance, putts holed from that length, fairways, or up and down.
   Per round over the last six shot-by-shot rounds, a target halfway to tour, and whether it is moving. */
const pfBandOf=(k,b)=>b&&BAND[k]?BAND[k].find(x=>b.toLowerCase().includes(x[2].toLowerCase())):null;
function pfMetric(a,rx,b){const D=inData('sk',rbase(a,'sk'));if(!D.n)return null;const k=rx.k,bd=pfBandOf(k,b),inB=s=>!bd||s.d>bd[0]&&s.d<=bd[1];let name,tour,num,den;
 if(k==='app'){name='greens hit';den=s=>s.cat==='app'&&inB(s);num=s=>den(s)&&s.next&&s.next.lie==='G';tour=bd?APP_TOUR[bd[2]]||67:67}
 else if(k==='putt'){name='holed';den=s=>s.lie==='G'&&inB(s);num=s=>den(s)&&!s.next;tour=Math.round(inMean(D.shots.filter(den).map(s=>tourMake(s.d)))*100)||50}
 else if(k==='ott'){name='fairways';den=s=>s.cat==='ott';num=s=>den(s)&&!s.pen&&s.next&&s.next.lie==='F';tour=60}
 else{name='up and down';tour=60}
 const per=D.per.map((p,ri)=>{if(k==='arg'){const H=p.r.holes.map((_,i)=>p.res.shots.filter(s=>s.hole===i)).filter(ss=>ss.some(s=>s.cat==='arg'));return H.length?[H.filter(ss=>ss.length-ss.findIndex(s=>s.cat==='arg')<=2).length,H.length]:null}
  const sh=D.shots.filter(s=>s.ri===ri),d=sh.filter(den).length;return d?[sh.filter(num).length,d]:null});
 const all=per.filter(Boolean),cur=Math.round(all.reduce((t,x)=>t+x[0],0)/Math.max(1,all.reduce((t,x)=>t+x[1],0))*100);
 /* each point pools that round with the two before it, so a round with two shots from the band can't swing it from 0 to 100 */
 const off=D.per.length-Math.min(6,D.per.length),last=D.per.slice(off).map((p,i)=>{const w=per.slice(Math.max(0,off+i-2),off+i+1).filter(Boolean),dn=w.reduce((t,x)=>t+x[1],0);return dn?{v:w.reduce((t,x)=>t+x[0],0)/dn*100,d:p.r.d}:null}).filter(Boolean);
 const tgt=Math.min(tour,Math.max(cur+5,Math.round((cur+(tour-cur)/2)/5)*5)),h=Math.floor(last.length/2),m1=inMean(last.slice(0,h).map(x=>x.v)),m2=inMean(last.slice(h).map(x=>x.v)),r3=inMean(last.slice(-3).map(x=>x.v));
 const st=r3>=tgt?['Target reached','g']:m2-m1>=4?['Improving','g']:m2-m1<=-4?['Slipping','o']:['Flat','m'];
 return {name,tour,cur,tgt,last,st}}
/* each focus runs four weeks, or until the target is reached */
function pfFocusStart(F){const key=F.k+'|'+F.title;if(!S.focusOn||S.focusOn.key!==key){const first=!S.focusOn;S.focusOn={key,start:new Date(NOW.getTime()-(first?9:0)*864e5).toISOString().slice(0,10)}}
 const st=pdate(S.focusOn.start),d=Math.floor((NOW-st)/864e5);return {wk:Math.min(4,Math.floor(d/7)+1),until:new Date(st.getTime()+28*864e5).toISOString().slice(0,10)}}
function pfSpark(M){const L=M.last;if(L.length<2)return '';const W=300,H=86,vs=L.map(x=>x.v).concat(M.tgt),lo=Math.max(0,Math.min(...vs)-8),hi=Math.min(100,Math.max(...vs)+8),x=i=>16+i*(W-32)/(L.length-1),y=v=>12+(hi-v)/Math.max(1,hi-lo)*(H-36);
 return `<svg class="pf-spark" viewBox="0 0 ${W} ${H}" role="img" aria-label="${M.name} over the last ${L.length} rounds, from ${Math.round(L[0].v)}% to ${Math.round(L[L.length-1].v)}%, target ${M.tgt}%"><line class="tg" x1="6" x2="${W-6}" y1="${y(M.tgt)}" y2="${y(M.tgt)}"/><text class="tgl" x="${W-6}" y="${y(M.tgt)-5}">Target ${M.tgt}%</text>
 <polyline points="${L.map((p,i)=>x(i)+','+y(p.v)).join(' ')}"/>${L.map((p,i)=>`<circle cx="${x(i)}" cy="${y(p.v)}" r="${i===L.length-1?5.5:3.5}" class="${i===L.length-1?'end':''}"/>`).join('')}
 <text class="xl" x="${x(0)-6}" y="${H-4}">${dShort(L[0].d)} · ${Math.round(L[0].v)}%</text><text class="xl e" x="${x(L.length-1)+6}" y="${H-4}">${dShort(L[L.length-1].d)} · ${Math.round(L[L.length-1].v)}%</text></svg>`}
function pfFocusCard(a,f){const pl=pfPlan(a);
 if(!pl)return `<div class="pf-focus"><span class="ey">Your focus</span><b class="disp">Log a round</b><span class="m">Strokes gained finds where you lose shots. Then you get one thing to work on.</span><div class="pf-acts one"><button data-go="g.addRound">${ic('plus',18,2.2)}<span>Add a round</span></button></div></div>`;
 const {F,steps}=pl,M=F.M,w=pfFocusStart(F),dr=F.list[0],bd=pfBandOf(F.k,F.band&&F.band[0]);
 const R=rds('sk').filter(isSbs),D=inData('sk',rbase(a,'sk')),why=D.shots.filter(s=>s.cat===F.k&&(!bd||s.d>bd[0]&&s.d<=bd[1])).sort((x,y)=>x.sg-y.sg).slice(0,3);
 const chip=(st,t,go)=>st?`<span class="pf-chip done">${ic('check',13,3)}${t}</span>`:`<button class="pf-chip" ${go}>${t}</button>`;
 return `<div class="pf-focus v2"><div class="pf-ft"><span class="ey">Your focus · week ${w.wk} of 4</span>${M?`<span class="pf-st ${M.st[1]}">${M.st[0]}</span>`:''}</div>
  <button class="pf-fh" ${goA('sg',{id:F.k,sid:'sk'})}><b class="disp">${esc(F.title)}</b><span class="m">${esc(F.line2)}</span></button>
  ${M&&M.last.length>1?`<div class="pf-trend"><div class="pf-tl"><span>${M.name[0].toUpperCase()+M.name.slice(1)} · 3-round average</span><span>Target by ${dShort(w.until)}</span></div>${pfSpark(M)}</div>`:''}
  <button class="pf-go" ${goA('pr.drill',{id:dr.id,sid:'sk'})}>${ic('play',16,2.4)}<span>Practise: ${esc(dr.n)}${dr.min?` · ${dr.min} min`:''}</span></button>
  <div class="pf-chips">${chip(steps[0].done,`Practice ${Math.min(3,pl.prac)} of 3`,steps[0].go)}${chip(steps[2].done,'Round',steps[2].go)}${chip(steps[1].done,`Swing for ${esc(S.coach.first)}`,steps[1].go)}<button class="pf-chip why" data-set="why=${f.why?'false':'true'}" aria-expanded="${!!f.why}">Why this <span class="pf-cv ${f.why?'up':''}">${ic('chev',12,2.6)}</span></button></div>
  ${f.why?`<div class="pf-why"><p>${esc(F.area)} costs you ${F.cost.toFixed(1)} a round against ${F.vs}. ${F.bcost.toFixed(1)} of it comes ${bd?'from '+bd[2]:'from here'}, more than any other part. Your costliest shots there:</p>${why.map(s=>{const d=sxDesc(s,R[s.ri]);return `<button class="pf-wr" ${goA('round',{id:R[s.ri].id,sid:'sk'})}><span class="grow"><span class="t1">${d[0]}</span><span class="t2">${fdate(R[s.ri].d)}</span></span><b>${sx2(s.sg)}</b></button>`}).join('')}</div>`:''}</div>`}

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
 return `<div class="card pf-game"><div class="rcardh"><span class="t1">Strokes a round against</span></div><div class="in-bseg">${BK_ORDER.map(b=>`<button class="${bk===b?'on':''}" data-act="rBase" data-arg="${b}" aria-pressed="${bk===b}">${BASE[b].n.replace(' handicap','').replace('Tour pro','Tour')}</button>`).join('')}</div>
 ${rows.map(([k,l,v,h])=>{const op=f.open===k;let body='';if(op){const fd=areaFindData(D,k),A=pfArea(D,k);
   body=`<div class="pf-ao"><p class="pf-al">Plays like ${pfHcW(h)}${fd?`. <b>${fd[1]}</b>`:''}</p>${A.vis}<div class="in-rstats pf-at">${A.tiles.map(([v2,l2])=>`<div><b class="disp">${v2}</b><span>${l2}</span></div>`).join('')}</div><button class="pf-all" ${goA('sg',{id:k,sid})}>Everything on ${l.toLowerCase()}${CHEV}</button></div>`}
  return `<button class="in-gr pf-gr ${op?'op':''}" data-set="open=${op?'':k}" aria-expanded="${op}"><span class="t2">${l}</span><span class="tr"><i class="${v>=0?'p':'n'}" style="width:${(Math.abs(v)/M*50).toFixed(1)}%;${v>=0?'left:50%':'right:50%'}"></i><u></u></span><b class="${v>=0?'sgp':'sgn'}">${sg1(v)}</b><span class="pf-cv ${op?'up':''}">${ic('chev',14,2.4)}</span></button>${body}`}).join('')}
 <p class="t3" style="margin:10px 0 0">Overall you play like <b style="color:var(--ink)">${pfHcW(ov)}</b>. ${D.n} shot-by-shot rounds. Tap a part of the game to open it.</p></div>`}

/* Rounds: focus → your game → your rounds → under pressure. Two taps to anything. */
function pfRounds(a,f){const sid='sk',R=rds(sid),bk=rbase(a,sid),D=inData(sid,bk);
 const H=(t,right='')=>`<div class="sec"><h2 class="disp" style="margin:0;font-size:21px">${t}</h2>${right}</div>`;
 const resume=S.se?`<button class="card" style="display:flex;gap:12px;align-items:center;margin-bottom:12px;box-shadow:inset 0 0 0 2px var(--orange)" data-go="g.se"><span class="ico o">${ic('flag',20,2)}</span><span class="grow" style="text-align:left"><span class="t1" style="display:block">Finish your round</span><span class="t2" style="display:block">${esc(S.se.c.n)}, hole ${S.se.h+1}</span></span>${CHEV}</button>`:'';
 if(!R.length)return resume+pfFocusCard(a,f);
 const L6=R.slice(-6),hs=R.flatMap(r=>r.holes),pr=fn=>(hs.filter(fn).length/R.length).toFixed(1);
 const trend=`<div class="card" style="padding:12px">${lineChart(L6.map(r=>rstat(r).score),L6.map(r=>r.d),v=>String(v),'Score by round',{avg:inMean(R.slice(-10).map(r=>rstat(r).score))})}<div class="in-scl"><span><b>${pr(h=>h.s<h.p)}</b> birdies</span><span><b>${pr(h=>h.s===h.p)}</b> pars</span><span><b>${pr(h=>h.s===h.p+1)}</b> bogeys</span><span><b>${pr(h=>h.s>=h.p+2)}</b> doubles+</span><span class="t3">a round</span></div></div>`;
 const crs=[...new Set(D.R.map(r=>r.course))].map(n=>[n,crsData(D,n)]).filter(x=>x[1]);
 const P=pressureData(sid,bk),ph=P&&P.cp.length?pressHoles(P.cp):null,cl=P&&P.close;
 const press=ph?`<button class="card pf-press" ${goA('pressure',{sid})}><span class="rcardh"><span class="t1">Events, hole by hole</span>${CHEV}</span>${inHoleStrip([['',ph]])}<span class="t2" style="display:block;margin-top:8px">${cl?`Closing three holes: ${sg1(cl.c)} a hole, against ${sg1(cl.e)} on 1–15.`:'How your game holds up in events.'}</span></button>`:'';
 const clubs=D.per.some(x=>x.r.detail==='tour')?`<div class="card tight" style="margin-top:12px">${row(`<span class="ico o">${ic('flag',18,2)}</span>`,'Clubs','Every club: strokes gained and dispersion',CHEV,goA('clubs',{sid}))}</div>`:'';
 return `${resume}${pfFocusCard(a,f)}
  ${D.n?H('Your game')+pfGame(a,f,D):''}
  ${H('Your rounds',`<button class="in-link" ${goA('game',{sid,seg:'rounds'})}>All ${R.length}</button>`)}${trend}
  <div class="card tight" style="margin-top:10px">${R.slice(-3).reverse().map(r=>roundRow(r,sid)).join('')}</div>
  ${crs.length?`<div class="pf-crs">${crs.map(([n,cd])=>`<button ${goA('course',{sid,c:n})}><b>${esc(n)}</b><span>${cd.per.length} round${cd.per.length>1?'s':''} · avg ${cd.avg.toFixed(1)}</span></button>`).join('')}</div>`:''}
  ${press?H('Under pressure')+press:''}${clubs}`}

/* Practice: up next, the three places to go, then the focus drills */
function pfPractice(a){const sid='sk',P=prS(sid),el=pfBody('pr.hub',{sid},{seg:'today',cat:'all',q:''},['.pr-tabs'],a);if(!el)return '';
 const nav=`<div class="pf-tiles">${[['search','Drills',`${DRILLS.length}${P.fav.length?' · '+P.fav.length+' saved':''}`,'drills'],['repeat','Routines',`${P.routines.length}`,'routines'],['line','Progress','vs the course','progress']].map(([i,t,s,seg])=>`<button ${goA('pr.hub',{sid,seg})}><span class="ico">${ic(i,18,2)}</span><b>${t}</b><span>${s}</span></button>`).join('')}</div>`;
 const upEl=el.querySelector('.pr-up');if(upEl)upEl.insertAdjacentHTML('afterend',nav);else el.insertAdjacentHTML('afterbegin',nav);
 const pl=pfPlan(a);el.querySelectorAll('.sec h2').forEach(h=>{if(h.textContent.trim()==='Recommended'){h.textContent='For your focus';if(pl)h.insertAdjacentHTML('afterend',`<span class="t3">${Math.min(pl.prac,3)} of 3 this week</span>`)}});
 return el.innerHTML}
function pfSwings(a){const el=pfBody('g.swings',{},{},['.h0'],a);if(!el)return '';
 return el.innerHTML}

def('g.perf',{lvl:'tab',code:'NG50',name:'Performance',note:'L0 tab root. Rounds (your focus with its target and trend; your game, each area opening in place; your rounds and courses; under pressure; clubs), Practice (today, drills, routines, progress), Swings (video). + adds a round, a practice session or a swing from anywhere in the tab.',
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
  const pl=pfPlan(a);
  const card=`<button class="card pf-home" data-act="perfSeg" data-arg="rounds"><span class="pf-hh"><span class="t3">Performance</span>${CHEV}</span>${pl?`<span class="pf-hf"><span class="t3">Your focus</span><b>${esc(pl.F.title)}</b><span class="t2">${esc(pl.F.line2)}</span></span><span class="pf-hp"><span class="pf-pd dk">${[0,1,2].map(i=>`<i class="${i<pl.n?'on':''}"></i>`).join('')}</span><span class="t2">This week: <b>${pl.n} of 3</b> done${pl.n<3?` · next: ${esc(pl.steps.find(x=>!x.done).t.toLowerCase())}`:''}</span></span>`:`<span class="pf-hf"><b>Rounds, practice and swings</b><span class="t2">Log a round to get your focus for the week.</span></span>`}</button>`;
  if(at>=0)h=h.slice(0,at)+card+h.slice(at);return h};
})();
