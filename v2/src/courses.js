/* ---------- COURSES ANYWHERE, AND WHERE THE TEES REALLY WERE (28 Dec 2026) ----------
   Strokes gained needs one thing from a course: how long each hole played from the tee that day. The card is only the starting guess.
   Three steps, biggest error first:
     1 the right tee set        → picked once per course, remembered
     2 how the day was set up   → as the card, further up or further back by about N yards a hole, or read from the day's yardage sheet
     3 one hole that was moved  → tap Yards on the hole; a tee shot that looks too long asks "was the tee up?"
   A tee yardage is stored with its round (first position of each hole) and the round keeps its own copy of the card, so a later change
   to a course never changes an old round. ts:'set' on the tee position means the golfer set it, and a change of tees leaves it alone.
   DIR is an invented sample. In production it is the course provider's search, behind Fore!'s own server. Metres on the card are converted. */
const M2Y=1.0936,TCOL={Black:'#1b1917',Blue:'#2f6fb5',White:'#ffffff',Yellow:'#f0c430',Gold:'#d3a52c',Red:'#c8412b',Green:'#2f8f5e',Tournament:'#1b1917'};
const PAR_Y=[165,390,520],YOK={3:[70,275],4:[230,520],5:[420,700]};
const DIR=(()=>{const G=(n,town,cc,T,o={})=>{const r=sxRng(n.length*977+town.length*31),P=o.p||[4,5,4,3,4,4,3,5,4,4,3,4,5,4,4,3,4,5],hc=P.map((p,i)=>[r(),i]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),si=[];hc.forEach((h,j)=>si[h]=j+1);
   const b=P.map(p=>p===3?165+r()*50:p===4?375+r()*80:525+r()*50),S=b.reduce((x,y)=>x+y,0);
   return {n,town,cc,p:P,si,unit:o.m?'m':'yd',nines:o.nines,holes:P.length,x9:o.x9,none:o.none,tees:T.map(([t,tot,cr,sl])=>({n:t,cr,sl,y:b.map((y,i)=>Math.round(y*tot/S))}))}};
 return [
 G('Lakeside Tri-Nine','Bengaluru','India',[['Blue',10350],['White',9720],['Red',8300]],{p:[4,3,4,5,4,4,3,4,5,4,4,3,5,4,3,4,4,5,5,4,3,4,4,3,4,5,4],nines:['Lake','Valley','Ridge']}),
 G('Pine Hill Nine','Shillong','India',[['White',2980],['Red',2510]],{p:[4,4,3,5,4,4,3,4,4],x9:1}),
 G('Aamby Ridge Golf Club','Pune','India',[],{none:1}),
 G('Kerrow Links','Cornwall','England',[['White',6605,71.9,128],['Yellow',6240,70.2,124],['Red',5515,72.1,125]]),
 G('Dunmarra Old Links','County Clare','Ireland',[['Blue',6890,73.4,134],['White',6520,71.7,130],['Green',5990,69.2,123],['Red',5380,71.4,124]]),
 G('Pinhook Ridge','North Carolina','United States',[['Black',7180,75.1,142],['Blue',6740,72.9,136],['White',6310,70.8,130],['Gold',5720,68.1,121],['Red',5060,69.8,119]]),
 G('Wattle Creek','Victoria','Australia',[['Black',6930,74,135],['Blue',6560,72.2,131],['Red',5650,73,128]],{m:1}),
 G('Saffron Dunes','Dubai','United Arab Emirates',[['Black',7260,75.4,139],['Blue',6810,73.2,133],['White',6350,71,127],['Red',5400,70.9,122]]),
 G('Suan Rim Country Club','Chiang Mai','Thailand',[['Blue',6880,73.1,131],['White',6430,70.9,126],['Red',5480,71.2,123]]),
 G('Karoo Edge','Western Cape','South Africa',[['Yellow',6710,72.6,132],['White',6290,70.5,127],['Red',5410,71.7,125]],{m:1}),
 G('Monte Pinhal','Algarve','Portugal',[['White',6620,72,130],['Yellow',6260,70.3,126],['Red',5390,71.5,124]],{m:1})]})();
/* the courses already in the app: where they are, and their tees */
const CINFO={'Aravalli Links':['Gurugram','India'],'Sohna Road Golf Centre':['Gurugram','India'],'Golfers’ Green':['New Delhi','India'],'Golmuri Golf Club, Jamshedpur':['Jamshedpur','India'],'Beldih Golf Club, Jamshedpur':['Jamshedpur','India'],'Golmuri + Beldih (Tata Open card)':['Jamshedpur','India']};
const tot=y=>y.reduce((a,b)=>a+(b||0),0),nf=v=>v.toLocaleString('en-IN');
function crsDef(n){const d=DIR.find(x=>x.n===n),c=COURSES.find(x=>x.n===n);if(d&&!(d.none&&c))return d;if(!c)return null;const I=CINFO[n],real=/Golmuri|Beldih/.test(n);
 return {n,town:I?I[0]:c.town||'Added by you',cc:I?I[1]:c.cc||'',p:c.p,si:c.si,unit:'yd',holes:c.p.length,mine:c._user,tees:c.tees||(real||c._user?[{n:'Tournament',y:c.y}]:[['Blue',1],['White',.945],['Red',.82]].map(([t,k])=>({n:t,y:c.y.map(v=>Math.round(v*k))})))}}
const crsAll=()=>COURSES.map(c=>crsDef(c.n)).concat(DIR.filter(d=>!COURSES.some(c=>c.n===d.n)));
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’'.,]/g,'');
function crsFind(q){const w=norm(q).split(/\s+/).filter(Boolean);return w.length?crsAll().filter(d=>{const h=norm(`${d.n} ${d.town} ${d.cc}`).split(/[\s+()-]+/);return w.every(x=>h.some(y=>y.startsWith(x)))}):[]}
/* two nines out of three, or one nine twice */
const nineIx=(d,N)=>d.nines?N.flatMap(k=>Array.from({length:9},(_,i)=>k*9+i)):d.x9?[0,1,2,3,4,5,6,7,8,0,1,2,3,4,5,6,7,8]:d.p.map((_,i)=>i);
function cardOf(d,f){const ix=nineIx(d,f.nines||[0,1]),T=d.tees[f.tee]||d.tees[0],p=ix.map(i=>d.p[i]),y=ix.map(i=>T&&T.y[i]||0);let si=d.si?ix.map(i=>d.si[i]):null;
 if(si&&(d.nines||d.x9))si=(()=>{const o=[];[0,9].forEach((a,h)=>si.slice(a,a+9).map((v,j)=>[v,j]).sort((x,z)=>x[0]-z[0]).forEach(([,j],r)=>o[a+j]=r*2+1+h));return o})();
 return {p,y,si,tee:T?T.n:'',cr:T&&T.cr,sl:T&&T.sl,label:d.nines?(f.nines||[0,1]).map(k=>d.nines[k]).join(' + '):''}}
const todayY=(cd,f)=>cd.y.map((v,i)=>f.ov&&f.ov[i]?f.ov[i]:v?Math.max(50,v+(f.set==='up'?-f.q:f.set==='back'?f.q:0)):0);
const crsRow=(d,sub)=>row(`<span class="ico g">${ic('flag',18,2)}</span>`,esc(d.n),sub||`${esc(d.town)}${d.cc?', '+esc(d.cc):''} · ${d.none?'no scorecard yet':d.nines?'27 holes':d.x9?'9 holes':'par '+tot(d.p)}`,CHEV,`data-act="crsGo" data-arg="${esc(d.n)}"`);

/* where did you play: search anywhere, then the ones you play, then the ones nearby */
function crsPick(f){const q=(f.q||'').trim(),seen=[];rds('sk').slice().reverse().forEach(r=>{if(!seen.includes(r.course)&&crsDef(r.course))seen.push(r.course)});const rec=seen.slice(0,3),near=crsAll().filter(d=>['Gurugram','New Delhi'].includes(d.town)&&!rec.includes(d.n)).concat(crsAll().filter(d=>d.mine&&!rec.includes(d.n))),hit=crsFind(q);
 const add=row(`<span class="ico o">${ic('plus',18,2.2)}</span>`,'Can’t find your course?','Add it from a photo, or type it in',CHEV,`data-act="crsAdd"`),lab=t=>`<div class="lbl" style="margin-top:14px">${t}</div>`,L=x=>`<div class="card tight">${x}</div>`;
 return `<div class="lbl" style="margin-top:4px">Where did you play?</div><div class="input">${ic('search',18,2)}<input data-f="q" data-live value="${esc(f.q||'')}" placeholder="Course, town or country" aria-label="Search courses" autocomplete="off"></div>
 ${q?L((hit.length?hit.slice(0,8).map(d=>crsRow(d)).join(''):`<div class="t2" style="padding:14px 16px">No course called “${esc(q)}”.</div>`)+add)
   :(rec.length?lab('Your courses')+L(rec.map(n=>crsRow(crsDef(n))).join('')):'')+(near.length?lab('Near you')+L(near.map(d=>crsRow(d)).join('')):'')+`<div style="height:10px"></div>`+L(add)}`}
ACT.crsAdd=(a,_,L)=>a.open('g.addCourse',{n:((L&&L.f.q)||'').trim()});
ACT.crsGo=(a,n)=>{const d=crsDef(n);if(!d)return;if(d.none)a.open('g.addCourse',{n,known:1});else a.open('g.tees',{n})};

/* which tees, and how the course was set up that day */
const teeMem=d=>{const m=(S.teeLast||{})[d.n]||(rds('sk').some(r=>r.course===d.n)?{tee:0}:{});return {tee:m.tee!=null&&d.tees[m.tee]?m.tee:d.tees.length>2?1:0,nines:m.nines||[0,1],last:m.tee}};
def('g.tees',{lvl:'sheet',code:'NG23t',name:'Which tees?',note:'L2. After the course: the tee set (last one remembered), then whether the tees were as the card, further up or further back. Set one amount for every hole, type each hole, or photograph the day’s yardage sheet, which also fills in the pins. The same sheet fixes a saved round from its report.',
 init:p=>{const r=p.rid?findR(p.rid).r:null,d=crsDef(r?r.course:p.n)||crsAll()[0],m=teeMem(d);if(!r)return {tee:m.tee,nines:m.nines,last:m.last,set:'card',q:10,ov:null,pins:null};
  const y=r.play;if(y)return {tee:Math.max(0,d.tees.findIndex(t=>t.n===y.tee)),nines:y.nines||[0,1],set:y.set||'card',q:y.q||10,ov:y.ov||null,pins:null};
  return {tee:0,nines:[0,1],set:'card',q:10,ov:null,pins:null}},
 render(a,p,f){const r=p.rid?findR(p.rid).r:null,d=crsDef(r?r.course:p.n);if(!d)return SHEET('Which tees?','');const cd=cardOf(d,f),ty=todayY(cd,f),A=tot(cd.y),B=tot(ty),diff=B-A,no=f.ov?f.ov.filter(Boolean).length:0;
  const tees=d.tees.map((t,i)=>{const q=cardOf(d,{...f,tee:i});return `<button role="radio" aria-checked="${f.tee===i}" class="tp-t ${f.tee===i?'on':''}" data-act="tpTee" data-arg="${i}"><i style="background:${TCOL[t.n]||'#d8d1c8'}"></i><span class="grow"><b>${esc(t.n)}</b>${q.cr?`<small>Rating ${q.cr} · slope ${q.sl}</small>`:f.last===i&&!r?'<small>Your last tees here</small>':''}</span><span class="tp-y">${tot(q.y)?nf(tot(q.y))+' yd':'No yards'}</span></button>`}).join('');
  return SHEET(esc(d.n),`${d.nines&&!r?`<div class="lbl" style="margin-top:0">Which nines, in order</div><div class="pills">${d.nines.map((n,i)=>{const at=f.nines.indexOf(i);return `<button class="pill sm ${at>=0?'on':''}" data-act="tpNine" data-arg="${i}">${at>=0?(at+1)+' · ':''}${n}</button>`}).join('')}</div>`:''}
  <div class="lbl" ${d.nines&&!r?'':'style="margin-top:0"'}>Which tees?</div><div class="tp-l" role="radiogroup" aria-label="Tees">${tees}</div>${d.unit==='m'?`<p class="t3" style="margin:8px 4px 0">The card is in metres. Fore! shows yards.</p>`:''}
  ${A?`<div class="lbl">Where were the tees that day?</div><div class="seg">${[['up','Further up'],['card','As the card'],['back','Further back']].map(([k,l])=>`<button class="${!no&&f.set===k?'on':''}" data-act="tpSet" data-arg="${k}" aria-pressed="${!no&&f.set===k}">${l}</button>`).join('')}</div>
  ${!no&&f.set!=='card'?`<div class="tp-q"><span>About this much on every hole</span><div class="stepper"><button data-act="tpQ" data-arg="-5" aria-label="Less" ${f.q<=5?'disabled':''}>−</button><b>${f.q} yd</b><button data-act="tpQ" data-arg="5" aria-label="More" ${f.q>=60?'disabled':''}>+</button></div></div>`:''}
  <div class="tp-sum"><b class="disp">${nf(B)}</b><span>yards played${diff?`<br>${nf(Math.abs(diff))} ${diff<0?'shorter':'longer'} than the card`:', same as the card'}</span>${no?`<button data-act="tpClear">Reset</button>`:''}</div>
  <div class="card tight" style="margin-top:12px">${row(`<span class="ico">${ic('edit',17,2)}</span>`,'Set it hole by hole',no?`${no} hole${no===1?'':'s'} set`:'If you know the yardages',CHEV,'data-act="tpHoles"')}${r?'':row(`<span class="ico">${ic('cam',17,2)}</span>`,'Photo of the yardage sheet',f.pins?'Read: 18 yardages and pins':'Reads every hole and the pins',f.pins?ic('check',18,2.6):CHEV,'data-act="tpPhoto"')}</div>`:`<p class="t2" style="margin:14px 4px 0;font-size:14px">No yardages on file. Fore! asks for each hole’s length as you log it.</p>`}`,
  r?`<button class="btn w" data-act="tpSave" data-arg="${r.id}">Update the round</button>`:`<button class="btn w" data-act="tpStart">Start the round</button>`)}});
ACT.tpTee=(a,i,L)=>{L.f.tee=+i;L.f.ov=null;L.f.pins=null;a.paint(L)};
ACT.tpSet=(a,k,L)=>{L.f.set=k;L.f.ov=null;L.f.pins=null;a.paint(L)};
ACT.tpQ=(a,n,L)=>{L.f.q=Math.max(5,Math.min(60,L.f.q+ +n));a.paint(L)};
ACT.tpClear=(a,_,L)=>{L.f.ov=null;L.f.pins=null;L.f.set='card';a.paint(L)};
ACT.tpNine=(a,i,L)=>{const N=L.f.nines.slice(),k=N.indexOf(+i);if(k>=0){if(N.length<2)return;N.splice(k,1)}else{if(N.length>1)N.shift();N.push(+i)}L.f.nines=N;L.f.ov=null;a.paint(L)};
ACT.tpPhoto=(a,_,L)=>{const cd=cardOf(crsDef(L.p.n),L.f),r=sxRng(tot(cd.y));L.f.ov=cd.y.map(v=>v+Math.round(r()*26-16));L.f.pins=cd.y.map(()=>({d:'FMB'[Math.floor(r()*3)],s:'LCR'[Math.floor(r()*3)]}));a.paint(L);a.toast('Sheet read: 18 yardages and pins (simulated)')};
ACT.tpHoles=(a,_,L)=>a.open('g.teeHoles',{});
const tpL=a=>a.stack.find(l=>l.id==='g.tees');
/* a grid of holes: the yards for each, with anything that doesn't fit its par marked */
const yBad=(p,v)=>v>0&&(v<YOK[p][0]||v>YOK[p][1]);
function yGrid(p,f,card,pars){return [0,9].map(b=>{const H=p.map((x,i)=>[x,i]).slice(b,b+9);if(!H.length)return '';const s=H.reduce((t,[,i])=>t+(+f['y'+i]||0),0);
 return `<div class="yg-h"><b>${b?'In':'Out'}</b><span>${s?nf(s)+' yd':''}</span></div><div class="yg">${H.map(([x,i])=>{const v=+f['y'+i]||0;return `<div class="${yBad(x,v)?'bad':card&&v&&v!==card[i]?'ch':''}"><span><em>${i+1}</em>${pars?`<button data-act="acPar" data-arg="${i}" aria-label="Hole ${i+1}, par ${x}. Change par">par ${x}</button>`:`<small>par ${x}</small>`}</span><input data-f="y${i}" data-live inputmode="numeric" maxlength="3" value="${esc(String(f['y'+i]==null?'':f['y'+i]))}" placeholder="–" aria-label="Hole ${i+1} yards">${card?`<small>card ${card[i]||'–'}</small>`:''}</div>`}).join('')}</div>`}).join('')}
def('g.teeHoles',{lvl:'sheet',code:'NG23h',name:'Yardages, hole by hole',note:'L2. Every hole’s yardage for the day. Holes changed from the card are marked, and a length that doesn’t fit the par is flagged.',
 init:(p,a)=>{const T=tpL(a);if(!T)return {};const r=T.p.rid?findR(T.p.rid).r:null,cd=cardOf(crsDef(r?r.course:T.p.n),T.f),o={};todayY(cd,T.f).forEach((v,i)=>o['y'+i]=v||'');return o},
 render(a,p,f){const T=tpL(a);if(!T)return SHEET('Yardages','');const r=T.p.rid?findR(T.p.rid).r:null,cd=cardOf(crsDef(r?r.course:T.p.n),T.f),s=cd.y.reduce((t,_,i)=>t+(+f['y'+i]||0),0);
  return SHEET('Yardages that day',yGrid(cd.p,f,cd.y),`<button class="btn w" data-act="tpHolesOk">Use these · ${nf(s)} yd</button>`)}});
ACT.tpHolesOk=(a,_,L)=>{const T=tpL(a);if(T){const r=T.p.rid?findR(T.p.rid).r:null,cd=cardOf(crsDef(r?r.course:T.p.n),T.f),y=cd.y.map((v,i)=>+L.f['y'+i]||v);T.f.ov=y.some((v,i)=>v!==cd.y[i])?y:null;T.f.set='card'}a.back()};
/* the course as played: c.y is today's yardage, c.cy the card */
function playCourse(d,f){const cd=cardOf(d,f),y=todayY(cd,f);return {n:d.n,p:cd.p,si:cd.si,y,cy:cd.y,tee:cd.tee,cr:cd.cr,sl:cd.sl,nines:d.nines?f.nines:undefined,nl:cd.label,set:f.set,q:f.q,ov:f.ov,pins:f.pins}}
const playOf=c=>c.tee===undefined?undefined:{tee:c.tee,p:c.p,si:c.si,y:c.y,cy:c.cy,cr:c.cr,sl:c.sl,nines:c.nines,nl:c.nl,set:c.set,q:c.q,ov:c.ov};
ACT.tpStart=(a,_,L)=>{const d=crsDef(L.p.n),c=playCourse(d,L.f);if(!COURSES.some(x=>x.n===d.n))COURSES.push({n:d.n,p:c.p,y:c.cy,si:c.si,town:d.town,cc:d.cc,_user:1});S.teeLast={...S.teeLast,[d.n]:{tee:L.f.tee,nines:L.f.nines}};
 a.back();setTimeout(()=>{if(a.top().id==='g.addRound')a.back();setTimeout(()=>{if((S.arMode||'sbs')==='card'){S.ar={c,h:0,d:iso(NOW),holes:c.p.map(p=>({p,s:p,pt:2,fw:p>3?'hit':null}))};a.open('g.ar')}else{sxStart(c);a.open('g.se')}},280)},280)};
/* fixing a saved round: every hole still on the card's yardage moves; ones the golfer set stay */
ACT.tpSave=(a,id,L)=>{const {r}=findR(id);if(!r)return;const c=playCourse(crsDef(r.course),L.f),old=JSON.stringify([r.play,r.holes]);let n=0;
 commit(()=>{r.play=playOf(c);r.playOk=1;if(isSbs(r))r.holes.forEach((h,i)=>{const P=h.pos;if(!P||!P[0]||P[0].ts==='set'||!c.y[i])return;const nx=P[1];if(nx&&nx.lie!=='G'&&!P[0].pen&&c.y[i]<=nx.d)return;if(P[0].d!==c.y[i]){P[0].d=c.y[i];n++}})});
 SX_DRV=null;a.back();a.toast(n?`${n} holes updated. Strokes gained recalculated`:'Tees saved',()=>{commit(()=>{const [pl,H]=JSON.parse(old);if(pl)r.play=pl;else delete r.play;delete r.playOk;r.holes=H});a.refresh()})};

/* ---------- one hole that was moved ---------- */
def('g.teeOne',{lvl:'sheet',short:true,code:'NG24y',name:'This hole’s yardage',note:'L2. Opens from Yards while logging. The card’s number, and what it played today.',
 init:()=>{const e=S.se,f=e&&e.holes[e.h].f;return {v:e?String(f&&f.tee||e.c.y[e.h]||''):''}},
 render(a,p,f){const e=S.se;if(!e)return SHEET('Yardage','');const k=e.h,cy=(e.c.cy||e.c.y)[k],v=+f.v||0;return SHEET(`Hole ${k+1} played`,`<div class="to-r"><button data-act="toN" data-arg="-5" aria-label="5 yards shorter">−</button><input data-f="v" data-live inputmode="numeric" maxlength="3" value="${esc(f.v)}" aria-label="Yards"><button data-act="toN" data-arg="5" aria-label="5 yards longer">+</button></div><p class="t2" style="text-align:center;margin:10px 0 0;font-size:14px">${cy?`Card: ${cy} yd${v&&v!==cy?` · ${Math.abs(v-cy)} ${v<cy?'up':'back'}`:''}`:'No yardage on the card'}</p>`,`<button class="btn w" data-act="toOk" ${v>=50?'':'disabled'}>Done</button>`)}});
ACT.toN=(a,n,L)=>{L.f.v=String(Math.max(50,(+L.f.v||PAR_Y[S.se.c.p[S.se.h]-3])+ +n));a.paint(L)};
function teeSet(v,k){const e=S.se;e.c={...e.c,y:e.c.y.map((x,i)=>i===k?v:x)};e.ts={...e.ts,[k]:1};const f=e.holes[k].f;if(f){f.tee=v;f.ts='set'}}
ACT.toOk=(a,_,L)=>{const e=S.se,v=+L.f.v,f=e&&e.holes[e.h].f;if(!e||v<50)return;const nx=f&&f.rows&&f.rows[0];if(nx&&nx.lie&&nx.lie!=='G'&&nx.d>=v){a.toast(`You had ${nx.d} yd left, so it can’t be shorter than that`);return}teeSet(v,e.h);if(f&&e.fi&&e.fi.k==='dist'&&e.fi.i===0)e.fi=sxNext(f);a.back();seRedraw(a)};
/* par 3s: the one yardage golfers know, because they measured it. On the same panel, no extra step */
const e2Tee3=(f,c,k)=>`<div class="e2-t3"><span>Played</span><button data-act="e2TN" data-n="-5" aria-label="5 yards shorter">−</button><button class="v" data-go="g.teeOne" aria-label="Type the yards">${f.tee} yd</button><button data-act="e2TN" data-n="5" aria-label="5 yards longer">+</button></div>`;
ACT.e2TN=sxAct((a,d,e)=>{const f=sxF();teeSet(Math.max(50,f.tee+ +d.n),e.h)});
/* the drive that doesn't fit: far past the golfer's own driving, and the tee still at the card's number */
function drvUse(club,skip){const all=[];rds('sk').forEach(r=>{if(r.id===skip)return;r.holes.forEach(h=>{const P=h.pos;if(P&&h.p>3&&P[1]&&!P[0].pen&&P[1].lie!=='G')all.push([P[0].d-P[1].d,P[0].club])})});const own=club?all.filter(x=>x[1]===club):[],v=(own.length>=10?own:all).map(x=>x[0]);return v.length>=10?{m:inMean(v),sd:inSd(v),n:v.length}:null}
function teeOdd(f,par){const r=f.rows&&f.rows[0];if(!r||par<4||f.ts==='set'||f.tqOk||!r.lie||r.lie==='G'||!(r.d>0)||!(f.tee>0)||f.penAt.includes(0))return null;const u=drvUse(f.teeClub,S.se.edit),d=f.tee-r.d;return u&&d>u.m+Math.max(30,1.8*u.sd)?{d,u:Math.round(u.m),t:Math.round((r.d+u.m)/5)*5}:null}
function e2TeeQ(f,c,k){const o=teeOdd(f,c.p[k])||{d:f.tee-f.rows[0].d,u:sxAvgDrive(),t:f.tee};
 return sxHead(`A ${o.d} yd drive?`,`You usually hit it ${o.u}. The hole is down as ${f.tee} yd`)+`<div class="pt-why"><button data-act="e2TQ" data-n="up"><b>The tee was up</b><span>Hole played about ${o.t} yd</span></button><button data-act="e2TQ" data-n="yes"><b>Yes, I hit it ${o.d}</b><span>Keep ${f.tee} yd</span></button><button data-act="e2TQ" data-n="fix"><b>The yards left are wrong</b><span>You logged ${f.rows[0].d} yd left</span></button></div>`}
ACT.e2TQ=sxAct((a,d,e)=>{const f=sxF(),o=teeOdd(f,e.c.p[e.h]);if(d.n==='fix'){e.fi={k:'lie',i:1};return}if(d.n==='up'&&o)teeSet(o.t,e.h);f.tqOk=1;e.fi=sxNext(f,{k:'teeq',i:1})});

/* ---------- on the round report ---------- */
function teeLine(r,me){const n=r.holes.length,pl=r.play,sb=isSbs(r);if(!sb&&!pl)return '';const y=sb?r.holes.map(h=>h.pos[0].d):pl.y,A=tot(y),cy=pl&&tot(pl.cy),df=cy&&pl.cy.length===n?A-cy:0;if(!A)return '';let hint='';
 if(me&&sb&&!r.playOk&&!(pl&&(pl.ov||pl.set!=='card'))){const D=r.holes.filter(h=>h.p>3&&h.pos[1]&&!h.pos[0].pen&&h.pos[1].lie!=='G').map(h=>h.pos[0].d-h.pos[1].d),u=drvUse(null,r.id);if(D.length>=8&&u&&u.n>=40){const g=inMean(D)-u.m;if(g>=15&&g>2.5*u.sd/Math.sqrt(D.length))hint=`<p class="tl-h">Drives averaged ${Math.round(inMean(D))} yd, ${Math.round(g)} over your usual. Were the tees further up?</p>`}}
 const t=`${pl&&pl.nl?esc(pl.nl)+' · ':''}${pl&&pl.tee?esc(pl.tee)+' tees · ':''}${nf(A)} yd${Math.abs(df)>=5?` · ${nf(Math.abs(df))} ${df<0?'shorter':'longer'} than the card`:''}`;
 return me&&crsDef(r.course)&&(!pl||pl.p.length===n)?`<div class="tl"><button ${goA('g.tees',{rid:r.id})}>${t}${ic('edit',12,2.2)}</button>${hint}</div>`:`<div class="tl"><span>${t}</span></div>`}

/* ---------- a course nobody has yet: photo or typed, checked on one grid, playable at once ---------- */
const AC_P=[4,4,3,5,4,3,4,5,4,4,3,4,5,4,4,3,4,5];
def('g.addCourse',{lvl:'sheet',code:'NG23',name:'Add a course',note:'L2. Name first, with look-alikes offered before anything is created. Then a photo of the scorecard, or pars by hand. Everything is checked on one grid; a length that doesn’t fit its par is flagged. With no yardages, the app asks for each hole’s length while logging. Playable straight away; shared with others only after a second golfer or our team confirms it.',
 init:p=>({n:p.n||'',step:0,p:AC_P.slice(),tee:'White',how:''}),
 render(a,p,f){const n=(f.n||'').trim();
  if(!f.step){const like=n.length>2&&!p.known?crsAll().filter(d=>norm(d.n).split(' ').some(w=>w.length>3&&norm(n).split(' ').includes(w)&&!['golf','club','course','links','country'].includes(w))).slice(0,3):[];
   return SHEET(p.known?'Add the scorecard':'Add a course',`${p.known?`<p class="t2" style="font-size:15px;margin:0 4px">We know <b>${esc(n)}</b> but don’t have its scorecard yet. Yours would be the first.</p>`:`<div class="lbl" style="margin-top:0">Course name</div><input class="input" data-f="n" data-live value="${esc(f.n)}" placeholder="As it is on the scorecard" aria-label="Course name">${like.length?`<div class="lbl">Is it one of these?</div><div class="card tight">${like.map(d=>crsRow(d)).join('')}</div>`:''}`}
    <div class="lbl">Its holes</div><div class="card tight">${row(`<span class="ico o">${ic('cam',18,2)}</span>`,'Photo of the scorecard','Reads par, stroke index and yards',CHEV,'data-act="acGo" data-arg="photo"')}${row(`<span class="ico">${ic('edit',17,2)}</span>`,'No scorecard to hand','Set the pars. Yards can wait',CHEV,'data-act="acGo" data-arg="hand"')}</div><p class="t3" style="margin:10px 4px 0">You can play it straight away. Other golfers see it once someone else confirms it.</p>`)}
  const bad=f.p.map((x,i)=>yBad(x,+f['y'+i]||0)?i+1:0).filter(Boolean),any=f.p.some((_,i)=>+f['y'+i]>0),miss=f.p.filter((_,i)=>!(+f['y'+i]>0)).length;
  return SHEET('Check the card',`<p class="t2" style="font-size:14.5px;margin:0 4px 4px">${f.how==='photo'?'Read from the sample photo.':'Tap a par to change it.'} ${bad.length?`<b class="sgn">Hole ${bad.join(', ')} doesn’t fit its par.</b>`:any?'Compare the totals with your card.':'Leave the yards blank if you don’t know them.'}</p>
   <div class="lbl" style="margin-top:10px">Which tees are these?</div><div class="pills">${['Black','Blue','White','Yellow','Red'].map(t=>`<button class="pill sm ${f.tee===t?'on':''}" data-set="tee=${t}">${t}</button>`).join('')}</div>${yGrid(f.p,f,null,true)}`,`<button class="btn w" data-act="acUse" ${bad.length||n.length<2?'disabled':''}>Use this course · par ${tot(f.p)}</button>${any&&miss?`<p class="t3" style="text-align:center;margin:8px 0 0">${miss} hole${miss===1?'':'s'} without yards: we’ll ask as you log</p>`:''}`,{back:'acBack'})}});
ACT.acBack=(a,_,L)=>{L.f.step=0;a.paint(L)};
ACT.acGo=(a,how,L)=>{const f=L.f;if((f.n||'').trim().length<2){a.toast('Add the course name first');return}f.how=how;f.step=1;f.p=AC_P.slice();f.p.forEach((x,i)=>f['y'+i]=how==='photo'?(x===3?155+(i*13)%35:x===4?350+(i*41)%70:500+(i*17)%45):'');if(how==='photo'){f.y6=876;a.paint(L);a.toast('Scorecard read: check hole 7');return}a.paint(L)};
ACT.acPar=(a,i,L)=>{L.f.p[+i]=L.f.p[+i]===5?3:L.f.p[+i]+1;a.paint(L)};
ACT.acUse=(a,_,L)=>{const f=L.f,n=f.n.trim(),d0=DIR.find(d=>d.n===n),y=f.p.map((_,i)=>+f['y'+i]||0),c={n,p:f.p.slice(),y,si:f.how==='photo'?[9,3,15,1,7,17,11,5,13,10,16,4,2,8,6,18,12,14]:null,_user:1,town:d0?d0.town:'Added by you',cc:d0?d0.cc:'',tees:[{n:f.tee,y}]};
 const j=COURSES.findIndex(x=>x.n===n);if(j>=0){if(!COURSES[j]._user){a.toast('That course is already here');return}COURSES[j]=c}else COURSES.push(c);a.replace('g.tees',{n})};
