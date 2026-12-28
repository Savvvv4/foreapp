/* ---------- ONE ROUND, IN FULL (28 Dec 2026) ----------
   The same depth as the all-rounds pages, for a single round. Opens from "Every part of this round" on the round report.
   One round is a small sample, so this page counts ("3 of 5") instead of giving percentages, and sets each number next to
   the golfer's usual: every other round logged the same way. Findings that need many rounds stay on the all-rounds pages. */
const RP_PARTS=[['score','Scoring'],...CATS.map(c=>[c[0],c[1]]),['club','Clubs']];
const rpOf=(a,b)=>b?`${a} of ${b}`:'–';
const rpSum=L=>L.reduce((t,s)=>t+s.sg,0);
const rpShots=n=>`${n} shot${n===1?'':'s'}`;
const rpPl=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
function rpData(R,bk){const h0=sxH(bk),per=R.map(r=>({r,res:sxRound(r,h0),s:rstat(r)})),shots=[];per.forEach((p,ri)=>p.res.shots.forEach(x=>shots.push({...x,ri})));return {R,per,shots,n:R.length,h0,bk}}
const rpHasClubs=D=>D.shots.some(s=>s.club&&s.lie!=='G');
/* up and downs: the first greenside shot on each hole */
function rpUD(D){const g={},out=[];D.shots.forEach(s=>{const k=s.ri+'-'+s.hole;(g[k]=g[k]||[]).push(s)});
 Object.values(g).forEach(ss=>{const j=ss.findIndex(s=>s.cat==='arg');if(j<0)return;const s=ss[j],h=D.R[s.ri].holes[s.hole],pr=ss[j-1];out.push({s,lie:s.lie,d:s.d,ok:ss.length-j<=2,leave:s.next&&s.next.lie==='G'?s.next.d:s.next?null:0,ssd:!!(pr&&pr.cat==='app'&&h.pin&&shortSided(pr,h))})});return out}
/* every headline number as [count, out of] or a list to average, so this round and the usual come from the same code */
function rpNums(D){const st=D.per.map(p=>p.s),sm=k=>st.reduce((t,x)=>t+x[k],0),hOf=s=>D.R[s.ri].holes[s.hole],H=D.R.flatMap(r=>r.holes),dr=D.shots.filter(s=>s.cat==='ott'),go=D.shots.filter(s=>s.cat==='app'&&intentOf(s,hOf(s).p)==='green'),on=go.filter(s=>s.next&&s.next.lie==='G'),
  pm=go.filter(s=>s.next&&s.next.lie!=='G'&&hOf(s).pin&&s.next.side),ud=rpUD(D),sand=ud.filter(u=>u.lie==='S'),X=puttData(D),G=goodPutts(X),n=D.n||1;
 return {dr,go,on,pm,ud,sand,X,G,H,
  fw:[sm('fwH'),sm('fwN')],drive:dr.filter(s=>s.next&&!s.pen&&s.next.lie!=='G').map(s=>s.d-s.next.d),pen:dr.filter(s=>s.pen).length/n,trb:[dr.filter(s=>s.pen||(s.next&&(s.next.lie==='X'||s.next.lie==='S'))).length,dr.length],
  gir:[sm('gir'),H.length],hit:[on.length,go.length],prox:on.map(s=>s.next.d),ss:[pm.filter(s=>shortSided(s,hOf(s))).length,pm.length],
  scr:[sm('saved'),sm('miss')],up:[ud.filter(u=>u.ok).length,ud.length],sv:[sand.filter(u=>u.ok).length,sand.length],leave:ud.filter(u=>u.leave!=null).map(u=>u.leave),
  putts:sm('putts')/n,three:H.filter(h=>h.pt>=3).length/n,one:H.filter(h=>h.pt===1).length/n,good:[G.good,G.n],test:X.P.filter(s=>s.n===1&&s.d>=3&&s.d<=6).length/n}}
const rpRate=(x,min=10)=>x[1]>=min?Math.round(x[0]/x[1]*100)+'%':null;
const rpAvg=(L,u,min=5)=>L.length>=min?Math.round(inMean(L))+u:null;
const rpU=v=>v==null?'':`Usual ${v}`;
const rpCells=(L,bk)=>statCells(L.map(([v,l,u,m])=>[v,l,null,null,m||rpU(u)]),bk);
/* the hole strip: strokes gained in this part of the game, hole by hole. Tap one for its shots. */
function rpStrip(r,res,per,sel){const n=per.length,M=Math.max(.5,...per.map(v=>Math.abs(v||0)));
 return `<div class="rp-st" style="grid-template-columns:repeat(${n},minmax(0,1fr))">${per.map((v,i)=>`<button class="${sel===i?'on':''}" data-set="hh=${sel===i?'':i}" aria-label="Hole ${i+1}: ${v==null?'none':sx2(v)}" ${v==null?'disabled':''}><span class="u"><i style="height:${v>0?Math.max(2,v/M*30).toFixed(1):0}px"></i></span><span class="d"><i style="height:${v<0?Math.max(2,-v/M*30).toFixed(1):0}px"></i></span><em>${i+1}</em></button>`).join('')}</div>${sel!=null&&per[sel]!=null?inHoleStory(r,res,sel):`<p class="pt-cap">Strokes gained by hole. Tap one to see its shots.</p>`}`}
const rpSel=v=>v===''||v==null||v===false?null:+v;
function rpHero(cat,v,us,bk,lead,extra){return `<div class="card ar-hero"><span class="ar-ey">${cat} · this round</span><div class="ar-big"><b class="disp t-${T3(sgTone(v))}">${sg1(v)}</b><span>strokes ${v<0?'lost':'gained'} against<br>a ${BASE[bk].n.toLowerCase()}${us!=null?` · usual <b class="rp-us">${sg1(us)}</b>`:''}</span></div><p class="ar-lead rp-lead">${lead}</p>${extra}</div>`}
const RP_NAME={'Drives in the fairway':'Drives that found the fairway','Drives in the rough':'Drives into the rough','Fairway bunkers':'Drives into fairway bunkers','In the trees':'Drives into the trees',Penalties:'Penalties off the tee','From the rough':'Greenside shots from the rough','Greenside bunkers':'Greenside bunker shots'};
const rpName=(l,k)=>RP_NAME[l]||(k==='app'?l.replace(/^From /,'Approaches from '):k==='putt'?l.replace(/^Putts /,'Putts from '):l);
function rpLead(list,k){const P=inParts(list,k,1).map(x=>[rpName(x[0],k),x[1],x[2]]).sort((x,y)=>x[1]-y[1]),w=P[0],b=P[P.length-1],u=k==='putt'?'putt':k==='ott'?'drive':'shot',amt=v=>{const s=Math.abs(v).toFixed(1);return `${s} stroke${s==='1.0'?'':'s'}`};
 if(w&&w[1]<=-.3)return `${w[0]} cost the most: ${amt(w[1])} on ${rpPl(w[2],u)}.`;if(b&&b[1]>=.3)return `${b[0]} gained the most: ${amt(b[1])} on ${rpPl(b[2],u)}.`;return 'Nothing here cost or saved more than a third of a stroke.'}
/* every shot in this part of the game, hole by hole; a tap opens the whole hole underneath */
function rpList(r,res,list,k,f){const by={};list.forEach(s=>(by[s.hole]=by[s.hole]||[]).push(s));const sel=rpSel(f.hl),W={ott:'Every drive',app:'Every approach',arg:'Every greenside shot',putt:'Every green'}[k];
 return arCard(W,`<div class="rp-l">${Object.keys(by).map(Number).sort((a,b)=>a-b).map(i=>{const ss=by[i],v=rpSum(ss),t=k==='putt'?ss.map(s=>s.d+' ft').join(' → ')+(ss[ss.length-1].next?'':' → in'):ss.map(s=>sxDesc(s,r)[0].replace(/^Tee shot, par (\d) → /,'Par $1 → ')).join('<br>'),c=k==='putt'?'':[...new Set(ss.map(s=>s.club).filter(Boolean))].join(', ');
  return `<button class="${sel===i?'on':''}" data-set="hl=${sel===i?'':i}" aria-expanded="${sel===i}"><em>${i+1}</em><span class="grow">${t}${c?`<small>${c}</small>`:''}</span><b class="${sxCls(v)}">${sx2(v)}</b></button>${sel===i?inHoleStory(r,res,i):''}`}).join('')}</div>`,'Tap a hole for all its shots')}
const rpMean=(L,u='ft')=>L.length?Math.round(inMean(L))+' '+u:'–';
const rpUse=(U,fn)=>{const v=U?fn(U):null;return v==null?'–':v};
const RP_SIDE={L:'Left',R:'Right',SH:'Short',LG:'Long'};
const rpCt=L=>arRate(L.map(([l,v,s,c])=>[l,String(v),s,c]));

/* left, centre and right, for what the entry grid records: hazards found, and where on the fairway */
const zCt=(ss,k)=>{const n=z=>ss.filter(s=>k(s)===z).length,t=['L','C','R'].map(n);return t.some(Boolean)?`left <b>${t[0]}</b>, centre <b>${t[1]}</b>, right <b>${t[2]}</b>`:''};
const zNote=sh=>{const h=zCt(sh.filter(s=>s.hz),s=>s.hz),f=zCt(sh.filter(s=>s.cat==='ott'&&!s.pen&&s.next&&s.next.lie==='F'),s=>s.next.z);return h||f?arNote([h&&`Hazards: ${h}`,f&&`On the fairway: ${f}`].filter(Boolean).join('<br>')):''};
function rpOtt(r,N,U,bk){const dr=N.dr,avg=N.drive;let o=`<div class="ar-key">${rpCells([[rpOf(...N.fw),'Fairways hit',U&&rpRate(U.fw)],[rpMean(avg,'yd'),'Average drive',U&&rpAvg(U.drive,' yd')],[avg.length?Math.max(...avg)+' yd':'–','Longest',null,'Par 4s and 5s'],[rpOf(...N.trb),'Into trouble',U&&rpRate(U.trb)]],bk)}${arNote('Trouble: trees, a fairway bunker or a penalty.')}</div>`;
 if(!dr.length)return o;
 const fin=[['F','Fairway'],['R','Rough'],['S','Fairway bunker'],['X','Trees'],['G','Green']].map(([L,l])=>[l,dr.filter(s=>!s.pen&&s.next&&s.next.lie===L)]).concat([['Penalty',dr.filter(s=>s.pen)]]).filter(x=>x[1].length);
 o+=arCard('Where drives finished',arTbl(['Finish','Drives','Holes','Strokes'],'1.4fr .7fr 1.5fr .8fr',fin.map(([l,ss])=>[l,`<b>${ss.length}</b>`,ss.map(s=>s.hole+1).join(', '),arSG(rpSum(ss))]))+zNote(dr));
 const ms=dr.filter(s=>!s.pen&&s.next&&s.next.lie!=='F'&&s.next.lie!=='G'),sdOf=s=>s.next.side==='L'||s.next.side==='R'?s.next.side:'C',shp=stockShape();
 if(ms.length)o+=arCard('How drives missed',arTbl(shp==='straight'?['Miss','Drives','Holes','Strokes']:['Miss','Drives','With your '+shp,'Strokes'],'1fr .7fr 1.5fr .8fr',[['L','Left'],['R','Right'],['C','Middle']].map(([k,l])=>{const ss=ms.filter(s=>sdOf(s)===k);return ss.length?[l,`<b>${ss.length}</b>`,shp==='straight'?ss.map(s=>s.hole+1).join(', '):curveOf(k)||'–',arSG(rpSum(ss))]:null})),`${ms.length} miss${ms.length===1?'':'es'}`);
 const G={};dr.filter(s=>s.club).forEach(s=>(G[s.club]=G[s.club]||[]).push(s));const C=Object.entries(G);
 if(C.length)o+=arCard('Club off the tee',arTbl(['Club','Drives','Fairway','Distance','Strokes'],'1fr .7fr .9fr .9fr .8fr',C.sort((x,y)=>y[1].length-x[1].length).map(([c,ss])=>[c,ss.length,rpOf(ss.filter(s=>!s.pen&&s.next&&s.next.lie==='F').length,ss.length),rpMean(ss.filter(s=>s.next&&!s.pen&&s.next.lie!=='G').map(s=>s.d-s.next.d),'yd'),arSG(rpSum(ss))])));
 return o}
function rpApp(r,N,U,bk,D){const go=N.go,on=N.on,hOf=s=>r.holes[s.hole],lay=D.shots.filter(s=>s.cat==='app'&&!go.includes(s));
 let o=`<div class="ar-key">${rpCells([[rpOf(...N.gir),'Greens in regulation',U&&rpRate(U.gir)],[rpOf(...N.hit),'Greens hit from approaches',U&&rpRate(U.hit)],[rpMean(N.prox),'Proximity',U&&rpAvg(U.prox,' ft')],[rpOf(...N.ss),'Short-sided',U&&rpRate(U.ss),N.pm.length?'':'Needs pin positions']],bk)}${lay.length?arNote(`Only shots played at the green count here. ${lay.length===1?'1 layup or recovery':lay.length+' layups and recoveries'}: <b>${sg1(rpSum(lay))}</b>.`):''}</div>`;
 if(!go.length)return o;
 o+=arCard('By distance',arTbl(['From','Greens','Usual','Leave','Strokes'],'1.3fr .85fr .7fr .7fr .8fr',BAND.app.map(([lo,hi,l])=>{const f=L=>L.filter(s=>s.d>lo&&s.d<=hi),ss=f(go),g=f(on);return ss.length?[l,`<b>${rpOf(g.length,ss.length)}</b>`,rpUse(U,u=>rpRate([f(u.on).length,f(u.go).length])),rpMean(g.map(s=>s.next.d)),arSG(rpSum(ss))]:null})));
 const LV=[['Inside 10 ft',s=>!s.next||(s.next.lie==='G'&&s.next.d<=10)],['11–30 ft',s=>s.next&&s.next.lie==='G'&&s.next.d>10&&s.next.d<=30],['Over 30 ft',s=>s.next&&s.next.lie==='G'&&s.next.d>30],['Missed the green',s=>s.next&&s.next.lie!=='G']];
 o+=arCard('What you left',arTbl(['Finish','Shots','Usual','Your putts','Strokes'],'1.4fr .6fr .7fr .9fr .8fr',LV.map(([l,fn],i)=>{const ss=go.filter(fn);return ss.length?[l,`<b>${ss.length}</b>`,rpUse(U,u=>rpRate([u.go.filter(fn).length,u.go.length])),i===3?'–':inMean(ss.map(s=>hOf(s).pt)).toFixed(1),arSG(rpSum(ss))]:null}))+arNote('Your putts: the average you took once you finished there.'),`${go.length} approaches`);
 o+=arCard('By lie',arTbl(['From','Greens','Usual','Leave','Strokes'],'1.3fr .85fr .7fr .7fr .8fr',[['T','Tee, par 3s'],['F','Fairway'],['R','Rough'],['S','Bunker']].map(([k,l])=>{const f=L=>L.filter(s=>s.lie===k),ss=f(go),g=f(on);return ss.length?[l,`<b>${rpOf(g.length,ss.length)}</b>`,rpUse(U,u=>rpRate([f(u.on).length,f(u.go).length])),rpMean(g.map(s=>s.next.d)),arSG(rpSum(ss))]:null})));
 const mi=go.filter(s=>s.next&&s.next.lie!=='G');
 if(mi.length){const c=k=>mi.filter(s=>s.next.side===k).length,sd=mi.filter(s=>RP_SIDE[s.next.side]);const mx=Math.max(...Object.keys(RP_SIDE).map(c)),pn=mi.filter(s=>s.pen).length;
  o+=arCard('Missed greens',(sd.length?rpCt(Object.entries(RP_SIDE).map(([k,l])=>[l,c(k),'',c(k)===mx&&mx>0?'big':''])):'')+arTbl(['Hole','Finished','Side','Strokes'],'.5fr 1.6fr 1fr .8fr',mi.map(s=>[s.hole+1,`${LIEN[s.next.lie]}, ${s.next.d} yd${s.pen?' · penalty':''}`,hOf(s).pin&&s.next.side?(shortSided(s,hOf(s))?'Short-sided':'Safe side'):RP_SIDE[s.next.side]||'–',arSG(s.sg)]))+(sd.length&&sd.length<mi.length?arNote(`${mi.length-sd.length} logged without a side.`):''),`${mi.length} of ${go.length} approaches`)}
 const cm=go.map(s=>[s,clubMatch(s,hOf(s),r)]).filter(x=>x[1]);
 if(cm.length){const c=x=>cm.filter(m=>m[1].cls===x).length;o+=arCard('Club vs yardages',rpCt([['Matched',c('match'),'','ok'],['Under',c('under'),'',''],['Over',c('over'),'','']])+arNote(`Club carry against the distance to the pin. <button class="ar-lk" ${goA('g.yard',{})}>Your yardages</button>`),`${cm.length} approaches with a club`)}
 return o}
function rpArg(r,N,U,bk,D,f){const ud=N.ud,ok=L=>L.filter(u=>u.ok).length;
 let o=`<div class="ar-key">${rpCells([[rpOf(...N.scr),'Scrambling',U&&rpRate(U.scr)],[rpOf(...N.up),'Up and down',U&&rpRate(U.up)],[rpOf(...N.sv),'Sand saves',U&&rpRate(U.sv),N.sand.length?'':'No bunker shots'],[rpMean(N.leave),'Average leave',U&&rpAvg(U.leave,' ft')]],bk)}</div>`+saveCard(r,f);
 if(!ud.length)return o+`<div class="card ar-c">${arNote('No greenside shots in this round.')}</div>`;
 const T=(t,rows)=>arCard(t,arTbl(['From','Up and down','Usual','Leave','Strokes'],'1.2fr 1fr .7fr .7fr .8fr',rows.map(([l,fn])=>{const L=ud.filter(fn);return L.length?[l,`<b>${rpOf(ok(L),L.length)}</b>`,rpUse(U,u=>{const q=u.ud.filter(fn);return rpRate([ok(q),q.length],8)}),rpMean(L.filter(u=>u.leave!=null).map(u=>u.leave)),arSG(rpSum(L.map(u=>u.s)))]:null})));
 o+=T('By lie',[['Fairway',u=>u.lie==='F'],['Rough',u=>u.lie==='R'],['Bunker',u=>u.lie==='S']])+T('By distance',[['Up to 10 yd',u=>u.d<=10],['11–20 yd',u=>u.d>10&&u.d<=20],['21–30 yd',u=>u.d>20]]);
 const sd=ud.filter(u=>u.ssd);if(sd.length)o+=arCard('After a short-sided approach',`<p class="pt-v">${ok(sd)} of ${sd.length} up and down.</p>`+arNote(`${sd.length===1?'Hole':'Holes'} ${sd.map(u=>u.s.hole+1).join(', ')}. Losses here count as shot debt on the approach.`));
 return o}
const RP_MW={short:'Short',long:'Two feet or more past',left:'Left',right:'Right'};
function rpPutt(r,N,U,bk,D){const X=N.X,G=N.G,adv=G.n>0,P=X.P;
 let o=`<div class="ar-key">${rpCells([[N.putts,'Putts',U&&U.putts.toFixed(1)],[N.three,'Three-putts',U&&U.three.toFixed(1)],[rpOf(...N.good),'Good putts',U&&rpRate(U.good,30),G.n?'':'Not logged'],[N.test,'Testers left',U&&U.test.toFixed(1)]],bk)}${arNote(`Testers are second putts of 3–6 ft. One-putts: <b>${N.one}</b>${U?`, usual ${U.one.toFixed(1)}`:''}.`)}</div>`;
 if(!P.length)return o;
 const B=PUTT_B.map(([lo,hi,l])=>{const ss=P.filter(s=>s.d>lo&&s.d<=hi);return {l,ss,sg:rpSum(ss)}}),w=B.filter(b=>b.ss.length).sort((x,y)=>x.sg-y.sg)[0];
 o+=arCard('By length',puttStrip(B,w&&w.sg<=-.05?w:null).replace(/ thin"/g,'"').replace('Strokes a round by length, in feet','Strokes gained by length, in feet').replace('gained a round by','gained by'));
 o+=adv?goodCard(G):arCard('Good putts',arNote('Needs a round that logged where each missed putt stopped.'));
 const ms=P.filter(s=>s.next&&s.d>2&&isMiss(s.call));
 if(ms.length)o+=arCard('Every missed putt',arTbl(['Hole','From','Finished','Why'],'.42fr .5fr 1.75fr .85fr',ms.map(s=>[s.hole+1,s.d+' ft',`${s.next.d} ft ${s.call.dir==='short'?'short':s.call.dir==='long'?'past':s.call.dir?s.call.dir:'away'}${brSide(s.br,s.next)?`, ${brSide(s.br,s.next)} side`:''}`,({speed:'Speed',start:'Start line',read:'Read',luck:'Luck',line:'Line'})[s.call.k]])),'Good long putts left out');
 const lens=PUTT_B.filter(b=>b[1]<=LAG_FT),far=PUTT_B.filter(b=>b[0]>=LAG_FT),inB=(L,[lo,hi])=>L.filter(s=>s.d>lo&&s.d<=hi),made=L=>L.filter(s=>!s.next).length;
 const n1=lens.map(b=>{const ss=inB(P,b);return ss.length?[b[2],`<b>${rpOf(made(ss),ss.length)}</b>`,rpUse(U,u=>{const q=inB(u.X.P,b);return rpRate([made(q),q.length],8)}),Math.round(inMean(ss.map(s=>makeRate(s.d,bk))))+'%',arSG(rpSum(ss))]:null});
 if(n1.some(Boolean))o+=arCard('Holing putts',arTbl(['Length','Holed','Usual',BSHORT[bk]||'Tour','Strokes'],'1.1fr .9fr .7fr .7fr .8fr',n1),'Up to 20 ft');
 const gd=L=>L.filter(s=>!s.next||lagOk(s.d,s.next.d)).length,n2=far.map(b=>{const ss=inB(P,b),ml=ss.filter(s=>s.next);return ss.length?[b[2],`<b>${rpOf(gd(ss),ss.length)}</b>`,rpUse(U,u=>{const q=inB(u.X.P,b);return rpRate([gd(q),q.length],8)}),ml.length?inMean(ml.map(s=>s.next.d)).toFixed(1)+' ft':'–',arSG(rpSum(ss))]:null});
 if(n2.some(Boolean))o+=arCard('Long putts',arTbl(['Length','Good','Usual','Leave','Strokes'],'1.1fr .9fr .7fr .8fr .8fr',n2)+arNote('Good: holed, or finished within 10% of the length.'),'Over 20 ft');
 const S=P.filter(s=>s.n===1);if(S.length){const q=fn=>{const L=S.filter(fn);return [L.length,L.length?`${made(L)} holed`:'']},t=q(s=>s.d<=2),m=q(s=>s.d>=3&&s.d<=6),l=q(s=>s.d>6);o+=arCard('Stress left behind',rpCt([['Tap-ins',t[0],'up to 2 ft','ok'],['Testers',m[0],m[1]?'3–6 ft · '+m[1]:'3–6 ft',m[0]?'big':''],['Long again',l[0],l[1]?'over 6 ft · '+l[1]:'over 6 ft','']]),rpPl(S.length,'second putt'))}
 const T=X.H.filter(h=>h.p.length>=3);if(T.length)o+=arCard('Why you three-putted',arTbl(['Hole','Putts','Cause'],'.5fr 1.4fr 1.6fr',T.map(h=>[h.hole+1,h.p.map(s=>s.d).join(' → ')+' ft',({short:'Missed a short one',far:'Left too far away',lag:'First putt'})[t3Why(h)]]))+arNote(`First putt: it finished too far away. Left too far away: the first putt was over ${T3_FAR} ft.`),rpPl(T.length,'three-putt'));
 return o}
function rpMoments(R){const HH=R.map(r=>r.holes),tp=L=>L.length?toPar(L):null;let ab=[],br=[],a3=[];HH.forEach(h=>{for(let i=1;i<h.length;i++){const v=h[i-1].s-h[i-1].p;if(v>=1)ab.push(h[i]);if(v<=-1)br.push(h[i])}});return {first:tp(HH.map(h=>h[0]).filter(Boolean)),open:tp(HH.flatMap(h=>h.slice(0,3))),close:tp(HH.flatMap(h=>h.length===18?h.slice(15):[])),ab,br}}
const rpTP=v=>v===0?'E':(v>0?'+':'−')+Math.abs(v);
function rpScore(r,O,D,bk){const H=r.holes,s=rstat(r),Hs=O.flatMap(x=>x.holes),use=O.length>=3,cnt=(L,fn)=>L.filter(fn).length,u=fn=>use?(cnt(Hs,fn)/Hs.length*H.length).toFixed(1):null,F=[[h=>h.s<h.p,'Birdies or better'],[h=>h.s===h.p,'Pars'],[h=>h.s===h.p+1,'Bogeys'],[h=>h.s>=h.p+2,'Doubles or worse']];
 let o=`<div class="ar-key">${rpCells(F.map(([fn,l])=>[cnt(H,fn),l,u(fn)]),bk)}</div>`;
 const sgH=D.n?D.per[0].res.holes:null,cols=sgH?['Holes','Score','To par','Usual','Strokes']:['Holes','Score','To par','Usual'],tm=sgH?'1.3fr .7fr .8fr .8fr .8fr':'1.4fr .8fr .8fr .8fr',avg=(fn)=>{if(!use)return '–';const v=O.map(x=>{const L=x.holes.map((h,i)=>[h,i]).filter(([h,i])=>fn(h,i));return L.length?L.reduce((t,[h])=>t+h.s-h.p,0)/L.length:null}).filter(v=>v!=null);return v.length?inMean(v):null},line=(l,fn)=>{const L=H.map((h,i)=>[h,i]).filter(([h,i])=>fn(h,i));if(!L.length)return null;const a=avg(fn),n=L.length;return [`${l}<small>${rpPl(n,'hole')}</small>`,L.reduce((t,[h])=>t+h.s,0),`<b>${rpTP(L.reduce((t,[h])=>t+h.s-h.p,0))}</b>`,typeof a==='number'?tpS1(a*n):'–'].concat(sgH?[arSG(L.reduce((t,[h,i])=>t+sgH[i].sg,0))]:[])};
 o+=arCard('By par',arTbl(cols,tm,[3,4,5].map(q=>line(`Par ${q}s`,h=>h.p===q))));
 o+=arCard('Front and back',arTbl(cols,tm,H.length>9?[line('Front nine',(h,i)=>i<9),line('Back nine',(h,i)=>i>=9)]:[line('Nine holes',()=>true)]));
 if(sgH&&H.length===18){const L=[0,3,6,9,12,15].map(a=>({l:`${a+1}–${a+3}`,v:sgH.slice(a,a+3).reduce((t,h)=>t+h.sg,0)})),q=L.slice().sort((x,y)=>x.v-y.v),M=Math.max(.3,...L.map(x=>Math.abs(x.v)));
  o+=arCard('Through the round',`<p class="pt-v">${q[5].v-q[0].v>=.5?`Best on holes ${q[5].l}, worst on ${q[0].l}.`:'Steady from first hole to last.'}</p><div class="pt-strip six" style="grid-template-columns:repeat(6,1fr)" role="img" aria-label="Strokes gained by holes: ${L.map(x=>x.l+' '+sg1(x.v)).join(', ')}">${L.map(x=>{const h=Math.max(2,Math.abs(x.v)/M*34);return `<div class="${x===q[0]&&x.v<-.3?'on':''}"><span class="u">${x.v>=.05?`<b>${sg1(x.v)}</b>`:''}<i style="height:${x.v>0?h:0}px"></i></span><span class="d"><i style="height:${x.v<0?h:0}px"></i>${x.v<.05?`<b>${sg1(x.v)}</b>`:''}</span><em>${x.l}</em></div>`}).join('')}</div>`)}
 const A=rpMoments([r]),B=use?rpMoments(O):null,sum=L=>L.reduce((t,h)=>t+h.s-h.p,0),m1=(l,v,n,b)=>v==null?null:[`${l}<small>${rpPl(n,'hole')}</small>`,`<b>${rpTP(Math.round(v*n))}</b>`,b!=null?tpS1(b*n):'–'];
 o+=arCard('Under pressure',arTbl(['When','To par','Usual'],'1.7fr .8fr .8fr',[m1('First hole',A.first,1,B&&B.first),m1('Opening three',A.open,Math.min(3,H.length),B&&B.open),m1('Closing three',A.close,3,B&&B.close),A.ab.length?m1('Hole after a bogey or worse',toPar(A.ab),A.ab.length,B&&B.ab.length>=10?toPar(B.ab):null):null,A.br.length?m1('Hole after a birdie or better',toPar(A.br),A.br.length,B&&B.br.length>=10?toPar(B.br):null):null])+arNote('Usual is your average on the same holes, over the same number of them.'));
 if(D.n){const bp=L=>L.flatMap(x=>x.holes).map(h=>{const P=h.pos||[],j=P.findIndex(y=>y.lie==='G');return j>=0&&h.s-h.pt===h.p-2?{d:P[j].d,ok:h.pt===1}:null}).filter(Boolean),b1=bp([r]),b0=use?bp(O.filter(isSbs)):[],bd=[['Inside 10 ft',0,10],['11–20 ft',10,20],['Over 20 ft',20,999]];
  if(b1.length)o+=arCard('Birdie putts',arTbl(['From','Holed','Usual'],'1.7fr .8fr .8fr',bd.map(([l,lo,hi])=>{const f=L=>L.filter(x=>x.d>lo&&x.d<=hi),L=f(b1),q=f(b0);return L.length?[l,`<b>${rpOf(L.filter(x=>x.ok).length,L.length)}</b>`,rpRate([q.filter(x=>x.ok).length,q.length],8)||'–']:null})),`${b1.length} for birdie`);
  const bg=bigCauses([r],bk).L;if(bg.length)o+=arCard('What caused the big scores',arTbl(['Hole','Main cause','Strokes'],'1.1fr 1.5fr .8fr',bg.map(x=>[`Hole ${x.i+1}<small>Par ${H[x.i].p}, scored ${H[x.i].s}</small>`,(BIG_K.find(y=>y[0]===x.k)||[0,'Several shots'])[1],arSG(-x.lost)]))+arNote('The cause is the one that lost at least half the strokes on the hole.'))}
 return o+t5RoundCard(r)+`<div style="margin-top:12px">${scorecard(r)}</div>`}
function rpClub(r,D){const sh=D.shots.filter(s=>s.club&&s.lie!=='G'),ca=sh.filter(s=>s.ca).length,rows=CLUBS.concat([...new Set(sh.map(s=>s.club))].filter(c=>!CLUBS.includes(c))).map(c=>{const ss=sh.filter(s=>s.club===c);if(!ss.length)return null;const nt=ss.filter(s=>!(s.lie==='T'&&r.holes[s.hole].p>3)),g=nt.filter(s=>s.next&&s.next.lie==='G');return [c,ss.length,nt.length?rpOf(g.length,nt.length):'–',rpMean(g.map(s=>s.next.d)),arSG(rpSum(ss))]});
 return arCard('Every club',arTbl(['Club','Shots','Greens','Leave','Strokes'],'1fr .7fr .9fr .8fr .8fr',rows)+arNote(`Greens and leave skip tee shots on par 4s and 5s.${ca?` ${rpPl(ca,'club')} filled in for you and not confirmed.`:''}`),rpPl(sh.length,'shot'))
  +(()=>{const cm=D.shots.filter(s=>s.cat==='app'&&intentOf(s,r.holes[s.hole].p)==='green').map(s=>[s,clubMatch(s,r.holes[s.hole],r)]).filter(x=>x[1]);if(!cm.length)return '';const c=x=>cm.filter(m=>m[1].cls===x).length;return arCard('Club vs yardages',rpCt([['Matched',c('match'),'','ok'],['Under',c('under'),'',''],['Over',c('over'),'','']])+arNote(`Club carry against the distance to the pin. <button class="ar-lk" ${goA('g.yard',{})}>Your yardages</button>`),`${cm.length} approaches with a club`)})()}

ACT.rpAll=(a,arg)=>{const [k,sid]=arg.split('|');SGF_OPEN=null;k==='score'&&a.role==='golfer'?a.open('g.scoring',{sid}):k==='club'?a.open('clubs',{sid}):a.open('sg',{id:k==='score'?'app':k,sid})};
function rpBar(a,sid,k){const bk=rbase(a,sid),o=SGF_OPEN==='b',all=k!=='score'||a.role==='golfer';
 return `<div class="sgf2">${o?`<button class="sgf2-scrim" data-act="sgfX" aria-label="Close"></button>`:''}<span class="sgf2-c on rp-c" aria-current="true">This round</span>${all?`<button class="sgf2-c rp-c" data-act="rpAll" data-arg="${k}|${sid}">All rounds</button>`:''}<span class="sgf2-w"><button class="sgf2-c ${o?'open':''}" data-act="sgfO" data-arg="b" aria-expanded="${o}">${bkShort(bk)}${ic('chev',11,3)}</button>${o?`<div class="sgf2-menu b"><p>Every strokes gained number compares you with this level.</p>${BK_ORDER.map(b=>`<button data-act="sgfP" data-arg="b:${b}" class="${bk===b?'on':''}">${BASE[b].n}${bk===b?ic('check',16,2.6):''}</button>`).join('')}</div>`:''}</span></div>`}
def('roundpart',{code:'NG21p',name:'One round, by part',note:'L1 from the round report. The full analysis for one round: Scoring, Off the tee, Approach, Greenside, Putting and Clubs. Counts, not percentages, next to the golfer’s usual from all their other rounds. This round / All rounds switches scope.',
 init:p=>({k:p.k||'score'}),
 mount:(a,L)=>{const q=L.el.querySelector('.pf-areas'),on=q&&q.querySelector('.on');if(on)q.scrollLeft=Math.max(0,on.offsetLeft-q.offsetLeft-(q.clientWidth-on.offsetWidth)/2)},
 render(a,p,f){const {r,w}=findR(p.id);if(!r)return SB()+H1('Round')+`<div class="empty" style="margin-top:120px">This round was deleted</div>`;
  const sid=w,bk=rbase(a,sid),sbs=isSbs(r),D=rpData(sbs?[r]:[],bk),others=rds(sid).filter(x=>x.id!==r.id),ok=RP_PARTS.filter(([k])=>k==='score'||(sbs&&(k!=='club'||rpHasClubs(D)))),k=ok.some(x=>x[0]===f.k)?f.k:'score',s=rstat(r),dd=s.score-s.par;
  const Os=others.filter(isSbs),OD=sbs&&Os.length>=3&&k!=='score'&&k!=='club'?rpData(Os,bk):null,U=OD?rpNums(OD):null,N=sbs?rpNums(D):null,res=sbs?D.per[0].res:null;let body='';const keep=AR_COUNT;AR_COUNT=true;
  try{
   if(k==='score'){const u=others.length>=3?inMean(others.map(x=>{const q=rstat(x);return (q.score-q.par)*r.holes.length/q.n})):null,sel=rpSel(f.hh);
    body=`<div class="card ar-hero"><span class="ar-ey">Scoring · this round</span><div class="ar-big"><b class="disp">${s.score}</b><span>${dd===0?'level par':Math.abs(dd)+(dd>0?' over par':' under par')}${u!=null?`<br>usual <b class="rp-us">${tpS1(u)}</b>`:''}</span></div>${sbs?`<div class="rp-ch">${rpStrip(r,res,res.holes.map(h=>h.sg),sel)}</div>`:''}</div>`+rpScore(r,others,D,bk)}
   else if(k==='club')body=rpClub(r,D);
   else{const list=D.shots.filter(x=>x.cat===k),g=res.cats[k],us=Os.length>=3?inMean(OD.per.map(x=>x.res.cats[k])):null,per=r.holes.map((h,i)=>{const L=list.filter(x=>x.hole===i);return L.length?rpSum(L):null}),cat=CATS.find(c=>c[0]===k)[1];
    body=rpHero(cat,g,us,bk,rpLead(list,k),debtLine(k,debtAvg([r],bk),g).replace(/ a round of /g,' of ')+`<div class="rp-ch">${rpStrip(r,res,per,rpSel(f.hh))}</div>`)
     +({ott:rpOtt,app:rpApp,arg:rpArg,putt:rpPutt})[k](r,N,U,bk,D,f)+(list.length?rpList(r,res,list,k,f):'')}
  }finally{AR_COUNT=keep}
  const foot=k==='club'?'':`<p class="rp-foot">${others.length>=3?`Usual is the average of ${a.role==='golfer'?'your':'their'} other ${k==='score'?others.length:Os.length} rounds${k==='score'?'':' logged shot by shot'}.`:'Your usual shows here once you have three other rounds.'} One round is a small sample, so these are counts.${sbs?'':' Log a round shot by shot to see every part of your game.'}</p>`;
  return SB()+H1('Round')+SCROLL(`<div class="pad"><div class="rp-hd"><b>${esc(r.course)}</b><span>${fdate(r.d)} · ${s.score} (${rpTP(dd)})</span></div>${rpBar(a,sid,k)}${ok.length>1?`<div class="pills nw pf-areas" style="margin-bottom:12px">${ok.map(([c,l])=>`<button class="pill sm ${k===c?'on':''}" data-set="k=${c}">${l}</button>`).join('')}</div>`:''}${body}${foot}</div>`,102,'pb-tab')}});

/* the way in: every part of the round, on the round report */
function rpCard(r,sid,bk){const sbs=isSbs(r),s=rstat(r),go=k=>goA('roundpart',{id:r.id,sid,k}),c=fn=>r.holes.filter(fn).length,sc=[rpPl(c(h=>h.s<h.p),'birdie'),rpPl(c(h=>h.s===h.p+1),'bogey')].join(' · ');
 const line=(k,l,sub,v,M)=>`<button class="rp-r" ${go(k)}><span class="grow"><b>${l}</b><small>${sub}</small></span>${v==null?'':`<span class="tr"><i class="${v>=0?'p':'n'}" style="width:${(Math.abs(v)/M*50).toFixed(1)}%;${v>=0?'left:50%':'right:50%'}"></i><u></u></span><strong class="${v>=.05?'sgp':v<=-.05?'sgn':''}">${sg1(v)}</strong>`}${CHEV}</button>`;
 if(!sbs)return `<div class="card ar-c rp-card">${line('score','Scoring breakdown','By par, by nine and under pressure')}</div>`;
 const D=rpData([r],bk),N=rpNums(D),g=D.per[0].res.cats,M=Math.max(1,...Object.values(g).map(Math.abs)),clubs=new Set(D.shots.filter(x=>x.club&&x.lie!=='G').map(x=>x.club)).size;
 return `<div class="card ar-c rp-card"><div class="ar-h"><span>Every part of this round</span></div>
  ${line('score','Scoring',sc)}${line('ott','Off the tee',`${rpOf(...N.fw)} fairways${N.drive.length?` · ${Math.round(inMean(N.drive))} yd`:''}`,g.ott,M)}${line('app','Approach',`${rpOf(...N.gir)} greens${N.prox.length?` · ${Math.round(inMean(N.prox))} ft`:''}`,g.app,M)}${line('arg','Greenside',N.up[1]?`${rpOf(...N.up)} up and down`:'No greenside shots',g.arg,M)}${line('putt','Putting',`${rpPl(N.putts,'putt')}${N.three?` · ${rpPl(N.three,'three-putt')}`:''}`,g.putt,M)}${clubs?line('club','Clubs',`${rpPl(clubs,'club')} used`):''}</div>`}
{const RS=SCREENS.round,_r=RS.render;RS.render=function(a,p,f){const html=_r.apply(this,arguments),{r,w}=findR(p.id);if(!r)return html;const card=rpCard(r,w,rbase(a,w)),mk='<!--rp-->';return html.includes(mk)?html.replace(mk,()=>card):html}}
/* from the filters: "One round" opens the list to pick from */
ACT.sgfOne=a=>{SGF_OPEN=null;a.open('game',{sid:'sk',seg:'rounds'})};
