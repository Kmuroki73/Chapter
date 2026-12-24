import { CATEGORIES, MOODS } from "./data.js";
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const hour=()=>new Date().getHours(),night=()=>hour()>=21||hour()<5;
const mixes=[
{name:"Coffeehouse mornings",tag:"WARM · ACOUSTIC",icon:"☕",query:"coffeehouse acoustic morning"},
{name:"Quiet piano",tag:"FOCUS · PIANO",icon:"♬",query:"soft piano instrumental reading"},
{name:"Midnight jazz",tag:"LATE NIGHT · JAZZ",icon:"♩",query:"late night jazz instrumental"},
{name:"Winter ambience",tag:"SEASONAL · AMBIENT",icon:"❄",query:"cozy winter ambience fireplace"},
{name:"Deep focus",tag:"INSTRUMENTAL · FOCUS",icon:"◌",query:"deep focus instrumental"},
{name:"Classical pages",tag:"CLASSICAL · CALM",icon:"𝄞",query:"classical music for reading"}];
export function v9HomePage({posts=[],postCard=()=>"",feedMode="For you",mood="Reflective"}={}){
 const readingMood=MOODS.includes(mood)?mood:"Reflective";
 const soundOn=localStorage.getItem("chapter-global-video-muted")!=="1";
 const tabs='<nav class="v9-feed-tabs" aria-label="Reading feed"><button class="'+(feedMode==="For you"?"selected":"")+'" data-action="feed-mode" data-value="For you" aria-pressed="'+(feedMode==="For you")+'">For you</button><button class="'+(feedMode==="Following"?"selected":"")+'" data-action="feed-mode" data-value="Following" aria-pressed="'+(feedMode==="Following")+'">Following</button></nav>';
 return '<section class="v9-home"><section class="v9-feature v9-opening-reel" aria-label="Chapter reading film"><video class="v9-feature-video" data-v9-hero-video data-v9-tail-trim="2" src="/assets/2d19c850bdc01589394d898bec223caa.mp4" data-v9-fallback="/assets/31a2de7057aa275fb0925c6f18e64083.mp4" poster="/public/4d9a78f253b4775f6926d0e047748ff3.webp" autoplay loop playsinline preload="auto" aria-label="A quiet reading film"></video><div class="v9-feature-shade"></div><div class="v9-opening-tools"><button class="v9-mood-trigger" type="button" data-action="open-reading-mood" aria-haspopup="dialog"><span class="v9-mood-spark">✦</span><span><small>READING FOR</small><b>'+esc(readingMood)+'</b></span><i aria-hidden="true">⌄</i></button><button class="v9-sound-toggle" type="button" data-v9-action="toggle-hero-sound" aria-label="Toggle reading film sound">♫ <span>'+(soundOn?"Sound on":"Sound off")+'</span></button></div><div class="v9-reel-progress"><i></i></div></section><section class="v9-home-feed"><div class="v9-home-tools"><div class="v9-feed-context"><small>YOUR READING MOOD</small><strong>'+esc(readingMood)+'</strong></div><div class="v9-feed-controls">'+tabs+'<button type="button" class="v9-text-action" data-action="navigate" data-page="trending">Trending <span aria-hidden="true">↗</span></button></div></div><div class="v9-post-feed">'+(posts.length?posts.slice(0,20).map(p=>postCard(p,true)).join(""):'<div class="empty-state"><h3>Your reading room is waiting.</h3><p>Share the first book that stayed with you.</p><button class="primary-button" data-action="compose">Write a post</button></div>')+'</div><section class="v9-community-invite"><span class="v9-kicker">READ TOGETHER</span><h2>Find your reading people.</h2><p>Join a book club, leave a margin note, or start a conversation that lasts longer than a scroll.</p><button type="button" data-action="navigate" data-page="clubs" class="v9-primary-cream">Explore communities ↗</button></section></section></section>';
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
let feedVideoObserver=null;
let chapterSoundEnabled=localStorage.getItem("chapter-global-video-muted")!=="1";
function showVideoStatus(video,message){
 let status=video.parentElement.querySelector(".v9-video-status");
 if(!status){status=document.createElement("button");status.type="button";status.className="v9-video-status";status.dataset.v9Action="retry-video";video.parentElement.appendChild(status);}
 status.textContent=message;status.hidden=false;status.dataset.targetVideo=video.dataset.v9HeroVideo!==undefined?"hero":"feed";
}
function hideVideoStatus(video){const status=video.parentElement.querySelector(".v9-video-status");if(status)status.hidden=true;}
function tryPlay(video){
 if(!video||!video.isConnected)return;
 const p=video.play();
 if(p&&p.then)p.then(()=>{
  hideVideoStatus(video);
  if(video.dataset.v9AutoplayMuted==="1")showVideoStatus(video,"Tap for sound");
 }).catch(()=>{
  if(chapterSoundEnabled&&!video.muted){
   video.dataset.v9AutoplayMuted="1";video.dataset.v9SettingMute="1";video.muted=true;delete video.dataset.v9SettingMute;
   const mutedPlay=video.play();
   if(mutedPlay&&mutedPlay.then)mutedPlay.then(()=>showVideoStatus(video,"Tap for sound")).catch(()=>showVideoStatus(video,"Tap to play video"));
   else showVideoStatus(video,"Tap for sound");
   return;
  }
  showVideoStatus(video,chapterSoundEnabled?"Tap to play video":"Tap to start your reading film");
 });
}
function videoMuteKey(video){
 let path=video.getAttribute("src")||video.currentSrc||"";
 try{path=new URL(path,location.href).pathname;}catch{}
 return "chapter-video-muted:"+path;
}
function setVideoMuted(video,muted,save=true){
 video.dataset.v9SettingMute="1";video.muted=muted;delete video.dataset.v9SettingMute;
 if(save)localStorage.setItem(videoMuteKey(video),muted?"1":"0");
}
function prepareVideo(video,isHero=false){
 if(video.dataset.v9Prepared)return;
 video.dataset.v9Prepared="1";video.loop=true;video.playsInline=true;video.setAttribute("playsinline","");
 video.preload=isHero?"auto":"metadata";
 video.muted=!chapterSoundEnabled||localStorage.getItem(videoMuteKey(video))==="1";
 video.defaultPlaybackRate=1;video.playbackRate=1;
 const trimTail=Number(video.dataset.v9TailTrim||0);
 if(trimTail>0)video.addEventListener("timeupdate",()=>{const stopAt=video.duration-trimTail;if(Number.isFinite(stopAt)&&stopAt>2&&video.currentTime>=stopAt)video.currentTime=0;});
 video.addEventListener("volumechange",()=>{if(!video.dataset.v9SettingMute&&!video.dataset.v9AutoplayMuted)localStorage.setItem(videoMuteKey(video),video.muted?"1":"0");});
 video.addEventListener("error",()=>{
  const fallback=video.dataset.v9Fallback;
  if(fallback&&!video.dataset.v9FallbackUsed){video.dataset.v9FallbackUsed="1";video.src=fallback;video.load();video.addEventListener("canplay",()=>tryPlay(video),{once:true});}
  else showVideoStatus(video,"Video unavailable · Tap to retry");
 });
 video.addEventListener("stalled",()=>{if(video.readyState<2)showVideoStatus(video,"Still loading · Tap to retry");});
 video.addEventListener("playing",()=>hideVideoStatus(video));
}
function setChapterSound(enabled){
 chapterSoundEnabled=Boolean(enabled);localStorage.setItem("chapter-global-video-muted",enabled?"0":"1");
 document.querySelectorAll(".v9-feature-video,[data-feed-video]").forEach(video=>{
  setVideoMuted(video,!enabled,true);if(enabled){video.volume=1;const rect=video.getBoundingClientRect();if(rect.bottom>0&&rect.top<window.innerHeight)tryPlay(video);}
 });
 document.querySelectorAll(".v9-sound-toggle span").forEach(label=>label.textContent=enabled?"Sound on":"Sound off");
 document.querySelectorAll(".v9-ambient-sound").forEach(button=>button.textContent=enabled?"♫ Sound on":"♫ Sound off");
}
function enableChapterSound(){setChapterSound(true);}
function initFeedVideos(){
 const videos=[...document.querySelectorAll("[data-feed-video]")];
 const hero=document.querySelector("[data-v9-hero-video]");
 if(hero){
  prepareVideo(hero,true);
  if(hero.readyState===0)hero.load();
  if(hero.readyState>=2)tryPlay(hero);else hero.addEventListener("canplay",()=>tryPlay(hero),{once:true});
 }
 if(!videos.length)return;
 videos.forEach(video=>prepareVideo(video,false));
 if(!("IntersectionObserver"in window)){
  videos.forEach(video=>{video.load();tryPlay(video);});
  return;
 }
 if(feedVideoObserver)feedVideoObserver.disconnect();
 feedVideoObserver=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{
   const video=entry.target;
   if(entry.isIntersecting&&entry.intersectionRatio>=.35){
    if(video.readyState===0)video.load();
    if(video.readyState>=2)tryPlay(video);
    else if(!video.dataset.waitingCanPlay){video.dataset.waitingCanPlay="1";video.addEventListener("canplay",()=>{delete video.dataset.waitingCanPlay;if(video.isConnected&&video.getBoundingClientRect().height>0)tryPlay(video);},{once:true});}
   }else video.pause();
  });
 },{root:null,rootMargin:"80px 0px",threshold:[0,.35,.6]});
 videos.forEach(video=>feedVideoObserver.observe(video));
}
function retryChapterVideo(button){
 const hero=button.dataset.targetVideo==="hero";
 const video=hero?document.querySelector("[data-v9-hero-video]"):button.parentElement.querySelector("video");
 if(!video)return;
 video.dataset.v9FallbackUsed="";delete video.dataset.v9AutoplayMuted;video.load();video.muted=!chapterSoundEnabled;
 const play=()=>{if(hero){video.playbackRate=1;video.defaultPlaybackRate=1;}tryPlay(video);};
 if(video.readyState>=2)play();else video.addEventListener("canplay",play,{once:true});
}
export function v9AfterRender({page}={}){
 document.documentElement.classList.add("chapter-v9");document.body.dataset.chapterPage=page||"home";
 if(!document.documentElement.dataset.v9ImageFallback){
  document.documentElement.dataset.v9ImageFallback="1";
  document.addEventListener("error",event=>{
   const img=event.target;
   if(img&&img.tagName==="IMG"&&img.classList.contains("post-image")&&!img.dataset.fallbackUsed){img.dataset.fallbackUsed="1";img.src="/book-placeholder.svg";img.classList.add("image-fallback");}
  },true);
 }
 initFeedVideos();
 const prompt=document.getElementById("v9-music-prompt");if(prompt)prompt.remove();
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
 if(action==="retry-video"){e.preventDefault();e.stopImmediatePropagation();retryChapterVideo(b);return;}
 if(action==="dismiss-music"){e.preventDefault();e.stopImmediatePropagation();localStorage.setItem("chapter-v9-music-prompt","seen");const p=document.getElementById("v9-music-prompt");if(p)p.remove();return;}
 if(action==="toggle-hero-sound"||action==="toggle-feed-sound"){e.preventDefault();e.stopImmediatePropagation();setChapterSound(!chapterSoundEnabled);return;}
 if(action==="notifications"){e.preventDefault();e.stopImmediatePropagation();openNotifications();return;}
 if(action==="close-notifications"){e.preventDefault();e.stopImmediatePropagation();const p=document.getElementById("v9-notification-panel");if(p)p.remove();return;}
 if(action==="enable-notifications"){e.preventDefault();e.stopImmediatePropagation();enableNotifications().catch(()=>{});return;}
 if(action==="open-spotify"){e.preventDefault();e.stopImmediatePropagation();window.open("https://open.spotify.com/search/"+encodeURIComponent(b.dataset.query||"reading music"),"_blank","noopener,noreferrer");}
});
document.addEventListener("change",e=>{if(e.target.id==="handwriting-media"&&e.target.files&&e.target.files[0])v9HandleHandwriting(e.target.files[0]);});
let lastTick=Date.now();
setInterval(()=>{const current=Date.now(),elapsed=Math.min(60,Math.max(0,Math.round((current-lastTick)/1000)));lastTick=current;if(document.visibilityState!=="visible")return;const page=document.body.dataset.chapterPage||"home";if(!["home","stories","trending","discover"].includes(page))return;const seconds=Number(localStorage.getItem("chapter-reading-seconds")||0)+elapsed;localStorage.setItem("chapter-reading-seconds",String(seconds));localStorage.setItem("chapter-reading-minutes",String(Math.floor(seconds/60)));},15000);
