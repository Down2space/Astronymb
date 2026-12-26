// ---- Daily art: a real public-domain photo (NASA, The Met) picked by today's sky, never repeated ----
const ART_KEY='astro-art',ART_USED='astro-artused';
const artGet=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const artSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};

// What to search for. Space and landscapes come from NASA; ancient things and 1800s photos of ruins from The Met.
const NASA_EL={Fire:['solar flare','solar prominence','supernova remnant','star forming region','total solar eclipse corona'],
 Water:['orion nebula','aurora from space','ocean from orbit','europa','moonrise','crab nebula','ring nebula'],
 Air:['earth limb','clouds from orbit','sunrise from orbit','jupiter clouds','spacewalk'],
 Earth:['lunar surface','mars curiosity','canyon from orbit','desert from space','meteor crater']};
const NASA_PL={Sun:['solar dynamics observatory sun','total solar eclipse'],Moon:['full moon','lunar orbiter','earthrise'],Mercury:['mercury messenger'],Venus:['venus magellan','transit of venus'],Mars:['mars rover panorama','mars dunes','olympus mons'],Jupiter:['jupiter juno','great red spot'],Saturn:['saturn cassini rings','saturn'],Uranus:['uranus voyager'],Neptune:['neptune voyager','triton'],Pluto:['pluto new horizons','charon']};
const NASA_MAN=['apollo astronaut lunar surface','gemini spacewalk','apollo geology training arizona','astronaut desert training','mercury astronaut','apollo footprint','pressure suit test','lunar module astronaut','apollo eva'];
const NASA_LAND=['mars panorama','arizona geology field training','antarctica meteorite','volcano from space','mars sand dunes','lunar crater','meteor crater arizona','death valley'];
const SIGN_MET=[[['ram',[10,13,3]],['Amun',[10]]],[['bull',[3,10,13]],['Apis',[10]]],[['Dioscuri',[13]],['twins',[5,13]]],[['scarab',[10]],['crab',[13,5]]],[['lion',[3,10,13]],['sphinx',[10,13]]],[['Demeter',[13]],['Isis',[10]]],[['balance',[13,10]],['Maat',[10]]],[['scorpion',[3,10]],['Serket',[10]]],[['centaur',[13]],['horse',[13,3]]],[['goat',[3,13]],['ibex',[3]]],[['amphora',[13]],['libation',[13,3]]],[['fish',[10,13,5]],['dolphin',[13]]]];
const EG_PL={Sun:'Ra',Moon:'Thoth',Mercury:'Thoth',Venus:'Hathor',Mars:'Horus',Jupiter:'Amun',Saturn:'Osiris',Uranus:'Nut',Neptune:'Nun',Pluto:'Anubis'};
const PL_MET={Sun:[['sun',[10,5]],['falcon',[10]]],Moon:[['crescent',[3,14]],['Thoth',[10]]],Mercury:[['Hermes',[13]],['ibis',[10]]],Venus:[['Aphrodite',[13]],['Hathor',[10]]],Mars:[['warrior',[13,3]],['helmet',[13]]],Jupiter:[['Zeus',[13]],['eagle',[13,3]]],Saturn:[['sarcophagus',[10,13]],['Kronos',[13]]],Uranus:[['astrolabe',[14]],['celestial',[14]]],Neptune:[['Poseidon',[13]],['dolphin',[13]]],Pluto:[['Osiris',[10]],['Anubis',[10]]]};
const MET_PHOTO=['temple','pyramid','sphinx','Karnak','Philae','obelisk','ruins','colossus','Thebes','Baalbek','Luxor','Abu Simbel'];
const ARTBAD=/\b(press|conference|logo|chart|graph|diagram|meeting|briefing|award|ceremony|headshot|infographic|illustration|artist'?s? concept|rendering|animation|poster|patch|emblem|portrait|official photo|group photo|signing|visit|tour)\b/i;

// Symbols the app can recognise in a photo's own title and keywords, and what they mean.
const SYM=[
 [/\b(lion|lioness|sphinx)\b/i,'The lion','the Sun\u2019s animal since Babylon: the heart, courage, the wish to be seen',{pl:'Sun',sign:4}],
 [/\b(ram|aries)\b/i,'The ram','Aries\u2019 emblem and the spring Sun of Egypt\u2019s Amun: the first push of a new cycle',{sign:0,pl:'Mars'}],
 [/\b(bull|ox|apis|taurus)\b/i,'The bull','Taurus and the sacred Apis bull: patience, fertility, what grows slowly and lasts',{sign:1,pl:'Venus'}],
 [/\b(twins?|dioscuri|gemini)\b/i,'The twins','Gemini\u2019s pair: two minds in conversation, the mortal and the immortal side by side',{sign:2,pl:'Mercury'}],
 [/\b(scarab|beetle|khepri|crab)\b/i,'The scarab','the old Egyptian stand-in for the crab, so it belongs to Cancer: the soul rolling its own Sun back into the morning',{sign:3,pl:'Moon'}],
 [/\b(scales?|balance|ma'?at)\b/i,'The scales','Libra and Ma\u2019at\u2019s feather: weighing the heart honestly',{sign:6,pl:'Venus'}],
 [/\b(scorpion|serqet|selket)\b/i,'The scorpion','Scorpio\u2019s creature and the sign of Serqet, who guarded the dead: power that protects as easily as it stings',{sign:7,pl:'Mars'}],
 [/\b(horse|centaur|archer|bow)\b/i,'The archer','Sagittarius\u2019 sign: aim, distance and the long ride toward meaning',{sign:8,pl:'Jupiter'}],
 [/\b(goat|ibex)\b/i,'The goat','Capricorn\u2019s emblem, the climber who keeps going on bare rock',{sign:9,pl:'Saturn'}],
 [/\b(vessel|jar|amphora|pitcher|water)\b/i,'The water-bearer\u2019s jar','the sign of Aquarius, pouring out what it knows for everyone',{sign:10,pl:'Saturn'}],
 [/\b(fish|dolphin)\b/i,'The fish','Pisces\u2019 emblem: moving through deep water by feel rather than sight',{sign:11,pl:'Jupiter'}],
 [/\b(goddess|isis|demeter|grain|wheat)\b/i,'The goddess with grain','the Virgin of the harvest, Virgo: care, craft, the useful detail',{sign:5,pl:'Mercury'}],
 [/\b(falcon|horus|hawk)\b/i,'The falcon','Horus, whose eyes were the Sun and the Moon: seeing your life from high above',{pl:'Sun'}],
 [/\b(ibis|thoth|hermes|mercury messenger)\b/i,'Thoth, or Hermes,','the scribe and messenger of the gods, the planet Mercury: words, signs, crossings',{pl:'Mercury'}],
 [/\b(aphrodite|venus|hathor)\b/i,'Venus','beauty, love and what you value enough to keep',{pl:'Venus'}],
 [/\b(mars|ares|warrior|helmet|armou?r)\b/i,'Mars','the warrior: drive, nerve and the fight worth having',{pl:'Mars'}],
 [/\b(jupiter|zeus|eagle|thunderbolt)\b/i,'Jupiter','the sky-king: growth, generosity and faith',{pl:'Jupiter'}],
 [/\b(saturn|kronos|rings?|sarcophagus|tomb|coffin)\b/i,'Saturn','the keeper of time and limits: endings that make room for what lasts',{pl:'Saturn'}],
 [/\b(osiris|anubis|jackal|hades|pluto)\b/i,'The underworld guide','the jackal and the risen king who lead souls through the dark and out again: Pluto\u2019s descent and return',{pl:'Pluto'}],
 [/\b(neptune|poseidon|ocean|sea|triton)\b/i,'The sea','Neptune\u2019s realm: dreams, intuition, the boundary that dissolves',{pl:'Neptune'}],
 [/\b(uranus|lightning|aurora)\b/i,'Sudden light','Uranus\u2019 signature: the sudden flash that changes the whole picture',{pl:'Uranus'}],
 [/\b(moon|lunar|crescent|selene|earthrise|moonrise)\b/i,'The Moon','feelings, memory and the tides of the body: Cancer\u2019s ruler',{pl:'Moon',sign:3}],
 [/\b(sun|solar|corona|eclipse|helios|\bra\b)\b/i,'The Sun','your core self and life force: Leo\u2019s ruler',{pl:'Sun',sign:4}],
 [/\b(nebula|star forming|stellar nursery)\b/i,'A nebula','a cloud where stars are being born: something new taking shape before it can be seen'],
 [/\b(supernova|remnant)\b/i,'A dying star','the explosion that scatters the elements every living thing is made from: endings as seeds'],
 [/\b(galaxy|galaxies|milky way)\b/i,'A galaxy','a hundred billion suns turning around one center: the self and everything it orbits'],
 [/\b(astronaut|spacewalk|eva|spacesuit|suit|cosmonaut)\b/i,'The traveler','one person far from home, sealed in a suit, carrying their own air: the soul on its journey through the spheres'],
 [/\b(footprint|boot)\b/i,'A footprint','proof that someone was here: the small mark that outlasts the moment'],
 [/\b(pyramid|obelisk)\b/i,'The pyramid','stone pointed at the sky, built to line up with stars and the Sun: as above, so below'],
 [/\b(temple|shrine|sanctuary|karnak|philae|luxor|baalbek|abu simbel|thebes)\b/i,'The temple','a house built for the sky to visit: the part of your day you keep sacred'],
 [/\b(ruins?|colossus|column|statue)\b/i,'A ruin','what stays after the people are gone: a question about what in your life is built to last'],
 [/\b(desert|dune|sand|death valley)\b/i,'The desert','the place prophets went to hear clearly: emptiness that sharpens the signal'],
 [/\b(crater|meteor)\b/i,'A crater','where something arrived from the sky and changed the ground for good'],
 [/\b(mountain|volcano|olympus mons|canyon)\b/i,'The mountain','the climb and the long view, Saturn\u2019s rock and Mars\u2019 fire'],
 [/\b(cloud|clouds|limb|atmosphere|sunrise)\b/i,'The thin blue line','the edge of the air that keeps us alive: the boundary between here and the unknown'],
 [/\b(serpent|snake|cobra|uraeus)\b/i,'The serpent','the coiled power of renewal; the lunar nodes were once drawn as a dragon\u2019s head and tail'],
 [/\b(eye|wedjat|udjat)\b/i,'The eye','the Eye of Horus, made whole again after being torn: healing and clear sight'],
 [/\b(astrolabe|celestial|globe|zodiac)\b/i,'The star instrument','a tool for reading the sky by hand, the same work this app does for you'],
];
const SYMLORE={'The lion':'lion','The scarab':'scarab','The scales':'maat','The scorpion':'scorpion-symbol','The falcon':'horus','Thoth, or Hermes,':'thoth','Venus':'aphrodite','Mars':'ares','Jupiter':'zeus','Saturn':'kronos','The underworld guide':'anubis','The sea':'poseidon','Sudden light':'ouranos','The Moon':'selene','The Sun':'ra','A galaxy':'milky-way','The pyramid':'giza','The temple':'karnak','The serpent':'serpent','The eye':'eye-of-horus','The star instrument':'uraniborg','The goddess with grain':'persephone','The bull':'aldebaran','The desert':'set','A dying star':'phoenix','The water-bearer\u2019s jar':'ouranos','The fish':'fomalhaut','The archer':'zeus','The goat':'kronos','The ram':'ares','The twins':'hermes'};
SYM.forEach(x=>{x[4]=SYMLORE[x[1]]||null});
const ELREASON={Fire:'the realm of light and heat',Water:'the deep places: night, water and the inner tides',Air:'the open sky and the thin edge of the air',Earth:'stone, dust and solid ground'};


// Art from the books: public-domain illustrations, found on Wikimedia Commons.
const ARTBOOKS=[
 {k:'hall',book:'The Secret Teachings of All Ages',by:'Manly P. Hall, plates by J. Augustus Knapp, 1928',q:'"Secret Teachings of All Ages"',w:3,note:'Hall\u2019s book reads the symbols hidden in the old Mysteries, the same symbolic language this app uses to read the sky'},
 {k:'rackham',book:'A Midsummer Night\u2019s Dream',by:'illustrated by Arthur Rackham, 1908',q:'incategory:"Arthur_Rackham\'s_illustrations_of_A_Midsummer_Night\'s_Dream"',w:1,moon:1,note:'Shakespeare\u2019s fairy night runs on the Moon: lovers lost in the woods, a fairy queen, a night where nothing is what it seems'},
 {k:'cellarius',book:'Harmonia Macrocosmica',by:'Andreas Cellarius, 1660',q:'Cellarius "Harmonia Macrocosmica"',w:2,note:'a 1660 atlas of the heavens: the sky drawn as people believed it was built, with the zodiac wrapped around the world'},
 {k:'urania',book:'Urania\u2019s Mirror',by:'constellation cards, London, 1824',q:'"Urania\'s Mirror"',w:2,sign:1,note:'cards made so people could hold them up to a candle and learn the stars by their pricked-through holes'},
 {k:'waite',book:'The Pictorial Key to the Tarot',by:'A. E. Waite, art by Pamela Colman Smith, 1910',q:'"Rider-Waite" tarot',w:2,tarot:1,note:'each major card is tied to a planet or sign in the Golden Dawn system that Waite worked in'},
 {k:'budge',book:'The Gods of the Egyptians',by:'E. A. Wallis Budge, 1904',q:'Budge "Gods of the Egyptians"',w:2,note:'Budge gathered the star gods of Egypt, from Nut who swallows the Sun each night to Ra who sails it back at dawn'},
 {k:'lilly',book:'Christian Astrology',by:'William Lilly, 1647',q:'Lilly "Christian Astrology"',w:1,note:'the first great astrology textbook in English, the root of the old manuals on your shelf'},
 {k:'fludd',book:'Utriusque Cosmi Historia',by:'Robert Fludd, 1617 (reproduced throughout Hall)',q:'Fludd "Utriusque Cosmi"',w:2,note:'Fludd drew the universe as one living ladder from God down through the planets to the body, as above, so below'},
];
const TAROT={Sun:'Sun',Moon:'Moon',Mercury:'Magician',Venus:'Empress',Mars:'Tower',Jupiter:'Wheel of Fortune',Saturn:'World',Uranus:'Fool',Neptune:'Hanged Man',Pluto:'Judgement'};
const CONST=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
async function commonsPick(B,extra,r,used){
  for(const q of (extra?[B.q+' '+extra,B.q]:[B.q]))for(const off of [0,100,200]){
    const url=`https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=100&gsroffset=${off}&gsrsearch=${encodeURIComponent(q+' filetype:bitmap')}&prop=imageinfo&iiprop=url|mime|extmetadata&iiurlwidth=1000`;
    let j;try{j=await artJSON(url)}catch(e){if(e&&e.name==='AbortError')throw e;break}
    const pages=Object.values((j.query&&j.query.pages)||{});if(!pages.length)break;
    for(const pg of shuffle(r,pages)){const ii=pg.imageinfo&&pg.imageinfo[0];if(!ii)continue;const id='c:'+pg.pageid;if(used[id])continue;
      if(!/jpeg|png/.test(ii.mime||''))continue;const md=ii.extmetadata||{};const lic=((md.LicenseShortName&&md.LicenseShortName.value)||'')+' '+((md.License&&md.License.value)||'');
      if(!/public domain|^\s*pd|\bpd\b|cc0/i.test(lic))continue;
      const desc=((md.ImageDescription&&md.ImageDescription.value)||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
      const title=(desc&&desc.length<120?desc:pg.title.replace(/^File:/,'').replace(/\.(jpe?g|png)$/i,'').replace(/_/g,' ')).trim();
      return{id,src:'book',book:B,img:ii.thumburl||ii.url,title,date:'',place:'',kw:pg.title+' '+((md.Categories&&md.Categories.value)||''),desc:desc.slice(0,400),link:ii.descriptionurl,q}}
    if(pages.length<100)break}
  return null}

const artTimeout=(ms)=>{const c=new AbortController();setTimeout(()=>c.abort(),ms);return c.signal};
async function artJSON(url){
  if(window.CapNative&&window.CapHttp){try{const r=await window.CapHttp.get({url,connectTimeout:12000,readTimeout:12000});if(r.status===200)return typeof r.data==='string'?JSON.parse(r.data):r.data}catch(e){}}
  const r=await fetch(url,{signal:artTimeout(12000)});if(!r.ok)throw new Error('http '+r.status);return r.json()}

async function nasaPick(q,r,used){
  const base=`https://images-api.nasa.gov/search?media_type=image&q=${encodeURIComponent(q)}`;
  let j=await artJSON(base);const hits=(j.collection&&j.collection.metadata&&j.collection.metadata.total_hits)||0;
  const pages=Math.min(Math.ceil(hits/100),8);if(pages>1){const pg=1+Math.floor(r()*pages);if(pg>1)try{j=await artJSON(base+'&page='+pg)}catch(e){}}
  const items=shuffle(r,(j.collection&&j.collection.items)||[]);
  for(const it of items){const d=it.data&&it.data[0];if(!d||!d.nasa_id)continue;const id='n:'+d.nasa_id;if(used[id])continue;
    if(ARTBAD.test(d.title||'')||ARTBAD.test((d.keywords||[]).join(' ')))continue;
    const L=it.links||[];const pick=L.find(l=>/~medium\./.test(l.href))||L.find(l=>/~small\./.test(l.href))||L.find(l=>l.render==='image')||L[0];if(!pick)continue;
    const yr=(d.date_created||'').slice(0,4);
    return{id,src:'nasa',img:pick.href.replace(/^http:/,'https:'),title:(d.title||'').trim(),date:yr,place:d.center?`NASA ${d.center}`:'NASA',kw:(d.keywords||[]).join(' '),desc:(d.description||'').slice(0,400),link:`https://images.nasa.gov/details/${encodeURIComponent(d.nasa_id)}`,q}}
  return null}

async function metPick(q,dept,r,used){
  const j=await artJSON(`https://collectionapi.metmuseum.org/public/collection/v1/search?hasImages=true&departmentId=${dept}&q=${encodeURIComponent(q)}`);
  const ids=shuffle(r,(j.objectIDs||[]).slice(0,400));let tries=0;
  for(const n of ids){const id='m:'+n;if(used[id])continue;if(++tries>8)break;
    let o;try{o=await artJSON(`https://collectionapi.metmuseum.org/public/collection/v1/objects/${n}`)}catch(e){continue}
    if(!o||!o.isPublicDomain||!o.primaryImageSmall)continue;
    return{id,src:'met',img:o.primaryImageSmall,title:(o.title||'').trim(),date:o.objectDate||'',place:[o.culture,o.period,o.country].filter(Boolean).join(', ')||o.department||'',kw:[o.objectName,o.medium,(o.tags||[]).map(t=>t.term).join(' ')].filter(Boolean).join(' '),desc:'',link:o.objectURL||`https://www.metmuseum.org/art/collection/search/${n}`,q,dept}}
  return null}

function artThread(D){const top=D.tr.find(x=>x.t.n!=='Moon')||D.tr[0];if(!top||!D.chart)return null;
  const np=pointsOf(D.chart).find(p=>p.n===top.n.n);const ns=np?signOf(np.lon):signOf(pointsOf(D.chart).find(p=>p.n==='Sun').lon);
  return{x:top,tp:top.t.n,n:top.n.n,ns,asp:top.a.name==='opposite'?'opposite':top.a.name,cls:top.cls}}
function artPlan(D){const r=rng(dkey(D.d)+'|art|'+((D.p&&D.p.name)||'')+'|'+((D.p&&D.p.date)||'')+'|'+((D.p&&D.p.time)||''));const ph=moonPhase(D.d);
  const th=artThread(D);const sg=SIGNS[D.ms];const tp=th?th.tp:sg.r.split(' ')[0];const ns=th?th.ns:D.ms;
  const big=ph.illum>=97||ph.illum<=3||!!(th&&th.cls==='intense');
  const pref={Sun:'space',Moon:'space',Mercury:'ancient',Venus:'ancient',Mars:'ancient',Jupiter:'book',Saturn:'photo',Uranus:'man',Neptune:'land',Pluto:'land'}[tp]||'ancient';
  const x=r();const kind=big&&(ph.illum>=97||ph.illum<=3)&&x<.5?'space':x<.55?pref:x<.75?'book':x<.87?(pref==='space'?'ancient':'space'):['man','land','photo'][Math.floor(r()*3)];
  return{r,ph,th,tp,ns,pl:tp,el:SIGNS[ns].el,ms:D.ms,big,kind,blend:big||r()<.3}}

// Ask one source for a picture tied to today's thread: the moving planet and the sign of the natal point it touches.
async function artFetchKind(kind,P,used){const r=P.r;const tries=[];const nsw=SIGN_MET[P.ns],pw=PL_MET[P.tp]||[];
  if(kind==='space'){const fullNew=P.ph.illum>=97?['full moon']:P.ph.illum<=3?['new moon','earthshine']:[];
    [...(P.tp==='Moon'?fullNew:[]),...shuffle(r,(NASA_PL[P.tp]||[]).slice())].forEach(q=>tries.push(['n',q,'','planet']));shuffle(r,NASA_EL[P.el].slice()).forEach(q=>tries.push(['n',q,'','element']))}
  if(kind==='man')shuffle(r,NASA_MAN.slice()).forEach(q=>tries.push(['n',q,'','man']));
  if(kind==='land')shuffle(r,NASA_LAND.slice()).forEach(q=>tries.push(['n',q,'','land']));
  if(kind==='ancient'){const e=rpick(r,nsw),p2=pw.length?rpick(r,pw):null;
    if(p2)tries.push(['m',`${e[0]} ${p2[0]}`,rpick(r,e[1]),'both']);tries.push(['m',e[0],rpick(r,e[1]),'sign']);if(p2)tries.push(['m',p2[0],rpick(r,p2[1]),'planet']);const e2=nsw.find(z=>z!==e);if(e2)tries.push(['m',e2[0],rpick(r,e2[1]),'sign'])}
  if(kind==='photo')shuffle(r,MET_PHOTO.slice()).forEach(q=>tries.push(['m',q,19,'photo']));
  if(kind==='book'){const pool=[];ARTBOOKS.forEach(B=>{let w=B.w;if(B.moon&&(P.tp==='Moon'||P.tp==='Neptune'||P.tp==='Venus'||P.el==='Water'))w+=3;for(let i=0;i<w;i++)pool.push(B)});
    const order=[...new Set(shuffle(r,pool))];for(const B of order.slice(0,4)){const extra=B.tarot?(TAROT[P.tp]||''):B.sign?CONST[P.ns]:B.k==='budge'?(EG_PL[P.tp]||''):B.k==='hall'?nsw[0][0]:'';
      try{const it=await commonsPick(B,extra,r,used);if(it){it.why=B.tarot?'tarot':B.sign?'const':'book';it.kind='book';return it}}catch(e){if(e&&e.name==='AbortError')throw e}}
    return null}
  for(const [s,q,dept,why] of tries.slice(0,5)){try{const it=s==='n'?await nasaPick(q,r,used):await metPick(q,dept,r,used);if(it){it.why=why;it.kind=kind;return it}}catch(e){if(e&&e.name==='AbortError')throw e}}
  return null}

async function artForDay(D){const key=dkey(D.d)+'|'+((D.p&&D.p.date)||'')+'|'+((D.p&&D.p.time)||'');const cache=artGet(ART_KEY,{});if(cache[key])return cache[key];
  if(typeof navigator!=='undefined'&&navigator.onLine===false)return null;
  const P=artPlan(D),used=artGet(ART_USED,{});
  let first=await artFetchKind(P.kind,P,used);if(!first&&P.kind!=='ancient')first=await artFetchKind('ancient',P,used);if(!first)return null;
  const items=[first];
  if(P.blend){const sky=first.src==='nasa';const other=sky?(P.r()<.65?'ancient':'book'):'space';
    const u2=Object.assign({},used,{[first.id]:1});
    for(let i=0;i<3&&items.length<2;i++){const b=await artFetchKind(other,P,u2).catch(()=>null);if(!b)break;const pair=[first.id,b.id].sort().join('+');if(used['p:'+pair]){u2[b.id]=1;continue}items.push(b)}}
  const rec={items,tp:P.tp,ns:P.ns,ms:P.ms,big:P.big,kind:P.kind,th:P.th?{tp:P.th.tp,n:P.th.n,ns:P.th.ns,asp:P.th.asp,cls:P.th.cls}:null};
  items.forEach(it=>used[it.id]=dkey(D.d));if(items.length>1)used['p:'+items.map(i=>i.id).sort().join('+')]=key;artSet(ART_USED,used);
  const keys=Object.keys(cache).sort();while(keys.length>60)delete cache[keys.shift()];cache[key]=rec;artSet(ART_KEY,cache);return rec}

function artSymbols(it){const out=[];for(const txt of [it.title,`${it.kw} ${it.desc}`])for(const s of SYM){if(out.length>=2)break;if(s[0].test(txt)&&!out.some(o=>o[1]===s[1]))out.push(s)}return out}
const TXCLS={flow:'an easy, open line',friction:'pressure worth working with',intense:'a strong, concentrated charge'};
function artPersonal(D,pl,r){const n=artNatal(D.chart,pl);if(!n)return'';const hh=n.h?` in your ${ordinal(n.h)} house`:'';
  let t=rpick(r,[`Your ${pl==='Sun'||pl==='Moon'?'natal '+pl:'own '+pl} sits in ${n.sign.n}${hh}`,`You were born with ${thn(pl)} in ${n.sign.n}${hh}`,`In your birth chart ${(pl==='Sun'||pl==='Moon')?'the '+pl:pl} is in ${n.sign.n}${hh}`])+`, so for you it points at ${(typeof NAREA!=='undefined'&&NAREA[pl])||n.sign.k}.`;
  const tx=D.tr.find(x=>x.n.n===pl&&x.t.n!==pl)||D.tr.find(x=>x.t.n===pl);const an=x=>x.a.name==='opposite'?'opposite':x.a.name;
  if(tx&&tx.n.n===pl)t+=` Today transiting ${tx.t.n} is ${an(tx)} it: ${TXCLS[tx.cls]||'a live connection'}.`;
  else if(tx)t+=` Today ${(pl==='Sun'||pl==='Moon')?'the '+pl:pl} itself is ${an(tx)} your natal ${tx.n.n==='Ascendant'?'Rising sign':tx.n.n}: ${TXCLS[tx.cls]||'a live connection'}.`;
  else if(pl==='Moon')t+=` Today\u2019s Moon is in ${SIGNS[D.ms].n}${D.mh?`, lighting your ${ordinal(D.mh)} house`:''}.`;
  else{const sk=(D.sky||[]).find(x=>x.n===pl);if(sk){const h=houseOf(D.chart,sk.lon);t+=` Right now ${(pl==='Sun'||pl==='Moon')?'the '+pl:pl} is moving through ${SIGNS[signOf(sk.lon)].n}${h?`, your ${ordinal(h)} house`:''}.`}}
  return t}
function artNatal(chart,pl){if(!chart)return null;const p=pointsOf(chart).find(x=>x.n===pl);if(!p)return null;return{sign:SIGNS[signOf(p.lon)],h:houseOf(chart,p.lon)}}
function artShort(it){const t=it.title.replace(/\s+/g,' ');return t.length>70?t.slice(0,67).replace(/\s\S*$/,'')+'\u2026':t}

const NPRON=n=>n==='Ascendant'?'Rising sign':n==='Midheaven'?'Midheaven':n;
function artWhy(rec,D){const rr=rng(dkey(D.d)+'|why|'+rec.items.map(i=>i.id).join('+'));const th=rec.th,out=[];const seen=new Set();
  const nsS=th?SIGNS[th.ns]:SIGNS[rec.ms],tpK='p-'+(th?th.tp:rec.tp).toLowerCase();
  const thread=th?`Today ${tl(tpK,thn(th.tp))} is ${tl('asp-'+(th.asp==='opposite'?'opposite':th.asp),th.asp)} your natal ${esc(NPRON(th.n))}, which sits in ${tl('z-'+nsS.n.toLowerCase(),nsS.n)}.`:`Today the Moon is in ${tl('z-'+SIGNS[rec.ms].n.toLowerCase(),SIGNS[rec.ms].n)}.`;
  rec.items.forEach((it,ix)=>{let w='';const what=`<b>${esc(artShort(it))}</b>${it.date?`, ${esc(it.date)}`:''}${it.place?` (${esc(it.place)})`:''}.`;
    if(it.why==='planet')w=th?`It shows ${thn(th.tp)} itself, the planet moving through your chart today.`:`It shows the sky\u2019s main player today.`;
    else if(it.why==='element')w=`${nsS.n} is ${/^[AEIOU]/.test(nsS.el)?'an':'a'} ${nsS.el.toLowerCase()} sign, so the picture comes from ${ELREASON[nsS.el]}.`;
    else if(it.why==='sign')w=`It carries the old emblem of ${nsS.n}, the sign of the part of you being touched today.`;
    else if(it.why==='both')w=`It joins the emblem of ${nsS.n} (where your ${esc(NPRON(th?th.n:'Sun'))} lives) with a symbol of ${thn(th?th.tp:rec.tp)} (who is visiting it today).`;
    else if(it.why==='man')w=`A lone traveler, because ${th?thn(th.tp):'today\u2019s sky'} asks for the part of the journey you make by yourself.`;
    else if(it.why==='land')w=`Strange, distant ground: ${th?thn(th.tp):'the sky'} pulls you toward what is unfamiliar.`;
    else if(it.why==='photo')w=`Something people built for the sky long ago: ${th?thn(th.tp):'the day'} asks what in your life is built to last.`;
    else if(it.why==='tarot')w=`The tarot card that belongs to ${thn(th?th.tp:rec.tp)} in the old correspondences.`;
    else if(it.why==='const')w=`The constellation of ${nsS.n}, drawn as people learned it by candlelight two centuries ago.`;
    else if(it.why==='book')w=`An old engraving chosen for ${nsS.n} and ${thn(th?th.tp:rec.tp)}.`;
    out.push(`<p>${ix?'Laid over it: ':''}${what} ${w}</p>`);
    artSymbols(it).forEach(S=>{const sp=S[3]&&S[3].pl;if(seen.has(S[1])||[...seen].filter(x=>!x.startsWith('pl:')).length>=2||(sp&&seen.has('pl:'+sp)))return;seen.add(S[1]);if(sp)seen.add('pl:'+sp);
      let line=`<p><b>${esc(S[1])}</b> is ${esc(S[2])}.`;const L=S[3]||{};
      if(L.pl&&D.chart){const pt=artPersonal(D,L.pl,rr);if(pt)line+=' '+esc(pt)}
      else if(L.sign!=null&&D.chart){const pts=pointsOf(D.chart).filter(p=>['Sun','Moon','Ascendant'].includes(p.n)&&signOf(p.lon)===L.sign);if(pts.length)line+=` ${SIGNS[L.sign].n} is your ${pts.map(p=>p.n==='Ascendant'?'Rising sign':p.n+' sign').join(' and ')}, so this one is about you directly.`}
      if(S[4])line+=` ${tl(S[4],'Read the lore \u203a')}`;out.push(line+'</p>')})});
  out.unshift(`<p>${thread}</p>`);
  if(rec.items.length>1)out.push(`<p>Two images on one frame, the sky and the old world laid together: as above, so below. What moves overhead today is meant to land in something you can touch${th?`, and for you that means ${esc((typeof NAREA!=='undefined'&&NAREA[th.n])||'your own life')}`:''}.</p>`);
  return out.join('')}

function artFallback(D,noMoon){const ph=moonPhase(D.d);let st='';const r=rng(dkey(D.d)+'stars');for(let i=0;i<70;i++)st+=`<circle cx="${(r()*390).toFixed(1)}" cy="${(r()*260).toFixed(1)}" r="${(r()<.08?1.2:.3+r()*.6).toFixed(2)}" fill="#fff" opacity="${(.25+r()*.75).toFixed(2)}"/>`;
  return `<svg class="artsvg" viewBox="0 0 390 260" preserveAspectRatio="xMidYMid slice">${st}${noMoon?'':`<g transform="translate(160 90) scale(1.2)">${moonSvg(ph.ang).replace(/<\/?svg[^>]*>/g,'')}</g>`}</svg>`}

let ART_D=null,ART_REC=null,ART_P=null;
const hasBirth=p=>!!(p&&p.date&&p.time&&!p.unk);
function heroHtml(D){ART_D=D;ART_REC=null;const P=dayPalette(D);ART_P=P;applyPalette(P);
  const dots=[P.c1,P.c2,P.c3].map(c=>`<i style="background:${c}"></i>`).join('');
  if(!hasBirth(D.p))return `<section class="hero locked"><div class="artimg">${artFallback(D,1)}</div><div class="herotint"></div>${shapeSvg(P.n,P.c2,'heroshape')}<div class="herolock"><p>Your daily image begins once your birth date and time are saved. Every picture, color and shape is then chosen for your chart and your day.</p><button class="btn small" data-view-go="me">Add my birth details</button></div></section>`;
  return `<section class="hero" data-hero role="button" tabindex="0" aria-label="Today's image. Tap for its meaning."><div class="artimg" id="artimg">${artFallback(D)}<div class="artmsg">Tuning in\u2026</div></div><div class="herotint"></div>${shapeSvg(P.n,P.c2,'heroshape')}<div class="herocap"><span class="hdots">${dots}</span><span>${esc(P.words.join(' \u00b7 '))}</span><span class="hinfo">\u24d8</span></div></section>`}
function openHero(){const D=ART_D,P=ART_P;if(!D||!P)return;let h='';
  if(ART_REC){h+=`<h3>The image</h3>${artWhy(ART_REC,D)}<p class="note">${ART_REC.items.map(it=>`<a href="${esc(it.link)}" target="_blank" rel="noopener">${it.src==='nasa'?'NASA':it.src==='book'?'Wikimedia Commons':'The Met'}: ${esc(artShort(it))} \u203a</a>`).join('<br>')}</p>`}
  else h+=`<p class="note">Today\u2019s image hasn\u2019t arrived yet. It needs an internet connection.</p>`;
  h+=`<h3>Today\u2019s colors</h3><div class="swrow">${[P.c1,P.c2,P.c3].map(c=>`<i style="background:${c}"></i>`).join('')}</div>${colorsWhy(P,D)}<h3>Today\u2019s shape</h3><div class="shapebig">${shapeSvg(P.n,P.c2)}</div>${shapeWhy(P,D)}`;
  T['day-image']={k:'day-image',t:'Your day in image, color and shape',c:'day',html:h,r:[]};openTerm('day-image')}
document.addEventListener('click',e=>{if(e.target.closest('[data-hero]')&&!e.target.closest('a'))openHero()});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches&&e.target.matches('[data-hero]'))openHero()});
async function fillArt(){const D=ART_D;if(!D||!hasBirth(D.p))return;const box=document.getElementById('artimg');if(!box)return;
  let rec=null;try{rec=await artForDay(D)}catch(e){rec=null}
  if(ART_D!==D||!document.getElementById('artimg'))return;
  if(!rec){const m=box.querySelector('.artmsg');if(m)m.textContent='No signal. Your image appears when you\u2019re online.';return}
  ART_REC=rec;
  box.innerHTML=rec.items.map((it,i)=>`<img src="${esc(it.img)}" alt="${esc(it.title)}" referrerpolicy="no-referrer" class="${i?'x2':'x1'}${it.src==='book'?' bk':''}">`).join('')+`<div class="artmsg">Tuning in\u2026</div>`;
  let left=rec.items.length;const done=()=>{if(--left<=0){const m=box.querySelector('.artmsg');if(m)m.remove()}};
  box.querySelectorAll('img').forEach(im=>{im.onload=done;im.onerror=()=>{im.remove();done();if(!box.querySelector('img'))box.insertAdjacentHTML('afterbegin',artFallback(D))}})}
