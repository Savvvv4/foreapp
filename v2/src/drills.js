/* ================= THE DRILL TEMPLATE =================
   Every drill, Fore!'s or a coach's, is one plain data object with four parts. No drill has code of its own; this file reads
   the template and builds it for each golfer. Full field list: docs/drill-template.md.
   setup    where the balls are played from. from: golfer (their own range, see RANGE) · fixed (same for everyone) · named (lies,
            shapes, heights) · lies (fairway, rough, sand in the mix they face). order: block | random. balls: per station, or in all if random
   score    type: make · zones · direction · streak. zones carry points and whether each counts as a success. circle: {golfer} or {ft}
   analysis split: compare stations once each has min balls
   compare  course (the same shot in rounds, see MATCH) · target ({pct} of full marks, or 'average') · level (what a benchmark would hole)
   media    pictures: illustrations drawn from the golfer's numbers, and photos in the same list (pictures.js)
   suits    handicap limits. A distance the golfer can't reach also rules a drill out */
const spreadN=(L,n)=>!n||L.length<=n?L:uniq(Array.from({length:n},(_,i)=>L[Math.round(i*(L.length-1)/(n-1||1))]));
const ints=(a,b)=>{const o=[];for(let i=a;i<=b;i++)o.push(i);return o};
const RANGE={
 hole:{a:'putt',t:'Putts they should hole',s:'From nearly always to about half',get:g=>({nums:ints(g.short[0],g.short[2]),rng:[g.short[0],g.short[2]]})},
 hole7:{a:'putt',t:'One putt, holed 7 in 10',s:'A single distance',get:g=>({nums:[g.short[1]],rng:[g.short[0],g.short[2]]})},
 between:{a:'putt',t:'Between holing and lagging',s:'Makeable, but missed more often',get:g=>{const a=g.short[2]+1,b=Math.max(a+3,g.lag[0]-4);return {nums:uniq([a,Math.round((a+b)/2),b]),rng:[a,b]}}},
 lag:{a:'putt',t:'Long first putts',s:'The lengths they face on the course',get:g=>({nums:g.lag,rng:[g.lag[0]-3,g.lag[g.lag.length-1]+5]})},
 chip:{a:'arg',t:'Chips they face',s:'Off the green, from their rounds',get:g=>({nums:g.chip,rng:[g.chip[0]-4,g.chip[g.chip.length-1]+4]})},
 wedge:{a:'app',t:'Wedges, 30–100 yd',s:'Where theirs are played from',get:g=>({nums:g.st.w,rng:[30,Math.min(100,Math.max(g.reach,40))]})},
 mid:{a:'app',t:'Approaches, 100–150 yd',s:'Where theirs are played from',get:g=>({nums:g.st.m,rng:[100,Math.min(150,Math.max(g.reach,110))]})},
 long:{a:'app',t:'Approaches, 150–200 yd',s:'If they can reach',get:g=>({nums:g.st.l,rng:[150,Math.min(200,Math.max(g.reach,160))]})},
 far:{a:'app',t:'Approaches, 200 yd or more',s:'If they can reach',get:g=>({nums:g.st.f,rng:[200,Math.min(260,Math.max(g.reach,210))]})},
 any:{a:'app',t:'Every approach they play',s:'Short to the longest they reach',get:g=>({nums:g.st.all,rng:[g.st.all[0],g.st.all[g.st.all.length-1]]})}};
const CIRC={lag:'lagC',chip:'chC',sand:'sdC',wedge:'wC',app:'aC'};
/* the same shot in a round: what is counted, and what counts as a success */
const MATCH={
 holed:{a:'putt',t:'Putts of the same length, holed',n:d=>`Putts ${d.rl} ft`,u:()=>'holed',hit:(s,d)=>s.lie==='G'&&inRg(s,d)?!s.next:null},
 lag:{a:'putt',t:'Putts of the same length, left inside the circle',n:d=>`Putts ${d.rl} ft`,u:c=>`left inside ${c} ft`,hit:(s,d,c)=>s.lie==='G'&&inRg(s,d)?!s.next||s.next.d<=c:null},
 updown:{a:'arg',t:'Up and downs',n:()=>'Up and downs',u:()=>'saved from within 30 yd',hit:(s,d,c,H,j,st)=>{if(s.cat!=='arg'||st.ud)return null;st.ud=1;return H.length-j<=2}},
 chip:{a:'arg',t:'Chips of the same length, left inside the circle',n:d=>`Chips ${d.rl} yd`,u:c=>`left inside ${c} ft`,hit:(s,d,c)=>s.cat==='arg'&&s.lie!=='S'&&inRg(s,d)?!s.next||onG(s)&&s.next.d<=c:null},
 sand:{a:'arg',t:'Greenside bunker shots, left inside the circle',n:()=>'Greenside bunkers',u:c=>`left inside ${c} ft`,hit:(s,d,c)=>s.cat==='arg'&&s.lie==='S'?!s.next||onG(s)&&s.next.d<=c:null},
 green:{a:'app',t:'Approaches from the same distance, on the green',n:d=>`Approach ${d.rl} yd`,u:()=>'on the green',hit:(s,d)=>s.cat==='app'&&inRg(s,d)?!s.next||onG(s):null},
 close:{a:'app',t:'Approaches from the same distance, inside the circle',n:d=>`Approach ${d.rl} yd`,u:c=>`inside ${c} ft`,hit:(s,d,c)=>s.cat==='app'&&inRg(s,d)?!s.next||onG(s)&&s.next.d<=c:null},
 fairway:{a:'ott',t:'Tee shots, in the fairway',n:()=>'Tee shots',u:()=>'in the fairway',hit:s=>s.cat==='ott'?!!(s.next&&!s.pen&&(s.next.lie==='F'||s.next.lie==='G')):null}};
const onG=s=>!!(s.next&&s.next.lie==='G');
const inRg=(s,d)=>!d.rng||s.d>=d.rng[0]&&s.d<=d.rng[1];
const Z=(l,p,ok)=>({l,p,ok:!!ok});
const Z_PUTT=[Z('Holed',3,1),Z('Inside {c} ft',2,1),Z('{c}–{2c} ft',1),Z('Outside {2c} ft',0)];
const Z_APP=[Z('Inside {c} ft',3,1),Z('On the green',2,1),Z('Just off',1),Z('Missed',0)];
const Z_WEDGE=[Z('Inside {c} ft',3,1),Z('{c}–{2c} ft',1,1),Z('Outside {2c} ft',0)];
const Z_SAND=[Z('Inside {c} ft',2,1),Z('On the green',1),Z('Still in, or off',0)];
const MK=(ok='Holed',no='Missed')=>({type:'make',labels:[ok,no]});
const AN={split:'station',min:10};
/* FORE!'S DRILLS. Written in the same template a coach fills in */
const DRILL_BOOK=[
 {id:'p_clock',area:'putt',name:'{span} ft clock',title:'Putting clock',why:'Own the putts that save your score.',steps:['Four tees around the hole at {list} ft.','Go round the clock, one putt from each tee.','Move back once all four are done.'],club:'Putter',media:[{type:'illustration',scene:'clock'}],setup:{from:'golfer',range:'hole',count:5,order:'block',balls:4},score:MK(),analysis:AN,compare:{course:'holed',group:'p37'}},
 {id:'p_gate',area:'putt',name:'Start-line gate',why:'Start it on line, every time.',steps:['Two tees a ball and a half apart, a foot in front of the ball.','Putt from {list} ft through the gate.','It only counts if it goes through and in.'],club:'Putter',media:[{type:'illustration',scene:'gate'}],setup:{from:'golfer',range:'hole7',order:'block',balls:20},score:MK(),analysis:AN,compare:{course:'holed',group:'p37'}},
 {id:'p_rand',area:'putt',name:'Random {lo}–{hi}',title:'Random putts',pressure:true,why:'Practice that feels like the course.',steps:['One ball. Your full routine on every putt.','The app calls a new distance each time.','Read it, then putt once. No second tries.'],club:'Putter',media:[{type:'illustration',scene:'clock'}],setup:{from:'golfer',range:'hole',order:'random',balls:10},score:MK(),analysis:AN,compare:{course:'holed',group:'p37'}},
 {id:'p_ten',area:'putt',name:'Longest run',pressure:true,why:'The pressure of a closing putt.',steps:['{list} feet, straight up a slight slope.','Count how many you hole in a row.','A miss sends the count back to zero.'],club:'Putter',media:[{type:'illustration',scene:'lag'}],setup:{from:'golfer',range:'hole7',order:'block',balls:20},score:{...MK(),type:'streak'},analysis:AN,compare:{course:'holed',group:'p37'}},
 {id:'p_mid',area:'putt',name:'{span} ft putts',title:'In-between putts',why:'The putts between holing and lagging.',steps:['{balls} putts each from {list} ft.','A new line every putt. Read each one.','A miss should finish past the hole, close enough to tap in.'],club:'Putter',media:[{type:'illustration',scene:'lag'}],setup:{from:'golfer',range:'between',order:'block',balls:4},score:MK(),analysis:AN,compare:{course:'holed',group:'pmid'}},
 {id:'p_lag',area:'putt',name:'Lag ladder',why:'Take three-putts off the card.',steps:['{balls} balls each from {list} ft.','Picture a {c}-ft circle round the hole.','Score where each one finishes.'],club:'Putter',media:[{type:'illustration',scene:'lag'}],setup:{from:'golfer',range:'lag',order:'block',balls:4},score:{type:'zones',circle:{golfer:'lag'},zones:Z_PUTT},analysis:AN,compare:{course:'lag',group:'lag'}},
 {id:'s_ud',area:'arg',name:'Up-and-down {n}',title:'Up and down',why:'Turn missed greens into saved shots.',steps:['{n} balls round one green: {lies}.','Chip or splash, then putt it out.','Play every ball like it matters.'],club:'Wedges',media:[{type:'illustration',scene:'green'}],lies:['F','R','S'],setup:{from:'lies',order:'block',balls:9},score:MK('Up and down','Not'),analysis:AN,compare:{course:'updown',group:'ud'}},
 {id:'s_chip',area:'arg',name:'Chip to the circle',why:'Leave yourself a putt you hole.',steps:['{balls} chips each from {list} yd.','Picture a {c}-ft circle round the hole.','Change the landing spot every ball.'],club:'Wedge',media:[{type:'illustration',scene:'green'}],lies:['F','R'],setup:{from:'golfer',range:'chip',order:'block',balls:4},score:{type:'zones',circle:{golfer:'chip'},zones:Z_PUTT},analysis:AN,compare:{course:'chip',group:'chip'}},
 {id:'s_sand',area:'arg',name:'Bunker {n}',title:'Bunker play',why:'Out first time, close every time.',steps:['{n} balls from one greenside bunker.','Three each: good lie, uphill and buried.','Splash onto the green and score it.'],club:'Sand wedge',media:[{type:'illustration',scene:'sand'}],lies:['S'],suits:{max:15},setup:{from:'named',values:['Good lie','Uphill','Buried'],order:'block',balls:3},score:{type:'zones',circle:{golfer:'sand'},zones:Z_SAND},analysis:AN,compare:{course:'sand',group:'sand'}},
 {id:'s_sand2',area:'arg',name:'Out and on',why:'Get out every time, then get closer.',steps:['{n} balls from one greenside bunker.','Three each: good lie, uphill and downhill.','Out first. Close comes second.'],club:'Sand wedge',media:[{type:'illustration',scene:'sand'}],lies:['S'],suits:{min:15.01},setup:{from:'named',values:['Good lie','Uphill','Downhill'],order:'block',balls:3},score:{type:'zones',circle:{golfer:'sand'},zones:Z_SAND},analysis:AN,compare:{course:'sand',group:'sand'}},
 {id:'a_wedge',area:'app',name:'Wedge ladder',why:'Scoring clubs that actually score.',steps:['{balls} balls each at {list} yd.','Change the target every shot.','Score each one from where it stops.'],club:'Wedges',media:[{type:'illustration',scene:'range'}],setup:{from:'golfer',range:'wedge',order:'block',balls:2},score:{type:'zones',circle:{golfer:'wedge'},zones:Z_WEDGE},analysis:AN,compare:{course:'close',group:'w30'}},
 ...[['a_mid','mid','a100','100–150 yd'],['a_prox','long','a150','150–200 yd'],['a_far','far','a200','200 yd or more']].map(([id,range,group,tl])=>({id,area:'app',name:'Approach {span}',title:'Approach, '+tl,why:'Hit more greens from this distance.',steps:['{balls} balls each at {list} yd.','Aim for the middle of a real green, not a flag.','Score each one from where it stops.'],club:'Your club for each',media:[{type:'illustration',scene:'range'}],setup:{from:'golfer',range,order:'block',balls:3},score:{type:'zones',circle:{golfer:'app'},zones:Z_APP},analysis:AN,compare:{course:'green',group}})),
 {id:'a_nine',area:'app',name:'9-shot control',why:'Hit the shot the hole asks for.',steps:['One {full}-yd target, nine shots.','Low, mid and high, each as a draw, straight and fade.','Call it before you hit it.'],club:'Mid iron',media:[{type:'illustration',scene:'heights'}],suits:{max:9},setup:{from:'named',values:['Low draw','Low straight','Low fade','Mid draw','Mid straight','Mid fade','High draw','High straight','High fade'],order:'block',balls:1},score:MK('Pulled it off','Not'),analysis:{split:'none'},compare:{}},
 {id:'a_three',area:'app',name:'Three heights',why:'Control where the ball goes up as well as along.',steps:['One {full}-yd target, nine shots.','Three low, three normal, three high.','Call it before you hit it.'],club:'Mid iron',media:[{type:'illustration',scene:'heights'}],suits:{min:9.01},setup:{from:'named',values:['Low','Normal','High'],order:'block',balls:3},score:MK('Pulled it off','Not'),analysis:AN,compare:{}},
 {id:'a_rand',area:'app',name:'Random targets',pressure:true,why:'Every shot a new number, like on the course.',steps:['One ball, full routine, a new target each time.','The app calls a distance from {lo} to {hi} yd.','Club up, commit, score it.'],club:'Any',media:[{type:'illustration',scene:'range'}],setup:{from:'golfer',range:'any',order:'random',balls:10},score:{type:'zones',circle:{golfer:'app'},zones:Z_APP},analysis:AN,compare:{course:'green',group:'aall'}},
 {id:'t_fw',area:'ott',name:'Fairway finder',why:'Find the short grass when it counts.',steps:['Two targets {width} yd apart make a fairway.','{n} drives, full speed.','Pre-shot routine on every one.'],club:'Driver',media:[{type:'illustration',scene:'fairway'}],setup:{from:'named',values:['Drive'],order:'block',balls:14},score:{type:'direction'},analysis:{split:'none'},compare:{course:'fairway',group:'fw'}},
 {id:'t_shape',area:'ott',name:'Call the shape',why:'Shape it both ways off the tee.',steps:['{n} drives at the same {width}-yd fairway.','The app calls draw or fade each time.','It counts if it shapes and stays in.'],club:'Driver',media:[{type:'illustration',scene:'shape'}],suits:{max:9},setup:{from:'named',values:['Draw','Fade'],order:'random',balls:10},score:MK('Yes','No'),analysis:AN,compare:{}},
 {id:'t_press',area:'ott',name:'Fairway pressure',pressure:true,why:'The first tee, on repeat.',steps:['Play the opening hole of {event}, in your head.','Full routine, one drive, then walk away and reset.','A fairway is {width} yd wide. Count your best run.'],club:'Driver',media:[{type:'illustration',scene:'fairway'}],setup:{from:'named',values:['Drive'],order:'block',balls:14},score:{...MK('Fairway','Missed'),type:'streak'},analysis:{split:'none'},compare:{course:'fairway',group:'fw'}}
];
/* drills made in the app, by a coach or a golfer: same template, plus by, share, rev and archived */
const madeDrills=()=>S.drills||(S.drills=[]);
const drillTpl=id=>DRILL_BOOK.find(d=>d.id===id)||madeDrills().find(d=>d.id===id)||null;
const UNIT={putt:'ft',arg:'yd',app:'yd',ott:'yd'};
/* template + golfer → the drill they play */
function buildDrill(t,g){const su=t.setup,sc=t.score,co=t.compare||{},u=UNIT[t.area];let nums=[],rng=null,names=null,why='';
 if(su.from==='golfer'){const r=RANGE[su.range].get(g);nums=spreadN(r.nums||[],su.count);rng=r.rng;if(nums.length<(su.order==='random'?2:1))why='They don’t have shots in this range yet.'}
 else if(su.from==='fixed'){nums=uniq(su.values);const w=t.area==='putt'?1:t.area==='arg'?4:10;rng=[nums[0]-(t.area==='putt'&&nums.length>1?0:w),nums[nums.length-1]+(t.area==='putt'&&nums.length>1?0:w)];if(t.area==='app'&&nums[0]>g.reach)why=`Too far: their longest approach is about ${g.reach} yd.`}
 else if(su.from==='lies')names=['Fairway','Rough','Bunker'];else names=su.values;
 if(t.suits&&(t.suits.max!=null&&g.h>t.suits.max||t.suits.min!=null&&g.h<t.suits.min))why='Made for a different level.';
 const cs=sc.circle,c=cs?cs.ft||g[CIRC[cs.golfer]]:null,labels=names||nums.map(v=>v+' '+u);
 let st=null,rand=null;if(su.order==='random')rand=labels;else if(su.from==='lies'){const w=g.udn,T=su.balls,raw=w.map(v=>Math.round(v/9*T));raw[raw.indexOf(Math.max(...raw))]+=T-raw.reduce((x,y)=>x+y,0);st=labels.map((l,i)=>[l,raw[i]]).filter(x=>x[1]>0)}else st=labels.map(l=>[l,su.balls]);
 const n=rand?su.balls:st.reduce((x,y)=>x+y[1],0),full=q5(Math.min(g.reach*.72,160)),W=v=>WN[v]?WN[v].charAt(0).toUpperCase()+WN[v].slice(1):String(v);
 const tk={span:nums.length?span(nums):'',list:nums.length?listW(nums):'',lo:nums[0],hi:nums[nums.length-1],c,'2c':c*2,n:n,balls:W(su.balls),width:g.fwW,full,event:g.comp?'your next event':'the course you play most',lies:st&&su.from==='lies'?listW(st.map(([l,k])=>`${k} ${l==='Bunker'?'sand':l.toLowerCase()}`)):''};
 const f=x=>String(x).replace(/\{(\w+)\}/g,(m,k)=>tk[k]!=null?tk[k]:m);
 const d={id:t.id,tpl:t,a:t.area,n:f(t.name),why:f(t.why||''),how:(t.steps||[]).map(f),club:t.club||{putt:'Putter',arg:'Wedges',app:'Your club for each',ott:'Driver'}[t.area],press:!!t.pressure,lies:t.lies||null,min:Math.max(5,Math.round(n*{putt:.55,arg:1.2,app:1.2,ott:1.05}[t.area])),
  ty:{make:'make',zones:'zone',direction:'dir',streak:'streak'}[sc.type],lab:sc.labels||['Holed','Missed'],zones:sc.zones?sc.zones.map(z=>[f(z.l),z.p,z.ok]):null,circ:c,
  nums:nums.length?nums:[t.area==='ott'?g.fwW:full],rng,rl:rng?`${Math.max(1,rng[0])}–${rng[1]}`:'',st,rand,reps:rand?su.balls:undefined,link:co.course?co.group||'x:'+t.id:null,match:co.course||null,target:co.target||null,level:!!co.level,own:su.from==='golfer'||su.from==='lies'||!!(cs&&cs.golfer)||t.area==='ott'&&!t.by,
  by:t.by||'fore',off:!!why,offWhy:why};
 d.dist=nums.length>0;d.width=g.fwW;
 /* two sessions are comparable only when all of this is the same */
 d.key=JSON.stringify([d.ty,st||rand,n,d.zones]);return d}
const DR_C={};
const drReset=()=>{for(const k in DR_C)delete DR_C[k]};
/* a drill for one golfer. One that doesn't suit them (an old session, a coach's pick) still opens, built for a longer hitter */
function drill(id,sid='sk'){const g=golferFit(sid),c=DR_C[sid];if(!c||c.g!==g)DR_C[sid]={g,m:{}};const m=DR_C[sid].m;if(m[id])return m[id];const t=drillTpl(id);if(!t)return null;
 let d=buildDrill(t,g);if(d.off&&t.setup.from==='golfer'&&!d.nums.length||d.off&&t.area==='app'&&t.setup.from==='golfer'){const e={m:[105,125,145],l:[155,175,195],f:[205,220,240]},x=buildDrill(t,{...g,reach:Math.max(g.reach,240),st:{...g.st,m:g.st.m.length?g.st.m:e.m,l:g.st.l.length?g.st.l:e.l,f:g.st.f.length?g.st.f:e.f}});d={...x,off:true,offWhy:d.offWhy}}
 return m[id]=d}
/* the library one golfer sees: Fore!'s, their own, and their coach's (shared with everyone, or sent to them) */
const drillSeen=(t,sid)=>!t.archived&&(t.by==='golfer'?t.owner===sid:t.share==='all'||prS(sid).assigned.some(x=>x.d===t.id));
const drillsFor=(sid='sk')=>[...madeDrills().filter(t=>drillSeen(t,sid)),...DRILL_BOOK].map(b=>drill(b.id,sid)).filter(d=>!d.off);
const prStations=(d,seed)=>{if(d.rand){let x=seed||7;return Array.from({length:d.reps},()=>{x=(x*9301+49297)%233280;return d.rand[Math.floor(x/233280*d.rand.length)]})}return d.st.flatMap(([l,n])=>Array(n).fill(l))};
const prTotal=d=>d.rand?d.reps:d.st.reduce((t,s)=>t+s[1],0);
const prMax=d=>d.ty==='zone'?prTotal(d)*Math.max(...d.zones.map(z=>z[1])):prTotal(d);
const prOk=(d,v)=>d.ty==='zone'?!!(d.zones[v]&&d.zones[v][2]):d.ty==='dir'?v==='F':v===1;
const prRun=reps=>{let b=0,c=0;reps.forEach(v=>{c=v===1?c+1:0;b=Math.max(b,c)});return b};
const prScore=(d,reps)=>d.ty==='zone'?reps.reduce((t,v)=>t+(d.zones[v]?d.zones[v][1]:0),0):d.ty==='streak'?prRun(reps):reps.filter(v=>prOk(d,v)).length;
const prRate=(d,reps)=>reps.length?reps.filter(v=>prOk(d,v)).length/reps.length:0;
/* the result is stored with the session, so editing a drill later never rewrites anyone's history */
const prStamp=(d,s)=>Object.assign(s,{key:d.key,rev:d.tpl.rev||1,score:prScore(d,s.reps),max:prMax(d),ok:s.reps.filter(v=>prOk(d,v)).length});
const sScore=(d,s)=>s.score!=null?s.score:prScore(d,s.reps),sMax=(d,s)=>s.max!=null?s.max:prMax(d),sOk=(d,s)=>s.ok!=null?s.ok:s.reps.filter(v=>prOk(d,v)).length;
const pct=v=>Math.round(v*100)+'%';

/* ---------- ANALYSIS: the same for every drill ---------- */
function drillStats(sid,id){const d=drill(id,sid),L=prSame(sid,id),v=L.map(s=>sOk(d,s)/s.reps.length),sc=L.map(s=>sScore(d,s)),n=L.length,o={d,n,best:n?Math.max(...sc):null,avg:n?inMean(sc.slice(-5)):null,last:n?sc[n-1]:null,rate:n?inMean(v.slice(-5)):null};
 const k=Math.min(10,Math.floor(n/2));o.trend=k>=5?{...evMeans(v.slice(-2*k,-k),v.slice(-k)),n:k}:null;
 const an=d.tpl.analysis||{},G={};L.slice(-10).forEach(s=>prStations(d,s.seed).forEach((l,i)=>{if(s.reps[i]===undefined)return;const x=G[l]||(G[l]={l,n:0,ok:0});x.n++;if(prOk(d,s.reps[i]))x.ok++}));
 const ord=d.rand||d.st.map(x=>x[0]);o.by=an.split==='station'&&ord.length>1?ord.map(l=>G[l]).filter(Boolean):[];
 /* the lowest station is only named when it is clearly below the others, allowing for every station being a candidate */
 const full=o.by.filter(x=>x.n>=Math.max(20,an.min||0)),all=full.reduce((t,x)=>[t[0]+x.ok,t[1]+x.n],[0,0]),w=full.slice().sort((x,y)=>x.ok/x.n-y.ok/y.n)[0],e=full.length>1?evShares(all[0]-w.ok,all[1]-w.n,w.ok,w.n,full.length):null;o.weak=e&&e.sure&&e.d<0?w:null;
 if(d.ty==='dir'){const r=L.slice(-10).flatMap(s=>s.reps);o.left=r.filter(x=>x==='L').length;o.right=r.filter(x=>x==='R').length}
 return o}
/* ---------- COMPARISON: target and level (average, best and the course are on every drill) ---------- */
function drillTarget(sid,d){const t=d.target;if(!t)return null;if(t==='average'){const a=prAvg(sid,d.id);return a==null?null:{v:Math.min(prMax(d),Math.floor(a)+1),t:'Beat your average'}}return {v:Math.max(1,Math.ceil(prMax(d)*t.pct/100)),t:'Target'}}
/* what a level would hole from these distances, for made putts only, where the model is published data */
function drillLevel(d,bk){if(!d.level||d.a!=='putt'||d.ty!=='make'||!d.rng)return null;const L=d.rand?d.rand.map(l=>[parseFloat(l),d.reps/d.rand.length]):d.st.map(([l,n])=>[parseFloat(l),n]);return L.reduce((t,[x,n])=>t+n*makeRate(x,bk)/100,0)}

/* ---------- the same shot in rounds ---------- */
const LINKS=['p37','pmid','lag','ud','chip','sand','w30','a100','a150','a200','aall','fw'];
const linksFor=sid=>[...LINKS,...uniq0(prS(sid).sessions.map(s=>(drill(s.d,sid)||{}).link).filter(k=>k&&!LINKS.includes(k)))];
const uniq0=L=>[...new Set(L)];
function linkDrill(sid,k){const id=k.startsWith('x:')?k.slice(2):null;if(id)return drill(id,sid);const L=DRILL_BOOK.filter(b=>b.compare.group===k).map(b=>drill(b.id,sid));return L.find(d=>!d.off)||L[0]}
function linkDef(sid,k){const d=linkDrill(sid,k),M=MATCH[d.match],c=d.zones&&d.zones.length===3&&d.zones[1][2]?d.circ*2:d.circ;return {t:M.n(d),u:M.u(c),a:d.a,rng:d.rng,c,d,M}}
function linkCourse(sid,k){const D=inData(sid,'0',true),g={},L=linkDef(sid,k);D.shots.forEach(s=>{const key=s.ri+'.'+s.hole;(g[key]=g[key]||[]).push(s)});
 const per=D.per.map(p=>({r:p.r,ok:0,n:0}));Object.values(g).forEach(H=>{const st={};H.forEach((s,j)=>{const hit=L.M.hit(s,L.d,L.c,H,j,st);if(hit!==null){const P=per[s.ri];P.n++;if(hit)P.ok++}})});
 const pool=a=>{const n=a.reduce((t,x)=>t+x.n,0);return n?a.reduce((t,x)=>t+x.ok,0)/n:null},use=per.filter(x=>x.n);
 return {per:use,N:use.reduce((t,x)=>t+x.n,0),all:pool(use),comp:pool(use.filter(x=>isComp(x.r))),casual:pool(use.filter(x=>!isComp(x.r)))}}

/* ---------- CHECKING a template before it is saved. Returns what to fix, in plain words ---------- */
const DR_LIM={putt:[1,100],arg:[1,50],app:[20,300],ott:[100,400]};
const cleanT=s=>String(s||'').replace(/&/g,'and').replace(/[<>"`{}]/g,'').trim();
function drillCheck(t){const E=[],su=t.setup,sc=t.score,n=su.order==='random'?su.balls:(su.from==='golfer'?3:su.from==='lies'?1:(su.values||[]).length)*su.balls;
 if(cleanT(t.name).length<3)E.push('Give it a name.');else if([...DRILL_BOOK,...madeDrills()].some(x=>x.id!==t.id&&!x.archived&&x.name.toLowerCase()===t.name.toLowerCase()))E.push('Another drill already has this name.');
 if(su.from==='fixed'){const [a,b]=DR_LIM[t.area];if(!su.values.length)E.push('Add at least one distance.');else if(su.values.some(v=>v<a||v>b))E.push(`Keep distances between ${a} and ${b} ${UNIT[t.area]}.`);if(su.values.length>8)E.push('Use eight distances or fewer.')}
 if(su.from==='named'&&!su.values.length)E.push('Name at least one shot.');
 if(su.order==='random'&&su.from!=='golfer'&&(su.values||[]).length<2)E.push('A random order needs at least two distances or shots.');
 if(n<3)E.push('Use at least three balls.');if(n>60)E.push('Keep it to 60 balls or fewer.');
 if((sc.type==='make'||sc.type==='streak')&&sc.labels.some(l=>!l))E.push('Name both score buttons.');
 if(sc.type==='zones'){const z=sc.zones;if(z.some(x=>!x.l))E.push('Name every zone.');if(!z.some(x=>x.ok)||z.every(x=>x.ok))E.push('Mark which zones count as a success, and leave at least one that doesn’t.');if(z.some((x,i)=>i&&x.p>z[i-1].p))E.push('List zones from most points to least.');if(!(z[0].p>0))E.push('The best zone needs points.')}
 if(!(t.steps||[]).some(Boolean))E.push('Write at least one step.');
 /* a {token} the drill can't fill would show as raw text */
 const has={balls:1,n:1,width:1,full:1,event:1,...(su.from==='golfer'||su.from==='fixed'?{span:1,list:1,lo:1,hi:1}:{}),...(su.from==='lies'?{lies:1}:{}),...(sc.circle?{c:1,'2c':1}:{})},tk=[t.name,t.why,...(t.steps||[]),...(sc.zones||[]).map(z=>z.l)].flatMap(x=>[...String(x||'').matchAll(/\{(.*?)\}/g)].map(m=>m[1]));
 uniq0(tk.filter(k=>!has[k])).forEach(k=>E.push(k==='c'||k==='2c'?'{'+k+'} needs a circle, which comes with “Where it finished” scoring.':['span','list','lo','hi'].includes(k)?'{'+k+'} needs distances, and this drill has none.':'{'+k+'} isn’t something the app can fill in.'));
 E.push(...mediaCheck(t));return E}
