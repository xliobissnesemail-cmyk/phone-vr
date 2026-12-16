VX.games.neon={name:'Neon Drift',how:'Look left and right to steer down the neon highway. Dodge the red blocks, chain cyan orbs for a combo multiplier. Three hits ends the run.',init(){
const {S,C,rig}=VX,T=THREE;
S.background=new T.Color(0x070412);S.fog=new T.Fog(0x070412,25,150);
const grid=new T.GridHelper(300,150,0xa65cff,0x3b2a7a);grid.position.y=-1.5;S.add(grid);
const sun=new T.Mesh(new T.CircleGeometry(45,48),new T.MeshBasicMaterial({color:0xff5fb0,fog:false}));S.add(sun);
const rail=c=>{const m=new T.Mesh(new T.BoxGeometry(.12,.12,320),new T.MeshBasicMaterial({color:c}));S.add(m);return m},rl=rail(0x5cf0ff),rr=rail(0xff5fb0);rl.position.set(-6.8,-1.4,0);rr.position.set(6.8,-1.4,0);
// skyline
const bg=new T.BoxGeometry(1,1,1),eg=new T.EdgesGeometry(bg),bl=[];
const setB=(m,z)=>{const w=4+Math.random()*6,h=10+Math.random()*40;m.scale.set(w,h,w);m.position.set((Math.random()<.5?-1:1)*(14+Math.random()*30),h/2-1.5,z)};
for(let i=0;i<30;i++){const m=new T.Mesh(bg,new T.MeshBasicMaterial({color:0x0b0820}));m.add(new T.LineSegments(eg,new T.LineBasicMaterial({color:i%2?0xff5fb0:0x5cf0ff})));S.add(m);bl.push(m);setB(m,-i*12)}
// speed streaks
const sp=new Float32Array(450);for(let i=0;i<450;i+=3){sp[i]=(Math.random()-.5)*24;sp[i+1]=-1+Math.random()*8;sp[i+2]=-Math.random()*130}
const sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(sp,3));
const streak=new T.Points(sg,new T.PointsMaterial({color:0xbfe9ff,size:.18,transparent:true,opacity:.7,blending:T.AdditiveBlending,depthWrite:false}));streak.frustumCulled=false;S.add(streak);
// obstacles + orbs
const bgeo=new T.BoxGeometry(2,2,2),beg=new T.EdgesGeometry(bgeo),bmat=new T.MeshBasicMaterial({color:0x3a0612}),blm=new T.LineBasicMaterial({color:0xff3d6e}),bad=[],orb=[];
for(let i=0;i<14;i++){const m=new T.Mesh(bgeo,bmat);m.add(new T.LineSegments(beg,blm));S.add(m);bad.push(m)}
const og=new T.SphereGeometry(.7,16,12),om=new T.MeshBasicMaterial({color:0x5cf0ff}),hm=new T.MeshBasicMaterial({color:0x5cf0ff,transparent:true,opacity:.25,blending:T.AdditiveBlending,depthWrite:false}),hg=new T.SphereGeometry(1.2,12,10);
for(let i=0;i<8;i++){const m=new T.Mesh(og,om);m.add(new T.Mesh(hg,hm));S.add(m);orb.push(m)}
let hp,score,orbs,speed,over,shown,combo;
const place=(m,z)=>m.position.set((Math.random()*2-1)*5.5,-.3,z),label=()=>'♥'.repeat(Math.max(hp,0))+'  '+Math.floor(score/10)*10+'  x'+combo;
function restart(){
  hp=3;score=0;orbs=0;speed=20;over=false;combo=1;rig.position.set(0,0,0);
  bad.forEach((m,i)=>place(m,-40-i*14));orb.forEach((m,i)=>place(m,-30-i*26));
  VX.recenter();shown=label();VX.hud(shown);
}
function end(){over=true;VX.fov=75;VX.sfx(220,.8,'sawtooth',.12,-180);VX.menu('CRASHED','Score '+Math.floor(score)+'   ·   Orbs '+orbs,restart)}
VX.tap=null;restart();
const d=new T.Vector3(),pv=new T.Vector3();
return(dt,t)=>{
  sun.position.set(0,28,rig.position.z-320);
  if(over)return;
  speed=Math.min(50,speed+dt*.6);VX.fov=75+(speed-20)*.6;
  C.getWorldDirection(d);
  rig.position.x+=(Math.max(-5,Math.min(5,d.x*14))-rig.position.x)*Math.min(1,dt*6);
  rig.position.z-=speed*dt;score+=speed*dt*.5*combo*.5;
  const z=rig.position.z,x=rig.position.x;
  grid.position.z=Math.round(z/2)*2;rl.position.z=rr.position.z=z-120;
  bl.forEach(m=>{if(m.position.z>z+20)setB(m,z-340)});
  for(let i=0;i<450;i+=3)if(sp[i+2]>z+6)sp[i+2]-=135;sg.attributes.position.needsUpdate=true;
  bad.forEach(m=>{
    m.rotation.y+=dt;
    if(m.position.z>z+4)place(m,z-150-Math.random()*60);
    else if(Math.abs(m.position.z-z)<1.4&&Math.abs(m.position.x-x)<1.5){
      pv.copy(m.position);VX.burst(pv,0xff3d6e,45,9);VX.shake(.4);VX.flash(0xff2050,.55);VX.sfx(130,.3,'sawtooth',.12,-80);
      place(m,z-150);hp--;combo=1;if(hp<=0)end();
    }
  });
  orb.forEach(m=>{
    m.position.y=-.3+Math.sin(t*3+m.id)*.3;
    if(m.position.z>z+4)place(m,z-150-Math.random()*80);
    else if(Math.abs(m.position.z-z)<1.3&&Math.abs(m.position.x-x)<1.4){
      pv.copy(m.position);VX.burst(pv,0x5cf0ff,25,6);VX.sfx(700+combo*90,.15,'triangle',.1,300);VX.flash(0x5cf0ff,.12);
      place(m,z-150);orbs++;score+=50*combo;combo=Math.min(5,combo+1);
    }
  });
  const s=label();if(s!==shown){shown=s;VX.hud(s)}
};
}};
