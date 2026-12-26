// ---- Live updates: the installed app downloads the newest web version from the "latest" GitHub release and switches to it ----
const BUILD_VERSION='__BUILD__';
const UPD_URL='https://github.com/Down2space/Astronymb/releases/download/latest/version.json';
function updBanner(text,btn,fn){let b=document.getElementById('updbar');if(!b){b=document.createElement('div');b.id='updbar';b.className='updbar';document.body.appendChild(b)}
  b.innerHTML=`<span>${esc(text)}</span>${btn?`<button class="btn small" id="updgo">${esc(btn)}</button>`:''}<button class="btn ghost small" id="updx" aria-label="Dismiss">\u00d7</button>`;
  b.hidden=false;if(btn)$('updgo').onclick=fn;$('updx').onclick=()=>{b.hidden=true}}
async function checkLiveUpdate(manual){const U=window.CapUpd;if(!window.CapNative||!U)return;try{await U.notifyAppReady()}catch(e){}
  if(BUILD_VERSION==='dev')return;
  let j=null;try{const r=await window.CapHttp.get({url:UPD_URL+'?t='+Date.now(),connectTimeout:15000,readTimeout:15000});j=typeof r.data==='string'?JSON.parse(r.data):r.data}catch(e){if(manual)updBanner('Could not check for updates. Are you online?');return}
  if(!j||!j.version||!j.url||j.version===BUILD_VERSION){if(manual)updBanner('You have the newest version.');return}
  if(j.native&&j.native!==(window.NATIVE_VERSION||'1')){updBanner('A new app install is needed for this update. Download the new APK from the Astronymb page.');return}
  try{const l=await U.list();let b=(l.bundles||[]).find(x=>x.version===j.version&&x.status!=='error');if(!b)b=await U.download({url:j.url,version:j.version});
    await U.next({id:b.id});updBanner('A new version of Astronymb is ready.','Restart now',()=>U.set({id:b.id}))}catch(e){console.warn('update',e);if(manual)updBanner('The update could not be downloaded. Try again later.')}}
setTimeout(()=>checkLiveUpdate(false),2500);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkLiveUpdate(false)});
