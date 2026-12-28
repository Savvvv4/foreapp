/* ---------- ROUND ENTRY v5: replay the hole once (28 Dec 2026) ----------
   No scorecard first. The golfer logs each shot in the order it was played, until the ball is in; score and putts are counted.
   One question on screen at a time, and nothing about shots that haven't been logged yet:
     par 3s (or no yardage)  → how long it played
     a shot not at the green → drop the ball on the hole: lie, side and yards left
     a shot at the green     → the pin (once a hole), then drop the ball around it: on or off the green, distance, side
     a putt                  → In, or the feet it stopped short or past; what kept it out only when it stopped a foot past, under 20 ft
     ball in                 → the score to check, then the next hole
   Rare things (penalty, laid up, holed it, change the pin) sit behind one link. The club is in the question, already filled in.
   A hole is {P:[positions], pin, in}. P[j+1] is where shot j finished, the same shape a saved round uses. */
const E5V=5;
const e5=()=>S.se,e5H=()=>S.se.holes[S.se.h],e5Tour=()=>!!(S.se&&S.se.detail==='tour');
const sxScore5=x=>x.P.length+x.P.reduce((t,p)=>t+(p.pen||0),0),sxPutts5=x=>x.P.filter(p=>p.lie==='G').length;
const sxHoled=x=>!!(x&&x.in);
let SX_DRV=null;function sxAvgDrive(){if(SX_DRV)return SX_DRV;const d=[];rds('sk').forEach(r=>r.holes.forEach(h=>{const P=h.pos;if(P&&h.p>3&&P[1]&&!P[0].pen&&P[1].lie!=='G')d.push(P[0].d-P[1].d)}));SX_DRV=d.length?Math.round(inMean(d)):238;return SX_DRV}
function sxHist(c,k,tee){const v=rds('sk').filter(r=>r.course===c.n&&r.holes[k]&&r.holes[k].pos&&r.holes[k].pos[1]&&r.holes[k].pos[1].lie!=='G').map(r=>Math.max(5,(tee||r.holes[k].pos[0].d)-r.holes[k].pos[0].d+r.holes[k].pos[1].d)).sort((a,b)=>a-b);return v.length>=2?v[Math.floor(v.length/2)]:null}

function sxStart(c,edit){const holes=c.p.map((p,k)=>({P:[{lie:'T',d:c.y[k]||null}],pin:undefined,in:false}));
 if(edit)edit.holes.forEach((h,i)=>{if(holes[i])holes[i]={P:h.pos.map(x=>({...x})),pin:h.pin!==undefined?h.pin:null,in:true,tee:1}});
 S.se={v:E5V,c,h:0,holes,s:null,hd:null,buf:'',cond:edit?!!edit.cond:S.arMode==='adv',detail:edit?(edit.detail||'sbs'):(S.arMode==='adv'?'tour':'sbs'),edit:edit?edit.id:null,d:edit?edit.d:iso(NOW)};S.se.s=e5Next()}

/* ---------- what to ask next ---------- */
const e5Green=(x,j,par)=>{const p=x.P[j];if(p.intent)return p.intent==='green';if(j===0&&par>3)return false;return p.d<=40||intentGuess(p.lie,p.d,j,par)==='green'};
function e5Next(){const e=S.se,x=e5H(),j=x.P.length-1,par=e.c.p[e.h];if(x.in)return {k:'done'};if(j===0&&!x.tee&&(par===3||!(x.P[0].d>0)))return {k:'len'};return e5Ask(j)}
/* the step for shot j: a putt, the pin if this is the first look at the green, or where it finished */
function e5Ask(j,o){const e=S.se,x=e5H(),p=x.P[j];if(p.lie==='G')return {k:'putt',j,...o};const g=e5Green(x,j,e.c.p[e.h]);if(g&&x.pin===undefined)return {k:'pin',j,...o};return {k:g?'green':'hole',j,...o}}
const e5Club=(x,j)=>{const p=x.P[j],e=S.se;return p.club||clubPredict(p.d,p.lie,j,e.c.p[e.h],undefined,0,e.d)};
/* store where shot j finished, then move on. An edit keeps the later shots unless the ball moved on or off the green */
function e5Put(q){const e=S.se,x=e5H(),s=e.s,j=s.j,p=x.P[j],old=x.P[j+1];if(e5Tour()&&p.lie!=='G'){p.club=e5Club(x,j);delete p.ca}
 if(s.ins)x.P.splice(j+1,0,q);
 else if(old){const keep=(old.lie==='G')===(q.lie==='G');if(keep)x.P[j+1]={...old,side:undefined,an:undefined,...q};else{const more=x.P.length>j+2||x.in;x.P.length=j+1;x.P.push(q);x.in=false;if(more)APPS.golfer.toast('Now log the shots after it')}}
 else{x.P.push(q);x.in=false}
 e.hd=null;e.buf='';e.s=e5Next()}
/* a missed putt under 20 ft that ran a foot past: the only miss that needs a reason */
function e5PuttSet(sd,v){const e=S.se,x=e5H(),j=e.s.j,p=x.P[j],was=p.miss;p.miss=sd==='s'?'short':v===1&&(was==='left'||was==='right')?was:'long';if(v!==1||sd==='s')delete p.why;e5Put({lie:'G',d:v});if(e5Tour()&&puttAsk(p,x.P[j+1])&&!p.why)e.s={k:'why',j}}

/* ---------- words ---------- */
const e5Lie={G:'Green',F:'Fairway',R:'Rough',S:'Bunker',X:'Trees'},E5S={L:'Left',R:'Right',SH:'Short',LG:'Long'};
const e5Where=q=>q.lie==='T'?'Back on the tee':q.lie==='G'?'Green':q.lie==='F'&&!q.side?'Fairway':q.side==='L'||q.side==='R'?`${E5S[q.side]} ${e5Lie[q.lie].toLowerCase()}`:q.side?`${E5S[q.side]}, ${e5Lie[q.lie].toLowerCase()}`:e5Lie[q.lie];
const e5Nm=j=>j===0?'Tee shot':sxOrd(j+1)+' shot';
const e5PinW=p=>p?`${{F:'Front',M:'Middle',B:'Back'}[p.d]}${p.s==='C'?'':p.s==='L'?' left':' right'}`:'';
const e5Miss=(p,n)=>p.miss==='short'?`${n.d} ft short`:p.miss==='left'||p.miss==='right'?`${n.d} ft past, ${p.miss}`:`${n.d} ft past`;

/* ---------- the hole so far: only what's been logged ---------- */
function e5Story(x,s){const P=x.P,pt=P.findIndex(p=>p.lie==='G'),T=e5Tour(),sel=s.ed?s.j:-1,done=s.k==='done',L=[];
 P.forEach((p,j)=>{if(p.lie==='G')return;const q=P[j+1];if(!q&&!x.in)return;
  L.push(`<div class="e5-r ${sel===j?'on':''}"><button class="m" data-act="e5Ed" data-j="${j}" aria-label="Change the ${e5Nm(j).toLowerCase()}"><em>${j+1}</em><span><b>${q?e5Where(q):'In the hole'}</b><small>${T&&p.club?esc(p.club):e5Nm(j)}${p.intent==='lay'?', laid up':''}${p.pen?`<i>+${p.pen} penalty</i>`:''}</small></span><u>${q?`${q.d} ${q.lie==='G'?'ft':'yd'}`:''}</u></button>${done?`<button class="f ${p.flag?'on':''}" data-act="e5Flag" data-j="${j}" aria-pressed="${!!p.flag}" aria-label="Didn’t go to plan">${ic('flag',14,2.4)}</button>`:''}</div>`)});
 if(pt>=0&&(P.length-1>pt||x.in))L.push(`<div class="e5-r pt"><em>${pt+1}</em><div><b>${P.slice(pt).map((p,i)=>{const j=pt+i,n=P[j+1];if(!n&&!x.in)return '';return `<button data-act="e5Ed" data-j="${j}" class="${sel===j?'on':''}" aria-label="Change putt ${i+1}">${i===0?`${p.d} ft <s></s> `:''}${n?e5Miss(p,n):'in'}</button>`}).filter(Boolean).join('<s></s>')}</b><small>${rpPl(P.length-pt-(x.in?0:1),'putt')}</small></div></div>`);
 return L.join('')}

/* ---------- pictures: both in one coordinate system, ball moved live ---------- */
/* the green around the pin. The pin stays in the middle; the edge of the green is drawn from where the pin is. Rings widen with
   distance, so short putts get the room. An average green: 25 yd wide, 30 deep */
const GW=37.5,GD=45,GR=120,PX={L:-20,C:0,R:20},PY={F:-26,M:0,B:26};
const g5=ft=>Math.sqrt(ft/GR)*115,g5Pin=pn=>pn?[PX[pn.s],PY[pn.d]]:[0,0];
const g5Pt=(dx,dy)=>{const ft=Math.hypot(dx,dy),r=g5(ft);return ft?[dx/ft*r,-dy/ft*r]:[0,0]};
const g5On=(ft,an,pn)=>{const [px,py]=g5Pin(pn),a=an*Math.PI/180;return ((px+ft*Math.sin(a))/GW)**2+((py+ft*Math.cos(a))/GD)**2<=1};
function g5Side(ft,an,pn){const on=g5On(ft,an,pn),[px,py]=on?[0,0]:g5Pin(pn),a=an*Math.PI/180,x=(px+ft*Math.sin(a))/GW,y=(py+ft*Math.cos(a))/GD;return Math.abs(x)>Math.abs(y)?(x<0?'L':'R'):y>0?'LG':'SH'}
function e5GreenPic(x,hd){const [px,py]=g5Pin(x.pin),pts=Array.from({length:72},(_,i)=>{const t=i*Math.PI/36,q=g5Pt(GW*Math.cos(t)-px,GD*Math.sin(t)-py);return q[0].toFixed(1)+','+q[1].toFixed(1)}).join(' '),b=hd?[Math.sin(hd.an*Math.PI/180)*g5(hd.ft),-Math.cos(hd.an*Math.PI/180)*g5(hd.ft)]:null;
 return `<svg class="e5-pic" data-pic="green" data-noswipe viewBox="-164 -115 328 230" role="img" aria-label="The green, with the pin in the middle"><rect x="-400" y="-115" width="800" height="230" fill="#c8dccf"/><polygon points="${pts}" fill="#8fd0b1"/>${[[10,'10 ft'],[30,'30 ft']].map(([f,l])=>`<circle r="${g5(f).toFixed(1)}" class="rg"/><text x="${(g5(f)*.71+3).toFixed(1)}" y="${(g5(f)*.71+9).toFixed(1)}">${l}</text>`).join('')}<text class="e" y="-101">Long</text><text class="e" y="108">Short</text><line y2="-24" class="pl"/><path d="M0 -24l13 5 -13 5z" class="fg"/><circle r="2.5" class="cu"/><g class="ball" ${b?`transform="translate(${b[0].toFixed(1)} ${Math.max(-107,Math.min(107,b[1])).toFixed(1)})"`:'style="display:none"'}><circle r="17" fill="#1b191722"/><circle r="10"/></g></svg>`}
/* the hole from above: across is the lie, up is closer to the hole */
const HZ=[[-108,'X','L'],[-54,'R','L'],[54,'F',null],[108,'R','R'],[999,'X','R']],HY=1.9;
function e5Mid(e,x,j){const p=x.P[j],par=e.c.p[e.h],h=j===0&&par>3?sxHist(e.c,e.h,p.d):null,v=h||(p.lie==='T'?p.d-sxAvgDrive():p.d>235?p.d-180:Math.max(40,p.d-120));return Math.max(65,Math.round(v/10)*10)}
function e5HolePic(v,hd){const y=d=>(d-v)*HY,b=hd?[hd.x!=null?hd.x:hd.lie==='F'?0:(hd.side==='L'?-1:1)*(hd.lie==='X'?136:81),Math.max(-103,Math.min(103,y(hd.d)))]:null;
 return `<svg class="e5-pic" data-pic="hole" data-v="${v}" data-noswipe viewBox="-164 -115 328 230" role="img" aria-label="The hole from above"><rect x="-400" y="-115" width="292" height="230" fill="#d5cbbd"/><rect x="108" y="-115" width="292" height="230" fill="#d5cbbd"/><rect x="-108" y="-115" width="216" height="230" fill="#c8dccf"/><rect x="-54" y="-115" width="108" height="230" fill="#8fd0b1"/>${[-40,-20,0,20,40].map(q=>`<line x1="-54" x2="54" y1="${y(v+q)}" y2="${y(v+q)}" class="rg"/><text class="e n" y="${y(v+q)+4}">${v+q}${q===-40?' yd left':''}</text>`).join('')}<text class="e" x="-136" y="104">Trees</text><text class="e" x="-81" y="104">Rough</text><text class="e" x="81" y="104">Rough</text><text class="e" x="136" y="104">Trees</text><g class="ball" ${b?`transform="translate(${b[0].toFixed(1)} ${b[1].toFixed(1)})"`:'style="display:none"'}><circle r="17" fill="#1b191722"/><circle r="10"/></g></svg>`}
/* the ball in hand, as numbers */
const hdG=b=>b.lie==='G';
const hdN=(b,g)=>!b?'':g?(hdG(b)?`${b.ft} ft`:`${Math.max(1,Math.round(b.ft/3))} yd`):`${b.d} yd left`;
/* opening a logged shot puts its ball back on the picture */
function e5Load(x,j,g){const q=x.P[j+1];if(!q)return null;if(g){const ft=q.lie==='G'?q.d:q.d*3;return {ft,an:q.an!=null?q.an:{L:270,R:90,SH:180,LG:0}[q.side]!=null?{L:270,R:90,SH:180,LG:0}[q.side]:200,lie:q.lie,lk:1}}return q.lie==='G'?null:{d:q.d,lie:q.lie,side:q.side||null,x:null,lk:1}}

/* ---------- the panel ---------- */
const e5Hd=(t,sub)=>`<div class="e5-h"><b>${t}</b>${sub?`<span>${sub}</span>`:''}</div>`;
const e5LieRow=(b)=>`<div class="e5-l ${b?'':'wait'}" ${b?'':'aria-hidden="true"'}>${['G','F','R','S','X'].map(l=>`<button data-act="e5Lie" data-n="${l}" class="${b&&b.lie===l?'on':''}" ${b?'':'tabindex="-1"'} aria-pressed="${!!(b&&b.lie===l)}">${e5Lie[l]}</button>`).join('')}</div>`;
const e5Go=(b,g)=>`<div class="e5-go"><div class="e5-n"><button data-act="e5N" data-n="-1" aria-label="Closer" ${b?'':'disabled'}>−</button><button class="v" data-act="e5Type" aria-label="Type the distance" ${b?'':'disabled'}>${b?hdN(b,g):'–'}</button><button data-act="e5N" data-n="1" aria-label="Further" ${b?'':'disabled'}>+</button></div><button class="go" data-act="e5Ok" ${b?'':'disabled'}>Next</button></div>`;
const e5Pad=(u,val)=>`<div class="e5-ty"><b>${val||'–'}</b> ${u}</div><div class="e5-pad">${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-act="e5Key" data-n="${n}">${n}</button>`).join('')}<button data-act="e5Key" data-n="del" aria-label="Delete">⌫</button><button data-act="e5Key" data-n="0">0</button><button class="go" data-act="e5Key" data-n="ok">Done</button></div>`;
function e5Panel(e,x,s){const par=e.c.p[e.h],k=e.h,j=s.j,p=j!=null?x.P[j]:null,cl=e5Tour()&&p&&p.lie!=='G',from=p&&(j===0?`Tee shot${par===3?`, ${p.d} yd`:''}`:`${e5Nm(j)}, from ${p.d} yd`),cx=j===0||cl||!p?'':'';
 const sub=()=>`${from}${cl?` <button class="e5-c" data-act="e5Go" data-k="club" aria-label="Club: ${esc(e5Club(x,j))}. Change">${esc(e5Club(x,j))}${ic('chev',10,3)}</button>`:''}${p.pen?'<i class="e5-pen">+1 penalty</i>':''}`;
 const more=t=>`<button class="e5-m" data-act="e5Go" data-k="menu">${t}</button>`,cancel=`<button class="e5-m" data-act="e5Cancel">Back to ${x.in||s.ed?'where you were':'the shot'}</button>`;
 if(s.k==='len'){const y=x.P[0].d,b=y||PAR_Y[par-3],o=y?[-10,-5,0,5,10]:[-30,-15,0,15,30];
  return e5Hd('How long did it play?',y?`The card says ${(e.c.cy||e.c.y)[k]||y} yd`:'From the tee you played')+`<div class="e5-o">${o.map(q=>`<button data-act="e5Len" data-n="${b+q}" class="${q===0&&y?'on':''}">${b+q}</button>`).join('')}</div><button class="e5-m" data-act="e5Go" data-k="lenpad">Another number</button>`}
 if(s.k==='lenpad')return e5Hd('How long did it play?','In yards')+e5Pad('yd',e.buf);
 if(s.k==='pin')return e5Hd('Where was the pin?',from)+`<div class="e5-p"><span>Back</span><div>${['B','M','F'].map(d=>['L','C','R'].map(q=>`<button data-act="e5Pin" data-n="${d}${q}" class="${x.pin&&x.pin.d===d&&x.pin.s===q?'on':''}" aria-label="${e5PinW({d,s:q})}">${x.pin&&x.pin.d===d&&x.pin.s===q?ic('flag',16,2.4):'<i></i>'}</button>`).join('')).join('')}</div><span>Front</span></div><button class="e5-m" data-act="e5Pin" data-n="">I don’t remember</button>`;
 if(s.k==='club'){const cur=e5Club(x,j);return e5Hd('Which club?',from)+`<div class="e5-k">${CLUBS.map(c=>`<button data-act="e5Clb" data-n="${c}" class="${c===cur?'on':''}">${c.replace('-wood','W').replace('-iron','i')}</button>`).join('')}</div>${cancel}`}
 if(s.k==='type')return e5Hd('How far to the hole?',e.hd&&s.g&&hdG(e.hd)?'In feet':'In yards')+e5Pad(e.hd&&s.g&&hdG(e.hd)?'ft':'yd',e.buf);
 if(s.k==='hole'||s.k==='green'){const g=s.k==='green',b=e.hd;
  return e5Hd(p.pen&&!b?'Where did you drop it?':'Where did it finish?',sub())+(g?e5GreenPic(x,b):e5HolePic(e5Mid(e,x,j),b))+`<div class="e5-lw">${e5LieRow(b)}${b?'':'<p>Tap or drag to place the ball</p>'}</div>`+e5Go(b,g)+(s.ed||s.ins?`<button class="e5-m" data-act="e5Cancel">${s.ins?'Cancel':'Leave it as it was'}</button>`:more(g?'Penalty, holed it, or something else':'Penalty or something else'))}
 if(s.k==='menu'){const g=e5Green(x,j,par),o=[];
  if(!p.pen)o.push(['drop','Penalty, then a drop','Water or an unplayable lie'],['same','Lost or out of bounds','Played again from the same spot']);else o.push(['nopen','Remove the penalty','']);
  if(g)o.push(['in','It went in','Holed from here']);
  if(g&&(p.d>60||p.lie==='X'))o.push(['lay',p.lie==='X'?'I chipped out':'I laid up','I wasn’t going for the green']);
  if(!g&&j>0)o.push(['aim','I went for the green','Show the green instead']);
  if(g)o.push(['pin','Change the pin',x.pin?e5PinW(x.pin):'Not set']);
  return e5Hd('What happened?',from)+`<div class="e5-mn">${o.map(([a,t,d])=>`<button data-act="e5Menu" data-n="${a}"><b>${t}</b>${d?`<span>${d}</span>`:''}</button>`).join('')}</div>${cancel}`}
 if(s.k==='putt'){const n=x.P[j+1],i=j-x.P.findIndex(q=>q.lie==='G'),LD=[1,2,3,4,5,6,7],on=(sd,v)=>s.ed&&n&&n.d===v&&(p.miss==='short'?'s':'p')===sd,row=sd=>`<div class="e5-ld">${LD.map(v=>`<button data-act="e5Miss" data-s="${sd}" data-n="${v}" class="${on(sd,v)?'on':''}" aria-label="${v} feet ${sd==='s'?'short':'past'}">${v}</button>`).join('')}<button data-act="e5Go" data-k="ld" data-s="${sd}" aria-label="8 feet or more ${sd==='s'?'short':'past'}">8+</button></div>`;
  return e5Hd(`${i===0?'First putt':sxOrd(i+1)+' putt'}, ${p.d} ft`)+(s.ins?'':`<button class="e5-in ${s.ed&&!n?'on':''}" data-act="e5In">It went in</button>`)+`<div class="e5-ms"><p>${s.ins?'How far away did it stop?':'Missed? Tap the feet it left you'}</p><span>Past</span>${row('p')}<span>Short</span>${row('s')}</div>`+(s.ed||s.ins?`<button class="e5-m" data-act="e5Cancel">${s.ins?'Cancel':'Leave it as it was'}</button>`:'')}
 if(s.k==='ld')return e5Hd(s.sd==='s'?'How far short?':'How far past?',`The ${p.d} ft putt left you, in feet`)+e5Pad('ft',e.buf);
 if(s.k==='why')return e5Hd('Good pace. What kept it out?',`${p.d} ft, stopped a foot past`)+`<div class="e5-y"><i></i><em>Missed left</em><em>Missed right</em>${PT_WHY.map(([v,l,t])=>`<span><b>${l}</b><small>${t}</small></span>${['left','right'].map(sd=>`<button data-act="e5Why" data-n="${v}" data-s="${sd}" class="${p.why===v&&p.miss===sd?'on':''}" aria-label="${l}, missed ${sd}">${ic('chev',16,2.6)}</button>`).join('')}`).join('')}</div><button class="e5-m" data-act="e5Why" data-n="">Not sure</button>`;
 if(s.k==='ins'){const o=x.P.map((q,i)=>[q,i]).filter(([q,i])=>x.P[i+1]);return e5Hd('Which shot came just before it?','We’ll add the missing one after it')+`<div class="e5-mn">${o.map(([q,i])=>`<button data-act="e5InsAt" data-j="${i}"><b>${q.lie==='G'?`${q.d} ft putt`:e5Nm(i)}</b><span>${x.P[i+1].lie==='G'&&q.lie==='G'?e5Miss(q,x.P[i+1]):`${e5Where(x.P[i+1])}, ${x.P[i+1].d} ${x.P[i+1].lie==='G'?'ft':'yd'}`}</span></button>`).join('')||'<p class="t2" style="margin:0 2px">Tap the shot on the list to change it.</p>'}</div><button class="e5-m" data-act="e5Cancel">Cancel</button>`}
 /* the ball is in: the score to check */
 const sc=sxScore5(x),pt=sxPutts5(x),pn=x.P.reduce((t,q)=>t+(q.pen||0),0),lst=k>=e.c.p.length-1,all=e.holes.every(sxHoled);
 return `<div class="e5-dn"><b class="disp">${sc}</b><span><b>${sc===1?'Hole in one':SCN(sc-par)}</b><small>${rpPl(pt,'putt')}${pn?` · ${rpPl(pn,'penalty').replace('penaltys','penalties')}`:''}</small></span></div><button class="e5-nx" data-act="e5NextH">${e.edit?(lst?'Save changes':`Hole ${k+2}`):all||lst?'See your round':`Hole ${k+2}`}</button><button class="e5-m" data-act="e5Go" data-k="ins">Not right? Add a missed shot</button>`}

/* ---------- the screen ---------- */
def('g.se',{code:'NG24',name:'Shot by shot',cls:'sxl',note:'L1, no tab bar. Replay the hole in order, one question at a time: where it finished, then the next shot, until the ball is in. Score and putts are counted, and shown to check at the end of the hole. The pin is asked once, just before the first shot at the green, and that shot is dropped on the same green: on or off, how far and which side come from one drag. Above the panel, only shots already logged; tap one to change it.',
 render(a){const e=S.se;if(!e)return SB()+H1('Shot by shot')+`<div class="empty" style="margin-top:120px">No round in progress</div>`;const c=e.c,k=e.h,x=e5H();if(!e.s)e.s=e5Next();const s=e.s,done=e.holes.filter(sxHoled),tp=e.holes.reduce((t,y,j)=>t+(sxHoled(y)?sxScore5(y)-c.p[j]:0),0),y=x.P[0].d,key=[k,s.k,s.j,s.ed].join(),en=e.lastKey!==key;e.lastKey=key;
  return `<div class="sx-wrap e5 k-${s.k}">${SB()}${H1(done.length?`Thru ${done.length} · ${tp>0?'+'+tp:tp<0?'−'+(-tp):'E'}`:esc(c.n),`<button class="btn line sm" style="background:var(--paper)" data-go="g.seCard">Card</button>`)}
  <div class="e5-top"><div class="grow"><b class="disp">Hole ${k+1}</b><span>Par ${c.p[k]}${y?` · <button data-go="g.teeOne" aria-label="Hole played ${y} yards. Change">${y} yd${ic('edit',11,2.4)}</button>`:''}</span></div><button class="ar" data-act="e5Hole" data-n="${k-1}" ${k===0?'disabled':''} aria-label="Previous hole">‹</button><button class="ar" data-act="e5Hole" data-n="${k+1}" ${k===c.p.length-1?'disabled':''} aria-label="Next hole">›</button></div>
  <div class="e5-st">${e5Story(x,s)}${s.k==='done'?`<p class="e5-ft">${ic('flag',12,2.4)} Tap a flag if a shot didn’t go to plan</p>`:''}</div><div class="sx-tray e5-tray ${en?'enter':''}">${e5Panel(e,x,s)}</div></div>`},
 mount(a,L){const st=L.el.querySelector('.e5-st'),e=S.se;if(!st||!e)return;const on=st.querySelector('.on:not(.f)');if(on&&e.s.ed)on.scrollIntoView({block:'nearest'});else st.scrollTop=st.scrollHeight;
  const g=L.el.querySelector('.e5-pic');if(!g||g._b)return;g._b=1;const green=g.dataset.pic==='green',v=+g.dataset.v,ball=g.querySelector('.ball'),T=L.el.querySelector('.e5-tray');
  const paint=()=>{const b=e.hd,w=T.querySelector('.e5-l');w.classList.remove('wait');w.removeAttribute('aria-hidden');w.querySelectorAll('button').forEach(z=>{z.classList.toggle('on',z.dataset.n===b.lie);z.removeAttribute('tabindex')});const h=T.querySelector('.e5-lw p');if(h)h.remove();T.querySelector('.e5-n .v').textContent=hdN(b,green);T.querySelectorAll('.e5-go button').forEach(z=>z.disabled=false)};
  e2Drag(g,ev=>{const q=g.getBoundingClientRect(),sc=Math.min(q.width/328,q.height/230),lim=q.width/2/sc-10,X=(ev.clientX-q.left-q.width/2)/sc,Y=(ev.clientY-q.top-q.height/2)/sc,old=e.hd||{};
   if(green){const r=Math.hypot(X,Y),raw=Math.max(1,(r/115)**2*GR),ft=raw<20?Math.round(raw):raw<60?Math.round(raw/2)*2:Math.min(225,Math.round(raw/3)*3),an=Math.round((Math.atan2(X,-Y)*180/Math.PI+360)%360/5)*5%360,inG=g5On(ft,an,e5H().pin);e.hd={ft,an,lie:inG?'G':old.lie&&old.lie!=='G'?old.lie:'R'}}
   else{const z=HZ.find(w=>X<w[0]),d=Math.max(5,Math.round((v+Y/HY)/5)*5);e.hd={d,x:Math.max(-lim,Math.min(lim,X)),lie:z[1],side:z[2]}}
   ball.style.display='';ball.setAttribute('transform',`translate(${Math.max(-lim,Math.min(lim,X)).toFixed(1)} ${Math.max(-107,Math.min(107,Y)).toFixed(1)})`);paint()})}});
function e2Drag(g,mv){let on=false;['mousedown','selectstart','dragstart'].forEach(t=>g.addEventListener(t,ev=>ev.preventDefault()));g.addEventListener('pointerdown',ev=>{on=true;ev.stopPropagation();try{g.setPointerCapture(ev.pointerId)}catch(x){}mv(ev)});g.addEventListener('pointermove',ev=>{if(on){ev.stopPropagation();mv(ev)}});['pointerup','pointercancel'].forEach(t=>g.addEventListener(t,()=>{on=false}));
 ['touchstart','touchmove'].forEach(t=>g.addEventListener(t,ev=>ev.stopPropagation(),{passive:true}))}
function seRedraw(a){const L=a.stack.find(l=>l.id==='g.se');if(L)a.paint(L)}
const e5Act=fn=>(a,_,L,t)=>{const e=S.se;if(!e)return;fn(e,t.dataset,e5H(),a);seRedraw(a)};
function e5SetHole(e,i){e.h=i;e.hd=null;e.buf='';e.s=null;e.s=e5Next()}
Object.assign(ACT,{
 e5Len:e5Act((e,d,x)=>{teeSet(+d.n,e.h);x.tee=1;e.s=e5Next()}),
 e5Pin:e5Act((e,d,x)=>{x.pin=d.n?{d:d.n[0],s:d.n[1]}:null;const s=e.s;e.s=e5Ask(s.j,{ed:s.ed,ins:s.ins})}),
 e5Go:e5Act((e,d)=>{const s=e.s;e.buf='';e.s=d.k==='ins'?{k:'ins'}:{...s,k:d.k,from:s.k,sd:d.s}}),
 e5Clb:e5Act((e,d,x)=>{const s=e.s;x.P[s.j].club=d.n;delete x.P[s.j].ca;e.s={...s,k:s.from}}),
 e5Cancel:e5Act(e=>{const s=e.s;if(s.from){e.s={...s,k:s.from,from:null};return}e.hd=null;e.s=e5Next()}),
 e5Lie:e5Act((e,d,x)=>{const s=e.s,b=e.hd;if(!b)return;if(s.k==='hole'){if(d.n==='G'){x.P[s.j].intent='green';e.hd=null;e.s=e5Ask(s.j,{ed:s.ed,ins:s.ins});return}e.hd={...b,lie:d.n,side:d.n==='F'?null:b.side||(b.x!=null&&b.x<0?'L':'R'),x:b.lie===d.n||d.n==='S'?b.x:null}}else e.hd={...b,lie:d.n}}),
 e5N:e5Act((e,d)=>{const b=e.hd,n=+d.n;if(!b)return;if(e.s.k==='hole')e.hd={...b,d:Math.max(5,b.d+5*n)};else e.hd={...b,ft:hdG(b)?Math.max(1,b.ft+n):Math.max(3,(Math.round(b.ft/3)+n)*3)}}),
 e5Type:e5Act(e=>{e.buf='';e.s={...e.s,k:'type',from:e.s.k,g:e.s.k==='green'}}),
 e5Ok:e5Act((e,d,x)=>{const b=e.hd,s=e.s,p=x.P[s.j];if(!b)return;if(s.k==='hole')e5Put({lie:b.lie,d:b.d,pen:0,...(b.side?{side:b.side}:{})});
  else{if(p.lie==='X'&&!p.intent)p.intent='green';e5Put(hdG(b)?{lie:'G',d:b.ft,pen:0,an:b.an}:{lie:b.lie,d:Math.max(1,Math.round(b.ft/3)),pen:0,an:b.an,side:g5Side(b.ft,b.an,x.pin)})}}),
 e5Key:e5Act((e,d,x,a)=>{const s=e.s,n=d.n;if(/^\d$/.test(n)){if(e.buf.length<3)e.buf=(e.buf==='0'?'':e.buf)+n;return}if(n==='del'){e.buf=e.buf.slice(0,-1);return}const v=+e.buf;
  if(s.k==='lenpad'){if(v<50||v>700){a.toast('Enter the yards');return}teeSet(v,e.h);x.tee=1;e.buf='';e.s=e5Next();return}
  if(!(v>0)){a.toast('Enter a distance');return}if(s.k==='ld'){e.buf='';e5PuttSet(s.sd,Math.min(v,150));return}
  const b=e.hd;if(b)e.hd=s.g?{...b,ft:hdG(b)?v:v*3}:{...b,d:v};e.buf='';e.s={...s,k:s.from,from:null}}),
 e5Menu:e5Act((e,d,x)=>{const s=e.s,j=s.j,p=x.P[j],n=d.n,back={...s,k:s.from,from:null};
  if(n==='drop'){p.pen=1;e.s=back;return}if(n==='nopen'){p.pen=0;e.s=back;return}
  if(n==='same'){p.pen=1;e.s=back;const q={lie:p.lie,d:p.d,pen:0};if(p.side)q.side=p.side;e5Put(q);return}
  if(n==='in'){if(e5Tour())p.club=e5Club(x,j);if(!p.intent)p.intent='green';x.P.length=j+1;x.in=true;e.hd=null;e.s=e5Next();return}
  if(n==='pin'){e.s={...back,k:'pin'};return}
  p.intent=n==='aim'?'green':p.lie==='X'?'rec':'lay';e.hd=null;e.s=e5Ask(j,{ed:s.ed,ins:s.ins})}),
 e5In:e5Act((e,d,x)=>{const j=e.s.j;x.P.length=j+1;delete x.P[j].miss;delete x.P[j].why;x.in=true;e.s=e5Next()}),
 e5Miss:e5Act((e,d)=>e5PuttSet(d.s,+d.n)),
 e5Why:e5Act((e,d,x)=>{const p=x.P[e.s.j];if(d.n){p.why=d.n;p.miss=d.s}e.s=e5Next()}),
 e5Ed:e5Act((e,d,x)=>{const j=+d.j;e.s=e5Ask(j,{ed:1});if(e.s.k==='pin')e.s.k='green';let g=e.s.k==='green';const q=x.P[j+1];if(q&&q.lie==='G'&&e.s.k==='hole'){e.s.k='green';g=true}e.hd=e.s.k==='putt'?null:e5Load(x,j,g)}),
 e5InsAt:e5Act((e,d,x)=>{e.hd=null;e.s=e5Ask(+d.j+1,{ins:1})}),
 e5Flag:e5Act((e,d,x)=>{const p=x.P[+d.j];p.flag=!p.flag}),
 e5Hole:e5Act((e,d)=>{const n=+d.n;if(n>=0&&n<e.c.p.length)e5SetHole(e,n)}),
 e5NextH:(a)=>{const e=S.se;if(!e)return;if(e.holes.every(sxHoled)&&(!e.edit||e.h>=e.c.p.length-1)){if(e.edit)sxSave(a);else svOpen(a,'se');return}
  const nx=e.holes.findIndex((x,i)=>i>e.h&&(e.edit||!sxHoled(x))),n2=nx<0?e.holes.findIndex(x=>!sxHoled(x)):nx;if(e.h>=e.c.p.length-1&&!e.edit){a.open('g.seCard');return}e5SetHole(e,n2<0?Math.min(e.h+1,e.c.p.length-1):n2);seRedraw(a);const L=a.top();if(L)L.sy=0},
 sxGoH:(a,i)=>{a.back();if(S.se){e5SetHole(S.se,+i);seRedraw(a)}},
 sxSaveGo:a=>{a.back();setTimeout(()=>S.se&&S.se.edit?sxSave(a):svOpen(a,'se'),280)},
 sxDiscard:a=>{a.back();setTimeout(()=>{S.se=null;a.back();a.toast('Round discarded')},280)}
});

/* ---------- save: the same record as before, so every analysis reads it ---------- */
function e5Pos(x){return x.P.map((p,i)=>{const o={lie:p.lie,d:p.d,pen:p.pen||0};['side','club','an','miss','intent','ts'].forEach(k=>{if(p[k]!=null)o[k]=p[k]});if(p.ca)o.ca=1;if(p.flag)o.flag=true;if(p.why&&(p.why==='speed'||puttAsk(p,x.P[i+1])))o.why=p.why;return o})}
function sxSave(a){const e=S.se,c=e.c,hs=e.holes.map((x,i)=>{if(!sxHoled(x))return null;const h=sxHoleFromPos(e5Pos(x),c.p[i]);if(x.pin)h.pin=x.pin;return h}).filter(Boolean);if(!hs.length){a.toast('Finish at least one hole first');return}
 let r;const coach=S.golfer.joined&&stu('sk')&&stu('sk').status==='active';
 commit(()=>{if(e.edit){r=findR(e.edit).r;r.holes=hs;r.detail=e.detail;r.cond=e.cond;if(r.play)r.play={...r.play,y:c.y};if(e.ctx)r.ctx=e.ctx;if(e.d)r.d=e.d}else{r={id:nid('rd'),course:c.n,d:e.d,sbs:true,detail:e.detail,cond:e.cond,ctx:e.ctx||{type:'prac'},play:playOf(c),holes:hs};rds('sk').push(r)}S.se=null},
  coach&&!e.edit?{to:'coach',ic:'flag',t:`${S.golfer.first||'Savdeep'} logged a round`,s:`${hs.reduce((t,h)=>t+h.s,0)} at ${c.n} · shot by shot`,go:['round',{id:null,sid:'sk'}]}:null);
 if(coach&&!e.edit){const u=S.updates.coach[0];if(u&&u.go&&u.go[0]==='round')u.go[1].id=r.id}
 SX_DRV=null;a.replace('round',{id:r.id,sid:'sk'});a.toast(e.edit?'Round updated':'Round saved')}

/* the running card: jump to a hole, finish, or drop the round */
def('g.seCard',{lvl:'sheet',code:'NG24c',name:'Your card',note:'L2. Scores so far, counted from the shots. Tap a hole to go to it. Finish early or discard from here.',render(){const e=S.se;if(!e)return SHEET('Your card','');const c=e.c,n=e.holes.filter(sxHoled).length,N=c.p.length,sc=e.holes.reduce((t,x)=>t+(sxHoled(x)?sxScore5(x):0),0),pt=e.holes.reduce((t,x)=>t+(sxHoled(x)?sxPutts5(x):0),0);
 return SHEET('Your card',`<div class="sx-card">${c.p.map((p,i)=>{const x=e.holes[i],s=sxHoled(x)?sxScore5(x):null,d=s!=null?s-p:null;return `<button data-act="sxGoH" data-arg="${i}" class="${i===e.h?'cur':''} ${d!=null&&d<0?'bd':d!=null&&d>1?'db':''}"><small>${i+1}</small><b>${s!=null?s:'·'}</b><small>par ${p}</small></button>`}).join('')}</div><p class="t2" style="margin:14px 4px 0;text-align:center;font-size:14.5px">${n?`${n} of ${N} holes · ${sc} strokes · ${pt} putts`:'Tap a hole to go to it'}</p>`,`${n?`<button class="btn ${n===N?'':'line'} w" data-act="sxSaveGo">${e.edit?'Save changes':n===N?'Save the round':`Finish with ${rpPl(n,'hole')}`}</button>`:''}${e.edit?'':'<button class="t3" style="display:block;margin:12px auto 0;min-height:36px" data-act="sxDiscard">Discard this round</button>'}`)}});
/* a round left unfinished in the old entry carries on: every shot already logged is kept, up to the first gap on each hole */
function e5Fix(){const e=S.se;if(!e||e.v===E5V)return;try{const holes=e.holes.map((h,k)=>{const f=h.f,P=[{lie:'T',d:(f&&f.tee)||e.c.y[k]||null}];if(!f)return {P,pin:undefined,in:false};
  if(f.teeClub)P[0].club=f.teeClub;if(f.teeInt)P[0].intent=f.teeInt;if(f.teeFlag)P[0].flag=true;let all=!!f.ok;
  for(const r of f.rows||[]){if(!r.lie||!(r.d>0)){all=false;break}const q={lie:r.lie,d:r.d};['side','club','an','miss','why','intent','flag'].forEach(n=>{if(r[n]!=null)q[n]=r[n]});P.push(q)}
  (f.penAt||[]).forEach(i=>{if(P[i])P[i].pen=(P[i].pen||0)+1});return {P,pin:f.pin,in:all&&P.length>0&&!f._new,tee:f.ts==='set'||P.length>1?1:undefined}});
  S.se={v:E5V,c:e.c,h:e.h||0,holes,s:null,hd:null,buf:'',cond:!!e.cond,detail:e.detail||'sbs',edit:e.edit||null,d:e.d||iso(NOW)}}catch(x){S.se=null}}
