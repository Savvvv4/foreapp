/* ---------- SCORING and UNDER PRESSURE v2: the same layout as the area pages ----------
   Hero (one number and what it means) → key numbers → cards with their title inside. Scores across different courses are
   compared to par, never as raw averages. Small samples say Early sign. Observations, not advice. */
const pmh=v=>v==null||isNaN(v)?'–':pm2(v);
/* a part of the round against the golfer's own average hole: coloured only when n holes are enough to tell (evidence.js) */
const relD=(v,b,n,sd)=>v==null?'–':`<span class="${!evPart(v-b,n,sd,6)?'':v<b?'sgp':'sgn'}">${Math.abs(v-b)<.03?'level':(v>b?'+':'−')+Math.abs(v-b).toFixed(2)}</span>`;
const thinTag=(n,min)=>n<min?`<small class="ar-thin">Early sign · ${n}</small>`:'';
function siOf(r){if(r.play)return r.play.si||null;const c=COURSES.find(x=>x.n===r.course);return c&&c.si?c.si:null}
{const SS=SCREENS['g.scoring'];SS.note='L1. Scoring across the filtered rounds: average against the benchmark, best, worst and typical round, big numbers, par 3/4/5, hardest and easiest holes, birdie chances, front and back nine, how holes end, Tiger 5 and event rounds. Everything to par so different courses compare fairly.';
 SS.render=function(a,p){const sid=p.sid||'sk',R=rFilt(rds(sid)),bk=rbase(a,sid);
  if(!R.length)return SB()+H1('Scoring')+SCROLL(`<div class="pad">${sgfBar(a)}<div class="empty" style="margin-top:80px">No rounds match these filters</div></div>`,102,'pb-tab');
  const n=R.length,H=R.flatMap(r=>r.holes),st=R.map(rstat),sc=st.map(x=>x.score),tp=st.map(x=>x.score-x.par),t8=R.map((r,i)=>tp[i]*r18(r)),n8=rN(R),avg=avg18(R,x=>x.score),avgTp=avg18(R,x=>x.score-x.par),parAvg=avg18(R,x=>x.par),
   ref=REF.toPar[0][Math.max(0,BK_ORDER.indexOf(bk))],bmk=parAvg+ref,tn=T3(tone('toPar',avgTp,bk)),gap=avgTp-ref,sd=Math.sqrt(inMean(t8.map(v=>(v-avgTp)**2))),
   cnt=fn=>H.filter(fn).length,perR=fn=>(cnt(fn)/n8).toFixed(1),Rc=R.slice(-10);
  const hero=`<div class="card ar-hero"><span class="ar-ey">Scoring · ${n} round${n===1?'':'s'}</span><div class="ar-big"><b class="disp t-${tn}">${avg.toFixed(1)}</b><span>scoring average<br>${BSHORT[bk]} ${bmk.toFixed(1)} on these courses <em class="t-${tn}" style="font-style:normal;font-weight:800">${Math.abs(gap)<.1?'level':(gap>0?'+':'−')+Math.abs(gap).toFixed(1)}</em></span></div>
   ${trendLine(trendCalc(t8,false),v=>(v>0?'+':v<0?'−':'')+Math.abs(v).toFixed(1)+' to par')}${Rc.length>1?`<div class="ar-ch">${lineChart(Rc.map(r=>{const s=rstat(r);return s.score-s.par}),Rc.map(r=>r.d),v=>v>0?'+'+v:v===0?'E':'−'+(-v),'Score to par by round')}</div>`:''}</div>`;
  /* what stands out: the biggest of a few scoring leaks, in strokes a round */
  const dblX=H.filter(h=>h.s>=h.p+2).reduce((t,h)=>t+h.s-h.p-1,0)/n8,R18=R.filter(r=>r.holes.length===18),nineTp=k=>R18.length?inMean(R18.map(r=>r.holes.slice(k*9,k*9+9).reduce((t,h)=>t+h.s-h.p,0))):null,fr=nineTp(0),bkn=nineTp(1);
  const thirds=[[1,6,'Hardest 6'],[7,12,'Middle 6'],[13,18,'Easiest 6']].map(([lo,hi,l])=>{const hs=[];R.forEach(r=>{const si=siOf(r);if(si)r.holes.forEach((h,i)=>{if(si[i]>=lo&&si[i]<=hi)hs.push(h)})});return [l,hs]});
  const cand=[];const dbRef=BASE[bk].doubles*1.25;if(dblX>=dbRef+.3)cand.push([dblX-dbRef,`Doubles or worse cost ${dblX.toFixed(1)} a round beyond bogey`,`${perR(h=>h.s>=h.p+2)} a round.`]);
  if(fr!=null&&bkn-fr>=.6)cand.push([bkn-fr,`The back nine is ${(bkn-fr).toFixed(1)} worse than the front`,`Front ${(fr>0?'+':fr<0?'−':'')+Math.abs(fr).toFixed(1)}, back ${(bkn>0?'+':bkn<0?'−':'')+Math.abs(bkn).toFixed(1)} to par on average, over ${R18.length} rounds.`]);
  const p5=H.filter(h=>h.p===5);if(p5.length>=10){const bo=p5.filter(h=>h.s>=6).length/p5.length;const pb=REF.bogeyPlus[0][BK_ORDER.indexOf(bk)]/100;if(bo>=pb+.1)cand.push([(bo-pb)*4,`Bogey or worse on ${Math.round(bo*100)}% of par 5s`,`${p5.filter(h=>h.s>=6).length} of ${p5.length} par 5s.`])}
  const fd=ADVICE&&cand.sort((x,y)=>y[0]-x[0])[0],find=fd?`<div class="card ar-find"><div class="grow"><span class="ar-ey">What stands out</span><b>${fd[1]}</b><span>${fd[2]}</span></div></div>`:'';
  const key=statCells([[perR(h=>h.s<h.p),'Birdies a round','birdies',null,null,null,n,3,'rounds'],[...bogCell(perR,bk),null,null,null,n,3,'rounds'],
   [perR(h=>h.s>=h.p+2),'Doubles+ a round','doubles',null,null,null,n,3,'rounds'],['±'+sd.toFixed(1),'Round to round',null,null,'Typical spread of scores',null,n,5,'rounds']],bk);
  const bi=t8.indexOf(Math.min(...t8)),wi=t8.indexOf(Math.max(...t8)),med=[...t8].map(Math.round).sort((x,y)=>x-y)[Math.floor(n/2)],tpS=v=>v>0?'+'+v:v===0?'level':'−'+(-v),
   rnd=(i,l,cls)=>`<button class="ar-rd ${cls}" ${goA('round',{id:R[i].id,sid})}><span>${l}</span><b class="disp">${sc[i]}</b><small>${tpS(tp[i])} · ${esc(R[i].course)} · ${dShort(R[i].d)}</small></button>`;
  let body=arCard('Best, worst and typical',`<div class="ar-rds">${rnd(bi,'Best','ok')}${rnd(wi,'Worst','big')}</div>`+arNote(`Typical round: <b>${tpS(med)}</b> to par. ${n-st.filter(x=>x.score<x.par).length===n?'':`${st.filter(x=>x.score<x.par).length} of ${n} rounds under par.`}`));
  const woW=inMean(R.map(r=>{const w=Math.max(...r.holes.map(h=>h.s-h.p));return (r.holes.reduce((t,h)=>t+h.s-h.p,0)-w)*r18(r)}));
  body+=arCard('Big numbers',arRate([['Beyond bogey',dblX.toFixed(1),'strokes a round','big'],['Without the worst hole',(woW>0?'+':woW<0?'−':'')+Math.abs(woW).toFixed(1),`to par, vs ${(avgTp>0?'+':'−')+Math.abs(avgTp).toFixed(1)}`,'ok']])+arNote('How much of your scoring comes from one bad hole in a round.'));
  body+=bigCard(R,bk);
  body+=arCard('By par',arTbl(['Par','To par','Birdie+','Bogey+'],'1.2fr .8fr .8fr .8fr',[3,4,5].map(q=>{const hs=H.filter(h=>h.p===q);return hs.length?[`Par ${q}s<small>${hs.length} holes</small>`,`<b>${pm2(toPar(hs))}</b>`,arPct(hs.filter(h=>h.s<h.p).length,hs.length),arPct(hs.filter(h=>h.s>h.p).length,hs.length)]:null})),'A hole');
  if(thirds.some(t=>t[1].length))body+=arCard('By hole difficulty',arTbl(['Holes','To par','Par or better','Bogey+'],'1.2fr .8fr 1fr .8fr',thirds.map(([l,hs])=>hs.length?[`${l}<small>${hs.length} holes</small>`,`<b>${pm2(toPar(hs))}</b>`,arPct(hs.filter(h=>h.s<=h.p).length,hs.length),arPct(hs.filter(h=>h.s>h.p).length,hs.length)]:null))+arNote('From each course’s stroke index. A hole’s average.'));
  const girH=H.filter(h=>h.s-h.pt<=h.p-2),bG=girH.filter(h=>h.s<h.p).length,p5b=p5.filter(h=>h.s<5).length;
  body+=arCard('Birdie chances',arRate([['Birdies from greens hit',arPct(bG,girH.length),`${bG} of ${girH.length} greens in regulation`,''],['Par 5 birdie or better',arPct(p5b,p5.length),`${p5b} of ${p5.length} par 5s`,'']]));
  if(R18.length)body+=arCard('Front and back',arTbl(['Nine','To par','A hole'],'1.2fr .8fr .8fr',[['Front nine',fr],['Back nine',bkn]].map(([l,v])=>[l,`<b>${(v>0?'+':v<0?'−':'')+Math.abs(v).toFixed(1)}</b>`,pm2(v/9)])),`${R18.length} rounds of 18`);
  const ends=[['Birdie+',h=>h.s<h.p],['Par',h=>h.s===h.p],['Bogey',h=>h.s===h.p+1],['Double+',h=>h.s>=h.p+2]];
  body+=arCard('How holes end',arRate(ends.map(([l,fn])=>[l,arPct(cnt(fn),H.length),`${perR(fn)} a round`,''])));
  const t5=t5Stats(R);body+=`<button class="card ar-link" ${goA('g.tiger5',{})}><span class="grow"><b>Tiger 5</b><small>Par 5 bogeys, doubles, three-putts, bogeys inside 150, easy saves</small></span><b class="disp ${t5Aim(t5)==null?'':'t-'+t5Tone(t5.tot,t5Aim(t5))}">${t5.tot.toFixed(1)}</b>${CHEV}</button>`;
  const ev=R.filter(r=>r.ctx&&r.ctx.rd),byRd=[1,2,3,4].map(k=>{const rr=ev.filter(r=>r.ctx.rd===k);return rr.length?[`Round ${k}${thinTag(rr.length,3)}`,`<b>${pm2(toPar(rr.flatMap(r=>r.holes)))}</b>`,rr.length]:null}).filter(Boolean);
  if(byRd.length)body+=arCard('Event rounds',arTbl(['Round','To par a hole','Rounds'],'1.4fr 1fr .7fr',byRd),'By round number');
  return SB()+H1('Scoring')+SCROLL(`<div class="pad">${sgfBar(a)}${hero}${find}<div class="ar-key">${key}</div>${body}<button class="btn w ghost" style="margin-top:18px" ${goA('game',{sid,seg:'rounds'})}>All ${n} rounds</button></div>`,102,'pb-tab')}}

{const PS=SCREENS.pressure;PS.render=function(a,p){const sid=p.sid||'sk',R=rFilt(rds(sid)),bk=rbase(a,sid),D=inData(sid,bk);
 if(!R.length)return SB()+H1('Under pressure')+SCROLL(`<div class="pad">${sgfBar(a)}<div class="empty" style="margin-top:80px">No rounds match these filters</div></div>`,102,'pb-tab');
 const P=pressStats(R,D),av=P.av,n=R.length,pct=v=>v==null?'–':Math.round(v*100)+'%',RH=R.map(r=>r.holes);
 /* the biggest signal, against the golfer's own average hole */
 const sig=[['the first hole',P.first,P.nFirst],['the opening three holes',P.open,P.nOpen],['the closing three holes',P.close,P.nClose]].map(([l,v,c])=>[l,v-av,c]).filter(x=>evPart(x[1],x[2],P.sd,3)).sort((x,y)=>Math.abs(y[1])-Math.abs(x[1]))[0],me=a.role==='golfer',who=me?'You play':esc(meName(sid))+' plays',own=me?'your':'their';
 const lead=sig?`${who} ${sig[0]} ${Math.abs(sig[1]).toFixed(2)} a hole ${sig[1]>0?'worse':'better'} than ${own} average hole.`:`No clear difference between the start, the finish and the rest of ${own} rounds.`;
 const hero=`<div class="card ar-hero"><span class="ar-ey">Under pressure · ${n} round${n===1?'':'s'}</span><p class="ar-lead">${lead}</p><p class="ar-n" style="margin-top:6px">Everything here is compared with ${own} own average hole (${pm2(av)} to par), so course difficulty cancels out.</p></div>`;
 const key=`<div class="card pf-acard solo" style="margin:0">${pressCells({...P,__full:true})}</div>`;
 /* closing out: under par through 15 */
 const co=RH.filter(h=>h.length===18&&h.slice(0,15).reduce((t,x)=>t+x.s-x.p,0)<15*av),coTp=co.length?toPar(co.flatMap(h=>h.slice(15))):null;
 /* after a double */
 let ad=[];RH.forEach(h=>{for(let i=1;i<h.length;i++)if(h[i-1].s>=h[i-1].p+2+P.std.e)ad.push(h[i])});
 const fin=R.filter(r=>r.ctx&&r.ctx.rd&&r.ctx.of>1&&r.ctx.rd===r.ctx.of),early=R.filter(r=>r.ctx&&r.ctx.rd&&r.ctx.of>1&&r.ctx.rd<r.ctx.of);
 let body=arCard('Starting',arTbl(['','To par','vs your hole','Holes'],'1.3fr .8fr .9fr .6fr',[['First hole',P.first,P.nFirst],['Holes 1–3',P.open,P.nOpen],['The middle',P.mid,P.nMid]].map(([l,v,c])=>[l,`<b>${pm2(v)}</b>`,relD(v,av,c,P.sd),c]))
  +(P.ftN?`<div style="height:10px"></div>`+arRate([['First tee shot',pct(P.ft),`fairways · ${P.ftN} drives${P.ftN<10?' · early sign':''}`,P.ft!=null&&P.ft<P.fwAll&&evShares(P.fwAllN*P.fwAll,P.fwAllN,P.ftN*P.ft,P.ftN).sure?'big':''],['Every drive',pct(P.fwAll),'fairways','']]):''));
 body+=arCard('Finishing',arTbl(['','To par','vs your hole','Count'],'1.3fr .8fr .9fr .6fr',[['Last three holes',P.close,n+(n===1?' rnd':' rnds'),P.nClose],co.length?[`Ahead of your usual through 15${thinTag(co.length,5)}`,coTp,co.length+' rnds',co.length*3]:null,
   fin.length?[`Final rounds of events${thinTag(fin.length,3)}`,toPar(fin.flatMap(r=>r.holes)),fin.length+' rnds',fin.reduce((t,r)=>t+r.holes.length,0)]:null,early.length?[`Earlier event rounds${thinTag(early.length,3)}`,toPar(early.flatMap(r=>r.holes)),early.length+' rnds',early.reduce((t,r)=>t+r.holes.length,0)]:null].filter(Boolean).map(([l,v,c,h])=>[l,`<b>${pm2(v)}</b>`,relD(v,av,h,P.sd),c])),'A hole');
 body+=arCard('After a good or bad hole',arRate([['Bounce back',pct(P.bb),`${P.std.ok} or better after a ${P.std.bad} · ${P.bbN}`,'ok'],[`${cap1(P.std.bad)} again`,pct(P.dbl),`after a ${P.std.bad} · ${P.bbN}`,'big'],[`${cap1(P.std.bad)} after a ${P.std.gd}`,pct(P.hang),`${P.hangN} ${P.std.gd}s or better`,''],['After a blow-up',ad.length?pm2(toPar(ad)):'–',`next hole to par, after ${P.std.e?P.std.e+2+' over':'a double'} or worse · ${ad.length}`,'']]).replace('ar-bl c4','ar-bl c4 g2')
  +arNote(`${cap1(P.std.bad)} runs (two or more in a row): <b>${P.runs.toFixed(1)}</b> a round.`));
 if(RH.some(h=>h.length===18))body+=arCard('Protecting a good round',arTbl(['','Back nine','Rounds'],'1.5fr .9fr .7fr',[[`After a front nine better than your usual${thinTag(P.good,5)}`,P.goodBack==null?'–':`<b>${pm2(P.goodBack)}</b>`,P.good],['Every round of 18',`<b>${pmh(P.allBack)}</b>`,RH.filter(h=>h.length===18).length]]));
 if(P.spN)body+=arCard('Short putts',arRate([['Every hole',pct(P.sp),`${P.spN} putts from 4–6 ft`,''],['Last three holes',pct(P.spClose),`${P.spCloseN} putts${P.spCloseN<10?' · early sign':''}`,P.spClose!=null&&P.spClose<P.sp&&evShares(P.sp*P.spN,P.spN,P.spClose*P.spCloseN,P.spCloseN).sure?'big':'']]));
 body+=procSeason(R,bk);
 /* mental tags from the review: where they happen */
 const mt=[];R.forEach(r=>{if(!r.rev||!r.rev.s)return;Object.entries(r.rev.s).forEach(([k,v])=>{if(v.c==='mental'){const h=+k.split('-')[0];mt.push({h,ev:isComp(r),d:v.d})}})});
 if(mt.length>=3){const cl=mt.filter(x=>x.h>=15).length,ev=mt.filter(x=>x.ev).length,dd={};mt.forEach(x=>{if(x.d)dd[x.d]=(dd[x.d]||0)+1});const top=Object.entries(dd).sort((x,y)=>y[1]-x[1])[0];
  body+=arCard('Mental moments',arRate([['On the last three holes',`${cl} of ${mt.length}`,'',''],['In events',`${ev} of ${mt.length}`,'','']])+arNote(`From shots you put down to the mental side.${top?` Most often: <b>${top[0].toLowerCase()}</b> (${top[1]}).`:''} `),`${mt.length} shots`)}
 const comp=R.filter(isComp).length,prac=R.filter(r=>!isComp(r)).length,need=5;
 if(comp>=need&&prac>=need){const ps=pressureData(sid,bk);if(ps&&ps.gap){const cA=k=>inMean(ps.cp.map(x=>x.res.cats[k])),pA=k=>inMean(ps.pp.map(x=>x.res.cats[k]));
   body+=arCard('Events against practice',arTbl(['','Events','Practice'],'1.4fr .8fr .8fr',[...CATS.map(([k,l])=>[l,arSG(cA(k)),arSG(pA(k))]),['<b>Total</b>',arSG(ps.gap.c),arSG(ps.gap.p)]]),'Strokes gained a round')}}
 else body+=arCard('Events against practice',`<p class="ar-n" style="margin:0 0 10px">Opens after ${need} tournament or qualifier rounds and ${need} practice or casual rounds.</p><div class="pf-prog"><span>Competitive</span><i><u style="width:${Math.min(100,comp/need*100)}%"></u></i><b>${Math.min(comp,need)}/${need}</b></div><div class="pf-prog"><span>Practice</span><i><u style="width:${Math.min(100,prac/need*100)}%"></u></i><b>${Math.min(prac,need)}/${need}</b></div>`);
 return SB()+H1('Under pressure')+SCROLL(`<div class="pad">${sgfBar(a)}${hero}<div class="ar-key">${key}</div>${body}</div>`,102,'pb-tab')}}
