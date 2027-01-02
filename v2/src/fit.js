/* ================= THE GOLFER: what this player's own data says =================
   Everything that has to suit one golfer reads from here: level, distance, the putts they face, how far they hit it, how close
   they finish. Each number comes from their shots; where there are too few it falls back to their scores, then the level they
   gave at sign-up. Drills, recommendations and targets are built from this, so no distance or target is the same for everyone. */
const FIT_C={};
const q5=v=>Math.round(v/5)*5;
const qt=(L,p)=>{const a=L.slice().sort((x,y)=>x-y),i=(a.length-1)*p,f=Math.floor(i);return a[f]+((a[f+1]??a[f])-a[f])*(i-f)};
const uniq=L=>[...new Set(L)].sort((a,b)=>a-b);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* small changes are ignored, so a drill's distances (and its best score) don't move after every round */
const steady=(o,n,tol)=>Array.isArray(n)?(Array.isArray(o)&&o.length===n.length&&o.every((v,i)=>Math.abs(v-n[i])<tol)?o:n):(typeof o==='number'&&Math.abs(o-n)<tol?o:n);
function golferFit(sid='sk'){const all=rds(sid),R=all.filter(isSbs).slice(-20),key=[all.length,all.length&&all[all.length-1].id,JSON.stringify(S.yard||0),levelHcp(sid),R.reduce((t,r)=>t+r.holes.length,0)].join('|');
 const c=FIT_C[sid];if(c&&c.key===key&&c.S===S)return c.g;
 const h=golferH(sid),sh=R.flatMap(r=>sxRound(r,null).shots),G={h,nr:R.length,src:R.length?'rounds':all.length?'cards':'level'};
 const dd=sh.filter(s=>s.cat==='ott'&&s.next&&!s.pen&&s.next.lie!=='G').map(s=>s.d-s.next.d),yd=sid==='sk'&&S.yard&&yardHist('Driver')?yardOf('Driver'):null;
 G.drv=dd.length>=4?inMean(dd):yd||benchAt('drive',h);G.drvN=dd.length;G.reach=q5(G.drv*.84);
 /* holing: the model for their level, adjusted by what they have actually holed */
 const pu=sh.filter(s=>s.lie==='G'&&s.d>=3&&s.d<=12),mk=d=>makeRate(d,String(clamp(h,-6,30)))/100,ex=pu.reduce((t,s)=>t+mk(s.d),0),ob=pu.filter(s=>!s.next).length,adj=(ob+12)/(ex+12);G.make=d=>clamp(mk(d)*adj,.01,.995);
 let lo=2,hi=4;while(lo<6&&G.make(lo+1)>=.9)lo++;while(hi<12&&G.make(hi+1)>=.45)hi++;hi=Math.max(hi,lo+2);let mid=lo;while(mid<hi&&G.make(mid+1)>=.7)mid++;
 const ft=[];R.forEach(r=>r.holes.forEach(x=>{const p=(x.pos||[]).find(y=>y.lie==='G');if(p)ft.push(p.d)}));
 const far=ft.filter(d=>d>=18);G.lag=uniq((far.length>=12?[.2,.5,.85].map(p=>qt(far,p)):[20,30,40]).map(q5));if(G.lag.length<3)G.lag=uniq([G.lag[0],G.lag[0]+10,G.lag[0]+20]);
 const lv=sh.filter(s=>s.lie==='G'&&s.d>=18&&s.next).map(s=>s.next.d);G.lagC=clamp(Math.round(lv.length>=12?qt(lv,.5):3+Math.max(0,h)/12),3,6);
 const ap=sh.filter(s=>s.cat==='app'&&s.d<=G.reach),near=L=>L.filter(s=>s.next&&s.next.lie==='G').map(s=>s.next.d);
 /* stations inside a distance band: where their own shots come from, or evenly across the part they can reach */
 G.band=(a,b,n)=>{const top=Math.min(b,G.reach);if(top<a+20)return [];const L=ap.filter(s=>s.d>=a&&s.d<=top).map(s=>s.d),even=()=>Array.from({length:n},(_,i)=>a+5+(top-a-10)*(n<2?.5:i/(n-1)));
  let o=uniq((L.length>=10?Array.from({length:n},(_,i)=>qt(L,.1+.8*i/(n-1))):even()).map(q5));if(o.length<Math.min(3,n))o=uniq(even().map(q5));return o};
 const wp=near(ap.filter(s=>s.d<=100)),fp=near(ap.filter(s=>s.d>100));
 G.wC=clamp(q5(wp.length>=10?qt(wp,.4):10+Math.max(0,h)/3),10,25);G.aC=clamp(q5(fp.length>=10?qt(fp,.3):15+Math.max(0,h)/2),15,35);
 const ar=sh.filter(s=>s.cat==='arg'),sd=ar.filter(s=>s.lie==='S'),ch=ar.filter(s=>s.lie!=='S'),lf=L=>L.filter(s=>s.next&&s.next.lie==='G').map(s=>s.next.d);
 const c0=lf(ch),s0=lf(sd);G.chC=clamp(Math.round(c0.length>=10?qt(c0,.35):3+Math.max(0,h)/10),3,8);G.sdC=clamp(Math.round(s0.length>=8?qt(s0,.4):6+Math.max(0,h)/5),5,15);
 G.chip=uniq((ch.length>=12?[.2,.5,.85].map(p=>qt(ch.map(s=>s.d),p)):[10,15,20]).map(v=>Math.max(5,q5(v))));if(G.chip.length<3)G.chip=uniq([...G.chip,Math.min(30,G.chip[G.chip.length-1]+5),Math.min(30,G.chip[G.chip.length-1]+10)]).slice(0,3);
 const wt=['F','R','S'].map(l=>ar.filter(s=>s.lie===l).length),wn=wt.reduce((a,b)=>a+b,0);G.udn=[3,3,3];if(wn>=12){const raw=wt.map(v=>Math.max(1,Math.round(v/wn*9)));while(raw.reduce((a,b)=>a+b,0)>9)raw[raw.indexOf(Math.max(...raw))]--;while(raw.reduce((a,b)=>a+b,0)<9)raw[raw.indexOf(Math.max(...raw))]++;G.udn=raw}
 const fs=all.map(rstat),fn=fs.reduce((t,x)=>t+x.fwN,0),f=fn>=20?fs.reduce((t,x)=>t+x.fwH,0)/fn:benchAt('fw',h);G.fwW=f<.38?40:f<.58?30:25;
 G.comp=all.some(isComp);
 const o=(S.fit=S.fit||{})[sid]||{},N={short:[lo,mid,hi]};G.short=steady(o.short,N.short,1.5);G.lag=steady(o.lag,G.lag,6);G.chip=steady(o.chip,G.chip,6);['wC','aC'].forEach(k=>G[k]=steady(o[k],G[k],6));['lagC','chC','sdC'].forEach(k=>G[k]=steady(o[k],G[k],1.5));
 const bd={w:G.band(30,100,5),m:G.band(100,150,4),l:G.band(150,200,3),f:G.band(200,260,3),all:uniq([...Array(7)].map((_,i)=>{const L=ap.filter(s=>s.d>=50).map(s=>s.d);return q5(L.length>=20?qt(L,.05+.9*i/6):50+(G.reach-55)*i/6)}))};G.st={};for(const k in bd)G.st[k]=steady((o.st||{})[k],bd[k],10.1);
 S.fit[sid]={short:G.short,lag:G.lag,chip:G.chip,wC:G.wC,aC:G.aC,lagC:G.lagC,chC:G.chC,sdC:G.sdC,st:G.st};
 FIT_C[sid]={key,g:G,S};return G}
/* where the distances came from, said plainly on each drill */
const fitNote=(sid,me)=>{const g=golferFit(sid),w=me?'your':esc(meName(sid))+'’s';return g.src==='rounds'?`Distances set from ${w} last ${g.nr===1?'round':g.nr+' rounds'} logged shot by shot.`:g.src==='cards'?`Distances set from ${w} scores. Log a round shot by shot and they’ll follow ${me?'your':'the'} real shots.`:`Distances set for ${w} level. They’ll follow ${me?'your':'the'} real shots once rounds are logged.`};
/* what a normal hole is for this golfer: par for some, bogey or double for others. Good and bad holes are judged from it */
const HOLE_W=['bogey','double','triple','triple'],GOOD_W=['par','bogey','double','double'];
function holeStd(R){const H=R.flatMap(r=>r.holes);const e=H.length?clamp(Math.round(inMean(H.map(h=>h.s-h.p))),0,3):0;return {e,bad:HOLE_W[e],ok:GOOD_W[e],gd:['birdie','par','bogey','bogey'][e]}}
/* average of the golfer's better rounds: the next target, in place of one number for everyone */
const betterThird=L=>{if(L.length<5)return null;const a=L.slice().sort((x,y)=>x-y).slice(0,Math.ceil(L.length/3));return inMean(a)};
