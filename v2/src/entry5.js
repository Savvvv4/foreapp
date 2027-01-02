/* ---------- ROUND ENTRY v7: score and putts, then the shots (28 Dec 2026) ----------
   Each hole opens on its score and putts, on one panel. They settle everything that used to be asked or guessed:
     strokes before the green = score − putts, so the app knows how many shots to ask for and which one found the green
     a shot before that one can't be on the green, and that one can't be anywhere else, so its lie is never asked
     a penalty is only offered while there's a stroke to spare
     the last putt is never entered; the hole ends by itself and the next one opens
   Then one question at a time, and nothing about shots that haven't been logged yet:
     par 3s (or no yardage)  → how long it played
     a shot not at the green → one tap on a grid: fairway, rough, bunker, trees or hazard down the side, left, centre or right across
     every shot after one    → how far the pin was, asked as that shot starts, because that's when a golfer knew it. After a hazard it's from the drop
     a shot at the green     → the pin (once a hole), then drop the ball around it for distance and direction. No edge of the green is
                               drawn, because it can't fit every green; if it missed, the lie is picked
     each putt over 2 ft     → its break and slope, one tap on a 3 × 3 that looks like the pin. A putt that comes back past the hole has
                               its likely answer outlined: the break and slope turn round
     each missed putt        → drop the ball where it stopped: pace and direction together
   Strokes gained mode stops there: score, putts, where each shot finished and how far putts were is all the calculation needs, so the
   pin, break, causes and process below are asked in Advanced only (e5Tour). With nothing else to ask, a tap on the grid or a lie moves on.
   Every shot except a tap-in (2 ft or less) also answers "Did you stick to your process?". The answer is the button that moves on, so it
   costs no extra tap; No asks what slipped. A last putt over 2 ft and a holed shot have nothing else to log, so they ask just that.
   Every landing works in two moments: first where it finished, then, on the same panel, a cause if it missed and the process question.
   There is one way to answer each: a tap on the grid short of the green, a drag around the pin. After a missed green the lie is asked once the ball is down.
   Changing the score later asks where the extra stroke went (a penalty or a shot), or which one to take out.
   A shot that missed offers a cause (swing, decision, luck, mental; on putts speed, start line, read, luck, mental). It never blocks,
   and it goes into the round's review as the golfer's own answer. Rare things sit behind "Other".
   A hole is {sc, pt, P:[positions], pin, in}. P[j+1] is where shot j finished, the same shape a saved round uses. P[j].cz is its cause,
   P[j].pr whether the process was kept (1 or 0) and P[j].prw what slipped.
   P[j+1].z is the column it finished in (L C R), side is only set on a miss. P[j].hz is where a ball went into a hazard; it adds the penalty.
   A putt has br, the way it moved (L right to left, S straight, R left to right), and sl (U up, F flat, D down); null is "don't know". */
const E5V=8,TAP_FT=2;
const e5=()=>S.se,e5H=()=>S.se.holes[S.se.h],e5Tour=()=>!!(S.se&&S.se.detail==='tour');
const sxScore5=x=>x.P.length+x.P.reduce((t,p)=>t+(p.pen||0),0),sxPutts5=x=>x.P.filter(p=>p.lie==='G').length;
const sxHoled=x=>!!(x&&x.in);
let SX_DRV=null;function sxAvgDrive(){if(SX_DRV)return SX_DRV;const d=[];rds('sk').forEach(r=>r.holes.forEach(h=>{const P=h.pos;if(P&&h.p>3&&P[1]&&!P[0].pen&&P[1].lie!=='G')d.push(P[0].d-P[1].d)}));SX_DRV=d.length?Math.round(inMean(d)):238;return SX_DRV}
function sxHist(c,k,tee){const v=rds('sk').filter(r=>r.course===c.n&&r.holes[k]&&r.holes[k].pos&&r.holes[k].pos[1]&&r.holes[k].pos[1].lie!=='G').map(r=>Math.max(5,(tee||r.holes[k].pos[0].d)-r.holes[k].pos[0].d+r.holes[k].pos[1].d)).sort((a,b)=>a-b);return v.length>=2?v[Math.floor(v.length/2)]:null}

function sxStart(c,edit){const holes=c.p.map((p,k)=>({P:[{lie:'T',d:c.y[k]||null}],pin:undefined,in:false}));
 if(edit)edit.holes.forEach((h,i)=>{if(holes[i])holes[i]={P:h.pos.map((x,k)=>{const v=((edit.rev||{}).s||{})[i+'-'+k];return v?{...x,cz:{...v}}:{...x}}),pin:h.pin!==undefined?h.pin:null,in:true,tee:1}});holes.forEach(e5Norm);
 S.se={v:E5V,c,h:0,holes,s:null,hd:null,buf:'',cond:edit?!!edit.cond:S.arMode==='adv',detail:edit?(edit.detail||'sbs'):(S.arMode==='adv'?'tour':'sbs'),edit:edit?edit.id:null,d:edit?edit.d:iso(NOW)};S.se.s=e5Next()}

/* ---------- what to ask next ---------- */
const e5Green=(x,j,par)=>{const p=x.P[j];if(p.far)return false;if(p.intent)return p.intent==='green';if(j===0&&par>3)return false;return p.d<=40||intentGuess(p.lie,p.d,j,par)==='green'};
const e5G0=x=>x.P.findIndex(p=>p.lie==='G'),e5Pens=(x,n)=>x.P.slice(0,n).reduce((t,p)=>t+(p.pen||0),0);
/* a finished hole from a saved or older round knows its score */
function e5Norm(x){delete x.as;delete x.np;if(x.in&&x.sc==null){x.sc=sxScore5(x);x.pt=sxPutts5(x);x.fin=1;x.lg=1}}
/* a shot that should answer for its process. Holes logged before this was asked (lg) are left alone */
const e5BrAsk=(x,p)=>e5Tour()&&!x.lg&&p.lie==='G'&&p.d>TAP_FT&&p.br===undefined;
const e5PrAsk=(x,p)=>e5Tour()&&!x.lg&&p.pr==null&&!(p.lie==='G'&&p.d<=TAP_FT);
/* strokes left before the green once shot j is played. None left: shot j found the green, or went in */
const e5Rem=(x,j)=>x.sc-x.pt-(j+1)-e5Pens(x,j+1);
function e5Next(){const e=S.se,x=e5H(),P=x.P,par=e.c.p[e.h];if(x.sc==null||x.pt==null)return {k:'card'};if(P.length===1&&!x.tee&&(par===3||!(P[0].d>0)))return {k:'len'};
 if(x.pt===0&&e5G0(x)>0)P.length=e5G0(x);const g=e5G0(x),sw=x.sc-x.pt,left=sw-(g>=0?g:P.length)-e5Pens(x),last=P[P.length-1];
 if(left<0||(left>0&&(g>=0||x.in))){x.in=false;return {k:'fix',n:left}}
 const nd=P.findIndex((q,i)=>i>0&&!(q.d>0));if(nd>0){x.in=false;return {k:'dist',j:nd}}
 if(g>=0){if(P.length-g>=x.pt){P.length=g+x.pt;const L=P[P.length-1];['miss','why','cz'].forEach(k=>delete L[k]);if(e5BrAsk(x,L)){x.in=false;return {k:'brk',j:P.length-1}}if(e5PrAsk(x,L)){x.in=false;return {k:'proc',j:P.length-1}}x.in=true;return {k:'done'}}x.in=false;return e5Ask(P.length-1)}
 if(left===0&&x.pt===0){if(e5Tour()&&x.pin===undefined)return {k:'pin',j:P.length-1};if(e5Tour()&&!last.club)return {k:'club',j:P.length-1,from:'holed'};if(!last.intent)last.intent='green';delete last.far;if(e5PrAsk(x,last)){x.in=false;return {k:'proc',j:P.length-1}}x.in=true;return {k:'done'}}
 x.in=false;return e5Ask(P.length-1)}
/* the step for shot j: a putt, the pin if this is the first look at the green, or where it finished */
function e5Ask(j,o){const e=S.se,x=e5H(),p=x.P[j];if(p.lie==='G')return {k:e5BrAsk(x,p)&&!(o&&o.ed)?'brk':'putt',j,...o};const last=!(o&&o.ins)&&e5Rem(x,j)<=0;if(last){delete p.far;if(p.lie==='X'||p.intent==='lay')p.intent='green'}
 const g=last||e5Green(x,j,e.c.p[e.h]);if(g&&e5Tour()&&x.pin===undefined)return {k:'pin',j,...o};return {k:g?'green':'hole',j,last,...o}}
const e5Club=(x,j)=>{const p=x.P[j],e=S.se;return p.club||clubPredict(p.d,p.lie,p.lie==="T"?0:j,e.c.p[e.h],undefined,0,e.d)};
/* store where shot j finished, then move on. An edit keeps the later shots unless the ball moved on or off the green */
function e5Put(q){const e=S.se,x=e5H(),s=e.s,j=s.j,p=x.P[j],old=x.P[j+1];if(e5Tour()&&p.lie!=='G'){p.club=e5Club(x,j);delete p.ca}
 if(s.ins)x.P.splice(j+1,0,{...q,...s.mv});else if(old)x.P[j+1]={...old,side:undefined,an:undefined,z:undefined,...(q.d===undefined&&(old.lie==='G'||old.lie==='T')?{d:null}:{}),...q,pen:old.pen||0};else x.P.push(q);
 e.hd=null;e.buf='';e.s=e5Next()}
/* a missing shot goes in before shot j: what belonged to shot j moves with it, and comes back if this is cancelled */
const E5MV=['club','ca','cz','intent','far','flag','pen','hz','pr','prw'];
function e5Undo(e){const s=e.s;if(s&&s.ins&&s.mv){const p=e5H().P[s.j];E5MV.forEach(k=>delete p[k]);Object.assign(p,s.mv)}}
/* a missed putt: pace first, then side. Good pace is level with the hole to about a foot past */
function e5PuttSet(b){const j=S.se.s.j,p=e5H().P[j],k=puttPace({d:b.ft,an:b.an}),sn=Math.sin(b.an*Math.PI/180);p.miss=k==='short'?'short':k==='long'?'long':Math.abs(sn)<.2?'long':sn<0?'left':'right';e5Put({lie:'G',d:b.ft,an:b.an})}
/* causes. Putts keep theirs in why as well, which the putting pages read */
const CZ=[['swing','Swing'],['decision','Decision'],['luck','Luck']],PZ=[['speed','Speed','swing','Speed'],['start','Start line','swing','Start line'],['read','Read','decision','Read'],['luck','Luck','luck','Lip-out']];
const czPutt=p=>p.cz?(PZ.find(z=>z[2]===p.cz.c&&(z[3]===p.cz.d||z[2]==='luck'))||[])[0]||null:p.why==='stroke'?'start':p.why||null;
const czW=p=>{const m=p.cz&&p.cz.c==='mental';if(p.pr===0)return [m?'':czW1(p),p.prw||'Off process'].filter(Boolean).join(' · ');return m?'Mental':czW1(p)};
const czW1=p=>p.lie==='G'?((PZ.find(z=>z[0]===czPutt(p))||[])[1]||''):p.cz&&p.cz.c!=='plan'?CAUSE[p.cz.c][0]:'';
/* is this shot worth a cause? Off the green or fairway, a penalty, or left further away than a tenth of where it came from */
function e5Bad(x,j,b,k){const p=x.P[j];if(p.pen)return true;if(!b)return false;if(k==='putt')return !lagOk(p.d,b.ft);if(!b.lie)return false;if(k==='hole')return b.lie!=='F'||p.far;return b.lie!=='G'||b.ft>Math.max(10,p.d*.3)}

/* ---------- words ---------- */
const e5Lie={G:'Green',F:'Fairway',R:'Rough',S:'Bunker',X:'Trees'},E5S={L:'Left',R:'Right',SH:'Short',LG:'Long'};
const e5Where=q=>q.lie==='T'?'Back on the tee':q.lie==='G'?'Green':q.lie==='F'&&!q.side?'Fairway':q.side==='L'||q.side==='R'?`${E5S[q.side]} ${e5Lie[q.lie].toLowerCase()}`:q.side?`${E5S[q.side]}, ${e5Lie[q.lie].toLowerCase()}`:q.z==='C'?`Centre ${e5Lie[q.lie].toLowerCase()}`:e5Lie[q.lie];
const HZ_W={L:'Left hazard',C:'Centre hazard',R:'Right hazard'};
/* feet up to 60, yards past that */
const ftW=n=>n>60?`${Math.round(n/3)} yd`:`${n} ft`;
const e5Nm=j=>j===0?'Tee shot':sxOrd(j+1)+' shot';
const e5PinW=p=>p?`${{F:'Front',M:'Middle',B:'Back'}[p.d]}${p.s==='C'?'':p.s==='L'?' left':' right'}`:'';
const e5Dir=an=>['past','past, right','right','short, right','short','short, left','left','past, left'][Math.round(((an%360)+360)%360/45)%8];
/* the same eight directions, to read straight after a distance: "16 ft short and left" */
const e5DirW=(an,at)=>{const w=e5Dir(an).replace('past',at==='pin'?'long':'past');return w.includes(', ')?w.replace(', ',' and '):w==='past'?`past the ${at}`:`${w} of the ${at}`};
const e5Miss=(p,n)=>`${n.d} ft ${n.an!=null?e5Dir(n.an):p.miss==='short'?'short':p.miss==='left'||p.miss==='right'?'past, '+p.miss:'past'}`;
/* break and slope */
const BR_W={L:'Right to left',S:'Straight',R:'Left to right'},SL_W={U:'Uphill',F:'Flat',D:'Downhill'};
const brW=p=>p.br?`${BR_W[p.br]}, ${SL_W[p.sl].toLowerCase()}`:'Break';
/* the side a breaking putt missed on: low is the side it was falling towards */
const brSide=(br,n)=>{if(!br||br==='S'||!n||n.an==null)return null;const sn=Math.sin(n.an*Math.PI/180);return Math.abs(sn)<.2?null:(br==='L')===(sn<0)?'low':'high'};
/* the putt before this one tells you most of it: still short, the same again; past the hole, both turn round */
function brHint(x,j){const a=x.P[j-1],n=x.P[j];if(!a||a.lie!=='G'||!a.br||n.an==null)return null;const c=Math.cos(n.an*Math.PI/180);if(Math.abs(c)<.7)return null;return c<0?a.br+a.sl:({L:'R',S:'S',R:'L'})[a.br]+({U:'D',F:'F',D:'U'})[a.sl]}
const e5PtW=j=>{const i=j-e5H().P.findIndex(q=>q.lie==='G');return i===0?'First putt':sxOrd(i+1)+' putt'};

/* ---------- the hole so far: only what's been logged ---------- */
function e5Story(x,s){const P=x.P,T=e5Tour(),sel=s.ed?s.j:-1,L=[];
 P.forEach((p,j)=>{const q=P[j+1],g=p.lie==='G';if(!q&&!x.in)return;
  const t=!q?'In the hole':g?e5Miss(p,q).replace(/^\d+ ft /,'').replace(/^./,c=>c.toUpperCase()):p.hz?HZ_W[p.hz]:e5Where(q),w=g?`${e5PtW(j)}, ${ftW(p.d)}${brSide(p.br,q)?`, ${brSide(p.br,q)} side`:''}`:T&&p.club?esc(p.club):e5Nm(j);
  L.push(`<div class="e5-r ${sel===j?'on':''}"><button class="m" data-act="e5Ed" data-j="${j}" aria-label="Change the ${g?e5PtW(j).toLowerCase():e5Nm(j).toLowerCase()}"><em>${j+1}</em><span><b>${t}</b><small>${w}${p.intent==='lay'?', laid up':''}${czW(p)?` · ${czW(p)}`:''}${p.pen?`<i>+${p.pen} penalty</i>`:''}</small></span><u>${q&&q.d?(q.lie==='G'?ftW(q.d):q.d+' yd'):''}</u></button></div>`)});
 return L.join('')}
/* this hole's score, once it's in: the one thing the shots below have to add up to */
/* a score's colour, always next to its name: greens under par, plain for par, warmer the further over */
const e5Vc=d=>d<=-2?'v-eg':d===-1?'v-bd':d===1?'v-bg':d===2?'v-db':d>2?'v-tr':'v-pr';
const e5ScW=(sc,par)=>sc===1?'Hole in one':SCN(sc-par);
const e5Line=(e,x,s)=>x.sc==null||x.pt==null||s.k==='card'||s.k==='done'?'':`<button class="e5-sc" data-act="e5Go" data-k="card" aria-label="Score ${x.sc}, ${rpPl(x.pt,'putt')}. Change"><b class="${e5Vc(x.sc-e.c.p[e.h])}">${x.sc}</b><span>${e5ScW(x.sc,e.c.p[e.h])}, ${rpPl(x.pt,'putt')}</span><u>Change</u></button>`;

/* ---------- pictures: both in one coordinate system, ball moved live ---------- */
/* around the pin: distance and direction only. No edge of the green is drawn, because it would be wrong on most greens. Rings widen
   with distance, so short ones get the room, and the picture's reach follows how far the shot was */
const GR=95,g5M=(D,k,last)=>k==='putt'?(D<=12?6:D<=30?10:16):D<=40?Math.max(36,Math.min(60,Math.round(D*2.4))):last?60:90;
const g5Z=(M,k)=>k==='putt'?(M<16?24:40):M<60?90:150;
/* how much of the green is shown: the close view, unless it was zoomed out or the ball is further than that */
const g5Out=(b,s,D)=>s.zm!=null?s.zm:!!(b&&b.ft>g5M(D,s.k,s.last)),g5V=(b,s,D)=>{const M=g5M(D,s.k,s.last);return g5Out(b,s,D)?g5Z(M,s.k):M};
const g5R=(ft,M)=>Math.sqrt(ft/M)*GR;
const g5Side=an=>{const a=an*Math.PI/180;return Math.abs(Math.sin(a))>Math.abs(Math.cos(a))?(Math.sin(a)<0?'L':'R'):Math.cos(a)>0?'LG':'SH'};
/* the distance rides well clear of the thumb: high above the ball, and off to the open side when there's no room above */
const e5Tip=(X,Y)=>{const y=Math.max(-90,Y-66),up=Y-y>=48;return [up?Math.max(-108-X,Math.min(108-X,0)):X>0?-82:82,y-Y]};
const BALL=(at,t,rest)=>`<g class="ball ${rest?'rest':''}" ${at?`transform="translate(${at[0].toFixed(1)} ${at[1].toFixed(1)})"`:'style="display:none"'}><circle r="18" fill="#1b191724" class="hl"/><circle r="10.5"/><g class="tip" transform="translate(${at?e5Tip(at[0],at[1]).join(' '):'0 -66'})"><rect x="-47" y="-20" width="94" height="40" rx="20"/><text y="7.5">${t||''}</text></g></g>`;
const g5At=(b,M)=>{const r=g5R(b.ft,M),a=b.an*Math.PI/180;const q=Math.min(r,GR);return [Math.sin(a)*q,-Math.cos(a)*q]};
const PTINT={G:['#a9dcc3','#8fd0b1','#7cc5a3'],F:['#c3e2c9','#b0d8b9','#9ecdaa'],R:['#b9d3bd','#a3c5a9','#8fb798'],S:['#eee2c6','#e6d6b2','#dcc99e'],X:['#ddd2c4','#d1c3b1','#c4b39e']};
function e5PinPic(b,M,k,br){const put=k==='putt',yd=!put&&!(b&&b.lie==='G'),rs=(put?(M>16?[3,10,20,40]:M>10?[2,6,15]:[1,3,6,10]):M>90?[30,75,150]:yd?[15,30,60,90]:M>60?[15,30,60,90]:[5,15,30,60]).filter(r=>r<=M),t=PTINT[put?'G':(b&&b.lie)||'F'],mx=rs.length-1;
 return `<svg class="e5-pic" data-pic="${k}" data-m="${M}" data-noswipe viewBox="-164 -115 328 230" role="img" aria-label="${put?'The hole':'The pin'} in the middle. Up is ${put?'past':'long'}"><rect x="-400" y="-200" width="800" height="400" fill="${t[1]}"/><g class="rgs">${rs.slice().reverse().map((r,i)=>`<circle r="${g5R(r,M).toFixed(1)}" fill="#fff" fill-opacity=".17" stroke="#fff" stroke-opacity=".55"/>`).join('')}</g>${put?`<path d="M0 125Q${br==='L'?44:br==='R'?-44:0} 62 0 8" class="ln"/>`:''}${rs.map((r,i)=>`<text class="e" x="${g5R(r,M)*.7071}" y="${g5R(r,M)*.7071+4}">${yd?r/3+(i===mx?' yd':''):r>60||(i===mx||rs[i+1]>60)?ftW(r):r}</text>`).join('')}<text class="e w" y="-99">${put?'Past':'Long'}</text><text class="e w" x="${put?26:0}" y="107">Short</text><text class="e w" x="-144" y="4">Left</text><text class="e w" x="142" y="4">Right</text>${put?'<ellipse rx="7" ry="5.5" class="cu"/>':'<ellipse cx="4" cy="1" rx="7" ry="2.6" fill="#1b191730"/><circle r="2.6" class="cu"/><line y2="-30" class="pl"/><path d="M0 -30l17 6 -17 6.5z" class="fg"/>'}${b&&b.ft?BALL(g5At(b,M),hdN(b,k)):BALL([0,52],'',1)}</svg>`}
/* where a shot short of the green finished: what it was in down the side, which side across. One tap says both, so anything can be in the middle.
   Hazard adds the penalty; it's dimmed when the score has no stroke to spare for one */
const E5G=[['F','Fairway'],['R','Rough'],['S','Bunker'],['X','Trees'],['H','Hazard']],E5C=[['L','Left'],['C','Centre'],['R','Right']];
const e5HzOk=(x,j)=>!!x.P[j].hz||e5Rem(x,j)>=2;
function e5Spots(x,j,b){const p=x.P[j],drop=p.pen&&!p.hz;return `<div class="e5-lg ${b&&b.lie?'set':''}" role="group" aria-label="Where it finished"><span></span>${E5C.map(c=>`<em>${c[1]}</em>`).join('')}${E5G.filter(g=>g[0]!=='H'||!drop).map(([l,w])=>`<b>${w}</b>${E5C.map(([c,cw])=>{const on=b&&b.lie===l&&b.z===c;return `<button data-act="e5Spot" data-n="${l}${c}" class="l-${l} ${on?'on':''} ${l==='H'&&!e5HzOk(x,j)?'no':''}" aria-pressed="${!!on}" aria-label="${cw} ${w.toLowerCase()}"></button>`}).join('')}`).join('')}</div>`}
/* the likely yards left, to open the ruler on: this hole's history, or a normal shot from there */
function e5Mid(e,x,j){const p=x.P[j],par=e.c.p[e.h],h=j===0&&par>3?sxHist(e.c,e.h,p.d):null,v=h||(p.lie==='T'?p.d-sxAvgDrive():p.d>235?p.d-180:Math.max(40,p.d-120));return Math.max(65,Math.round(v/10)*10)}
/* the ball in hand, as numbers: feet on the green, yards off it */
const hdOn=(b,k)=>k==='putt'||(k==='green'&&b.lie==='G');
const hdN=(b,k)=>!b.ft?'':hdOn(b,k)?ftW(b.ft):`${Math.max(1,Math.round(b.ft/3))} yd`;
const hdSet=(b,k)=>!!(b&&(k==='hole'?b.lie:b.ft));
/* opening a logged shot puts its ball back on the picture */
function e5Load(x,j,k){const p=x.P[j],q=x.P[j+1];if(!q)return null;if(k==='putt')return {ft:q.d,an:q.an!=null?q.an:({short:180,left:315,right:45})[p.miss]||0};if(k==='green')return {ft:q.lie==='G'?q.d:q.d*3,an:q.an!=null?q.an:({L:270,R:90,SH:180,LG:0})[q.side]!=null?({L:270,R:90,SH:180,LG:0})[q.side]:200,lie:q.lie};return x.P[j].hz?{lie:'H',z:x.P[j].hz}:q.lie==='G'||q.lie==='T'?null:{lie:q.lie,z:q.side==='L'||q.side==='R'?q.side:q.z||'C'}}

/* ---------- the panel ---------- */
/* every step has the same header, top to bottom:
     1. which shot this is, with anything about it that can change (club, break) as a button, and the way out on the right
     2. the one question, or what the ball says once it's down
     3. how to answer it, in one line, right above the control */
const e5Eb=(eye,r)=>eye||r?`<div class="e5-eb"><span>${eye||''}</span>${r||''}</div>`:'',e5Hp=h=>h?`<p class="e5-hp">${h}</p>`:'';
const e5Hd=(t,eye,r,help)=>`${e5Eb(eye,r)}<div class="e5-tt"><b class="q">${t}</b></div>${e5Hp(help)}`;
const e5Out=(t,act,n)=>`<button data-act="${act||'e5Cancel'}"${n!=null?` data-n="${n}"`:''}>${t||'Back'}</button>`;
const e5LieRow=b=>`<div class="e5-l" role="radiogroup" aria-label="Lie">${['F','R','S','X'].map(l=>`<button role="radio" data-act="e5Lie" data-n="${l}" class="${b&&b.lie===l?'on':''}" aria-checked="${!!(b&&b.lie===l)}"><i style="background:${LIEC[l]}"></i>${e5Lie[l]}</button>`).join('')}</div>`;
/* at the green: drag the ball, then its lie if it missed. Tapping the lie (op) opens the choice again */
const e5Rdy=(b,s)=>hdSet(b,s.k)&&(s.k==='putt'||!!b.lie)&&!s.op;
/* the question while placing; the result once placed. Tap the distance to type it, the lie to change it */
function e5Tt(e,x,s){const k=s.k,b=e.hd,p=x.P[s.j];
 if(!e5Rdy(b,s))return `<b class="q">${hdSet(b,k)?'What was it in?':k==='putt'?'Where did it stop?':s.last?'On the green. How close?':s.ins?'Where did that one finish?':p.pen?'Where did you drop it?':'Where did it finish?'}</b>`;
 const at=k==='putt'?'hole':'pin',sd=k==='putt'&&brSide(p.br,b),w=e5DirW(b.an,at)+(sd?`, ${sd} side`:''),lw=k==='putt'||s.last?'':e5Lie[b.lie];
 return `<div class="e5-ds"><button class="v" data-act="e5Type" aria-label="${hdN(b,k)} ${w}. Type the distance instead"><b>${hdN(b,k)}</b> ${w}${ic('edit',14,2.3)}</button>${lw?`<button class="lie" data-act="e5Op" aria-label="Lie: ${lw}. Change"><i style="background:${LIEC[b.lie]}"></i>${lw}${ic('chev',11,3)}</button>`:''}</div>`}
const e5Fold=(c,on,h)=>`<div class="e5-fd ${c} ${on?'o':''}"><div>${h}</div></div>`;
/* how to answer, right above the picture. Once it's answered it goes */
function e5How(e,x,s){const k=s.k,b=e.hd;if(hdSet(b,k))return e5Rdy(b,s)?'':`${hdN(b,k)} ${e5DirW(b.an,'pin')}`;return k==='putt'?'Drag the ball to where it stopped':'Drag the ball to where it finished'}
/* always there: zoomed in on a ball further out than that, the ball sits on the outer ring and the headline keeps the true distance */
const e5Zm=(e,x,s)=>`<button class="zm" data-act="e5Zoom">${g5Out(e.hd,s,x.P[s.j].d)?'Zoom in':'Zoom out'}</button>`;
function e5Land(e,x,s,eye,right,pic){const b=e.hd,on=e5Rdy(b,s),k=s.k;return `${e5Eb(eye,right)}<div class="e5-tt">${e5Tt(e,x,s)}</div>${k==='putt'||s.last?'':e5Fold('l',hdSet(b,k)&&!on,e5LieRow(b))}<p class="e5-hp">${e5How(e,x,s)}</p><div class="e5-pw">${pic}${e5Zm(e,x,s)}</div>${on?e5SlW(e,x,s):'<div class="e5-sl"></div>'}${e5Fold('g',on,e5Go(b,k))}`}
/* why it missed, under the picture: only there when it did */
function e5Slot(e,x,s){const k=s.k,b=e.hd,p=x.P[s.j];if(!e5Tour())return '';if(k==='putt'&&!hdSet(b,k)||!e5Bad(x,s.j,b,k))return '';
 if(k==='putt'){const auto=puttPace({d:b.ft,an:b.an})!=='ok',c=czPutt(p)||(auto?'speed':null);return `<div class="e5-cz p">${PZ.map(z=>`<button data-act="e5Cz" data-n="${z[0]}" class="${c===z[0]?'on':''}" aria-pressed="${c===z[0]}">${z[1]}</button>`).join('')}</div>`}
 return `<div class="e5-cz"><span>Why?</span>${CZ.map(z=>`<button data-act="e5Cz" data-n="${z[0]}" class="${p.cz&&p.cz.c===z[0]?'on':''}" aria-pressed="${!!(p.cz&&p.cz.c===z[0])}">${z[1]}</button>`).join('')}</div>`}
const e5SlW=(e,x,s)=>{const h=e5Slot(e,x,s);return `<div class="e5-sl ${h?'o':''}">${h}</div>`};
function e5GoIn(b,k){const ok=hdSet(b,k)&&(k==='putt'||b.lie);return `${e5TapIn()?`<button class="go" data-act="e5Ok" ${ok?'':'disabled'}>Next</button>`:e5Proc(e5H().P[S.se.s.j],ok)}`}
/* nothing left to ask after where it finished: a tap-in, or any shot outside Advanced */
const e5TapIn=()=>{const p=e5H().P[S.se.s.j];return !e5Tour()||p.lie==='G'&&p.d<=TAP_FT};
/* the process check: two equal buttons, so neither is the easy answer. The first one of a round says what it means */
const PR_HELP='Clear target, committed, unhurried. Forget the result',e5PrFirst=()=>!S.se.holes.some(h=>h.P.some(q=>q.pr!=null));
function e5Proc(p,ok,solo){return `<div class="e5-pq ${solo?'solo':''}">${solo?'':`${e5PrFirst()?`<small>${PR_HELP}</small>`:''}<b>Stuck to your process?</b>`}<button class="n ${p.pr===0?'on':''}" data-act="e5Pr" data-n="0" ${ok?'':'disabled'}>${ic('x',17,2.8)}No</button><button class="y ${p.pr===1?'on':''}" data-act="e5Pr" data-n="1" ${ok?'':'disabled'}>${ic('check',18,2.8)}Yes</button></div>`}
const e5Go=(b,k)=>`<div class="e5-go ${e5TapIn()?'':'p'}">${e5GoIn(b,k)}</div>`;
/* yards on a ruler, 5 at a time: rounding is at most 2.5 yd out, under 0.01 strokes on most par 3s and 0.025 at 240 to 260 yd. Opens on the card's own number */
const RU=18,ruMx=par=>[Math.min(50,YOK[par][0]),Math.max(YOK[par][1],par===3?300:0)],e5LenV=(e,x,par)=>e.ln&&e.ln.h===e.h?e.ln.v:x.P[0].d||PAR_Y[par-3];
/* the same ruler for how far the pin was: never further than the shot before was from */
const e5DMx=(x,j)=>[5,Math.max(50,Math.ceil((x.P[j-1].d||0)/5)*5)];
function e5DV(e,x,j){if(e.dv&&e.dv.h===e.h&&e.dv.j===j)return e.dv.v;const p=x.P[j];if(p.d>0)return p.d;const [lo,hi]=e5DMx(x,j),n=x.P[j+1],a=x.P[j-1];return Math.max(lo,Math.min(hi,n&&n.lie!=='G'&&n.d>0?Math.round((a.d+n.d)/10)*5:e5Mid(e,x,j-1)))}
const e5DSet=(e,x,j,v)=>{e.dv={h:e.h,j,v}};
function e5Ruler(v,[lo,hi]){const n=(hi-lo)/5;return `<div class="e5-rv"><b class="disp">${v}</b> yd</div><div class="e5-ru" data-noswipe data-lo="${lo}" data-hi="${hi}" role="slider" tabindex="0" aria-label="Yards" aria-valuemin="${lo}" aria-valuemax="${hi}" aria-valuenow="${v}"><svg width="${n*RU+40}" height="64" style="transform:translateX(${-(v-lo)/5*RU-20}px)">${Array.from({length:n+1},(_,i)=>{const q=lo+i*5,big=q%10===0;return `<line x1="${20+i*RU}" x2="${20+i*RU}" y1="0" y2="${big?22:12}"/>${big?`<text x="${20+i*RU}" y="44">${q}</text>`:''}`}).join('')}</svg><i></i></div>`}
/* the club, right under the yards: five that fit the number, following it as it slides, the likeliest tinted. Tapping one is what moves on,
   so a club never goes in without being chosen */
const e5Sh=c=>c.replace('-wood','W').replace('-iron','i');
const e5Pred=(x,j,v)=>{const p=x.P[j],e=S.se;return clubPredict(v,p.lie,p.lie==='T'?0:j,e.c.p[e.h],undefined,0,e.d)};
function e5Near(x,j,v){const p=x.P[j],g=e5Pred(x,j,v),c=p.club||g,i=Math.max(0,Math.min(CLUBS.length-5,CLUBS.indexOf(c)-2));return CLUBS.slice(i,i+5).map(n=>`<button data-act="${j?'e5Dist':'e5LenOk'}" data-n="${n}" class="${n===p.club?'on':!p.club&&n===g?'gs':''}" aria-label="${n}${!p.club&&n===g?', likely':''}">${e5Sh(n)}</button>`).join('')+'<button class="all" data-act="e5Go" data-k="club">All</button>'}
const e5ClbQ=(x,j,v)=>`<div class="e5-cq"><b>Which club?</b><div class="e5-cr" data-j="${j}">${e5Near(x,j,v)}</div></div>`;
/* the green, for the pin: nine places, a small flag on each */
function e5PinGrid(pn){return `<div class="e5-gn"><svg viewBox="0 0 328 224" aria-hidden="true"><path d="M92 14C150 -4 236 4 276 44C312 82 312 146 272 184C228 220 118 224 70 198C22 170 12 104 36 60C48 38 66 22 92 14Z" fill="#8fd0b1"/><path d="M98 28C152 12 228 18 264 54C294 86 294 138 260 170C220 202 122 206 78 184C38 160 30 106 50 68C60 48 76 34 98 28Z" fill="#9dd7bb"/></svg><em class="b">Back</em><em class="f">Front</em><div>${['B','M','F'].map(d=>['L','C','R'].map(q=>{const on=pn&&pn.d===d&&pn.s===q;return `<button data-act="e5Pin" data-n="${d}${q}" class="${on?'on':''}" aria-label="${e5PinW({d,s:q})}"><svg viewBox="0 0 24 30"><ellipse cx="9" cy="27" rx="6" ry="2" class="sh"/><line x1="8" x2="8" y1="3" y2="27"/><path d="M8 3l12 4.5L8 12z"/></svg></button>`}).join('')).join('')}</div></div>`}
/* break across, slope down: each square draws the line the ball took */
const BR_P={L:'M22 46C36 36 37 21 22 9',S:'M22 46V9',R:'M22 46C8 36 7 21 22 9'};
function e5BrGrid(p,hint){const cur=p.br?p.br+p.sl:null;return `<div class="e5-bk"><span></span>${['R','S','L'].map(b=>`<em>${BR_W[b]}</em>`).join('')}${['U','F','D'].map(l=>`<b><svg viewBox="0 0 34 14" aria-hidden="true"><path d="${l==='U'?'M1 13L33 2V13Z':l==='D'?'M1 2L33 13H1Z':'M1 9H33V13H1Z'}"/></svg>${SL_W[l]}</b>${['R','S','L'].map(b=>`<button data-act="e5Brk" data-n="${b}${l}" class="${cur===b+l?'on':''} ${hint===b+l?'hint':''}" aria-label="${BR_W[b]}, ${SL_W[l].toLowerCase()}${hint===b+l?', likely':''}"><svg viewBox="0 0 44 54" aria-hidden="true"><path d="${BR_P[b]}"/><ellipse cx="22" cy="7" rx="5" ry="3.6"/><circle cx="22" cy="47" r="4"/></svg></button>`).join('')}`).join('')}</div>`}
const e5Pad=(u,val)=>`<div class="e5-ty"><b>${val||'–'}</b> ${u}</div><div class="e5-pad">${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-act="e5Key" data-n="${n}">${n}</button>`).join('')}<button data-act="e5Key" data-n="del" aria-label="Delete">⌫</button><button data-act="e5Key" data-n="0">0</button><button class="go" data-act="e5Key" data-n="ok">Done</button></div>`;
function e5Panel(e,x,s){const par=e.c.p[e.h],k=e.h,j=s.j,p=j!=null?x.P[j]:null,cl=e5Tour()&&p&&p.lie!=='G',from=p&&(j===0?`Tee shot${par===3?` · ${p.d} yd`:''}`:p.d?`${e5Nm(j)} · ${p.d} yd`:e5Nm(j));
 const lk=(k,t,l)=>`<button class="chp ${k==='club'&&!p.club?'gs':''}" data-act="e5Go" data-k="${k}" aria-label="${l}. Change">${t}${ic('chev',11,3)}</button>`,clb=()=>cl?lk('club',esc(e5Club(x,j)),'Club: '+esc(e5Club(x,j))):'',ptt=()=>`${e5PtW(j)} · ${ftW(p.d)}`,ln=(t,k,l)=>`<button class="dy" data-act="e5Go" data-k="${k}" aria-label="${l}. Change"><u>${t}</u>${ic('chev',10,3)}</button>`,eye=()=>p.lie==='G'?(p.d>TAP_FT&&e5Tour()?ln(`${ptt()}${p.br?`, ${brW(p).toLowerCase()}`:''}`,'brk',`Break: ${brW(p)}`):ptt()):`${cl&&p.club?ln(`${from} · ${esc(p.club)}`,j&&p.d?'dist':'club',`${from}, ${esc(p.club)}`):(j&&p.d?ln(from,'dist',from):from)+clb()}${p.pen&&!p.hz?'<i class="e5-pen">+1 penalty</i>':''}`;
 const more=`<button data-act="e5Go" data-k="menu">${s.last||s.k==='hole'?'Other':'Penalty, other'}</button>`,keep=e5Out(s.ins?'Cancel':'Leave as is');
 if(s.k==='len'){const y=(e.c.cy||e.c.y)[k]||x.P[0].d,v=e5LenV(e,x,par);return e5Hd('How long did it play?',`Tee shot${y?`, ${y} yd on the card`:''}`)+e5Ruler(v,ruMx(par))+(e5Tour()&&par===3?e5ClbQ(x,0,v):`<button class="e5-nx" data-act="e5LenOk">Next</button>`)}
 if(s.k==='dist'){const hz=x.P[j-1].hz,v=e5DV(e,x,j);return e5Hd('How far was the pin?',`${e5Nm(j)}, from ${hz?'your drop':'the '+e5Where(p).toLowerCase()}`,s.from?e5Out():'')+(hz?`<div class="e5-dl"><span>Lie</span>${['F','R','S','X'].map(l=>`<button data-act="e5Lie" data-n="${l}" class="${p.lie===l?'on':''}" aria-pressed="${p.lie===l}">${e5Lie[l]}</button>`).join('')}</div>`:'')+e5Ruler(v,e5DMx(x,j))+(cl?e5ClbQ(x,j,v):`<button class="e5-nx" data-act="e5Dist">Next</button>`)}
 if(s.k==='pin')return e5Hd('Where was the pin?',from,s.from?e5Out():e5Out('Don’t know','e5Pin',''),'Tap the nearest flag')+e5PinGrid(x.pin);
 if(s.k==='brk'){const h=s.from||p.br?null:brHint(x,j);return e5Hd('How did it break?',ptt(),e5Out('Don’t know','e5Brk',''),h?'Tap the line it took. The likely one is outlined':'Tap the line it took')+e5BrGrid(p,h)}
 if(s.k==='club'){const cur=e5Club(x,j);return e5Hd(s.from==='holed'?'Which club went in?':'Which club?',from,s.from==='holed'?'':e5Out())+`<div class="e5-k">${CLUBS.map(c=>`<button data-act="e5Clb" data-n="${c}" class="${c===cur?'on':''}">${e5Sh(c)}</button>`).join('')}</div>`}
 if(s.k==='type'){const u=s.from==='dist'||(s.from==='green'&&!s.last)?'yd':'ft';return e5Hd(s.from==='putt'?'How far did it leave you?':s.from==='dist'?'How far was the pin?':'How far to the pin?',p.lie==='G'?ptt():from,e5Out())+e5Pad(u,e.buf)}
 if(s.k==='hole'){const on=hdSet(e.hd,'hole');return e5Hd(s.ins?'Where did that one finish?':p.pen&&!p.hz?'Where did you drop it?':'Where did it finish?',eye(),s.ed||s.ins?keep:more,on?'':'Tap what it was in, on the side it finished')+e5Spots(x,j,e.hd)+(on?e5SlW(e,x,s):'<div class="e5-sl"></div>')+e5Fold('g',on,e5Go(e.hd,'hole'))}
 if(s.k==='green')return e5Land(e,x,s,eye(),s.ed||s.ins?keep:more,e5PinPic(e.hd,g5V(e.hd,s,p.d),'green'));
 if(s.k==='proc'){const g=p.lie==='G',ob=!!s.ob;return e5Hd('Stuck to your process?',`${g?ptt():from}${ob?', lost or out of bounds':', holed'}${g&&p.d>TAP_FT?lk('brk',brW(p),'Break: '+brW(p)):ob?'':clb()}`,s.ed?keep:'',e5PrFirst()?PR_HELP:'')+(ob?e5SlW(e,x,{k:'hole',j}):'')+`<div class="e5-go p">${e5Proc(p,true,true)}</div>`}
 if(s.k==='slip')return e5Hd('What slipped?',p.lie==='G'?ptt():from,e5Out('Skip','e5Slip',''))+`<div class="e5-c4">${MENTAL_D.map(z=>`<button data-act="e5Slip" data-n="${z}" class="${p.prw===z?'on':''}">${z}</button>`).join('')}</div>`;
 if(s.k==='menu'){const g=e5Green(x,j,par),o=[];
  if(p.pen)o.push(['nopen','Remove the penalty','']);else if(e5Rem(x,j)>=2)o.push(['drop','Penalty, then a drop',g?'Water or an unplayable lie':'An unplayable lie'],['same','Lost or out of bounds','Played again from the same spot']);else o.push(['card','It was a penalty',`A ${x.sc} has no stroke to spare. Change the score`]);
  if(g&&!s.last&&(p.d>60||p.lie==='X'))o.push(['lay',p.lie==='X'?'I chipped out':'I laid up','I wasn’t going for the green']);
  if(!g&&j>0)o.push(['aim','I went for the green','Place it around the pin']);
  if(g&&!s.last&&p.d>60)o.push(['far','Still a long way short','More than 50 yd to go']);
  if(g&&e5Tour())o.push(['pin','Change the pin',x.pin?e5PinW(x.pin):'Not set']);
  return e5Hd('What happened?',from,e5Out())+`<div class="e5-mn">${o.map(([a,t,d])=>`<button data-act="e5Menu" data-n="${a}"><b>${t}</b>${d?`<span>${d}</span>`:''}</button>`).join('')}</div>`}
 if(s.k==='putt')return e5Land(e,x,s,eye(),s.ed?keep:'',e5PinPic(e.hd,g5V(e.hd,s,p.d),'putt',p.br));
 if(s.k==='card'){const M=par-2,mo=e.more||(x.sc!=null&&(x.sc<par-1||x.sc>par+3)),L=mo?[...Array(M)].map((_,i)=>i+1).concat([4,5,6,7,8,9].map(d=>par+d)).slice(0,par===5?8:par===4?8:7):[-1,0,1,2,3].map(d=>par+d),nm=n=>{const d=n-par;return n===1?'Ace':d>3?'+'+d:SCN(d)};
  return e5Hd('What did you make?')+`<div class="e5-sg ${mo?'mo':''}">${L.map(n=>`<button data-act="e5Sc" data-n="${n}" class="${e5Vc(n-par)} ${x.sc===n?'on':''}" aria-pressed="${x.sc===n}"><b class="disp">${n}</b><small>${nm(n)}</small></button>`).join('')}<button class="o" data-act="e5More">${mo?'Back':'Other'}</button></div><div class="e5-pl">Putts</div><div class="e5-pg">${[0,1,2,3,4,5].map(n=>`<button data-act="e5Pt" data-n="${n}" class="${x.pt===n?'on':''}" aria-pressed="${x.pt===n}" ${x.sc!=null&&n>x.sc-1?'disabled':''} aria-label="${rpPl(n,'putt')}">${n}</button>`).join('')}</div>${s.ed?`<button class="e5-nx" data-act="e5ScOk" ${x.sc==null||x.pt==null?'disabled':''}>Done</button>`:''}`}
 if(s.k==='fix'){const n=s.n,g=e5G0(x),m=g>=0?g:x.P.length-(n>0?0:1),w=Math.abs(n);
  return e5Hd(n>0?`Where did the other ${w>1?w+' strokes':'stroke'} go?`:`Which ${w>1?w+' strokes come':'stroke comes'} out?`,'','',`${x.sc} with ${rpPl(x.pt,'putt')} is ${w} ${n>0?'more':'fewer'} than you logged`)+`<div class="e5-fx">${x.P.map((q,i)=>i<m||(n<0&&q.pen&&q.lie!=='G')?`<div><span><b>${e5Nm(i)}</b><small>${x.P[i+1]?`${q.hz?HZ_W[q.hz]:e5Where(x.P[i+1])}${x.P[i+1].d?`, ${x.P[i+1].d} ${x.P[i+1].lie==='G'?'ft':'yd'}`:''}`:'In the hole'}</small></span>${n>0?`<button data-act="e5FixP" data-j="${i}">Penalty</button><button data-act="e5InsAt" data-j="${i}">Shot before</button>`:`${q.pen?`<button data-act="e5FixP" data-j="${i}" data-n="-1">Penalty</button>`:''}${i<m&&m>1?`<button data-act="e5Del" data-j="${i}">This shot</button>`:''}`}</div>`:'').join('')}</div><button class="e5-m" data-act="e5Go" data-k="card">Change the score instead</button>`}
 /* the ball is in: the score to check */
 const sc=sxScore5(x),pt=sxPutts5(x),pn=x.P.reduce((t,q)=>t+(q.pen||0),0),lst=k>=e.c.p.length-1,all=e.holes.every(sxHoled);
 return `<div class="e5-dn"><b class="disp ${e5Vc(sc-par)}">${sc}</b><span><b>${sc===1?'Hole in one':SCN(sc-par)}</b><small>${rpPl(pt,'putt')}${pn?` · ${rpPl(pn,'penalty').replace('penaltys','penalties')}`:''}</small></span></div><button class="e5-nx" data-act="e5NextH">${e.edit?(lst?'Save changes':`Hole ${k+2}`):all||lst?'See your round':`Hole ${k+2}`}</button><button class="e5-m" data-act="e5Go" data-k="card">Not right? Change the score</button>`}

/* ---------- the screen ---------- */
def('g.se',{code:'NG24',name:'Shot by shot',cls:'sxl',note:'L1, no tab bar. The hole, its par and yards, and the arrows sit in the header; tapping the hole opens the card, to jump to a hole, finish early or discard. The cross leaves and keeps the round. Replay the hole in order, one question at a time, until the score is accounted for; then the next hole opens by itself. Score and putts come first on every hole, so the app knows how many shots to ask for, which one found the green and when a penalty fits. Short of the green, one tap on a grid says what the ball was in and which side; a hazard adds the penalty. The next shot opens with how far the pin was. At the green the ball is dragged around the pin, and the lie is asked if it missed. Every shot but a tap-in answers whether the process was kept, with the button that moves on. A miss offers a cause that never blocks. Above the panel, only shots already logged; tap one to change it.',
 render(a){const e=S.se;if(!e)return SB()+H1('Shot by shot')+`<div class="empty" style="margin-top:120px">No round in progress</div>`;const c=e.c,k=e.h,x=e5H();if(!e.s)e.s=e5Next();const s=e.s,y0=e.hd;if(s.k==='green'&&(s.last?!y0||y0.lie!=='G':y0&&y0.lie==='G'))e.hd={...(y0||{}),lie:s.last?'G':null};const y=x.P[0].d,key=[k,s.k,s.j,s.ed].join(),en=e.lastKey!==key;e.lastKey=key;
  return `<div class="sx-wrap e5 k-${s.k}">${SB()}<div class="h1 e5-hd"><button class="cbtn" data-back aria-label="Leave. Your round is kept">${ic('x',22,2.4)}</button><div class="t"><button class="disp" data-go="g.seCard" aria-label="Hole ${k+1}. Open your card">Hole ${k+1}${ic('chev',15,3)}</button><span>Par ${c.p[k]}${y?` · <button data-go="g.teeOne" aria-label="Hole played ${y} yards. Change">${y} yd${ic('edit',12,2.4)}</button>`:''}</span></div><div class="ar"><button data-act="e5Hole" data-n="${k-1}" ${k===0?'disabled':''} aria-label="Previous hole">${ic('back',22,2.5)}</button><button class="r" data-act="e5Hole" data-n="${k+1}" ${k===c.p.length-1?'disabled':''} aria-label="Next hole">${ic('back',22,2.5)}</button></div></div>
  <div class="e5-st ${s.k==='done'||s.k==='fix'||s.k==='card'?'':'q'}">${e5Line(e,x,s)}${e5Story(x,s)}</div><div class="sx-tray e5-tray ${en?'enter':''}">${e5Panel(e,x,s)}</div></div>`},
 mount(a,L){const st=L.el.querySelector('.e5-st'),e=S.se;if(!st||!e)return;const on=st.querySelector('.on:not(.f)');if(on&&e.s.ed)on.scrollIntoView({block:'nearest'});else st.scrollTop=st.scrollHeight;
  const ru=L.el.querySelector('.e5-ru');if(ru&&!ru._b){ru._b=1;e5RuMount(ru,e)}
  const g=L.el.querySelector('.e5-pic');if(!g||g._b)return;g._b=1;const k=g.dataset.pic,M=+g.dataset.m,ball=g.querySelector('.ball'),tip=ball.querySelector('.tip'),T=L.el.querySelector('.e5-tray');
  const F=q=>T.querySelector('.e5-fd.'+q),tt=()=>{T.querySelector('.e5-tt').innerHTML=e5Tt(e,e5H(),e.s);T.querySelector('.e5-hp').innerHTML=e5How(e,e5H(),e.s)};
  const lies=()=>T.querySelectorAll('.e5-l button').forEach(z=>{const o=z.dataset.n===e.hd.lie;z.classList.toggle('on',o);z.setAttribute('aria-checked',o)});
  /* while it moves, only what is already on screen changes. Folds open and close when it's let go, so nothing shifts under the finger */
  const paint=()=>{lies();if(ball.classList.contains('rest')){ball.classList.remove('rest')}if(F('g').classList.contains('o'))tt()};
  const end=()=>{if(!hdSet(e.hd,k))return;e.s.op=0;const on=e5Rdy(e.hd,e.s),w=T.querySelector('.e5-sl'),h=on?e5Slot(e,e5H(),e.s):'';tt();if(h)w.innerHTML=h;w.classList.toggle('o',!!h);T.querySelector('.e5-go').innerHTML=e5GoIn(e.hd,k);F('g').classList.toggle('o',on);if(F('l')){F('l').classList.toggle('o',!on);F('l').classList.toggle('need',!on)};const st=e.s;setTimeout(()=>{if(S.se===e&&e.s===st&&T.isConnected&&!g.classList.contains('drag')){const f=F(e5Rdy(e.hd,st)?'g':'l');if(f&&f.getBoundingClientRect().height<8){const n=Object.values(APPS).find(q=>q.stack.some(l=>l.el.contains(T)));if(n)seRedraw(n)}}},420)};
  const pt=ev=>{const q=g.getBoundingClientRect(),sc=Math.min(q.width/328,q.height/230);return [(ev.clientX-q.left-q.width/2)/sc,(ev.clientY-q.top-q.height/2)/sc,q.width/2/sc-12]};
  const mv=(X,Y,lim)=>{const old=e.hd||{},hy=Math.hypot(X,Y);if(hy>GR){X*=GR/hy;Y*=GR/hy}
   {const raw=(Math.hypot(X,Y)/GR)**2*M,ft=Math.min(M,Math.max(1,raw<20?Math.round(raw):raw<60?Math.round(raw/2)*2:Math.round(raw/3)*3));e.hd={...old,ft,an:Math.round((Math.atan2(X,-Y)*180/Math.PI+360)%360/5)*5%360}}
   ball.style.display='';ball.setAttribute('transform',`translate(${X.toFixed(1)} ${Y.toFixed(1)})`);tip.setAttribute('transform',`translate(${e5Tip(X,Y).map(n=>n.toFixed(1)).join(' ')})`);tip.querySelector('text').textContent=hdN(e.hd,k);paint()};
  e5Drag(g,()=>{const m=/translate\(([-\d.]+) ([-\d.]+)\)/.exec(ball.getAttribute('transform')||'');return m&&!ball.classList.contains('rest')?[+m[1],+m[2]]:null},pt,mv,end)}});
/* drag the ruler, or tap a number on it */
function e5RuMount(r,e){const lo=+r.dataset.lo,hi=+r.dataset.hi,dj=e.s.k==='dist'?e.s.j:null,g=r.querySelector('svg'),out=r.parentElement.querySelector('.e5-rv b'),cr=r.parentElement.querySelector('.e5-cr');let x0=null,v0=0,mv=false,v=+out.textContent,tr=[];
 const at=(q,sm)=>{g.style.transition=sm?'transform .38s var(--ios)':'none';g.style.transform=`translateX(${-(q-lo)/5*RU-20}px)`},set=n=>{n=Math.max(lo,Math.min(hi,Math.round(n/5)*5));v=n;if(dj!=null)e5DSet(e,e5H(),dj,v);else e.ln={h:e.h,v};out.textContent=v;r.setAttribute('aria-valuenow',v);if(cr)cr.innerHTML=e5Near(e5H(),+cr.dataset.j,v)};
 ['mousedown','selectstart','dragstart'].forEach(t=>r.addEventListener(t,ev=>ev.preventDefault()));['touchstart','touchmove'].forEach(t=>r.addEventListener(t,ev=>ev.stopPropagation(),{passive:true}));
 r.addEventListener('pointerdown',ev=>{ev.stopPropagation();x0=ev.clientX;v0=v;mv=false;tr=[];try{r.setPointerCapture(ev.pointerId)}catch(x){}});
 r.addEventListener('pointermove',ev=>{if(x0==null)return;ev.stopPropagation();const d=ev.clientX-x0;if(!mv&&Math.abs(d)<5)return;mv=true;const q=Math.max(lo,Math.min(hi,v0-d/RU*5));tr.push([ev.timeStamp,ev.clientX]);if(tr.length>6)tr.shift();at(q);set(q)});
 const up=ev=>{if(x0==null)return;if(!mv&&ev.type==='pointerup'){const b=r.getBoundingClientRect(),d=ev.clientX-b.left-b.width/2;if(Math.abs(d)>RU/2)set(v+d/RU*5)}else if(mv&&ev.type==='pointerup'&&tr.length>1){const a=tr[0],z=tr[tr.length-1],sp=ev.timeStamp-z[0]>60?0:(z[1]-a[1])/Math.max(1,z[0]-a[0]);if(Math.abs(sp)>.25)set(v-sp*170/RU*5)}x0=null;at(v,1)};r.addEventListener('pointerup',up);r.addEventListener('pointercancel',up);
 r.addEventListener('keydown',ev=>{const d={ArrowLeft:-5,ArrowDown:-5,ArrowRight:5,ArrowUp:5}[ev.key];if(d){ev.preventDefault();set(v+d);at(v,1)}})}
/* grab the ball and it moves with the finger without jumping; touch anywhere else and it goes there */
function e5Drag(g,at,pt,mv,end){let on=false,o=[0,0];['mousedown','selectstart','dragstart'].forEach(t=>g.addEventListener(t,ev=>ev.preventDefault()));g.addEventListener('pointerdown',ev=>{on=true;ev.stopPropagation();try{g.setPointerCapture(ev.pointerId)}catch(x){}const p=pt(ev),b=at();g.classList.add('drag');if(b&&Math.hypot(b[0]-p[0],b[1]-p[1])<30)o=[b[0]-p[0],b[1]-p[1]];else{o=[0,0];mv(...p)}});g.addEventListener('pointermove',ev=>{if(on){ev.stopPropagation();const p=pt(ev);mv(p[0]+o[0],p[1]+o[1],p[2])}});const fin=()=>{if(!on)return;on=false;g.classList.remove('drag');['pointerup','pointercancel','touchend','touchcancel'].forEach(t=>removeEventListener(t,fin,true));end()};
 /* the release is listened for on the whole window, so a finger that slips off the picture, or a capture the phone drops, still ends the drag */
 g.addEventListener('lostpointercapture',fin);g.addEventListener('pointerdown',()=>['pointerup','pointercancel','touchend','touchcancel'].forEach(t=>addEventListener(t,fin,true)));
 ['touchstart','touchmove'].forEach(t=>g.addEventListener(t,ev=>ev.stopPropagation(),{passive:true}))}
/* phones can swallow the click of a tap that comes right after a drag: the touch lands, the click never does. So in round entry a clean tap
   on a button counts even if its click doesn't arrive, and a click that turns up late for the same tap is ignored */
(()=>{let p=null,late=0;
 document.addEventListener('pointerdown',e=>{late=0;const b=e.isPrimary&&e.target.closest?e.target.closest('.sxl button'):null;p=b&&!b.disabled?{b,x:e.clientX,y:e.clientY,t:e.timeStamp,id:e.pointerId}:null},true);
 document.addEventListener('pointerup',e=>{const q=p;if(!q||q.id!==e.pointerId)return;if(Math.hypot(e.clientX-q.x,e.clientY-q.y)>12||e.timeStamp-q.t>700){p=null;return}q.up=setTimeout(()=>{if(p===q)p=null;if(q.b.isConnected){late=Date.now();q.b.click()}},90)},true);
 document.addEventListener('pointercancel',()=>{p=null},true);
 document.addEventListener('click',e=>{if(!e.isTrusted)return;if(late&&Date.now()-late<700){late=0;e.preventDefault();e.stopImmediatePropagation();return}if(p){clearTimeout(p.up);p=null}},true)})();
function seRedraw(a){const L=a.stack.find(l=>l.id==='g.se');if(L)a.paint(L)}
/* store the ball in hand as where this shot finished */
function e5Commit(e,x){const b=e.hd,s=e.s,p=x.P[s.j];if(!hdSet(b,s.k))return;if(!e5Bad(x,s.j,b,s.k)){delete p.cz;if(p.lie==='G')delete p.why}
  if(s.k==='putt'){e5PuttSet(b);return}if(!b.lie)return;
  if(s.k==='hole'){const old=!s.ins&&x.P[s.j+1],h=b.lie==='H',sd=b.z==='C'?null:b.z,lie=h?(p.hz&&old?old.lie:'R'):b.lie;if(h){if(!p.hz){p.pen=(p.pen||0)+1;if(old)old.d=null}p.hz=b.z}else if(p.hz){p.pen=Math.max(0,(p.pen||0)-1);delete p.hz;if(old)old.d=null}
   e5Put({lie,z:b.z,...(old?{}:{d:null}),...(sd&&lie!=='F'?{side:sd}:{})})}
  else{if(p.lie==='X'&&!p.intent)p.intent='green';e5Put(b.lie==='G'?{lie:'G',d:b.ft,pen:0,an:b.an}:{lie:b.lie,d:Math.max(1,Math.round(b.ft/3)),pen:0,an:b.an,side:g5Side(b.an)})}}
const e5Act=fn=>(a,_,L,t)=>{const e=S.se;if(!e)return;fn(e,t.dataset,e5H(),a);e5Fin(e,a);seRedraw(a)};
function e5LenGo(e,x,c){teeSet(e5LenV(e,x,e.c.p[e.h]),e.h);x.tee=1;e.ln=null;if(c)x.P[0].club=c;e.s=e5Next()}
function e5DistGo(e,x,c){const s=e.s,p=x.P[s.j];p.d=e5DV(e,x,s.j);e.dv=null;if(c)p.club=c;if(!s.from){e.hd=null;e.s=e5Next();return}const n=e5Ask(s.j,{ed:s.ed,ins:s.ins,mv:s.mv});if(s.ed&&n.k==='pin')n.k='green';if(n.k!==s.from)e.hd=null;else if(s.zm!=null)n.zm=s.zm;e.s=n}
/* the first time a hole adds up, the next one opens */
function e5Fin(e,a){const x=e.holes[e.h];if(S.se===e&&x.in&&!x.fin&&!(e.s&&e.s.k==='slip')){x.fin=1;if(!e.edit)e5In(e,a)}}
/* the ball is in: on to the next hole. Holes being corrected stay put, and the last one opens Save */
function e5In(e,a){const was=e.h;e.hd=null;e.s=e5Next();if(e.edit)return;const nx=e.holes.findIndex((x,i)=>i>was&&!sxHoled(x));if(nx>=0)e5SetHole(e,nx);else if(e.holes.every(sxHoled))setTimeout(()=>svOpen(a,'se'),260)}
function e5SetHole(e,i){e5Undo(e);e.more=0;e.h=i;e.hd=null;e.buf='';e.s=null;e.s=e5Next()}
Object.assign(ACT,{
 /* how far the pin was. Changing it from a shot's own panel goes back there, or on to the pin if that shot now reaches the green */
 e5Dist:e5Act((e,d,x)=>e5DistGo(e,x,d.n)),
 /* one tap: the panel stays put and what comes next opens under the grid */
 e5Spot:(a,_,L,t)=>{const e=S.se;if(!e)return;const x=e5H(),s=e.s,n=t.dataset.n;if(n[0]==='H'&&!e5HzOk(x,s.j)){a.toast(`A ${x.sc} with ${rpPl(x.pt,'putt')} has no stroke for a penalty. Change the score first`);return}
  e.hd={lie:n[0],z:n[1]};if(!e5Tour()){const g=t.closest('.e5-lg');g.querySelectorAll('button').forEach(q=>q.classList.toggle('on',q===t));g.classList.add('set');setTimeout(()=>{if(S.se!==e||e.s!==s||!e.hd)return;e5Commit(e,x);e5Fin(e,a);seRedraw(a)},180);return}
  const T=t.closest('.e5-tray'),w=T.querySelector('.e5-sl'),h=e5Slot(e,x,s);T.querySelectorAll('.e5-lg button').forEach(q=>{const o=q===t;q.classList.toggle('on',o);q.setAttribute('aria-pressed',o)});T.querySelector('.e5-lg').classList.add('set');const hp=T.querySelector('.e5-hp');if(hp)hp.textContent='';if(h)w.innerHTML=h;w.classList.toggle('o',!!h);T.querySelector('.e5-go').innerHTML=e5GoIn(e.hd,'hole');T.querySelector('.e5-fd.g').classList.add('o')},
 e5LenOk:e5Act((e,d,x)=>e5LenGo(e,x,d.n)),
 e5Pin:(a,_,L,t)=>{const e=S.se;if(!e)return;const n=t.dataset.n,s=e.s,x=e5H(),go=()=>{if(S.se!==e||e.s!==s)return;x.pin=n?{d:n[0],s:n[1]}:null;e.s=s.from?{...s,k:s.from,from:null}:s.ed||s.ins?e5Ask(s.j,{ed:s.ed,ins:s.ins,mv:s.mv}):e5Next();e5Fin(e,a);seRedraw(a)};if(!n){go();return}const g=t.closest('.e5-gn');g.querySelectorAll('.on').forEach(z=>z.classList.remove('on'));t.classList.add('on');g.classList.add('set');setTimeout(go,230)},
 e5Brk:(a,_,L,t)=>{const e=S.se;if(!e)return;const n=t.dataset.n,s=e.s,p=e5H().P[s.j],go=()=>{if(S.se!==e||e.s!==s)return;p.br=n?n[0]:null;p.sl=n?n[1]:null;e.s=s.from?{...s,k:s.from,from:null}:e5Next();e5Fin(e,a);seRedraw(a)};if(!n){go();return}const g=t.closest('.e5-bk');g.querySelectorAll('.on').forEach(z=>z.classList.remove('on'));t.classList.add('on');g.classList.add('set');setTimeout(go,200)},
 e5Go:e5Act((e,d)=>{const s=e.s;e.buf='';if(d.k==='card'){e5Undo(e);e.hd=null;e.s={k:'card',ed:1};return}e.s={...s,k:d.k,from:s.k,f2:s.from||null}}),
 e5Clb:e5Act((e,d,x)=>{const s=e.s;x.P[s.j].club=d.n;delete x.P[s.j].ca;if(s.from==='len'||s.from==='dist'){e.s={...s,k:s.from,from:s.f2||null,f2:null};(s.from==='len'?e5LenGo:e5DistGo)(e,x,d.n);return}e.s=s.from==='holed'?e5Next():{...s,k:s.from,from:null}}),
 e5Cancel:e5Act(e=>{const s=e.s;if(s.k==='dist')e.dv=null;if(s.from&&s.from!=='holed'){e.s={...s,k:s.from,from:s.f2||null,f2:null};return}e5Undo(e);e.hd=null;e.s=e5Next()}),
 e5Lie:e5Act((e,d,x)=>{const s=e.s;if(s.k==='dist'){const p=x.P[s.j],z=x.P[s.j-1].hz;p.lie=d.n;if(d.n!=='F'&&z!=='C')p.side=z;else delete p.side;return}s.op=0;e.hd={...(e.hd||{}),lie:d.n};if(!e5Tour()&&!s.ed&&hdSet(e.hd,s.k))e5Commit(e,x)}),
 e5Cz:e5Act((e,d,x)=>{const p=x.P[e.s.j],n=d.n;if(p.lie==='G'){const z=PZ.find(q=>q[0]===n);if(czPutt(p)===n){delete p.cz;delete p.why}else{p.cz={c:z[2],d:z[3],src:'player'};if(n==='mental')delete p.why;else p.why=n}}else if(p.cz&&p.cz.c===n)delete p.cz;else p.cz={c:n,d:'',src:'player'}}),
 e5Pr:e5Act((e,d,x)=>{const s=e.s,p=x.P[s.j],n=+d.n,j=s.j;let bad;p.pr=n;if(n){delete p.prw;if(p.cz&&p.cz.c==='mental')delete p.cz}
  if(s.k==='proc'){bad=!!s.ob;e.s=e5Next()}else{if(!hdSet(e.hd,s.k)||(s.k!=='putt'&&!e.hd.lie)){delete p.pr;return}bad=e5Bad(x,j,e.hd,s.k);e5Commit(e,x)}
  if(!n)e.s={k:'slip',j,bad}}),
 e5Slip:e5Act((e,d,x)=>{const s=e.s,p=x.P[s.j],n=d.n;if(n){p.prw=n;if(s.bad&&!p.cz||p.cz&&p.cz.c==='mental')p.cz={c:'mental',d:n,src:'player'}}else delete p.prw;e.s=e5Next()}),
 e5Zoom:(a,_,L)=>{const e=S.se;if(!e)return;const o=e.s.zm=!g5Out(e.hd,e.s,e5H().P[e.s.j].d);seRedraw(a);const l=a.stack.find(q=>q.id==='g.se'),g=l&&l.el.querySelector('.e5-pic');if(g)g.classList.add(o?'zo':'zi')},
 e5Op:e5Act(e=>{e.s.op=1}),
 e5Type:e5Act(e=>{e.buf='';e.s={...e.s,k:'type',from:e.s.k,f2:e.s.from}}),
 e5Ok:e5Act((e,d,x)=>e5Commit(e,x)),
 e5Key:e5Act((e,d,x,a)=>{const s=e.s,n=d.n;if(/^\d$/.test(n)){if(e.buf.length<3)e.buf=(e.buf==='0'?'':e.buf)+n;return}if(n==='del'){e.buf=e.buf.slice(0,-1);return}const v=+e.buf;
  if(!(v>0)){a.toast('Enter a distance');return}const b=e.hd||{},k=s.from;if(k==='dist')e5DSet(e,x,s.j,v);else e.hd={an:180,...b,ft:hdOn(b,k)?v:v*3};e.buf='';e.s={...s,k,from:s.f2||null,f2:null}}),
 e5Menu:e5Act((e,d,x,a)=>{const s=e.s,j=s.j,p=x.P[j],n=d.n,back={...s,k:s.from,from:null};
  if(n==='drop'){p.pen=1;e.s=back;return}if(n==='nopen'){p.pen=0;delete p.hz;e.s=back;return}
  if(n==='same'){p.pen=1;delete p.hz;e.s=back;const q={lie:p.lie,d:p.d,pen:0};if(p.side)q.side=p.side;e5Put(q);if(e5Tour()&&!s.ed&&!s.ins)e.s={k:'proc',j,ob:1};return}
  if(n==='card'){e.hd=null;e.s={k:'card',ed:1};return}
  if(n==='pin'){e.s={...back,k:'pin',from:s.from};return}
  if(n==='far'){p.far=1;p.intent='green';e.hd=null;e.s=e5Ask(j,{ed:s.ed,ins:s.ins,mv:s.mv});return}
  p.intent=n==='aim'?'green':p.lie==='X'?'rec':'lay';e.hd=null;e.s=e5Ask(j,{ed:s.ed,ins:s.ins,mv:s.mv})}),
 e5Sc:e5Act((e,d,x)=>{x.sc=+d.n;if(x.pt>x.sc-1)x.pt=null;if(!e.s.ed&&x.pt!=null)e.s=e5Next()}),
 e5Pt:e5Act((e,d,x)=>{x.pt=+d.n;if(!e.s.ed&&x.sc!=null)e.s=e5Next()}),
 e5More:e5Act((e,d,x)=>{const par=e.c.p[e.h],far=x.sc!=null&&(x.sc<par-1||x.sc>par+3);if(e.more||far){e.more=0;if(far)x.sc=null}else e.more=1}),
 e5ScOk:e5Act(e=>{e.more=0;e.s=e5Next()}),
 /* a logged shot opens on its own picture; the shot that went in has only its club, and the last putt only the score */
 e5Ed:e5Act((e,d,x)=>{const j=+d.j,q=x.P[j+1];e5Undo(e);e.hd=null;if(!q){e.s=!e5Tour()||x.P[j].lie==='G'&&x.P[j].d<=TAP_FT?{k:'card',ed:1}:{k:'proc',j,ed:1};return}e.s=e5Ask(j,{ed:1});if(e.s.k==='pin')e.s.k='green';e.hd=e5Load(x,j,e.s.k)}),
 e5FixP:e5Act((e,d,x)=>{const p=x.P[+d.j];p.pen=Math.max(0,(p.pen||0)+(+d.n||1));if(!p.pen)delete p.hz;e.s=e5Next()}),
 e5Del:e5Act((e,d,x)=>{const j=+d.j,P=x.P,q=P[j+1];if(j>0&&(!q||q.lie==='G'))P.splice(j,1);else{E5MV.forEach(k=>delete P[j][k]);E5MV.forEach(k=>{if(q[k]!=null)P[j][k]=q[k]});P.splice(j+1,1)}e.s=e5Next()}),
 e5InsAt:e5Act((e,d,x)=>{const j=+d.j,p=x.P[j],mv={};E5MV.forEach(k=>{if(p[k]!=null)mv[k]=p[k];delete p[k]});e.hd=null;e.s=e5Ask(j,{ins:1,mv})}),
 e5Hole:e5Act((e,d)=>{const n=+d.n;if(n>=0&&n<e.c.p.length)e5SetHole(e,n)}),
 e5NextH:(a)=>{const e=S.se;if(!e)return;if(e.holes.every(sxHoled)&&(!e.edit||e.h>=e.c.p.length-1)){if(e.edit)sxSave(a);else svOpen(a,'se');return}
  const nx=e.holes.findIndex((x,i)=>i>e.h&&(e.edit||!sxHoled(x))),n2=nx<0?e.holes.findIndex(x=>!sxHoled(x)):nx;if(e.h>=e.c.p.length-1&&!e.edit){a.open('g.seCard');return}e5SetHole(e,n2<0?Math.min(e.h+1,e.c.p.length-1):n2);seRedraw(a);const L=a.top();if(L)L.sy=0},
 sxGoH:(a,i)=>{a.back();if(S.se){e5SetHole(S.se,+i);seRedraw(a)}},
 sxSaveGo:a=>{a.back();setTimeout(()=>S.se&&S.se.edit?sxSave(a):svOpen(a,'se'),280)},
 sxDiscard:a=>{a.back();setTimeout(()=>{S.se=null;a.back();a.toast('Round discarded')},280)}
});

/* ---------- save: the same record as before, so every analysis reads it ---------- */
function e5Pos(x){return x.P.map((p,i)=>{const o={lie:p.lie,d:p.d,pen:p.pen||0};['side','z','hz','club','an','miss','intent','ts','pr','prw','br','sl'].forEach(k=>{if(p[k]!=null)o[k]=p[k]});if(p.ca)o.ca=1;if(p.flag)o.flag=true;if(p.why&&(p.why==='speed'||puttAsk(p,x.P[i+1])))o.why=p.why;return o})}
function sxSave(a){const e=S.se,c=e.c,hs=e.holes.map((x,i)=>{if(!sxHoled(x))return null;const h=sxHoleFromPos(e5Pos(x),c.p[i]);if(x.pin)h.pin=x.pin;return [h,x.P]}).filter(Boolean),cz={};hs.forEach(([h,P],i)=>P.forEach((p,k)=>{if(p.cz)cz[i+'-'+k]=p.cz}));const hs1=hs.map(q=>q[0]);if(!hs.length){a.toast('Finish at least one hole first');return}
 let r;const coach=S.golfer.joined&&stu('sk')&&stu('sk').status==='active';
 commit(()=>{if(e.edit){r=findR(e.edit).r;r.holes=hs1;r.rev={...(r.rev||{}),s:cz};r.detail=e.detail;r.cond=e.cond;if(r.play)r.play={...r.play,y:c.y};if(e.ctx)r.ctx=e.ctx;if(e.d)r.d=e.d}else{r={id:nid('rd'),course:c.n,d:e.d,sbs:true,detail:e.detail,cond:e.cond,ctx:e.ctx||{type:'prac'},play:playOf(c),holes:hs1,...(Object.keys(cz).length?{rev:{s:cz}}:{})};rds('sk').push(r)}S.se=null},
  coach&&!e.edit?{to:'coach',ic:'flag',t:`${S.golfer.first||'Savdeep'} logged a round`,s:`${hs1.reduce((t,h)=>t+h.s,0)} at ${c.n} · shot by shot`,go:['round',{id:null,sid:'sk'}]}:null);
 if(coach&&!e.edit){const u=S.updates.coach[0];if(u&&u.go&&u.go[0]==='round')u.go[1].id=r.id}
 SX_DRV=null;svDone(a,r,e.edit)}

/* the running card: jump to a hole, finish, or drop the round */
def('g.seCard',{lvl:'sheet',code:'NG24c',name:'Your card',note:'L2. Scores so far, counted from the shots. Tap a hole to go to it. Finish early or discard from here.',render(){const e=S.se;if(!e)return SHEET('Your card','');const c=e.c,n=e.holes.filter(sxHoled).length,N=c.p.length,sc=e.holes.reduce((t,x)=>t+(sxHoled(x)?sxScore5(x):0),0),pt=e.holes.reduce((t,x)=>t+(sxHoled(x)?sxPutts5(x):0),0);
 return SHEET('Your card',`<div class="sx-card">${c.p.map((p,i)=>{const x=e.holes[i],s=x.sc!=null?x.sc:null,d=s!=null?s-p:null;return `<button data-act="sxGoH" data-arg="${i}" class="${i===e.h?'cur':''} ${d!=null?e5Vc(d):''}"><small>${i+1}</small><b ${s!=null&&!sxHoled(x)?'style="opacity:.45"':''}>${s!=null?s:'·'}</b><small>par ${p}</small></button>`}).join('')}</div><p class="t2" style="margin:14px 4px 0;text-align:center;font-size:14.5px">${n?`${n} of ${N} holes · ${sc} strokes · ${pt} putts`:'Tap a hole to go to it'}</p>`,`${n?`<button class="btn ${n===N?'':'line'} w" data-act="sxSaveGo">${e.edit?'Save changes':n===N?'Save the round':`Finish with ${rpPl(n,'hole')}`}</button>`:''}${e.edit?'':'<button class="t3" style="display:block;margin:12px auto 0;min-height:36px" data-act="sxDiscard">Discard this round</button>'}`)}});
/* a round left unfinished in the old entry carries on: every shot already logged is kept, up to the first gap on each hole */
function e5Fix(){const e=S.se;if(!e)return;if(e.v>=5){e.holes.forEach(x=>{e5Norm(x);if(e.v<8&&x.in)x.lg=1});e.v=E5V;e.s=null;e.hd=null;return}try{const holes=e.holes.map((h,k)=>{const f=h.f,P=[{lie:'T',d:(f&&f.tee)||e.c.y[k]||null}];if(!f)return {P,pin:undefined,in:false};
  if(f.teeClub)P[0].club=f.teeClub;if(f.teeInt)P[0].intent=f.teeInt;if(f.teeFlag)P[0].flag=true;let all=!!f.ok;
  for(const r of f.rows||[]){if(!r.lie||!(r.d>0)){all=false;break}const q={lie:r.lie,d:r.d};['side','club','an','miss','why','intent','flag'].forEach(n=>{if(r[n]!=null)q[n]=r[n]});P.push(q)}
  (f.penAt||[]).forEach(i=>{if(P[i])P[i].pen=(P[i].pen||0)+1});return {P,pin:f.pin,in:all&&P.length>0&&!f._new,...(f._new?{}:{sc:f.score,pt:f.putts}),...(all&&!f._new?{fin:1}:{}),tee:f.ts==='set'||P.length>1?1:undefined}});
  S.se={v:E5V,c:e.c,h:e.h||0,holes,s:null,hd:null,buf:'',cond:!!e.cond,detail:e.detail||'sbs',edit:e.edit||null,d:e.d||iso(NOW)}}catch(x){S.se=null}}
