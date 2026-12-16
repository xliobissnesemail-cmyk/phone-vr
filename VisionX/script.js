const pages = ["home","games","store","controllers","headset","friends","messages","settings","profile","info"];
const pageNames = {home:"Home",games:"Games",store:"Store",controllers:"Controllers",headset:"Headset",friends:"Friends",messages:"Messages",settings:"Settings",profile:"Profile",info:"Info"};
let headsetConnected = false;
let leftConnected = false;
let rightConnected = false;
let toastTimer;

function toast(message){
  const el=document.getElementById("toast");
  el.textContent=message;el.classList.add("show");
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2600);
}
function showModal(title,message,symbol="✦"){
  document.getElementById("modalTitle").textContent=title;
  document.getElementById("modalText").textContent=message;
  document.getElementById("modalSymbol").textContent=symbol;
  document.getElementById("modalBackdrop").classList.add("open");
}
function closeModal(){document.getElementById("modalBackdrop").classList.remove("open")}
function goTo(page){
  if(!pages.includes(page)) page="profile";
  document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active-page",p.id===`page-${page}`));
  document.querySelectorAll(".nav-item[data-page]").forEach(b=>b.classList.toggle("active",b.dataset.page===page));
  document.getElementById("crumb").textContent=pageNames[page]||"Profile";
  document.getElementById("sidebar").classList.remove("open");
  window.scrollTo({top:0,behavior:"smooth"});
}
function updateDeviceUI(){
  const topDot=document.getElementById("topStatusDot");
  topDot.classList.toggle("connected",headsetConnected);
  document.getElementById("topStatus").textContent=headsetConnected?"Headset connected":"Headset not connected";
  const state=document.getElementById("headsetState");
  state.classList.toggle("connected",headsetConnected);
  state.innerHTML=`<i></i> ${headsetConnected?"Connected":"Not connected"}`;
  document.getElementById("headsetConnection").textContent=headsetConnected?"Connected":"Not connected";
  document.getElementById("headsetPageState").classList.toggle("connected",headsetConnected);
  document.getElementById("headsetPageState").innerHTML=`<i></i> ${headsetConnected?"Connected":"Not connected"}`;
  document.getElementById("headsetTogglePage").textContent=headsetConnected?"Disconnect":"Connect";
  document.getElementById("connectHeadsetBtn").textContent=headsetConnected?"Disconnect headset":"Connect headset";
  const count=Number(leftConnected)+Number(rightConnected);
  const cstate=document.getElementById("controllerState");
  cstate.classList.toggle("connected",count>0);
  cstate.innerHTML=`<i></i> ${count} of 2 connected`;
  document.getElementById("leftStatus").textContent=leftConnected?"Connected · 92% battery":"Not connected";
  document.getElementById("rightStatus").textContent=rightConnected?"Connected · 87% battery":"Not connected";
  document.getElementById("leftRowStatus").textContent=leftConnected?"ONLINE":"OFFLINE";
  document.getElementById("rightRowStatus").textContent=rightConnected?"ONLINE":"OFFLINE";
  document.getElementById("leftRowStatus").classList.toggle("online",leftConnected);
  document.getElementById("rightRowStatus").classList.toggle("online",rightConnected);
  document.getElementById("leftBattery").textContent=leftConnected?"92%":"—";
  document.getElementById("rightBattery").textContent=rightConnected?"87%":"—";
  document.getElementById("leftBatteryBar").style.width=leftConnected?"92%":"0";
  document.getElementById("rightBatteryBar").style.width=rightConnected?"87%":"0";
}
document.querySelectorAll(".nav-item[data-page]").forEach(b=>b.addEventListener("click",()=>goTo(b.dataset.page)));
document.querySelectorAll("[data-goto]").forEach(b=>b.addEventListener("click",()=>goTo(b.dataset.goto)));
document.getElementById("mobileMenu").addEventListener("click",()=>document.getElementById("sidebar").classList.toggle("open"));
document.getElementById("notificationsBtn").addEventListener("click",()=>showModal("You're all caught up","Your Vision X notifications will appear here. There are no new notifications right now.","♧"));
document.getElementById("modalClose").addEventListener("click",closeModal);
document.getElementById("modalOk").addEventListener("click",closeModal);
document.getElementById("modalBackdrop").addEventListener("click",e=>{if(e.target.id==="modalBackdrop")closeModal()});

function toggleHeadset(){
  headsetConnected=!headsetConnected;updateDeviceUI();
  toast(headsetConnected?"Vision X viewer connected (demo).":"Vision X viewer disconnected.");
}
document.getElementById("connectHeadsetBtn").addEventListener("click",toggleHeadset);
document.getElementById("headsetTogglePage").addEventListener("click",toggleHeadset);
document.getElementById("viewerSetupBtn").addEventListener("click",()=>showModal("Viewer setup","1. Open the Vision X viewer. 2. Place your phone securely in the viewer. 3. Adjust the lenses until the image looks clear. 4. Keep the phone comfortably secured before entering VR.","◉"));

document.getElementById("pairControllersBtn").addEventListener("click",()=>{
  // Simulated pairing for the UI prototype; no real Bluetooth connection is made.
  leftConnected=!leftConnected;
  rightConnected=!rightConnected;
  updateDeviceUI();
  toast(leftConnected&&rightConnected?"Both controllers paired (demo).":"Controller demo pairing turned off.");
});
const gameDetails = {
  "Neon Drift": {
    title: "Neon Drift",
    category: "Arcade",
    artClass: "art-one",
    artMarkup: '<span class="art-orb"></span><span class="art-mountain"></span>',
    description: "Race a light-cycle down a glowing neon highway. Steer by looking left and right, dodge the red blocks, and grab cyan orbs to chase a high score.",
    features: ["Head-steering controls", "Speed ramps up the longer you survive", "Orbs for bonus score, three lives"],
    file: "neon"
  },
  "Forest Worlds": {
    title: "Forest Worlds",
    category: "Exploration",
    artClass: "art-two",
    artMarkup: '<span class="forest-moon"></span><span class="forest-trees"></span>',
    description: "Wander a moonlit forest full of fireflies and hunt down seven hidden crystals. Tap to walk where you look and follow the distance counter.",
    features: ["Walk anywhere you look", "Seven glowing crystals to find", "Fresh layout every run"],
    file: "forest"
  },
  "Orbit Run": {
    title: "Orbit Run",
    category: "Adventure",
    artClass: "art-three",
    artMarkup: '<span class="space-planet"></span><span class="space-ring"></span>',
    description: "Hop between orbital stations around a ringed planet. Gaze at a station to jump, collect data cores and fuel, then reach the Beacon before you run dry.",
    features: ["Gaze-to-jump station travel", "Manage fuel across every jump", "Four cores unlock the Beacon"],
    file: "orbit"
  }
};
let selectedGame = null;
function openGameDetails(name){
  const game = gameDetails[name];
  if(!game) return;
  selectedGame = game;
  document.getElementById("detailTitleText").textContent = game.title;
  document.getElementById("detailCategory").textContent = game.category.toUpperCase();
  document.getElementById("detailType").textContent = game.category;
  document.getElementById("detailDescription").textContent = game.description;
  const art = document.getElementById("detailArt");
  art.className = `game-detail-art ${game.artClass}`;
  art.innerHTML = `${game.artMarkup}<span class="artwork-label">VISION X GAME ART</span>`;
  const featureList = document.getElementById("detailFeatures");
  featureList.replaceChildren();
  game.features.forEach(feature=>{
    const item = document.createElement("li");
    item.textContent = feature;
    featureList.appendChild(item);
  });
  document.getElementById("gamesLibraryView").hidden = true;
  document.getElementById("gameDetailView").hidden = false;
  goTo("games");
  document.getElementById("backToGames").focus();
}
function showGamesLibrary(){
  document.getElementById("gameDetailView").hidden = true;
  document.getElementById("gamesLibraryView").hidden = false;
  selectedGame = null;
  document.getElementById("gameSearch").focus();
}
document.querySelectorAll("[data-game]").forEach(b=>b.addEventListener("click",()=>openGameDetails(b.dataset.game)));
document.getElementById("backToGames").addEventListener("click",showGamesLibrary);
document.getElementById("launchGamePreview").addEventListener("click",()=>{
  if(selectedGame && selectedGame.file) openGame(selectedGame.file);
});
function openGame(id){
  document.getElementById("gameFrame").src = "games/play.html#" + id;
  document.getElementById("gamePlayer").hidden = false;
  document.body.style.overflow = "";
  document.body.style.overflow = "hidden";
}
function closeGame(){
  document.getElementById("gamePlayer").hidden = true;
  document.getElementById("gameFrame").src = "about:blank";
  document.body.style.overflow = "";
}
window.addEventListener("message",e=>{ if(e.data === "vx-exit") closeGame(); });
document.addEventListener("keydown",e=>{ if(e.key === "Escape") closeGame(); });

document.getElementById("enterVrBtn").addEventListener("click",()=>openGame("home"));
function exitVR(){
  document.getElementById("vrOverlay").classList.remove("active");
  document.body.style.overflow="";
  document.getElementById("vrOverlayLabel").textContent = "VISION X · VR PREVIEW";
  document.getElementById("vrOverlayTitle").textContent = "Vision X";
  document.getElementById("vrOverlayDescription").textContent = "This is a preview of the phone-based VR home environment.";
  document.getElementById("vrShortcuts").hidden = false;
}
document.getElementById("exitVrBtn").addEventListener("click",exitVR);
document.querySelectorAll("[data-vr-action]").forEach(b=>b.addEventListener("click",()=>{
  const target=b.dataset.vrAction.toLowerCase();exitVR();goTo(target);
}));

document.getElementById("glowToggle").addEventListener("change",e=>{
  document.body.classList.toggle("reduced-glow",!e.target.checked);
  toast(e.target.checked?"Accent glow enabled.":"Accent glow reduced.");
});
document.getElementById("soundToggle").addEventListener("change",e=>toast(e.target.checked?"Interface sound preference enabled.":"Interface sound preference disabled."));
document.getElementById("motionBtn").addEventListener("click",()=>{
  const supported=("DeviceOrientationEvent" in window);
  document.getElementById("motionState").textContent=supported?"Browser supports orientation":"Not supported";
  if(supported && typeof DeviceOrientationEvent.requestPermission==="function"){
    DeviceOrientationEvent.requestPermission().then(result=>{
      document.getElementById("motionState").textContent=result==="granted"?"Permission granted":"Permission not granted";
      toast(result==="granted"?"Motion access granted.":"Motion access was not granted.");
    }).catch(()=>toast("Motion permission could not be requested."));
  }else toast(supported?"Device orientation API is available; sensor access depends on browser permissions.":"This browser does not report device orientation support.");
});
document.getElementById("notificationsBtn").setAttribute("title","Notifications");
document.addEventListener("keydown",event=>{
  if(event.key === "Escape"){
    closeModal();
    if(document.getElementById("vrOverlay").classList.contains("active")) exitVR();
    document.getElementById("sidebar").classList.remove("open");
  }
});
updateDeviceUI();

// Games library search and category filters (local demo data only).
const gameSearch = document.getElementById("gameSearch");
const gameCards = [...document.querySelectorAll(".library-game")];
const filterButtons = [...document.querySelectorAll(".filter-chip")];
let activeGameFilter = "all";
function filterGames(){
  const term = (gameSearch?.value || "").trim().toLowerCase();
  let visible = 0;
  gameCards.forEach(card => {
    const matchesText = card.dataset.title.toLowerCase().includes(term);
    const matchesCategory = activeGameFilter === "all" || card.dataset.category === activeGameFilter;
    const show = matchesText && matchesCategory;
    card.hidden = !show;
    if(show) visible++;
  });
  document.getElementById("gameCount").textContent = `${visible} ${visible === 1 ? "EXPERIENCE" : "EXPERIENCES"}`;
  document.getElementById("gamesEmpty").hidden = visible !== 0;
}
gameSearch?.addEventListener("input", filterGames);
filterButtons.forEach(button => button.addEventListener("click", () => {
  activeGameFilter = button.dataset.filter;
  filterButtons.forEach(item => {
    const selected = item === button;
    item.classList.toggle("active", selected);
    item.setAttribute("aria-pressed", String(selected));
  });
  filterGames();
}));
document.getElementById("clearGameFilters")?.addEventListener("click", () => {
  gameSearch.value = "";
  activeGameFilter = "all";
  filterButtons.forEach(item => {
    const selected = item.dataset.filter === "all";
    item.classList.toggle("active", selected);
    item.setAttribute("aria-pressed", String(selected));
  });
  filterGames();
});

/* ===== Vision X interactive platform layer (local demo; backend not connected) ===== */
(()=>{
 const $=id=>document.getElementById(id);
 const safeStore={get(k,fallback){try{return JSON.parse(localStorage.getItem(k))??fallback}catch{return fallback}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
 let displayName=safeStore.get('vxDisplayName','Vision X User'); let demoAccount=null; let isSignedIn=false;
 let friends=safeStore.get('vxFriends',[{name:'NovaByte',online:true},{name:'RiftRunner',online:false},{name:'PixelG',online:true}]);
 let soundOn=safeStore.get('vxSoundOn',false); let volume=safeStore.get('vxSoundVolume',0.35);
 const soundToggle=$('soundToggle'); if(soundToggle){soundToggle.checked=soundOn;}
 function tone(kind='click'){if(!soundOn)return;try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const ctx=new C(),osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='sine';let freq=kind==='hover'?520:kind==='notice'?760:440;osc.frequency.setValueAtTime(freq,ctx.currentTime);gain.gain.setValueAtTime(Math.max(.001,volume*.055),ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.085);osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+.09);osc.onended=()=>ctx.close()}catch{}}
 document.addEventListener('click',e=>{if(e.target.closest('button'))tone('click')});document.addEventListener('mouseover',e=>{if(e.target.closest('button'))tone('hover')});
 const profilePage=$('page-profile'); if(profilePage){
  const banner=document.createElement('div');banner.className='vx-profile-banner';banner.innerHTML=`<div class="profile-avatar" id="vxAvatar">VX</div><div class="vx-profile-copy"><strong id="vxProfileName"></strong><p>Local demo account · Customize your identity</p><span class="vx-account-badge">● DEMO SESSION</span></div><button class="small-action" id="vxLoginOpen">Login / account</button>`;
  profilePage.appendChild(banner);
  const tools=document.createElement('div');tools.className='vx-profile-tools';tools.innerHTML=`<div class="vx-panel"><h3>Profile customization</h3><label for="vxNameEdit">Display name</label><input id="vxNameEdit" maxlength="24" placeholder="Your display name"><button class="primary-button" id="vxSaveName">SAVE NAME <b>→</b></button><div class="vx-note">Your display name is saved on this browser for the demo.</div></div><div class="vx-panel"><h3>Password / session</h3><label for="vxCurrentPass">Current password (demo session)</label><input type="password" id="vxCurrentPass" placeholder="Current password"><label for="vxNewPass">New password</label><input type="password" id="vxNewPass" minlength="6" placeholder="At least 6 characters"><button class="outline-button" id="vxChangePass">CHANGE PASSWORD (DEMO)</button><button class="small-action" id="vxLogout">Log out</button><div class="vx-note">This mock does not save passwords or provide real account security. Secure login will be added with a backend.</div></div>`;
  profilePage.appendChild(tools);
 }
 function refreshProfile(){const nm=$('vxProfileName');if(nm)nm.textContent=displayName;const edit=$('vxNameEdit');if(edit&&edit.value!==displayName)edit.value=displayName;const mini=document.querySelector('.profile-mini-copy strong');if(mini)mini.textContent=displayName;const avatar=$('vxAvatar');if(avatar)avatar.textContent=displayName.slice(0,2).toUpperCase();const baseAvatar=document.querySelector('.profile-mini .avatar');if(baseAvatar)baseAvatar.textContent=displayName.slice(0,2).toUpperCase();}
 refreshProfile();
 $('vxSaveName')?.addEventListener('click',()=>{let n=$('vxNameEdit').value.trim();if(!n){toast('Please enter a display name.');return}displayName=n;safeStore.set('vxDisplayName',displayName);refreshProfile();toast('Display name updated!');tone('notice')});
 const authBackdrop=$('vxAuth'),authForm=$('vxAuthForm'),authTitle=$('vxAuthTitle'),authSub=$('vxAuthSub'),authSwitch=$('vxAuthSwitch'),authSubmit=$('vxAuthSubmit');let signup=false;
 function openAuth(){signup=false;authTitle.textContent='Welcome back.';authSub.textContent='Sign in to your Vision X profile.';authSwitch.textContent='New here? Create an account';authSubmit.innerHTML='SIGN IN <b>→</b>';$('vxAuthPassword').autocomplete='current-password';authBackdrop.hidden=false}
 $('vxLoginOpen')?.addEventListener('click',openAuth);
 authSwitch?.addEventListener('click',()=>{signup=!signup;authTitle.textContent=signup?'Create your account.':'Welcome back.';authSub.textContent=signup?'Choose your demo username and password.':'Sign in to your Vision X profile.';authSwitch.textContent=signup?'Already have an account? Sign in':'New here? Create an account';authSubmit.innerHTML=signup?'CREATE ACCOUNT <b>→</b>':'SIGN IN <b>→</b>';});
 authForm?.addEventListener('submit',e=>{e.preventDefault();const username=$('vxAuthName').value.trim(),pw=$('vxAuthPassword').value;if(pw.length<6){toast('Password needs at least 6 characters.');return}if(signup){demoAccount={username,password:pw};displayName=username;safeStore.set('vxDisplayName',displayName);toast('Demo account created for this session!')}else if(demoAccount&&(demoAccount.username!==username||demoAccount.password!==pw)){toast('Demo credentials do not match. Try account creation or guest mode.');return}else{if(!demoAccount){demoAccount={username,password:pw};displayName=username;safeStore.set('vxDisplayName',displayName);toast('Demo sign-in accepted for this session.')}else toast('Signed in to demo session.')}isSignedIn=true;authBackdrop.hidden=true;refreshProfile();tone('notice');});
 $('vxGuest')?.addEventListener('click',()=>{authBackdrop.hidden=true;toast('Continuing with local demo profile.')});
 $('vxLogout')?.addEventListener('click',()=>{isSignedIn=false;demoAccount=null;toast('Signed out of the demo session.');openAuth()});
 $('vxChangePass')?.addEventListener('click',()=>{const old=$('vxCurrentPass').value,newp=$('vxNewPass').value;if(!demoAccount){toast('Create or sign in to a demo account first.');openAuth();return}if(old!==demoAccount.password){toast('Current demo password did not match.');return}if(newp.length<6){toast('New password must be at least 6 characters.');return}demoAccount.password=newp;$('vxCurrentPass').value='';$('vxNewPass').value='';toast('Password updated for this session only.');tone('notice')});
 // Friends list and add/remove/request interactions
 const friendPage=$('page-friends');if(friendPage){const old=friendPage.querySelector('.empty-state');if(old)old.remove();const wrap=document.createElement('div');wrap.className='vx-panel';wrap.style.maxWidth='860px';wrap.style.margin='24px auto';wrap.innerHTML=`<h3>Find friends</h3><p class="vx-note">Search demo users and send a local friend request. Requests are only simulated on this device.</p><input class="vx-search-input" id="vxFriendSearch" placeholder="Search username..." aria-label="Search username"><div class="vx-friend-actions"><button class="outline-button" id="vxIncoming">Incoming requests <span id="vxIncomingCount">0</span></button><button class="outline-button" id="vxOutgoing">Sent requests</button><button class="outline-button" id="vxFriendsTab">My friends</button></div><div id="vxFriendResults"></div><div class="vx-section-caption" id="vxFriendListLabel">MY FRIENDS</div><div class="vx-friend-list" id="vxFriendList"></div>`;friendPage.appendChild(wrap);
 let requests=safeStore.get('vxFriendRequests',[]),outgoing=safeStore.get('vxOutgoing',[]),view='friends';const suggestions=['NovaByte','RiftRunner','PixelG','LumaVR','SkyPaws','EchoPlayer','OrbitKid','Mossy'];
 function friendItem(name,status,action,label){return `<div class="vx-friend"><div class="vx-friend-avatar">${name.slice(0,2).toUpperCase()}</div><div class="vx-friend-info"><strong>${name}</strong><small>${status}</small></div><button class="small-action" data-friend-action="${action}" data-friend-name="${name}">${label}</button></div>`}
 function renderFriends(){const q=($('vxFriendSearch').value||'').trim().toLowerCase();$('vxIncomingCount').textContent=requests.length;let list='',results='';if(view==='friends'){list=friends.map(f=>friendItem(f.name,f.online?'<span class="vx-online"></span>Online':'<span class="vx-offline"></span>Offline','remove','Remove')).join('');$('vxFriendListLabel').textContent='MY FRIENDS'}else if(view==='incoming'){list=requests.map(n=>friendItem(n,'Friend request received','accept','Accept')).join('')||'<div class="vx-empty-friends">No incoming friend requests.</div>';$('vxFriendListLabel').textContent='INCOMING REQUESTS'}else{list=outgoing.map(n=>friendItem(n,'Request sent','cancel','Cancel')).join('')||'<div class="vx-empty-friends">No sent requests yet.</div>';$('vxFriendListLabel').textContent='SENT REQUESTS'}
 if(view==='friends'){const found=suggestions.filter(n=>n.toLowerCase().includes(q)&&!friends.some(f=>f.name===n)&&!outgoing.includes(n));results=found.slice(0,5).map(n=>friendItem(n,'Suggested demo user','add','Add friend')).join('')||'<div class="vx-empty-friends">No suggestions match that search.</div>'} $('vxFriendResults').innerHTML=view==='friends'?`<div class="vx-section-caption">PEOPLE YOU MAY KNOW</div>${results}`:'';$('vxFriendList').innerHTML=list;}
 $('vxFriendSearch').addEventListener('input',renderFriends);$('vxIncoming').addEventListener('click',()=>{view='incoming';renderFriends()});$('vxOutgoing').addEventListener('click',()=>{view='outgoing';renderFriends()});$('vxFriendsTab').addEventListener('click',()=>{view='friends';renderFriends()});
 wrap.addEventListener('click',e=>{const b=e.target.closest('[data-friend-action]');if(!b)return;const name=b.dataset.friendName,action=b.dataset.friendAction;if(action==='add'){if(!outgoing.includes(name)){outgoing.push(name);safeStore.set('vxOutgoing',outgoing);toast(`Friend request sent to ${name} (demo).`)} }else if(action==='accept'){requests=requests.filter(x=>x!==name);if(!friends.some(f=>f.name===name))friends.push({name,online:false});safeStore.set('vxFriendRequests',requests);safeStore.set('vxFriends',friends);toast(`${name} added to friends.`)}else if(action==='remove'){friends=friends.filter(f=>f.name!==name);safeStore.set('vxFriends',friends);toast(`${name} removed.`)}else if(action==='cancel'){outgoing=outgoing.filter(x=>x!==name);safeStore.set('vxOutgoing',outgoing);toast('Request canceled.')}tone('notice');renderFriends()});renderFriends();}
 // Sound settings, volume slider
 const soundPanel=document.createElement('div');soundPanel.className='vx-panel';soundPanel.innerHTML=`<h3>Sound controls</h3><div class="vx-sound-row"><span>Interface sounds</span><label class="switch"><input id="vxSoundEnabled" type="checkbox" ${soundOn?'checked':''}><span></span></label></div><div class="vx-sound-row"><span>Volume</span><input id="vxSoundVolume" type="range" min="0" max="1" step=".05" value="${volume}"><strong id="vxVolumeLabel">${Math.round(volume*100)}%</strong></div><button class="outline-button" id="vxSoundTest">TEST SOUND</button><div class="vx-note">Sounds are synthesized in your browser and don't require downloaded audio files.</div>`;
 const settings=$('page-settings');if(settings){const settingspanel=settings.querySelector('.settings-panel');if(settingspanel)settingspanel.after(soundPanel)}
 const soundCheck=$('vxSoundEnabled'),range=$('vxSoundVolume');soundCheck?.addEventListener('change',()=>{soundOn=soundCheck.checked;safeStore.set('vxSoundOn',soundOn);if(soundToggle)soundToggle.checked=soundOn;toast(soundOn?'Sound enabled':'Sound muted');if(soundOn)tone('notice')});range?.addEventListener('input',()=>{volume=Number(range.value);safeStore.set('vxSoundVolume',volume);$('vxVolumeLabel').textContent=Math.round(volume*100)+'%';if(soundOn)tone('click')});$('vxSoundTest')?.addEventListener('click',()=>{soundOn=true;safeStore.set('vxSoundOn',true);if(soundToggle)soundToggle.checked=true;if(soundCheck)soundCheck.checked=true;tone('notice');toast('Sound test played')});
 soundToggle?.addEventListener('change',()=>{soundOn=soundToggle.checked;safeStore.set('vxSoundOn',soundOn);if(soundCheck)soundCheck.checked=soundOn;toast(soundOn?'Interface sounds enabled':'Interface sounds muted');if(soundOn)tone('notice')});
 // A notification sound on request and sound toggle state sync
 const notif=$('notificationsBtn');notif?.addEventListener('click',()=>tone('notice'));
})();
