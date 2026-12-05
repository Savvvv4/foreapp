/* ================= RANGE BAYS (golfer) · Zen Golf Range & Academy =================
   Booking flow brought over from v1 (src/9.js). Zen is the one bookable range.
   Prices: Zen's counter boards, effective 1 May 2026, matching the Zen-Prototype repo (Savvvv4/Zen-Prototype):
   pay and play (Zen Card / non-card, weekday / weekend), coaching plans, Beginners' Golf Programme,
   Regular and VIP memberships. GST as applicable (shown here at 18%).
   Bays 1–12 and coach names follow Zen-Prototype. Free bays are sample data. Prices always in rupees. */
const inr=n=>'₹'+Number(n).toLocaleString('en-IN');
const ZEN_COACH={res:[{id:'arjun',n:'Arjun Mehta',ini:'AM'},{id:'leela',n:'Leela Nair',ini:'LN'}],sen:[{id:'vikram',n:'Vikram Suri',ini:'VS'}]};
const ZEN_MEMB=[
 {id:'reg12',tier:'Regular',n:'Annual',p:75000,fam:true,perk:'Entry free · Zen Card rates · resident lessons ₹1,100',ov:{entry:0,lesson:{res1:1100,resG:750}}},
 {id:'reg6',tier:'Regular',n:'6 months',p:45000,perk:'Entry free · Zen Card rates · resident lessons ₹1,100',ov:{entry:0,lesson:{res1:1100,resG:750}}},
 {id:'reg3',tier:'Regular',n:'3 months',p:27000,perk:'Entry free · Zen Card rates',ov:{entry:0}},
 {id:'reg1',tier:'Regular',n:'1 month',p:12000,perk:'Entry free · Zen Card rates',ov:{entry:0}},
 {id:'vip12',tier:'VIP',n:'Annual',p:113299,fam:true,perk:'Entry free · buckets ₹80 · clubs ₹100 · lowest lesson rates',ov:{entry:0,bucket:80,club:100,lesson:{res1:900,resG:650,sen1:3500,senG:1700}}},
 {id:'vip6',tier:'VIP',n:'6 months',p:68199,perk:'Entry free · buckets ₹80 · clubs ₹100 · lowest lesson rates',ov:{entry:0,bucket:80,club:100,lesson:{res1:900,resG:650,sen1:3500,senG:1700}}},
 {id:'vip3',tier:'VIP',n:'3 months',p:40499,perk:'Entry free · buckets ₹90',ov:{entry:0,bucket:90}},
 {id:'vip1',tier:'VIP',n:'1 month',p:18599,perk:'Entry free · buckets ₹90',ov:{entry:0,bucket:90}}];
const ZEN_PACKS=[{id:'res6',o:'res1',n:'6 lessons · Resident coach',p:6000,k:6},{id:'res12',o:'res1',n:'12 lessons · Resident coach',p:10500,k:12},{id:'sen6',o:'sen1',n:'6 lessons · Senior coach',p:21000,k:6},
 {id:'resG6',o:'resG',n:'6 group lessons · Resident coach',p:4000,k:6},{id:'resG12',o:'resG',n:'12 group lessons · Resident coach',p:7000,k:12},{id:'senG6',o:'senG',n:'6 group lessons · Senior coach',p:10800,k:6}];
const ZEN_BEGIN={id:'begin',n:'Beginners’ Golf Programme',p:33900,was:72200,inc:['18 coaching lessons','Pick your own timings','Unlimited practice for 3 months','Equipment provided','Zen Golf club membership for 3 months']};
const RANGES={
 zen:{id:'zen',name:'Zen Golf Range & Academy',short:'Zen Golf',area:'Sector 59, Gurugram',addr:'SEZ Road, near Ascendas IT Park, Alahawas, Sector 59, Gurugram',near:'Off Golf Course Extension Road, near Optum',phone:'+91 96149 71497',
  img:null,featured:true,hours:'Open 7 days · 6 AM – 9 PM',open:6,last:20,closed:[],gst:true,cap:11,tags:['Range that feels like a course','11 acres','Floodlit'],from:300,fromNote:'green fee + GST',
  about:'An independent driving range laid out like a mini-course over eleven acres, with covered bays, grass tees, a short-game area, coaching from resident and senior coaches, and a café.',
  groups:[['Practice',['range','day']],['Lesson · 40 min, one-to-one',['res1','sen1']],['Group lesson · 65 min, up to 3',['resG','senG']]],
  opts:{range:{n:'Range session',s:'Green fee + 50-ball buckets · stay as long as your balls last'},
   day:{n:'Day Pass',s:'All day · unlimited ball buckets',day:true},
   res1:{n:'Resident coach',s:'40 min one-to-one',lesson:1200,dur:40,coach:'res',cap:2},
   sen1:{n:'Senior coach · Class A',s:'40 min one-to-one',lesson:4000,dur:40,coach:'sen',cap:1},
   resG:{n:'Resident coach · group',s:'65 min · per person · up to 3',lesson:800,dur:65,coach:'res',group:true,cap:2},
   senG:{n:'Senior coach · group',s:'65 min · per person · up to 3',lesson:2000,dur:65,coach:'sen',group:true,cap:1}},
  amen:[['flag','Mini-course layout'],['sun','Floodlit bays'],['target','TrackMan bays'],['users','Coaching academy'],['heart','Café'],['tag','Pro shop'],['gift','Parties & corporate events']]}};
const SOON_RANGES=[{id:'dgc',name:'Delhi Golf Club Range',area:'Lodhi Road, New Delhi',from:'₹900 / entry'},{id:'dwarka',name:'DDA Dwarka Range',area:'Sector 24, Dwarka',from:'₹150 / entry'}];

/* ---- dates, slots ---- */
const rDate=d=>iso(addDays(D(2026,11,28),d));
const rWeekend=ds=>[0,6].includes(pdate(ds).getDay());
const rClosed=(r,ds)=>r.closed.includes(pdate(ds).getDay());
const rTimes=(r,o)=>{const out=[];for(let h=r.open;h<=r.last;h++)for(const m of [0,30]){if(h*60+m+(o.dur||30)>(r.last+1)*60)continue;out.push(String(h).padStart(2,'0')+':'+String(m).padStart(2,'0'))}return out};
const rHash=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h};
function rFree(r,oid,ds,t){const o=r.opts[oid];const cap=o.cap||r.cap;const h=+t.slice(0,2),wk=rWeekend(ds);
 const load=(h>=17&&h<=19?.55:h<=7?.35:.15)+(wk?.2:0)+(o.coach?.2:0);
 const mine=S.bays.filter(b=>b.status!=='cancelled'&&b.r===r.id&&b.d===ds&&b.t===t).length;
 return Math.max(0,cap-Math.floor(cap*Math.min(1,load+(rHash(r.id+oid+ds+t)%100)/100*.5))-mine)}
const rPast=(ds,t)=>ds===rDate(0)&&t<='17:15';
const rOpen=(r,oid,ds,t)=>!rClosed(r,ds)&&!rPast(ds,t)&&rFree(r,oid,ds,t)>0;
function rNextSlots(r,oid,n=3){const o=r.opts[oid],out=[];for(let d=0;d<7&&out.length<n;d++){const ds=rDate(d);if(rClosed(r,ds))continue;for(const t of rTimes(r,o)){if(t<'07:00'&&out.length)continue;if(rOpen(r,oid,ds,t)){out.push([ds,t]);if(out.length>=n||out.filter(x=>x[0]===ds).length>=2)break}}}return out}

/* ---- prices: Zen Card holders and members pay less; members' overrides follow Zen-Prototype ---- */
const zMember=()=>S.zen.member&&ZEN_MEMB.find(m=>m.id===S.zen.member);
const zCard=()=>S.zen.card||!!zMember();
const zFees=ds=>{const we=rWeekend(ds)?1:0,c=zCard(),ov=(zMember()||{}).ov||{};
 return {green:ov.entry===0?0:(c?[250,300]:[300,350])[we],greenList:(c?[250,300]:[300,350])[we],bucket:ov.bucket||(c?120:150),day:(c?[790,990]:[990,1190])[we],club:ov.club||200,lesson:id=>(ov.lesson||{})[id]}};
const zLesson=(oid,ds)=>{const o=RANGES.zen.opts[oid];return zFees(ds).lesson(oid)||o.lesson};
function rQuote(r,f){const o=r.opts[f.o],F=zFees(f.d),ppl=o.group?f.ppl:1,L=[];
 if(o.day)L.push(['Day Pass · unlimited buckets',F.day*ppl]);
 else{if(o.lesson){const cr=f.credit&&(S.zen.credits[f.o]||0)>0;L.push([`${o.n} · ${o.dur} min${ppl>1?' × '+ppl:''}`,cr?0:zLesson(f.o,f.d)*ppl,cr?'From your lesson pack':''])}
  L.push([`Green fee${ppl>1?' × '+ppl:''}`,F.green*ppl,F.green===0?'Free with your membership':'']);
  if(f.bags)L.push([`50-ball buckets × ${f.bags}`,f.bags*F.bucket])}
 if(f.clubs)L.push([`Club rental × ${f.clubs}`,f.clubs*F.club]);
 const sub=L.reduce((a,x)=>a+x[1],0),gst=Math.round(sub*.18);return {L,sub,gst,total:sub+gst}}
const zFrom=(oid,ds)=>{const o=RANGES.zen.opts[oid],F=zFees(ds);return o.day?inr(F.day):o.lesson?inr(zLesson(oid,ds))+(o.group?' pp':''):F.green===0?'Free entry':inr(F.green)};
const rDay=ds=>relDay(ds)==='Today'||relDay(ds)==='Tomorrow'?relDay(ds)+', '+fdate(ds).split(' ').slice(1).join(' '):fdate(ds);
const rWhen=b=>b.o==='day'?rDay(b.d)+' · all day':`${rDay(b.d)} · ${ftime(b.t)}`;
const bay=id=>S.bays.find(b=>b.id===id);
const rUpcoming=()=>S.bays.filter(b=>b.status==='confirmed'&&(b.d+(b.t||'23:59'))>=rDate(0)+'17:00').sort((x,y)=>(x.d+(x.t||'')).localeCompare(y.d+(y.t||'')));

/* ---- artwork: an illustrated mini-course until we have a photo ---- */
const zenArt=(h=220)=>{const id='z'+Math.random().toString(36).slice(2,7);return `<svg class="bg" viewBox="0 0 390 ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfe8dc"/><stop offset="1" stop-color="#b9cdb4"/></linearGradient><linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#0b1f14" stop-opacity=".75"/></linearGradient></defs>
 <rect width="390" height="${h}" fill="url(#${id})"/><path d="M0 ${h*.42} L60 ${h*.3} 120 ${h*.38} 190 ${h*.26} 260 ${h*.36} 330 ${h*.28} 390 ${h*.35} V${h*.5} H0z" fill="#8fa89a" opacity=".7"/>
 <path d="M0 ${h*.5} C 100 ${h*.44}, 220 ${h*.52}, 390 ${h*.46} V ${h} H0z" fill="#3f7d4f"/><path d="M0 ${h*.66} C 130 ${h*.58}, 250 ${h*.64}, 390 ${h*.6} V ${h} H0z" fill="#2f6a42"/>
 ${[[90,.58,34],[200,.55,40],[300,.6,30]].map(([x,y,r])=>`<ellipse cx="${x}" cy="${h*y}" rx="${r}" ry="${r*.28}" fill="#5aa36a"/><path d="M${x} ${h*y} V ${h*y-26}" stroke="#1b1917" stroke-width="2"/><path d="M${x+1} ${h*y-26} l14 4 -14 4z" fill="#ee7a2f"/>`).join('')}
 <rect width="390" height="${h}" fill="url(#${id}f)"/></svg>`};
const rCover=(r,h)=>r.img?`<img class="bg" src="${r.img}" alt="" style="object-fit:cover;object-position:center 65%">`:zenArt(h);

/* ---- list ---- */
const rCard=r=>`<div class="rcard"><button class="rimg" ${goA('g.range',{id:r.id})} aria-label="${esc(r.name)}">${rCover(r,190)}<span class="rtop">${r.featured?`<span class="chip solid">${ic('star',12)} Featured</span>`:`<span class="chip dark">${ic('check',12,2.6)} Book on Fore!</span>`}</span><span class="rnm"><span class="disp" style="font-size:24px;display:block">${esc(r.name)}</span><span style="font-size:13.5px;opacity:.92;display:flex;gap:5px;align-items:center">${ic('pin',13,2)}${esc(r.area)}</span></span></button>
 <div class="rfoot"><span class="grow"><span class="pills" style="gap:6px">${r.tags.slice(0,2).map(t=>chip(esc(t))).join('')}</span><span class="t2" style="display:block;margin-top:6px">From <b style="color:var(--ink)">${inr(r.from)}</b> ${esc(r.fromNote)} · lessons from ${inr(1200)}</span></span><button class="btn sm" ${goA('g.rbook',{r:r.id})}>Book</button></div></div>`;
def('g.ranges',{code:'NG30',name:'Book a range bay',note:'L1 from Home. Ranges you can book on Fore! first, then ones coming soon with a waitlist. Your next bay sits on top.',
 render(a){const nx=rUpcoming()[0];
  return SB()+H1('Range bays')+SCROLL(`<div class="pad"><h1 class="disp" style="font-size:30px;margin:4px 4px 2px">Book a range bay</h1><p class="t2" style="margin:0 4px 14px">Practice and lessons between sessions with your coach</p>
  ${nx?`<button class="card rnext" ${goA('g.bay',{id:nx.id})}><span class="ico o">${ic('target',20,2)}</span><span class="grow" style="text-align:left"><span class="t3" style="display:block">Your next booking</span><span class="t1" style="display:block">${rWhen(nx)}</span><span class="t2" style="display:block">${esc(RANGES[nx.r].opts[nx.o].n)} · ${esc(RANGES[nx.r].short)}</span></span>${CHEV}</button>`:''}
  <div class="lbl" style="margin-top:${nx?16:4}px">Bookable now</div><div class="listgap">${Object.values(RANGES).map(rCard).join('')}</div>
  <div class="lbl" style="margin-top:18px">Coming to Fore! soon</div><div class="card tight">${SOON_RANGES.map(s=>rowS(`<span class="ico sm">${ic('pin',16,2)}</span>`,esc(s.name),esc(s.area)+' · '+s.from,`<button class="btn sm ${S.rwait[s.id]?'line':'ghost'}" data-act="rWait" data-arg="${s.id}">${S.rwait[s.id]?'On the list':'Waitlist'}</button>`)).join('')}</div>
  <p class="t3" style="margin:12px 4px">Prices are what the range charges. Fore! adds no booking fee.</p></div>`,102,'')}});
ACT.rWait=(a,id)=>{S.rwait[id]=!S.rwait[id];a.refresh();a.toast(S.rwait[id]?'We’ll tell you when it opens':'Removed from the waitlist')};

/* ---- venue ---- */
const zPriceTbl=(rows)=>`<div class="card"><div class="ztbl"><div class="zh"><span></span><span>Mon–Fri</span><span>Weekends*</span></div>${rows.map(([n,a,b])=>`<div><span>${n}</span><b>${a}</b><b>${b}</b></div>`).join('')}</div></div>`;
def('g.range',{code:'NG31',name:'Range',note:'L1 venue page: when you can go, what it costs, coaching, programmes and memberships. Book stays in the action bar.',
 render(a,p){const r=RANGES[p.id];const nxt=rNextSlots(r,'range');const saved=S.rsaved[r.id];const m=zMember();const c=zCard();
  const H=(t,s='')=>`<div class="sec"><h2 class="disp" style="margin:0;font-size:21px">${t}</h2><span class="t3">${s}</span></div>`;
  const lessonRow=(oid,packs)=>{const o=r.opts[oid];return rowS(`<span class="ico sm">${ic(o.group?'users':'flag',15,2)}</span>`,esc(o.n),`${inr(o.lesson)} · ${o.dur} min${o.group?' pp':''}${packs.length?' · '+packs.map(x=>x.k+' for '+inr(x.p)).join(' · '):''}`,`<button class="btn sm" ${goA('g.rbook',{r:r.id,o:oid})}>Book</button>`)};
  return `<div class="scroll-y pb-bar"><div class="rhero">${rCover(r,300)}<div class="in"><div class="eyebrow" style="color:#ffffffd9">Driving range &amp; academy · ${esc(r.area)}</div><h1 class="disp" style="font-size:32px;margin:2px 0 0">${esc(r.name)}</h1></div></div>
  <div class="pad" style="margin-top:14px"><div class="pills" style="gap:6px">${r.tags.map(t=>chip(esc(t))).join('')}</div>
  <p style="font-size:15px;line-height:1.45;margin:12px 4px 0">${esc(r.about)}</p>
  <div class="cstats"><span>${ic('clock',14,2.2)}${esc(r.hours)}</span>${m?`<span>${ic('check',14,2.4)}${m.tier} member</span>`:S.zen.card?`<span>${ic('card',14,2.2)}Zen Card rates</span>`:''}</div>
  ${H('Next open','Range session')}
  <div class="times">${nxt.map(([d,t])=>`<button class="time" style="line-height:1.25" ${goA('g.rbook',{r:r.id,o:'range',d,t})}><span class="t3" style="display:block;font-weight:600">${relDay(d)==='Today'||relDay(d)==='Tomorrow'?relDay(d):fdate(d).split(' ').slice(0,2).join(' ')}</span>${ftime(t)}</button>`).join('')}</div>
  ${H('Pay and play',c?'Your Zen Card rates':'Without a Zen Card')}
  ${zPriceTbl(c?[['Green fee','₹250','₹300'],['50-ball bucket','₹120','₹120'],['Day Pass · unlimited buckets','₹790','₹990']]:[['Green fee','₹300','₹350'],['50-ball bucket','₹150','₹150'],['Day Pass · unlimited buckets','₹990','₹1,190']])}
  <button class="opt" style="margin-top:10px" data-act="zCard"><span class="ico sm">${ic('card',16,2)}</span><span class="grow"><span class="t1" style="display:block">I have a Zen Card</span><span class="t2" style="display:block">${c?'Showing card holder prices':'Card holders pay ₹50 less on green fees and ₹30 less per bucket'}</span></span><span class="tgl ${c?'on':''}" aria-hidden="true"></span></button>
  <p class="t3" style="margin:8px 4px 0">*Weekend rates also apply on public holidays. Club rental ₹200 (a broken club is charged ₹2,000). GST as applicable.</p>
  ${H('Coaching','Excludes green fee and balls')}
  <div class="card tight">${['res1','sen1','resG','senG'].map(id=>lessonRow(id,ZEN_PACKS.filter(x=>x.o===id))).join('')}</div>
  <button class="card" style="margin-top:10px;display:flex;gap:12px;align-items:center;width:100%" ${goA('g.rbuy',{kind:'packs'})}><span class="ico o">${ic('gift',18,2)}</span><span class="grow" style="text-align:left"><span class="t1" style="display:block">Lesson packs</span><span class="t2" style="display:block">6 or 12 lessons · save up to ${inr(3900)}</span></span>${CHEV}</button>
  <p class="t3" style="margin:8px 4px 0">Lessons can’t be cancelled within 6 hours of the start time.</p>
  ${H('New to golf?')}
  <div class="card zbegin"><span class="chip solid">${ic('star',12)} Beginners’ programme</span><div class="t1" style="font-size:19px;margin-top:8px">${esc(ZEN_BEGIN.n)}</div><div style="margin-top:4px"><b style="font-size:22px">${inr(ZEN_BEGIN.p)}</b> <s class="t3">${inr(ZEN_BEGIN.was)}</s> <span class="t3">+ GST</span></div>
   <ul class="zlist">${ZEN_BEGIN.inc.map(x=>`<li>${ic('check',14,2.6)}${esc(x)}</li>`).join('')}</ul><button class="btn w" ${goA('g.rbuy',{kind:'begin'})}>${S.zen.buys.some(b=>b.id==='begin')?'Enrolled · view':'Enrol'}</button></div>
  ${H('Memberships','“Tee time, anytime”')}
  ${['Regular','VIP'].map(t=>`<div class="lbl" style="margin-top:10px">${t}</div><div class="zmem">${ZEN_MEMB.filter(x=>x.tier===t).map(x=>`<button class="zm ${S.zen.member===x.id?'on':''}" ${goA('g.rbuy',{kind:'memb',id:x.id})}><span class="t3">${x.n}</span><b>${inr(x.p)}</b></button>`).join('')}</div>`).join('')}
  <p class="t3" style="margin:8px 4px 0">Family: 2nd member 25% off, 3rd 50% off, 4th 75% off (annual only). GST as applicable.</p>
  ${H('Events at Zen')}
  <div class="card tight">${[['users','Corporate golf workshops & events','Workshops, leadership meets and networking'],['gift','Social celebrations','Birthdays, anniversaries and milestones on the greens'],['users','Corporate rolling membership','For your top executives and associates']].map(([i,n,s])=>rowS(`<span class="ico sm">${ic(i,15,2)}</span>`,n,s,`<button class="btn sm ghost" data-act="toastMsg" data-arg="Opens WhatsApp to Zen Golf">Enquire</button>`)).join('')}</div>
  ${H('At the range')}<div class="pills">${r.amen.map(([i,n])=>chip(ic(i,13,2)+' '+esc(n))).join('')}</div>
  ${H('Getting there')}
  <div class="card" style="display:flex;gap:12px;align-items:center"><span class="ico">${ic('pin',18,2)}</span><span class="grow"><span class="t1" style="display:block">${esc(r.addr)}</span><span class="t2" style="display:block">${esc(r.near)}</span></span><button class="btn sm ghost" data-act="toastMsg" data-arg="Opens Maps">Directions</button></div>
  <p class="t3" style="margin:14px 4px 0">Range bookings are free to cancel until 2 hours before.</p></div></div>
  <div class="ohdr">${SB()}${H1(esc(r.short),`<button class="cbtn glass" data-act="toastMsg" data-arg="Link to ${esc(r.short)} copied" aria-label="Share">${ic('share',19,2)}</button><button class="cbtn glass ${saved?'on':''}" data-act="rSave" data-arg="${r.id}" aria-label="Save">${ic(saved?'heartf':'heart',19,2)}</button>`,{glass:true})}</div>
  ${ABAR(`<button class="btn ghost" data-act="toastMsg" data-arg="Calling ${r.phone}">${ic('phone',18,2)}Call</button>`,`<button class="btn" ${goA('g.rbook',{r:r.id})}>Book</button>`)}`}});
ACT.rSave=(a,id)=>{S.rsaved[id]=!S.rsaved[id];a.refresh();a.toast(S.rsaved[id]?'Saved to your ranges':'Removed from saved')};
ACT.zCard=a=>{S.zen.card=!S.zen.card;a.refresh();a.toast(S.zen.card?'Showing Zen Card prices':'Showing standard prices')};

/* ---- book sheet: what → when → review and pay ---- */
const rFirstOpen=(r,oid,from=0)=>{for(let d=from;d<7;d++){const ds=rDate(d);if(rClosed(r,ds))continue;if(r.opts[oid].day)return [ds,null];const t=rTimes(r,r.opts[oid]).find(t=>t>='07:00'&&rOpen(r,oid,ds,t))||rTimes(r,r.opts[oid]).find(t=>rOpen(r,oid,ds,t));if(t)return [ds,t]}return [rDate(1),'07:00']};
const rDefaults=(o,f={})=>({bags:o.day?0:(o.lesson?1:2),clubs:0,ppl:o.group?(f.ppl||1):1,coachId:o.coach?ZEN_COACH[o.coach][0].id:null,credit:!!(o.lesson&&(S.zen.credits[f.o]||0)>0)});
def('g.rbook',{lvl:'sheet',code:'NG32',name:'Book at Zen',note:'L2: practice or lesson → day and time → buckets, coach and pay. Zen Card and membership rates apply automatically.',
 init:(p)=>{const r=RANGES[p.r];const mv=p.move&&bay(p.move);const o=mv?mv.o:p.o||'range';const [d,t]=p.d?[p.d,p.t]:mv?[mv.d,mv.t]:rFirstOpen(r,o,1);
  return mv?{step:2,o,d,t,bags:mv.bags,clubs:mv.clubs,ppl:mv.ppl||1,coachId:mv.coachId,credit:false,pay:'upi'}:{step:p.d?3:1,o,d,t,...rDefaults(r.opts[o],{o}),pay:'upi'}},
 render(a,p,f){const r=RANGES[p.r],o=r.opts[f.o],mv=p.move&&bay(p.move);
  const sum=`<div class="summary"><div class="k">${ic('flag',17,2)}<span><b>${esc(r.name)}</b></span></div><div class="k">${ic(o.lesson?'users':'target',17,2)}<span>${esc(o.n)} · ${esc(o.s)}</span></div>${f.step>2?`<div class="k">${ic('clock',17,2)}<span><b>${o.day?rDay(f.d)+' · all day':rDay(f.d)+' · '+ftime(f.t)}</b></span></div>`:''}</div>`;
  if(f.step===1)return SHEET('Book at Zen',r.groups.map(([g,ids],gi)=>`<div class="lbl" style="margin-top:${gi?16:4}px">${g}</div>${ids.map(id=>{const x=r.opts[id];const cr=S.zen.credits[id]||0;return `<button class="opt ${f.o===id?'on':''}" data-act="rOpt" data-arg="${id}"><span class="radio ${f.o===id?'on':''}"></span><span class="grow"><span class="t1" style="display:block">${esc(x.n)}${cr?' '+chip(cr+' in your pack','ok'):''}</span><span class="t2" style="display:block">${esc(x.s)}</span></span><span class="t1" style="white-space:nowrap">${zFrom(id,f.d)}</span></button>`}).join('')}`).join('')+
   `<p class="t3" style="margin:12px 4px 0">${zMember()?zMember().tier+' member rates applied.':zCard()?'Zen Card rates applied.':'Standard rates. Have a Zen Card? Switch it on at the last step.'} Lessons exclude green fee and balls. Prices before GST.</p>`,
   `<button class="btn w" data-set="step=2">Continue</button>`,{step:mv?'':'1 of 3'});
  if(f.step===2){const days=Array.from({length:7},(_,i)=>rDate(i));const times=o.day?[]:rTimes(r,o);const parts=[['Morning',t=>t<'12:00'],['Afternoon',t=>t>='12:00'&&t<'17:00'],['Evening',t=>t>='17:00']];
   return SHEET(mv?'Move your booking':'When?',sum+`<div class="lbl">Nov – Dec</div><div class="days">${days.map(d=>{const dt=pdate(d),cl=rClosed(r,d);return `<button class="day ${f.d===d?'on':''} ${cl?'off':''}" ${cl?'disabled aria-disabled="true"':`data-act="rDayPick" data-arg="${d}"`}><span class="d1" style="display:block">${d===rDate(0)?'Today':DOW[dt.getDay()]}</span><span class="d2" style="display:block">${dt.getDate()}</span></button>`}).join('')}</div>
   ${o.day?`<div class="card" style="margin-top:12px;display:flex;gap:12px;align-items:center"><span class="ico o">${ic('sun',20,2)}</span><span class="grow"><span class="t1" style="display:block">All day, ${rDay(f.d)}</span><span class="t2" style="display:block">Come any time from 6 AM · unlimited ball buckets</span></span></div>`:
    parts.map(([n,fn])=>{const ts=times.filter(t=>fn(t)&&!rPast(f.d,t));if(!ts.length)return '';return `<div class="lbl">${n}</div><div class="times">${ts.map(t=>{const op=rOpen(r,f.o,f.d,t),left=op?rFree(r,f.o,f.d,t):0;return `<button class="time ${f.t===t?'on':''} ${op?'':'off'}" ${op?`data-set="t=${t}"`:'disabled aria-disabled="true"'} style="line-height:1.2">${ftime(t)}<span class="t3" style="display:block;font-size:11px;font-weight:600;${f.t===t?'color:inherit;opacity:.8':''}">${op?(o.lesson?'Coach free':left<=2?left+' left':'Open'):'Full'}</span></button>`}).join('')}</div>`}).join('')}
   <p class="t3" style="margin:14px 4px 0;display:flex;gap:6px;align-items:center">${ic('clock',14,2)}${o.lesson?o.dur+' min lesson from your start time':o.day?'Weekend and holiday Day Passes cost more':'Book your arrival time. Stay as long as your balls last.'}</p>`,
   `<button class="btn w" ${!o.day&&!rOpen(r,f.o,f.d,f.t)?'disabled':''} data-set="step=3">${o.day?'Continue · '+rDay(f.d):rOpen(r,f.o,f.d,f.t)?'Continue · '+rDay(f.d)+', '+ftime(f.t):'Pick a time'}</button>`,{step:mv?'':'2 of 3',back:mv?undefined:'rBack'})}
  if(f.step===3){const q=rQuote(r,f);const old=mv?mv.total:0;const F=zFees(f.d);const cr=S.zen.credits[f.o]||0;
   const stp=(k,n,s,max)=>rowS(`<span class="ico sm">${ic(k==='bags'?'target':k==='ppl'?'users':'flag',15,2)}</span>`,n,s,`<span class="stepper"><button data-act="rAdd" data-arg="${k}:-1:${max}" aria-label="Fewer" ${f[k]>(k==='ppl'?1:0)?'':'disabled'}>−</button><b>${f[k]}</b><button data-act="rAdd" data-arg="${k}:1:${max}" aria-label="More" ${f[k]<max?'':'disabled'}>+</button></span>`);
   return SHEET(mv?'Confirm the move':'Review and pay',sum+
   (o.coach?`<div class="lbl">Your coach</div><div class="pills">${ZEN_COACH[o.coach].map(c=>`<button class="pill sm ${f.coachId===c.id?'on':''}" data-set="coachId=${c.id}">${esc(c.n)}</button>`).join('')}</div>`:'')+
   `<div class="lbl">${o.day?'Extras':'Balls and clubs'}</div><div class="card tight">${o.group?stp('ppl','People','Up to 3 in a group lesson',3):''}${o.day?'':stp('bags',`50-ball bucket · ${inr(F.bucket)}`,'Add more at the counter any time',10)}${stp('clubs',`Club rental · ${inr(F.club)}`,'Per club',6)}</div>
   ${o.lesson&&cr?`<button class="opt" style="margin-top:10px" data-set="credit=${!f.credit}"><span class="ico sm">${ic('gift',16,2)}</span><span class="grow"><span class="t1" style="display:block">Use a lesson from your pack</span><span class="t2" style="display:block">${cr} left</span></span><span class="tgl ${f.credit?'on':''}" aria-hidden="true"></span></button>`:''}
   ${zMember()?'':`<button class="opt" style="margin-top:10px" data-act="zCardIn"><span class="ico sm">${ic('card',16,2)}</span><span class="grow"><span class="t1" style="display:block">I have a Zen Card</span><span class="t2" style="display:block">Show it at the desk for card holder rates</span></span><span class="tgl ${S.zen.card?'on':''}" aria-hidden="true"></span></button>`}
   <div class="lbl">Price</div><div class="card"><div class="qt">${q.L.map(([n,v,s])=>`<div><span>${esc(n)}${s?`<span class="t3" style="display:block">${s}</span>`:''}</span><span>${inr(v)}</span></div>`).join('')}<div class="mute"><span>GST 18%</span><span>${inr(q.gst)}</span></div><div class="tot"><span>Total</span><span>${inr(q.total)}</span></div>${mv&&q.total!==old?`<div class="mute"><span>${q.total>old?'To pay now':'Refund to you'}</span><span>${inr(Math.abs(q.total-old))}</span></div>`:''}</div></div>
   ${mv&&q.total<=old?'':`<div class="lbl">Pay with</div>${[['upi','UPI','GPay, PhonePe, Paytm','bolt'],['card','Card','Visa •• 4821','card']].map(([k,n,s,i])=>`<button class="opt ${f.pay===k?'on':''}" data-set="pay=${k}"><span class="radio ${f.pay===k?'on':''}"></span><span class="ico sm">${ic(i,16,2)}</span><span class="grow"><span class="t1" style="display:block">${n}</span><span class="t2" style="display:block">${s}</span></span></button>`).join('')}`}
   <p class="t3" style="margin:12px 4px 0">${o.lesson?'Lessons can’t be cancelled within 6 hours of the start.':'Free to cancel or move until 2 hours before.'}</p>`,
   `<button class="btn w" data-act="rConfirm">${mv?(q.total>old?'Pay '+inr(q.total-old)+' and move':'Move my booking'):q.total?'Pay '+inr(q.total):'Book'}</button>`,{step:mv?'':'3 of 3',back:'rBack'})}
  const b=bay(f.id);return SHEET('',`<div class="success"><div class="ok">${ic('check',36,3)}</div><h2 class="disp" style="font-size:30px;margin:0">${mv?'Moved':'You’re booked'}</h2><p class="t2" style="font-size:15px;margin:8px 10px">${esc(o.n)} at ${esc(r.short)} · ${rWhen(b)}${b.coachId?' with '+esc(zCoach(b.coachId).n):''}. Show your pass at the front desk.</p></div>`,`<button class="btn w" data-act="rViewPass">View pass</button><button class="btn w line" style="margin-top:10px" data-close>Done</button>`)}});
const zCoach=id=>[...ZEN_COACH.res,...ZEN_COACH.sen].find(c=>c.id===id);
ACT.rOpt=(a,id,L)=>{const r=RANGES[L.p.r];L.f.o=id;const o=r.opts[id];Object.assign(L.f,rDefaults(o,{o:id,ppl:L.f.ppl}));if(!o.day&&(!L.f.t||!rOpen(r,id,L.f.d,L.f.t))){const [d,t]=rFirstOpen(r,id,0);L.f.d=d;L.f.t=t}a.paint(L)};
ACT.rDayPick=(a,d,L)=>{const r=RANGES[L.p.r],o=r.opts[L.f.o];L.f.d=d;if(!o.day&&(!L.f.t||!rOpen(r,L.f.o,d,L.f.t))){L.f.t=rTimes(r,o).find(t=>t>=(L.f.t||'07:00')&&rOpen(r,L.f.o,d,t))||rTimes(r,o).find(t=>rOpen(r,L.f.o,d,t))||L.f.t}a.paint(L)};
ACT.rBack=(a,_,L)=>{L.f.step--;a.paint(L)};
ACT.rAdd=(a,arg,L)=>{const [k,n,max]=arg.split(':');L.f[k]=Math.max(k==='ppl'?1:0,Math.min(+max,L.f[k]+(+n)));a.paint(L)};
ACT.zCardIn=(a,_,L)=>{S.zen.card=!S.zen.card;a.refresh()};
ACT.rConfirm=(a,_,L)=>{const r=RANGES[L.p.r],f=L.f,o=r.opts[f.o],q=rQuote(r,f);const mv=L.p.move&&bay(L.p.move);
 commit(()=>{if(mv){Object.assign(mv,{d:f.d,t:o.day?null:f.t,bags:f.bags,clubs:f.clubs,ppl:f.ppl,coachId:f.coachId,total:q.total,gst:q.gst});f.id=mv.id}
  else{const id=nid('B');f.id=id;const usedCredit=f.credit&&o.lesson&&(S.zen.credits[f.o]||0)>0;if(usedCredit)S.zen.credits[f.o]--;
   S.bays.push({id,r:r.id,o:f.o,d:f.d,t:o.day?null:f.t,bags:f.bags,clubs:f.clubs,ppl:f.ppl,coachId:f.coachId,credit:usedCredit,total:q.total,gst:q.gst,pay:f.pay==='upi'?'UPI':'Card',status:'confirmed',code:'ZEN-'+String(rHash(id+f.d)%9000+1000),bayNo:o.day?null:o.lesson?'Bay 12 · coaching':'Bay '+(rHash(id)%11+1)})}});
 L.f.step=4;a.paint(L)};
ACT.rViewPass=(a,_,L)=>{const id=L.f.id;a.back();setTimeout(()=>{const t=a.top();if(t.id==='g.bay'&&t.p.id===id)a.refresh();else if(t.id==='g.bay')a.replace('g.bay',{id});else a.open('g.bay',{id})},300)};

/* ---- buy: lesson packs, Beginners' programme, memberships ---- */
def('g.rbuy',{lvl:'sheet',code:'NG34',name:'Buy at Zen',note:'L2: lesson packs, the Beginners’ programme and memberships. Paid in the app, GST added. A membership switches on member rates for every booking.',
 init:(p)=>({pick:p.kind==='packs'?'res6':p.id||null,pay:'upi',fam:0,done:false}),
 render(a,p,f){const pay=`<div class="lbl">Pay with</div>${[['upi','UPI','GPay, PhonePe, Paytm','bolt'],['card','Card','Visa •• 4821','card']].map(([k,n,s,i])=>`<button class="opt ${f.pay===k?'on':''}" data-set="pay=${k}"><span class="radio ${f.pay===k?'on':''}"></span><span class="ico sm">${ic(i,16,2)}</span><span class="grow"><span class="t1" style="display:block">${n}</span><span class="t2" style="display:block">${s}</span></span></button>`).join('')}`;
  const price=(lines)=>{const sub=lines.reduce((x,l)=>x+l[1],0),g=Math.round(sub*.18);return {sub,g,t:sub+g,html:`<div class="lbl">Price</div><div class="card"><div class="qt">${lines.map(([n,v])=>`<div><span>${esc(n)}</span><span>${inr(v)}</span></div>`).join('')}<div class="mute"><span>GST 18%</span><span>${inr(g)}</span></div><div class="tot"><span>Total</span><span>${inr(sub+g)}</span></div></div></div>`}};
  if(f.done)return SHEET('',`<div class="success"><div class="ok">${ic('check',36,3)}</div><h2 class="disp" style="font-size:30px;margin:0">${esc(f.done.t)}</h2><p class="t2" style="font-size:15px;margin:8px 10px">${esc(f.done.s)}</p></div>`,`<button class="btn w" data-act="zBookAfter">Book a session</button><button class="btn w line" style="margin-top:10px" data-close>Done</button>`);
  if(p.kind==='packs'){const pk=ZEN_PACKS.find(x=>x.id===f.pick);const q=price([[pk.n,pk.p]]);
   return SHEET('Lesson packs',`${ZEN_PACKS.map(x=>{const full=RANGES.zen.opts[x.o].lesson*x.k;return `<button class="opt ${f.pick===x.id?'on':''}" data-set="pick=${x.id}"><span class="radio ${f.pick===x.id?'on':''}"></span><span class="grow"><span class="t1" style="display:block">${esc(x.n)}</span><span class="t2" style="display:block">${RANGES.zen.opts[x.o].dur} min each${RANGES.zen.opts[x.o].group?' · per person':''} · save ${inr(full-x.p)}</span></span><span class="t1">${inr(x.p)}</span></button>`}).join('')}
    ${q.html}${pay}<p class="t3" style="margin:12px 4px 0">Packs cover the lesson fee only, not green fee or balls. 6-lesson packs last 30 days from your first lesson.</p>`,`<button class="btn w" data-act="zBuy">Pay ${inr(q.t)}</button>`)}
  if(p.kind==='begin'){const own=S.zen.buys.some(b=>b.id==='begin');const q=price([[ZEN_BEGIN.n,ZEN_BEGIN.p]]);
   return SHEET('Beginners’ programme',`<div class="card zbegin"><div class="t1" style="font-size:19px">${esc(ZEN_BEGIN.n)}</div><div style="margin-top:4px"><b style="font-size:22px">${inr(ZEN_BEGIN.p)}</b> <s class="t3">${inr(ZEN_BEGIN.was)}</s> <span class="t3">+ GST</span></div><ul class="zlist">${ZEN_BEGIN.inc.map(x=>`<li>${ic('check',14,2.6)}${esc(x)}</li>`).join('')}</ul></div>
    ${own?`<div class="covered" style="margin-top:12px">${ic('check',16,2.6)}You’re enrolled · ${S.zen.credits.res1||0} lessons left</div>`:q.html+pay}`,own?`<button class="btn w" data-act="zBookAfter">Book a lesson</button>`:`<button class="btn w" data-act="zBuy">Pay ${inr(q.t)} and enrol</button>`)}
  const m=ZEN_MEMB.find(x=>x.id===f.pick);const fam=m.fam?f.fam:0;const lines=[[`${m.tier} membership · ${m.n}`,m.p],...[.75,.5,.25].slice(0,fam).map((k,i)=>[`Family member ${i+2} · ${[25,50,75][i]}% off`,Math.round(m.p*k)])];const q=price(lines);const cur=S.zen.member===m.id;
  return SHEET('Membership',`<div class="pills">${ZEN_MEMB.map(x=>`<button class="pill sm ${f.pick===x.id?'on':''}" data-set="pick=${x.id}">${x.tier} · ${x.n}</button>`).join('')}</div>
   <div class="card" style="margin-top:12px"><div class="t3">${m.tier} · ${m.n}</div><div style="font-size:24px;font-weight:700;margin-top:2px">${inr(m.p)} <span class="t3" style="font-size:13px;font-weight:500">+ GST</span></div><div class="t2" style="margin-top:6px">${esc(m.perk)}</div></div>
   ${m.fam?`<div class="lbl">Family</div><div class="card tight">${rowS(`<span class="ico sm">${ic('users',15,2)}</span>`,'Add family members','2nd 25% off · 3rd 50% off · 4th 75% off',`<span class="stepper"><button data-set="fam=${Math.max(0,fam-1)}" aria-label="Fewer" ${fam?'':'disabled'}>−</button><b>${fam}</b><button data-set="fam=${Math.min(3,fam+1)}" aria-label="More" ${fam<3?'':'disabled'}>+</button></span>`)}</div>`:`<p class="t3" style="margin:10px 4px 0">Family discounts are on annual memberships only.</p>`}
   ${cur?`<div class="covered" style="margin-top:12px">${ic('check',16,2.6)}This is your membership</div>`:q.html+pay}`,cur?`<button class="btn w line" data-close>Close</button>`:`<button class="btn w" data-act="zBuy">Pay ${inr(q.t)}</button>`)}});
ACT.zBuy=(a,_,L)=>{const p=L.p,f=L.f;let done;
 commit(()=>{if(p.kind==='packs'){const pk=ZEN_PACKS.find(x=>x.id===f.pick);S.zen.credits[pk.o]=(S.zen.credits[pk.o]||0)+pk.k;S.zen.buys.push({id:pk.id});done={t:'Pack added',s:`${pk.k} lessons ready to book. Pick “Use a lesson from your pack” when you book.`,o:pk.o}}
  else if(p.kind==='begin'){S.zen.credits.res1=(S.zen.credits.res1||0)+18;S.zen.member=S.zen.member||'reg3';S.zen.buys.push({id:'begin'});done={t:'You’re enrolled',s:'18 lessons with a resident coach and 3 months of unlimited practice. Book your first lesson whenever suits you.',o:'res1'}}
  else{const m=ZEN_MEMB.find(x=>x.id===f.pick);S.zen.member=m.id;S.zen.buys.push({id:m.id});done={t:'Welcome to Zen',s:`${m.tier} membership · ${m.n}. Entry is free and member rates apply to every booking.`,o:'range'}}});
 f.done=done;a.paint(L)};
ACT.zBookAfter=(a,_,L)=>{const o=(L.f.done&&L.f.done.o)||'res1';a.back();setTimeout(()=>a.open('g.rbook',{r:'zen',o}),300)};

/* ---- booking pass ---- */
def('g.bay',{code:'NG33',name:'Booking pass',note:'L1: the pass you show at the desk. Move or cancel until 2 hours before (6 hours for lessons).',
 render(a,p){const b=bay(p.id);const r=RANGES[b.r],o=r.opts[b.o];const cx=b.status==='cancelled';const co=b.coachId&&zCoach(b.coachId);
  const cells=[['Booking',esc(o.n)],['Bay',b.bayNo||'Any bay'],co?['Coach',esc(co.n)]:null,o.group?['People',b.ppl]:null,o.day?['Balls','Unlimited buckets']:['Buckets',b.bags+' × 50 balls'],b.clubs?['Clubs',b.clubs+' rented']:null,o.dur?['Length',o.dur+' min']:null,['Paid',b.total?inr(b.total)+' · '+b.pay:'Lesson pack']].filter(Boolean);
  return SB()+H1('Booking pass','<button class="cbtn" data-act="toastMsg" data-arg="Added to Apple Wallet" aria-label="Add to Wallet">'+ic('wallet',19,2)+'</button>')+`<div class="scroll-y pb-bar" style="top:102px"><div class="pad">
  <div class="rpass ${cx?'cx':''}"><div class="rph">${rCover(r,150)}<div class="in"><span class="eyebrow" style="color:#ffffffd9">${cx?'Cancelled':(o.lesson?'Lesson':'Range')+' · '+esc(r.short)}</span><span class="disp" style="font-size:26px;display:block">${rWhen(b)}</span></div></div>
   <div class="rpb"><div class="rgrid">${cells.map(([k,v])=>`<span><span class="t3">${k}</span><b>${v}</b></span>`).join('')}</div>
   ${cx?'':`<div class="rqr">${qr()}<span class="t2" style="display:block;margin-top:8px">Show this at the front desk</span><b style="letter-spacing:.12em">${b.code}</b></div>`}</div></div>
  <div class="card" style="margin-top:12px;display:flex;gap:12px;align-items:center"><span class="ico">${ic('pin',18,2)}</span><span class="grow"><span class="t1" style="display:block">${esc(r.name)}</span><span class="t2" style="display:block">${esc(r.addr)}</span></span><button class="btn sm ghost" data-act="toastMsg" data-arg="Opens Maps">Directions</button></div>
  ${cx?`<p class="t3" style="margin:12px 4px">${b.credit?'The lesson is back in your pack.':`Refund of ${inr(b.total)} is on its way to your ${b.pay==='UPI'?'UPI account':'card'} (3–5 working days).`}</p>`:`<p class="t3" style="margin:12px 4px">${o.lesson?'Lessons can’t be cancelled within 6 hours of the start.':'Free to move or cancel until 2 hours before.'}</p>`}</div></div>
  ${cx?ABAR('',`<button class="btn" ${goA('g.rbook',{r:r.id,o:b.o})}>Book again</button>`):ABAR(`<button class="btn ghost" data-act="rCancel" data-arg="${b.id}">Cancel</button>`,`<button class="btn" ${goA('g.rbook',{r:r.id,move:b.id})}>Move</button>`)}`}});
ACT.rCancel=(a,id)=>{const b=bay(id);commit(()=>{b.status='cancelled';if(b.credit)S.zen.credits[b.o]=(S.zen.credits[b.o]||0)+1});a.toast(b.credit?'Cancelled · lesson returned to your pack':'Cancelled · '+inr(b.total)+' refunded',()=>commit(()=>{b.status='confirmed';if(b.credit)S.zen.credits[b.o]--}))};

/* home card + lessons list entries */
const rangeHomeCard=(top)=>{const nx=rUpcoming()[0];if(!!top!==!!nx)return '';return nx?`<button class="card" style="margin-top:12px;display:flex;gap:12px;align-items:center" ${goA('g.bay',{id:nx.id})}><span class="ico o">${ic('target',20,2)}</span><span class="grow" style="text-align:left"><span class="t3" style="display:block">${RANGES[nx.r].opts[nx.o].lesson?'Lesson':'Range'} · ${esc(RANGES[nx.r].short)}</span><span class="t1" style="display:block">${rWhen(nx)}</span><span class="t2" style="display:block">${esc(RANGES[nx.r].opts[nx.o].n)}${nx.bayNo?' · '+nx.bayNo:''}</span></span>${CHEV}</button>`:
 `<button class="card" style="margin-top:10px;display:flex;gap:12px;align-items:center" data-go="g.ranges"><span class="ico o">${ic('target',20,2)}</span><span class="grow" style="text-align:left"><span class="t1" style="display:block">Book a range bay</span><span class="t2" style="display:block">Zen Golf, Sector 59 · practice and lessons</span></span><span class="btn sm">Book</span></button>`};
const rangeLessonRows=seg=>{const list=seg==='up'?rUpcoming():S.bays.filter(b=>!rUpcoming().includes(b)).reverse();if(!list.length)return '';
 return `<div class="lbl" style="margin-top:16px">Range bays</div><div class="card tight">${list.map(b=>row(`<span class="day" style="width:46px;box-shadow:none;background:var(--fill)"><span class="d1" style="display:block">${DOW[pdate(b.d).getDay()]}</span><span class="d2" style="display:block">${pdate(b.d).getDate()}</span></span>`,`${b.t?ftime(b.t):'All day'} · ${esc(RANGES[b.r].opts[b.o].n)}`,esc(RANGES[b.r].name),b.status==='cancelled'?chip('Cancelled','red'):chip('Paid','ok'),goA('g.bay',{id:b.id}))).join('')}</div>`};
