/* ================= ONBOARDING =================
   Coach: welcome → account → 5 quick questions while their coaching card builds live → "You're live" → bring students → Today with a getting-started checklist.
   Golfer: a personal invite from their coach → account → 2 questions about their game → join → "You're connected" with their goal → first action.
   Principles (Skillest + our learnings): show value before asking, one question per screen, big tap targets, sensible defaults so Continue always works,
   every answer visibly changes something, and a real moment of reward at the end. */

ACT.share=(a,t)=>{if(S.coach.onb)S.coach.onb.shared=true;a.toast(t==='Copy'?'Link copied':'Opens '+t+' with your link')};

/* ---- shared building blocks ---- */
const OBTOP=(n,total,skip)=>SB()+`<div class="ob-top"><button class="cbtn" data-back aria-label="Back">${ic('back',20,2.2)}</button><div class="ob-prog">${Array.from({length:total},(_,i)=>`<i class="${i<n?'on':''}${i===n-1?' now':''}"></i>`).join('')}</div>${skip?`<button class="t2 ob-skip" ${skip}>Skip</button>`:'<span style="width:40px"></span>'}</div>`;
const OBQ=(eyebrow,title,sub)=>`<div class="ob-q ob-in"><div class="eyebrow">${eyebrow}</div><h1 class="disp">${title}</h1>${sub?`<p class="t2">${sub}</p>`:''}</div>`;
const OBCTA=(btn,note)=>`<div class="ob-cta">${btn}${note?`<div class="note2">${note}</div>`:''}</div>`;
const confetti=(n=34)=>`<div class="confetti" aria-hidden="true">${Array.from({length:n},(_,i)=>`<i style="left:${(i*37)%100}%;background:${['#ee7a2f','#2f7a4f','#f4c95d','#fff','#9fd3b3'][i%5]};animation-delay:${(i%9)*0.07}s;animation-duration:${1.6+(i%5)*0.25}s;transform:rotate(${i*29}deg)"></i>`).join('')}</div>`;

/* the coach's card, which builds up as they answer (what golfers will see) */
const SPEC=['Beginners','Juniors','Women’s golf','Short game','Putting','Driving distance','Ball striking','Course management','Low handicappers','Seniors'];
const coachCard=(big)=>{const c=S.coach,o1=offer('single'),o2=offer('review');const sp=c.spec||[];const pl=S.places.filter(p=>!p.online&&!p.off);
 return `<div class="ccard ${big?'big':''}"><div class="ccard-top"><span class="av ${big?'xl':'l'} ccard-av">${c.photo===false?`<span class="ini">${esc((c.name||'C')[0])}</span>`:'<img src="assets/coach.jpg" alt="">'}</span><div class="grow"><div class="t1 ccard-name">${esc(c.name||'Your name')}</div><div class="t3">Golf coach${c.since?' · since '+c.since:''}${pl[0]?' · '+esc(pl[0].short):''}</div></div>${big?'':`<span class="ccard-badge">${ic('check',12,3)}</span>`}</div>
 ${sp.length?`<div class="ccard-chips">${sp.slice(0,big?6:3).map(x=>`<span>${esc(x)}</span>`).join('')}${sp.length>(big?6:3)?`<span>+${sp.length-(big?6:3)}</span>`:''}</div>`:''}
 ${(o1||o2)&&c.obPriced?`<div class="ccard-off">${o1?`<span><b>${money(o1.price)}</b> lesson</span>`:''}${o2?`<span><b>${money(o2.price)}</b> swing review</span>`:''}${c.replyAvg?'':''}</div>`:''}</div>`};
const DOCK=()=>`<div class="ob-dock"><div class="ob-dock-l">${ic('eye',13,2.2)} Your coaching card · golfers see this</div>${coachCard()}</div>`;

/* ---- COACH ---- */
def('c.welcome',{lvl:'full',code:'NC23',name:'Coach welcome',note:'A real lesson playing behind the promise. One clear button; log in for returning coaches. Free and self-serve: no verification, no sales call.',
 render(){return `<div class="ob-hero"><video src="assets/sample-demo.mp4" autoplay muted loop playsinline></video><div class="ob-shade"></div></div>${SB(true)}
 <div class="ob-hero-txt ob-in"><div class="disp ob-logo">Fore<span>!</span></div><h1 class="disp">Coach more.<br>Chase less.</h1><p>Lessons, swing reviews and payments in one app your students will love.</p>
 <div class="ob-proof">${[['cal','Your diary'],['play','Swing reviews'],['cash','Get paid']].map(([i,t])=>`<span>${ic(i,14,2.2)}${t}</span>`).join('')}</div></div>
 ${OBCTA(`<button class="btn w" data-go="c.signup">Get started · it’s free</button><button class="btn w ob-ghost" style="margin-top:10px" data-act="toastMsg" data-arg="Log in with Apple, Google or your number">I already have an account</button>`)}`}});
def('c.signup',{lvl:'full',light:true,code:'NC23',name:'Create your account',note:'One tap with Apple or Google; phone or email for everyone else. Name and photo come across from Apple/Google so step 1 is already filled in.',
 render(){return SB()+`<div class="ob-top"><button class="cbtn" data-back aria-label="Back">${ic('back',20,2.2)}</button></div>`+OBQ('Welcome, coach','Create your account','Takes about two minutes. You can tweak everything later.')+`<div class="pad ob-in" style="margin-top:22px">
 <button class="btn w apple" data-act="obAuth" data-arg="apple">${ic('lock',16,2.4)} Continue with Apple</button><button class="btn w ghost" style="margin-top:10px" data-act="obAuth" data-arg="google"><b style="font-family:Arial;color:#4285f4">G</b> Continue with Google</button>
 <div class="ob-or"><span></span>or<span></span></div><div class="input"><span style="font-weight:600">${loc().f} ${loc().ph}</span><span style="width:1px;height:22px;background:var(--line)"></span><input value="${loc().cnum}" aria-label="Phone number" inputmode="tel"></div><button class="btn w line" style="margin-top:10px" data-act="obAuth" data-arg="phone">Continue with phone</button>
 <p class="t3" style="text-align:center;margin:16px 10px 0">By continuing you agree to the Terms and Privacy Policy.</p></div>`}});
ACT.obAuth=(a,how)=>{const b=a.top().el.querySelector(`[data-arg="${how}"]`);if(b)b.innerHTML='<span class="spin sm"></span>';setTimeout(()=>{S.coach.obPriced=false;a.open('c.ob1');if(how!=='phone')a.toast('Name and photo added from '+(how==='apple'?'Apple':'Google'))},600)};

def('c.ob1',{lvl:'full',light:true,code:'NC23',name:'Onboarding 1 · you',note:'Prefilled from Apple/Google. The card at the bottom is what golfers see, and it changes as you type.',
 render(){const c=S.coach;return OBTOP(1,5)+OBQ('Step 1 of 5','What should golfers call you?','Your name and photo go on your coaching card.')+`<div class="pad ob-in" style="margin-top:18px"><div style="display:flex;gap:14px;align-items:center"><button class="ob-photo" data-act="obPhoto" aria-label="Change photo">${c.photo===false?ic('cam',24,2):'<img src="assets/coach.jpg" alt="">'}<span>${ic('cam',13,2.4)}</span></button><div class="grow"><div class="input"><input data-ob="name" value="${esc(c.name)}" aria-label="Your name"></div><p class="t3" style="margin:6px 4px 0">A clear, smiling photo works best</p></div></div></div>
 ${DOCK()}${OBCTA(`<button class="btn w" data-go="c.ob2">Continue</button>`)}`},
 mount(a,L){const i=L.el.querySelector('[data-ob=name]');if(i)i.addEventListener('input',()=>{S.coach.name=i.value;S.coach.first=i.value.split(' ')[0];const n=L.el.querySelector('.ccard-name');if(n)n.textContent=i.value||'Your name'})}});
ACT.obPhoto=a=>{S.coach.photo=S.coach.photo===false?true:false;a.paint(a.top());a.toast(S.coach.photo===false?'Photo removed':'Photo added')};

def('c.ob2',{lvl:'full',light:true,code:'NC23',name:'Onboarding 2 · what you teach',note:'Tap what you love teaching. These become chips on your card and help golfers know you’re right for them.',
 render(){const c=S.coach;c.spec=c.spec||[];return OBTOP(2,5)+OBQ('Step 2 of 5','What do you love teaching?','Pick a few. Golfers use these to know you’re right for them.')+`<div class="pad ob-in" style="margin-top:16px"><div class="ob-chips">${SPEC.map(x=>`<button class="${c.spec.includes(x)?'on':''}" data-act="obSpec" data-arg="${esc(x)}">${c.spec.includes(x)?ic('check',14,3):''}${esc(x)}</button>`).join('')}</div>
 <div class="ob-since"><span class="t1">Coaching since</span><div class="stepper"><button data-act="obSince" data-arg="-1" aria-label="Earlier">−</button><b>${c.since}</b><button data-act="obSince" data-arg="1" aria-label="Later">+</button></div></div></div>
 ${DOCK()}${OBCTA(`<button class="btn w" data-go="c.ob3">${c.spec.length?'Continue':'Skip for now'}</button>`)}`}});
ACT.obSpec=(a,x)=>{const s=S.coach.spec;const i=s.indexOf(x);i<0?s.push(x):s.splice(i,1);a.paint(a.top())};
ACT.obSince=(a,d)=>{S.coach.since=Math.min(2026,Math.max(1970,S.coach.since+ +d));a.paint(a.top())};

def('c.ob3',{lvl:'full',light:true,code:'NC23',name:'Onboarding 3 · where you coach',note:'Your usual places, shown on your profile. Not tied to hours: where each lesson happens is agreed with the student.',
 init:()=>({q:''}),
 render(a,p,f){const pl=S.places.filter(p=>!p.online);const on=place('online');const sugg=loc().sugg.filter(x=>!S.places.find(p=>p.name===x)&&(!f.q||x.toLowerCase().includes(f.q.toLowerCase()))).slice(0,4);
 return OBTOP(3,5)+OBQ('Step 3 of 5','Where do you usually coach?','Golfers see these on your card. You agree the exact place for each lesson with them.')+`<div class="ob-scroll"><div class="pad ob-in" style="padding-top:12px">
 ${pl.map(p=>`<div class="opt"><span class="ico sm g">${ic('pin',16,2)}</span><span class="grow"><span class="t1" style="display:block">${esc(p.name)}</span><span class="t3">${esc(p.addr)}</span></span><button class="cbtn sm" data-act="obPlaceDel" data-arg="${p.id}" aria-label="Remove">${ic('x',14,2.4)}</button></div>`).join('')}
 <div class="input" style="margin-top:10px">${ic('search',18,2)}<input data-f="q" data-live value="${esc(f.q)}" placeholder="Add a club, range or park" aria-label="Search places"></div>
 ${sugg.length?`<div class="ob-chips sm" style="margin-top:10px">${sugg.map(x=>`<button data-act="obPlaceAdd" data-arg="${esc(x)}">${ic('plus',13,2.6)}${esc(x)}</button>`).join('')}</div>`:''}
 <div class="opt" style="margin-top:14px"><span class="ico sm k">${ic('video',16,2)}</span><span class="grow"><span class="t1" style="display:block">I coach online too</span><span class="t3">Video lessons from anywhere</span></span><button class="toggle ${on&&!on.off?'on':''}" data-act="obOnline" aria-label="Coach online"></button></div></div></div>
 ${DOCK()}${OBCTA(`<button class="btn w" data-go="c.ob4">Continue</button>`)}`},
 mount(a,L){const i=L.el.querySelector('[data-f=q]');if(i&&L.f.q){i.focus();i.setSelectionRange(99,99)}}});
ACT.obPlaceAdd=(a,name)=>{S.places.splice(S.places.findIndex(p=>p.online),0,{id:nid('p'),name,short:name.split(' ').slice(0,2).join(' '),addr:loc().city,color:['#3b6fd4','#8a5cc7','#c8412b'][S.places.length%3]});const L=a.top();L.f.q='';a.paint(L)};
ACT.obPlaceDel=(a,id)=>{S.places=S.places.filter(p=>p.id!==id);a.paint(a.top())};
ACT.obOnline=a=>{const o=place('online');o.off=!o.off;a.paint(a.top())};

def('c.ob4',{lvl:'full',light:true,code:'NC22',name:'Onboarding 4 · first offers',note:'Two offers to start, priced for your country. Plus/minus steppers, no typing. Packs, monthly plans and samples come later from Offers.',
 render(){S.coach.obPriced=true;const r=(id,i,t,d)=>{const o=offer(id);return `<div class="ob-offer"><span class="ico ${id==='single'?'g':'o'}">${ic(i,20,2)}</span><span class="grow"><span class="t1" style="display:block">${t}</span><span class="t3">${d}</span></span><div class="stepper"><button data-act="obPrice" data-arg="${id}|-1" aria-label="Lower price">−</button><b>${money(o.price)}</b><button data-act="obPrice" data-arg="${id}|1" aria-label="Higher price">+</button></div></div>`};
 return OBTOP(4,5)+OBQ('Step 4 of 5','Your first two offers','We’ve suggested prices for '+loc().n+'. Tap to adjust.')+`<div class="pad ob-in" style="margin-top:16px">${r('single','cal','Lesson','60 min · in person or online')}${r('review','play','Swing review','Voice-over, drawings and a demo clip')}
 <div class="ob-note">${ic('help',14,2)}<span>Golfers pay for reviews when they send, and are refunded if you don’t reply in 48 h. Packs and monthly plans can come later.</span></div></div>
 ${DOCK()}${OBCTA(`<button class="btn w" data-go="c.ob5">Continue</button>`)}`}});
ACT.obPrice=(a,arg)=>{const [id,d]=arg.split('|');const o=offer(id),R=reg();const unit=R.cur==='INR'?(id==='review'?100:250):(id==='review'?1:5);const disp=Math.max(unit,amtOf(o.price)+ +d*unit);o.price=Math.round(disp/R.rate);a.paint(a.top())};

const HPRE={am:['Weekday mornings','6–10 AM, Mon–Fri'],pm:['Weekday evenings','4–8 PM, Mon–Fri'],we:['Weekends','7 AM–5 PM, Sat–Sun']};
def('c.ob5',{lvl:'full',light:true,code:'NC07',name:'Onboarding 5 · when you’re free',note:'Presets instead of a calendar grid. One general availability: fine-tune it later in Availability.',
 render(){const h=S.coach.obHours=S.coach.obHours||['am','we'];return OBTOP(5,5)+OBQ('Step 5 of 5','When are you usually free?','Golfers can ask for lessons in these times. Fine-tune it later.')+`<div class="pad ob-in" style="margin-top:16px"><div class="listgap">${Object.entries(HPRE).map(([k,[t,d]])=>`<button class="ob-pick ${h.includes(k)?'on':''}" data-act="obHours" data-arg="${k}"><span class="ico ${h.includes(k)?'k':''}">${ic(k==='we'?'flag':'clock',20,2)}</span><span class="grow"><span class="t1" style="display:block">${t}</span><span class="t3">${d}</span></span><span class="tick">${h.includes(k)?ic('check',16,3):''}</span></button>`).join('')}</div></div>
 ${OBCTA(`<button class="btn w" data-act="obGoLive" ${h.length?'':'disabled'}>Create my coaching page</button>`,'You can change all of this later')}`}});
ACT.obHours=(a,k)=>{const h=S.coach.obHours;const i=h.indexOf(k);i<0?h.push(k):h.splice(i,1);a.paint(a.top())};
ACT.obGoLive=a=>{const h=S.coach.obHours,am=h.includes('am'),pm=h.includes('pm'),we=h.includes('we');
 S.hours={};['Mon','Tue','Wed','Thu','Fri'].forEach(d=>S.hours[d]=[...(am?['6–10 AM']:[]),...(pm?['4–8 PM']:[])]);['Sat','Sun'].forEach(d=>S.hours[d]=we?['7 AM–5 PM']:[]);
 const b=a.top().el.querySelector('.ob-cta .btn');b.innerHTML='<span class="spin sm" style="border-color:#fff4;border-top-color:#fff"></span>Building your page';setTimeout(()=>{S.coach.onb={live:true};a.open('c.obLive')},900)};

def('c.obLive',{lvl:'full',code:'NC23',name:'You’re live',note:'The reward: their finished card, big, with their own link. The aspiration is “this is my coaching business, and it looks great”.',
 render(){const c=S.coach;return `<div class="ob-dark"></div>${SB(true)}${confetti()}<div class="ob-live ob-in"><div class="eyebrow" style="color:#f4c95d">You’re live</div><h1 class="disp">Looking good, ${esc(c.first||c.name.split(' ')[0])}.</h1><p>This is what golfers see when you share your link.</p>
 <div class="ob-flip">${coachCard(true)}</div>
 <button class="ob-link" data-act="share" data-arg="Copy">${ic('link',16,2.2)}<span class="grow">${c.link}</span><span>Copy</span></button></div>
 ${OBCTA(`<button class="btn w" data-go="c.obInvite">Bring in your students</button><button class="btn w ob-ghost" style="margin-top:10px" data-go="c.preview">See it as a golfer</button>`)}`}});

def('c.obInvite',{lvl:'full',light:true,code:'NC09',name:'Bring your students',note:'Coaches start with students they already have. Pick from contacts (we send your message), or share your code. Each invite is a personal note from the coach.',
 init:()=>({pick:['Savdeep Kadian','Ishaan Tandon'],msg:''}),
 render(a,p,f){const C=[['Savdeep Kadian','SK'],['Ishaan Tandon','IT'],['Meera Pillai','MP'],['Rhea Mehta','RM'],['Arjun Bose','AB']];const c=S.coach;
 const msg=f.msg||`Hi! I’m using Fore! for our lessons now: booking, swing reviews and payments in one place. Join me here 👇 ${c.link}`;
 return SB()+`<div class="ob-top"><span style="width:40px"></span><span></span><button class="t2 ob-skip" data-act="obFinish">Skip</button></div>`+OBQ('Last thing','Bring in your students','Pick who to invite. They get a personal message from you.')+`<div class="ob-scroll" style="top:212px"><div class="pad ob-in">
 <div class="card tight">${C.map(([n,i])=>`<button class="row" data-act="obPick" data-arg="${n}"><span class="av sand">${i}</span><span class="grow" style="text-align:left"><span class="t1" style="display:block">${n}</span><span class="t3">From your contacts</span></span><span class="radio sq ${f.pick.includes(n)?'on':''}">${f.pick.includes(n)?ic('check',13,3):''}</span></button>`).join('')}</div>
 <div class="lbl">Your message</div><div class="ob-bubble">${esc(msg)}</div>
 <div class="ob-code"><span>${ic('flag',14,2)} Or share your code</span><b>${c.code}</b><button data-act="share" data-arg="Copy">${ic('link',15,2)}</button></div></div></div>
 ${OBCTA(`<button class="btn w" data-act="obInvite" ${f.pick.length?'':'disabled'}>${f.pick.length?`Invite ${f.pick.length} student${f.pick.length>1?'s':''}`:'Pick someone to invite'}</button>`)}`}});
ACT.obPick=(a,n,L)=>{const p=L.f.pick;const i=p.indexOf(n);i<0?p.push(n):p.splice(i,1);a.paint(L)};
ACT.obInvite=(a,_,L)=>{const n=L.f.pick.length;S.coach.onb.invited=n;const b=L.el.querySelector('.ob-cta .btn');b.innerHTML='<span class="spin sm" style="border-color:#fff4;border-top-color:#fff"></span>Sending';setTimeout(()=>{ACT.obFinish(a);a.toast(n+' invite'+(n>1?'s':'')+' sent · you’ll see them join on Today')},800)};
ACT.obFinish=a=>{S.coach.onb=S.coach.onb||{live:true};a.reset('c.today')};

/* getting-started checklist on Today: progress you can see, one tap to each next step */
const obSteps=()=>{const c=S.coach,o=c.onb||{};return [['Coaching page live',true,''],['First offers priced',true,'c.offers'],['Availability set',true,'c.availability'],['Invite your students',!!o.invited,'c.invite'],['Set up how you get paid',!!(c.payouts||c.direct.length),'c.getPaid'],['Share your page link',!!o.shared,'c.invite']]};
const obChecklist=()=>{const c=S.coach;if(!c.onb||c.onb.hide)return '';const st=obSteps(),done=st.filter(x=>x[1]).length,pct=done/st.length;
 if(done===st.length)return `<div class="card ob-check done">${confetti(16)}<span class="ico g">${ic('check',20,2.6)}</span><div class="grow"><div class="t1">You’re all set up</div><div class="t3">Nice work. Golfers can find, book and pay you.</div></div><button class="cbtn sm" data-act="obHide" aria-label="Hide">${ic('x',14,2.4)}</button></div>`;
 const next=st.find(x=>!x[1]);
 return `<div class="card ob-check"><div style="display:flex;gap:14px;align-items:center"><span class="ring" style="--p:${pct}"><b>${done}/${st.length}</b></span><div class="grow"><div class="t1">Getting started</div><div class="t3">Next: ${next[0].toLowerCase()}</div></div><button class="cbtn sm" data-act="obHide" aria-label="Hide">${ic('x',14,2.4)}</button></div>
 <div class="ob-steps">${st.map(([t,ok,go])=>`<button class="${ok?'ok':''}" ${ok||!go?'':`data-go="${go}"`}><span class="tick">${ok?ic('check',12,3):''}</span><span class="grow">${t}</span>${ok?'':CHEV}</button>`).join('')}</div></div>`};
ACT.obHide=a=>{S.coach.onb.hide=true;a.refresh()};

/* ---- GOLFER ---- */
def('g.landing',{lvl:'full',code:'NG01',name:'Your coach invited you',note:'Opens from the coach’s link. Their face, their words, and what the golfer gets: it feels personal, not like an app download.',
 render(){const c=S.coach;return `<div class="ob-hero short"><video src="assets/sample-demo.mp4" autoplay muted loop playsinline></video><div class="ob-shade"></div></div>${SB(true)}
 <div class="ob-inv ob-in"><span class="ob-invav">${coachAv('xl')}</span><div class="eyebrow" style="color:#f4c95d">You’re invited</div><h1 class="disp">Train with ${esc(c.first)} on Fore<span style="color:var(--orange)">!</span></h1>
 <div class="ob-quote"><p>“Savdeep, I’ll send your lesson notes and swing reviews here, and you can book me in seconds. See you on the range!”</p><span>${coachAv('s')}${esc(c.name)} · ${esc(S.places[0].short)}</span></div>
 <div class="ob-gets">${[['cal','Book lessons in seconds'],['play','Send swings, get voice-over replies'],['note','Every note from '+c.first+' in one place']].map(([i,t])=>`<span>${ic(i,16,2)}${esc(t)}</span>`).join('')}</div></div>
 ${OBCTA(`<button class="btn w" data-go="g.signup">Accept invite</button>`,'Free for golfers · code '+c.code)}`}});
def('g.signup',{lvl:'full',light:true,code:'NG01',name:'Create your account',note:'One tap with Apple or Google, or a phone number with an auto-filled code.',
 render(){return SB()+`<div class="ob-top"><button class="cbtn" data-back aria-label="Back">${ic('back',20,2.2)}</button></div>`+`<div class="ob-pair sm ob-in">${coachAv('l')}<span class="ob-plus">+</span><span class="av l sand ob-you">You</span></div>`+OBQ('Joining '+S.coach.first,'Create your account','So '+S.coach.first+' knows it’s you.')+`<div class="pad ob-in" style="margin-top:20px">
 <button class="btn w apple" data-act="gAuth" data-arg="apple">${ic('lock',16,2.4)} Continue with Apple</button><button class="btn w ghost" style="margin-top:10px" data-act="gAuth" data-arg="google"><b style="font-family:Arial;color:#4285f4">G</b> Continue with Google</button>
 <div class="ob-or"><span></span>or<span></span></div><div class="input"><span style="font-weight:600">${loc().f} ${loc().ph}</span><span style="width:1px;height:22px;background:var(--line)"></span><input value="${loc().num}" aria-label="Phone number" inputmode="tel"></div><button class="btn w line" style="margin-top:10px" data-go="g.otp">Continue with phone</button></div>`}});
ACT.gAuth=(a,how)=>{const b=a.top().el.querySelector(`[data-arg="${how}"]`);if(b)b.innerHTML='<span class="spin sm"></span>';setTimeout(()=>a.open('g.ob1'),600)};

const LEVELS=[['new','Just starting','No handicap yet'],['30','Over 30','Getting it round'],['20','20 to 29','Mid-handicap'],['10','10 to 19','Breaking 90'],['single','Single figures','Chasing scratch']];
const GOALS=[['b100','Break 100','flag'],['b90','Break 90','flag'],['b80','Break 80','flag'],['dist','Hit it further','bolt'],['strike','Cleaner contact','target'],['short','Sharper short game','flag'],['putt','Hole more putts','target'],['enjoy','Just enjoy it more','heart']];
def('g.ob1',{lvl:'full',light:true,code:'NG01c',name:'Onboarding · your game',note:'One tap. Shared with the coach so the first lesson starts in the right place.',
 render(){const g=S.golfer;return OBTOP(1,2)+OBQ('Hi '+g.first+'!','Where’s your game at?',S.coach.first+' sees this so your first lesson starts in the right place.')+`<div class="pad ob-in" style="margin-top:16px"><div class="listgap">${LEVELS.map(([k,t,d])=>`<button class="ob-pick ${g.level===k?'on':''}" data-act="gLevel" data-arg="${k}"><span class="grow"><span class="t1" style="display:block">${t}</span><span class="t3">${d}</span></span><span class="tick">${g.level===k?ic('check',16,3):''}</span></button>`).join('')}</div></div>
 ${OBCTA(`<button class="btn w" data-go="g.ob2" ${g.level?'':'disabled'}>Continue</button>`)}`}});
ACT.gLevel=(a,k)=>{S.golfer.level=k;a.paint(a.top());setTimeout(()=>{if(a.top().id==='g.ob1')a.open('g.ob2')},380)};
def('g.ob2',{lvl:'full',light:true,code:'NG01c',name:'Onboarding · your goal',note:'Aspiration: pick what you want from golf this year. The first one becomes the goal on your Home, and the coach sees all of them.',
 render(){const g=S.golfer;g.goals=g.goals||[];return OBTOP(2,2)+OBQ('Dream a little','What do you want from golf this year?','Pick up to three. The first one becomes your goal.')+`<div class="pad ob-in" style="margin-top:16px"><div class="ob-goals">${GOALS.map(([k,t,i])=>{const n=g.goals.indexOf(k);return `<button class="${n>=0?'on':''}" data-act="gGoal" data-arg="${k}"><span class="gi">${n>=0?`<b>${n+1}</b>`:ic(i,18,2)}</span>${t}</button>`}).join('')}</div></div>
 ${OBCTA(`<button class="btn w" data-go="g.join" ${g.goals.length?'':'disabled'}>Continue</button>`)}`}});
ACT.gGoal=(a,k)=>{const g=S.golfer.goals;const i=g.indexOf(k);if(i>=0)g.splice(i,1);else if(g.length<3)g.push(k);else a.toast('Up to three');a.paint(a.top())};
const goalName=k=>(GOALS.find(x=>x[0]===k)||[,''])[1];
const levelName=k=>(LEVELS.find(x=>x[0]===k)||[,''])[1];

def('g.join',{lvl:'full',light:true,code:'NG01b',name:'Join your coach',note:'Pairing needs both people: the golfer sees exactly what the coach will see, then joins with one tap.',
 render(){const c=S.coach,g=S.golfer;return SB()+`<div class="ob-top"><button class="cbtn" data-back aria-label="Back">${ic('back',20,2.2)}</button></div>`+OBQ('Code '+c.code,'Join '+esc(c.first)+'?','')+`<div class="pad ob-in" style="margin-top:14px"><div class="card" style="padding:18px"><div style="display:flex;gap:14px;align-items:center">${coachAv('l')}<div><div class="t1" style="font-size:17px">${esc(c.name)}</div><div class="t3">Golf coach · since ${c.since} · ${replyAvg().toLowerCase()}</div></div></div>
 <div class="eyebrow" style="margin-top:16px">${esc(c.first)} will see</div>${[levelName(g.level)&&'Your game: '+levelName(g.level),g.goals&&g.goals.length&&'Your goals: '+g.goals.map(goalName).join(', '),'Your lessons, payments and swings with him','Your name and phone number'].filter(Boolean).map(t=>`<div style="display:flex;gap:10px;align-items:flex-start;margin-top:10px;font-size:14.5px"><span style="color:var(--green);margin-top:1px">${ic('check',18,2.4)}</span>${esc(t)}</div>`).join('')}</div></div>
 ${OBCTA(`<button class="btn w" data-act="joinCoach">Join ${esc(c.first)}</button>`,'You can leave any time from Profile')}`}});
ACT.joinCoach=a=>{const g=S.golfer;commit(()=>{g.joined=true;g.since='Nov 2026';const s=stu('sk');s.status='active';s.goals=g.goals;s.levelK=g.level;if(g.level)s.level=levelName(g.level);S.justJoined='sk';chatPush('sk',{k:'ev',ic:'check',t:'Savdeep joined with your code',s:(g.goals&&g.goals.length?'Goal: '+goalName(g.goals[0]):'Today')})},{to:'coach',ic:'users',t:'Savdeep joined you on Fore!',s:(g.goals&&g.goals.length?'His goal: '+goalName(g.goals[0])+' · ':'')+levelName(g.level),go:['c.student',{id:'sk'}]});a.open('g.obDone')};

def('g.obDone',{lvl:'full',code:'NG01d',name:'You’re connected',note:'The reward: two faces joining, their goal as a card to aim at, and one inviting first step (send a swing) so they feel the product straight away.',
 render(){const c=S.coach,g=S.golfer,goal=goalName((g.goals||[])[0]);return `<div class="ob-dark green"></div>${SB(true)}${confetti()}<div class="ob-live ob-in">
 <div class="ob-pair">${coachAv('xl')}<span class="ob-link-line"><i></i>${ic('check',16,3)}</span><span class="av xl sand ob-you">SK</span></div>
 <h1 class="disp" style="text-align:center">You and ${esc(c.first)} are connected</h1><p style="text-align:center">He’s been told you’re here.</p>
 ${goal?`<div class="ob-goalcard"><span class="eyebrow">Your 2026 goal</span><b class="disp">${esc(goal)}</b><span>${esc(levelName(g.level))} today · golfer since Nov 2026</span></div>`:''}</div>
 ${OBCTA(`<button class="btn w" data-act="gFirst" data-arg="swing">${ic('play',16,2.4)}Send ${esc(c.first)} your first swing</button><button class="btn w ob-ghost" style="margin-top:10px" data-act="gFirst" data-arg="book">Book a lesson</button><button class="t2" style="display:block;margin:12px auto 0;color:#cfe3d6" data-act="gFirst" data-arg="home">Take me home</button>`)}`}});
ACT.gFirst=(a,k)=>{a.reset('g.home');if(k==='swing')a.open('g.capture',{mode:'review'});if(k==='book')a.open('g.book',{})};

/* goal on Home + goals on the coach's student page */
const goalStrip=()=>{const g=S.golfer;const goal=goalName((g.goals||[])[0]);return goal?`<div class="goalstrip">${ic('flag',14,2.4)}<span>Goal: <b>${esc(goal)}</b></span><span class="t3">${esc(levelName(g.level)||'')}</span></div>`:''};
