/* ================= RANGE BAYS (golfer) =================
   Brought over from v1 (src/9.js, Hamoni Golf Camp) and extended with Zen Golf Range & Academy.
   Hamoni prices: hamonigolf.com pricing (before 18% GST), as in v1. Closed Mondays.
   Zen Golf prices: Zen's published pay-and-play passes (Mon–Fri / Sat–Sun), entry and green fee included.
   Bay numbers, free bays and ratings are sample data. Prices always show in rupees: the ranges are in Gurugram. */
const inr=n=>'₹'+Number(n).toLocaleString('en-IN');
const RANGES={
 zen:{id:'zen',name:'Zen Golf Range & Academy',short:'Zen Golf',area:'Sector 59, Gurugram',addr:'SEZ Road, near Ascendas IT Park, Alahawas, Sector 59, Gurugram',near:'Off Golf Course Extension Road, near Optum',
  img:null,featured:true,hours:'6 AM – 9 PM · every day',open:6,last:20,closed:[],gst:false,cap:16,tags:['Mini-course range','11 acres','Floodlit'],from:700,fromNote:'/ 30 min · balls & club incl.',
  about:'An independent driving range laid out like a mini-course over eleven acres, with covered bays, grass tees, a short-game area and the Birdie & Brekkie café.',
  groups:[['Play',['par3','birdie','eagle']],['Play + coaching',['chip','fairway','hio']],['Bring friends',['g3','g4','g6']]],
  opts:{par3:{n:'Par 3',s:'30 min · 1 bucket · 1 club',p:[700,800],dur:30},
   birdie:{n:'Birdie',s:'60 min · 2 buckets · 1 club',p:[800,900],dur:60,pop:true},
   eagle:{n:'Eagle',s:'90 min · 3 buckets · 1 club',p:[900,1000],dur:90},
   chip:{n:'Chip Shot',s:'15 min coaching · 1 bucket · 1 club',p:[1090,1190],dur:30,coach:15},
   fairway:{n:'Fairway Drive',s:'25 min coaching · 1 bucket · 1 club',p:[1290,1390],dur:45,coach:25},
   hio:{n:'Hole-in-One',s:'35 min coaching · 1 bucket · 1 club',p:[1490,1590],dur:45,coach:35},
   g3:{n:'Group Fun · 3',s:'60 min · 3 people · 3 buckets · 3 clubs',p:[1600,1700],dur:60,ppl:3},
   g4:{n:'Group Fun · 4',s:'90 min · 4 people · 4 buckets · 4 clubs',p:[2000,2100],dur:90,ppl:4},
   g6:{n:'Group Fun · 6',s:'90 min · 6 people · 6 buckets · 6 clubs',p:[2900,3000],dur:90,ppl:6}},
  adds:{},
  rates:[['Par 3 · 30 min','1 bucket, 1 club','₹700 / ₹800'],['Birdie · 60 min','2 buckets, 1 club','₹800 / ₹900'],['Eagle · 90 min','3 buckets, 1 club','₹900 / ₹1,000'],['Chip Shot','15 min coaching, 1 bucket','₹1,090 / ₹1,190'],['Fairway Drive','25 min coaching, 1 bucket','₹1,290 / ₹1,390'],['Hole-in-One','35 min coaching, 1 bucket','₹1,490 / ₹1,590'],['Group Fun','3, 4 or 6 people','from ₹1,600']],
  rateNote:'Mon–Fri / Sat–Sun. Every pass includes entry and green fee.',
  amen:[['flag','Mini-course layout'],['sun','Floodlit bays'],['target','Short-game area'],['users','Kids’ academy · 6+'],['heart','Birdie & Brekkie café'],['tag','Pro shop']]},
 hamoni:{id:'hamoni',name:'Hamoni Golf Camp',short:'Hamoni',area:'Sector 23A, Gurugram',addr:'CK Farm, Carterpuri, Sector 23A, Gurugram',near:'Near Palam Vihar, opposite Maruti Udyog',phone:'+91 96431 51511',
  img:'assets/hamoni.jpg',hours:'6 AM – 10 PM · closed Mondays',open:6,last:21,closed:[1],gst:true,cap:10,rating:'4.8 (228)',tags:['Floodlit','Grass bays','Academy'],from:500,fromNote:'/ person + GST',
  about:'A floodlit practice camp near Palam Vihar with mat and grass bays, a pitch & putt, FlightScope and a full golf academy.',
  groups:[['Bays',['mat','grass','day']]],
  opts:{mat:{n:'Mat bay',s:'Entry · add ball bags',p:[500,500],cap:7,bags:true},
   grass:{n:'Grass bay',s:'Entry · natural grass tee · add ball bags',p:[500,500],cap:3,bags:true},
   day:{n:'Day Pass',s:'All day · unlimited balls, grass bays and the Ace Pen',p:[1000,1000],day:true,elig:'For top-5 amateurs, IGU-ranked juniors and current PGTI, WGAI and IGPL pros. Bring proof at check-in.'}},
  adds:{bags:{n:'Ball bag',s:'50 Srixon balls',p:150},clubs:{n:'Club rental',s:'Per club',p:200}},
  rates:[['Entry','Per person, with your HGC card or the Hamoni app','₹500'],['Day Pass','Unlimited balls, grass bays and the Ace Pen','₹1,000'],['Ball bag','50 Srixon balls','₹150'],['Club rental','Per club','₹200'],['FlightScope','30 min','₹1,500']],
  rateNote:'Plus 18% GST.',
  amen:[['flag','Pitch & putt'],['target','FlightScope'],['sun','Floodlit till 10 PM'],['users','Golf academy'],['tag','Pro shop'],['bolt','Club repair']]}};
const SOON_RANGES=[{id:'dgc',name:'Delhi Golf Club Range',area:'Lodhi Road, New Delhi',from:'₹900 / entry'},{id:'dwarka',name:'DDA Dwarka Range',area:'Sector 24, Dwarka',from:'₹150 / entry'}];

/* ---- dates, slots, prices ---- */
const rDate=d=>iso(addDays(D(2026,11,28),d));
const rWeekend=ds=>[0,6].includes(pdate(ds).getDay());
const rClosed=(r,ds)=>r.closed.includes(pdate(ds).getDay());
const rTimes=(r,o)=>{const out=[];for(let h=r.open;h<=r.last;h++)for(const m of [0,30]){if(h*60+m+(o.dur||30)>(r.last+1)*60)continue;out.push(String(h).padStart(2,'0')+':'+String(m).padStart(2,'0'))}return out};
const rHash=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h};
function rFree(r,oid,ds,t){const o=r.opts[oid];const cap=o.cap||r.cap;const h=+t.slice(0,2),wk=rWeekend(ds);
 const load=(h>=17&&h<=19?.55:h<=7?.35:.15)+(wk?.2:0)+(o.coach?.25:0);
 const mine=S.bays.filter(b=>b.status!=='cancelled'&&b.r===r.id&&b.d===ds&&b.t===t).length;
 return Math.max(0,cap-Math.floor(cap*Math.min(1,load+(rHash(r.id+oid+ds+t)%100)/100*.5))-mine)}
const rPast=(ds,t)=>ds===rDate(0)&&t<='17:15';
const rOpen=(r,oid,ds,t)=>!rClosed(r,ds)&&!rPast(ds,t)&&rFree(r,oid,ds,t)>0;
function rNextSlots(r,oid,n=3){const o=r.opts[oid],out=[];for(let d=0;d<7&&out.length<n;d++){const ds=rDate(d);if(rClosed(r,ds))continue;for(const t of rTimes(r,o)){if(t<'07:00'&&out.length)continue;if(rOpen(r,oid,ds,t)){out.push([ds,t]);if(out.length>=n||out.filter(x=>x[0]===ds).length>=2)break}}}return out}
const rPrice=(r,oid,ds)=>r.opts[oid].p[rWeekend(ds)?1:0];
function rQuote(r,f){const o=r.opts[f.o];const L=[[o.n+(o.day?' · all day':''),rPrice(r,f.o,f.d)]];
 if(o.bags&&f.bags)L.push([`Ball bags × ${f.bags}`,f.bags*r.adds.bags.p]);if(o.bags&&f.clubs)L.push([`Club rental × ${f.clubs}`,f.clubs*r.adds.clubs.p]);
 const sub=L.reduce((a,x)=>a+x[1],0),gst=r.gst?Math.round(sub*.18):0;return {L,sub,gst,total:sub+gst}}
const rDay=ds=>relDay(ds)==='Today'||relDay(ds)==='Tomorrow'?relDay(ds)+', '+fdate(ds).split(' ').slice(1).join(' '):fdate(ds);
const rWhen=b=>b.o==='day'?rDay(b.d)+' · all day':`${rDay(b.d)} · ${ftime(b.t)}`;
const bay=id=>S.bays.find(b=>b.id===id);
const rUpcoming=()=>S.bays.filter(b=>b.status==='confirmed'&&(b.d+(b.t||'23:59'))>=rDate(0)+'17:00').sort((x,y)=>(x.d+(x.t||'')).localeCompare(y.d+(y.t||'')));

/* ---- artwork: Hamoni has a photo; Zen gets an illustrated mini-course until we have one ---- */
const zenArt=(h=220)=>{const id='z'+Math.random().toString(36).slice(2,7);return `<svg class="bg" viewBox="0 0 390 ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfe8dc"/><stop offset="1" stop-color="#b9cdb4"/></linearGradient><linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#0b1f14" stop-opacity=".75"/></linearGradient></defs>
 <rect width="390" height="${h}" fill="url(#${id})"/><path d="M0 ${h*.42} L60 ${h*.3} 120 ${h*.38} 190 ${h*.26} 260 ${h*.36} 330 ${h*.28} 390 ${h*.35} V${h*.5} H0z" fill="#8fa89a" opacity=".7"/>
 <path d="M0 ${h*.5} C 100 ${h*.44}, 220 ${h*.52}, 390 ${h*.46} V ${h} H0z" fill="#3f7d4f"/><path d="M0 ${h*.66} C 130 ${h*.58}, 250 ${h*.64}, 390 ${h*.6} V ${h} H0z" fill="#2f6a42"/>
 ${[[90,.58,34],[200,.55,40],[300,.6,30]].map(([x,y,r])=>`<ellipse cx="${x}" cy="${h*y}" rx="${r}" ry="${r*.28}" fill="#5aa36a"/><path d="M${x} ${h*y} V ${h*y-26}" stroke="#1b1917" stroke-width="2"/><path d="M${x+1} ${h*y-26} l14 4 -14 4z" fill="#ee7a2f"/>`).join('')}
 
 <rect width="390" height="${h}" fill="url(#${id}f)"/></svg>`};
const rCover=(r,h)=>r.img?`<img class="bg" src="${r.img}" alt="" style="object-fit:cover;object-position:center 65%">`:zenArt(h);

/* ---- list ---- */
const rCard=r=>`<div class="rcard"><button class="rimg" ${goA('g.range',{id:r.id})} aria-label="${esc(r.name)}">${rCover(r,190)}<span class="rtop">${r.featured?`<span class="chip solid">${ic('star',12)} Featured</span>`:`<span class="chip dark">${ic('check',12,2.6)} Book on Fore!</span>`}</span><span class="rnm"><span class="disp" style="font-size:24px;display:block">${esc(r.name)}</span><span style="font-size:13.5px;opacity:.92;display:flex;gap:5px;align-items:center">${ic('pin',13,2)}${esc(r.area)}${r.rating?` · ${ic('star',12)} ${r.rating}`:''}</span></span></button>
 <div class="rfoot"><span class="grow"><span class="pills" style="gap:6px">${r.tags.slice(0,2).map(t=>chip(esc(t))).join('')}</span><span class="t2" style="display:block;margin-top:6px">From <b style="color:var(--ink)">${inr(r.from)}</b> ${esc(r.fromNote)}</span></span><button class="btn sm" ${goA('g.rbook',{r:r.id})}>Book</button></div></div>`;
def('g.ranges',{code:'NG30',name:'Book a range bay',note:'L1 from Home. Ranges you can book on Fore! first, then ones coming soon with a waitlist. Your next bay sits on top.',
 render(a){const nx=rUpcoming()[0];
  return SB()+H1('Range bays')+SCROLL(`<div class="pad"><h1 class="disp" style="font-size:30px;margin:4px 4px 2px">Book a range bay</h1><p class="t2" style="margin:0 4px 14px">Practice between lessons · Gurugram</p>
  ${nx?`<button class="card rnext" ${goA('g.bay',{id:nx.id})}><span class="ico o">${ic('target',20,2)}</span><span class="grow" style="text-align:left"><span class="t3" style="display:block">Your next bay</span><span class="t1" style="display:block">${rWhen(nx)}</span><span class="t2" style="display:block">${esc(RANGES[nx.r].opts[nx.o].n)} · ${esc(RANGES[nx.r].short)}</span></span>${CHEV}</button>`:''}
  <div class="lbl" style="margin-top:${nx?16:4}px">Bookable now</div><div class="listgap">${Object.values(RANGES).map(rCard).join('')}</div>
  <div class="lbl" style="margin-top:18px">Coming to Fore! soon</div><div class="card tight">${SOON_RANGES.map(s=>rowS(`<span class="ico sm">${ic('pin',16,2)}</span>`,esc(s.name),esc(s.area)+' · '+s.from,`<button class="btn sm ${S.rwait[s.id]?'line':'ghost'}" data-act="rWait" data-arg="${s.id}">${S.rwait[s.id]?'On the list':'Waitlist'}</button>`)).join('')}</div>
  <p class="t3" style="margin:12px 4px">Prices are what the range charges. Fore! adds no booking fee.</p></div>`,102,'')}});
ACT.rWait=(a,id)=>{S.rwait[id]=!S.rwait[id];a.refresh();a.toast(S.rwait[id]?'We’ll tell you when it opens':'Removed from the waitlist')};

/* ---- venue ---- */
def('g.range',{code:'NG31',name:'Range',note:'L1 venue page: when you can go, what it costs, what’s there. Book a bay stays in the action bar.',
 render(a,p){const r=RANGES[p.id];const first=Object.keys(r.opts)[0];const nxt=rNextSlots(r,first==='mat'?'mat':'birdie');const saved=S.rsaved[r.id];
  return `<div class="scroll-y pb-bar"><div class="rhero">${rCover(r,300)}<div class="in"><div class="eyebrow" style="color:#ffffffd9">Driving range · ${esc(r.area)}</div><h1 class="disp" style="font-size:32px;margin:2px 0 0">${esc(r.name)}</h1></div></div>
  <div class="pad" style="margin-top:14px"><div class="pills" style="gap:6px">${r.rating?chip(ic('star',12)+' '+r.rating,'solid'):''}${r.tags.map(t=>chip(esc(t))).join('')}</div>
  <p style="font-size:15px;line-height:1.45;margin:12px 4px 0">${esc(r.about)}</p>
  <div class="cstats"><span>${ic('clock',14,2.2)}${esc(r.hours)}</span></div>
  <div class="sec"><h2 class="disp" style="margin:0;font-size:21px">Next open</h2><span class="t3">${esc(r.opts[first==='mat'?'mat':'birdie'].n)}</span></div>
  <div class="times">${nxt.map(([d,t])=>`<button class="time" style="line-height:1.25" ${goA('g.rbook',{r:r.id,o:first==='mat'?'mat':'birdie',d,t})}><span class="t3" style="display:block;font-weight:600">${relDay(d)==='Today'||relDay(d)==='Tomorrow'?relDay(d):fdate(d).split(' ').slice(0,2).join(' ')}</span>${ftime(t)}</button>`).join('')}</div>
  <div class="sec"><h2 class="disp" style="margin:0;font-size:21px">Prices</h2><span class="t3">${r.gst?'Before GST':'Weekday / weekend'}</span></div>
  <div class="card tight">${r.rates.map(([n,s,pr])=>rowS(`<span class="ico sm">${ic('tag',15,2)}</span>`,esc(n),esc(s),`<span class="t1" style="white-space:nowrap">${pr}</span>`)).join('')}</div><p class="t3" style="margin:8px 4px 0">${esc(r.rateNote)}</p>
  <div class="sec"><h2 class="disp" style="margin:0;font-size:21px">At the range</h2></div><div class="pills">${r.amen.map(([i,n])=>chip(ic(i,13,2)+' '+esc(n))).join('')}</div>
  <div class="sec"><h2 class="disp" style="margin:0;font-size:21px">Getting there</h2></div>
  <div class="card" style="display:flex;gap:12px;align-items:center"><span class="ico">${ic('pin',18,2)}</span><span class="grow"><span class="t1" style="display:block">${esc(r.addr)}</span><span class="t2" style="display:block">${esc(r.near)}</span></span><button class="btn sm ghost" data-act="toastMsg" data-arg="Opens Maps">Directions</button></div>
  <p class="t3" style="margin:14px 4px 0">Free to cancel until 2 hours before. Bay numbers are given at check-in.</p></div></div>
  <div class="ohdr">${SB()}${H1(esc(r.short),`<button class="cbtn glass" data-act="toastMsg" data-arg="Link to ${esc(r.short)} copied" aria-label="Share">${ic('share',19,2)}</button><button class="cbtn glass ${saved?'on':''}" data-act="rSave" data-arg="${r.id}" aria-label="Save">${ic(saved?'heartf':'heart',19,2)}</button>`,{glass:true})}</div>
  ${ABAR(r.phone?`<button class="btn ghost" data-act="toastMsg" data-arg="Calling ${r.phone}">${ic('phone',18,2)}Call</button>`:`<button class="btn ghost" data-act="toastMsg" data-arg="Opens Maps">${ic('pin',18,2)}Directions</button>`,`<button class="btn" ${goA('g.rbook',{r:r.id})}>Book a bay</button>`)}`}});
ACT.rSave=(a,id)=>{S.rsaved[id]=!S.rsaved[id];a.refresh();a.toast(S.rsaved[id]?'Saved to your ranges':'Removed from saved')};

/* ---- book sheet: what → when → review and pay ---- */
const rFirstOpen=(r,oid,from=0)=>{for(let d=from;d<7;d++){const ds=rDate(d);if(rClosed(r,ds))continue;if(r.opts[oid].day)return [ds,null];const t=rTimes(r,r.opts[oid]).find(t=>t>='07:00'&&rOpen(r,oid,ds,t))||rTimes(r,r.opts[oid]).find(t=>rOpen(r,oid,ds,t));if(t)return [ds,t]}return [rDate(1),'07:00']};
def('g.rbook',{lvl:'sheet',code:'NG32',name:'Book a bay',note:'L2: what you want → day and time → review and pay. Hamoni adds 18% GST; Zen passes already include balls and a club.',
 init:(p)=>{const r=RANGES[p.r];const mv=p.move&&bay(p.move);const o=mv?mv.o:p.o||(r.id==='hamoni'?'mat':'birdie');const [d,t]=p.d?[p.d,p.t]:mv?[mv.d,mv.t]:rFirstOpen(r,o,1);
  return {step:mv?2:p.d?3:1,o,d,t,bags:mv?mv.bags:(r.opts[o].bags?2:0),clubs:mv?mv.clubs:0,pay:'upi',ok:false}},
 render(a,p,f){const r=RANGES[p.r],o=r.opts[f.o],mv=p.move&&bay(p.move);
  const sum=`<div class="summary"><div class="k">${r.img?`<img src="${r.img}" alt="" style="width:20px;height:20px;border-radius:6px;object-fit:cover;flex:none">`:ic('flag',17,2)}<span><b>${esc(r.name)}</b></span></div><div class="k">${ic('target',17,2)}<span>${esc(o.n)} · ${esc(o.s)}</span></div>${f.step>2?`<div class="k">${ic('clock',17,2)}<span><b>${o.day?rDay(f.d)+' · all day':rDay(f.d)+' · '+ftime(f.t)}</b></span></div>`:''}</div>`;
  if(f.step===1)return SHEET('Book a bay',r.groups.map(([g,ids])=>`<div class="lbl" style="margin-top:${g===r.groups[0][0]?4:16}px">${g}</div>${ids.map(id=>{const x=r.opts[id];const pr=x.p[0]===x.p[1]?inr(x.p[0]):inr(rPrice(r,id,f.d));return `<button class="opt ${f.o===id?'on':''}" data-act="rOpt" data-arg="${id}"><span class="radio ${f.o===id?'on':''}"></span><span class="grow"><span class="t1" style="display:block">${esc(x.n)}${x.pop?' '+chip('Most booked','ok'):''}</span><span class="t2" style="display:block">${esc(x.s)}</span></span><span class="t1" style="white-space:nowrap">${pr}</span></button>`}).join('')}`).join('')+
   (r.id==='zen'?`<p class="t3" style="margin:12px 4px 0">Weekend prices are ₹100 more. Every pass includes entry, green fee and a rental club.</p>`:`<p class="t3" style="margin:12px 4px 0">Prices before 18% GST. Bring your HGC card or show the Hamoni app at the desk.</p>`),
   `<button class="btn w" data-set="step=2">Continue</button>`,{step:mv?'':'1 of 3'});
  if(f.step===2){const days=Array.from({length:7},(_,i)=>rDate(i));const times=o.day?[]:rTimes(r,o);const parts=[['Morning',t=>t<'12:00'],['Afternoon',t=>t>='12:00'&&t<'17:00'],['Evening',t=>t>='17:00']];
   return SHEET(mv?'Move your bay':'When?',sum+`<div class="lbl">${MON[pdate(days[0]).getMonth()]===MON[pdate(days[6]).getMonth()]?MON[pdate(days[0]).getMonth()]:'Nov – Dec'}</div><div class="days">${days.map(d=>{const dt=pdate(d),cl=rClosed(r,d);return `<button class="day ${f.d===d?'on':''} ${cl?'off':''}" ${cl?'disabled aria-disabled="true"':`data-act="rDayPick" data-arg="${d}"`}><span class="d1" style="display:block">${d===rDate(0)?'Today':DOW[dt.getDay()]}</span><span class="d2" style="display:block">${dt.getDate()}</span></button>`}).join('')}</div>
   ${rClosed(r,f.d)?`<div class="card" style="margin-top:12px;text-align:center"><div class="t1">${esc(r.short)} is closed on ${DOW[pdate(f.d).getDay()]}days</div></div>`:o.day?`<div class="card" style="margin-top:12px;display:flex;gap:12px;align-items:center"><span class="ico o">${ic('sun',20,2)}</span><span class="grow"><span class="t1" style="display:block">All day, ${rDay(f.d)}</span><span class="t2" style="display:block">Come any time from 6 AM · any mat or grass bay</span></span></div><p class="t3" style="margin:10px 4px 0">${esc(o.elig)}</p>`:
    parts.map(([n,fn])=>{const ts=times.filter(t=>fn(t)&&!rPast(f.d,t));if(!ts.length)return '';return `<div class="lbl">${n}</div><div class="times">${ts.map(t=>{const op=rOpen(r,f.o,f.d,t),left=op?rFree(r,f.o,f.d,t):0;return `<button class="time ${f.t===t?'on':''} ${op?'':'off'}" ${op?`data-set="t=${t}"`:'disabled aria-disabled="true"'} style="line-height:1.2">${ftime(t)}<span class="t3" style="display:block;font-size:11px;font-weight:600;${f.t===t?'color:inherit;opacity:.8':''}">${op?(left<=2?left+' left':'Open'):rPast(f.d,t)?'Past':'Full'}</span></button>`}).join('')}</div>`}).join('')}
   ${o.dur&&!o.day?`<p class="t3" style="margin:14px 4px 0;display:flex;gap:6px;align-items:center">${ic('clock',14,2)}${o.dur} min from your start time${o.coach?' · coaching starts when you arrive':''}</p>`:r.id==='hamoni'&&!o.day?`<p class="t3" style="margin:14px 4px 0">Book your arrival time. Stay as long as your balls last.</p>`:''}`,
   `<button class="btn w" ${rClosed(r,f.d)||(!o.day&&!rOpen(r,f.o,f.d,f.t))?'disabled':''} data-set="step=3">${rClosed(r,f.d)?'Pick another day':o.day?'Continue · '+rDay(f.d):rOpen(r,f.o,f.d,f.t)?'Continue · '+rDay(f.d)+', '+ftime(f.t):'Pick a time'}</button>`,{step:mv?'':'2 of 3',back:mv?undefined:'rBack'})}
  if(f.step===3){const q=rQuote(r,f);const old=mv?mv.total:0;
   return SHEET(mv?'Confirm the move':'Review and pay',sum+(o.bags?`<div class="lbl">Make it a session</div><div class="card tight">${['bags','clubs'].map(k=>{const ad=r.adds[k];return rowS(`<span class="ico sm">${ic(k==='bags'?'target':'flag',15,2)}</span>`,`${ad.n} · ${inr(ad.p)}`,ad.s,`<span class="stepper"><button data-act="rAdd" data-arg="${k}:-1" aria-label="Fewer" ${f[k]?'':'disabled'}>−</button><b>${f[k]}</b><button data-act="rAdd" data-arg="${k}:1" aria-label="More">+</button></span>`)}).join('')}</div>`:'')+
   `<div class="lbl">Price</div><div class="card"><div class="qt">${q.L.map(([n,v])=>`<div><span>${esc(n)}</span><span>${inr(v)}</span></div>`).join('')}${r.gst?`<div class="mute"><span>GST 18%</span><span>${inr(q.gst)}</span></div>`:''}<div class="tot"><span>Total</span><span>${inr(q.total)}</span></div>${mv&&q.total!==old?`<div class="mute"><span>${q.total>old?'To pay now':'Refund to you'}</span><span>${inr(Math.abs(q.total-old))}</span></div>`:''}</div></div>
   ${mv&&q.total<=old?'':`<div class="lbl">Pay with</div>${[['upi','UPI','GPay, PhonePe, Paytm','bolt'],['card','Card','Visa •• 4821','card']].map(([k,n,s,i])=>`<button class="opt ${f.pay===k?'on':''}" data-set="pay=${k}"><span class="radio ${f.pay===k?'on':''}"></span><span class="ico sm">${ic(i,16,2)}</span><span class="grow"><span class="t1" style="display:block">${n}</span><span class="t2" style="display:block">${s}</span></span></button>`).join('')}`}
   <p class="t3" style="margin:12px 4px 0">Free to cancel or move until 2 hours before. ${o.day?'Day Pass eligibility is checked at the desk.':''}</p>`,
   `<button class="btn w" data-act="rConfirm">${mv?(q.total>old?'Pay '+inr(q.total-old)+' and move':'Move my bay'):'Pay '+inr(q.total)}</button>`,{step:mv?'':'3 of 3',back:'rBack'})}
  const b=bay(f.id);return SHEET('',`<div class="success"><div class="ok">${ic('check',36,3)}</div><h2 class="disp" style="font-size:30px;margin:0">${mv?'Moved':'You’re booked'}</h2><p class="t2" style="font-size:15px;margin:8px 10px">${esc(o.n)} at ${esc(r.short)} · ${rWhen(b)}. Show your pass at the front desk.</p></div>`,`<button class="btn w" data-act="rViewPass">View pass</button><button class="btn w line" style="margin-top:10px" data-close>Done</button>`)}});
ACT.rOpt=(a,id,L)=>{const r=RANGES[L.p.r];L.f.o=id;const o=r.opts[id];L.f.bags=o.bags?(L.f.bags||2):0;L.f.clubs=o.bags?L.f.clubs:0;if(!o.day&&(!L.f.t||!rOpen(r,id,L.f.d,L.f.t))){const [d,t]=rFirstOpen(r,id,0);L.f.d=d;L.f.t=t}if(o.day&&rClosed(r,L.f.d)){L.f.d=rFirstOpen(r,id,0)[0]}a.paint(L)};
ACT.rDayPick=(a,d,L)=>{const r=RANGES[L.p.r],o=r.opts[L.f.o];L.f.d=d;if(!o.day&&(!L.f.t||!rOpen(r,L.f.o,d,L.f.t))){L.f.t=rTimes(r,o).find(t=>t>=(L.f.t||'07:00')&&rOpen(r,L.f.o,d,t))||rTimes(r,o).find(t=>rOpen(r,L.f.o,d,t))||L.f.t}a.paint(L)};
ACT.rBack=(a,_,L)=>{L.f.step--;a.paint(L)};
ACT.rAdd=(a,arg,L)=>{const [k,n]=arg.split(':');L.f[k]=Math.max(0,Math.min(10,L.f[k]+(+n)));a.paint(L)};
ACT.rConfirm=(a,_,L)=>{const r=RANGES[L.p.r],f=L.f,o=r.opts[f.o],q=rQuote(r,f);const mv=L.p.move&&bay(L.p.move);
 commit(()=>{if(mv){Object.assign(mv,{o:f.o,d:f.d,t:o.day?null:f.t,bags:f.bags,clubs:f.clubs,total:q.total,gst:q.gst});f.id=mv.id}
  else{const id=nid('B');f.id=id;S.bays.push({id,r:r.id,o:f.o,d:f.d,t:o.day?null:f.t,bags:f.bags,clubs:f.clubs,total:q.total,gst:q.gst,pay:f.pay==='upi'?'UPI':'Card',status:'confirmed',code:(r.id==='zen'?'ZEN-':'HGC-')+String(rHash(id+f.d)%9000+1000),bayNo:o.day?null:(r.id==='zen'?'Bay '+(rHash(id)%16+1):(f.o==='grass'?'Grass ':'Mat ')+(rHash(id)%(o.cap||7)+1))})}});
 L.f.step=4;a.paint(L)};
ACT.rViewPass=(a,_,L)=>{const id=L.f.id;a.back();setTimeout(()=>{if(a.top().id==='g.bay')a.refresh();else a.open('g.bay',{id})},300)};

/* ---- bay pass ---- */
def('g.bay',{code:'NG33',name:'Bay pass',note:'L1: the pass you show at the desk. Move or cancel until 2 hours before; after that, call the range.',
 render(a,p){const b=bay(p.id);const r=RANGES[b.r],o=r.opts[b.o];const cx=b.status==='cancelled';
  return SB()+H1('Bay pass','<button class="cbtn" data-act="toastMsg" data-arg="Added to Apple Wallet" aria-label="Add to Wallet">'+ic('wallet',19,2)+'</button>')+`<div class="scroll-y pb-bar" style="top:102px"><div class="pad">
  <div class="rpass ${cx?'cx':''}"><div class="rph">${rCover(r,150)}<div class="in"><span class="eyebrow" style="color:#ffffffd9">${cx?'Cancelled':'Range bay · '+esc(r.short)}</span><span class="disp" style="font-size:26px;display:block">${rWhen(b)}</span></div></div>
   <div class="rpb"><div class="rgrid"><span><span class="t3">Pass</span><b>${esc(o.n)}</b></span><span><span class="t3">Bay</span><b>${b.bayNo||'Any · mat or grass'}</b></span>${o.ppl?`<span><span class="t3">People</span><b>${o.ppl}</b></span>`:''}${o.bags?`<span><span class="t3">Ball bags</span><b>${b.bags}</b></span>`:`<span><span class="t3">Includes</span><b>${esc((o.coach?o.s.split(' · '):o.s.split(' · ').slice(1)).join(', ')||'Unlimited balls')}</b></span>`}${o.dur&&!o.day?`<span><span class="t3">Length</span><b>${o.dur} min</b></span>`:''}<span><span class="t3">Paid</span><b>${inr(b.total)} · ${b.pay}</b></span></div>
   ${cx?'':`<div class="rqr">${qr()}<span class="t2" style="display:block;margin-top:8px">Show this at the front desk</span><b style="letter-spacing:.12em">${b.code}</b></div>`}</div></div>
  <div class="card" style="margin-top:12px;display:flex;gap:12px;align-items:center"><span class="ico">${ic('pin',18,2)}</span><span class="grow"><span class="t1" style="display:block">${esc(r.name)}</span><span class="t2" style="display:block">${esc(r.addr)}</span></span><button class="btn sm ghost" data-act="toastMsg" data-arg="Opens Maps">Directions</button></div>
  ${cx?`<p class="t3" style="margin:12px 4px">Refund of ${inr(b.total)} is on its way to your ${b.pay==='UPI'?'UPI account':'card'} (3–5 working days).</p>`:`<p class="t3" style="margin:12px 4px">Free to move or cancel until 2 hours before. ${o.coach?'Your coach meets you at the academy bays.':''}</p>`}</div></div>
  ${cx?ABAR('',`<button class="btn" ${goA('g.rbook',{r:r.id,o:b.o})}>Book again</button>`):ABAR(`<button class="btn ghost" data-act="rCancel" data-arg="${b.id}">Cancel</button>`,`<button class="btn" ${goA('g.rbook',{r:r.id,move:b.id})}>Move</button>`)}`}});
ACT.rCancel=(a,id)=>{const b=bay(id);commit(()=>{b.status='cancelled'});a.toast('Cancelled · '+inr(b.total)+' refunded',()=>commit(()=>{b.status='confirmed'}))};

/* home card + lessons list entries */
const rangeHomeCard=(top)=>{const nx=rUpcoming()[0];if(!!top!==!!nx)return '';return nx?`<button class="card" style="margin-top:12px;display:flex;gap:12px;align-items:center" ${goA('g.bay',{id:nx.id})}><span class="ico o">${ic('target',20,2)}</span><span class="grow" style="text-align:left"><span class="t3" style="display:block">Range bay · ${esc(RANGES[nx.r].short)}</span><span class="t1" style="display:block">${rWhen(nx)}</span><span class="t2" style="display:block">${esc(RANGES[nx.r].opts[nx.o].n)}${nx.bayNo?' · '+nx.bayNo:''}</span></span>${CHEV}</button>`:
 `<button class="card" style="margin-top:10px;display:flex;gap:12px;align-items:center" data-go="g.ranges"><span class="ico o">${ic('target',20,2)}</span><span class="grow" style="text-align:left"><span class="t1" style="display:block">Book a range bay</span><span class="t2" style="display:block">${Object.values(RANGES).map(r=>r.short).join(' · ')} · practise between lessons</span></span><span class="btn sm">Book</span></button>`};
const rangeLessonRows=seg=>{const list=seg==='up'?rUpcoming():S.bays.filter(b=>!rUpcoming().includes(b)).reverse();if(!list.length)return '';
 return `<div class="lbl" style="margin-top:16px">Range bays</div><div class="card tight">${list.map(b=>row(`<span class="day" style="width:46px;box-shadow:none;background:var(--fill)"><span class="d1" style="display:block">${DOW[pdate(b.d).getDay()]}</span><span class="d2" style="display:block">${pdate(b.d).getDate()}</span></span>`,`${b.t?ftime(b.t):'All day'} · ${esc(RANGES[b.r].opts[b.o].n)}`,esc(RANGES[b.r].name),b.status==='cancelled'?chip('Cancelled','red'):chip('Paid','ok'),goA('g.bay',{id:b.id}))).join('')}</div>`};
