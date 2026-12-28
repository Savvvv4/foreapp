/* ================= APP MODE BOOT: one phone, switch between coach and golfer ================= */
let VIEW='coach',ACTIVE='coach',UNSEEN={coach:0,golfer:0};
const PEOPLE={coach:{get name(){return S.coach.first||'Coach'},role:'Coach',face:'<img src="assets/coach.jpg" alt="">',desc:'Runs his lessons, students and payments'},
 golfer:{get name(){return S.golfer.first||'Golfer'},role:'Golfer',get face(){return esc(initials(S.golfer.name)||'G')},desc:'One of Chiragh’s students'}};
const other=r=>r==='coach'?'golfer':'coach';
const store={get(k){try{return localStorage.getItem('forev2.'+k)}catch(e){return null}},set(k,v){try{localStorage.setItem('forev2.'+k,v)}catch(e){}}};

function paintSwitcher(){const o=other(ACTIVE);$('#swFace').innerHTML=PEOPLE[o].face;
 $('#swWho').setAttribute('aria-label',`Switch to ${PEOPLE[o].name} (${PEOPLE[o].role.toLowerCase()})`);
 const n=UNSEEN[o];$('#swDot').textContent=n;$('#swDot').classList.toggle('on',n>0);
 $('#roles').innerHTML=['coach','golfer'].map(r=>`<button class="role ${r===ACTIVE?'on':''}" data-role="${r}"><span class="face">${PEOPLE[r].face}</span><span><b>${PEOPLE[r].name}</b><span>${PEOPLE[r].role} · ${PEOPLE[r].desc}</span></span>${r===ACTIVE?'<span class="now">You are here</span>':UNSEEN[r]?`<span class="now" style="color:var(--red)">${UNSEEN[r]} new</span>`:''}</button>`).join('');
 $('#cap').innerHTML=`Viewing as <b>${PEOPLE[ACTIVE].name}</b> · ${PEOPLE[ACTIVE].role.toLowerCase()} <span class="k">S</span> switch <span class="k">Esc</span> back`;}

function label(t){const l=$('#swLab');l.textContent=t;l.classList.add('show');clearTimeout(label._t);label._t=setTimeout(()=>l.classList.remove('show'),1600)}
function whoami(r){const w=$('#whoami');w.innerHTML=`<span class="face">${PEOPLE[r].face}</span><span><b>${PEOPLE[r].name}</b><span>${PEOPLE[r].role}</span></span>`;w.classList.add('show');clearTimeout(whoami._t);whoami._t=setTimeout(()=>w.classList.remove('show'),900)}

function switchTo(r,instant){if(r!=='coach'&&r!=='golfer')return;
 const box=$('#devbox'),cur=$('#app-'+ACTIVE),nxt=$('#app-'+r);
 if(r===ACTIVE){paintSwitcher();return}
 box.classList.add('flip');clearTimeout(box._ft);box._ft=setTimeout(()=>box.classList.remove('flip'),instant?50:760);
 // park the incoming phone on the far side without animating, then flip both
 box.classList.add('noanim');nxt.classList.add('off');nxt.classList.remove('l');void nxt.offsetWidth;box.classList.remove('noanim');
 if(instant)box.classList.add('noanim');
 cur.classList.add('off','l');nxt.classList.remove('off','l');
 if(instant){void nxt.offsetWidth;box.classList.remove('noanim')}
 ACTIVE=VIEW=r;UNSEEN[r]=0;store.set('role',r);paintSwitcher();setTimeout(()=>APPS[r].after(),500);
 if(!instant)setTimeout(()=>whoami(r),260);
 APPS[r].refresh();}

/* startFlow (core) calls setView; in app mode that means "be this person" */
function setView(v){if(v==='coach'||v==='golfer')switchTo(v)}
function fit(){if(document.documentElement.classList.contains('bleed'))return;
 const s=Math.min(1,(innerHeight-70)/844,(innerWidth-40)/390);const b=$('#devbox');b.style.transform=`scale(${s})`;b.style.margin=`${(844*s-844)/2}px ${(390*s-390)/2}px`}

/* notifications for the person you are not looking at show up here, tap to jump */
const _banner=App.prototype.banner;
App.prototype.banner=function(t,s,go){
 if(this.role===ACTIVE)return _banner.call(this,t,s,go);
 const from=this.role,me=APPS[ACTIVE];UNSEEN[from]++;paintSwitcher();$('#swWho').classList.remove('pulse');void $('#swWho').offsetWidth;$('#swWho').classList.add('pulse');
 const sc=me.el.querySelector('.screen');let el=sc.querySelector('.banner');if(!el){el=document.createElement('button');el.className='banner';sc.appendChild(el)}
 el.classList.add('x');
 el.innerHTML=`<span class="app">${PEOPLE[from].face}</span><span class="grow"><span class="t1" style="display:block;font-size:13px;color:var(--muted);font-weight:600">${PEOPLE[from].name}’s phone</span><span class="t1" style="display:block;font-size:14px">${esc(t)}</span><span class="t2" style="display:block">${esc(s)}</span></span><span class="t3">Switch</span>`;
 el.onclick=()=>{el.classList.remove('show');switchTo(from);if(go)setTimeout(()=>APPS[from].open(go[0],go[1]||{}),380)};
 requestAnimationFrame(()=>el.classList.add('show'));clearTimeout(me._bt);me._bt=setTimeout(()=>{el.classList.remove('show');setTimeout(()=>el.classList.remove('x'),500)},5200);};
/* a normal banner on the active phone must not keep the cross-role look */
const _b2=App.prototype.banner;App.prototype.banner=function(t,s,go){if(this.role===ACTIVE){const el=this.el.querySelector('.screen .banner');if(el)el.classList.remove('x')}return _b2.call(this,t,s,go)};

/* the first screen of a flow tells us whose phone to show */
const _startFlow=startFlow;
startFlow=function(i){_startFlow(i);const f=FLOWS[i];let r=f.start[0];
 if(r==='both'){const first=f.steps[0][0];r=first.startsWith('g.')?'golfer':'coach'}
 closeMenu();setTimeout(()=>switchTo(r),200);};

/* demo menu */
function paintCC(){$$('#ccpick [data-cc]').forEach(b=>b.classList.toggle('on',b.dataset.cc===S.coach.cc))}
function openMenu(){paintCC();const d=$('#dm');d.classList.add('open');requestAnimationFrame(()=>d.classList.add('show'));paintSwitcher()}
function closeMenu(){const d=$('#dm');d.classList.remove('show');setTimeout(()=>d.classList.remove('open'),420)}

/* draggable switcher: tap = switch, drag = move it out of the way */
function mountSwitcher(){const sw=$('#sw');let st=null;
 const saved=store.get('swpos');if(saved){try{const p=JSON.parse(saved);sw.style.top=p.top;sw.style.bottom='auto';sw.classList.toggle('left',!!p.left)}catch(e){}}
 sw.addEventListener('pointerdown',e=>{const r=sw.getBoundingClientRect(),pr=sw.offsetParent?sw.offsetParent.getBoundingClientRect():{top:0,left:0,width:innerWidth,height:innerHeight};
  st={y:e.clientY,x:e.clientX,top:r.top-pr.top,moved:false,pr,scale:pr.height/(sw.offsetParent?sw.offsetParent.offsetHeight:innerHeight)||1,target:e.target.closest('button')};});
 addEventListener('pointermove',e=>{if(!st)return;const dy=e.clientY-st.y,dx=e.clientX-st.x;if(!st.moved&&Math.hypot(dx,dy)<7)return;
  if(!st.moved){st.moved=true;sw.classList.add('drag');try{sw.setPointerCapture(e.pointerId)}catch(_){}}
  const H=st.pr.height/st.scale,h=sw.offsetHeight;let top=(st.top+dy)/st.scale;top=Math.max(54,Math.min(H-h-20,top));sw.style.top=top+'px';sw.style.bottom='auto';
  sw.classList.toggle('left',e.clientX<st.pr.left+st.pr.width/2);});
 addEventListener('pointerup',()=>{if(!st)return;const s=st;st=null;sw.classList.remove('drag');
  if(s.moved){store.set('swpos',JSON.stringify({top:sw.style.top,left:sw.classList.contains('left')}));return}
  if(!s.target)return;if(s.target.id==='swWho')switchTo(other(ACTIVE));else if(s.target.id==='swMenu')openMenu();});
 $('#swWho').addEventListener('click',e=>{if(e.detail===0)switchTo(other(ACTIVE))});$('#swMenu').addEventListener('click',e=>{if(e.detail===0)openMenu()});
 addEventListener('pointercancel',()=>{st=null;sw.classList.remove('drag')});}

/* two ways to explore: an empty world from the very first screen, or a lived-in one */
function clearSeen(){VISITED.coach.clear();VISITED.golfer.clear();UNSEEN={coach:0,golfer:0};progress()}
function startFresh(){clearState();blankWorld();clearSeen();document.body.classList.add('fresh');APPS.coach.reset('c.welcome');APPS.golfer.reset('g.start');store.set('mode','fresh');switchTo('coach',true);paintSwitcher();paintCC()}
function loadSample(quiet){clearState();FRESH=false;seed();clearSeen();document.body.classList.remove('fresh');APPS.coach.reset('c.today');APPS.golfer.reset('g.home');store.set('mode','sample');paintSwitcher();paintCC()}
/* ---------- saved on this device ----------
   Everything in S (rounds, reviews, yardages, settings, a round in progress) plus courses added from a scorecard is kept in
   localStorage, so new data feeds every analysis after a reload. Bump DATA_V when the shape of S changes. */
const DATA_V='1',SKEY='forev2.state';let lastSaved='';
function saveState(){try{const base=COURSES.length,extra=COURSES.filter(c=>c._user);const j=JSON.stringify({v:DATA_V,S,courses:extra});if(j===lastSaved)return;localStorage.setItem(SKEY,j);lastSaved=j}catch(e){}}
function loadState(){try{const raw=localStorage.getItem(SKEY);if(!raw)return false;const o=JSON.parse(raw);if(!o||o.v!==DATA_V||!o.S)return false;
 const fresh=S;S=Object.assign({},fresh,o.S);e5Fix();idFix();if(S.rds&&S.rds.sk)extraSample(S.rds.sk);try{puttMigrate(S)}catch(e){}(o.courses||[]).forEach(c=>{if(!COURSES.find(x=>x.n===c.n))COURSES.push(c)});lastSaved=raw;return true}catch(e){return false}}
function clearState(){try{localStorage.removeItem(SKEY)}catch(e){}lastSaved=''}
function boot(){
 const restored=store.get('mode')!=='fresh'&&loadState();
 APPS.coach=new App('coach',$('#app-coach'));APPS.golfer=new App('golfer',$('#app-golfer'));
 APPS.coach.reset('c.today');APPS.golfer.reset('g.home');buildGuide();
 $('.swap').innerHTML=ic('flip',12,2.4);$('#swMenu').innerHTML=ic('more',20,2.2);$('#dmx').innerHTML=ic('x',18,2.2);
 $('#pick').innerHTML=`<button class="fresh" data-fresh><span class="face">${ic('flag',22,2.2)}</span><span><b>Start from scratch</b><span>Sign up as the coach, invite your student, and watch the app fill up as you use it</span></span><span class="go">${ic('chev',20,2.4)}</span></button><div class="or">or explore with sample data</div>`+['coach','golfer'].map(r=>`<button data-pick="${r}"><span class="face">${PEOPLE[r].face}</span><span><b>${r==='coach'?'I’m the coach':'I’m the golfer'}</b><span>${PEOPLE[r].name} · ${PEOPLE[r].desc.charAt(0).toLowerCase()+PEOPLE[r].desc.slice(1)}</span></span><span class="go">${ic('chev',20,2.4)}</span></button>`).join('');
 $('#pick').onclick=e=>{if(e.target.closest('[data-fresh]')){store.set('seen2','1');$('#intro').classList.add('hide');startFresh();return}const b=e.target.closest('[data-pick]');if(!b)return;loadSample(true);switchTo(b.dataset.pick,true);store.set('seen2','1');$('#intro').classList.add('hide');setTimeout(()=>{label(`Tap to be ${PEOPLE[other(ACTIVE)].name}`);$('#swWho').classList.add('pulse')},500)};
 $('#gofresh').onclick=()=>{closeMenu();setTimeout(()=>{startFresh();APPS.coach.toast('Fresh start · no data')},250)};
 $('#gosample').onclick=()=>{closeMenu();setTimeout(()=>{loadSample();APPS[ACTIVE].toast('Sample data loaded')},250)};
 $('#ccpick').innerHTML=Object.entries(REG).map(([k,r])=>`<button class="pill sm" data-cc="${k}">${r.f} ${r.n}</button>`).join('');
 $('#ccpick').onclick=e=>{const b=e.target.closest('[data-cc]');if(!b)return;setCoachCountry(b.dataset.cc);paintCC();APPS.coach.refresh();APPS.golfer.refresh();APPS[ACTIVE].toast('Chiragh now coaches in '+REG[b.dataset.cc].n)};
 paintCC();
 $('#roles').onclick=e=>{const b=e.target.closest('[data-role]');if(!b)return;closeMenu();setTimeout(()=>switchTo(b.dataset.role),220)};
 $('#dm').addEventListener('click',e=>{if(e.target.closest('[data-dmclose]'))closeMenu()});
 $('#rev').onclick=()=>{REVEAL=!REVEAL;$('#rev').classList.toggle('on',REVEAL);$$('.phone').forEach(p=>p.classList.toggle('reveal',REVEAL))};
 const rs=$('#resetall');if(rs){const o=rs.onclick;rs.onclick=()=>{clearState();o();paintCC();UNSEEN={coach:0,golfer:0};paintSwitcher();closeMenu();APPS[ACTIVE].toast('Demo data reset')}}
 mountSwitcher();
 // on full-screen tools (analyser, compare, studio, camera) tuck the switcher up over the video so it never covers the controls
 setInterval(()=>{const ls=$('#app-'+ACTIVE).querySelectorAll('.layer');const t=ls[ls.length-1];$('#sw').classList.toggle('tuck',!!t&&t.classList.contains('lv-full'))},250);
 const r0=new URLSearchParams(location.search).get('as')||store.get('role')||'coach';switchTo(r0==='golfer'?'golfer':'coach',true);paintSwitcher();
 const q=new URLSearchParams(location.search);
 if(q.get('fresh')!==null||(!q.get('as')&&store.get('mode')==='fresh')){startFresh();if(q.get('as')==='golfer')switchTo('golfer',true)}
 if(store.get('seen2')||q.get('as')||q.get('fresh')!==null)$('#intro').classList.add('hide');
 addEventListener('resize',fit);fit();
 setInterval(saveState,2000);addEventListener('pagehide',saveState);document.addEventListener('visibilitychange',()=>{if(document.hidden)saveState()});if(restored)setTimeout(()=>{APPS.coach.refresh();APPS.golfer.refresh()},0);
 addEventListener('keydown',e=>{if(e.target.closest('input,textarea'))return;
  if(e.key==='Escape'){if($('#dm').classList.contains('open')){closeMenu();return}const a=APPS[ACTIVE];if(a.stack.length>1)a.back()}
  if(e.key==='s'||e.key==='S')switchTo(other(ACTIVE));if(e.key==='m'||e.key==='M')openMenu();});
}
boot();
window.__fore={APPS,get S(){return S}};
