VX.games.forest={name:'Forest Worlds',how:'Tap to start or stop walking where you look (desktop: hold W). Find all 7 glowing crystals hidden in the enchanted forest. The counter shows how far the nearest one is.',init(){
const {S,C,rig}=VX,T=THREE;
S.background=new T.Color(0x06141a);S.fog=new T.FogExp2(0x06141a,.03);S.add(new T.HemisphereLight(0x88ccff,0x113322,1.2));
const gnd=new T.Mesh(new T.PlaneGeometry(300,300),new T.MeshLambertMaterial({color:0x0e2a24}));gnd.rotation.x=-Math.PI/2;S.add(gnd);
const moon=new T.Mesh(new T.CircleGeometry(12,32),new T.MeshBasicMaterial({color:0xd8f0d1,fog:false})),halo=new T.Mesh(new T.CircleGeometry(24,32),new T.MeshBasicMaterial({color:0xaee8c0,transparent:true,opacity:.14,blending:T.AdditiveBlending,fog:false,depthWrite:false}));
S.add(moon,halo);
const aur=[0x39ff9a,0x6a5cff,0x2ad4ff].map((c,i)=>{const m=new T.Mesh(new T.PlaneGeometry(260,50),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.1,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false,fog:false}));m.position.set((i-1)*60,75+i*6,-140);m.rotation.set(.2,(i-1)*.25,0);S.add(m);return m});
// trees (instanced)
const N=170,tr=[],q=new T.Quaternion(),mx=new T.Matrix4(),v=new T.Vector3(),sc=new T.Vector3();
const tm=new T.InstancedMesh(new T.CylinderGeometry(.25,.35,3,6),new T.MeshLambertMaterial({color:0x4a3324}),N),fm=new T.InstancedMesh(new T.ConeGeometry(1.6,4,7),new T.MeshLambertMaterial({color:0x1d6b4c}),N*2);
for(let i=0;i<N;i++){
  let x,z;do{x=(Math.random()-.5)*110;z=(Math.random()-.5)*110}while(x*x+z*z<25);
  const s=.8+Math.random()*.8;tr.push([x,z,.6*s]);
  tm.setMatrixAt(i,mx.compose(v.set(x,1.5*s,z),q,sc.set(s,s,s)));
  fm.setMatrixAt(i*2,mx.compose(v.set(x,4*s,z),q,sc.set(s,s,s)));
  fm.setMatrixAt(i*2+1,mx.compose(v.set(x,5.8*s,z),q,sc.set(s*.7,s*.7,s*.7)));
}
S.add(tm,fm);
// fireflies that drift
const NF=300,fb=new Float32Array(NF*3),fp=new Float32Array(NF*3);
for(let i=0;i<NF*3;i+=3){fb[i]=(Math.random()-.5)*110;fb[i+1]=.5+Math.random()*5;fb[i+2]=(Math.random()-.5)*110}
const fg=new T.BufferGeometry();fg.setAttribute('position',new T.BufferAttribute(fp,3));
S.add(Object.assign(new T.Points(fg,new T.PointsMaterial({color:0xd4ff7a,size:.28,transparent:true,blending:T.AdditiveBlending,depthWrite:false})),{frustumCulled:false}));
let cr=[],found,walk,shown,over,stepT=0;
function restart(){
  cr.forEach(c=>S.remove(c.m));cr=[];found=0;walk=false;over=false;rig.position.set(0,1.6,0);
  for(let i=0;i<7;i++){
    const a=Math.random()*Math.PI*2,r=14+Math.random()*38,col=new T.Color().setHSL(i/7,.9,.6),g=new T.Group();
    g.add(new T.Mesh(new T.OctahedronGeometry(.55),new T.MeshBasicMaterial({color:col})));
    const gl=new T.Mesh(new T.SphereGeometry(1.1,12,10),new T.MeshBasicMaterial({color:col,transparent:true,opacity:.25,blending:T.AdditiveBlending,depthWrite:false}));g.add(gl);
    const beam=new T.Mesh(new T.CylinderGeometry(.06,.06,16,8),new T.MeshBasicMaterial({color:col,transparent:true,opacity:.28,fog:false,blending:T.AdditiveBlending,depthWrite:false}));beam.position.y=7;g.add(beam);
    const rg=new T.Mesh(new T.RingGeometry(.8,1.2,32),new T.MeshBasicMaterial({color:col,transparent:true,opacity:.5,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false}));rg.rotation.x=-Math.PI/2;rg.position.y=-1.4;g.add(rg);
    g.position.set(Math.cos(a)*r,1.5,Math.sin(a)*r);S.add(g);cr.push({m:g,gl,col,got:0});
  }
  VX.recenter();shown='';
}
VX.tap=()=>{if(!over){walk=!walk;VX.sfx(walk?500:350,.08,'triangle',.06)}};
restart();
const d=new T.Vector3(),pv=new T.Vector3();
return(dt,t)=>{
  const p=rig.position;
  moon.position.set(p.x+60,90,p.z-250);halo.position.copy(moon.position);
  aur.forEach((m,i)=>m.material.opacity=.09+Math.sin(t*.6+i*2)*.05);
  for(let i=0;i<NF*3;i+=3){fp[i]=fb[i]+Math.sin(t*.5+i)*1.2;fp[i+1]=fb[i+1]+Math.sin(t*.9+i*1.7)*.6;fp[i+2]=fb[i+2]+Math.cos(t*.4+i)*1.2}
  fg.attributes.position.needsUpdate=true;
  if(over)return;
  C.getWorldDirection(d);d.y=0;d.normalize();
  if(walk||VX.keys.w||VX.keys.arrowup){
    p.x=Math.max(-55,Math.min(55,p.x+d.x*5*dt));p.z=Math.max(-55,Math.min(55,p.z+d.z*5*dt));
    for(const [x,z,r] of tr){const dx=p.x-x,dz=p.z-z,l=Math.hypot(dx,dz);if(l<r+.5&&l>0){p.x=x+dx/l*(r+.5);p.z=z+dz/l*(r+.5)}}
    p.y=1.6+Math.sin(t*8)*.04;stepT+=dt;if(stepT>.5){stepT=0;VX.sfx(85,.07,'triangle',.05)}
  }
  let near=999;
  cr.forEach((c,i)=>{
    if(c.got)return;
    c.m.rotation.y+=dt*2;c.m.children[0].position.y=Math.sin(t*2+i)*.3;c.gl.scale.setScalar(1+Math.sin(t*4+i)*.15);
    const dist=Math.hypot(c.m.position.x-p.x,c.m.position.z-p.z);near=Math.min(near,dist);
    if(dist<2.5){
      c.got=1;S.remove(c.m);found++;pv.copy(c.m.position);
      VX.burst(pv,c.col,60,8);VX.flash(0xffffff,.25);VX.sfx(520*Math.pow(1.122,found),.35,'sine',.12,200);
      if(found===7){over=true;walk=false;
        for(let k=0;k<6;k++){pv.set(p.x+Math.sin(k)*4,p.y+2+k*.3,p.z-Math.cos(k)*4);VX.burst(pv,new T.Color().setHSL(k/6,.9,.6),50,9)}
        [523,659,784,1047].forEach((f,k)=>setTimeout(()=>VX.sfx(f,.4,'triangle',.12),k*140));
        VX.menu('FOREST RESTORED','All 7 crystals found',restart)}
    }
  });
  const s='◆ '+found+'/7   '+(near<999?Math.round(near/2)*2+' m':'done')+(walk?'  ▶':'');
  if(s!==shown){shown=s;VX.hud(s)}
};
}};
