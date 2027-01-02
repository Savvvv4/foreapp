/* ---------- SHOT DEBT ----------
   Some shots lose strokes because of the shot before. Shot debt moves that loss back to the shot that caused it.
   v1, clear-cut cases only:
   1 a recovery (trees, or played as a recovery), or a layup forced on a par 3 or 4 → the shot that put the ball there
   2 a greenside shot after an approach that finished short-sided (pin not in the centre) → that approach
   Only losses move. Totals never change; strokes only move between areas. */
const DEBT_L={ott:'tee shots',app:'approaches',arg:'greenside shots',putt:'putts'};
const DEBT_1={ott:'tee shot',app:'approach',arg:'greenside shot',putt:'putt'};
function debtPairs(r,res){const out=[];if(!isSbs(r))return out;
 res.shots.forEach(s=>{if(!s.i||s.sg>=0||s.cat==='putt')return;const h=r.holes[s.hole],prev=res.shots.find(x=>x.hole===s.hole&&x.i===s.i-1);if(!prev||prev.pen)return;
  const it=intentOf(s,h.p),r1=s.cat!=='arg'&&(it==='rec'||s.lie==='X'||(it==='lay'&&h.p<=4)),r2=s.cat==='arg'&&prev.cat==='app'&&h.pin&&h.pin.s!=='C'&&shortSided(prev,h);
  if(r1||r2)out.push({from:s,to:prev,amt:-s.sg,why:r1?(s.lie==='X'||it==='rec'?'recovery':'layup'):'short-sided'})});
 return out}
/* per round, across the filtered rounds: what each area paid for others, and ran up for others */
function debtAvg(R,bk){const h0=sxH(bk),paid={ott:0,app:0,arg:0,putt:0},ran={ott:0,app:0,arg:0,putt:0},pair={};const n=rN(R.filter(isSbs))||1;
 R.filter(isSbs).forEach(r=>{const res=sxRound(r,h0);debtPairs(r,res).forEach(p=>{paid[p.from.cat]+=p.amt/n;ran[p.to.cat]+=p.amt/n;const k=p.from.cat+'>'+p.to.cat;pair[k]=(pair[k]||0)+p.amt/n})});
 return {paid,ran,pair}}
/* opens the page for whoever is being looked at, so a coach never lands on someone else's */
const DEBT_BTN=`<button class="pf-dbt" data-act="debtGo">shot debt</button>`;
ACT.debtGo=a=>a.open('g.debt',{sid:a.top().p.sid||'sk'});
/* an area with its debts counted: what others ran up on it comes out, what it ran up on others goes in */
const debtNet=(DB,k,sg)=>sg+DB.paid[k]-DB.ran[k];
function debtLine(cat,DB,sg){if(!DB)return '';const p=DB.paid[cat],u=DB.ran[cat],L=[],at=e=>Object.entries(DB.pair).filter(e).sort((x,y)=>y[1]-x[1])[0];
 if(p>=.1){const s=at(([k])=>k.startsWith(cat+'>'));L.push(`Includes ${p.toFixed(1)} a round of ${DEBT_BTN} from your ${s?DEBT_L[s[0].split('>')[1]]:'earlier shots'}.`)}
 if(u>=.1){const s=at(([k])=>k.endsWith('>'+cat));L.push(`Your ${DEBT_L[cat]} ran up ${u.toFixed(1)} a round of ${DEBT_BTN}, paid by your ${s?DEBT_L[s[0].split('>')[0]]:'later shots'}.`)}
 if(L.length&&sg!=null)L[L.length-1]+=` With it counted: <b>${sg1(debtNet(DB,cat,sg))}</b>`;
 return L.length?`<div class="pf-debt">${L.map(x=>`<p>${x}</p>`).join('')}</div>`:''}
/* the card on the tab: the parts of the game that read differently once each loss sits with the shot that caused it */
function pfDebtCard(RS,bk,g,sid){if(!g)return '';const DB=debtAvg(RS,bk),moved=CATS.reduce((t,[k])=>t+DB.ran[k],0),L=CATS.map(([k,l])=>[l,g[k],debtNet(DB,k,g[k])]).filter(x=>sg1(x[1])!==sg1(x[2]));
 return `<div class="card pf-acard"><button class="pf-ach" ${goA('g.debt',{sid})} aria-label="Shot debt"><span class="t1">Shot debt</span><b class="pf-sgv">${moved.toFixed(1)}</b><span class="pf-chv">${CHEV}</span></button>
  <p class="t5-sub">${moved<.05?'No shot paid for the one before it in these rounds.':'Strokes a round lost on one shot but caused by the one before'}</p>${L.length?`<div class="sd-l">${L.map(([l,s,d])=>`<div><span>${l}</span><em>${sg1(s)}</em><i>→</i><b class="${d>s?'sgp':'sgn'}">${sg1(d)}</b></div>`).join('')}</div>`:''}</div>`}
/* in a hole's shot list */
function debtNote(s,pairs){const o=pairs.find(p=>p.to.hole===s.hole&&p.to.i===s.i),i=pairs.find(p=>p.from.hole===s.hole&&p.from.i===s.i);
 return [o&&o.amt>=.05?`Ran up ${o.amt.toFixed(2)} of shot debt`:'',i&&i.amt>=.05?`Includes ${i.amt.toFixed(2)} of shot debt from the ${i.to.i===0&&i.to.cat==='ott'?'tee shot':DEBT_1[i.to.cat]}`:''].filter(Boolean).join(' · ')}
def('g.debt',{code:'NG50d',name:'Shot debt',note:'L1. The loss on a shot caused by the shot before, moved back to the shot that caused it: each part of the game as standard strokes gained and with debt counted, who pays for whom, and the biggest debts.',
 render(a,p){const sid=p.sid||'sk',me=a.role==='golfer',R=rFilt(rds(sid)),RS=R.filter(isSbs),bk=rbase(a,sid),how=arCard('How it works',`<p class="ar-n" style="margin:0 0 10px">Some shots lose strokes because of the shot before. Shot debt moves that loss back to the shot that caused it.</p><div class="dbt-list"><div><b>A punch-out or a forced layup</b><span>The loss goes to the shot that put you in trouble, usually the tee shot.</span></div><div><b>A chip from a short-sided spot</b><span>The loss goes to the approach that left it there. Needs the pin, so it comes from Advanced rounds.</span></div></div><p class="ar-n">Only losses move, and the total never changes.</p>`),bar=me?sgfBar(a):'';
  if(!RS.length)return SB()+H1('Shot debt')+SCROLL(`<div class="pad">${bar}<div class="card ar-c">${arNote('Shot debt comes from rounds logged shot by shot.')}</div>${how}</div>`,102,'pb-tab');
  const DB=debtAvg(RS,bk),g=Object.fromEntries(CATS.map(([k])=>[k,inMean(RS.map(r=>sg18(r,bk)[k]))])),moved=CATS.reduce((t,[k])=>t+DB.ran[k],0),h0=sxH(bk),big=RS.flatMap(r=>debtPairs(r,sxRound(r,h0)).map(q=>({...q,r}))).sort((x,y)=>y.amt-x.amt).slice(0,5),P=Object.entries(DB.pair).filter(x=>x[1]>=.05).sort((x,y)=>y[1]-x[1]);
  const hero=`<div class="card ar-hero"><span class="ar-ey">${RS.length} shot-by-shot round${RS.length===1?'':'s'}</span><div class="ar-big"><b class="disp">${moved.toFixed(1)}</b><span>strokes a round caused<br>by the shot before</span></div></div>`;
  return SB()+H1('Shot debt')+SCROLL(`<div class="pad">${bar}${hero}${arCard('What it really cost',arTbl(['','Standard','With debt'],'1.6fr .9fr .9fr',CATS.map(([k,l])=>[l,sg1(g[k]),`<b>${arSG(debtNet(DB,k,g[k]))}</b>`])),'A round')}
   ${P.length?arCard('Who pays for whom',P.map(([k,v])=>{const [f,t]=k.split('>');return `<div class="sd-p"><span><b>${cap1(DEBT_L[t])}</b> ran it up</span><span>${f===t?'a later one paid':DEBT_L[f]+' paid'}</span><b>${v.toFixed(1)}</b></div>`}).join(''),'A round'):''}
   ${big.length?arCard('Biggest debts',big.map(q=>row('',sxDesc(q.to,q.r)[0],`Cost ${q.amt.toFixed(1)} on the next shot · hole ${q.to.hole+1} · ${fdate(q.r.d)}`,CHEV,goA('round',{id:q.r.id,sid}))).join('')).replace('card ar-c','card ar-c tight ar-cost'):''}${how}</div>`,102,'pb-tab')}});
