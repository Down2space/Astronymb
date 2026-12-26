// ================= PERSONAL HOROSCOPES (day / week / month) =================
// Built only from the person's own chart: transits, the Moon's house, lunations, retrogrades and personal numbers.
const HNAME=['Self','Money and values','Communication','Home and roots','Creativity and romance','Work and health','Partnerships','Shared resources and transformation','Beliefs and travel','Career and calling','Friends and hopes','The hidden and the spiritual'];
const HLONG=[
 'Your body, appearance, first impressions and how you start things. Planets here put you in the spotlight.',
 'Money, possessions, what you value and your sense of self-worth. Planets here stir earning, spending and what feels secure.',
 'Siblings, neighbors, short trips, speech, writing and learning. Planets here make you busy with messages, ideas and errands.',
 'Home, family, roots, the past and your private foundation. Planets here turn attention to home life and inner security.',
 'Creativity, romance, children, play and self-expression. Planets here bring fun, flirtation and the urge to create.',
 'Daily work, routines, health, service and habits. Planets here focus you on tasks, the body and getting organized.',
 'Committed partners, marriage, close one-to-one relationships and open rivals. Planets here put relationships front and center.',
 'Shared money, debts, intimacy, death and rebirth, and what is hidden. Planets here bring depth, intensity and letting go.',
 'Beliefs, philosophy, higher learning, faith and long journeys. Planets here widen your horizons.',
 'Career, reputation, public role and life direction. Planets here bring ambition and visibility.',
 'Friends, groups, community, hopes and wishes for the future. Planets here bring people and plans together.',
 'Solitude, dreams, the subconscious, endings and spiritual life. Planets here call for rest, retreat and reflection.'];
const HSHORT=['you and your body','money and values','talk, learning and siblings','home and family','creativity, romance and play','work, health and routine','partners and close relationships','shared resources, intimacy and change','beliefs, study and travel','career and reputation','friends, groups and hopes','rest, dreams and the spiritual'];
const PMON={1:'A month to begin: start projects and act on your own.',2:'A month for patience, partnership and listening.',3:'A month to express yourself, socialize and create.',4:'A month of steady work, order and building foundations.',5:'A month of change, travel and new experiences: stay flexible.',6:'A month centered on home, family and responsibility.',7:'A month for rest, study, solitude and inner work.',8:'A month for ambition, money matters and taking charge.',9:'A month to finish, forgive and clear space for what comes next.'};
const PYEAR={1:'a fresh start; a nine-year cycle begins.',2:'slow growth, partnership and patience.',3:'expression, friendship and joy.',4:'hard work and building foundations.',5:'change, freedom and movement.',6:'home, love and responsibility.',7:'study, reflection and inner growth.',8:'achievement, money and power.',9:'completion; finish and let go before the new cycle.',11:'inspiration and heightened intuition.',22:'building something large and lasting.'};
const HEB_MONTH={Nisan:'ה',Iyar:'ו',Sivan:'ז',Tamuz:'ח',Tammuz:'ח',Av:'ט',Elul:'י',Tishri:'ל',Tishrei:'ל',Heshvan:'נ',Cheshvan:'נ',Kislev:'ס',Tevet:'ע',Shevat:'צ',Adar:'ק','Adar I':'ק','Adar II':'ק'};
const houseOf=(chart,lon)=>chart&&chart.asc!=null?(signOf(lon)-signOf(chart.asc)+12)%12+1:null;
const hLink=n=>tl('h-'+n,`${ordinal(n)} house`);
function ordinal(n){return n+(['th','st','nd','rd'][(n%100-20)%10]||['th','st','nd','rd'][n%100]||'th')}
function houseLine(chart,lon,what){const h=houseOf(chart,lon);if(!h)return'';return `${what} your ${hLink(h)}, ${HSHORT[h-1]}.`}
const mfor=(x,yr,span)=>{let t=transitMeaning(x).replace(/\byour\b/,yr);if(span)t=t.replace('A good day to','A good time to').replace('Strong energy today','Strong energy');return t};
function noonOf(d){const x=new Date(d);x.setHours(12,0,0,0);return x}
function skyAt(d){return nowSky(d)}
function signName(lon){return SIGNS[signOf(lon)].n}
function zLink(lon){const s=SIGNS[signOf(lon)];return tl('z-'+s.n.toLowerCase(),s.g+VS+' '+s.n)}

// ---------- DAY ----------
function dayReading(p,d,who){
  const {chart}=computeFor(p);const sky=skyAt(d),moon=sky[1],tr=transitsFor(chart,d),pn=personalNums(p,d),wd=WEEKDAY_SEF[d.getDay()];
  const you=who==='You'||!who,nm=you?'you':who,yr=you?'your':who+"'s";
  let s=[];
  const mh=houseOf(chart,moon.lon);
  s.push(`The Moon is in ${zLink(moon.lon)}${mh?`, moving through ${yr} ${hLink(mh)} of ${HSHORT[mh-1]}`:''}. ${mh?(you?moonHouseTip(mh):'For '+esc(who)+': '+moonHouseTip(mh).replace(/^./,c=>c.toLowerCase())):`Feelings take on a ${SIGNS[signOf(moon.lon)].el.toLowerCase()} tone today: ${SIGNS[signOf(moon.lon)].k}.`}`);
  tr.filter(x=>x.t.n!=='Moon').slice(0,2).forEach(x=>{const h=houseOf(chart,x.t.lon);s.push(`<button class="whyb" data-tx="${txTag(x,chart,yr,d)}">Why? ›</button>`+`${x.t.n} ${x.a.name} ${yr} ${x.n.n==='Ascendant'?'Rising sign':x.n.n}: ${mfor(x,yr)}${h?` It works through ${yr} ${hLink(h)}, ${HSHORT[h-1]}.`:''}`)});
  if(pn)s.push(`Personal day ${pn.pd}: ${PDAY[pn.pd].toLowerCase()}`);
  s.push(`On the Tree it is ${byId[wd[1]].n}'s day: ${byId[wd[1]].practice.toLowerCase()}`);
  if(!chart)s.push(`<span class="note">Add a birth time and place for house-by-house detail.</span>`);
  return s.map(x=>`<p>${x}</p>`).join('');
}
function moonHouseTip(h){return ['Your feelings are close to the surface; take care of your body and mood.','Comfort comes from security: tend to money and simple pleasures.','Your mind is busy: talk it through, write, run errands.','A day for home, family and quiet time where you feel safe.','Make room for fun, creativity, romance or time with children.','Get organized: routines, health and small tasks feel satisfying.','Partners and one-to-one time matter most today.','Emotions run deep; honest talk about trust or shared money helps.','You want meaning and space: read, learn, or plan a trip.','Work and reputation are on your mind; you may be more visible.','Friends and groups lift you; share your hopes.','Rest, dream and recharge; a quiet day suits you.'][h-1]}

// ---------- WEEK ----------
function windowEvents(start,days){
  const ev=[];let prev=null;
  for(let i=0;i<=days;i++){const d=noonOf(new Date(start.getTime()+i*86400000));const sky=skyAt(d);
    if(prev)sky.forEach((s,k)=>{const o=prev[k];if(s.n==='Moon')return;if(signOf(s.lon)!==signOf(o.lon))ev.push({d,type:'ingress',p:s,txt:`${s.g}${VS} ${s.n} enters ${zLink(s.lon)}`,lon:s.lon,pis:`${s.n} in ${signName(s.lon)}: ${pisText(s.n,s.lon)}.`});if(s.n!=='Sun'&&Math.sign(s.speed)!==Math.sign(o.speed))ev.push({d,type:'station',p:s,txt:`${s.g}${VS} ${s.n} turns ${s.speed<0?'retrograde':'direct'} in ${zLink(s.lon)}`,lon:s.lon})});
    prev=sky}
  // lunations
  try{const A=window.Astronomy;let q=A.SearchMoonQuarter(new Date(start.getTime()-86400000));for(let k=0;k<12;k++){const t=q.time.date;if(t>new Date(start.getTime()+days*86400000+43200000))break;if(t>=new Date(start.getTime()-43200000)){const moonLon=A.Ecliptic(A.GeoVector('Moon',q.time,true)).elon;ev.push({d:t,type:'phase',q:q.quarter,txt:`${['New Moon','First quarter Moon','Full Moon','Last quarter Moon'][q.quarter]} in ${zLink(moonLon)}`,lon:moonLon})}q=A.NextMoonQuarter(q)}}catch(e){console.warn(e)}
  try{const rr=x=>rich(x).replace(/^<p>|<\/p>$/g,'');comingUp(start,days).filter(e=>['wheel','eclipse','year'].includes(e.type)).forEach(e=>ev.push({d:e.d,type:e.type,lon:e.w?e.w.lon:nowSky(e.d)[1].lon,txt:rr(e.txt),pis:e.w?rr(cap(e.w.t)+': '+e.w.lore):e.type==='eclipse'?rr('Eclipses fall near the Moon\u2019s nodes, the [[dragon|Dragon\u2019s Head and Tail]] that India calls [[rahu-ketu|Rahu and Ketu]]: endings and beginnings arrive faster than planned.'):''}))}catch(e){console.warn(e)}
  return ev.sort((a,b)=>a.d-b.d);
}
function peakTransits(chart,start,days,planets){
  if(!chart)return[];const natal=pointsOf(chart).filter(p=>p.n!=='North Node');const best={};
  for(let i=0;i<=days;i++){const d=noonOf(new Date(start.getTime()+i*86400000));const sky=skyAt(d).filter(s=>planets.includes(s.n));
    sky.forEach(t=>natal.forEach(n=>{const o=['Jupiter','Saturn','Uranus','Neptune','Pluto'].includes(t.n)?1.5:2;const a=findAspect(t.lon,n.lon,{0:o,60:o*.8,90:o,120:o,180:o});if(!a)return;const key=t.n+'|'+n.n+'|'+a.ang;if(!best[key]||a.exact<best[key].a.exact)best[key]={t,n,a,d,cls:aspectClass(a,t.n,n.n)}}))}
  const W={Sun:2,Mercury:2,Venus:2,Mars:3,Jupiter:3,Saturn:4,Uranus:4,Neptune:4,Pluto:4};
  return Object.values(best).sort((x,y)=>(W[y.t.n]*(PERSONAL.includes(y.n.n)?1.5:1))-(W[x.t.n]*(PERSONAL.includes(x.n.n)?1.5:1))||x.a.exact-y.a.exact);
}
const fmtD=d=>d.toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'});
function weekReading(p,start,who){
  const {chart}=computeFor(p);const you=who==='You'||!who,yr=you?'your':who+"'s";const days=6;
  const pk=peakTransits(chart,start,days,['Sun','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto']).slice(0,5).sort((a,b)=>a.d-b.d);
  const ev=windowEvents(start,days);
  let h='';
  if(pk.length){h+=`<h3 class="cmph">This week's themes</h3>${pk.map(x=>{const th=houseOf(chart,x.t.lon);return `<div class="tr ${x.cls} tap" data-tx="${txTag(x,chart,yr,x.d)}" role="button" tabindex="0"><div class="trh">${fmtD(x.d)} · ${x.t.g}${VS} ${x.t.n} ${x.a.name} ${yr} ${x.n.n==='Ascendant'?'Rising sign':x.n.n}</div><p>${esc(mfor(x,yr,1))}</p>${th?`<p class="note">Through ${yr} ${hLink(th)}: ${HSHORT[th-1]}.</p>`:''}</div>`}).join('')}`}
  else if(chart)h+=`<p>A quieter week for ${yr} chart, with no major planet contacts. A good time to keep steady.</p>`;
  else h+=`<p class="note">Add a birth date, time and place to see ${yr} personal themes.</p>`;
  if(ev.length)h+=`<h3 class="cmph">Sky events</h3>${ev.map(e=>{const hh=houseOf(chart,e.lon);return `<div class="tr"><div class="trh">${fmtD(e.d)} · ${e.txt}</div>${hh?`${e.pis?`<p>${e.pis.replace(/: ./,m=>m.toUpperCase())}</p>`:''}<p class="note">Falls in ${yr} ${hLink(hh)}: ${HSHORT[hh-1]}. ${e.type==='phase'?(e.q===0?'A good time to set intentions here.':e.q===2?'Something here comes to a head or into the light.':''):e.type==='station'?'Expect a change of pace in this area.':''}</p>`:''}</div>`}).join('')}`;
  h+=`<h3 class="cmph">Day by day</h3><div class="scroll"><table><thead><tr><th>Day</th><th>Moon</th>${chart&&chart.asc!=null?'<th>House</th>':''}<th>Personal day</th><th>Sefira</th></tr></thead><tbody>`;
  for(let i=0;i<=days;i++){const d=noonOf(new Date(start.getTime()+i*86400000));const m=skyAt(d)[1],pn=personalNums(p,d),mh=houseOf(chart,m.lon),wd=WEEKDAY_SEF[d.getDay()];h+=`<tr><td>${fmtD(d)}</td><td>${zLink(m.lon)}</td>${chart&&chart.asc!=null?`<td>${tl('h-'+mh,String(mh))}</td>`:''}<td>${pn?pn.pd:'–'}</td><td>${tl(wd[1])}</td></tr>`}
  h+=`</tbody></table></div><p class="note">The Moon changes sign every two to three days and colors the mood of each day; the house shows which part of ${yr} life it touches.</p>`;
  return h;
}

// ---------- MONTH ----------
function monthReading(p,d,who){
  const {chart}=computeFor(p);const you=who==='You'||!who,yr=you?'your':who+"'s";
  const start=new Date(d.getFullYear(),d.getMonth(),1),end=new Date(d.getFullYear(),d.getMonth()+1,0),days=Math.round((end-start)/86400000);
  const pn=personalNums(p,new Date(d.getFullYear(),d.getMonth(),15));
  let h=`<h3 class="cmph">${d.toLocaleDateString(undefined,{month:'long',year:'numeric'})}</h3>`;
  if(pn)h+=`<div class="tr"><div class="trh">Personal month ${pn.pm} · personal year ${pn.py}</div><p>${PMON[pn.pm]||''}</p><p class="note">The whole year (${tl('n-'+pn.py,'number '+pn.py)}, ${NM[pn.py][0]}): ${(PYEAR[pn.py]||'')}</p></div>`;
  const ev=windowEvents(start,days);
  const lun=ev.filter(e=>e.type==='phase'&&(e.q===0||e.q===2));
  if(lun.length)h+=`<h3 class="cmph">New and full Moons</h3>${lun.map(e=>{const hh=houseOf(chart,e.lon);return `<div class="tr ${e.q===0?'flow':'intense'}"><div class="trh">${fmtD(e.d)} · ${e.txt}</div><p>${hh?`In ${yr} ${hLink(hh)}, the house of ${HSHORT[hh-1]}. `:''}${e.q===0?'A new beginning: set an intention for this part of life and take one small first step.':'A culmination: what has been building here comes into the light. See it clearly, finish, and let go of what is done.'}</p>${hh?`<p class="note">${HLONG[hh-1]}</p>`:''}</div>`}).join('')}`;
  const fest=ev.filter(e=>['wheel','eclipse','year'].includes(e.type));
  if(fest.length)h+=`<h3 class="cmph">Seasons, festivals and eclipses</h3>${fest.map(e=>`<div class="tr intense"><div class="trh">${fmtD(e.d)} · ${e.txt}</div>${e.pis?`<p>${e.pis}</p>`:''}</div>`).join('')}`;
  const slow=peakTransits(chart,start,days,['Mars','Jupiter','Saturn','Uranus','Neptune','Pluto']).slice(0,4);
  if(slow.length)h+=`<h3 class="cmph">The big influences</h3>${slow.map(x=>{const th=houseOf(chart,x.t.lon),nh=houseOf(chart,x.n.lon);return `<div class="tr ${x.cls} tap" data-tx="${txTag(x,chart,yr,x.d)}" role="button" tabindex="0"><div class="trh">${x.t.g}${VS} ${x.t.n} ${x.a.name} ${yr} ${x.n.n==='Ascendant'?'Rising sign':x.n.n} · strongest ${fmtD(x.d)}</div><p>${esc(mfor(x,yr,1))}</p>${th?`<p class="note">${x.t.n} moves through ${yr} ${hLink(th)} (${HSHORT[th-1]}) and touches ${yr} ${x.n.n==='Ascendant'?'Rising sign':x.n.n}, which sits in ${yr} ${hLink(nh)} (${HSHORT[nh-1]}).</p>`:''}</div>`}).join('')}`;
  else if(chart)h+=`<p>No slow-planet contacts this month: a steady month to build on.</p>`;
  const st=ev.filter(e=>e.type==='station'),ing=ev.filter(e=>e.type==='ingress'&&e.p.n!=='Moon');
  if(st.length||ing.length)h+=`<h3 class="cmph">Planets changing sign or direction</h3>${[...st,...ing].sort((a,b)=>a.d-b.d).map(e=>{const hh=houseOf(chart,e.lon);return `<div class="tr"><div class="trh">${fmtD(e.d)} · ${e.txt}</div>${e.pis?`<p>${e.pis}</p>`:''}${hh?`<p class="note">In ${yr} ${hLink(hh)}: ${HSHORT[hh-1]}. ${e.type==='station'&&e.p.speed<0?'A time to review rather than launch here.':''}</p>`:''}</div>`}).join('')}`;
  const sky=skyAt(new Date(d.getFullYear(),d.getMonth(),15,12));const rx=sky.filter(s=>s.rx).map(s=>s.n);
  if(rx.length)h+=`<p class="note">Retrograde in mid-month: ${rx.join(', ')}.</p>`;
  // Hebrew month (Sefer Yetzirah)
  try{const mids=[start,new Date(d.getFullYear(),d.getMonth(),15),end].map(x=>new Intl.DateTimeFormat('en-u-ca-hebrew',{month:'long'}).format(x));const uniq=[...new Set(mids)];
    const parts=uniq.map(m=>{const L=HEB_MONTH[m];if(!L)return '';const li=LETTERS.findIndex(x=>x[1]===L),z=SIGNS.find(s=>s.L===L);return `${m}: the letter [[l-${LETTERS[li][0].toLowerCase()}|${LETTERS[li][0]} (${L})]] and [[z-${z.n.toLowerCase()}|${z.n}]]`}).filter(Boolean);
    if(parts.length)h+=kabBox(`The Sefer Yetzirah gives each Hebrew month a letter and a sign. This month spans ${parts.join('; ')}.`+' A month\'s letter is a doorway for meditation: trace its shape, say its name, and ask what it opens in you.')}catch(e){}
  return h;
}

// ---------- houses guide ----------
function housesGuide(chart){return `<details class="deep card" style="margin-top:20px"><summary>What the 12 houses mean</summary><p class="note">Houses divide the sky around you at birth into twelve areas of life. A planet moving through a house brings its energy to that area. This app uses whole-sign houses: your Rising sign is your whole first house.</p>${HLONG.map((t,i)=>{const sign=chart&&chart.asc!=null?SIGNS[(signOf(chart.asc)+i)%12]:null;const inH=chart?chart.pos.filter(p=>p.house===i+1).map(p=>p.n):[];return `<div class="tr"><div class="trh">${tl('h-'+(i+1),ordinal(i+1)+' house')} · ${HNAME[i]}${sign?` · ${sign.g}${VS} ${sign.n} for you`:''}</div><p>${t}</p>${inH.length?`<p class="note">Your birth planets here: ${inH.join(', ')}.</p>`:''}</div>`}).join('')}</details>`}

// ---------- block with Day / Week / Month switch ----------
const HZ={};
function horoscopeBlock(p,d,who,key){
  const mode=HZ[key]||'day';const you=who==='You';
  let body='';try{body=mode==='day'?dayReading(p,d,who):mode==='week'?weekReading(p,noonOf(d),who):monthReading(p,d,who)}catch(e){console.warn(e);body='<p class="note">This reading could not be worked out.</p>'}
  const lbl=mode==='day'?d.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'}):mode==='week'?`${fmtD(d)} – ${fmtD(new Date(d.getTime()+6*86400000))}`:d.toLocaleDateString(undefined,{month:'long',year:'numeric'});
  return `<section class="card hz" data-hzkey="${key}"><div class="hzhead"><div><div class="note">${you?'Your horoscope':esc(who)+"'s horoscope"}</div><h2 style="margin:2px 0 0">${esc(lbl)}</h2></div><div class="seg" role="tablist">${['day','week','month'].map(m=>`<button role="tab" aria-selected="${m===mode}" data-hz="${m}">${m[0].toUpperCase()+m.slice(1)}</button>`).join('')}</div></div><div class="hzbody">${body}</div>${p&&p.date?'':`<p class="note">Add ${you?'your':'their'} birth details to make this personal.</p>`}</section>`;
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-hz]');if(!b)return;const sec=b.closest('[data-hzkey]');if(!sec)return;HZ[sec.dataset.hzkey]=b.dataset.hz;window.rerenderHz?.(sec.dataset.hzkey)||(sec.dataset.hzkey==='hz'?renderToday():renderPeople())});

// ---------- you two today ----------
function youTwoToday(A,B){
  if(!A||!A.date||!B)return'';const d=new Date(),moon=skyAt(d)[1],ca=computeFor(A).chart,cb=computeFor(B).chart,ha=houseOf(ca,moon.lon),hb=houseOf(cb,moon.lon),pa=personalNums(A,d),pb=personalNums(B,d);
  let s=[`The Moon is in ${zLink(moon.lon)} today.`];
  if(ha&&hb)s.push(ha===hb?`It lights up the same area for both of you, your ${hLink(ha)} of ${HSHORT[ha-1]}: a natural day to share it.`:`For you it is in your ${hLink(ha)} (${HSHORT[ha-1]}); for ${esc(B.name)} it is in their ${hLink(hb)} (${HSHORT[hb-1]}). Your moods may point in different directions, so say what you need.`);
  if(pa&&pb){const same=pa.pd===pb.pd,sum=red(pa.pd+pb.pd,false).v;s.push(same?`You are both on personal day ${pa.pd}: ${PDAY[pa.pd].toLowerCase()}`:`Your personal day is ${pa.pd} and theirs is ${pb.pd}. Together they add to ${tl('n-'+sum,String(sum))}, ${NM[sum][0].toLowerCase()}: ${PDAY[sum].toLowerCase()}`)}
  // fastest contact: today's Moon or Venus to both charts
  return `<div class="card tr flow" style="margin:10px 0"><div class="trh">You and ${esc(B.name)} today</div>${s.map(x=>`<p>${x}</p>`).join('')}</div>`;
}
