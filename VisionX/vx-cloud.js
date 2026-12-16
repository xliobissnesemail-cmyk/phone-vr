// Vision X Cloud: real accounts, friends, realtime chat, presence and WebRTC calls via Supabase.
(()=>{
const C=window.VX_CONFIG||{};
const ready=window.supabase&&C.url&&!/YOUR_/.test(C.url);
const css=`#vxc-fab{position:fixed;right:22px;bottom:22px;z-index:9998;padding:12px 20px;border:0;border-radius:999px;font:600 14px system-ui;color:#fff;background:linear-gradient(135deg,#7c3aed,#0ea5e9);box-shadow:0 0 26px #7c3aed99;cursor:pointer;transition:transform .2s}#vxc-fab:hover{transform:translateY(-2px) scale(1.04)}
#vxc{position:fixed;right:22px;bottom:80px;z-index:9998;width:min(390px,calc(100vw - 24px));height:min(580px,72vh);display:none;flex-direction:column;background:rgba(12,7,26,.9);backdrop-filter:blur(20px);border:1px solid #7c3aed77;border-radius:20px;color:#e9e5f7;font:14px system-ui;box-shadow:0 0 44px #7c3aed55;overflow:hidden}#vxc.open{display:flex;animation:vxin .25s}@keyframes vxin{from{opacity:0;transform:translateY(12px)}}
#vxc .vxh{display:flex;gap:10px;align-items:center;padding:14px;border-bottom:1px solid #ffffff14}#vxc small{display:block;color:#9a92b8;font-size:12px}
#vxc .vxt{display:flex;gap:6px;padding:8px}#vxc .vxt button{flex:1}#vxc .vxb{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:8px}
#vxc button{border:1px solid #7c3aed66;background:#7c3aed22;color:#fff;border-radius:10px;padding:7px 11px;cursor:pointer;font:inherit}#vxc button:hover,#vxc button.on{background:#7c3aedaa;box-shadow:0 0 14px #7c3aed88}#vxc button.pri{background:linear-gradient(135deg,#7c3aed,#0ea5e9);border:0;padding:10px}#vxc button.lnk{border:0;background:none;color:#38bdf8}
#vxc input,#vxc textarea,#vxc select{width:100%;box-sizing:border-box;background:#0008;border:1px solid #ffffff22;border-radius:10px;color:#fff;padding:9px;font:inherit}#vxc input:focus,#vxc textarea:focus{outline:2px solid #38bdf8}
#vxc h3,#vxc h4{margin:4px 0}#vxc h4{color:#38bdf8;font-size:12px;text-transform:uppercase;letter-spacing:.1em}#vxc i{font-style:normal;background:#ef4444;border-radius:9px;padding:0 6px;font-size:11px}
#vxc .row{display:flex;gap:10px;align-items:center;padding:8px;border-radius:12px;background:#ffffff0a}#vxc .row>span{flex:1;min-width:0}#vxc .row button{padding:5px 8px;font-size:12px}
.vxa{border-radius:50%;object-fit:cover;background:linear-gradient(135deg,#7c3aed,#0ea5e9);display:inline-flex;align-items:center;justify-content:center;font-weight:700;color:#fff;flex:none}
#vxc .dot{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:5px}#vxc .vxe{background:#ef444433;color:#fecaca;padding:8px 12px;font-size:13px}
#vxc .msg{display:flex;gap:8px;align-items:flex-end}#vxc .msg.me{flex-direction:row-reverse}#vxc .bub{max-width:75%;padding:8px 11px;border-radius:14px;background:#ffffff12;word-break:break-word}#vxc .me .bub{background:#7c3aedcc}#vxc .bub small{font-size:10px;margin-top:3px}
#vxcall{position:fixed;inset:0;z-index:9999;background:radial-gradient(circle at 50% 30%,#2a0f5c,#05030c);color:#fff;font:15px system-ui;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px}#vxcall #vxr{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:1}#vxcall .hid{display:none}
#vxcall .ctr{position:relative;z-index:0;text-align:center}#vxcall #vxra .vxa{transition:box-shadow .15s}#vxcall .spk{box-shadow:0 0 0 6px #22c55e,0 0 30px #22c55e}
#vxcall #vxl{position:absolute;right:16px;top:16px;width:150px;border-radius:14px;z-index:3;border:2px solid #7c3aed;transform:scaleX(-1)}#vxcall .you{position:absolute;left:16px;top:16px;z-index:3;padding:4px 10px;border-radius:99px;background:#0008}
#vxcall .btns{position:absolute;bottom:34px;z-index:3;display:flex;gap:14px}#vxcall .btns button{border:0;border-radius:99px;padding:14px 22px;font:600 15px system-ui;color:#fff;background:#ffffff26;cursor:pointer}#vxcall .btns .red{background:#ef4444}#vxcall .btns .grn{background:#22c55e}#vxcall .btns .off{background:#eab308;color:#000}`;
document.head.append(Object.assign(document.createElement('style'),{textContent:css}));
const fab=Object.assign(document.createElement('button'),{id:'vxc-fab',textContent:'Vision X Cloud'});
const R=Object.assign(document.createElement('aside'),{id:'vxc'});
document.body.append(fab,R);fab.onclick=()=>R.classList.toggle('open');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
if(!ready){R.innerHTML='<div class=vxb><h3>Almost there</h3><p>Add your Supabase URL and anon key to <b>config.js</b>, run <b>supabase/schema.sql</b>, then reload.</p></div>';return}
const sb=supabase.createClient(C.url,C.anonKey);
const col={online:'#22c55e',away:'#eab308',dnd:'#ef4444',offline:'#64748b'},lab={online:'Online',away:'Away',dnd:'Do Not Disturb',offline:'Offline'};
let me=null,prof=null,friends=[],reqs=[],chatWith=null,call=null,tick=null,chans={};
const st={tab:'friends',mode:'in',on:new Set(),unread:{},msgs:[],res:[],err:''};
const f=n=>R.querySelector(`[name=${n}]`)?.value??'';
const eff=p=>st.on.has(p.id)&&p.status!=='offline'?p.status:'offline';
const av=(p,s=36)=>p.avatar_url?`<img class=vxa src="${esc(p.avatar_url)}" style="width:${s}px;height:${s}px">`:`<span class=vxa style="width:${s}px;height:${s}px;font-size:${s/2.6}px">${esc((p.display_name||p.username||'?').slice(0,2).toUpperCase())}</span>`;
const fail=m=>{st.err=m;render()};
const unreadN=()=>Object.values(st.unread).reduce((a,b)=>a+b,0);
const row=(p,btns)=>`<div class=row>${av(p)}<span><b>${esc(p.display_name)}</b><small><span class=dot style="background:${col[eff(p)]}"></span>${lab[eff(p)]} · @${esc(p.username)}</small></span>${btns}</div>`;

async function boot(){const{data:{session}}=await sb.auth.getSession();await setUser(session?.user);
 sb.auth.onAuthStateChange((_,s)=>{if((s?.user?.id||null)!==(me?.id||null))setUser(s?.user)})}
async function setUser(u){await sb.removeAllChannels();chans={};chatWith=null;me=u||null;
 if(me){await loadProf();await loadFriends();listen();inbox()}render()}
async function loadProf(){prof=(await sb.from('profiles').select('*').eq('id',me.id).single()).data||{id:me.id,username:'?',display_name:'New user',status:'online'}}
async function loadFriends(){const{data}=await sb.from('friendships').select('*,a:profiles!friendships_requester_fkey(*),b:profiles!friendships_addressee_fkey(*)');
 const rows=(data||[]).map(r=>({...r,other:r.requester===me.id?r.b:r.a}));
 friends=rows.filter(r=>r.status==='accepted').map(r=>({...r.other,fid:r.id}));reqs=rows.filter(r=>r.status==='pending')}
function listen(){
 sb.channel('vx-db').on('postgres_changes',{event:'*',schema:'public',table:'friendships'},()=>loadFriends().then(render))
  .on('postgres_changes',{event:'UPDATE',schema:'public',table:'profiles'},()=>loadFriends().then(render))
  .on('postgres_changes',{event:'INSERT',schema:'public',table:'messages',filter:`recipient_id=eq.${me.id}`},({new:m})=>{
    if(chatWith?.id===m.sender_id&&st.tab==='chat'&&R.classList.contains('open')){st.msgs.push(m);markRead(m.sender_id)}else st.unread[m.sender_id]=(st.unread[m.sender_id]||0)+1;render()}).subscribe();
 const p=sb.channel('vx-presence',{config:{presence:{key:me.id}}});
 p.on('presence',{event:'sync'},()=>{st.on=new Set(Object.keys(p.presenceState()));render()}).subscribe(s=>s==='SUBSCRIBED'&&p.track({at:Date.now()}))}
const markRead=id=>sb.from('messages').update({read_at:new Date().toISOString()}).eq('recipient_id',me.id).eq('sender_id',id).is('read_at',null);
async function openChat(id){chatWith=friends.find(x=>x.id===id);st.tab='chat';st.unread[id]=0;
 const{data}=await sb.from('messages').select('*').or(`and(sender_id.eq.${me.id},recipient_id.eq.${id}),and(sender_id.eq.${id},recipient_id.eq.${me.id})`).order('created_at').limit(200);
 st.msgs=data||[];markRead(id);render();const b=R.querySelector('.vxb');b&&(b.scrollTop=b.scrollHeight)}

// ---------- views ----------
const authView=()=>`<div class=vxb><h3>${st.mode==='up'?'Create your account':'Welcome back'}</h3>${st.mode==='up'?'<input name=u placeholder="Username (a-z, 0-9, _)" autocomplete=username><input name=d placeholder="Display name">':''}<input name=e type=email placeholder=Email autocomplete=email><input name=p type=password placeholder="Password (8+ characters)" autocomplete="${st.mode==='up'?'new':'current'}-password"><button class=pri data-a=auth>${st.mode==='up'?'Sign up':'Log in'}</button><button class=lnk data-a=mode>${st.mode==='up'?'Have an account? Log in':'New here? Create account'}</button><small>Sessions are remembered on this device.</small></div>`;
const friendsView=()=>{const inc=reqs.filter(r=>r.addressee===me.id),out=reqs.filter(r=>r.requester===me.id),on=friends.filter(x=>eff(x)!=='offline'),off=friends.filter(x=>eff(x)==='offline');
 const fr=x=>row(x,`<button data-a=chat data-id=${x.id}>Message${st.unread[x.id]?` <i>${st.unread[x.id]}</i>`:''}</button><button data-a=call data-id=${x.id} data-v=0>Voice</button><button data-a=call data-id=${x.id} data-v=1>Video</button><button data-a=del data-id=${x.fid} title="Remove friend">✕</button>`);
 return `<input name=q placeholder="Search by username, press Enter" data-enter=search>${st.res.map(p=>row(p,`<button data-a=add data-id=${p.id}>Add</button>`)).join('')}${inc.length?'<h4>Requests</h4>':''}${inc.map(r=>row(r.other,`<button data-a=acc data-id=${r.id}>Accept</button><button data-a=del data-id=${r.id}>Decline</button>`)).join('')}${out.length?'<h4>Sent</h4>':''}${out.map(r=>row(r.other,`<button data-a=del data-id=${r.id}>Cancel</button>`)).join('')}<h4>Online · ${on.length}</h4>${on.map(fr).join('')||'<small>No friends online.</small>'}<h4>Offline · ${off.length}</h4>${off.map(fr).join('')}`};
const chatView=()=>{if(!chatWith)return friends.length?friends.map(x=>row(x,`<button data-a=chat data-id=${x.id}>Open${st.unread[x.id]?` <i>${st.unread[x.id]}</i>`:''}</button>`)).join(''):'<small>Add a friend to start chatting.</small>';
 return `<div class=row>${av(chatWith)}<span><b>${esc(chatWith.display_name)}</b><small>${lab[eff(chatWith)]}</small></span><button data-a=back>Back</button></div>${st.msgs.map(m=>{const mine=m.sender_id===me.id;return `<div class="msg ${mine?'me':''}">${av(mine?prof:chatWith,28)}<div class=bub>${esc(m.body)}<small>${new Date(m.created_at).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</small></div></div>`}).join('')}<input name=m placeholder="Message ${esc(chatWith.display_name)}…" data-enter=send maxlength=2000>`};
const acctView=()=>`<div style="text-align:center">${av(prof,72)}</div><input type=file name=img accept="image/*"><input name=dn value="${esc(prof.display_name)}" placeholder="Display name"><input name=un value="${esc(prof.username)}" placeholder=Username><textarea name=bio rows=3 maxlength=300 placeholder="Bio">${esc(prof.bio||'')}</textarea><select name=stt>${Object.keys(lab).map(k=>`<option value=${k} ${prof.status===k?'selected':''}>${lab[k]}</option>`).join('')}</select><button class=pri data-a=save>Save profile</button><h4>Password</h4><input name=np type=password placeholder="New password (8+ characters)" autocomplete=new-password><button data-a=pw>Change password</button><button data-a=out>Log out</button>`;
function render(){const keep={};R.querySelectorAll('[name]').forEach(i=>{if(i.type!=='file')keep[i.name]=i.value});const foc=document.activeElement?.name;
 const tabs=['friends','chat','account'].map(t=>`<button data-a=tab data-v=${t} class="${st.tab===t?'on':''}">${t[0].toUpperCase()+t.slice(1)}${t==='chat'&&unreadN()?` <i>${unreadN()}</i>`:''}</button>`).join('');
 R.innerHTML=(st.err?`<div class=vxe>${esc(st.err)}</div>`:'')+(me&&prof?`<div class=vxh>${av(prof,38)}<div><b>${esc(prof.display_name)}</b><small>@${esc(prof.username)}</small></div></div><nav class=vxt>${tabs}</nav><div class=vxb>${st[st.tab+'V']?'':''}${st.tab==='friends'?friendsView():st.tab==='chat'?chatView():acctView()}</div>`:authView());
 R.querySelectorAll('[name]').forEach(i=>{if(keep[i.name]!==undefined&&i.type!=='file')i.value=keep[i.name]});if(foc)R.querySelector(`[name=${foc}]`)?.focus();
 fab.textContent=unreadN()?`Vision X Cloud (${unreadN()})`:'Vision X Cloud'}

// ---------- actions ----------
R.addEventListener('click',async e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,id=b.dataset.id;st.err='';
 try{
  if(a==='mode'){st.mode=st.mode==='up'?'in':'up';render()}
  else if(a==='auth'){const em=f('e').trim(),pw=f('p');let r;
   if(st.mode==='up'){const u=f('u').trim().toLowerCase();if(!/^[a-z0-9_]{3,20}$/.test(u))return fail('Username must be 3-20 letters, numbers or _');
    r=await sb.auth.signUp({email:em,password:pw,options:{data:{username:u,display_name:f('d').trim()||u}}});
    if(!r.error&&!r.data.session){st.mode='in';return fail('Check your email to confirm, then log in.')}}
   else r=await sb.auth.signInWithPassword({email:em,password:pw});
   if(r.error)fail(r.error.message)}
  else if(a==='tab'){st.tab=b.dataset.v;if(st.tab!=='chat')chatWith=null;render()}
  else if(a==='back'){chatWith=null;render()}
  else if(a==='chat')openChat(id);
  else if(a==='add'){const{error}=await sb.from('friendships').insert({requester:me.id,addressee:id});st.res=st.res.filter(p=>p.id!==id);if(error)fail(error.code==='23505'?'Request already exists.':error.message);else{await loadFriends();render()}}
  else if(a==='acc'){await sb.from('friendships').update({status:'accepted'}).eq('id',id);await loadFriends();render()}
  else if(a==='del'){await sb.from('friendships').delete().eq('id',id);await loadFriends();render()}
  else if(a==='call')startCall(friends.find(x=>x.id===id),b.dataset.v==='1');
  else if(a==='save'){const{error}=await sb.from('profiles').update({display_name:f('dn').trim()||prof.display_name,username:f('un').trim().toLowerCase(),bio:f('bio'),status:f('stt')}).eq('id',me.id);if(error)return fail(error.message.includes('duplicate')?'Username taken.':error.message);await loadProf();render()}
  else if(a==='pw'){const{error}=await sb.auth.updateUser({password:f('np')});if(error)fail(error.message);else{st.err='Password updated.';render()}}
  else if(a==='out'){await sb.auth.signOut()}
 }catch(x){fail(x.message)}});
R.addEventListener('keydown',async e=>{if(e.key!=='Enter')return;const k=e.target.dataset?.enter;
 if(k==='search'){const q=f('q').trim().toLowerCase().replace(/[^a-z0-9_]/g,'');if(!q)return;const{data}=await sb.from('profiles').select('*').ilike('username',q+'%').neq('id',me.id).limit(8);
  const ex=new Set([...friends.map(x=>x.id),...reqs.map(r=>r.other.id)]);st.res=(data||[]).filter(p=>!ex.has(p.id));render()}
 if(k==='send'){const body=f('m').trim();if(!body)return;const{data,error}=await sb.from('messages').insert({sender_id:me.id,recipient_id:chatWith.id,body}).select().single();if(error)return fail(error.message);st.msgs.push(data);R.querySelector('[name=m]').value='';render();const b=R.querySelector('.vxb');b.scrollTop=b.scrollHeight}});
R.addEventListener('change',async e=>{if(e.target.name!=='img'||!e.target.files[0])return;const file=e.target.files[0];
 if(file.size>2e6)return fail('Image must be under 2 MB.');const path=`${me.id}/${Date.now()}.${(file.name.split('.').pop()||'png').toLowerCase()}`;
 const up=await sb.storage.from('avatars').upload(path,file);if(up.error)return fail(up.error.message);
 await sb.from('profiles').update({avatar_url:sb.storage.from('avatars').getPublicUrl(path).data.publicUrl}).eq('id',me.id);await loadProf();render()});

// ---------- WebRTC calls (signaling over Supabase Realtime broadcast) ----------
const chan=to=>chans[to]||(chans[to]=new Promise(r=>{const c=sb.channel('vx-call-'+to);c.subscribe(s=>s==='SUBSCRIBED'&&r(c))}));
const sig=async(to,m)=>(await chan(to)).send({type:'broadcast',event:'s',payload:{...m,from:me.id}});
const inbox=()=>sb.channel('vx-call-'+me.id).on('broadcast',{event:'s'},({payload})=>onSig(payload)).subscribe();
const meter=s=>{const x=new(window.AudioContext||window.webkitAudioContext)(),a=x.createAnalyser();a.fftSize=256;x.createMediaStreamSource(s).connect(a);const d=new Uint8Array(a.frequencyBinCount);return{x,on:()=>{a.getByteFrequencyData(d);return d.reduce((s,v)=>s+v,0)/d.length>14}}};
async function setup(){const c=call;c.local=await navigator.mediaDevices.getUserMedia({audio:true,video:c.video});
 const pc=c.pc=new RTCPeerConnection({iceServers:C.iceServers});c.local.getTracks().forEach(t=>pc.addTrack(t,c.local));c.remote=new MediaStream();c.ml=meter(c.local);
 pc.ontrack=e=>{c.remote.addTrack(e.track);if(e.track.kind==='audio')c.mr=meter(c.remote);callUI()};
 pc.onicecandidate=e=>e.candidate&&sig(c.peer.id,{t:'ice',c:e.candidate});
 pc.onconnectionstatechange=()=>{if(pc.connectionState==='connected'){c.state='live';c.t0=Date.now();callUI()}else if(['failed','closed'].includes(pc.connectionState))endCall(false)}}
async function startCall(p,video){if(call||!p)return;call={peer:p,video,state:'calling',q:[]};callUI();
 try{await setup()}catch(x){endCall(false);return fail('Could not access microphone/camera: '+x.message)}sig(p.id,{t:'ring',video})}
async function onSig(m){
 if(m.t==='ring'){if(call)return sig(m.from,{t:'decline'});call={peer:friends.find(x=>x.id===m.from)||{id:m.from,username:'friend',display_name:'A friend'},video:m.video,state:'incoming',q:[]};return callUI()}
 if(!call||m.from!==call.peer.id||!call.pc&&m.t!=='end'&&m.t!=='decline')return;const pc=call.pc;
 if(m.t==='accept'){const o=await pc.createOffer();await pc.setLocalDescription(o);sig(call.peer.id,{t:'offer',sdp:o})}
 else if(m.t==='offer'){await pc.setRemoteDescription(m.sdp);call.q.forEach(c=>pc.addIceCandidate(c));call.q=[];const a=await pc.createAnswer();await pc.setLocalDescription(a);sig(call.peer.id,{t:'answer',sdp:a})}
 else if(m.t==='answer'){await pc.setRemoteDescription(m.sdp);call.q.forEach(c=>pc.addIceCandidate(c));call.q=[]}
 else if(m.t==='ice'){pc.remoteDescription?pc.addIceCandidate(m.c):call.q.push(m.c)}
 else if(m.t==='decline'||m.t==='end')endCall(false)}
function endCall(notify=true){const c=call;if(!c)return;call=null;clearInterval(tick);notify&&sig(c.peer.id,{t:c.state==='incoming'?'decline':'end'});
 c.local?.getTracks().forEach(t=>t.stop());c.pc?.close();c.ml?.x.close();c.mr?.x.close();document.getElementById('vxcall')?.remove()}
function callUI(){if(!call)return;const c=call,p=c.peer;let o=document.getElementById('vxcall');if(!o){o=document.createElement('div');o.id='vxcall';document.body.append(o);
  o.onclick=async e=>{const k=e.target.closest('[data-c]')?.dataset.c;if(!k||!call)return;
   if(k==='dec')endCall();else if(k==='end')endCall();
   else if(k==='acc'){call.state='connecting';callUI();try{await setup();sig(call.peer.id,{t:'accept'})}catch(x){endCall();fail('Could not access microphone/camera: '+x.message)}}
   else if(k==='mute'){const t=call.local.getAudioTracks()[0];t.enabled=!t.enabled;e.target.classList.toggle('off',!t.enabled);e.target.textContent=t.enabled?'Mute':'Unmute'}
   else if(k==='cam'){const t=call.local.getVideoTracks()[0];t.enabled=!t.enabled;e.target.classList.toggle('off',!t.enabled);e.target.textContent=t.enabled?'Camera off':'Camera on'}}}
 const txt={incoming:`Incoming ${c.video?'video':'voice'} call…`,calling:'Calling…',connecting:'Connecting…',live:''}[c.state];
 o.innerHTML=`<video id=vxr autoplay playsinline ${c.video?'':'class=hid'}></video><div class=ctr><span id=vxra>${av(p,120)}</span><h2>${esc(p.display_name||p.username)}</h2><p id=vxs>${txt}</p></div>${c.video&&c.local?'<video id=vxl muted autoplay playsinline></video>':''}<span class=you id=vxy>You</span><div class=btns>${c.state==='incoming'?'<button class=grn data-c=acc>Accept</button><button class=red data-c=dec>Decline</button>':`<button data-c=mute>Mute</button>${c.video?'<button data-c=cam>Camera off</button>':''}<button class=red data-c=end>End call</button>`}</div>`;
 const r=o.querySelector('#vxr'),l=o.querySelector('#vxl');if(r)r.srcObject=c.remote||null;if(l)l.srcObject=c.local;
 clearInterval(tick);tick=setInterval(()=>{if(!call)return;const s=document.getElementById('vxs');if(call.state==='live'&&s){const t=Math.floor((Date.now()-call.t0)/1000);s.textContent=String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')}
  document.getElementById('vxra')?.firstElementChild.classList.toggle('spk',!!call.mr?.on());document.getElementById('vxy')?.classList.toggle('spk',!!call.ml?.on());const y=document.getElementById('vxy');if(y)y.style.outline=call.ml?.on()?'2px solid #22c55e':'none'},150)}
window.addEventListener('beforeunload',()=>call&&endCall());
render();boot();
})();
