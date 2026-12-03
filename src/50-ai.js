// ================= ON-DEVICE GUIDE =================
// Retrieval over the app's own lessons, terms and library, answered by a small open model running on the phone.
const MODELS={
  small:{label:'Quick (Qwen 2.5, 0.5B)',size:'about 490 MB',url:'https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/main/qwen2.5-0.5b-instruct-q4_k_m.gguf'},
  better:{label:'Better (Qwen 2.5, 1.5B)',size:'about 1.1 GB',url:'https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF/resolve/main/qwen2.5-1.5b-instruct-q4_k_m.gguf'}
};
const AIKEY='astro-ai';
let wll=null,aiState='off',aiProgress=0,aiErr='',aiModel=(store.get(AIKEY)||{}).model||'small';
const strip=s=>s.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g,(m,k,l)=>l||(T[k]?T[k].t:k)).replace(/\*\*/g,'');
let CORPUS=null,DF=null,AVG=0;
const STOP=new Set('the a an and or of to in is it for on with as by at be are was this that from what how why who which do does i my me you your we our they their can will about into than then so if not no but also its'.split(' '));
const tok=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').match(/[a-z֐-׿]+/g)?.filter(w=>w.length>1&&!STOP.has(w)).map(w=>w.length>4?w.replace(/(ings|ing|ed|es|s)$/,''):w)||[];
function buildCorpus(){
  CORPUS=[];
  ALL_LESSONS.forEach(l=>strip(l.body).split(/\n\n/).forEach((p,i)=>{if(p.length>60)CORPUS.push({title:`${TRACKS[l.track].t}: ${l.t}`,text:p,ref:{lesson:l.id},src:(l.src||[]).slice(0,3),mine:!!l.mine})}));
  Object.values(T).forEach(t=>{if(t.c==='b'){CORPUS.push({title:t.t,text:`${t.t} by ${t.by} (${t.yr}). ${t.s} ${t.d}`,ref:{term:t.k},src:[t.k]});t.q.forEach(q=>CORPUS.push({title:t.t,text:`${t.by}, ${t.t}: “${q[0]}” (${q[1]})`,ref:{term:t.k},src:[t.k]}))}else if(!t.k.startsWith('h-'))CORPUS.push({title:t.t,text:`${t.t}${t.he?' ('+t.he+')':''}: ${strip(t.s)} ${strip(t.d||'')}`,ref:{term:t.k},src:[]})});
  S.forEach(s=>['you','story','practice','shadow'].forEach(k=>CORPUS.push({title:`${s.n}: ${{you:'in you',story:'in the stories',practice:'practice',shadow:'out of balance'}[k]}`,text:`${s.n} (${s.en}). ${strip(s[k])}`,ref:{term:s.id},src:[]})));
  Object.values(ERAS).flat().forEach(e=>CORPUS.push({title:`${e.t} (${e.y})`,text:`${e.y}, ${e.t}: ${strip(e.s)}`,ref:null,src:[]}));
  personaChunks().forEach(x=>CORPUS.push(x));
  DF={};CORPUS.forEach(c=>{c.tf={};const w=tok(c.title+' '+c.text);c.len=w.length;w.forEach(x=>c.tf[x]=(c.tf[x]||0)+1);Object.keys(c.tf).forEach(x=>DF[x]=(DF[x]||0)+1)});
  AVG=CORPUS.reduce((a,c)=>a+c.len,0)/CORPUS.length;
}
function search(q,k=5,modeBoost){
  if(!CORPUS)buildCorpus();const qs=[...new Set(tok(q))];const N=CORPUS.length;
  const sc=CORPUS.map(c=>{let s=0;qs.forEach(w=>{const f=c.tf[w];if(!f)return;const idf=Math.log(1+(N-DF[w]+.5)/(DF[w]+.5));s+=idf*f*2.2/(f+1.2*(.25+.75*c.len/AVG))});if(s&&modeBoost&&c.title.startsWith(modeBoost))s*=1.25;if(c.mine)s*=.9;return[s,c]}).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]);
  const out=[],seen=new Set();for(const[,c]of sc){const key=c.text.slice(0,80);if(seen.has(key))continue;seen.add(key);out.push(c);if(out.length>=k)break}return out;
}
function cachedName(){return MODELS[aiModel].url.split('/').pop()}
async function modelCached(){try{const w=wll||new Wllama({default:'./wasm/wllama.wasm'});const list=await w.cacheManager.list();return list.some(e=>(e.name||'').includes(cachedName().replace('.gguf','')))}catch(e){return false}}
async function loadModel(){
  if(aiState==='loading'||aiState==='ready')return;aiState='loading';aiProgress=0;aiErr='';aiPanel();
  try{if(!wll)wll=new Wllama({default:'./wasm/wllama.wasm'});
    await wll.loadModelFromUrl(MODELS[aiModel].url,{n_ctx:2048,n_threads:Math.min(4,navigator.hardwareConcurrency||2),progressCallback:({loaded,total})=>{aiProgress=total?loaded/total:0;const b=$('aibar');if(b)b.style.width=Math.round(aiProgress*100)+'%';const t=$('aipct');if(t)t.textContent=Math.round(aiProgress*100)+'%'}});
    aiState='ready';store.set(AIKEY,{model:aiModel,downloaded:true})}
  catch(e){console.warn(e);aiState='error';aiErr=e?.message||String(e)}
  aiPanel();
}
async function unloadModel(del){try{if(wll){await wll.exit()}}catch(e){}wll=null;aiState='off';if(del){try{const w=new Wllama({default:'./wasm/wllama.wasm'});await w.cacheManager.deleteMany(e=>(e.name||'').includes('qwen2.5'))}catch(e){}store.set(AIKEY,{model:aiModel,downloaded:false})}aiPanel()}
function aiPanel(){
  const el=$('aipanel');if(!el)return;
  let h=`<div class="row" style="justify-content:space-between;align-items:flex-start"><div><div class="note">Guide brain</div><b>${aiState==='ready'?MODELS[aiModel].label+' · ready':aiState==='loading'?'Downloading and loading…':'Book search only'}</b></div>`;
  if(aiState==='ready')h+=`<button class="btn ghost small" data-ai="unload">Turn off</button>`;
  h+=`</div>`;
  if(aiState==='loading')h+=`<div class="bar" style="margin-top:10px"><i id="aibar" style="width:${Math.round(aiProgress*100)}%"></i></div><div class="note" id="aipct">${Math.round(aiProgress*100)}%</div><p class="note">Keep the app open. The download happens once; after that it loads from the phone.</p>`;
  if(aiState==='off'||aiState==='error'){h+=`<p class="note" style="margin:8px 0">Without the AI, the guide answers by finding the most relevant passages in the app's lessons and books. Download a small AI that runs on your phone to get written answers built from those passages. It's free and works offline after the download.</p><div class="row">${Object.entries(MODELS).map(([k,m])=>`<label class="chk"><input type="radio" name="aim" value="${k}" ${aiModel===k?'checked':''}> ${m.label}, ${m.size}</label>`).join('')}</div><div class="row" style="margin-top:8px"><button class="btn small" data-ai="load">${(store.get(AIKEY)||{}).downloaded?'Load AI':'Download AI'}</button>${(store.get(AIKEY)||{}).downloaded?'<button class="btn ghost small" data-ai="delete">Delete download</button>':''}</div>`;if(aiState==='error')h+=`<p class="err">Couldn't load the AI: ${esc(aiErr)}. Check your connection and free space, or try the Quick model.</p>`}
  el.innerHTML=h;
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-ai]');if(!b)return;const a=b.dataset.ai;if(a==='load')loadModel();if(a==='unload')unloadModel(false);if(a==='delete'){if(!b.dataset.confirm){b.dataset.confirm=1;b.textContent='Tap again to delete';return}unloadModel(true)}});
document.addEventListener('change',e=>{if(e.target.name==='aim'){aiModel=e.target.value;store.set(AIKEY,{...(store.get(AIKEY)||{}),model:aiModel})}});
const MODEHINT={ask:'Kabbalah',vision:'Kabbalah',universe:'Kabbalah',numerology:'Numerology',astrology:'Astrology',connections:'Connections'};
const SAFE_VISION='If a vision or dream feels frightening, keeps you from sleeping, or feels like a command you must obey, please talk it over with someone you trust or a health professional too. The traditions themselves urged grounding in daily life, community and a teacher.';
function refsHtml(hits){const seen=new Set(),btn=[];hits.forEach(h=>{if(h.ref?.lesson&&!seen.has('l'+h.ref.lesson)){seen.add('l'+h.ref.lesson);btn.push(`<button class="tb" data-golesson="${h.ref.lesson}">${esc(h.title)}</button>`)}if(h.ref?.term&&!seen.has(h.ref.term)){seen.add(h.ref.term);btn.push(`<button class="tb" data-t="${h.ref.term}">${esc(T[h.ref.term]?.t||h.title)}</button>`)}(h.src||[]).forEach(b=>{if(!seen.has(b)&&T[b]){seen.add(b);btn.push(`<button class="tb" data-t="${b}">${esc(T[b].by.split(',')[0].replace(/^tr\. /,''))}, ${esc(T[b].yr.split(' ')[0])}</button>`)}})});return btn.length?`<div class="note" style="margin-top:8px">From</div><div class="rel">${btn.slice(0,6).join('')}</div>`:''}
async function ask(){
  const text=q.value.trim();if(!text||busy)return;
  busy=true;send.disabled=true;status.textContent='';q.value='';
  addMsg('you',text);hist.push({role:'user',content:text});
  const hits=search(text+' '+(hist.length>2?hist[hist.length-3].content:''),5,MODEHINT[mode]);
  const out=addMsg('guide','');const wrap=out.parentElement;
  const vision=mode==='vision';
  if(!hits.length){out.innerHTML=md("I couldn't find anything on that in this app's lessons and books. Try other words, or ask about a sefira, a number, a sign, a planet or one of the books.");finish();return}
  if(aiState!=='ready'){
    out.innerHTML=`<p>Here is what the app's lessons and books say:</p>${hits.slice(0,3).map(h=>`<div class="hit"><b>${esc(h.title)}</b><p>${esc(h.text)}</p></div>`).join('')}${vision?`<p class="note">${SAFE_VISION}</p>`:''}`;
    wrap.insertAdjacentHTML('beforeend',refsHtml(hits));hist.push({role:'assistant',content:hits[0].text});finish();return}
  const prof=$('useprof').checked?profileText():'';
  const ctx=hits.map((h,i)=>`[${i+1}] ${h.title}: ${h.text}`).join('\n').slice(0,aiModel==='small'?1800:3200);
  const sys=`You are the guide inside Astronymb, an app about Kabbalah, numerology and astrology. Answer the user's question using ONLY the numbered passages below from the app's lessons and books. Cite passages like [1] or [2]. If the passages do not answer the question, say you can't find it in these books. Write in plain, warm language, under 160 words. Say which tradition an idea comes from. Present teachings as what a tradition says, not as proven fact. Never predict death, illness or disaster.${vision?' The user describes a dream or vision: offer two possible symbolic readings from the passages and remind them they are the best judge of its meaning.':''}${prof?`\n\nAbout the user: ${prof.slice(0,600)}`:''}\n\nPassages:\n${ctx}`;
  const msgs=[{role:'system',content:sys},...hist.slice(-3)];
  let acc='';out.textContent='Thinking…';
  const my=new AbortController();ctl=my;
  try{await wll.createChatCompletion({messages:msgs,max_tokens:aiModel==='small'?260:360,temperature:.4,top_p:.9,stream:true,abortSignal:my.signal,onData:ch=>{const d=ch?.choices?.[0]?.delta?.content;if(d){acc+=d;out.innerHTML=md(acc);log.scrollTop=log.scrollHeight}}});
    if(!acc)acc='(No answer.)';out.innerHTML=md(acc)+(vision?`<p class="note">${SAFE_VISION}</p>`:'');hist.push({role:'assistant',content:acc});wrap.insertAdjacentHTML('beforeend',refsHtml(hits))}
  catch(e){if(!my.signal.aborted){out.innerHTML=`<p class="err">The AI stopped: ${esc(e?.message||'')}</p>`;hist.pop()}}
  finish();
  function finish(){busy=false;send.disabled=false;ctl=null}
}
