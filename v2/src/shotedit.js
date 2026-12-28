/* ---------- EDIT ONE SHOT (from the round report's hole story) ----------
   Tap a shot: fix where it was played from, the distance, the club, where it finished, a penalty, and for putts where it finished. Saving rebuilds that hole's score and putts from its shots; strokes gained, reviews and every analysis follow. */
const SE_LIES=[['F','Fairway'],['R','Rough'],['S','Bunker'],['X','Trees'],['G','Green']];
const SE_SIDES=[['L','Left'],['R','Right'],['SH','Short'],['LG','Long']];
ACT.shotEd=(a,arg)=>{if(a.role!=='golfer'){a.toast('Only the player can edit their shots');return}const [id,h,i]=arg.split('|');a.open('g.shotEdit',{id,h:+h,i:+i})};
def('g.shotEdit',{lvl:'sheet',code:'NG24e',name:'Edit a shot',note:'L2 sheet. Fix one shot from the round report: lie and distance, club, where it finished, penalty, and for putts how it missed and why. Saving rebuilds the hole.',
 init(p){const {r}=findR(p.id),P=r.holes[p.h].pos,x=P[p.i],nx=P[p.i+1];return {lie:x.lie,d:String(x.d),club:x.club||'',pen:String(x.pen||0),miss:x.miss||'',why:x.why||'',side:nx&&nx.side?nx.side:''}},
 render(a,p,f){const {r}=findR(p.id);if(!r)return SHEET('Edit a shot','<p class="t2">This round no longer exists.</p>');
  const h=r.holes[p.h],P=h.pos,last=p.i===P.length-1,tee=p.i===0,putt=f.lie==='G',nx=P[p.i+1],
   chips=(k,L,cur)=>`<div class="se-chips">${L.map(([v,l])=>`<button class="${cur===v?'on':''}" data-set="${k}=${cur===v&&k!=='lie'?'':v}" aria-pressed="${cur===v}">${l}</button>`).join('')}</div>`,
   lab=t=>`<div class="lbl" style="margin:16px 2px 8px">${t}</div>`;
  let body=`<p class="t2" style="margin:0 2px 4px">Hole ${p.h+1} · par ${h.p} · ${tee?'tee shot':putt?`putt ${P.slice(0,p.i+1).filter(x=>x.lie==='G').length}`:`shot ${p.i+1}`}</p>`;
  if(!tee)body+=lab('Played from')+chips('lie',SE_LIES,f.lie)+lab(putt?'Length of the putt (ft)':'Distance to the hole (yd)')+`<input class="input" data-f="d" inputmode="numeric" value="${esc(f.d)}" aria-label="Distance">`;
  else body+=`<p class="t3" style="margin:6px 2px 0">From the tee, ${P[0].d} yd.</p>`;
  if(!putt)body+=lab('Club')+`<div class="se-chips scroll">${['',...CLUBS].map(c=>`<button class="${f.club===c?'on':''}" data-set="club=${c}">${c||'Not set'}</button>`).join('')}</div>`;
  if(!putt&&nx&&nx.lie!=='G')body+=lab('Where it finished')+chips('side',SE_SIDES,f.side);
  if(putt&&!last){const c={lie:'G',d:+f.d,miss:f.miss,why:f.why,next:nx},k=f.miss?puttCall(c):null;body+=lab('Where it finished')+chips('miss',c.d<LAG_FT&&nx&&nx.d===1?[['short','Short'],['left','Past, left'],['right','Past, right']]:[['short','Short'],['long','Past']],c.d<LAG_FT&&nx&&nx.d===1?f.miss:f.miss&&f.miss!=='short'?'long':f.miss)+(puttAsk(c,nx)?lab('Good pace. What kept it out?')+chips('why',PT_WHY.map(x=>[x[0],x[1]]),f.why==='stroke'?'start':f.why):k&&k.k!=='line'?`<p class="t3" style="margin:12px 2px 0">${k.k==='speed'?`Counts as <b>speed</b>: ${k.dir==='short'?'it never reached the hole':`it finished ${nx.d} ft past`}.`:`Counts as a <b>good putt</b>: it finished within 10% of its length.`}</p>`:'')}
  if(!putt)body+=lab('Penalty')+chips('pen',[['0','None'],['1','1 stroke'],['2','2 strokes']],f.pen);
  return SHEET('Edit a shot',body,`<button class="btn w" data-act="shotSave">Save</button>`)},
 mount(a,L){const c=L.el.querySelector('.se-chips.scroll .on');if(c)c.scrollIntoView({inline:'center',block:'nearest'})}});
ACT.shotSave=(a,_,L)=>{const p=L.p,f=L.f,{r}=findR(p.id);if(!r)return;const h=r.holes[p.h],P=h.pos.map(x=>({...x})),x=P[p.i],d=Math.round(+f.d);
 if(p.i>0){if(!(d>0)||d>700){a.toast('Enter a distance');return}x.lie=f.lie;x.d=d}
 if(x.lie!=='G'){if((f.club||undefined)!==x.club)delete x.ca;x.club=f.club||undefined;x.pen=+f.pen||0;if(!x.pen)delete x.hz;delete x.miss;delete x.why;if(P[p.i+1]&&P[p.i+1].lie!=='G'){if((P[p.i+1].side||'')!==(f.side||''))delete P[p.i+1].z;if(f.side)P[p.i+1].side=f.side;else delete P[p.i+1].side}}
 else{delete x.club;x.pen=0;if(p.i<P.length-1){x.miss=f.miss||undefined;x.why=puttAsk({lie:'G',d,miss:f.miss},P[p.i+1])&&f.why||undefined}}
 commit(()=>{Object.assign(h,sxHoleFromPos(P,h.p))});a.back();a.toast('Shot updated')};
