/* ---------- AREA PAGES v2 (Off the tee, Approach, Greenside, Putting) ----------
   One layout: hero (SG, shot debt, round by round) → what stands out → key numbers (same as the tab, against the benchmark,
   with sample sizes) → the area's own analyses, each a card with its title inside → costliest shots → practise it.
   Everything follows the filters. Approach counts only shots played at the green. Observations, not advice. */
/* one-round pages show counts, not percentages (round1.js) */
let AR_COUNT=false;
/* one analysis open, the rest one tap away. Every card whose title isn't in keep becomes a row under More detail; f.fold holds the open ones */
function arFold(f,html,keep){const t=document.createElement('div');t.innerHTML=html;const open=(f.fold||'').split('|'),out=[],rows=[];
 [...t.childNodes].forEach(n=>{const h=n.nodeType===1&&n.matches('.ar-c')&&n.querySelector(':scope>.ar-h'),l=h&&h.querySelector('span').textContent;if(!h||keep.includes(l)){out.push(n.outerHTML||n.textContent);return}
  const e=h.querySelector('em'),sub=e?e.textContent:'',on=open.includes(l),tight=n.classList.contains('ar-cost');h.remove();rows.push(`<div class="ar-fo ${on?'on':''}"><button data-act="arFo" data-arg="${esc(l)}" aria-expanded="${on}"><b>${esc(l)}</b><small>${esc(sub)}</small><span class="in-chv ${on?'up':''}">${CHEV}</span></button>${on?`<div class="ar-fb ${tight?'ar-cost':''}">${n.innerHTML}</div>`:''}</div>`)});
 return out.join('')+(rows.length?`<div class="card ar-c ar-more"><div class="ar-h"><span>More detail</span></div>${rows.join('')}</div>`:'')}
ACT.arFo=(a,l,L)=>{const s=new Set((L.f.fold||'').split('|').filter(Boolean));s.has(l)?s.delete(l):s.add(l);L.f.fold=[...s].join('|');a.refresh()};
const AR_KEEP={ott:['Where drives finish','Where drives finished'],app:['By distance'],arg:['Saving par'],putt:['Holing putts'],score:['How holes end','By par'],press:['Starting','Finishing']};
const arPct=(a,b)=>b?(AR_COUNT?`${a} of ${b}`:Math.round(a/b*100)+'%'):'–';
const arSG=v=>`<span class="${v>=.05?'sgp':v<=-.05?'sgn':''}">${sg1(v)}</span>`;
function arCard(title,body,sub=''){return `<div class="card ar-c"><div class="ar-h"><span>${title}</span>${sub?`<em>${sub}</em>`:''}</div>${body}</div>`}
function arTbl(cols,tmpl,rows){rows=rows.filter(Boolean);if(!rows.length)return '';return `<div class="ar-t" style="grid-template-columns:${tmpl}">${cols.map((c,i)=>`<b class="${i?'':'f'}">${c}</b>`).join('')}${rows.map(r=>r.map((c,i)=>`<span class="${i?'':'f'}">${c}</span>`).join('')).join('')}</div>`}
function arNote(t){return `<p class="ar-n">${t}</p>`}
function arRate(L){return `<div class="ar-bl c${L.length}">${L.map(([l,v,sub,cls])=>`<div class="${cls||''}"><b>${v}</b><span>${l}</span>${sub?`<small>${sub}</small>`:''}</div>`).join('')}</div>`}
function arBlocks2(L){const T=L.reduce((t,x)=>t+x[1],0)||1;let bi=-1,bv=-1;L.forEach((x,i)=>{if(!x[3]&&x[1]>bv){bv=x[1];bi=i}});
 return `<div class="ar-bl c${L.length}">${L.map(([l,v,sub,ok],i)=>`<div class="${ok?'ok':i===bi&&v?'big':''}"><b>${arPct(v,T)}</b><span>${l}</span>${sub?`<small>${sub}</small>`:''}</div>`).join('')}</div>`}
const TOUR_MK=[[2,99],[3,96],[4,88],[5,77],[6,66],[7,58],[8,50],[10,40],[12,32],[15,23],[20,15],[25,10],[30,7],[40,4],[50,3],[80,1]];
function makeRate(d,bk){let i=TOUR_MK.findIndex(x=>x[0]>=d);let v;if(i<=0)v=TOUR_MK[Math.max(0,i)][1];else if(i<0)v=1;else{const [d0,v0]=TOUR_MK[i-1],[d1,v1]=TOUR_MK[i];v=v0+(v1-v0)*(d-d0)/(d1-d0)}if(d>80)v=1;
 if(bk==='tour')return v;const hh=BASE[bk]?sxH(bk):+bk;const et=sxE('G',d,sxH('tour')),el=sxE('G',d,hh),r=Math.min(1,Math.max(.4,(2-el)/Math.max(.05,2-et)));return v*r}
function areaPage(a,p,f){const sid=p.sid||'sk',me=a.role==='golfer',bk=rbase(a,sid),all=rds(sid),R=rFilt(all),k=f.k||p.id||'app',cat=CATS.find(c=>c[0]===k);
 const pills=`<div class="pills nw pf-areas" style="margin-bottom:12px">${CATS.map(([c,l])=>`<button class="pill sm ${k===c?'on':''}" data-set="k=${c}">${l}</button>`).join('')}</div>`;
 const help=me?(S.golfer.joined&&stu('sk')?`<button class="btn w line" style="margin-top:18px" data-act="sgAsk" data-arg="${k}">${ic('msg',18,2)}Ask ${esc(S.coach.first)} about this</button>`:''):`<button class="btn w line" style="margin-top:18px" ${goA('c.videoLesson',{sid})}>${ic('video',18,2)}Send ${esc(meName(sid))} a drill</button>`;
 if(!R.length)return SB()+H1('Strokes gained')+SCROLL(`<div class="pad">${me?sgfBar(a):''}${pills}<div class="empty" style="margin-top:80px">No rounds match these filters</div></div>`,102,'pb-tab');
 const n=R.length,RS=R.filter(isSbs),ns=RS.length,g=ns?RS.reduce((t,r)=>t+sg18(r,bk)[k],0)/ns:null,n8=rN(R),Rc=RS.slice(-8),DB=debtAvg(RS,bk),D=inData(sid,bk),sh=D.n?D.shots.filter(s=>s.cat===k):[],hOf=s=>D.R[s.ri].holes[s.hole],rOf=s=>D.R[s.ri],ST=R.map(rstat),sum=x=>ST.reduce((t,s)=>t+(s[x]||0),0);
 const hero=`<div class="card ar-hero"><span class="ar-ey">${cat[1]} · ${ns} shot-by-shot round${ns===1?'':'s'}${n>ns?` of ${n}`:''}</span>${g==null?`<p class="ar-lead">No shot-by-shot rounds here yet.</p><p class="ar-n">Strokes gained comes only from rounds logged shot by shot. Scorecard rounds still count for the numbers below.</p>`:`<div class="ar-big"><b class="disp t-${T3(sgTone(g))}">${sg1(g)}</b><span>strokes ${g<0?'lost':'gained'} a round<br>against a ${BASE[bk].n.toLowerCase()}</span></div>${trendLine(trendCalc(RS.map(r=>sg18(r,bk)[k])),sg1)}${debtLine(k,DB,g)}`}
  ${Rc.length>1?`<div class="ar-ch">${lineChart(Rc.map(r=>sg18(r,bk)[k]),Rc.map(r=>r.d),sg1,cat[1]+' strokes gained by round')}</div>`:''}</div>`;
 const PX=k==='putt'&&D.n?puttData(D):null,hero2=PX?puttHero(D,bk,g,ns,n,trendLine(trendCalc(RS.map(r=>sg18(r,bk)[k])),sg1)):hero;
 const fd=ADVICE&&D.n&&k!=='putt'?areaFindData(D,k):null,find=fd?`<div class="card ar-find"><div class="grow"><span class="ar-ey">What stands out</span><b>${fd[1]}</b><span>${fd[2]}</span></div>${confChip(fd[3])}</div>`:'';
 let key='',body='';
 if(k==='ott'){const dr=sh,dd=dr.filter(s=>s.next&&!s.pen&&s.next.lie!=='G').map(s=>s.d-s.next.d),pen=dr.filter(s=>s.pen).length,trb=dr.filter(s=>s.pen||(s.next&&(s.next.lie==='X'||s.next.lie==='S'))).length;
  key=statCells([[arPct(sum('fwH'),sum('fwN')),'Fairways hit','fw',null,null,null,sum('fwN'),28,'tee shots'],[dd.length?Math.round(inMean(dd))+' yd':'–','Average drive',null,null,dd.length>=20?`Longest ${Math.max(...dd)} yd`:'',null,dd.length,20,'drives'],
   [D.n?(pen/D.n).toFixed(1):'–','Penalties a round','pen',null,null,null,D.nr,3,'rounds'],[arPct(trb,dr.length),'Into trouble',null,null,dr.length?`Trees, fairway bunker or penalty`:'',null,dr.length,28,'drives']],bk);
  if(dr.length){const fin=[['F','Fairway'],['R','Rough'],['S','Fairway bunker'],['X','Trees']].map(([L,l])=>[l,dr.filter(s=>!s.pen&&s.next&&s.next.lie===L)]).concat([['Penalty',dr.filter(s=>s.pen)]]).filter(x=>x[1].length);
   body+=arCard('Where drives finish',arTbl(['Finish','Drives','Share','SG a drive'],'1.5fr .7fr .7fr .9fr',fin.map(([l,ss])=>[l,ss.length,arPct(ss.length,dr.length),arSG(ss.reduce((t,s)=>t+s.sg,0)/ss.length)]))
    +arNote(`Playable (fairway or rough): <b>${arPct(dr.filter(s=>!s.pen&&s.next&&(s.next.lie==='F'||s.next.lie==='R')).length,dr.length)}</b> · Trouble: <b>${arPct(trb,dr.length)}</b>`)+zNote(dr));
   const ms=dr.filter(s=>!s.pen&&s.next&&s.next.lie!=='F'&&s.next.lie!=='G'),Lm=ms.filter(s=>s.next.side==='L'),Rm=ms.filter(s=>s.next.side==='R'),Cm=ms.filter(s=>s.next.side!=='L'&&s.next.side!=='R'),shp=stockShape(),cv=sd=>curveOf(sd);
   if(ms.length)body+=arCard('How drives miss',arTbl(['Miss','Drives','Share',shp==='straight'?'SG a drive':'With your '+shp,shp==='straight'?'':'SG a drive'].filter(Boolean),shp==='straight'?'1fr .8fr .8fr 1fr':'.8fr .7fr .7fr 1.3fr .9fr',
     [['Left',Lm],['Right',Rm],['Middle',Cm]].filter(x=>x[1].length).map(([l,ss])=>[l,ss.length,arPct(ss.length,ms.length)].concat(shp==='straight'?[]:[l==='Middle'?'–':`<b>${cv(l[0])}</b>`],[arSG(ss.reduce((t,s)=>t+s.sg,0)/ss.length)])))
     +arNote(shp==='straight'?`Set a stock shape to see overcurves and double crosses. <button class="in-link sm" ${goA('g.yard',{})}>Stock shape</button>`:`A ${shp} that misses ${(shp==='draw')!==leftH()?'left':'right'} curved too much; one that misses ${(shp==='draw')!==leftH()?'right':'left'} curved the wrong way. <button class="ar-lk" ${goA('g.yard',{})}>Change stock shape</button>`),`${ms.length} missed fairways`)}}
 if(k==='app'){const it=s=>intentOf(s,hOf(s).p),go=sh.filter(s=>it(s)==='green'),oth=sh.filter(s=>it(s)!=='green'),on=ss=>ss.filter(s=>s.next&&s.next.lie==='G'),mi=go.filter(s=>s.next&&s.next.lie!=='G'),
   pinM=mi.filter(s=>hOf(s).pin&&s.next.side),ss2=pinM.filter(s=>shortSided(s,hOf(s)));
  key=statCells([[arPct(sum('gir'),R.reduce((t,r)=>t+r.holes.length,0)),'Greens in regulation','gir',null,null,null,R.reduce((t,r)=>t+r.holes.length,0),36,'holes'],[arPct(on(go).length,go.length),'Greens hit from approaches',null,null,go.length?`${go.length} approaches at the green`:'',null,go.length,20,'approaches'],
   [on(go).length?Math.round(inMean(on(go).map(s=>s.next.d)))+' ft':'–','Proximity',null,null,on(go).length>=15?`On ${on(go).length} greens hit`:'',null,on(go).length,15,'greens'],[pinM.length?arPct(ss2.length,pinM.length):'–','Short-sided',null,null,pinM.length?'Of missed greens with a pin':'Needs Advanced rounds',null,pinM.length,10,'misses']],bk)
   +(oth.length?arNote(`Only shots played at the green count here. ${oth.length} layups and recoveries are left out; together they cost <b>${sg1(oth.reduce((t,s)=>t+s.sg,0)/D.n)}</b> a round.`):'');
  if(go.length){body+=leaveCard(go,hOf)+lieCard(go);body+=arCard('By distance',arTbl(['From','Greens',BSHORT[bk]||'Tour','Leave','A round'],'1.25fr .75fr .7fr .7fr .8fr',BAND.app.map(([lo,hi,l])=>{const ss=go.filter(s=>s.d>lo&&s.d<=hi);if(!ss.length)return null;const gg=on(ss),pct=gg.length/ss.length*100,tr=greenRate(APP_TOUR[l],bk);
     return [`${l}<small>${ss.length} shots</small>`,`<b>${Math.round(pct)}%</b>`,Math.round(tr)+'%',gg.length?Math.round(inMean(gg.map(s=>s.next.d)))+' ft':'–',arSG(ss.reduce((t,s)=>t+s.sg,0)/D.n)]})));
   if(pinM.length>=4){const after=(list)=>{const nx=list.map(s=>D.shots.find(x=>x.ri===s.ri&&x.hole===s.hole&&x.i===s.i+1)).filter(x=>x&&x.cat==='arg');const ud=nx.filter(x=>{const left=D.shots.filter(y=>y.ri===x.ri&&y.hole===x.hole&&y.i>=x.i).length;return left<=2});return [nx.length,ud.length]};
    const [a1,u1]=after(ss2),[a2,u2]=after(pinM.filter(s=>!shortSided(s,hOf(s))));
    body+=arCard('Missed greens',arBlocks2([['Safe side',pinM.length-ss2.length,'',true],['Short-sided',ss2.length,'']])+arNote(`${a1&&a2?`Up and down after a short-sided miss: <b>${arPct(u1,a1)}</b> (${a1}). From the safe side: <b>${arPct(u2,a2)}</b> (${a2}).`:''} Losses on short-sided chips count as shot debt on your approaches.`),`${pinM.length} with a pin recorded`)}
   const cm=go.map(s=>clubMatch(s,hOf(s),rOf(s))).filter(Boolean);if(cm.length>=6){const c=x=>cm.filter(m=>m.cls===x).length,un=go.filter(s=>{const m=clubMatch(s,hOf(s),rOf(s));return m&&m.cls==='under'&&s.next&&s.next.side==='SH'}).length;
    body+=arCard('Club vs yardages',arBlocks2([['Matched',c('match'),'',true],['Under',c('under'),un?`${un} finished short`:''],['Over',c('over'),'']])+arNote(`Club carry against the distance to the pin. <button class="ar-lk" ${goA('g.yard',{})}>Your yardages</button>`),`${cm.length} approaches with a club`)}
   body+=tDispTbl('From',BAND.app.map(([lo,hi,l])=>[l,tSide(go.filter(s=>s.d>lo&&s.d<=hi),s=>s.next&&s.next.lie==='G','Green').filter(p=>p[2]!=='p')])).replace('<div class="card','<div class="card ar-c ar-disp"><div class="ar-h"><span>Where approaches miss</span></div><div class="x')+'</div>'}}
 if(k==='arg'){const grp={};D.shots.forEach(s=>{const kk=s.ri+'-'+s.hole;(grp[kk]=grp[kk]||[]).push(s)});const ud=[];
  Object.values(grp).forEach(ss=>{const j=ss.findIndex(s=>s.cat==='arg');if(j>=0){const s=ss[j],h=hOf(s),pr=ss[j-1];ud.push({s,lie:s.lie,d:s.d,ok:ss.length-j<=2,leave:s.next&&s.next.lie==='G'?s.next.d:null,ssd:!!(pr&&pr.cat==='app'&&h.pin&&shortSided(pr,h))})}});
  const sand=ud.filter(u=>u.lie==='S'),easy=R.reduce((t,r)=>t+t5Round(r).c.easy,0),ok=L=>L.filter(u=>u.ok).length;
  key=statCells([[arPct(sum('saved'),sum('miss')),'Scrambling','scr',null,null,null,sum('miss'),15,'chances'],[arPct(ok(ud),ud.length),'Up and down','ud',null,null,null,ud.length,15,'chances'],
   [arPct(ok(sand),sand.length),'Sand saves','sand',null,null,null,sand.length,10,'bunker shots'],[D.n?(easy/D.n).toFixed(1):'–','Easy saves missed a round',null,null,'Fairway or rough, within 30 yd',null,D.nr,3,'rounds']],bk);
  body+=saveAvg(RS);
  if(ud.length){const row=(l,L)=>L.length?[`${l}<small>${L.length} shots</small>`,`<b>${arPct(ok(L),L.length)}</b>`,L.filter(u=>u.leave!=null).length?Math.round(inMean(L.filter(u=>u.leave!=null).map(u=>u.leave)))+' ft':'–',arSG(L.reduce((t,u)=>t+u.s.sg,0)/L.length)]:null;
   body+=arCard('By lie',arTbl(['From','Up and down','Leave','SG a shot'],'1.3fr .9fr .7fr .8fr',[['F','Fairway'],['R','Rough'],['S','Bunker']].map(([L,l])=>row(l,ud.filter(u=>u.lie===L)))));
   body+=arCard('By distance',arTbl(['From','Up and down','Leave','SG a shot'],'1.3fr .9fr .7fr .8fr',[[0,10,'Up to 10 yd'],[10,20,'11–20 yd'],[20,30,'21–30 yd']].map(([lo,hi,l])=>row(l,ud.filter(u=>u.d>lo&&u.d<=hi)))));
   const sd=ud.filter(u=>u.ssd),nd=ud.filter(u=>!u.ssd&&D.R[u.s.ri].holes[u.s.hole].pin);
   if(sd.length>=3)body+=arCard('After a short-sided approach',arRate([['Short-sided',arPct(ok(sd),sd.length),`${sd.length} chances`,'big'],['Other misses',arPct(ok(nd),nd.length),`${nd.length} chances`,'ok']])+arNote('Up and down from each. Losses after a short-sided miss count as shot debt on the approach.'))}}
 if(k==='putt'){const holes=R.flatMap(r=>r.holes),G=PX?goodPutts(PX):null,
   pg=D.n?(()=>{let p=0,c=0;D.per.forEach(x=>x.r.holes.forEach(h=>{const P=h.pos,j=P?P.findIndex(y=>y.lie==='G'):-1;if(j>=0&&h.s-h.pt<=h.p-2){p+=h.pt;c++}}));return c?[p/c,c]:null})():null;
  key=statCells([[(sum('putts')/n8).toFixed(1),'Putts a round','putts',null,null,null,n,3,'rounds'],[(holes.filter(h=>h.pt>=3).length/n8).toFixed(1),'Three-putts a round','three',null,null,null,n,3,'rounds'],
   [G&&G.n?Math.round(G.rate*100)+'%':'–','Good putts',null,null,G&&G.n?'Good roll, holed or not':'Needs an Advanced round',null,G?G.n:0,30,'putts'],[PX?stressN(PX,D).toFixed(1):'–','Testers left a round',null,null,'Second putts of 3–6 ft',null,ns,3,'rounds']],bk)
   +arNote(`Putts a round rises when you hit more greens.${pg?` Putts per green hit: <b>${pg[0].toFixed(2)}</b>.`:''}`);
  if(PX)body+=puttBody(D,bk,PX)}
 const worst=sh.slice().sort((x,y)=>x.sg-y.sg).slice(0,3),cost=worst.length?arCard('Costliest shots',worst.map(s=>{const d=sxDesc(s,rOf(s));return row('',d[0],`${d[1]} · ${fdate(rOf(s).d)}`,`<b class="sgn" style="font-size:15px">${sx2(s.sg)}</b>`,goA('round',{id:rOf(s).id,sid}))}).join('')).replace('card ar-c','card ar-c tight ar-cost'):'';
 const none=!D.n?`<div class="card ar-c">${arNote('Log rounds shot by shot to see where these strokes come from.')}</div>`:'';
 return SB()+H1('Strokes gained')+SCROLL(`<div class="pad">${me?sgfBar(a):''}${pills}${hero2}${find}<div class="ar-key">${key}</div>${arFold(f,body+none+cost,AR_KEEP[k])}${help}</div>`,102,'pb-tab')}
