/* ---------- PUTTING, PATTERNS AND THE NEW VIEWS (27 Dec 2026) ----------
   Pace first: the golfer taps where a missed putt finished (short, or past on the left or right) and how far it left.
   The reason follows from that, so it is never asked:
     short of the hole, or 2 ft or more past   → speed (pace was off, so line is secondary)
     within a foot past                         → line; one tap says start line, read or luck
     from 20 ft or more, finished within 10% of its length, short or past → a good long putt, not a miss
   Good putt = holed, a good long putt, or good pace on the golfer's line (read or luck kept it out).
   miss is stored as short / left / right (left and right = past the hole on that side); long is from older rounds. */
const LAG_FT=20,LAG_PC=.1;
const lagOk=(d,L)=>d>=LAG_FT&&L<=d*LAG_PC+1e-9;
/* close: the same rule from 20 ft, and within 2 ft for anything shorter */
const closeOk=(d,L)=>L<=Math.max(2,d*LAG_PC)+1e-9;
const PUTT_B=BAND.putt.filter(b=>b[0]>=2);
const ftS=l=>l.replace(' ft','');
/* pace, from where a missed putt stopped. With a direction, only how far it ran past counts; without one, how far away it was */
const puttPace=n=>{if(n.an==null)return n.d>=2?'long':'ok';const f=n.d*Math.cos(n.an*Math.PI/180);return f<-.5?'short':f>=1.5?'long':'ok'};
function puttCall(s,rev){if(!s.next)return {k:'holed'};const n=s.next,L=n.d,off=n.lie!=='G';
 if(!off&&lagOk(s.d,L))return {k:'lag'};if(!s.miss)return null;
 if(s.miss==='short')return {k:'speed',dir:'short'};if(off||puttPace(n)==='long'||s.why==='speed')return {k:'speed',dir:'long'};
 const dir=s.miss==='left'||s.miss==='right'?s.miss:null,w=s.why==='stroke'?'start':s.why||({'Start line':'start',Read:'read','Lip-out':'luck','Bumpy green':'luck'})[rev&&rev.d];
 return {k:w||'line',dir}}
/* does this missed putt need the one question about line? */
const puttAsk=(p,n)=>!!(p&&n&&p.lie==='G'&&n.lie==='G'&&(n.an!=null?puttPace(n)==='ok':n.d===1)&&p.d<LAG_FT&&p.miss&&p.miss!=='short');
const PT_WHY=[['start','Start line','It didn’t start where you aimed'],['read','Read','It started on line but broke differently'],['luck','Luck','Lipped out or hit a bump']];
const PT_TAG={speed:'Speed',start:'Start line',read:'Good putt · read',luck:'Good putt · luck',lag:'Good putt',line:'Line'};
const PT_DIR={short:'come up short',long:'run 2 ft or more past',left:'finish left',right:'finish right'};
/* every putt with its call, the hole's first putt and the shot before it */
function puttData(D){const g={};D.shots.forEach(s=>{const k=s.ri+'-'+s.hole;(g[k]=g[k]||[]).push(s)});const P=[],H=[];
 Object.values(g).forEach(ss=>{const j=ss.findIndex(s=>s.lie==='G');if(j<0)return;const r=D.R[ss[0].ri],h=r.holes[ss[0].hole],L=ss.slice(j).filter(s=>s.lie==='G').map((s,n)=>({...s,n,tour:r.detail==='tour'||r.holes.some(y=>(y.pos||[]).some(p=>p.miss)),call:puttCall(s,((r.rev||{}).s||{})[s.hole+'-'+s.i])}));
  L.forEach(s=>P.push(s));H.push({ri:ss[0].ri,hole:ss[0].hole,h,p:L,from:ss[j-1]})});return {P,H}}
const PT_END=s=>s.miss&&s.miss!=='short'&&s.next&&s.next.an!=null?`finished ${e5Dir(s.next.an).replace(',',' and')}`:({short:'finished short',left:'went past on the left',right:'went past on the right',long:'went past'})[s.miss]||'missed';
const isMiss=c=>c&&c.k!=='holed'&&c.k!=='lag';
const topOf=(L,f)=>{const m={};L.forEach(x=>{const k=f(x);if(k)m[k]=(m[k]||0)+1});return Object.entries(m).sort((a,b)=>b[1]-a[1])[0]||null};
const perRound=(D,ss)=>D.per.map((_,ri)=>ss.filter(s=>s.ri===ri).reduce((t,s)=>t+s.sg,0));
/* the one-sentence diagnosis: the length that costs most, and the miss behind it */
function puttDx(D){if(!D.n)return null;const X=puttData(D),B=PUTT_B.map(([lo,hi,l])=>{const ss=X.P.filter(s=>s.d>lo&&s.d<=hi);return {l,lo,ss,sg:ss.reduce((t,s)=>t+s.sg,0)/D.n}}),w=B.filter(b=>b.ss.length>=8).sort((a,b)=>a.sg-b.sg)[0];
 if((!w||w.sg>-.05)&&B.some(b=>b.ss.length<8&&b.sg<=-.1))return {X,B,w:null,t:'Too few putts to say which length costs you most.',s:'Each length needs 8 putts before it’s compared.'};
 if(!w||w.sg>-.05)return {X,B,w:null,t:'No length stands out: putting holds up from everywhere.',s:'No length costs you more than 0.05 strokes a round.'};
 const ms=w.ss.filter(s=>isMiss(s.call)&&s.call.dir),t=topOf(ms,s=>s.call.dir),one=ms.length>=5&&t&&t[1]/ms.length>=.4;
 return {X,B,w,dir:one?t[0]:null,t:B.reduce((x,b)=>x+b.sg,0)>=.1&&w.sg>-.3?(b=>`Putting gains you shots, most from ${b.l}. The one length that costs you is ${w.l}.`)(B.slice().sort((x,y)=>y.sg-x.sg)[0]):`You lose most from ${w.l}${one?`, and ${t[1]/ms.length>=.6?'most of ':''}those misses ${t[1]/ms.length>=.6?'':'mainly '}${PT_DIR[t[0]]}`:''}.`,s:`${w.ss.length} putts, ${Math.abs(w.sg).toFixed(1)} strokes lost a round${ms.length>=5&&!one?'. The misses go every way':''}.`,c:inConf(perRound(D,w.ss))}}
function puttStrip(B,w){const M=Math.max(.2,...B.map(b=>Math.abs(b.sg))),L=B.filter(b=>b.ss.length);
 return `<div class="pt-strip" style="grid-template-columns:repeat(${L.length},1fr)" role="img" aria-label="Strokes gained a round by putt length: ${L.map(b=>b.l+' '+sg1(b.sg)).join(', ')}">${L.map(b=>{const v=b.sg,h=Math.max(2,Math.abs(v)/M*34);return `<div class="${w&&b.l===w.l?'on':''} ${b.ss.length<8?'thin':''}"><span class="u">${v>=.05?`<b>${sg1(v)}</b>`:''}<i style="height:${v>0?h:0}px"></i></span><span class="d"><i style="height:${v<0?h:0}px"></i>${v<.05?`<b>${sg1(v)}</b>`:''}</span><em>${ftS(b.l).replace('Over ','')+(b.l.startsWith('Over')?'+':'')}</em></div>`}).join('')}</div><p class="pt-cap">Strokes a round by length, in feet</p>`}
function puttHero(D,bk,g,ns,n,trend){const x=puttDx(D);
 return `<div class="card ar-hero"><div class="pt-top"><span class="ar-ey">Putting · ${ns} shot-by-shot round${ns===1?'':'s'}${n>ns?` of ${n}`:''}</span>${x&&x.c?confChip(x.c):''}</div>
  <p class="ar-lead">${x.t}</p><p class="ar-n" style="margin-top:4px">${x.s}</p>${puttStrip(x.B,x.w)}
  <div class="pt-sg"><span>Strokes gained vs ${BASE[bk].n.toLowerCase()}</span><b class="disp t-${T3(sgTone(g))}">${sg1(g)}</b></div>${trend}</div>`}
/* good putts: rounds that recorded where each miss finished */
function goodPutts(X){const L=X.P.filter(s=>s.tour&&s.d>2),k=L.filter(s=>s.call&&s.call.k!=='line'),c=x=>k.filter(s=>s.call.k===x),G={holed:c('holed'),lag:c('lag'),read:c('read'),luck:c('luck'),speed:c('speed'),start:c('start')},n=k.length,good=G.holed.length+G.lag.length+G.read.length+G.luck.length;
 return {...G,n,good,line:L.filter(s=>s.call&&s.call.k==='line').length,rate:n?good/n:null}}
function goodCard(G){if(!G.n)return arCard('Good putts',arNote('Log a round shot by shot and show where each missed putt finished. Fore! works out whether it was speed or line.'));
 const near=G.lag.length,kept=G.read.length+G.luck.length,sg=[['h',G.holed.length],['l',near],['k',kept],['s',G.speed.length],['t',G.start.length]],d=(L,x)=>L.filter(s=>s.call.dir===x).length,
  row=(c,l,v,sub)=>v?`<div class="pt-r"><i class="${c}"></i><span class="grow"><b>${l}</b>${sub?`<small>${sub}</small>`:''}</span><b>${arPct(v,G.n)}</b></div>`:'';
 return arCard('Good putts',`<div class="pt-gh"><b class="disp">${arPct(G.good,G.n)}</b><span>rolled the way you meant, whether or not they dropped</span></div>
  <div class="pt-bar">${sg.filter(x=>x[1]).map(([c,v])=>`<i class="${c}" style="flex:${v}"></i>`).join('')}</div>
  ${row('h','Holed',G.holed.length)}${row('l','Long putt, finished close',near,'Within 10% of its length')}${row('k','Good roll, stayed out',kept,`${G.read.length} read · ${G.luck.length} luck`)}
  <div class="pt-div">What cost you</div>${row('s','Speed',G.speed.length,`${d(G.speed,'short')} short · ${d(G.speed,'long')} two feet or more past`)}${row('t','Start line',G.start.length,`${d(G.start,'left')} left · ${d(G.start,'right')} right`)}`
  +arNote(`The target is about a foot past. Short, or 2 ft past, is speed. From 20 ft, finishing within 10% of the length is a good putt. Line only counts when the pace was right.${G.line?` ${G.line} line miss${G.line===1?'':'es'} not tagged and left out.`:''}`),`${G.n} putts from 3 ft or more`)}
/* one habit or scattered */
function usualMiss(X,D){const L=X.P.filter(s=>s.tour&&s.d>2&&isMiss(s.call)&&s.call.dir),n=L.length;if(n<6)return '';const c=k=>L.filter(s=>s.call.dir===k).length,T=topOf(L,s=>s.call.dir),sh=T[1]/n,by=D.per.map((_,ri)=>L.filter(s=>s.ri===ri)).filter(q=>q.length>=3),same=by.filter(q=>q.filter(s=>s.call.dir===T[0]).length===Math.max(...['short','long','left','right'].map(k=>q.filter(s=>s.call.dir===k).length))).length,
  W={short:'short',long:'two feet or more past',left:'left',right:'right'},a=L.filter(s=>s.d<LAG_FT),b=L.filter(s=>s.d>=LAG_FT),ta=a.length>=6&&topOf(a,s=>s.call.dir),tb=b.length>=6&&topOf(b,s=>s.call.dir);
 const thin=n<15,hab=sh>=.45&&!thin,lead=thin?`Mostly ${W[T[0]]} so far.`:hab?`One habit: ${Math.round(sh*100)}% of your misses finish ${W[T[0]]}.`:sh<.36?'Scattered: your misses go every way.':`Leaning ${W[T[0]]}, but not one clear habit.`;
 return arCard('Same miss or scattered',`<p class="pt-v">${lead}</p>`+arBlocks2([['Short',c('short'),''],['Past',c('long'),''],['Left',c('left'),''],['Right',c('right'),'']])
  +arNote(`${by.length>=3?`${W[T[0]].charAt(0).toUpperCase()+W[T[0]].slice(1)} was the biggest miss in ${same} of ${by.length} rounds. `:''}${ta&&tb&&ta[0]!==tb[0]?`Inside 20 ft it’s mostly ${W[ta[0]]}; from 20 ft, mostly ${W[tb[0]]}. `:''}Left and right are misses with good pace.`),`${n} misses${thin?' · early sign':''}`)}
function lengthCards(X,D,bk){const cell=(l,n)=>`${l}<small>${n} putt${n===1?'':'s'}</small>`,DW={short:'Short',long:'Past',left:'Left',right:'Right'};
 const near=PUTT_B.filter(b=>b[1]<=LAG_FT).map(([lo,hi,l])=>{const ss=X.P.filter(s=>s.d>lo&&s.d<=hi);if(!ss.length)return null;const pct=ss.filter(s=>!s.next).length/ss.length*100,ex=ss.reduce((x,s)=>x+makeRate(s.d,bk),0)/ss.length,ms=ss.filter(s=>isMiss(s.call)&&s.call.dir),t=topOf(ms,s=>s.call.dir);
  return [cell(l,ss.length),`<b class="${ss.length<8?'':pct>=ex-3?'sgp':pct<ex-12?'sgn':''}">${Math.round(pct)}%</b>`,Math.round(ex)+'%',ms.length>=4&&t?`${DW[t[0]]}<small>${arPct(t[1],ms.length)}</small>`:'–',arSG(ss.reduce((t,s)=>t+s.sg,0)/D.n)]});
 const far=PUTT_B.filter(b=>b[0]>=LAG_FT).map(([lo,hi,l])=>{const ss=X.P.filter(s=>s.d>lo&&s.d<=hi);if(!ss.length)return null;const ms=ss.filter(s=>s.next),f=X.H.filter(h=>h.p[0].d>lo&&h.p[0].d<=hi);
  return [cell(l,ss.length),`<b>${arPct(ss.filter(s=>!s.next||lagOk(s.d,s.next.d)).length,ss.length)}</b>`,ms.length?inMean(ms.map(s=>s.next.d)).toFixed(1)+' ft':'–',f.length?arPct(f.filter(h=>h.p.length>=3).length,f.length):'–',arSG(ss.reduce((t,s)=>t+s.sg,0)/D.n)]});
 return (near.some(Boolean)?arCard('Holing putts',arTbl(['Length','Holed',BSHORT[bk]||'Tour','Main miss','A round'],'1.25fr .75fr .7fr .9fr .8fr',near),'Up to 20 ft'):'')
  +(far.some(Boolean)?arCard('Long putts',arTbl(['Length','Good','Leave','3-putt','A round'],'1.25fr .75fr .75fr .8fr .8fr',far)+arNote('Good: holed, or finished within 10% of the length. That’s 3 ft from 30 ft, 4 ft from 40.'),'Over 20 ft'):'')}
/* second putts: what the first one left behind */
const stressN=(X,D)=>X.P.filter(s=>s.n===1&&s.d>=3&&s.d<=6).length/D.n;
function stressCard(X,D){const S=X.P.filter(s=>s.n===1);if(S.length<6)return '';const t=S.filter(s=>s.d<=2),m=S.filter(s=>s.d>=3&&s.d<=6),f=S.filter(s=>s.d>6),r=L=>(L.length/D.n).toFixed(1),hd=m.filter(s=>!s.next).length,sh=X.H.filter(h=>h.p[1]&&h.p[1].d>=3&&h.p[1].d<=6&&h.p[0].miss),short=sh.filter(h=>h.p[0].miss==='short').length;
 return arCard('Stress left behind',arRate([['Tap-ins',r(t),'up to 2 ft','ok'],['Testers',r(m),'3–6 ft','big'],['Long again',r(f),'over 6 ft','']])
  +arNote(m.length?`You holed ${hd} of ${m.length} testers (${arPct(hd,m.length)}).${sh.length>=5?` ${short} of ${sh.length} came from a first putt left short.`:''}`:'Nothing left between 3 and 6 ft.'),'Second putts a round')}
/* why three-putts happened: a missed short one, a first putt that finished too far away, or a first putt that was too long to begin with */
const T3_FAR=40;
const t3Why=h=>h.p[1].d<=3||lagOk(h.p[0].d,h.p[1].d)?'short':h.p[0].d>T3_FAR?'far':'lag';
function t3Card(X){const L=X.H.filter(h=>h.p.length>=3);if(!L.length)return arCard('Why you three-putt',arNote('No three-putts in these rounds.'));const c=k=>L.filter(h=>t3Why(h)===k),lag=c('lag'),far=c('far'),sh=c('short'),ls=lag.filter(h=>h.p[0].miss==='short').length,lk=lag.filter(h=>h.p[0].miss).length,ap=far.filter(h=>h.from&&h.from.cat==='app').length;
 return arCard('Why you three-putt',arBlocks2([['First putt',lag.length,'finished too far away'],['Short one',sh.length,'missed after a close first putt'],['Too far away',far.length,`first putt over ${T3_FAR}&nbsp;ft`]])
  +arNote([lk?`First putts: ${ls} of ${lk} came up short.`:'',far.length?`Too far away belongs to the shot before: ${ap} approach${ap===1?'':'es'}${far.length>ap?`, ${far.length-ap} from around the green`:''}.`:'','Longest first putt: '+Math.max(...L.map(h=>h.p[0].d))+' ft.'].filter(Boolean).join(' ')),`${L.length} three-putt${L.length===1?'':'s'}${L.length<8?' · early sign':''}`)}
/* pace on the first three greens against the rest, allowing for the length of the putts */
function earlyCard(X){const F=X.H.filter(h=>h.p[0].d>10).map(h=>({e:h.hole<3,d:h.p[0].d,L:h.p[1]?h.p[1].d:0,t:h.p.length>=3})),A=F.filter(x=>x.e),B=F.filter(x=>!x.e);if(A.length<8||B.length<20)return '';
 const mx=inMean(B.map(x=>x.d)),my=inMean(B.map(x=>x.L)),b=B.reduce((t,x)=>t+(x.d-mx)*(x.L-my),0)/Math.max(1,B.reduce((t,x)=>t+(x.d-mx)**2,0)),res=x=>x.L-(my+b*(x.d-mx)),ra=A.map(res),rb=B.map(res),df=inMean(ra),cf=inWelch(rb,ra);
 const row=(l,L)=>[`${l}<small>${L.length} first putts</small>`,`<b>${arPct(L.filter(x=>closeOk(x.d,x.L)).length,L.length)}</b>`,inMean(L.map(x=>x.L)).toFixed(1)+' ft',arPct(L.filter(x=>x.t).length,L.length)];
 return arCard('Finding the pace',`<p class="pt-v">${df>=.4?`Your first three greens finish ${df.toFixed(1)} ft further away than the rest.`:df<=-.4?`You start well: the first three greens finish ${(-df).toFixed(1)} ft closer than the rest.`:'You find the pace from the first green.'}</p>`
  +arTbl(['Greens','Close','Leave','3-putt'],'1.4fr .8fr .8fr .8fr',[row('Holes 1–3',A),row('Holes 4–18',B)])+arNote('First putts from over 10 ft. Close is within 2 ft, or 10% of the length from 20 ft. The comparison allows for how long the putts were.'),Math.abs(df)>=.4?cf[0]:'')}
/* break: which way you hole them, and which side the misses finish. Slope: what it does to your pace.
   Read separately; all nine squares together would need far too many putts */
function brkCards(X){const L=X.P.filter(s=>s.br&&s.d>2);if(L.length<8)return '';const av=q=>q.reduce((t,s)=>t+s.sg,0)/q.length,nr=L.filter(s=>s.d<=LAG_FT),tag=q=>thinTag(q.length,20);
 const ms=L.filter(s=>s.next&&s.d<=LAG_FT&&s.br!=='S'&&s.next.an!=null),lo=ms.filter(s=>brSide(s.br,s.next)==='low').length,hi=ms.filter(s=>brSide(s.br,s.next)==='high').length,n=lo+hi;
 const lead=n<8?`Too few breaking misses to call a side yet: ${n}.`:lo/n>=.6?'You miss breaking putts on the low side.':hi/n>=.6?'You miss breaking putts on the high side.':'Your breaking misses finish on both sides, so it isn’t the read alone.';
 const B=[['R','Left to right'],['S','Straight'],['L','Right to left']].map(([k,l])=>{const q=nr.filter(s=>s.br===k);return q.length?[l+tag(q),`<b>${arPct(q.filter(s=>!s.next).length,q.length)}</b>`,Math.round(inMean(q.map(s=>s.d)))+' ft',`<span class="${sxCls(av(q))}">${sx2(av(q))}</span>`,q.length]:null});
 let o=arCard('Break',`<p class="pt-v">${lead}</p>${n?arBlocks2([['Low side',lo,'fell below the hole'],['High side',hi,'stayed above the hole']]):''}<div style="height:8px"></div>${arTbl(['','Holed','From','SG a putt','Putts'],'1.5fr .75fr .7fr .95fr .6fr',B)}`,'Up to 20 ft');
 const S3=[['U','Uphill'],['F','Flat'],['D','Downhill']].map(([k,l])=>{const q=L.filter(s=>s.sl===k),m=q.filter(s=>isMiss(s.call)&&s.call.dir),c=x=>m.filter(s=>s.call.dir===x).length;return {k,l,q,m,sh:m.length?c('short')/m.length:0,lg:m.length?c('long')/m.length:0}}).filter(x=>x.q.length);
 const U=S3.find(x=>x.k==='U'),Dn=S3.find(x=>x.k==='D'),t=[];if(U&&U.m.length>=8&&U.sh>=.5)t.push('leave uphill putts short');if(Dn&&Dn.m.length>=8&&Dn.lg>=.5)t.push('run downhill putts past');
 return o+arCard('Slope',`<p class="pt-v">${t.length?`You ${t.join(' and ')}.`:'Slope doesn’t change your pace much.'}</p>${arTbl(['','Short','Past','SG a putt','Putts'],'1.3fr .75fr .75fr .95fr .6fr',S3.map(x=>[x.l+tag(x.q),x.m.length?`<b>${Math.round(x.sh*100)}%</b>`:'–',x.m.length?`<b>${Math.round(x.lg*100)}%</b>`:'–',`<span class="${sxCls(av(x.q))}">${sx2(av(x.q))}</span>`,x.q.length]))}${arNote('Short and past are shares of your missed putts, leaving out good long ones. Past means 1.5 ft or more beyond the hole.')}`,'Over 2 ft')}
function puttBody(D,bk,X){return goodCard(goodPutts(X))+usualMiss(X,D)+brkCards(X)+lengthCards(X,D,bk)+stressCard(X,D)+t3Card(X)+earlyCard(X)}
/* the line on the tab's Putting card */
function puttTabLine(D){const x=puttDx(D);return x&&x.w?`<div class="pf-debt"><p>${x.t}</p></div>`:''}

/* ---------- approach: what each one left, and from which lie ---------- */
function leaveCard(go,hOf){const n=go.length,on=go.filter(s=>s.next&&s.next.lie==='G'),avg=L=>L.length?L.reduce((t,s)=>t+s.sg,0)/L.length:0,pt=L=>L.length?inMean(L.map(s=>hOf(s).pt)).toFixed(2):'–',
  R=[['Inside 10 ft',go.filter(s=>!s.next||(s.next.lie==='G'&&s.next.d<=10))],['11–30 ft',on.filter(s=>s.next.d>10&&s.next.d<=30)],['Over 30 ft',on.filter(s=>s.next.d>30)],['Missed the green',go.filter(s=>s.next&&s.next.lie!=='G')]];
 return arCard('What you leave',arTbl(['Finish','Share','Your putts','SG a shot'],'1.4fr .7fr .9fr .9fr',R.map(([l,L],i)=>L.length?[`${l}<small>${L.length} shots</small>`,`<b>${arPct(L.length,n)}</b>`,i===3?'–':pt(L),arSG(avg(L))]:null))+arNote('Your putts: how many you take, on average, once you finish there.'),`${n} approaches`)}
function lieCard(go){const R=[['T','Tee, par 3s'],['F','Fairway'],['R','Rough'],['S','Bunker']].map(([k,l])=>{const L=go.filter(s=>s.lie===k),on=L.filter(s=>s.next&&s.next.lie==='G');return L.length?[`${l}<small>${L.length} shots · avg ${Math.round(inMean(L.map(s=>s.d)))} yd</small>`,`<b>${arPct(on.length,L.length)}</b>`,on.length?Math.round(inMean(on.map(s=>s.next.d)))+' ft':'–',arSG(L.reduce((t,s)=>t+s.sg,0)/L.length)]:null});
 return arCard('By lie',arTbl(['From','Greens','Leave','SG a shot'],'1.6fr .75fr .7fr .9fr',R)+arNote('Strokes gained allows for the lie and the distance, so it’s the fair comparison.'))}

/* ---------- missed greens to saved pars ----------
   One round: a lane for each missed green, running down until the par is lost. Many rounds: the same three steps, averaged. */
function saveHoles(r){return r.holes.map((h,i)=>{const P=h.pos;if(!P||h.s-h.pt<=h.p-2)return null;const j=P.findIndex(x=>x.lie==='G'),k=j<0?h.s:j+P.slice(0,j).reduce((t,x)=>t+(x.pen||0),0),d=j<0?0:P[j].d,par=h.s<=h.p,late=j>=0?k+1>h.p:h.s>h.p,near=!late&&(j<0||d<=10),
   g=P.findIndex((x,q)=>q>0&&x.lie!=='G'&&x.d<=30),g0=g<0?99:g+P.slice(0,g).reduce((t,x)=>t+(x.pen||0),0);
  return {i,h,near,par,d,why:par?null:late?(g0+2<=h.p?'chip':'before'):near?'putt':'chip'}}).filter(Boolean)}
const SV_1={before:'No putt for par',chip:'The chip didn’t leave a short par putt',putt:'Missed the par putt from inside 10 ft'};
function saveCard(r,f){if(!isSbs(r))return '';const L=saveHoles(r),n=L.length;if(!n)return '';const nr=L.filter(x=>x.near).length,sv=L.filter(x=>x.par).length,ls=L.filter(x=>!x.par),c=k=>ls.filter(x=>x.why===k).length,sel=f&&f.fh!=null&&f.fh!==''?L.find(x=>x.i===+f.fh):null,t=topOf(ls,x=>x.why),
  lead=!ls.length?`Every missed green saved.`:`${ls.length} par${ls.length===1?'':'s'} lost after missing the green${ls.length>1&&t[1]>ls.length/2?`, mostly on ${t[0]==='putt'?'the par putt':t[0]==='chip'?'the chip':'shots before the green'}`:''}.`,
  col=(on,x,last)=>`<i class="${on?'on':''} ${last?'last':''}"></i>`;
 return `<div class="card ar-c sv"><div class="ar-h"><span>Saving par</span><em>${sv} of ${n} saved</em></div><p class="pt-v">${lead}</p>
  <div class="sv-g" style="grid-template-columns:104px repeat(${n},minmax(0,1fr))"><span class="sv-l">Hole</span>${L.map(x=>`<button class="sv-h ${sel===x?'sel':''}" data-set="fh=${sel===x?'':x.i}" aria-label="Hole ${x.i+1}: ${x.par?'par saved':SV_1[x.why]}">${x.i+1}</button>`).join('')}
   <span class="sv-l">Missed green<b>${n}</b></span>${L.map(x=>`<span class="sv-c on ${x.near?'dn':''}"><i></i></span>`).join('')}
   <span class="sv-l">Short par putt<b>${nr}</b></span>${L.map(x=>`<span class="sv-c ${x.near?'on':''} ${x.near&&x.par?'dn':''}"><i></i></span>`).join('')}
   <span class="sv-l">Par saved<b>${sv}</b></span>${L.map(x=>`<span class="sv-c ${x.par?'on win':''}"><i></i></span>`).join('')}</div>
  <p class="ar-n">${sel?`<b>Hole ${sel.i+1}</b> · ${SCN(sel.h.s-sel.h.p)} ${sel.h.s}. ${sel.par?(sel.h.pt===0?'Chipped in.':sel.near?`Par or better from ${sel.d} ft.`:`Holed a long one from ${sel.d} ft.`):`${SV_1[sel.why]}${sel.d?` (first putt ${sel.d} ft)`:''}.`}`:'Short par putt: inside 10 ft, or holed from off the green. Tap a hole to see what happened.'}</p></div>`}
function saveAvg(R){const L=R.flatMap(saveHoles),n=rN(R);if(L.length<5)return '';const a=L.length/n,b=L.filter(x=>x.near).length/n,c=L.filter(x=>x.par).length/n,ls=L.filter(x=>!x.par),t=topOf(ls,x=>x.why),row=(l,v,cl,s)=>`<div class="sv-a"><span>${l}</span><i class="${cl}" style="width:${Math.max(4,v/a*100).toFixed(1)}%"></i><b class="disp">${v.toFixed(1)}</b><small>${s}</small></div>`,N=k=>(ls.filter(x=>x.why===k).length/n).toFixed(1);
 return arCard('Saving par',`<div class="sv-w">${row('Missed greens',a,'','')}${row('Short par putt',b,'m',arPct(b,a))}${row('Saved par',c,'w',arPct(c,a))}</div>`
  +(ls.length?`<p class="pt-v" style="margin:14px 0 8px">${t[0]==='putt'?'The par putt costs':t[0]==='chip'?'The chip costs':'Shots before the green cost'} you the most pars.</p>`+arRate([['Before the green',N('before'),'no putt for par',t[0]==='before'?'big':''],['The chip',N('chip'),'no short par putt',t[0]==='chip'?'big':''],['The putt',N('putt'),'missed inside 10 ft',t[0]==='putt'?'big':'']]):'')
  +arNote('Pars lost a round, by where they went. A short par putt is inside 10 ft, or holed from off the green. Open a round to see it hole by hole.'),'An average round')}

/* ---------- what big scores come from ---------- */
const BIG_K=[['pen','A penalty'],['ott','The tee shot'],['app','The approach'],['arg','Around the green'],['three','A three-putt'],['many','Several shots']];
function bigCauses(R,bk){const out=[],h0=sxH(bk);let all=0;R.forEach(r=>{all+=r.holes.filter(h=>h.s>=h.p+2).length;if(!isSbs(r)||!r.holes.some(h=>h.s>=h.p+2))return;const res=sxRound(r,h0),dp=debtPairs(r,res);
  r.holes.forEach((h,i)=>{if(h.s<h.p+2)return;const b={};let T=0;res.shots.filter(s=>s.hole===i&&s.sg<0).forEach(s=>{const p=dp.find(x=>x.from.hole===i&&x.from.i===s.i),k=s.pen?'pen':p?(p.to.pen?'pen':p.to.cat):s.cat==='putt'?(h.pt>=3?'three':'putt'):s.cat;b[k]=(b[k]||0)-s.sg;T-=s.sg});
   const t=Object.entries(b).sort((x,y)=>y[1]-x[1])[0];out.push({k:t&&t[0]!=='putt'&&t[1]>=T*.5?t[0]:'many',lost:-res.holes[i].sg,r,i})})});return {L:out,all}}
function bigCard(R,bk){const {L,all}=bigCauses(R,bk);if(!L.length)return '';const nr=R.filter(isSbs).length,n=rN(R.filter(isSbs)),rows=BIG_K.map(([k,l])=>{const x=L.filter(y=>y.k===k);return [l,x.length,x.reduce((t,y)=>t+y.lost,0)/n,x]}).filter(x=>x[1]).sort((a,b)=>b[2]-a[2]),t=rows[0];
 return arCard('What causes big scores',`<p class="pt-v">${L.length<5?`Too few to call: ${L.length} double${L.length===1?'':'s'} or worse in ${nr} round${nr===1?'':'s'}.`:t[0]==='Several shots'?'Most often, no single shot: several add up on one hole.':`${t[0]} costs the most: ${t[1]} of your ${L.length} doubles or worse.`}</p>`
  +arTbl(['Main cause','Holes','Share','A round'],'1.5fr .6fr .7fr .8fr',rows.map(([l,c,v])=>[l,c,`<b>${arPct(c,L.length)}</b>`,arSG(-v)]))
  +arNote(`The cause is the one that lost at least half the strokes on the hole. A punch-out counts against the shot that made it necessary.${all>L.length?` ${all-L.length} on scorecard rounds aren’t included.`:''}`),`${L.length} hole${L.length===1?'':'s'}${L.length<10?' · early sign':''}`)}

/* ---------- WHAT GOES TOGETHER: links across rounds ----------
   Compares how often something happens after an event with how often it happens otherwise. Links, not causes.
   Several links are checked at once, so the bar is higher than elsewhere: z of 1.96 for Likely, 2.8 for Clear pattern. */
const LK_MIN=12;
function linkTests(R){const T=[],H=[],E=holeStd(R),bw=E.bad+'s or worse';R.forEach((r,ri)=>{r.holes.forEach((h,i)=>{const P=h.pos,q={r,i,h,nx:r.holes[i+1],bog:h.s>h.p+E.e,brd:h.s<h.p+E.e,three:h.pt>=3,gm:h.s-h.pt>h.p-2};
   if(P){q.fw=h.p>3?(!P[0].pen&&P[1]&&(P[1].lie==='F'||P[1].lie==='G')):null;q.pen=P.some(x=>x.pen);q.ms=P.some((x,j)=>x.lie==='G'&&x.d<=6&&P[j+1])}else{q.fw=h.p>3&&h.fw?h.fw==='hit':null}
   H.push(q)})});
 const at=(q)=>H.find(x=>x.r===q.r&&x.i===q.i+1),N=H.map(q=>[q,at(q)]).filter(x=>x[1]);
 const add=(t,a,b,o,L)=>{const A=L.filter(x=>x[0]),B=L.filter(x=>!x[0]),ka=A.filter(x=>x[1]).length,kb=B.filter(x=>x[1]).length;if(A.length<LK_MIN||B.length<LK_MIN||ka+kb<5){T.push({t:t[0],a,b,o,na:A.length,few:true});return}
  const pa=ka/A.length,pb=kb/B.length,p=(ka+kb)/(A.length+B.length),se=Math.sqrt(p*(1-p)*(1/A.length+1/B.length)),z=se?(pa-pb)/se:0;T.push({t:z>=0?t[0]:t[1],q:t[2],a,b,o,pa,pb,na:A.length,nb:B.length,z})};
 const fwH=H.filter(q=>q.fw!=null);
 add(['More three-putts after a missed fairway','Fewer three-putts after a missed fairway','Missed fairway and three-putts'],'Missed fairway','Fairway hit','three-putts',fwH.map(q=>[!q.fw,q.three]));
 add([`A ${E.bad} is often followed by a missed fairway`,`You find more fairways after a ${E.bad}`,`${cap1(E.bad)}, then the next tee shot`],`After a ${E.bad} or worse`,`After ${E.ok} or better`,'fairways missed',N.filter(x=>x[1].fw!=null).map(([q,n])=>[q.bog,!n.fw]));
 add(['A missed short putt follows you to the next hole','You respond well to a missed short putt','Missed putt inside 6 ft, then the next hole'],'After a short miss','After other holes',bw,N.filter(x=>x[0].h.pos).map(([q,n])=>[q.ms,n.bog]));
 add([`More ${E.bad}s after a three-putt`,`Fewer ${E.bad}s after a three-putt`,'Three-putt, then the next hole'],'After a three-putt','After other holes',bw,N.map(([q,n])=>[q.three,n.bog]));
 add(['A penalty often costs the next hole too','You reset well after a penalty','Penalty, then the next hole'],'After a penalty','After other holes',bw,N.filter(x=>x[0].h.pos).map(([q,n])=>[q.pen,n.bog]));
 add([`${cap1(E.gd)}s are often given back`,`${cap1(E.gd)}s carry over to the next hole`,`${cap1(E.gd)}, then the next hole`],`After a ${E.gd}`,'After other holes',bw,N.map(([q,n])=>[q.brd,n.bog]));
 add(['Missed greens come in runs','A missed green rarely leads to another','Missed green, then the next green'],'After a missed green','After a green hit','greens missed',N.map(([q,n])=>[q.gm,n.gm]));
 return T}
const lkConf=z=>{const a=Math.abs(z);return a>=2.8?['Clear pattern','c']:a>=1.96?['Likely','l']:a>=1.5?['Early sign','e']:null};
/* whole rounds: does one thing about a round go with how the rest of it scores */
function roundLinks(R){const F=R.filter(r=>r.holes.length===18),tp=h=>h.reduce((t,x)=>t+x.s-x.p,0),op=F.length?inMean(F.map(r=>tp(r.holes.slice(0,3)))):0,out=[],cmp=(t,a,b,A,B,u)=>{if(A.length<4||B.length<4){out.push({q:t,few:true});return}const se=Math.sqrt(inSd(A)**2/A.length+inSd(B)**2/B.length)||1;out.push({q:t,a,b,ma:inMean(A),mb:inMean(B),na:A.length,nb:B.length,z:(inMean(A)-inMean(B))/se,u})};
 cmp('How you start, and the rest of the round','Opening three at your usual or better','Opening three worse than usual',F.filter(r=>tp(r.holes.slice(0,3))<=op).map(r=>tp(r.holes.slice(3))),F.filter(r=>tp(r.holes.slice(0,3))>op).map(r=>tp(r.holes.slice(3))),'to par on holes 4–18');
 const S=F.slice().sort((x,y)=>(x.d||'').localeCompare(y.d||'')),G=S.map((r,i)=>i?[(pdate(r.d)-pdate(S[i-1].d))/864e5,tp(r.holes)]:null).filter(Boolean);
 cmp('Time between rounds, and your score','Within a week of the last','After a longer gap',G.filter(x=>x[0]<=7).map(x=>x[1]),G.filter(x=>x[0]>7).map(x=>x[1]),'to par');
 const fw=F.map(r=>{const s=rstat(r);return s.fwN?[s.fwH/s.fwN,tp(r.holes)]:null}).filter(Boolean),m=inMean(fw.map(x=>x[0]));
 cmp('Fairways hit, and your score','More fairways than usual','Fewer than usual',fw.filter(x=>x[0]>=m).map(x=>x[1]),fw.filter(x=>x[0]<m).map(x=>x[1]),'to par');return out}
const RL_T={'How you start, and the rest of the round':['A good start carries on','You play better after a slow start'],'Time between rounds, and your score':['You score better playing often','You score better after a break'],'Fairways hit, and your score':['You score better when you find fairways','You score better in rounds with fewer fairways']};
const tpS1=v=>Math.abs(v)<.05?'E':(v>0?'+':'−')+Math.abs(v).toFixed(1);
function linkCard(x){const c=lkConf(x.z),M=Math.max(x.pa,x.pb,.01),bar=(l,p,n,on)=>`<div class="lk-r ${on?'on':''}"><span>${l}<small>${n} holes</small></span><i><u style="width:${(p/M*100).toFixed(1)}%"></u></i><b>${Math.round(p*100)}%</b></div>`;
 return `<div class="card ar-c lk"><div class="lk-h"><b>${x.t}</b>${confChip(c)}</div>${bar(x.a,x.pa,x.na,true)}${bar(x.b,x.pb,x.nb)}<p class="ar-n">Share of holes with ${x.o}.</p></div>`}
function thruCard(D){const n=D.nr;if(n<3)return '';const L=[[0,3],[3,6],[6,9],[9,12],[12,15],[15,18]].map(([a,b])=>{const v=D.per.filter(p=>p.res.holes.length===18).map(p=>p.res.holes.slice(a,b).reduce((t,h)=>t+h.sg,0));return {l:`${a+1}–${b}`,v:inMean(v),n:v.length}});if(!L[0].n)return '';const M=Math.max(.3,...L.map(x=>Math.abs(x.v))),s=L.slice().sort((x,y)=>x.v-y.v),w=s[0],be=s[5];
 return arCard('Through the round',`<p class="pt-v">${be.v-w.v>=.4?`Strongest on holes ${be.l}, weakest on ${w.l}.`:'Steady from first hole to last.'}</p><div class="pt-strip six" style="grid-template-columns:repeat(6,1fr)" role="img" aria-label="Strokes gained by holes: ${L.map(x=>x.l+' '+sg1(x.v)).join(', ')}">${L.map(x=>{const h=Math.max(2,Math.abs(x.v)/M*34);return `<div class="${x===w&&be.v-w.v>=.4?'on':''}"><span class="u">${x.v>=.05?`<b>${sg1(x.v)}</b>`:''}<i style="height:${x.v>0?h:0}px"></i></span><span class="d"><i style="height:${x.v<0?h:0}px"></i>${x.v<.05?`<b>${sg1(x.v)}</b>`:''}</span><em>${x.l}</em></div>`}).join('')}</div>`+arNote('Strokes gained on each set of three holes, which allows for their length.'),`${L[0].n} rounds`)}
const LK_ROUNDS=5;
function linkSum(R){const T=linkTests(R).filter(x=>!x.few&&lkConf(x.z)).sort((x,y)=>Math.abs(y.z)-Math.abs(x.z)),RL=roundLinks(R).filter(x=>!x.few&&lkConf(x.z)).sort((x,y)=>Math.abs(y.z)-Math.abs(x.z));return {T,RL}}
function pfLinkCard(a,R,sid){if(R.length<LK_ROUNDS)return '';const {T,RL}=linkSum(R),t=T.filter(x=>Math.abs(x.z)>=1.96)[0],rl=RL.filter(x=>Math.abs(x.z)>=1.96)[0],b=t?[t.t,`${Math.round(t.pa*100)}% of holes, against ${Math.round(t.pb*100)}% otherwise`]:rl?[RL_T[rl.q][rl.z<0?0:1],`${tpS1(rl.ma)} against ${tpS1(rl.mb)} ${rl.u}`]:['No strong links yet','What tends to happen together in your rounds'];
 return `<button class="card ar-link" ${goA('g.links',{sid})}><span class="grow"><em class="ar-ey" style="font-style:normal">What goes together</em><b>${b[0]}</b><small>${b[1]}</small></span>${CHEV}</button>`}
def('g.links',{code:'NG50g',name:'What goes together',note:'L1. Links across the filtered rounds: what happens more often after a missed fairway, a bogey, a three-putt, a penalty or a birdie; what kind of round goes with better scoring; and strokes gained through the round. Links, not causes.',
 render(a,p){const sid=p.sid||'sk',R=rFilt(rds(sid)),bk=rbase(a,sid),D=inData(sid,bk),top=a.role==='golfer'?sgfBar(a):'';
  if(R.length<LK_ROUNDS)return SB()+H1('What goes together')+SCROLL(`<div class="pad">${top}<div class="empty" style="margin-top:80px">Links need at least ${LK_ROUNDS} rounds. ${R.length} match${R.length===1?'es':''} these filters.</div></div>`,102,'pb-tab');
  const A=linkTests(R),B=roundLinks(R),{T,RL}=linkSum(R),none=[...A,...B].filter(x=>!x.few&&!lkConf(x.z)),few=[...A,...B].filter(x=>x.few),all=[...T,...RL],k=all.filter(x=>Math.abs(x.z)>=1.96).length,es=all.length-k;
  const hero=`<div class="card ar-hero"><span class="ar-ey">${R.length} rounds</span><p class="ar-lead">${k?`${k} thing${k===1?'':'s'} in your game tend${k===1?'s':''} to go together${es?`, and ${es} more ${es===1?'is an early sign':'are early signs'}`:''}.`:es?`Only early signs so far: ${es} possible link${es===1?'':'s'}.`:'No link stands out in these rounds.'}</p><p class="ar-n" style="margin-top:6px">Links show what happens together. They don’t prove that one causes the other.</p></div>`;
  const rc=RL.map(x=>`<div class="card ar-c lk"><div class="lk-h"><b>${RL_T[x.q][x.z<0?0:1]}</b>${confChip(lkConf(x.z))}</div>${arRate([[x.a,tpS1(x.ma),`${x.na} rounds`,x.z<0?'ok':'big'],[x.b,tpS1(x.mb),`${x.nb} rounds`,x.z<0?'big':'ok']])}<p class="ar-n">Average ${x.u}.</p></div>`).join('');
  return SB()+H1('What goes together')+SCROLL(`<div class="pad">${top}${hero}${T.map(linkCard).join('')}${rc}${D.n?thruCard(D):''}${none.length?arCard('Checked, no link',`<ul class="lk-n">${none.map(x=>`<li>${x.q}${x.pa!=null?`<span>${Math.round(x.pa*100)}% vs ${Math.round(x.pb*100)}%</span>`:`<span>${tpS1(x.ma)} vs ${tpS1(x.mb)}</span>`}</li>`).join('')}</ul>`):''}${few.length?`<p class="ar-n" style="margin:12px 4px 0">${few.length} more need more rounds before they can be checked.</p>`:''}</div>`,102,'pb-tab')}});

/* ---------- sample rounds: where each missed putt finished, in line with what it left ---------- */
function puttSample(r,seed){r.holes.forEach((h,k)=>h.pos&&h.pos.forEach((p,i)=>{const n=h.pos[i+1];if(p.lie!=='G'||!n)return;const q=sxRng(5000+seed*97+k*13+i)(),q2=sxRng(9000+seed*89+k*17+i)();
  p.miss=q<(p.d>20?.56:p.d>10?.5:p.d>6?.3:.16)?'short':q2<.32?'left':'right';delete p.why;if(puttAsk(p,n)){const q3=sxRng(12000+seed*83+k*19+i)();p.why=q3<.42?'start':q3<.76?'read':'luck'}}))}
/* sample rounds saved on a phone before this version had random misses: refresh those once, leave the golfer's own rounds alone */
function puttMigrate(S0){if(!S0||S0.puttV===2)return;S0.puttV=2;if(!S0.rds||!S0.rds.sk)return;SEASON.forEach(([c,d,ctx],i)=>{if(i<6)return;const r=S0.rds.sk.find(x=>x.d===d&&x.course===COURSES[c].n&&x.sbs&&(x.ctx||{}).event===ctx.event&&!x.holes.some(h=>(h.pos||[]).some(p=>p.why)));if(r)puttSample(r,i)})}
/* keep the selected area pill in view on narrow phones */
{const s=SCREENS.sg,_m=s.mount;s.mount=function(a,L){if(_m)_m.apply(this,arguments);const e=L.el.querySelector('.pf-areas'),o=e&&e.querySelector('.on');if(o)e.scrollLeft=Math.max(0,o.offsetLeft-e.offsetLeft-(e.clientWidth-o.offsetWidth)/2)}}
