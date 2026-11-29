/* ================= SHARED SCREENS ================= */
const row=(left,t1,t2='',right='',attrs='')=>`<button class="row" ${attrs}>${left}<span class="grow"><span class="t1 ell" style="display:block">${t1}</span>${t2?`<span class="t2 ell" style="display:block">${t2}</span>`:''}</span>${right}</button>`;
const rowS=(left,t1,t2='',right='')=>`<div class="row">${left}<span class="grow"><span class="t1 ell" style="display:block">${t1}</span>${t2?`<span class="t2" style="display:block">${t2}</span>`:''}</span>${right}</div>`;
const CHEV=`<span class="chev">${ic('chev',18,2)}</span>`;
const goA=(id,p)=>`data-go="${id}"${p?` data-p='${JSON.stringify(p)}'`:''}`;
const otherRole=r=>r==='coach'?'golfer':'coach';

/* ---------- chat (shared, L1) ---------- */
function chatPush(sid,item,notifyTo){S.chats[sid]=S.chats[sid]||[];S.chats[sid].push(item);}
def('chat',{code:'NC12',name:'Chat with event cards',note:'Every lesson, money and review change lands here as an event card, so the conversation and the schedule never drift apart.',
 render(a,p,f){const sid=p.sid||'sk';const s=stu(sid);const coach=a.role==='coach';const msgs=S.chats[sid]||[];
  const head=coach?`${stuAv(s,'s')}<span class="grow" style="text-align:left"><span class="t1" style="display:block">${esc(s.name)}</span><span class="t3">${balance(sid)?'Owes '+money(balance(sid))+' · ':''}${nextLesson(sid)?'next '+fdate(nextLesson(sid).date):'no lesson booked'}</span></span>`:`${coachAv('s')}<span class="grow" style="text-align:left"><span class="t1" style="display:block">Chiragh Kumar</span><span class="t3">Your coach</span></span>`;
  const mine=coach?'c':'g';
  const body=msgs.map(m=>{if(m.k==='ts')return `<div class="ts">${m.t}</div>`;
   if(m.k==='ev'){let acts='';if(m.move&&m.move.state==='asked'&&coach)acts=`<span style="display:flex;gap:6px;margin-top:7px"><button class="btn sm" style="height:30px" data-act="acceptMove" data-arg="${m.move.lid}">Accept</button><button class="btn sm line" style="height:30px" data-go="c.change" data-p='{"id":"${m.move.lid}"}'>Other time</button></span>`;
    if(m.pay&&!coach&&lesson(m.pay)?.pay==='requested')acts=`<span style="display:flex;gap:6px;margin-top:7px"><button class="btn sm" style="height:30px" data-go="g.pay" data-p='{"ids":["${m.pay}"]}'>Pay ${money(lesson(m.pay).price)}</button></span>`;
    return `<div class="ev ${m.hl?'hl':''}">${ic(m.ic||'cal',18,2)}<span class="grow"><span class="t1" style="display:block;font-size:13.5px">${esc(m.t)}</span>${m.s?`<span class="t3" style="display:block">${esc(m.s)}</span>`:''}${acts}</span></div>`}
   return `<div class="bub ${m.k===mine?'me':'them'}">${esc(m.t)}</div>`}).join('');
  const quick=coach?`<button class="chip mute" style="padding:7px 10px" data-go="c.addLesson" data-p='{"sid":"${sid}"}'>${ic('plus',12,2.4)} Add lesson</button><button class="chip mute" style="padding:7px 10px" data-go="c.request" data-p='{"sid":"${sid}"}'>${ic('card',12,2)} Request payment</button><button class="chip mute" style="padding:7px 10px" data-go="c.videoLesson" data-p='{"sid":"${sid}"}'>${ic('video',12,2)} Send video</button>`:`<button class="chip mute" style="padding:7px 10px" data-go="g.book">${ic('cal',12,2)} Book a lesson</button><button class="chip mute" style="padding:7px 10px" data-go="g.capture" data-p='{"mode":"review"}'>${ic('play',12,2)} Send a swing</button>`;
  return SB()+`<div class="h1"><button class="cbtn" data-back aria-label="Back">${ic('back',20,2.2)}</button><button style="display:flex;gap:10px;align-items:center;flex:1;margin-left:10px" ${coach?goA('c.student',{id:sid}):goA('g.coach')}>${head}</button><button class="cbtn" aria-label="More" data-act="toastMsg" data-arg="Mute, block and unlink live here">${ic('more',20,2)}</button></div>
  <div class="scroll-y" style="top:102px;bottom:122px;padding-bottom:10px" data-chat>${body}</div>
  <div style="position:absolute;left:0;right:0;bottom:0;padding:8px 12px 28px;background:var(--cream);z-index:5"><div class="pills nw" style="margin:0 -12px 8px;padding:0 12px">${quick}</div>
  <form class="input" style="border-radius:24px;padding:8px 8px 8px 16px" data-act-submit="sendMsg"><input data-f="msg" value="${esc(f.msg||'')}" placeholder="Message" aria-label="Message"><button type="button" class="cbtn" style="width:36px;height:36px;background:var(--orange);box-shadow:none" data-act="sendMsg" aria-label="Send">${ic('chev',18,2.4)}</button></form></div>`},
 mount(a,L){const c=L.el.querySelector('[data-chat]');if(c)c.scrollTop=c.scrollHeight;const fm=L.el.querySelector('form');if(fm)fm.onsubmit=e=>{e.preventDefault();ACT.sendMsg(a,null,L)};
  const sid=L.p.sid||'sk';if(a.role==='coach')S.unread.coach[sid]=0;else S.unread.golfer=0;}
});
ACT.sendMsg=(a,_,L)=>{const t=(L.f.msg||'').trim();if(!t)return;const sid=L.p.sid||'sk';L.f.msg='';
 commit(()=>{chatPush(sid,{k:a.role==='coach'?'c':'g',t});if(a.role==='coach'&&sid==='sk')S.unread.golfer++;if(a.role==='golfer')S.unread.coach.sk++},
  sid==='sk'?{to:otherRole(a.role),ic:'msg',t:a.role==='coach'?'Chiragh Kumar':'Savdeep Kadian',s:t,go:['chat',{sid}]}:null)};
ACT.toastMsg=(a,arg)=>a.toast(arg);
function nextLesson(sid){return S.lessons.filter(l=>l.sid===sid&&(l.status==='confirmed'||l.status==='requested')&&(l.date+l.time)>=(iso(NOW)+'17:00')).sort((x,y)=>(x.date+x.time).localeCompare(y.date+y.time))[0]}

/* ---------- online call (shared, L3) ---------- */
def('call',{lvl:'full',dark:true,code:'L3',name:'Online lesson call',note:'Built-in call for "Online call" lessons (room per lesson, private passes for coach and student). The same room also opens as a link in a browser.',
 init:()=>({mic:true,cam:true,t:0}),
 render(a,p,f){const coach=a.role==='coach';const l=lesson(p.id)||lesson('L2');const s=stu(l.sid);
  const remote=coach?`<div class="tile" style="background:linear-gradient(160deg,#3b5a45,#1f2d24);display:flex;align-items:center;justify-content:center"><span class="av sand" style="width:120px;height:120px;font-size:40px">${s.ini}</span></div>`:`<div class="tile" style="background-image:url(assets/coach.jpg);background-size:cover;background-position:center;filter:saturate(.9)"></div>`;
  const self=f.cam?(coach?`<div style="position:absolute;inset:0;background:url(assets/coach.jpg) center/cover"></div>`:`<span class="av sand l">${s.ini}</span>`):`<span class="t3" style="color:#ccc">Camera off</span>`;
  const mm=String(Math.floor(f.t/60)).padStart(2,'0')+':'+String(f.t%60).padStart(2,'0');
  return `${remote}${SB(true)}<div style="position:relative;z-index:3;display:flex;align-items:center;gap:10px;padding:6px 16px"><span class="chip" style="background:#00000066;color:#fff;padding:6px 10px"><span class="dot" style="background:#7fd3a0"></span>${mm}</span><span class="grow" style="color:#fff;font-weight:700;text-shadow:0 1px 4px #0008">${coach?esc(s.name):'Chiragh Kumar'} · ${l.offer==='trial'?'Trial':'Single'} lesson</span></div>
  <div class="pip">${self}</div>
  <div style="position:absolute;left:0;right:0;bottom:0;padding:16px 20px 40px;background:linear-gradient(to top,#000c,#0000);display:flex;justify-content:space-around;align-items:center;z-index:4">
   <button class="round" data-set="mic=${!f.mic}" aria-label="Microphone">${ic(f.mic?'mic':'micoff',20,2)}</button>
   <button class="round" data-set="cam=${!f.cam}" aria-label="Camera">${ic('video',20,2)}</button>
   <button class="round" data-act="toastMsg" data-arg="Camera flipped" aria-label="Flip camera">${ic('flip',20,2)}</button>
   ${coach?`<button class="round" data-act="toastMsg" data-arg="Screen and swing share coming next" aria-label="Share a swing">${ic('swing',20,2)}</button>`:''}
   <button class="round red" data-act="endCall" aria-label="End call">${ic('phone',22,2)}</button></div>`},
 mount(a,L){clearInterval(L.tm);L.tm=setInterval(()=>{if(!L.el.isConnected){clearInterval(L.tm);return}L.f.t++;const c=L.el.querySelector('.chip');if(c)c.lastChild.textContent=String(Math.floor(L.f.t/60)).padStart(2,'0')+':'+String(L.f.t%60).padStart(2,'0')},1000)},
});
ACT.endCall=(a,_,L)=>{const id=L.p.id||'L2';a.back();if(a.role==='coach'){setTimeout(()=>a.open('c.finish',{id}),300)}else a.toast('Call ended · Chiragh will send a note')};

/* ---------- coming soon (shared, L1) ---------- */
def('soon',{code:'NG17',name:'Coming soon',note:'Parked features stay visible with their own Notify me switch, so they set expectations without cluttering the core flows.',
 render(a){const it=[['rounds','flag','g','Rounds & strokes gained','See where you lose shots'],['drills','swing','o','Drills','Practice plans from your coach'],['tee','clock','','Tee times','Book a tee time at your club'],['find','search','',a.role==='coach'?'Find new students':'Find a new coach',a.role==='coach'?'Get discovered by golfers near you':'Browse coaches near you']];
  return SB()+H1('Coming soon')+`<div class="scroll-y" style="top:102px"><div class="pad"><p class="t2" style="font-size:14.5px;margin:0 4px 14px">We're building these next. Turn on the ones you want to hear about first.</p>
  ${it.map(([k,i,c,t,d])=>`<button class="opt" data-act="toggleNotify" data-arg="${k}"><span class="ico ${c}">${ic(i,20,2)}</span><span class="grow"><span class="t1" style="display:block">${t}</span><span class="t2" style="display:block">${d}</span></span><span class="toggle ${S.notify[k]?'on':''}" role="switch" aria-checked="${!!S.notify[k]}"></span></button>`).join('')}
  <p class="t3" style="margin:14px 4px;text-align:center">We'll send one notification when it's ready.</p></div></div>`}});
ACT.toggleNotify=(a,k)=>{S.notify[k]=!S.notify[k];a.refresh();if(S.notify[k])a.toast("We'll let you know")};

/* ---------- analyser / studio drawing ---------- */
const RAIL=(f)=>`<div class="rail" role="toolbar" aria-label="Drawing tools">${[['hand','Move and zoom'],['line','Line'],['arrow','Arrow'],['circle','Circle'],['angle','Angle'],['pen','Draw']].map(([t,l])=>`<button class="${f.tool===t?'on':''}" data-set="tool=${t}" aria-label="${l}">${ic(t,20,2)}</button>`).join('')}<hr><button data-act="undoDraw" aria-label="Undo">${ic('undo',20,2)}</button><button data-act="clearDraw" aria-label="Clear">${ic('trash',20,2)}</button></div>`;
function mountDraw(L){const cv=L.el.querySelector('canvas.draw');if(!cv)return;const r=cv.getBoundingClientRect();const sc=cv.offsetWidth?cv.offsetWidth:390;
 cv.width=cv.offsetWidth*2;cv.height=cv.offsetHeight*2;const g=cv.getContext('2d');L.f.shapes=L.f.shapes||[];
 const draw=()=>{g.clearRect(0,0,cv.width,cv.height);g.lineWidth=6;g.lineCap='round';g.lineJoin='round';g.strokeStyle='#f5c542';g.fillStyle='#f5c542';g.font='bold 28px Figtree,sans-serif';
  for(const s of L.f.shapes){g.beginPath();const [a,b]=[s.p[0],s.p[s.p.length-1]];
   if(s.t==='pen'){s.p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke()}
   else if(s.t==='line'||s.t==='arrow'){g.setLineDash(s.t==='line'?[14,12]:[]);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();g.setLineDash([]);if(s.t==='arrow'){const an=Math.atan2(b[1]-a[1],b[0]-a[0]);g.beginPath();g.moveTo(b[0],b[1]);g.lineTo(b[0]-24*Math.cos(an-.5),b[1]-24*Math.sin(an-.5));g.lineTo(b[0]-24*Math.cos(an+.5),b[1]-24*Math.sin(an+.5));g.closePath();g.fill()}}
   else if(s.t==='circle'){g.arc(a[0],a[1],Math.hypot(b[0]-a[0],b[1]-a[1]),0,7);g.stroke()}
   else if(s.t==='angle'){const c=[a[0],b[1]];g.moveTo(b[0],b[1]);g.lineTo(a[0],b[1]);g.lineTo(a[0],a[1]);g.moveTo(a[0],b[1]);g.lineTo(b[0],a[1]);g.stroke();const deg=Math.round(Math.abs(Math.atan2(a[1]-b[1],b[0]-a[0])*180/Math.PI));g.fillText(deg+'°',a[0]+14,b[1]-14)}}};
 draw();L.redraw=draw;let cur=null;const pt=e=>{const R=cv.getBoundingClientRect();return [(e.clientX-R.left)*cv.width/R.width,(e.clientY-R.top)*cv.height/R.height]};
 cv.onpointerdown=e=>{const t=L.f.tool||'line';if(t==='hand')return;cv.setPointerCapture(e.pointerId);cur={t,p:[pt(e),pt(e)]};L.f.shapes.push(cur);draw()};
 cv.onpointermove=e=>{if(!cur)return;if(cur.t==='pen')cur.p.push(pt(e));else cur.p[1]=pt(e);draw()};
 cv.onpointerup=()=>{cur=null};}
ACT.undoDraw=(a,_,L)=>{(L.f.shapes||[]).pop();L.redraw&&L.redraw()};
ACT.clearDraw=(a,_,L)=>{L.f.shapes=[];L.redraw&&L.redraw()};
function playerTick(L,sel,dur,onTick){clearInterval(L.pt);if(!L.f.playing)return;L.pt=setInterval(()=>{if(!L.el.isConnected||!L.f.playing){clearInterval(L.pt);return}
 L.f.pos=(L.f.pos||0)+0.25*(L.f.speed||1);if(L.f.pos>=dur){L.f.pos=0;L.f.playing=false;clearInterval(L.pt)}onTick&&onTick(L);const s=L.el.querySelector(sel);if(s){s.querySelector('i').style.width=(L.f.pos/dur*100)+'%';s.querySelector('b').style.left=(L.f.pos/dur*100)+'%'}},250)}
const fmtT=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');

const swT=r=>r.club&&r.club!=='Swing'?r.club:'Swing';
/* ---- offers: one anatomy everywhere (Skillest pattern): price + cadence, best for, what's included, sample, how it works ---- */
const cad=o=>o.kind==='plan'?'a month':o.pack?`for ${o.pack} ${o.kind==='live'?'lessons':'reviews'}`:o.kind==='live'?'per lesson':'per swing';
const offerType=o=>o.kind==='plan'?'Monthly plan':o.kind==='live'?(o.pack?'Lesson pack':'Live lesson'):(o.pack?'Review pack':'Swing review');
const offerMeta=o=>o.kind==='plan'?`${o.min>1?'Minimum '+o.min+' months':'Cancel any month'} · billed monthly`:o.kind==='live'?`${o.dur} min${o.pack?' each':''} · in person or online call`:`${replyAvg()} · refunded if no reply in ${SAFE} h`;
const unlockOn=()=>false;
/* how fast a coach usually replies to swings: average of their recent replies, shown wherever golfers decide */
const replyAvg=()=>S.coach.replyAvg?`Usually replies in about ${S.coach.replyAvg} h`:'New to swing reviews';
const SAFE=48;
const payLine=o=>o.kind==='plan'?'Billed monthly by UPI AutoPay or card':o.pack?'Pay when you buy · '+(o.kind==='live'?'each lesson uses one credit':'credits never expire'):o.kind==='live'?(o.pay==='now'?'Pay when you book':'Pay after the lesson'):'Pay when you send · refunded if no reply in '+SAFE+' h';
const HOW=o=>{const c=S.coach.name.split(' ')[0];
 if(o.kind==='plan')return [['Start your plan','Billed '+money(o.price)+' today, then monthly'],['Use it all month',[o.lessons?o.lessons+' lesson'+(o.lessons>1?'s':''):'',o.reviews?o.reviews+' swing review'+(o.reviews>1?'s':''):'','messages'].filter(Boolean).join(', ')+'. Booking and sending show what you have left'],['Renews every month',(o.carry?'Unused lessons carry over one month. ':'Unused lessons don’t carry over. ')+'Pause or cancel any time'+(o.min>1?' after '+o.min+' months':'')]];
 if(o.pack)return o.kind==='live'?[['Buy the pack','You get '+o.pack+' lesson credits'],['Book whenever','Pick any free time, at any of '+c+'’s places'],['Each lesson uses a credit','Use them within '+(o.valid||'3 months')]]:[['Buy the pack','You get '+o.pack+' review credits'],['Send a swing when you need one','Film it, say what the ball did'],[c+' replies','Each reply uses one credit. '+replyAvg()]];
 if(o.kind==='live')return [['Pick a time','From '+c+'’s weekly availability. Add where you’d like to play, if you have a preference'],[S.coach.rules.approve?c+' confirms':'It’s booked straight away',S.coach.rules.approve?'Usually within a few hours':'You get a confirmation'],[o.pay==='now'?'Pay when you book':'Pay after the lesson','Free cancellation until '+S.coach.rules.cancel+' before']];
 return [['Film your swing','The camera guide helps you frame it'],['Say what the ball did','And add a short note'],[c+' replies','Voice-over, drawings and a demo of the fix. '+replyAvg()],['Pay when you send','Refunded automatically if he hasn’t replied in '+SAFE+' h']]};
const OFFER_SUG={plan:['Message Chiragh any time','Lesson notes after every lesson','A practice plan every week','Priority booking','Monthly progress check-in','Video call once a month'],
 live:['One-to-one on the range','Swing filmed and analysed on the spot','Lesson notes in the app afterwards','A follow-up question in chat','Drills to practise at home','Launch monitor numbers','Full swing assessment','Your one priority to work on','A plan for your next 4 weeks'],
 online:['Voice-over on your swing, with lines drawn','Demo clip of the fix or drill','Written summary to reread','One follow-up question','Side by side with your last swing','A practice plan for the week','Credits never expire']};
const offerCard=(o,attrs)=>`<button class="ocard" ${attrs}>
 ${o.sample?`<span class="osamp"><video src="${o.sample.src}#t=0.6" muted playsinline preload="metadata"></video><span class="pl">${ic('play',16)}</span><span class="otag">Sample · ${o.sample.dur}</span></span>`:''}
 <span class="obody"><span class="otype ${o.kind}">${ic(o.kind==='live'?'cal':o.kind==='plan'?'refresh':'play',12,2.2)}${offerType(o)}${o.popular?'<i class="opop">Most popular</i>':''}</span>
 <span class="otop"><span class="t1 onm">${esc(o.name)}</span><span class="opr"><b>${money(o.price)}</b><span>${cad(o)}</span></span></span>
 ${o.kind==='plan'?`<span class="oallow">${o.lessons?`<span><b>${o.lessons}</b>lesson${o.lessons>1?'s':''}</span>`:''}${o.reviews?`<span><b>${o.reviews}</b>review${o.reviews>1?'s':''}</span>`:''}<span><b>${ic('msg',16,2.2)}</b>chat</span></span>`:''}
 ${o.best?`<span class="obest">Best for ${esc(o.best.charAt(0).toLowerCase()+o.best.slice(1))}</span>`:''}
 <span class="oinc">${(o.inc||[]).slice(0,3).map(t=>`<span>${ic('check',14,2.6)}${esc(t)}</span>`).join('')}${(o.inc||[]).length>3?`<span class="more">+${o.inc.length-3} more</span>`:''}</span>
 <span class="ofoot"><span>${offerMeta(o)}</span><span class="ogo">View ${ic('chev',14,2.4)}</span></span></span></button>`;

/* L1 pages with a photo header: the header turns solid (and shows the title) once you scroll past the photo */
document.addEventListener('scroll',e=>{const sc=e.target;if(!sc.classList||!sc.classList.contains('scroll-y'))return;const h=sc.parentElement&&sc.parentElement.querySelector(':scope>.ohdr');if(h)h.classList.toggle('solid',sc.scrollTop>220)},true);

/* monthly plan: what the golfer has left this month (lessons first from the plan, then pack credits) */
const myPlan=()=>S.golfer.plan&&offer(S.golfer.plan.id);
const lessonCover=()=>{const p=S.golfer.plan,o=myPlan();if(o&&p.left.lessons>0)return {k:'plan',t:`Included in your plan · ${p.left.lessons} of ${o.lessons} left this month`};const c=(S.golfer.credits||{}).lessons||0;if(c>0)return {k:'credit',t:`Uses 1 of your ${c} lesson credits`};return null};
const reviewCover=()=>{const p=S.golfer.plan,o=myPlan();if(o&&p.left.reviews>0)return {k:'plan',t:`Included in your plan · ${p.left.reviews} of ${o.reviews} left this month`};const c=(S.golfer.credits||{}).reviews||0;if(c>0)return {k:'credit',t:`Uses 1 of your ${c} review credits`};return null};
const useCover=(cv,what)=>{if(!cv)return;if(cv.k==='plan')S.golfer.plan.left[what]--;else S.golfer.credits[what]--};

/* ---- PAY THE COACH DIRECTLY: the app hands off to the golfer's own payment app with the coach's account, amount and note filled in (UPI, Venmo, Cash App, PayPal, Monzo). Where an app can't be prefilled (Zelle, Revolut, Wise) we copy the details and open it. Bank transfers get the country's fields, copy buttons, a reference, and a scan-to-pay code where banks support one (SEPA in the euro area). ---- */
const enc=encodeURIComponent;
const DIRECT={
 upi:{n:'UPI',ic:'phone',ph:'name@bank',lab:'UPI ID',pre:true,app:'your UPI app',hint:'GPay, PhonePe, Paytm or any UPI app opens with everything filled in. Choose your bank and enter your PIN.',link:(v,amt,note)=>`upi://pay?pa=${enc(v)}&pn=${enc(S.coach.name)}&am=${amt}&cu=INR&tn=${enc(note)}`},
 venmo:{n:'Venmo',ic:'phone',ph:'@username',lab:'Venmo username',pre:true,app:'Venmo',hint:'Venmo opens with the amount and note filled in. Just tap Pay.',link:(v,amt,note)=>`venmo://paycharge?txn=pay&recipients=${enc(v.replace(/^@/,''))}&amount=${amt}&note=${enc(note)}`},
 cashapp:{n:'Cash App',ic:'cash',ph:'$cashtag',lab:'$Cashtag',pre:true,app:'Cash App',hint:'Cash App opens with the amount filled in. Just tap Pay.',link:(v,amt)=>`https://cash.app/${enc(v.startsWith('$')?v:'$'+v)}/${amt}`},
 paypal:{n:'PayPal',ic:'globe',ph:'paypal.me/username',lab:'PayPal.me link',pre:true,app:'PayPal',hint:'PayPal opens with the amount filled in. Choose Friends and family if you can, to avoid fees.',link:(v,amt)=>`https://${v.replace(/^https?:\/\//,'')}/${amt}${reg().cur}`},
 monzo:{n:'Monzo',ic:'card',ph:'monzo.me/username',lab:'Monzo.me link',pre:true,app:'Monzo',hint:'Monzo opens with the amount and note filled in.',link:(v,amt,note)=>`https://${v.replace(/^https?:\/\//,'')}/${amt}?d=${enc(note)}`},
 zelle:{n:'Zelle',ic:'bank',ph:'email or US mobile number',lab:'Zelle email or phone',pre:false,app:'your bank app',hint:'Zelle lives inside your bank app. We copy the email and amount for you; paste them in Send with Zelle.',link:()=>''},
 revolut:{n:'Revolut',ic:'card',ph:'revolut.me/username',lab:'Revolut.me link',pre:false,app:'Revolut',hint:'Revolut opens on the coach’s profile. We copy the amount for you to paste in.',link:v=>`https://${v.replace(/^https?:\/\//,'')}`},
 wise:{n:'Wise',ic:'globe',ph:'wise.com/pay/me/username',lab:'Wise link',pre:false,app:'Wise',hint:'Wise opens on the coach’s account. We copy the amount for you to paste in.',link:v=>`https://${v.replace(/^https?:\/\//,'')}`},
 paylink:{n:'Payment link',ic:'card',ph:'pay.sumup.com/b2c/… or square.link/u/…',lab:'Your SumUp, Square, Stripe or Zettle link',pre:true,app:'the coach’s checkout',hint:'Opens the coach’s own checkout (SumUp, Square, Stripe or Zettle) with the amount filled in. Pay with Apple Pay, Google Pay or card.',link:(v,amt)=>`https://${v.replace(/^https?:\/\//,'')}?amount=${amt}`},
 bank:{n:'Bank transfer',ic:'bank',ph:'',lab:'Bank details',pre:false,app:'your banking app',hint:'Copy the details into your banking app. Add the reference so the coach can match it.',link:()=>''},
 cash:{n:'Cash',ic:'cash',ph:'',lab:'',pre:false,app:'',hint:'Hand it over at your next lesson.',link:()=>''}};
/* each country's bank fields (what golfers need to send a transfer) */
const BANKF={IN:['Account name','Bank','Account number','IFSC'],US:['Account name','Bank','Routing number','Account number'],GB:['Account name','Bank','Sort code','Account number'],DE:['Account name','Bank','IBAN','BIC']};
/* the usual ways coaches get paid in each country, shown first when they add one */
const DIRECT_BY={IN:['upi','bank','cash','paypal','wise'],US:['venmo','cashapp','zelle','paylink','bank','cash','paypal'],GB:['bank','paylink','monzo','revolut','paypal','cash','wise'],DE:['bank','paylink','paypal','revolut','wise','cash']};
const DIRECT_SEED={IN:[{k:'upi',v:'chiragh@okhdfc'},{k:'bank',v:{'Account name':'Chiragh Kumar','Bank':'HDFC Bank','Account number':'50100234564821','IFSC':'HDFC0001234'}},{k:'cash',v:''}],
 US:[{k:'venmo',v:'@chiragh-golf'},{k:'cashapp',v:'$chiraghgolf'},{k:'zelle',v:'chiragh.golf@gmail.com'},{k:'bank',v:{'Account name':'Chiragh Kumar','Bank':'Chase','Routing number':'021000021','Account number':'000123456789'}},{k:'cash',v:''}],
 GB:[{k:'bank',v:{'Account name':'Chiragh Kumar','Bank':'Barclays','Sort code':'20-00-00','Account number':'55779911'}},{k:'paylink',v:'pay.sumup.com/b2c/QCHIRAGH'},{k:'monzo',v:'monzo.me/chiraghgolf'},{k:'revolut',v:'revolut.me/chiraghk'},{k:'cash',v:''}],
 DE:[{k:'bank',v:{'Account name':'Chiragh Kumar','Bank':'Commerzbank','IBAN':'DE89 3704 0044 0532 0130 00','BIC':'COBADEFFXXX'}},{k:'paypal',v:'paypal.me/chiraghgolf'},{k:'revolut',v:'revolut.me/chiraghk'},{k:'cash',v:''}]};
if(!S.coach.direct)S.coach.direct=COACH_FRESH?[]:JSON.parse(JSON.stringify(DIRECT_SEED[S.coach.cc]));
/* demo: move the coach to another country (currency, payment apps and bank fields follow) */
const setCoachCountry=(cc,fresh)=>{COACH_CC=cc;COACH_FRESH=!!fresh;S.coach.cc=cc;S.coach.direct=fresh?[]:JSON.parse(JSON.stringify(DIRECT_SEED[cc]));S.coach.payIn=S.coach.payouts?'both':'direct';const L=LOC[cc];S.coach.tz=L.tz;S.coach.country=L.n;[0,1].forEach(i=>{const p=S.places[i];if(p){p.name=L.pl[i][0];p.short=L.pl[i][1];p.addr=L.pl[i][2]}});const sk=S.students.find(x=>x.id==='sk');if(sk)sk.phone=L.ph+' '+L.num};
const directSub=x=>x.k==='cash'?'At your next lesson':x.k==='paylink'?'Apple Pay · Google Pay · card':x.k==='bank'?`${x.v.Bank} ••${String(x.v['Account number']||x.v.IBAN||'').replace(/\s/g,'').slice(-4)}`:x.v;
const directLink=(k,v,amt,note)=>DIRECT[k].link(v,amt,note);
const payRef=ids=>'FORE-'+ids.map(i=>String(i).replace(/\D/g,'')).join('-');
/* SEPA "EPC" QR payload: euro-area banking apps scan it and fill in name, IBAN, amount and reference */
const epc=(b,amt,ref)=>['BCD','002','1','SCT',b.BIC,b['Account name'],b.IBAN.replace(/\s/g,''),'EUR'+amt.toFixed(2),'','',ref].join('\n');
const directOn=()=>S.coach.payIn!=='app'&&S.coach.direct.length>0;
const lcm=m=>['UPI','PayPal','Venmo','Cash App','Zelle','Revolut','Wise','Monzo'].includes(m)?m:m.toLowerCase();
const appOn=()=>S.coach.payIn!=='direct'&&S.coach.payouts;
