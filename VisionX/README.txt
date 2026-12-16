VISION X

SETUP (about 10 minutes)
1. Create a free project at supabase.com.
2. SQL Editor > New query > paste supabase/schema.sql > Run.
3. Project Settings > API: copy the Project URL and anon key into config.js.
4. Authentication > Providers > Email: for quick testing turn off "Confirm email" (turn it back on before launch).
5. Open the folder in VS Code and run Live Server on index.html (WebRTC needs http://localhost or https).
6. Click "Vision X Cloud" (bottom right): sign up, add friends, chat, call. Test with two browsers/accounts.
7. Deploy: drag the folder into Cloudflare Pages (static, no build).

WHAT IS REAL: accounts (bcrypt-hashed by Supabase Auth), profiles, avatars, friend requests, saved private chat, presence, WebRTC voice/video.
WHAT IS STILL SIMULATED: the original Controllers / Headset / Games / Store pages (no hardware or store backend exists), and the older local demo friends/messages/call buttons inside the main pages.
CALLS: STUN only by default. Add a TURN server in config.js for users on strict networks.

GAMES: Neon Drift, Forest Worlds and Orbit Run run from games/play.html (three.js is bundled). ENTER VR on the Home page opens the Virtual Home: it uses your phone camera as passthrough (needs https or localhost and camera permission) with all three games floating in front of you. After a win or loss, look at PLAY AGAIN or VIRTUAL HOME. Phone motion sensors also need https or localhost.
