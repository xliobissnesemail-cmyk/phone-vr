// Paste your values from Supabase > Project Settings > API. The anon key is safe to expose (RLS protects data).
window.VX_CONFIG = {
  url: "YOUR_SUPABASE_URL",
  anonKey: "YOUR_SUPABASE_ANON_KEY",
  // For calls across strict networks add a TURN server, e.g. {urls:"turn:HOST:3478",username:"u",credential:"p"}
  iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
};
