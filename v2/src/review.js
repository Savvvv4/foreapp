/* ==========================================================================
   SHOT REVIEW SYSTEM (22 Dec 2026) — spec: claude/fore-shot-review-system.md
   Yardages, plays-like distance, club prediction and match, shot intent
   (going for the green / layup / recovery), why greens were missed, the four
   causes (Decision · Swing · Luck · Mental), the post-round review and the debrief.
   Everything here is derived on read; rounds store only what the golfer entered.
   ========================================================================== */

/* ---------- yardages: carry per club, date-stamped ---------- */
const YD_DEF=CLUB_YD.map(y=>y-Math.round(y*.035));
const yardHist=c=>((S.yard||{})[c])||null;
function yardOf(c,date){const H=yardHist(c);if(H&&H.length){const d=date||'9999';const x=H.filter(e=>e.from<=d).pop()||H[0];return x.carry}const j=CLUBS.indexOf(c);return j<0?null:S.rds?Math.round(YD_DEF[j]*golferFit('sk').drv/YD_DEF[0]):YD_DEF[j]}
const yardSet=()=>!!(S.yard&&Object.keys(S.yard).length);

/* ---------- wind and plays-like distance ---------- */
const WSTR={calm:0,breezy:2,windy:3};
const WTAB={into:[0,.05,.10,.15],down:[0,-.03,-.05,-.08]};
const WLAB={calm:'Calm',into:'Into',down:'Down',lr:'Left to right',rl:'Right to left'};
function playsLike(d,wind,str){if(!wind||!str||!WTAB[wind])return d;return Math.round(d*(1+WTAB[wind][str]))}
const roundWind=r=>WSTR[(r&&r.ctx&&r.ctx.wind)||'calm']||0;
const holeWs=(h,r)=>!h||!h.wind?0:(h.ws||roundWind(r)||1);

/* ---------- club prediction: the club whose carry is nearest the plays-like number ---------- */
function clubPredict(d,lie,i,par,wind,str,date){if(i===0&&par>3)return 'Driver';if(lie==='S'&&d<=40)return '58°';if(d<=45)return d<=25?'58°':'54°';
 const need=playsLike(d,wind,str)+(lie==='R'?5:lie==='S'?8:0);let b=null,bd=1e9;CLUBS.forEach(c=>{if(c==='Driver')return;const t=Math.abs(yardOf(c,date)-need);if(t<bd){bd=t;b=c}});return b}

/* ---------- shot intent: green, layup or recovery ---------- */
const REACH=()=>Math.max(...['3-wood','5-wood'].map(c=>yardOf(c)))+20;
const intentAsk=(lie,i,par)=>lie==='X'||lie==='S'||lie==='R'||(par===5&&i===1);
function intentGuess(lie,d,i,par){if(lie==='X')return 'rec';if(d>REACH())return 'lay';if(par===5&&i===1&&d>REACH()-10)return 'lay';return 'green'}
const intentOf=(s,par)=>s.intent||(s.cat!=='app'?null:intentGuess(s.lie,s.d,s.i,par));
const INT_L={green:'Green',lay:'Layup',rec:'Recovery'};

/* ---------- why a green in regulation was missed ---------- */
function girReason(h){const P=h.pos,reg=h.p-2;if(h.s-h.pt<=reg)return null;const sw=P.filter(x=>x.lie!=='G');
 for(let i=1;i<sw.length&&i<=reg;i++){const it=sw[i].intent||intentGuess(sw[i].lie,sw[i].d,i,h.p);if(it==='rec')return 'tee';if(it==='lay'&&h.p===4)return 'tee'}
 if(P[0].pen&&h.p>3)return 'tee';
 const lay=sw.slice(1,reg+1).some((x,i)=>(x.intent||intentGuess(x.lie,x.d,i+1,h.p))==='lay');if(lay)return 'lay';return 'app'}

/* ---------- club match ---------- */
function clubMatch(s,h,r){if(!s.club||s.ca||s.lie==='G'||s.lie==='T'&&h.p>3||s.d<=45)return null;const carry=yardOf(s.club,r.d);if(!carry)return null;
 const need=playsLike(s.d,h.wind,holeWs(h,r))+(s.lie==='R'?5:s.lie==='S'?8:0),tol=Math.max(4,carry*.04);return {need,carry,cls:carry<need-tol?'under':carry>need+tol?'over':'match'}}
const shortSided=(s,h)=>{const n=s.next;if(!n||n.lie==='G'||!h.pin||!n.side)return false;const P=h.pin;return (P.s==='L'&&n.side==='L')||(P.s==='R'&&n.side==='R')||(P.d==='F'&&n.side==='SH')||(P.d==='B'&&n.side==='LG')};

/* ---------- the four causes ---------- */
const CAUSE={plan:['As planned',''],decision:['Decision',['Club','Target','Wind read','Shot choice','Read']],swing:['Swing',['Strike','Start line','Curve','Distance','Speed','Stroke']],luck:['Luck',['Bad lie','Bad bounce','Gust','Mud ball']],mental:['Mental',['Rushed','Doubted it','Distracted','Nerves']]};
const CAUSE_K=['decision','swing','luck','mental'];
/* what can go wrong depends on the shot: a wedge has no start line, a putt has no gust */
function shotKind(s,h){if(s.lie==='G')return 'putt';if(s.lie==='X'||s.intent==='rec')return 'rec';if(s.lie==='T'&&h.p>3)return 'tee';if(s.d<=30)return s.lie==='S'?'bunker':'chip';if(s.intent==='lay')return 'lay';return s.d<=110?'wedge':'full'}
const KIND_L={tee:'tee shot',full:'approach',wedge:'wedge',lay:'layup',chip:'chip',bunker:'bunker shot',rec:'recovery',putt:'putt'};
const MENTAL_D=['Rushed','Doubted it','Distracted','Nerves'];
const DET={
 tee:{decision:['Club','Target','Shot shape'],swing:['Contact','Double cross','Overcurve'],luck:['Bad bounce','Bad lie'],mental:MENTAL_D},
 full:{decision:['Club','Target','Shot choice'],swing:['Contact','Double cross','Overcurve'],luck:['Bad lie','Bad bounce','Mud ball'],mental:MENTAL_D},
 wedge:{decision:['Club','Target','Shot choice'],swing:['Contact','Distance control','Trajectory'],luck:['Bad lie','Bad bounce'],mental:MENTAL_D},
 lay:{decision:['Club','Target','Layup distance'],swing:['Contact','Double cross','Overcurve'],luck:['Bad lie','Bad bounce'],mental:MENTAL_D},
 chip:{decision:['Shot choice','Landing spot','Club'],swing:['Contact','Distance control'],luck:['Bad lie','Bad bounce'],mental:MENTAL_D},
 bunker:{decision:['Shot choice','Landing spot'],swing:['Contact','Distance control'],luck:['Plugged','Bad lie','Bad bounce'],mental:MENTAL_D},
 rec:{decision:['Too ambitious','Target'],swing:['Contact','Shape'],luck:['Hit a branch','Bad lie'],mental:MENTAL_D},
 putt:{decision:['Read'],swing:['Speed','Start line'],luck:['Bumpy green','Lip-out'],mental:MENTAL_D}};
const DET_ALIAS={Strike:'Contact',Stroke:'Start line',Gust:'Bad lie','Bad break':'Bad lie',Curve:'Overcurve',Distance:'Distance control'};
/* the golfer's stock shape (for their playing hand): which side is an overcurve and which a double cross */
const stockShape=()=>S.shape||'straight',leftH=()=>S.hand==='L';
const curveOf=side=>{const sh=stockShape();if(sh==='straight'||(side!=='L'&&side!=='R'))return '';return ((sh==='draw')===(side==='L'))!==leftH()?'Overcurve':'Double cross'};
const causeName=(c,kind)=>c==='swing'&&kind==='putt'?'Stroke':c==='plan'?'As planned':CAUSE[c][0];
const detFit=(d,kind,c)=>{if(!d||!DET[kind][c])return '';const L=DET[kind][c];return L.includes(d)?d:L.includes(DET_ALIAS[d])?DET_ALIAS[d]:(d==='Distance'||d==='Distance control')&&L.includes('Contact')?'Contact':''};
/* suggested cause, first rule wins (spec 3.6). Mental is never suggested. */
function sugCause(s,h,r){const g=sugCause0(s,h,r);if(!g||g[0]==='plan')return g;return [g[0],detFit(g[1],shotKind(s,h),g[0])]}
function sugCause0(s,h,r){const n=s.next;
 if(s.lie==='G'){const c=puttCall(s);return !c||c.k==='holed'||c.k==='line'?null:c.k==='lag'?['plan','']:{speed:['swing','Speed'],start:['swing','Start line'],read:['decision','Read'],luck:['luck','Lip-out']}[c.k]}
 if(!n)return null;const m=clubMatch(s,h,r),ws=holeWs(h,r),side=n.side;
 if(n.lie==='G'||(n.lie==='F'&&s.lie==='T'))return ['plan',''];
 if(s.lie==='T'&&h.p>3&&(n.lie==='X'||s.pen)&&(side==='L'||side==='R'))return ['swing',curveOf(side)];
 if(m){if((m.cls==='under'&&side==='SH')||(m.cls==='over'&&side==='LG'))return ['decision','Club'];
  if(shortSided(s,h)&&h.pin&&h.pin.s!=='C')return ['decision','Target'];
  if(m.cls==='match'&&(side==='SH'||side==='LG'))return ['swing',s.d<=110?'Distance control':'Contact'];
  if(m.cls==='match'&&(side==='L'||side==='R')&&s.d>110)return ['swing',curveOf(side)]}
 else if(shortSided(s,h)&&h.pin&&h.pin.s!=='C')return ['decision','Target'];
 return null}

/* ---------- which shots to review (max 5): flagged first, then the biggest losses against your own level ---------- */
function ownH(R0){const R=(R0||rds('sk')).filter(isSbs).slice(-10);if(!R.length)return 0;const sh=[];R.forEach(r=>sxRound(r,0).shots.forEach(x=>sh.push(x)));return Math.max(-5,sxEquiv(sh,null))}
const shotKey=s=>s.hole+'-'+s.i;
function reviewPicks(r,h){const own=sxRound(r,h!=null?h:ownH()),out=[];
 own.shots.forEach(s=>{const h=r.holes[s.hole];if(s.cat==='app'&&intentOf(s,h.p)==='rec')return;
  let sg=s.sg;const nx=own.shots.find(x=>x.hole===s.hole&&x.i===s.i+1);if(nx&&nx.cat==='app'&&intentOf(nx,h.p)==='rec')sg+=nx.sg;
  if(s.flag||s.pen||sg<=-.4)out.push({...s,sgOwn:sg,rec:nx&&nx.cat==='app'&&intentOf(nx,h.p)==='rec'?nx:null})});
 return out.sort((a,b)=>(b.flag?1:0)-(a.flag?1:0)||a.sgOwn-b.sgOwn).slice(0,5).sort((a,b)=>a.hole-b.hole||a.i-b.i)}
/* cause for a picked shot: what the golfer said, else the suggestion */
const causeOf=(r,s)=>{const v=((r.rev||{}).s||{})[shotKey(s)];if(v)return {...v,d:v.c==='plan'?'':detFit(v.d,shotKind(s,r.holes[s.hole]),v.c)||'',src:v.src||'player'};const g=sugCause(s,r.holes[s.hole],r);return g?{c:g[0],d:g[1],src:'suggested'}:null};

/* ---------- describing a shot in words ---------- */
const SIDE_W={L:'left',R:'right',SH:'short',LG:'long'};
function shotWords(s,r){const h=r.holes[s.hole],n=s.next,w=[];
 const from=s.lie==='T'?(h.p===3?`Tee shot, ${s.d} yd`:`Tee shot, par ${h.p}`):s.lie==='G'?`Putt from ${s.d} ft`:`${LIEN[s.lie]}, ${s.d} yd`;
 if(s.club)w.push(s.club);if(h.pin&&s.lie!=='G'&&s.lie!=='T')w.push('pin '+(h.pin.d==='F'?'front':h.pin.d==='B'?'back':'middle')+(h.pin.s==='C'?'':' '+(h.pin.s==='L'?'left':'right')));
 let res='';if(s.lie==='G')res=n?PT_END(s):'holed';else if(!n)res='holed';else if(n.lie==='G')res=`on the green, ${n.d} ft`;else res=`${LIEN[n.lie].toLowerCase()}${n.side?', '+SIDE_W[n.side]:''}${s.pen?', penalty':''}`;
 const kind=shotKind(s,h),title=s.lie==='G'?`${s.d} ft putt`:s.lie==='T'&&h.p>3?(s.club?`${s.club} off the tee`:`Tee shot on a par ${h.p}`):`${s.d} yd from the ${{T:'tee',F:'fairway',R:'rough',S:'bunker',X:'trees'}[s.lie]||LIEN[s.lie].toLowerCase()}`,
  ctx2=s.lie==='T'&&h.p>3?'':w.join(' · '),
  res2=s.lie==='G'?(n?`${PT_END(s).replace(/^./,x=>x.toUpperCase())}, leaving ${n.d} ft`:'Holed'):!n?'Holed':n.lie==='G'?`On the green, ${n.d} ft`:`${{F:'Fairway',R:'Rough',S:'Bunker',X:'Trees'}[n.lie]||LIEN[n.lie]}${n.side?', '+SIDE_W[n.side]:''}${n.lie==='G'?'':`, ${n.d} yd`}${s.pen?' · penalty':''}`;
 return {from,ctx:w.join(' · '),res,kind,title,ctx2,res2}}

/* ---------- POST-ROUND REVIEW ---------- */
def('g.review',{code:'NG24r',name:'What happened?',note:'L1, straight after saving a round. Up to 5 shots that cost the most (and any you flagged). One tap each: As planned, Decision, Swing, Luck or Mental, with an optional detail. Suggestions are pre-filled; Looks right confirms them all.',
 init:p=>({sel:{},det:{}}),
 render(a,p,f){const {r}=findR(p.id);if(!r)return SB()+H1('What happened?');const picks=reviewPicks(r),bk=rbase(a,'sk');
  const cards=picks.map((s,n)=>{const k=shotKey(s),h=r.holes[s.hole],g=sugCause(s,h,r),saved=((r.rev||{}).s||{})[k],W=shotWords(s,r),kind=W.kind,cur=f.sel[k]!==undefined?f.sel[k]:saved?saved.c:g?g[0]:null,det0=f.det[k]!==undefined?f.det[k]:saved?saved.d:g?g[1]:'',det=cur&&cur!=='plan'?detFit(det0,kind,cur):'',sug=g&&f.sel[k]===undefined&&!saved,nx=s.next;
   return `<div class="card rv2"><div class="rv2-top"><span class="rv2-e">Hole ${s.hole+1} · ${KIND_L[kind]}</span>${s.flag?`<span class="rv-flag">${ic('flag',11,2.6)}You flagged it</span>`:''}<b class="sgn">${sx2(s.sgOwn)}</b></div>
    <div class="rv2-shot"><div class="rv2-row"><i style="background:${LIEC[s.lie]||'var(--muted2)'}"></i><div><b>${W.title}</b>${W.ctx2?`<span>${W.ctx2}</span>`:''}</div></div>
     <div class="rv2-row res"><i style="background:${nx?LIEC[nx.lie]||'var(--muted2)':'var(--ink)'}"></i><div><b>${W.res2}</b>${s.rec?`<span>Then a recovery, ${sx2(s.rec.sg)}</span>`:''}</div></div></div>
    <p class="rv2-q">What happened?</p>
    <div class="rv2-c">${['plan',...CAUSE_K].map(c=>`<button class="${cur===c?'on':''} ${c}" data-act="rvC" data-arg="${k}|${c}" aria-pressed="${cur===c}"><i></i>${causeName(c,kind)}${sug&&cur===c?'<small>Suggested</small>':''}</button>`).join('')}</div>
    ${cur&&cur!=='plan'?`<div class="rv2-d"><span>What exactly? <em>Optional</em></span><div>${DET[kind][cur].map(d=>`<button class="${det===d?'on':''}" data-act="rvD" data-arg="${k}|${d}" aria-pressed="${det===d}">${d}</button>`).join('')}</div></div>`:''}</div>`}).join('');
  return SB()+H1('What happened?',`<button class="cbtn" data-act="rvLater" data-arg="${r.id}" aria-label="Later">${ic('x',18,2.4)}</button>`)+SCROLL(`<div class="pad"><p class="rv-intro">${picks.length?`The ${picks.length===1?'shot':picks.length+' shots'} that cost you most against your own level. Suggestions come from your numbers; change any that are wrong.`:'Nothing cost you much today. No review needed.'}</p>${cards}
   <div class="rv-acts"><button class="btn w" data-act="rvSave" data-arg="${r.id}">${picks.length?'Looks right':'See your round'}</button>${picks.length?`<button class="btn w ghost" data-act="rvLater" data-arg="${r.id}">Later</button>`:''}</div></div>`,102,'pb-tab')}});
ACT.rvC=(a,arg,L)=>{const [k,c]=arg.split('|');L.f.sel[k]=c;L.f.det[k]='';a.paint(L)};
ACT.rvD=(a,arg,L)=>{const [k,d]=arg.split('|');L.f.det[k]=L.f.det[k]===d?'':d;a.paint(L)};
ACT.rvSave=(a,id,L)=>{const {r}=findR(id);if(!r)return;const picks=reviewPicks(r);commit(()=>{r.rev=r.rev||{s:{}};picks.forEach(s=>{const k=shotKey(s),g=sugCause(s,r.holes[s.hole],r),c=L.f.sel[k]!==undefined?L.f.sel[k]:(r.rev.s[k]||{}).c||(g&&g[0]),d=L.f.det[k]!==undefined?L.f.det[k]:(r.rev.s[k]||{}).d||(g&&g[1])||'';if(c)r.rev.s[k]={c,d:c==='plan'?'':detFit(d,shotKind(s,r.holes[s.hole]),c),src:L.f.sel[k]!==undefined?'player':(r.rev.s[k]||{}).src||'suggested'}});r.rev.done=true});S.inRevealNext=true;a.replace('round',{id,sid:'sk'});S.inRevealNext=false};
ACT.rvLater=(a,id)=>{S.inRevealNext=true;a.replace('round',{id,sid:'sk'});S.inRevealNext=false;a.toast('We’ll remind you this evening')};
/* after saving a shot-by-shot round, the review comes first */
{const _save2=sxSave;sxSave=function(a){const before=(S.rds&&S.rds.sk||[]).length;_save2(a);const R=rds('sk'),r=R[R.length-1];if(R.length>before&&r&&isSbs(r)&&reviewPicks(r).length){setTimeout(()=>a.replace('g.review',{id:r.id}),60)}}}

/* ---------- THE DEBRIEF: one round ---------- */
function debriefData(r,bk){const res=sxRound(r,sxH(bk)),picks=reviewPicks(r),by={decision:0,swing:0,luck:0,mental:0,plan:0},cnt={decision:0,swing:0,luck:0,mental:0,plan:0},luck=[],cause=[];
 picks.forEach(s=>{const v=causeOf(r,s);if(!v)return;const b=res.shots.find(x=>x.hole===s.hole&&x.i===s.i);let sg=b?b.sg:0;if(s.rec){const b2=res.shots.find(x=>x.hole===s.hole&&x.i===s.i+1);if(b2)sg+=b2.sg}
  if(v.c==='plan'){if(sg<0){by.plan+=-sg;cnt.plan++}return}
  if(sg<0){by[v.c]+=-sg;cnt[v.c]++}cause.push({s,v,sg});if(v.c==='luck')luck.push({s,v,sg})});
 const lost=-res.shots.filter(x=>x.sg<0).reduce((t,x)=>t+x.sg,0),expl=CAUSE_K.reduce((t,k)=>t+by[k],0),adj=res.total-luck.reduce((t,x)=>t+x.sg,0);
 const miss={tee:0,app:0,lay:0};r.holes.forEach(h=>{const g=girReason(h);if(g)miss[g]++});
 const cm={match:0,under:0,over:0,shortU:0};res.shots.forEach(s=>{const h=r.holes[s.hole];if(s.cat!=='app'||intentOf(s,h.p)!=='green')return;const m=clubMatch(s,h,r);if(!m)return;cm[m.cls]++;if(m.cls==='under'&&s.next&&s.next.side==='SH')cm.shortU++});
 return {res,by,cnt,luck,cause,lost,expl,adj,miss,cm,reviewed:!!(r.rev&&r.rev.done)}}
const MISTAKE_K=['decision','swing','mental'];
function causeBar(by,cnt){const T=MISTAKE_K.reduce((t,k)=>t+by[k],0)||1,nm=[['luck','Luck'],['plan','As planned']].filter(([k])=>by[k]>.01);
 return `<div class="db-mh">Mistakes</div><div class="db-bar">${MISTAKE_K.filter(k=>by[k]>.01).map(k=>`<i class="${k}" style="flex:${by[k]/T}"></i>`).join('')}</div><div class="db-leg three">${MISTAKE_K.map(k=>`<div class="${by[k]>.01?'':'z'}"><span><i class="${k}"></i>${CAUSE[k][0]}</span><b>${by[k]>.01?'−'+by[k].toFixed(1):'0'}</b><small>${cnt[k]} shot${cnt[k]===1?'':'s'}</small></div>`).join('')}</div>${nm.length?`<div class="db-nm"><span>Not mistakes</span>${nm.map(([k,l])=>`<span class="db-nmc"><i class="${k}"></i>${l} <b>−${by[k].toFixed(1)}</b><small>${cnt[k]} shot${cnt[k]===1?'':'s'}</small></span>`).join('')}</div>`:''}`}
function debriefCard(r,bk,me){if(!isSbs(r))return '';const D=debriefData(r,bk),top=MISTAKE_K.slice().sort((x,y)=>D.by[y]-D.by[x])[0],obs=[];
 const areaOf=k=>{const c={};D.cause.filter(x=>x.v.c===k&&x.sg<0).forEach(x=>{const cat=x.s.lie==='G'?'putting':x.s.cat==='ott'?'off the tee':x.s.cat==='arg'?'around the greens':'into the greens';c[cat]=(c[cat]||0)-x.sg});return Object.entries(c).sort((x,y)=>y[1]-x[1])[0]};
 const ar=areaOf(top),lead=(D.by[top]>.4?`Your costliest mistakes were ${({decision:'decisions',swing:'swing',mental:'mental'})[top]}${ar?' '+ar[0]:''}: ${D.by[top].toFixed(1)} strokes.`:'No mistake cost you more than half a shot.')+(D.by.luck>.4?` Bad luck cost another ${D.by.luck.toFixed(1)}.`:'');
 const gm=D.miss.tee+D.miss.app+D.miss.lay;if(gm)obs.push(`Missed ${gm} green${gm>1?'s':''} in regulation: ${[D.miss.app?`${D.miss.app} approach${D.miss.app>1?'es':''} missed`:'',D.miss.tee?`${D.miss.tee} after the tee shot forced a recovery or layup`:'',D.miss.lay?`${D.miss.lay} by a planned layup`:''].filter(Boolean).join(', ')}.`);
 const cmN=D.cm.match+D.cm.under+D.cm.over;if(cmN>=3&&yardSet()||cmN>=3)obs.push(`Club against your yardages: matched the number on ${D.cm.match} of ${cmN} approaches${D.cm.under?`, under on ${D.cm.under}${D.cm.shortU?` (${D.cm.shortU} finished short)`:''}`:''}${D.cm.over?`, over on ${D.cm.over}`:''}.`);
 const mn=D.cause.filter(x=>x.v.c==='mental');if(mn.length){const late=mn.filter(x=>x.s.hole>=r.holes.length-3).length;obs.push(`Mental: ${mn.length} shot${mn.length>1?'s':''}${late?`, ${late} on the last three holes`:''}${isComp(r)?' in an event':''}.`)}
 const pat=patternsFor(r);if(pat[0])obs.unshift(`Recurring: ${pat[0].label} (${pat[0].rounds} of your last ${pat[0].of} rounds).`);
 return `<div class="card db"><div class="rcardh"><span class="t1">What happened</span>${D.reviewed?'':`<button class="in-link" ${goA('g.review',{id:r.id})}>Review shots</button>`}</div>
  <p class="db-lead">${lead}</p>${causeBar(D.by,D.cnt)}<p class="db-cov">${D.expl>0?`The reviewed shots account for ${D.expl.toFixed(1)} of the ${D.lost.toFixed(1)} strokes lost on shots that cost you, against ${BASE[bk].n.toLowerCase()}.`:''}${D.reviewed?'':' Suggested causes until you review.'}</p>
  ${obs.length?`<ul class="db-obs">${obs.slice(0,3).map(o=>`<li>${o}</li>`).join('')}</ul>`:''}
  ${D.luck.length?`<div class="db-one"><span class="t3">One-offs, left out</span>${D.luck.map(x=>`<p>Hole ${x.s.hole+1}: ${(x.v.d||'luck').toLowerCase()}, ${sx2(x.sg)}</p>`).join('')}</div>`:''}
  <div class="db-adj"><span>Strokes gained</span><b class="${sxCls(D.res.total)}">${sg1(D.res.total)}</b>${Math.abs(D.adj-D.res.total)>=.05?`<span>Without bad luck</span><b class="${sxCls(D.adj)}">${sg1(D.adj)}</b>`:''}</div></div>`}

/* ---------- patterns across rounds: cause + detail + area in 3 or more of the last 10 ---------- */
function patternsFor(r0,R){R=R||rds('sk').filter(x=>isSbs(x)&&x.rev).slice(-10);const M={};
 R.forEach(r=>{const seen={};reviewPicks(r).forEach(s=>{const v=causeOf(r,s);if(!v||v.c==='plan'||v.c==='luck')return;const area=s.lie==='G'?'putting':s.cat==='ott'?'off the tee':s.cat==='arg'?'around the greens':'approaches';const key=v.c+'|'+(v.d||'')+'|'+area;if(!seen[key]){seen[key]=1;(M[key]=M[key]||{n:0,key}).n++}})});
 return Object.values(M).filter(x=>x.n>=3).sort((a,b)=>b.n-a.n).map(x=>{const [c,d,ar]=x.key.split('|');return {label:`${CAUSE[c][0]}${d?', '+d.toLowerCase():''} on ${ar}`,rounds:x.n,of:R.length,c}})}

/* ---------- season card on the Strokes gained tab ---------- */
function pfWhyCard(a,R,bk){const RR=R.filter(isSbs);if(!RR.length)return '';const by={decision:0,swing:0,luck:0,mental:0,plan:0},cnt={decision:0,swing:0,luck:0,mental:0,plan:0};let rv=0,lk=0;
 RR.forEach(r=>{const D=debriefData(r,bk);[...CAUSE_K,'plan'].forEach(k=>{by[k]+=D.by[k]/RR.length;cnt[k]+=D.cnt[k]});lk+=(D.adj-D.res.total)/RR.length;if(D.reviewed)rv++});
 const pat=patternsFor(null,RR.filter(r=>r.rev).slice(-10));
 return `<div class="card pf-acard pf-why"><div class="pf-ach"><span class="t1">Why shots were lost</span></div><p class="pf-sub" style="margin:-6px 2px 10px">Strokes a round, from your reviewed shots</p>${causeBar(by,cnt)}${lk>.05?`<p class="pf-luck">Bad luck cost you ${lk.toFixed(1)} a round. Without it, your strokes gained would be ${lk.toFixed(1)} better.</p>`:''}
  ${pat[0]?`<p class="pf-pat"><b>Recurring</b> ${pat[0].label.charAt(0).toLowerCase()+pat[0].label.slice(1)} · ${pat[0].rounds} of ${pat[0].of} rounds</p>`:''}</div>`}

/* ---------- YARDAGES ---------- */
def('g.yard',{code:'NG24y',name:'Yardages',note:'L1. Carry for every club, set once and updated when it changes. Club predictions in round entry and the club-against-yardage checks use these. Each change is dated, so older shots are judged by the number you had then.',
 render(a){const set=yardSet();return SB()+H1('Yardages')+SCROLL(`<div class="pad"><p class="t2" style="margin:0 4px 14px">Your carry with each club. Round entry predicts the club from these, and every approach is checked against them.${set?'':' These are typical numbers for your level until you change them.'}</p>
  <div class="card yd-shape"><div class="t1">You play</div><div class="sx-chips" style="margin-bottom:14px">${[['R','Right-handed'],['L','Left-handed']].map(([k,l])=>`<button class="${leftH()===(k==='L')?'on':''}" data-act="ydHand" data-arg="${k}" aria-pressed="${leftH()===(k==='L')}">${l}</button>`).join('')}</div><div class="t1">Your stock shape</div><div class="sx-chips">${[['draw','Draw'],['straight','Straight'],['fade','Fade']].map(([k,l])=>`<button class="${stockShape()===k?'on':''}" data-act="ydShape" data-arg="${k}" aria-pressed="${stockShape()===k}">${l}</button>`).join('')}</div><p class="t3" style="margin:8px 2px 0">Tells an overcurve from a double cross when a shot misses left or right.</p></div>
  <div class="card yd-list">${CLUBS.map(c=>{const v=yardOf(c),H=yardHist(c);return `<div class="yd-row"><span class="t1">${c}</span><span class="yd-ctl"><button data-act="ydAdj" data-arg="${c}|-1" aria-label="${c} carry down">−</button><b>${v}<small> yd</small></b><button data-act="ydAdj" data-arg="${c}|1" aria-label="${c} carry up">+</button></span>${H?`<span class="yd-d">since ${dShort(H[H.length-1].from)}</span>`:'<span class="yd-d">typical</span>'}</div>`}).join('')}</div>
  <p class="t3" style="margin:10px 4px 0">Hold + or − to move faster. Changes save as you go.</p></div>`,102,'pb-tab')},
 mount(a,L){L.el.querySelectorAll('.yd-ctl button').forEach(b=>{let t;const go=()=>{b.click();t=setTimeout(go,90)};b.onpointerdown=()=>{t=setTimeout(go,420)};b.onpointerup=b.onpointerleave=()=>clearTimeout(t)})}});
ACT.ydHand=(a,k)=>{commit(()=>{S.hand=k});a.refresh()};
ACT.ydShape=(a,k)=>{commit(()=>{S.shape=k});a.refresh()};
ACT.ydAdj=(a,arg)=>{const [c,dv]=arg.split('|');S.yard=S.yard||{};const H=S.yard[c]||(S.yard[c]=[]),today=iso(NOW),v=yardOf(c)+(+dv);const last=H[H.length-1];if(last&&last.from===today)last.carry=v;else H.push({carry:v,from:today});a.refresh()};

/* ---------- Clubs page: against your yardages ---------- */
function clubYardBlock(D,R){const rows={};let tot={match:0,under:0,over:0};
 D.per.forEach((p,ri)=>{const r=p.r;p.res.shots.forEach(s=>{const h=r.holes[s.hole];if(s.cat!=='app'||intentOf(s,h.p)!=='green')return;const m=clubMatch(s,h,r);if(!m)return;tot[m.cls]++;const o=rows[s.club]||(rows[s.club]={n:0,lo:1e9,hi:0,match:0,short:0,long:0,carry:m.carry});o.n++;o.lo=Math.min(o.lo,s.d);o.hi=Math.max(o.hi,s.d);if(m.cls==='match')o.match++;if(s.next&&s.next.side==='SH')o.short++;if(s.next&&s.next.side==='LG')o.long++})});
 const N=tot.match+tot.under+tot.over;if(!N)return '';const L=Object.entries(rows).filter(([c,o])=>o.n>=3).sort((x,y)=>CLUBS.indexOf(x[0])-CLUBS.indexOf(y[0]));
 return `<div class="sec"><h2 class="disp" style="margin:0;font-size:21px">Against your yardages</h2><button class="in-link" ${goA('g.yard',{})}>Edit</button></div>
 <div class="card pf-acard solo" style="margin-top:0">${statCells([[Math.round(tot.match/N*100)+'%','Club matched the number',null,null,`${N} approaches`],[Math.round(tot.under/N*100)+'%','Under-clubbed',null,null,`${tot.under} shots`],[Math.round(tot.over/N*100)+'%','Over-clubbed',null,null,`${tot.over} shots`]],null)}</div>
 <div class="card" style="padding:4px 14px;margin-top:10px"><div class="in-tbl yd5"><b>Club</b><b>Carry</b><b>Hit from</b><b>Short</b><b>Long</b>${L.map(([c,o])=>`<span>${c}<small> ${o.n}</small></span><span>${o.carry}</span><span>${o.lo===o.hi?o.lo:o.lo+'–'+o.hi}</span><span class="${o.short/o.n>.4?'mx':''}">${Math.round(o.short/o.n*100)}%</span><span class="${o.long/o.n>.4?'mx':''}">${Math.round(o.long/o.n*100)}%</span>`).join('')}</div></div>
 <p class="t3" style="margin:6px 4px 0">Hit from: the distances each club was played from, going for the green. Short and long: how often it finished short or long of the pin.</p>`}
{const C=SCREENS.clubs,_r=C.render;C.render=function(a,p){const html=_r.apply(this,arguments),sid=p.sid||'sk',D=inData(sid,rbase(a,sid));if(!D.n)return html;const blk=clubYardBlock(D);return blk?html.replace('<div class="pad">','<div class="pad">'+blk+'<div style="height:6px"></div>'):html}}

/* ---------- the round report gets the debrief under the hero ---------- */
{const RS=SCREENS.round,_r=RS.render;RS.render=function(a,p,f){const html=_r.apply(this,arguments),{r}=findR(p.id);if(!r||!isSbs(r))return html;const card=debriefCard(r,rbase(a,'sk'),a.role==='golfer');const i=html.indexOf('<div class="card" style="margin-top:12px"><div class="rcardh"><span class="t1">The worm</span>');return i>0?html.slice(0,i)+card+html.slice(i):html}}

/* ---------- sample data: pins, wind, intents, flags and reviews for Savdeep ---------- */
function enrichSample(R){const H0=ownH(R);R.forEach((r,ri)=>{if(!isSbs(r))return;const rnd=sxRng(7000+ri*13),ws=roundWind(r);r.cond=true;
 r.holes.forEach((h,k)=>{h.pin={d:['F','M','B'][Math.floor(rnd()*3)],s:['L','C','R'][Math.floor(rnd()*3)]};delete h.wind;delete h.ws;
  h.pos.forEach((x,i)=>{if(x.lie!=='G'&&x.lie!=='T'&&intentAsk(x.lie,i,h.p)&&x.d>30)x.intent=intentGuess(x.lie,x.d,i,h.p);
   if(x.club&&x.lie!=='G'&&!(i===0&&h.p>3)&&x.d>45){let c=clubPredict(x.d,x.lie,i,h.p,null,0,r.d);const q=rnd(),j=CLUBS.indexOf(c);if(q<.14&&j<CLUBS.length-1)c=CLUBS[j+1];else if(q<.22&&j>1)c=CLUBS[j-1];x.club=c}})});
 const picks=reviewPicks(r,H0);if(picks[0]&&rnd()<.6){const p0=picks[0];r.holes[p0.hole].pos[p0.i].flag=true}
 if(ri<R.length-9)return;r.rev={done:true,s:{}};reviewPicks(r,H0).forEach(s=>{const g=sugCause(s,r.holes[s.hole],r),u=rnd(),late=s.hole>=15&&isComp(r);let c,d;
  const v=rnd();if(late&&u<.45){c='mental';d=['Rushed','Doubted it','Nerves'][Math.floor(rnd()*3)]}else if(g&&g[0]!=='plan'&&u<.85){c=g[0];d=g[1]}else if(v<.12){c='luck';d=['Bad lie','Bad bounce','Gust'][Math.floor(rnd()*3)]}else if(v<.22){c='mental';d=['Rushed','Doubted it','Distracted'][Math.floor(rnd()*3)]}else if(s.lie==='G'){c='swing';d=rnd()<.5?'Speed':'Start line'}else if(s.cat==='app'){c=v<.6?'decision':'swing';d=c==='decision'?(rnd()<.6?'Target':'Club'):(rnd()<.5?'Strike':'Distance')}else{c=v<.45?'decision':'swing';d=c==='decision'?'Shot choice':(rnd()<.5?'Strike':'Curve')}
  const kd=shotKind(s,r.holes[s.hole]),L=c==='plan'?[]:DET[kd][c];d=c==='plan'?'':detFit(d,kd,c)||L[Math.floor(rnd()*L.length)];r.rev.s[shotKey(s)]={c,d,src:g&&g[0]===c?'suggested':'player'}})})}
