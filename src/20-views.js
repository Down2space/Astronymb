// ================= VIEWS =================
const VIEWS=['today','learn','people','ask','me','library','sky','void'];
let view='today';
function showView(v,scroll=true){
  if(!VIEWS.includes(v))v='today';
  view=v;document.body.dataset.view=v;if(v!=='sky')try{stopAR()}catch(e){}
  document.querySelectorAll('[data-view-go]').forEach(b=>b.classList.toggle('on',b.dataset.viewGo===v||(v==='library'&&b.dataset.viewGo==='learn')));
  if(v==='today')renderToday();
  if(v==='people')renderPeople();
  if(v==='sky')renderSky();
  if(v==='void')renderVoid();
  if(v==='me')renderAccount();
  if(v==='ask')renderIndex();
  try{localStorage.setItem('astro-view',v)}catch(e){}
  if(scroll)window.scrollTo({top:0,behavior:'instant'});
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-view-go]');if(b){e.preventDefault();showView(b.dataset.viewGo)}});

// ================= SHARED ASTRO HELPERS =================
const PERSONAL=['Sun','Moon','Mercury','Venus','Mars'];
const PROLE={Sun:'core self',Moon:'emotional needs',Mercury:'mind and way of talking',Venus:'way of loving and what they value',Mars:'drive and desire',Jupiter:'generosity and faith',Saturn:'sense of duty and limits',Uranus:'need for freedom',Neptune:'dreams and ideals',Pluto:'intensity and power','North Node':'path of growth',Ascendant:'outward style'};
const ASPECTS=[[0,'conjunct','merge'],[60,'sextile','support each other'],[90,'square','challenge each other'],[120,'trine','flow easily together'],[180,'opposite','mirror and pull against each other']];
const HARD=new Set(['Saturn','Mars','Pluto']);
function sep(a,b){let d=Math.abs(norm(a)-norm(b));return d>180?360-d:d}
function findAspect(a,b,orbs){const d=sep(a,b);for(const[ang,name,verb]of ASPECTS){const orb=orbs[ang]??6;if(Math.abs(d-ang)<=orb)return{ang,name,verb,exact:Math.abs(d-ang),orb}}return null}
function aspectClass(asp,p1,p2){if(asp.ang===120||asp.ang===60)return'flow';if(asp.ang===90||asp.ang===180)return'friction';return(HARD.has(p1)||HARD.has(p2))?'intense':'flow'}
function placeName(p){return p.n}
function computeFor(p){
  if(!p||!p.date)return{num:null,chart:null};
  let num=null,chart=null;
  try{num=p.name&&letters(p.name)?numerology(p.name,p.now,p.date,p.heb):null}catch(e){}
  try{if(p.unk||p.time){let place;if(p.city==='custom'){const la=parseFloat(p.lat),lo=parseFloat(p.lon),of=parseFloat(p.off);if(![la,lo,of].some(isNaN))place={lat:la,lon:lo,off:of}}else{const c=CITIES[+p.city||0];place={lat:c[1],lon:c[2],tz:c[3]}}if(place)chart=chart_(p,place)}}catch(e){}
  return{num,chart};
}
function chart_(p,place){return chart(p.date,p.time,!!p.unk,place)}
function pointsOf(c){if(!c)return[];const pts=c.pos.filter(p=>p.b).map(p=>({n:p.n,lon:p.lon,g:p.g,s:p.s}));if(c.asc!=null)pts.push({n:'Ascendant',lon:c.asc,g:'AC',s:null});return pts}
const PHASES=['New Moon','Waxing crescent','First quarter','Waxing gibbous','Full Moon','Waning gibbous','Last quarter','Waning crescent'];
const PHASE_TIP=['Plant intentions; begin quietly.','Build on what you started.','Act and push through resistance.','Refine and adjust.','Culmination: see clearly, celebrate, release.','Share what you have learned.','Let go of what is not working.','Rest, reflect, prepare for the next cycle.'];
function nowSky(date){const A=window.Astronomy;const t=A.MakeTime(date),t2=A.MakeTime(new Date(date.getTime()+86400000));return PL.filter(p=>p.b).map(p=>{const lon=A.Ecliptic(A.GeoVector(p.b,t,true)).elon,lon2=A.Ecliptic(A.GeoVector(p.b,t2,true)).elon;let dl=lon2-lon;if(dl>180)dl-=360;if(dl<-180)dl+=360;return{...p,lon,rx:p.b!=='Sun'&&p.b!=='Moon'&&dl<0,speed:dl}})}
function moonPhase(date){const ang=window.Astronomy.MoonPhase(date);return{ang,i:Math.floor(((ang+22.5)%360)/45),illum:Math.round((1-Math.cos(ang*Math.PI/180))/2*100)}}
function hebDate(d){try{return new Intl.DateTimeFormat('en-u-ca-hebrew',{day:'numeric',month:'long',year:'numeric'}).format(d)}catch(e){return''}}
function omerDayOf(d){try{const p=Object.fromEntries(new Intl.DateTimeFormat('en-u-ca-hebrew',{day:'numeric',month:'long'}).formatToParts(d).map(x=>[x.type,x.value]));const m=p.month,day=+p.day;if(m==='Nisan'&&day>=16)return day-15;if(m==='Iyar')return 15+day;if(m==='Sivan'&&day<=5)return 44+day;return 0}catch(e){return 0}}
const WEEKDAY_SEF=[['Sun','tiferet'],['Moon','yesod'],['Mars','gevurah'],['Mercury','hod'],['Jupiter','chesed'],['Venus','netzach'],['Saturn','binah']];
const PDAY={1:'Start something. Take the first step yourself.',2:'Cooperate, listen and be patient.',3:'Express yourself: talk, write, create, enjoy.',4:'Work steadily and get organized.',5:'Expect change; stay flexible and try something new.',6:'Care for home, family and people who need you.',7:'Reflect, study and spend time alone.',8:'Focus on goals, money and responsibility.',9:'Finish, forgive and let go.'};
function personalNums(p,d){if(!p||!p.date)return null;const[,m,dd]=p.date.split('-').map(Number);const y=d.getFullYear(),cm=d.getMonth()+1,cd=d.getDate();const py=red(red(m).v+red(dd).v+red(y).v,false).v,pm=red(py+red(cm).v,false).v,pd=red(pm+red(cd).v,false).v;return{py,pm,pd}}
function universalDay(d){return red(digsum(`${d.getFullYear()}${d.getMonth()+1}${d.getDate()}`),false).v}
const TTHEME={Sun:'focus and vitality',Moon:'mood and feelings',Mercury:'thinking, talks and messages',Venus:'love, pleasure and money',Mars:'energy, drive and conflict',Jupiter:'growth and opportunity',Saturn:'tests, limits and responsibility',Uranus:'surprises and change',Neptune:'dreams, intuition and confusion',Pluto:'deep change and power'};
const TVERB={0:'activates',60:'opens a door for',90:'pressures',120:'supports',180:'confronts'};
const TADVICE={flow:'A good day to lean into this.',friction:'Go gently; use the tension to grow rather than fight.',intense:'Strong energy today: notice it and use it with care.'};
function transitsFor(chart,date){
  if(!chart)return[];const sky=nowSky(date),natal=pointsOf(chart).filter(p=>p.n!=='North Node');
  const ORB={Moon:3,Sun:2,Mercury:2,Venus:2,Mars:2,Jupiter:2,Saturn:2,Uranus:1.5,Neptune:1.5,Pluto:1.5};const W={Moon:1,Sun:2,Mercury:2,Venus:2,Mars:3,Jupiter:3,Saturn:4,Uranus:4,Neptune:4,Pluto:4};
  const out=[];sky.forEach(t=>natal.forEach(n=>{const o=ORB[t.n];const a=findAspect(t.lon,n.lon,{0:o,60:o*.8,90:o,120:o,180:o});if(a){const cls=aspectClass(a,t.n,n.n);out.push({t,n,a,cls,score:W[t.n]*(1-a.exact/(o+.01))*(PERSONAL.includes(n.n)||n.n==='Ascendant'?1.5:1)})}}));
  return out.sort((x,y)=>y.score-x.score);
}
function transitText(x){return `${x.t.g}︎ Transiting ${x.t.n} ${x.a.name} your ${x.n.n==='Ascendant'?'Rising sign':'natal '+x.n.n}`}
// Concrete "how to use it" advice: what the moving planet asks for x which part of you it touches.
const NAREA={Sun:'what you want for yourself',Moon:'how you feel and what comforts you',Mercury:'your plans, messages and conversations',Venus:'your relationships, money and the things you enjoy',Mars:'your goals, workouts and what you want to go after',Jupiter:'your big plans, learning and beliefs',Saturn:'your responsibilities, rules and long-term goals',Uranus:'the parts of life where you want more freedom',Neptune:'your creativity, dreams and spiritual practice',Pluto:'what you want to change deep down','North Node':'the direction you want to grow in',Ascendant:'how you come across to others'};
const NDO={Sun:'start something that is yours alone, or ask for the spotlight on your work',Moon:'cook, rest at home, call family, or tell someone how you really feel',Mercury:'send the message, have the talk, write ideas down, or study',Venus:'plan a date, make something beautiful, or sort out a money decision',Mars:'work out, or tackle the hardest task on your list first',Jupiter:'sign up for a class, plan a trip, or say yes to an offer',Saturn:'make a schedule, do the paperwork, or set a clear boundary',Uranus:'try something new or change up a routine that bores you',Neptune:'make art or music, meditate, or write down your dreams',Pluto:'clear out clutter, drop a bad habit, or have the deep, honest talk','North Node':'take one small step toward the life you want to grow into',Ascendant:'refresh your look, introduce yourself, or take the lead'};
const NAVOID={Sun:"don't take criticism personally; pick one goal and stick with it",Moon:"give yourself quiet time, eat and sleep well, and don't decide big things while upset",Mercury:"double-check messages, wait before replying, and don't sign anything in a hurry",Venus:"skip impulse buys and don't test people; say what you need kindly",Mars:"burn off anger with exercise, don't pick fights, and don't rush (accidents happen)",Jupiter:"don't overcommit or overspend; shrink big plans to what's realistic",Saturn:"break heavy tasks into small steps and accept some delays",Uranus:"expect plans to change, and don't quit things on impulse",Neptune:"get the facts before you trust a promise, and avoid escaping into scrolling or substances",Pluto:"don't try to control others; let go of what's already ending",'North Node':"old habits will pull at you; choose the option that helps you grow",Ascendant:"people may misread you, so be clear and don't overreact"};
const TFLOW={Sun:'Put your energy into',Moon:'Follow your gut about',Mercury:'Think and talk through',Venus:'Bring warmth and enjoyment into',Mars:'Take action on',Jupiter:'Aim bigger with',Saturn:'Build something lasting with',Uranus:'Experiment with',Neptune:'Use your imagination on',Pluto:'Go deep with'};
const TFRIC={Sun:"Don't let pride drive",Moon:"Don't let moods run",Mercury:'Be careful with your words around',Venus:"Don't let wanting things cloud",Mars:'Slow down and avoid fights over',Jupiter:"Don't overdo",Saturn:'Be patient with delays in',Uranus:'Expect surprises in',Neptune:'Check the facts about',Pluto:"Don't force or try to control"};
function txAdvice(x){const t=x.t.n,n=x.n.n,area=NAREA[n]||'your life',easy=['Sun','Moon','Mercury','Venus','Jupiter'].includes(t);
  if(x.cls==='flow')return `How to use it: ${TFLOW[t]||'Work with'} ${area}. For example: ${NDO[n]||'take one small step'}.`;
  if(x.cls==='friction')return `How to handle it: ${TFRIC[t]||'Go easy with'} ${area}. For example: ${NAVOID[n]||'slow down'}.`;
  return `This one is strong, so use it on purpose: ${(TFLOW[t]||'work with').toLowerCase()} ${area}. For example: ${easy?(NDO[n]||'take one small step'):(NAVOID[n]||'slow down')}.`}
function transitMeaning(x){return `${['Sun','Moon'].includes(x.t.n)?'The ':''}${x.t.n}'s theme of ${TTHEME[x.t.n]} ${TVERB[x.a.ang]} your ${PROLE[x.n.n]||'self'}. ${txAdvice(x)}`}

// ================= TODAY =================
let todayDate=new Date();
function myProfile(){return store.get(KEY)}
function renderToday(){
  const el=$('todayout');if(!el)return;const d=todayDate,p=myProfile(),{chart}=computeFor(p);
  const sky=nowSky(d),moon=sky[1],ph=moonPhase(d),wd=WEEKDAY_SEF[d.getDay()],sef=byId[wd[1]],pn=personalNums(p,d),ud=universalDay(d),om=omerDayOf(d),rx=sky.filter(s=>s.rx);
  const tr=transitsFor(chart,d).slice(0,5);
  const dstr=d.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'});
  const wkd=d.toLocaleDateString(undefined,{weekday:'long'}),md=d.toLocaleDateString(undefined,{month:'long',day:'numeric'});
  let h=`<div class="today-head"><div><div class="hebd">${esc(hebDate(d))}</div><h1 class="dateh">${esc(wkd)}<br>${esc(md)}</h1><div class="dsub">${pn?`Personal day ${pn.pd} · `:''}the Moon in ${SIGNS[signOf(moon.lon)].n}</div></div><div class="row daynav"><button class="btn ghost small" data-day="-1">‹ Yesterday</button><button class="btn ghost small" data-day="0">Today</button><button class="btn ghost small" data-day="1">Tomorrow ›</button></div></div>`;
  const DP=dailyParts(p,d);
  h+=DP.hero+DP.word;
  h+=horoscopeBlock(p,d,'You','hz');
  h+=DP.ins;
  h+=cyclesCard(DP.D);
  const more=(id,t,sub,body,open)=>`<details class="more" data-more="${id}"${open?' open':''}><summary><span class="mt">${t}</span><span class="ms">${sub}</span></summary><div class="mb">${body}</div></details>`;
  h+=`<div class="moreh lbl">More for today</div>`;
  h+=more('plans','Your plans','Tell the stars what you\u2019re doing',DP.plans);
  h+=more('houses','Through the Houses','Love, work, friends, home, body, spirit',DP.houses);
  h+=more('hours','Hour by hour','Planetary hours and Moon windows',DP.hours);
  {let x='';const _h=h;h='';
  // transits
  h+=`<p class="note" style="margin-top:0">Each card is a ${tl('transit')}: a planet in today's sky making an angle to a planet in your birth chart. Tap a card to see what it means and why.</p>`;
  if(!chart)h+=`<div class="empty">Add your birth date, time and city in <button class="term" data-view-go="me">Me</button> to see how today's planets touch your chart.</div>`;
  else if(!tr.length)h+=`<p>A quiet sky for you today: no close contacts between the moving planets and your chart.</p>`;
  else h+=`<div class="trlist">${tr.map(x=>`<div class="tr ${x.cls} tap" data-tx="${txTag(x,chart,'your',d)}" role="button" tabindex="0"><div class="trh">${esc(transitText(x))}</div><p>${esc(transitMeaning(x))}</p><div class="note">${x.a.exact.toFixed(1)}° from exact · ${x.cls==='flow'?'easy':x.cls==='friction'?'challenging':'intense'}<span class="why">Why? ›</span></div></div>`).join('')}</div>`;
  x=h;h=_h;h+=more('transits','Your transits','Each planet touching your chart today',x)}
  {const _h=h;h='';
  h+=`<div class="tgrid">`;
  // moon card
  h+=`<div class="card tc"><div class="note">The Moon</div><div class="moonrow">${moonSvg(ph.ang)}<div><h3>${PHASES[ph.i]}</h3><p style="margin:2px 0">${tl('p-moon','Moon')} in ${tl('z-'+SIGNS[signOf(moon.lon)].n.toLowerCase(),SIGNS[signOf(moon.lon)].g+VS+' '+SIGNS[signOf(moon.lon)].n)} · ${ph.illum}% lit</p><p class="note" style="margin:0">${PHASE_TIP[ph.i]}</p></div></div></div>`;
  // numbers
  h+=`<div class="card tc"><div class="note">Today's numbers</div>${pn?`<div class="pnums"><div><b>${pn.pd}</b><span>Personal day</span></div><div><b>${pn.pm}</b><span>Personal month</span></div><div><b>${pn.py}</b><span>Personal year</span></div></div><p style="margin:8px 0 0">${PDAY[pn.pd]}</p>`:`<p>Add your birth date in ${'<button class="term" data-view-go="me">Me</button>'} to see your personal day.</p>`}<p class="note" style="margin:6px 0 0">Universal day ${ud}: ${tl('n-'+ud,NM[ud][0])}.</p></div>`;
  // tree of the day
  h+=`<div class="card tc"><div class="note">On the Tree today</div><div class="row" style="gap:12px;align-items:center"><div class="heb" style="font-size:44px">${sef.he}</div><div><h3>${tl(sef.id)}</h3><div class="note">${d.toLocaleDateString(undefined,{weekday:'long'})} belongs to ${tl('p-'+wd[0].toLowerCase(),wd[0])}</div></div></div><p style="margin:8px 0 0">${sef.practice}</p>${om?`<p style="margin:8px 0 0"><b>Omer day ${om}:</b> ${tl(LOWER[(om-1)%7])} within ${tl(LOWER[Math.floor((om-1)/7)])}.</p>`:''}</div>`;
  h+=`</div>`;
  h+=`<div style="margin-top:22px">${skyOverview(p,d,'You')}</div><p style="margin:12px 0"><button class="btn" data-view-go="sky">See the planets in the sky above you ›</button></p>`;
  h+=`<h3 style="margin-top:22px">The sky right now</h3><div class="scroll"><table><thead><tr><th></th><th>Planet</th><th>Sign</th><th>Degree</th></tr></thead><tbody>${sky.map(s=>`<tr><td class="g">${s.g}${VS}</td><td>${tl(pkey(s),s.n)}${s.rx?' '+tl('retrograde','℞'):''}</td><td>${tl(zkey(signOf(s.lon)),SIGNS[signOf(s.lon)].g+VS+' '+SIGNS[signOf(s.lon)].n)}</td><td>${fmt(s.lon)}</td></tr>`).join('')}</tbody></table></div>`;
  if(rx.length)h+=`<p class="note">Retrograde today: ${rx.map(r=>r.n).join(', ')}.</p>`;
  h+=housesGuide(chart);
  const x=h;h=_h;h+=more('sky','The sky and your numbers','The Moon, numbers, the Tree, every planet',x)}
  h+=`<div class="card" style="margin-top:22px" id="notifcard"></div>`;
  h+=`<p class="note" style="margin-top:16px">Planet positions are calculated on your phone from astronomical data. Readings are symbolic prompts for reflection, not predictions.</p>`;
  el.innerHTML=h;renderNotifCard();el.querySelectorAll('details.more').forEach(dt=>dt.addEventListener('toggle',()=>{if(dt.open&&dt.dataset.more==='hours')try{scrollHoursToNow()}catch(e){}}));try{fillArt()}catch(e){}
}
function moonSvg(ang){const r=26,c=30,k=Math.cos(ang*Math.PI/180),waxing=ang<180;const rx=Math.abs(k)*r;const lit=`M${c} ${c-r} A${r} ${r} 0 0 ${waxing?1:0} ${c} ${c+r} A${rx} ${r} 0 0 ${(k>0)===waxing?0:1} ${c} ${c-r}Z`;return `<svg viewBox="0 0 60 60" width="60" height="60" aria-hidden="true"><circle cx="${c}" cy="${c}" r="${r}" fill="var(--panel2)" stroke="var(--line)"/><path d="${lit}" fill="#e8e1d2"/></svg>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-day]');if(!b)return;const n=+b.dataset.day;todayDate=n===0?new Date():new Date(todayDate.getTime()+n*86400000);renderToday()});

// ---- daily notifications ----
const NKEY='astro-notif';
function notifPrefs(){return store.get(NKEY)||{on:false,time:'08:00'}}
function dailyLine(d){const p=myProfile(),{chart}=computeFor(p),pn=personalNums(p,d),moon=nowSky(d)[1],wd=WEEKDAY_SEF[d.getDay()],tr=transitsFor(chart,d)[0];
  const title=`${byId[wd[1]].n} day${pn?` · Personal day ${pn.pd}`:''} · Moon in ${SIGNS[signOf(moon.lon)].n}`;
  const body=tr?`${transitText(tr).replace(/^\S+\s/,'')}. ${txAdvice(tr)}`:(pn?PDAY[pn.pd]:byId[wd[1]].practice);return{title,body}}
async function scheduleDaily(){
  const pr=notifPrefs();if(!window.Capacitor?.isNativePlatform?.())return false;
  try{const pend=await LocalNotifications.getPending();if(pend.notifications.length)await LocalNotifications.cancel({notifications:pend.notifications.map(n=>({id:n.id}))});
    if(!pr.on)return true;const perm=await LocalNotifications.requestPermissions();if(perm.display!=='granted')return false;
    const[hh,mm]=pr.time.split(':').map(Number);const list=[];for(let i=0;i<10;i++){const d=new Date();d.setDate(d.getDate()+i);d.setHours(hh,mm,0,0);if(d<=new Date())continue;const{title,body}=dailyLine(d);list.push({id:1000+i,title,body,schedule:{at:d,allowWhileIdle:true}})}
    await LocalNotifications.schedule({notifications:list});return true}catch(e){console.warn(e);return false}
}
function renderNotifCard(){const c=$('notifcard');if(!c)return;const pr=notifPrefs(),native=!!window.Capacitor?.isNativePlatform?.();
  c.innerHTML=`<h3 style="margin-bottom:6px">Daily reading</h3><p class="note" style="margin-top:0">${native?'A notification each morning with your day: the Moon, your personal day and your strongest planet contact.':'Daily notifications work in the Android app.'}</p><div class="row"><label class="chk"><input type="checkbox" id="nfon" ${pr.on?'checked':''} ${native?'':'disabled'}> Remind me every day at</label><input type="time" id="nftime" value="${pr.time}" style="width:auto" ${native?'':'disabled'}></div><div class="note" id="nfstat"></div>`;
  const save=async()=>{const np={on:$('nfon').checked,time:$('nftime').value||'08:00'};store.set(NKEY,np);const ok=await scheduleDaily();$('nfstat').textContent=np.on?(ok?'Scheduled for the next 10 days. Opening the app keeps it going.':'Notifications are blocked; allow them in Android settings.'):'Daily reminders are off.'};
  $('nfon').addEventListener('change',save);$('nftime').addEventListener('change',save);
}
