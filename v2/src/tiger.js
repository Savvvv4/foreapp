/* ---------- Tiger 5 (Scott Fawcett's list of the mistakes Tiger Woods tracked) ----------
   1 bogey or worse on a par 5 · 2 double bogey or worse · 3 three-putt (3+ putts)
   4 bogey or worse when the regulation shot (or an earlier one) was played from 31–150 yd, from the tee, fairway, rough or sand, with no penalty before it; recoveries and layups don't count
   5 blown easy save: green missed, first short-game shot from the fairway or rough within 30 yd, and not up and down
   A hole can count in more than one. Target: 6 or fewer in a 4-round event, 1.5 a round.
   4 and 5 need shot-by-shot rounds; scorecard rounds count 1–3 only. */
const T5=[['p5','Par 5 bogeys','Bogey or worse on a par 5'],['dbl','Doubles','Double bogey or worse'],['3p','Three-putts','Three putts or more'],['150','Bogeys inside 150','Bogey or worse after a regulation shot from 150 yd or less (not a recovery)'],['easy','Easy saves missed','Not up and down from the fairway or rough within 30 yd']];
const T5_TARGET=1.5;
function t5Hole(h){const o={p5:h.p===5&&h.s>=6,dbl:h.s>=h.p+2,'3p':h.pt>=3,'150':null,easy:null},P=h.pos;
 if(P&&P.length){o['150']=h.s>=h.p+1&&P.some((x,i)=>i<=h.p-3&&x.lie!=='G'&&x.lie!=='X'&&x.intent!=='rec'&&x.intent!=='lay'&&x.d<=150&&x.d>30&&!P.slice(0,i).some(y=>y.pen));
  const j=P.findIndex((x,i)=>i>0&&x.lie!=='G'&&x.d<=30&&!P.slice(0,i).some(y=>y.lie==='G'));
  o.easy=j>0&&(P[j].lie==='F'||P[j].lie==='R')&&!P.slice(0,j+1).some(y=>y.pen)&&j>=h.p-2&&(P.length-j)>2}
 return o}
function t5Round(r){const c={p5:0,dbl:0,'3p':0,'150':0,easy:0},hs={p5:[],dbl:[],'3p':[],'150':[],easy:[]};let shots=true;
 r.holes.forEach((h,k)=>{const o=t5Hole(h);if(o['150']===null)shots=false;T5.forEach(([id])=>{if(o[id]){c[id]++;hs[id].push(k+1)}})});
 return {c,hs,shots,tot:T5.reduce((t,[id])=>t+c[id],0),holes:r.holes.length}}
function t5Stats(R){const L=R.map(r=>({r,...t5Round(r)})),sh=L.filter(x=>x.shots),per=id=>{const src=id==='150'||id==='easy'?sh:L;return src.length?src.reduce((t,x)=>t+x.c[id]*18/x.holes,0)/src.length:null};
 const avg={};T5.forEach(([id])=>avg[id]=per(id));const tot=T5.reduce((t,[id])=>t+(avg[id]||0),0);
 return {L,avg,tot,n:L.length,nSh:sh.length,best:L.length?Math.min(...L.map(x=>x.tot)):null}}
const t5Tone=(v,tg=T5_TARGET)=>v==null?'':v<=tg+.05?'g':v<=Math.max(tg*1.6,tg+1)?'y':'r';
/* the next target: what they average in their better third of rounds, never below Tiger's own 1.5 */
const t5Aim=T=>{const b=betterThird(T.L.map(x=>x.tot*18/x.holes));return b==null?null:Math.max(T5_TARGET,b)};
const t5f=v=>v==null?'–':v.toFixed(1);
function t5Strip(avg){return `<div class="t5-strip">${T5.map(([id,l])=>`<div><b class="disp">${t5f(avg[id])}</b><span>${l}</span></div>`).join('')}</div>`}
/* the card on the Strokes gained tab */
function pfT5Card(a,R){if(!R.length)return '';const T=t5Stats(R),aim=t5Aim(T);
 return `<div class="card pf-acard"><button class="pf-ach" ${goA('g.tiger5',{})} aria-label="Tiger 5 stats"><span class="t1">Tiger 5</span><b class="pf-sgv ${aim==null?'':'t-'+t5Tone(T.tot,aim)}">${T.tot.toFixed(1)}</b><span class="pf-chv">${CHEV}</span></button>
 <p class="t5-sub">Mistakes a round${aim==null?'':` · your better rounds: ${aim.toFixed(1)}`}</p>${t5Strip(T.avg)}</div>`}
/* the round report: one line of what happened and where */
function t5RoundCard(r){const t=t5Round(r),list=T5.filter(([id])=>t.c[id]).map(([id,l])=>`<div class="t5-rl"><span>${l}</span><b>${t.c[id]}</b><small>${t.hs[id].length>1?'Holes':'Hole'} ${t.hs[id].join(', ')}</small></div>`).join('');
 return `<div class="card" style="margin-top:12px"><div class="rcardh"><span class="t1">Tiger 5</span><b class="t5-tot">${t.tot}</b></div>${list||`<p class="t2" style="margin:2px 0 0">None of the five today.</p>`}${t.shots?'':`<p class="t3" style="margin:8px 0 0">Logged as a scorecard, so bogeys inside 150 and easy saves aren’t counted.</p>`}</div>`}
def('g.tiger5',{code:'NG50t',name:'Tiger 5',note:'L1. The five mistakes Tiger Woods tracked (via Scott Fawcett): par 5 bogeys, doubles, three-putts, bogeys inside 150 and missed easy saves. Average a round against the target of 1.5 (6 in a 4-round event), what each one cost, and a table with a column for each mistake, round by round.',
 render(a,p){const R=rFilt(rds('sk'));if(!R.length)return SB()+H1('Tiger 5')+`<div class="empty" style="margin-top:120px">No rounds match these filters</div>`;
  const T=t5Stats(R),aim=t5Aim(T),H=R.flatMap(r=>r.holes),HS=R.filter(r=>t5Round(r).shots).flatMap(r=>r.holes);
  const elig={p5:H.filter(h=>h.p===5).length,dbl:H.length,'3p':H.length,'150':HS.length,easy:HS.length},cnt={};
  T5.forEach(([id])=>{const src=id==='150'||id==='easy'?HS:H,hit=src.filter(h=>t5Hole(h)[id]);cnt[id]=hit.length});
  const zero=T.L.filter(x=>x.tot<=1).length,S2=t=>`<div class="sec"><h2 class="disp" style="margin:0;font-size:21px">${t}</h2></div>`;
  const rows=T.L.slice().sort((x,y)=>(y.r.d||'').localeCompare(x.r.d||''));
  return SB()+H1('Tiger 5')+SCROLL(`<div class="pad">${sgfBar(a)}
  <div class="card pf-acard solo" style="margin-top:0"><div class="t5-hero"><div><b class="disp ${aim==null?'':'t-'+t5Tone(T.tot,aim)}">${T.tot.toFixed(1)}</b><span>mistakes a round</span></div><div><b class="disp">${aim==null?'–':aim.toFixed(1)}</b><span>${aim==null?'your target, after 5 rounds':'in your better rounds: the next target'}</span></div>${aim!=null&&aim>T5_TARGET*4?`<div><b class="disp">${Math.min(...T.L.map(x=>x.tot*18/x.holes)).toFixed(1)}</b><span>in your best round</span></div>`:`<div><b class="disp">${T5_TARGET}</b><span>Tiger’s own target</span></div>`}</div>${trendLine(trendCalc(T.L.slice().sort((x,y)=>(x.r.d||'').localeCompare(y.r.d||'')).map(x=>x.tot*18/x.holes),false),v=>v.toFixed(1)+' a round')}${t5Strip(T.avg)}</div>
  ${S2('The five')}
  <div class="card tight t5-list">${T5.map(([id,l,d])=>`<div class="t5-row"><div class="grow"><span class="t1">${l}</span><span class="t3">${d}</span></div><div class="t5-num"><b class="disp">${t5f(T.avg[id])}</b><small>${cnt[id]} of ${elig[id]} ${id==='p5'?'par 5s':'holes'}</small></div></div>`).join('')}</div>
  ${T.nSh<T.n?`<p class="t3" style="margin:8px 4px 0">Bogeys inside 150 and easy saves come from the ${T.nSh} round${T.nSh===1?'':'s'} logged shot by shot.</p>`:''}
  ${S2('Round by round')}
  <div class="card" style="padding:4px 14px"><div class="in-tbl t5t"><b>Round</b><b>P5</b><b>Dbl</b><b>3P</b><b>150</b><b>Easy</b><b>Total</b>${rows.map(x=>`<span><button class="t5-rd" ${goA('round',{id:x.r.id,sid:'sk'})}>${dShort(x.r.d)}<small>${esc(x.r.course)}</small></button></span>${T5.map(([id])=>`<span class="${x.c[id]?'':'t5-0'}">${(id==='150'||id==='easy')&&!x.shots?'–':x.c[id]}</span>`).join('')}<span><b class="t-${t5Tone(x.tot*18/x.holes,aim||T.tot)}">${x.tot}</b></span>`).join('')}</div></div>
  <p class="t3" style="margin:8px 4px 0">A hole can count in more than one column, the way the Tiger 5 is usually kept.</p>
  <div style="height:24px"></div></div>`,102,'pb-tab')}});
/* round report */
{const RS=SCREENS.round,_r=RS.render;RS.render=function(a,p,f){const html=_r.apply(this,arguments),{r}=findR(p.id);if(!r)return html;const card=t5RoundCard(r);const i=html.indexOf('<div class="card" style="margin-top:12px"><div class="rcardh"><span class="t1">The worm</span>');return i>0?html.slice(0,i)+card+html.slice(i):html}}
