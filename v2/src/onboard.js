/* ================= ONBOARDING + FIRST RUN =================
   One question per screen. What you're building sits at the top, every input sits at the bottom.
   Only your name needs typing (and a search if your club isn't suggested). One reassurance line, same place on every step.
   Steps slide sideways like the rest of the app. A reward at the end, then a short tour of where everything lives. */

ACT.share=(a,t)=>{if(S.coach.onb)S.coach.onb.shared=true;a.toast(t==='Copy'?'Link copied':'Opens '+t+' with your message')};

/* ---------- an empty, first-time world ---------- */
let FRESH=false;
const blankWorld=()=>{seed();FRESH=true;
 Object.assign(S.coach,{name:'',first:'',specs:[],spec:[],mode:null,who:[],help:[],quals:[],langs:[],about:{how:'',result:''},kit:[],play:[],pitch:'',payouts:false,direct:[],replyAvg:null,replyN:0,onb:null,onboarded:false,photo:false});
 S.places=[{id:'online',name:'Online call',short:'Online',addr:'Fore! video call',color:'#1b1917',online:true,off:true}];
 S.offers=[];S.students=[];S.lessons=[];S.reviews=[];S.videos=[];S.chats={};S.unread={coach:{},golfer:0};S.updates={coach:[],golfer:[]};
 S.payouts={next:0,date:'Mon 7 Dec',hist:[]};S.swings=[];S.blocks=[];S.reviewsPub=[];
 S.hours={Mon:[],Tue:[],Wed:[],Thu:[],Fri:[],Sat:[],Sun:[]};
 S.golfer={name:'',first:'',joined:false,fav:false,credits:0,reviewCredits:0,goals:[],level:null}};
const initials=n=>(n||'').trim().split(/\s+/).filter(Boolean).map(x=>x[0]).slice(0,2).join('').toUpperCase();

/* ---------- the profile vocabulary (shared with the golfer's level and goals) ---------- */
const ANYONE='Anyone who wants to improve';
const WHO=[ANYONE,'Beginners','Juniors','Women','Seniors','Tournament players','Group lessons','Corporates'];
/* 'Anyone' stands alone: picking it clears the rest, picking another type clears it */
const pickWho=(arr,x)=>{if(x===ANYONE){const had=arr.includes(ANYONE);arr.splice(0,arr.length);if(!had)arr.push(ANYONE);return true}const i=arr.indexOf(ANYONE);if(i>=0)arr.splice(i,1);return capPick(arr,x)};
const whoLine=w=>w.includes(ANYONE)?'For anyone who wants to improve':'For '+w.map(x=>x.toLowerCase()).join(', ');
const HELP=['Lower scores','Ball striking','Driving and distance','Short game','Putting','Course management','Mental game','Golf fitness','Club fitting','Getting started'];
const QUALS={IN:['NGAI certified','PGA of India'],GB:['PGA Member','PGA Advanced Professional','PGA Fellow Professional','PGA Master Professional'],US:['PGA of America Member','PGA Certified Professional','LPGA Professional'],DE:['PGA of Germany','LPGA Professional']};
const QUALS_ANY=['TPI certified','TrackMan certified','US Kids Golf certified','AimPoint'];
const LANGS={IN:['English','Hindi','Punjabi','Bengali','Tamil','Marathi','Gujarati','Telugu','Kannada','Malayalam'],GB:['English','Welsh','Punjabi','Urdu','Polish','Spanish','French'],US:['English','Spanish','Chinese','Korean','French'],DE:['German','English','Turkish','French']};
const KIT=['TrackMan','Launch monitor','Video analysis','3D motion capture','Force plates','Putting analysis'];
const PLAY=['Tour player','College golfer','Club champion','Scratch or better'];
const MODES={inperson:['In person','On the range or the course','pin'],online:['Online','Swing reviews and video calls','video'],both:['Both','Wherever your students are','users']};
const modeTxt=()=>({inperson:'In person',online:'Online',both:'In person · Online'})[S.coach.mode]||'';
const helpLine=()=>(S.coach.help||[]).join(' · ');
/* other screens still read specs/spec: keep them in step */
const syncSpec=()=>{S.coach.specs=[...(S.coach.help||[])];S.coach.spec=[...(S.coach.help||[])]};
const capPick=(arr,x,max=3)=>{const i=arr.indexOf(x);if(i>=0)arr.splice(i,1);else if(arr.length<max)arr.push(x);else return false;return true};

/* ---------- building blocks ---------- */
const OBBAR=(n,total,skip)=>SB()+`<div class="ob-top"><button class="cbtn" data-back aria-label="Back">${ic('back',20,2.2)}</button><div class="ob-prog">${Array.from({length:total},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</div>${skip?`<button class="t2 ob-skip" ${skip}>Skip</button>`:'<span style="width:40px"></span>'}</div>`;
const OBBACK=(right='')=>SB()+`<div class="ob-top"><button class="cbtn" data-back aria-label="Back">${ic('back',20,2.2)}</button><span></span>${right||'<span style="width:40px"></span>'}</div>`;
const OBSTEP=(bar,preview,title,inputs,cta,note='You can change this anytime',lede='')=>bar+`<div class="ob-stage">${preview}</div><div class="ob-panel"><h2 class="disp">${title}</h2>${lede?`<p class="ob-lede">${lede}</p>`:''}<div class="ob-inputs">${inputs}</div>${cta}${note?`<p class="ob-reassure">${note}</p>`:''}</div>`;
const confetti=(n=34)=>`<div class="confetti" aria-hidden="true">${Array.from({length:n},(_,i)=>`<i style="left:${(i*37)%100}%;background:${['#ee7a2f','#2f7a4f','#f4c95d','#fff','#9fd3b3'][i%5]};animation-delay:${(i%9)*0.07}s;animation-duration:${1.6+(i%5)*0.25}s;transform:rotate(${i*29}deg)"></i>`).join('')}</div>`;
const obSteps=()=>['c.obName','c.obMode','c.obWho','c.obHelp'];
const obNext=id=>{const st=obSteps();const i=st.indexOf(id);return i<0||i===st.length-1?'c.obSave':st[i+1]};
const OBN=id=>OBBAR(obSteps().indexOf(id)+1,obSteps().length);

/* the coach's public card, filling in as they answer */
const coachCard=(big)=>{const c=S.coach;const pl=S.places.filter(p=>!p.online&&!p.off);const on=S.places.find(p=>p.online&&!p.off);
 return `<div class="ccard ${big?'big':''}"><div class="ccard-top"><span class="ccard-av">${coachAv(big?'xl':'l')}</span><div class="grow"><div class="t1 ccard-name">${esc(c.name)||'<span class="ph">Your name</span>'}</div><div class="t3">${c.mode?'Golf coach · '+modeTxt():'<span class="ph-t">Golf coach · how you coach</span>'}</div></div></div>
 <div class="ccard-for">${c.who&&c.who.length?whoLine(c.who):'<span class="ph">Who you coach</span>'}</div>
 <div class="ccard-chips">${c.help&&c.help.length?c.help.slice(0,3).map((x,i)=>`<span class="${i?'':'lead'}">${esc(x)}</span>`).join('')+(c.help.length>3?`<span class="more">+${c.help.length-3}</span>`:''):'<span class="ph">What you help with</span>'}</div></div>`};

/* ---------- COACH: before the account ---------- */
def('c.welcome',{lvl:'full',cls:'obfade',code:'NC23',name:'Welcome',note:'A real lesson behind one line. Get started or log in.',
 render(){return `<div class="ob-hero"><video src="assets/sample-demo.mp4" autoplay muted loop playsinline></video><div class="ob-shade"></div></div>${SB(true)}
 <div class="ob-hero-txt"><div class="disp ob-logo">Fore<span>!</span></div><h1 class="disp ob-hero-h"><span>Coach more.</span> <span>Coach better.</span></h1><p class="ob-hero-p"><span>Everything your coaching needs,</span> <span>in one place.</span></p></div>
 <div class="ob-cta"><button class="btn w" data-go="c.hi">Get started</button><button class="btn w ob-ghost" style="margin-top:10px" data-act="toastMsg" data-arg="Log in with Google, Apple or your number">I already have an account</button></div>`}});

/* what coaches pay elsewhere for the same jobs, from each tool's published entry plan (USD a month, Nov 2026) */

/* hi, coach: a short hello on warm paper before anything is asked */
def('c.hi',{lvl:'full',cls:'obfade',code:'NC23h',name:'Hi, coach',note:'A hello before anything is asked: who this is for and why. Lines fade in one at a time on a calm dark screen.',
 render(){return `<div class="ob-dark warm"></div>${SB(true)}<div class="ob-top"><button class="cbtn glass" data-back aria-label="Back">${ic('back',20,2.2)}</button></div><div class="hi-txt">
 <h1 class="disp">Hi, coach.</h1>
 <p style="--d:.5s">Every golfer who got better had someone like you in their corner.</p>
 <p style="--d:1.3s">Fore! is here to look after you, the way you look after them.</p></div>
 <div class="ob-cta"><button class="btn w hi-go" data-go="c.value">Let’s go</button></div>`}});

/* what a coach's toolkit costs today, two apps per job, each app's published monthly price (Nov–Dec 2026), held in rupees so money() shows the coach's currency */
const US=n=>n*84,UK=n=>n*106;
const STACK=[['cal','Coaching platform','Skillest · CoachNow',[US(59),US(49.99)]],['play','Swing analysis and video','V1 Pro · OnForm',[US(59),US(29.99)]],['flag','Strokes gained','Upgame · Clippd',[US(29.99),US(25)]],['target','Practice games and drills','A notebook or diary',[0,0]],['msg','Scheduling and messages','Calendar · WhatsApp',[0,0]]];
const rng=([x,y])=>{const lo=Math.min(x,y),hi=Math.max(x,y);return hi===0?'Free':money(Math.round(lo))+'–'+money(Math.round(hi)).replace(/^[^0-9]*/,'')};
def('c.value',{code:'NC23a',name:'What you get',note:'Before asking for anything: the jobs a coach pays apps for today, two named apps per job with their price range, a monthly total, then Fore! at zero.',
 render(){const lo=STACK.reduce((t,x)=>t+Math.min(...x[3]),0),hi=STACK.reduce((t,x)=>t+Math.max(...x[3]),0);
 return SB()+`<div class="ob-top"><button class="cbtn" data-back aria-label="Back">${ic('back',20,2.2)}</button></div>
 <div class="ob-stage"><div class="vstack"><div class="t3 vhead">Right now, it probably looks like this</div>${STACK.map(([i,t,apps,pr],k)=>`<div class="vrow" style="--d:${.15+k*.25}s"><span class="ico sm">${ic(i,16,2)}</span><span class="grow"><span class="t1">${t}</span><span class="t3">${apps}</span></span><b class="${pr[1]||pr[0]?'vpr':'vfree'}">${rng(pr)}${pr[0]||pr[1]?'<small>/mo</small>':''}</b></div>`).join('')}
 <div class="vtot" style="--d:${.15+STACK.length*.25}s"><span>Every month</span><b>${money(Math.round(lo))}–${money(Math.round(hi)).replace(/^[^0-9]*/,'')}</b></div></div></div>
 <div class="ob-panel"><h2 class="disp">On Fore!, it’s all one app.</h2><p class="ob-lede">Everything connected, from booking to the last swing review. And it’s free.</p>
 <div class="vfore" style="--d:${.55+STACK.length*.25}s"><span class="disp">Fore<i>!</i></span><b class="disp">${money(0)}</b></div><button class="btn w" data-go="c.obName">Build my page</button></div>`}});

def('c.obMode',{code:'NC24',name:'How you coach',note:'One tap moves on. It decides which checklist steps and price rows the coach sees later.',
 render(){const c=S.coach;return OBSTEP(OBN('c.obMode'),coachCard(),'How do you coach?',`<div class="ob-tiles">${Object.entries(MODES).map(([k,[t,d,i]])=>`<button class="ob-tile ${c.mode===k?'on':''}" data-act="obMode" data-arg="${k}"><span class="ob-tile-ic">${ic(i,24,2)}</span><span class="t1">${t}</span><span class="t3">${d}</span></button>`).join('')}</div>`,'')}});
ACT.obMode=(a,k)=>{const c=S.coach;c.mode=k;const on=place('online');if(on&&on.online)on.off=k==='inperson';a.paint(a.top());setTimeout(()=>{if(a.top().id==='c.obMode')a.open(obNext('c.obMode'))},320)};

def('c.obName',{code:'NC23',name:'Name and photo',note:'The coach’s own photo and name, typed. Nothing is copied from the sign-in, so it works the same on iPhone and Android.',
 render(){const c=S.coach;return OBSTEP(OBN('c.obName'),coachCard(),'First, the face your students know.',`<div class="ob-namerow"><button class="ob-photo" data-go="c.obPhoto" aria-label="Add photo">${c.photo===false?ic('cam',22,2):'<img src="assets/coach.jpg" alt="">'}<span>${ic(c.photo===false?'plus':'cam',12,2.4)}</span></button><div class="input grow"><input data-ob="name" value="${esc(c.name)}" placeholder="First and last name" aria-label="Your name" autocomplete="name" autocapitalize="words"></div></div>`,`<button class="btn w" data-act="obGo" data-arg="c.obName" ${c.name.trim()?'':'disabled'}>Continue</button>`)},
 mount(a,L){const i=L.el.querySelector('[data-ob=name]');if(i)i.addEventListener('input',()=>{S.coach.name=i.value;S.coach.first=i.value.trim().split(' ')[0];const n=L.el.querySelector('.ccard-name');if(n)n.innerHTML=esc(i.value)||'<span class="ph">Your name</span>';const av=L.el.querySelector('.ccard-av .av.sand');if(av)av.textContent=initials(i.value)||'?';const b=L.el.querySelector('.ob-panel .btn');if(b)b.disabled=!i.value.trim()})}});
ACT.obGo=(a,id)=>a.open(obNext(id));
def('c.obPhoto',{lvl:'sheet',cls:'short',code:'NC23',name:'Add a photo',note:'Camera or library, cropped to a circle. A clear face gets more replies.',
 render(){const has=S.coach.photo!==false;return SHEET('Profile photo',`<div class="listgap"><button class="opt" data-act="obPhotoSet" data-arg="cam"><span class="ico">${ic('cam',18,2)}</span><span class="grow t1">Take a photo</span></button><button class="opt" data-act="obPhotoSet" data-arg="lib"><span class="ico">${ic('upload',18,2)}</span><span class="grow t1">Choose from library</span></button>${has?`<button class="opt" data-act="obPhotoSet" data-arg="rm"><span class="ico">${ic('x',18,2)}</span><span class="grow t1">Remove photo</span></button>`:''}</div><p class="t3" style="text-align:center;margin:14px 0 0">Your face, in good light</p>`)}});
ACT.obPhotoSet=(a,k)=>{S.coach.photo=k!=='rm';S.perms=S.perms||{};if(k==='cam')S.perms.camera=true;if(k==='lib')S.perms.photos=true;a.back();setTimeout(()=>{a.paint(a.top());if(k!=='rm')a.toast('Photo added')},50)};

def('c.obWho',{code:'NC23',name:'Who you coach',note:'Up to three, or “Anyone who wants to improve” on its own for coaches who take everyone.',
 render(){const c=S.coach;return OBSTEP(OBN('c.obWho'),coachCard(),'Who do you love coaching?',`<div class="ob-chips">${WHO.map(x=>`<button class="${c.who.includes(x)?'on':''}" data-act="obWho" data-arg="${esc(x)}">${esc(x)}</button>`).join('')}</div>`,
 `<button class="btn w" data-act="obGo" data-arg="c.obWho" ${c.who.length?'':'disabled'}>Continue</button>`,'Up to 3. You can change this anytime')}});
ACT.obWho=(a,x)=>{if(!pickWho(S.coach.who,x))a.toast('Up to 3. Tap one to swap it out');a.paint(a.top())};

def('c.obHelp',{code:'NC23',name:'What you help with',note:'Up to five, in order; the top three lead the profile. Each maps to a golfer goal.',
 render(){const c=S.coach;return OBSTEP(OBN('c.obHelp'),coachCard(),'What do you help them with?',`<div class="ob-chips">${HELP.map(x=>{const n=c.help.indexOf(x);return `<button class="${n>=0?'on':''}" data-act="obHelp" data-arg="${esc(x)}">${n>=0?`<b class="gn">${n+1}</b>`:''}${esc(x)}</button>`}).join('')}</div>`,
 `<button class="btn w" data-act="obGo" data-arg="c.obHelp" ${c.help.length?'':'disabled'}>Continue</button>`,'Up to 5, best first. Your top 3 lead your page')}});
ACT.obHelp=(a,x)=>{if(!capPick(S.coach.help,x,5))a.toast('Up to 5. Tap one to swap it out');syncSpec();a.paint(a.top())};


/* ---------- the account: saving what they built ---------- */
def('c.obSave',{code:'NC23',name:'Save your page',note:'The account comes after the page exists, so it reads as saving their work. Sign-in copies nothing into the profile.',
 render(){return OBBACK()+`<div class="ob-stage save">${proCard()}</div><div class="ob-panel"><h2 class="disp">Ready when you are.</h2><p class="ob-lede">Save your page and we’ll set up the rest.</p><div class="ob-inputs">
 <button class="btn w ghost" data-act="obAuth" data-arg="google"><b style="font-family:Arial;color:#4285f4">G</b> Continue with Google</button><button class="btn w apple" style="margin-top:10px" data-act="obAuth" data-arg="apple">${ic('lock',16,2.4)} Continue with Apple</button><button class="btn w line" style="margin-top:10px" data-act="obAuth" data-arg="phone">${ic('phone',16,2)} Continue with phone</button></div>
 <p class="ob-reassure">Free. No card needed. For coaches 18 and over.</p></div>`}});
ACT.obAuth=(a,how)=>{const b=a.top().el.querySelector(`[data-arg="${how}"]`);if(b)b.innerHTML='<span class="spin sm"></span>';
 setTimeout(()=>{commit(()=>{syncSpec();Object.assign(S.coach,{onboarded:true,founding:true,onb:{live:true,invited:0,tips:{},at:Date.now()}})});a.open('c.obThanks')},700)};

/* thank you: a note from us, read while the page is being made; the button wakes up when setup is done */
const SETUP=['Showing golfers who you are','Putting your strengths first','Making room for every student','Let’s make this your best year yet'];
def('c.obThanks',{lvl:'full',cls:'obfade',code:'NC23c',name:'Thank you',note:'A thank-you from the team on the same dark screen as Hi, coach, shown while the page is set up. Steps tick off underneath; the button lights up once done.',
 init:()=>({n:0}),
 render(a,p,f){const done=f.n>=SETUP.length;return `<div class="ob-dark warm"></div>${SB(true)}<div class="hi-txt ty-txt">
 <h1 class="disp">Thank you for trusting us.</h1>
 <p>Your coaching and your students mean the world to you. We’ll treat them that way.</p>
 <p>Fore! is just getting started, and we’ll grow it with you. Tell us what works and what you need next. We’re listening.</p></div>
 <div class="ob-cta"><div class="ty-steps dark">${SETUP.map((t,i)=>`<div class="${i<f.n?'ok':i===f.n?'now':''}"><span class="ty-tick">${i<f.n?ic('check',11,3.2):i===f.n?'<span class="spin xs"></span>':''}</span>${t}</div>`).join('')}</div>
 <button class="btn w" ${done?'':'disabled'} data-act="tyGo">${done?'See my page':'Setting things up…'}</button></div>`},
 mount(a,L){if(L.f.n>=SETUP.length||L.tm)return;const step=()=>{if(a.top()!==L)return;L.f.n++;a.softPaint(L);if(L.f.n<SETUP.length)L.tm=setTimeout(step,1300)};L.tm=setTimeout(step,1300)}});
ACT.tyGo=a=>a.replace('c.obLive');

const proCard=()=>{const c=S.coach;const h=(c.help||[]).slice(0,3);return `<div class="pcard v3"><div class="pcard-photo">${c.founding?`<span class="pcard-stamp">${ic('star',12,2.6)}Founding coach</span>`:''}<span class="pcard-av">${c.photo===false?`<span class="pcard-ini disp">${esc(initials(c.name))}</span>`:'<img src="assets/coach.jpg" alt="">'}</span></div>
 <div class="pcard-body"><div class="pcard-name disp">${esc(c.name)}</div><div class="pcard-role">Golf coach${c.mode?' · '+modeTxt():''}</div>
 ${h.length?`<div class="pcard-help">${h.map((x,i)=>`<span class="${i?'':'lead'}">${esc(x)}</span>`).join('')}</div>`:''}
 ${c.who&&c.who.length?`<div class="pcard-for">${whoLine(c.who)}</div>`:''}</div></div>`};
def('c.obLive',{lvl:'full',cls:'obfade',code:'NC23',name:'This is you',note:'The reward: the coach sees their own page as a finished, premium card, with one personal line about what it does for them. Then on to students.',
 render(){const c=S.coach;return `<div class="ob-dark green"></div><div class="ob-lines" aria-hidden="true"></div>${SB(true)}${confetti(40)}
 <div class="ob-live v2"><h1 class="disp">Meet Coach ${esc(c.first)}.</h1><p>This is how your students will see you. They get more from every lesson, and you get your time back.</p>
 <div class="ob-flip">${proCard()}</div></div>
 <div class="ob-cta"><button class="btn w" data-go="c.obInvite">Bring in your students</button><div class="ob-cta-row"><button data-act="share" data-arg="Copy">${ic('link',16,2)}Copy link</button><button data-act="obInviteDone">${ic('home',16,2)}Open my app</button></div></div>`}});


/* ---------- inviting: the main event ---------- */
const inviteMsg=()=>`Hi! I’ve moved my lessons to Fore!. You can book, send me your swings and see my notes there. Join me: ${S.coach.link}`;
def('c.obInvite',{lvl:'full',cls:'obfade',light:true,code:'NC09',name:'Bring your students with you',note:'The students a coach already has are the fastest first win. The top shows exactly what they’ll receive; contacts first, then message apps, link or QR.',
 render(){const c=S.coach,o=c.onb||{};const done=o.invited||o.shared;
 return SB()+`<div class="ob-top"><span></span><span></span><button class="t2 ob-skip" data-act="obInviteDone">${done?'Done':'Later'}</button></div>
 <div class="ob-stage inv"><div class="inv-msg"><div class="inv-bubble">${esc(inviteMsg().split(' Join me:')[0])}</div>
 <div class="inv-link"><div class="inv-link-top"><span class="pcard-av sm">${c.photo===false?`<span class="pcard-ini sm disp">${esc(initials(c.name))}</span>`:'<img src="assets/coach.jpg" alt="">'}</span></div><div class="inv-link-b"><b>Train with ${esc(c.first)} on Fore!</b><span>${c.link}</span></div></div>
 <div class="inv-meta">${o.invited?`<span class="ob-sent">${ic('check',13,3)}${o.invited} invite${o.invited>1?'s':''} sent</span>`:'<span class="t3">What your students get</span>'}</div></div></div>
 <div class="ob-panel"><h2 class="disp">Bring your students along.</h2><p class="ob-lede">Send them your page. Their lessons, swings and your notes will all be in one place.</p><div class="ob-inputs"><button class="btn w" data-go="c.obContactsAsk">${ic('users',17,2.2)} Pick from contacts</button>
 <div class="ob-share four">${[['WhatsApp','whats','obShare'],['Instagram','share','obShare'],['Copy','link','obShare'],['QR code','qr','']].map(([t,i,act])=>`<button ${act?`data-act="${act}" data-arg="${t}"`:'data-go="c.obCode"'}><span>${ic(i,18,2)}</span>${t==='Copy'?'Copy link':t}</button>`).join('')}</div></div></div>`}});
ACT.obShare=(a,t)=>{ACT.share(a,t);a.paint(a.top())};
def('c.obContactsAsk',{lvl:'sheet',cls:'short',code:'NC09',name:'Contacts primer',note:'A one-line promise before the system prompt, so the one-shot permission isn’t wasted.',
 render(){return SHEET('',`<div style="text-align:center;padding:4px 8px 0"><span class="ico o lg" style="margin:0 auto 12px">${ic('users',26,2)}</span><h2 class="disp" style="font-size:26px;margin:0 0 6px">Find your students</h2><p class="t2" style="margin:0">Only the people you pick get an invite. Your contacts never leave your phone.</p></div>`,`<button class="btn w" data-act="obContactsOk">Continue</button><button class="t2 ob-alt" data-close>Not now</button>`)}});
ACT.obContactsOk=a=>{a.back();setTimeout(()=>a.open('c.obContacts'),260)};
const CONTACTS=[['Savdeep Kadian','SK','sk'],['Ishaan Tandon','IT','it2'],['Meera Pillai','MP','mp2'],['Rhea Mehta','RM','rm2'],['Arjun Bose','AB','ab2'],['Kabir Anand','KA','ka2']];
def('c.obContacts',{code:'NC09',name:'Pick your students',note:'Search and tick. The button says exactly how many invites go out.',
 init:()=>({pick:[],q:''}),
 render(a,p,f){const list=CONTACTS.filter(([n])=>!f.q||n.toLowerCase().includes(f.q.toLowerCase()));
 return SB()+H1('Pick your students')+SCROLL(`<div class="pad"><div class="input">${ic('search',18,2)}<input data-f="q" data-live value="${esc(f.q)}" placeholder="Search contacts" aria-label="Search contacts"></div>
 <div class="card tight" style="margin-top:12px">${list.map(([n,i])=>`<button class="row" data-act="obPick" data-arg="${n}"><span class="av sand">${i}</span><span class="grow t1" style="text-align:left">${n}</span><span class="radio sq ${f.pick.includes(n)?'on':''}">${f.pick.includes(n)?ic('check',13,3):''}</span></button>`).join('')}</div></div>`,102,'pb-bar')+
 `<div class="abar"><button class="btn w" data-act="obInvite" ${f.pick.length?'':'disabled'}>${f.pick.length?`Invite ${f.pick.length}`:'Pick your students'}</button></div>`},
 mount(a,L){const i=L.el.querySelector('[data-f=q]');if(i&&L.f.q){i.focus();i.setSelectionRange(99,99)}}});
ACT.obPick=(a,n,L)=>{const p=L.f.pick;const i=p.indexOf(n);i<0?p.push(n):p.splice(i,1);a.paint(L)};
ACT.obInvite=(a,_,L)=>{const picked=CONTACTS.filter(c=>L.f.pick.includes(c[0]));const o=S.coach.onb;o.invited=(o.invited||0)+picked.length;
 const sk=picked.some(x=>x[2]==='sk')&&!S.golfer.joined;
 commit(()=>picked.forEach(([n,i,id])=>{if(!stu(id))S.students.push({id,name:n,ini:i,cls:'sand',status:'invited',level:'',since:'',phone:''});S.unread.coach[id]=S.unread.coach[id]||0;S.chats[id]=S.chats[id]||[];chatPush(id,{k:'ev',ic:'msg',t:'Invite sent',s:'By text · '+S.coach.link})}),
  sk?{to:'golfer',ic:'msg',t:'Text from '+S.coach.first,s:`${S.coach.first}: ${inviteMsg()}`,go:['g.landing',{}]}:null);
 a.back();a.toast(picked.length+' invite'+(picked.length>1?'s':'')+' sent');setTimeout(()=>{a.paint(a.top());if(!o.askedNotify)a.open('c.obNotify')},350)};
def('c.obNotify',{lvl:'sheet',cls:'short',code:'NC09',name:'Notify when they join',note:'The notification ask lands right after inviting, when the reason is obvious.',
 render(){return SHEET('',`<div style="text-align:center;padding:4px 8px 0"><span class="ico o lg" style="margin:0 auto 12px">${ic('bell',26,2)}</span><h2 class="disp" style="font-size:26px;margin:0 0 6px">We’ll tell you when they join.</h2><p class="t2" style="margin:0">And when they book or pay.</p></div>`,`<button class="btn w" data-act="obNotify" data-arg="1">Notify me</button><button class="t2 ob-alt" data-act="obNotify" data-arg="0">Not now</button>`)}});
ACT.obNotify=(a,v)=>{const o=S.coach.onb;o.askedNotify=true;o.notify=v==='1';a.back();if(v==='1')setTimeout(()=>a.toast('Notifications on'),300)};
def('c.obCode',{lvl:'sheet',cls:'short',code:'NC09',name:'Your code',note:'For students standing in front of the coach: scan or type.',
 render(){const c=S.coach;return SHEET('Your code',`<div style="text-align:center"><div class="qr" aria-hidden="true">${Array.from({length:121},(_,i)=>`<i class="${(i*7+(i%11)*3+(i>>3))%3?'o':''}"></i>`).join('')}</div><div class="disp" style="font-size:34px;margin:14px 0 4px;letter-spacing:.04em">${c.code}</div><p class="t2" style="margin:0">Scan with a phone camera, or enter the code in Fore!</p></div>`)}});
ACT.obInviteDone=a=>{const o=S.coach.onb||(S.coach.onb={live:true});a.reset('c.today')};

/* ---------- after the account: Today does the rest ---------- */
const readySteps=()=>{const c=S.coach,o=c.onb||{};const on=c.mode!=='inperson',live=c.mode!=='online';
 return [['prices','Set your prices','2 min',S.offers.some(x=>x.id!=='__pv'),'c.setPrices'],
  ['more','Add a pack or monthly plan','2 min',S.offers.some(x=>x.pack||x.kind==='plan'||x.id==='trial'),'c.moreOffers'],
  ['paid','Choose how you get paid','2 min',!!(c.payouts||(c.direct&&c.direct.length)),'c.getPaid'],
  ...(live?[['where','Add where you coach','1 min',S.places.some(p=>!p.online),'c.places'],['hours','Add your hours','1 min',Object.values(S.hours||{}).some(d=>d&&d.length),'c.availability']]:[]),
  ['profile','Complete your profile','3 min',!!((c.quals&&c.quals.length)||(c.about&&c.about.how)),'c.editProfile'],
  ['share','Share your link','1 min',!!o.shared,'c.invite']]};
const obChecklist=()=>{const c=S.coach,o=c.onb;if(!o)return '';
 const inv=S.students.filter(s=>s.status==='invited'),joined=S.students.filter(s=>s.status!=='invited');
 const hero=!joined.length?(inv.length?`<div class="card ob-wait"><div class="ob-wait-row"><div class="ob-wait-avs">${inv.slice(0,4).map(s=>`<span class="av s sand">${esc(s.ini)}</span>`).join('')}</div><div class="grow"><div class="t1">${inv.length} invite${inv.length>1?'s':''} out</div><div class="t3">We’ll tell you the moment they join.</div></div></div><div class="ob-wait-acts"><button class="btn sm line" data-act="obRemind">Send a reminder</button><button class="btn sm line" data-go="c.obInvite">Invite more</button></div></div>`
  :`<button class="card ob-wait" data-go="c.obInvite"><div class="ob-wait-row"><span class="ico o">${ic('users',20,2)}</span><span class="grow ob-wait-txt"><span class="t1">Invite your students</span><span class="t3">Your first win on Fore!</span></span>${CHEV}</div></button>`):'';
 const hello='';
 /* a tour card for the first day; after that it lives in the profile as 'Show me around' */
 const tour=!o.toured&&Date.now()-(o.at||0)<864e5?`<div class="card ob-tour"><span class="ico o">${ic('help',20,2)}</span><span class="grow"><span class="t1">Take a quick tour</span><span class="t3">See where everything lives</span></span><button class="btn sm" data-act="tourStart">Show me</button></div>`:'';
 if(o.hide)return hello+hero+tour;const st=readySteps(),done=st.filter(x=>x[3]).length;if(done===st.length)return hello+hero+tour;const next=st.find(x=>!x[3]);
 return hello+hero+`<div class="card ob-check"><div style="display:flex;align-items:center;gap:10px"><div class="grow t1">A few things before your first booking</div></div><div class="ob-bar"><i style="width:${done/st.length*100}%"></i></div><span class="t3">${done}/${st.length}</span>
 <div class="ob-steps">${st.map(([k,t,m,ok,go])=>k===next[0]?`<div class="ob-next"><div style="display:flex;align-items:center;gap:10px"><span class="tick"></span><span class="grow t1">${t}</span><span class="t3">${m}</span></div><button class="btn w sm" data-go="${go}">Continue</button></div>`:`<button class="${ok?'ok':''}" ${ok?'':`data-go="${go}"`}><span class="tick">${ok?ic('check',12,3):''}</span><span class="grow">${t}</span><span class="t3">${ok?'':m}</span></button>`).join('')}</div></div>`+tour};
ACT.obHide=a=>{S.coach.onb.hide=true;a.refresh()};
ACT.obRemind=a=>a.toast('Reminder sent to everyone who hasn’t joined');

/* set your prices: templates and steppers, after the account exists */
const OFFER_TPL={single:{id:'single',kind:'live',name:'Lesson',dur:60,price:4200,pay:'after',best:'',inc:['One-to-one','Swing filmed and analysed','Lesson notes in the app']},
 review:{id:'review',kind:'online',name:'Swing review',price:1700,turn:48,best:'',inc:['Voice-over on your swing, with lines drawn','Demo clip of the fix or drill','Written summary']}};
def('c.setPrices',{code:'NC22',name:'Set your prices',note:'Templates with − / + instead of a blank form. The earnings line is plain arithmetic on their own price.',
 init:()=>{const m=S.coach.mode;const L=offer('single')||OFFER_TPL.single,R=offer('review')||OFFER_TPL.review;return {live:m!=='online',onl:m!=='inperson',lp:L.price,ld:L.dur||60,rp:R.price,rt:R.turn||48}},
 render(a,p,f){const R=reg();const row=(k,t,chips)=>`<div class="ob-offer col"><div style="display:flex;align-items:center;gap:10px"><span class="t1 grow">${t}</span><div class="stepper"><button data-act="spStep" data-arg="${k}|-1" aria-label="Lower">−</button><b>${money(f[k])}</b><button data-act="spStep" data-arg="${k}|1" aria-label="Higher">+</button></div></div>${chips}</div>`;
 const ch=(key,vals,suf)=>`<div class="ob-chips xs">${vals.map(v=>`<button class="${f[key]===v?'on':''}" data-act="spSet" data-arg="${key}|${v}">${v}${suf}</button>`).join('')}</div>`;
 const earn=f.live?`<div class="ob-earn">${ic('cash',16,2.2)}<span>10 lessons a month = <b>${money(f.lp*10)}</b></span></div>`:`<div class="ob-earn">${ic('cash',16,2.2)}<span>20 reviews a month = <b>${money(f.rp*20)}</b></span></div>`;
 return OBBACK()+`<div class="ob-stage"><div class="ccard"><div class="t3" style="margin-bottom:8px">What golfers will see</div>${f.live?`<div class="sp-row"><span class="ico sm">${ic('pin',15,2)}</span><span class="grow"><span class="t1">Lesson</span><span class="t3">${f.ld} min</span></span><b>${money(f.lp)}</b></div>`:''}${f.onl?`<div class="sp-row"><span class="ico sm">${ic('video',15,2)}</span><span class="grow"><span class="t1">Swing review</span><span class="t3">Reply within ${f.rt} h</span></span><b>${money(f.rp)}</b></div>`:''}${earn}</div></div>
 <div class="ob-panel"><h2 class="disp">Set your prices</h2><div class="ob-inputs">${f.live?row('lp','Lesson',ch('ld',[30,45,60,90],' min')):''}${f.onl?row('rp','Swing review',ch('rt',[24,48,72],' h')):''}</div><button class="btn w" data-act="spSave">Save prices</button><p class="ob-reassure">Packs and monthly plans live in Offers</p></div>`}});
ACT.spStep=(a,arg,L)=>{const [k,d]=arg.split('|');const R=reg();const unit=R.cur==='INR'?(k==='rp'?100:250):(k==='rp'?1:5);const disp=Math.max(unit,amtOf(L.f[k])+ +d*unit);L.f[k]=Math.round(disp/R.rate);a.paint(L)};
ACT.spSet=(a,arg,L)=>{const [k,v]=arg.split('|');L.f[k]=+v;a.paint(L)};
ACT.spSave=(a,_,L)=>{const f=L.f;commit(()=>{if(f.live){let o=offer('single');if(!o){o=JSON.parse(JSON.stringify(OFFER_TPL.single));S.offers.push(o)}o.price=f.lp;o.dur=f.ld;o.inc[0]=`One-to-one, ${f.ld} min`}
  if(f.onl){let o=offer('review');if(!o){o=JSON.parse(JSON.stringify(OFFER_TPL.review));S.offers.push(o)}o.price=f.rp;o.turn=f.rt}},
  S.students.some(s=>s.status!=='invited')?{to:'golfer',ic:'cal',t:S.coach.first+' added lessons',s:'You can book now',go:['g.coach',{}]}:null);
 a.back();a.toast('Saved. Golfers can book you now');setTimeout(()=>a.open('c.moreOffers'),650)};


/* right after prices: one-tap packs, plans and intro lessons built from the coach's own price */
const moreTpl=()=>{const L=offer('single'),R=offer('review'),c=S.coach;const lp=L?L.price:null,rp=R?R.price:null,d=L?L.dur:60;const out=[];
 if(lp){out.push({key:'pack5',ic:'cal',t:'5-lesson pack',s:`${money(Math.round(lp*4.5))} · saves ${money(Math.round(lp*.5))}`,why:'Students commit to a season',o:{id:'pack5',kind:'live',pack:5,name:'5-lesson pack',dur:d,price:Math.round(lp*4.5),pay:'now',valid:'3 months',best:'Steady progress over a season',inc:[`5 one-to-one lessons, ${d} min`,'Book any free time','Lesson notes after each one',`Save ${money(Math.round(lp*.5))}`]}});
  out.push({key:'plan1',ic:'refresh',t:'Monthly plan',s:`${money(Math.round(lp*1.8+(rp||0)))} a month · 2 lessons${rp?' + 2 reviews':''}`,why:'Predictable income every month',o:{id:'plan1',kind:'plan',name:'Monthly',price:Math.round(lp*1.8+(rp||0)),lessons:2,reviews:rp?2:0,min:1,carry:false,best:'Keeping your game moving',inc:[`2 lessons a month, ${d} min`,...(rp?['2 swing reviews a month']:[]),`Message ${c.first} any time`,'Lesson notes after every lesson']}});
  out.push({key:'trial',ic:'flag',t:'First lesson',s:`${money(Math.round(lp*.6))} · 45 min`,why:'An easy yes for new students',o:{id:'trial',kind:'live',name:'First lesson',dur:45,price:Math.round(lp*.6),pay:'after',best:'New students',inc:['Full swing assessment','Your one priority to work on','A plan for your next 4 weeks']}})}
 if(rp)out.push({key:'rev4',ic:'video',t:'4 swing reviews',s:`${money(Math.round(rp*3.5))} · saves ${money(Math.round(rp*.5))}`,why:'Keeps students sending swings',o:{id:'rev4',kind:'online',pack:4,name:'4 reviews',price:Math.round(rp*3.5),turn:R.turn||48,best:'Working on one change over a month',inc:['4 swing reviews','Credits never expire','Same reply as a single review']}});
 return out};
def('c.moreOffers',{lvl:'sheet',code:'NC22b',name:'More ways to work with you',note:'Straight after prices, the next offers are one tap each, priced from the coach’s own lesson price. Anything else in Offers.',
 render(){const T=moreTpl();return SHEET('',`<h2 class="disp" style="font-size:26px;margin:0 4px 4px">More ways to work with you.</h2><p class="t2" style="margin:0 4px 14px">Packs and plans keep students coming back.</p><div class="listgap">${T.map(x=>{const has=!!offer(x.key);return `<div class="opt mo"><span class="ico ${has?'g':'o'}">${ic(has?'check':x.ic,18,2.2)}</span><span class="grow"><span class="t1" style="display:block">${x.t}</span><span class="t3" style="display:block">${x.s}</span><span class="t3 mo-why">${x.why}</span></span>${has?'<span class="t3" style="font-weight:700;color:var(--green)">Added</span>':`<button class="btn sm" data-act="moAdd" data-arg="${x.key}">Add</button>`}</div>`}).join('')}</div>
 <button class="t2 ob-alt" data-act="moOwn">Make your own</button>`,`<button class="btn w" data-close>Done</button>`)}});
ACT.moAdd=(a,k)=>{const x=moreTpl().find(t=>t.key===k);if(!x||offer(k))return;commit(()=>S.offers.push(x.o));a.paint(a.top());a.toast(x.t+' added')};
ACT.moOwn=a=>{a.back();setTimeout(()=>a.open('c.offers'),300)};

/* the real reward: the first student joins */
def('c.firstJoin',{lvl:'full',cls:'obfade',code:'NC25',name:'First student joins',note:'The moment Fore! starts working for the coach. One next step: prices if there are none, otherwise a lesson.',
 render(a,p){const s=stu(p.id||'sk')||{name:'Your student',ini:'?',goals:[]};const g=s.goals||[];const hasLive=S.offers.some(o=>o.kind==='live'&&!o.pack);const hasAny=S.offers.some(o=>o.id!=='__pv');
 return `<div class="ob-dark green"></div>${SB(true)}${confetti()}<button class="cbtn glass" data-close style="position:absolute;top:58px;right:16px;z-index:5" aria-label="Close">${ic('x',18,2.2)}</button><div class="ob-live">
 <div class="ob-pair">${coachAv('xl')}<span class="ob-link-line"><i></i>${ic('check',16,3)}</span><span class="av xl sand ob-you">${esc(s.ini)}</span></div>
 <h1 class="disp" style="text-align:center">${esc((s.name||'').split(' ')[0])}’s here.</h1><p class="fj-line">Your first student on Fore!. This is where it starts.</p>
 <div class="ob-joinmeta">${s.level?`<span>${esc(s.level)}</span>`:''}${g[0]?`<span class="goal">${ic('flag',12,2.4)}${esc(goalName(g[0]))}</span>`:''}</div></div>
 <div class="ob-cta">${!hasAny?`<button class="btn w" data-act="fjGo" data-arg="prices">Set your prices so ${esc((s.name||'').split(' ')[0])} can book</button>`:hasLive?`<button class="btn w" data-act="fjGo" data-arg="lesson">Book ${esc((s.name||'').split(' ')[0])}’s next lesson</button>`:''}<button class="btn w ob-ghost" style="margin-top:10px" data-act="fjGo" data-arg="chat">Say hi</button></div>`}});
SCREENS['c.firstJoin'].mount=()=>{if(S.coach.onb)S.coach.onb.pendingJoin=null};
ACT.fjGo=(a,k,L)=>{const id=L.p.id||'sk';a.reset('c.today');setTimeout(()=>{if(k==='prices')a.open('c.setPrices');else if(k==='lesson')a.open('c.addLesson',{sid:id});else a.open('chat',{sid:id})},80)};

/* one-line tips the first time each tab opens, instead of a long tour */
const TIPS={coach:{'c.today':'Your day, and anything that needs you','c.schedule':'Your diary and the hours golfers can book','c.students':'Everyone you coach, and how they’re doing','c.inbox':'Chats and swing reviews','c.money':'What you’ve earned and who owes you'},
 golfer:{'g.home':'Your next lesson and your goal','g.lessons':'Book and manage lessons','g.swings':'Film a swing and send it for review','g.inbox':'Chat with your coach'}};
function showTip(a,id){const t=TIPS[a.role]&&TIPS[a.role][id];const L=a.top();const sc=L.el;if(!t||a.el.querySelector('.tour')||sc.querySelector('.tabtip'))return;const tab=sc.querySelector('.tabbar .tab.on');if(!tab)return;
 const s=sc.getBoundingClientRect(),r=tab.getBoundingClientRect(),k=s.width/sc.offsetWidth||1;const cx=(r.left-s.left+r.width/2)/k,H=sc.offsetHeight,y=(r.top-s.top)/k;
 const hx=(r.left-s.left)/k,hw=r.width/k,hh=r.height/k;const el=document.createElement('div');el.className='tabtip';el.innerHTML=`<div class="tabtip-hole" style="left:${hx-4}px;top:${y-4}px;width:${hw+8}px;height:${hh+8}px"></div><div class="tabtip-b" style="bottom:${H-y+10}px;--x:${Math.max(40,Math.min(sc.offsetWidth-40,cx))}px"><span>${t}</span><button class="t2" aria-label="Got it">Got it</button></div>`;
 el.addEventListener('click',e=>{e.stopPropagation();el.classList.remove('show');document.body.classList.remove('tipping');setTimeout(()=>el.remove(),250)});sc.appendChild(el);document.body.classList.add('tipping');requestAnimationFrame(()=>el.classList.add('show'))}
const _afterTip=App.prototype.after;App.prototype.after=function(){_afterTip.call(this);const t=this.top();if(!t)return;if(!document.querySelector('.layer:last-child .tabtip.show'))document.body.classList.remove('tipping');
 if(this.role==='coach'){const o=S.coach.onb;if(!o)return;
  if(o.pendingJoin&&SCREENS[t.id]&&SCREENS[t.id].lvl==='tab'&&(typeof ACTIVE==='undefined'||ACTIVE===this.role)){setTimeout(()=>{const id=o.pendingJoin;if(!id||this.top().id==='c.firstJoin')return;o.pendingJoin=null;this.open('c.firstJoin',{id})},450);return}
  o.tips=o.tips||{};if(SCREENS[t.id]&&SCREENS[t.id].lvl==='tab'&&!o.tips[t.id]&&TIPS.coach[t.id]&&this.stack.length===1){o.tips[t.id]=1;setTimeout(()=>{if(this.top()===t)showTip(this,t.id)},700)}}};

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
ACT.tourStart=a=>{if(S.coach.onb)S.coach.onb.toured=true;ACT.tourAgain(a)};
ACT.tourAgain=a=>{a.reset(a.role==='coach'?'c.today':'g.home');setTimeout(()=>startTour(a),450)};

/* ---------- GOLFER ----------
   Same voice as the coach side: one warm conversation, their name once at the end.
   Build first (name, game, goals), then join + account in one step, a thank-you while we connect them, then their goal. */
def('g.start',{lvl:'full',cls:'obfade',code:'NG00',name:'Welcome',note:'Golfers without the coach’s link start here and use the coach’s code.',
 render(){return `<div class="ob-hero"><video src="assets/sample-swing.mp4" autoplay muted loop playsinline></video><div class="ob-shade"></div></div>${SB(true)}
 <div class="ob-hero-txt"><div class="disp ob-logo">Fore<span>!</span></div><h1 class="disp ob-hero-h"><span>Play better.</span> <span>Enjoy it more.</span></h1><p class="ob-hero-p"><span>You and your coach,</span> <span>on the same page.</span></p></div>
 <div class="ob-cta"><button class="btn w" data-go="g.hi">I have a coach code</button><button class="btn w ob-ghost" style="margin-top:10px" data-act="toastMsg" data-arg="Log in with Google, Apple or your number">I already have an account</button></div>`}});
def('g.landing',{lvl:'full',cls:'obfade',code:'NG01',name:'Invite link',note:'Opened from the coach’s text: their face, and an invitation in their name.',
 render(){const c=S.coach;return `<div class="ob-hero"><video src="assets/sample-demo.mp4" autoplay muted loop playsinline></video><div class="ob-shade"></div></div>${SB(true)}
 <div class="ob-hero-txt"><span class="ob-invav">${coachAv('xl')}</span><h1 class="disp ob-hero-h"><span>${esc(c.first)}’s invited you.</span></h1><p class="ob-hero-p"><span>Your lessons, swings and notes,</span> <span>all in one place.</span></p></div>
 <div class="ob-cta"><button class="btn w" data-go="g.hi" data-p='{"via":"link"}'>Accept invite</button></div>`}});
def('g.hi',{lvl:'full',cls:'obfade',code:'NG00h',name:'Hi',note:'A hello before anything is asked, on the same dark screen as the coach’s.',
 render(a,p){return `<div class="ob-dark warm"></div>${SB(true)}<div class="ob-top"><button class="cbtn glass" data-back aria-label="Back">${ic('back',20,2.2)}</button></div><div class="hi-txt">
 <h1 class="disp">Every golfer is a work in progress.</h1>
 <p style="--d:.5s">The good part? You’re not doing it alone.</p>
 <p style="--d:1.3s">Fore! keeps you and your coach on the same page, one lesson at a time.</p></div>
 <div class="ob-cta"><button class="btn w hi-go" data-go="${p.via==='link'?'g.ob0':'g.code'}">Let’s go</button></div>`}});
const codeOk=c=>{const clean=(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'');return S.coach.onboarded&&clean===S.coach.code.replace(/-/g,'')};
def('g.code',{code:'NG00b',name:'Coach code',note:'The coach appears as soon as the code matches. Paste works if they texted it.',
 init:()=>({code:''}),
 render(a,p,f){const clean=f.code.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);const ok=codeOk(clean);const bad=clean.length===6&&!ok;
 return SB()+`<div class="ob-top"><button class="cbtn" data-back aria-label="Back">${ic('back',20,2.2)}</button></div><div class="ob-stage center">${ok?`<div class="ob-found">${coachAv('xl')}<div class="t1">${esc(S.coach.name)}</div><div class="t3">Golf coach${S.coach.mode?' · '+modeTxt():''}</div></div>`
  :`<div class="codebox">${[0,1,2,3,4,5].map(i=>`<span class="${i===clean.length?'f':''}${i===3?' gap':''}">${clean[i]||''}</span>`).join('')}</div>${bad?`<p class="t2 ob-bad">No coach with that code</p>`:''}`}</div>
 <div class="ob-panel"><h2 class="disp">${ok?'Is this your coach?':'What’s your coach’s code?'}</h2>${ok?'':`<p class="ob-lede">It’s on the message they sent you.</p><div class="ob-inputs"><div class="input"><input data-f="code" data-live value="${esc(f.code)}" placeholder="ABC-123" autocapitalize="characters" autocomplete="off" aria-label="Coach code"></div>${S.coach.onboarded?`<button class="pastechip" data-act="gPaste">${ic('copy',13,2)}Paste</button>`:`<p class="t3" style="margin:10px 4px 0">Demo: sign up as the coach first, then use the code they get.</p>`}</div>`}
 <button class="btn w" ${ok?'data-go="g.ob0"':'disabled'}>${ok?'Yes, that’s my coach':'Continue'}</button>${ok?`<button class="t2 ob-alt" data-set="code=">Not them</button>`:''}</div>`},
 mount(a,L){const i=L.el.querySelector('[data-f=code]');if(i){i.focus();i.setSelectionRange(99,99)}}});
ACT.gPaste=(a,_,L)=>{L.f.code=S.coach.code;a.paint(L)};

const LEVELS=[['new','Just starting'],['30','Handicap 30+'],['20','Handicap 20–29'],['10','Handicap 10–19'],['single','Single figures'],['scratch','Scratch or plus'],['comp','Competitive amateur'],['pro','Touring pro']];
const ELITE=['scratch','comp','pro'];
/* every goal, tagged with who it suits: a = everyone, c = club golfers, e = good and elite players */
const GOALS=[['b100','Break 100','c'],['b90','Break 90','c'],['b80','Break 80','c'],['par','Shoot under par','e'],['consist','Play more consistently','a'],['win','Win more','e'],['dist','Hit it further','a'],['strike','Cleaner contact','a'],['short','Short game','a'],['putt','Putting','a'],['smart','Smarter course management','a'],['mental','Stronger under pressure','e'],['team','Make the team','e'],['turnpro','Turn pro','e'],['tour','Keep my tour card','e'],['enjoy','Enjoy it more','a']];
/* the list shown depends on their game: no 'Break 100' for a scratch golfer, no 'Keep my tour card' for a beginner */
const goalsFor=lv=>{const el=ELITE.includes(lv);return GOALS.filter(([k,,t])=>t==='a'||(el?t==='e':t==='c')).filter(([k])=>!(lv==='pro'&&['team','turnpro'].includes(k))&&!(lv!=='pro'&&k==='tour')).sort((x,y)=>(el?(x[2]==='e'?-1:0)-(y[2]==='e'?-1:0):0))};
const CHEERS={b100:'breaking 100',b90:'breaking 90',b80:'breaking 80',par:'going under par',consist:'more consistent golf',win:'more wins',dist:'more distance',strike:'cleaner contact',short:'a sharper short game',putt:'more putts dropping',smart:'smarter golf',mental:'staying calm when it counts',team:'making the team',turnpro:'turning pro',tour:'keeping your card',enjoy:'enjoying it more'};
const goalName=k=>(GOALS.find(x=>x[0]===k)||[,''])[1];
const levelName=k=>(LEVELS.find(x=>x[0]===k)||[,''])[1];
/* the pair card: coach and golfer side by side, filling in as they answer; same family as the coach's card */
const pairTop=(big)=>{const g=S.golfer,c=S.coach;const gl=(g.goals||[]).map(goalName);
 return `<div class="pcard v3 pair ${big?'big':''}"><div class="pcard-photo"><span class="pair-avs"><span class="pcard-av">${c.photo===false?`<span class="pcard-ini disp">${esc(initials(c.name))}</span>`:'<img src="assets/coach.jpg" alt="">'}</span><span class="pcard-av you"><span class="pcard-ini disp gname-ini">${esc(initials(g.name)||'You')}</span></span></span></div>
 <div class="pcard-body"><div class="pcard-name disp gname">${esc(g.name)||'<span class="ph">Your name</span>'}</div><div class="pcard-role">with Coach ${esc(c.first)}</div>
 <div class="pcard-help">${g.level?`<span>${esc(levelName(g.level))}</span>`:'<span class="ph">Your game</span>'}${gl.length?gl.map((x,i)=>`<span class="${i?'':'lead'}">${i?'':ic('flag',11,2.6)} ${esc(x)}</span>`).join(''):'<span class="ph">Your goals</span>'}</div></div></div>`};
def('g.ob0',{code:'NG01c',name:'1 · Name',note:'Typed, not copied from the sign-in.',
 render(){const g=S.golfer;return OBSTEP(OBBAR(1,3),pairTop(),'First, what should we call you?',`<div class="input"><input data-ob="gname" value="${esc(g.name)}" placeholder="First and last name" aria-label="Your name" autocomplete="name" autocapitalize="words"></div>`,`<button class="btn w" data-go="g.ob1" ${g.name.trim()?'':'disabled'}>Continue</button>`)},
 mount(a,L){const i=L.el.querySelector('[data-ob=gname]');if(i)i.addEventListener('input',()=>{S.golfer.name=i.value;S.golfer.first=i.value.trim().split(' ')[0];const n=L.el.querySelector('.gname');if(n)n.innerHTML=esc(i.value)||'<span class="ph">Your name</span>';const y=L.el.querySelector('.gname-ini');if(y)y.textContent=initials(i.value)||'You';const b=L.el.querySelector('.ob-panel .btn');if(b)b.disabled=!i.value.trim()})}});
def('g.ob1',{code:'NG01c',name:'2 · Your game',note:'One tap moves on.',
 render(){const g=S.golfer;return OBSTEP(OBBAR(2,3),pairTop(),'How’s your game right now?',`<div class="ob-chips">${LEVELS.map(([k,t])=>`<button class="${g.level===k?'on':''}" data-act="gLevel" data-arg="${k}">${t}</button>`).join('')}</div>`,'','No wrong answers')}});
ACT.gLevel=(a,k)=>{S.golfer.level=k;a.paint(a.top());setTimeout(()=>{if(a.top().id==='g.ob1')a.open('g.ob2')},350)};
def('g.ob2',{code:'NG01c',name:'3 · Your goals',note:'Up to three. The first is the goal on Home; the coach sees them all.',
 render(){const g=S.golfer;g.goals=(g.goals||[]).filter(k=>goalsFor(g.level).some(x=>x[0]===k));return OBSTEP(OBBAR(3,3),pairTop(),'What are you working towards?',`<div class="ob-chips">${goalsFor(g.level).map(([k,t])=>{const n=g.goals.indexOf(k);return `<button class="${n>=0?'on':''}" data-act="gGoal" data-arg="${k}">${n>=0?`<b class="gn">${n+1}</b>`:''}${t}</button>`}).join('')}</div>`,
 `<button class="btn w" data-go="g.gSave" ${g.goals.length?'':'disabled'}>Continue</button>`,'Up to 3. Your first one leads.')}});
ACT.gGoal=(a,k)=>{const g=S.golfer.goals;const i=g.indexOf(k);if(i>=0)g.splice(i,1);else if(g.length<3)g.push(k);a.paint(a.top())};
/* join + account in one step, with exactly what the coach will see */
def('g.gSave',{code:'NG01b',name:'Join your coach',note:'Consent and account together: the golfer sees what the coach will see, then signs in to join.',
 render(){const c=S.coach;return OBBACK()+`<div class="ob-stage save">${pairTop(true)}</div><div class="ob-panel"><h2 class="disp">Ready to join ${esc(c.first)}?</h2><p class="ob-lede">He’ll see your name, your game and your goals. Nothing else.</p><div class="ob-inputs">
 <label class="dob"><span class="t1">Date of birth</span><input type="date" data-f="dob" value="${esc(S.golfer.dob||'')}" max="${new Date().toISOString().slice(0,10)}" aria-label="Date of birth"></label><p class="t3 dob-why">So ${esc(c.first)} can coach you right. Under 18? A parent will need to say yes.</p>
 <button class="btn w ghost" data-act="gAuth" data-arg="google"><b style="font-family:Arial;color:#4285f4">G</b> Continue with Google</button><button class="btn w apple" style="margin-top:10px" data-act="gAuth" data-arg="apple">${ic('lock',16,2.4)} Continue with Apple</button><button class="btn w line" style="margin-top:10px" data-act="gAuth" data-arg="phone">${ic('phone',16,2)} Continue with phone</button></div>
 <p class="ob-reassure">Free for golfers.</p></div>`}});
const ageOf=d=>{if(!d)return null;const b=new Date(d),n=new Date('2026-12-01');let y=n.getFullYear()-b.getFullYear();if(n<new Date(n.getFullYear(),b.getMonth(),b.getDate()))y--;return y};
ACT.gAuth=(a,how,L)=>{const dob=L.f.dob||S.golfer.dob;if(!dob){a.toast('Add your date of birth first');const i=L.el.querySelector('[data-f=dob]');if(i)i.focus();return}S.golfer.dob=dob;S.golfer.age=ageOf(dob);
 const b=a.top().el.querySelector(`[data-arg="${how}"]`);if(b)b.innerHTML='<span class="spin sm"></span>';setTimeout(()=>{if(S.golfer.age<18)a.open('g.parent');else ACT.joinCoach(a)},700)};
def('g.parent',{code:'NG01p',name:'A parent’s OK',note:'Under-18s need a parent or guardian to agree (India’s DPDP Act treats everyone under 18 as a child; GDPR and COPPA set lower ages). One field, then they carry on; the parent gets a link.',
 init:()=>({to:''}),
 render(a,p,f){return OBBACK()+`<div class="ob-stage save">${pairTop(true)}</div><div class="ob-panel"><h2 class="disp">One more thing.</h2><p class="ob-lede">Because you’re under 18, a parent or guardian needs to say yes. We’ll send them a link.</p><div class="ob-inputs"><div class="input">${ic('phone',18,2)}<input data-f="to" value="${esc(f.to)}" placeholder="Parent’s phone or email" aria-label="Parent’s phone or email" inputmode="email"></div></div>
 <button class="btn w" data-act="gParent">Send to my parent</button><p class="ob-reassure">You can start straight away. Bookings and payments wait for their OK.</p></div>`}});
ACT.gParent=(a,_,L)=>{if(!(L.f.to||'').trim()){a.toast('Add a phone number or email');return}S.golfer.parent={to:L.f.to.trim(),status:'pending'};a.toast('Link sent');ACT.joinCoach(a)};
ACT.joinCoach=a=>{const g=S.golfer;const fj=S.coach.onb&&!S.coach.onb.firstJoin;
 commit(()=>{if(fj){S.coach.onb.firstJoin=true;S.coach.onb.pendingJoin='sk'}g.joined=true;g.since='Nov 2026';g.onb={at:Date.now(),tips:{}};let s=stu('sk');if(!s){s={id:'sk',cls:'sand'};S.students.push(s)}Object.assign(s,{name:g.name,ini:initials(g.name),status:'active',since:'Nov 2026',goals:[...(g.goals||[])],levelK:g.level,level:levelName(g.level)||s.level||'',phone:loc().ph+' '+loc().num});S.unread.coach.sk=S.unread.coach.sk||0;S.chats.sk=S.chats.sk||[];S.justJoined='sk';chatPush('sk',{k:'ev',ic:'check',t:g.first+' joined',s:g.goals&&g.goals.length?'Goal: '+goalName(g.goals[0]):''})},
  {to:'coach',ic:'users',t:g.first+' joined you',s:[goalName((g.goals||[])[0]),levelName(g.level)].filter(Boolean).join(' · '),go:[fj?'c.firstJoin':'c.student',{id:'sk'}]});a.open('g.gThanks')};
/* thank you, while we connect them */
const GSETUP=()=>[`Telling ${S.coach.first} you’re here`,'Sharing your goals','Setting up your swing locker','Getting your first lesson ready'];
def('g.gThanks',{lvl:'full',cls:'obfade',code:'NG01t',name:'Thank you',note:'Same dark thank-you as the coach’s, read while they’re connected to the coach.',
 init:()=>({n:0}),
 render(a,p,f){const st=GSETUP(),done=f.n>=st.length;return `<div class="ob-dark warm"></div>${SB(true)}<div class="hi-txt ty-txt">
 <h1 class="disp">Thanks for joining us.</h1>
 <p>Getting better takes time. We’ll help you see every bit of progress along the way.</p>
 <p>Fore! is just getting started, and we’d love to hear what would help your game. We’re listening.</p></div>
 <div class="ob-cta"><div class="ty-steps dark">${st.map((t,i)=>`<div class="${i<f.n?'ok':i===f.n?'now':''}"><span class="ty-tick">${i<f.n?ic('check',11,3.2):i===f.n?'<span class="spin xs"></span>':''}</span>${t}</div>`).join('')}</div>
 <button class="btn w" ${done?'':'disabled'} data-act="gtyGo">${done?'Let’s go':'Connecting you…'}</button></div>`},
 mount(a,L){const n=GSETUP().length;if(L.f.n>=n||L.tm)return;const step=()=>{if(a.top()!==L)return;L.f.n++;a.softPaint(L);if(L.f.n<n)L.tm=setTimeout(step,1300)};L.tm=setTimeout(step,1300)}});
ACT.gtyGo=a=>{a.replace('g.obDone');setTimeout(()=>{if(a.top().id==='g.obDone'&&!S.golfer.askedNotify)a.open('g.notify')},1600)};
def('g.obDone',{lvl:'full',cls:'obfade',code:'NG01d',name:'You’re in',note:'Their name, once, with their goal. One first step.',
 render(){const c=S.coach,g=S.golfer,goal=goalName((g.goals||[])[0]);const canReview=!!offer('review');const canBook=S.offers.some(o=>o.kind==='live'&&!o.pack);
 return `<div class="ob-dark green"></div><div class="ob-lines" aria-hidden="true"></div>${SB(true)}${confetti()}<div class="ob-live v2">
 <h1 class="disp">${goal?`Here’s to ${esc(CHEERS[(g.goals||[])[0]]||goal.toLowerCase())}, ${esc(g.first)}.`:`Here’s to your best golf, ${esc(g.first)}.`}</h1><p>You and ${esc(c.first)} are connected. Send a swing or book a lesson whenever you’re ready.</p>
 <div class="ob-flip">${pairTop(true)}</div></div>
 <div class="ob-cta">${canReview?`<button class="btn w" data-act="gFirst" data-arg="swing">Send ${esc(c.first)} a swing</button>`:canBook?`<button class="btn w" data-act="gFirst" data-arg="book">Book a lesson</button>`:''}<div class="ob-cta-row">${canReview&&canBook?`<button data-act="gFirst" data-arg="book">${ic('cal',16,2)}Book a lesson</button>`:''}<button data-act="gFirst" data-arg="home">${ic('home',16,2)}Open my app</button></div></div>`}});
def('g.notify',{lvl:'sheet',cls:'short',code:'NG01n',name:'Notifications',note:'Asked right after they’re connected, for the things they’ll actually want.',
 render(){const c=S.coach;return SHEET('',`<div style="text-align:center;padding:4px 8px 0"><span class="ico o lg" style="margin:0 auto 12px">${ic('bell',26,2)}</span><h2 class="disp" style="font-size:26px;margin:0 0 6px">Know when ${esc(c.first)} replies?</h2><p class="t2" style="margin:0">Swing replies, lesson reminders and messages from ${esc(c.first)}. Nothing else.</p></div>`,`<button class="btn w" data-act="gNotify" data-arg="1">Notify me</button><button class="t2 ob-alt" data-act="gNotify" data-arg="0">Not now</button>`)}});
ACT.gNotify=(a,v)=>{S.golfer.askedNotify=true;S.golfer.notify=v==='1';a.back();if(v==='1')setTimeout(()=>a.toast('Notifications on'),300)};
ACT.gFirst=(a,k)=>{a.reset('g.home');if(k==='swing')a.open('g.capture',{mode:'review'});else if(k==='book')a.open('g.book',{})};
/* first day on Home: a tour card under the goal; then 'Show me around' in the profile */
const gParentCard=()=>{const p=S.golfer.parent;return p&&p.status==='pending'?`<div class="card ob-tour"><span class="ico o">${ic('users',20,2)}</span><span class="grow"><span class="t1">Waiting for a parent’s OK</span><span class="t3 ell">Sent to ${esc(p.to)}</span></span><button class="btn sm line" data-act="gParentOk" title="Demo: parent approves">Approve</button></div>`:''};
ACT.gParentOk=a=>{S.golfer.parent.status='ok';a.refresh();a.toast('Parent approved')};
const gTourCard=()=>{const o=S.golfer.onb;return gParentCard()+(o&&!o.toured&&Date.now()-(o.at||0)<864e5?`<div class="card ob-tour"><span class="ico o">${ic('help',20,2)}</span><span class="grow"><span class="t1">Take a quick tour</span><span class="t3">See where everything lives</span></span><button class="btn sm" data-act="gTourStart">Show me</button></div>`:'')};
ACT.gTourStart=a=>{if(S.golfer.onb)S.golfer.onb.toured=true;ACT.tourAgain(a)};
const _afterG=App.prototype.after;App.prototype.after=function(){_afterG.call(this);if(this.role!=='golfer')return;const o=S.golfer.onb;const t=this.top();if(!o||!t)return;o.tips=o.tips||{};
 if(SCREENS[t.id]&&SCREENS[t.id].lvl==='tab'&&!o.tips[t.id]&&TIPS.golfer[t.id]&&this.stack.length===1){o.tips[t.id]=1;setTimeout(()=>{if(this.top()===t)showTip(this,t.id)},700)}};

/* permission primers: one honest line right before the system prompt, only when the feature needs it */
const PERMS={camera:['cam','Film your swing','Fore! needs your camera and microphone to record swings. Nothing is shared until you send it.'],mic:['mic','Talk them through it','Fore! uses your microphone for voice-overs on swing reviews.'],photos:['upload','Pick a video','Choose a swing you’ve already filmed. Fore! only sees the videos you pick.']};
S.perms=S.perms||{};
def('perm',{lvl:'sheet',cls:'short',code:'NX01',name:'Permission',note:'A one-line reason before the system prompt, so the one-time ask isn’t wasted.',
 render(a,p){const [i,t,d]=PERMS[p.k];return SHEET('',`<div style="text-align:center;padding:4px 8px 0"><span class="ico o lg" style="margin:0 auto 12px">${ic(i,26,2)}</span><h2 class="disp" style="font-size:26px;margin:0 0 6px">${t}</h2><p class="t2" style="margin:0">${d}</p></div>`,`<button class="btn w" data-act="permOk">Continue</button><button class="t2 ob-alt" data-close>Not now</button>`)}});
const needPerm=(a,k,go)=>{S.perms=S.perms||{};if(S.perms[k])return go();a.open('perm',{k});PERM_NEXT=go};let PERM_NEXT=null;
ACT.permOk=(a,_,L)=>{S.perms[L.p.k]=true;const go=PERM_NEXT;PERM_NEXT=null;a.back();if(go)go()};

ACT.goCam=(a,mode)=>needPerm(a,'camera',()=>a.open('g.camera',{mode}));
{const pf=ACT.pickFile;if(pf)ACT.pickFile=(a,m,L,t)=>needPerm(a,'photos',()=>pf(a,m,L,t));}
{const rs=ACT.recStart;if(rs)ACT.recStart=(a,x,L)=>needPerm(a,'mic',()=>rs(a,x,L));}
/* goal on Home */
const goalStrip=()=>{const g=S.golfer;const goal=goalName((g.goals||[])[0]);return goal?`<div class="goalstrip">${ic('flag',14,2.4)}<span>Goal: <b>${esc(goal)}</b></span></div>`:''};
/* a tour waits until the person is back on their home screen (e.g. after sending a first swing) */
const _afterT=App.prototype.after;App.prototype.after=function(){_afterT.call(this);if(this.tourPending){const t=this.top(),root=this.role==='coach'?'c.today':'g.home';if(t&&t.id===root&&this.stack.length===1){this.tourPending=false;setTimeout(()=>startTour(this),550)}}};
