// ================= DAILY READING: the word for today, Insight, Through the Houses, hours, plans =================
// Everything here is worked out from the person's own chart, today's sky, their numbers and their personality.
// Wording varies from day to day (seeded by the date and the person), but stays the same all day.
function hstr(s){let h=1779033703^s.length;for(let i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),3432918353);h=h<<13|h>>>19}return h>>>0}
function rng(seed){let a=hstr(seed);return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const rpick=(r,arr)=>arr[Math.floor(r()*arr.length)];
function shuffle(r,a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const dkey=d=>`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;
const NOBJ={Sun:'who you are',Moon:'your feelings',Mercury:'your words',Venus:'your heart',Mars:'your drive',Jupiter:'your hopes',Saturn:'your duties',Uranus:'your need for freedom',Neptune:'your dreams',Pluto:'your depths',Ascendant:'the way you show up','North Node':'your path'};
const WORD={
 flow:['Doors open around {o}. Walk through one on purpose.','{T} is on your side today. Let it lift {o}.','Ease is not luck, it is timing, and today the timing favors {o}.','Something you have been forcing around {o} can happen gently now.','The current runs your way. Put {o} in the water.'],
 friction:['Pressure on {o} is a sculptor, not an enemy.','{T} leans on {o}. Slow is smooth, and smooth is fast.','Not every knock needs answering. Guard {o} and choose your battles.','The friction around {o} is pointing at what needs to change.','Bend so you do not break. {o} is being tested, not judged.'],
 intense:['{T} sits right on {o}. Whatever you feed today will grow.','A strong current runs through {o}. Steer it rather than drift.','Today turns up the volume on {o}. Choose the song.','{T} and {o} speak with one voice today. Make it say something worth hearing.']
};
const MOONWORD=['Act first and feel later? Today, try the reverse.','Slow pleasures restore you. Let something take its time.','Curiosity is your compass today. Follow the interesting thread.','Soften the armor. The people who matter are already inside the walls.','Let yourself be seen. Warmth is contagious.','Small order brings large calm. Tidy one corner of life.','Balance is not a place you reach; it is something you keep doing.','Go beneath the surface. The truth you need is one layer down.','Look farther than usual. A bigger view shrinks small worries.','Build one brick that future you will thank you for.','Step back from the crowd and you will see the pattern.','Listen to the quiet. Intuition speaks softly.'];
// Insight lists: short and concrete.
const EMB_N={Sun:['Taking the lead on something that is yours','Being seen for your work'],Moon:['A home-cooked meal','Telling someone how you really feel'],Mercury:['Sending the message you have drafted','Writing ideas down'],Venus:['Making something beautiful','Quality time with someone you love'],Mars:['A hard workout','Doing the hardest task first'],Jupiter:['Saying yes to an offer','Learning something new'],Saturn:['Making a schedule','Finishing what you started'],Uranus:['Changing a stale routine','Trying something you have never done'],Neptune:['Music, art or a long bath','Writing down your dreams'],Pluto:['Clearing out clutter','An honest, deep conversation'],Ascendant:['A fresh look','Introducing yourself first'],'North Node':['One step toward your long-term path','Choosing growth over comfort']};
const REL_N={Sun:['Taking criticism personally','Needing to win every point'],Moon:['Deciding while upset','Replaying old hurts'],Mercury:['Replying in a hurry','Signing anything you have not read'],Venus:['Impulse buys','Testing people to see if they care'],Mars:['Picking fights','Rushing (accidents happen)'],Jupiter:['Overcommitting','Promising more than you can give'],Saturn:['Expecting it all at once','Harsh self-judgment'],Uranus:['Quitting on impulse','Rebelling just to rebel'],Neptune:['Believing promises without facts','Escaping into scrolling'],Pluto:['Trying to control others','Holding on to what has ended'],Ascendant:['Overreacting to a first impression','Hiding to avoid being judged'],'North Node':['Old habits that keep you small','The easy way out']};
const MOON_EMB=[['Quick decisions','Moving your body'],['Good food','Comfort and stillness'],['Conversations','Reading or a podcast'],['Family time','Cooking or nesting'],['Play and creativity','Generous gestures'],['Organizing','Healthy routines'],['Company and beauty','Fair compromises'],['Privacy','Depth over small talk'],['Adventure','Big-picture thinking'],['Steady work','Long-term plans'],['Friends and groups','Original ideas'],['Rest and imagination','Kindness to strangers']];
const MOON_REL=[['Impatience','Starting fights'],['Stubbornness','Overindulging'],['Gossip','Scattered focus'],['Moodiness','Living in the past'],['Drama','Needing applause'],['Nitpicking','Worry loops'],['People-pleasing','Indecision'],['Jealousy','Grudges'],['Overpromising','Bluntness'],['Coldness','All work, no rest'],['Detaching from feelings','Contrarian moods'],['Escapism','Taking on others\u2019 moods']];
const PD_EMB={1:'Starting something new',2:'Listening more than talking',3:'Saying it out loud',4:'Steady, focused work',5:'A change of scene',6:'Caring for someone',7:'Time alone to think',8:'A money or career move',9:'Finishing and letting go',11:'Trusting your hunch',22:'Building something big'};
const PD_REL={1:'Waiting for permission',2:'Forcing the pace',3:'Scattering your energy',4:'Shortcuts',5:'Restlessness',6:'Carrying everyone\u2019s load',7:'Overthinking',8:'Power struggles',9:'Starting big new things',11:'Nervous overload',22:'Doing it all alone'};
const ENNEA_EMB={1:'Letting good enough be good',2:'Asking for what you need',3:'Rest that is not earned',4:'Noticing what you already have',5:'Sharing what you know',6:'Trusting your own judgment',7:'Staying with one thing',8:'Letting someone help',9:'Saying what you actually want'};
const ENNEA_REL={1:'Correcting everyone',2:'Giving to be needed',3:'Performing for approval',4:'Comparing yourself to others',5:'Hiding in your head',6:'Worst-case scenarios',7:'Escaping the uncomfortable',8:'Pushing too hard',9:'Numbing out to keep the peace'};
const DAYCOLOR=[['gold','the Sun'],['silver','the Moon'],['red','Mars'],['orange','Mercury'],['blue','Jupiter'],['green','Venus'],['black','Saturn']];
function persona(p){const t=(p&&p.mbti)||'',e=+(p&&p.ennea)||0;return{type:t,intro:t[0]==='I',extra:t[0]==='E',feel:t[2]==='F',think:t[2]==='T',ennea:e,color:p&&p.color&&COLOR[p.color],fav:+(p&&p.favnum)||0}}

function dailyData(p,d){const {chart}=computeFor(p||{});const sky=nowSky(d),tr=transitsFor(chart,d),pn=personalNums(p,d),ps=persona(p),moon=sky[1];
  return{p,d,chart,sky,tr,pn,ps,moon,ms:signOf(moon.lon),mh:houseOf(chart,moon.lon),r:rng(dkey(d)+'|'+((p&&p.name)||'')+'|'+((p&&p.date)||''))}}
function wordForToday(D){const top=D.tr.find(x=>x.t.n!=='Moon')||D.tr[0];const r=D.r;
  if(!top)return{txt:MOONWORD[D.ms],src:`The Moon in ${SIGNS[D.ms].n}`};
  const s=rpick(r,WORD[top.cls]).replace('{T}',top.t.n).replace('{o}',NOBJ[top.n.n]||'you');
  return{txt:s.charAt(0).toUpperCase()+s.slice(1),src:`${top.t.n} ${top.a.name==='opposite'?'opposite':top.a.name} your ${top.n.n==='Ascendant'?'Rising sign':top.n.n}`,x:top}}
function insight(D){const r=D.r,E=[],R=[];
  D.tr.slice(0,3).forEach(x=>{const n=x.n.n;if(x.cls==='friction')R.push(rpick(r,REL_N[n]||['Rushing']));else E.push(rpick(r,EMB_N[n]||['One small step']));if(x.cls!=='friction'&&R.length<1)R.push(rpick(r,REL_N[n]||['Rushing']))});
  E.push(rpick(r,MOON_EMB[D.ms]));R.push(rpick(r,MOON_REL[D.ms]));
  if(D.pn){E.push(PD_EMB[D.pn.pd]);R.push(PD_REL[D.pn.pd])}
  if(D.ps.ennea){E.push(ENNEA_EMB[D.ps.ennea]);R.push(ENNEA_REL[D.ps.ennea])}
  const dc=DAYCOLOR[D.d.getDay()];E.push(D.ps.color?(D.ps.color.k===dc[0]?`Wearing ${D.ps.color.n.toLowerCase()} (your color is today\u2019s color)`:`A touch of ${dc[0]} for ${dc[1]}'s day, or your ${D.ps.color.n.toLowerCase()}`):`A touch of ${dc[0]} for ${dc[1]}'s day`);
  if(D.ps.intro)R.push('Saying yes to every invitation');if(D.ps.extra)E.push('Reaching out to a friend');
  const uniq=a=>[...new Set(a.filter(Boolean))];
  return{E:uniq(E).slice(0,3).concat(uniq(E).slice(3).length?[]:[]),R:uniq(R).slice(0,3),allE:uniq(E),allR:uniq(R)}}

// ---- Through the Houses ----
const AREAS=[
 {k:'love',t:'Love',g:'♀',natal:['Venus','Moon','Mars'],houses:[5,7],quiet:'Love is quiet in the sky today. Small, steady kindness counts more than grand gestures.',
  say:{flow:'Love flows more easily today.',friction:'Love asks for patience today.',intense:'Feelings run strong today.'}},
 {k:'work',t:'Work and money',g:'♄',natal:['Saturn','Sun','Mars','Mercury'],houses:[2,6,10],quiet:'No big push at work today. Clear the small tasks and the path stays open.',
  say:{flow:'Work and money have a tailwind.',friction:'Work brings some pressure.',intense:'Work takes a lot of energy today.'}},
 {k:'friends',t:'Friends and community',g:'☿',natal:['Mercury','Jupiter','Venus'],houses:[3,11],quiet:'A low-key day socially. One good conversation beats a crowd.',
  say:{flow:'Connection comes easily.',friction:'Friendships may feel touchy.',intense:'Social life is charged.'}},
 {k:'home',t:'Home and family',g:'☽',natal:['Moon'],houses:[4],quiet:'Home is steady. A small comfort makes the whole day softer.',
  say:{flow:'Home life is warm.',friction:'Family feelings may flare.',intense:'Home and roots stir deep feelings.'}},
 {k:'body',t:'Body and mind',g:'♂',natal:['Mars','Moon','Mercury','Ascendant'],houses:[1,6],quiet:'Your body asks for the basics: water, sleep and a little movement.',
  say:{flow:'Energy is good.',friction:'Energy runs hot or uneven.',intense:'Your body and mind are turned up.'}},
 {k:'spirit',t:'Spirit',g:'♆',natal:['Neptune','Jupiter','Moon','Sun'],houses:[9,12,8],quiet:'A quiet doorway inward is open. Five minutes of stillness is enough.',
  say:{flow:'Intuition is clear.',friction:'Old doubts may surface to be released.',intense:'A powerful day for inner work.'}}];
function areaReading(D,A,used){used=used||new Set();const all=D.tr.filter(x=>A.natal.includes(x.n.n)||A.houses.includes(houseOf(D.chart,x.t.lon)));const sig=[...all.filter(x=>!used.has(x)),...all.filter(x=>used.has(x))].slice(0,2);if(sig[0])used.add(sig[0]);
  const inHouse=D.chart?D.sky.filter(s=>A.houses.includes(houseOf(D.chart,s.lon))):[];
  let src='',h=[];
  if(sig.length){const x=sig[0],th=houseOf(D.chart,x.t.lon);src=`${x.t.n} · ${th?ordinal(th)+' house':x.n.n}`;h.push(`${A.say[x.cls]} ${transitMeaning(x)}`);if(sig[1])h.push(`Also: ${sig[1].t.n} ${sig[1].a.name==='opposite'?'opposite':sig[1].a.name} your ${sig[1].n.n==='Ascendant'?'Rising sign':sig[1].n.n}. ${txAdvice(sig[1])}`)}
  else{h.push(A.quiet);const mp=inHouse.find(s=>s.n==='Moon')||inHouse[0];if(mp)src=`${mp.n} · ${ordinal(houseOf(D.chart,mp.lon))} house`}
  const mh=D.mh;if(mh&&A.houses.includes(mh))h.push(`The Moon is in your ${tl('h-'+mh,ordinal(mh)+' house')} today (${HSHORT[mh-1]}), so feelings gather here.`);
  const slow=inHouse.filter(s=>!['Moon','Sun','Mercury','Venus'].includes(s.n)&&s.n!=='North Node');if(slow.length)h.push(`${slow.map(s=>s.n).join(' and ')} ${slow.length>1?'are':'is'} moving through this part of your chart for a long stretch, so this area is a theme for weeks or longer, not just today.`);
  // personal touches
  const ps=D.ps,pn=D.pn;
  if(A.k==='work'&&pn)h.push(`Your personal day is ${pn.pd}: ${PDAY[pn.pd].toLowerCase()}`);
  if(A.k==='friends'&&ps.type)h.push(ps.intro?'As an introvert, choose one person over a crowd and leave when your battery says so.':'As an extravert, reach out first; your energy will lift someone else too.');
  if(A.k==='love'&&ps.type)h.push(ps.feel?'You lead with feeling: say the warm thing you are thinking.':ps.think?'You lead with logic: show care in a way they can feel, not just reason through.':'');
  if(A.k==='body'&&ps.color)h.push(`Your color ${ps.color.n.toLowerCase()} is linked with ${ps.color.planet}; keeping it near you is a simple way to anchor its mood.`);
  if(A.k==='spirit'){const sef=byId[WEEKDAY_SEF[D.d.getDay()][1]];h.push(`On the Tree it is ${tl(sef.id)}'s day: ${sef.practice.charAt(0).toLowerCase()+sef.practice.slice(1)}`);if(ps.ennea)h.push(`For a Type ${ps.ennea}, growth today looks like this: ${ENNEA_EMB[ps.ennea].toLowerCase()}.`)}
  return{src:src||'The Moon and your numbers',html:h.filter(Boolean).map(x=>`<p>${x}</p>`).join('')}}

// ---- hours ----
const CHALDEAN=['Saturn','Jupiter','Mars','Sun','Venus','Mercury','Moon'];
const DAYRULER=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'];
const HOURUSE={Sun:'visibility, confidence, talking to bosses',Moon:'home, family, feelings, errands',Mars:'workouts, hard tasks, bold moves',Mercury:'messages, deals, study, short trips',Jupiter:'asking for favors, learning, generosity',Venus:'love, beauty, art, socializing',Saturn:'deep focus, structure, ending things'};
function planetaryHours(d,L){const A=window.Astronomy,ob=new A.Observer(L.lat,L.lon,0);const d0=new Date(d);d0.setHours(0,0,0,0);
  const rise=A.SearchRiseSet('Sun',ob,+1,d0,1),set=A.SearchRiseSet('Sun',ob,-1,d0,1);if(!rise||!set)return[];const nrise=A.SearchRiseSet('Sun',ob,+1,new Date(rise.date.getTime()+3600e3),2);
  const prise=A.SearchRiseSet('Sun',ob,+1,new Date(d0.getTime()-86400e3),1),pset=A.SearchRiseSet('Sun',ob,-1,new Date(d0.getTime()-86400e3),1);
  const out=[];const add=(s,e,start,dayIdx,night)=>{const len=(e-s)/12;let k=CHALDEAN.indexOf(DAYRULER[dayIdx])+(night?12:0);for(let i=0;i<12;i++){out.push({s:new Date(s.getTime()+i*len),e:new Date(s.getTime()+(i+1)*len),r:CHALDEAN[(k+i)%7],night})}};
  if(prise&&pset)add(pset.date,rise.date,0,(d.getDay()+6)%7,true);
  add(rise.date,set.date,0,d.getDay(),false);if(nrise)add(set.date,nrise.date,0,d.getDay(),true);
  const d1=new Date(d0.getTime()+86400e3);return out.filter(h=>h.e>d0&&h.s<d1)}
function moonLonAt(t){const A=window.Astronomy;return A.Ecliptic(A.GeoVector('Moon',A.MakeTime(t),true)).elon}
function moonWindows(chart,d){if(!chart)return[];const d0=new Date(d);d0.setHours(0,0,0,0);const natal=pointsOf(chart).filter(n=>n.n!=='North Node');const step=10*60e3,N=24*6+12,out=[];
  const lons=[];for(let i=-6;i<=N;i++)lons.push(moonLonAt(new Date(d0.getTime()+i*step)));
  natal.forEach(n=>[0,60,90,120,180].forEach(ang=>{let best=null;for(let i=0;i<lons.length;i++){const o=Math.abs(sep(lons[i],n.lon)-ang);if(o<2){if(!best||o<best.o)best={o,i};}}
    if(best&&best.o<0.25){let s=best.i,e=best.i;while(s>0&&Math.abs(sep(lons[s-1],n.lon)-ang)<2)s--;while(e<lons.length-1&&Math.abs(sep(lons[e+1],n.lon)-ang)<2)e++;
      const a={name:{0:'conjunct',60:'sextile',90:'square',120:'trine',180:'opposite'}[ang],ang,exact:best.o};const t=new Date(d0.getTime()+(best.i-6)*step);
      if(t>=d0&&t<new Date(d0.getTime()+86400e3))out.push({n,a,cls:aspectClass(a,'Moon',n.n),t,s:new Date(d0.getTime()+(s-6)*step),e:new Date(d0.getTime()+(e-6)*step)})}}));
  return out.sort((x,y)=>x.t-y.t)}
function voidMoon(d){const A=window.Astronomy,d0=new Date(d);d0.setHours(0,0,0,0);const step=10*60e3;const res=[];
  const signAt=t=>Math.floor(moonLonAt(t)/30);const plist=['Sun','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto'];
  const plon=(b,t)=>A.Ecliptic(A.GeoVector(b,A.MakeTime(t),true)).elon;
  // find ingresses from 2.5 days before to 1 day after
  let t=new Date(d0.getTime()-2.5*86400e3),s0=signAt(t);const ings=[];for(;t<new Date(d0.getTime()+1.2*86400e3);t=new Date(t.getTime()+step)){const s=signAt(t);if(s!==s0){ings.push(t);s0=s}}
  ings.forEach(ing=>{// walk back to last exact aspect to a planet
    let last=null;for(let k=1;k<=6*60;k++){const ta=new Date(ing.getTime()-k*step),tb=new Date(ta.getTime()+step);const ma=moonLonAt(ta),mb=moonLonAt(tb);
      for(const b of plist){const pl=plon(b,ta);for(const ang of [0,60,90,120,180]){const fa=sep(ma,pl)-ang,fb=sep(mb,pl)-ang;if(Math.abs(fa)<1.2&&Math.sign(fa)!==Math.sign(fb)){last=tb;break}}if(last)break}if(last)break}
    if(last){const e=ing;if(e>d0&&last<new Date(d0.getTime()+86400e3))res.push({s:last,e,sign:SIGNS[signAt(new Date(ing.getTime()+60e3))].n})}});
  return res}
const fmtT=(t,ref)=>{const o={hour:'numeric',minute:'2-digit'};if(ref&&dkey(t)!==dkey(ref))o.weekday='short';return t.toLocaleTimeString(undefined,o)};
function hoursCard(D){let L;try{L=obsLoc()}catch(e){L={name:'Phoenix, AZ',lat:33.45,lon:-112.07}}
  let hrs=[],mw=[],vm=[];try{hrs=planetaryHours(D.d,L);mw=moonWindows(D.chart,D.d);vm=voidMoon(D.d)}catch(e){console.warn(e)}
  const now=new Date(),isToday=dkey(now)===dkey(D.d);
  let h=`<section class="card hours"><div class="lbl">Your day, hour by hour</div><p class="note" style="margin:4px 0 10px">Each hour belongs to a planet (the old system of planetary hours, starting at sunrise in ${esc(L.name)}). Moon windows are times when the Moon touches your birth chart. Tap any line.</p>`;
  if(vm.length)h+=vm.map(v=>`<div class="hvoid">◌ <b>Moon void ${fmtT(v.s,D.d)} – ${fmtT(v.e,D.d)}</b>: the Moon has made its last contact before entering ${v.sign}. Traditionally a time to rest, review and finish, not to start new things.</div>`).join('');
  if(mw.length)h+=`<div class="mwins">${mw.map(w=>`<button class="mw ${w.cls}" data-mw="${hourTag({kind:'moon',w,D})}"><b>${fmtT(w.s,D.d)} – ${fmtT(w.e,D.d)}</b><span>Moon ${w.a.name==='opposite'?'opposite':w.a.name} your ${w.n.n==='Ascendant'?'Rising sign':w.n.n}</span></button>`).join('')}</div>`;
  h+=`<div class="hlist">${hrs.map(x=>{const cur=isToday&&now>=x.s&&now<x.e;const vd=vm.some(v=>x.s<v.e&&x.e>v.s);const mws=mw.filter(w=>x.s<w.e&&x.e>w.s);
    return `<button class="hrow${cur?' now':''}${x.night?' night':''}" data-mw="${hourTag({kind:'hour',x,D,vd,mws})}"><span class="ht">${fmtT(x.s,D.d)}</span><span class="hg">${PL.find(q=>q.n===x.r).g}${VS}</span><span class="hx"><b>${x.r} hour${cur?' · now':''}</b><span>${HOURUSE[x.r]}</span></span>${mws.length?`<span class="hdot ${mws[0].cls}"></span>`:''}${vd?'<span class="hdot void"></span>':''}</button>`}).join('')}</div></section>`;
  return h}
const HTAG=[];function hourTag(o){HTAG.push(o);return HTAG.length-1}
function openHour(i){const o=HTAG[i];if(!o)return;let title,h;
  if(o.kind==='moon'){const w=o.w,x={t:{...o.D.moon,n:'Moon'},n:w.n,a:w.a,cls:w.cls};title=`${fmtT(w.s,o.D.d)} – ${fmtT(w.e,o.D.d)}: Moon ${w.a.name} your ${w.n.n==='Ascendant'?'Rising sign':w.n.n}`;
    h=`<p style="font-size:17px">${esc(transitMeaning(x))}</p><p>Strongest at <b>${fmtT(w.t,o.D.d)}</b>. The Moon moves about half a degree an hour, so this mood builds, peaks and fades within a few hours: a good window to ${w.cls==='friction'?'go gently with':'use for'} ${NAREA[w.n.n]||'this part of life'}.</p>`}
  else{const x=o.x;title=`${fmtT(x.s)} – ${fmtT(x.e)}: ${x.r} hour`;
    h=`<p style="font-size:17px">Good for ${HOURUSE[x.r]}.</p><p>Planetary hours divide daylight and night into twelve parts each, so their length changes with the seasons. Each is ruled in turn by Saturn, Jupiter, Mars, the Sun, Venus, Mercury and the Moon, the order of the seven classical planets from slowest to fastest. The first hour after sunrise belongs to the ruler of the day, which is where the weekday names come from (Sun-day, Moon-day, Saturn-day).</p>${o.vd?'<p><b>The Moon is void during part of this hour:</b> better for finishing than starting.</p>':''}${o.mws.length?o.mws.map(w=>`<p><b>Moon window:</b> the Moon ${w.a.name} your ${w.n.n==='Ascendant'?'Rising sign':w.n.n} (${w.cls==='friction'?'tense':w.cls==='flow'?'easy':'strong'}).</p>`).join(''):''}`}
  const key='hr-'+i;T[key]={k:key,t:title,c:'sky',s:'',html:h,r:['transit','p-moon'].filter(k=>T[k])};openTerm(key)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-mw]');if(b)openHour(+b.dataset.mw)});

// ---- plans ----
const PLANS={
 work:{t:'Work',g:'♄',natal:['Saturn','Mars','Mercury','Sun'],houses:[6,10,2],good:['Mars','Saturn','Sun','Mercury'],kw:/\b(work|job|shift|office|meeting|boss|client|store|sales)\b/i},
 off:{t:'Day off',g:'☉',natal:['Moon','Venus','Sun'],houses:[5,4,12],good:['Venus','Moon','Jupiter','Sun'],kw:/\b(day off|off today|relax|free day|chill)\b/i},
 date:{t:'Date or partner',g:'♀',natal:['Venus','Mars','Moon'],houses:[5,7],good:['Venus','Moon','Jupiter'],kw:/\b(date|girlfriend|boyfriend|wife|husband|partner|crush|romance|dinner with)\b/i},
 friends:{t:'Friends',g:'☿',natal:['Mercury','Jupiter','Venus'],houses:[11,3],good:['Venus','Jupiter','Mercury'],kw:/\b(friends?|hang ?out|party|bar|club|game night)\b/i},
 family:{t:'Family',g:'☽',natal:['Moon','Saturn'],houses:[4],good:['Moon','Venus','Jupiter'],kw:/\b(family|mom|dad|mother|father|kids?|son|daughter|brother|sister|grandma|holiday)\b/i},
 gym:{t:'Workout',g:'♂',natal:['Mars','Sun'],houses:[1,6],good:['Mars','Sun'],kw:/\b(gym|workout|run|lift|hike|skate|sport|training|yoga)\b/i},
 study:{t:'Study or learning',g:'☿',natal:['Mercury','Jupiter'],houses:[3,9],good:['Mercury','Jupiter','Saturn'],kw:/\b(study|class|school|exam|test|learn|read|course)\b/i},
 money:{t:'Money or shopping',g:'♀',natal:['Venus','Jupiter','Saturn'],houses:[2,8],good:['Jupiter','Venus','Saturn'],kw:/\b(money|shop|shopping|buy|bank|bills?|budget|invest|pay)\b/i},
 travel:{t:'Travel',g:'♃',natal:['Mercury','Jupiter'],houses:[3,9],good:['Mercury','Jupiter','Moon'],kw:/\b(travel|trip|drive|flight|fly|road)\b/i},
 create:{t:'Creative work',g:'♆',natal:['Venus','Neptune','Sun'],houses:[5],good:['Venus','Sun','Moon'],kw:/\b(music|art|draw|paint|write|record|design|create|film|edit|beat|song|game)\b/i},
 talk:{t:'A big conversation',g:'☿',natal:['Mercury','Moon','Venus'],houses:[3,7],good:['Mercury','Venus','Jupiter'],kw:/\b(talk|conversation|confront|call|apologi[sz]e|interview|pitch|presentation)\b/i},
 rest:{t:'Rest and recovery',g:'☾',natal:['Moon','Neptune'],houses:[12,4,6],good:['Moon','Venus'],kw:/\b(rest|sleep|nap|sick|doctor|recover|meditat)\b/i}};
const PLANKEY='astro-plans',WORKKEY='astro-work';
function getPlans(d){try{return(JSON.parse(localStorage.getItem(PLANKEY)||'{}')[dkey(d)])||{tags:[],text:''}}catch(e){return{tags:[],text:''}}}
function setPlans(d,v){try{const all=JSON.parse(localStorage.getItem(PLANKEY)||'{}');all[dkey(d)]=v;const keys=Object.keys(all).sort().slice(-40);localStorage.setItem(PLANKEY,JSON.stringify(Object.fromEntries(keys.map(k=>[k,all[k]]))))}catch(e){}}
function getWork(){try{return JSON.parse(localStorage.getItem(WORKKEY)||'null')}catch(e){return null}}
function setWork(v){try{localStorage.setItem(WORKKEY,JSON.stringify(v))}catch(e){}}
function workToday(d){const w=getWork();if(!w||!w.days||!w.days.includes(d.getDay()))return null;const at=(s)=>{const[h,m]=s.split(':').map(Number);const t=new Date(d);t.setHours(h,m||0,0,0);return t};return{s:at(w.start||'09:00'),e:at(w.end||'17:00')}}
function planTags(d){const P=getPlans(d);const tags=new Set(P.tags||[]);if(workToday(d)&&!tags.has('off'))tags.add('work');(P.text||'').split(/[,.;\n]|\band\b/).forEach(s=>{for(const[k,v] of Object.entries(PLANS))if(v.kw.test(s))tags.add(k)});return[...tags]}
function bestWindow(D,plan,hrs,mw,vm,span){const now=new Date();let c=hrs.filter(x=>plan.good.includes(x.r)&&!x.night);
  if(span)c=c.filter(x=>x.e>span.s&&x.s<span.e);if(dkey(now)===dkey(D.d))c=c.filter(x=>x.e>now);
  c=c.filter(x=>!vm.some(v=>x.s<v.e&&x.e>v.s));
  const score=x=>{let s=plan.good.length-plan.good.indexOf(x.r);mw.forEach(w=>{if(x.s<w.e&&x.e>w.s&&plan.natal.includes(w.n.n))s+=w.cls==='flow'?3:w.cls==='friction'?-3:1});return s};
  return c.sort((a,b)=>score(b)-score(a))[0]||null}
function planReading(D,key,hrs,mw,vm,label){const plan=PLANS[key]||{t:label,natal:['Sun','Moon','Jupiter'],houses:[],good:['Jupiter','Venus','Sun']};const span=key==='work'?workToday(D.d):null;
  const sig=D.tr.filter(x=>plan.natal.includes(x.n.n)||plan.houses.includes(houseOf(D.chart,x.t.lon)));const r=D.r;let lines=[];
  if(sig[0])lines.push(`${sig[0].cls==='friction'?'Watch for':'Working for you:'} ${sig[0].t.n} ${sig[0].a.name==='opposite'?'opposite':sig[0].a.name} your ${sig[0].n.n==='Ascendant'?'Rising sign':sig[0].n.n}. ${txAdvice(sig[0])}`);
  else if(D.mh&&plan.houses.includes(D.mh))lines.push(`The Moon is in your ${ordinal(D.mh)} house (${HSHORT[D.mh-1]}) today, which puts feeling and focus right here. ${rpick(r,['Follow your gut on it.','Give it your full attention.','It will matter more to you than usual.'])}`);
  else lines.push(rpick(r,['The sky is calm here today, so it goes how you steer it.','No strong planets touch this today, which keeps it simple.','A neutral sky for this: your choices set the tone.']));
  const bw=bestWindow(D,plan,hrs,mw,vm,span);if(bw)lines.push(`<b>Best window:</b> ${fmtT(bw.s)} – ${fmtT(bw.e)} (${bw.r} hour, good for ${HOURUSE[bw.r].split(',')[0]}).`);
  const nowT=new Date(),isT=dkey(nowT)===dkey(D.d);const bad=mw.filter(w=>w.cls==='friction'&&plan.natal.includes(w.n.n)&&(!span||(w.s<span.e&&w.e>span.s))&&(!isT||w.e>nowT));if(bad[0])lines.push(`<b>Go gently</b> ${fmtT(bad[0].s)} – ${fmtT(bad[0].e)}, when the Moon squares or opposes your ${bad[0].n.n}.`);
  const v=vm.find(x=>(!span||(x.s<span.e&&x.e>span.s))&&(!isT||x.e>nowT));if(v)lines.push(`Avoid starting anything new ${fmtT(v.s,D.d)} – ${fmtT(v.e,D.d)} (void Moon); finishing is fine.`);
  if(key==='work'&&D.pn)lines.push(`Personal day ${D.pn.pd}: ${PDAY[D.pn.pd].toLowerCase()}`);
  if(key==='friends'&&D.ps.type)lines.push(D.ps.intro?'Plan an exit time so you enjoy it without draining.':'You recharge with people today: say yes.');
  if(key==='gym'&&D.ps.ennea)lines.push(D.ps.ennea===9||D.ps.ennea===5?'Pick a set plan before you go so you do not talk yourself out of it.':'Listen to your body: strong, not reckless.');
  return `<div class="plan"><div class="planh"><span class="g">${plan.g||'✦'}</span><b>${esc(plan.t)}</b>${span?`<span class="note">${fmtT(span.s)} – ${fmtT(span.e)}</span>`:''}</div>${lines.map(l=>`<p>${l}</p>`).join('')}</div>`}
function plansCard(D){const P=getPlans(D.d),tags=planTags(D.d),w=getWork();let L;try{L=obsLoc()}catch(e){L={lat:33.45,lon:-112.07,name:''}}
  let hrs=[],mw=[],vm=[];try{hrs=planetaryHours(D.d,L);mw=moonWindows(D.chart,D.d);vm=voidMoon(D.d)}catch(e){}
  const extra=(P.text||'').split(/[,.;\n]/).map(s=>s.trim()).filter(s=>s&&!Object.values(PLANS).some(v=>v.kw.test(s)));
  let h=`<section class="card plans"><div class="lbl">Your plans today</div><p class="note" style="margin:4px 0 10px">Tell the stars what you are doing and the reading will fit around it.</p>
  <div class="chips">${Object.entries(PLANS).map(([k,v])=>`<button class="pchip${tags.includes(k)?' on':''}" data-plan="${k}" aria-pressed="${tags.includes(k)}">${v.t}</button>`).join('')}</div>
  <div class="row" style="margin-top:10px"><input id="plantext" type="text" placeholder="Or type it: dentist at 2, recording music tonight…" value="${esc(P.text||'')}" style="flex:1 1 200px"><button class="btn small" id="plansave">Add</button></div>
  <details class="worksched"><summary class="note">${w?`Usual work: ${w.days.map(i=>'SMTWTFS'[i]).join(' ')} · ${w.start}–${w.end}`:'Set your usual work schedule'}</summary><div class="row" style="margin-top:8px">${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((n,i)=>`<label class="wd"><input type="checkbox" data-wday="${i}" ${w&&w.days.includes(i)?'checked':''}>${n}</label>`).join('')}</div><div class="row" style="margin-top:8px"><label class="note">Start <input id="wstart" type="time" value="${w?w.start:'09:00'}"></label><label class="note">End <input id="wend" type="time" value="${w?w.end:'17:00'}"></label><button class="btn ghost small" id="worksave">Save schedule</button>${w?'<button class="btn ghost small" id="workclear">Clear</button>':''}</div></details>`;
  if(tags.length||extra.length)h+=`<div class="planlist">${tags.map(k=>planReading(D,k,hrs,mw,vm)).join('')}${extra.map(s=>planReading(D,'',hrs,mw,vm,s)).join('')}</div>`;
  return h+`</section>`}
document.addEventListener('click',e=>{const c=e.target.closest('[data-plan]');if(c){const P=getPlans(todayDate);const s=new Set(P.tags||[]);s.has(c.dataset.plan)?s.delete(c.dataset.plan):s.add(c.dataset.plan);P.tags=[...s];setPlans(todayDate,P);renderToday();return}
  if(e.target.id==='plansave'){const P=getPlans(todayDate);P.text=$('plantext').value.trim();setPlans(todayDate,P);renderToday();return}
  if(e.target.id==='worksave'){const days=[...document.querySelectorAll('[data-wday]')].filter(x=>x.checked).map(x=>+x.dataset.wday);setWork({days,start:$('wstart').value||'09:00',end:$('wend').value||'17:00'});renderToday();return}
  if(e.target.id==='workclear'){try{localStorage.removeItem(WORKKEY)}catch(x){}renderToday()}});
document.addEventListener('keydown',e=>{if(e.target.id==='plantext'&&e.key==='Enter'){e.preventDefault();$('plansave').click()}});

// ---- the top of Today ----
function dailyTop(p,d){const D=dailyData(p,d),W=wordForToday(D),I=insight(D),ph=moonPhase(d),ms=SIGNS[D.ms];
  let h=`<section class="card word"><div class="wordrow"><div class="wmoon">${moonSvg(ph.ang).replace('width="60" height="60"','width="70" height="70"')}</div><div><div class="lbl">The word for today</div><p class="whead">${esc(W.txt)}</p><div class="note">${W.x?`<button class="term" data-tx="${txTag(W.x,D.chart,'your',d)}">${esc(W.src)}</button>`:esc(W.src)} · ${PHASES[ph.i]}, ${ph.illum}% lit${D.mh?` · Moon in your ${ordinal(D.mh)} house`:''}</div></div></div></section>`;
  h+=`<section class="card insight"><div class="lbl">Insight</div><div class="er"><div><b class="emb">Embrace</b><ul>${I.E.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div><div><b class="rel">Release</b><ul>${I.R.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div></div></section>`;
  h+=plansCard(D);
  h+=`<section class="card thh"><div class="lbl">Through the Houses</div>${(()=>{const used=new Set();return AREAS.map(A=>{const a=areaReading(D,A,used);return `<details class="area"><summary><span class="g">${A.g}${VS}</span><span>${A.t}</span><span class="asrc">${esc(a.src)} ›</span></summary><div class="ab">${a.html}</div></details>`}).join('')})()}</section>`;
  h+=hoursCard(D);
  if(!D.chart)h+=`<div class="empty" style="margin-top:12px">Add your birth date, time and city in <button class="term" data-view-go="me">Me</button> to make every line here personal.</div>`;
  return h}

function scrollHoursToNow(){const l=document.querySelector('.hlist'),n=l&&l.querySelector('.hrow.now');if(l)l.scrollTop=n?n.offsetTop-l.offsetTop-40:(l.querySelector('.hrow:not(.night)')||{offsetTop:l.offsetTop}).offsetTop-l.offsetTop-40}
