

const SUPABASE_URL = "https://hrtbmmahyxrwppynbrvr.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_v3hYBvWWXkmBltBt_JcWlg_Yjn61UY8";
let _nexusSupabaseClient = null;
function getNexusSupabaseClient(){
  if(!_nexusSupabaseClient){
    if(!window.supabase || typeof window.supabase.createClient !== "function"){
      throw new Error("NEXUS AI authentication library did not load. Check your internet connection and reload the app.");
    }
    _nexusSupabaseClient = window.supabase.createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY);
  }
  return _nexusSupabaseClient;
}
// Lazy proxy: the login UI and Show Password handlers can initialize even
// when the Supabase CDN is temporarily unavailable.
const supabaseClient = { get auth(){ return getNexusSupabaseClient().auth; }, from(...args){ return getNexusSupabaseClient().from(...args); } };
let authMode = "choice";
const authChoice = document.getElementById("authChoice");
const authFieldIds = ["authNameField","authEmail","authPassword","passwordToggle","passwordHint","authSubmit","authToggle","forgotPasswordBtn"];
function setAuthChoice(mode){
  authMode=mode;
  authChoice.style.display="none";
  document.getElementById("backToAuthChoice").style.display="block";
  authFieldIds.forEach(id=>{const el=document.getElementById(id);if(el)el.style.display=(id==="authNameField"?(mode==="signup"?"block":"none"):(id==="passwordHint"?"block":""));});
  document.querySelector('label[for="authEmail"]').style.display="";
  document.querySelector('label[for="authPassword"]').style.display="";
  document.getElementById("authSubmit").textContent=mode==="signup"?"Create Account":"Sign In";
  document.getElementById("authToggle").style.display="none";
  document.getElementById("authSubtitle").textContent=mode==="signup"?"Create your free account to get started.":"Welcome back! Sign in to continue.";
  document.getElementById("authName").required=mode==="signup";
  document.getElementById("authPassword").autocomplete=mode==="signup"?"new-password":"current-password";
  document.getElementById("forgotPasswordBtn").style.display=mode==="login"?"block":"none";
  document.getElementById("passwordHint").style.display=mode==="signup"?"block":"none";
  document.getElementById("authError").textContent="";
}
document.getElementById("chooseSignup").addEventListener("click",()=>setAuthChoice("signup"));
document.getElementById("chooseLogin").addEventListener("click",()=>setAuthChoice("login"));
document.getElementById("backToAuthChoice").addEventListener("click",()=>{
  authMode="choice";authChoice.style.display="grid";
  document.getElementById("backToAuthChoice").style.display="none";
  authFieldIds.forEach(id=>{const el=document.getElementById(id);if(el)el.style.display="none";});
  document.querySelector('label[for="authEmail"]').style.display="none";
  document.querySelector('label[for="authPassword"]').style.display="none";
  document.getElementById("authSubtitle").textContent="Choose an option to continue.";
  document.getElementById("authName").required=false;
});
// authMode is initialized to "choice" above; keep the first screen uncluttered.
const authForm = document.getElementById("authForm");
authForm.noValidate = true; // Recovery screens hide fields; validate explicitly in the submit handler.
const authError = document.getElementById("authError");
authFieldIds.forEach(id=>{const el=document.getElementById(id);if(el)el.style.display="none";});
document.querySelector('label[for="authEmail"]').style.display="none";
document.querySelector('label[for="authPassword"]').style.display="none";
const passwordInput = document.getElementById("authPassword");
const passwordToggle = document.getElementById("passwordToggle");
passwordToggle.addEventListener("click",()=>{
  const show = passwordInput.type === "password";
  passwordInput.type = show ? "text" : "password";
  passwordToggle.textContent = show ? "Hide" : "👁 Show";
  passwordToggle.setAttribute("aria-label",show ? "Hide password" : "Show password");
  passwordToggle.setAttribute("aria-pressed",String(show));
});
let pendingVerificationEmail = "";
function showPasswordRecovery(){
  authMode="recovery";
  document.getElementById("authScreen").style.display="grid";
  document.getElementById("nexusApp").style.visibility="hidden";
  document.getElementById("authNameField").style.display="none";
  document.getElementById("forgotPanel").style.display="none";
  document.getElementById("authPassword").style.display="";
  document.getElementById("authPassword").required=true;
  document.getElementById("authEmail").required=false;
  document.querySelector('label[for="authPassword"]').style.display="";
  document.getElementById("passwordToggle").style.display="";
  document.getElementById("authEmail").style.display="none";
  document.getElementById("authEmail").required=false;
  document.getElementById("authPassword").required=true;
  document.querySelector('label[for="authEmail"]').style.display="none";
  document.getElementById("authPassword").value="";
  document.getElementById("authPassword").autocomplete="new-password";
  document.getElementById("authPassword").placeholder="Enter your new password";
  document.getElementById("authPassword").focus();
  document.getElementById("authToggle").style.display="none";
  document.getElementById("forgotPasswordBtn").style.display="none";
  document.getElementById("passwordHint").style.display="block";
  document.getElementById("authSubmit").style.display="";
  document.getElementById("authSubmit").textContent="Update password";
  document.getElementById("authSubtitle").textContent="Choose a new password for your NEXUS AI account.";
  authError.style.color="#aeb8d6";
  authError.textContent="";
}
function showForgotPanel(){
  authMode="forgot";
  document.getElementById("authSubtitle").textContent="Recover your NEXUS AI account securely.";
  document.getElementById("authEmail").style.display="";
  document.getElementById("authEmail").required=true;
  document.getElementById("authPassword").required=true;
  document.querySelector('label[for="authEmail"]').style.display="";
  document.getElementById("authPassword").style.display="none";
  document.getElementById("authPassword").required=false;
  document.getElementById("authEmail").required=true;
  document.querySelector('label[for="authPassword"]').style.display="none";
  document.getElementById("passwordToggle").style.display="none";
  document.getElementById("passwordHint").style.display="none";
  document.getElementById("authNameField").style.display="none";
  document.getElementById("authSubmit").style.display="none";
  document.getElementById("authToggle").style.display="none";
  document.getElementById("forgotPasswordBtn").style.display="none";
  document.getElementById("otpPanel").style.display="none";
  document.getElementById("forgotPanel").style.display="block";
  document.getElementById("forgotOtpEntry").style.display="none";
  document.getElementById("forgotOtpChoice").style.display="";
  document.getElementById("forgotLinkChoice").style.display="";
  document.getElementById("forgotHelp").textContent="Enter your email above, then choose OTP or reset link.";
  authError.textContent="";
}
function restoreLoginView(){
  authMode="login";
  document.getElementById("authSubtitle").textContent="New to NEXUS AI? Choose Create account. Already registered? Choose Sign in.";
  document.getElementById("authEmail").style.display="";
  document.querySelector('label[for="authEmail"]').style.display="";
  document.getElementById("authPassword").style.display="";
  document.querySelector('label[for="authPassword"]').style.display="";
  document.getElementById("passwordToggle").style.display="";
  document.getElementById("passwordHint").style.display="none";
  document.getElementById("authSubmit").style.display="";
  document.getElementById("authSubmit").textContent="Sign in";
  document.getElementById("authToggle").style.display="";
  document.getElementById("authToggle").textContent="Create account";
  document.getElementById("forgotPasswordBtn").style.display="block";
  document.getElementById("forgotPanel").style.display="none";
}
document.getElementById("forgotPasswordBtn").addEventListener("click",showForgotPanel);
let recoveryCooldownTimer=null;
function startRecoveryCooldown(seconds){
  const end=Date.now()+Math.max(1,seconds)*1000;
  const buttons=["forgotOtpChoice","forgotLinkChoice","resendRecoveryOtpBtn"];
  const labels={forgotOtpChoice:"🔢 Email OTP code",forgotLinkChoice:"🔗 Password reset link",resendRecoveryOtpBtn:"Resend OTP"};
  if(recoveryCooldownTimer) clearInterval(recoveryCooldownTimer);
  const tick=()=>{
    const left=Math.max(0,Math.ceil((end-Date.now())/1000));
    buttons.forEach(id=>{
      const button=document.getElementById(id);
      if(!button) return;
      button.disabled=left>0;
      button.textContent=left>0?labels[id]+" · "+left+"s":labels[id];
    });
    if(left>0){
      authError.style.color="#ffb36b";
      authError.textContent="Please wait "+left+" seconds before requesting another recovery email.";
    }else{
      clearInterval(recoveryCooldownTimer);
      recoveryCooldownTimer=null;
      authError.style.color="#929bb7";
      authError.textContent="You can request another recovery email now.";
    }
  };
  tick();
  recoveryCooldownTimer=setInterval(tick,250);
}
function getRecoveryCooldownSeconds(error){
  const message=String(error?.message||error||"");
  const match=message.match(/(?:after|in|wait)\s*(\d+)\s*seconds?/i)||message.match(/(\d+)\s*seconds?/i);
  return match?Number(match[1]):0;
}
async function sendRecoveryEmail(method){
  const email=document.getElementById("authEmail").value.trim();
  if(!email){authError.style.color="#ff9b9b";authError.textContent="Enter your email address first.";return;}
  const buttons=["forgotOtpChoice","forgotLinkChoice"].map(id=>document.getElementById(id));
  buttons.forEach(b=>b.disabled=true);
  try{
    const {error}=await supabaseClient.auth.resetPasswordForEmail(email,{redirectTo:window.location.origin+window.location.pathname});
    if(error) throw error;
    if(method==="otp"){
      document.getElementById("forgotOtpChoice").style.display="none";
      document.getElementById("forgotLinkChoice").style.display="none";
      document.getElementById("forgotOtpEntry").style.display="block";
      document.getElementById("forgotHelp").textContent="A recovery email was requested. Enter the OTP from that email below.";
      authError.style.color="#48e0b0";
      authError.textContent="If the account exists, the recovery email has been sent. Check your inbox.";
    }else{
      document.getElementById("forgotHelp").textContent="Open the password reset link in the email. It will return here so you can create a new password.";
      authError.style.color="#48e0b0";
      authError.textContent="If the account exists, a recovery email has been sent. Check your inbox.";
    }
  }catch(error){
    const wait=getRecoveryCooldownSeconds(error);
    if(wait>0) startRecoveryCooldown(wait);
    else{
      authError.style.color="#ff9b9b";
      authError.textContent="Recovery email nahi bhej paaye. Email check karke dobara try karein.";
    }
  }finally{
    if(!recoveryCooldownTimer) buttons.forEach(b=>b.disabled=false);
  }
}
document.getElementById("forgotOtpChoice").addEventListener("click",()=>sendRecoveryEmail("otp"));
document.getElementById("forgotLinkChoice").addEventListener("click",()=>sendRecoveryEmail("link"));
document.getElementById("backToLoginBtn").addEventListener("click",restoreLoginView);
document.getElementById("resendRecoveryOtpBtn").addEventListener("click",async()=>{
  const email=document.getElementById("authEmail").value.trim();
  const button=document.getElementById("resendRecoveryOtpBtn");
  if(!email){authError.style.color="#ff9b9b";authError.textContent="Enter your email address first.";return;}
  button.disabled=true;
  try{
    const {error}=await supabaseClient.auth.resetPasswordForEmail(email,{redirectTo:window.location.origin+window.location.pathname});
    if(error) throw error;
    authError.style.color="#48e0b0";
    authError.textContent="If the account exists, a new recovery email has been requested. Check your inbox and spam folder.";
  }catch(error){
    const wait=getRecoveryCooldownSeconds(error);
    if(wait>0) startRecoveryCooldown(wait);
    else{
      authError.style.color="#ff9b9b";
      authError.textContent="Email dobara nahi bhej paaye. Thodi der baad try karein.";
    }
  }finally{
    if(!recoveryCooldownTimer) button.disabled=false;
  }
});
document.getElementById("verifyRecoveryOtpBtn").addEventListener("click",async()=>{
  const email=document.getElementById("authEmail").value.trim();
  const token=document.getElementById("recoveryOtp").value.trim();
  if(!email||!token){authError.style.color="#ff9b9b";authError.textContent="Enter your email and OTP.";return;}
  const button=document.getElementById("verifyRecoveryOtpBtn");button.disabled=true;
  try{
    const {error}=await supabaseClient.auth.verifyOtp({email,token,type:"recovery"});
    if(error) throw error;
    document.getElementById("forgotPanel").style.display="none";
    document.getElementById("authPassword").style.display="";
    document.querySelector('label[for="authPassword"]').style.display="";
    document.getElementById("passwordToggle").style.display="";
    showPasswordRecovery();
  }catch(error){
    authError.style.color="#ff9b9b";
    authError.textContent="Code verify nahi hua. Code check karke dobara try karein.";
  }finally{button.disabled=false;}
});
document.getElementById("authToggle").addEventListener("click",()=>{
  authMode = authMode === "login" ? "signup" : "login";
  document.getElementById("authSubmit").textContent = authMode === "login" ? "Sign in" : "Create account";
  document.getElementById("authToggle").textContent = authMode === "login" ? "Create account" : "Back to sign in";
  document.getElementById("authSubtitle").textContent = authMode === "login" ? "Already have an account? Sign in. New here? Choose Create account." : "Create your NEXUS AI account. Enter your name, email and a password with at least 8 characters.";
  document.getElementById("authPassword").autocomplete = authMode === "login" ? "current-password" : "new-password";
  const nameField = document.getElementById("authNameField");
  const nameInput = document.getElementById("authName");
  nameField.style.display = authMode === "signup" ? "block" : "none";
  nameInput.required = authMode === "signup";
  document.getElementById("passwordHint").style.display = authMode === "signup" ? "block" : "none";
  document.getElementById("otpPanel").style.display="none";
  document.getElementById("forgotPanel").style.display="none";
  document.getElementById("authPassword").style.display="";
  document.querySelector('label[for="authPassword"]').style.display="";
  document.getElementById("passwordToggle").style.display="";
  document.getElementById("authSubmit").style.display="";
  authError.textContent = "";
});
function validateNexusPassword(password){
  if(password.length<8) return "Password must be at least 8 characters.";
  return "";
}
authForm.addEventListener("submit",async e=>{
  e.preventDefault(); authError.textContent="";
  const email=document.getElementById("authEmail").value.trim();
  const password=document.getElementById("authPassword").value;
  const button=document.getElementById("authSubmit"); button.disabled=true;
  try {
    if(authMode==="recovery"){
      const passwordProblem=validateNexusPassword(password);
      if(passwordProblem) throw new Error(passwordProblem);
      const {error}=await supabaseClient.auth.updateUser({password});
      if(error) throw error;
      authMode="login";
      document.getElementById("authPassword").value="";
      document.getElementById("authPassword").autocomplete="current-password";
      document.getElementById("authEmail").style.display="";
      document.querySelector('label[for="authEmail"]').style.display="";
      document.getElementById("authNameField").style.display="none";
      document.getElementById("authToggle").style.display="";
      document.getElementById("forgotPasswordBtn").style.display="block";
      document.getElementById("passwordHint").style.display="none";
      button.textContent="Sign in";
      document.getElementById("authSubtitle").textContent="Password updated. Sign in with your new password.";
      authError.style.color="#48e0b0";
      authError.textContent="Your password has been updated successfully. You can now sign in.";
    } else if(authMode==="signup"){
      const passwordProblem=validateNexusPassword(password);
      if(passwordProblem) throw new Error(passwordProblem);
      const fullName=document.getElementById("authName").value.trim();
      if(!fullName) throw new Error("Please enter your name.");
      const {data,error}=await supabaseClient.auth.signUp({
        email,
        password,
        options:{data:{full_name:fullName,name:fullName}}
      });
      if(error) throw error;
      if(data.session){
        authError.style.color="#48e0b0";
        authError.textContent="Account created successfully.";
      } else {
        pendingVerificationEmail=email;
        document.getElementById("otpPanel").style.display="block";
        document.getElementById("authSubmit").style.display="none";
        requestAnimationFrame(()=>{document.getElementById("otpPanel").scrollIntoView({behavior:"smooth",block:"nearest"});document.getElementById("authOtp").focus({preventScroll:true});});
        authError.style.color="#48e0b0";
        authError.textContent="Verification code sent. Check your inbox and enter the code below.";
      }
    } else {
      const {error}=await supabaseClient.auth.signInWithPassword({email,password});
      if(error) throw error;
    }
  } catch(err){console.error("Sign-in error:",err);authError.style.color="#ff9b9b";authError.textContent="Sign in nahi ho paaya. Details check karke dobara try karein.";}
  finally{button.disabled=false;}
});
document.getElementById("verifyOtpBtn").addEventListener("click",async()=>{
  const token=document.getElementById("authOtp").value.trim();
  const verify=document.getElementById("verifyOtpBtn");
  authError.textContent="";
  if(!pendingVerificationEmail || !token){authError.style.color="#ff9b9b";authError.textContent="Enter the verification code first.";return;}
  verify.disabled=true;
  try{
    const {error}=await supabaseClient.auth.verifyOtp({email:pendingVerificationEmail,token,type:"signup"});
    if(error) throw error;
    authError.style.color="#48e0b0";
    authError.textContent="Email verified! Your account is ready. Sign in with your password.";
    document.getElementById("otpPanel").style.display="none";
    document.getElementById("authSubmit").style.display="";
    authMode="login";
    document.getElementById("authSubmit").textContent="Sign in";
    document.getElementById("authToggle").textContent="Create account";
    document.getElementById("authSubtitle").textContent="Your email is verified. Sign in to continue.";
    pendingVerificationEmail="";
  }catch(err){console.error("Code verification error:",err);authError.style.color="#ff9b9b";authError.textContent="Code verify nahi hua. Dobara try karein.";}
  finally{verify.disabled=false;}
});
document.getElementById("resendOtpBtn").addEventListener("click",async()=>{
  const resend=document.getElementById("resendOtpBtn");
  resend.disabled=true;
  try{
    const {error}=await supabaseClient.auth.resend({type:"signup",email:pendingVerificationEmail});
    if(error) throw error;
    authError.style.color="#48e0b0";
    authError.textContent="A new verification code has been sent.";
  }catch(err){console.error("Resend code error:",err);authError.style.color="#ff9b9b";authError.textContent="Code resend nahi hua. Thodi der baad try karein.";}
  finally{resend.disabled=false;}
});
document.getElementById("logoutBtn").addEventListener("click",async()=>{
  await supabaseClient.auth.signOut();
});
let activeUserId = null;
let chatLoadToken = 0;

function updateUserBadge(user){
  const metadata = user?.user_metadata || {};
  const name = String(metadata.full_name || metadata.name || user?.email?.split("@")[0] || "User").trim();
  document.getElementById("userDisplayName").textContent = name;
  document.getElementById("userAvatar").textContent = (name[0] || "U").toUpperCase();
  const emailElement = document.getElementById("sidebarUserEmail");
  if(emailElement) emailElement.textContent = user?.email || "Email unavailable";
}
async function applyAuthSession(session){
  const signedIn=!!session?.user;
  if(signedIn) updateUserBadge(session.user);
  if(signedIn) loadAiModelCatalog().catch(error=>console.warn("Model catalog init:",error));
  else aiModelCatalogLoadedFor = null;
  document.getElementById("authScreen").style.display=signedIn?"none":"grid";
  document.getElementById("nexusApp").style.visibility=signedIn?"visible":"hidden";
  if(signedIn && activeUserId !== session.user.id){
    activeUserId = session.user.id;
    await loadChats();
  } else if(!signedIn && activeUserId){
    activeUserId = null;
    chats = [];
    currentChatId = null;
    renderChatList();
    renderMessages();
  }
}

function removeSavedPhotoAttachments(messages){
  let changed=false;
  const cleaned=(Array.isArray(messages)?messages:[]).map(msg=>{
    if(msg && msg.attachment){
      changed=true;
      const {attachment,...safeMessage}=msg;
      return safeMessage;
    }
    return msg;
  });
  return {messages:cleaned,changed};
}

function mapDatabaseChat(row){
  const cleaned=removeSavedPhotoAttachments(row.messages);
  return {
    id: row.id,
    title: row.title || "New Chat",
    messages: cleaned.messages,
    updatedAt: row.updated_at ? new Date(row.updated_at).getTime() : Date.now()
  };
}

async function migrateLocalChats(userId){
  const marker = "nexus_ai_chats_migrated_" + userId;
  if(localStorage.getItem(marker)) return;
  let oldChats = [];
  try { oldChats = JSON.parse(localStorage.getItem("nexus_ai_chats") || "[]"); } catch(e) {}
  if(Array.isArray(oldChats) && oldChats.length){
    const rows = oldChats.map(chat => ({
      user_id: userId,
      title: String(chat.title || "New Chat").slice(0,120),
      messages: removeSavedPhotoAttachments(chat.messages).messages,
      updated_at: new Date(Number(chat.updatedAt) || Date.now()).toISOString()
    }));
    const {error} = await supabaseClient.from("chats").insert(rows);
    if(error) throw error;
  }
  localStorage.setItem(marker,"1");
}

async function loadChats(){
  const token = ++chatLoadToken;
  const {data:{user},error:userError} = await supabaseClient.auth.getUser();
  if(userError || !user) return;
  try {
    await migrateLocalChats(user.id);
    const {data,error} = await supabaseClient.from("chats")
      .select("id,user_id,title,messages,created_at,updated_at")
      .eq("user_id",user.id).order("updated_at",{ascending:false});
    if(error) throw error;
    if(token !== chatLoadToken || activeUserId !== user.id) return;
    chats = (data || []).map(mapDatabaseChat);
    // Remove photo data saved by older versions so chat history keeps text only.
    const cleanupJobs=(data || []).filter(row=>removeSavedPhotoAttachments(row.messages).changed)
      .map(row=>{
        const cleaned=removeSavedPhotoAttachments(row.messages).messages;
        return supabaseClient.from("chats").update({messages:cleaned})
          .eq("id",row.id).eq("user_id",user.id);
      });
    if(cleanupJobs.length){
      const cleanupResults=await Promise.all(cleanupJobs);
      cleanupResults.forEach(result=>{if(result.error)console.error("Old photo cleanup error:",result.error);});
    }
    if(chats.length){
      currentChatId = chats[0].id;
      renderChatList();
      renderMessages();
    } else {
      await createChat();
    }
  } catch(error) {
    console.error("Supabase chat loading error:",error);
    alert("Chat history abhi load nahi ho paayi. Please dobara try karein.");
  }
}

async function createChat(){
  const {data:{user}} = await supabaseClient.auth.getUser();
  if(!user) return null;
  const {data,error} = await supabaseClient.from("chats")
    .insert({user_id:user.id,title:"New Chat",messages:[]})
    .select("id,user_id,title,messages,created_at,updated_at").single();
  if(error){
    console.error("Create chat error:",error);
    alert("Naya chat abhi save nahi ho paaya. Dobara try karein.");
    return null;
  }
  const chat = mapDatabaseChat(data);
  chats.unshift(chat);
  currentChatId = chat.id;
  renderChatList();
  renderMessages();
  return chat;
}

async function saveChat(chat){
  if(!chat || !activeUserId) return;
  const {error} = await supabaseClient.from("chats").update({
    title: chat.title || "New Chat",
    messages: chat.messages || [],
    updated_at: new Date().toISOString()
  }).eq("id",chat.id).eq("user_id",activeUserId);
  if(error) throw error;
  chat.updatedAt = Date.now();
}
supabaseClient.auth.onAuthStateChange((event,session)=>{
  if(event==="PASSWORD_RECOVERY"){showPasswordRecovery();return;}
  // Supabase emits auth events while its auth lock is held. Defer follow-up
  // auth/database requests so getUser() in loadChats() cannot contend with it.
  setTimeout(()=>{
    applyAuthSession(session).catch(error=>console.error("Auth session handling error:",error));
  },0);
});
supabaseClient.auth.getSession().then(({data})=>applyAuthSession(data.session));

const API_URL = "https://nexus-ai.pagalkudi14447-6d9.workers.dev"; // Cloudflare Worker endpoint

// Auto uses OpenRouter's free-model router when configured; Worker validates free pricing server-side and falls back to Cloudflare. Keys remain in Worker secrets.
let selectedAiModel = "auto";
let aiModelCatalogLoadedFor = null;
async function loadAiModelCatalog(){
  const selector = document.getElementById("aiModelSelect");
  if(!selector) return;
  const {data:{session}} = await supabaseClient.auth.getSession();
  if(!session?.access_token) return;
  if(aiModelCatalogLoadedFor === session.user?.id) return;
  selector.disabled = true;
  try{
    const response = await fetch(API_URL+"/ai-models", {
      method:"GET",
      headers:{"Authorization":"Bearer "+session.access_token},
      cache:"no-store"
    });
    if(!response.ok) throw new Error("Model catalog unavailable");
    const data = await response.json();
    const models = Array.isArray(data.models) ? data.models.filter(model =>
      model && model.free === true && typeof model.id === "string" && model.id.endsWith(":free")
    ) : [];
    selector.replaceChildren();
    const auto = document.createElement("option");
    auto.value = "auto";
    auto.textContent = "✨ Auto · Smartest free";
    selector.appendChild(auto);
    const cloudflare = document.createElement("option");
    cloudflare.value = "cloudflare";
    cloudflare.textContent = "⚡ Cloudflare AI · Backup";
    selector.appendChild(cloudflare);
    for(const model of models){
      const option = document.createElement("option");
      option.value = model.id;
      option.textContent = String(model.name || model.id).slice(0,70)+" · Free";
      selector.appendChild(option);
    }
    const allowed = Array.from(selector.options).some(option=>option.value===selectedAiModel);
    if(!allowed) selectedAiModel = "auto";
    selector.value = selectedAiModel;
    const openrouter = Array.isArray(data.providers) ? data.providers.find(provider=>provider.id==="openrouter") : null;
    selector.title = models.length
      ? models.length+" advertised free OpenRouter models. Availability and provider limits can change."
      : (openrouter?.status==="needs_secret"
        ? "OpenRouter key is not configured. Auto uses Cloudflare Workers AI."
        : "No free OpenRouter models currently advertised. Auto uses Cloudflare Workers AI.");
    aiModelCatalogLoadedFor = session.user?.id || "signed-in";
  }catch(error){
    aiModelCatalogLoadedFor = null;
    console.warn("NEXUS model catalog unavailable:",error);
    selector.replaceChildren();
    for(const item of [
      {value:"auto",label:"✨ Auto · Smartest free"},
      {value:"cloudflare",label:"⚡ Cloudflare AI · Backup"}
    ]){
      const option=document.createElement("option");option.value=item.value;option.textContent=item.label;selector.appendChild(option);
    }
    selectedAiModel = "auto";
    selector.value = "auto";
    selector.title = "Model catalog unavailable. Auto uses Cloudflare Workers AI.";
  }finally{
    selector.disabled = false;
  }
}
document.getElementById("aiModelSelect")?.addEventListener("change",event=>{
  selectedAiModel = event.target.value || "auto";
});

const messagesEl = document.getElementById("messages");
const input = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");

let chats = [];
let currentChatId = null;
let isSending = false;
let malwareLabMode = false;
function toggleMalwareLabMode(){
  malwareLabMode = !malwareLabMode;
  const button = document.getElementById("malwareLabToggle");
  const title = document.querySelector(".top-title");
  if(button){button.textContent = malwareLabMode ? "🧪 Malware Research Lab: ON" : "🧪 Malware Research Lab: OFF";button.classList.toggle("lab-active",malwareLabMode);button.setAttribute("aria-pressed",String(malwareLabMode));}
  if(title) title.textContent = malwareLabMode ? "NEXUS AI · MALWARE LAB" : "NEXUS AI";
  input.placeholder = malwareLabMode ? "Malware Research Lab: safe analysis, detection, simulations…" : "Message NEXUS AI... (e.g. make a video of a flying car)";
}

function makeId() {
  return Date.now().toString() + Math.random().toString(36).slice(2,7);
}

// Chat records are stored in Supabase; Row Level Security scopes them to the signed-in user.

function getCurrentChat() {
  return chats.find(c => c.id === currentChatId);}

async function newChat() {
  pendingArtifactRequest = null;
  await createChat();
  input.value = "";
  input.focus();
  closeSidebarOnMobile();
}

function openChat(id) {
  pendingArtifactRequest = null;
  currentChatId = id;
  renderChatList();
  renderMessages();
  closeSidebarOnMobile();
}

async function deleteChat(id,event) {
  event.stopPropagation();
  const {error} = await supabaseClient.from("chats").delete().eq("id",id).eq("user_id",activeUserId);
  if(error){
    console.error("Delete chat error:",error);
    alert("Chat delete nahi ho paayi. Dobara try karein.");
    return;
  }
  chats = chats.filter(c => c.id !== id);
  if(currentChatId === id){
    if(chats.length) currentChatId = chats[0].id;
    else { await createChat(); return; }
  }
  renderChatList();
  renderMessages();
}

function renderChatList() {
  const list = document.getElementById("chatList");
  const query = (document.getElementById("chatSearch")?.value || "").trim().toLowerCase();
  list.innerHTML = "";

  const filtered = [...chats]
    .sort((a,b) => (b.updatedAt || 0) - (a.updatedAt || 0))
    .filter(chat => (chat.title || "New Chat").toLowerCase().includes(query));

  if (!filtered.length) {
    const empty = document.createElement("div");
    empty.style.cssText = "padding:12px 10px;color:#7883a1;font-size:11px";
    empty.textContent = query ? "No matching conversations" : "Your chats will appear here";
    list.appendChild(empty);
    return;
  }

  filtered.forEach(chat => {
    const item = document.createElement("div");
    item.className = "chat-item" +
      (chat.id === currentChatId ? " active" : "");

    const title = document.createElement("span");
    title.className = "chat-title";
    title.textContent = "▤ " + (chat.title || "New Chat");

    const del = document.createElement("button");
    del.className = "delete-chat";
    del.textContent = "×";
    del.title = "Delete chat";
    del.onclick = (e) => deleteChat(chat.id,e);

    item.append(title,del);
    item.onclick = () => openChat(chat.id);
    list.appendChild(item);
  });
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, ch => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  })[ch]);
}

function renderMarkdown(value) {
  const escape = value => String(value).replace(/[&<>"']/g, ch => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  })[ch]);
  const codeBlocks = [];
  let source = String(value || "").replace(/\x60{3}([\w-]*)\n([\s\S]*?)\x60{3}/g, (_,lang,code) => {
    const token = "NEXUSCODE" + codeBlocks.length + "TOKEN";
    codeBlocks.push('<pre class="code-block"><div class="code-head"><span>' +
      escape(lang || "CODE") + '</span><button class="copy-code" type="button" data-code="' +
      encodeURIComponent(code) + '">Copy code</button></div><code>' + escape(code) + '</code></pre>');
    return "\n" + token + "\n";
  });
  // If a response ends with an unmatched Markdown bold marker (for example,
  // when the model stops mid-sentence), remove that marker instead of showing **.
  const boldMarkers = source.match(/\*\*/g) || [];
  if (boldMarkers.length % 2 === 1) {
    const lastBold = source.lastIndexOf("**");
    source = source.slice(0, lastBold) + source.slice(lastBold + 2);
  }
  const inline = text => escape(text)
    .replace(/\x60([^\x60]+)\x60/g, '<code class="inline-code">$1</code>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/__(.+?)__/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>')
    .replace(/~~(.+?)~~/g, '<del>$1</del>');
  const out = [];
  let listType = null;
  const closeList = () => {
    if (listType) { out.push(listType === "ol" ? "</ol>" : "</ul>"); listType = null; }
  };
  for (const rawLine of source.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) { closeList(); continue; }
    const codeMatch = line.match(/^NEXUSCODE(\d+)TOKEN$/);
    if (codeMatch) { closeList(); out.push(codeBlocks[Number(codeMatch[1])] || ""); continue; }
    if (/^([-*_])\1\1+$/.test(line)) { closeList(); out.push('<hr class="markdown-divider">'); continue; }
    const heading = line.match(/^(#{1,6})\s+(.+)$/);
    if (heading) {
      closeList();
      const level = heading[1].length;
      out.push("<h" + level + ">" + inline(heading[2]) + "</h" + level + ">");
      continue;
    }
    const quote = line.match(/^>\s?(.+)$/);
    if (quote) { closeList(); out.push("<blockquote>" + inline(quote[1]) + "</blockquote>"); continue; }
    const ordered = line.match(/^\d+[.)]\s+(.+)$/), unordered = line.match(/^[-*+]\s+(.+)$/);
    if (ordered || unordered) {
      const wanted = ordered ? "ol" : "ul";
      if (listType !== wanted) { closeList(); listType = wanted; out.push("<" + wanted + ">"); }
      out.push("<li>" + inline((ordered || unordered)[1]) + "</li>");
      continue;
    }
    closeList();
    out.push("<p>" + inline(line) + "</p>");
  }
  closeList();
  return out.join("").replace(/NEXUSCODE(\d+)TOKEN/g, (_,i) => codeBlocks[Number(i)] || "");
}

function renderMessages() {
  const chat = getCurrentChat();
  if (!chat) return;

  messagesEl.innerHTML = "";

  if (!chat.messages.length) {
    const welcome = document.createElement("div");
    welcome.className = "welcome nexus-home";
    welcome.innerHTML = `
      <div class="nexus-home-brand"><span>NEXUS AI</span><i></i><i></i><small>YOUR AI CO-PILOT</small></div>
      <div class="nexus-orb-stage classic-orb-stage" aria-label="Glowing purple and blue NEXUS neural energy orb">
        <div class="orb-halo halo-one"></div><div class="orb-halo halo-two"></div>
        <div class="classic-orbit orbit-a"></div><div class="classic-orbit orbit-b"></div><div class="classic-orbit orbit-c"></div>
        <div class="classic-orb"><span class="classic-orb-core">✧</span><i></i><b></b></div>
        <div class="classic-orb-spark spark-a"></div><div class="classic-orb-spark spark-b"></div>
      </div>
      <div class="nexus-home-copy classic-home-copy">
        <h1>How can I help?</h1>
        <p>Your AI Co-Pilot. Engineered for Edge.</p>
      </div>
      <div class="nexus-bento classic-bento nexus-reference-cards">
        <button class="nexus-card code-card" type="button" data-prompt="Help me write, understand and debug code step by step.">
          <span class="card-icon">⌘</span><strong>Write Code</strong><small>Build and debug</small>
        </button>
        <button class="nexus-card exam-card" type="button" data-prompt="Search the web for reliable information about: ">
          <span class="card-icon">⌕</span><strong>Web Search</strong><small>Find information</small>
        </button>
        <button class="nexus-card flash-card" type="button" data-prompt="Help me create an image. Ask me what I want the image to show.">
          <span class="card-icon">✧</span><strong>Create Image</strong><small>AI image tools</small>
        </button>
        <button class="nexus-card pdf-card" type="button" data-prompt="Help me read or create a document.">
          <span class="card-icon">▤</span><strong>Documents</strong><small>Read and create files</small>
        </button>
      </div>`
    welcome.querySelectorAll("[data-prompt]").forEach(card => card.addEventListener("click", () => {
      input.value = card.dataset.prompt;
      input.dispatchEvent(new Event("input"));
      input.focus();
    }));
    messagesEl.appendChild(welcome);
    return;
  }

  chat.messages.forEach(msg => addMessageToDOM(msg));
  scrollToBottom();
}

function addMessageToDOM(msg) {
  const wrapper = document.createElement("div");
  wrapper.className = "message " + msg.role;

  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = msg.role === "user" ? "U" : "N";

  const content = document.createElement("div");
  content.className = "message-content";

  const name = document.createElement("div");
  name.className = "message-name";
  name.textContent = msg.role === "user" ? "You" : "NEXUS AI";

  const text = document.createElement("div");
  text.className = "message-text";
  text.innerHTML = msg.role === "assistant"
    ? renderMarkdown(msg.content || "")
    : escapeHTML(msg.content || "").replace(/\\n/g,"<br>");

  if (msg.role === "assistant" && msg.videoUrl) {
    const video = document.createElement("video");
    video.controls = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.src = msg.videoUrl;
    video.style.cssText = "display:block;width:min(100%,560px);max-height:420px;border-radius:14px;background:#050713;margin-top:12px";
    const download = document.createElement("a");
    download.href = msg.videoUrl;
    download.target = "_blank";
    download.rel = "noopener";
    download.download = "nexus-ai-video.mp4";
    download.textContent = "⬇ Download video";
    download.style.cssText = "display:inline-block;margin-top:10px;padding:8px 12px;border:1px solid var(--line);border-radius:9px;color:#dce2ff;background:#202943;font-size:11px;text-decoration:none";
    content.append(name,text,video,download);
  } else if (msg.role === "user" && msg.attachment?.dataUrl) {
    const preview = document.createElement("img");
    preview.className = "message-attachment";
    preview.src = msg.attachment.dataUrl;
    preview.alt = msg.attachment.name || "Attached image";
    content.append(name,preview,text);
  } else {
    content.append(name,text);
  }

  if (msg.role === "assistant" && msg.provider) {
    const providerBadge = document.createElement("div");
    providerBadge.textContent = msg.provider === "openrouter" ? "Provider: OpenRouter gateway" :
      msg.provider === "cloudflare-workers-ai" ? "Provider: Cloudflare Workers AI" : "Provider: unavailable / unreported";
    providerBadge.style.cssText = "margin-top:7px;color:#9da9d1;font-size:10px;letter-spacing:.2px";
    content.appendChild(providerBadge);
  }

  if (msg.role === "assistant") {
    text.querySelectorAll(".copy-code").forEach(button => {
      button.addEventListener("click", () => {
        const code = decodeURIComponent(button.dataset.code || "");
        copyText(code);
        button.textContent = "Copied";
      });
    });
    const tools = document.createElement("div");
    tools.className = "message-tools";

    const copy = document.createElement("button");
    copy.className = "copy-btn";
    copy.textContent = "Copy response";
    copy.onclick = () => copyText(msg.content || "");

    tools.appendChild(copy);
    if (["pdf","ppt","xlsx","docx"].includes(msg.artifactType)) {
      const download = document.createElement("button");
      download.className = "copy-btn";
      download.style.marginLeft = "7px";
      const labels = {pdf:"⬇ Download PDF",ppt:"⬇ Download PPT",xlsx:"⬇ Download Excel",docx:"⬇ Download Word"};
      download.textContent = labels[msg.artifactType] || "⬇ Download file";
      download.onclick = () => {
        const title = parseArtifactSections(msg.content || "").title || "NEXUS AI Document";
        if (msg.artifactType === "pdf") return exportArtifactPDF(msg.content || "",title,!!msg.artifactVisuals);
        if (msg.artifactType === "ppt") return exportArtifactPPT(msg.content || "",title,!!msg.artifactVisuals);
        if (msg.artifactType === "xlsx") return exportArtifactXLSX(msg.content || "",title);
        return exportArtifactDOCX(msg.content || "",title);
      };
      tools.appendChild(download);
    }
    content.appendChild(tools);
  }

  wrapper.append(avatar,content);
  messagesEl.appendChild(wrapper);
}

function addTyping() {
  const wrapper = document.createElement("div");
  wrapper.className = "message";
  wrapper.id = "typingIndicator";

  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = "N";

  const text = document.createElement("div");
  text.className = "typing";
  text.innerHTML = '<span>Thinking</span><span class="thinking-dots" aria-label="NEXUS AI is thinking"><i></i><i></i><i></i></span>';

  wrapper.append(avatar,text);
  messagesEl.appendChild(wrapper);
  scrollToBottom();
}

function scrollToBottom(force = false) {
  if (!messagesEl) return;
  // Keep the view pinned only when the user is already near the latest reply.
  // This avoids fighting manual scrolling and repeated layout jumps while streaming.
  const distanceFromBottom = messagesEl.scrollHeight - messagesEl.scrollTop - messagesEl.clientHeight;
  if (force || distanceFromBottom < 220) {
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    alert("Copied!");
  } catch(e) {
    alert("Copy failed. Please select and copy the text.");
  }
}

let pendingArtifactRequest = null;

function detectArtifactRequest(text) {
  const value = String(text || "").toLowerCase();
  const asksToCreate = /\b(make|create|prepare|generate|build|bana|banao|banado|taiyar|tayyar|taiyaar)\b/.test(value);
  const asksExcel = /\b(excel|xlsx|spreadsheet|workbook)\b/.test(value);
  const asksPDF = /\b(pdf)\b/.test(value);
  const asksPPT = /\b(pptx?|powerpoint|presentation|slides?)\b/.test(value);
  const asksWord = /\b(word|docx|ms word|document file)\b/.test(value);
  if (!(asksExcel || asksPDF || asksPPT || asksWord) || !asksToCreate) return null;
  return { format: asksExcel ? "xlsx" : (asksPDF ? "pdf" : (asksPPT ? "ppt" : "docx")), request: String(text).trim() };
}

function saveAndRenderChat(chat) {
  chat.updatedAt = Date.now();
  saveChat(chat).catch(error => console.error("Chat save error:",error));
  renderChatList();
  renderMessages();
}

function cleanArtifactText(value) {
  return String(value || "")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g,"$1")
    .replace(/\*\*(.*?)\*\*/g,"$1")
    .replace(/__(.*?)__/g,"$1")
    .replace(/~~(.*?)~~/g,"$1")
    .replace(/\*([^*]+)\*/g,"$1")
    .replace(/`([^`]+)`/g,"$1")
    .replace(/\\([\\`*_{}\[\]()#+.!|>~-])/g,"$1")
    .replace(/\s{2,}/g," ")
    .trim();
}

function parseArtifactSections(markdown) {
  const lines = String(markdown || "").replace(/\r/g,"").split("\n");
  const sections = [];
  let current = { title: "Overview", body: [] };
  let documentTitle = "";
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || /^[-*_]{3,}$/.test(line)) continue;
    const heading = line.match(/^#{1,3}\s+(.+)$/);
    if (heading) {
      const headingText = cleanArtifactText(heading[1].replace(/^Slide\s+\d+\s*[:—-]\s*/i,""));
      if (!documentTitle) documentTitle = headingText;
      if (current.body.length || current.visual || current.title !== "Overview") sections.push(current);
      current = { title: headingText, body: [] };
    } else if (/^VISUAL\s*:/i.test(line)) {
      current.visual = cleanArtifactText(line.replace(/^VISUAL\s*:/i,""));
    } else {
      const isBullet = /^[-*+]\s+/.test(line) || /^\d+[.)]\s+/.test(line);
      const content = cleanArtifactText(line.replace(/^[-*+]\s+/,"").replace(/^\d+[.)]\s+/,""));
      if (content) current.body.push((isBullet ? "• " : "") + content);
    }
  }
  if (current.body.length || current.visual || !sections.length) sections.push(current);
  return { title: documentTitle || "NEXUS AI Document", sections };
}
async function artifactBlobToDataUrl(blob) {
  return new Promise((resolve,reject) => { const reader=new FileReader(); reader.onload=()=>resolve(reader.result); reader.onerror=reject; reader.readAsDataURL(blob); });
}

function concisePhotoQuery(section) {
  const raw=String(section.visual || section.title || "");
  const cleaned=raw.replace(/^VISUAL:\s*/i,"").replace(/\b(a|an|the|showing|show|with|and|or|on|in|of|for|to|that|there|is|are|image|photo|photograph|picture|illustration|comparison|split-screen|beautiful|vibrant|colorful|clean|relevant|real|actual|high-quality)\b/gi," ").replace(/[^a-z0-9 -]/gi," ").replace(/\s+/g," ").trim();
  const words=cleaned.split(" ").filter(word=>word.length>2).slice(0,7);
  const title=String(section.title || "").replace(/[^a-z0-9 -]/gi," ").trim().split(/\s+/).filter(word=>word.length>2).slice(0,4);
  return [...new Set([...words,...title])].join(" ").slice(0,100);
}

async function fetchArtifactImage(query) {
  try {
    const {data:{session:activeSession}} = await supabaseClient.auth.getSession();
    if(!activeSession?.access_token) return null;
    const response=await fetch(API_URL+"/image-search?q="+encodeURIComponent(query),{method:"GET",mode:"cors",cache:"force-cache",headers:{"Authorization":"Bearer "+activeSession.access_token}});
    if(!response.ok) return null;
    const blob=await response.blob();
    if(!/^image\/(jpeg|png)$/i.test(blob.type)) return null;
    const headers=response.headers;
    return {data:await artifactBlobToDataUrl(blob),mime:blob.type || "image/jpeg",author:headers.get("X-Image-Author") || "Unknown creator",license:headers.get("X-Image-License") || "See source",url:headers.get("X-Image-Source") || "",provider:headers.get("X-Image-Provider") || "Open image source"};
  } catch(error) { console.warn("Photo search failed:",error); return null; }
}

async function loadArtifactImages(sections,enabled) {
  if(!enabled) return [];
  return Promise.all(sections.map(async section=>{
    const query=concisePhotoQuery(section);
    return query ? await fetchArtifactImage(query) : null;
  }));
}
async function exportArtifactPDF(markdown, title, visuals) {
  if (!window.jspdf) { alert("PDF generator load nahi hua. Internet check karke page refresh karein."); return; }
  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF({unit:"mm",format:"a4"});
  const parsed = parseArtifactSections(markdown);
  const images = await loadArtifactImages(parsed.sections,visuals);
  const pageWidth = pdf.internal.pageSize.getWidth(), pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 18, textWidth = pageWidth - margin * 2;
  let y = 22;
  const ensureSpace = (height=10) => { if (y + height > pageHeight - 18) { pdf.addPage(); y = 20; } };
  pdf.setFillColor(12,16,34); pdf.rect(0,0,pageWidth,42,"F");
  pdf.setTextColor(255,255,255); pdf.setFont("helvetica","bold"); pdf.setFontSize(20); pdf.text(String(title || parsed.title).slice(0,80),margin,20);
  pdf.setFont("helvetica","normal"); pdf.setFontSize(9); pdf.setTextColor(190,198,225); pdf.text("Prepared with NEXUS AI",margin,30); y = 54;
  for (let index=0; index<parsed.sections.length; index++) {
    const section=parsed.sections[index], image=images[index];
    ensureSpace(24); pdf.setFont("helvetica","bold"); pdf.setFontSize(14); pdf.setTextColor(79,91,190);
    const headingLines=pdf.splitTextToSize(section.title || "Section",textWidth); pdf.text(headingLines,margin,y); y += headingLines.length*7+3;
    if (image) {
      ensureSpace(64);
      try { const props=pdf.getImageProperties(image.data); const ratio=Math.min(textWidth/props.width,58/props.height); const width=props.width*ratio,height=props.height*ratio;
        pdf.addImage(image.data,image.mime.includes("png")?"PNG":"JPEG",margin,y,width,height); y += height+2;
        pdf.setFont("helvetica","italic"); pdf.setFontSize(7); pdf.setTextColor(105,110,130); pdf.text(("Image: "+(image.author || image.provider || "NEXUS AI")+" · "+image.license).slice(0,140),margin,y); y += 5;
      } catch(error) { console.warn("PDF image insert failed:",error); }
    } else if (visuals && section.visual) {
      ensureSpace(20); pdf.setFillColor(239,242,255); pdf.roundedRect(margin,y,textWidth,15,3,3,"F");
      pdf.setFont("helvetica","bold"); pdf.setFontSize(8); pdf.setTextColor(55,65,110); pdf.text("VISUAL IDEA",margin+4,y+6);
      pdf.setFont("helvetica","normal"); pdf.setFontSize(8); pdf.text(pdf.splitTextToSize(section.visual.slice(0,120),textWidth-34),margin+31,y+6); y += 20;
    }
    pdf.setFont("helvetica","normal"); pdf.setFontSize(10); pdf.setTextColor(45,49,65);
    for (const paragraph of section.body) { if (!paragraph) { y += 2; continue; } const lines=pdf.splitTextToSize(paragraph,textWidth); const height=lines.length*5.2+2; ensureSpace(height); pdf.text(lines,margin,y); y += height; }
    y += 5;
  }
  pdf.save((String(title || parsed.title).replace(/[^a-z0-9-_]+/gi,"-").replace(/^-|-$/g,"") || "NEXUS-AI")+".pdf");
}


function getPptxGenConstructor() {
  const candidates = [window.PptxGenJS, window.pptxgen, window.pptxgenjs];
  for (const candidate of candidates) {
    if (typeof candidate === "function") return candidate;
    if (candidate && typeof candidate.default === "function") return candidate.default;
    if (candidate && typeof candidate.PptxGenJS === "function") return candidate.PptxGenJS;
  }
  return null;
}

let pptxLibraryPromise = null;
async function ensurePptxGenJS() {
  const existing = getPptxGenConstructor();
  if (existing) return existing;
  if (!pptxLibraryPromise) {
    pptxLibraryPromise = (async () => {
      const sources = [
        "https://cdn.jsdelivr.net/gh/gitbrent/pptxgenjs@3.12.0/dist/pptxgen.bundle.js",
        "https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js"
      ];
      let lastError = null;
      for (const src of sources) {
        try {
          await new Promise((resolve,reject) => {
            const script = document.createElement("script");
            script.src = src;
            script.async = true;
            script.onload = resolve;
            script.onerror = () => reject(new Error("Could not load "+src));
            document.head.appendChild(script);
          });
          const Constructor = getPptxGenConstructor();
          if (Constructor) return Constructor;
          throw new Error("PptxGenJS loaded but its browser constructor was not found.");
        } catch(error) { lastError = error; }
      }
      throw lastError || new Error("PptxGenJS could not be loaded.");
    })();
  }
  try { return await pptxLibraryPromise; }
  catch(error) { pptxLibraryPromise = null; throw error; }
}

async function exportArtifactPPT(markdown, title, visuals) {
  let PptxGenJS;
  try { PptxGenJS = await ensurePptxGenJS(); } catch(error) { console.error("NEXUS AI PPT library error:",error); alert("PPT generator load nahi ho paya. Internet connection check karke dobara Download PPT dabayein."); return; }
  try {
    const pptx = new PptxGenJS(); pptx.layout="LAYOUT_WIDE"; pptx.author="NEXUS AI"; pptx.subject="AI-generated presentation"; pptx.title=title;
    const parsed=parseArtifactSections(markdown), images=await loadArtifactImages(parsed.sections,visuals);
    const cover=pptx.addSlide(); cover.background={color:"0B1020"};
    cover.addShape(pptx.ShapeType.roundRect,{x:0.65,y:0.8,w:12.0,h:5.8,rectRadius:0.2,line:{color:"34416B",transparency:100},fill:{color:"141C35"}});
    cover.addText("NEXUS AI",{x:1.1,y:1.35,w:10.8,h:0.5,fontSize:16,bold:true,color:"9C8BFF",charSpacing:2});
    cover.addText(cleanArtifactText(title || parsed.title),{x:1.1,y:2.15,w:10.6,h:2.1,fontSize:30,bold:true,color:"FFFFFF",fit:"shrink",valign:"mid"});
    cover.addText("Prepared with NEXUS AI",{x:1.1,y:5.8,w:10,h:0.35,fontSize:11,color:"9AA8CA"});
    for (let index=0; index<parsed.sections.length; index++) {
      const section=parsed.sections[index], image=images[index], slide=pptx.addSlide(); slide.background={color:"0B1020"};
      slide.addText(cleanArtifactText(section.title || "Key points"),{x:0.65,y:0.45,w:11.9,h:0.65,fontSize:25,bold:true,color:"B8A7FF",fit:"shrink"});
      slide.addShape(pptx.ShapeType.line,{x:0.68,y:1.22,w:11.9,h:0,line:{color:"3A4771",width:1.2}});
      slide.addText(section.body.filter(Boolean).join("\n") || " ",{x:0.8,y:1.55,w:image?6.1:11.6,h:5.1,fontSize:17,color:"E8ECFA",breakLine:false,paraSpaceAfterPt:10,fit:"shrink",valign:"top",margin:0.08});
      if (image) {        slide.addImage({data:image.data,x:7.25,y:1.65,w:5.25,h:4.55,sizingCrop:true});
        slide.addText(("Image: "+(image.author || "Wikimedia Commons")+" · "+image.license).slice(0,120),{x:7.25,y:6.3,w:5.25,h:0.3,fontSize:7,color:"AAB4D0",fit:"shrink"});
      } else if (visuals && section.visual) {
        slide.addShape(pptx.ShapeType.roundRect,{x:7.25,y:1.8,w:5.25,h:4.3,rectRadius:0.16,line:{color:"46568B",width:1},fill:{color:"172342"}});
        slide.addText("VISUAL NOTE",{x:7.6,y:2.15,w:4.55,h:0.35,fontSize:11,bold:true,color:"91A9FF",align:"center"});
        slide.addText(cleanArtifactText(section.visual),{x:7.65,y:2.8,w:4.45,h:2.8,fontSize:19,bold:true,color:"FFFFFF",align:"center",valign:"mid",fit:"shrink",margin:0.12});
      }
      slide.addText("NEXUS AI",{x:0.7,y:7.05,w:4,h:0.2,fontSize:8,color:"7280A5"});
    }
    const safeName=(String(title || parsed.title).replace(/[^a-z0-9-_]+/gi,"-").replace(/^-|-$/g,"") || "NEXUS-AI")+".pptx"; await pptx.writeFile({fileName:safeName});
  } catch(error) { console.error("NEXUS AI PPT export error:",error); alert("PPT abhi nahi ban paayi. Dobara try karein."); }
}
let xlsxLibraryPromise = null;
async function ensureSheetJS() {
  if (window.XLSX) return window.XLSX;
  if (!xlsxLibraryPromise) {
    xlsxLibraryPromise = (async () => {
      for (const src of ["https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js","https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"]) {
        try {
          await new Promise((resolve,reject) => { const script=document.createElement("script"); script.src=src; script.async=true; script.onload=resolve; script.onerror=reject; document.head.appendChild(script); });
          if (window.XLSX) return window.XLSX;
        } catch(error) {}
      }
      throw new Error("Excel library could not load. Check internet and retry.");
    })();
  }
  try { return await xlsxLibraryPromise; } catch(error) { xlsxLibraryPromise=null; throw error; }
}
function artifactMarkdownTableRows(markdown) {
  const rows=[];
  for (const line of String(markdown||"").split(/\r?\n/)) {
    const trimmed=line.trim();
    if (!trimmed.includes("|") || /^\|?\s*:?-{3,}/.test(trimmed.replace(/\|/g,"").trim())) continue;
    const cells=trimmed.replace(/^\|/,"").replace(/\|$/,"").split("|").map(cell=>cleanArtifactText(cell));
    if (cells.length>1 && cells.some(Boolean)) rows.push(cells);
  }
  return rows;
}
async function exportArtifactXLSX(markdown,title) {
  try {
    const XLSX=await ensureSheetJS(), workbook=XLSX.utils.book_new();
    const headings=[...String(markdown||"").matchAll(/^##\s+Sheet\s*:\s*(.+)$/gmi)];
    const chunks=headings.length ? headings.map((match,index)=>({name:match[1].trim(),start:match.index+match[0].length,end:index+1<headings.length?headings[index+1].index:markdown.length})) : [{name:"Data",start:0,end:markdown.length}];
    let count=0;
    for (const chunk of chunks) {
      const rows=artifactMarkdownTableRows(markdown.slice(chunk.start,chunk.end));
      if (!rows.length) continue;
      const sheet=XLSX.utils.aoa_to_sheet(rows);
      sheet["!cols"]=rows[0].map((_,i)=>({wch:Math.min(38,Math.max(12,...rows.slice(0,40).map(row=>String(row[i]??"").length+2)))}));
      XLSX.utils.book_append_sheet(workbook,sheet,(chunk.name||"Data").slice(0,31));
      count++;
    }
    if (!count) throw new Error("Excel table nahi mila. NEXUS AI se table format mein data banwayein.");
    const file=(String(title||"NEXUS-AI-Workbook").replace(/[^a-z0-9-_]+/gi,"-")||"NEXUS-AI-Workbook")+".xlsx";
    XLSX.writeFile(workbook,file);
  } catch(error) { console.error("Excel export error:",error); alert(error.message||"Excel file nahi ban paayi."); }
}

let docxLibraryPromise = null;
async function ensureDocxLibrary() {
  if (window.docx?.Document && window.docx?.Packer) return window.docx;
  if (!docxLibraryPromise) {
    docxLibraryPromise = new Promise((resolve,reject) => {
      const script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/npm/docx@8.5.0/build/index.umd.js";
      script.async = true;
      script.onload = () => window.docx?.Document ? resolve(window.docx) : reject(new Error("Word library loaded but is unavailable."));
      script.onerror = () => reject(new Error("Word generator could not load. Check internet and retry."));
      document.head.appendChild(script);
    });
  }
  try { return await docxLibraryPromise; }
  catch(error) { docxLibraryPromise = null; throw error; }
}
async function exportArtifactDOCX(markdown,title) {
  try {
    const lib = await ensureDocxLibrary();
    const {Document,Paragraph,TextRun,HeadingLevel,Packer} = lib;
    const paragraphs = [];
    paragraphs.push(new Paragraph({text:cleanArtifactText(title || "NEXUS AI Document"),heading:HeadingLevel.TITLE,spacing:{after:300}}));
    paragraphs.push(new Paragraph({children:[new TextRun({text:"Prepared with NEXUS AI",italics:true,color:"64748B"})],spacing:{after:260}}));
    for (const raw of String(markdown || "").split(/\r?\n/)) {
      const line = raw.trim();
      if (!line || /^[-*_]{3,}$/.test(line)) { if (!line) paragraphs.push(new Paragraph({text:""})); continue; }
      const heading = line.match(/^#{1,3}\s+(.+)$/);
      if (heading) {
        paragraphs.push(new Paragraph({text:cleanArtifactText(heading[1]),heading:heading[0].startsWith("###")?HeadingLevel.HEADING_3:heading[0].startsWith("##")?HeadingLevel.HEADING_2:HeadingLevel.HEADING_1,spacing:{before:220,after:100}}));
      } else if (/^[-*+]\s+/.test(line)) {
        paragraphs.push(new Paragraph({text:cleanArtifactText(line.replace(/^[-*+]\s+/,"")),bullet:{indent:360},spacing:{after:70}}));
      } else if (/^\d+[.)]\s+/.test(line)) {
        paragraphs.push(new Paragraph({text:cleanArtifactText(line.replace(/^\d+[.)]\s+/,"")),numbering:{reference:"nexus-numbering",level:0},spacing:{after:70}}));
      } else {
        paragraphs.push(new Paragraph({text:cleanArtifactText(line),spacing:{after:100}}));
      }
    }
    const doc = new Document({sections:[{properties:{page:{margin:{top:900,right:900,bottom:900,left:900}}},children:paragraphs}]});
    const blob = await Packer.toBlob(doc);
    const url = URL.createObjectURL(blob), link = document.createElement("a");
    link.href=url; link.download=(String(title||"NEXUS-AI-Document").replace(/[^a-z0-9-_]+/gi,"-")||"NEXUS-AI-Document")+".docx";
    document.body.appendChild(link); link.click(); link.remove(); setTimeout(()=>URL.revokeObjectURL(url),1500);
  } catch(error) {
    console.error("Word export error:",error);
    alert(error.message || "Word file nahi ban paayi. Please retry.");
  }
}

function detectVideoRequest(text, attachment) {
  const value = String(text || "").toLowerCase();
  if (attachment?.dataUrl && /\b(animate|bring to life|make .* move|turn .* into (a )?video|image to video|photo to video|video banao|video bana|generate .* video)\b/.test(value)) return true;
  return /\b(make|create|generate|build|bana|banao|banado|tayyar)\b/.test(value) &&
    /\b(video|clip|cinematic scene)\b/.test(value);
}

async function generateNexusVideo(promptText, attachment, onStatus) {
  const { Client, handle_file } = await import("https://cdn.jsdelivr.net/npm/@gradio/client/dist/index.min.js");
  onStatus("Connecting to the LTX video generator…");
  const client = await Client.connect("Lightricks/LTX-2-3");
  let imageInput = null;
  if (attachment?.dataUrl) {
    onStatus("Sending your image to the video generator…");
    const blob = await (await fetch(attachment.dataUrl)).blob();
    const file = new File([blob], attachment.name || "nexus-image.jpg", {type: blob.type || "image/jpeg"});
    imageInput = handle_file(file);
  }
  const job = client.submit("/generate_video", [
    imageInput,
    promptText,
    3,
    false,
    42,
    true,
    1024,
    1536
  ]);
  let videoUrl = null;
  for await (const message of job) {
    if (message.type === "status") {
      if (message.stage === "pending") onStatus("Waiting for free shared GPU queue…");
      else if (message.stage === "generating") onStatus(message.message || "Generating your video…");
      else if (message.stage === "error") throw new Error(message.message || "Video generation failed.");
    }
    if (message.type === "data") {
      const file = message.data?.[0];
      videoUrl = typeof file === "string" ? file : (file?.url || file?.path || null);
      if (!videoUrl) throw new Error("Generator finished but did not return a video file.");
    }
  }
  if (!videoUrl) throw new Error("No video was returned. Please try again.");
  return videoUrl;
}

function detectWorkspaceLaunchIntent(text){
  const t=String(text||"").toLowerCase().normalize("NFKC")
    .replace(/[؟?!.,،؛:]/g," ")
    .replace(/\s+/g," ")
    .trim();
  if(/\b(open|launch|start)\s+(nexus\s+)?cyber(\s+command)?\b|cyber mode|cyber command kholo|साइबर मोड खोल/i.test(t)) return "cyber";
  return null;
}

async function sendMessage() {
  const value = input.value.trim();
  const attachment = pendingAttachment;
  if ((!value && !attachment) || isSending) return;

  if(value && !attachment){
    const launchIntent=detectWorkspaceLaunchIntent(value);
    if(launchIntent){
      input.value="";input.style.height="auto";
      window.location.href="./cyber-command.html?launch="+encodeURIComponent(launchIntent);
      return;
    }
  }

  let chat = getCurrentChat();
  if (!chat) chat = await createChat();
  if (!chat) return;

  const newArtifact = !pendingArtifactRequest ? detectArtifactRequest(value) : null;
  if (newArtifact) {
    pendingArtifactRequest = newArtifact;
    const userMessage = {role:"user",content:value};
    chat.messages.push(userMessage);
    chat.messages.push({
      role:"assistant",
      content:"Bilkul! Main aapke liye "+(newArtifact.format==="pdf"?"PDF document":newArtifact.format==="xlsx"?"Excel workbook (.xlsx)":newArtifact.format==="docx"?"Word document (.docx)":"PowerPoint presentation (.pptx)")+" taiyar karunga. "+(newArtifact.format==="xlsx"?"Data ko proper columns aur headings ke saath arrange karunga.":newArtifact.format==="docx"?"Professional headings, paragraphs aur bullet points ke saath Word file banaunga.":"Relevant visuals chahiye ya text-only? Reply **Yes** ya **No**.")
    });
    if (chat.messages.length === 2) chat.title = value.slice(0,35);
    input.value = ""; input.style.height = "auto";
    saveAndRenderChat(chat);
    return;
  }

  let artifactRequest = null;
  let messageText = value || (attachment?.scanOnly
    ? "Read and transcribe all visible printed or handwritten text in this image. Preserve line breaks and numbers. Return only the recognized text, and mark uncertain words."
    : "Please describe and analyze this image.");

  if (pendingArtifactRequest) {
    artifactRequest = pendingArtifactRequest;
    pendingArtifactRequest = null;
    const wantsVisuals = !/\b(no|nahi|nahin|mat|without|text[- ]only|dont|don't)\b/i.test(value) && /\b(yes|haan|ha|zaroor|sure|add|visual|image|images)\b/i.test(value);
    messageText =
      "Create a complete, polished, ready-to-export "+(artifactRequest.format==="pdf"?"PDF document":artifactRequest.format==="xlsx"?"Excel workbook (.xlsx)":artifactRequest.format==="docx"?"Word document (.docx)":"PowerPoint presentation")+
      " based on this user request: "+artifactRequest.request+"\n\nFor Excel workbooks, return clean Markdown pipe tables with header rows and consistent columns, and use headings like ## Sheet: Name. Never invent missing values or unsupported totals.\n\nVisual preference: "+(wantsVisuals?"Include helpful visual summaries, simple diagrams and image-style visual panels where they genuinely improve understanding.":"Text-only; do not add images or decorative visuals.")+
      "\n\nUse the same language as the user. Use the conversation context if the user says a range such as 'from this to that'. Do not invent facts. Organize the output with a clear title, logical sections and concise explanations. For a presentation, create 5-7 slides with each slide heading formatted as '## Slide N: Title' and 3-5 concise bullet points. For a PDF, create a well-structured document with headings and useful detail. If visuals are enabled, add a short line beginning 'VISUAL:' under each section/slide with concise English search keywords for a real relevant photograph or illustration. Do not write generic placeholder descriptions. Return only the finished document content, not a preamble or a question.";
  }

  isSending = true;
  sendBtn.disabled = true;
  attachmentBtn.disabled = true;
  if (!chat.messages.length) chat.title = messageText.slice(0,35);

  const videoRequest = !artifactRequest && detectVideoRequest(messageText, attachment);
  const userMessage = {role:"user",content:artifactRequest ? value : messageText};
  chat.messages.push(userMessage);
  chat.updatedAt = Date.now();
  input.value = ""; input.style.height = "auto";
  pendingAttachment = null; updateAttachmentPreview();
  try { await saveChat(chat); } catch(error) { console.error("Chat save error:",error); }
  renderChatList(); renderMessages(); addTyping();

  const liveReply = {role:"assistant",content:""};
  chat.messages.push(liveReply);
  renderMessages();

  if (videoRequest) {
    try {
      liveReply.content = "🎬 Your video request is in progress…";
      renderMessages();
      const videoUrl = await generateNexusVideo(messageText, attachment, status => {
        liveReply.content = "🎬 " + status;
        const node = messagesEl.querySelector(".message.assistant:last-child .message-text");
        if (node) node.textContent = liveReply.content;
        scrollToBottom();
      });
      liveReply.content = "Your video is ready!";
      liveReply.videoUrl = videoUrl;
    } catch(error) {
      console.error("NEXUS video generation error:",error);
      liveReply.content = "I couldn't generate the video right now. " + String(error?.message || error).slice(0,220) + " You can try again when the free GPU is available.";
    }
    chat.updatedAt = Date.now();
    try { await saveChat(chat); } catch(error) { console.error("Video chat save error:",error); }
    renderChatList(); renderMessages();
    isSending = false; sendBtn.disabled = false; attachmentBtn.disabled = false; input.focus();
    return;
  }

  try {
    const history = chat.messages.slice(-16,-1).map(msg => ({role:msg.role,content:msg.content || ""}));
    if (history.length) history[history.length-1] = {role:"user",content:messageText};
    else history.push({role:"user",content:messageText});
    const {data:{session:activeSession}} = await supabaseClient.auth.getSession();
    if(!activeSession?.access_token) throw new Error("Session expired. Please sign in again.");
    const response = await fetchWithRetry(API_URL,{
      method:"POST",
      headers:{"Content-Type":"application/json","Authorization":"Bearer "+activeSession.access_token},
      body:JSON.stringify({
        message:messageText,
        messages:history,
        imageDataUrl:attachment?.dataUrl || null,
        mode:malwareLabMode ? "malware-lab" : "default",
        model:selectedAiModel==="auto" ? "openrouter/free" : selectedAiModel,
        aiProvider:selectedAiModel==="cloudflare" ? "cloudflare" : "openrouter"
      })
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error || err.message || "Server error: HTTP "+response.status);
    }

    // This comes from the Worker response header, not the model's own text.
    liveReply.provider = response.headers.get("X-NEXUS-Provider") || "unreported";

    const messageNode = messagesEl.querySelector(".message.assistant:last-child .message-text");
    if (messageNode) {
      messageNode.classList.add("streaming");
      messageNode.innerHTML = '<span class="thinking-dots" aria-label="NEXUS AI is thinking"><i></i><i></i><i></i></span>';
    }
    const reader = response.body?.getReader();
    if (!reader) throw new Error("Streaming is not supported by this browser.");
    const decoder = new TextDecoder();
    let buffer = "", fullReply = "", lastPaint = 0;
    while (true) {
      const {done,value:chunk} = await reader.read();
      if (done) break;
      buffer += decoder.decode(chunk,{stream:true});
      const events = buffer.split("\n\n");
      buffer = events.pop() || "";
      for (const event of events) {
        for (const line of event.split("\n")) {
          if (!line.startsWith("data:")) continue;
          const payload = line.slice(5).trim();
          if (!payload || payload === "[DONE]") continue;
          try {
            const part = JSON.parse(payload);
            const token = part.choices?.[0]?.delta?.content ?? part.response ?? "";
            if (typeof token === "string" && token) fullReply += token;
          } catch {}
        }
      }
      const now = Date.now();
      if (messageNode && fullReply && (now-lastPaint > 120 || lastPaint === 0)) {
        messageNode.innerHTML = renderMarkdown(fullReply);
        scrollToBottom();
        lastPaint = now;
      }
    }
    buffer += decoder.decode();
    if (buffer.trim()) {
      for (const line of buffer.split("\n")) {
        if (!line.startsWith("data:")) continue;
        const payload = line.slice(5).trim();
        if (!payload || payload === "[DONE]") continue;
        try {
          const part = JSON.parse(payload);
          const token = part.choices?.[0]?.delta?.content ?? part.response ?? "";
          if (typeof token === "string") fullReply += token;
        } catch {}
      }
    }
    if (!fullReply.trim()) throw new Error("AI ne empty response diya. Worker streaming response check karo.");
    liveReply.content = fullReply.trim();
    if (messageNode) {
      messageNode.classList.remove("streaming");
      messageNode.innerHTML = renderMarkdown(liveReply.content);
    }
    if (artifactRequest) {
      liveReply.artifactType = artifactRequest.format;
      liveReply.artifactTitle = artifactRequest.request.slice(0,90);
      liveReply.artifactVisuals = !(/\b(no|nahi|nahin|mat|without|text[- ]only|dont|don't)\b/i.test(value)) && /\b(yes|haan|ha|zaroor|sure|add|visual|image|images)\b/i.test(value);
    }
  } catch(error) {
    console.error("NEXUS AI error:",error);
    liveReply.content = "Abhi main jawab nahi de paaya. Thodi der baad dobara try karein. Aapka message yahin hai.";
  }

  chat.updatedAt = Date.now();
  try { await saveChat(chat); } catch(error) { console.error("Chat save error:",error); }
  renderChatList(); renderMessages();
  isSending = false; sendBtn.disabled = false; attachmentBtn.disabled = false; input.focus();
}

let pendingAttachment = null;

function toggleFileMenu(){
  document.getElementById("fileMenu").classList.toggle("show");
}
function chooseAttachment(kind){
  document.getElementById("fileMenu").classList.remove("show");
  if(kind==="scan"){startLiveTextScan();return;}
  const ids={gallery:"galleryInput",camera:"cameraInput",document:"documentInput"};
  document.getElementById(ids[kind]).click();
}
function updateAttachmentPreview(){
  const box=document.getElementById("attachmentPreview");
  box.innerHTML="";
  if(!pendingAttachment){box.style.display="none";return;}
  box.style.display="flex";
  if(pendingAttachment.dataUrl){
    const img=document.createElement("img");img.src=pendingAttachment.dataUrl;img.alt="Selected attachment";box.appendChild(img);
  }
  const label=document.createElement("span");
  label.textContent=(pendingAttachment.scanOnly?"Text scan: ":"Attached: ")+pendingAttachment.name;
  box.appendChild(label);
  const remove=document.createElement("button");remove.type="button";remove.textContent="×";remove.title="Remove attachment";
  remove.onclick=()=>{pendingAttachment=null;updateAttachmentPreview();};
  box.appendChild(remove);
}
function loadImageDataUrl(file){
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onerror=()=>reject(new Error("Could not read the selected image."));
    reader.onload=()=>{
      const img=new Image();
      img.onerror=()=>reject(new Error("This image could not be opened."));
      img.onload=()=>{
        const maxSide=1440,scale=Math.min(1,maxSide/Math.max(img.width,img.height));
        const canvas=document.createElement("canvas");
        canvas.width=Math.max(1,Math.round(img.width*scale));
        canvas.height=Math.max(1,Math.round(img.height*scale));
        canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
        let dataUrl=canvas.toDataURL("image/jpeg",0.78);
        if(dataUrl.length>1900000) dataUrl=canvas.toDataURL("image/jpeg",0.58);
        if(dataUrl.length>2500000) return reject(new Error("Image is too large after compression. Please choose a smaller image."));
        resolve(dataUrl);
      };
      img.src=reader.result;
    };
    reader.readAsDataURL(file);
  });
}
async function handleImageSelection(event,scanOnly=false){
  const file=event.target.files?.[0];event.target.value="";
  if(!file)return;
  if(!file.type.startsWith("image/")){alert("Please select an image file.");return;}
  try{
    const dataUrl=await loadImageDataUrl(file);
    pendingAttachment={name:file.name||"camera-image.jpg",type:"image/jpeg",dataUrl,scanOnly};
    alert("Aapka diya hua photo chat history mein save nahi hoga. Photo sirf is request ko process karne ke liye use hoga.");
    if(scanOnly && !input.value.trim()) input.value="Scan this page and transcribe the handwritten or printed text accurately.";
    updateAttachmentPreview();
    input.focus();
  }catch(error){console.error("Image processing error:",error);alert("Photo abhi open nahi ho paayi. Doosri photo try karein.");}
}
document.getElementById("galleryInput").addEventListener("change",e=>handleImageSelection(e,false));
document.getElementById("cameraInput").addEventListener("change",e=>handleImageSelection(e,false));
document.getElementById("scanInput").addEventListener("change",e=>handleImageSelection(e,true));
document.addEventListener("click",event=>{
  const menu=document.getElementById("fileMenu");
  if(!menu.contains(event.target) && event.target!==document.getElementById("attachmentBtn")) menu.classList.remove("show");
});


let liveScanStream = null;
async function startLiveTextScan(){
  if(!navigator.mediaDevices?.getUserMedia){
    alert("Live camera scan is not supported here. Open NEXUS AI in the latest Chrome using HTTPS.");
    return;
  }
  try{
    liveScanStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"}},audio:false});
    const video=document.getElementById("scanVideo");
    video.srcObject=liveScanStream;
    document.getElementById("scanModal").classList.add("show");
    await video.play();
  }catch(error){
    stopLiveScan();
    alert("Camera start nahi ho paaya. Permission allow karke dobara try karein.");
  }
}
function stopLiveScan(){
  if(liveScanStream){liveScanStream.getTracks().forEach(track=>track.stop());liveScanStream=null;}
  const video=document.getElementById("scanVideo");
  if(video)video.srcObject=null;
  document.getElementById("scanModal").classList.remove("show");
}
async function captureLiveScan(){
  const video=document.getElementById("scanVideo");
  if(!video.videoWidth){alert("Camera is not ready yet. Please wait a moment.");return;}
  const scale=Math.min(1,1440/Math.max(video.videoWidth,video.videoHeight));
  const canvas=document.createElement("canvas");
  canvas.width=Math.max(1,Math.round(video.videoWidth*scale));
  canvas.height=Math.max(1,Math.round(video.videoHeight*scale));
  canvas.getContext("2d").drawImage(video,0,0,canvas.width,canvas.height);
  const dataUrl=canvas.toDataURL("image/jpeg",0.82);
  stopLiveScan();
  pendingAttachment={name:"Live camera text scan",type:"image/jpeg",dataUrl,scanOnly:true};
  alert("Aapki camera photo chat history mein save nahi hogi. Photo sirf text scan karne ke liye use hogi.");
  input.value="Read and transcribe all visible printed or handwritten text accurately. Preserve line breaks, spelling and numbers. Return the recognized text clearly, and mark uncertain words.";
  updateAttachmentPreview();
  await sendMessage();
}

async function handleDocumentSelection(event){
  const file=event.target.files?.[0];event.target.value="";
  if(!file)return;
  if(file.size>8*1024*1024){alert("Please choose a document smaller than 8 MB.");return;}
  try{
    let extracted="";
    if(file.type==="application/pdf" || file.name.toLowerCase().endsWith(".pdf")){
      if(!window.pdfjsLib){alert("PDF reader load nahi hua. Page refresh karke try karein.");return;}
      const bytes=await file.arrayBuffer();
      const pdf=await window.pdfjsLib.getDocument({data:bytes}).promise;
      const pages=[];
      for(let pageNo=1;pageNo<=Math.min(pdf.numPages,15);pageNo++){
        const page=await pdf.getPage(pageNo);
        const text=await page.getTextContent();
        pages.push("Page "+pageNo+": "+text.items.map(item=>item.str).join(" "));
      }
      extracted=pages.join("\n\n");
      if(pdf.numPages>15) extracted+="\n\n[Only the first 15 pages were extracted.]";
    }else{
      extracted=await file.text();
    }
    if(!extracted.trim()){alert("No readable text found. For scanned PDFs, use the Scan text with camera option on each page.");return;}
    input.value=(input.value.trim()?input.value.trim()+"\n\n":"")+
      "Please analyze this document ("+file.name+"):\n\n"+extracted.slice(0,24000);
    input.dispatchEvent(new Event("input"));
    input.focus();
  }catch(error){console.error("Document read error:",error);alert("File read nahi ho paayi. Doosri file try karein.");}
}
document.getElementById("documentInput").addEventListener("change",handleDocumentSelection);

async function fetchWithRetry(url,options) {
  let lastError;

  for (let attempt=0; attempt<2; attempt++) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(),45000);

      try {
        return await fetch(url,{
          ...options,
          signal:controller.signal
        });
      } finally {
        clearTimeout(timeout);
      }
    } catch(error) {
      lastError = error;
      if (attempt === 0) {
        await new Promise(resolve => setTimeout(resolve,900));
      }
    }
  }

  if (lastError?.name === "AbortError") {
    throw new Error("Request timeout. Server ne 45 seconds mein reply nahi diya.");
  }

  throw new Error(
    "Failed to fetch. Internet, Worker URL ya CORS check karo."
  );
}

function toggleSidebar() {
  const sidebar=document.getElementById("sidebar");
  const overlay=document.getElementById("overlay");
  const isOpen=sidebar.classList.toggle("open");
  overlay.classList.toggle("show",isOpen);
}

function closeSidebar() {
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("overlay").classList.remove("show");
}

function closeHeaderMenu(){
  const menu=document.getElementById("headerMenu");
  const button=document.getElementById("headerMenuBtn");
  menu?.classList.remove("open");
  button?.setAttribute("aria-expanded","false");
}
function toggleHeaderMenu(){
  const menu=document.getElementById("headerMenu");
  const button=document.getElementById("headerMenuBtn");
  const open=menu?.classList.toggle("open") || false;
  button?.setAttribute("aria-expanded",String(open));
}
document.getElementById("headerMenuBtn")?.addEventListener("click",event=>{
  event.stopPropagation();
  toggleHeaderMenu();
});
document.addEventListener("click",event=>{
  if(!event.target.closest(".header-menu-wrap")) closeHeaderMenu();
});


document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeSidebar();
    closeHeaderMenu();
  }
});

function closeSidebarOnMobile() {
  if (window.innerWidth <= 700) closeSidebar();
}

input.addEventListener("input",() => {
  input.style.height = "auto";
  input.style.height = Math.min(input.scrollHeight,150) + "px";
});

input.addEventListener("keydown",event => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
});

let voiceRecognition = null;
let voiceIsListening = false;
function toggleVoiceInput(){
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const button = document.getElementById("voiceBtn");
  if(!SpeechRecognition){
    alert("Voice input is not supported in this browser. Try the latest Chrome browser.");
    return;
  }
  if(voiceIsListening){
    voiceRecognition?.stop();
    return;
  }
  voiceRecognition = new SpeechRecognition();
  voiceRecognition.lang = "en-IN";
  voiceRecognition.interimResults = true;
  voiceRecognition.continuous = false;
  voiceRecognition.onstart = () => {
    voiceIsListening = true;
    button.classList.add("listening");
    button.textContent = "●";
    button.title = "Listening...";
  };
  voiceRecognition.onresult = event => {
    let transcript = "";
    for(let i=0;i<event.results.length;i++) transcript += event.results[i][0].transcript;
    const command = transcript.trim().toLowerCase();
    const finalResult = event.results[event.results.length - 1]?.isFinal;
    if(finalResult && /\b(cyber mode|cyber command|open cyber|open nexus cyber|nexus cyber)\b/i.test(command)){
      voiceRecognition.stop();
      window.location.href = "./cyber-command.html";
      return;
    }
    input.value = transcript;
    input.dispatchEvent(new Event("input"));
  };
  voiceRecognition.onerror = event => {
    console.warn("Voice input:",event.error);
    if(event.error === "not-allowed") alert("Microphone permission allow karein, phir dobara try karein.");
  };
  voiceRecognition.onend = () => {
    voiceIsListening = false;
    button.classList.remove("listening");
    button.textContent = "🎙";
    button.title = "Voice input";
  };
  try { voiceRecognition.start(); }
  catch(error){ console.error("Could not start voice input:",error); }
}

/* NEXUS AI installable app support */
let nexusInstallPrompt = null;
const nexusInstallButton = document.getElementById("installAppBtn");

function isNexusAppInstalled() {
  return window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;
}

function updateNexusInstallButton() {
  if (!nexusInstallButton) return;
  nexusInstallButton.style.display = isNexusAppInstalled() ? "none" : "inline-flex";
  nexusInstallButton.textContent = nexusInstallPrompt ? "⬇ Install App" : "＋ Install";
}

window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  nexusInstallPrompt = event;
  updateNexusInstallButton();
});

window.addEventListener("appinstalled", () => {
  nexusInstallPrompt = null;
  updateNexusInstallButton();
});

if (nexusInstallButton) {
  nexusInstallButton.addEventListener("click", async () => {
    if (nexusInstallPrompt) {
      nexusInstallPrompt.prompt();
      await nexusInstallPrompt.userChoice;
      nexusInstallPrompt = null;
      updateNexusInstallButton();
      return;
    }

    const isAppleMobile = /iphone|ipad|ipod/i.test(navigator.userAgent);
    if (isAppleMobile) {
      alert("To install NEXUS AI: tap the Share button in Safari, then choose 'Add to Home Screen'.");
    } else if (isNexusAppInstalled()) {
      alert("NEXUS AI is already installed on this device.");
    } else {
      alert("To install NEXUS AI, open this website in Chrome or Microsoft Edge, then use the browser menu and choose 'Install app' or 'Add to Home screen'.");
    }
  });
}

updateNexusInstallButton();

if ("serviceWorker" in navigator && location.protocol === "https:") {
  let nexusUpdateReloading = false;
  window.addEventListener("load", async () => {
    let hadController = !!navigator.serviceWorker.controller;
    const handleControllerChange = () => {
      if (!hadController) { hadController = true; return; }
      if (nexusUpdateReloading) return;
      nexusUpdateReloading = true;
      try {
        const composer = document.getElementById("messageInput");
        if (composer && composer.value) sessionStorage.setItem("nexus_update_draft", composer.value);
      } catch (error) {}
      window.location.reload();
    };

    // Listen before registration/update so a fast activation cannot be missed.
    navigator.serviceWorker.addEventListener("controllerchange", handleControllerChange);
    try {
      const registration = await navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" });
      console.log("NEXUS AI offline shell ready:", registration.scope);

      const checkForUpdate = () => registration.update().catch(error => {
        console.warn("NEXUS AI update check will retry later:", error);
      });
      window.addEventListener("online", checkForUpdate);
      window.setInterval(checkForUpdate, 30 * 60 * 1000);
      checkForUpdate();

      try {
        const savedDraft = sessionStorage.getItem("nexus_update_draft");
        const composer = document.getElementById("messageInput");
        if (savedDraft && composer) {
          composer.value = savedDraft;
          sessionStorage.removeItem("nexus_update_draft");
          composer.dispatchEvent(new Event("input", { bubbles: true }));
        }
      } catch (error) {}
    } catch (error) {
      console.warn("NEXUS AI service worker registration failed:", error);
    }
  });
}
