/* ================= BENCHMARKS: the one table of reference numbers =================
   Every level a golfer can be compared with, and what golfers at that level average. Nothing else in the app stores a
   reference number: to change a source or add a level, change it here. Levels run best to worst; h is the handicap used by
   the strokes gained model (tour = -6). Columns marked ~ are our estimate between or beyond published levels.
   Sources: tour, +4 as before (fore-benchmarks). 0 to 25: Shot Scope by handicap, published by Golf Monthly (birdies, bogeys,
   doubles), MyGolfSpy (score to par) and GameCaddie (fairways, greens, putts for 15 to 25).
   ~ : distance, proximity, penalties, sand, up and down, three-putts, 4–6 ft putts at 15 and above.
   All are mostly men's data. Women's and junior baselines are not in here yet, so driving distance is never judged against them. */
const BENCH=[
 {k:'tour',h:-6,n:'Tour pro',   s:'Tour',   fw:.606,gir:.671,scr:.59,putts:29.0,toPar:-1.5,birdies:3.8, bogeys:2.7,doubles:.3, pen:.2, prox:27,ud:60,sand:50,three:.5, p46:78,drive:295},
 {k:'-4',  h:-4,n:'+4 handicap',s:'+4',     fw:.56, gir:.62, scr:.56,putts:29.6,toPar:0,   birdies:3.2, bogeys:3.1,doubles:.3, pen:.3, prox:28,ud:56,sand:45,three:.6, p46:75,drive:285},
 {k:'0',   h:0, n:'Scratch',    s:'Scratch',fw:.50, gir:.56, scr:.52,putts:30.3,toPar:2.0, birdies:2.34,bogeys:3.87,doubles:.3,pen:.5, prox:30,ud:50,sand:40,three:.9, p46:70,drive:265},
 {k:'5',   h:5, n:'5 handicap', s:'5 hcp',  fw:.50, gir:.41, scr:.46,putts:31.0,toPar:8.0, birdies:1.26,bogeys:6.12,doubles:1.44,pen:.8,prox:33,ud:42,sand:30,three:1.4,p46:62,drive:250},
 {k:'10',  h:10,n:'10 handicap',s:'10 hcp', fw:.47, gir:.33, scr:.39,putts:31.2,toPar:13.0,birdies:.72, bogeys:7.2, doubles:2.88,pen:1.1,prox:36,ud:33,sand:20,three:1.9,p46:56,drive:235},
 {k:'15',  h:15,n:'15 handicap',s:'15 hcp', fw:.48, gir:.24, scr:.34,putts:33.1,toPar:18.4,birdies:.36, bogeys:8.1, doubles:4.68,pen:1.4,prox:39,ud:29,sand:16,three:2.1,p46:52,drive:222},
 {k:'20',  h:20,n:'20 handicap',s:'20 hcp', fw:.46, gir:.17, scr:.31,putts:33.1,toPar:23.2,birdies:.36, bogeys:7.38,doubles:6.66,pen:1.8,prox:42,ud:26,sand:13,three:2.3,p46:49,drive:210},
 {k:'25',  h:25,n:'25 handicap',s:'25 hcp', fw:.46, gir:.10, scr:.25,putts:33.8,toPar:29.9,birdies:.18, bogeys:6.12,doubles:9.18,pen:2.3,prox:46,ud:22,sand:10,three:2.5,p46:46,drive:198}];
const BK_ORDER=BENCH.map(b=>b.k);
const BASE=Object.fromEntries(BENCH.map(b=>[b.k,b]));
const lvH=bk=>BASE[bk].h;
/* any column at any handicap, in a straight line between levels and on past the last one */
function benchAt(col,h){let i=1;while(i<BENCH.length-1&&h>BENCH[i].h)i++;const a=BENCH[i-1],b=BENCH[i];return a[col]+(b[col]-a[col])*(h-a.h)/(b.h-a.h)}
/* the handicap that averages this score to par */
function hcpOfScore(tp){let i=1;while(i<BENCH.length-1&&tp>BENCH[i].toPar)i++;const a=BENCH[i-1],b=BENCH[i];return Math.max(-8,Math.min(45,a.h+(b.h-a.h)*(tp-a.toPar)/(b.toPar-a.toPar)))}
/* greens hit from a distance, at a level: the tour rate, bent so the level's greens in regulation come out right */
const greenRate=(tour,bk)=>100*Math.pow(tour/100,Math.log(BASE[bk].gir)/Math.log(BASE.tour.gir));
/* one round is 18 holes: a 9-hole round counts as half */
const rN=R=>R.reduce((t,r)=>t+r.holes.length,0)/18;
const r18=r=>18/Math.max(1,r.holes.length);
const avg18=(R,f)=>{const n=rN(R);return n?R.reduce((t,r)=>t+f(rstat(r)),0)/n:0};
const sg18=(r,bk)=>{const g=sgOf(r,bk),w=r18(r),o={};for(const k in g)o[k]=g[k]*w;return o};
