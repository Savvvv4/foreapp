/* strokes gained filters apply only to the golfer's Strokes gained tab and the pages it opens */
let SGF_ON=false;const SGF_SCREENS=new Set(['g.perf','sg','clubs','pressure','game','g.scoring','g.tiger5','g.links','g.debt','g.why']);
const sgfOn=(a,L)=>a.role==='golfer'&&SGF_SCREENS.has(L.id)&&!(L.id==='g.perf'&&L.f&&L.f.seg&&L.f.seg!=='rounds');
/* ================= CORE ================= */
const IC = {
 home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
 cal:'<rect x="3" y="4.5" width="18" height="16" rx="3"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>',
 users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.3-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.8c2 .8 3.2 2.5 3.5 5.2"/>',
 msg:'<path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5.2A8.5 8.5 0 1 1 21 12z"/>',
 wallet:'<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 10h18M16 14.5h2"/><path d="M6 6V5a2 2 0 0 1 2-2h9"/>',
 play:'<path d="M7 4.5v15l12.5-7.5z" fill="currentColor" stroke="none"/>',
 pause:'<rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none"/>',
 video:'<rect x="2.5" y="6" width="13" height="12" rx="2.5"/><path d="m15.5 10 6-3.5v11l-6-3.5"/>',
 share:'<path d="M12 3v12M7 7.5 12 3l5 4.5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
 bolt:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>', target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>', heart:'<path d="M12 20s-8-4.6-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.4 12 20 12 20z"/>',
 heartf:'<path d="M12 20s-8-4.6-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.4 12 20 12 20z" fill="currentColor"/>',
 back:'<path d="M15 4.5 7.5 12l7.5 7.5"/>', x:'<path d="M6 6l12 12M18 6 6 18"/>',
 pin:'<path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
 check:'<path d="m4.5 12.5 5 5 10-11"/>', chev:'<path d="m9 5 7 7-7 7"/>', plus:'<path d="M12 5v14M5 12h14"/>',
 mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
 micoff:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M3 3l18 18"/>',
 qr:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM18 18h3v3h-3z"/>',
 link:'<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>',
 copy:'<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
 search:'<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
 star:'<path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z" fill="currentColor" stroke="none"/>',
 staro:'<path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"/>',
 flag:'<path d="M6 21V3.5M6 4h11l-2.5 4L17 12H6"/>', clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
 card:'<rect x="2.5" y="5.5" width="19" height="13" rx="2.5"/><path d="M2.5 10h19M6 15h4"/>',
 cash:'<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',
 bank:'<path d="M3 9.5 12 4l9 5.5M4.5 10v8M9.5 10v8M14.5 10v8M19.5 10v8M3 20.5h18"/>',
 more:'<circle cx="5.5" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="18.5" cy="12" r="1.4" fill="currentColor"/>',
 hand:'<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10V4a1.5 1.5 0 0 1 3 0v6M14 10V5.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7 6 6 0 0 1-5-2.7L3 15a1.6 1.6 0 0 1 2.6-1.8L8 15.5"/>',
 line:'<path d="M5 19 19 5"/>', arrow:'<path d="M5 19 19 5M10 5h9v9"/>', circle:'<circle cx="12" cy="12" r="7.5"/>',
 angle:'<path d="M4 19h16M4 19 15 6"/>', pen:'<path d="m14.5 5.5 4 4L8 20H4v-4z"/>', undo:'<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
 trash:'<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>', compare:'<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M12 4v16"/>',
 cam:'<path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>', bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
 stepb:'<path d="M7 5v14M10 12l8-6v12z"/>', stepf:'<path d="M17 5v14M14 12 6 6v12z"/>', cmph:'<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 12h18"/>', unlink:'<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/><path d="M4 4l16 16"/>',
 phone:'<path d="M5 4h3.5l2 5-2.5 1.5a11 11 0 0 0 5.5 5.5l1.5-2.5 5 2V19a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
 gift:'<rect x="3.5" y="8" width="17" height="12.5" rx="2"/><path d="M3.5 12h17M12 8v12.5M12 8c-1.5-3-5.5-3.5-5.5-1S10 8 12 8zm0 0c1.5-3 5.5-3.5 5.5-1S14 8 12 8z"/>',
 note:'<path d="M6 3.5h9l4 4V20a.5.5 0 0 1-.5.5h-12A.5.5 0 0 1 6 20z"/><path d="M9 11h7M9 14.5h7M9 18h4"/>',
 whats:'<path d="M20.5 12a8.5 8.5 0 0 1-12.6 7.4L3.5 20.5l1.1-4.2A8.5 8.5 0 1 1 20.5 12z"/><path d="M9 9.2c0 2.8 2.6 5.6 5.6 5.8l1.1-1.4-1.8-1-1 .7c-.9-.4-1.9-1.4-2.3-2.3l.7-1-1-1.8z" fill="currentColor" stroke="none"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>',
 refresh:'<path d="M20 11a8 8 0 0 0-14.6-4.5M4 4v4h4M4 13a8 8 0 0 0 14.6 4.5M20 20v-4h-4"/>',
 lock:'<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.5 5.7 3.5 9s-1 6.3-3.5 9c-2.5-2.7-3.5-5.7-3.5-9S9.5 5.7 12 3z"/>',
 swing:'<circle cx="12" cy="4.5" r="2"/><path d="M12 7v6l-3 7M12 13l3 7M12 9l5-3M17 6l3 13"/>',
 edit:'<path d="m14.5 5.5 4 4L8 20H4v-4z"/>', film:'<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/>',
 upload:'<path d="M12 16V4M7 8.5 12 4l5 4.5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
 eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.01"/>',
 tag:'<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><circle cx="8" cy="8" r="1.5"/>',
 flip:'<path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><path d="M9 13a3 3 0 0 1 5.2-2M15 13a3 3 0 0 1-5.2 2"/>',
 out:'<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 16l-4-4 4-4M6 12h10"/>',
};
const ic=(n,s=20,w=1.9)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]||''}</svg>`;
function morphKids(a,b){const A=[...a.childNodes],B=[...b.childNodes];B.forEach((n,i)=>{const o=A[i];if(!o){a.appendChild(n);return}morph(o,n)});for(let i=B.length;i<A.length;i++)A[i].remove()}
function morph(o,n){if(o.nodeType!==n.nodeType||o.nodeName!==n.nodeName){o.replaceWith(n);return}
 if(o.nodeType===3||o.nodeType===8){if(o.nodeValue!==n.nodeValue)o.nodeValue=n.nodeValue;return}
 const focused=o===document.activeElement;
 [...o.attributes].forEach(at=>{if(!n.hasAttribute(at.name))o.removeAttribute(at.name)});
 [...n.attributes].forEach(at=>{if(focused&&at.name==='value')return;if(o.getAttribute(at.name)!==at.value)o.setAttribute(at.name,at.value)});
 if((o.tagName==='INPUT'||o.tagName==='TEXTAREA')&&!focused){const v=n.tagName==='TEXTAREA'?n.value:(n.getAttribute('value')||'');if(o.value!==v)o.value=v}
 if(o.tagName==='TEXTAREA')return;morphKids(o,n)}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const REG={IN:{n:'India',f:'🇮🇳',cur:'INR',sym:'₹',rate:1,loc:'en-IN',cn:'Indian rupee'},US:{n:'United States',f:'🇺🇸',cur:'USD',sym:'$',rate:1/84,loc:'en-US',cn:'US dollar'},GB:{n:'United Kingdom',f:'🇬🇧',cur:'GBP',sym:'£',rate:1/106,loc:'en-GB',cn:'Pound sterling'},DE:{n:'Germany',f:'🇩🇪',cur:'EUR',sym:'€',rate:1/90,loc:'de-DE',cn:'Euro'}};
const reg=()=>REG[(typeof S!=='undefined'&&S&&S.coach&&S.coach.cc)||'IN'];
const amtOf=n=>{const r=reg();return r.rate===1?n:Math.round(n*r.rate)};
const money=n=>{const r=reg();return r.sym+Number(amtOf(n)).toLocaleString(r.loc)};
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];

/* ---------- dates: prototype "now" is Sat 28 Nov 2026, 5:11 PM ---------- */
const NOW=new Date(2026,10,28,17,11);
const D=(y,m,d)=>new Date(y,m-1,d);
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const pdate=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const DOW=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'], MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const fdate=s=>{const d=pdate(s);return `${DOW[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}`};
const ftime=t=>{let [h,m]=t.split(':').map(Number);const ap=h>=12?'PM':'AM';h=h%12||12;return `${h}:${String(m).padStart(2,'0')} ${ap}`};
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const relDay=s=>{const d=pdate(s),t=D(2026,11,28);const n=Math.round((d-t)/864e5);return n===0?'Today':n===1?'Tomorrow':n===-1?'Yesterday':fdate(s)};

/* ---------- shared store ---------- */
let S;let COACH_CC='GB',COACH_FRESH=true;
/* everything that changes with the coach's country: time zone, phone format, clubs, city */
const LOC={IN:{tz:'India time (IST)',ph:'+91',f:'🇮🇳',n:'India',num:'98765 43210',cnum:'98765 01234',city:'New Delhi',pl:[['Delhi Golf Club','Delhi GC','Dr Zakir Hussain Marg, New Delhi'],['Qutab Golf Course','Qutab','Lado Sarai, New Delhi']],sugg:['Delhi Golf Club','Delhi Golf Club · Driving range','DLF Golf & Country Club','Qutab Golf Course','Classic Golf Resort'],cred:'PGA of India, Level 2'},
 GB:{tz:'UK time (GMT)',ph:'+44',f:'🇬🇧',n:'United Kingdom',num:'7700 900123',cnum:'7700 900456',city:'London',pl:[['Richmond Park Golf','Richmond Park','Roehampton Gate, London SW15'],['Mill Hill Golf Club','Mill Hill','Barnet Way, London NW7']],sugg:['Richmond Park Golf','Mill Hill Golf Club','Brent Valley Golf Course','Dukes Meadows Golf','Wentworth Club'],cred:'PGA Professional (UK)'},
 US:{tz:'Eastern time (ET)',ph:'+1',f:'🇺🇸',n:'United States',num:'(212) 555 0143',cnum:'(212) 555 0177',city:'New York',pl:[['Chelsea Piers Golf','Chelsea Piers','Pier 59, New York'],['Van Cortlandt Park Golf','Van Cortlandt','Bronx, New York']],sugg:['Chelsea Piers Golf','Van Cortlandt Park Golf','Randall’s Island Golf Center','Dyker Beach Golf Course'],cred:'PGA of America Member'},
 DE:{tz:'German time (CET)',ph:'+49',f:'🇩🇪',n:'Germany',num:'1512 3456789',cnum:'1512 3456700',city:'Munich',pl:[['Golfclub München-Riem','Riem','Graf-Lehndorff-Str., München'],['Golfpark Gut Häusern','Gut Häusern','Markt Indersdorf']],sugg:['Golfclub München-Riem','Golfpark Gut Häusern','Golfanlage Thailing','Golfclub Feldafing'],cred:'PGA of Germany'}};
const loc=()=>LOC[(typeof S!=='undefined'&&S&&S.coach&&S.coach.cc)||COACH_CC];
function seed(){
 S={
  coach:{name:'Chiragh Kumar',first:'Chiragh',code:'CHK-4K2',link:'fore.app/c/chiragh',since:2014,pitch:'Simple, feel-first coaching for juniors and mid handicappers. Strike first, then distance.',
   specs:['Ball striking','Short game','Course management'],spec:['Ball striking','Short game','Course management'],mode:'both',who:['Beginners','Juniors','Tournament players'],help:['Ball striking','Short game','Course management'],quals:[],langs:['English'],about:{how:'',result:''},photo:true,payouts:false,bank:'HDFC Bank ••4821',onboarded:true,online:'fore',
   cc:COACH_CC,payIn:'direct',direct:COACH_FRESH?[]:(()=>{try{return JSON.parse(JSON.stringify(DIRECT_SEED[COACH_CC]))}catch(e){return null}})(),
   reviewPay:'upfront',replyAvg:14,replyN:23,rules:{who:'Only my students',approve:true,cancel:'24 h'},country:LOC[COACH_CC].n,tz:LOC[COACH_CC].tz},
  places:[{id:'dgc',name:LOC[COACH_CC].pl[0][0],short:LOC[COACH_CC].pl[0][1],addr:LOC[COACH_CC].pl[0][2],color:'#ee7a2f'},{id:'qgc',name:LOC[COACH_CC].pl[1][0],short:LOC[COACH_CC].pl[1][1],addr:LOC[COACH_CC].pl[1][2],color:'#2f7a4f'},{id:'online',name:'Online call',short:'Online',addr:'Fore! video call',color:'#1b1917',online:true}],
  offers:[
   {id:'plan1',kind:'plan',name:'Monthly',price:4999,lessons:1,reviews:2,min:1,carry:false,best:'Keeping your game ticking over',inc:['1 lesson a month, 60 min','2 swing reviews a month','Message Chiragh any time','Lesson notes after every lesson']},
   {id:'plan2',kind:'plan',name:'Monthly Plus',price:8999,lessons:2,reviews:4,min:3,carry:true,popular:true,best:'Making a real change this season',inc:['2 lessons a month, 60 min','4 swing reviews a month','Message Chiragh any time','A practice plan every week','Priority booking'],sample:{src:'assets/sample-demo.mp4',title:'What a month looks like',dur:'0:41'}},
   {id:'single',kind:'live',name:'Single lesson',dur:60,price:3500,pay:'after',best:'Fixing one thing at a time',inc:['One-to-one on the range','Swing filmed and analysed on the spot','Lesson notes in the app afterwards','A follow-up question in chat'],sample:{src:'assets/sample-demo.mp4',title:'A lesson at DLF Golf & CC',dur:'0:41'}},
   {id:'trial',kind:'live',name:'First lesson',dur:45,price:1500,pay:'after',best:'New students',inc:['Full swing assessment','Your one priority to work on','A plan for your next 4 weeks']},
   {id:'pack5',kind:'live',pack:5,name:'5-lesson pack',dur:60,price:16000,pay:'now',valid:'3 months',best:'Steady progress over a season',inc:['5 one-to-one lessons, 60 min','Book any free time','Lesson notes after each one','Save ₹1,500']},
   {id:'review',kind:'online',name:'Swing review',price:500,turn:48,best:'A quick fix between lessons',inc:['Voice-over on your swing, with lines drawn','Demo clip of the fix or drill','Written summary to reread','One follow-up question'],sample:{src:'assets/sample-swing.mp4',title:'7-iron · pull',dur:'1:42',from:'R0',consent:'Shared with Savdeep’s permission'}},
   {id:'rev4',kind:'online',pack:4,name:'4 reviews',price:1800,turn:48,best:'Working on one change over a month',inc:['4 swing reviews','Credits never expire','Same reply as a single review']}],
  students:[{id:'sk',name:'Savdeep Kadian',ini:'SK',cls:'sand',status:'active',level:'Competitive amateur · +1',levelK:'comp',goals:['par','win'],since:'Nov 2026',phone:LOC[COACH_CC].ph+' '+LOC[COACH_CC].num},
   {id:'it',name:'Itish',ini:'I',cls:'o',status:'active',level:'Beginner',since:'Oct 2026'},{id:'mp',name:'Meera Pillai',ini:'MP',cls:'ink',status:'active',level:'Junior · 14',since:'Sep 2026'},
   {id:'rm',name:'Rohan Malhotra',ini:'RM',cls:'',status:'active',level:'Handicap 18',since:'Aug 2026'},{id:'gb',name:'Golfer B',ini:'GB',cls:'ink',status:'invited',level:'',since:''}],
  lessons:[
   {id:'L1',sid:'it',date:'2026-11-28',time:'07:00',dur:60,place:'dgc',offer:'single',price:3500,status:'done',pay:'unpaid',note:'Grip pressure and tempo.'},
   {id:'L2',sid:'sk',date:'2026-11-28',time:'17:30',dur:60,place:'online',offer:'single',price:3500,status:'confirmed',pay:'unpaid'},
   {id:'L3',sid:'sk',date:'2026-11-29',time:'07:00',dur:60,place:'dgc',offer:'single',price:3500,status:'confirmed',pay:'unpaid',gnote:'Driver keeps slicing. Want to sort the path before the club event.'},
   {id:'L4',sid:'mp',date:'2026-11-29',time:'09:00',dur:45,place:'qgc',offer:'trial',price:1500,status:'confirmed',pay:'paid'},
   {id:'L5',sid:'mp',date:'2026-12-03',time:'07:00',dur:60,place:'qgc',offer:'single',price:3500,status:'requested',pref:true,pay:'unpaid',gnote:'Bunker shots please!'},
   {id:'L6',sid:'it',date:'2026-12-02',time:'17:30',dur:60,place:'dgc',offer:'single',price:3500,status:'confirmed',pay:'unpaid'},
   {id:'L9',sid:'sk',date:'2026-11-25',time:'18:30',dur:60,place:'online',offer:'single',price:3500,status:'done',pay:'unpaid',note:'Takeaway: club stays outside the hands until hip height.'},
   {id:'L0',sid:'sk',date:'2026-11-21',time:'07:00',dur:60,place:'dgc',offer:'single',price:3500,status:'done',pay:'direct',method:'Cash',note:'Same pace back and through on every putt.',rated:5},
  ],
  reviews:[{id:'R1',sid:'rm',club:'7-iron',angle:'Down the line',ball:'Thin',q:'Contact feels thin with my irons. Am I standing up through impact?',price:500,status:'sent',sent:'Today, 3:25 PM',due:'Mon 30 Nov, 3:25 PM',left:'43 h'},
   {id:'R2',sid:'sk',club:'Driver',ball:'Slice',q:'Driver keeps slicing when I swing harder. What changes?',price:500,paid:true,status:'replied',sent:'Thu 26 Nov',replied:'Today',watched:false,
    reply:{summary:'When you swing harder your right shoulder throws out first, so the path cuts across. Start down with your lead hip and keep your back to the target a beat longer.',dur:'2:05',demo:{title:'Pump drill',dur:'0:41'}}},
   {id:'R0',sid:'sk',club:'7-iron',angle:'Face on',ball:'Pull',q:'Why does my 7-iron start left?',price:500,status:'replied',sent:'Mon 23 Nov',replied:'Tue 24 Nov',watched:true,
    reply:{summary:'Your shoulders are open at address, so the path goes left. Square them to the target line and feel the club exit right of you.',dur:'1:42',demo:{title:'Alignment stick drill',dur:'0:38'}}}],
  videos:[],
  chats:{sk:[{k:'ts',t:'Sat 21 Nov'},{k:'ev',ic:'check',t:'Lesson done · Sat 21 Nov',s:'Paid directly · cash'},{k:'g',t:'Thanks Chiragh! Putting felt so much better.'},{k:'c',t:'Great work. Keep the pace drill going 👍'}],
   it:[{k:'ts',t:'Today'},{k:'g',t:'See you at 7!'}],mp:[{k:'ts',t:'Yesterday'},{k:'g',t:'Can we do bunker shots next time?'}],rm:[{k:'ts',t:'Today'},{k:'ev',ic:'play',t:'Swing sent for review',s:'7-iron · ₹500 paid'}]},
  unread:{coach:{sk:0,mp:1,it:0,rm:0},golfer:0},
  updates:{coach:[{ic:'play',t:'Rohan sent a swing',s:'7-iron · due in 43 h',go:['c.reviewReq',{id:'R1'}],at:'3:25 PM'},{ic:'cal',t:'Meera asked for Thu 3 Dec, 7 AM',s:'Single lesson · Qutab',go:['c.lesson',{id:'L5'}],at:'Yesterday'},{ic:'check',t:'Savdeep joined with your code',s:'Student since Nov 2026',go:['c.student',{id:'sk'}],at:'Mon'}],
   golfer:[{ic:'note',t:'New note from Chiragh',s:'“Same pace back and through…” · Sat',go:['g.lesson',{id:'L0'}],at:'Sat'}]},
  payouts:{next:12500,date:'Mon 30 Nov',hist:[['Mon 23 Nov',6,18000],['Mon 16 Nov',4,11500],['Mon 9 Nov',3,9000]]},
  notify:{rounds:true,drills:true,tee:false,find:false},
  golfer:{name:'Savdeep Kadian',first:'Savdeep',joined:true,level:'comp',goals:['par','win'],fav:false,credits:0,reviewCredits:0},
  bays:[],rsaved:{},rwait:{},zen:{card:false,member:null,credits:{},buys:[]},
  swings:[{id:'W2',club:'Driver',angle:'',when:'Thu',status:'replied',rid:'R2'},{id:'W1',club:'7-iron',angle:'Face on',when:'Mon',status:'replied',rid:'R0',img:'p'}],
 };
}
seed();
const stu=id=>S.students.find(s=>s.id===id);
const place=id=>S.places.find(p=>p.id===id)||(id&&String(id).startsWith('x:')?{id,name:String(id).slice(2),short:String(id).slice(2),addr:'',color:'#8a5cc7',custom:true}:{id:'tbc',name:'Place to agree',short:'Place TBC',addr:'Agree in chat',color:'#a39b92',tbc:true});
/* where a lesson happens: one line for both sides. A golfer's suggestion stays a preference until the coach confirms it */
const whereTxt=(l,who)=>{const p=place(l.place);if(p.tbc)return who==='coach'?'Place not set · agree it in chat':'Place to agree with Chiragh in chat';const n=p.online?'Online call':p.name;return l.pref?n+(who==='coach'?' · '+stu(l.sid).name.split(' ')[0]+'’s preference':' · your preference, Chiragh will confirm'):n};
const offer=id=>S.offers.find(o=>o.id===id);
const lesson=id=>S.lessons.find(l=>l.id===id);
const review=id=>S.reviews.find(r=>r.id===id);
let uid=100;const nid=p=>p+(uid++);
/* after a reload, new ids carry on from the highest one saved; rounds that already share an id get their own */
function idFix(){let m=uid;const g=o=>{if(!o||typeof o!=='object')return;if(typeof o.id==='string'){const x=/^[a-z]+(\d{3,6})$/i.exec(o.id);if(x)m=Math.max(m,+x[1]+1)}Object.values(o).forEach(g)};g(S);uid=m;
 const seen=new Set();Object.values(S.rds||{}).forEach(l=>l.forEach(r=>{if(seen.has(r.id))r.id=nid('rd');seen.add(r.id)}))}
const balance=sid=>S.lessons.filter(l=>l.sid===sid&&l.status!=='cancelled'&&(l.status==='done'||l.pay==='requested')&&(l.pay==='unpaid'||l.pay==='requested')).reduce((a,l)=>a+l.price,0);
const toCollect=()=>S.lessons.filter(l=>l.status==='done'&&(l.pay==='unpaid'||l.pay==='requested')||l.pay==='requested');
const golferDue=()=>S.lessons.filter(l=>l.sid==='sk'&&l.pay==='requested'&&l.status!=='cancelled');
const toConfirm=()=>S.lessons.filter(l=>l.pay==='claimed');

/* ---------- apps & router ---------- */
const SCREENS={}, ACT={};
const def=(id,o)=>SCREENS[id]=o;
const APPS={};
let REVEAL=false;
class App{
 constructor(role,el){this.role=role;this.el=el;this.stack=[];this.tabRoot=null;this.timers=[];
  el.addEventListener('click',e=>this.onClick(e));el.addEventListener('input',e=>this.onInput(e));el.addEventListener('change',e=>this.onInput(e));}
 top(){return this.stack[this.stack.length-1]}
 lvlOf(id){return SCREENS[id].lvl||'push'}
 reset(id,p={}){this.stack.forEach(l=>l.el.remove());this.stack=[];this.open(id,p,true)}
 open(id,p={},instant){
  const sc=SCREENS[id]; if(!sc){console.warn('no screen',id);return}
  const lvl=sc.lvl||'push';
  if(lvl==='tab'){ // switch tab: clear stack to new root
   const old=this.stack.slice();this.stack=[];
   const L=this.mk(id,p,lvl);if(!instant){L.el.classList.add('fadein');requestAnimationFrame(()=>requestAnimationFrame(()=>L.el.classList.remove('fadein')))}
   setTimeout(()=>old.forEach(l=>l.el.remove()),instant?0:260);
  }else{
   const prev=this.top();const L=this.mk(id,p,lvl);
   if(!instant){L.el.classList.add('in');requestAnimationFrame(()=>requestAnimationFrame(()=>{L.el.classList.remove('in');if(prev&&lvl==='push'){prev.el.classList.add('behind');setTimeout(()=>{if(prev.el.classList.contains('behind'))prev.el.classList.add('hid')},480)}if(prev&&lvl==='sheet'&&prev.lvl!=='sheet')prev.el.classList.add('under-sheet')}))}
   else if(prev&&lvl==='push')prev.el.classList.add('behind','hid');
  }
  this.after();
 }
 mk(id,p,lvl){
  const el=document.createElement('div');el.className='layer '+(lvl==='sheet'?'sheetL':'lv-'+lvl)+(SCREENS[id].dark?' dark':'')+(SCREENS[id].light?' light':'')+(SCREENS[id].cls?' '+SCREENS[id].cls:'');
  const L={id,p:{...p},lvl,el,f:{...(SCREENS[id].init?SCREENS[id].init(p,this):{})}};
  this.stack.push(L);this.el.querySelector('.screen').appendChild(el);this.paint(L);visit(this.role,id);return L;
 }
 paint(L){const sc=SCREENS[L.id];const sy=L.el.querySelector('.scroll-y,.sbody');const st=sy?sy.scrollTop:0;
  SGF_ON=sgfOn(this,L);let html=sc.render(this,L.p,L.f,L);SGF_ON=false;
  if(L.lvl==='sheet'){html=`<div class="scrim" data-close></div>${html}`;if(sc.short)L.el.classList.add('short')}
  L.el.innerHTML=html;L.el.querySelectorAll('.scroll-y[data-after]').forEach(s=>{const p=s.previousElementSibling;if(p)s.style.top=(p.offsetTop+p.offsetHeight+6)+'px'});const ny=L.el.querySelector('.scroll-y,.sbody');if(ny)ny.scrollTop=st;
  if(sc.mount)sc.mount(this,L);
 }
 back(){if(this.stack.length<=1)return;const L=this.stack.pop();const prev=this.top();
  if(SCREENS[L.id].leave)SCREENS[L.id].leave(this,L);
  L.el.classList.add('out');if(prev){prev.el.classList.remove('behind','under-sheet','hid');}
  setTimeout(()=>L.el.remove(),460);this.after();this.refresh();}
 backTo(id){while(this.stack.length>1&&this.top().id!==id){const L=this.stack.pop();L.el.remove()}this.top().el.classList.remove('behind','under-sheet','hid');this.refresh();this.after()}
 replace(id,p={}){const L=this.stack.pop();L.el.remove();const prev=this.top();if(prev)prev.el.classList.remove('behind','under-sheet','hid');this.open(id,p,true);if(prev&&this.lvlOf(id)==='push')prev.el.classList.add('behind','hid');}
 refresh(){this.stack.forEach(L=>this.paint(L));this.after()}
 after(){const t=this.top();if(!t)return;const sc=SCREENS[t.id];
  const lab=$('#'+this.role+'-lab');if(lab)lab.innerHTML=`<span class="lvl">${{tab:'L0',push:'L1',sheet:'L2',full:'L3'}[t.lvl]}</span><span class="sid">${sc.code||''}</span><b>${esc(sc.name||'')}</b>`;
  const nt=$('#'+this.role+'-note');if(nt)nt.textContent=sc.note||'';
  this.el.classList.toggle('dark-top',t.lvl==='full');}
 onInput(e){const t=e.target.closest('[data-f]');if(!t)return;const L=this.layerOf(t);if(!L)return;L.f[t.dataset.f]=t.type==='checkbox'?t.checked:t.value;
  if(t.dataset.live!==undefined)this.softPaint(L);}
 /* typing re-renders in place, so the focused field (and the phone keyboard) survive */
 softPaint(L){const sc=SCREENS[L.id];SGF_ON=sgfOn(this,L);let html=sc.render(this,L.p,L.f,L);SGF_ON=false;if(L.lvl==='sheet')html=`<div class="scrim" data-close></div>${html}`;const tmp=document.createElement('div');tmp.innerHTML=html;try{morphKids(L.el,tmp)}catch(e){this.paint(L)}}
 layerOf(node){const el=node.closest('.layer');return this.stack.find(l=>l.el===el)}
 onClick(e){
  const t=e.target.closest('[data-go],[data-act],[data-back],[data-close],[data-tab],[data-set]');
  if(!t){if(e.target.closest('[data-noswipe],.sx-tray'))return;flashReveal(this.el);return}
  const L=this.layerOf(t);
  if(t.dataset.set!==undefined){const [k,v]=t.dataset.set.split('=');L.f[k]=v==='true'?true:v==='false'?false:(v!==''&&!isNaN(v)&&!/^0\d/.test(v)?+v:v);this.paint(L);return}
  if(t.dataset.back!==undefined||t.dataset.close!==undefined){this.back();return}
  if(t.dataset.tab){this.open(t.dataset.tab);return}
  if(t.dataset.go){this.open(t.dataset.go,t.dataset.p?JSON.parse(t.dataset.p):{});return}
  if(t.dataset.act){const fn=ACT[t.dataset.act];if(fn)fn(this,t.dataset.arg,L,t);else console.warn('no act',t.dataset.act)}
 }
 toast(msg,undo){const s=this.el.querySelector('.screen');let el=s.querySelector('.toast');if(!el){el=document.createElement('div');el.className='toast';s.appendChild(el)}
  el.innerHTML=`<span style="color:#7fd3a0">${ic('check',18,2.4)}</span><span>${esc(msg)}</span>${undo?'<button class="u">Undo</button>':''}`;
  if(undo)el.querySelector('.u').onclick=()=>{undo();el.classList.remove('show')};
  el.classList.add('show');clearTimeout(this._tt);this._tt=setTimeout(()=>el.classList.remove('show'),2800);}
 banner(t,s,go){const sc=this.el.querySelector('.screen');let el=sc.querySelector('.banner');if(!el){el=document.createElement('button');el.className='banner';sc.appendChild(el)}
  el.innerHTML=`<span class="app">F!</span><span class="grow"><span class="t1" style="display:block;font-size:14px">${esc(t)}</span><span class="t2" style="display:block">${esc(s)}</span></span><span class="t3">now</span>`;
  el.onclick=()=>{el.classList.remove('show');if(go)this.open(go[0],go[1]||{})};
  requestAnimationFrame(()=>el.classList.add('show'));clearTimeout(this._bt);this._bt=setTimeout(()=>el.classList.remove('show'),4200);}
}
/* commit: mutate shared state, repaint both phones, optionally notify the other side */
function commit(fn,notify){fn();Object.values(APPS).forEach(a=>a.refresh());
 if(notify){const a=APPS[notify.to];if(a){S.updates[notify.to].unshift({ic:notify.ic||'bell',t:notify.t,s:notify.s,go:notify.go,at:'now',fresh:true});a.refresh();a.banner(notify.t,notify.s,notify.go)}}
 progress();}
function flashReveal(el){if(REVEAL)return;el.classList.add('reveal');setTimeout(()=>el.classList.remove('reveal'),600)}

/* ---------- shared UI helpers ---------- */
const SB=(inv)=>`<div class="sb${inv?' inv':''}"><span>9:41</span><span class="ic"><svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true"><rect x="0" y="8" width="3" height="4" rx="1" fill="currentColor"/><rect x="5" y="5.5" width="3" height="6.5" rx="1" fill="currentColor"/><rect x="10" y="3" width="3" height="9" rx="1" fill="currentColor"/><rect x="15" y="0" width="3" height="12" rx="1" fill="currentColor"/></svg><svg width="27" height="13" viewBox="0 0 27 13" aria-hidden="true"><rect x=".5" y=".5" width="23" height="12" rx="3.5" fill="none" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="18" height="9" rx="2" fill="currentColor"/><rect x="24.5" y="4.5" width="2" height="4" rx="1" fill="currentColor" opacity=".4"/></svg></span></div>`;
const coachAv=(c='')=>S&&S.coach&&S.coach.photo===false?`<span class="av sand ${c}">${esc((S.coach.name||'?').trim().split(/\s+/).map(x=>x[0]).slice(0,2).join('').toUpperCase()||'?')}</span>`:`<span class="av ${c}"><img src="assets/coach.jpg" alt=""></span>`;
const stuAv=(s,c='')=>`<span class="av ${s.cls} ${c}">${esc(s.ini)}</span>`;
const H0=(title,eyebrow,right='')=>`<div class="h0"><div><div class="eyebrow">${eyebrow||'&nbsp;'}</div><h1 class="t disp" style="margin:0">${title}</h1></div><div style="display:flex;gap:10px;align-items:center">${right}</div></div>`;
const H1=(title='',right='',opt={})=>`<div class="h1">${opt.noback?'<span style="width:40px"></span>':`<button class="cbtn ${opt.glass?'glass':''}" data-back aria-label="Back">${ic(opt.x?'x':'back',20,2.2)}</button>`}<div class="tt">${title}</div><div class="r">${right||'<span style="width:40px"></span>'}</div></div>`;
const ABAR=(a,b)=>`<div class="abar">${a||''}${b||''}</div>`;
const SHEET=(title,body,cta,opt={})=>`<div class="sheet"><div class="grab"></div><div class="sh">${opt.back?`<button class="cbtn" data-act="${opt.back}" aria-label="Back">${ic('back',18,2.2)}</button>`:`<button class="cbtn" data-close aria-label="Close">${ic('x',18,2.2)}</button>`}<div class="tt">${title}</div><div class="step">${opt.step||''}</div></div><div class="sbody">${body}</div>${cta?`<div class="cta">${cta}</div>`:''}</div>`;
const chip=(t,c='mute')=>`<span class="chip ${c}">${t}</span>`;
const payChip=l=>({unpaid:l.status==='done'?chip('Unpaid','due'):chip(S.offers.find(o=>o.id===l.offer)?.pay==='now'?'Pay now':'Pay after','mute'),requested:chip('Payment requested','due'),claimed:chip('Paid · to confirm'+(l.method?' · '+l.method:''),'due'),paid:chip('Paid','ok'),direct:chip('Paid directly'+(l.method?' · '+l.method.toLowerCase():''),'ok'),package:chip('Package credit','ok'),free:chip('Free','mute')}[l.pay]);
const stChip=l=>({confirmed:chip('Confirmed','ok'),requested:chip('Requested','mute'),done:chip('Done','ok'),cancelled:chip('Cancelled','red')}[l.status]);
const placeDot=id=>`<span class="dot" style="background:${place(id).color}"></span>`;
const course=(h=214,v='dusk',fx=300,sx=318)=>{const sky={sunset:['#f3c8a0','#ee8a45'],day:['#e9e1d4','#d9cbb6'],dusk:['#f0b386','#d8692a']}[v];const id='g'+Math.random().toString(36).slice(2,7);
 return `<svg class="bg" viewBox="0 0 390 ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient><linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset=".35" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#0b1f14" stop-opacity=".8"/></linearGradient></defs><rect width="390" height="${h}" fill="url(#${id})"/><circle cx="${sx}" cy="${h*.3}" r="40" fill="#ee7a2f"/><path d="M0 ${h*.55} C 90 ${h*.45}, 170 ${h*.5}, 250 ${h*.56} S 360 ${h*.5}, 390 ${h*.48} V ${h} H0z" fill="#265a3d"/><path d="M0 ${h*.7} C 120 ${h*.6}, 230 ${h*.66}, 390 ${h*.62} V ${h} H0z" fill="#1f4a32"/><ellipse cx="${fx}" cy="${h*.78}" rx="70" ry="10" fill="#2f7a4f" opacity=".7"/><path d="M${fx} ${h*.78} V ${h*.42}" stroke="#1b1917" stroke-width="3"/><path d="M${fx+2} ${h*.42} l30 8 -30 8z" fill="#d9651c"/><rect width="390" height="${h}" fill="url(#${id}f)"/></svg>`};
const tabbar=(role,on,badges={})=>{const tabs=role==='coach'?[['Today','sun','c.today'],['Schedule','cal','c.schedule'],['Students','users','c.students'],['Inbox','msg','c.inbox'],['Money','wallet','c.money']]:[['Home','home','g.home'],['Lessons','cal','g.lessons'],['Performance','perf','g.perf'],['Inbox','msg','g.inbox']];
 return `<nav class="tabbar" aria-label="Tabs">${tabs.map(([n,i,id])=>n===on?`<button class="tab on" aria-current="page" data-act="scrolltop">${ic(i,20,2)}<span>${n}</span></button>`:`<button class="tab" data-tab="${id}" aria-label="${n}">${ic(i,22,1.8)}${badges[n]?`<span class="badge">${badges[n]}</span>`:''}</button>`).join('')}</nav>`};
ACT.scrolltop=(a,_,L)=>{const s=L.el.querySelector('.scroll-y');if(s&&s.scrollTop>0)s.scrollTo({top:0,behavior:'smooth'})};
const qr=()=>{let h='';const seedq='1110111011110001010101101011101110101100010001011110101011111011010110011100101011110100110101011101011100010111010111011110101';for(let i=0;i<121;i++){const r=Math.floor(i/11),c=i%11;const corner=(r<3&&c<3)||(r<3&&c>7)||(r>7&&c<3);const on=corner?!(r%2===1&&(c%2===1||c===9)&&!(r===1&&(c===1||c===9))):seedq[i]==='1';h+=`<i class="${on?'':'o'}"></i>`}return `<div class="qr" aria-label="QR code">${h}</div>`};

/* ---------- flows (guide) ---------- */
const FLOWS=[
 {k:'c',t:'Coach sign-up',d:'Welcome → what you get → photo and name → how → who → what → save → live → invite → Today',start:['coach','c.welcome'],prep:()=>{const c=S.coach;c.onb=null;c.mode=null;c.who=[];c.help=[]},steps:[['c.welcome','Welcome'],['c.hi','Hi, coach'],['c.value','What you get'],['c.obName','Photo and name'],['c.obMode','How you coach'],['c.obWho','Who you coach'],['c.obHelp','What you help with'],['c.obSave','Save your page'],['c.obThanks','Thank you'],['c.obLive','Meet Coach Chiragh'],['c.obInvite','Invite'],['c.today','Today: checklist']]},
 {k:'g',prep:()=>{stu('sk').status='invited';const g=S.golfer;g.joined=false;g.level=null;g.goals=[];g.onb=null;S.justJoined=null},t:'Golfer sign-up by invite',d:'Coach’s text → hello → name → game → goals → join → thank you → their goal',start:['golfer','g.landing'],steps:[['g.landing','Invite link'],['g.hi','Hello'],['g.ob0','Name and birthday'],['g.ob1','Your game'],['g.ob2','Your goals'],['g.gSave','Join + account'],['g.gThanks','Thank you'],['g.obDone','Here’s to…']]},
 {k:'g',prep:()=>{stu('sk').status='invited';const g=S.golfer;g.joined=false;g.level=null;g.goals=[];g.onb=null;S.justJoined=null},t:'Golfer sign-up with a code',d:'No link: welcome → hello → coach code → name → game → goals → join → thank you',start:['golfer','g.start'],steps:[['g.start','Welcome'],['g.hi','Hello'],['g.code','Coach code'],['g.ob0','Name and birthday'],['g.ob1','Your game'],['g.ob2','Your goals'],['g.gSave','Join + account'],['g.gThanks','Thank you'],['g.obDone','Here’s to…']]},
 {k:'b',prep:()=>{stu('sk').status='invited';S.golfer.joined=false;S.justJoined=null},t:'Pairing a student',d:'Coach shares a code → golfer joins',start:['both','c.invite','g.landing'],steps:[['c.invite','Coach: invite sheet'],['g.landing','Golfer: link opens'],['g.hi','Hello'],['g.ob0','Name'],['g.gSave','Join Chiragh?'],['g.home','Golfer home'],['c.students','Coach sees “joined”']]},
 {k:'g',t:'Book a live lesson',d:'Profile → lesson & place → time → confirm',start:['both','c.today','g.coach'],steps:[['g.coach','Coach profile (L1)'],['g.book','Book sheet (L2)'],['g.lesson','Lesson page'],['c.lesson','Coach approves']]},
 {k:'c',t:'Run the day',d:'Today → join call → finish → note + payment',start:['coach','c.today'],steps:[['c.today','Today'],['call','Online call (L3)'],['c.finish','Finish lesson'],['c.student','Student ledger']]},
 {k:'c',t:'Add a lesson & availability',d:'Schedule → add → one set of weekly hours',start:['coach','c.schedule'],steps:[['c.schedule','Schedule'],['c.addLesson','Add lesson'],['c.lesson','Lesson page'],['c.availability','Availability'],['c.change','Move or cancel']]},
 {k:'b',t:'Request payment → golfer pays',d:'Money → request → golfer pays → ledgers match',start:['both','c.money','g.home'],steps:[['c.money','Money'],['c.request','Request sheet'],['g.pay','Golfer pays'],['g.payments','Golfer ledger'],['c.markPaid','Mark paid directly'],['c.payouts','Weekly payouts']]},
 {k:'b',t:'Swing review with demo clip',d:'Golfer sends → coach records + demo → golfer watches',start:['both','c.inbox','g.swings'],steps:[['g.swings','Swings'],['g.capture','Filming guide'],['g.send','Send for review'],['c.reviewReq','Coach: request'],['c.studio','Studio: voice-over'],['c.demo','Add demo clip'],['c.reviewSend','Review & send'],['g.reply','Golfer: reply + demo']]},
 {k:'g',t:'Analyse my own swing',d:'Analyser with drawing tools',start:['golfer','g.swings'],steps:[['g.capture','Filming guide'],['g.analyse','Analyser (L3)']]},
 {k:'g',t:'Compare two swings',d:'Side by side or stacked → line up → link',start:['golfer','g.compare'],steps:[['g.compare','Compare (L3)']]},
 {k:'c',t:'Set up how you get paid',d:'UK coach: directly (bank, SumUp link with Apple Pay) and/or in the app',start:['coach','c.today'],steps:[['c.getPaid','How you get paid'],['c.directPay','Directly: add bank, SumUp…'],['c.payoutSetup','In the app: payouts']]},
 {k:'b',t:'Pay the coach directly',d:'Golfer pays by UPI in one tap → says paid → coach confirms',start:['both','c.money','g.home'],prep:()=>{const l=lesson('L9');if(l)l.pay='requested';if(!S.coach.direct.length)S.coach.direct=JSON.parse(JSON.stringify(DIRECT_SEED[S.coach.cc]))},steps:[['g.pay','Pay sheet · directly'],['c.confirmPay','Coach: did it arrive?'],['c.directPay','Coach: how golfers pay you']]},
 {k:'b',t:'Start a monthly plan',d:'Golfer subscribes → books from the plan → coach sees it',start:['both','c.offers','g.coach'],steps:[['g.offer','Plan page'],['g.plan','Your plan: what’s left'],['g.book','Book · included in plan'],['g.planCancel','Pause or cancel'],['c.offerEdit','Coach: build a plan']]},
 {k:'b',t:'Offers: show what you get',d:'Coach builds an offer with a sample → golfer reads it and books',start:['both','c.offers','g.coach'],steps:[['c.offers','Coach: offers'],['c.offerEdit','Edit offer: included + sample'],['c.offerPreview','Preview as golfer'],['g.coach','Golfer: offer cards'],['g.offer','Offer page'],['g.book','Book it']]},
 {k:'c',t:'Send a video lesson',d:'Coach records a drill → lands in golfer Swings',start:['both','c.student','g.swings'],sp:{id:'sk'},steps:[['c.videoLesson','Video lesson sheet'],['g.video','Golfer watches']]},
 {k:'g',t:'Change, cancel, rate',d:'Lesson → change sheet → chat event',start:['golfer','g.lessons'],steps:[['g.lessons','Lessons'],['g.lesson','Lesson page'],['g.change','Change sheet'],['g.rate','Rate a lesson'],['chat','Chat with events']]},
 {k:'c',t:'Profile, places & offers',d:'Hub → preview as golfer → edit offers',start:['coach','c.hub'],steps:[['c.hub','Profile hub'],['c.preview','Preview as golfer'],['c.places','Places'],['c.offers','Offers & prices'],['c.offerEdit','Edit an offer'],['c.reviews','Reviews & replies']]},
 {k:'g',t:'Book a range bay',d:'Home → Zen Golf → book practice or a lesson → pass → move or cancel',start:['golfer','g.ranges'],steps:[['g.ranges','Range list'],['g.range','Venue page'],['g.rbook','Book: what, when, pay'],['g.bay','Bay pass']]},
 {k:'g',t:'Profile, payments, coming soon',d:'Avatar → profile → payments → notify me',start:['golfer','g.profile'],steps:[['g.profile','Profile'],['g.payments','Payments'],['soon','Coming soon']]},
];
const VISITED={coach:new Set(),golfer:new Set()};
function visit(role,id){VISITED[role].add(id);progress()}
function progress(){FLOWS.forEach((f,i)=>{const el=$('#flow'+i);if(!el)return;let n=0;f.steps.forEach(([id],j)=>{const d=VISITED.coach.has(id)||VISITED.golfer.has(id);if(d)n++;const li=el.querySelectorAll('li')[j];if(li)li.classList.toggle('done',d)});el.querySelector('.prog').textContent=n+'/'+f.steps.length})}
function buildGuide(){const g=$('#guide');const sec={c:'Coach',g:'Golfer',b:'Coach ↔ golfer'};
 g.innerHTML=`<h2>Flows</h2><p class="gl">Pick a flow to jump to its first screen, then tap through. Tap anywhere that isn't a button to see what's tappable. Both phones share one set of data, so what one side does shows up on the other.</p>`+
 ['b','c','g'].map(k=>`<div class="gsec">${sec[k]}</div>`+FLOWS.map((f,i)=>f.k!==k?'':`<div class="flow ${f.k}" id="flow${i}"><button data-flow="${i}"><span class="fi">${ic(f.k==='c'?'users':f.k==='g'?'flag':'refresh',16,2)}</span><span class="grow"><span class="ft" style="display:block">${f.t}</span><span class="fd" style="display:block">${f.d}</span></span><span class="prog">0/${f.steps.length}</span></button><ol>${f.steps.map(s=>`<li>${s[1]}</li>`).join('')}</ol></div>`).join('')).join('')+
 `<div class="gsec">Prototype</div><button class="btn ghost w" id="resetall">${ic('refresh',18,2)}Reset all data</button>`;
 g.addEventListener('click',e=>{const b=e.target.closest('[data-flow]');if(b){startFlow(+b.dataset.flow);return}});
 $('#resetall').onclick=()=>{seed();VISITED.coach.clear();VISITED.golfer.clear();APPS.coach.reset('c.today');APPS.golfer.reset('g.home');progress()};
 progress();}
function startFlow(i){const f=FLOWS[i];if(f.prep)f.prep();$$('.flow').forEach(x=>x.classList.remove('open'));$('#flow'+i).classList.add('open');
 const [who,a,b]=f.start;
 if(who==='coach'||who==='both'){const id=a;APPS.coach.reset(SCREENS[id].lvl==='tab'?id:'c.today');if(SCREENS[id].lvl!=='tab')APPS.coach.open(id,f.sp||{})}
 if(who==='golfer'){APPS.golfer.reset(SCREENS[a].lvl==='tab'?a:'g.home');if(SCREENS[a].lvl!=='tab')APPS.golfer.open(a,f.sp||{})}
 if(who==='both'){const id=b;if(SCREENS[id].lvl==='tab'||SCREENS[id].lvl==='full'&&!SCREENS[id].tabbed)APPS.golfer.reset(SCREENS[id].lvl==='tab'?id:'g.home');if(SCREENS[id].lvl!=='tab')APPS.golfer.open(id,{})}
 const view=who==='both'?'both':who;setView(view,true);if(innerWidth<1100)$('#guide').classList.remove('open');}
