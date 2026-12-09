import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "./supabaseClient.js";

const start = new Date(2026, 11, 4, 0, 0, 0);
const ALLOWED_UPLOAD_EMAILS = ["tayrondrankiewicz0905@gmail.com", "henrikeschluer0512@gmail.com"];
const $ = (id) => document.getElementById(id);
const configured = !SUPABASE_URL.includes("DEIN-PROJEKT") && !SUPABASE_PUBLISHABLE_KEY.includes("DEIN_");
const supabase = configured ? createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY) : null;
let currentUser = null;
let photoUrls = [];

function canUpload() {
  return !!currentUser && ALLOWED_UPLOAD_EMAILS.includes((currentUser.email || "").toLowerCase());
}

document.querySelectorAll(".tab").forEach(button => button.addEventListener("click", () => {
  document.querySelectorAll(".tab").forEach(b => b.classList.toggle("active", b === button));
  document.querySelectorAll(".page").forEach(p => p.classList.toggle("active", p.id === button.dataset.page));
}));

function addMonths(date, amount) {
  const d = new Date(date); const day = d.getDate();
  d.setDate(1); d.setMonth(d.getMonth() + amount);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, last)); return d;
}
function updateCounter() {
  const now = new Date();
  if (now < start) {
    const diff = start - now;
    const values = {years:0,months:0,weeks:Math.floor(diff/604800000),days:Math.floor(diff/86400000)%7,hours:Math.floor(diff/3600000)%24,minutes:Math.floor(diff/60000)%60,seconds:Math.floor(diff/1000)%60};
    Object.entries(values).forEach(([key,value]) => $(key).textContent = value);
    $("counter-caption").textContent = "Der Countdown bis zu unserem gemeinsamen Start";
    const sinceLine = document.querySelector(".since-line"); if (sinceLine) sinceLine.textContent = "Bis zu unserem ersten gemeinsamen Kapitel ♥";
    return;
  }
  let years = now.getFullYear() - start.getFullYear();
  if (addMonths(start, years * 12) > now) years--;
  let cursor = addMonths(start, years * 12);
  let months = (now.getFullYear()-cursor.getFullYear())*12 + now.getMonth()-cursor.getMonth();
  if (addMonths(cursor, months) > now) months--;
  cursor = addMonths(cursor, months);
  const rest = now - cursor; const days = Math.floor(rest / 86400000);
  const values = {years,months,weeks:Math.floor(days/7),days:days%7,hours:Math.floor(rest/3600000)%24,minutes:Math.floor(rest/60000)%60,seconds:Math.floor(rest/1000)%60};
  Object.entries(values).forEach(([key,value]) => $(key).textContent = value);
  $("counter-caption").textContent = "Unsere gemeinsame Zeit – und sie wächst jede Sekunde";
}
updateCounter(); setInterval(updateCounter,1000);

function toast(message) {
  const el=$("toast"); el.textContent=message; el.classList.add("show");
  setTimeout(()=>el.classList.remove("show"),3200);
}
function setAuthStatus(message){$("auth-status").textContent=message;}
function updateUploadAccess(){
  const allowed=canUpload() && !!supabase;
  $("photo-input").disabled=!allowed;
  $("upload-label").classList.toggle("disabled",!allowed);
  $("upload-label").querySelector("span").textContent=allowed?"Fotos auswählen":(currentUser?"Nur Tayron und Henrike dürfen Fotos hochladen":"Zum Hochladen anmelden");
}
async function requestPasswordLogin(){
  if(!supabase){setAuthStatus("Der private Zugang ist noch nicht eingerichtet.");return;}
  const password=$("password").value;
  if(!password){setAuthStatus("Bitte gib das gemeinsame Passwort ein.");return;}
  setAuthStatus("Anmeldung wird geprüft …");
  const {data,error}=await supabase.functions.invoke("password-login",{body:{password}});
  if(error||!data?.email||!data?.token_hash){
    setAuthStatus("Anmeldung fehlgeschlagen. Bitte prüfe das Passwort oder versuche es später erneut.");
    return;
  }
  const {data:authData,error:verifyError}=await supabase.auth.verifyOtp({email:data.email,token:data.token_hash,type:"magiclink"});
  if(verifyError||!authData?.session){
    setAuthStatus("Anmeldung fehlgeschlagen. Bitte versuche es erneut.");
    return;
  }
  currentUser=authData.user;
  updateUploadAccess();
  setAuthStatus("Erfolgreich angemeldet. Ihr könnt jetzt Fotos hochladen ♥");
  await loadPhotos();
}
$("password-confirm").addEventListener("click",requestPasswordLogin);
$("password").addEventListener("keydown",event=>{if(event.key==="Enter"){event.preventDefault();requestPasswordLogin();}});
async function loadPhotos(){
  if(!supabase||!currentUser)return;
  const {data,error}=await supabase.from("memories").select("id,storage_path,title,created_at").order("created_at",{ascending:false});
  if(error){setAuthStatus("Galerie konnte nicht geladen werden: "+error.message);return;}
  const gallery=$("gallery"); gallery.innerHTML="";
  if(!data?.length){gallery.innerHTML='<div class="empty-state"><span class="empty-heart">♡</span><h3>Hier beginnt unsere Bildergeschichte</h3><p>Lade eure ersten gemeinsamen Erinnerungen hoch.</p></div>';$("photo-count").textContent="0 Erinnerungen";return;}
  $("photo-count").textContent=data.length+(data.length===1?" Erinnerung":" Erinnerungen");
  for(const item of data){
    const {data:file,error:fileError}=await supabase.storage.from("couple-memories").createSignedUrl(item.storage_path,3600);
    if(fileError)continue;
    const card=document.createElement("button");card.className="photo-card";card.type="button";card.setAttribute("aria-label",item.title||"Foto öffnen");
    const img=document.createElement("img");img.src=file.signedUrl;img.alt=item.title||"Gemeinsame Erinnerung";img.loading="lazy";
    const caption=document.createElement("span");caption.className="photo-title";caption.textContent=item.title||new Date(item.created_at).toLocaleDateString("de-DE");
    card.append(img,caption);card.addEventListener("click",()=>openLightbox(file.signedUrl));gallery.append(card);
  }
}
function openLightbox(url){$("lightbox-image").src=url;$("lightbox").classList.add("open");$("lightbox").setAttribute("aria-hidden","false");}
function closeLightbox(){$("lightbox").classList.remove("open");$("lightbox").setAttribute("aria-hidden","true");$("lightbox-image").src="";}
$("lightbox-close").addEventListener("click",closeLightbox);
$("lightbox").addEventListener("click",e=>{if(e.target===$("lightbox"))closeLightbox();});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeLightbox();});

$("photo-input").addEventListener("change",async e=>{
  const files=[...e.target.files];if(!files.length||!supabase||!canUpload())return;
  for(const file of files){
    if(!file.type.startsWith("image/"))continue;
    const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,"-");
    const path=currentUser.id+"/"+crypto.randomUUID()+"-"+safeName;
    const {error:uploadError}=await supabase.storage.from("couple-memories").upload(path,file,{contentType:file.type,upsert:false});
    if(uploadError){toast("Upload fehlgeschlagen: "+uploadError.message);continue;}
    const {error:dbError}=await supabase.from("memories").insert({storage_path:path,title:file.name.replace(/\.[^.]+$/,"")});
    if(dbError){await supabase.storage.from("couple-memories").remove([path]);toast("Speichern fehlgeschlagen: "+dbError.message);}
  }
  e.target.value="";await loadPhotos();toast("Deine Erinnerungen wurden gespeichert ♥");
});
async function init(){
  if(!configured){setAuthStatus("Supabase ist noch nicht eingerichtet. Trage URL und Publishable Key in supabaseClient.js ein.");updateUploadAccess();return;}
  const {data:{session}}=await supabase.auth.getSession();currentUser=session?.user||null;
  supabase.auth.onAuthStateChange((_event,session)=>{currentUser=session?.user||null;updateUploadAccess();if(currentUser){setAuthStatus("Angemeldet als "+currentUser.email);loadPhotos();}else{setAuthStatus("Nicht angemeldet. Melde dich an, um eure privaten Fotos zu sehen.");$("gallery").innerHTML='<div class="empty-state"><span class="empty-heart">♡</span><h3>Eure Erinnerungen warten hier</h3><p>Bitte anmelden, um die private Galerie zu öffnen.</p>';$("photo-count").textContent="Privat";}});
  updateUploadAccess();
  if(currentUser){setAuthStatus("Angemeldet als "+currentUser.email);await loadPhotos();}
  else{$("gallery").innerHTML='<div class="empty-state"><span class="empty-heart">♡</span><h3>Eure Erinnerungen warten hier</h3><p>Bitte anmelden, um die private Galerie zu öffnen.</p></div>';$("photo-count").textContent="Privat";}
}
init();
