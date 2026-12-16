VX.games.orbit={name:'Orbit Run',how:'Look at a station and hold your gaze (or tap) to warp there. Collect all 4 cyan data cores, grab amber fuel cells, then reach the golden Beacon before your fuel runs out.',init(){
const {S,rig}=VX,T=THREE;
S.background=new T.Color(0x03030a);
S.add(new T.AmbientLight(0x8890ff,.6));const sl=new T.DirectionalLight(0xffffff,1.1);sl.position.set(50,30,40);S.add(sl);
const sp=new Float32Array(4500);for(let i=0;i<4500;i+=3){const a=Math.random()*6.283,b=Math.acos(2*Math.random()-1);sp[i]=300*Math.sin(b)*Math.cos(a);sp[i+1]=300*Math.cos(b);sp[i+2]=300*Math.sin(b)*Math.sin(a)}
const sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(sp,3));S.add(new T.Points(sg,new T.PointsMaterial({color:0xffffff,size:1.2,fog:false})));
const planet=new T.Mesh(new T.SphereGeometry(18,32,24),new T.MeshLambertMaterial({color:0x4d4ca2}));S.add(planet);
S.add(new T.Mesh(new T.SphereGeometry(20.5,32,24),new T.MeshBasicMaterial({color:0x7a8cff,transparent:true,opacity:.18,blending:T.AdditiveBlending,side:T.BackSide,depthWrite:false})));
const pr=new T.Mesh(new T.TorusGeometry(27,.4,8,80),new T.MeshBasicMaterial({color:0xb18aff}));pr.rotation.x=Math.PI/2.3;S.add(pr);
// asteroid belt + drifting rocks
const bp=new Float32Array(1800);for(let i=0;i<1800;i+=3){const a=Math.random()*6.283,r=58+Math.random()*14;bp[i]=Math.cos(a)*r;bp[i+1]=(Math.random()-.5)*5;bp[i+2]=Math.sin(a)*r}
const bg=new T.BufferGeometry();bg.setAttribute('position',new T.BufferAttribute(bp,3));const belt=new T.Points(bg,new T.PointsMaterial({color:0xb7a98f,size:.5}));S.add(belt);
const rocks=[];for(let i=0;i<14;i++){const m=new T.Mesh(new T.IcosahedronGeometry(1+Math.random()*1.6,0),new T.MeshLambertMaterial({color:0x7a7068}));S.add(m);rocks.push({m,a:Math.random()*6.283,r:50+Math.random()*28,s:(.03+Math.random()*.05)*(Math.random()<.5?-1:1),y:(Math.random()-.5)*14})}
const NS=8,BEACON=4,ST=[];let grp,here,fuel,cores,jumping,over,hits=[];
const mats={pad:new T.MeshLambertMaterial({color:0x2a2548}),ring:new T.MeshBasicMaterial({color:0x8f6bff}),panel:new T.MeshBasicMaterial({color:0x3b6bff}),body:new T.MeshLambertMaterial({color:0x3a3560}),inv:new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false})};
const hud=()=>VX.hud('⛽ '+Math.round(fuel)+'   ◆ '+cores+'/4');
function restart(){
  if(grp)S.remove(grp);hits.forEach(h=>VX.untarget(h));hits=[];ST.length=0;
  grp=new T.Group();S.add(grp);
  const kinds=['core','core','core','core','fuel','fuel'].sort(()=>Math.random()-.5);let k=0;
  for(let i=0;i<NS;i++){
    const a=i/NS*Math.PI*2,pos=new T.Vector3(Math.cos(a)*42,(i%2?7:-5)+Math.random()*4,Math.sin(a)*42),g=new T.Group();g.position.copy(pos);
    const ring=new T.Mesh(new T.TorusGeometry(2.4,.35,10,32),i===BEACON?new T.MeshBasicMaterial({color:0x777777}):mats.ring);ring.rotation.x=Math.PI/2;
    const body=new T.Mesh(new T.CylinderGeometry(.6,.6,2.4,10),mats.body);body.position.y=-1.4;
    const pl=new T.Mesh(new T.BoxGeometry(5,.08,1.4),mats.panel);pl.position.y=-1.4;
    g.add(ring,new T.Mesh(new T.CylinderGeometry(1.8,1.8,.3,24),mats.pad),body,pl);
    const st={pos,g,ring,kind:i===0||i===BEACON?null:kinds[k++],item:null,beam:null,col:0x8f6bff};
    if(st.kind){st.col=st.kind==='core'?0x5cf0ff:0xffb347;st.item=new T.Mesh(new T.OctahedronGeometry(.5),new T.MeshBasicMaterial({color:st.col}));st.item.position.y=1.9;
      st.item.add(new T.Mesh(new T.SphereGeometry(.95,10,8),new T.MeshBasicMaterial({color:st.col,transparent:true,opacity:.22,blending:T.AdditiveBlending,depthWrite:false})));g.add(st.item)}
    if(i===BEACON){st.beam=new T.Mesh(new T.CylinderGeometry(.15,.15,30,8),new T.MeshBasicMaterial({color:0xffd84d,transparent:true,opacity:.5,blending:T.AdditiveBlending,depthWrite:false}));st.beam.position.y=15;st.beam.visible=false;g.add(st.beam)}
    const hit=new T.Mesh(new T.SphereGeometry(3.6,10,8),mats.inv);hit.position.y=1;g.add(hit);hits.push(hit);
    VX.target(hit,()=>go(i),1.1);
    grp.add(g);ST.push(st);
  }
  here=0;fuel=100;cores=0;jumping=null;over=false;VX.fov=75;
  rig.position.copy(ST[0].pos).add(new T.Vector3(0,2,0));VX.recenter();hud();
}
function finish(t,s){over=true;VX.menu(t,s,restart)}
function go(i){
  if(jumping||over||i===here)return;
  if(i===BEACON&&cores<4){VX.sfx(160,.2,'square',.07);VX.hud('Beacon locked: '+(4-cores)+' cores left');return}
  const cost=ST[here].pos.distanceTo(ST[i].pos)*.5;
  if(cost>fuel){VX.sfx(160,.2,'square',.07);VX.hud('Not enough fuel for that jump');return}
  fuel-=cost;jumping={a:rig.position.clone(),to:i,k:0};hud();VX.sfx(200,.6,'sawtooth',.08,900);VX.flash(0x6bd9ff,.3);
}
function arrive(i){
  here=i;const s=ST[i];VX.fov=75;VX.shake(.2);VX.sfx(330,.2,'triangle',.1,200);
  const p=s.pos.clone();p.y+=2;VX.burst(p,0x8fb0ff,40,7);
  if(s.kind&&s.item){
    VX.burst(p,s.col,50,8);s.g.remove(s.item);s.item=null;
    if(s.kind==='core'){cores++;VX.sfx(880,.3,'sine',.12,400);
      if(cores===4){const b=ST[BEACON];b.ring.material=new T.MeshBasicMaterial({color:0xffd84d});b.beam.visible=true;VX.flash(0xffd84d,.45);[523,659,784,1047].forEach((f,k)=>setTimeout(()=>VX.sfx(f,.35,'triangle',.1),k*120))}}
    else{fuel=Math.min(100,fuel+30);VX.sfx(600,.25,'triangle',.1,300)}
  }
  hud();
  if(i===BEACON){const b=ST[i].pos.clone();b.y+=3;for(let k=0;k<5;k++)VX.burst(b,new T.Color().setHSL(k/5,.9,.6),50,10);[523,659,784,1047,1319].forEach((f,k)=>setTimeout(()=>VX.sfx(f,.4,'triangle',.12),k*130));return finish('BEACON REACHED','Fuel left '+Math.round(fuel))}
  const cheapest=Math.min(...ST.filter((_,j)=>j!==i&&(j!==BEACON||cores>=4)).map(o=>o.pos.distanceTo(s.pos)*.5));
  if(fuel<cheapest){VX.sfx(200,.7,'sawtooth',.1,-150);finish('OUT OF FUEL','Cores '+cores+'/4')}
}
restart();
return(dt,t)=>{
  planet.rotation.y+=dt*.05;belt.rotation.y+=dt*.01;
  rocks.forEach(o=>{o.a+=o.s*dt;o.m.position.set(Math.cos(o.a)*o.r,o.y,Math.sin(o.a)*o.r);o.m.rotation.x+=dt*.3;o.m.rotation.y+=dt*.2});
  ST.forEach((s,i)=>{s.ring.rotation.z+=dt*.6;if(s.item){s.item.rotation.y+=dt*2;s.item.position.y=1.9+Math.sin(t*2)*.2}if(s.beam&&s.beam.visible)s.beam.material.opacity=.4+Math.sin(t*4)*.15});
  if(jumping){
    jumping.k+=dt/1.4;const k=Math.min(1,jumping.k),to=ST[jumping.to].pos;
    rig.position.lerpVectors(jumping.a,new T.Vector3(to.x,to.y+2,to.z),k);rig.position.y+=Math.sin(Math.PI*k)*6;
    VX.fov=75+45*Math.sin(Math.PI*k);VX.shake(.04);VX.burst(rig.position,0x8fb0ff,2,1.5);
    if(k>=1){const i=jumping.to;jumping=null;arrive(i)}
  }
};
}};
