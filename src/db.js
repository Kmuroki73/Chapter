import { CHAPTER_CONFIG } from "./runtime.js";

const API = String(CHAPTER_CONFIG.supabaseUrl || "").replace(/\/$/,"");
const KEY = CHAPTER_CONFIG.supabasePublishableKey || "";
const SESSION_KEY = "chapter-v8-session";
let session = null;

try { session = JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); } catch {}

export function getSession(){ return session; }
export function getUser(){ return session && session.user ? session.user : null; }
export function isReady(){ return Boolean(API && KEY); }
export function authHeaders(extra){
  const headers={apikey:KEY};
  if(session && session.access_token) headers.Authorization="Bearer "+session.access_token;
  return Object.assign(headers,extra || {});
}
function saveSession(next){
  session = next && next.access_token ? next : null;
  try { if(session) localStorage.setItem(SESSION_KEY,JSON.stringify(session)); else localStorage.removeItem(SESSION_KEY); } catch {}
}
export async function request(path,options){
  if(!isReady()) throw new Error("Chapter account service is not configured yet.");
  const opts = options || {};
  const headers = Object.assign({"Content-Type":"application/json"},authHeaders(),opts.headers || {});
  const response = await fetch(API + path,Object.assign({},opts,{headers}));
  const text = await response.text();
  let payload = null;
  try { payload = text ? JSON.parse(text) : null; } catch { payload = text; }
  if(!response.ok){
    const message = payload && (payload.message || payload.msg || payload.error_description || payload.error) || "Request failed ("+response.status+")";
    throw new Error(message);
  }
  return payload;
}
export async function selectRows(table,query){
  const q = query ? (query[0] === "?" ? query : "?"+query) : "?select=*";
  return request("/rest/v1/"+table+q,{method:"GET"});
}
export async function insertRow(table,row,query){
  const q = query ? "?"+query : "?select=*";
  const rows = await request("/rest/v1/"+table+q,{method:"POST",headers:{"Prefer":"return=representation"},body:JSON.stringify(row)});
  return Array.isArray(rows) ? rows[0] : rows;
}
export async function patchRows(table,filter,body){
  return request("/rest/v1/"+table+"?"+filter,{method:"PATCH",headers:{"Prefer":"return=representation"},body:JSON.stringify(body)});
}
export async function deleteRows(table,filter){
  return request("/rest/v1/"+table+"?"+filter,{method:"DELETE",headers:{"Prefer":"return=minimal"}});
}
export async function upsertRow(table,row,onConflict){
  const q = onConflict ? "?on_conflict="+encodeURIComponent(onConflict) : "";
  const rows = await request("/rest/v1/"+table+q,{method:"POST",headers:{"Prefer":"resolution=merge-duplicates,return=representation"},body:JSON.stringify(row)});
  return Array.isArray(rows) ? rows[0] : rows;
}
export async function uploadMedia(file){
  if(!session || !session.access_token) throw new Error("Sign in before uploading media.");
  const safeName = String(file.name || "reading-media").normalize("NFKD").replace(/[^a-zA-Z0-9._-]+/g,"-").slice(-80);
  const path = session.user.id+"/"+Date.now()+"-"+Math.random().toString(36).slice(2)+"-"+safeName;
  const response = await fetch(API+"/storage/v1/object/chapter-media/"+path,{
    method:"POST",
    headers:authHeaders({"Content-Type":file.type || "application/octet-stream","x-upsert":"false"}),
    body:file
  });
  const text = await response.text();
  let data = null; try { data = text ? JSON.parse(text) : null; } catch {}
  if(!response.ok) throw new Error(data && (data.message || data.error) || "Media upload failed.");
  return {url:API+"/storage/v1/object/public/chapter-media/"+path,path,type:file.type && file.type.startsWith("video/") ? "video" : file.type && file.type.startsWith("audio/") ? "audio" : "image",name:file.name};
}
export async function signInEmail(email,password){
  const response = await fetch(API+"/auth/v1/token?grant_type=password",{method:"POST",headers:{apikey:KEY,"Content-Type":"application/json"},body:JSON.stringify({email,password})});
  const data = await response.json();
  if(!response.ok) throw new Error(data.msg || data.message || "Email sign in failed.");
  saveSession(data); return data;
}
export async function signUpEmail(email,password,displayName){
  const response = await fetch(API+"/auth/v1/signup",{method:"POST",headers:{apikey:KEY,"Content-Type":"application/json"},body:JSON.stringify({email,password,data:{display_name:displayName || email.split("@")[0]}})});
  const data = await response.json();
  if(!response.ok) throw new Error(data.msg || data.message || "Account creation failed.");
  if(data.access_token) saveSession(data);
  return data;
}
export async function sendPhoneCode(phone){
  const response = await fetch(API+"/auth/v1/otp",{method:"POST",headers:{apikey:KEY,"Content-Type":"application/json"},body:JSON.stringify({phone,channel:"sms",create_user:true})});
  const data = await response.json();
  if(!response.ok) throw new Error(data.msg || data.message || "Could not send a verification code.");
  return data;
}
export async function verifyPhoneCode(phone,token){
  const response = await fetch(API+"/auth/v1/verify",{method:"POST",headers:{apikey:KEY,"Content-Type":"application/json"},body:JSON.stringify({phone,token,type:"sms"})});
  const data = await response.json();
  if(!response.ok) throw new Error(data.msg || data.message || "The verification code was not accepted.");
  saveSession(data); return data;
}
export function signInGoogle(){
  const redirect = encodeURIComponent(location.origin+location.pathname);
  location.href = API+"/auth/v1/authorize?provider=google&redirect_to="+redirect+"&apikey="+encodeURIComponent(KEY);
}
export async function signOut(){
  if(session && session.access_token){
    try { await fetch(API+"/auth/v1/logout",{method:"POST",headers:authHeaders()}); } catch {}
  }
  saveSession(null);
}
export async function restoreSession(){
  if(!isReady()) return null;
  const hash = new URLSearchParams(location.hash.replace(/^#/,""));
  const access = hash.get("access_token"), refresh = hash.get("refresh_token");
  if(access){
    const response = await fetch(API+"/auth/v1/user",{headers:{apikey:KEY,Authorization:"Bearer "+access}});
    if(response.ok){
      const user = await response.json();
      saveSession({access_token:access,refresh_token:refresh || "",user});
    }
    history.replaceState({},document.title,location.pathname+location.search);
  }
  if(session && session.access_token){
    let response = await fetch(API+"/auth/v1/user",{headers:authHeaders()});
    if(!response.ok && session.refresh_token){
      const refreshed = await fetch(API+"/auth/v1/token?grant_type=refresh_token",{
        method:"POST",headers:{apikey:KEY,"Content-Type":"application/json"},
        body:JSON.stringify({refresh_token:session.refresh_token})
      });
      if(refreshed.ok){
        const next = await refreshed.json();
        saveSession(next);
        response = await fetch(API+"/auth/v1/user",{headers:authHeaders()});
      }
    }
    if(response.ok){session.user=await response.json();saveSession(session);}
    else saveSession(null);
  }
  return session;
}
export async function ensureProfile(displayName){
  if(!getUser()) return null;
  const user = getUser();
  const name = displayName || user.user_metadata && (user.user_metadata.display_name || user.user_metadata.full_name || user.user_metadata.name) || (user.email ? user.email.split("@")[0] : "Reader");
  return upsertRow("profiles",{id:user.id,display_name:name,username:(user.user_metadata && user.user_metadata.username) || null},"id");
}
export function publicUrl(path){ return API.replace(/\/$/,"") + String(path || ""); }
