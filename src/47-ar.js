// ---- Sky camera (AR): point the phone at the sky and see planets, bright stars, the zodiac belt and the horizon over the live camera ----
let skyMode='pano',arStream=null,arRAF=0,arM=null,arOff=0,arFov=62,arO=null,arOT=0,arHits=[],arGotAbs=false,arHandlers=null;
function arMatrix(a,b,g){const r=Math.PI/180;a*=r;b*=r;g*=r;const cA=Math.cos(a),sA=Math.sin(a),cB=Math.cos(b),sB=Math.sin(b),cG=Math.cos(g),sG=Math.sin(g);
  return[[cA*cG-sA*sB*sG,-cB*sA,cA*sG+cG*sA*sB],[cG*sA+cA*sB*sG,cA*cB,sA*sG-cA*cG*sB],[-cB*sG,sB,cB*cG]]}
function arOrient(e,abs){if(e.alpha==null)return;if(abs)arGotAbs=true;else if(arGotAbs)return;
  let a=e.alpha;if(!abs&&typeof e.webkitCompassHeading==='number')a=360-e.webkitCompassHeading;
  const M=arMatrix(a,e.beta||0,e.gamma||0);if(!arM)arM=M;else{const k=.25;for(let i=0;i<3;i++)for(let j=0;j<3;j++)arM[i][j]+=(M[i][j]-arM[i][j])*k}}
function arProject(az,alt,W,H){if(!arM)return null;const r=Math.PI/180,A=(az+arOff)*r,h=alt*r;const v=[Math.cos(h)*Math.sin(A),Math.cos(h)*Math.cos(A),Math.sin(h)];
  const d=[0,1,2].map(j=>arM[0][j]*v[0]+arM[1][j]*v[1]+arM[2][j]*v[2]);if(d[2]>-0.08)return null;const f=(H/2)/Math.tan(arFov*r/2);
  return{x:W/2+d[0]/(-d[2])*f,y:H/2-d[1]/(-d[2])*f}}
function arSkyHtml(){return `<div class="arwrap" id="arwrap"><video id="arvid" playsinline autoplay muted></video><canvas id="arcv"></canvas><div class="armsg" id="armsg">Starting the camera\u2026</div>
  <div class="arbar"><span class="note">Drag sideways if the labels drift from the real sky</span><label class="arfov">Zoom <input type="range" id="arfov" min="40" max="85" value="${arFov}"></label><button class="btn ghost small" id="arreset">Reset</button></div></div>
  <p class="note">Hold your phone upright and point it at the sky. Planets, the brightest stars, the zodiac belt (gold) and the horizon (white) follow your view. Tap any of them to see what it means for you. Objects below the horizon show where they are on the other side of Earth.</p>`}
async function startAR(){const v=$('arvid'),msg=$('armsg');if(!v)return;
  const sizer=()=>{const c=$('arcv'),w=$('arwrap');if(c&&w){const dpr=Math.min(2,devicePixelRatio||1);c.width=w.clientWidth*dpr;c.height=w.clientHeight*dpr}};sizer();
  arHandlers={abs:e=>arOrient(e,true),rel:e=>arOrient(e,false),rs:sizer};
  addEventListener('deviceorientationabsolute',arHandlers.abs,true);addEventListener('deviceorientation',arHandlers.rel,true);addEventListener('resize',arHandlers.rs);
  try{if(typeof DeviceOrientationEvent!=='undefined'&&typeof DeviceOrientationEvent.requestPermission==='function')await DeviceOrientationEvent.requestPermission()}catch(e){}
  try{arStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280}},audio:false});v.srcObject=arStream;await v.play().catch(()=>{});msg.textContent='Move your phone slowly to find the planets.';setTimeout(()=>{if(msg&&arM)msg.hidden=true},3500)}
  catch(e){msg.textContent='The camera isn\u2019t available. Allow camera access for Astronymb in your phone\u2019s settings. The sky labels still work over this dark view.'}
  // drag to correct the compass
  const w=$('arwrap');let sx=null,so=0;w.addEventListener('pointerdown',e=>{sx=e.clientX;so=arOff});w.addEventListener('pointermove',e=>{if(sx==null)return;const W=w.clientWidth,H=w.clientHeight;const hf=2*Math.atan(Math.tan(arFov*Math.PI/360)*W/H)*180/Math.PI;arOff=so-(e.clientX-sx)*hf/W});
  w.addEventListener('pointerup',e=>{if(sx!=null&&Math.abs(e.clientX-sx)<6)arTap(e);sx=null});
  $('arfov').addEventListener('input',e=>{arFov=+e.target.value});$('arreset').addEventListener('click',()=>{arOff=0;arFov=62;$('arfov').value=62});
  const loop=()=>{arDraw();arRAF=requestAnimationFrame(loop)};arRAF=requestAnimationFrame(loop)}
function stopAR(){cancelAnimationFrame(arRAF);arRAF=0;if(arStream){arStream.getTracks().forEach(t=>t.stop());arStream=null}
  if(arHandlers){removeEventListener('deviceorientationabsolute',arHandlers.abs,true);removeEventListener('deviceorientation',arHandlers.rel,true);removeEventListener('resize',arHandlers.rs);arHandlers=null}arM=null}
function arDraw(){const c=$('arcv');if(!c){stopAR();return}const g=c.getContext('2d'),dpr=c.width/(c.clientWidth||1),W=c.clientWidth,H=c.clientHeight;g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);arHits=[];
  if(!arO||Date.now()-arOT>15000){try{arO=skyObjects(new Date(),obsLoc());window.__skyO=arO;arOT=Date.now()}catch(e){return}}
  if(!arM){g.fillStyle='rgba(255,255,255,.7)';g.font='14px Inter,sans-serif';g.textAlign='center';g.fillText('Waiting for the phone\u2019s motion sensors\u2026',W/2,H/2);return}
  const P=(az,alt)=>arProject(az,alt,W,H);
  // horizon and directions
  g.lineWidth=1.2;g.strokeStyle='rgba(255,255,255,.55)';g.beginPath();let pen=false;for(let az=0;az<=360;az+=3){const p=P(az,0);if(p&&p.x>-W&&p.x<2*W){pen?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y);pen=true}else pen=false}g.stroke();
  g.font='600 13px Cinzel,serif';g.textAlign='center';['N','NE','E','SE','S','SW','W','NW'].forEach((t,i)=>{const p=P(i*45,0);if(p){g.fillStyle='rgba(255,255,255,.85)';g.fillText(t,p.x,p.y+18)}});
  // altitude rings
  g.strokeStyle='rgba(255,255,255,.12)';[30,60].forEach(alt=>{g.beginPath();pen=false;for(let az=0;az<=360;az+=4){const p=P(az,alt);if(p){pen?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y);pen=true}else pen=false}g.stroke()});
  // ecliptic
  const gold=getComputedStyle(document.documentElement).getPropertyValue('--gold').trim()||'#d9b26a';
  g.strokeStyle=gold;g.globalAlpha=.75;g.lineWidth=1.6;g.beginPath();pen=false;arO.ecl.forEach(q=>{const p=P(q.az,q.alt);if(p){pen?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y);pen=true}else pen=false});g.stroke();g.globalAlpha=1;
  g.font='16px "Noto Sans Symbols 2","Segoe UI Symbol",sans-serif';g.fillStyle=gold;arO.ecl.filter(q=>q.l%30===15&&q.l<360).forEach(q=>{const p=P(q.az,q.alt);if(p){const z=SIGNS[Math.floor(q.l/30)];g.fillText(z.g+VS,p.x,p.y-8);arHits.push({x:p.x,y:p.y-12,r:16,t:zkey(Math.floor(q.l/30))})}});
  // stars
  arO.st.forEach((s,i)=>{const p=P(s.az,s.alt);if(!p||p.x<-20||p.x>W+20||p.y<-20||p.y>H+20)return;const below=s.alt<0;const r=Math.max(1.8,4.5-s.mag*1.1);
    g.globalAlpha=below?.35:1;g.fillStyle='#fff';g.shadowColor='#bcd4ff';g.shadowBlur=8;g.beginPath();g.arc(p.x,p.y,r,0,7);g.fill();g.shadowBlur=0;
    g.font='12px Inter,sans-serif';g.fillStyle='rgba(230,236,255,.9)';g.textAlign='left';g.fillText(s.n,p.x+7,p.y+4);g.globalAlpha=1;arHits.push({x:p.x,y:p.y,r:18,id:'s'+i})});
  // planets
  arO.pl.forEach((s,i)=>{const p=P(s.az,s.alt);if(!p||p.x<-30||p.x>W+30||p.y<-30||p.y>H+30)return;const below=s.alt<0;const col=(PLCOL[s.n]||['#fff'])[0];
    g.globalAlpha=below?.4:1;g.fillStyle='rgba(5,5,10,.55)';g.strokeStyle=col;g.lineWidth=2;g.shadowColor=col;g.shadowBlur=14;g.beginPath();g.arc(p.x,p.y,17,0,7);g.fill();g.stroke();g.shadowBlur=0;
    g.fillStyle=col;g.font='17px "Noto Sans Symbols 2","Segoe UI Symbol",sans-serif';g.textAlign='center';g.fillText(s.g+VS,p.x,p.y+6);
    g.font='600 12px Inter,sans-serif';g.fillStyle='#fff';g.fillText(s.n+(below?' (below)':''),p.x,p.y+34);g.globalAlpha=1;arHits.push({x:p.x,y:p.y,r:26,id:'p'+i})});
  // centre reticle
  g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=1;g.beginPath();g.arc(W/2,H/2,10,0,7);g.stroke()}
function arTap(e){const w=$('arwrap'),b=w.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;let best=null,bd=1e9;arHits.forEach(h=>{const d=Math.hypot(h.x-x,h.y-y);if(d<h.r&&d<bd){bd=d;best=h}});if(!best)return;if(best.id)openSky(best.id);else if(best.t)openTerm(best.t)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-skymode]');if(!b)return;const m=b.dataset.skymode;if(m===skyMode)return;skyMode=m;if(m!=='cam')stopAR();renderSky()});
