// ================= PERSONALITY, COLOR, NUMBER =================
// 16 types: Jung's functions (Psychological Types, 1921) as later systematized by Myers and Briggs.
// Chart fit uses Liz Greene's pairing of elements with Jung's functions (Relating, 1977):
// fire = intuition, earth = sensation, air = thinking, water = feeling. The J/P mapping to modes is the app's own.
const TYPES16={INTJ:'strategic planner',INTP:'curious analyst',ENTJ:'decisive organizer',ENTP:'inventive debater',INFJ:'insightful idealist',INFP:'gentle idealist',ENFJ:'warm mentor',ENFP:'enthusiastic explorer',ISTJ:'dependable organizer',ISFJ:'devoted caretaker',ESTJ:'practical manager',ESFJ:'sociable helper',ISTP:'hands-on problem solver',ISFP:'quiet artist',ESTP:'bold doer',ESFP:'lively entertainer'};
const AXES=[
 {k:0,a:'E',b:'I',an:'Extraversion',bn:'Introversion',q:[['I recharge by being around people.','I recharge by spending time alone.'],['I think out loud and talk things through.','I think things over before I speak.'],['I like a wide circle of friends.','I prefer a few close friends.']]},
 {k:1,a:'S',b:'N',an:'Sensing',bn:'Intuition',q:[['I trust facts and what I can see.','I trust hunches and patterns.'],['I focus on what is real right now.','I focus on what could be.'],['I like clear, practical instructions.','I like to improvise and imagine.']]},
 {k:2,a:'T',b:'F',an:'Thinking',bn:'Feeling',q:[['I decide with logic, even if it hurts feelings.','I decide by what feels right for people.'],['Honest criticism is a kind of respect.','Kindness matters more than being right.'],['I am moved more by a good argument.','I am moved more by a good story.']]},
 {k:3,a:'J',b:'P',an:'Judging (planning)',bn:'Perceiving (flexible)',q:[['I like plans, lists and deadlines.','I like keeping my options open.'],['I finish one thing before starting another.','I juggle several things at once.'],['Surprises stress me out.','Surprises excite me.']]}
];
const ENNEA={
1:['The Reformer','principled, purposeful and self-controlled','to be good and right','being corrupt or wrong',7],
2:['The Helper','caring, generous and people-pleasing','to be loved and needed','being unwanted',4],
3:['The Achiever','driven, adaptable and image-conscious','to feel valuable and successful','being worthless',6],
4:['The Individualist','expressive, sensitive and self-aware','to be truly themselves','having no identity or significance',1],
5:['The Investigator','perceptive, private and inventive','to be capable and understand','being helpless or overwhelmed',8],
6:['The Loyalist','committed, responsible and watchful','security and support','being without guidance',9],
7:['The Enthusiast','spontaneous, versatile and busy','to be satisfied and free','being deprived or trapped in pain',5],
8:['The Challenger','self-confident, decisive and protective','to protect themselves and control their path','being harmed or controlled',2],
9:['The Peacemaker','easygoing, receptive and reassuring','inner stability and peace','loss and separation',3]};
const ENNEA_ECHO={1:'Both say independence and high standards: the Enneagram One holds itself to an ideal; numerology\'s 1 leads and starts things.',2:'Both are about others: the Two helps and needs to be needed; numerology\'s 2 partners and cooperates.',3:'Partial echo: the Three performs and achieves; numerology\'s 3 expresses and creates. Both want to be seen.',4:'They pull apart: the Four seeks a unique identity; numerology\'s 4 builds steady foundations. Stability can be the Four\'s growth edge.',5:'They pull apart: the Five withdraws to understand; numerology\'s 5 seeks change and experience. Curiosity is their meeting point.',6:'Partial echo: the Six is loyal and responsible; numerology\'s 6 nurtures and carries duty.',7:'Opposites: the Seven chases experience outward; numerology\'s 7 turns inward to study and reflect. Each is the other\'s missing half.',8:'Strong echo: the Eight is powerful and protective; numerology\'s 8 is mastery and authority.',9:'Strong echo: the Nine seeks peace and harmony; numerology\'s 9 is compassion and letting go.'};
const COLORS=[
 ['red','Red','#c8302d','energy, passion, courage and urgency','Mars','Fire',"The Zohar pairs red with [[gevurah]], strength and judgment, as white goes with Chesed."],
 ['orange','Orange','#e07b2a','warmth, play, sociability and enthusiasm','Sun and Mars','Fire',''],
 ['yellow','Yellow','#e9c440','optimism, attention, curiosity and clear thinking','Sun','Air',''],
 ['gold','Gold','#c99a1e','value, confidence, glory and generosity','Sun','Fire',"In the Zohar, gold belongs to [[gevurah]] ('out of the north comes gold', Job 37:22) and silver to [[chesed]]."],
 ['green','Green','#3a9a5b','growth, balance, renewal and harmony','Venus','Earth',"The Zohar gives green (yarok) to [[tiferet]], the balance between white Chesed and red Gevurah."],
 ['turquoise','Turquoise','#2fa8a0','calm clarity, communication and healing','Venus and Mercury (modern)','Water',''],
 ['lightblue','Light blue','#8fbbe0','peace, openness, freedom and the sky','Jupiter','Air',''],
 ['blue','Blue','#3d6fd1','trust, depth, loyalty and calm','Jupiter','Water',"Tekhelet, the sky-blue thread of the tzitzit, recalls the sea, the sky and the Throne of Glory (Talmud, Menachot 43b). Kabbalists tie it to [[malkhut]] and the [[shekhinah]]."],
 ['indigo','Indigo','#3b3f8f','intuition, depth, night and inner vision','Saturn (modern)','Water',''],
 ['purple','Purple','#7a4fb8','dignity, mystery, imagination and spirituality','Jupiter','Water',''],
 ['pink','Pink','#e58fb0','tenderness, affection, care and sweetness','Venus','Water',''],
 ['white','White','#f4f1ea','clarity, purity, beginnings and peace','Moon','Air',"White is the color of [[chesed]], lovingkindness, in the Zohar, and the 'hidden white' of [[keter]]."],
 ['silver','Silver','#b9bcc4','reflection, intuition, elegance and the Moon','Moon','Water',"In the Zohar, silver belongs to [[chesed]] and gold to Gevurah."],
 ['gray','Gray','#8a8a8a','composure, neutrality and quiet wisdom','Saturn and Mercury','Earth',''],
 ['brown','Brown','#7a5530','stability, reliability, comfort and the earth','Saturn','Earth',''],
 ['black','Black','#1a1a1a','mystery, strength, elegance and the unknown','Saturn','Earth',"The Song of Songs' 'I am black and comely' is read in Kabbalah as the [[shekhinah]], [[malkhut]], in exile."]
];
const COLOR=Object.fromEntries(COLORS.map(c=>[c[0],{k:c[0],n:c[1],hex:c[2],m:c[3],planet:c[4],el:c[5],kab:c[6]}]));
const OPPOSITE={red:'green',green:'red',orange:'blue',blue:'orange',yellow:'purple',purple:'yellow',gold:'indigo',indigo:'gold',pink:'turquoise',turquoise:'pink',white:'black',black:'white',silver:'brown',brown:'silver',lightblue:'gray',gray:'lightblue'};
const KNUM={13:"13 is the gematria of ahavah (love) and echad (one); together they make 26, the divine name.",18:"18 is chai, life (Chet 8 + Yod 10). Gifts are given in multiples of 18.",22:"22 is the number of Hebrew letters and of the paths on the Tree of Life.",26:"26 is the value of the divine name YHVH.",32:"32 is the number of paths of wisdom in the Sefer Yetzirah: 10 sefirot and 22 letters.",40:"40 marks transformation in Jewish tradition: the flood's 40 days, Moses' 40 days on Sinai, 40 years in the desert. It is the value of Mem, the letter of water.",49:"49 is the count of the Omer, seven sefirot times seven.",50:"50 is the gates of understanding (Binah) and the jubilee; Shavuot falls on day 50.",70:"70 stands for the 70 nations and the '70 faces' of the Torah. It is the value of Ayin, the eye.",72:"72 is the number of three-letter names in the 72-fold Name of God.",231:"231 is the number of 'gates' (letter pairs) in the Sefer Yetzirah.",248:"248 is the traditional number of positive commandments and of limbs of the body.",358:"358 is the gematria of Mashiach (Messiah), equal to nachash (serpent).",365:"365 is the number of negative commandments and of days in the solar year.",613:"613 is the total number of commandments in the Torah."};
const LETVAL=Object.fromEntries(LETTERS.map(l=>[l[5],l]));
function kabNumber(n){if(n>=1&&n<=10){const s=S.find(x=>x.num===n);return `${n} is the ${['first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth'][n-1]} sefira, [[${s.id}]] (${s.en.toLowerCase()}).${LETVAL[n]?` It is also the value of the letter ${LETVAL[n][0]} (${LETVAL[n][1]}).`:''}`}let t=KNUM[n]||'';if(LETVAL[n]&&!t.includes('value of'))t+=(t?' ':'')+`${n} is the value of the letter [[l-${LETVAL[n][0].toLowerCase()}|${LETVAL[n][0]}]] (${LETVAL[n][1]}): ${LETVAL[n][4]}.`;return t}
const youify=(t,you)=>you?t.replace(/themselves/g,'yourself').replace(/their /g,'your '):t;
function kabBox(text){return text?`<div class="kab"><div class="kabh">${'א'} In Kabbalah</div>${rich(text)}</div>`:''}

// ---- chart lean for the 16-type axes ----
function chartLean(chart){
  if(!chart)return null;const W={Sun:2,Moon:2,Mercury:1,Venus:1,Mars:1};const el={Fire:0,Earth:0,Air:0,Water:0},md={Cardinal:0,Fixed:0,Mutable:0};
  chart.pos.filter(p=>W[p.n]).forEach(p=>{const z=SIGNS[signOf(p.lon)];el[z.el]+=W[p.n];md[z.m]+=W[p.n]});
  if(chart.asc!=null){const z=SIGNS[signOf(chart.asc)];el[z.el]+=2;md[z.m]+=2}
  const lean=(x,y,a,b)=>{const t=x+y;if(!t)return{l:'balanced',r:.5};const r=x/t;return{l:r>=.6?a:r<=.4?b:'balanced',r}};
  return{el,md,E:lean(el.Fire+el.Air,el.Earth+el.Water,'E','I'),S:lean(el.Earth,el.Fire,'S','N'),T:lean(el.Air,el.Water,'T','F'),J:lean(md.Cardinal+md.Fixed,md.Mutable,'J','P')};
}
const CLASH={
 'E-I':"Your chart leans earth and water, which astrology reads as inward and receptive, yet you're an extravert. You may share warmth outwardly while feeling things deeply and privately.",
 'I-E':"Your chart is mostly fire and air, read as outgoing, but you identify as introverted. People like this often have a lively inner world, or are social in bursts and then need to recharge.",
 'S-N':"Your chart leans fire, which Liz Greene links to intuition and big-picture inspiration, but you trust facts and experience. You may act boldly, but on concrete ground.",
 'N-S':"Your chart leans earth, linked to sensation and practical focus, but you live in possibilities. You may be a visionary who still needs results you can touch.",
 'T-F':"Your chart leans water, linked to feeling, but you decide by logic. Your feelings may run deep but stay private, or get analysed before they're shown.",
 'F-T':"Your chart leans air, linked to detached reasoning, but you decide by values. You may think clearly about people while caring about them deeply.",
 'J-P':"Your chart is mostly mutable, read as adaptable, but you like plans. You may be flexible inside a structure you set yourself.",
 'P-J':"Your chart is mostly cardinal and fixed, read as driven and persistent, but you keep options open. Once something truly grabs you, you may commit harder than people expect."};
const FIT={E:'Your outgoing type matches a chart rich in fire and air.',I:'Your inward type matches a chart rich in earth and water.',S:'Your practical, fact-trusting side matches an earthy chart.',N:'Your intuitive side matches a fiery chart.',T:'Your logic-first side matches an airy chart.',F:'Your feeling-first side matches a watery chart.',J:'Your love of plans matches a chart heavy in cardinal and fixed signs.',P:'Your flexibility matches a chart heavy in mutable signs.'};
const AXN=[['E','I','Energy'],['S','N','Information'],['T','F','Decisions'],['J','P','Lifestyle']];
function typeFit(type,chart){const L=chartLean(chart);if(!L||!type)return null;const keys=['E','S','T','J'];const rows=AXN.map(([a,b,name],i)=>{const mine=type[i],lean=L[keys[i]].l;let st,txt;if(lean==='balanced'){st='balanced';txt=`Your chart is balanced here, so it neither confirms nor contradicts your ${mine}.`}else if(lean===mine){st='fit';txt=FIT[mine]}else{st='clash';txt=CLASH[`${mine}-${lean}`]}return{name,mine,lean,st,txt}});return{rows,fits:rows.filter(r=>r.st==='fit').length,clashes:rows.filter(r=>r.st==='clash').length,L}}

// ---- profile fields ----
function personaFields(){return{mbti:$('pmbti')?.value||'',ennea:$('penn')?.value||'',color:document.querySelector('input[name="pcolor"]:checked')?.value||'',favnum:$('pfav')?.value||''}}
function fillPersona(p){if(!$('pmbti'))return;$('pmbti').value=p.mbti||'';$('penn').value=p.ennea||'';document.querySelectorAll('input[name="pcolor"]').forEach(r=>r.checked=r.value===p.color);$('pfav').value=p.favnum||''}
function buildPersonaForm(){
  const host=$('personafields');if(!host)return;
  host.innerHTML=`<h3 style="margin-top:6px">Personality, color and number</h3>
  <div class="two"><label class="f">16-type personality<select id="pmbti"><option value="">Not set</option>${Object.entries(TYPES16).map(([k,v])=>`<option value="${k}">${k} · ${v}</option>`).join('')}</select></label>
  <label class="f">Enneagram type<select id="penn"><option value="">Not set</option>${Object.entries(ENNEA).map(([k,v])=>`<option value="${k}">${k} · ${v[0]}</option>`).join('')}</select></label></div>
  <div class="row" style="justify-self:start"><button class="btn small" type="button" data-testgo="quick">Take the quick test (6 min)</button><button class="btn ghost small" type="button" data-testgo="full">Full test (about 20 min)</button></div>
  <div class="f" style="gap:6px"><span>Favorite color</span><div class="swatches">${COLORS.map(c=>`<label class="sw-pick" title="${c[1]}"><input type="radio" name="pcolor" value="${c[0]}"><span style="background:${c[2]}"></span><em>${c[1]}</em></label>`).join('')}</div></div>
  <label class="f">Favorite number<input id="pfav" type="number" min="0" max="9999" inputmode="numeric" placeholder="7" style="max-width:160px"></label>`;
}

// ---- quiz ----
let quizAns={};
function openQuiz(){quizAns={};const qs=AXES.flatMap(ax=>ax.q.map((q,i)=>({ax,q,i})));
  $('dback').hidden=true;$('dcat').textContent='Quick quiz';
  $('dbody').innerHTML=`<h2 id="dtitle">Your type in 2 minutes</h2><p class="note" style="margin-top:0">Pick the statement closer to you. There are no wrong answers.</p>${qs.map((x,n)=>`<div class="qzq" data-ax="${x.ax.k}" data-n="${n}"><div class="note">${n+1} of ${qs.length}</div><div class="qzab"><button type="button" class="opt" data-pick="a">${x.q[0]}</button><button type="button" class="opt" data-pick="b">${x.q[1]}</button></div></div>`).join('')}<h3 style="margin-top:12px">Enneagram: which feels most like your core?</h3><div class="opts">${Object.entries(ENNEA).map(([k,v])=>`<button type="button" class="opt" data-en="${k}">I most want ${v[2]}, and fear ${v[3]}.</button>`).join('')}</div><div class="row" style="margin-top:12px"><button class="btn" id="quizdone" type="button">See my result</button></div><div id="quizres"></div>`;
  dr.hidden=false;scrim.hidden=false;
}
document.addEventListener('click',e=>{
  if(e.target.closest('#quizgo')){openQuiz();return}
  const pk=e.target.closest('[data-pick]');if(pk){const q=pk.closest('.qzq');q.querySelectorAll('.opt').forEach(b=>b.classList.toggle('right',b===pk));quizAns[q.dataset.n]={ax:+q.dataset.ax,v:pk.dataset.pick};return}
  const en=e.target.closest('[data-en]');if(en){en.parentElement.querySelectorAll('.opt').forEach(b=>b.classList.toggle('right',b===en));quizAns.en=en.dataset.en;return}
  if(e.target.closest('#quizdone')){let type='';AXES.forEach(ax=>{const v=Object.values(quizAns).filter(x=>x&&x.ax===ax.k);const a=v.filter(x=>x.v==='a').length;type+=a>=2?ax.a:v.length?ax.b:'?'});const r=$('quizres');
    if(type.includes('?')||!quizAns.en){r.innerHTML='<p class="err">Answer every question, including the Enneagram one.</p>';return}
    r.innerHTML=`<div class="card" style="margin-top:12px"><h3>${type} · ${TYPES16[type]}</h3><p>Enneagram ${quizAns.en}: ${ENNEA[quizAns.en][0]}</p><p class="note">A short quiz is only a starting point. If a full test gave you a different type, trust that.</p><button class="btn" type="button" id="quizsave" data-t16="${type}" data-en9="${quizAns.en}">Use these in my profile</button></div>`;return}
  const qs=e.target.closest('#quizsave');if(qs){$('pmbti').value=qs.dataset.t16;$('penn').value=qs.dataset.en9;closeDrawer();compute(readForm(),true);$('persout')?.scrollIntoView({behavior:'smooth'})}
});

// ---- results on Me ----
function renderPersona(p){
  const el=$('persout');if(!el)return;p=p||myProfile()||{};const {num,chart}=computeFor(p);let h='';
  if(!p.mbti&&!p.ennea&&!p.color&&!p.favnum){el.innerHTML='';return}
  h+=`<h3 style="margin-top:28px">Personality, color and number</h3><div class="pgrid">`;
  if(p.big5){h+=`<div class="card"><div class="note">Big Five traits (from the Astronymb test)</div>${Object.entries(B5).map(([k,v])=>`<div class="tbar"><div class="tbl"><span>${v.n}</span><span>${p.big5[k]}%</span></div><div class="tbt one"><div style="width:${p.big5[k]}%"></div></div></div>`).join('')}</div>`}
  if(p.mbti){const f=typeFit(p.mbti,chart);h+=`<div class="card"><div class="note">16-type personality</div><h3>${p.mbti} · ${TYPES16[p.mbti]}</h3>`;
    if(f){h+=`<p style="margin:6px 0">${f.fits>=3?'Your type and your chart mostly agree.':f.clashes>=3?'Your type and your chart mostly clash, which is common and interesting.':'Your type and your chart partly agree.'} <span class="note">${f.fits} fit · ${f.clashes} clash · ${4-f.fits-f.clashes} balanced</span></p>${f.rows.map(r=>`<div class="tr ${r.st==='fit'?'flow':r.st==='clash'?'friction':''}"><div class="trh">${r.name}: you're ${r.mine}${r.lean!=='balanced'?`, chart leans ${r.lean}`:', chart balanced'}</div><p>${r.txt}</p></div>`).join('')}<p class="note">How this works: Liz Greene paired fire with intuition, earth with sensation, air with thinking and water with feeling, after Jung. Fire and air count as outgoing, earth and water as inward. Matching planning to cardinal and fixed signs is this app's own idea. Studies have not found that charts predict personality test results, so read a clash as a question, not an error.</p>`}
    else h+=`<p class="note">Add your birth time and place to compare your type with your chart.</p>`;
    h+=`</div>`}
  if(p.ennea){const e=ENNEA[p.ennea],n=+p.ennea;h+=`<div class="card"><div class="note">Enneagram</div><h3>Type ${n} · ${e[0]}</h3><p style="margin:6px 0">${e[1][0].toUpperCase()+e[1].slice(1)}. At heart you want ${youify(e[2],1)} and fear ${e[3]}. In growth you take on the healthy side of type ${e[4]}, ${ENNEA[e[4]][0]}.</p><div class="tr"><div class="trh">Your Enneagram ${n} and the number ${n}</div><p>${ENNEA_ECHO[n]}</p></div>${num&&num.lp?`<p class="note">Your Life Path is ${num.lp.v}${red(num.lp.v).v===n?', the same number: a strong double emphasis.':'.'}</p>`:''}<p class="note">The Enneagram as a personality system was developed by Oscar Ichazo and Claudio Naranjo in the 1960s–70s; claims of an ancient origin are not supported. Its numbers are labels, not numerology, so this card compares them by meaning only.</p></div>`}
  if(p.color&&COLOR[p.color]){const c=COLOR[p.color];h+=`<div class="card"><div class="note">Favorite color</div><div class="row" style="gap:12px"><span class="bigsw" style="background:${c.hex}"></span><h3>${c.n}</h3></div><p style="margin:8px 0">${c.n} is linked with ${c.m}. People who love it are often drawn to those qualities, or need more of them.</p><p class="note" style="margin:0">Astrology: ${c.planet} · ${c.el.toLowerCase()} element.${chart?` ${domEl(elementMix(chart))===c.el?'It matches your chart\'s strongest element.':`Your chart leans ${domEl(elementMix(chart)).toLowerCase()}, so this color may balance or contrast you.`}`:''}</p>${kabBox(c.kab)}</div>`}
  if(p.favnum!==''&&p.favnum!=null&&!isNaN(+p.favnum)){const n=Math.abs(Math.floor(+p.favnum)),r=n?red(n).v:0,m=NM[r]||NM[red(r).v];const kab=n?kabNumber(n):'';
    h+=`<div class="card"><div class="note">Favorite number</div><h3>${n}${n>9&&![11,22,33].includes(n)?` → ${r}`:''}</h3>${m?`<p style="margin:6px 0">${m[0]}: ${m[1].split('. ')[0]}.</p>`:'<p>Zero is the circle: potential and the void before creation.</p>'}${NUMX[n]?`<p class="note" style="margin:0">Pythagorean: ${NUMX[n][0]}</p>`:''}${num&&num.lp?`<p class="note" style="margin:6px 0 0">${r===num.lp.v||n===num.lp.v?'It is your Life Path number: you may be drawn to what you already are.':NGROUP(r)===NGROUP(num.lp.v)?`It belongs to the same family as your Life Path ${num.lp.v}, the ${NGNAME[NGROUP(r)]}.`:`It differs from your Life Path ${num.lp.v}; it may point to a quality you want more of.`}</p>`:''}${kabBox(kab)}</div>`}
  h+=`</div>`;el.innerHTML=h;
}

// ---- friend comparison pieces ----
function personaCompare(A,B){
  const a=A.p,b=B.p,out=[];const an=A.name,bn=B.name;
  if(a.mbti&&b.mbti){const same=[...a.mbti].filter((x,i)=>x===b.mbti[i]).length;const diffs=AXN.filter((_,i)=>a.mbti[i]!==b.mbti[i]).map(([x,y,name])=>({E:'one of you recharges with people, the other alone',S:'one trusts facts, the other possibilities',T:'one decides by logic, the other by values',J:'one plans, the other improvises'})[x]);
    out.push({h:`Types: ${a.mbti} and ${b.mbti}`,cls:same>=3?'flow':same<=1?'friction':'',t:same===4?'The same type: you understand each other easily, and share the same blind spots.':`You share ${same} of 4 letters. Differences: ${diffs.join('; ')}. ${same<=1?'Opposite types often attract and teach each other, with patience.':'Enough in common to feel at ease, enough difference to grow.'}`})}
  if(a.ennea&&b.ennea){const x=+a.ennea,y=+b.ennea,ex=ENNEA[x],ey=ENNEA[y];out.push({h:`Enneagram ${x} and ${y}`,cls:x===y||ex[4]===y||ey[4]===x?'flow':'',t:x===y?`Both ${ex[0]}s: the same core drive, ${ex[2]}.`:`${an==='You'?'You want':an+' wants'} ${youify(ex[2],an==='You')}; ${bn==='You'?'you want':bn+' wants'} ${youify(ey[2],bn==='You')}.${ex[4]===y?` ${bn} models the healthy qualities ${an==='You'?'you grow':an+' grows'} toward.`:''}${ey[4]===x?` ${an} models the healthy qualities ${bn==='You'?'you grow':bn+' grows'} toward.`:''}`})}
  if(a.color&&b.color&&COLOR[a.color]&&COLOR[b.color]){const x=COLOR[a.color],y=COLOR[b.color];out.push({h:`Colors: ${x.n} and ${y.n}`,cls:'',t:x.k===y.k?`The same favorite color: you're drawn to the same qualities, ${x.m}.`:OPPOSITE[x.k]===y.k?`Opposite colors: ${x.m} meets ${y.m}. Complements that complete each other.`:x.el===y.el?`Different colors in the same element (${x.el.toLowerCase()}): a shared temperament in different shades.`:`${x.n} (${x.m.split(',')[0]}) and ${y.n} (${y.m.split(',')[0]}): different tastes that can widen each other.`,kab:x.kab&&y.kab&&x.k!==y.k?'Both colors have places on the Tree: '+[x,y].map(c=>{const m=c.kab.match(/\[\[([a-z]+)/);return m?`[[${m[1]}]]`:null}).filter(Boolean).join(' and ')+'.':''})}
  if(a.favnum&&b.favnum){const x=Math.abs(+a.favnum),y=Math.abs(+b.favnum),rx=red(x).v,ry=red(y).v,sum=red(x+y,false).v;out.push({h:`Favorite numbers: ${x} and ${y}`,cls:rx===ry||NGROUP(rx)===NGROUP(ry)?'flow':'',t:`${rx===ry?'They reduce to the same number, '+rx+'.':NGROUP(rx)===NGROUP(ry)?`Both are ${NGNAME[NGROUP(rx)]}.`:`${x}${x!==rx?' (→ '+rx+')':''} and ${y}${y!==ry?' (→ '+ry+')':''} are different rhythms.`} Together they add up to ${x+y} → ${sum}, ${NM[sum]?NM[sum][0].toLowerCase():''}: a symbolic theme for the pair.`})}
  return out;
}
function personaChunks(){const c=[];Object.entries(TYPES16).forEach(([k,v])=>c.push({title:`Personality type ${k}`,text:`${k}, the ${v}. Letters: ${[...k].map((x,i)=>x===AXES[i].a?AXES[i].an:AXES[i].bn).join(', ')}. In this app, fire and air are matched with extraversion, earth with sensing, fire with intuition, air with thinking and water with feeling (after Liz Greene and Jung).`,ref:null,src:[]}));Object.entries(ENNEA).forEach(([k,v])=>c.push({title:`Enneagram ${k}: ${v[0]}`,text:`Enneagram type ${k}, ${v[0]}: ${v[1]}. Wants ${v[2]}; fears ${v[3]}. Grows toward type ${v[4]}. ${ENNEA_ECHO[k]}`,ref:null,src:[]}));COLORS.forEach(x=>c.push({title:`Color ${x[1]}`,text:`${x[1]} is linked with ${x[3]}. Astrology: ${x[4]}, ${x[5]}.${x[6]?' Kabbalah: '+strip(x[6]):' No traditional Kabbalah link.'}`,ref:null,src:[]}));return c}
[
 ['b-jung','Psychological Types','Carl Gustav Jung','1921 (English 1923)','old','c',0,"The book that introduced introversion and extraversion and the four functions: thinking, feeling, sensation and intuition.","Jung described people by their dominant attitude and function. Isabel Briggs Myers and Katharine Briggs later turned his ideas into the 16 four-letter types (published as a test in 1962).",[],''],
 ['b-greene','Relating','Liz Greene','1977','new','a',0,"An astrologer and Jungian analyst's study of relationships through the birth chart.","Greene paired the four elements with Jung's four functions (fire with intuition, earth with sensation, air with thinking, water with feeling), the basis of this app's personality fit.",[],''],
 ['b-riso','The Wisdom of the Enneagram','Don Richard Riso and Russ Hudson','1999','new','n',0,"The best-known modern guide to the nine Enneagram types.","Riso and Hudson describe each type's core desire and fear, levels of health, and the direction each type moves in growth and stress.",[],'']
].forEach(b=>{BOOKS.push(b);T[b[0]]={k:b[0],t:b[1],by:b[2],yr:b[3],era:b[4],subj:b[5],read:!!b[6],s:b[7],d:b[8],q:b[9],url:b[10],c:'b',r:[]}});
