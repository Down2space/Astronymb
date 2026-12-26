// ================= CLOUD (Firebase) =================
const CLOUD_ON=!!(FIREBASE_CONFIG&&FIREBASE_CONFIG.apiKey&&FIREBASE_CONFIG.apiKey!=='REPLACE_ME');
let fbApp=null,auth=null,db=null,me=null,meDoc=null,friendDocs={},incoming=[],outgoing=[],unsubs=[];
if(CLOUD_ON){
  try{fbApp=initializeApp(FIREBASE_CONFIG);try{auth=initializeAuth(fbApp,{persistence:indexedDBLocalPersistence})}catch(e){auth=getAuth(fbApp)}db=getFirestore(fbApp);
    onAuthStateChanged(auth,u=>{me=u;unsubs.forEach(f=>f());unsubs=[];meDoc=null;friendDocs={};incoming=[];outgoing=[];if(u)startCloud();refreshSocial()})}catch(e){console.warn('Firebase init failed',e)}
}
const CODE_ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function newCode(){let s='';const a=new Uint32Array(6);crypto.getRandomValues(a);a.forEach(n=>s+=CODE_ABC[n%CODE_ABC.length]);return s}
function sharePrefs(){return store.get('astro-share')??true}
async function startCloud(){
  const ref=doc(db,'users',me.uid);let snap=await getDoc(ref);
  if(!snap.exists()){let code;for(let i=0;i<5;i++){code=newCode();const c=await getDoc(doc(db,'codes',code));if(!c.exists())break}
    await setDoc(doc(db,'codes',code),{uid:me.uid});
    const lp=myProfile();await setDoc(ref,{name:me.displayName||(lp?.name||'').split(' ')[0]||'Friend',code,profile:sharePrefs()&&lp?.date?lp:null,friends:[],created:serverTimestamp()});snap=await getDoc(ref)}
  meDoc=snap.data();
  const privRef=doc(db,'users',me.uid,'private','profile');let priv=null;try{const ps=await getDoc(privRef);priv=ps.exists()?ps.data().profile:null}catch(e){console.warn(e)}
  const cloudP=(priv&&priv.date)?priv:meDoc.profile;if(cloudP&&cloudP.date&&!myProfile()){store.set(KEY,cloudP);fillForm(cloudP);compute(cloudP,false)}
  else if(myProfile()?.date&&!(priv&&priv.date))try{await setDoc(privRef,{profile:myProfile(),updated:serverTimestamp()})}catch(e){console.warn(e)}
  unsubs.push(onSnapshot(ref,s=>{meDoc=s.data();loadFriends()}));
  unsubs.push(onSnapshot(query(collection(db,'requests'),where('to','==',me.uid)),s=>{incoming=s.docs.map(d=>({id:d.id,...d.data()}));refreshSocial()}));
  unsubs.push(onSnapshot(query(collection(db,'requests'),where('from','==',me.uid)),async s=>{outgoing=s.docs.map(d=>({id:d.id,...d.data()}));
    for(const r of outgoing.filter(r=>r.status==='accepted')){try{await updateDoc(ref,{friends:arrayUnion(r.to)});await deleteDoc(doc(db,'requests',r.id))}catch(e){console.warn(e)}}
    refreshSocial()}));
}
async function loadFriends(){if(!meDoc)return;const ids=meDoc.friends||[];const out={};await Promise.all(ids.map(async id=>{try{const s=await getDoc(doc(db,'users',id));out[id]=s.exists()?s.data():{name:'Unknown',gone:true}}catch(e){out[id]={name:'Waiting',waiting:true}}}));friendDocs=out;refreshSocial()}
function refreshSocial(){if(view==='people')renderPeople();if(view==='me')renderAccount();updateBadge()}
function updateBadge(){const b=document.querySelector('[data-view-go="people"] .badge');const n=incoming.filter(r=>r.status==='pending').length;if(b){b.textContent=n||'';b.hidden=!n}}
window.onProfileSaved=async p=>{if(CLOUD_ON&&me&&meDoc){try{await setDoc(doc(db,'users',me.uid,'private','profile'),{profile:p,updated:serverTimestamp()});await updateDoc(doc(db,'users',me.uid),{profile:sharePrefs()?p:null})}catch(e){console.warn(e)}}if(window.Capacitor?.isNativePlatform?.())scheduleDaily()};
window.onProfileComputed=()=>{if(view==='today')renderToday()};
const UNAME=/^[a-z0-9_.]{3,20}$/;
const cleanName=v=>String(v||'').trim().replace(/^@/,'').toLowerCase();
async function findUid(input){const raw=String(input||'').trim();if(!raw)throw new Error('Type a username or friend code.');
  const code=raw.toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(!raw.startsWith('@')&&code.length===6){const c=await getDoc(doc(db,'codes',code));if(c.exists())return c.data().uid}
  const n=cleanName(raw);if(UNAME.test(n)){const u=await getDoc(doc(db,'usernames',n));if(u.exists())return u.data().uid}
  throw new Error('No one has that username or code. Check the spelling and try again.')}
async function addFriendByCode(input){
  const uid=await findUid(input);if(uid===me.uid)throw new Error("That's you.");if((meDoc.friends||[]).includes(uid))throw new Error('You are already friends.');
  if(outgoing.some(r=>r.to===uid&&r.status==='pending'))throw new Error('Request already sent.');
  await addDoc(collection(db,'requests'),{from:me.uid,to:uid,fromName:(meDoc.username?'@'+meDoc.username+' · ':'')+(meDoc.name||'Friend'),status:'pending',created:serverTimestamp()});
}
async function claimUsername(raw){const n=cleanName(raw);if(!UNAME.test(n))throw new Error('Use 3 to 20 letters, numbers, dots or underscores.');
  const old=meDoc&&meDoc.username;if(old===n)return n;
  await runTransaction(db,async tx=>{const ref=doc(db,'usernames',n);const s=await tx.get(ref);if(s.exists()&&s.data().uid!==me.uid)throw new Error('That username is taken. Try another.');
    tx.set(ref,{uid:me.uid});if(old)tx.delete(doc(db,'usernames',old));tx.update(doc(db,'users',me.uid),{username:n})});return n}
async function acceptReq(r){await updateDoc(doc(db,'requests',r.id),{status:'accepted'});await updateDoc(doc(db,'users',me.uid),{friends:arrayUnion(r.from)})}
async function declineReq(r){await deleteDoc(doc(db,'requests',r.id))}
async function removeFriend(uid){await updateDoc(doc(db,'users',me.uid),{friends:arrayRemove(uid)})}

// ================= LOCAL PEOPLE =================
const LPKEY='astro-people';
function localPeople(){return store.get(LPKEY)||[]}
function saveLocalPeople(a){store.set(LPKEY,a)}
function allPeople(){
  const list=[];const mp=myProfile();if(mp&&mp.date)list.push({id:'me',name:'You',p:mp,kind:'me'});
  Object.entries(friendDocs).forEach(([id,f])=>{if(f.profile&&f.profile.date)list.push({id:'f:'+id,name:f.name||'Friend',p:f.profile,kind:'friend'})});
  localPeople().forEach((x,i)=>list.push({id:'l:'+i,name:x.label||x.name||'Someone',p:x,kind:'local'}));
  return list;
}

// ================= COMPARE =================
const PAIRNOTE={'Sun-Moon':"A classic sign of understanding: one person's core self meets the other's emotional needs.",'Moon-Moon':'Your emotional rhythms and what each of you needs to feel safe.','Mars-Venus':'Attraction and chemistry.','Mercury-Mercury':'How you talk, argue and understand each other.','Sun-Sun':'Your basic identities and wills.','Venus-Venus':'What you both enjoy and value.','Mars-Mars':'How your drives meet: teamwork or competition.','Saturn-Sun':'Commitment and responsibility, sometimes heaviness or criticism.','Moon-Saturn':'Loyalty and stability, sometimes emotional coolness.','Saturn-Venus':'Serious, lasting affection that can feel restrained.','Jupiter-Sun':'Encouragement: one helps the other grow.','Jupiter-Moon':'Kindness and emotional generosity.','Jupiter-Venus':'Shared joy and generosity.','Moon-Venus':'Tenderness and affection.','Sun-Venus':'Admiration and warmth.','Mars-Sun':'Energy and motivation, sometimes clashes of will.','Mars-Moon':'Passion that can turn into irritation.','Ascendant-Sun':'A strong first impression and sense of recognition.','Ascendant-Moon':'Comfort in each other\'s presence.','Mercury-Moon':'Talking about feelings comes naturally, or touches nerves.','Pluto-Venus':'Deep, consuming attraction.','Pluto-Sun':'Transformation; power issues to watch.'};
const pairKey=(a,b)=>[a,b].sort().join('-');
const PW={Sun:3,Moon:3,Venus:2.5,Mars:2.5,Mercury:2,Ascendant:2.5,Jupiter:1.5,Saturn:2,Uranus:.7,Neptune:.7,Pluto:.7};
const ELPAIR={'Fire-Fire':['alike','You run on the same fire: lively, direct and quick.'],'Earth-Earth':['alike','You share a grounded, practical pace.'],'Air-Air':['alike','You share a love of ideas and talk.'],'Water-Water':['alike','You share deep feeling and intuition.'],'Air-Fire':['ease','Air feeds fire: ideas and enthusiasm spark each other.'],'Earth-Water':['ease','Water nourishes earth: care and stability support each other.'],'Fire-Water':['stretch','Fire and water: passion meets feeling. Learn each other\'s pace.'],'Air-Earth':['stretch','Air and earth: ideas meet practicality. Patience bridges the gap.'],'Earth-Fire':['stretch','Fire and earth: speed meets steadiness, a useful balance with friction.'],'Air-Water':['stretch','Air and water: thinking meets feeling. Translate for each other.']};
const NGROUP=n=>{const r=n===11?2:n===22?4:n===33?6:n;return[1,5,7].includes(r)?'A':[2,4,8].includes(r)?'B':'C'};
const NGNAME={A:'independent minds (1, 5, 7)',B:'builders and peacemakers (2, 4, 8)',C:'creative hearts (3, 6, 9)'};
function elementMix(chart){const el={Fire:0,Earth:0,Air:0,Water:0};chart.pos.filter(p=>PERSONAL.includes(p.n)).forEach(p=>el[SIGNS[signOf(p.lon)].el]++);return el}
function domEl(el){return Object.entries(el).sort((a,b)=>b[1]-a[1])[0][0]}
function comparePeople(A,B){
  const a=computeFor(A.p),b=computeFor(B.p);const r={A,B,a,b,aspects:[],flow:0,friction:0,intense:0,alike:[],differ:[],numbers:[],tree:null,el:null};
  if(a.chart&&b.chart){
    const pa=pointsOf(a.chart).filter(p=>p.n!=='North Node'),pb=pointsOf(b.chart).filter(p=>p.n!=='North Node');
    pa.forEach(x=>pb.forEach(y=>{const lum=(x.n==='Sun'||x.n==='Moon'||y.n==='Sun'||y.n==='Moon');const o=lum?8:6;const asp=findAspect(x.lon,y.lon,{0:o,60:o*.6,90:o,120:o,180:o});if(!asp)return;const cls=aspectClass(asp,x.n,y.n);const w=(PW[x.n]||1)*(PW[y.n]||1)*(1-asp.exact/(o+.01));r[cls]+=w;r.aspects.push({x,y,asp,cls,w})}));
    r.aspects.sort((p,q)=>q.w-p.w);
    const ea=elementMix(a.chart),eb=elementMix(b.chart),da=domEl(ea),db_=domEl(eb);r.el={ea,eb,da,db:db_,pair:ELPAIR[[da,db_].sort().join('-')]};
    [['Sun',0],['Moon',1]].forEach(([n,i])=>{const sa=signOf(a.chart.pos[i].lon),sb=signOf(b.chart.pos[i].lon);if(sa===sb)r.alike.push(`Both ${n}s in ${SIGNS[sa].n}`);else if(SIGNS[sa].el===SIGNS[sb].el)r.alike.push(`${n}s in the same element (${SIGNS[sa].el.toLowerCase()}): ${SIGNS[sa].n} and ${SIGNS[sb].n}`);else r.differ.push(`${n}s in ${SIGNS[sa].n} (${SIGNS[sa].el.toLowerCase()}) and ${SIGNS[sb].n} (${SIGNS[sb].el.toLowerCase()})`)});
    if(a.chart.asc!=null&&b.chart.asc!=null){const sa=signOf(a.chart.asc),sb=signOf(b.chart.asc);if(sa===sb)r.alike.push(`The same Rising sign, ${SIGNS[sa].n}`);else if(SIGNS[sa].el===SIGNS[sb].el)r.alike.push(`Rising signs share ${SIGNS[sa].el.toLowerCase()}`)}
  }
  if(a.num&&b.num){[['lp','Life Path'],['su','Soul Urge'],['ex','Expression']].forEach(([k,lab])=>{if(!a.num[k]||!b.num[k])return;const x=a.num[k].v,y=b.num[k].v;let kind,txt;if(x===y){kind='alike';txt=`Both ${lab} ${x}: you recognize yourselves in each other${k==='lp'?', and can also share the same blind spots':''}.`}else if(NGROUP(x)===NGROUP(y)){kind='ease';txt=`${lab} ${x} and ${y} are both ${NGNAME[NGROUP(x)]}: a natural rhythm together.`}else{kind='stretch';txt=`${lab} ${x} (${(NM[x]||NM[red(x).v])[0]}) meets ${y} (${(NM[y]||NM[red(y).v])[0]}): different rhythms that can complete each other.`}r.numbers.push({k,lab,x,y,kind,txt})})}
  const ta=profileSefirotFor(a.num,a.chart),tb=profileSefirotFor(b.num,b.chart);r.tree={ta,tb};
  return r;
}
function aspSentence(r,x){const A=r.A.name,B=r.B.name;const pos=s=>s==='You'?'Your':s+"'s";const pk=pairKey(x.x.n,x.y.n);return `<b>${esc(pos(A))} ${x.x.n} ${x.asp.name} ${esc(pos(B).replace(/^Your$/,'your'))} ${x.y.n}.</b> ${esc(pos(A))} ${PROLE[x.x.n]} and ${esc(B==='You'?'your':B+"'s")} ${PROLE[x.y.n]} ${x.asp.verb}. ${PAIRNOTE[pk]?esc(PAIRNOTE[pk]):''}`}
function renderCompare(r){
  const tot=r.flow+r.friction+r.intense||1,fp=Math.round(r.flow/tot*100),xp=Math.round(r.friction/tot*100),ip=100-fp-xp;
  let h=`<h2 style="margin-top:8px">${esc(r.A.name)} and ${esc(r.B.name)}</h2>`;
  if(!r.a.chart||!r.b.chart)h+=`<p class="note">Birth time or place missing for one of you, so the chart comparison is limited.</p>`;
  if(r.aspects.length){h+=`<div class="card"><div class="note">Overall balance of planet contacts</div><div class="balbar"><i class="f" style="width:${fp}%"></i><i class="i" style="width:${ip}%"></i><i class="x" style="width:${xp}%"></i></div><div class="row note" style="gap:16px"><span><span class="sw f"></span> Flow ${fp}%</span><span><span class="sw i"></span> Intense ${ip}%</span><span><span class="sw x"></span> Friction ${xp}%</span></div><p style="margin:10px 0 0">${fp>=55?'Mostly easy contacts: you tend to understand and support each other naturally.':xp>=45?'Many challenging contacts: strong energy that asks for patience and honest talk. Friction can also mean growth and chemistry.':'A mix of ease and challenge, which is typical of lasting relationships.'}</p></div>`}
  const flow=r.aspects.filter(x=>x.cls==='flow').slice(0,5),fr=r.aspects.filter(x=>x.cls!=='flow').slice(0,5);
  if(flow.length)h+=`<h3 class="cmph">Where you flow</h3>${flow.map(x=>`<div class="tr flow"><p>${aspSentence(r,x)}</p></div>`).join('')}`;
  if(fr.length)h+=`<h3 class="cmph">Where you meet friction</h3>${fr.map(x=>`<div class="tr ${x.cls}"><p>${aspSentence(r,x)}</p></div>`).join('')}`;
  if(r.el)h+=`<h3 class="cmph">Temperament</h3><p>${esc(r.A.name)} ${r.A.name==='You'?'lean':'leans'} ${r.el.da.toLowerCase()}, ${esc(r.B.name==='You'?'you':r.B.name)} ${r.B.name==='You'?'lean':'leans'} ${r.el.db.toLowerCase()}. ${r.el.pair?esc(r.el.pair[1]):''}</p>`;
  if(r.alike.length||r.differ.length)h+=`<div class="two" style="margin-top:8px"><div class="card"><h3>Alike</h3>${r.alike.length?r.alike.map(x=>`<p style="margin:6px 0">${esc(x)}</p>`).join(''):'<p class="note">No exact matches in Sun, Moon or Rising.</p>'}</div><div class="card"><h3>Different</h3>${r.differ.length?r.differ.map(x=>`<p style="margin:6px 0">${esc(x)}</p>`).join(''):'<p class="note">Your Sun and Moon elements match.</p>'}</div></div>`;
  if(r.numbers.length)h+=`<h3 class="cmph">Numbers</h3>${r.numbers.map(n=>`<div class="tr ${n.kind==='stretch'?'friction':'flow'}"><p>${esc(n.txt)}</p></div>`).join('')}`;
  const pc=personaCompare(r.A,r.B);if(pc.length)h+=`<h3 class="cmph">Personality, colors and numbers</h3>${pc.map(x=>`<div class="tr ${x.cls}"><div class="trh">${esc(x.h)}</div><p>${esc(x.t)}</p>${x.kab?kabBox(x.kab):''}</div>`).join('')}`;
  h+=`<h3 class="cmph">On the Tree</h3><div class="card"><div class="ytree"><div class="ytfig">${dualTree(r.tree.ta.w,r.tree.tb.w)}</div><div>${treeNotes(r)}</div></div></div>`;
  h+=`<p class="note" style="margin-top:14px">Compatibility readings are a symbolic way to talk about a relationship, not a verdict on it. The method combines Western synastry, modern numerology and this app's Tree mapping.</p>`;
  return h;
}
function dualTree(wa,wb){const W=220,H=300,P=s=>[30+s.x*80,20+s.y*42];const ma=Math.max(1,...Object.values(wa)),mb=Math.max(1,...Object.values(wb));
  return `<svg viewBox="0 0 ${W} ${H}" aria-label="Both people on the Tree">${PE.map(e=>{const a=P(byId[e[0]]),b=P(byId[e[1]]);return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="var(--line)"/>`}).join('')}${S.map(s=>{const[x,y]=P(s);const va=(wa[s.id]||0)/ma,vb=(wb[s.id]||0)/mb;return `<g data-t="${s.id}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="13" fill="${va&&vb?s.c:'var(--panel2)'}" opacity="${va&&vb?1:.7}"/>${va?`<path d="M${x} ${y-16}A16 16 0 0 0 ${x} ${y+16}" fill="none" stroke="var(--gold)" stroke-width="${2+va*3}"/>`:''}${vb?`<path d="M${x} ${y-16}A16 16 0 0 1 ${x} ${y+16}" fill="none" stroke="var(--accent)" stroke-width="${2+vb*3}"/>`:''}</g>`}).join('')}</svg>`}
function treeNotes(r){const wa=r.tree.ta.w,wb=r.tree.tb.w;const both=S.filter(s=>wa[s.id]&&wb[s.id]),onlyA=S.filter(s=>wa[s.id]&&!wb[s.id]),onlyB=S.filter(s=>wb[s.id]&&!wa[s.id]);const nm=a=>a.map(s=>tl(s.id)).join(', ');
  return `<p style="margin:0 0 8px"><span class="sw g"></span> ${esc(r.A.name)} <span class="sw a" style="margin-left:10px"></span> ${esc(r.B.name)}</p>${both.length?`<p style="margin:0 0 8px"><b>Shared ground:</b> ${nm(both)}. Qualities you both carry and can build on.</p>`:''}${onlyA.length?`<p style="margin:0 0 8px"><b>${esc(r.A.name)} brings:</b> ${nm(onlyA)}.</p>`:''}${onlyB.length?`<p style="margin:0 0 8px"><b>${esc(r.B.name)} brings:</b> ${nm(onlyB)}.</p>`:''}<p class="note" style="margin:0">Where one person lights what the other lacks, you can balance each other, as the Tree's pillars balance mercy and severity.</p>`}

// ================= PEOPLE VIEW =================
let cmpA='me',cmpB=null,addingLocal=false;
let hzWho=null;
function renderPeople(){
  const el=$('peopleout');if(!el)return;const ppl=allPeople();
  if(!cmpB||!ppl.some(p=>p.id===cmpB))cmpB=(ppl.find(p=>p.id!==cmpA)||{}).id||null;if(!ppl.some(p=>p.id===cmpA))cmpA=(ppl[0]||{}).id||null;
  let h='';
  if(CLOUD_ON&&me&&meDoc){const pend=incoming.filter(r=>r.status==='pending');
    h+=`<div class="card"><div class="row" style="justify-content:space-between"><div><div class="note">${meDoc.username?'Your username':'Your friend code'}</div><div class="fcode">${meDoc.username?'@'+esc(meDoc.username):esc(meDoc.code||'')}</div>${meDoc.username?`<div class="note">or code ${esc(meDoc.code||'')}</div>`:`<div class="note"><button class="term" data-view-go="me">Pick a username</button> so friends can find you easily</div>`}</div><button class="btn ghost small" id="copycode">Share</button></div><form class="row" id="addcode" style="margin-top:12px"><input id="codein" placeholder="@username or friend code" maxlength="24" autocapitalize="none" autocomplete="off" style="max-width:230px"><button class="btn small" type="submit">Add friend</button></form><div class="note" id="codemsg"></div></div>`;
    if(pend.length)h+=`<h3 class="cmph">Friend requests</h3>${pend.map(r=>`<div class="card prow"><div><b>${esc(r.fromName||'Someone')}</b><div class="note">wants to share profiles with you</div></div><div class="row"><button class="btn small" data-acc="${r.id}">Accept</button><button class="btn ghost small" data-dec="${r.id}">Decline</button></div></div>`).join('')}`;
    const sent=outgoing.filter(r=>r.status==='pending');if(sent.length)h+=`<p class="note">Waiting for ${sent.length} friend${sent.length>1?'s':''} to accept.</p>`;
  }else if(CLOUD_ON){h+=`<div class="card"><p style="margin:0">Sign in under <button class="term" data-view-go="me">Me</button> to get a friend code and compare with friends' saved charts.</p></div>`}
  h+=`<h3 class="cmph">People</h3><p class="note" style="margin-top:-4px">Tap anyone to open their profile.</p><div class="plist">${ppl.map(p=>`<div class="pchip" data-person="${esc(p.id)}" role="button" tabindex="0"><b>${esc(p.name)}</b><span class="note">${p.kind==='me'?'you':p.kind==='friend'?'friend':'saved on this phone'}</span>${p.kind==='friend'?`<button class="iconbtn sm" data-unf="${p.id.slice(2)}" aria-label="Remove ${esc(p.name)}">✕</button>`:p.kind==='local'?`<button class="iconbtn sm" data-dell="${p.id.slice(2)}" aria-label="Delete ${esc(p.name)}">✕</button>`:''}</div>`).join('')}${Object.entries(friendDocs).filter(([,f])=>!(f.profile&&f.profile.date)).map(([id,f])=>`<div class="pchip dim"><b>${esc(f.name||'Friend')}</b><span class="note">${f.waiting?'waiting to share back':'no chart shared yet'}</span></div>`).join('')}<button class="pchip add" id="addlocal">+ Add someone</button></div>`;
  if(addingLocal)h+=`<form class="card form" id="lform" style="margin-top:12px"><h3>Add someone</h3><p class="note" style="margin-top:0">For people without the app. Saved only on this phone.</p><label class="f">Name to show<input id="lname" required></label><label class="f">Full birth name (for numbers, optional)<input id="lfull"></label><div class="two"><label class="f">Birth date<input id="ldate" type="date" required></label><label class="f">Birth time<input id="ltime" type="time"></label></div><label class="chk"><input type="checkbox" id="lunk"> Birth time unknown</label><div class="two"><label class="f">16-type (optional)<select id="lmbti"><option value="">Not set</option>${Object.keys(TYPES16).map(k=>`<option>${k}</option>`).join('')}</select></label><label class="f">Enneagram (optional)<select id="lenn"><option value="">Not set</option>${[1,2,3,4,5,6,7,8,9].map(k=>`<option>${k}</option>`).join('')}</select></label></div><div class="two"><label class="f">Favorite color (optional)<select id="lcolor"><option value="">Not set</option>${COLORS.map(c=>`<option value="${c[0]}">${c[1]}</option>`).join('')}</select></label><label class="f">Favorite number (optional)<input id="lfav" type="number" inputmode="numeric"></label></div><label class="f">Birth city<select id="lcity">${CITIES.map((c,i)=>`<option value="${i}">${esc(c[0])}</option>`).join('')}</select></label><div class="row"><button class="btn" type="submit">Save</button><button class="btn ghost" type="button" id="lcancel">Cancel</button></div></form>`;
  {const others=ppl.filter(p=>p.kind!=='me'&&p.p&&p.p.date);if(others.length){if(!others.some(p=>p.id===hzWho))hzWho=others[0].id;const F=others.find(p=>p.id===hzWho);
    h+=`<h3 class="cmph">Friends' horoscopes</h3><label class="f" style="max-width:320px">Whose reading<select id="hzwho">${others.map(p=>`<option value="${p.id}" ${p.id===hzWho?'selected':''}>${esc(p.name)}</option>`).join('')}</select></label>`;
    h+=youTwoToday(myProfile(),{...F.p,name:F.name})+horoscopeBlock(F.p,new Date(),F.name,'hzp')}}
  if(ppl.length>=2){const opts=sel=>ppl.map(p=>`<option value="${p.id}" ${p.id===sel?'selected':''}>${esc(p.name)}</option>`).join('');
    h+=`<h3 class="cmph">Compare</h3><div class="two"><label class="f">Person 1<select id="cmpa">${opts(cmpA)}</select></label><label class="f">Person 2<select id="cmpb">${opts(cmpB)}</select></label></div><div id="cmpout" style="margin-top:12px"></div>`}
  else h+=`<div class="empty" style="margin-top:16px">${myProfile()?.date?'Add a friend or someone else to compare.':'Start by adding your own birth details under <button class="term" data-view-go="me">Me</button>.'}</div>`;
  el.innerHTML=h;
  if(ppl.length>=2)runCompare();
}
function runCompare(){const ppl=allPeople();const A=ppl.find(p=>p.id===cmpA),B=ppl.find(p=>p.id===cmpB);const o=$('cmpout');if(!o)return;if(!A||!B||A.id===B.id){o.innerHTML='<p class="note">Pick two different people.</p>';return}o.innerHTML=renderCompare(comparePeople(A,B))}
document.addEventListener('change',e=>{if(e.target.id==='hzwho'){hzWho=e.target.value;renderPeople();return}if(e.target.id==='cmpa'){cmpA=e.target.value;runCompare()}if(e.target.id==='cmpb'){cmpB=e.target.value;runCompare()}});
document.addEventListener('submit',async e=>{
  if(e.target.id==='addcode'){e.preventDefault();const m=$('codemsg');m.textContent='Sending...';try{await addFriendByCode($('codein').value);m.textContent='Request sent. Once they accept, you can see each other\'s charts.';$('codein').value=''}catch(err){m.textContent=err.message||'Could not send the request.'}}
  if(e.target.id==='lform'){e.preventDefault();const p={label:$('lname').value.trim(),name:$('lfull').value.trim(),date:$('ldate').value,time:$('ltime').value,unk:$('lunk').checked,city:$('lcity').value,mbti:$('lmbti').value,ennea:$('lenn').value,color:$('lcolor').value,favnum:$('lfav').value};if(!p.date)return;if(!p.time)p.unk=true;const a=localPeople();a.push(p);saveLocalPeople(a);addingLocal=false;cmpB='l:'+(a.length-1);renderPeople()}
});
document.addEventListener('click',async e=>{
  const t=e.target;
  if(t.closest('#addlocal')){addingLocal=true;renderPeople();return}
  if(t.closest('#lcancel')){addingLocal=false;renderPeople();return}
  if(t.closest('#copycode')){const who=meDoc.username?'@'+meDoc.username:meDoc.code;const msg=`Add me on Astronymb: ${who}`;try{if(navigator.share)await navigator.share({text:msg});else{await navigator.clipboard.writeText(msg);t.textContent='Copied'}}catch(_){try{await navigator.clipboard.writeText(msg);t.textContent='Copied'}catch(__){}}return}
  const ac=t.closest('[data-acc]');if(ac){const r=incoming.find(x=>x.id===ac.dataset.acc);if(r)try{await acceptReq(r)}catch(err){alertNote(err)}return}
  const dc=t.closest('[data-dec]');if(dc){const r=incoming.find(x=>x.id===dc.dataset.dec);if(r)try{await declineReq(r)}catch(err){alertNote(err)}return}
  const uf=t.closest('[data-unf]');if(uf){if(uf.dataset.confirm){await removeFriend(uf.dataset.unf);return}uf.dataset.confirm=1;uf.textContent='Remove?';uf.classList.add('wide');return}
  const dl=t.closest('[data-dell]');if(dl){if(dl.dataset.confirm){const a=localPeople();a.splice(+dl.dataset.dell,1);saveLocalPeople(a);renderPeople();return}dl.dataset.confirm=1;dl.textContent='Delete?';dl.classList.add('wide');return}
});
function alertNote(err){console.warn(err);const m=$('codemsg');if(m)m.textContent=err.message||'Something went wrong.'}

// ================= ACCOUNT =================
let acctMode='in',acctMsg='';
function renderAccount(){
  const el=$('acct');if(!el)return;
  if(!CLOUD_ON){el.innerHTML=`<p class="note">Accounts are not connected in this build yet. Everything works on this phone; friends and cloud sync turn on once the app is linked to Firebase.</p>`;return}
  if(!me){el.innerHTML=`<form class="form" id="authf" style="max-width:420px"><div class="tabs"><button type="button" class="tab" data-am="in" aria-selected="${acctMode==='in'}">Sign in</button><button type="button" class="tab" data-am="up" aria-selected="${acctMode==='up'}">Create account</button></div>${acctMode==='up'?'<label class="f">First name (friends see this)<input id="aname" autocomplete="given-name" required></label>':''}<label class="f">Email<input id="aemail" type="email" autocomplete="email" required></label><label class="f">Password<input id="apass" type="password" autocomplete="${acctMode==='up'?'new-password':'current-password'}" minlength="6" required></label><div class="row"><button class="btn" type="submit">${acctMode==='up'?'Create account':'Sign in'}</button>${acctMode==='in'?'<button class="btn ghost small" type="button" id="areset">Forgot password</button>':''}</div><div class="note" id="amsg">${esc(acctMsg)}</div><p class="note">An account lets you share your chart with friends you approve. Your birth details are only visible to friends you accept.</p></form>`;return}
  const sh=sharePrefs();
  el.innerHTML=`<div class="card"><div class="row" style="justify-content:space-between"><div><div class="note">Signed in as</div><b>${esc(me.email||'')}</b></div><button class="btn ghost small" id="aout">Sign out</button></div>${meDoc?`<form class="row" id="unamef" style="margin-top:12px;align-items:flex-end"><label class="f" style="margin:0;flex:1;min-width:180px">Username (friends add you with it)<input id="unamein" value="${esc(meDoc.username||'')}" placeholder="yourname" maxlength="20" autocapitalize="none" autocomplete="off"></label><button class="btn small" type="submit">${meDoc.username?'Change':'Save'}</button></form><div class="note" id="unamemsg"></div><p style="margin:8px 0 4px" class="note">Friend code: <span class="fcode sm">${esc(meDoc.code)}</span></p>`:''}<p class="note">Your birth details are backed up privately to your account, so they come back if you reinstall.</p><label class="chk" style="margin-top:10px"><input type="checkbox" id="ashare" ${sh?'checked':''}> Share my birth details and chart with my friends</label><p class="note">Only friends you accepted can see it. Turn this off to hide your chart from friends. Your private backup stays.</p><details class="deep"><summary>Delete account</summary><p class="note">Removes your account, username, friend code and cloud profile. Your profile stays on this phone.</p><button class="btn ghost small" id="adel">Delete my account</button><div class="note" id="adelmsg"></div></details></div>`;
}
document.addEventListener('click',async e=>{
  const am=e.target.closest('[data-am]');if(am){acctMode=am.dataset.am;acctMsg='';renderAccount();return}
  if(e.target.closest('#aout')){await signOut(auth);return}
  if(e.target.closest('#areset')){const em=$('aemail').value.trim();if(!em){$('amsg').textContent='Type your email first.';return}try{await sendPasswordResetEmail(auth,em);$('amsg').textContent='Password reset email sent.'}catch(err){$('amsg').textContent=authErr(err)}return}
  const del=e.target.closest('#adel');if(del){if(!del.dataset.confirm){del.dataset.confirm=1;del.textContent='Tap again to permanently delete';return}try{const code=meDoc?.code;try{await deleteDoc(doc(db,'users',me.uid,'private','profile'))}catch(_){}if(meDoc?.username)try{await deleteDoc(doc(db,'usernames',meDoc.username))}catch(_){}await deleteDoc(doc(db,'users',me.uid));if(code)await deleteDoc(doc(db,'codes',code));await deleteUser(me)}catch(err){$('adelmsg').textContent=err.code==='auth/requires-recent-login'?'For safety, sign out and sign back in, then delete.':'Could not delete: '+(err.message||'')}return}
});
document.addEventListener('change',async e=>{if(e.target.id==='ashare'){store.set('astro-share',e.target.checked);if(me&&meDoc)try{await updateDoc(doc(db,'users',me.uid),{profile:e.target.checked?myProfile():null})}catch(err){console.warn(err)}}});
document.addEventListener('submit',async e=>{if(e.target.id==='unamef'){e.preventDefault();const m=$('unamemsg');m.textContent='Saving...';try{const n=await claimUsername($('unamein').value);m.textContent='Saved. Friends can now add you as @'+n+'.'}catch(err){m.textContent=err.message||'Could not save.'}return}
  if(e.target.id!=='authf')return;e.preventDefault();const em=$('aemail').value.trim(),pw=$('apass').value;$('amsg').textContent='Working...';
  try{if(acctMode==='up'){const c=await createUserWithEmailAndPassword(auth,em,pw);const nm=$('aname')?.value.trim();if(nm)await updateProfile(c.user,{displayName:nm})}else await signInWithEmailAndPassword(auth,em,pw);acctMsg=''}catch(err){acctMsg=authErr(err);renderAccount()}});
function authErr(e){const c=e?.code||'';return c.includes('invalid-credential')||c.includes('wrong-password')||c.includes('user-not-found')?'Email or password is not right.':c.includes('email-already')?'That email already has an account. Sign in instead.':c.includes('weak-password')?'Use at least 6 characters.':c.includes('invalid-email')?'That email looks wrong.':c.includes('network')?'No connection. Try again.':'Something went wrong: '+(e.message||c)}
