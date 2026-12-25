// ================= BOOT =================
const START_VIEW=(()=>{try{return localStorage.getItem('astro-view')}catch(e){return null}})()||'today';
drawCosmos();buildPersonaForm();show();renderGloss();
{const saved=store.get(KEY);fillForm(saved||{city:'0'});if(saved&&saved.date)compute(saved,false);else{renderNums();renderChart()}}
setTrack(track,false);
showView(START_VIEW);
if(window.Capacitor?.isNativePlatform?.())scheduleDaily();
