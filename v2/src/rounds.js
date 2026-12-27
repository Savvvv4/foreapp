/* ================= ROUNDS & STROKES GAINED =================
   Ported from v1 (src/6.js + src/11.js): shot-by-shot entry told as a story, exact strokes gained per shot,
   a round report, and a strokes gained page per part of the game. Score-only rounds keep an estimate.
   Off the green in yards, on the green in feet. Tour tables: Broadie's published PGA Tour baselines (approximate).
   Handicap baselines: Fore! beta model, tour + (hcp+6) x skill gap, calibrated to average scores (~74 scratch, ~84 for a 10, ~93 for a 20). */
const COURSES=[{n:'Aravalli Links',p:[4,4,3,5,4,4,3,4,5,4,3,4,5,4,4,3,4,5]},{n:'Sohna Road Golf Centre',p:[5,4,3,4,4,5,4,3,4,4,4,3,5,4,4,3,5,4]},{n:'Golfers’ Green',p:[4,3,4,5,4,3,4,4,5,4,4,3,4,5,3,4,4,5]},{n:'Golmuri Golf Club, Jamshedpur',p:[3,5,4,4,3,4,3,4,5,3,5,4,4,3,4,3,4,5],y:[188,515,435,278,189,396,200,445,509,188,515,435,278,189,396,200,445,509],si:[17,9,5,15,11,3,13,1,7,18,10,6,16,12,4,14,2,8]},{n:'Beldih Golf Club, Jamshedpur',p:[3,4,5,4,4,4,5,3,4,3,4,5,4,4,4,5,3,4],y:[197,428,502,402,422,415,560,188,390,197,428,502,402,422,415,560,188,390],si:[15,1,9,13,7,5,3,17,11,16,2,10,14,8,6,4,18,12]},{n:'Golmuri + Beldih (Tata Open card)',p:[3,5,4,4,3,4,3,4,5,3,4,5,4,4,4,5,3,4],y:[185,515,435,278,189,396,200,445,509,197,428,502,402,422,415,560,188,390],si:[17,9,5,15,11,3,13,1,7,16,2,10,14,8,6,4,18,12]}];
(function(){const Y=(p,i)=>p===3?150+(i*37)%45:p===4?345+(i*53)%90:495+(i*29)%70;
 COURSES[0].y=[365,340,165,480,385,330,150,395,505,360,175,350,470,400,325,140,380,500].map(m=>Math.round(m*1.0936));COURSES[0].si=[7,11,15,3,1,13,17,5,9,8,16,2,6,4,14,18,10,12];
 COURSES.forEach((c,ci)=>{if(!c.y)c.y=c.p.map((p,i)=>Y(p,i+ci*7));if(!c.si)c.si=c.p.map((p,i)=>((i*7+ci*3)%18)+1)})})();
/* benchmarks, best first: built for competitive juniors, elite amateurs and pros */
/* traditional stats by level: see the project doc fore-benchmarks.md (PGA Tour 2026, Shot Scope and Arccos by handicap; +4 interpolated) */
const BASE={tour:{n:'Tour pro',fw:.606,gir:.671,scr:.59,putts:29.0},'-4':{n:'+4 handicap',fw:.56,gir:.62,scr:.56,putts:29.6},0:{n:'Scratch',fw:.50,gir:.56,scr:.52,putts:30.3},5:{n:'5 handicap',fw:.50,gir:.41,scr:.46,putts:31.0},10:{n:'10 handicap',fw:.47,gir:.33,scr:.39,putts:31.2}};
const BK_ORDER=['tour','-4','0','5','10'];
const CATS=[['ott','Off the tee'],['app','Approach'],['arg','Greenside'],['putt','Putting']];
const SGT={
 T:[[100,2.92],[120,2.99],[140,2.97],[160,2.99],[180,3.05],[200,3.12],[220,3.17],[240,3.25],[260,3.45],[280,3.65],[300,3.71],[320,3.79],[340,3.86],[360,3.92],[380,3.96],[400,3.99],[420,4.02],[440,4.08],[460,4.17],[480,4.28],[500,4.41],[520,4.54],[540,4.65],[560,4.74],[580,4.79],[600,4.82]],
 F:[[5,2.10],[10,2.18],[20,2.40],[30,2.52],[40,2.60],[60,2.70],[80,2.75],[100,2.80],[120,2.85],[140,2.91],[160,2.98],[180,3.08],[200,3.19],[220,3.32],[240,3.45],[260,3.58],[280,3.69],[300,3.78],[350,3.95],[400,4.10],[500,4.40],[600,4.75]],
 R:[[5,2.20],[10,2.34],[20,2.59],[30,2.70],[40,2.78],[60,2.91],[80,2.96],[100,3.02],[120,3.08],[140,3.15],[160,3.23],[180,3.31],[200,3.42],[220,3.53],[240,3.64],[260,3.74],[280,3.83],[300,3.90],[400,4.20],[500,4.50],[600,4.85]],
 S:[[5,2.33],[10,2.43],[20,2.53],[30,2.66],[40,2.82],[60,3.15],[80,3.24],[100,3.23],[120,3.21],[140,3.22],[160,3.28],[180,3.40],[200,3.55],[220,3.70],[240,3.84],[260,3.93],[300,4.05],[400,4.35]],
 X:[[20,3.00],[40,3.20],[60,3.45],[80,3.60],[100,3.80],[120,3.78],[140,3.80],[160,3.81],[180,3.82],[200,3.87],[220,3.92],[240,3.97],[260,4.03],[280,4.10],[300,4.20],[400,4.45]],
 G:[[1,1.00],[2,1.01],[3,1.04],[4,1.13],[5,1.23],[6,1.34],[7,1.42],[8,1.50],[9,1.56],[10,1.61],[15,1.78],[20,1.87],[30,1.98],[40,2.06],[50,2.14],[60,2.21],[90,2.40],[120,2.55]]};
function sxInterp(t,x){if(x<=t[0][0])return t[0][1];for(let i=1;i<t.length;i++)if(x<=t[i][0]){const[a,b]=t[i-1],[c,d]=t[i];return b+(d-b)*(x-a)/(c-a)}const n=t.length,[a,b]=t[n-2],[c,d]=t[n-1];return d+(d-b)*(x-c)/(c-a)}
function sxGap(lie,d,h){const s=Math.max(0,h+6);if(lie==='G')return s*.0026*Math.sqrt(d);d*=.9144;return s*(.021+.00013*Math.min(d,250)+.000026*Math.max(0,d-250)+({R:.004,S:.009,X:.008}[lie]||0))}
function sxE(lie,d,h){const b=sxInterp(SGT[lie],d);return h==null?b:b+sxGap(lie,d,h)}
const sxH=bk=>bk==='tour'?null:+bk;
function sxCat(p,par){if(p.lie==='G')return 'putt';if(p.lie==='T'&&par>3)return 'ott';return p.d<=30?'arg':'app'}
function sxShots(h,h0){const P=h.pos,out=[];P.forEach((a,i)=>{const b=P[i+1];out.push({i,lie:a.lie,d:a.d,side:a.side,pen:a.pen||0,club:a.club,miss:a.miss,why:a.why,intent:a.intent,flag:a.flag,cat:sxCat(a,h.p),next:b||null,sg:sxE(a.lie,a.d,h0)-(b?sxE(b.lie,b.d,h0):0)-1-(a.pen||0)})});return out}
function sxRound(r,h0){const cats={ott:0,app:0,arg:0,putt:0},holes=[],shots=[];r.holes.forEach((h,k)=>{const sh=sxShots(h,h0).map(s=>({...s,hole:k}));let t=0;sh.forEach(s=>{cats[s.cat]+=s.sg;t+=s.sg;shots.push(s)});holes.push({sg:t,s:h.s,p:h.p})});return {cats,holes,shots,total:Object.values(cats).reduce((a,b)=>a+b,0)}}
function sxEquiv(shots,cat){const f=h=>shots.filter(s=>!cat||s.cat===cat).reduce((t,s)=>t+sxE(s.lie,s.d,h)-(s.next?sxE(s.next.lie,s.next.d,h):0)-1-s.pen,0);let lo=-6,hi=40;if(f(lo)>=0)return lo;if(f(hi)<=0)return hi;for(let k=0;k<40;k++){const m=(lo+hi)/2;if(f(m)<0)lo=m;else hi=m}return (lo+hi)/2}
const sxHc=h=>h<-.5?'+'+Math.round(-h):String(Math.round(h));
const sx2=v=>{const r=+v.toFixed(2);return (r>0?'+':r<0?'−':'')+Math.abs(r).toFixed(2)};
const sg1=v=>Math.abs(v)<.05?'0.0':(v>=0?'+':'−')+Math.abs(v).toFixed(1);
const sxCls=v=>v>=.05?'sgp':v<=-.05?'sgn':'';
const sxOrd=n=>n+(n%10===1&&n!==11?'st':n%10===2&&n!==12?'nd':n%10===3&&n!==13?'rd':'th');
const sxWord=n=>['no','one','two','three','four','five'][n]||String(n);
const SCN=d=>({'-3':'Albatross','-2':'Eagle','-1':'Birdie','0':'Par','1':'Bogey','2':'Double','3':'Triple'})[d]||(d>3?'+'+d:'Ace');
const LIEC={T:'#8D949E',F:'#52C98E',R:'#2F8F5E',S:'#D9C49A',X:'#9A6A48',G:'#8FE0B0'};
const LIEN={T:'Tee',F:'Fairway',R:'Rough',S:'Sand',X:'Trees',G:'Green'};
const sideW=s=>s==='L'?'left':s==='R'?'right':s==='SH'?'short':s==='LG'?'long':'';
const lieWord=r=>r.lie==='F'?'fairway':r.lie==='R'?(r.side==='L'||r.side==='R'?sideW(r.side)+' rough':r.side?'rough, '+sideW(r.side):'rough'):r.lie==='S'?(r.side==='L'||r.side==='R'?sideW(r.side)+' bunker':r.side?'bunker, '+sideW(r.side):'bunker'):r.lie==='X'?(r.side?'trees, '+sideW(r.side):'trees'):r.lie==='T'?'tee':'green';
const isSbs=r=>!!(r&&r.sbs);
const BAND={app:[[30,100,'30–100 yd'],[100,150,'100–150 yd'],[150,200,'150–200 yd'],[200,999,'200 yd +']],putt:[[0,2,'Up to 2 ft'],[2,6,'3–6 ft'],[6,10,'7–10 ft'],[10,15,'11–15 ft'],[15,20,'16–20 ft'],[20,30,'21–30 ft'],[30,40,'31–40 ft'],[40,50,'41–50 ft'],[50,999,'Over 50 ft']]};

/* simulator: sample rounds and the "Say it" demo */
function sxRng(seed){let a=seed>>>0;return ()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function sxSimHole(r,lenY,par,P){const nrm=()=>{let u=0,v=0;while(!u)u=r();while(!v)v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)},pick=a=>{let x=r(),c=0;for(const[k,p]of a){c+=p;if(x<c)return k}return a[a.length-1][0]};
 const len=lenY*.9144,pos=[{lie:'T',d:len,pen:0}];let cur=pos[0],g=0;
 while(g++<14){const{lie,d}=cur;let nl,nd,pen=0;
  if(lie==='G'){if(r()<1/(1+Math.pow(d/P.pk,2.1)))break;nl='G';nd=Math.max(1,Math.round(d*(P.lg||.11)+Math.abs(nrm())*(P.lg?.8:1.4)+(d>25?1:0)))}
  else if(lie==='T'&&par>3){const dist=P.dr+nrm()*20;nd=Math.max(15,Math.round(d-dist));nl=pick([['F',.5],['R',.38],['S',.05],['X',.04],['P',.03]]);if(nl==='P'){pen=1;nl='R';nd=Math.round(d-dist*.8)}if(nl==='X')nd+=10}
  else if(d>215){nd=Math.max(30,Math.round(d-(165+nrm()*25)));nl=pick([['F',.55],['R',.33],['S',.08],['X',.04]])}
  else if(d>27){let pg=Math.max(.05,(lie==='F'||lie==='T'?.8:lie==='R'?.62:lie==='S'?.5:.25)-d/(lie==='T'?330:300))*P.gk;if(d>120&&d<185)pg*=(P.mi||.5);
   if(r()<pg){nl='G';nd=Math.max(3,Math.round(Math.exp(Math.log(d*.2+4)+nrm()*.45)))}else if(r()<.045){pen=1;nl='R';nd=Math.max(15,Math.round(d*.2+10))}else{nl=pick([['R',.55],['S',.28],['F',.17]]);nd=Math.max(4,Math.round(6+Math.abs(nrm())*10+d*.04))}
   if(lie==='X'&&r()<.5){nl=pick([['F',.5],['R',.5]]);nd=Math.max(30,Math.round(d*.45))}}
  else{if(r()<.03)break;if(r()<(lie==='S'?.62*(P.sd||1):lie==='R'?.84:.93)){nl='G';nd=Math.max(2,Math.round((P.cl?1:3)+d*(P.cl||.35)+Math.abs(nrm())*(P.cl?2.5:5)))}else{nl=lie==='S'?pick([['S',.5],['R',.5]]):'R';nd=Math.max(3,Math.round(d*.5+2))}}
  cur.pen=pen;cur={lie:nl,d:nd,pen:0};if(nl!=='F'&&nl!=='G'){const hh=Math.round(nd*7+d*13+g*31)%100;cur.side=(lie==='T'&&par>3)?(hh<66?'R':'L'):lie==='T'?(hh<54?'L':'R'):(hh<30?'L':hh<58?'R':hh<84?'SH':'LG')}if(pen&&!cur.side)cur.side='R';pos.push(cur)}
 pos.forEach((p,i)=>{if(p.lie!=='G')p.d=i===0?lenY:Math.max(1,Math.round(p.d/.9144))});return pos}
function sxHoleFromPos(pos,p){const s=pos.length+pos.reduce((a,x)=>a+(x.pen||0),0),pt=pos.filter(x=>x.lie==='G').length;return {p,s,pt,fw:p>3?(pos[0].pen?'r':pos[1]&&pos[1].lie==='F'?'hit':(pos[1]&&pos[1].side==='L'?'l':'r')):null,pos}}
function sxSimRound(seed,c,P,d){const r=sxRng(seed);return {id:nid('rd'),course:c.n,d,sbs:true,holes:c.p.map((p,i)=>sxHoleFromPos(sxSimHole(r,c.y[i],p,P),p))}}

/* ---------- the store: rounds per student, in the shared world ---------- */
/* a season for Savdeep: sand is the leak all year; putting jumps after Chiragh's putting lesson on Sat 21 Nov */
/* the season: events (tournaments, qualifiers) with markers and field averages, plus practice and casual rounds */
const SEASON=[[0,'2026-08-09',{type:'prac'}],
 [1,'2026-08-20',{type:'tour',event:'Sohna Amateur Open',rd:1,of:3,wind:'calm'}],[1,'2026-08-21',{type:'tour',event:'Sohna Amateur Open',rd:2,of:3,wind:'breezy'}],[1,'2026-08-22',{type:'tour',event:'Sohna Amateur Open',rd:3,of:3,wind:'calm'}],
 [0,'2026-09-06',{type:'prac'}],
 [2,'2026-09-13',{type:'qual',event:'State team trials',rd:1,of:2,wind:'windy'}],[2,'2026-09-14',{type:'qual',event:'State team trials',rd:2,of:2,wind:'breezy'}],
 [0,'2026-10-04',{type:'casual'}],
 [0,'2026-10-15',{type:'tour',event:'Aravalli Links Championship',rd:1,of:3,wind:'calm'}],[0,'2026-10-16',{type:'tour',event:'Aravalli Links Championship',rd:2,of:3,wind:'calm'}],[0,'2026-10-17',{type:'tour',event:'Aravalli Links Championship',rd:3,of:3,wind:'breezy'}],
 [0,'2026-11-07',{type:'prac'}],[1,'2026-11-14',{type:'casual'}],[0,'2026-11-22',{type:'prac'}],
 [2,'2026-11-24',{type:'tour',event:'Golfers’ Green Classic',rd:1,of:2,wind:'breezy'}],[2,'2026-11-25',{type:'tour',event:'Golfers’ Green Classic',rd:2,of:2,wind:'calm'}]];

const SEASON_SEED=300,GK=1.75,MI=1.0;
function seasonP(d,i){const after=d>'2026-11-21',t=i/15;return {dr:258+t*6,gk:GK+t*.2,mi:MI+t*.1,cl:.14,pk:after?11.5:8.6+t*.4,sd:1.2,lg:after?.035:.05}}
const CLUBS=['Driver','3-wood','5-wood','2-iron','4-iron','5-iron','6-iron','7-iron','8-iron','9-iron','PW','50°','54°','58°'];
const CLUB_YD=[290,255,235,225,212,200,188,176,163,150,137,120,102,85];
function clubFor(p,i,par){const d=p.d;if(i===0&&par>3)return d>=400?'Driver':(d*7)%3?'Driver':'3-wood';if(p.lie==='S'&&d<=40)return '58°';if(d<=60)return d<=30&&p.lie!=='R'&&(d%3)?'54°':'58°';let b=0,bd=1e9;CLUB_YD.forEach((y,j)=>{const t=Math.abs(y-(d+(p.lie==='R'?8:p.lie==='S'?10:0)));if(t<bd&&j>0){bd=t;b=j}});return CLUBS[b]}
function tourTag(r,seed){r.detail='tour';r.holes.forEach((h,k)=>h.pos.forEach((p,i)=>{if(p.lie!=='G')p.club=clubFor(p,i,h.p)}));puttSample(r,seed)}
/* pressure shows up where it does for most elite players: the first tee and the closing holes of an event, most in a final round */
function simCtx(seed,c,P,d,ctx){const r=sxRng(seed),comp=ctx.type==='tour'||ctx.type==='qual',fin=comp&&ctx.rd===ctx.of;
 return {id:nid('rd'),course:c.n,d,sbs:true,ctx:{...ctx},holes:c.p.map((p,i)=>{let Q=P;if(comp&&(i===0||i>=15))Q={...P,pk:P.pk*(fin?.62:.8),gk:P.gk*(fin?.8:.9),dr:P.dr-5};if(ctx.wind==='windy')Q={...Q,gk:Q.gk*.88,dr:Q.dr-6};else if(ctx.wind==='breezy')Q={...Q,gk:Q.gk*.95};return sxHoleFromPos(sxSimHole(r,c.y[i],p,Q),p)})}}
function roundsSample(){const R=SEASON.map(([c,d,ctx],i)=>{const r=simCtx(SEASON_SEED+i,COURSES[c],seasonP(d,i),d,ctx);if(i>=6)tourTag(r,i);
  if(ctx.type==='tour'||ctx.type==='qual'){const sc=r.holes.reduce((t,h)=>t+h.s,0),ex=sc+sxRound(r,null).total;r.ctx.field=Math.round((ex+3.6+({windy:1.8,breezy:.7}[ctx.wind]||0)+((i*37)%9-4)/10)*10)/10}return r});enrichSample(R);return {sk:R}}
const rds=sid=>{if(!S.rds){S.rds=FRESH?{}:roundsSample();S.se=null;S.arMode='adv'}return S.rds[sid]||(S.rds[sid]=[])};
const findR=id=>{rds('sk');for(const w in S.rds){const r=S.rds[w].find(x=>x.id===id);if(r)return {r,w}}return {}};
function rstat(r){let fwN=0,fwH=0,gir=0,putts=0,miss=0,saved=0,score=0,par=0;r.holes.forEach(h=>{score+=h.s;par+=h.p;putts+=h.pt;if(h.p>3&&h.fw){fwN++;if(h.fw==='hit')fwH++}if(h.s-h.pt<=h.p-2)gir++;else{miss++;if(h.s<=h.p)saved++}});return {fwN,fwH,gir,putts,miss,saved,score,par,n:r.holes.length}}
function sgEst(r,bk){const B=BASE[bk],s=rstat(r),f=s.n/18;return {ott:(s.fwH-B.fw*s.fwN)*.25,app:(s.gir-B.gir*s.n)*.6,arg:(s.saved-B.scr*s.miss)*.8,putt:(B.putts*f-s.putts)*.9}}
const sgOf=(r,bk)=>isSbs(r)?sxRound(r,sxH(bk)).cats:{ott:0,app:0,arg:0,putt:0};
function sgAvg(sid,bk,n=5){const R=rds(sid).filter(isSbs).slice(-n);if(!R.length)return null;const o={ott:0,app:0,arg:0,putt:0};R.forEach(r=>{const g=sgOf(r,bk);for(const k in o)o[k]+=g[k]/R.length});return o}
const leak=g=>CATS.map(c=>[c,g[c[0]]]).sort((a,b)=>a[1]-b[1])[0];
/* who we compare with: golfers at your level, unless you pick another */
const BF_CACHE={};
const nextUp=h=>h>7?'5':h>2?'0':h>-2?'-4':'tour';
const baseFor=sid=>{const R=rds(sid).filter(isSbs);if(R.length>=3){const key=sid+R.length+R[R.length-1].id;if(BF_CACHE[sid]&&BF_CACHE[sid][0]===key)return BF_CACHE[sid][1];const sh=[];R.slice(-10).forEach(r=>sxRound(r,0).shots.forEach(x=>sh.push(x)));const b=nextUp(sxEquiv(sh,null));BF_CACHE[sid]=[key,b];return b}
 const s=stu(sid)||{},k=sid==='sk'?(S.golfer.level||s.levelK):s.levelK,m={new:'10','30':'10','20':'10','10':'5',single:'0',scratch:'-4',comp:'-4',pro:'tour'};if(k&&m[k])return m[k];const h=parseInt(String(s.level||'').replace(/\D/g,''),10);return h?(h>=10?'5':'0'):'0'};
const rbase=(a,sid)=>(S.rbase||{})[a.role+sid]||baseFor(sid);
ACT.rBase=(a,bk,L)=>{S.rbase=S.rbase||{};S.rbase[a.role+(L.p.sid||'sk')]=bk;a.refresh()};
const meName=sid=>sid==='sk'?(S.golfer.first||(stu('sk')||{}).name||'You').split(' ')[0]:((stu(sid)||{}).name||'').split(' ')[0];

/* ---------- shared pieces ---------- */
const baseSeg=(a,sid)=>{const bk=rbase(a,sid);return `<div class="seg">${BK_ORDER.map(b=>[b,BASE[b]]).map(([b,o])=>`<button class="${bk===b?'on':''}" data-act="rBase" data-arg="${b}" aria-pressed="${bk===b}">${o.n.replace(' handicap','').replace('Tour pro','Tour')}</button>`).join('')}</div>`};
function sgBars(g,sid,go=true){const M=Math.max(2,...Object.values(g).map(Math.abs));return `<div class="sgb">${CATS.map(([k,n])=>{const v=g[k],w=Math.abs(v)/M*50;return `<${go?'button':'div'} class="sgr" ${go?goA('sg',{id:k,sid}):''}><span class="t2" style="color:var(--ink);margin:0">${n}</span><span class="tr"><i class="${v>=0?'p':'n'}" style="width:${w}%;${v>=0?'left:50%':'right:50%'}"></i><u></u></span><b class="${v>=0?'sgp':'sgn'}">${sg1(v)}</b></${go?'button':'div'}>`}).join('')}</div>`}
function scorecard(r){const cell=h=>{const d=h.s-h.p;return `<i class="${d<=-2?'eg':d===-1?'bd':d===1?'bg':d>=2?'db':''}"><span>${h.s}</span></i>`};
 const part=(a,lbl)=>{const hs=r.holes.slice(a,a+9);if(!hs.length)return '';return `<div class="scg"><b>Hole</b>${hs.map((h,i)=>`<b>${a+i+1}</b>`).join('')}<b>${lbl}</b><span>Par</span>${hs.map(h=>`<span>${h.p}</span>`).join('')}<span>${hs.reduce((x,h)=>x+h.p,0)}</span><span class="me">Score</span>${hs.map(cell).join('')}<b class="tot">${hs.reduce((x,h)=>x+h.s,0)}</b></div>`};
 return `<div class="card">${part(0,'Out')}${part(9,'In')}<div class="rlegend"><span><i class="bd"></i>Birdie</span><span><i class="bg"></i>Bogey</span><span><i class="db"></i>Double+</span></div></div>`}
function statTiles(R){if(!R.length)return '';const a=R.map(rstat),av2=f=>a.reduce((x,s)=>x+f(s),0)/a.length,pct=(f,g)=>Math.round(a.reduce((x,s)=>x+f(s),0)/Math.max(1,a.reduce((x,s)=>x+g(s),0))*100);
 return `<div class="rtiles"><div><b>${av2(s=>s.score).toFixed(0)}</b><span>avg score</span></div><div><b>${av2(s=>s.putts).toFixed(0)}</b><span>putts</span></div><div><b>${pct(s=>s.fwH,s=>s.fwN)}%</b><span>fairways</span></div><div><b>${pct(s=>s.gir,s=>s.n)}%</b><span>greens</span></div></div>`}
const roundRow=(r,sid)=>{const s=rstat(r),d=s.score-s.par;return row(`<span class="ico ${isSbs(r)?'g':''} rscore">${s.score}</span>`,esc(r.course),`${fdate(r.d)} · ${s.putts} putts${isSbs(r)?'':' · score only'}`,`<span class="t1" style="margin-right:2px">${d===0?'E':(d>0?'+':'−')+Math.abs(d)}</span>${CHEV}`,goA('round',{id:r.id,sid}))};
/* dates as labels: the day under each point, the month once underneath its rounds, a thin divider where the month changes */
const ISO_D=/^\d{4}-\d\d-\d\d$/;
function lineChart(vals,labels,fmt,lab,o={}){const dated=labels.length>0&&labels.every(l=>ISO_D.test(l)),W=322,H=110,av=o.avg,mn=Math.min(...vals,av!=null?av:Infinity),mx=Math.max(...vals,av!=null?av:-Infinity),zero=fmt===sg1,M=zero?Math.max(1,...vals.map(Math.abs)):0,x=i=>vals.length<2?W/2:24+i*(W-48)/(vals.length-1),tp=av!=null?34:22,y=v=>zero?H/2-v/M*(H/2-22):tp+(1-(v-mn)/Math.max(1,mx-mn))*(H-tp-22);
 let months='';if(dated){const g=[];labels.forEach((l,i)=>{const m=l.slice(0,7);if(!g.length||g[g.length-1].m!==m)g.push({m,a:i,b:i});else g[g.length-1].b=i});
  months=g.map((G,k)=>`${k?`<line class="xs" x1="${((x(G.a-1)+x(G.a))/2).toFixed(1)}" x2="${((x(G.a-1)+x(G.a))/2).toFixed(1)}" y1="${H+2}" y2="${H+30}"/>`:''}<text class="xm" x="${((x(G.a)+x(G.b))/2).toFixed(1)}" y="${H+29}" text-anchor="middle">${MON[+G.m.slice(5)-1]}</text>`).join('')}
 return `<svg class="rchart" viewBox="0 0 ${W} ${H+(dated?34:16)}" width="100%" role="img" aria-label="${esc(lab)}">${zero?`<line x1="10" x2="${W-10}" y1="${H/2}" y2="${H/2}" stroke="var(--line)"/>`:''}${av!=null?`<line class="avl" x1="10" x2="${W-10}" y1="${y(av).toFixed(1)}" y2="${y(av).toFixed(1)}"/><line class="avl" x1="10" x2="26" y1="8" y2="8"/><text class="avt" x="31" y="11.5">Average ${av.toFixed(1)}</text>`:''}<polyline points="${vals.map((v,i)=>x(i)+','+y(v)).join(' ')}" fill="none" stroke="var(--ink)" stroke-width="2"/>${vals.map((v,i)=>{const last=i===vals.length-1;return `<circle cx="${x(i)}" cy="${y(v)}" r="${last?6:4}" fill="${last?'var(--orange)':'var(--paper)'}" stroke="${last?'var(--orange)':'var(--ink)'}" stroke-width="2"/><text x="${x(i)}" y="${y(v)-10}" text-anchor="middle">${fmt(v)}</text><text class="xl" x="${x(i)}" y="${H+12}" text-anchor="middle">${dated?+labels[i].slice(8):labels[i]}</text>`}).join('')}${months}</svg>`}
const dShort=s=>{const d=pdate(s);return d.getDate()+' '+MON[d.getMonth()]};

/* your game, by handicap, and the findings: shot-by-shot rounds only */
function sxAll(R,bk){const h0=sxH(bk),per=R.map(r=>sxRound(r,h0)),shots=[];per.forEach((p,ri)=>p.shots.forEach(s=>shots.push({...s,ri})));return {per,shots,n:R.length}}
function sxByHcp(R){const an=sxAll(R,'10'),eq=CATS.map(c=>[c,sxEquiv(an.shots,c[0])]).sort((a,b)=>a[1]-b[1]),ov=sxEquiv(an.shots,null),pos=h=>Math.max(0,Math.min(100,(h+5)/35*100));
 return `<div class="card" style="margin-top:12px"><div class="rcardh"><span class="t1">Your game, by handicap</span><span class="t3">${R.length} shot-by-shot round${R.length>1?'s':''}</span></div><p class="t3" style="margin:2px 0 14px">Each part of the game, rated as the handicap it plays like.</p><div class="sx-scale">${eq.map(([c,v])=>`<div class="sx-sr"><span class="t2" style="color:var(--ink);margin:0">${c[1]}</span><span class="sx-trk"><b style="left:${pos(v)}%;background:${v<=ov-1?'var(--green)':v>=ov+1?'var(--red)':'var(--muted)'}">${sxHc(v)}</b></span></div>`).join('')}<div class="sx-ix" style="left:calc(92px + (100% - 92px) * ${pos(ov)/100})"><span>Overall ${sxHc(ov)}</span></div><div class="sx-sr tk"><span></span><span class="sx-trk">${[-5,0,10,20,30].map(t=>`<i style="left:${pos(t)}%">${t<0?'+5':t}</i>`).join('')}</span></div></div></div>`}
function sxFindings(R,bk){const an=sxAll(R,bk),n=an.n,sh=an.shots,out=[];
 const pens=sh.filter(s=>s.pen);if(pens.length){const c=pens.reduce((a,s)=>a+s.sg,0)/n;out.push([c,`Penalties cost ${Math.abs(c).toFixed(1)} a round`,`${(pens.length/n).toFixed(1)} penalty shots a round, most of them ${pens.filter(s=>s.cat==='ott').length>=pens.length/2?'off the tee':'on approaches'}.`])}
 const om=sh.filter(s=>s.cat==='ott'&&s.next&&s.next.side);if(om.length>=6){const Rr=om.filter(s=>s.next.side==='R'),Ll=om.filter(s=>s.next.side==='L'),dom=Rr.length>=Ll.length?Rr:Ll,c=dom.reduce((a,s)=>a+s.sg,0)/n;out.push([c,`${Math.round(dom.length/om.length*100)}% of missed fairways go ${dom===Rr?'right':'left'}`,`They cost ${Math.abs(c).toFixed(1)} a round. A one-sided miss is something a coach can fix.`])}
 const holes=[];an.per.forEach(p=>p.holes.forEach(h=>holes.push(h)));const bl=holes.filter(h=>h.s-h.p>=2),lost=holes.filter(h=>h.sg<0).reduce((a,h)=>a+h.sg,0),lb=bl.reduce((a,h)=>a+h.sg,0);if(bl.length&&lost<0)out.push([lb/n,`${Math.round(lb/lost*100)}% of lost strokes come on big numbers`,`${(bl.length/n).toFixed(1)} double bogeys or worse a round.`]);
 let three=0;R.forEach(r=>r.holes.forEach(h=>{if(h.pt>=3)three++}));out.push([-three/n*.8,`${(three/n).toFixed(1)} three-putts a round`,three/n<1?'Lag putting is a strength.':'They mostly start from 30 feet and beyond.']);
 out.sort((a,b)=>a[0]-b[0]);return `<div class="sec"><h2 class="disp" style="margin:0;font-size:21px">What else we found</h2></div><div class="card tight">${out.slice(0,4).map(([v,t,s])=>rowS(`<span class="ico ${v<-.3?'o':'g'} sm">${ic(v<-.3?'target':'check',17,2)}</span>`,t,s)).join('')}</div>`}
function sxDesc(s,r){const h=r.holes[s.hole],from=s.lie==='T'?`Tee shot, par ${h.p}`:s.lie==='G'?`Putt from ${s.d} ft`:`${LIEN[s.lie]}, ${s.d} yd`;
 if(s.pen&&s.next&&s.next.lie===s.lie&&s.next.d===s.d)return [`${from} → penalty, replayed`,`Hole ${s.hole+1} · stroke and distance`];
 const to=!s.next?'holed':s.lie==='G'?`missed, ${s.next.d} ft left`:s.next.lie==='G'?`green, ${s.next.d} ft`:`${lieWord(s.next)} ${s.next.d} yd`;return [`${from} → ${to}`,`Hole ${s.hole+1} · ${CATS.find(c=>c[0]===s.cat)[1]}${s.pen?' · penalty':''}`]}

/* ---------- YOUR GAME (shared: the golfer's own page, and the coach's view of a student) ---------- */
def('game',{code:'NG20',name:'Your game',note:'L1. Strokes gained against golfers at your level: the biggest leak first, then every part of the game, then the rounds. The coach opens the same page from the student.',
 init:p=>({seg:p.seg||'over'}),
 render(a,p,f){const sid=p.sid||'sk',me=a.role==='golfer',R=rds(sid),bk=rbase(a,sid),g=sgAvg(sid,bk),sb=R.filter(isSbs).slice(-10),nm=meName(sid);let body='';
  if(f.seg==='over'){if(g){const [c,v]=leak(g);body=`<button class="sghero" ${goA('sg',{id:c[0],sid})}><span class="ey">Biggest leak · vs ${BASE[bk].n.toLowerCase()}</span><span class="big">${sg1(v)}</span><span class="sub">${v<0?'strokes a round on '+c[1].toLowerCase():me?'You are ahead everywhere. Nice.':nm+' is ahead everywhere.'}</span><span class="go">See where it comes from ${ic('chev',16,2.4)}</span></button>
   <div class="lbl">Compare with</div>${baseSeg(a,sid)}
   <div class="card" style="margin-top:12px"><div class="rcardh"><span class="t1">Strokes gained</span><span class="t3">Last ${Math.min(R.length,5)} rounds · a round</span></div>${sgBars(g,sid)}</div>
   ${sb.length?sxByHcp(sb):''}${sb.length?sxFindings(sb,bk):''}
   <div class="sec"><h2 class="disp" style="margin:0;font-size:21px">Score trend</h2><span class="t3">Last ${Math.min(R.length,6)}</span></div><div class="card" style="padding:12px">${lineChart(R.slice(-6).map(r=>rstat(r).score),R.slice(-6).map(r=>r.d),v=>String(v),'Score by round')}</div>`}
   else body=`<div class="card" style="text-align:center;padding:26px 20px"><span class="ico g" style="margin:0 auto 12px;width:56px;height:56px;border-radius:18px">${ic('flag',24,2)}</span><div class="disp" style="font-size:28px">${me?'Log a round to see where you lose shots':nm+' hasn’t logged a round yet'}</div><p class="t2" style="margin:8px 0 ${me?16:0}px">${me?'Shot by shot takes about 3 minutes after you play, and gives you exact strokes gained for every shot.':'When they do, you’ll see where they lose shots here.'}</p>${me?`<button class="btn w" data-go="g.addRound">${ic('plus',18,2.2)}Add a round</button>`:''}</div>`}
  if(f.seg==='rounds'){const resume=me&&S.se?`<button class="card" style="display:flex;gap:12px;align-items:center;margin-bottom:12px;box-shadow:inset 0 0 0 2px var(--orange)" data-go="g.se"><span class="ico o">${ic('flag',20,2)}</span><span class="grow" style="text-align:left"><span class="t1" style="display:block">Finish your round</span><span class="t2" style="display:block">${esc(S.se.c.n)}, hole ${S.se.h+1} · shot by shot</span></span>${CHEV}</button>`:'';
   body=resume+(R.length?statTiles(R.slice(-5))+`<div class="card tight" style="margin-top:12px">${R.slice().reverse().map(r=>roundRow(r,sid)).join('')}</div>`:`<div class="empty"><span class="ico g">${ic('flag',22,2)}</span>No rounds yet</div>`)}
  return SB()+H1(me?'Your game':esc(nm)+'’s game')+SCROLL(`<div class="pad"><div class="seg" style="margin-bottom:14px">${[['over','Overview'],['rounds','Rounds']].map(([k,l])=>`<button class="${f.seg===k?'on':''}" data-set="seg=${k}">${l}${k==='rounds'&&R.length?` <b>${R.length}</b>`:''}</button>`).join('')}</div>${body}</div>`,102,me?'pb-bar':'pb-tab')+(me?ABAR('',`<button class="btn" data-go="${S.se?'g.se':'g.addRound'}">${ic(S.se?'flag':'plus',18,2.2)}${S.se?'Finish your round':'Add a round'}</button>`):'')}});

/* ---------- ROUND REPORT (shared) ---------- */
def('round',{code:'NG21',name:'Round report',note:'L1. Shot-by-shot rounds get the full report: the finding in one line, the shots that decided it, hole by hole, and the handicap each part played like. Score-only rounds show an estimate.',
 render(a,p){const {r,w}=findR(p.id);if(!r)return SB()+H1('Round')+`<div class="empty" style="margin-top:120px">This round was deleted</div>`;const sid=w,me=a.role==='golfer',s=rstat(r),dd=s.score-s.par,bk=rbase(a,sid);r.sid=sid;
  const acts=me?`<div style="display:flex;gap:8px;margin-top:16px"><button class="btn line sm grow" data-act="rEdit" data-arg="${r.id}">${ic('edit',15,2)}${isSbs(r)?'Edit shots':'Edit scores'}</button><button class="btn line sm grow" data-act="rDel" data-arg="${r.id}">${ic('trash',15,2)}Delete</button></div>`:'';
  const ask=me&&S.golfer.joined&&stu('sk')?`<button class="card" style="display:flex;gap:12px;align-items:center;margin-top:12px" data-act="rAsk" data-arg="${r.id}">${coachAv('s')}<span class="grow" style="text-align:left"><span class="t1" style="display:block">Ask ${esc(S.coach.first)} about this round</span><span class="t2" style="display:block">${esc(S.coach.first)} can already see it</span></span>${CHEV}</button>`
   :!me?`<button class="card" style="display:flex;gap:12px;align-items:center;margin-top:12px" ${goA('c.videoLesson',{sid})}><span class="ico o">${ic('video',18,2)}</span><span class="grow" style="text-align:left"><span class="t1" style="display:block">Send ${esc(meName(sid))} a drill for this</span><span class="t2" style="display:block">A video lesson lands in their Swings</span></span>${CHEV}</button>`:'';
  const head=`<div style="margin:0 4px 14px"><div class="eyebrow">${fdate(r.d)}${isSbs(r)?' · Strokes gained':' · Scorecard'}</div><h1 class="disp" style="font-size:34px;margin:2px 0 0">${esc(r.course)}</h1></div>`;
  if(!isSbs(r)){const g=sgEst(r,bk);return SB()+H1('Round')+SCROLL(`<div class="pad">${head}<div class="sghero" style="flex-direction:row;align-items:flex-end;justify-content:space-between"><span class="big">${s.score}</span><span class="sub" style="padding-bottom:10px">${dd===0?'Level par':Math.abs(dd)+(dd>0?' over par':' under par')}</span></div><div style="margin-top:12px">${scorecard(r)}</div><div class="rtiles three"><div><b>${s.putts}</b><span>putts</span></div><div><b>${s.fwN?s.fwH+"/"+s.fwN:"–"}</b><span>fairways</span></div><div><b>${s.gir}/${s.n}</b><span>greens</span></div></div>
   <div class="card ar-c">${arNote('Logged as a scorecard, so this round has no strokes gained. It still counts towards scoring, Tiger 5 and Under pressure.')}</div>${ask}${acts}</div>`,102,'pb-tab')}
  const res=sxRound(r,sxH(bk)),C=CATS.map(c=>[c,res.cats[c[0]]]).sort((x,y)=>x[1]-y[1]),wo=C[0],be=C[3];
  let line='';if(wo[1]<-.3){let tail='';if(BAND[wo[0][0]]){const bs=BAND[wo[0][0]].map(([lo,hi,l])=>[l,res.shots.filter(x=>x.cat===wo[0][0]&&x.d>lo&&x.d<=hi).reduce((t,x)=>t+x.sg,0)]).sort((x,y)=>x[1]-y[1])[0];if(bs[1]<-.3)tail=Math.abs(bs[1])<=Math.abs(wo[1])?`, ${Math.abs(bs[1]).toFixed(1)} of them ${wo[0][0]==='app'?'from':'on putts of'} ${bs[0].toLowerCase()}`:`. The leak is ${bs[0].toLowerCase()} (${sg1(bs[1])})`}line=`${wo[0][1]} cost ${me?'you ':''}${Math.abs(wo[1]).toFixed(1)} strokes${tail}.`}
  if(be[1]>.3)line+=` ${be[0][1]} saved ${me?'you ':''}${be[1].toFixed(1)}.`;if(!line)line='An even round: no part of the game cost or saved more than a third of a stroke.';
  const sorted=res.shots.slice().sort((x,y)=>x.sg-y.sg),pick=sorted.slice(0,3).concat(sorted.slice(-2).reverse()),mh=Math.max(1,...res.holes.map(h=>Math.abs(h.sg)));
  return SB()+H1('Round')+SCROLL(`<div class="pad">${head}
  <div class="sghero"><span class="ey">Strokes gained vs ${BASE[bk].n.toLowerCase()}</span><span class="big">${sg1(res.total)}</span><span class="sub">${line}</span><span class="t3" style="color:inherit;opacity:.75;margin-top:2px">${s.score} · ${dd===0?'level par':Math.abs(dd)+(dd>0?' over':' under')} · ${res.shots.length} shots</span></div>
  <div class="lbl">Compare with</div>${baseSeg(a,sid)}<div class="card" style="margin-top:12px">${sgBars(res.cats,sid)}</div>
  <div class="sec"><h2 class="disp" style="margin:0;font-size:21px">Shots that decided it</h2></div><div class="card tight">${pick.map(x=>{const d=sxDesc(x,r);return rowS('',d[0],d[1],`<b class="${sxCls(x.sg)}" style="font-size:15px">${sx2(x.sg)}</b>`)}).join('')}</div>
  <div class="sec"><h2 class="disp" style="margin:0;font-size:21px">Hole by hole</h2><span class="t3">strokes gained</span></div><div class="card"><div class="sx-hb" style="grid-template-columns:repeat(${res.holes.length},1fr)">${res.holes.map(h=>`<span><i class="p" style="height:${h.sg>0?h.sg/mh*50:0}%"></i><i class="n" style="height:${h.sg<0?-h.sg/mh*50:0}%"></i></span>`).join('')}</div><div class="sx-hn" style="grid-template-columns:repeat(${res.holes.length},1fr)">${res.holes.map((h,i)=>`<span>${i+1}</span>`).join('')}</div></div>
  <div class="sec"><h2 class="disp" style="margin:0;font-size:21px">Played like a…</h2><span class="t3">handicap</span></div><div class="rtiles">${CATS.map(c=>`<div><b>${sxHc(sxEquiv(res.shots,c[0]))}</b><span>${c[1].toLowerCase()}</span></div>`).join('')}</div><p class="t3" style="margin:8px 4px 0">One round is noisy. Your game page uses the last 10.</p>
  <div style="margin-top:14px">${scorecard(r)}</div>${ask}${acts}</div>`,102,'pb-tab')}});
ACT.rDel=(a,id)=>{const {r,w}=findR(id);if(!r)return;const L=rds(w),i=L.indexOf(r);commit(()=>L.splice(i,1));a.back();a.toast('Round deleted',()=>{commit(()=>L.splice(i,0,r))})};
ACT.rEdit=(a,id)=>{const {r}=findR(id),c=COURSES.find(x=>x.n===r.course)||COURSES[0];if(isSbs(r)){sxStart(c,r);a.open('g.se')}else{S.ar={c,h:0,edit:r.id,d:r.d,holes:r.holes.map(h=>({...h}))};a.open('g.ar')}};
ACT.rAsk=(a,id)=>{const {r}=findR(id),s=rstat(r),bk=rbase(a,'sk'),g=sgOf(r,bk),[c,v]=leak(g),t=isSbs(r)&&v<-.3?`${c[1]} cost me ${Math.abs(v).toFixed(1)} at ${r.course}. What should I work on?`:`Shot ${s.score} at ${r.course}. What should I work on next?`;
 commit(()=>{chatPush('sk',{k:'ev',ic:'flag',t:`Round · ${r.course}`,s:`${s.score} · ${isSbs(r)?'shot by shot':'score only'}`});chatPush('sk',{k:'g',t});S.unread.coach.sk=(S.unread.coach.sk||0)+1},{to:'coach',ic:'msg',t:S.golfer.name||'Savdeep',s:t,go:['round',{id:r.id,sid:'sk'}]});a.open('chat',{sid:'sk'})};

/* ---------- STROKES GAINED, one part of the game (shared) ---------- */
def('sg',{code:'NG22',name:'Strokes gained',note:'L1. One part of the game, round by round. For shot-by-shot rounds it goes a level deeper: where it comes from, distance bands and the costliest shots.',
 init:p=>({k:p.id}),
 render(a,p,f){return areaPage(a,p,f)},
 render0(a,p,f){const sid=p.sid||'sk',me=a.role==='golfer',bk=rbase(a,sid),g=sgAvg(sid,bk);if(!g)return SB()+H1('Strokes gained')+`<div class="empty" style="margin-top:120px">No rounds yet</div>`;
  const k=f.k||leak(g)[0][0],cat=CATS.find(c=>c[0]===k),Ra=rds(sid).slice(-6),vals=Ra.map(r=>sgOf(r,bk)[k]),R=rds(sid).filter(isSbs).slice(-6),nm=meName(sid);
  let deep='';if(R.length){const an=sxAll(R,bk),list=an.shots.filter(s=>s.cat===k),n=an.n;
   let rows;if(BAND[k])rows=BAND[k].map(([lo,hi,l])=>[l,list.filter(s=>s.d>lo&&s.d<=hi)]);else if(k==='arg')rows=[['F','From fairway'],['R','From rough'],['S','From sand']].map(([L,l])=>[l,list.filter(s=>s.lie===L)]);else rows=[['F','Found fairway'],['R','Rough'],['S','Fairway bunker'],['X','Trees'],['P','Penalty']].map(([L,l])=>[l,list.filter(s=>L==='P'?s.pen:!s.pen&&s.next&&s.next.lie===L)]);
   rows=rows.filter(x=>x[1].length);const M=Math.max(.5,...rows.map(([l,ss])=>Math.abs(ss.reduce((t,s)=>t+s.sg,0)/n)));
   const extra=k==='putt'?`<div class="card" style="padding:4px 16px;margin-top:10px"><div class="sx-tbl"><b>Length</b><b>Holed</b><b>${BASE[bk].n.replace(' handicap',' hcp').replace('Tour pro','Tour')}</b><b>A round</b>${BAND.putt.map(([lo,hi,l])=>{const ss=list.filter(s=>s.d>lo&&s.d<=hi);if(!ss.length)return '';const m=ss.filter(s=>!s.next).length,kk=bk==='tour'?8:8-.07*(+bk+6),ex=ss.reduce((x,s)=>x+1/(1+Math.pow(s.d/kk,2.6)),0),v=ss.reduce((t,s)=>t+s.sg,0)/n;return `<span>${l}</span><span>${Math.round(m/ss.length*100)}%</span><span>${Math.round(ex/ss.length*100)}%</span><span class="${v>=0?'sgp':'sgn'}">${sg1(v)}</span>`}).join('')}</div></div>`
    :k==='app'?`<div class="card" style="padding:4px 16px;margin-top:10px"><div class="sx-tbl"><b>From</b><b>Green</b><b>Leave</b><b>A round</b>${BAND.app.map(([lo,hi,l])=>{const ss=list.filter(s=>s.d>lo&&s.d<=hi);if(!ss.length)return '';const gg=ss.filter(s=>s.next&&s.next.lie==='G'),v=ss.reduce((t,s)=>t+s.sg,0)/n;return `<span>${l}</span><span>${Math.round(gg.length/ss.length*100)}%</span><span>${gg.length?Math.round(gg.reduce((x,s)=>x+s.next.d,0)/gg.length)+' ft':'–'}</span><span class="${v>=0?'sgp':'sgn'}">${sg1(v)}</span>`}).join('')}</div></div>`
    :k==='ott'?`<p class="t3" style="margin:8px 4px 0">Average drive ${Math.round(list.filter(s=>s.next&&!s.pen).reduce((t,s)=>t+s.d-s.next.d,0)/Math.max(1,list.filter(s=>s.next&&!s.pen).length))} yd, measured to where the next shot started.</p>`:'';
   const worst=list.slice().sort((x,y)=>x.sg-y.sg).slice(0,3);
   deep=`${tourBlock(a,sid,{},inData(sid,bk),k)}
   <div class="sec"><h2 class="disp" style="margin:0;font-size:21px">Costliest shots</h2></div><div class="card tight">${worst.map(s=>{const d=sxDesc(s,R[s.ri]);return row('',d[0],`${d[1]} · ${fdate(R[s.ri].d)}`,`<b class="sgn" style="font-size:15px">${sx2(s.sg)}</b>`,goA('round',{id:R[s.ri].id,sid}))}).join('')}</div>`}
  const help=me?(S.golfer.joined&&stu('sk')?`<button class="btn w line" style="margin-top:18px" data-act="sgAsk" data-arg="${k}">${ic('msg',18,2)}Ask ${esc(S.coach.first)} for a drill</button>`:''):`<button class="btn w line" style="margin-top:18px" ${goA('c.videoLesson',{sid})}>${ic('video',18,2)}Send ${esc(nm)} a drill</button>`;
  return SB()+H1('Strokes gained')+SCROLL(`<div class="pad">${a.role==='golfer'?sgfBar(a):''}<div class="pills nw pf-areas" style="margin-bottom:12px">${CATS.map(([c,l])=>`<button class="pill sm ${k===c?'on':''}" data-set="k=${c}">${l}</button>`).join('')}</div>
  <div class="sghero"><span class="ey">${cat[1]} · ${rFilt(rds(sid)).length} rounds</span><span class="big">${sg1(g[k])}</span><span class="sub">${g[k]<0?'strokes lost':'strokes gained'} a round against a ${BASE[bk].n.toLowerCase()}</span></div>
  ${R.length?areaFinding(inData(sid,bk),k):''}<div class="card" style="padding:12px;margin-top:12px">${lineChart(vals,Ra.map(r=>r.d),sg1,cat[1]+' strokes gained by round')}</div>
  ${deep?`<div style="height:12px"></div>${deep}`:''}${help}</div>`,102,'pb-tab')}});
ACT.sgAsk=(a,k)=>{const g=sgAvg('sk',rbase(a,'sk')),c=CATS.find(x=>x[0]===k),t=`${c[1]} is ${g[k]<0?'costing me '+Math.abs(g[k]).toFixed(1):'only '+sg1(g[k])} a round. Got a drill for it?`;
 commit(()=>{chatPush('sk',{k:'g',t});S.unread.coach.sk=(S.unread.coach.sk||0)+1},{to:'coach',ic:'msg',t:S.golfer.name||'Savdeep',s:t,go:['game',{sid:'sk'}]});a.open('chat',{sid:'sk'})};

/* ---------- ADD A ROUND ---------- */
def('g.addRound',{lvl:'sheet',code:'NG23',name:'Add a round',note:'L2. Three modes: Scorecard (score, putts, fairways, greens; no strokes gained, a minute), Strokes gained (every shot, exact, 3 minutes) and Advanced (adds clubs, pin, wind and intent) — was Tour detail (adds clubs and putt misses, 5 minutes). Courses come with par, yardage and stroke index; a missing one is added from a scorecard photo.',
 render(a,p,f){if(S.arMode==='tour'||(S.arMode==='sbs'&&S.arClubs&&S.arCond!==false&&S.arModeV!==2))S.arMode='adv';S.arModeV=2;const m=S.arMode||'adv';rds('sk');
  /* three ways to log a round, from a quick scorecard to everything */
  const MODES=[['card','Scorecard','About 1 min','Score, putts, fairways and greens. No strokes gained.'],['sbs','Strokes gained','About 3 min','Where every shot was played from and how far. Exact strokes gained.'],['adv','Advanced','About 4 min','Score, putts and pin for every hole first, then every shot with clubs and where missed putts finished. Unlocks Clubs, good putts and the full round debrief.']];
  return SHEET('Add a round',`<div class="ar-modes" role="radiogroup" aria-label="How much to log">${MODES.map(([k,t,tm,d])=>`<button role="radio" aria-checked="${m===k}" class="ar-mode ${m===k?'on':''}" data-act="arMode" data-arg="${k}"><span class="ar-mr"><i></i></span><span class="grow"><span class="ar-mt"><b>${t}</b><em>${tm}</em></span><span class="ar-md">${d}</span></span></button>`).join('')}</div>
 <div class="lbl" style="margin-top:4px">Where did you play?</div><div class="card tight">${COURSES.map((c,i)=>row(`<span class="ico g">${ic('flag',18,2)}</span>`,esc(c.n),`Par ${c.p.reduce((x,y)=>x+y,0)} · ${c.y.reduce((x,y)=>x+y,0).toLocaleString('en-IN')} yd`,CHEV,`data-act="arGo" data-arg="${i}"`)).join('')}${row(`<span class="ico o">${ic('plus',18,2.2)}</span>`,'Can’t find your course?','Add it from a photo of the scorecard',CHEV,'data-go="g.addCourse"')}</div>`)}});
ACT.arMode=(a,m)=>{S.arMode=m;a.refresh()};
const RTYPE={tour:'Tournament',qual:'Qualifier',prac:'Practice',casual:'Casual'},WIND={calm:'Calm',breezy:'Breezy',windy:'Windy'};
const isComp=r=>!!(r&&r.ctx&&(r.ctx.type==='tour'||r.ctx.type==='qual'));
function arCtxUI(f){const c=S.arCtx||(S.arCtx={type:'prac',rd:1,of:1}),comp=c.type==='tour'||c.type==='qual';
 return `<div class="lbl">Round type</div><div class="seg sv-type">${['prac','casual','qual','tour'].map(k=>`<button class="${c.type===k?'on':''}" data-act="arCtx" data-arg="type=${k}">${RTYPE[k]}</button>`).join('')}</div>
 ${comp?`<input class="input" style="margin-top:10px" data-f="ev" value="${esc(f.ev!=null?f.ev:(c.event||''))}" placeholder="Event name" aria-label="Event name"><div class="row" style="padding:10px 2px 0"><span class="t2 grow" style="margin:0">Round</span><div class="pills">${[1,2,3,4].map(n=>`<button class="pill sm ${c.rd===n?'on':''}" data-act="arCtx" data-arg="rd=${n}">${n}</button>`).join('')}</div></div><div class="row" style="padding:6px 2px 0"><span class="t2 grow" style="margin:0">Rounds in the event</span><div class="pills">${[1,2,3,4].map(n=>`<button class="pill sm ${c.of===n?'on':''}" data-act="arCtx" data-arg="of=${n}">${n}</button>`).join('')}</div></div>`:''}
`}
ACT.arCtx=(a,arg,L)=>{const [k,v]=arg.split('=');const c=S.arCtx;c[k]=k==='rd'||k==='of'?+v:v;if(k==='rd'&&c.of<c.rd)c.of=c.rd;if(k==='of'&&c.rd>c.of)c.rd=c.of;a.paint(L)};
const arCtxNow=L=>{const c={...(S.arCtx||{type:'prac'})};delete c.wind;if(c.type==='tour'||c.type==='qual')c.event=((L&&L.f.ev)||c.event||'').trim()||(c.type==='qual'?'Qualifier':'Tournament');else{delete c.event;delete c.rd;delete c.of}return c};
ACT.arGo=(a,i,L)=>{const c=COURSES[+i],ctx=null;a.back();setTimeout(()=>{if((S.arMode||'sbs')==='card'){S.ar={c,h:0,d:iso(NOW),ctx,holes:c.p.map(p=>({p,s:p,pt:2,fw:p>3?'hit':null}))};a.open('g.ar')}else{sxStart(c);S.se.ctx=ctx;a.open('g.se')}},280)};
def('g.addCourse',{lvl:'sheet',short:true,code:'NG23',name:'Add a course',init:()=>({n:'Noida Golf Course'}),
 render(a,p,f){return SHEET('Add a course',`<p class="t2" style="font-size:14.5px;margin:0 4px 14px">Take a photo of the scorecard. We read par, stroke index and yardages. You can play it straight away, and our team checks it within two days.</p><div class="lbl" style="margin-top:0">Course name</div><input class="input" data-f="n" value="${esc(f.n)}" aria-label="Course name"><p class="t3" style="margin:10px 4px 0">In the prototype the photo step is simulated.</p>`,`<button class="btn w" data-act="sxScan">${ic('cam',18,2)}Use the sample scorecard</button>`)}});
ACT.sxScan=(a,_,L)=>{const n=(L.f.n||'').trim()||'New course',p=[4,4,3,5,4,3,4,5,4,4,3,4,5,4,4,3,4,5],c={n,p,y:p.map((x,i)=>x===3?155+(i*13)%35:x===4?350+(i*41)%70:500+(i*17)%45),si:[9,3,15,1,7,17,11,5,13,10,16,4,2,8,6,18,12,14],_user:1};COURSES.push(c);
 a.back();setTimeout(()=>{a.back();a.toast('Scorecard read: 18 holes');setTimeout(()=>{if((S.arMode||'sbs')==='card'){S.ar={c,h:0,d:iso(NOW),holes:c.p.map(p=>({p,s:p,pt:2,fw:p>3?'hit':null}))};a.open('g.ar')}else{sxStart(c);a.open('g.se')}},280)},280)};

/* ---------- SHOT BY SHOT: the hole as a story ---------- */
const sxSw=f=>f.score-f.putts-f.pens;
const sxRows=f=>[{lie:'T',d:f.tee}].concat(f.rows);
const sxType=(f,i)=>i===0?'tee':i<sxSw(f)?'swing':'putt';
const sxDone=r=>!!(r.lie&&r.d>0);
function sxRebuild(f){const sw=sxSw(f),old=f.rows||[],oS=old.filter(r=>r.lie!=='G'),oP=old.filter(r=>r.lie==='G'),rows=[];
 for(let i=0;i<sw-1;i++)rows.push(oS[i]?{...oS[i]}:{lie:null,d:null,side:null});for(let i=0;i<f.putts;i++)rows.push(oP[i]?{...oP[i]}:{lie:'G',d:null,side:null});
 f.rows=rows;f.penAt=(f.penAt||[]).filter(i=>i<sw).slice(0,f.pens);for(let c=0;f.penAt.length<f.pens&&c<sw;c++)if(!f.penAt.includes(c))f.penAt.push(c)}
const sxPos=f=>sxRows(f).map((r,i)=>{const p={lie:r.lie||'F',d:r.d||0,pen:f.penAt.filter(x=>x===i).length};if(r.side)p.side=r.side;const cl=i===0?f.teeClub:r.club;if(cl)p.club=cl;if(r.miss)p.miss=r.miss;if(r.intent)p.intent=r.intent;if(r.why&&(r.why==='speed'||puttAsk(r,sxRows(f)[i+1])))p.why=r.why;if(i===0?f.teeFlag:r.flag)p.flag=true;return p});
const sxTour=()=>!!(S.se&&S.se.detail==='tour');
const sxClubOf=(f,i)=>i===0?f.teeClub:(f.rows[i-1]||{}).club;
const sxHoled=f=>!!(f&&f.ok&&sxRows(f).every(sxDone));
function sxRowSG(f,h0){const P=sxRows(f);return P.map((a,i)=>{const b=P[i+1];if(!sxDone(a)||(b&&!sxDone(b)))return null;return sxE(a.lie,a.d,h0)-(b?sxE(b.lie,b.d,h0):0)-1-f.penAt.filter(x=>x===i).length})}
function sxNext(f,after){if(!f)return {k:'score'};if(!f.ok)return {k:'putts'};if(S.se.cond&&f.pin===undefined)return {k:'pin'};const P=sxRows(f),L=[],T=sxTour();if(T&&sxSw(f)>=1)L.push({k:'club',i:0});P.forEach((r,i)=>{if(!i)return;if(sxType(f,i)==='swing')L.push({k:'lie',i});L.push({k:'dist',i});if(T&&puttAsk(P[i-1],r))L.push({k:'why',i:i-1});if(T){if(sxType(f,i)==='swing')L.push({k:'club',i});else if(i<P.length-1)L.push({k:'miss',i})}});
 const open=b=>b.k==='lie'?!P[b.i].lie:b.k==='club'?!sxClubOf(f,b.i)&&!(S.se.skip||{})[S.se.h+'|'+b.k+b.i]:b.k==='why'?!P[b.i].why&&!(S.se.skip||{})[S.se.h+'|'+b.k+b.i]:b.k==='miss'?!P[b.i].miss&&!(S.se.skip||{})[S.se.h+'|'+b.k+b.i]:!(P[b.i].d>0);let s=0;if(after){const j=L.findIndex(b=>b.k===after.k&&b.i===after.i);if(j>=0)s=j+1}
 for(let j=s;j<L.length;j++)if(open(L[j]))return L[j];for(let j=0;j<s;j++)if(open(L[j]))return L[j];return {k:'done'}}
function sxClubPred(f,i,c,k){const P=sxRows(f),p=i===0?{lie:'T',d:f.tee}:P[i];return clubPredict(p.d,p.lie,i,c.p[k],f.wind,sxWs(),S.se.d)}
function sxPredict(f,i,c,k){const P=sxRows(f),pv=P[i-1],t=sxType(f,i),par=c.p[k];
 if(t==='tee')return [f.tee-20,f.tee-10,f.tee,f.tee+10,f.tee+20];
 if(t==='putt'){if(pv&&pv.lie==='G'){const v=pv.d<=12?1:pv.d<=25?2:3;return [1,1,v,v+1,v+2]};if(!pv||!pv.d)return [5,10,15,20,30];if(pv.d>120)return [15,25,35,45,60];if(pv.d>30)return [8,12,18,25,35];return [3,5,8,12,18]}
 const pd=pv&&pv.d,hist=i===1&&par>3?sxHist(c,k):null;let v=!pd?150:hist?hist:pv.lie==='T'&&par>3?pd-sxAvgDrive():pd>235?pd-180:pd>30?15:8;v=Math.max(5,Math.round(v/5)*5);const st=v>40?10:5;const o=[v-2*st,v-st,v,v+st,v+2*st].filter(x=>x>0);while(o.length<5)o.push(o[o.length-1]+st);return o}
const sxF=()=>S.se.holes[S.se.h].f;
/* where your tee shot usually leaves you on this hole (2+ rounds), and your average drive */
function sxHist(c,k){const v=rds('sk').filter(r=>r.course===c.n&&r.holes[k]&&r.holes[k].pos&&r.holes[k].pos[1]&&r.holes[k].pos[1].lie!=='G').map(r=>r.holes[k].pos[1].d).sort((a,b)=>a-b);return v.length>=2?v[Math.floor(v.length/2)]:null}
let SX_DRV=null;function sxAvgDrive(){if(SX_DRV)return SX_DRV;const d=[];rds('sk').forEach(r=>r.holes.forEach(h=>{const P=h.pos;if(P&&h.p>3&&P[1]&&!P[0].pen&&P[1].lie!=='G')d.push(P[0].d-P[1].d)}));SX_DRV=d.length?Math.round(inMean(d)):238;return SX_DRV}
const sxWs=()=>0;
const sxPrevWs=()=>{const e=S.se;for(let j=e.h-1;j>=0;j--){const f=e.holes[j].f;if(f&&f.ws)return f.ws}return 1};
const sxPrevWind=()=>{const e=S.se;for(let j=e.h-1;j>=0;j--){const f=e.holes[j].f;if(f&&f.wind)return f.wind}return 'calm'};
const seH0=()=>sxH(rbase(APPS.golfer||{role:'golfer'},'sk'));
function sxTrack(f,c,k,fi){const W=350,Hh=70,tx=22,gx=318,mid=35,len=c.y[k],P=f?sxRows(f):[{lie:'T',d:len}];
 const X=r=>r.lie==='G'?gx-5-Math.min(r.d,60)/60*14:tx+(1-Math.min(r.d,len)/len)*(gx-26-tx),Y=(r,i)=>{const s=r.side==='R'?1:-1;if(r.lie==='T'||r.lie==='F')return mid;if(r.lie==='G')return mid+(i%2?5:-5);if(r.lie==='R')return mid+s*17;if(r.lie==='S')return mid+s*13;return mid+s*26};
 const pts=P.map((r,i)=>sxDone(r)?[X(r),Y(r,i),i]:null).filter(Boolean),cur=fi&&fi.i>0?fi.i:-1;let gh='';
 if(cur>0&&!sxDone(P[cur])){const r=P[cur],pp=pts.filter(q=>q[2]<cur).pop()||[tx,mid],x=sxType(f,cur)==='putt'?gx-10:r.d?X(r):Math.min(gx-30,pp[0]+(gx-pp[0])*.55),y=r.lie&&r.lie!=='G'?Y(r,cur):mid;gh=`<circle class="sx-ghost" cx="${x}" cy="${y}" r="7"/>`}
 return `<svg class="sx-track" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Hole map with your shots"><rect x="2" y="2" width="${W-4}" height="${Hh-4}" rx="18" class="sx-rough"/><path d="M${tx-4} ${mid} C ${W*.35} ${mid-13}, ${W*.6} ${mid+12}, ${gx-16} ${mid}" class="sx-fwy"/><ellipse cx="${W*.62}" cy="${mid+17}" rx="12" ry="4.5" class="sx-sand"/><ellipse cx="${gx-28}" cy="${mid-18}" rx="9" ry="4" class="sx-sand"/><circle cx="${gx}" cy="${mid}" r="20" class="sx-green"/><line x1="${gx+2}" y1="${mid}" x2="${gx+2}" y2="${mid-22}" class="sx-pole"/><path d="M${gx+2} ${mid-22} l10 4 -10 4z" class="sx-flag"/><rect x="${tx-9}" y="${mid-6}" width="12" height="12" rx="3" class="sx-tee"/>${pts.length>1?`<polyline points="${pts.map(q=>q[0].toFixed(1)+','+q[1]).join(' ')}" class="sx-path"/>`:''}${gh}${pts.map(([x,y,i])=>`<g class="sx-dot" data-act="sxEdit" data-n="${i}" role="button" aria-label="Edit shot ${i+1}"><circle cx="${x}" cy="${y}" r="7.5"/><text x="${x}" y="${y+3}">${i+1}</text></g>`).join('')}</svg>`}
const sxSlot=(on,filled,text,ph,at)=>`<button class="sx-bl ${on?'on':''} ${filled?'f':''}" ${at}>${filled?text:`<span>${ph}</span>`}</button>`;
function sxStory(f,c,k,fi,sgs){const on=(kk,i)=>fi.k===kk&&(i==null||fi.i===i);
 if(!f)return `<p class="sx-st lead">How did hole ${k+1} go? ${sxSlot(on('score'),false,'','score','data-act="sxFocus" data-k="score" aria-label="Your score on this hole"')}</p>`;
 const P=sxRows(f),L=[],pen=i=>f.penAt.filter(x=>x===i).length;
 const pinW=f.pin?`${f.pin.d==='F'?'front':f.pin.d==='B'?'back':'middle'}${f.pin.s==='C'?'':' '+(f.pin.s==='L'?'left':'right')}`:'';
  L.push(`<p class="sx-st lead">${sxSlot(on('score'),true,`${SCN(f.score-c.p[k])} ${f.score}`,'','data-act="sxFocus" data-k="score" aria-label="Score"')}, ${sxSlot(on('putts'),f.ok,`${sxWord(f.putts)} putt${f.putts===1?'':'s'}`,'how many putts','data-act="sxFocus" data-k="putts" aria-label="Putts"')}${f.pens?`, <span class="sgn">${sxWord(f.pens)} penalty</span>`:''}.</p>`);
 if(S.se.cond&&f.ok)L.push(`<p class="sx-st"><i class="sx-ld" style="background:transparent"></i><span>Pin ${sxSlot(on('pin'),!!f.pin,pinW+'',f.pin===null?'skipped':'where',`data-act="sxFocus" data-k="pin" aria-label="Pin position"`)}.</span></p>`);
 let pn=0;P.forEach((r,i)=>{const t=sxType(f,i),last=i===P.length-1,sg=sgs[i];if(t==='putt')pn++;let tx;
  const T=sxTour(),cl=T&&t!=='putt'?`, ${sxSlot(on('club',i),!!sxClubOf(f,i),(sxClubOf(f,i)||'').toLowerCase().replace('pw','PW'),'club',`data-act="sxFocus" data-k="club" data-n="${i}" aria-label="Club for shot ${i+1}"`)}`:'',ms=T&&t==='putt'&&!last?`, ${sxSlot(on('miss',i),!!r.miss,{short:'finished short',left:'went past, left',right:'went past, right',long:'went past'}[r.miss],'finished where',`data-act="sxFocus" data-k="miss" data-n="${i}" aria-label="Where putt ${pn} finished"`)}`:'',pc=T&&t==='putt'&&!last&&sxDone(P[i+1])&&r.miss?puttCall({...r,next:P[i+1]}):null;
  if(t==='tee')tx=`Teed off, ${sxSlot(on('dist',0),true,`${r.d} yd`,'',`data-act="sxFocus" data-k="dist" data-n="0" aria-label="Hole length"`)}${cl}.`;
  else if(t==='swing')tx=`${last?'Holed the ':''}${sxOrd(i+1)} from the ${sxSlot(on('lie',i),!!r.lie,lieWord(r),'where',`data-act="sxFocus" data-k="lie" data-n="${i}" aria-label="${sxOrd(i+1)} shot, played from"`)}, ${sxSlot(on('dist',i),r.d>0,`${r.d} yd`,'yards',`data-act="sxFocus" data-k="dist" data-n="${i}" aria-label="${sxOrd(i+1)} shot, yards to the hole"`)}${cl}.`;
  else tx=`${last?'Holed it':pn===1?'Putted':'Then'} from ${sxSlot(on('dist',i),r.d>0,`${r.d} ft`,'feet',`data-act="sxFocus" data-k="dist" data-n="${i}" aria-label="Putt ${pn} length in feet"`)}${ms}.`;
  tx=tx.replace(/(<button class="sx-bl[^>]*>(?:(?!<button)[\s\S])*?<\/button>)\.$/,'<span class="sx-nw">$1.</span>');const flg=i===0?f.teeFlag:r.flag;L.push(`<p class="sx-st ${sxDone(r)||t==='tee'?'':'later'} ${fi.i===i?'now':''}"><i class="sx-ld" style="background:${r.lie?LIEC[r.lie]:'transparent'}"></i><span>${tx}${r.intent&&r.intent!=='green'?`<span class="sx-int">${INT_L[r.intent]}</span>`:''}${pc?(puttAsk(r,P[i+1])?`<button class="sx-int pt-tag k-${pc.k} ${on('why',i)?'on':''}" data-act="sxFocus" data-k="why" data-n="${i}" aria-label="What kept putt ${pn} out">${PT_TAG[pc.k]}</button>`:`<span class="sx-int pt-tag k-${pc.k}">${PT_TAG[pc.k]}</span>`):''}${pen(i)?`<span class="sx-pen">+${pen(i)} penalty</span>`:''}</span>${!last&&(sxDone(r)||t==='tee')?`<button class="sx-fl ${flg?'on':''}" data-act="sxFlag" data-n="${i}" aria-pressed="${!!flg}" aria-label="${flg?'Unflag':'Flag'}: didn’t go as planned">${ic('flag',13,2.4)}</button>`:''}${sg!=null&&fi.k==='done'?`<b class="${sxCls(sg)}">${sx2(sg)}</b>`:''}</p>`)});
 return L.join('')}
/* ---------- entry tray v3 (22 Dec 2026): one layout for every step — title, context, an action, then the controls ---------- */
const SX_FT=[1,2,3,4,5,6,7,8,9,10,12,14,16,18,20,22,25,28,30,35,40,45,50,55,60,70,80,90,100];
function sxVals(t,c,k,cur){if(t==='putt')return SX_FT;if(t==='tee'){const L=[];for(let v=100;v<=650;v+=5)L.push(v);if(!L.includes(c.y[k]))L.push(c.y[k]);return L.sort((a,b)=>a-b)}const L=[];for(let v=5;v<=Math.max(300,c.y[k]+20);v+=5)L.push(v);return L}
const sxNear=(L,v)=>L.reduce((b,x)=>Math.abs(x-v)<Math.abs(b-v)?x:b,L[0]);
function sxHead(t,sub,act){return `<div class="sx-h"><div class="sx-ht"><b>${t}</b>${sub?`<span>${sub}</span>`:''}</div>${act||''}</div>`}
const sxSkipB=`<button class="sx-ha" data-act="sxSkip">Skip</button>`;
/* a snapping wheel: the centre item is the choice; tap any item, or Next for the centre one */
function sxWheel(items,cur,act,unit,goLabel){const sel=items.find(x=>x.v===cur)||items[0];
 return `<div class="sx-wh"><i class="sx-whc" aria-hidden="true"></i><div class="sx-whs" role="listbox" data-act-go="${act}">${items.map(x=>`<button role="option" class="sx-wi ${x.v===sel.v?'mid':''}" data-act="${act}" data-n="${x.v}" aria-selected="${x.v===sel.v}"><b>${x.l}</b>${x.s?`<small>${x.s}</small>`:''}</button>`).join('')}</div></div>
 <button class="sx-go" data-act="${act}" data-n="${sel.v}" data-unit="${unit}">${goLabel||'Next'} · <span>${sel.l}${unit?' '+unit:''}</span></button>`}
function sxChips(lab,opts,cur,act){return `<div class="sx-row"><span class="sx-rl">${lab}</span><div class="sx-chips">${opts.map(([v,l])=>`<button class="${cur===v?'on':''}" data-act="${act}" data-n="${v}" aria-pressed="${cur===v}">${l}</button>`).join('')}</div></div>`}
const sxCube=(pk,act)=>`<div class="sx-cube"><span>Back</span><div class="sx-cg">${['B','M','F'].map(d=>['L','C','R'].map(x=>`<button data-act="${act}" data-n="${d}${x}" class="${pk&&pk.d===d&&pk.s===x?'on':''}" aria-label="${{F:'Front',M:'Middle',B:'Back'}[d]} ${{L:'left',C:'centre',R:'right'}[x]}">${pk&&pk.d===d&&pk.s===x?ic('flag',16,2.4):'<i></i>'}</button>`).join('')).join('')}</div><span>Front</span></div>`;
const pinShort=p=>p?({F:'F',M:'M',B:'B'}[p.d])+(p.s==='C'?'':p.s):'';
/* score and putts: the four likely scores and 1–3 putts up front, everything else behind Other */
const SC_NM=(par,d)=>par+d===1?'Ace':({'-3':'Albatross','-2':'Eagle','-1':'Birdie',0:'Par',1:'Bogey',2:'Double',3:'Triple'})[d]||'';
function scoreKeys(par,cur,act,open,moreAct,attr=v=>`data-n="${v}"`){const prim=[-1,0,1,2],oth=[-3,-2,3,4,5,6].filter(d=>par+d>=1),inOth=cur!=null&&!prim.includes(cur-par),o=open||inOth;
 return `<div class="sx-g g4 sx-prim">${prim.map(d=>`<button data-act="${act}" ${attr(par+d)} class="${cur===par+d?'on':''}" aria-label="${SC_NM(par,d)} ${par+d}"><b>${par+d}</b><small>${SC_NM(par,d)}</small></button>`).join('')}</div>
 <button class="sx-other ${o?'open':''}" data-act="${moreAct}">${inOth?`Other score · <b>${cur}</b>`:'Other score'}${ic('chev',11,3)}</button>
 ${o?`<div class="sx-oth">${oth.map(d=>`<button data-act="${act}" ${attr(par+d)} class="${cur===par+d?'on':''}"><b>${par+d}</b><small>${SC_NM(par,d)||'+'+d}</small></button>`).join('')}</div>`:''}`}
function puttKeys(cur,maxP,act,open,moreAct){const prim=[1,2,3],oth=[0,4,5],inOth=cur!=null&&!prim.includes(cur),o=open||inOth;
 return `<div class="sx-g g3 sx-prim putts">${prim.map(v=>`<button data-act="${act}" data-n="${v}" class="${cur===v?'on':''}" ${v>maxP?'disabled':''}><b>${v}</b><small>${v===1?'putt':'putts'}</small></button>`).join('')}</div>
 <button class="sx-other ${o?'open':''}" data-act="${moreAct}">${inOth?`Other · <b>${cur}</b>`:'Other · chip-in, 4 or more'}${ic('chev',11,3)}</button>
 ${o?`<div class="sx-oth">${oth.map(v=>`<button data-act="${act}" data-n="${v}" class="${cur===v?'on':''}" ${v>maxP?'disabled':''}><b>${v}</b><small>${v===0?'Chip-in':'putts'}</small></button>`).join('')}</div>`:''}`}
function sxTray(f,c,k,fi){const e=S.se,par=c.p[k],tile=(at,big,small,on)=>`<button ${at} class="${on?'on':''}"><b>${big}</b>${small?`<small>${small}</small>`:''}</button>`;
 if(fi.k==='score')return sxHead(`Your score on hole ${k+1}`,'Putts come next')+scoreKeys(par,f&&f.score!=null&&!f._new?f.score:null,'sxScore',e.more,'sxMore');
 if(fi.k==='putts')return sxHead('How many putts?',`${SCN(f.score-par)} ${f.score}`,`<button class="sx-ha" data-act="sxFocus" data-k="score">Change score</button>`)+puttKeys(f.ok?f.putts:null,f.score-f.pens-1,'sxPutts',e.pmore,'sxPMore')+`<button class="sx-q2" data-act="sxPenGo">${f.pens?`${sxWord(f.pens)} penalty · change`:'+ Add a penalty'}</button>`;
 if(fi.k==='pens')return sxHead('Penalty strokes on this hole')+`<div class="sx-g g3">${[0,1,2].map(p=>`<button data-act="sxPens" data-n="${p}" class="${f.pens===p?'on':''}" ${f.score-f.putts-p<1?'disabled':''}><b>${p}</b><small>${p?'+'+p:'none'}</small></button>`).join('')}</div>`;
 if(fi.k==='penat')return sxHead('Which shot was penalised?')+`<div class="sx-g g4">${Array.from({length:sxSw(f)},(_,i)=>`<button data-act="sxPenAt" data-n="${i}" class="${f.penAt.includes(i)?'on':''}"><b>${i===0?'Tee':sxOrd(i+1)}</b></button>`).join('')}</div>`;
 if(fi.k==='done'){const bk=rbase(APPS.golfer,'sk'),sg=sxRowSG(f,sxH(bk)),t=sg.reduce((x,y)=>x+(y||0),0),P=sxRows(f),catOf=i=>{const ty=sxType(f,i);return ty==='putt'?'putt':sxCat(i===0?{lie:'T',d:f.tee}:P[i],par)};
  const A={ott:['Tee',0,0],app:['Approach',0,0],arg:['Greenside',0,0],putt:['Putting',0,0]};sg.forEach((v,i)=>{if(v==null)return;const x=A[catOf(i)];x[1]+=v;x[2]++});
  const w=sg.map((v,i)=>[v,i]).filter(x=>x[0]!=null).sort((x,y)=>x[0]-y[0])[0],wt=w?sxType(f,w[1]):null,wn=!w?'':wt==='tee'?'tee shot':wt==='swing'?sxOrd(w[1]+1)+' shot':'putt from '+P[w[1]].d+' ft',last=k>=c.p.length-1;
  return `<div class="sx-dn"><div class="sx-dn-l"><span>Hole ${k+1} · ${SCN(f.score-par)} ${f.score}</span><b class="disp ${sxCls(t)}">${sx2(t)}</b><small>strokes vs ${BASE[bk].n.toLowerCase()}</small></div>
   <div class="sx-dn-a">${Object.values(A).filter(x=>x[2]).map(([n,v])=>`<div><span>${n}</span><b class="${sxCls(v)}">${sx2(v)}</b></div>`).join('')}</div></div>
   <p class="sx-dn-n">${w&&w[0]<-.25?`The ${wn} cost the most. `:''}Tap ${ic('flag',12,2.4)} on any shot that didn’t go to plan.</p>
   <button class="sx-go solid" data-act="sxNextHole">${last?'See your round':`Next · Hole ${k+2}`}</button>`}
 if(fi.k==='pin'){const pk=f.pin||{};
  return sxHead('Pin position','Tap where the pin was',sxSkipB)+sxCube(f.pin,'sxPin')}
 if(fi.k==='club'){const P0=sxRows(f),pr=sxClubPred(f,fi.i,c,k),cur=sxClubOf(f,fi.i)||pr,p=fi.i===0?{lie:'T',d:f.tee}:P0[fi.i],pd=playsLike(p.d,f.wind,sxWs()),pl=p.lie==='T'&&par>3?`Predicted from your yardages`:`${p.d} yd${pd!==p.d?`, plays ${pd}`:''} · predicted from your yardages`;
  return sxHead(fi.i===0?'Club off the tee':`Club for the ${sxOrd(fi.i+1)} shot`,pl,sxSkipB)+sxWheel(CLUBS.map(x=>({v:x,l:x.replace('-wood','W').replace('-iron','i').replace('Driver','Dr'),s:yardOf(x)+' yd'})),cur,'sxClub','')}
 if(fi.k==='miss'){const r0=sxRows(f)[fi.i];return sxHead(`Where did the ${r0.d} ft putt finish?`,'Tap around the hole',sxSkipB)+`<div class="pt-fin">${[['left','Past','on the left'],['right','Past','on the right'],['short','Short','never reached the hole']].map(([v,l,s])=>`<button class="${v} ${r0.miss===v?'on':''}" data-act="sxMiss" data-n="${v}" aria-pressed="${r0.miss===v}"><b>${l}</b><small>${s}</small></button>`).join('')}<i class="cup" aria-hidden="true"></i></div>`}
 if(fi.k==='why'){const r0=sxRows(f)[fi.i];return sxHead('Good pace. What kept it out?',`Your ${r0.d} ft putt finished a foot past`,sxSkipB)+`<div class="pt-why">${PT_WHY.map(([v,l,s])=>`<button class="${(r0.why==='stroke'?'start':r0.why)===v?'on':''}" data-act="sxWhy" data-n="${v}"><b>${l}</b><span>${s}</span></button>`).join('')}</div><p class="pt-hint">A read or luck miss still counts as a good putt.</p>`}
 const P=sxRows(f),i=fi.i,r=P[i],t=sxType(f,i);
 if(fi.k==='lie'){const pv=P[i-1],same=f.penAt.includes(i-1)&&pv&&sxDone(pv);
  return sxHead(`Where did the ${i===1?'tee shot':sxOrd(i)+' shot'} finish?`,`Your ${sxOrd(i+1)} shot is played from here`)+`${same?`<button class="sx-wide" data-act="sxSame">↺ Same spot · ${pv.lie==='T'?'tee':lieWord(pv)}, ${pv.d} yd</button>`:''}<div class="sx-g g2 lies">${['F','R','S','X'].map(l=>`<button data-act="sxLie" data-n="${l}" class="${r.lie===l?'on':''}"><i style="background:${LIEC[l]}"></i><b>${LIEN[l]}</b></button>`).join('')}</div>`}
 /* distance */
 const u=t==='putt'?'ft':'yd',pr=sxPredict(f,i,c,k),side=t==='swing'&&'RSX'.includes(r.lie||'-'),L=sxVals(t,c,k),have=i===0?f.tee:r.d,cur=have>0?sxNear(L,have):sxNear(L,pr[2]),ask=t==='swing'&&S.se.cond&&(r.lie==='X'||(r.lie==='S'&&cur>40)||(r.lie==='R'&&cur>180)||(par===5&&i===1)),it=r.intent||(ask?intentGuess(r.lie,cur,i,par):null);
 const pn=P.slice(0,i+1).filter((_,j)=>sxType(f,j)==='putt').length,title=t==='tee'?'Hole length':t==='swing'?'How far to the hole?':pn>1&&sxTour()&&P[i-1].miss?(P[i-1].miss==='short'?'How far short?':'How far past?'):`How long was the ${sxOrd(pn).toLowerCase()} putt?`,sub=t==='tee'?'From your tee':t==='swing'?`${sxOrd(i+1)} shot, from the ${lieWord(r)}`:pn>1&&sxTour()&&P[i-1].miss?`What the ${P[i-1].d} ft putt left, in feet`:'In feet, roughly is fine';
 const kb=`<button class="sx-ha" data-act="sxKp">${e.kp?'Wheel':'Type'}</button>`;
 if(e.kp)return sxHead(title,sub,kb)+`<div class="sx-typed"><b>${e.buf||'–'}</b> ${u}</div><div class="sx-pad">${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-act="sxKey" data-n="${n}">${n}</button>`).join('')}<button data-act="sxKey" data-n="del" aria-label="Delete">⌫</button><button data-act="sxKey" data-n="0">0</button><button data-act="sxKey" data-n="ok" class="go">${e.buf?'OK':'Next'}</button></div>`;
 return sxHead(title,sub,kb)
  +(side?sxChips(i===1?'Tee shot missed the fairway':'Missed the green',(i>1?[['L','Left'],['R','Right'],['SH','Short'],['LG','Long']]:[['L','Left'],['R','Right']]),r.side,'sxSide'):'')
  +(ask?sxChips('Playing for',[['green','Green'],['lay','Layup'],['rec','Recovery']],it,'sxInt'):'')
  +sxWheel(L.map(v=>({v,l:String(v)})),cur,'sxPick',u)}
/* Advanced: score and putts for every hole first, on a keypad that moves on by itself; then the shots */
const SC_N={'-3':'Albatross','-2':'Eagle','-1':'Birdie',0:'Par',1:'Bogey',2:'Double',3:'Triple'};
function scF(e,k){const x=e.holes[k];if(!x.f)x.f={score:e.c.p[k],putts:2,pens:0,penAt:[],tee:e.c.y[k],rows:[],ok:false,_new:true};return x.f}
function scScreen(a,e){const c=e.c,cf=e.cf,N=c.p.length,tot=e.holes.reduce((t,x)=>t+(x.f&&!x.f._new?x.f.score:0),0),pt=e.holes.reduce((t,x)=>t+(x.f&&x.f.ok?x.f.putts:0),0),n=e.holes.filter(x=>x.f&&!x.f._new).length,par=c.p.reduce((t,v,i)=>t+(e.holes[i].f&&!e.holes[i].f._new?v:0),0),tp=tot-par,all=e.holes.every(x=>x.f&&x.f.ok&&x.f.pin!==undefined);
 const cell=(i,k)=>{const f=e.holes[i].f,on=!cf.done&&cf.h===i&&cf.k===k,v=k==='s'?(f&&!f._new?f.score:''):k==='p'?(f&&f.ok?f.putts:''):(f&&f.pin?`<i class="sc-pg"><b style="left:${{L:2,C:6,R:10}[f.pin.s]}px;top:${{B:2,M:6,F:10}[f.pin.d]}px"></b></i>`:f&&f.pin===null?'–':''),d=k==='s'&&v!==''?v-c.p[i]:null;return `<button class="sc-c ${on?'on':''} ${d!=null&&d<0?'bd':d!=null&&d>1?'db':d===1?'bg':''}" data-act="scCell" data-n="${i}|${k}" aria-label="Hole ${i+1} ${k==='s'?'score':k==='p'?'putts':'pin'}">${v}</button>`};
 const block=b=>{const H=Array.from({length:Math.min(9,N-b)},(_,j)=>b+j);if(!H.length)return '';const sub=H.reduce((t,i)=>t+(e.holes[i].f&&!e.holes[i].f._new?e.holes[i].f.score:0),0);
  return `<div class="sc-blk"><span class="sc-l">Hole</span>${H.map(i=>`<span class="sc-h ${!cf.done&&cf.h===i?'cur':''}">${i+1}</span>`).join('')}<span class="sc-t">${b?'In':'Out'}</span>
   <span class="sc-l">Par</span>${H.map(i=>`<span class="sc-p">${c.p[i]}</span>`).join('')}<span class="sc-t sc-p">${H.reduce((t,i)=>t+c.p[i],0)}</span>
   <span class="sc-l">Score</span>${H.map(i=>cell(i,'s')).join('')}<span class="sc-t"><b>${sub||''}</b></span>
   <span class="sc-l">Putts</span>${H.map(i=>cell(i,'p')).join('')}<span class="sc-t">${H.reduce((t,i)=>t+(e.holes[i].f&&e.holes[i].f.ok?e.holes[i].f.putts:0),0)||''}</span>
   <span class="sc-l">Pin</span>${H.map(i=>cell(i,'pin')).join('')}<span class="sc-t"></span></div>`};
 let tray;
 if(cf.done)tray=`<div class="sx-h"><div class="sx-ht"><b>Card done</b><span>Next, the shots on each hole.</span></div></div>
  <div class="sc-sum"><div><b class="disp">${tot}</b><span>${tp>0?'+'+tp:tp<0?'−'+(-tp):'Level'}</span></div><div><b class="disp">${pt}</b><span>putts</span></div></div>
  <button class="sx-go solid" data-act="scGo">Add the shots</button>`;
 else{const i=cf.h,p=c.p[i],f=e.holes[i].f;
  const back=(i>0||cf.k!=='s')?`<button class="sx-ha" data-act="scBack">‹ Back</button>`:'';
  if(cf.k==='s')tray=sxHead(`Hole ${i+1} · score`,`Par ${p} · ${c.y[i]} yd`,back)+scoreKeys(p,f&&!f._new?f.score:null,'scKey',cf.more,'scMore');
  else if(cf.k==='pin')tray=sxHead(`Hole ${i+1} · pin`,'Tap where the pin was',`<span class="sc-ha2">${back}<button class="sx-ha" data-act="scPin" data-n="">Skip</button></span>`)+sxCube(f.pin,'scPin');
  else tray=sxHead(`Hole ${i+1} · putts`,`Scored ${f.score}`,back)+puttKeys(f.ok?f.putts:null,f.score-1,'scKey',cf.more,'scMore')}
 const key='sc'+(cf.done?'d':cf.h+cf.k),en=e.lastKey!==key;e.lastKey=key;
 return `<div class="sx-wrap sc-wrap">${SB()}${H1(esc(c.n),all&&!cf.done?`<button class="btn line sm" style="background:var(--paper)" data-act="scGo">Shots</button>`:'')}
  <div class="sc-top"><div class="sc-intro"><b>Scores first</b><span>${n?`${n} of ${N} holes · ${tot} (${tp>0?'+'+tp:tp<0?'−'+(-tp):'level'})`:'Score, putts and pin for every hole, then the shots'}</span></div>${block(0)}${block(9)}</div>
  <div class="sx-tray sc-tray ${en?'enter':''}">${tray}</div></div>`}
const scAct=fn=>(a,_,L,t)=>{const e=S.se;if(!e)return;fn(e,t.dataset);seRedraw(a)};
Object.assign(ACT,{
 scCell:scAct((e,d)=>{const [i,k]=d.n.split('|');const f=e.holes[+i].f;e.cf={h:+i,k:k!=='s'&&(!f||f._new)?'s':k==='pin'&&!f.ok?'p':k}}),
 scBack:scAct(e=>{const cf=e.cf;e.cf=cf.k==='pin'?{h:cf.h,k:'p'}:cf.k==='p'?{h:cf.h,k:'s'}:{h:Math.max(0,cf.h-1),k:'pin'}}),
 scKey:scAct((e,d)=>{const cf=e.cf,v=+d.n,f=scF(e,cf.h);
  if(cf.k==='s'){f.score=v;delete f._new;if(f.ok&&f.score-f.putts<1)f.ok=false;sxRebuild(f);e.cf={h:cf.h,k:'p'}}
  else{f.putts=v;f.ok=true;sxRebuild(f);e.cf={h:cf.h,k:'pin'}}}),
 scPin:scAct((e,d)=>{const cf=e.cf,f=scF(e,cf.h);f.pin=d.n?{d:d.n[0],s:d.n[1]}:null;const full=x=>x.f&&x.f.ok&&!x.f._new&&x.f.pin!==undefined,nx=e.holes.findIndex((x,j)=>j>cf.h&&!full(x)),nx2=nx<0?e.holes.findIndex(x=>!full(x)):nx;e.cf=nx2<0?{h:cf.h,k:'pin',done:true}:{h:nx2,k:(e.holes[nx2].f&&e.holes[nx2].f.ok)?'pin':'s'}}),
 sxSaveCard:a=>{const e=S.se;if(!e)return;S.ar={c:e.c,h:0,d:e.d,ctx:e.ctx,holes:e.c.p.map((p,i)=>({p,s:e.holes[i].f.score,pt:e.holes[i].f.putts,fw:null,pin:e.holes[i].f.pin||undefined}))};S.se=null;a.back();svOpen(a,'ar')},
 scMore:scAct(e=>{e.cf={...e.cf,more:!e.cf.more}}),
 scGo:scAct(e=>{e.phase=null;e.h=0;const f=e.holes[0].f;e.fi=sxNext(f);e.lastKey=null})});
def('g.se',{code:'NG24',name:'Shot by shot',cls:'sxl',note:'L1, no tab bar. The hole reads as a sentence and fills in one blank at a time: score, then putts, then (Advanced) the pin if it wasn’t on the card, then where each shot was played from and how far, clubs, and where missed putts finished. Speed or line is worked out from that; only a good-pace miss asks what kept it out. Distances and clubs on a snapping wheel centred on the prediction. The sentence scrolls to keep the current blank in view.',
 render(a){const e=S.se;if(!e)return SB()+H1('Shot by shot')+`<div class="empty" style="margin-top:120px">No round in progress</div>`;if(e.phase==='card')return scScreen(a,e);const c=e.c,k=e.h,f=e.holes[k].f;if(!e.fi)e.fi=sxNext(f);const fi=e.fi,sgs=f?sxRowSG(f,sxH(rbase(a,'sk'))):[];
  const done=e.holes.filter(x=>sxHoled(x.f)),tp=e.holes.reduce((t,x,j)=>t+(sxHoled(x.f)?x.f.score-c.p[j]:0),0);
  return `<div class="sx-wrap">${SB()}${H1(done.length?`Thru ${done.length} · ${tp>0?'+':''}${tp||'E'}`:esc(c.n),`<button class="btn line sm" style="background:var(--paper)" data-act="sxFinish">Finish</button>`)}
  <div class="sx-top"><div class="sx-board"><button class="sx-hno" data-go="g.seCard" aria-label="Hole ${k+1}. Open your card"><small>Hole</small><b class="disp">${k+1}</b></button><div class="sx-stat"><small>Par</small><b class="disp">${c.p[k]}</b></div><div class="sx-stat"><small>Yards</small><b class="disp">${c.y[k]}</b></div><div class="sx-stat"><small>SI</small><b class="disp">${c.si[k]}</b></div><div class="sx-arr"><button data-act="sxHole" data-n="${k-1}" ${k===0?'disabled':''} aria-label="Previous hole">‹</button><button data-act="sxHole" data-n="${k+1}" ${k===c.p.length-1?'disabled':''} aria-label="Next hole">›</button></div></div>
  ${sxTrack(f,c,k,fi)}</div><div class="sx-story">${sxStory(f,c,k,fi,sgs)}</div><div class="sx-tray ${fi.k} ${(()=>{const key=k+fi.k+(fi.i==null?'':fi.i);const n=e.lastKey!==key;e.lastKey=key;return n?'enter':''})()}">${sxTray(f,c,k,fi)}</div></div>`},
 mount(a,L){L.el.querySelectorAll('.sx-whs').forEach(w=>{const items=[...w.querySelectorAll('.sx-wi')],go=L.el.querySelector('.sx-go[data-act="'+w.dataset.actGo+'"]'),mid=w.querySelector('.mid');
   const centre=b=>b.offsetLeft-(w.clientWidth-b.offsetWidth)/2;if(mid)w.scrollLeft=centre(mid);let t;
   const pick=()=>{const cx=w.scrollLeft+w.clientWidth/2;let best=items[0],bd=1e9;items.forEach(b=>{const d=Math.abs(b.offsetLeft+b.offsetWidth/2-cx);if(d<bd){bd=d;best=b}});items.forEach(b=>{b.classList.toggle('mid',b===best);b.setAttribute('aria-selected',b===best)});if(go){go.dataset.n=best.dataset.n;const sp=go.querySelector('span');if(sp)sp.textContent=best.querySelector('b').textContent+(go.dataset.unit?' '+go.dataset.unit:'')}};
   w.addEventListener('scroll',()=>{clearTimeout(t);t=setTimeout(pick,70)},{passive:true})});
  const st=L.el.querySelector('.sx-story');if(!st)return;st.scrollTop=L.sy||0;st.onscroll=()=>{L.sy=st.scrollTop};
  const on=st.querySelector('.sx-bl.on,.pt-tag.on'),key=S.se&&S.se.lastKey;
  if(on){const p=on.closest('p'),y=p.offsetTop-st.offsetTop,want=Math.max(0,y-st.clientHeight*.42);if(Math.abs(want-st.scrollTop)>8){if(L.sk===key)st.scrollTop=want;else st.scrollTo({top:want,behavior:'smooth'});L.sy=want}}
  else if(S.se&&S.se.fi&&S.se.fi.k==='done')st.scrollTo({top:st.scrollHeight,behavior:'smooth'});L.sk=key}});
function seRedraw(a){const L=a.stack.find(l=>l.id==='g.se');if(L)a.paint(L)}
function sxStart(c,edit){const holes=c.p.map(()=>({f:null}));if(edit){edit.holes.forEach((h,i)=>{const P=h.pos;holes[i].f={score:h.s,putts:P.filter(x=>x.lie==='G').length,pens:P.reduce((t,x)=>t+(x.pen||0),0),tee:P[0].d,teeClub:P[0].club||null,teeFlag:!!P[0].flag,pin:h.pin!==undefined?h.pin:(edit.cond?null:undefined),wind:h.wind||(edit.cond?'calm':undefined),ws:h.ws,ok:true,penAt:P.map((x,j)=>x.pen?j:-1).filter(j=>j>=0),rows:P.slice(1).map(x=>({lie:x.lie,d:x.d,side:x.side||null,club:x.club||null,miss:x.miss||null,why:x.why||null,intent:x.intent,flag:x.flag}))}})}
 S.se={c,h:0,holes,fi:null,buf:'',more:false,skip:{},cond:edit?!!edit.cond:S.arMode==='adv',kp:false,detail:edit?(edit.detail||'sbs'):(S.arMode==='adv'?'tour':'sbs'),edit:edit?edit.id:null,d:edit?edit.d:iso(NOW),phase:!edit&&S.arMode==='adv'?'card':null,cf:{h:0,k:'s'}}}
function sxSetHole(a,i){const e=S.se;e.h=i;e.buf='';e.more=false;const f=e.holes[i].f;e.fi=sxNext(f);if(e.fi.k==='done'&&!sxHoled(f))e.fi={k:'putts'};const L=a.stack.find(l=>l.id==='g.se');if(L)L.sy=0;seRedraw(a)}
function sxSave(a){const e=S.se,c=e.c,hs=e.holes.map((x,i)=>{if(!sxHoled(x.f))return null;const h=sxHoleFromPos(sxPos(x.f),c.p[i]);if(x.f.pin)h.pin=x.f.pin;return h}).filter(Boolean);if(!hs.length){a.toast('Fill in at least one hole');return}
 let r;const coach=S.golfer.joined&&stu('sk')&&stu('sk').status==='active';
 commit(()=>{if(e.edit){r=findR(e.edit).r;r.holes=hs;r.detail=e.detail;r.cond=e.cond;if(e.ctx)r.ctx=e.ctx;if(e.d)r.d=e.d}else{r={id:nid('rd'),course:c.n,d:e.d,sbs:true,detail:e.detail,cond:e.cond,ctx:e.ctx||{type:'prac'},holes:hs};rds('sk').push(r)}S.se=null},
  coach&&!e.edit?{to:'coach',ic:'flag',t:`${S.golfer.first||'Savdeep'} logged a round`,s:`${hs.reduce((t,h)=>t+h.s,0)} at ${c.n} · shot by shot`,go:['round',{id:null,sid:'sk'}]}:null);
 if(coach&&!e.edit){const u=S.updates.coach[0];if(u&&u.go&&u.go[0]==='round')u.go[1].id=r.id}
 a.replace('round',{id:r.id,sid:'sk'});a.toast(e.edit?'Round updated':'Round saved')}
const sxAct=fn=>(a,_,L,t)=>{if(!S.se)return;fn(a,t.dataset,S.se);seRedraw(a)};
Object.assign(ACT,{
 sxFocus:sxAct((a,d,e)=>{const f=sxF();if(!f&&d.k!=='score')return;e.fi={k:d.k,i:d.n!=null?+d.n:undefined};e.buf=''}),
 sxEdit:sxAct((a,d,e)=>{const f=sxF(),i=+d.n;e.fi={k:sxType(f,i)==='swing'?'lie':'dist',i};e.buf=''}),
 sxScore:sxAct((a,d,e)=>{e.more=false;const c=e.c,k=e.h,x=e.holes[k];if(!x.f)x.f={score:+d.n,putts:2,pens:0,penAt:[],tee:c.y[k],rows:[],ok:false};const f=x.f;f.score=+d.n;e.more=false;if(sxSw(f)<1){f.pens=0;f.putts=Math.max(0,f.score-1)}sxRebuild(f);e.fi=f.ok?sxNext(f):{k:'putts'}}),
 sxMore:sxAct((a,d,e)=>{e.more=!e.more}),
 sxPMore:sxAct((a,d,e)=>{e.pmore=!e.pmore}),
 sxPutts:sxAct((a,d,e)=>{e.pmore=false;const f=sxF();f.putts=+d.n;f.ok=true;sxRebuild(f);e.fi=sxNext(f)}),
 sxPenGo:sxAct((a,d,e)=>{e.fi={k:'pens'}}),
 sxPens:sxAct((a,d,e)=>{const f=sxF();f.pens=+d.n;sxRebuild(f);e.fi=f.pens?{k:'penat'}:{k:'putts'}}),
 sxPenAt:sxAct((a,d,e)=>{const f=sxF(),i=+d.n;if(!f.penAt.includes(i)){f.penAt.push(i);if(f.penAt.length>f.pens)f.penAt.shift()}e.fi=f.penAt.length>=f.pens?{k:'putts'}:{k:'penat'}}),
 sxLie:sxAct((a,d,e)=>{const r=sxRows(sxF())[e.fi.i];r.lie=d.n;if(!'RSX'.includes(d.n))r.side=null;e.fi={k:'dist',i:e.fi.i}}),
 sxClub:sxAct((a,d,e)=>{const f=sxF(),i=e.fi.i;if(i===0)f.teeClub=d.n;else f.rows[i-1].club=d.n;e.fi=sxNext(f,{k:'club',i})}),
 sxMiss:sxAct((a,d,e)=>{const f=sxF(),i=e.fi.i,r=f.rows[i-1];r.miss=d.n;r.why=null;e.fi=sxNext(f,{k:'miss',i})}),
 sxWhy:sxAct((a,d,e)=>{const f=sxF(),i=e.fi.i,r=f.rows[i-1];r.why=d.n;e.fi=sxNext(f,{k:'why',i})}),
 sxSkip:sxAct((a,d,e)=>{const f=sxF();if(e.fi.k==='pin'){f.pin=null;e.fi=sxNext(f,{k:'pin'});return}e.skip=e.skip||{};e.skip[e.h+'|'+e.fi.k+e.fi.i]=1;e.fi=sxNext(f,e.fi)}),
 sxPin:sxAct((a,d,e)=>{const f=sxF();f.pin={d:d.n[0],s:d.n[1]};e.fi=sxNext(f,{k:'pin'})}),

 sxWindS:sxAct((a,d,e)=>{sxF().ws=+d.n}),
 sxInt:sxAct((a,d,e)=>{const r=sxRows(sxF())[e.fi.i];r.intent=d.n}),
 sxFlag:sxAct((a,d,e)=>{const f=sxF(),i=+d.n;if(i===0)f.teeFlag=!f.teeFlag;else f.rows[i-1].flag=!f.rows[i-1].flag}),
 sxKp:sxAct((a,d,e)=>{e.kp=!e.kp;e.buf=''}),
 sxSide:sxAct((a,d,e)=>{const r=sxRows(sxF())[e.fi.i];r.side=r.side===d.n?null:d.n}),
 sxSame:sxAct((a,d,e)=>{const f=sxF(),i=e.fi.i,pv=sxRows(f)[i-1];Object.assign(f.rows[i-1],{lie:pv.lie,d:pv.d,side:pv.side||null});e.fi=sxNext(f,{k:'dist',i})}),
 sxPick:(a,_,L,t)=>{if(!S.se)return;S.se.buf=t.dataset.n;sxKey(a,'ok')},
 sxKey:(a,_,L,t)=>sxKey(a,t.dataset.n),
 sxHole:(a,_,L,t)=>{const n=+t.dataset.n;if(S.se&&n>=0&&n<S.se.c.p.length)sxSetHole(a,n)},
 sxNextHole:a=>{const e=S.se;if(!e)return;if(e.h<e.c.p.length-1)sxSetHole(a,e.h+1);else sxSave(a)},
 sxFinish:a=>{const e=S.se;if(!e)return;const n=e.holes.filter(x=>sxHoled(x.f)).length;if(n===e.c.p.length)return sxSave(a);a.open('g.seFinish')},
 sxSaveGo:a=>{a.back();setTimeout(()=>svOpen(a,'se'),280)},
 sxDiscard:a=>{a.back();setTimeout(()=>{S.se=null;a.back();a.toast('Round discarded')},280)},
 sxGoH:(a,i)=>{a.back();sxSetHole(a,+i)},
 sxMic:a=>{const e=S.se;if(!e)return;const c=e.c,k=e.h,pos=sxSimHole(sxRng(900+k+uid),c.y[k],c.p[k],{dr:205,gk:.9,pk:7}),score=pos.length+pos.reduce((t,p)=>t+(p.pen||0),0),putts=pos.filter(p=>p.lie==='G').length,pens=pos.reduce((t,p)=>t+(p.pen||0),0);uid++;
  e.holes[k].f={score,putts,pens,penAt:pos.map((p,i)=>p.pen?i:-1).filter(i=>i>=0),tee:c.y[k],rows:pos.slice(1).map(()=>({lie:null,d:null,side:null})),ok:true};e.fi={k:'lie',i:1};e.buf='';
  a.toast(`Heard: “${SCN(score-c.p[k]).toLowerCase()}, ${sxWord(putts)} putt${putts===1?'':'s'}…”`);seRedraw(a);let i=1;const f=e.holes[k].f;
  const step=()=>{if(S.se!==e||e.h!==k)return;if(i>=pos.length){e.fi={k:'done'};seRedraw(a);return}const p=pos[i];f.rows[i-1]={lie:p.lie,d:p.d,side:p.side||null};e.fi=sxNext(f,{k:'dist',i});seRedraw(a);i++;setTimeout(step,520)};setTimeout(step,600)}
});
function sxKey(a,k){const e=S.se;if(!e)return;const f=sxF(),fi=e.fi;if(!f||fi.i==null)return;const r=sxRows(f)[fi.i];
 if(/^\d$/.test(k)){if(e.buf.length<3)e.buf=(e.buf==='0'?'':e.buf)+k;return seRedraw(a)}
 if(k==='del'){e.buf=e.buf.slice(0,-1);return seRedraw(a)}
 const v=parseInt(e.buf,10);if(!(v>0)){if(r.d>0){e.fi=sxNext(f,fi);return seRedraw(a)}return a.toast(sxType(f,fi.i)==='putt'?'Tap or type the feet':'Tap or type the yards')}
 if(fi.i===0)f.tee=v;else r.d=v;e.buf='';e.kp=false;e.fi=sxNext(f,fi);seRedraw(a)}
def('g.seCard',{lvl:'sheet',short:true,code:'NG24',name:'Your card',render(){const e=S.se;if(!e)return SHEET('Your card','');const c=e.c;
 return SHEET('Your card',`<div class="sx-card">${c.p.map((p,i)=>{const f=e.holes[i].f,s=sxHoled(f)?f.score:null,d=s!=null?s-p:null;return `<button data-act="sxGoH" data-arg="${i}" class="${i===e.h?'cur':''} ${d!=null&&d<0?'bd':d!=null&&d>1?'db':''}"><small>${i+1}</small><b>${s!=null?s:'·'}</b><small>par ${p}</small></button>`}).join('')}</div><p class="t3" style="margin:12px 4px 0;text-align:center">Tap a hole to go to it</p>`)}});
/* round details are asked last, when the round is saved */
const dayIso=n=>iso(new Date(NOW.getTime()-n*864e5));
def('g.saveRound',{lvl:'sheet',code:'NG24s',name:'Save round',note:'L2. Asked when a round is saved, in every mode: the date, the round type (with the event and round number for qualifiers and tournaments) and the wind.',
 init:p=>({ev:null}),
 render(a,p,f){const src=p.m==='ar'?S.ar:S.se;if(!src)return SHEET('Save round','');const d=src.d||iso(NOW);
  return SHEET('Save round',`<div class="lbl" style="margin-top:0">When</div><div class="pills sv-d">${[[0,'Today'],[1,'Yesterday']].map(([n,l])=>`<button class="pill ${d===dayIso(n)?'on':''}" data-act="svDate" data-arg="${p.m}|${dayIso(n)}">${l}</button>`).join('')}<label class="pill sv-pick ${[0,1].some(n=>d===dayIso(n))?'':'on'}">${[0,1].some(n=>d===dayIso(n))?'Earlier':dShort(d)}<input type="date" max="${iso(NOW)}" value="${d}" data-svdate="${p.m}" aria-label="Pick a date"></label></div>
   ${arCtxUI(f)}`,`<button class="btn w" data-act="svGo" data-arg="${p.m}">Save round</button>`)},
 mount(a,L){const i=L.el.querySelector('[data-svdate]');if(i)i.onchange=()=>{const src=i.dataset.svdate==='ar'?S.ar:S.se;if(src&&i.value){src.d=i.value;a.paint(L)}}}});
ACT.svDate=(a,arg,L)=>{const [m,d]=arg.split('|'),src=m==='ar'?S.ar:S.se;if(src)src.d=d;a.paint(L)};
ACT.svGo=(a,m,L)=>{const ctx=arCtxNow(L);a.back();setTimeout(()=>{if(m==='ar'){if(S.ar){S.ar.ctx=ctx;arSaveNow(a)}}else if(S.se){S.se.ctx=ctx;sxSave(a)}},280)};
/* open the save sheet with sensible defaults: the round's own details when editing, wind from the holes */
function svOpen(a,m){const src=m==='ar'?S.ar:S.se;const ed=src&&src.edit?findR(src.edit).r:null;
 if(ed&&ed.ctx)S.arCtx={type:'prac',rd:1,of:1,wind:'calm',...ed.ctx};else{S.arCtx=S.arCtx||{type:'prac',rd:1,of:1,wind:'calm'};}
 a.open('g.saveRound',{m})}
def('g.seFinish',{lvl:'sheet',short:true,code:'NG24',name:'Finish the round?',render(){const e=S.se;const n=e?e.holes.filter(x=>sxHoled(x.f)).length:0,N=e?e.c.p.length:18,card=!!e&&!e.edit&&e.holes.every(x=>x.f&&x.f.ok&&!x.f._new&&x.f.pin!==undefined);
 return SHEET('Finish the round?',`<p class="t2" style="font-size:15px;margin:0 4px">${n?`${n} of ${N} holes are complete. Only complete holes count.`:card?`Scores are in for all ${N} holes, but no shots yet. You can save the scores now as a Scorecard round.`:'No holes are complete yet.'}</p>`,`${n?'<button class="btn w" data-act="sxSaveGo">Save round</button>':card?'<button class="btn w" data-act="sxSaveCard">Save scores only</button>':''}<button class="btn line w" style="margin-top:8px" data-close>Keep going</button>${e&&!e.edit?'<button class="t3" style="display:block;margin:12px auto 0" data-act="sxDiscard">Discard this round</button>':''}`)}});

/* ---------- SCORE ONLY: hole by hole ---------- */
def('g.ar',{code:'NG25',name:'Scorecard',note:'L1. Score, putts and fairway for each hole. Strokes gained is estimated from these.',
 render(a){const r=S.ar;if(!r)return SB()+H1('Scorecard')+`<div class="empty" style="margin-top:120px">No round in progress</div>`;const h=r.holes[r.h],tot=r.holes.slice(0,r.h).reduce((x,y)=>x+y.s-y.p,0),d=h.s-h.p,lab=d<=-2?'Eagle':d===-1?'Birdie':d===0?'Par':d===1?'Bogey':d===2?'Double':'+'+d;
  return SB()+H1(esc(r.c.n))+SCROLL(`<div class="pad"><div class="rholes">${r.holes.map((x,i)=>`<i class="${i<r.h?'d':i===r.h?'n':''}"></i>`).join('')}</div>
  <div style="display:flex;justify-content:space-between;align-items:flex-end;margin:16px 4px"><div><div class="eyebrow">Par ${h.p} · ${r.c.y[r.h]} yd</div><div class="disp" style="font-size:64px">Hole ${r.h+1}</div></div><div style="text-align:right"><div class="t3">So far</div><b class="disp" style="font-size:28px">${tot===0?'E':(tot>0?'+':'−')+Math.abs(tot)}</b></div></div>
  <div class="card" style="text-align:center"><div class="t3">Score</div><div style="display:flex;justify-content:center;align-items:center;gap:22px"><button class="rstep" data-act="arS" data-arg="-1" aria-label="Lower score">−</button><span class="disp" style="font-size:92px;min-width:90px">${h.s}</span><button class="rstep" data-act="arS" data-arg="1" aria-label="Higher score">+</button></div><div class="t1">${lab}</div></div>
  <div class="card tight" style="margin-top:12px"><div class="row"><span class="grow t1">Putts</span><span class="rstepper"><button data-act="arP" data-arg="-1" aria-label="Fewer putts">−</button><b>${h.pt}</b><button data-act="arP" data-arg="1" aria-label="More putts">+</button></span></div>${h.fw?`<div class="row"><span class="grow t1">Fairway</span><div class="seg" style="width:190px">${[['l','Left'],['hit','Hit'],['r','Right']].map(([v,l])=>`<button class="${h.fw===v?'on':''}" data-act="arF" data-arg="${v}">${l}</button>`).join('')}</div></div>`:''}</div></div>`,102,'pb-bar')
  +ABAR(r.h?`<button class="btn ghost" data-act="arN" data-arg="-1">Back</button>`:'',`<button class="btn" data-act="arN" data-arg="1">${r.h===r.holes.length-1?'Finish round':'Next hole'}</button>`)}});
const arH=()=>S.ar.holes[S.ar.h];
Object.assign(ACT,{arS:(a,n)=>{const h=arH();h.s=Math.max(1,h.s+ +n);if(h.pt>h.s-1)h.pt=Math.max(0,h.s-1);a.refresh()},arP:(a,n)=>{const h=arH();h.pt=Math.max(0,Math.min(Math.max(0,h.s-1),h.pt+ +n));a.refresh()},arF:(a,v)=>{arH().fw=v;a.refresh()},
 arN:(a,n)=>{const r=S.ar,i=r.h+ +n;if(i<r.holes.length){r.h=i;a.refresh();return}svOpen(a,'ar')}});
function arSaveNow(a){const r=S.ar;if(!r)return;let rd;const coach=S.golfer.joined&&stu('sk')&&stu('sk').status==='active',sc=r.holes.reduce((t,h)=>t+h.s,0);
  commit(()=>{if(r.edit){rd=findR(r.edit).r;rd.holes=r.holes;if(r.ctx)rd.ctx=r.ctx;if(r.d)rd.d=r.d}else{rd={id:nid('rd'),course:r.c.n,d:r.d,ctx:r.ctx||{type:'prac'},holes:r.holes};rds('sk').push(rd)}S.ar=null},coach&&!r.edit?{to:'coach',ic:'flag',t:`${S.golfer.first||'Savdeep'} logged a round`,s:`${sc} at ${r.c.n}`,go:['round',{id:null,sid:'sk'}]}:null);
  if(coach&&!r.edit){const u=S.updates.coach[0];if(u&&u.go&&u.go[0]==='round')u.go[1].id=rd.id}
  a.replace('round',{id:rd.id,sid:'sk'});a.toast(r.edit?'Round updated':'Round saved')}

/* ---------- way in: the golfer's home card, and the coach's student page ---------- */
function gameCard(sid,role){const R=rds(sid),me=role==='golfer';const bk=rbase({role},sid),g=sgAvg(sid,bk);
 if(me&&S.se)return `<button class="card" style="margin-top:10px;display:flex;gap:12px;align-items:center;box-shadow:inset 0 0 0 2px var(--orange)" data-go="g.se"><span class="ico o">${ic('flag',20,2)}</span><span class="grow" style="text-align:left"><span class="t1" style="display:block">Finish your round</span><span class="t2" style="display:block">${esc(S.se.c.n)}, hole ${S.se.h+1} · shot by shot</span></span>${CHEV}</button>`;
 if(!g)return me?`<button class="card" style="margin-top:10px;display:flex;gap:12px;align-items:center" ${goA('game',{sid})}><span class="ico g">${ic('flag',20,2)}</span><span class="grow" style="text-align:left"><span class="t1" style="display:block">Rounds & strokes gained</span><span class="t2" style="display:block">Log a round to see where you lose shots</span></span>${CHEV}</button>`
  :`<div class="card" style="margin-top:10px;display:flex;gap:12px;align-items:center"><span class="ico">${ic('flag',20,2)}</span><span class="grow"><span class="t1" style="display:block">Strokes gained</span><span class="t2" style="display:block">No rounds logged yet</span></span></div>`;
 const [c,v]=leak(g),last=R[R.length-1],ls=rstat(last);
 return `<button class="card" style="margin-top:10px;display:block;text-align:left" ${goA('game',{sid})}><span style="display:flex;justify-content:space-between;align-items:baseline"><span class="t3">${me?'Your game':'Strokes gained'} · vs ${BASE[bk].n.toLowerCase()}</span>${CHEV}</span><span style="display:flex;gap:12px;align-items:flex-end;margin-top:4px"><span class="disp ${v<0?'sgn':'sgp'}" style="font-size:40px;line-height:.95">${sg1(v)}</span><span class="grow"><span class="t1" style="display:block">${v<0?c[1]+' is the biggest leak':'Ahead everywhere'}</span><span class="t2" style="display:block">${R.length} round${R.length>1?'s':''} · last ${ls.score} at ${esc(last.course)}</span></span></span></button>`}

/* hook into existing screens without rewriting them */
(function(){
 const gh=SCREENS['g.home'],_gh=gh.render;gh.render=function(a){let h=_gh.apply(this,arguments);if(!S.golfer.joined)return h;
  const i=h.indexOf('<button class="card flat" style="margin-top:10px;display:flex;gap:12px;align-items:center;background:transparent;box-shadow:inset 0 0 0 1.5px var(--line)" data-go="soon">');
  if(i>=0){const j=h.indexOf('</button>',i)+9;h=h.slice(0,i)+gameCard('sk','golfer')+h.slice(j)}return h};
 const cs=SCREENS['c.student'],_cs=cs.render;cs.render=function(a,p){let h=_cs.apply(this,arguments);const s=stu(p.id);if(!s||s.status!=='active')return h;
  const k='<div class="seg" style="margin:16px 0 12px">',i=h.indexOf(k);if(i>=0)h=h.slice(0,i)+gameCard(s.id,'coach')+h.slice(i);return h};
 const sgp=SCREENS['g.profile'],_gp=sgp.render;sgp.render=function(){return _gp.apply(this,arguments).replace("'Coming soon','Rounds, drills, tee times'","'Coming soon','Drills, tee times'").replace('<span class="t2 ell" style="display:block">Rounds, drills, tee times</span>','<span class="t2 ell" style="display:block">Drills, tee times</span>')};
 const so=SCREENS['soon'],_so=so.render;so.render=function(){const h=_so.apply(this,arguments),k='<button class="opt" data-act="toggleNotify" data-arg="rounds">',i=h.indexOf(k);if(i<0)return h;return h.slice(0,i)+h.slice(h.indexOf('</button>',i)+9)};
 const gi=FLOWS.findIndex(f=>f.t==='Book a range bay');
 FLOWS.splice(gi<0?FLOWS.length:gi,0,
  {k:'g',t:'Log a round, shot by shot',d:'Your game → add a round → the hole as a story → round report → strokes gained',start:['golfer','game'],prep:()=>{rds('sk');S.se=null;S.arMode='sbs'},steps:[['game','Your game'],['g.addRound','Add a round'],['g.se','Shot by shot'],['g.seCard','Your card'],['round','Round report'],['sg','Strokes gained detail']]},
  {k:'c',t:'A student’s strokes gained',d:'Student page → their game → a round → one part of the game → send a drill',start:['coach','c.student'],sp:{id:'sk'},steps:[['c.student','Student page'],['game','Their game'],['round','Round report'],['sg','Strokes gained detail'],['c.videoLesson','Send a drill']]});
})();
