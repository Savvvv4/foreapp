/* ================= ONBOARDING + FIRST RUN =================
   One question per screen. What you're building sits at the top, every input sits at the bottom.
   Only your name needs typing (and a search if your club isn't suggested). One reassurance line, same place on every step.
   Steps slide sideways like the rest of the app. A reward at the end, then a short tour of where everything lives. */

ACT.share=(a,t)=>{if(S.coach.onb)S.coach.onb.shared=true;a.toast(t==='Copy'?'Link copied':'Opens '+t+' with your link')};

/* ---------- an empty, first-time world ---------- */
let FRESH=false;
const blankWorld=()=>{seed();FRESH=true;
 Object.assign(S.coach,{name:'',first:'',since:2015,specs:[],spec:[],pitch:'',payouts:false,direct:[],replyAvg:null,replyN:0,onb:null,obPriced:false,onboarded:false,photo:true,obHours:null,onbSince:false});
 S.places=[{id:'online',name:'Online call',short:'Online',addr:'Fore! video call',color:'#1b1917',online:true,off:true}];
 S.offers=[];S.students=[];S.lessons=[];S.reviews=[];S.videos=[];S.chats={};S.unread={coach:{},golfer:0};S.updates={coach:[],golfer:[]};
 S.payouts={next:0,date:'Mon 7 Dec',hist:[]};S.swings=[];S.blocks=[];S.reviewsPub=[];
 S.hours={Mon:[],Tue:[],Wed:[],Thu:[],Fri:[],Sat:[],Sun:[]};
 S.golfer={name:'',first:'',joined:false,fav:false,credits:0,reviewCredits:0,goals:[],level:null}};
const OFFER_TPL={single:{id:'single',kind:'live',name:'Lesson',dur:60,price:3500,pay:'after',best:'',inc:['One-to-one, 60 min','Swing filmed and analysed','Lesson notes in the app']},
 review:{id:'review',kind:'online',name:'Swing review',price:1500,turn:48,best:'',inc:['Voice-over on your swing, with lines drawn','Demo clip of the fix or drill','Written summary']}};
const ensureOffers=()=>['single','review'].forEach(k=>{if(!offer(k))S.offers.push(JSON.parse(JSON.stringify(OFFER_TPL[k])))});
const initials=n=>(n||'').trim().split(/\s+/).filter(Boolean).map(x=>x[0]).slice(0,2).join('').toUpperCase();

/* ---------- building blocks ---------- */
const OBBAR=(n,total,skip)=>SB()+`<div class="ob-top"><button class="cbtn" data-back aria-label="Back">${ic('back',20,2.2)}</button><div class="ob-prog">${Array.from({length:total},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</div>${skip?`<button class="t2 ob-skip" ${skip}>Skip</button>`:'<span style="width:40px"></span>'}</div>`;
const OBSTEP=(bar,preview,title,inputs,cta,note='You can change this anytime')=>bar+`<div class="ob-stage">${preview}</div><div class="ob-panel"><h2 class="disp">${title}</h2><div class="ob-inputs">${inputs}</div>${cta}${note?`<p class="ob-reassure">${note}</p>`:''}</div>`;
const confetti=(n=34)=>`<div class="confetti" aria-hidden="true">${Array.from({length:n},(_,i)=>`<i style="left:${(i*37)%100}%;background:${['#ee7a2f','#2f7a4f','#f4c95d','#fff','#9fd3b3'][i%5]};animation-delay:${(i%9)*0.07}s;animation-duration:${1.6+(i%5)*0.25}s;transform:rotate(${i*29}deg)"></i>`).join('')}</div>`;

/* the coach's public card, filling in as they answer */
const SPEC=['Beginners','Juniors','Women’s golf','Short game','Putting','Driving distance','Ball striking','Course management','Low handicappers','Seniors'];
const coachCard=(big)=>{const c=S.coach,o1=offer('single'),o2=offer('review');const sp=c.spec||[];const pl=S.places.filter(p=>!p.online&&!p.off);const on=S.places.find(p=>p.online&&!p.off);const N=big?6:3;
 return `<div class="ccard ${big?'big':''}"><div class="ccard-top"><span class="av ${big?'xl':'l'} ccard-av">${c.photo===false?`<span class="ini">${esc(initials(c.name)||'?')}</span>`:'<img src="assets/coach.jpg" alt="">'}</span><div class="grow"><div class="t1 ccard-name">${esc(c.name)||'<span class="ph">Your name</span>'}</div><div class="t3">Golf coach${c.onbSince||c.onboarded?' · since '+c.since:''}</div></div></div>
 <div class="ccard-row">${pl.length||on?pl.slice(0,2).map(p=>`<span>${ic('pin',12,2.2)}${esc(p.short)}</span>`).join('')+(pl.length>2?`<span>+${pl.length-2}</span>`:'')+(on?`<span>${ic('video',12,2.2)}Online</span>`:''):'<span class="ph">Where you coach</span>'}</div>
 <div class="ccard-chips">${sp.length?sp.slice(0,N).map(x=>`<span>${esc(x)}</span>`).join('')+(sp.length>N?`<span>+${sp.length-N}</span>`:''):'<span class="ph">What you teach</span>'}</div>
 <div class="ccard-off">${o1&&o2&&c.obPriced?`<span><b>${money(o1.price)}</b>Lesson</span><span><b>${money(o2.price)}</b>Swing review</span>`:'<span class="ph">Your prices</span>'}</div></div>`};

/* ---------- COACH ---------- */
def('c.welcome',{lvl:'full',cls:'obfade',code:'NC23',name:'Welcome',note:'A real lesson behind one line. Get started or log in.',
 render(){return `<div class="ob-hero"><video src="assets/sample-demo.mp4" autoplay muted loop playsinline></video><div class="ob-shade"></div></div>${SB(true)}
 <div class="ob-hero-txt"><div class="disp ob-logo">Fore<span>!</span></div><h1 class="disp">Coach more.<br>Chase less.</h1></div>
 <div class="ob-cta"><button class="btn w" data-go="c.value">Get started</button><button class="btn w ob-ghost" style="margin-top:10px" data-act="toastMsg" data-arg="Log in with Apple, Google or your number">Log in</button></div>`}});
/* what coaches pay elsewhere for the same jobs, from each tool's published entry plan (USD a month, Nov 2026) */
const STACK=[['play','Swing reviews with voice-over','V1 Pro',59],['cal','Booking, reminders and packages','Acuity',34],['video','Online lessons','Zoom Pro',16],['link','A page that sells your lessons','Stan',29]];
const usd=n=>Math.round(n*84); /* money() takes rupees and shows the coach's currency */
def('c.value',{code:'NC23a',name:'What you get',note:'Before asking for anything: what the same toolkit costs elsewhere, built up line by line, then struck through. Prices are each tool’s published entry plan, in the coach’s currency.',
 render(){const tot=STACK.reduce((a,x)=>a+x[3],0);
 return SB()+`<div class="ob-top"><button class="cbtn" data-back aria-label="Back">${ic('back',20,2.2)}</button></div>
 <div class="ob-stage"><div class="vstack">${STACK.map(([i,t,tool,p],k)=>`<div class="vrow" style="--d:${.15+k*.35}s"><span class="ico sm">${ic(i,16,2)}</span><span class="grow"><span class="t1">${t}</span><span class="t3">Usually ${tool}</span></span><b>${money(usd(p))}</b></div>`).join('')}
 <div class="vtot" style="--d:${.15+STACK.length*.35}s"><span>Elsewhere</span><b class="vwas">${money(usd(tot))}<small>/mo</small></b></div>
 <div class="vfore" style="--d:${.55+STACK.length*.35}s"><span class="disp">Fore<i>!</i></span><b class="disp">${money(0)}</b></div>
 <div class="vearn" style="--d:${.95+STACK.length*.35}s">${ic('cash',16,2.2)}<span>0% on your own students. Every lesson, review and plan is yours.</span></div></div></div>
 <div class="ob-panel"><h2 class="disp">All of it, free</h2><button class="btn w" data-go="c.signup">Create my free account</button><p class="ob-reassure">About ${money(usd(tot*12))} a year back in your pocket</p></div>`}});
def('c.signup',{code:'NC23',name:'Create your account',note:'Apple or Google bring your name and photo, so step 1 is already done.',
 render(){return SB()+`<div class="ob-top"><button class="cbtn" data-back aria-label="Back">${ic('back',20,2.2)}</button></div><div class="ob-stage center"><div class="disp ob-logo dark">Fore<span>!</span></div></div><div class="ob-panel"><h2 class="disp">Create your account</h2><div class="ob-inputs">
 <button class="btn w apple" data-act="obAuth" data-arg="apple">${ic('lock',16,2.4)} Continue with Apple</button><button class="btn w ghost" style="margin-top:10px" data-act="obAuth" data-arg="google"><b style="font-family:Arial;color:#4285f4">G</b> Continue with Google</button><button class="btn w line" style="margin-top:10px" data-act="obAuth" data-arg="phone">${ic('phone',16,2)} Continue with phone</button></div>
 <p class="ob-reassure">By continuing you agree to the Terms and Privacy Policy</p></div>`}});
ACT.obAuth=(a,how)=>{const b=a.top().el.querySelector(`[data-arg="${how}"]`);if(b)b.innerHTML='<span class="spin sm"></span>';setTimeout(()=>{if(how!=='phone'&&!S.coach.name){S.coach.name='Chiragh Kumar';S.coach.first='Chiragh'}S.coach.obPriced=!!S.coach.onboarded;a.open('c.ob1')},600)};

def('c.ob1',{code:'NC23',name:'1 · Name',note:'Prefilled from Apple/Google. The card on top is what golfers see.',
 render(){const c=S.coach;return OBSTEP(OBBAR(1,5),coachCard(),'What’s your name?',`<div class="ob-namerow"><button class="ob-photo" data-act="obPhoto" aria-label="Photo">${c.photo===false?ic('cam',22,2):'<img src="assets/coach.jpg" alt="">'}<span>${ic('cam',12,2.4)}</span></button><div class="input grow"><input data-ob="name" value="${esc(c.name)}" placeholder="Full name" aria-label="Your name" autocomplete="name"></div></div>`,`<button class="btn w" data-go="c.ob2" ${c.name.trim()?'':'disabled'}>Continue</button>`)},
 mount(a,L){const i=L.el.querySelector('[data-ob=name]');if(i)i.addEventListener('input',()=>{S.coach.name=i.value;S.coach.first=i.value.trim().split(' ')[0];const n=L.el.querySelector('.ccard-name');if(n)n.innerHTML=esc(i.value)||'<span class="ph">Your name</span>';const b=L.el.querySelector('.ob-panel .btn');if(b)b.disabled=!i.value.trim()})}});
ACT.obPhoto=a=>{S.coach.photo=S.coach.photo===false;a.paint(a.top())};

def('c.ob2',{code:'NC23',name:'2 · Where you coach',note:'Tap a suggestion; search only if yours isn’t there. Not tied to hours: the place for each lesson is agreed with the student.',
 init:()=>({q:''}),
 render(a,p,f){const pl=S.places.filter(p=>!p.online),on=place('online');const sugg=loc().sugg.filter(x=>!S.places.find(p=>p.name===x)&&(!f.q||x.toLowerCase().includes(f.q.toLowerCase()))).slice(0,f.q?4:3);
 const custom=f.q.trim()&&!sugg.some(x=>x.toLowerCase()===f.q.trim().toLowerCase());
 return OBSTEP(OBBAR(2,5),coachCard(),'Where do you coach?',`${pl.length?`<div class="ob-chips sm">${pl.map(p=>`<button class="on" data-act="obPlaceDel" data-arg="${p.id}">${esc(p.short)}${ic('x',12,2.6)}</button>`).join('')}</div>`:''}
 <div class="ob-chips sm">${sugg.map(x=>`<button data-act="obPlaceAdd" data-arg="${esc(x)}">${ic('plus',12,2.6)}${esc(x)}</button>`).join('')}${custom?`<button data-act="obPlaceAdd" data-arg="${esc(f.q.trim())}">${ic('plus',12,2.6)}Add “${esc(f.q.trim())}”</button>`:''}<button class="${on&&!on.off?'on':''}" data-act="obOnline">${ic('video',13,2.2)}Online</button></div>
 <div class="input">${ic('search',18,2)}<input data-f="q" data-live value="${esc(f.q)}" placeholder="Search clubs and ranges" aria-label="Search places"></div>`,
 `<button class="btn w" data-go="c.ob3" ${pl.length||(on&&!on.off)?'':'disabled'}>Continue</button>`)},
 mount(a,L){const i=L.el.querySelector('[data-f=q]');if(i&&L.f.q){i.focus();i.setSelectionRange(99,99)}}});
ACT.obPlaceAdd=(a,name)=>{const i=S.places.findIndex(p=>p.online);S.places.splice(i<0?S.places.length:i,0,{id:nid('p'),name,short:name.replace(/ (Golf|GC|Club|Course|Center|Centre|&).*$/,'')||name,addr:loc().city,color:['#ee7a2f','#2f7a4f','#3b6fd4','#8a5cc7'][S.places.length%4]});const L=a.top();L.f.q='';a.paint(L)};
ACT.obPlaceDel=(a,id)=>{S.places=S.places.filter(p=>p.id!==id);a.paint(a.top())};
ACT.obOnline=a=>{const o=place('online');if(o.online)o.off=!o.off;a.paint(a.top())};

def('c.ob3',{code:'NC23',name:'3 · What you teach',note:'Taps only. Each chip lands on the card.',
 render(){const c=S.coach;c.spec=c.spec||[];return OBSTEP(OBBAR(3,5),coachCard(),'What do you teach?',`<div class="ob-chips">${SPEC.map(x=>`<button class="${c.spec.includes(x)?'on':''}" data-act="obSpec" data-arg="${esc(x)}">${esc(x)}</button>`).join('')}</div>
 <div class="ob-since"><span class="t1">Coaching since</span><div class="stepper"><button data-act="obSince" data-arg="-1" aria-label="Earlier">−</button><b>${c.since}</b><button data-act="obSince" data-arg="1" aria-label="Later">+</button></div></div>`,
 `<button class="btn w" data-go="c.ob4" ${c.spec.length?'':'disabled'}>Continue</button>`)}});
ACT.obSpec=(a,x)=>{const s=S.coach.spec;const i=s.indexOf(x);i<0?s.push(x):s.splice(i,1);S.coach.specs=[...s];a.paint(a.top())};
ACT.obSince=(a,d)=>{S.coach.since=Math.min(2026,Math.max(1970,S.coach.since+ +d));S.coach.onbSince=true;a.paint(a.top())};

def('c.ob4',{code:'NC22',name:'4 · Prices',note:'Two offers to start, priced for the coach’s country. Steppers, no typing. Packs and monthly plans live in Offers.',
 render(){ensureOffers();S.coach.obPriced=true;const r=(id,t)=>{const o=offer(id);return `<div class="ob-offer"><span class="t1 grow">${t}</span><div class="stepper"><button data-act="obPrice" data-arg="${id}|-1" aria-label="Lower">−</button><b>${money(o.price)}</b><button data-act="obPrice" data-arg="${id}|1" aria-label="Higher">+</button></div></div>`};
 return OBSTEP(OBBAR(4,5),coachCard(),'Set your prices',`${r('single','Lesson · 60 min')}${r('review','Swing review')}`,`<button class="btn w" data-go="c.ob5">Continue</button>`)}});
ACT.obPrice=(a,arg)=>{const [id,d]=arg.split('|');const o=offer(id),R=reg();const unit=R.cur==='INR'?(id==='review'?100:250):(id==='review'?1:5);const disp=Math.max(unit,amtOf(o.price)+ +d*unit);o.price=Math.round(disp/R.rate);a.paint(a.top())};

const HPRE={am:['Weekday mornings','6–10 AM'],pm:['Weekday evenings','4–8 PM'],we:['Weekends','7 AM–5 PM']};
def('c.ob5',{code:'NC07',name:'5 · When you’re free',note:'Presets, not a calendar grid. One general availability.',
 render(){const h=S.coach.obHours=S.coach.obHours||['am','we'];return OBSTEP(OBBAR(5,5),coachCard(),'When are you free?',`<div class="listgap">${Object.entries(HPRE).map(([k,[t,d]])=>`<button class="ob-pick ${h.includes(k)?'on':''}" data-act="obHours" data-arg="${k}"><span class="grow"><span class="t1" style="display:block">${t}</span><span class="t3">${d}</span></span><span class="tick">${h.includes(k)?ic('check',15,3):''}</span></button>`).join('')}</div>`,
 `<button class="btn w" data-act="obGoLive" ${h.length?'':'disabled'}>Create my page</button>`)}});
ACT.obHours=(a,k)=>{const h=S.coach.obHours;const i=h.indexOf(k);i<0?h.push(k):h.splice(i,1);a.paint(a.top())};
ACT.obGoLive=a=>{const h=S.coach.obHours,am=h.includes('am'),pm=h.includes('pm'),we=h.includes('we');
 S.hours={};['Mon','Tue','Wed','Thu','Fri'].forEach(d=>S.hours[d]=[...(am?['6–10 AM']:[]),...(pm?['4–8 PM']:[])]);['Sat','Sun'].forEach(d=>S.hours[d]=we?['7 AM–5 PM']:[]);
 const b=a.top().el.querySelector('.ob-panel .btn');if(b)b.innerHTML='<span class="spin sm" style="border-color:#fff4;border-top-color:#fff"></span>';
 setTimeout(()=>{commit(()=>{Object.assign(S.coach,{onboarded:true,onb:S.coach.onb||{live:true},specs:[...(S.coach.spec||[])]})});a.open('c.obLive')},700)};

def('c.obLive',{lvl:'full',cls:'obfade',code:'NC23',name:'Your page is live',note:'The reward: the finished card, big, with the coach’s own link.',
 render(){const c=S.coach;return `<div class="ob-dark"></div>${SB(true)}${confetti()}<div class="ob-live"><h1 class="disp">Looking good, ${esc(c.first)}.</h1>
 <div class="ob-flip">${coachCard(true)}</div><button class="ob-link" data-act="share" data-arg="Copy">${ic('link',16,2.2)}<span class="grow">${c.link}</span><span>Copy</span></button></div>
 <div class="ob-cta"><button class="btn w" data-go="c.obInvite">Invite your students</button><button class="btn w ob-ghost" style="margin-top:10px" data-go="c.preview">See it as a golfer</button></div>`}});

const CONTACTS=[['Savdeep Kadian','SK','sk'],['Ishaan Tandon','IT','it2'],['Meera Pillai','MP','mp2'],['Rhea Mehta','RM','rm2'],['Arjun Bose','AB','ab2']];
def('c.obInvite',{code:'NC09',name:'Invite your students',note:'Coaches start with students they already have. Each gets a text with the link; the code works too.',
 init:()=>({pick:[]}),
 render(a,p,f){const c=S.coach;return SB()+`<div class="ob-top"><button class="cbtn" data-back aria-label="Back">${ic('back',20,2.2)}</button><span></span><button class="t2 ob-skip" data-act="obFinish">Skip</button></div>
 <div class="ob-stage list"><div class="card tight">${CONTACTS.map(([n,i])=>`<button class="row" data-act="obPick" data-arg="${n}"><span class="av sand">${i}</span><span class="grow t1" style="text-align:left">${n}</span><span class="radio sq ${f.pick.includes(n)?'on':''}">${f.pick.includes(n)?ic('check',13,3):''}</span></button>`).join('')}</div>
 <div class="ob-code"><span>Your code</span><b>${c.code}</b><button data-act="share" data-arg="Copy" aria-label="Copy code">${ic('copy',15,2)}</button></div></div>
 <div class="ob-panel"><h2 class="disp">Invite your students</h2><button class="btn w" data-act="obInvite" ${f.pick.length?'':'disabled'}>${f.pick.length?`Invite ${f.pick.length}`:'Pick your students'}</button><p class="ob-reassure">They get a text with your link</p></div>`}});
ACT.obPick=(a,n,L)=>{const p=L.f.pick;const i=p.indexOf(n);i<0?p.push(n):p.splice(i,1);a.paint(L)};
ACT.obInvite=(a,_,L)=>{const picked=CONTACTS.filter(c=>L.f.pick.includes(c[0]));S.coach.onb.invited=picked.length;
 const msg=`${S.coach.first}: I’m using Fore! for our lessons now. Join me: ${S.coach.link}`;const sk=picked.some(x=>x[2]==='sk')&&!S.golfer.joined;
 commit(()=>picked.forEach(([n,i,id])=>{if(!stu(id))S.students.push({id,name:n,ini:i,cls:'sand',status:'invited',level:'',since:'',phone:''});S.unread.coach[id]=S.unread.coach[id]||0;S.chats[id]=S.chats[id]||[];chatPush(id,{k:'ev',ic:'msg',t:'Invite sent',s:'By text · '+S.coach.link})}),
  sk?{to:'golfer',ic:'msg',t:'Text from '+S.coach.first,s:msg,go:['g.landing',{}]}:null);
 ACT.obFinish(a);a.toast(picked.length+' invite'+(picked.length>1?'s':'')+' sent')};
ACT.obFinish=a=>{S.coach.onb=S.coach.onb||{live:true};a.reset('c.today');a.tourPending=true;a.after()};

/* getting-started checklist on Today */
const obSteps=()=>{const c=S.coach,o=c.onb||{};return [['Create your page',true,''],['Invite your students',!!o.invited||S.students.length>0,'c.invite'],['Set up how you get paid',!!(c.payouts||(c.direct&&c.direct.length)),'c.getPaid'],['Add a pack or monthly plan',S.offers.some(x=>x.pack||x.kind==='plan'),'c.offers'],['Share your link',!!o.shared,'c.invite']]};
const obChecklist=()=>{const c=S.coach;if(!c.onb||c.onb.hide)return '';const st=obSteps(),done=st.filter(x=>x[1]).length;
 if(done===st.length)return `<div class="card ob-check done">${confetti(16)}<span class="ico g">${ic('check',20,2.6)}</span><div class="grow t1">You’re all set</div><button class="cbtn sm" data-act="obHide" aria-label="Hide">${ic('x',14,2.4)}</button></div>`;
 return `<div class="card ob-check"><div style="display:flex;gap:14px;align-items:center"><span class="ring" style="--p:${done/st.length}"><b>${done}/${st.length}</b></span><div class="grow t1">Getting started</div><button class="cbtn sm" data-act="obHide" aria-label="Hide">${ic('x',14,2.4)}</button></div>
 <div class="ob-steps">${st.map(([t,ok,go])=>`<button class="${ok?'ok':''}" ${ok||!go?'':`data-go="${go}"`}><span class="tick">${ok?ic('check',12,3):''}</span><span class="grow">${t}</span>${ok?'':CHEV}</button>`).join('')}</div></div>`};
ACT.obHide=a=>{S.coach.onb.hide=true;a.refresh()};

/* ---------- TOUR: where everything lives ---------- */
const TOURS={
 coach:[['.tabbar .tab:nth-child(1)','Today','Your lessons and anything waiting on you.'],['.tabbar .tab:nth-child(2)','Schedule','Your diary. Add lessons and set when you’re free.'],['.tabbar .tab:nth-child(3)','Students','Invite students and see their progress.'],['.tabbar .tab:nth-child(4)','Inbox','Chats and swing reviews.'],['.tabbar .tab:nth-child(5)','Money','Who owes you, and how you get paid.'],['[data-go="c.hub"]','You','Tap your photo for your page and settings.'],
  ['[data-go="c.editProfile"]','Public profile','Your photo, bio and what you teach.','c.hub'],['[data-go="c.offers"]','Offers','Create lessons, packs and monthly plans.','c.hub'],['[data-go="c.availability"]','Availability','When golfers can ask for lessons.','c.hub']],
 golfer:[['.tabbar .tab:nth-child(1)','Home','Your next lesson and your goal.'],['.tabbar .tab:nth-child(2)','Lessons','Book and manage lessons.'],['.tabbar .tab:nth-child(3)','Swings','Film a swing and send it for review.'],['.tabbar .tab:nth-child(4)','Inbox','Chat with your coach.'],['[data-go="g.profile"]','You','Your coach, plans, payments and settings.']]};
let TOUR=null;
function endTour(a){const sc=a.el.querySelector('.screen');sc.querySelectorAll('.tour').forEach(x=>x.remove());TOUR=null;document.body.classList.remove('touring');const root=a.role==='coach'?'c.today':'g.home';if(a.top().id!==root)a.backTo(root)}
function startTour(a,i=0){const T=TOURS[a.role];const sc=a.el.querySelector('.screen');sc.querySelectorAll('.tour').forEach(x=>x.remove());if(i>=T.length){endTour(a);return}
 TOUR={role:a.role,i};document.body.classList.add('touring');const [sel,t,d,on]=T[i];const root=a.role==='coach'?'c.today':'g.home';
 const show=()=>{const L=a.top();const el=L&&L.el.querySelector(sel);if(!el){startTour(a,i+1);return}
  const s=sc.getBoundingClientRect(),r=el.getBoundingClientRect(),k=s.width/sc.offsetWidth||1;const x=(r.left-s.left)/k,y=(r.top-s.top)/k,w=r.width/k,h=r.height/k,pad=6,H=sc.offsetHeight;
  const below=y<H/2;const ov=document.createElement('div');ov.className='tour';
  ov.innerHTML=`<div class="tour-hole" style="left:${x-pad}px;top:${y-pad}px;width:${w+pad*2}px;height:${h+pad*2}px"></div><div class="tour-tip" style="${below?`top:${y+h+pad+14}px`:`bottom:${H-y+pad+14}px`}"><b>${t}</b><p>${d}</p><div class="tour-f"><span class="tour-dots">${T.map((_,j)=>`<i class="${j===i?'on':''}"></i>`).join('')}</span><button class="t2" data-tour="skip">Skip</button><button class="btn sm" data-tour="next">${i===T.length-1?'Done':'Next'}</button></div></div>`;
  ov.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('[data-tour]');if(!b)return;if(b.dataset.tour==='skip')endTour(a);else startTour(a,i+1)});
  sc.appendChild(ov);requestAnimationFrame(()=>ov.classList.add('show'))};
 const cur=a.top()&&a.top().id;
 if(on&&cur!==on){a.open(on);setTimeout(show,480)}else if(!on&&cur!==root){a.backTo(root);setTimeout(show,120)}else show()}
ACT.tourAgain=a=>{a.reset(a.role==='coach'?'c.today':'g.home');setTimeout(()=>startTour(a),450)};

/* ---------- GOLFER ---------- */
def('g.start',{lvl:'full',cls:'obfade',code:'NG00',name:'Welcome',note:'Golfers who don’t have the coach’s link start here with the coach’s code.',
 render(){return `<div class="ob-hero"><video src="assets/sample-swing.mp4" autoplay muted loop playsinline></video><div class="ob-shade"></div></div>${SB(true)}
 <div class="ob-hero-txt"><div class="disp ob-logo">Fore<span>!</span></div><h1 class="disp">Get better,<br>with your coach.</h1></div>
 <div class="ob-cta"><button class="btn w" data-go="g.code">Enter coach code</button><button class="btn w ob-ghost" style="margin-top:10px" data-act="toastMsg" data-arg="Log in with Apple, Google or your number">Log in</button></div>`}});
const codeOk=c=>{const clean=(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'');return S.coach.onboarded&&clean===S.coach.code.replace(/-/g,'')};
def('g.code',{code:'NG00b',name:'Coach code',note:'The coach appears as soon as the code matches. Paste works if they texted it.',
 init:()=>({code:''}),
 render(a,p,f){const clean=f.code.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);const ok=codeOk(clean);const bad=clean.length===6&&!ok;const pl=S.places.find(p=>!p.online&&!p.off);
 return SB()+`<div class="ob-top"><button class="cbtn" data-back aria-label="Back">${ic('back',20,2.2)}</button></div><div class="ob-stage center">${ok?`<div class="ob-found">${coachAv('xl')}<div class="t1">${esc(S.coach.name)}</div><div class="t3">Golf coach${pl?' · '+esc(pl.short):''}</div></div>`
  :`<div class="codebox">${[0,1,2,3,4,5].map(i=>`<span class="${i===clean.length?'f':''}${i===3?' gap':''}">${clean[i]||''}</span>`).join('')}</div>${bad?`<p class="t2 ob-bad">No coach with that code</p>`:''}`}</div>
 <div class="ob-panel"><h2 class="disp">${ok?'Is this your coach?':'Enter your coach’s code'}</h2>${ok?'':`<div class="ob-inputs"><div class="input"><input data-f="code" data-live value="${esc(f.code)}" placeholder="ABC-123" autocapitalize="characters" autocomplete="off" aria-label="Coach code"></div>${S.coach.onboarded?`<button class="pastechip" data-act="gPaste">${ic('copy',13,2)}Paste</button>`:''}</div>`}
 <button class="btn w" ${ok?'data-go="g.signup"':'disabled'}>${ok?'Yes, continue':'Continue'}</button>${ok?`<button class="t2 ob-alt" data-set="code=">Not them</button>`:''}</div>`},
 mount(a,L){const i=L.el.querySelector('[data-f=code]');if(i){i.focus();i.setSelectionRange(99,99)}}});
ACT.gPaste=(a,_,L)=>{L.f.code=S.coach.code;a.paint(L)};
def('g.landing',{lvl:'full',cls:'obfade',code:'NG01',name:'Invite link',note:'Opened from the coach’s text: their face and their words.',
 render(){const c=S.coach;return `<div class="ob-hero"><video src="assets/sample-demo.mp4" autoplay muted loop playsinline></video><div class="ob-shade"></div></div>${SB(true)}
 <div class="ob-hero-txt"><span class="ob-invav">${coachAv('xl')}</span><h1 class="disp">Train with ${esc(c.first)}</h1></div>
 <div class="ob-cta"><button class="btn w" data-go="g.signup">Accept invite</button></div>`}});
const pairTop=()=>{const g=S.golfer;const goal=goalName((g.goals||[])[0]);return `<div class="gcard"><div class="ob-pair">${coachAv('l')}<span class="ob-link-line"><i></i></span><span class="av l sand ob-you">${esc(initials(g.name)||'You')}</span></div>
 <div class="t1 gname">${esc(g.name)||'<span class="ph">Your name</span>'}</div><div class="gmeta">${g.level?`<span>${esc(levelName(g.level))}</span>`:'<span class="ph">Your game</span>'}${goal?`<span class="goal">${ic('flag',12,2.4)}${esc(goal)}${g.goals.length>1?' +'+(g.goals.length-1):''}</span>`:'<span class="ph">Your goal</span>'}</div><div class="t3">with ${esc(S.coach.first)}</div></div>`};
def('g.signup',{code:'NG01',name:'Create your account',note:'Apple or Google bring your name; phone gets a code that fills itself.',
 render(){return SB()+`<div class="ob-top"><button class="cbtn" data-back aria-label="Back">${ic('back',20,2.2)}</button></div><div class="ob-stage center"><div class="ob-pair">${coachAv('xl')}<span class="ob-plus">+</span><span class="av xl sand ob-you">You</span></div></div><div class="ob-panel"><h2 class="disp">Create your account</h2><div class="ob-inputs">
 <button class="btn w apple" data-act="gAuth" data-arg="apple">${ic('lock',16,2.4)} Continue with Apple</button><button class="btn w ghost" style="margin-top:10px" data-act="gAuth" data-arg="google"><b style="font-family:Arial;color:#4285f4">G</b> Continue with Google</button><button class="btn w line" style="margin-top:10px" data-act="gAuth" data-arg="phone">${ic('phone',16,2)} Continue with phone</button></div>
 <p class="ob-reassure">Free for golfers</p></div>`}});
ACT.gAuth=(a,how)=>{const b=a.top().el.querySelector(`[data-arg="${how}"]`);if(b)b.innerHTML='<span class="spin sm"></span>';setTimeout(()=>{if(how!=='phone'&&!S.golfer.name){S.golfer.name='Savdeep Kadian';S.golfer.first='Savdeep'}a.open('g.ob0')},600)};
def('g.ob0',{code:'NG01c',name:'1 · Name',note:'Prefilled from Apple/Google.',
 render(){const g=S.golfer;return OBSTEP(OBBAR(1,4),pairTop(),'What’s your name?',`<div class="input"><input data-ob="gname" value="${esc(g.name)}" placeholder="Full name" aria-label="Your name" autocomplete="name"></div>`,`<button class="btn w" data-go="g.ob1" ${g.name.trim()?'':'disabled'}>Continue</button>`)},
 mount(a,L){const i=L.el.querySelector('[data-ob=gname]');if(i)i.addEventListener('input',()=>{S.golfer.name=i.value;S.golfer.first=i.value.trim().split(' ')[0];const n=L.el.querySelector('.gname');if(n)n.innerHTML=esc(i.value)||'<span class="ph">Your name</span>';const y=L.el.querySelector('.ob-you');if(y)y.textContent=initials(i.value)||'You';const b=L.el.querySelector('.ob-panel .btn');if(b)b.disabled=!i.value.trim()})}});
const LEVELS=[['new','Just starting'],['30','Handicap 30+'],['20','Handicap 20–29'],['10','Handicap 10–19'],['single','Single figures']];
const GOALS=[['b100','Break 100','flag'],['b90','Break 90','flag'],['b80','Break 80','flag'],['dist','Hit it further','bolt'],['strike','Cleaner contact','target'],['short','Short game','flag'],['putt','Putting','target'],['enjoy','Enjoy it more','heart']];
def('g.ob1',{code:'NG01c',name:'2 · Your game',note:'One tap moves on.',
 render(){const g=S.golfer;return OBSTEP(OBBAR(2,4),pairTop(),'Where’s your game at?',`<div class="ob-chips">${LEVELS.map(([k,t])=>`<button class="${g.level===k?'on':''}" data-act="gLevel" data-arg="${k}">${t}</button>`).join('')}</div>`,'')}});
ACT.gLevel=(a,k)=>{S.golfer.level=k;a.paint(a.top());setTimeout(()=>{if(a.top().id==='g.ob1')a.open('g.ob2')},350)};
def('g.ob2',{code:'NG01c',name:'3 · Your goals',note:'Up to three. The first is the goal on Home; the coach sees them all.',
 render(){const g=S.golfer;g.goals=g.goals||[];return OBSTEP(OBBAR(3,4),pairTop(),'What are you working towards?',`<div class="ob-chips">${GOALS.map(([k,t])=>{const n=g.goals.indexOf(k);return `<button class="${n>=0?'on':''}" data-act="gGoal" data-arg="${k}">${n>=0?`<b class="gn">${n+1}</b>`:''}${t}</button>`}).join('')}</div>`,
 `<button class="btn w" data-go="g.join" ${g.goals.length?'':'disabled'}>Continue</button>`,'Pick up to three. You can change this anytime')}});
ACT.gGoal=(a,k)=>{const g=S.golfer.goals;const i=g.indexOf(k);if(i>=0)g.splice(i,1);else if(g.length<3)g.push(k);a.paint(a.top())};
const goalName=k=>(GOALS.find(x=>x[0]===k)||[,''])[1];
const levelName=k=>(LEVELS.find(x=>x[0]===k)||[,''])[1];
def('g.join',{code:'NG01b',name:'4 · Join your coach',note:'The golfer sees exactly what the coach will see before joining.',
 render(){const c=S.coach;return OBSTEP(OBBAR(4,4),pairTop(),`Join ${esc(c.first)}`,`<div class="ob-sees"><span class="t3">${esc(c.first)} will see</span>${['Your name, game and goals','Your lessons, payments and swings'].map(t=>`<span>${ic('check',16,2.6)}${t}</span>`).join('')}</div>`,
 `<button class="btn w" data-act="joinCoach">Join ${esc(c.first)}</button>`,'You can leave anytime')}});
ACT.joinCoach=a=>{const g=S.golfer;
 commit(()=>{g.joined=true;g.since='Nov 2026';let s=stu('sk');if(!s){s={id:'sk',cls:'sand'};S.students.push(s)}Object.assign(s,{name:g.name,ini:initials(g.name),status:'active',since:'Nov 2026',goals:[...(g.goals||[])],levelK:g.level,level:levelName(g.level)||s.level||'',phone:loc().ph+' '+loc().num});S.unread.coach.sk=S.unread.coach.sk||0;S.chats.sk=S.chats.sk||[];S.justJoined='sk';chatPush('sk',{k:'ev',ic:'check',t:g.first+' joined',s:g.goals&&g.goals.length?'Goal: '+goalName(g.goals[0]):''})},
  {to:'coach',ic:'users',t:g.first+' joined you',s:[goalName((g.goals||[])[0]),levelName(g.level)].filter(Boolean).join(' · '),go:['c.student',{id:'sk'}]});a.open('g.obDone')};
def('g.obDone',{lvl:'full',cls:'obfade',code:'NG01d',name:'You’re in',note:'Both faces join, the goal becomes a card to aim at, and one first step.',
 render(){const c=S.coach,g=S.golfer,goal=goalName((g.goals||[])[0]);const canReview=!!offer('review');const canBook=S.offers.some(o=>o.kind==='live'&&!o.pack);
 return `<div class="ob-dark green"></div>${SB(true)}${confetti()}<div class="ob-live">
 <div class="ob-pair">${coachAv('xl')}<span class="ob-link-line"><i></i>${ic('check',16,3)}</span><span class="av xl sand ob-you">${esc(initials(g.name))}</span></div>
 <h1 class="disp" style="text-align:center">You’re in, ${esc(g.first)}</h1>
 ${goal?`<div class="ob-goalcard"><span>Your goal</span><b class="disp">${esc(goal)}</b></div>`:''}</div>
 <div class="ob-cta">${canReview?`<button class="btn w" data-act="gFirst" data-arg="swing">Send ${esc(c.first)} a swing</button>`:''}${canBook?`<button class="btn w ob-ghost" style="margin-top:10px" data-act="gFirst" data-arg="book">Book a lesson</button>`:''}<button class="t2 ob-alt light" data-act="gFirst" data-arg="home">Go to Home</button></div>`}});
ACT.gFirst=(a,k)=>{a.reset('g.home');if(k==='swing')a.open('g.capture',{mode:'review'});else if(k==='book')a.open('g.book',{});a.tourPending=true;a.after()};

/* goal on Home */
const goalStrip=()=>{const g=S.golfer;const goal=goalName((g.goals||[])[0]);return goal?`<div class="goalstrip">${ic('flag',14,2.4)}<span>Goal: <b>${esc(goal)}</b></span></div>`:''};
/* a tour waits until the person is back on their home screen (e.g. after sending a first swing) */
const _afterT=App.prototype.after;App.prototype.after=function(){_afterT.call(this);if(this.tourPending){const t=this.top(),root=this.role==='coach'?'c.today':'g.home';if(t&&t.id===root&&this.stack.length===1){this.tourPending=false;setTimeout(()=>startTour(this),550)}}};
