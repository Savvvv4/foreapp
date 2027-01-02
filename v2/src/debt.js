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
const DEBT_BTN=`<button class="pf-dbt" ${goA('g.debt',{})}>shot debt</button>`;
function debtLine(cat,DB,sg){if(!DB)return '';const p=DB.paid[cat],u=DB.ran[cat],L=[];
 if(p>=.1){const src=Object.entries(DB.pair).filter(([k])=>k.startsWith(cat+'>')).sort((x,y)=>y[1]-x[1])[0],from=src?DEBT_L[src[0].split('>')[1]]:'earlier shots';
  L.push(`Includes ${p.toFixed(1)} a round of ${DEBT_BTN} from your ${from}.${sg!=null?` Without it: <b>${sg1(sg+p)}</b>`:''}`)}
 if(u>=.1){const to=Object.entries(DB.pair).filter(([k])=>k.endsWith('>'+cat)).sort((x,y)=>y[1]-x[1])[0],paidBy=to?DEBT_L[to[0].split('>')[0]]:'later shots';
  L.push(`Your ${DEBT_L[cat]} ran up ${u.toFixed(1)} a round of ${DEBT_BTN}, paid by your ${paidBy}.${sg!=null?` With it: <b>${sg1(sg-u)}</b>`:''}`)}
 return L.length?`<div class="pf-debt">${L.map(x=>`<p>${x}</p>`).join('')}</div>`:''}
/* in a hole's shot list */
function debtNote(s,pairs){const o=pairs.find(p=>p.to.hole===s.hole&&p.to.i===s.i),i=pairs.find(p=>p.from.hole===s.hole&&p.from.i===s.i);
 return [o&&o.amt>=.05?`Ran up ${o.amt.toFixed(2)} of shot debt`:'',i&&i.amt>=.05?`Includes ${i.amt.toFixed(2)} of shot debt from the ${i.to.i===0&&i.to.cat==='ott'?'tee shot':DEBT_1[i.to.cat]}`:''].filter(Boolean).join(' · ')}
def('g.debt',{lvl:'sheet',short:true,code:'NG50d',name:'Shot debt',note:'L2. What shot debt is: the loss on a shot caused by the shot before, moved back to the shot that caused it.',
 render(){return SHEET('Shot debt',`<p class="t2" style="font-size:15px;line-height:1.5;margin:0 4px 12px">Some shots lose strokes because of the shot before. Shot debt moves that loss back to the shot that caused it, so each part of your game shows what it really cost.</p>
  <div class="card tight dbt-list"><div><b>A punch-out or a forced layup</b><span>The loss goes to the shot that put you in trouble, usually the tee shot.</span></div><div><b>A chip from a short-sided spot</b><span>The loss goes to the approach that left it there.</span></div></div>
  <p class="t3" style="margin:12px 4px 0;line-height:1.45">Only losses move, and your total never changes. Strokes gained on each card stays the standard number, so it still compares with tour stats. Short-sided chips need the pin position, which Advanced rounds record.</p>`)}});
