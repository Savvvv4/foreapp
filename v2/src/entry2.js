/* ---------- ROUND ENTRY v4: "Where did it finish?" (28 Dec 2026) ----------
   One question for every shot, answered on a picture of where the ball could be:
     tee shots, layups and recoveries  → drop the ball on the hole: lie, side and yards in one drag
     shots at the green that missed     → the green with its four sides: side, then lie
     the shot that found the green      → drop the ball around the pin: putt length and side of the pin together
     missed putts                       → the pace ladder: short or past, and the leave, in one tap (the speed verdict follows)
   Around it: the club strip sits on the same panel with the likely club marked. Leaving it alone keeps the likely club, stored as
   the club, named on the button that confirms the shot. Distances are five suggestions over a keypad, with no mode to switch. */
const E2_GRN=(f,i,k,c)=>{const P=sxRows(f),pv=P[i-1],it=pv&&pv.intent;if(i===1&&c.p[k]>3)return false;if(it)return it==='green';return !!pv&&intentGuess(pv.lie,pv.d||0,i-1,c.p[k])==='green'};
/* the club strip for the shot that led here */
function e2Clubs(f,j,c,k){if(!sxTour()||sxType(f,j)==='putt')return '';const cur=sxClubOf(f,j),au=e2Ca(f,j),pr=sxClubPred(f,j,c,k),sh=x=>x.replace('-wood','W').replace('-iron','i');
 return `<div class="e2-cl"><span>${j===0?'Club':`Club, ${(j===0?f.tee:f.rows[j-1].d)||'–'} yd`}</span><div class="e2-cs" data-noswipe>${CLUBS.map(x=>`<button data-act="e2Club" data-n="${x}" data-i="${j}" class="${cur===x&&!au?'on':x===(cur||pr)?'lk':''}" aria-pressed="${cur===x&&!au}">${sh(x)}${x===(cur||pr)&&(!cur||au)?'<small>likely</small>':''}</button>`).join('')}</div></div>`}
const e2Ca=(f,j)=>j===0?!!f.teeCa:!!(f.rows[j-1]||{}).ca;
/* moving on without touching the strip keeps the likely club, marked as assumed */
/* the club on the confirm button: pressing it confirms both, so the yardage check counts every club */
function e2With(f,j,c,k){if(!sxTour()||j<0||sxType(f,j)==='putt')return '';const cl=sxClubOf(f,j)||sxClubPred(f,j,c,k);return cl?`<small>with ${esc(cl)}</small>`:''}
function e2Keep(f,j){const e=S.se;if(!sxTour()||j<0||sxType(f,j)==='putt'||sxClubOf(f,j))return;const p=j===0?{lie:'T',d:f.tee}:f.rows[j-1];if(!(p.d>0))return;const pr=sxClubPred(f,j,e.c,e.h);if(j===0){f.teeClub=pr;f.teeCa=false}else{f.rows[j-1].club=pr;delete f.rows[j-1].ca}}
const e2Pen=(f,i)=>`<button class="sx-ha ${f.penAt.includes(i-1)?'on':''}" data-act="e2Pen">${f.penAt.includes(i-1)?'Penalty added':'+ Penalty'}</button>`;
function e2Land(f,c,k,i){const P=sxRows(f),r=P[i],pv=P[i-1],grn=E2_GRN(f,i,k,c),q=`Where did the ${i===1?'tee shot':sxOrd(i)+' shot'} finish?`,same=f.penAt.includes(i-1)&&sxDone(pv);
 const strip=e2Hole(f,c,k,i,!(i===1&&c.p[k]>3));
 const pk=f.pin&&f.pin.d?`<i class="e2-pin" style="left:${{L:26,C:50,R:74}[f.pin.s]}%;top:${{B:28,M:54,F:78}[f.pin.d]}%">${ic('flag',15,2.4)}</i>`:'';
 const green=`<div class="e2-green"><button class="lg ${r.side==='LG'?'on':''}" data-act="e2Side" data-n="LG">Long</button><button class="lf ${r.side==='L'?'on':''}" data-act="e2Side" data-n="L">Left</button><span class="gr" aria-hidden="true">${pk}</span><button class="rt ${r.side==='R'?'on':''}" data-act="e2Side" data-n="R">Right</button><button class="sh ${r.side==='SH'?'on':''}" data-act="e2Side" data-n="SH">Short</button></div>
  <div class="e2-lies ${r.side?'':'wait'}">${[['R','Rough'],['S','Bunker'],['F','Fairway'],['X','Trees']].map(([l,n])=>`<button class="${r.lie===l?'on':''}" data-act="e2Lie" data-n="${l}" ${r.side?'':'disabled'}><i style="background:${LIEC[l]}"></i>${n}</button>`).join('')}</div>`;
 const sw=!grn||pv.lie==='T'?'':`<button class="e2-sw" data-act="e2Aim">Didn’t go for the green</button>`;
 return sxHead(q,grn?(r.side?'Then what it’s sitting in':'It missed the green. Tap the side'):'Drop the ball. Up is closer to the hole',e2Pen(f,i))+(same?`<button class="sx-wide" data-act="sxSame">↺ Played again from the same spot</button>`:'')+(i===1&&c.p[k]===3?e2Tee3(f,c,k):'')+e2Clubs(f,i-1,c,k)+(grn?green:strip)+sw}
/* the hole from above: across is the lie and the side, up is closer to the hole. One drag sets all three */
const HS=60,HZ=[[.17,'X','L'],[.34,'R','L'],[.66,'F',null],[.83,'R','R'],[1.01,'X','R']];
const e2Mid=(f,i,c,k)=>Math.max(HS+5,Math.round(sxPredict(f,i,c,k)[2]/10)*10);
const e2Lw=b=>b.l==='F'?'Fairway':`${b.s==='L'?'Left':'Right'} ${b.l==='S'?'bunker':b.l==='X'?'trees':'rough'}`;
const e2Has=(f,i)=>{const e=S.se,r=f.rows[i-1];return e.hd&&e.hd.i===i?e.hd:r.lie&&r.d>0?{i,l:r.lie,s:r.side||(r.lie==='F'?null:'R'),d:r.d,x:null}:null};
const e2HX=b=>b.x!=null?b.x*100:b.l==='F'?50:b.l==='X'?(b.s==='L'?8:92):(b.s==='L'?25:75);
function e2Hole(f,c,k,i,alt){const b=e2Has(f,i),v=e2Mid(f,i,c,k),y=d=>50+(d-v)/HS*50,cl=q=>Math.max(6,Math.min(94,q));
 return `<div class="e2-hole" data-v="${v}" data-noswipe><i class="tr" style="left:0;width:17%"><em>Trees</em></i><i class="rf" style="left:17%;width:17%"><em>Rough</em></i><i class="fw" style="left:34%;width:32%"><em>Fairway</em></i><i class="rf" style="left:66%;width:17%"><em>Rough</em></i><i class="tr" style="left:83%;width:17%"><em>Trees</em></i>${[-40,-20,0,20].map(q=>`<u style="top:${y(v+q)}%"><b>${v+q}</b></u>`).join('')}<span class="ball ${b?'':'no'} ${b&&b.l==='S'?'snd':''}" style="${b?`left:${e2HX(b)}%;top:${cl(y(b.d))}%`:''}"></span></div>
  <div class="e2-go"><button class="st" data-act="e2HN" data-n="-5" aria-label="5 yards closer" ${b?'':'disabled'}>−</button><button class="sx-go ${b?'':'off'}" data-act="e2HGo"><span>${b?`${e2Lw(b)}, ${b.d} yd · Next`:'Tap or drag on the hole'}</span>${e2With(f,i-1,c,k)}</button><button class="st" data-act="e2HN" data-n="5" aria-label="5 yards further" ${b?'':'disabled'}>+</button></div>
  <div class="e2-ch"><button class="${b&&b.l==='S'?'on':''}" data-act="e2Snd" aria-pressed="${!!(b&&b.l==='S')}" ${b?'':'disabled'}>In a bunker</button><button data-act="e2Yd" ${b?'':'disabled'}>Type the yards</button>${alt?`<button data-act="e2Aim">At the green</button>`:''}</div>`}
const e2HSet=(f,i,b)=>{const r=f.rows[i-1];e2Keep(f,i-1);r.lie=b.l;r.side=b.l==='F'?null:b.s;r.d=b.d};
/* yards: suggestions and the keypad together */
function e2Yards(f,c,k,i){const e=S.se,r=sxRows(f)[i],have=i===0?f.tee:r.d,L=sxPredict(f,i,c,k);
 return sxHead(i===0?'Hole length':'How far to the hole?',i===0?'From your tee, in yards':`Yards, from the ${lieWord(r)}`,`<span class="e2-rd"><b>${e.buf||have||'–'}</b> yd</span>`)
  +`<div class="e2-sg">${L.map(v=>`<button data-act="sxPick" data-n="${v}" class="${!e.buf&&have===v?'on':''}">${v}</button>`).join('')}</div>
  <div class="sx-pad e2-pad">${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-act="sxKey" data-n="${n}">${n}</button>`).join('')}<button data-act="sxKey" data-n="del" aria-label="Delete">⌫</button><button data-act="sxKey" data-n="0">0</button><button data-act="sxKey" data-n="ok" class="${e.buf||have?'go':''}">Next</button></div>`}
/* the green around the pin: rings widen with distance, so short putts get the room */
const DR_MAX=80,DR_R=v=>Math.sqrt(Math.min(v,DR_MAX)/DR_MAX),DR_FT=[...Array.from({length:20},(_,i)=>i+1),22,24,25,26,28,30,32,35,38,40,45,50,55,60,65,70,75,80];
const AN_W=a=>a==null?'':['long','long right','right','short right','short','short left','left','long left'][Math.round(((a%360)+360)%360/45)%8];
function e2Drop(f,c,k,i){const e=S.se,r=sxRows(f)[i],b=e.dr&&e.dr.i===i?e.dr:r.d>0?{d:r.d,a:r.an!=null?r.an:null}:null,at=b?e2XY(b):null;
 if(e.kp)return sxHead('How long was the first putt?','In feet',`<button class="sx-ha" data-act="sxKp">Picture</button>`)+`<div class="sx-typed"><b>${e.buf||'–'}</b> ft</div><div class="sx-pad e2-pad">${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-act="sxKey" data-n="${n}">${n}</button>`).join('')}<button data-act="sxKey" data-n="del" aria-label="Delete">⌫</button><button data-act="sxKey" data-n="0">0</button><button data-act="sxKey" data-n="ok" class="go">Next</button></div>`;
 return sxHead('Drop the ball where it finished','On the green, around the pin',`<button class="sx-ha" data-act="sxKp">Type</button>`)+(i===1&&c.p[k]===3?e2Tee3(f,c,k):'')+e2Clubs(f,i-1,c,k)
  +`<div class="e2-drop" data-noswipe><i class="r" style="--r:${DR_R(10)}"><em>10 ft</em></i><i class="r" style="--r:${DR_R(20)}"><em>20</em></i><i class="r" style="--r:${DR_R(40)}"><em>40</em></i><span class="fl">${ic('flag',17,2.4)}</span><u class="t">Long</u><u class="b">Short</u><span class="ball ${b?'':'no'}" style="${at?`left:${at[0]}%;top:${at[1]}%`:''}"></span></div>
  <div class="e2-go"><button class="st" data-act="e2Nudge" data-n="-1" aria-label="One foot shorter" ${b?'':'disabled'}>−</button><button class="sx-go ${b?'':'off'}" data-act="e2DropGo"><span>${b?`${b.d} ft${b.a!=null?', '+AN_W(b.a):''} · Next`:'Tap or drag on the green'}</span>${e2With(f,i-1,c,k)}</button><button class="st" data-act="e2Nudge" data-n="1" aria-label="One foot longer" ${b?'':'disabled'}>+</button></div>`}
const e2XY=b=>{const q=DR_R(b.d)*50,a=(b.a==null?200:b.a)*Math.PI/180;return [50+q*Math.sin(a),50-q*Math.cos(a)]};
/* missed putts: how far short or past, in one tap */
const LD=[1,2,3,4,5,6,8];
function e2Ladder(f,i){const e=S.se,p=sxRows(f)[i-1],r=sxRows(f)[i],on=(sd,v)=>r.d===v&&(p.miss==='short'?'s':p.miss?'p':'')===sd;
 if(e.kp)return sxHead(e.ld==='s'?'How far short?':'How far past?',`What the ${p.d} ft putt left, in feet`,`<button class="sx-ha" data-act="sxKp">Back</button>`)+`<div class="sx-typed"><b>${e.buf||'–'}</b> ft</div><div class="sx-pad e2-pad">${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-act="sxKey" data-n="${n}">${n}</button>`).join('')}<button data-act="sxKey" data-n="del" aria-label="Delete">⌫</button><button data-act="sxKey" data-n="0">0</button><button data-act="sxKey" data-n="ok" class="go">Next</button></div>`;
 const row=sd=>`<div class="e2-lr">${LD.map(v=>`<button class="${on(sd,v)?'on':''}" data-act="e2Left" data-s="${sd}" data-n="${v}" aria-label="${v} feet ${sd==='s'?'short':'past'}">${v}</button>`).join('')}<button class="more ${r.d>8&&on(sd,r.d)?'on':''}" data-act="e2More" data-s="${sd}" aria-label="More than 8 feet ${sd==='s'?'short':'past'}">9+</button></div>`;
 return sxHead(`Where did the ${p.d} ft putt stop?`,'Feet it left you')+`<div class="e2-lad"><span>Past the hole</span>${row('p')}<i class="cup" aria-hidden="true"></i>${row('s')}<span>Short of the hole</span></div>`}
/* good pace: the side and what kept it out, together */
function e2Why(f,i){const r=sxRows(f)[i],w=r.why==='stroke'?'start':r.why;return sxHead('Good pace. What kept it out?','Tap the side it missed on',sxSkipB)
  +`<div class="e2-why">${PT_WHY.map(([v,l,s])=>`<span><b>${l}</b><small>${s}</small></span>${[['left','Left'],['right','Right']].map(([sd,n])=>`<button class="${w===v&&r.miss===sd?'on':''}" data-act="e2WhyGo" data-n="${v}" data-s="${sd}" aria-label="${l}, missed ${sd}">${n}</button>`).join('')}`).join('')}</div><p class="pt-hint">A read or luck miss still counts as a good putt.</p>`}
Object.assign(ACT,{
 e2Club:sxAct((a,d,e)=>{const f=sxF(),j=+d.i;if(j===0){f.teeClub=d.n;f.teeCa=false}else{f.rows[j-1].club=d.n;delete f.rows[j-1].ca}if(e.fi.k==='club')e.fi=sxNext(f,{k:'club',i:j})}),
 e2HGo:a=>{const e=S.se;if(!e)return;const f=sxF(),i=e.fi.i,b=e2Has(f,i);if(!b)return a.toast('Tap the hole first');e2HSet(f,i,b);e.hd=null;e.fi=sxNext(f,{k:'dist',i});seRedraw(a)},
 e2HN:sxAct((a,d,e)=>{const i=e.fi.i,b=e2Has(sxF(),i);if(b)e.hd={...b,d:Math.max(5,b.d+ +d.n)}}),
 e2Snd:sxAct((a,d,e)=>{const i=e.fi.i,b=e2Has(sxF(),i);if(!b)return;const z=b.x!=null?HZ.find(q=>b.x<q[0]):[0,'R',b.s||'R'];e.hd=b.l==='S'?{...b,l:z[1],s:z[2]}:{...b,l:'S',s:b.s||(b.x!=null&&b.x<.5?'L':'R')}}),
 e2Yd:sxAct((a,d,e)=>{const f=sxF(),i=e.fi.i,b=e2Has(f,i);if(!b)return;const r=f.rows[i-1];e2HSet(f,i,b);r.d=null;e.hd=null;e.fi={k:'dist',i}}),
 e2Side:sxAct((a,d,e)=>{const r=sxF().rows[e.fi.i-1];r.side=d.n}),
 e2Lie:sxAct((a,d,e)=>{const f=sxF(),i=e.fi.i;e2Keep(f,i-1);f.rows[i-1].lie=d.n;e.fi={k:'dist',i}}),
 e2Aim:sxAct((a,d,e)=>{const f=sxF(),i=e.fi.i,k=e.h,pv=i===1?null:f.rows[i-2],r=f.rows[i-1],g=E2_GRN(f,i,k,e.c),v=g?((pv?pv.lie:'T')==='X'?'rec':'lay'):'green';if(pv)pv.intent=v;else f.teeInt=v;r.side=null;r.lie=null}),
 e2Pen:(a,_,L)=>{const e=S.se;if(!e)return;const f=sxF(),i=e.fi.i,j=f.penAt.indexOf(i-1);if(j>=0){f.penAt.splice(j,1);f.pens--;sxRebuild(f)}else{if(sxSw(f)-1<=i){a.toast('No stroke left for a penalty. Check the score');return}f.pens++;f.penAt.push(i-1);sxRebuild(f)}seRedraw(a)},
 e2Nudge:sxAct((a,d,e)=>{const f=sxF(),i=e.fi.i,r=f.rows[i-1],b=e.dr&&e.dr.i===i?e.dr:{i,d:r.d,a:r.an};e.dr={...b,i,d:Math.max(1,Math.min(120,b.d+ +d.n))}}),
 e2DropGo:(a)=>{const e=S.se;if(!e)return;const f=sxF(),i=e.fi.i,r=f.rows[i-1],b=e.dr&&e.dr.i===i?e.dr:null;if(!b&&!(r.d>0))return a.toast('Tap the green first');if(b){r.d=b.d;if(b.a!=null)r.an=b.a}e2First(f,i);e.dr=null;e.fi=sxNext(f,{k:'dist',i});seRedraw(a)},
 e2Left:sxAct((a,d,e)=>{const f=sxF(),i=e.fi.i;e2Set(f,i,d.s,+d.n);e.fi=sxNext(f,{k:'dist',i})}),
 e2More:sxAct((a,d,e)=>{e.ld=d.s;e.kp=true;e.buf=''}),
 e2WhyGo:sxAct((a,d,e)=>{const f=sxF(),i=e.fi.i,r=f.rows[i-1];r.why=d.n;r.miss=d.s;e.fi=sxNext(f,{k:'why',i})})
});
function e2Set(f,i,sd,v){const p=f.rows[i-2],r=f.rows[i-1],was=p.miss;p.miss=sd==='s'?'short':v===1&&(was==='left'||was==='right')?was:'long';if(v!==1||sd==='s')p.why=null;r.d=v}
/* a shot from the trees that found the green was going for it */
function e2First(f,i){e2Keep(f,i-1);const pv=i>1?f.rows[i-2]:null;if(pv&&pv.lie==='X'&&!pv.intent)pv.intent='green'}
/* drag or tap on the green, with the number moving as the ball does */
function e2Mount(a,L){const cs=L.el.querySelector('.e2-cs'),lk=cs&&cs.querySelector('.on,.lk');if(lk)cs.scrollLeft=lk.offsetLeft-cs.offsetLeft-(cs.clientWidth-lk.offsetWidth)/2;
 const h=L.el.querySelector('.e2-hole');if(h&&!h._b){h._b=1;const v=+h.dataset.v,bl=h.querySelector('.ball'),gb=L.el.querySelector('.e2-go .sx-go'),tx=gb.querySelector('span');
  e2Drag(h,ev=>{const e=S.se;if(!e||!e.fi)return;const q=h.getBoundingClientRect(),x=Math.max(.02,Math.min(.98,(ev.clientX-q.left)/q.width)),y=Math.max(0,Math.min(1,(ev.clientY-q.top)/q.height)),d=Math.max(5,Math.round((v+(y-.5)*2*HS)/5)*5),z=HZ.find(w=>x<w[0]);e.hd={i:e.fi.i,l:z[1],s:z[2],d,x};
   bl.classList.remove('no','snd');bl.style.left=x*100+'%';bl.style.top=Math.max(6,Math.min(94,50+(d-v)/HS*50))+'%';tx.textContent=`${e2Lw(e.hd)}, ${d} yd · Next`;gb.classList.remove('off');L.el.querySelectorAll('.e2-go .st,.e2-ch button').forEach(b=>b.disabled=false);const sb=L.el.querySelector('.e2-ch button');sb.classList.remove('on')})}
 const g=L.el.querySelector('.e2-drop');if(!g||g._b)return;g._b=1;const ball=g.querySelector('.ball'),go=L.el.querySelector('.e2-go .sx-go'),sp=go.querySelector('span');
 const mv=ev=>{const e=S.se;if(!e||!e.fi)return;const q=g.getBoundingClientRect(),R=q.width/2,x=(ev.clientX-q.left-R)/R,y=(ev.clientY-q.top-R)/R,m=Math.min(1,Math.hypot(x,y)),raw=Math.max(1,m*m*DR_MAX),d=DR_FT.reduce((b,v)=>Math.abs(v-raw)<Math.abs(b-raw)?v:b,1),an=Math.round((Math.atan2(x,-y)*180/Math.PI+360)%360/5)*5%360;
  e.dr={i:e.fi.i,d,a:an};const at=e2XY(e.dr);ball.classList.remove('no');ball.style.left=at[0]+'%';ball.style.top=at[1]+'%';sp.textContent=`${d} ft, ${AN_W(an)} · Next`;go.classList.remove('off');L.el.querySelectorAll('.e2-go .st').forEach(b=>b.disabled=false)};
 e2Drag(g,mv)}
function e2Drag(g,mv){let on=false;['mousedown','selectstart','dragstart'].forEach(t=>g.addEventListener(t,ev=>ev.preventDefault()));g.addEventListener('pointerdown',ev=>{on=true;ev.stopPropagation();try{g.setPointerCapture(ev.pointerId)}catch(x){}mv(ev)});g.addEventListener('pointermove',ev=>{if(on){ev.stopPropagation();mv(ev)}});['pointerup','pointercancel'].forEach(t=>g.addEventListener(t,()=>{on=false}));
 ['touchstart','touchmove'].forEach(t=>g.addEventListener(t,ev=>ev.stopPropagation(),{passive:true}))}
