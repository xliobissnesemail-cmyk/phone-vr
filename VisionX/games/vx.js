// Vision X VR engine: stereo split-screen, gyro look, gaze select, particles, sfx, menus, camera passthrough.
const VX={keys:{},games:{},fov:75};
VX.boot=function(first){
const T=THREE,g0=VX.games[first]||VX.games.home;
const st=document.createElement('style');
st.textContent="html,body{margin:0;height:100%;overflow:hidden;background:#090910;font-family:'Space Grotesk',system-ui,sans-serif;touch-action:none}canvas{display:block}#ui{position:fixed;inset:0;display:grid;place-content:center;text-align:center;gap:14px;background:radial-gradient(#30245aee,#07070dfa);color:#f4f3ff;z-index:5;padding:24px}#ui h1{margin:0;font-size:40px;letter-spacing:-1px}#ui i{color:#a77aff;font-style:normal}#ui p{color:#aaa6c0;max-width:360px;margin:0 auto;font-size:14px;line-height:1.6}.b{border:0;border-radius:10px;padding:14px 22px;font-weight:700;letter-spacing:1.2px;color:#fff;background:linear-gradient(110deg,#a65cff,#5b7cff);font-size:12px}.b.o{background:#211a32;border:1px solid #514176;color:#c9b7f2}.t{position:fixed;top:12px;z-index:6;padding:9px 12px;font-size:11px}#x{left:12px}#v{right:12px}";
document.head.appendChild(st);
const ui=document.createElement('div');ui.id='ui';
ui.innerHTML='<div style="font-size:10px;letter-spacing:3px;color:#9c83d9">VISION X</div><h1>'+g0.name+'<i>.</i></h1><p>'+g0.how+'</p><div><button class="b" id="p1">PLAY</button> <button class="b o" id="p2">VR MODE ◉</button></div><p style="font-size:11px">VR mode: slide your phone into the Vision X Viewer. Look to aim, hold your gaze or tap to select.</p>';
document.body.append(ui);
const bx=document.createElement('button');bx.id='x';bx.className='b o t';bx.textContent='✕ EXIT';
bx.onclick=()=>{parent!==window?parent.postMessage('vx-exit','*'):history.back()};
const bv=document.createElement('button');bv.id='v';bv.className='b o t';bv.textContent='VR ◉';
document.body.append(bx,bv);

const R=new T.WebGLRenderer({antialias:true}),C=new T.PerspectiveCamera(75,1,.1,700),rig=new T.Group(),SC=new T.StereoCamera();
let S=new T.Scene();R.setPixelRatio(Math.min(devicePixelRatio,2));document.body.prepend(R.domElement);rig.add(C);S.add(rig);
Object.assign(VX,{R,S,C,rig});
let vr=false,gyro=null,off=null,yaw=0,pit=0,drag=null,run=false,upd=()=>{},tg=[],cur=null,prog=0,lt=0,W=0,H=0,curId=null,bgm=null,shk=0;
const up=new T.Vector3(0,1,0),zz=new T.Vector3(0,0,1),e=new T.Euler(),q1=new T.Quaternion(-Math.SQRT1_2,0,0,Math.SQRT1_2),qo=new T.Quaternion(),qd=new T.Quaternion();
const rc=new T.Raycaster(),p=new T.Vector3(),dir=new T.Vector3();

addEventListener('deviceorientation',ev=>{
  if(ev.alpha==null)return;
  const o=(screen.orientation?screen.orientation.angle:window.orientation||0)*Math.PI/180;
  e.set(ev.beta*Math.PI/180,ev.alpha*Math.PI/180,-ev.gamma*Math.PI/180,'YXZ');
  qd.setFromEuler(e).multiply(q1).multiply(qo.setFromAxisAngle(zz,-o));
  if(!gyro)gyro=new T.Quaternion();gyro.copy(qd);
});
VX.recenter=()=>{if(gyro){e.setFromQuaternion(gyro,'YXZ');off=-e.y;yaw=0}else{yaw=0;pit=0}};
addEventListener('keydown',k=>{VX.keys[k.key.toLowerCase()]=1;if(k.key==='ArrowLeft')yaw+=.12;if(k.key==='ArrowRight')yaw-=.12});
addEventListener('keyup',k=>{VX.keys[k.key.toLowerCase()]=0});

// ---- camera-attached overlays: reticle, HUD, flash
const ring=new T.Mesh(new T.RingGeometry(.035,.045,32),new T.MeshBasicMaterial({color:0xffffff,depthTest:false,transparent:true,opacity:.8}));
const dot=new T.Mesh(new T.CircleGeometry(.035,24),new T.MeshBasicMaterial({color:0x6bd9ff,depthTest:false}));
ring.position.z=dot.position.z=-2;ring.renderOrder=dot.renderOrder=999;dot.scale.setScalar(.001);C.add(ring,dot);
const hc=document.createElement('canvas');hc.width=512;hc.height=96;
const ht=new T.CanvasTexture(hc),hud=new T.Mesh(new T.PlaneGeometry(1.4,.26),new T.MeshBasicMaterial({map:ht,transparent:true,depthTest:false}));
hud.position.set(0,.62,-2);hud.renderOrder=998;C.add(hud);
VX.hud=s=>{const g=hc.getContext('2d');g.clearRect(0,0,512,96);g.fillStyle='#0b0a18cc';g.fillRect(0,0,512,96);g.strokeStyle='#a77aff';g.lineWidth=2;g.strokeRect(1,1,510,94);g.fillStyle='#fff';g.font='bold 34px sans-serif';g.textAlign='center';g.fillText(s,256,62);ht.needsUpdate=true};
const fl=new T.Mesh(new T.PlaneGeometry(4,4),new T.MeshBasicMaterial({color:0xff0000,transparent:true,opacity:0,depthTest:false,depthWrite:false}));
fl.position.z=-.5;fl.renderOrder=997;C.add(fl);
VX.flash=(col,a=.5)=>{fl.material.color.set(col);fl.material.opacity=a};
VX.shake=a=>{shk=Math.max(shk,a)};

// ---- sound
let AC;VX.sfx=(f,d=.12,type='sine',v=.08,slide=0)=>{try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime;o.type=type;o.frequency.setValueAtTime(f,n);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g);g.connect(AC.destination);o.start();o.stop(n+d)}catch(_){}};

// ---- particles (shared pool)
const NP=500,pp=new Float32Array(NP*3).fill(-9999),pc=new Float32Array(NP*3),pb=new Float32Array(NP*3),pv=new Float32Array(NP*3),pl=new Float32Array(NP);let pi=0;
const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pp,3));pg.setAttribute('color',new T.BufferAttribute(pc,3));
const pts=new T.Points(pg,new T.PointsMaterial({size:.4,vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}));pts.frustumCulled=false;
VX.burst=(pos,col,n=30,sp=6)=>{const c=new T.Color(col);for(let k=0;k<n;k++){const i=(pi++%NP)*1,j=i*3,a=Math.random()*6.283,b=Math.random()*2-1,r=Math.sqrt(1-b*b),s=sp*(.4+Math.random());
  pp[j]=pos.x;pp[j+1]=pos.y;pp[j+2]=pos.z;pv[j]=r*Math.cos(a)*s;pv[j+1]=b*s;pv[j+2]=r*Math.sin(a)*s;pb[j]=c.r;pb[j+1]=c.g;pb[j+2]=c.b;pl[i]=1}};

// ---- UI helpers: labels, menu
const rr=(c,x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};
VX.rr=rr;
VX.label=(w,h,pw,ph,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'));return new T.Mesh(new T.PlaneGeometry(pw,ph),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,fog:false}))};
const btn=(txt,col)=>c=>{rr(c,4,4,504,152,36);c.fillStyle=col;c.fill();c.strokeStyle='#fff';c.lineWidth=4;c.stroke();c.fillStyle='#fff';c.font='bold 44px sans-serif';c.textAlign='center';c.fillText(txt,256,98)};
VX.menu=(t,s,again)=>{
  const g=new T.Group(),sc=S;
  const title=VX.label(768,300,3.2,1.25,c=>{rr(c,4,4,760,292,40);c.fillStyle='#151427f0';c.fill();c.strokeStyle='#a77aff';c.lineWidth=6;c.stroke();c.textAlign='center';c.fillStyle='#fff';c.font='bold 72px sans-serif';c.fillText(t,384,135);c.fillStyle='#b9a4e9';c.font='34px sans-serif';c.fillText(s,384,210)});
  const b1=VX.label(512,160,1.5,.47,btn('PLAY AGAIN','#8f6bff')),b2=VX.label(512,160,1.5,.47,btn('VIRTUAL HOME','#3b82f6'));
  title.position.set(0,.55,0);b1.position.set(-.85,-.3,.01);b2.position.set(.85,-.3,.01);g.add(title,b1,b2);
  const d=new T.Vector3();C.getWorldDirection(d);d.y=0;d.normalize();C.getWorldPosition(p);
  g.position.copy(p).addScaledVector(d,3.2);g.lookAt(p.x,p.y,p.z);sc.add(g);
  const close=()=>{sc.remove(g);VX.untarget(b1);VX.untarget(b2)};
  VX.target(b1,()=>{close();VX.sfx(660,.12);again()},1.1);
  VX.target(b2,()=>{close();VX.sfx(440,.12);VX.go('home')},1.1);
};
VX.target=(m,fn,d=1.2)=>tg.push({m,fn,d});
VX.untarget=m=>{tg=tg.filter(t=>t.m!==m);if(cur&&cur.m===m)cur=null};
VX.tap=null;

// ---- passthrough: phone camera as the world behind the Virtual Home
let vid=null,vtex=null;
VX.passthrough=async()=>{
  const id=curId;
  try{
    if(!vid){const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});
      vid=document.createElement('video');vid.srcObject=s;vid.muted=true;vid.setAttribute('playsinline','');await vid.play();vtex=new T.VideoTexture(vid)}
    if(curId!==id)return null;
    const ar=(vid.videoWidth/vid.videoHeight)||1.78,m=new T.Mesh(new T.PlaneGeometry(26*Math.max(ar,1.6),26),new T.MeshBasicMaterial({map:vtex,depthTest:false,depthWrite:false,fog:false}));
    m.position.z=-12;m.renderOrder=-10;C.add(m);bgm=m;return m;
  }catch(_){return null}
};

VX.go=id=>{
  const g=VX.games[id];if(!g)return;
  if(bgm){C.remove(bgm);bgm=null}
  tg=[];cur=null;prog=0;curId=id;
  S.remove(rig);S=new T.Scene();VX.S=S;S.add(rig,pts);
  rig.position.set(0,0,0);rig.rotation.set(0,0,0);C.position.set(0,0,0);VX.fov=75;VX.tap=null;
  pp.fill(-9999);pl.fill(0);VX.recenter();VX.hud(g.name.toUpperCase());
  upd=g.init()||(()=>{});
};

function fire(){const f=cur.fn;cur=null;prog=0;f()}
addEventListener('pointerdown',ev=>{if(ev.target.tagName!=='BUTTON')drag={x:ev.clientX,y:ev.clientY,m:0}});
addEventListener('pointermove',ev=>{if(!drag)return;const dx=ev.clientX-drag.x,dy=ev.clientY-drag.y;drag.x=ev.clientX;drag.y=ev.clientY;drag.m+=Math.abs(dx)+Math.abs(dy);yaw+=dx*.005;if(!gyro)pit=Math.max(-1.4,Math.min(1.4,pit+dy*.005))});
addEventListener('pointerup',()=>{if(drag&&drag.m<10&&run){if(cur)fire();else if(VX.tap)VX.tap()}drag=null});

function render(){
  const w=innerWidth,h=innerHeight;if(w!==W||h!==H){W=w;H=h;R.setSize(w,h)}
  C.fov=VX.fov;
  if(!vr){C.aspect=w/h;C.updateProjectionMatrix();R.setScissorTest(false);R.setViewport(0,0,w,h);R.render(S,C)}
  else{C.aspect=w/2/h;C.updateProjectionMatrix();SC.update(C);R.setScissorTest(true);
    R.setScissor(0,0,w/2,h);R.setViewport(0,0,w/2,h);R.render(S,SC.cameraL);
    R.setScissor(w/2,0,w/2,h);R.setViewport(w/2,0,w/2,h);R.render(S,SC.cameraR)}
}
function frame(now){
  requestAnimationFrame(frame);const dt=Math.min(.05,(now-lt)/1000||0);lt=now;
  if(gyro){if(off==null)VX.recenter();C.quaternion.setFromAxisAngle(up,off+yaw).multiply(gyro)}
  else C.quaternion.setFromEuler(e.set(pit,yaw,0,'YXZ'));
  C.position.set((Math.random()-.5)*shk,(Math.random()-.5)*shk,0);shk=Math.max(0,shk-dt*1.5);
  fl.material.opacity=Math.max(0,fl.material.opacity-dt*2);
  S.updateMatrixWorld();
  if(run){
    C.getWorldPosition(p);C.getWorldDirection(dir);rc.set(p,dir);
    const h=rc.intersectObjects(tg.map(t=>t.m),false)[0],t=h&&tg.find(x=>x.m===h.object);
    if(t!==cur){cur=t;prog=0}
    if(cur){prog+=dt/cur.d;if(prog>=1)fire()}
    dot.scale.setScalar(Math.max(.001,prog));
    tg.forEach(x=>{const s=x===cur?1.12:1;x.m.scale.setScalar(x.m.scale.x+(s-x.m.scale.x)*Math.min(1,dt*10))});
    for(let i=0;i<NP;i++)if(pl[i]>0){const k=i*3,f=(pl[i]-=dt*1.1);pp[k]+=pv[k]*dt;pp[k+1]+=pv[k+1]*dt;pp[k+2]+=pv[k+2]*dt;pv[k]*=.985;pv[k+1]*=.985;pv[k+2]*=.985;const m=Math.max(0,f);pc[k]=pb[k]*m;pc[k+1]=pb[k+1]*m;pc[k+2]=pb[k+2]*m;if(f<=0)pp[k+1]=-9999}
    pg.attributes.position.needsUpdate=pg.attributes.color.needsUpdate=true;
    upd(dt,now/1000);
  }
  render();
}
requestAnimationFrame(frame);
bv.onclick=()=>{vr=!vr};
async function go(v){
  try{if(typeof DeviceOrientationEvent!=='undefined'&&DeviceOrientationEvent.requestPermission)await DeviceOrientationEvent.requestPermission()}catch(_){}
  try{if(v)await document.documentElement.requestFullscreen()}catch(_){}
  vr=v;ui.remove();run=true;setTimeout(VX.recenter,400);VX.go(VX.games[first]?first:'home');
}
document.getElementById('p1').onclick=()=>go(false);
document.getElementById('p2').onclick=()=>go(true);
};
