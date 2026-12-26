// ================= COSMOS: the fixed starfield behind every screen =================
function drawCosmos(){const c=document.getElementById('cosmos');if(!c)return;const dpr=Math.min(2,window.devicePixelRatio||1),W=innerWidth,H=innerHeight;c.width=W*dpr;c.height=H*dpr;const g=c.getContext('2d');g.scale(dpr,dpr);
  const bg=g.createRadialGradient(W*.5,H*.4,0,W*.5,H*.4,Math.max(W,H)*.9);bg.addColorStop(0,'#0d0c18');bg.addColorStop(1,'#050409');g.fillStyle=bg;g.fillRect(0,0,W,H);
  const neb=(x,y,r,col)=>{const n=g.createRadialGradient(x,y,0,x,y,r);n.addColorStop(0,col);n.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=n;g.fillRect(0,0,W,H)};
  const DP=window.DAYPAL||{neb:['rgba(60,90,135,.28)','rgba(110,40,62,.22)','rgba(40,70,80,.18)'],line:'rgba(217,178,106,.22)'};neb(W*.82,H*.08,Math.max(W,H)*.45,DP.neb[0]);neb(W*.08,H*.72,Math.max(W,H)*.5,DP.neb[1]);neb(W*.6,H*.95,Math.max(W,H)*.35,DP.neb[2]);
  const r=rng('astronymb-sky');const n=Math.round(W*H/2600);
  for(let i=0;i<n;i++){const x=r()*W,y=r()*H,z=Math.pow(r(),3)*1.8+.3,o=.25+r()*.75;g.globalAlpha=o;g.fillStyle=r()<.12?'#ffe6c2':r()<.1?'#cfe0ff':'#fff';g.beginPath();g.arc(x,y,z,0,7);g.fill();if(z>1.4){g.globalAlpha=o*.25;g.beginPath();g.arc(x,y,z*3.2,0,7);g.fill()}}
  g.globalAlpha=1;
  // constellation lines (faint gold), placed away from the reading column's centre
  const figs=[[[.72,.12],[.8,.17],[.88,.155],[.95,.23],[.9,.3],[.8,.28],[.72,.12]],[[.06,.58],[.15,.55],[.21,.6],[.32,.57]],[[.7,.78],[.78,.74],[.84,.8],[.8,.88],[.74,.86]]];
  g.strokeStyle=DP.line;g.lineWidth=.8;figs.forEach(f=>{g.beginPath();f.forEach(([x,y],i)=>i?g.lineTo(x*W,y*H):g.moveTo(x*W,y*H));g.stroke();g.fillStyle='rgba(242,234,217,.85)';f.forEach(([x,y])=>{g.beginPath();g.arc(x*W,y*H,1.6,0,7);g.fill()})});
  // astrolabe ring, top right
  const cx=W-Math.min(70,W*.15),cy=Math.min(190,H*.22),R=Math.min(150,W*.38);g.save();g.translate(cx,cy);g.strokeStyle=DP.line;g.lineWidth=1;
  [R,R*.85,R*.4].forEach(rr=>{g.beginPath();g.arc(0,0,rr,0,7);g.stroke()});g.setLineDash([1,5]);g.beginPath();g.arc(0,0,R*.7,0,7);g.stroke();g.setLineDash([]);
  for(let i=0;i<72;i++){const a=i*5*Math.PI/180,l=i%6?4:9;g.beginPath();g.moveTo(Math.cos(a)*R*.85,Math.sin(a)*R*.85);g.lineTo(Math.cos(a)*(R*.85+l),Math.sin(a)*(R*.85+l));g.stroke()}
  g.beginPath();g.moveTo(-R,0);g.lineTo(R,0);g.moveTo(0,-R);g.lineTo(0,R);g.stroke();g.save();g.rotate(-23.4*Math.PI/180);g.beginPath();g.ellipse(0,0,R*.85,R*.35,0,0,7);g.stroke();g.restore();
  g.fillStyle='rgba(217,178,106,.45)';g.font='13px "Noto Sans Symbols 2","Segoe UI Symbol",sans-serif';g.textAlign='center';g.textBaseline='middle';
  SIGNS.forEach((z,i)=>{const a=(i*30+15-90)*Math.PI/180;g.fillText(z.g+VS,Math.cos(a)*R*.77,Math.sin(a)*R*.77)});g.restore()}
{let tmo;addEventListener('resize',()=>{clearTimeout(tmo);tmo=setTimeout(drawCosmos,200)});}
