// ================= SKY: where the planets and bright stars are right now =================
// A 360° panorama: horizon across the middle, straight up (zenith) at the top, and below the
// horizon the part of the sky on the other side of Earth. Tap anything for its meaning for you.
const STARS=[ // name, RA hours (J2000), Dec°, magnitude, constellation, traditional meaning (my words, after Ptolemy and Vivian Robson 1923)
['Sirius',6.752,-16.72,-1.46,'Canis Major','The brightest star. Linked with brilliance, fame and fierce ambition; its rising began the Egyptian new year.'],
['Canopus',6.399,-52.70,-0.74,'Carina','The second brightest star. Linked with voyages, guidance and long journeys.'],
['Arcturus',14.261,19.18,-0.05,'Boötes','The pathfinder: linked with finding new ways, prosperity through your own effort.'],
['Vega',18.616,38.78,0.03,'Lyra','The harp star: charisma, music, art and idealism.'],
['Capella',5.278,46.00,0.08,'Auriga','The little goat: curiosity, learning and a restless love of new things.'],
['Rigel',5.242,-8.20,0.13,'Orion',"Orion's foot: skill, teaching and steady success through knowledge."],
['Procyon',7.655,5.22,0.34,'Canis Minor','Before the dog: a quick rise, but warns that fast success can fade fast.'],
['Betelgeuse',5.919,7.41,0.50,'Orion',"Orion's shoulder: courage, action and success in battle or competition."],
['Altair',19.846,8.87,0.76,'Aquila','The eagle: boldness, ambition and sudden rises.'],
['Aldebaran',4.598,16.51,0.85,'Taurus','One of the four Royal Stars, Watcher of the East: success that lasts only if you keep your integrity.'],
['Antares',16.490,-26.43,1.06,'Scorpius','Royal Star, Watcher of the West: intensity, courage and all-or-nothing passion.'],
['Spica',13.420,-11.16,0.97,'Virgo',"The ear of wheat: talent, gifts and protection; one of the most fortunate stars."],
['Pollux',7.755,28.03,1.14,'Gemini','The bolder twin: sharp wit, daring and a fighting spirit.'],
['Fomalhaut',22.961,-29.62,1.16,'Piscis Austrinus','Royal Star, Watcher of the South: dreams, idealism and spiritual vision, kept pure.'],
['Deneb',20.690,45.28,1.25,'Cygnus','The swan’s tail: a clever, gifted mind.'],
['Regulus',10.139,11.97,1.35,'Leo','Royal Star, Watcher of the North, the heart of the lion: honor and leadership, lost through revenge.'],
['Castor',7.577,31.89,1.58,'Gemini','The thoughtful twin: intellect, writing and teaching.'],
['Polaris',2.530,89.26,1.98,'Ursa Minor','The pole star: the fixed point the sky turns around; steady guidance.'],
['Algol',3.136,40.96,2.1,'Perseus',"Medusa's head, traditionally the most feared star; modern astrologers read it as raw, primal power to be faced, not avoided."],
['Alcyone (Pleiades)',3.791,24.11,2.87,'Taurus','The Seven Sisters: vision, sensitivity and tears; in many cultures a calendar star.']
];
const SKYK='astro-skyloc';
let skyT=null,skyLoc=null;
function obsLoc(){if(skyLoc)return skyLoc;try{const s=JSON.parse(localStorage.getItem(SKYK)||'null');if(s&&isFinite(s.lat))return skyLoc=s}catch(e){}
  const p=myProfile&&myProfile();const c=p&&CITIES[+p.city];return skyLoc=c?{name:c[0],lat:c[1],lon:c[2]}:{name:'Phoenix, AZ',lat:33.45,lon:-112.07}}
function setLoc(l){skyLoc=l;try{localStorage.setItem(SKYK,JSON.stringify(l))}catch(e){}renderSky()}
const OBL=23.4393*Math.PI/180;
function eclToEq(lonDeg,latDeg=0){const l=lonDeg*Math.PI/180,b=latDeg*Math.PI/180;const ra=Math.atan2(Math.sin(l)*Math.cos(OBL)-Math.tan(b)*Math.sin(OBL),Math.cos(l)),dec=Math.asin(Math.sin(b)*Math.cos(OBL)+Math.cos(b)*Math.sin(OBL)*Math.sin(l));return{ra:((ra*180/Math.PI+360)%360)/15,dec:dec*180/Math.PI}}
function starLon(ra,dec,d){const a=ra*15*Math.PI/180,de=dec*Math.PI/180;const lon=Math.atan2(Math.sin(a)*Math.cos(OBL)+Math.tan(de)*Math.sin(OBL),Math.cos(a))*180/Math.PI;return norm(lon+(d.getFullYear()-2000)*50.29/3600)}
const DIRS=['north','northeast','east','southeast','south','southwest','west','northwest'];
const dirOf=az=>DIRS[Math.round(az/45)%8];
function altWords(alt,az){if(alt>75)return `almost straight overhead (${Math.round(alt)}° up)`;if(alt>0)return `${Math.round(alt)}° above the horizon in the ${dirOf(az)}`;return `${Math.round(-alt)}° below the horizon, under the ${dirOf(az)}: on the other side of Earth right now`}
function skyObjects(d,L){const A=window.Astronomy,t=A.MakeTime(d),ob=new A.Observer(L.lat,L.lon,0);const sky=nowSky(d);
  const pl=sky.map(s=>{const eq=A.Equator(s.b,t,ob,true,true),hz=A.Horizon(t,ob,eq.ra,eq.dec,'normal');return{...s,kind:'planet',alt:hz.altitude,az:hz.azimuth}});
  const st=STARS.map(([n,ra,dec,mag,con,mean])=>{const hz=A.Horizon(t,ob,ra,dec,null);return{n,ra,dec,mag,con,mean,kind:'star',alt:hz.altitude,az:hz.azimuth,lon:starLon(ra,dec,d)}});
  const ecl=[];for(let l=0;l<=360;l+=3){const e=eclToEq(l),hz=A.Horizon(t,ob,e.ra,e.dec,null);ecl.push({l,alt:hz.altitude,az:hz.azimuth})}
  return{pl,st,ecl,sunAlt:pl[0].alt}}
const SW=1080,SH=540,X=az=>az/360*SW,Y=alt=>SH/2-alt/90*(SH/2);
function renderSky(){
  const el=$('skyout');if(!el)return;const d=skyT||new Date(),L=obsLoc();let o;try{o=skyObjects(d,L)}catch(e){console.warn(e);el.innerHTML='<p class="note">The sky could not be drawn.</p>';return}
  const sa=o.sunAlt,day=sa>-0.8,tw=sa>-12&&!day;const top=day?'#5d8fc9':tw?'#2b3a63':'#0b1026',bot=day?'#a9c7e6':tw?'#c9876a':'#1a2346';
  let s=`<svg id="skysvg" viewBox="0 0 ${SW} ${SH}" role="img" aria-label="Panorama of the sky: the horizon runs across the middle, straight overhead is the top edge, and below the line is the sky on the other side of Earth">
  <defs><linearGradient id="skyg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient><linearGradient id="grd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2118"/><stop offset="1" stop-color="#0e0b08"/></linearGradient></defs>
  <rect x="0" y="0" width="${SW}" height="${SH/2}" fill="url(#skyg)"/><rect x="0" y="${SH/2}" width="${SW}" height="${SH/2}" fill="url(#grd)"/>`;
  [30,60].forEach(a=>{s+=`<line x1="0" x2="${SW}" y1="${Y(a)}" y2="${Y(a)}" class="skgrid"/><text x="6" y="${Y(a)-4}" class="sklab">${a}° up</text><line x1="0" x2="${SW}" y1="${Y(-a)}" y2="${Y(-a)}" class="skgrid dim"/>`});
  s+=`<text x="6" y="14" class="sklab">Straight overhead</text><text x="6" y="${SH-8}" class="sklab">Straight down, through Earth</text><text x="${SW-8}" y="${SH/2+18}" text-anchor="end" class="sklab">Below the horizon: the other side of Earth</text>`;
  ['N','NE','E','SE','S','SW','W','NW','N'].forEach((c,i)=>{s+=`<line x1="${X(i*45)}" x2="${X(i*45)}" y1="${SH/2-6}" y2="${SH/2+6}" class="skhz"/><text x="${X(i*45)}" y="${SH/2+22}" text-anchor="middle" class="skdir">${c}</text>`});
  s+=`<line x1="0" x2="${SW}" y1="${SH/2}" y2="${SH/2}" class="skhz"/>`;
  // ecliptic (the zodiac belt) with sign glyphs
  let seg='',prev=null;o.ecl.forEach(p=>{const x=X(p.az),y=Y(p.alt);if(prev&&Math.abs(prev.x-x)<SW/2)seg+=`L${x.toFixed(1)} ${y.toFixed(1)}`;else seg+=`M${x.toFixed(1)} ${y.toFixed(1)}`;prev={x}});
  s+=`<path d="${seg}" class="skecl"/>`;
  o.ecl.filter(p=>p.l%30===15&&p.l<360).forEach(p=>{const z=SIGNS[Math.floor(p.l/30)];s+=`<text x="${X(p.az)}" y="${Y(p.alt)-8}" text-anchor="middle" class="skz" data-t="${zkey(Math.floor(p.l/30))}">${z.g}${VS}</text>`});
  o.st.forEach((x,i)=>{const r=Math.max(1.6,4.2-x.mag*1.1);s+=`<g class="skobj${x.alt<0?' below':''}${day&&x.alt>0?' faint':''}" data-sky="s${i}" tabindex="0" role="button" aria-label="${x.n}"><circle cx="${X(x.az)}" cy="${Y(x.alt)}" r="14" fill="transparent"/><circle cx="${X(x.az)}" cy="${Y(x.alt)}" r="${r.toFixed(1)}" class="skstar"/><text x="${X(x.az)+7}" y="${Y(x.alt)+4}" class="skslab">${x.n.split(' ')[0]}</text></g>`});
  const lab={};o.pl.map((x,i)=>({x,i,px:X(x.az),py:Y(x.alt)})).sort((a,b)=>a.px-b.px).forEach((q,k,arr)=>{let dy=32;for(let j=k-1;j>=0&&q.px-arr[j].px<60;j--){if(Math.abs(q.py-arr[j].py)<40&&Math.abs(q.py+dy-(arr[j].py+lab[arr[j].i]))<14)dy+=15}lab[q.i]=dy});
  o.pl.forEach((x,i)=>{s+=`<g class="skobj${x.alt<0?' below':''}" data-sky="p${i}" tabindex="0" role="button" aria-label="${x.n}"><circle cx="${X(x.az)}" cy="${Y(x.alt)}" r="17" class="skpl${x.n==='Sun'?' sun':x.n==='Moon'?' moon':''}"/><text x="${X(x.az)}" y="${Y(x.alt)+6.5}" text-anchor="middle" class="skg">${x.g}${VS}</text><text x="${X(x.az)}" y="${Y(x.alt)+lab[i]}" text-anchor="middle" class="skplab">${x.n}</text></g>`});
  s+='</svg>';
  const ph=moonPhase(d),moon=o.pl[1],A=window.Astronomy;let nf='',nn='';try{nf=A.SearchMoonPhase(180,d,40).date;nn=A.SearchMoonPhase(0,d,40).date}catch(e){}
  const tl_=d.toLocaleString(undefined,{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
  const modeT=`<div class="seg skymode"><button data-skymode="pano" class="${skyMode==='pano'?'on':''}">Sky map</button><button data-skymode="cam" class="${skyMode==='cam'?'on':''}">\u25c9 Camera</button></div>`;
  if(skyMode==='cam'){stopAR();el.innerHTML=`<div class="skyhead"><div><h1 style="margin:0">The sky through your camera</h1><p class="note" style="margin:4px 0 0">From ${esc(L.name)}, live.</p></div></div>${modeT}${arSkyHtml()}`;window.__skyO=o;startAR();return}
  el.innerHTML=`<div class="skyhead"><div><h1 style="margin:0">The sky above you</h1><p class="note" style="margin:4px 0 0">From ${esc(L.name)} · ${tl_}${skyT?'':' (now)'}. ${day?'It is daytime, so stars are hidden by sunlight but still there.':tw?'Twilight.':'Night.'}</p></div></div>
  ${modeT}<div class="skyctl"><button class="btn ghost small" data-skyt="-60">−1 hr</button><button class="btn ghost small" data-skyt="0">Now</button><button class="btn ghost small" data-skyt="60">+1 hr</button><button class="btn ghost small" data-skyt="720">+12 hr</button><select id="skycity" aria-label="Place">${CITIES.map((c,i)=>`<option value="${i}" ${c[0]===L.name?'selected':''}>${esc(c[0])}</option>`).join('')}${CITIES.some(c=>c[0]===L.name)?'':`<option selected>${esc(L.name)}</option>`}</select><button class="btn small" id="skygps">Use my location</button></div>
  <div class="skywrap" id="skywrap">${s}</div><p class="note">Swipe sideways to look around (north, east, south, west). The gold curve is the zodiac belt, where the Sun, Moon and planets travel. Tap a planet, star or sign.</p>
  <div class="card moonbig"><div class="moonsvg">${moonSvg(ph.ang).replace('width="60" height="60"','width="120" height="120"')}</div><div><div class="note">The Moon</div><h2 style="margin:2px 0">${PHASES[ph.i]} · ${ph.illum}% lit</h2><p style="margin:4px 0">In ${SIGNS[signOf(moon.lon)].n}, ${altWords(moon.alt,moon.az)}.</p><p class="note" style="margin:0">${nf?`Next full Moon: ${nf.toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'})}`:''}${nn?` · Next new Moon: ${nn.toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'})}`:''}</p><p style="margin:6px 0 0">${PHASE_TIP[ph.i]}</p></div></div>`;
  const w=$('skywrap');try{const sun=o.pl[0];const c=X(day?sun.az:180)-w.clientWidth/2;w.scrollLeft=Math.max(0,(c/SW)*w.scrollWidth)}catch(e){}
  window.__skyO=o;
}
function riseSet(body,L,d){try{const A=window.Astronomy,ob=new A.Observer(L.lat,L.lon,0),st=new Date(d.getTime()-12*3600e3);const r=A.SearchRiseSet(body,ob,+1,st,2),s=A.SearchRiseSet(body,ob,-1,d,2);const f=x=>x?x.date.toLocaleString(undefined,{weekday:'short',hour:'numeric',minute:'2-digit'}):'';return{r:f(r),s:f(s)}}catch(e){return{}}}
function openSky(id){const o=window.__skyO;if(!o)return;const d=skyT||new Date(),L=obsLoc(),p=myProfile(),{chart}=computeFor(p||{});let h='',title='',r=[];
  if(id[0]==='p'){const x=o.pl[+id.slice(1)],si=signOf(x.lon),z=SIGNS[si],dg=dignity(x.n,si),hh=houseOf(chart,x.lon),rs=riseSet(x.b,L,d);title=`${x.n} in ${z.n}`;
    const asp=pointsOf(chart).filter(n=>n.n!=='North Node').map(n=>{const a=findAspect(x.lon,n.lon,{0:x.n==='Moon'?4:3,60:2.5,90:3,120:3,180:3});return a?{t:x,n,a,cls:aspectClass(a,x.n,n.n)}:null}).filter(Boolean).sort((a,b)=>a.a.exact-b.a.exact);
    h=`<p style="font-size:17px;margin:0">Right now ${thn(x.n)} is ${altWords(x.alt,x.az)}.${rs.r||rs.s?` ${rs.r?`Rises ${rs.r}`:''}${rs.r&&rs.s?', ':''}${rs.s?`sets ${rs.s}`:''}.`:''}</p>
    <details class="deep" open><summary>What it means in ${z.n}</summary><div style="margin-top:8px"><p>${cap(thn(x.n))} is about ${x.k}. At ${fmt(x.lon)} ${tl(zkey(si),z.n)}: ${cap(pisText(x.n,x.lon))}.</p>${dg?`<p><b>${dg.t}:</b> ${dg.d}.</p>`:''}${x.rx?`<p><b>Moving backward (retrograde):</b> a time to review ${thn(x.n)}'s themes rather than start fresh.</p>`:''}${x.n==='Moon'?`<p>${moonPhase(d).illum}% lit, ${PHASES[moonPhase(d).i].toLowerCase()}.</p>`:''}</div></details>
    ${hh?`<details class="deep" open><summary>For you: your ${ordinal(hh)} house</summary><div style="margin-top:8px"><p>${HLONG[hh-1]}</p></div></details>`:''}
    <details class="deep" open><summary>Connections to your birth chart</summary><div style="margin-top:8px">${!chart?'<p class="note">Add your birth date, time and city in Me to see these.</p>':asp.length?asp.map(x=>`<div class="tr ${x.cls} tap" data-tx="${txTag(x,chart,'your',d)}" role="button" tabindex="0"><div class="trh">${x.a.name==='opposite'?'Opposite':x.a.name[0].toUpperCase()+x.a.name.slice(1)} your ${x.n.n==='Ascendant'?'Rising sign':x.n.n} (${x.a.ang}°, ${x.a.exact.toFixed(1)}° from exact)</div><p>${esc(transitMeaning(x))}</p><div class="note">Why? ›</div></div>`).join(''):`<p>${cap(thn(x.n))} isn't making a close angle to any of your birth planets right now.</p>`}</div></details>`;
    r=[pkey(x),zkey(si),...(hh?['h-'+hh]:[]),'transit']}
  else{const x=o.st[+id.slice(1)],si=signOf(x.lon),z=SIGNS[si];title=x.n;
    const nat=pointsOf(chart).filter(n=>n.n!=='North Node').filter(n=>sep(n.lon,x.lon)<=1.5),now_=o.pl.filter(q=>sep(q.lon,x.lon)<=1.5);
    h=`<p style="font-size:17px;margin:0">${x.mean}</p><p>A star in ${x.con}, magnitude ${x.mag} (lower is brighter). Right now it is ${altWords(x.alt,x.az)}.</p>
    <details class="deep" open><summary>Its place in the zodiac</summary><div style="margin-top:8px"><p>Projected onto the zodiac belt it sits at ${fmt(x.lon)} ${tl(zkey(si),z.n)}. Stars move only about 1° every 72 years, so this is almost the same as when you were born.</p>
    <p>${nat.length?`<b>It touches your birth chart:</b> your ${nat.map(n=>n.n==='Ascendant'?'Rising sign':n.n).join(' and ')} ${nat.length>1?'are':'is'} within 1.5° of it. Astrologers read a star on a birth planet as coloring that planet with the star's nature.`:chart?'None of your birth planets are within 1.5° of it, the closeness astrologers use for stars.':'Add your birth details to see whether it touches your chart.'}${now_.length?` Today ${now_.map(q=>q.n).join(' and ')} ${now_.length>1?'are':'is'} passing over it.`:''}</p></div></details>`;
    r=[zkey(si),'zodiac']}
  const key='sky-'+id;T[key]={k:key,t:title,c:'sky',s:'',html:h,r:r.filter(k=>T[k])};openTerm(key)}
document.addEventListener('click',e=>{const g=e.target.closest('[data-sky]');if(g){openSky(g.dataset.sky);return}
  const b=e.target.closest('[data-skyt]');if(b){const m=+b.dataset.skyt;skyT=m?new Date((skyT||new Date()).getTime()+m*60000):null;renderSky();return}
  if(e.target.closest('#skygps')){const done=(la,lo)=>setLoc({name:'Your location',lat:la,lon:lo});const fail=()=>{const b2=$('skygps');if(b2)b2.textContent='Location unavailable'};
    if(window.Capacitor?.isNativePlatform?.()&&window.CapGeo)window.CapGeo.getCurrentPosition({timeout:15000}).then(p=>done(p.coords.latitude,p.coords.longitude)).catch(fail);
    else if(navigator.geolocation)navigator.geolocation.getCurrentPosition(p=>done(p.coords.latitude,p.coords.longitude),fail,{timeout:15000});else fail()}});
document.addEventListener('change',e=>{if(e.target.id==='skycity'){const c=CITIES[+e.target.value];if(c)setLoc({name:c[0],lat:c[1],lon:c[2]})}});
document.addEventListener('keydown',e=>{if(e.key!=='Enter')return;const g=e.target.closest?.('[data-sky]');if(g)openSky(g.dataset.sky);const t=e.target.closest?.('[data-tx]');if(t)openTransit(+t.dataset.tx)});
