/* ================= BOOT ================= */
function setView(v,keep){VIEW=v;$$('.seg-d button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));$('#dev-coach').style.display=v==='golfer'?'none':'';$('#dev-golfer').style.display=v==='coach'?'none':'';fit()}
let VIEW='both';
function fit(){const st=$('.stagewrap');const H=st.clientHeight-(innerWidth<600?20:110),W=st.clientWidth-40;const n=VIEW==='both'?2:1;
 let s=Math.min(1,H/866,(W-(n-1)*40)/(n*412));if(innerWidth<600){s=Math.min(innerWidth/412,(innerHeight-70)/866)}s=Math.max(.45,s);
 $$('.phone').forEach(p=>{p.style.transform=`scale(${s})`;p.parentElement.style.width=412*s+'px';p.parentElement.style.height=866*s+'px'})}
function boot(){
 APPS.coach=new App('coach',$('#app-coach'));APPS.golfer=new App('golfer',$('#app-golfer'));
 APPS.coach.reset('c.today');APPS.golfer.reset('g.home');buildGuide();
 $$('.seg-d button').forEach(b=>b.onclick=()=>setView(b.dataset.v));
 $('#rev').onclick=()=>{REVEAL=!REVEAL;$('#rev').classList.toggle('on',REVEAL);$$('.phone').forEach(p=>p.classList.toggle('reveal',REVEAL))};
 $('#gtog').onclick=()=>$('#guide').classList.toggle('open');
 addEventListener('resize',fit);setView(innerWidth<1100?'golfer':'both');
 addEventListener('keydown',e=>{if(e.key==='Escape'){const a=APPS[VIEW==='coach'?'coach':'golfer'];if(a.stack.length>1)a.back()}});
}
boot();
