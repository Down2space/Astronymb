// ---- The day's colors and shape: built from the Moon's sign, the day's ruling planet, the strongest transit, the Moon phase and the personal day number ----
const SIGNCOL=[['#e0433a','scarlet'],['#4fa36b','meadow green'],['#f2d14a','bright yellow'],['#c9d6e8','pearl silver'],['#f2a33a','sun gold'],['#8fae6e','sage'],['#e9a6c0','rose'],['#a3264a','deep crimson'],['#8a55d6','royal purple'],['#8a7358','umber'],['#3ab7e8','electric blue'],['#5fc7b2','sea green']];
const PLCOL={Sun:['#f5c542','gold'],Moon:['#d5dde9','silver'],Mercury:['#f08c2e','quicksilver orange'],Venus:['#3fbf86','emerald'],Mars:['#e04a32','iron red'],Jupiter:['#5468d8','royal blue'],Saturn:['#5d4b8a','indigo'],Uranus:['#36d1dc','electric cyan'],Neptune:['#6f78f2','sea violet'],Pluto:['#8e2236','oxblood'],Ascendant:['#e8e1d2','ivory'],Midheaven:['#e8e1d2','ivory'],'North Node':['#c8b6ff','lavender'],Chiron:['#9fbf8f','sage']};
const COLWHY={
 Sun:'gold is the Sun\u2019s metal and color in nearly every tradition: warmth, confidence, the heart',Moon:'silver is the Moon\u2019s metal: reflection, feeling, memory',Mercury:'orange belongs to Mercury in the old Hermetic color scales: quick thought, words, connection',
 Venus:'green is Venus\u2019 color, the color of copper\u2019s patina and of growing things: love, ease, beauty',Mars:'red is iron and blood, Mars\u2019 color: courage, drive, heat',Jupiter:'royal blue is Jupiter\u2019s: the open sky, generosity, faith',
 Saturn:'indigo and black are Saturn\u2019s, the color of lead and long nights: patience, depth, structure',Uranus:'electric cyan is lightning: surprise, freedom, invention',Neptune:'sea violet is the deep water of dreams and intuition',Pluto:'oxblood is the color of the underworld\u2019s hidden riches: depth and rebirth'};
const SIGNWHY=['scarlet for Aries, the first spark of spring fire','meadow green for Taurus, the earth in full bloom','bright yellow for Gemini, quick light and conversation','pearl silver for Cancer, the Moon\u2019s own sign','sun gold for Leo, the Sun\u2019s own sign','sage for Virgo, the harvest field and the healer\u2019s herbs','rose for Libra, Venus\u2019 sign of harmony','deep crimson for Scorpio, intensity and depth','royal purple for Sagittarius, the seeker\u2019s far horizons','umber for Capricorn, mountain stone and patient work','electric blue for Aquarius, the future arriving','sea green for Pisces, the ocean of feeling'];
const SHAPES={1:['circle with a point','the monad: one, the seed, the Sun\u2019s own glyph'],2:['vesica piscis','two circles meeting: partnership and the door between worlds'],3:['triangle','three: creation, the first solid shape'],4:['square','four: foundation, the four directions and elements'],5:['pentagram','five: the human body, freedom, and the star Venus draws'],6:['hexagram','six: fire and water joined, harmony and care'],7:['heptagram','seven: the seven classical planets and the days of the week'],8:['octagram','eight: cycles, power, the eight festivals of the year'],9:['enneagram star','nine: completion, the last single number'],11:['double pillars','eleven: the master number of insight, two pillars of a gateway'],22:['great square within a circle','twenty-two: the master builder, the 22 paths on the Tree'],33:['seed of life','thirty-three: the master teacher']};
const hex2rgb=h=>{const n=parseInt(h.slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255]};
const rgba=(h,a)=>{const[r,g,b]=hex2rgb(h);return `rgba(${r},${g},${b},${a})`};
const mixHex=(a,b,t)=>{const A=hex2rgb(a),B=hex2rgb(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};

function dayPalette(D){const ms=D.ms,ruler=DAYRULER[D.d.getDay()],ph=moonPhase(D.d);const top=D.tr.find(x=>x.t.n!=='Moon');
  const c1=SIGNCOL[ms][0],c2=PLCOL[ruler][0],c3=top?PLCOL[top.t.n][0]:(D.chart?SIGNCOL[signOf(pointsOf(D.chart).find(p=>p.n==='Sun').lon)][0]:'#d4d1c8');
  const tone=top?top.cls:'flow';
  const light=ph.illum/100;// full Moon brighter, new Moon darker
  const n=D.pn?D.pn.pd:universalDay(D.d);
  const words=[SIGNCOL[ms][1],PLCOL[ruler][1]];if(top&&!words.includes(PLCOL[top.t.n][1]))words.push(PLCOL[top.t.n][1]);
  return{c1,c2,c3,tone,light,n,ruler,top,ms,words,shape:SHAPES[n]||SHAPES[n%9||9]}}

function applyPalette(P){const R=document.documentElement.style;
  const acc=mixHex(P.c1,'#ffffff',.18);R.setProperty('--gold',acc);R.setProperty('--day1',P.c1);R.setProperty('--day2',P.c2);R.setProperty('--day3',P.c3);
  R.setProperty('--dayglow',rgba(P.c1,.10+.12*P.light));
  window.DAYPAL={neb:[rgba(P.c1,.18+.12*P.light),rgba(P.c2,.16),rgba(P.c3,.12)],line:rgba(P.c2,.22)};try{drawCosmos()}catch(e){}}

// sacred geometry for a number, drawn as SVG lines
function shapeSvg(n,col,cls){const C=50,R=40;let d='';const poly=(k,step,off=0)=>{let s='';const pts=[...Array(k)].map((_,i)=>{const a=-Math.PI/2+off+i*2*Math.PI/k;return[C+R*Math.cos(a),C+R*Math.sin(a)]});let i=0;for(let j=0;j<=k;j++){const p=pts[i%k];s+=(j?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1);i+=step}return s};
  const circ=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}"/>`;let extra='';
  switch(n){case 1:extra=circ(C,C,R)+circ(C,C,3);break;case 2:extra=circ(C-14,C,26)+circ(C+14,C,26);break;case 3:d=poly(3,1);break;case 4:d=poly(4,1);break;case 5:d=poly(5,2);break;
   case 6:d=poly(3,1)+' '+poly(3,1,Math.PI);break;case 7:d=poly(7,3);break;case 8:d=poly(8,3);break;case 9:d=poly(9,4);break;
   case 11:extra=`<path d="M34 12V88M66 12V88M26 12H42M58 12H74M26 88H42M58 88H74"/>`+circ(C,C,R);break;case 22:extra=circ(C,C,R)+`<rect x="22" y="22" width="56" height="56"/>`;break;
   default:extra=circ(C,C,14)+[...Array(6)].map((_,i)=>circ(C+14*Math.cos(i*Math.PI/3),C+14*Math.sin(i*Math.PI/3),14)).join('')}
  return `<svg class="${cls||''}" viewBox="0 0 100 100" fill="none" stroke="${col}" stroke-width=".9" aria-hidden="true">${d?`<path d="${d}"/>`:''}${extra}<circle cx="${C}" cy="${C}" r="${R+6}" stroke-opacity=".5"/></svg>`}

function colorsWhy(P,D){const sg=SIGNS[P.ms];const lines=[`<b>${cap(SIGNCOL[P.ms][1])}</b>: the Moon is in ${tl('z-'+sg.n.toLowerCase(),sg.n)} today, and the old color for it is ${SIGNWHY[P.ms]}.`,
  `<b>${cap(PLCOL[P.ruler][1])}</b>: ${D.d.toLocaleDateString(undefined,{weekday:'long'})} is ruled by ${tl('p-'+P.ruler.toLowerCase(),thn(P.ruler))}, and ${COLWHY[P.ruler]}.`];
  if(P.top&&P.top.t.n!==P.ruler)lines.push(`<b>${cap(PLCOL[P.top.t.n][1])}</b>: your strongest contact today comes from ${tl('p-'+P.top.t.n.toLowerCase(),thn(P.top.t.n))}; ${COLWHY[P.top.t.n]||'its color carries its nature'}.`);
  lines.push(`The light level follows the Moon, ${moonPhase(D.d).illum}% lit${P.tone==='friction'?', and the colors run deeper because today\u2019s main contact is a challenge':P.tone==='intense'?', and the glow is stronger because today\u2019s main contact is intense':''}.`);
  return lines.map(l=>`<p>${l}</p>`).join('')}
function shapeWhy(P,D){return `<p><b>The ${esc(P.shape[0])}</b> is drawn for ${D.pn?'your personal day':'the universal day'} number <b>${P.n}</b>: ${esc(P.shape[1])}. ${tl('n-'+P.n,'More about '+P.n)}.</p>`}
