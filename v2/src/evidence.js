/* ---------- EVIDENCE: one test behind every "better", "worse" and "goes together" (2 Jan 2027) ----------
   A golfer whose ability never changes still swings by several strokes from round to round. So nothing in the module says
   better, worse, weak spot, pattern or link unless the difference is bigger than that golfer's own normal variation.
   The bar: a 1 in 100 chance of a false call, made stricter when several things are checked at once (m).
   Below it the numbers still show, without a colour, an arrow or a verdict.

   ADVICE is off on purpose. No page recommends a drill, names a biggest loss or says what to work on. The functions that
   would (prRx, prPick4, areaFindData, puttDx, crsPlan) are kept for when advice is designed, and return nothing until then. */
const ADVICE=false;
/* the normal value for a two-sided 1% test, shared between m checks */
function evZ(m=1){const t=Math.sqrt(-2*Math.log(.005/m));return t-(2.515517+.802853*t+.010328*t*t)/(1+1.432788*t+.189269*t*t+.001308*t*t*t)}
/* the same bar for averages of a few rounds: fewer rounds, higher bar */
const evCrit=(df,m=1)=>{if(!(df>=1))return Infinity;const z=evZ(m);return z+(z**3+z)/(4*df)+(5*z**5+16*z**3+3*z)/(96*df*df)+(3*z**7+19*z**5+17*z**3-15*z)/(384*df**3)};
const evAvg=a=>a.reduce((t,x)=>t+x,0)/a.length,evVar=a=>{const m=evAvg(a);return a.reduce((t,x)=>t+(x-m)**2,0)/(a.length-1)};
/* two sets of rounds or sessions: has the average moved? */
function evMeans(a,b,m=1){if(a.length<3||b.length<3)return {d:a.length&&b.length?evAvg(b)-evAvg(a):0,sure:false,z:0};const d=evAvg(b)-evAvg(a),p=evVar(a)/a.length,q=evVar(b)/b.length,se=Math.sqrt(p+q);
 if(!se)return {d,sure:false,z:0};const df=(p+q)**2/(p*p/(a.length-1)+q*q/(b.length-1)),t=d/se;return {d,sure:Math.abs(t)>=evCrit(df,m),z:t/evCrit(df,m)*evZ(m)}}
/* two rates, as counts: k of n. Each side needs 20 before it is compared */
function evShares(k1,n1,k2,n2,m=1,min=20){const d=n1&&n2?k2/n2-k1/n1:0;if(n1<min||n2<min)return {d,sure:false,z:0};const p=(k1+k2)/(n1+n2),se=Math.sqrt(p*(1-p)*(1/n1+1/n2)),z=se?d/se:0;return {d,z,sure:Math.abs(z)>=evZ(m)}}
/* part of a golfer's holes against all of them: d from the average, n holes, sd of one hole */
const evPart=(d,n,sd,m=1)=>n>=20&&sd>0&&Math.abs(d)>=evZ(m)*sd/Math.sqrt(n);
/* two counts that would be equal by chance: a against b */
const evSplit=(a,b,m=1)=>a+b>=20&&Math.abs(a-b)/Math.sqrt(a+b)>=evZ(m);
