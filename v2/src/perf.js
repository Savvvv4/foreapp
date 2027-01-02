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
/* filters: three dropdown chips; a choice applies at once and the menu closes */
let SGF_OPEN=null;
const SGF_TS={all:'All rounds',comp:'Competitive',tour:'Tournaments',qual:'Qualifiers',casual:'Casual',prac:'Practice'},SGF_DS={all:'All time','10':'Last 10','20':'Last 20','3m':'3 months','12m':'12 months',yr:'This year'};
const bkShort=b=>'vs '+BASE[b].n.replace(' handicap',' hcp').replace('Tour pro','tour pro');
function sgfBar(a){const F=sgF(),bk=rbase(a,'sk'),o=SGF_OPEN,all=rds('sk'),n=sgfApply(all).length,
  chip=(k,lab,on)=>`<button class="sgf2-c ${on?'on':''} ${o===k?'open':''}" data-act="sgfO" data-arg="${k}" aria-expanded="${o===k}">${lab}${ic('chev',11,3)}</button>`;
 let menu='';
 if(o){const L=o==='t'?SGF_T.map(([v,l])=>[v,v==='comp'?'Tournaments + qualifiers':l]):o==='d'?SGF_D:BK_ORDER.map(b=>[b,BASE[b].n]),cur=o==='b'?bk:F[o];
  menu=`<div class="sgf2-menu ${o}">${o==='b'?`<p>Every strokes gained number compares you with this level.</p>`:''}${L.map(([v,l])=>`<button data-act="sgfP" data-arg="${o}:${v}" class="${cur===v?'on':''}">${l}${cur===v?ic('check',16,2.6):''}</button>`).join('')}${o==='d'?`<button data-act="sgfOne">One round…</button>`:''}${o!=='b'?`<p>${n} of ${all.length} rounds match</p>`:''}</div>`}
 const w=(k,html)=>`<span class="sgf2-w">${html}${o===k?menu:''}</span>`;
 return `<div class="sgf2">${o?`<button class="sgf2-scrim" data-act="sgfX" aria-label="Close"></button>`:''}${w('t',chip('t',SGF_TS[F.t],F.t!=='all'))}${w('d',chip('d',SGF_DS[F.d],F.d!=='all'))}${w('b',chip('b',bkShort(bk),false))}</div>`}
ACT.sgfO=(a,k)=>{SGF_OPEN=SGF_OPEN===k?null:k;a.refresh()};
ACT.sgfX=a=>{SGF_OPEN=null;a.refresh()};
ACT.sgfP=(a,arg,L)=>{const [k,v]=arg.split(':');SGF_OPEN=null;if(k==='b'){ACT.rBase(a,v,L);return}S.sgF={...sgF(),[k]:v};a.refresh()};
def('sgf',{lvl:'sheet',short:true,code:'NG50f',name:'Filters',note:'L2. Strokes gained filters: round type, dates and who you are compared with. Everything on the Strokes gained tab and the pages it opens follows them.',
 render(a,p){const F=sgF(),sid=p.sid||'sk',pills=(k,L)=>`<div class="pills pf-fp">${L.map(([v,l])=>`<button class="pill sm ${F[k]===v?'on':''}" data-act="sgF" data-arg="${k}:${v}">${l}</button>`).join('')}</div>`;
  return SHEET('Filters',`<div class="lbl" style="margin-top:0">Round type</div>${pills('t',SGF_T)}<div class="lbl">Dates</div>${pills('d',SGF_D)}<div class="lbl">Compare with</div>${baseSeg(a,sid)}<p class="t3" style="margin:10px 4px 0">${sgfApply(rds(sid)).length} of ${rds(sid).length} rounds match.</p><div class="pf-key" style="margin:14px 4px 0"><span><i class="t-g"></i>level or better</span><span><i class="t-y"></i>a little worse</span><span><i class="t-r"></i>worse</span><em>than the benchmark</em></div>`,`<div style="display:flex;gap:10px"><button class="btn w ghost" data-act="sgF" data-arg="reset">Reset</button><button class="btn w" data-back>Done</button></div>`)}});
ACT.sgF=(a,arg)=>{SGF_OPEN=null;if(arg==='reset')S.sgF={t:'all',d:'all'};else{const [k,v]=arg.split(':');S.sgF={...sgF(),[k]:v}}a.refresh()};

/* hole-level helpers: every round has scores, so these work for score-only rounds too */
const toPar=hs=>hs.length?hs.reduce((t,h)=>t+h.s-h.p,0)/hs.length:0;
const pm2=v=>(v>=0?'+':'−')+Math.abs(v).toFixed(2);
/* colour every number against the benchmark. Reference values by level (tour, +4, scratch, 5, 10): fairways, greens, scrambling
   and putts come from BASE; the rest are approximate averages from tour and amateur shot data. dir 1 = higher is better. */
const RC=(k,dir,m=1)=>[BENCH.map(b=>b[k]*m),dir];
const REF={toPar:RC('toPar',-1),birdies:RC('birdies',1),bogeys:RC('bogeys',-1),doubles:RC('doubles',-1),fw:RC('fw',1,100),pen:RC('pen',-1),gir:RC('gir',1,100),girN:RC('gir',1,18),prox:RC('prox',-1),
 scr:RC('scr',1,100),ud:RC('ud',1),sand:RC('sand',1),putts:RC('putts',-1),three:RC('three',-1),p46:RC('p46',1),
 pars:[BENCH.map(b=>18-b.bogeys-b.doubles),1],parOrBetter:[BENCH.map(b=>(18-b.bogeys-b.doubles)/.18),1],bogeyPlus:[BENCH.map(b=>(b.bogeys+b.doubles)/.18),-1]};
/* from a 15 handicap up, more bogeys can be good news (they replace doubles), so pars are shown instead */
const bogCell=(pr,bk)=>lvH(bk)>=15?[pr(h=>h.s<=h.p),'Pars or better a round','pars']:[pr(h=>h.s===h.p+1),'Bogeys a round','bogeys'];
const numOf=v=>{const x=parseFloat(String(v).replace('−','-').replace(/[^0-9.\-]/g,''));return isNaN(x)?null:x};
/* g2 clearly better than the benchmark, g1 about level, y worse but better than two levels below, r worse than two levels below */
function tone(id,v,bk){const R=REF[id];if(!R||v==null)return '';const [L,dir]=R,i=Math.max(0,BK_ORDER.indexOf(bk)),ref=L[i],m=L.length-1,ext=k=>k<=m?L[k]:L[m]+(L[m]-L[m-1])*(k-m),step=Math.abs(ext(i+2)-ref)||1,d=(v-ref)*dir;
 return d>=.25*step?'g2':d>=-.15*step?'g1':d>-step?'y':'r'}
const sgTone=v=>v==null?'':v>=.3?'g2':v>=-.2?'g1':v>-1?'y':'r';
const relTone=(v,base)=>{const d=v-base;return d<=-.05?'g2':d<.05?'g1':d<.15?'y':'r'};
/* one stat: label on top, the number, a line with the benchmark and the gap, and a thin bar in green, amber or red.
   cells: [value, label, refId, raw, meta, tone]. With refId, meta and tone come from REF and the benchmark. */
const T3=t=>t==='g2'||t==='g1'?'g':t;
const BSHORT=Object.fromEntries(BENCH.map(b=>[b.k,b.s]));
const REFU={fw:'%',gir:'%',scr:'%',ud:'%',sand:'%',p46:'%',parOrBetter:'%',bogeyPlus:'%',drive:' yd',prox:' ft'};
function refFmt(id,v,signed){const u=REFU[id]||'',dp=u?0:1,x=Math.abs(v).toFixed(dp),sg=signed?(v>0?'+':v<0?'−':''):(v<0?'−':'');return id==='toPar'&&!signed?(v>0?'+':v<0?'−':'')+x:sg+x+(u==='%'&&signed?'':u)}
function statCells(cells,bk){const odd=cells.length%2===1;
 return `<div class="pf-cells v2">${cells.map(([v,l,id,raw,meta,t,cnt,min,unit],i)=>{let tn=t||'',m=meta||'';const thin=cnt!=null&&min&&cnt<min;
  if(id&&REF[id]){const x=raw!=null?raw:numOf(v),ref=REF[id][0][Math.max(0,BK_ORDER.indexOf(bk))];tn=T3(tone(id,x,bk));
   if(!meta&&x!=null){const gap=x-ref;m=`${BSHORT[bk]} ${refFmt(id,ref)}<em class="t-${tn}">${Math.abs(gap)<(REFU[id]?.5:.05)?'level':refFmt(id,gap,true)+(REFU[id]==='%'?(Math.round(Math.abs(gap))===1?' pt':' pts'):'')}</em>`}}
  if(thin){tn='';m=cnt?`Early sign · ${cnt} ${cnt===1?(unit||'').replace(/s$/,''):unit||''}`:'Not enough yet'}
  return `<div class="pf-st ${odd&&i===0?'wide':''} ${tn?'t-'+tn:''} ${thin?'thin':''}"><span class="l">${l}</span><b>${v}</b>${m?`<span class="m">${m}</span>`:''}<i></i></div>`}).join('')}</div>`}
/* am I getting better? the last N rounds against the N before (N up to 10, at least 3 each side) */
function trendCalc(vals,hi=true){const v=vals.filter(x=>x!=null&&!isNaN(x)),N=Math.min(10,Math.floor(v.length/2));if(N<3)return null;const m=a=>a.reduce((t,x)=>t+x,0)/a.length,last=m(v.slice(-N)),prev=m(v.slice(-2*N,-N)),raw=last-prev;return {raw,d:hi?raw:-raw,N,last,prev}}
const trendCls=t=>!t?'':t.d>=.1?'up':t.d<=-.1?'down':'flat';
function trendTag(t,dp=1){if(!t)return '';const c=trendCls(t);return `<span class="pf-tr ${c}" title="vs your previous ${t.N} rounds">${c==='flat'?'≈':c==='up'?'▲':'▼'}${c==='flat'?'':' '+Math.abs(t.raw).toFixed(dp)}</span>`}
function trendLine(t,fmt,dp=1){if(!t)return '';const c=trendCls(t);return `<p class="ar-trend ${c}"><b>${c==='flat'?'≈ About the same':(c==='up'?'▲ ':'▼ ')+Math.abs(t.raw).toFixed(dp)+(c==='up'?' better':' worse')}</b> ${c==='flat'?'as':'than'} your previous ${t.N} rounds <span>${fmt(t.prev)} → ${fmt(t.last)}</span></p>`}
let PF_TR={};
function pfCard(title,sg,bk,cells,more,go,extra=''){
 return `<div class="card pf-acard"><button class="pf-ach" ${go} aria-label="${more}"><span class="t1">${title}</span>${trendTag(PF_TR[title])}${sg==null?'':`<b class="pf-sgv t-${T3(sgTone(sg))}">${sg1(sg)}</b>`}<span class="pf-chv">${CHEV}</span></button>
 ${statCells(cells,bk)}${extra}</div>`}

function pfRounds(a,f){const sid='sk',all=rds(sid),R=rFilt(all),bk=rbase(a,sid),D=inData(sid,bk),n=R.length;
 const resume=S.se?`<button class="card" style="display:flex;gap:12px;align-items:center;margin-bottom:12px;box-shadow:inset 0 0 0 2px var(--orange)" data-go="g.se"><span class="ico o">${ic('flag',20,2)}</span><span class="grow" style="text-align:left"><span class="t1" style="display:block">Finish your round</span><span class="t2" style="display:block">${esc(S.se.c.n)}, hole ${S.se.h+1}</span></span>${CHEV}</button>`:'';
 if(!all.length)return resume+`<div class="card" style="text-align:center;padding:26px 20px"><span class="ico g" style="margin:0 auto 12px;width:56px;height:56px;border-radius:18px">${ic('flag',24,2)}</span><div class="disp" style="font-size:28px">Log a round to see where you gain and lose shots</div><button class="btn w" style="margin-top:16px" data-go="g.addRound">${ic('plus',18,2.2)}Add a round</button></div>`;
 if(!n)return resume+sgfBar(a)+`<div class="card" style="text-align:center;padding:24px 20px"><div class="t1">No rounds match these filters</div><button class="btn w ghost" style="margin-top:14px" data-act="sgF" data-arg="reset">Show all rounds</button></div>`;
 const H=R.flatMap(r=>r.holes),st=R.map(rstat),sum=k=>st.reduce((t,x)=>t+x[k],0),pc=(x,y)=>y?Math.round(x/y*100)+'%':'–',n8=rN(R),pr=fn=>(H.filter(fn).length/n8).toFixed(1);
 const RS=R.filter(isSbs),g=(()=>{const o={ott:0,app:0,arg:0,putt:0};RS.forEach(r=>{const x=sg18(r,bk);for(const k in o)o[k]+=x[k]/RS.length});return RS.length?o:{ott:null,app:null,arg:null,putt:null}})(),DB=debtAvg(RS,bk),sh=D.n?D.shots:[],sc=st.map(x=>x.score),avg=avg18(R,x=>x.score),ap=avg18(R,x=>x.score-x.par);
 const tee=sh.filter(s=>s.cat==='ott'),dd=tee.filter(s=>s.next&&!s.pen&&s.next.lie!=='G').map(s=>s.d-s.next.d),app=sh.filter(s=>s.cat==='app'),on=app.filter(s=>s.next&&s.next.lie==='G');
 const grp={};sh.forEach(s=>{const q=s.ri+'-'+s.hole;(grp[q]=grp[q]||[]).push(s)});const ud=[];Object.values(grp).forEach(ss=>{const j=ss.findIndex(s=>s.cat==='arg');if(j>=0)ud.push({lie:ss[j].lie,ok:ss.length-j<=2})});const sand=ud.filter(u=>u.lie==='S');
 const p36=sh.filter(s=>s.lie==='G'&&s.d>3&&s.d<=6),tot=g&&g.ott!=null?g.ott+g.app+g.arg+g.putt:null;
 const sgs=RS.map(r=>sg18(r,bk));PF_TR={'Scoring':trendCalc(sgs.map(x=>x.ott+x.app+x.arg+x.putt)),'Off the tee':trendCalc(sgs.map(x=>x.ott)),'Approach':trendCalc(sgs.map(x=>x.app)),'Greenside':trendCalc(sgs.map(x=>x.arg)),'Putting':trendCalc(sgs.map(x=>x.putt))};
 const trKey=Object.values(PF_TR).find(Boolean);
 const cards=[
  pfCard('Scoring',tot,bk,[[avg.toFixed(1),'Scoring average',null,null,(()=>{const par=avg18(R,x=>x.par),ref=par+REF.toPar[0][Math.max(0,BK_ORDER.indexOf(bk))],t=T3(tone('toPar',ap,bk)),g=avg-ref;return `${BSHORT[bk]} ${ref.toFixed(1)}<em class="t-${t}">${Math.abs(g)<.05?'level':(g>0?'+':'−')+Math.abs(g).toFixed(1)}</em>`})(),T3(tone('toPar',ap,bk))],[pr(h=>h.s<h.p),'Birdies a round','birdies'],bogCell(pr,bk),[pr(h=>h.s>=h.p+2),'Doubles+ a round','doubles']],'Scoring stats',goA('g.scoring',{sid})),
  pfCard('Off the tee',g&&g.ott,bk,[[pc(sum('fwH'),sum('fwN')),'Fairways hit','fw',null,null,null,sum('fwN'),28,'tee shots'],[dd.length?Math.round(inMean(dd))+' yd':'–','Average drive',null,null,dd.length>=20?`${dd.length} drives`:'',null,dd.length,20,'drives']],'Tee shot stats',goA('sg',{id:'ott',sid}),debtLine('ott',DB,g.ott)),
  pfCard('Approach',g&&g.app,bk,[[pc(sum('gir'),H.length),'Greens hit','gir',null,null,null,H.length,36,'holes'],[on.length?Math.round(inMean(on.map(s=>s.next.d)))+' ft':'–','Proximity',null,null,on.length>=15?`On ${on.length} greens hit`:'',null,on.length,15,'greens']],'Approach stats',goA('sg',{id:'app',sid}),debtLine('app',DB,g.app)),
  pfCard('Greenside',g&&g.arg,bk,[[pc(sum('saved'),sum('miss')),'Scrambling','scr',null,null,null,sum('miss'),15,'chances'],[pc(sand.filter(u=>u.ok).length,sand.length),'Sand saves','sand',null,null,null,sand.length,10,'bunker shots']],'Greenside stats',goA('sg',{id:'arg',sid}),debtLine('arg',DB,g.arg)),
  pfCard('Putting',g&&g.putt,bk,[[(sum('putts')/n8).toFixed(1),'Putts a round','putts',null,null,null,n,3,'rounds'],[pr(h=>h.pt>=3),'Three-putts a round','three',null,null,null,n,3,'rounds']],'Putting stats',goA('sg',{id:'putt',sid}),puttTabLine(D))];
 return `${resume}${sgfBar(a)}${trKey?`<p class="pf-trk">▲▼ Your last ${trKey.N} shot-by-shot rounds against the ${trKey.N} before.</p>`:''}${cards.join('')}${pfT5Card(a,R)}${pfWhyCard(a,R,bk)}${pfPressCard(a,R,D,sid)}${pfLinkCard(a,R,sid)}${pfMoreList(a,R,D,sid)}`}
/* rounds and clubs as two plain rows */
function pfMoreList(a,R,D,sid){const sc=R.map(r=>rstat(r).score),sh=D.n?D.shots.filter(s=>s.club&&s.lie!=='G'):[];
 return `<div class="card tight pf-rows">${row(`<span class="ico g">${ic('flag',18,2)}</span>`,`All ${R.length} rounds`,`Best ${Math.min(...sc)} · worst ${Math.max(...sc)}`,CHEV,goA('game',{sid,seg:'rounds'}))}${sh.length?row(`<span class="ico">${ic('sliders',18,2)}</span>`,'Clubs',`Every club against your yardages`,CHEV,goA('clubs',{sid})):''}</div>`}

/* unused on the tab: scoring average, best and worst round. No recent-rounds list: one button to all of them. */
function pfRoundsCard(a,R,sid){const st=R.map(rstat),avg=inMean(st.map(x=>x.score));
 return `<div class="card pf-acard"><div class="pf-ach"><span class="t1">Rounds</span><span class="t3">${R.length} round${R.length>1?'s':''}</span></div>
 ${(()=>{const sc=st.map(x=>x.score),bi=sc.indexOf(Math.min(...sc)),wi=sc.indexOf(Math.max(...sc)),wh=r=>esc(r.course)+' · '+dShort(r.d);return statCells([[avg.toFixed(1),'Scoring average','toPar',inMean(st.map(x=>x.score-x.par))],[sc[bi],'Best round',null,null,wh(R[bi])],[sc[wi],'Worst round',null,null,wh(R[wi])]],rbase(a,sid))})()}
 <button class="pf-more" ${goA('game',{sid,seg:'rounds'})}>All ${R.length} rounds${CHEV}</button></div>`}

/* Under pressure: from the holes of every round, so it never waits on practice rounds to fill up */
function pressStats(R,D){const E=holeStd(R),f9=R.filter(r=>r.holes.length===18).map(r=>r.holes.slice(0,9).reduce((t,x)=>t+x.s-x.p,0)),f9a=f9.length?inMean(f9):0,last3=s=>s.hole>=R8[s.ri]-3,R8=D&&D.n?D.R.map(r=>r.holes.length):[],RH=R.map(r=>r.holes),H=RH.flat(),av=toPar(H),hs=i=>RH.map(h=>h[i]).filter(Boolean),fin=R.filter(r=>r.ctx&&r.ctx.rd&&r.ctx.of>1&&r.ctx.rd===r.ctx.of),early=R.filter(r=>r.ctx&&r.ctx.rd&&r.ctx.of>1&&r.ctx.rd<r.ctx.of);
 let bb=[0,0],hang=[0,0],runs=0,dbl=[0,0];RH.forEach(h=>{for(let i=1;i<h.length;i++){const a=h[i-1].s-h[i-1].p-E.e,b=h[i].s-h[i].p-E.e;if(a>=1){bb[1]++;if(b<=0)bb[0]++;dbl[1]++;if(b>=1)dbl[0]++}if(a<=-1){hang[1]++;if(b>=1)hang[0]++}}let k=0;h.forEach(x=>{if(x.s>x.p+E.e){k++;if(k===2)runs++}else k=0})});
 const good=RH.filter(h=>h.length===18&&h.slice(0,9).reduce((t,x)=>t+x.s-x.p,0)<f9a),back=hs=>toPar(hs.flatMap(h=>h.slice(9)));
 const sh=D&&D.n?D.shots:[],pt=sh.filter(s=>s.lie==='G'&&s.d>3&&s.d<=6),pc=ss=>ss.length?ss.filter(s=>!s.next).length/ss.length:null,firstT=sh.filter(s=>s.hole===0&&s.cat==='ott'),allT=sh.filter(s=>s.cat==='ott'),fw=ss=>ss.length?ss.filter(s=>s.next&&s.next.lie==='F'&&!s.pen).length/ss.length:null;
 return {n:R.length,av,first:toPar(hs(0)),open:toPar([0,1,2].flatMap(hs)),close:toPar(RH.flatMap(h=>h.slice(-3))),mid:toPar(RH.flatMap(h=>h.slice(3,-3))),std:E,
  bb:bb[1]?bb[0]/bb[1]:null,bbN:bb[1],hang:hang[1]?hang[0]/hang[1]:null,hangN:hang[1],runs:runs/rN(R),dbl:dbl[1]?dbl[0]/dbl[1]:null,
  good:good.length,goodBack:good.length?back(good):null,allBack:back(RH.filter(h=>h.length===18)),
  fin:fin.length?avg18(fin,x=>x.score):null,finN:fin.length,early:early.length?avg18(early,x=>x.score):null,
  sp:pc(pt),spN:pt.length,spClose:pc(pt.filter(last3)),spCloseN:pt.filter(last3).length,ft:fw(firstT),ftN:firstT.length,fwAll:fw(allT)}}
const cap1=s=>s.charAt(0).toUpperCase()+s.slice(1);
function pressCells(P){const rel=(v)=>{const t=T3(relTone(v,P.av)),d=v-P.av;return [pm2(v),null,null,null,`Your hole ${pm2(P.av)}<em class="t-${t}">${Math.abs(d)<.03?'level':(d>0?'+':'−')+Math.abs(d).toFixed(2)}</em>`,t]};
 const a1=rel(P.first),a2=rel(P.close);a1[1]='First hole, to par';a2[1]='Closing three, to par';
 return statCells(P.__full?[a1,a2,[P.bb==null?'–':Math.round(P.bb*100)+'%',`${cap1(P.std.ok)} or better after a ${P.std.bad}`,null,null,P.bbN?`${P.bbN} ${P.std.bad}s or worse`:''],[P.runs.toFixed(1),`${cap1(P.std.bad)} runs a round`,null,null,`2+ in a row, ${P.std.bad} or worse`]]:[a1,a2],null)}
function pfPressCard(a,R,D,sid){const P=pressStats(R,D);
 return `<div class="card pf-acard"><button class="pf-ach" ${goA('pressure',{sid})} aria-label="Pressure stats"><span class="t1">Under pressure</span><span class="pf-chv">${CHEV}</span></button>${pressCells(P)}</div>`}

/* Clubs: the best and costliest club, from rounds logged with clubs */
function pfClubsCard(a,D,bk,sid){const sh=D.n?D.shots.filter(s=>s.club&&s.lie!=='G'):[];if(!sh.length)return `<div class="card pf-acard"><div class="pf-ach"><span class="t1">Clubs</span></div><p class="t2" style="margin:0">Turn on “Add clubs and putt misses” when you log a round to see every club.</p></div>`;
 const G={};sh.forEach(s=>{(G[s.club]=G[s.club]||[]).push(s)});const L=Object.entries(G).filter(([c,ss])=>ss.length>=8).map(([c,ss])=>[c,inMean(ss.map(s=>s.sg)),ss.length]).sort((x,y)=>y[1]-x[1]),best=L[0],worst=L[L.length-1],dr=G['Driver'];
 return pfCard('Clubs',null,bk,[[Object.keys(G).length,'Clubs logged',null,null,`${sh.length} shots`],[best?best[0]:'–','Best club',null,null,best?`${sx2(best[1])} a shot · ${best[2]} shots`:'',best?'g':''],[worst?worst[0]:'–','Costliest club',null,null,worst?`${sx2(worst[1])} a shot · ${worst[2]} shots`:'',worst?'r':'']],'Club stats',goA('clubs',{sid}))}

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
  <div class="card pf-acard solo" style="margin-top:0">${(()=>{const bk2=rbase(a,sid),bi=sc.indexOf(Math.min(...sc)),wi=sc.indexOf(Math.max(...sc));return statCells([[avg.toFixed(1),'Scoring average','toPar',inMean(st.map(x=>x.score-x.par))],[sc[bi]+' · '+sc[wi],'Best · worst',null,null,esc(R[bi].course)+' · '+dShort(R[bi].d)],[Math.round(H.filter(h=>h.s<=h.p).length/H.length*100)+'%','Holes at par or better','parOrBetter'],[Math.round(H.filter(h=>h.s>h.p).length/H.length*100)+'%','Bogey or worse','bogeyPlus'],['±'+sd.toFixed(1),'Round to round',null,null,'typical spread of scores'],[st.filter(x=>x.score<x.par).length+' of '+n,'Rounds under par',null,null,Math.round(st.filter(x=>x.score<x.par).length/n*100)+'% of rounds']],bk2)})()}</div></div>
  ${S2('By par')}${T(['Par','Average','To par'],[3,4,5].map(q=>{const v=par(q);return v?[`Par ${q}s <small class="t3">${v[2]}</small>`,v[0],v[1]]:null}).filter(Boolean))}
  ${S2('How holes end')}${T(['Score','A round','Of holes'],dist.map(([l,a2,p2])=>[l,a2,p2+'%']))}
  ${S2('Front and back')}${T(['Nine','Average'],[['Front nine',nine(0)],['Back nine',nine(1)]],'c2')}
  ${byRd.length?S2('Event rounds')+T(['Round','Average','Rounds'],byRd.map(r=>[r[0],r[1],r[2]])):''}
  <button class="btn w ghost" style="margin-top:18px" ${goA('game',{sid,seg:'rounds'})}>All ${n} rounds</button></div>`,102,'pb-tab')}});

/* Practice: up next, the three places to go, then the focus drills */
function pfPractice(a){const sid='sk',P=prS(sid),el=pfBody('pr.hub',{sid},{seg:'today',cat:'all',q:''},['.pr-tabs'],a);if(!el)return '';
 const nav=`<div class="pf-tiles">${[['search','Drills',`${drillsFor(sid).length}${P.fav.length?' · '+P.fav.length+' saved':''}`,'drills'],['repeat','Routines',`${P.routines.length}`,'routines'],['line','Progress','vs the course','progress']].map(([i,t,s,seg])=>`<button ${goA('pr.hub',{sid,seg})}><span class="ico">${ic(i,18,2)}</span><b>${t}</b><span>${s}</span></button>`).join('')}</div>`;
 const upEl=el.querySelector('.pr-up');if(upEl)upEl.insertAdjacentHTML('afterend',nav);else el.insertAdjacentHTML('afterbegin',nav);
  return el.innerHTML}
function pfSwings(a){const el=pfBody('g.swings',{},{},['.h0'],a);if(!el)return '';
 return el.innerHTML}

def('g.perf',{lvl:'tab',code:'NG50',name:'Performance',note:'L0 tab root. Strokes gained (filters; Scoring, Off the tee, Approach, Greenside and Putting cards; Rounds; Under pressure; Clubs), Practice (today, drills, routines, progress), Swings (video). + adds a round, a practice session or a swing from anywhere in the tab.',
 init:p=>({seg:[p.seg,S.perfSeg].find(x=>x&&x!=='over')||'rounds'}),
 render(a,p,f){S.perfSeg=f.seg;if(f.seg==='over')f.seg='rounds';const body=f.seg==='practice'?pfPractice(a):f.seg==='swings'?pfSwings(a):pfRounds(a,f);
  /* the page title is the switcher: "Strokes gained ⌄" opens a small menu of the three sections, so no row is spent on it */
  const cur=PERF_SEGS.find(x=>x[0]===f.seg)[1];
  const head=`<div class="h0 pf-h0"><div class="pf-tw"><div class="eyebrow">Performance</div><button class="pf-tsw" data-set="menu=${f.menu?'false':'true'}" aria-haspopup="menu" aria-expanded="${!!f.menu}"><h1 class="t disp" style="margin:0">${cur}</h1><span class="pf-tchev ${f.menu?'up':''}">${ic('chev',20,2.8)}</span></button>
   ${f.menu?`<div class="pf-menu" role="menu">${PERF_SEGS.map(([k,l])=>`<button role="menuitemradio" aria-checked="${f.seg===k}" class="${f.seg===k?'on':''}" data-act="perfSeg" data-arg="${k}"><span>${l}</span>${f.seg===k?ic('check',18,2.6):''}</button>`).join('')}</div>`:''}</div>
   <button class="cbtn pf-add" data-go="g.perfAdd" aria-label="Add">${ic('plus',20,2.4)}</button></div>`;
  return SB()+SCROLL(head+(f.menu?`<div class="pf-scrim" data-set="menu=false"></div>`:'')+`<div class="pad"><div class="pf-body">${body}</div></div>`)+tabbar('golfer','Performance',gBadges())}});
ACT.perfSeg=(a,k)=>{if(k==='over')k='rounds';const L=a.stack[0];if(L&&L.id==='g.perf'&&a.stack.length===1){L.f.seg=k;L.f.menu=false;S.perfSeg=k;a.paint(L);const sc=L.el.querySelector('.scroll-y');if(sc)sc.scrollTop=0}else a.open('g.perf',{seg:k})};
def('g.perfAdd',{lvl:'sheet',short:true,code:'NG50a',name:'Add',note:'L2. One place to start anything: a round, practice, a swing to analyse or a swing for review.',
 render(a){const P=prS('sk'),dow=NOW.getDay(),rt=P.routines.find(r=>r.days.includes(dow));
  return SHEET('Add',`<div class="card tight">${S.se?row(`<span class="ico g">${ic('flag',18,2)}</span>`,'Finish your round',`${esc(S.se.c.n)}, hole ${S.se.h+1}`,CHEV,'data-act="perfAddGo" data-arg="g.se"'):''}${row(`<span class="ico ${S.se?'':'g'}">${ic(S.se?'plus':'flag',18,2)}</span>`,S.se?'Add a new round':'Add a round','Score or shot by shot',CHEV,'data-act="perfAddGo" data-arg="g.addRound"')}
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
  if(last){const st=rstat(last),dd=st.score-st.par,bk=rbase(a,'sk'),g=isSbs(last)?sxRound(last,sxH(bk)):null,avg=avg18(R.slice(-10),x=>x.score);
   body=`<span class="pf-hf"><span class="t3">Latest round · ${fdate(last.d)}</span><b>${esc(last.course)} · ${st.score} <small>${dd===0?'E':(dd>0?'+':'−')+Math.abs(dd)}</small></b><span class="t2">${g?`${sg1(g.total)} vs ${BASE[bk].n.toLowerCase()} · `:''}scoring average ${avg.toFixed(1)}</span></span>`}
  const card=`<button class="card pf-home" data-act="perfSeg" data-arg="rounds"><span class="pf-hh"><span class="t3">Performance</span>${CHEV}</span>${body}</button>`;
  if(at>=0)h=h.slice(0,at)+card+h.slice(at);return h};
})();
