VX.games.home={name:'Virtual Home',how:'Your Vision X home. It uses your phone camera as passthrough so you can see the room around you, with all three games floating in front of you. Look at a game to play it.',init(){
const {S,C}=VX,T=THREE,rr=VX.rr;
const defs=[['neon','NEON DRIFT','ARCADE',['#211b48','#ed7eb6'],0xed7eb6],['forest','FOREST WORLDS','EXPLORATION',['#0b2836','#9abf94'],0x6be0a0],['orbit','ORBIT RUN','ADVENTURE',['#1b1a50','#b18aff'],0x9a7bff]];
const art=[
  c=>{c.fillStyle='#ff5fb0';c.beginPath();c.arc(256,250,90,0,7);c.fill();c.strokeStyle='#a65cff';c.lineWidth=3;for(let k=0;k<8;k++){c.beginPath();c.moveTo(256,330);c.lineTo(256+(k-3.5)*90,520);c.stroke()}for(let k=1;k<5;k++){c.beginPath();c.moveTo(40,330+k*k*12);c.lineTo(472,330+k*k*12);c.stroke()}},
  c=>{c.fillStyle='#d8f0d1';c.beginPath();c.arc(380,170,50,0,7);c.fill();c.fillStyle='#0f3a35';for(let k=0;k<6;k++){const x=40+k*75;c.beginPath();c.moveTo(x,520);c.lineTo(x+40,290+(k%2)*70);c.lineTo(x+80,520);c.fill()}},
  c=>{c.fillStyle='#6f6fe0';c.beginPath();c.arc(256,290,95,0,7);c.fill();c.strokeStyle='#cbb0ff';c.lineWidth=12;c.beginPath();c.ellipse(256,290,165,42,-.4,0,7);c.stroke()}];
const cards=defs.map((d,i)=>{
  const a=(i-1)*.62,m=VX.label(512,640,1.9,2.375,c=>{
    const g=c.createLinearGradient(0,0,0,640);g.addColorStop(0,d[3][0]);g.addColorStop(1,d[3][1]);rr(c,6,6,500,628,40);c.fillStyle=g;c.fill();c.strokeStyle='#ffffffaa';c.lineWidth=6;c.stroke();
    art[i](c);c.fillStyle='#fff';c.textAlign='center';c.font='bold 44px sans-serif';c.fillText(d[1],256,575);c.font='24px sans-serif';c.fillStyle='#ffffffcc';c.fillText(d[2]+'  ·  LOOK TO PLAY',256,610)});
  m.position.set(Math.sin(a)*3.6,.15,-Math.cos(a)*3.6);m.lookAt(0,.15,0);
  const glow=new T.Mesh(new T.PlaneGeometry(2.2,2.7),new T.MeshBasicMaterial({color:d[4],transparent:true,opacity:.18,blending:T.AdditiveBlending,depthWrite:false}));glow.position.z=-.03;m.add(glow);
  S.add(m);VX.target(m,()=>{VX.sfx(520,.15,'triangle',.1,500);VX.flash(d[4],.35);VX.go(d[0])},1.2);
  return {m,glow,y:.15,i};
});
const head=VX.label(768,160,3,.62,c=>{c.fillStyle='#fff';c.textAlign='center';c.font='bold 70px sans-serif';c.shadowColor='#a77aff';c.shadowBlur=24;c.fillText('VISION X HOME',384,100)});
head.position.set(0,1.95,-3.9);S.add(head);
// floating motes
const mp=new Float32Array(360);for(let i=0;i<360;i+=3){const a=Math.random()*6.283,r=2+Math.random()*5;mp[i]=Math.cos(a)*r;mp[i+1]=-2+Math.random()*5;mp[i+2]=Math.sin(a)*r}
const mg=new T.BufferGeometry();mg.setAttribute('position',new T.BufferAttribute(mp,3));
const motes=new T.Points(mg,new T.PointsMaterial({color:0xc8b5ff,size:.07,transparent:true,opacity:.8,blending:T.AdditiveBlending,depthWrite:false}));S.add(motes);
// passthrough, with a dreamy room as the fallback
VX.passthrough().then(m=>{if(m)return;S.background=new T.Color(0x0a0820);S.fog=new T.Fog(0x0a0820,8,40);const gr=new T.GridHelper(80,40,0xa65cff,0x3b2a7a);gr.position.y=-1.7;S.add(gr);
  const sp=new Float32Array(900);for(let i=0;i<900;i+=3){const a=Math.random()*6.283,b=Math.acos(2*Math.random()-1);sp[i]=120*Math.sin(b)*Math.cos(a);sp[i+1]=Math.abs(120*Math.cos(b));sp[i+2]=120*Math.sin(b)*Math.sin(a)}
  const sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(sp,3));S.add(new T.Points(sg,new T.PointsMaterial({color:0xffffff,size:.6,fog:false})))});
return(dt,t)=>{
  cards.forEach(c=>{c.m.position.y=c.y+Math.sin(t*1.4+c.i*2)*.06;c.glow.material.opacity=.14+(c.m.scale.x-1)*3.2});
  motes.rotation.y+=dt*.04;
};
}};
