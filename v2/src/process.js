/* ================= PROCESS: was the routine kept on each shot? =================
   Asked on every shot except tap-ins (entry5.js), yes or no, whatever the result. Stored on the shot as pr (1 or 0) and prw (what slipped).
   Reads two ways: how often the process held, and what shots cost when it didn't. A lost stroke with good process is not a process problem. */
function procShots(R,bk){const out=[];R.filter(isSbs).forEach(r=>{const h0=sxH(bk);r.holes.forEach((h,k)=>sxShots(h,h0).forEach(s=>{if(s.pr!=null)out.push({...s,hole:k,r,prev:k?r.holes[k-1].s-r.holes[k-1].p:null})}))});return out}
const prPc=L=>L.length?Math.round(L.filter(s=>s.pr).length/L.length*100):null,prAv=L=>L.length?L.reduce((t,s)=>t+s.sg,0)/L.length:null;
const prTop=L=>{const c={};L.forEach(s=>{if(s.pr===0&&s.prw)c[s.prw]=(c[s.prw]||0)+1});return Object.entries(c).sort((a,b)=>b[1]-a[1])};
/* one round: the share, what it was worth, and which costly shots had nothing wrong with the process */
function procCard(r,bk){const L=procShots([r],bk);if(L.length<5)return '';const yes=L.filter(s=>s.pr),no=L.filter(s=>!s.pr),a=prAv(yes),b=prAv(no),big=L.filter(s=>s.sg<=-.4),ok=big.filter(s=>s.pr).length,top=prTop(L);
 return `<div class="card pc"><div class="rcardh"><span class="t1">Process</span><span class="t3">${yes.length} of ${L.length} shots</span></div><div class="pc-h"><b class="disp">${prPc(L)}%</b><span>of shots kept to your process</span></div><div class="pc-b"><i style="width:${prPc(L)}%"></i></div>
  <div class="pc-r"><div><small>Process kept</small><b class="${sxCls(a)}">${sx2(a)}</b><span>strokes a shot</span></div>${no.length?`<div><small>Process slipped</small><b class="${sxCls(b)}">${sx2(b)}</b><span>strokes a shot${no.length<8?', early sign':''}</span></div>`:''}</div>
  ${top.length?`<p>What slipped: ${top.slice(0,3).map(([k,n])=>`${k.toLowerCase()} <b>${n}</b>`).join(', ')}.</p>`:''}${big.length?`<p><b>${ok} of the ${big.length}</b> shots that cost you most had good process.</p>`:''}</div>`}
/* the season, on Under pressure: when it holds and when it goes */
function procSeason(R,bk){const L=procShots(R,bk);if(L.length<20)return '';const all=prPc(L),no=L.filter(s=>!s.pr),yes=L.filter(s=>s.pr),rows=[['Every shot',L],['First tee shot',L.filter(s=>!s.hole&&!s.i)],['Holes 16–18',L.filter(s=>s.hole>=15)],['After a bogey or worse',L.filter(s=>s.prev>0)],['Events',L.filter(s=>isComp(s.r))],['Putts',L.filter(s=>s.lie==='G')]].filter(x=>x[1].length),top=prTop(L);
 return arCard('Process',arTbl(['','Kept','vs all','Shots'],'1.5fr .7fr .7fr .7fr',rows.map(([l,x],i)=>{const p=prPc(x),d=p-all;return [l+(x.length<20?thinTag(x.length,20):''),`<b>${p}%</b>`,i?`<span class="${d<=-5?'neg':d>=5?'pos':''}">${d>0?'+':d<0?'−':''}${Math.abs(d)}</span>`:'–',x.length]}))
  +arNote(`${no.length?`Shots with it averaged <b>${sx2(prAv(yes))}</b> each, shots without it <b>${sx2(prAv(no))}</b> strokes gained. `:''}${top[0]?`What slips most: <b>${top[0][0].toLowerCase()}</b> (${top[0][1]}). `:''}You answer after seeing the result, so bad shots can make the process look worse than it was.`),'Your own answers')}

/* sample answers for Savdeep's rounds: weaker late in events and after a bogey, never on a round the golfer logged */
function procSample(R){R.forEach((r,ri)=>{if(!isSbs(r)||r.play||r.d>=iso(NOW)||r.holes.some(h=>h.pos.some(p=>p.pr!=null)))return;const rnd=sxRng(9100+ri*17);
 r.holes.forEach((h,k)=>sxShots(h,0).forEach(s=>{const p=h.pos[s.i];if(p.lie==='G'&&p.d<=TAP_FT)return;const v=r.rev&&r.rev.s&&r.rev.s[k+'-'+s.i],u=rnd(),w=rnd();let q=.9;if(k>=15&&isComp(r))q-=.13;if(k&&r.holes[k-1].s>r.holes[k-1].p)q-=.08;if(s.sg<-.4)q-=.14;
  p.pr=v&&v.c==='mental'?0:u<q?1:0;if(!p.pr){if(v&&v.c==='mental'&&MENTAL_D.includes(v.d))p.prw=v.d;else if(w<.85)p.prw=MENTAL_D[Math.floor(w/.85*4)]}}))})}
/* sample breaks and slopes, with the side each miss finished on, in step with the pace already recorded */
function brkSample(R){R.forEach((r,ri)=>{if(!isSbs(r)||r.play||r.d>=iso(NOW)||r.holes.some(h=>h.pos.some(p=>p.br)))return;const rnd=sxRng(5200+ri*19);
 r.holes.forEach(h=>h.pos.forEach((p,i)=>{if(p.lie!=='G'||p.d<=TAP_FT)return;const n=h.pos[i+1],u=rnd(),v=rnd(),w=rnd(),low=rnd()<.68;p.sl=p.miss==='short'?(u<.5?'U':u<.8?'F':'D'):p.miss==='long'?(u<.52?'D':u<.8?'F':'U'):(u<.33?'U':u<.67?'F':'D');p.br=v<.22?'S':v<.62?'L':'R';
  if(!n||!p.miss)return;const sd=p.miss==='left'||p.miss==='right'?p.miss:p.br==='S'?(w<.5?'left':'right'):(p.br==='L')===low?'left':'right',o=(p.miss==='left'||p.miss==='right')&&n.d===1?60:12+Math.round(w*22);
  if((p.miss==='left'||p.miss==='right')&&p.br!=='S')p.br=(sd==='left')===low?'L':'R';n.an=p.miss==='short'?(sd==='left'?180+o:180-o):(sd==='left'?360-o:o)}))})}
const extraSample=R=>{procSample(R);brkSample(R)};
{const _e=enrichSample;enrichSample=function(R){_e(R);extraSample(R)}}
{const RS=SCREENS.round,_r=RS.render;RS.render=function(a,p,f){const html=_r.apply(this,arguments),{r}=findR(p.id);if(!r||!isSbs(r))return html;const c=procCard(r,rbase(a,'sk')),i=html.indexOf('<div class="card" style="margin-top:12px"><div class="rcardh"><span class="t1">The worm</span>');return c&&i>0?html.slice(0,i)+c+html.slice(i):html}}
