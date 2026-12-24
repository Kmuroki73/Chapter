import { CATEGORIES } from "./data.js";
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const hour=()=>new Date().getHours(),night=()=>hour()>=21||hour()<5;
const mixes=[
{name:"Coffeehouse mornings",tag:"WARM · ACOUSTIC",icon:"☕",query:"coffeehouse acoustic morning"},
{name:"Quiet piano",tag:"FOCUS · PIANO",icon:"♬",query:"soft piano instrumental reading"},
{name:"Midnight jazz",tag:"LATE NIGHT · JAZZ",icon:"♩",query:"late night jazz instrumental"},
{name:"Winter ambience",tag:"SEASONAL · AMBIENT",icon:"❄",query:"cozy winter ambience fireplace"},
{name:"Deep focus",tag:"INSTRUMENTAL · FOCUS",icon:"◌",query:"deep focus instrumental"},
{name:"Classical pages",tag:"CLASSICAL · CALM",icon:"𝄞",query:"classical music for reading"}];
export function v9HomePage({posts=[],postCard=()=>"",readerName="Reader",readingMinutes=0}={}){
 const h=hour(),g=night()?"Still awake, "+esc(readerName)+"?":h<12?"Good morning, "+esc(readerName)+".":h<17?"Good afternoon, "+esc(readerName)+".":"Good evening, "+esc(readerName)+".";
 return '<section class="v9-home"><section class="v9-welcome"><div><span class="v9-kicker">'+(night()?"NIGHT OWL READING ROOM":"YOUR READING ROOM")+' · CHRISTMAS EDITION</span><h1>'+g+'</h1><p>'+(night()?"The world is quiet. Let’s find one more page worth staying up for.":"A little coffee, a beautiful book, and a moment that belongs to you.")+'</p></div><div class="v9-reading-pill"><span class="v9-moon">◷</span><span><b>'+Math.max(0,Math.round(Number(readingMinutes)||0))+' min</b><small>reading time</small></span></div></section><section class="v9-feature" aria-label="Chapter coffee and books video"><video class="v9-feature-video" data-v9-hero-video src="/chapter-coffee-book-v9.mp4" data-v9-fallback="/3d682a0ea92b2f569e7dcaa7c02743ea.mp4" poster="/4d9a78f253b4775f6926d0e047748ff3.webp" autoplay muted loop playsinline preload="auto"></video><div class="v9-feature-shade"></div><div class="v9-feature-top"><span class="v9-film-label">CHAPTER ORIGINAL · 01</span><button class="v9-sound-toggle" type="button" data-v9-action="toggle-hero-sound">♫ <span>Tap for sound</span></button></div><div class="v9-feature-copy"><span class="v9-kicker">A CHRISTMAS READING RITUAL</span><h2>Somewhere between<br>coffee and a good book.</h2><p>Take a breath. Turn a page. Stay a little longer.</p><div class="v9-feature-actions"><button type="button" data-v9-action="open-sound" class="v9-primary-cream">♫ Choose your soundtrack</button><button type="button" data-action="navigate" data-page="discover" class="v9-glass-button">Find a book <span>↗</span></button></div></div><div class="v9-feature-footer"><span>01 / 14 SEC · SLOW CINEMA</span><span>SWIPE UP FOR THE NEXT STORY ↓</span></div></section><section class="v9-feed-heading"><div><span class="v9-kicker">THE CHAPTER CURRENT</span><h2>Stories worth staying for.</h2><p>Books, passages and the people who love them.</p></div><button type="button" class="v9-text-action" data-action="navigate" data-page="trending">Trending ↗</button></section><div class="v9-post-feed">'+(posts.length?posts.slice(0,18).map(p=>postCard(p,true)).join(""):'<div class="empty-state"><h3>Your reading room is waiting.</h3><p>Share the first book that stayed with you.</p><button class="primary-button" data-action="compose">Create a post</button></div>')+'</div><section class="v9-community-invite"><span class="v9-kicker">READ TOGETHER</span><h2>Find your reading people.</h2><p>Join a book club, share a passage, or start a conversation that lasts longer than a scroll.</p><button type="button" data-action="navigate" data-page="clubs" class="v9-primary-cream">Explore communities ↗</button></section></section>';
}
export function v9TrendingPage({posts=[],postCard=()=>""}={}){
 const rank=p=>Number(p.like_count||p.post_likes?.[0]?.count||0)*2+Number(p.comment_count||p.post_comments?.[0]?.count||0)*3;
 const ranked=posts.slice().sort((a,b)=>rank(b)-rank(a));
 return '<section class="v9-trending-page"><div class="v9-page-hero"><span class="v9-kicker">THE READING ROOM · LIVE</span><h1>What readers<br><em>are talking about.</em></h1><p>Popular passages, book conversations and moments moving through Chapter.</p><div class="v9-trend-filters"><button class="selected">All stories</button><button data-action="navigate" data-page="clubs">Communities</button><button data-action="navigate" data-page="challenges">Challenges</button></div></div><div class="v9-feed-heading"><div><span class="v9-kicker">READER FAVOURITES</span><h2>Trending this moment</h2></div><span class="v9-live-dot">● LIVE</span></div><div class="v9-post-feed">'+(ranked.length?ranked.map(p=>postCard(p,true)).join(""):'<div class="empty-state"><h3>The conversation starts here.</h3><p>Share a book that deserves a little attention.</p></div>')+'</div></section>';
}
export function v9SoundPage({readerName="Reader"}={}){
 const logo='<svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="21" fill="#1ed760"/><path d="M10 17c8-2 16-1 23 3M12 22c7-2 14-1 20 2M14 27c6-1 11 0 16 2" fill="none" stroke="#102018" stroke-width="2.4" stroke-linecap="round"/></svg>';
 const cards=mixes.map((m,i)=>'<button class="v9-mix-card mix-'+i+'" data-v9-action="open-spotify" data-query="'+esc(m.query)+'"><span class="v9-mix-icon">'+m.icon+'</span><span class="v9-mix-tag">'+m.tag+'</span><b>'+m.name+'</b><small>Open this reading mix on Spotify ↗</small></button>').join("");
 return '<section class="v9-sound-page"><div class="v9-sound-hero"><div class="v9-sound-brand"><span class="v9-sound-disc">'+logo+'</span><span><b>CHAPTER SOUND</b><small>THE READING ROOM SOUNDTRACK</small></span></div><span class="v9-sound-online">● SOUND ON YOUR TERMS</span><h1>Give every chapter<br><em>a soundtrack.</em></h1><p>Hi '+esc(readerName)+'. Choose a mood for your reading hour. Chapter opens the matching music on Spotify.</p><div class="v9-now-playing"><span class="v9-equalizer"><i></i><i></i><i></i><i></i><i></i></span><span><b>Made for the moment you’re in.</b><small>Spotify opens separately · Your reading stays here</small></span><span class="v9-vinyl">◉</span></div></div><div class="v9-sound-section"><div class="v9-feed-heading"><div><span class="v9-kicker">PICK YOUR ATMOSPHERE</span><h2>What should it sound like?</h2></div></div><div class="v9-mix-grid">'+cards+'</div><a class="v9-spotify-link" href="https://open.spotify.com/search/reading%20music" target="_blank" rel="noopener noreferrer"><span class="v9-spotify-mark">'+logo+'</span><span><b>Open Spotify</b><small>Explore your playlists and saved albums</small></span><strong>↗</strong></a><p class="v9-sound-note">Spotify playback is handled by Spotify. Chapter does not access your Spotify account or start music without your choice.</p></div></section>';
}
function toast(message){const root=document.getElementById("toast-root");if(root){root.textContent=message;root.classList.add("show");setTimeout(()=>root.classList.remove("show"),2400);}}
function ensureMusicPrompt(){
 if(localStorage.getItem("chapter-v9-music-prompt")||document.getElementById("v9-music-prompt"))return;
 const logo='<svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="21" fill="#1ed760"/><path d="M10 17c8-2 16-1 23 3M12 22c7-2 14-1 20 2M14 27c6-1 11 0 16 2" fill="none" stroke="#102018" stroke-width="2.4" stroke-linecap="round"/></svg>';
 const p=document.createElement("section");p.id="v9-music-prompt";p.className="v9-music-prompt";
 p.innerHTML='<div class="v9-prompt-mark">'+logo+'</div><div class="v9-prompt-copy"><span class="v9-kicker">A LITTLE SOUND, A LITTLE MAGIC</span><b>Would you like to listen to music while you read?</b><small>Choose a reading mood and let Spotify set the atmosphere.</small></div><div class="v9-prompt-actions"><button data-v9-action="open-sound">Choose music</button><button data-v9-action="dismiss-music">Not tonight</button></div>';document.body.appendChild(p);
}
function openNotifications(){
 let p=document.getElementById("v9-notification-panel");if(p){p.remove();return;}
 p=document.createElement("div");p.id="v9-notification-panel";p.className="v9-notification-panel";
 p.innerHTML='<div class="v9-panel-scrim" data-v9-action="close-notifications"></div><section class="v9-notification-card"><button class="v9-panel-close" data-v9-action="close-notifications">×</button><span class="v9-kicker">CHAPTER NOTIFICATIONS</span><h2>Never miss a story.</h2><p>Get an alert when books trend, your reading friends post, or a conversation picks up.</p><div class="v9-notify-row"><span class="v9-notify-icon">♧</span><span><b>Reading community</b><small>Replies, follows and book-club activity</small></span></div><div class="v9-notify-row"><span class="v9-notify-icon">✦</span><span><b>Books on the rise</b><small>Popular reads and trending discussions</small></span></div><button class="v9-notify-enable" data-v9-action="enable-notifications">Enable browser notifications</button><small class="v9-notify-status" id="v9-notify-status"></small><p class="v9-notify-foot">You can change notification permissions in browser settings at any time.</p></section>';document.body.appendChild(p);
 const status=document.getElementById("v9-notify-status");if(status&&"Notification"in window)status.textContent="Current setting: "+Notification.permission;
}
async function enableNotifications(){
 const status=document.getElementById("v9-notify-status");if(!("Notification"in window)){if(status)status.textContent="This browser does not support notifications.";return;}
 const permission=await Notification.requestPermission();if(status)status.textContent=permission==="granted"?"Notifications enabled on this device.":"Notifications were not enabled. You can change this in browser settings.";
 if(permission==="granted"){localStorage.setItem("chapter-v9-notifications","enabled");try{new Notification("Chapter is ready",{body:"Your reading room is waiting whenever you are."});}catch{}}
}
let promptTimer=null;
export function v9AfterRender({page}={}){
 document.documentElement.classList.add("chapter-v9");document.body.dataset.chapterPage=page||"home";
 const video=document.querySelector("[data-v9-hero-video]");
 if(video&&!video.dataset.v9Initialized){
  video.dataset.v9Initialized="1";
  const play=()=>{video.muted=true;video.loop=true;video.playsInline=true;video.defaultPlaybackRate=.78;video.playbackRate=.78;const p=video.play();if(p&&p.catch)p.catch(()=>{});};
  video.addEventListener("error",()=>{const fallback=video.dataset.v9Fallback;if(fallback&&video.getAttribute("src")!==fallback){video.src=fallback;video.load();play();}},{once:true});
  if(video.readyState>=2)play();else video.addEventListener("canplay",play,{once:true});
 }
 if(page==="home"&&!localStorage.getItem("chapter-v9-music-prompt")){clearTimeout(promptTimer);promptTimer=setTimeout(ensureMusicPrompt,2200);}
 else{clearTimeout(promptTimer);const p=document.getElementById("v9-music-prompt");if(p)p.remove();}
}
export async function v9HandleHandwriting(file){
 if(!file||!file.type.startsWith("image/"))return;const field=document.querySelector('#post-form textarea[name="body"]');if(!field)return;
 const status=document.getElementById("post-error");if(status)status.textContent="Reading your handwriting… review every line before publishing.";
 const load=()=>new Promise((resolve,reject)=>{if(window.Tesseract)return resolve(window.Tesseract);const s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";s.crossOrigin="anonymous";s.onload=()=>window.Tesseract?resolve(window.Tesseract):reject(new Error("Handwriting reader did not load."));s.onerror=()=>reject(new Error("Could not load handwriting recognition. You can type instead."));document.head.appendChild(s);});
 try{
  if("TextDetector"in window){try{const detector=new TextDetector();const rows=await detector.detect(file);const value=rows.map(x=>x.rawValue||"").join("\n").trim();if(value.length>1){field.value=value;field.dispatchEvent(new Event("input",{bubbles:true}));if(status)status.textContent="Text found. Review and edit it before publishing.";toast("Handwriting added to your post.");return;}}catch{}}
  const engine=await load();const result=await engine.recognize(file,"eng",{logger:s=>{if(status&&s.status==="recognizing text")status.textContent="Reading handwriting… "+Math.round((s.progress||0)*100)+"%";}});
  const value=String(result.data&&result.data.text||"").trim();if(!value)throw new Error("No clear text detected. Try a brighter, flatter image or type the words.");
  field.value=value;field.dispatchEvent(new Event("input",{bubbles:true}));if(status)status.textContent="Draft transcription ready. Please review it.";toast("Handwriting transcribed — please review it.");
 }catch(err){if(status)status.textContent=err.message+" The original handwriting image remains attached.";toast("Image attached. You can type the words instead.");}
}
let holdTimer=null,holdTriggered=false;
document.addEventListener("pointerdown",e=>{const b=e.target.closest('[data-v9-action="camera"]');if(!b)return;holdTriggered=false;holdTimer=setTimeout(()=>{holdTriggered=true;const input=document.getElementById("video-capture");if(input)input.click();toast("Choose or record your video.");},480);});
document.addEventListener("pointerup",()=>clearTimeout(holdTimer));document.addEventListener("pointercancel",()=>clearTimeout(holdTimer));
document.addEventListener("click",e=>{
 const b=e.target.closest("[data-v9-action]");if(!b)return;const action=b.dataset.v9Action;
 if(action==="camera"){e.preventDefault();e.stopImmediatePropagation();if(!holdTriggered){const input=document.getElementById("camera-media");if(input)input.click();}holdTriggered=false;return;}
 if(action==="photo"||action==="handwriting"||action==="gallery"){e.preventDefault();e.stopImmediatePropagation();const id=action==="photo"?"camera-media":action==="handwriting"?"handwriting-media":"post-media";const input=document.getElementById(id);if(input)input.click();return;}
 if(action==="open-sound"){e.preventDefault();e.stopImmediatePropagation();localStorage.setItem("chapter-v9-music-prompt","seen");const p=document.getElementById("v9-music-prompt");if(p)p.remove();const nav=document.querySelector('[data-action="navigate"][data-page="sound"]');if(nav)nav.click();return;}
 if(action==="dismiss-music"){e.preventDefault();e.stopImmediatePropagation();localStorage.setItem("chapter-v9-music-prompt","seen");const p=document.getElementById("v9-music-prompt");if(p)p.remove();return;}
 if(action==="toggle-hero-sound"){e.preventDefault();e.stopImmediatePropagation();const v=document.querySelector("[data-v9-hero-video]");if(v){v.muted=!v.muted;const label=b.querySelector("span");if(label)label.textContent=v.muted?"Tap for sound":"Sound on";if(v.paused)v.play().catch(()=>{});}return;}
 if(action==="notifications"){e.preventDefault();e.stopImmediatePropagation();openNotifications();return;}
 if(action==="close-notifications"){e.preventDefault();e.stopImmediatePropagation();const p=document.getElementById("v9-notification-panel");if(p)p.remove();return;}
 if(action==="enable-notifications"){e.preventDefault();e.stopImmediatePropagation();enableNotifications().catch(()=>{});return;}
 if(action==="open-spotify"){e.preventDefault();e.stopImmediatePropagation();window.open("https://open.spotify.com/search/"+encodeURIComponent(b.dataset.query||"reading music"),"_blank","noopener,noreferrer");}
});
document.addEventListener("change",e=>{if(e.target.id==="handwriting-media"&&e.target.files&&e.target.files[0])v9HandleHandwriting(e.target.files[0]);});
let lastTick=Date.now();
setInterval(()=>{const current=Date.now(),elapsed=Math.min(60,Math.max(0,Math.round((current-lastTick)/1000)));lastTick=current;if(document.visibilityState!=="visible")return;const page=document.body.dataset.chapterPage||"home";if(!["home","stories","trending","discover"].includes(page))return;const seconds=Number(localStorage.getItem("chapter-reading-seconds")||0)+elapsed;localStorage.setItem("chapter-reading-seconds",String(seconds));localStorage.setItem("chapter-reading-minutes",String(Math.floor(seconds/60)));},15000);
