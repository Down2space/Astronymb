// ================= BOOT =================
const START_VIEW=(()=>{try{return localStorage.getItem('astro-view')}catch(e){return null}})()||'today';
buildPersonaForm();show();renderGloss();
{const saved=store.get(KEY);fillForm(saved||{city:'0'});if(saved&&saved.date)compute(saved,false);else{renderNums();renderChart()}}
setMode('ask');
setTrack(track,false);
showView(START_VIEW);
if(window.Capacitor?.isNativePlatform?.())scheduleDaily();
store.get(AIKEY)?.downloaded&&modelCached().then(ok=>{if(ok&&view==='ask')aiPanel()});
