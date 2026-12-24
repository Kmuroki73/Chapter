import {v9HomePage,v9TrendingPage,v9SoundPage,v9AfterRender} from "./v9.js";
import {SEED_POSTS,STORY_STARTERS,CATEGORIES,MOODS,WEATHER,SEASONS,MUSIC,SHELF_STATUSES} from "./data.js";
import {searchBooks,getEditions,mapBook,coverUrl} from "./catalogue.js";
import {getSession,getUser,isReady,selectRows,insertRow,patchRows,deleteRows,upsertRow,uploadMedia,signInEmail,signUpEmail,sendPhoneCode,verifyPhoneCode,signInGoogle,signOut,restoreSession,ensureProfile} from "./db.js";

const $ = (s,root) => (root || document).querySelector(s);
const $$ = (s,root) => Array.from((root || document).querySelectorAll(s));
const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const attr = esc;
const timeAgo = value => {
  if(!value) return "Just now";
  const mins = Math.max(1,Math.floor((Date.now()-new Date(value).getTime())/60000));
  if(mins<60) return mins+"m ago";
  const hours=Math.floor(mins/60); if(hours<24) return hours+"h ago";
  return Math.floor(hours/24)+"d ago";
};
const mediaType = item => item && item.type === "video" ? "video" : item && item.type === "audio" ? "audio" : "image";
const mediaUrl = value => {const url=String(value||"").trim();return /^\/(?!public\/)[^/?#]+\.(?:mp4|webm|mov|m4v|webp|png|jpe?g|gif)(?:[?#].*)?$/i.test(url)?"/public"+url:url;};
const loadStickyNotes=()=>{try{return JSON.parse(localStorage.getItem("chapter-sticky-notes")||"{}")||{};}catch{return {};}};
const getPostId = post => String(post.id || post.slug || "");
const state = {
  page:"home", feedMode:"For you", category:"All", searchQuery:"",
  mood:localStorage.getItem("chapter-mood") || "Reflective",
  weather:localStorage.getItem("chapter-weather") || "Any",
  season:localStorage.getItem("chapter-season") || "Any",
  music:localStorage.getItem("chapter-music") || "Any",
  theme:localStorage.getItem("chapter-theme") || "system",
  adultOn:false, posts:SEED_POSTS.slice(), readerStories:[], shelf:[], customShelves:[], clubs:[], challenges:[],
  profile:null, liked:new Set(), bookmarked:new Set(), followed:new Set(),
  slideIndex:{}, viewer:null, storyViewer:null, commentsFor:null, searchResults:[],
  selectedBook:null, editions:[], shelfFilter:"All books", shelfView:"grid",
  modalMode:"", authMode:"email", authPhoneStep:false, postMode:"post", featuredStoryIndex:0,
  stickyNotes:loadStickyNotes(), cookiesAccepted:localStorage.getItem("chapter-cookie-choice")==="accepted",
  pendingFiles:[], storyDraft:false, busy:false, error:"", success:""
};
const PAGE_LABELS = [
  ["home","Discover","⌂"],["trending","Trending","✦"],["stories","Stories","◫"],
  ["discover","Book Search","⌕"],["shelf","My Shelf","▤"],["clubs","Communities","◌"],
  ["challenges","Challenges","✧"],["sound","Chapter Sound","♫"]
];
const seasonChoices = ["Any","Spring","Summer","Autumn","Winter"];
const icon = (name) => ({like:"♡",comment:"◌",share:"↗",save:"▱",book:"＋",follow:"＋"}[name] || "•");

function setTheme(){
  let theme=state.theme;
  if(theme==="system") theme=window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  document.documentElement.dataset.theme=theme;
  document.documentElement.style.colorScheme=theme;
  localStorage.setItem("chapter-theme",state.theme);
}
function persistPrefs(){
  localStorage.setItem("chapter-mood",state.mood);
  localStorage.setItem("chapter-weather",state.weather);
  localStorage.setItem("chapter-season",state.season);
  localStorage.setItem("chapter-music",state.music);
  if(getUser()) upsertRow("user_preferences",{user_id:getUser().id,mood:state.mood,weather:state.weather,season:state.season,music:state.music,adult_content_enabled:state.adultOn},"user_id").catch(()=>{});
}
function greeting(){
  const hour=new Date().getHours();
  return hour<12?"Good morning":hour<17?"Good afternoon":"Good evening";
}
function displayName(){
  const user=getUser();
  return state.profile && state.profile.display_name || user && user.user_metadata && (user.user_metadata.display_name || user.user_metadata.full_name || user.user_metadata.name) || user && user.email && user.email.split("@")[0] || "Reader";
}
function requireAuth(action){
  if(getUser()) return true;
  openAuth("email",action+" is for members. You can keep browsing without an account.");
  return false;
}
function showToast(message){
  const root=$("#toast-root");
  if(!root) return;
  root.textContent=message;
  root.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer=setTimeout(()=>root.classList.remove("show"),2600);
}
function openModal(html,wide){
  const root=$("#modal-root");
  root.innerHTML='<div class="modal-scrim" data-action="close-modal"><section class="modal '+(wide?"modal-wide":"")+'" role="dialog" aria-modal="true">'+html+'</section></div>';
}
function closeModal(){
  $("#modal-root").innerHTML="";
  state.modalMode="";
  state.pendingFiles=[];
}
function chapterMarkSvg(){return "<svg class=\"chapter-mark-svg\" viewBox=\"0 0 512 512\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M92 146 256 92 418 146 256 202Z\" fill=\"#d9b56f\"/><path d=\"M92 146v214l164 72V202Z\" fill=\"#2c6645\"/><path d=\"M256 202 418 146v214l-162 72Z\" fill=\"#f1e5c9\"/><path d=\"M104 160 256 210v205L104 352Z\" fill=\"#326f4c\"/><path d=\"M268 210 406 162v180l-138 58Z\" fill=\"#fff7e6\"/><path d=\"M92 360 256 432l162-72v24l-162 72-164-72Z\" fill=\"#172a1e\"/><path d=\"M256 202v230\" stroke=\"#d8b46f\" stroke-width=\"9\"/><path d=\"M137 254c13-17 38-23 57-12m-57 12c-16 15-16 42 0 57 16 15 42 12 57-5\" fill=\"none\" stroke=\"#f0cf8c\" stroke-width=\"15\" stroke-linecap=\"round\"/><path d=\"m291 242 91-31m-91 50 91-31m-91 50 91-31\" stroke=\"#bdac88\" stroke-width=\"7\" stroke-linecap=\"round\"/></svg>";}
function navButton(page,label,iconText){
  return '<button class="nav-link '+(state.page===page?"active":"")+'" data-action="navigate" data-page="'+page+'"><span>'+iconText+'</span><b>'+label+'</b></button>';
}
const FEATURED_STORIES=[
 {kind:"video",title:"The Happiness Trap",creator:"Books for Life GH",src:"/public/db6b5276c37bf32ec6a610b77a2a14d4.mp4",cover:"/public/85c83d19576e415fe825518b3f10c78b.webp",caption:"A page to pause, notice, and begin again."},
 {kind:"video",title:"Rethink desire",creator:"Shredded Shelf",src:"/public/fb99ed1e8d13a0195cf71774d30e2ddd.mp4",cover:"/public/099982c71569325f9c60991cb3f85dcc.webp",caption:"Books that turn our attention toward what matters."},
 {kind:"video",title:"A quiet reading ritual",creator:"Chapter readers",src:"/public/3d682a0ea92b2f569e7dcaa7c02743ea.mp4",cover:"/public/4d9a78f253b4775f6926d0e047748ff3.webp",caption:"A thought that brings the reading back to you."},
 {kind:"image",title:"A city of hope",creator:"Books for Life GH",src:"/public/4d9a78f253b4775f6926d0e047748ff3.webp",cover:"/public/4d9a78f253b4775f6926d0e047748ff3.webp",caption:"A passage to keep close."},
 {kind:"image",title:"Begin living",creator:"Chapter readers",src:"/public/099982c71569325f9c60991cb3f85dcc.webp",cover:"/public/099982c71569325f9c60991cb3f85dcc.webp",caption:"Don't leave the small meaningful things for later."}
];
function featuredStoriesMarkup(){
 return '<div class="featured-stories" aria-label="Featured reading stories"><div class="featured-story-list">'+FEATURED_STORIES.map((story,index)=>'<button class="featured-story-bubble '+(story.kind==="video"?"has-video":"has-image")+'" data-action="open-featured-story" data-index="'+index+'" aria-label="Open '+attr(story.title)+' story"><span class="featured-story-ring"><span class="featured-story-cover" style="--story-cover:url(&quot;'+attr(story.cover)+'&quot;)">'+(story.kind==="video"?'<i aria-hidden="true">▶</i>':'')+'</span></span><small>'+esc(story.title)+'</small></button>').join("")+'<button class="featured-story-bubble own-featured-story" data-action="compose-story" aria-label="Add your story"><span class="featured-story-ring"><span class="featured-story-cover">＋</span></span><small>Your story</small></button></div></div>';
}
function shell(content){
  const nav=PAGE_LABELS.map(p=>navButton(p[0],p[1],p[2])).join("");
  const mobileItems=[["home","Home","⌂"],["clubs","Friends","♧"],["shelf","Shelf","▤"],["discover","Search","⌕"]];
  const shortNav=mobileItems.map(p=>'<button class="mobile-nav-item '+(state.page===p[0]?"active":"")+'" data-action="navigate" data-page="'+p[0]+'"><span>'+p[2]+'</span><small>'+p[1]+'</small></button>').join("");
  const cookieNotice='<aside class="cookie-notice" role="dialog" aria-label="Cookie preferences"><span class="cookie-icon" aria-hidden="true">✦</span><div><b>A small note about cookies</b><p>Chapter uses essential storage for sign-in and your reading preferences.</p></div><button data-action="accept-cookies">Accept</button></aside>';
  return '<div class="app-shell"><aside class="sidebar"><button class="brand" data-action="navigate" data-page="home"><span class="brand-mark">'+chapterMarkSvg()+'</span><span>chapter<span class="brand-dot">.</span></span></button><p class="nav-eyebrow">YOUR READING LIFE</p><nav>'+nav+'</nav><div class="sidebar-bottom"><div class="tiny-note"><span class="tiny-dot"></span> A little more room for stories.</div><button class="sidebar-create" data-action="compose">＋ Share a reading moment</button><div class="sidebar-foot"><button data-action="theme-cycle">◐ '+(state.theme==="system"?"System theme":state.theme==="dark"?"Dark mode":"Light mode")+'</button><button data-action="profile">'+(getUser()?"Your profile":"Sign in")+'</button></div></div></aside><section class="app-main"><header class="topbar"><div class="topbar-brand-row"><button class="brand mobile-brand" data-action="navigate" data-page="home"><span class="brand-mark">'+chapterMarkSvg()+'</span><span>chapter<span class="brand-dot">.</span></span></button><div class="top-actions"><button class="icon-button v9-top-action" title="Chapter Sound" data-action="navigate" data-page="sound">♫</button><button class="icon-button v9-top-action" title="Notifications" data-v9-action="notifications">♧</button><button class="icon-button" title="Toggle theme" data-action="theme-cycle">◐</button><button class="avatar-button" data-action="profile">'+esc(displayName().slice(0,1).toUpperCase())+'</button></div></div>'+featuredStoriesMarkup()+'<label class="global-search"><span>⌕</span><input id="global-search" value="'+esc(state.searchQuery)+'" placeholder="Search books or authors…"><kbd>↵</kbd></label></header><main id="page-content" class="page-content">'+content+'</main></section><nav class="mobile-nav">'+shortNav+'<button class="mobile-create" data-action="compose" aria-label="Write a post">✎</button><button class="mobile-nav-item" data-action="profile"><span>◉</span><small>Me</small></button></nav><div id="modal-root"></div><div id="toast-root" class="toast" role="status" aria-live="polite"></div>'+(state.cookiesAccepted?"":cookieNotice)+'</div>';
}
function ritualMarkup(){
  return '<section class="ritual-panel"><div class="ritual-copy"><span class="eyebrow">THE READING MOMENT</span><h1>Find a story that <em>meets you here.</em></h1><p>Tell Chapter how the day feels. We’ll bring the right kind of reading closer.</p><button class="text-link" data-action="navigate" data-page="discover">Explore the whole library <span>↗</span></button></div><div class="ritual-filters"><label><span>01 · Mood</span><select data-pref="mood">'+MOODS.map(x=>'<option '+(state.mood===x?"selected":"")+'>'+esc(x)+'</option>').join("")+'</select></label><label><span>02 · Weather</span><select data-pref="weather">'+WEATHER.map(x=>'<option '+(state.weather===x?"selected":"")+'>'+esc(x)+'</option>').join("")+'</select></label><label><span>03 · Season</span><select data-pref="season">'+seasonChoices.map(x=>'<option '+(state.season===x?"selected":"")+'>'+esc(x)+'</option>').join("")+'</select></label><label><span>04 · Soundtrack</span><select data-pref="music">'+MUSIC.map(x=>'<option '+(state.music===x?"selected":"")+'>'+esc(x)+'</option>').join("")+'</select></label><button class="ritual-submit" data-action="apply-ritual">Find my reading mood <span>↗</span></button></div></section>';
}
function readingMoodMarkup(){
 const option=(kind,value,current)=>'<button class="ritual-choice '+(value===current?"selected":"")+'" data-action="set-reading-ritual" data-kind="'+kind+'" data-value="'+esc(value)+'">'+esc(value)+(value===current?'<i aria-hidden="true">✓</i>':'')+'</button>';
 const music=["Silence","Instrumentals","Ambient","Soundtracks","With lyrics"];
 const moods=["Reflective","Hopeful","Curious","Escapist","Romantic","Adventurous","Overwhelmed","Low energy","Challenged","Inspired"];
 const weather=["Any","Sunny","Warm","Cloudy","Rainy","Cool","Windy","Snowy"];
 return '<div class="v9-ritual-dialog"><div class="ritual-intro"><span class="eyebrow">MAKE A LITTLE SPACE</span><h2>What sounds right for reading?</h2><p>Choose the feeling around your next page. Your feed shifts with you.</p><button class="close-button" data-action="close-modal" aria-label="Close reading mood">×</button></div><div class="v9-ritual-grid"><section class="v9-ritual-card music"><span class="ritual-icon" aria-hidden="true">♫</span><small>THE SOUND AROUND IT</small><h3>Music + reading</h3><p>Find a soundtrack for the page.</p><div class="ritual-choices">'+music.map(x=>option("music",x,state.music)).join("")+'</div></section><section class="v9-ritual-card feeling"><span class="ritual-icon" aria-hidden="true">✧</span><small>THE FEELING YOU NEED</small><h3>Mood + reading</h3><p>Let the story meet you where you are.</p><div class="ritual-choices">'+moods.map(x=>option("mood",x,state.mood)).join("")+'</div></section><section class="v9-ritual-card weather"><span class="ritual-icon" aria-hidden="true">☁</span><small>THE WEATHER OUTSIDE</small><h3>Weather + reading</h3><p>Choose the atmosphere around you.</p><div class="ritual-choices">'+weather.map(x=>option("weather",x,state.weather)).join("")+'</div><button class="ritual-low-mood" data-action="set-reading-ritual" data-kind="low-mood" data-value="Low energy">☾ Not in the mood? Find a gentle page.</button></section></div><p class="v9-ritual-footnote">The feed reshapes as soon as you choose.</p></div>';
}
function readingPlanMarkup(post){
  const date=new Date();
  date.setDate(date.getDate()+1);
  date.setHours(19,0,0,0);
  const dateValue=[date.getFullYear(),String(date.getMonth()+1).padStart(2,"0"),String(date.getDate()).padStart(2,"0")].join("-");
  const title=post.book_title || post.title || "A Chapter reading session";
  return '<div class="modal-heading"><div><span class="eyebrow">MAKE A LITTLE SPACE</span><h2>Put reading on the calendar.</h2><p>'+esc(title)+' — choose a time and Chapter will make an invite for your calendar.</p></div><button class="close-button" data-action="close-modal" aria-label="Close calendar form">×</button></div><form id="reading-plan-form" class="stack-form" data-post-id="'+esc(getPostId(post))+'"><div class="reading-plan-fields"><label>Day<input type="date" name="date" value="'+dateValue+'" required></label><label>Start time<input type="time" name="time" value="19:00" required></label></div><label>Reading time<select name="duration"><option value="15">15 minutes</option><option value="30" selected>30 minutes</option><option value="45">45 minutes</option><option value="60">1 hour</option></select></label><button class="primary-button full-width" type="submit">Add to calendar</button><p class="form-hint">This downloads a calendar invite you can open in Google, Apple or Outlook Calendar.</p></form>';
}
function calendarText(value){
  return String(value||"").replace(/\\/g,"\\\\").replace(/\r?\n/g,"\\n").replace(/,/g,"\\,").replace(/;/g,"\\;");
}
function calendarStamp(date){
  return date.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}Z$/,"Z");
}
function downloadReadingPlan(form){
  const post=state.posts.find(item=>getPostId(item)===String(form.dataset.postId||""));
  if(!post)return;
  const formData=new FormData(form);
  const day=String(formData.get("date")||"");
  const time=String(formData.get("time")||"19:00");
  const minutes=Math.min(120,Math.max(15,Number(formData.get("duration")||30)));
  const start=new Date(day+"T"+time+":00");
  if(!day || !time || Number.isNaN(start.getTime())){showToast("Choose a date and time first.");return;}
  const end=new Date(start.getTime()+minutes*60000);
  const summary="Reading: "+(post.book_title||post.title||"Chapter");
  const description=[post.book_author||"",post.title||"",location.origin].filter(Boolean).join(" · ");
  const ics=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Chapter//Reading Room//EN","CALSCALE:GREGORIAN","BEGIN:VEVENT","UID:"+calendarText(getPostId(post)+"-"+start.getTime()+"@chapter"),"DTSTAMP:"+calendarStamp(new Date()),"DTSTART:"+calendarStamp(start),"DTEND:"+calendarStamp(end),"SUMMARY:"+calendarText(summary),"DESCRIPTION:"+calendarText(description),"END:VEVENT","END:VCALENDAR"].join("\r\n");
  const blob=new Blob([ics],{type:"text/calendar;charset=utf-8"});
  const url=URL.createObjectURL(blob);
  const anchor=document.createElement("a");
  anchor.href=url;
  anchor.download="chapter-reading.ics";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
  closeModal();
  showToast("Reading invite ready for your calendar.");
}
function storiesRail(){
  const active=state.readerStories.filter(s=>new Date(s.expires_at).getTime()>Date.now());
  const own='<button class="story-bubble own-story" data-action="compose-story"><span class="story-ring"><span class="story-avatar">＋</span></span><small>Your story</small></button>';
  return '<section class="stories-rail"><div class="section-heading compact"><div><span class="eyebrow">AROUND THE READING ROOM</span><h2>Readers’ stories</h2></div><button class="subtle-button" data-action="compose-story">Add yours <b>＋</b></button></div><div class="story-bubbles">'+own+active.map(s=>'<button class="story-bubble" data-action="view-story" data-id="'+esc(s.id)+'"><span class="story-ring"><span class="story-avatar">'+esc(String(s.display_name||"R").slice(0,1).toUpperCase())+'</span></span><small>'+esc(s.display_name||"Reader")+'</small></button>').join("")+'</div></section>';
}
function categoryChips(active){
  const allowed=CATEGORIES.filter(c=>c!=="Erotica (18+)" || state.adultOn);
  return '<div class="category-strip">'+allowed.map(c=>'<button class="category-chip '+(active===c?"selected":"")+'" data-action="category" data-value="'+esc(c)+'">'+esc(c)+'</button>').join("")+(state.adultOn?'':'<button class="category-chip adult-chip" data-action="adult-toggle">18+ shelf</button>')+'</div>';
}
function videoFallbackPath(value){
  const url=String(value || "").trim(),path=url.split(/[?#]/)[0];
  if(path==="/d8ad03c6b4f94076fcac6210e59644d7.mp4"||path==="/public/d8ad03c6b4f94076fcac6210e59644d7.mp4")return "/public/3d682a0ea92b2f569e7dcaa7c02743ea.mp4";
  return /^\/(?!public\/)[^/?#]+\.(?:mp4|webm|mov)(?:[?#].*)?$/i.test(url) ? "/public"+url : "";
}
function postMediaMarkup(post,compact,actions){
  const items=Array.isArray(post.media_items)?post.media_items:[];
  const visuals=items.filter(item=>mediaType(item)!=="audio"), soundtrack=items.find(item=>mediaType(item)==="audio");
  const id=getPostId(post), index=Math.min(state.slideIndex[id]||0,Math.max(0,visuals.length-1));
  const soundtrackMarkup=soundtrack?'<div class="post-soundtrack"><span aria-hidden="true">♫</span><div><b>Post soundtrack</b><small>'+esc(soundtrack.name||"Reader-selected music")+'</small></div><audio controls preload="none" src="'+attr(mediaUrl(soundtrack.url))+'" aria-label="Play post soundtrack"></audio></div>':"";
  if(!visuals.length)return soundtrackMarkup;
  const curated=post.curated || post.source_kind==="curated";
  const slides=visuals.map((item,i)=>{
    const fallback=mediaType(item)==="video"?videoFallbackPath(item.url):"";
    const fallbackAttr=fallback ? ' data-v9-fallback="'+attr(fallback)+'"' : "";
    const trimTailAttr=curated&&mediaType(item)==="video" ? ' data-v9-tail-trim="2"' : "";
    const poster=mediaType(item)==="video"&&/\.(?:webp|png|jpe?g|gif)(?:[?#].*)?$/i.test(String(item.poster||""))?mediaUrl(item.poster):"/book-placeholder.svg";
    const media=mediaType(item)==="video"
      ? '<video class="post-video" data-feed-video="1" src="'+attr(mediaUrl(item.url))+'"'+fallbackAttr+trimTailAttr+' poster="'+attr(poster)+'" autoplay playsinline controls preload="metadata"></video>'
      : '<img class="post-image" loading="lazy" src="'+attr(mediaUrl(item.url))+'" alt="'+attr(item.alt || post.title || "Reading post")+'">';
    return '<div class="carousel-slide" data-slide-index="'+i+'">'+media+'</div>';
  }).join("");
  const arrows=visuals.length>1?'<button class="slide-arrow prev" data-action="slide" data-id="'+esc(id)+'" data-dir="-1" aria-label="Previous image">‹</button><button class="slide-arrow next" data-action="slide" data-id="'+esc(id)+'" data-dir="1" aria-label="Next image">›</button>':"";
  return '<div class="post-media '+(compact?"compact-media":"")+'" data-post-media="'+esc(id)+'"><div class="carousel-track" data-carousel-track="'+esc(id)+'">'+slides+'</div>'+arrows+'<div class="slide-counter" data-slide-counter="'+esc(id)+'">'+(index+1)+' / '+visuals.length+'</div><button class="media-expand" data-action="open-viewer" data-id="'+esc(id)+'" aria-label="Open full screen">⤢</button>'+(actions||"")+'</div>'+soundtrackMarkup;
}
function postActionsMarkup(id,count,comments,liked,saved,rail){
  const mode=rail?"post-actions-rail":"post-actions-footer";
  const commentText=rail?comments:comments+" notes";
  return '<footer class="post-actions '+mode+'" aria-label="Post actions"><button class="'+(liked?"is-active":"")+'" data-action="like" data-id="'+esc(id)+'" aria-label="Like this reading moment" title="Like"><span>'+(liked?"♥":"♡")+'</span><b>'+count+'</b></button><button data-action="comments" data-id="'+esc(id)+'" aria-label="Open margin notes" title="Comment"><span>▤</span><b>'+commentText+'</b></button><button data-action="share" data-id="'+esc(id)+'" aria-label="Share this reading moment" title="Share"><span>↗</span><b>'+(rail?"":"Share")+'</b></button><button class="'+(saved?"is-active":"")+'" data-action="bookmark" data-id="'+esc(id)+'" aria-label="'+(saved?"Remove from saved":"Save this reading moment")+'" title="Save"><span>'+(saved?"▣":"▱")+'</span><b>'+(rail?"":"Save")+'</b></button><button data-action="add-sticky-note" data-id="'+esc(id)+'" aria-label="Add a sticky note" title="Add a sticky note"><span>✎</span><b>'+(rail?"":"Note")+'</b></button><button class="post-more" data-action="post-options" data-id="'+esc(id)+'" aria-label="More post options" title="More">···</button></footer>';
}
function postCard(post,compact){
  const id=getPostId(post), items=Array.isArray(post.media_items)?post.media_items:[];
  const count=post.post_likes && post.post_likes[0] && post.post_likes[0].count || post.like_count || 0;
  const comments=post.post_comments && post.post_comments[0] && post.post_comments[0].count || post.comment_count || 0;
  const liked=state.liked.has(id), saved=state.bookmarked.has(id);
  const creator=post.creator_label || post.display_name || "Chapter reader";
  const isCurated=post.curated || post.source_kind==="curated";
  const canFollow=Boolean(post.user_id && getUser() && String(post.user_id)!==String(getUser().id));
  const followButton=canFollow ? '<button class="follow-reader" data-action="follow" data-id="'+esc(post.user_id)+'">'+(state.followed.has(String(post.user_id))?"Following":"+ Follow")+"</button>" : "";
  const hot=post.hot_take || "A passage can stay with you long after the page is closed.";
  const book=post.book_title ? '<button class="post-book" data-action="book-search" data-value="'+esc(post.book_title)+'"><span class="book-glyph">▤</span><span><small>FROM THE SHELF</small><b>'+esc(post.book_title)+'</b><em>'+esc(post.book_author || "Book details")+'</em></span><span class="book-open">↗</span></button>' : "";
  const tags=(post.tags||[]).slice(0,3).map(t=>'<span class="tag">#'+esc(t)+'</span>').join("");
  const hasMedia=items.some(item=>mediaType(item)!=="audio");
  const hasVideo=items.some(item=>mediaType(item)==="video");
  const actions=postActionsMarkup(id,count,comments,liked,saved,hasMedia);
  const readingActions=post.book_title ? '<div class="post-reading-actions" aria-label="Reading actions"><button class="reading-shelf-button" data-action="add-post-book" data-id="'+esc(id)+'"><span aria-hidden="true">▤</span><b>Add to shelf</b></button><button class="reading-calendar-button" data-action="plan-reading" data-id="'+esc(id)+'"><span aria-hidden="true">◷</span><b>Add to calendar</b></button></div>' : "";
  const copy=hasVideo
    ? '<div class="post-copy video-post-copy"><div class="video-copy-main"><h3>'+esc(post.title || "A reading moment")+'</h3>'+(post.body?'<p>'+esc(post.body)+'</p>':"")+'</div>'+book+'<div class="hot-take"><span>CHAPTER HOT TAKE</span><p>'+esc(hot)+'</p></div></div>'
    : '<div class="post-copy">'+(post.body?'<p>'+esc(post.body)+'</p>':"")+book+'<div class="hot-take"><span>CHAPTER HOT TAKE</span><p>'+esc(hot)+'</p></div><div class="post-tags">'+tags+'</div></div>';
  return '<article class="post-card '+(hasVideo?"post-video-card":"")+'" data-post-card="'+esc(id)+'"><header class="post-header"><span class="reader-avatar">'+esc(String(creator).slice(0,1).toUpperCase())+'</span><span class="creator-meta"><b>'+esc(creator)+'</b><small>'+esc(post.creator_handle || (isCurated ? "Chapter collection" : "@reader"))+' · '+timeAgo(post.created_at)+'</small></span>'+followButton+'<span class="post-category">'+esc(post.category || "Reading life")+'</span></header><button class="post-title-button" data-action="open-viewer" data-id="'+esc(id)+'"><h3>'+esc(post.title || "A reading moment")+'</h3></button>'+postMediaMarkup(post,compact,hasMedia?actions:"")+readingActions+copy+(hasMedia?"":actions)+stickyNoteMarkup(post)+'</article>';
}
function feedBlock(limit,compact){
  const list=visiblePosts().slice(0,limit || 30);
  return list.length?'<div class="post-grid '+(compact?"compact-grid":"")+'">'+list.map(p=>postCard(p,compact)).join("")+'</div>':'<div class="empty-state"><span>✧</span><h3>No stories in this corner yet.</h3><p>Try another category or share the first reading moment.</p><button class="primary-button" data-action="compose">Write a post</button></div>';
}
function homePage(){
  return v9HomePage({posts:visiblePosts(),postCard,feedMode:state.feedMode,mood:state.mood});
}
function trendingPage(){return v9TrendingPage({posts:visiblePosts(),postCard});}
function soundPage(){return v9SoundPage({readerName:displayName()});}
function storyPage(){
  return '<section class="page-intro"><span class="eyebrow">THE VISUAL READING ROOM</span><h1>Stories, <em>in every format.</em></h1><p>Swipe through passages, book moments, reading videos and the things readers want to talk about.</p><div class="stories-filter-row">'+categoryChips(state.category)+'<button class="adult-toggle '+(state.adultOn?"on":"")+'" data-action="adult-toggle">'+(state.adultOn?"18+ on":"18+ category")+'</button></div></section><div class="immersive-feed">'+visiblePosts().map(p=>'<section class="immersive-post" data-post-card="'+esc(getPostId(p))+'">'+postCard(p,true)+'</section>').join("")+'</div>';
}
function discoverPage(){
  const prompts=["African literature","modern philosophy","women authors","short stories","contemporary romance","psychology of relationships"];
  const communityResults=state.searchQuery.trim()?'<section class="discovery-section"><div class="section-heading"><div><span class="eyebrow">CHAPTER COMMUNITY</span><h2>Posts and reading moments</h2></div></div>'+feedBlock(8,true)+'</section>':"";
  return '<section class="page-intro"><span class="eyebrow">OPEN LIBRARY + CHAPTER COMMUNITY</span><h1>Search for <em>your next book.</em></h1><p>Search by title, author, ISBN or a subject. Chapter searches the public library and the conversations happening in the reading room.</p></section><section class="catalogue-panel"><form id="book-search-form" class="catalogue-search"><span>⌕</span><input id="book-search-input" value="'+esc(state.searchQuery)+'" placeholder="Title, author, ISBN or subject"><button class="primary-button" type="submit">Search Chapter</button></form><div class="catalogue-hints">'+prompts.map(q=>'<button data-action="search-recommend" data-value="'+esc(q)+'">'+esc(q)+'</button>').join("")+'</div><div id="book-results" class="book-results">'+(state.searchResults.length?bookResultsMarkup():'<div class="empty-state compact-empty"><span>⌕</span><h3>Search a world of books.</h3><p>Find editions, formats and publication details from Open Library.</p></div>')+'</div></section>'+communityResults+'<section class="discovery-section"><div class="section-heading"><div><span class="eyebrow">BROWSE BY SHELF</span><h2>Start with a category</h2></div></div>'+categoryChips(state.category)+'<div class="discovery-note"><div><b>Reading begins in different places.</b><p>Follow a mood, a genre, an author or a friend’s recommendation. Chapter brings the library and the reading community together.</p></div><button class="primary-button" data-action="navigate" data-page="stories">Explore stories ↗</button></div></section>';
}
function bookResultsMarkup(){
  return state.searchResults.map((doc,i)=>'<article class="book-result"><img loading="lazy" src="'+esc(coverUrl(doc,"M"))+'" alt=""><div class="book-result-copy"><b>'+esc(doc.title)+'</b><small>'+esc((doc.author_name||["Author not listed"]).slice(0,3).join(", "))+(doc.first_publish_year?" · "+doc.first_publish_year:"")+'</small><small>'+Number(doc.edition_count||0)+' listed editions</small><button class="text-link" data-action="select-book" data-index="'+i+'">Choose an edition <span>↗</span></button></div><button class="add-queue" data-action="add-queue" data-index="'+i+'">＋ Queue</button></article>').join("");
}
function shelfPage(){
  const items=state.shelf.filter(b=>state.shelfFilter==="All books" || b.status===state.shelfFilter || b.custom_shelf===state.shelfFilter);
  const filters=["All books",...SHELF_STATUSES,...state.customShelves.map(x=>x.name)];
  return '<section class="page-intro"><span class="eyebrow">YOUR PERSONAL LIBRARY</span><h1>Your shelf, <em>your story.</em></h1><p>Everything you want to read, are reading, have finished or want to return to.</p><div class="shelf-actions"><button class="primary-button" data-action="navigate" data-page="discover">＋ Add a book</button><button class="secondary-button" data-action="new-shelf">＋ New shelf</button><div class="view-switch"><button class="'+(state.shelfView==="grid"?"active":"")+'" data-action="shelf-view" data-value="grid">▦</button><button class="'+(state.shelfView==="list"?"active":"")+'" data-action="shelf-view" data-value="list">☷</button></div></div></section><div class="shelf-tabs">'+filters.map(x=>'<button class="'+(state.shelfFilter===x?"active":"")+'" data-action="shelf-filter" data-value="'+esc(x)+'">'+esc(x)+'</button>').join("")+'</div><div class="shelf-grid '+(state.shelfView==="list"?"list-view":"")+'">'+(items.length?items.map(bookShelfCard).join(""):'<div class="empty-state"><span>▤</span><h3>Your shelf is waiting.</h3><p>Search a title and save it to your personal library.</p><button class="primary-button" data-action="navigate" data-page="discover">Find a book</button></div>')+'</div>';
}
function bookShelfCard(book){
  const edition=[book.format,book.pages?book.pages+" pages":"",book.publication_year,book.publisher].filter(Boolean).join(" · ");
  return '<article class="shelf-book"><img loading="lazy" src="'+esc(book.cover_url||"/book-placeholder.svg")+'" alt=""><div class="shelf-book-copy"><b>'+esc(book.title)+'</b><small>'+esc(book.author||"Author not listed")+'</small>'+(edition?'<small class="edition-meta">'+esc(edition)+'</small>':"")+'<span class="status-pill">'+esc(book.custom_shelf || book.status)+'</span><div class="progress-line"><i style="width:'+Number(book.progress||0)+'%"></i></div><small>'+Number(book.progress||0)+'% read</small><div class="shelf-book-actions"><select data-action="book-status" data-id="'+esc(book.id)+'">'+SHELF_STATUSES.map(s=>'<option '+(book.status===s?"selected":"")+'>'+esc(s)+'</option>').join("")+'</select><button class="text-link" data-action="book-note" data-id="'+esc(book.id)+'">Notes, rating & shelf</button></div></div></article>';
}
function clubsPage(){
  return '<section class="page-intro"><span class="eyebrow">READ TOGETHER</span><h1>Find your <em>reading people.</em></h1><p>Make a quiet reading room, start a group read, or invite a friend into a conversation.</p><button class="primary-button" data-action="create-club">＋ Create a club</button></section><div class="community-grid">'+(state.clubs.length?state.clubs.map(c=>'<article class="community-card"><span class="eyebrow">READING CLUB</span><h3>'+esc(c.name)+'</h3><p>'+esc(c.description||"A space for readers to share books and ideas.")+'</p><small>'+esc(c.visibility||"public")+' · '+Number(c.club_members && c.club_members[0] && c.club_members[0].count || 0)+' readers</small><button class="primary-button" data-action="join-club" data-id="'+esc(c.id)+'">Join club</button></article>').join(""):'<div class="empty-state"><span>◌</span><h3>Clubs begin with a book and a question.</h3><p>Create a space around a genre, a monthly read or a shared interest.</p><button class="primary-button" data-action="create-club">Create the first club</button></div>')+'</div>';
}
function challengesPage(){
  return '<section class="page-intro"><span class="eyebrow">READING, AT YOUR PACE</span><h1>Small goals. <em>New worlds.</em></h1><p>Join a community challenge or build one that fits your reading life.</p><button class="primary-button" data-action="create-challenge">＋ Create a challenge</button></section><div class="community-grid">'+(state.challenges.length?state.challenges.map(c=>'<article class="community-card challenge-card"><span class="eyebrow">COMMUNITY CHALLENGE</span><h3>'+esc(c.title)+'</h3><p>'+esc(c.description||"A gentle invitation to read a little more.")+'</p><div class="challenge-target"><b>'+Number(c.target_value||10)+'</b><small>'+(c.target_type==="pages"?"pages":c.target_type==="books"?"books":"minutes")+' goal</small></div><div class="challenge-actions"><button class="primary-button" data-action="join-challenge" data-id="'+esc(c.id)+'">Join challenge</button><button class="secondary-button" data-action="challenge-progress" data-id="'+esc(c.id)+'">Log progress +10</button></div></article>').join(""):'<div class="empty-state"><span>✧</span><h3>A challenge can be as simple as ten pages.</h3><p>Set a realistic goal. Invite readers. Celebrate the pages you finish.</p><button class="primary-button" data-action="create-challenge">Create a reading challenge</button></div>')+'</div>';
}
function profilePage(){
  const user=getUser();
  return '<section class="page-intro"><span class="eyebrow">YOUR READING IDENTITY</span><h1>A life in <em>chapters.</em></h1><p>Your profile holds your shelves, the books that shaped you and the reading notes you choose to share.</p></section><section class="profile-card"><div class="profile-avatar large">'+esc(displayName().slice(0,1).toUpperCase())+'</div><div><h2>'+esc(displayName())+'</h2><p>'+(user && user.email ? esc(user.email) : user && user.phone ? esc(user.phone) : "Browsing Chapter as a guest")+'</p><div class="profile-stats"><span><b>'+state.shelf.length+'</b><small>on shelf</small></span><span><b>'+state.shelf.filter(b=>b.status==="Read").length+'</b><small>read</small></span><span><b>'+state.posts.filter(p=>p.user_id===user?.id).length+'</b><small>posts</small></span></div></div><div class="profile-controls">'+(user?'<button class="secondary-button" data-action="sign-out">Sign out</button>':'<button class="primary-button" data-action="auth">Join Chapter</button>')+'<button class="secondary-button" data-action="theme-cycle">◐ Theme: '+esc(state.theme)+'</button></div></section><section class="preferences-card"><span class="eyebrow">YOUR READING PREFERENCES</span><h3>Make Chapter feel like yours.</h3><p>These choices guide discovery. They are optional, editable and never a diagnosis.</p>'+ritualMarkup()+'</section>';
}
function viewerMarkup(post){
  const items=(post && post.media_items || []).filter(item=>mediaType(item)!=="audio");
  const index=post ? state.slideIndex[getPostId(post)] || 0 : 0;
  const item=items[index] || {};
  const media=mediaType(item)==="video" ? '<video src="'+attr(mediaUrl(item.url))+'" data-feed-video="1" controls autoplay playsinline class="viewer-video"></video>' : '<img src="'+attr(mediaUrl(item.url))+'" class="viewer-image" alt="'+attr(item.alt||post.title)+'">';
  return '<div class="viewer-backdrop" data-action="close-viewer"><div class="viewer-shell"><button class="viewer-close" data-action="close-viewer">×</button><div class="viewer-media-wrap">'+media+(items.length>1?'<button class="viewer-arrow left" data-action="slide" data-id="'+esc(getPostId(post))+'" data-dir="-1">‹</button><button class="viewer-arrow right" data-action="slide" data-id="'+esc(getPostId(post))+'" data-dir="1">›</button>':'')+'</div><aside class="viewer-caption"><span class="eyebrow">'+esc(post.category||"READING MOMENT")+'</span><h2>'+esc(post.title||"A reading moment")+'</h2><p>'+esc(post.hot_take||post.body||"")+'</p><small>'+esc(post.creator_label||"Chapter reader")+' · '+esc(post.book_title||"")+'</small><div class="viewer-actions"><button data-action="like" data-id="'+esc(getPostId(post))+'">♡ Like</button><button data-action="comments" data-id="'+esc(getPostId(post))+'">◌ Discuss</button><button data-action="share" data-id="'+esc(getPostId(post))+'">↗ Share</button><button data-action="bookmark" data-id="'+esc(getPostId(post))+'">▱ Save</button></div></aside></div></div>';
}
function authMarkup(message){
  return '<div class="modal-heading"><div><span class="eyebrow">WELCOME TO CHAPTER</span><h2>Your reading life, together.</h2><p>'+esc(message||"Browse freely. Join when you're ready to save, post or connect.")+'</p></div><button class="close-button" data-action="close-modal">×</button></div><div class="auth-tabs"><button class="'+(state.authMode==="email"?"active":"")+'" data-action="auth-mode" data-value="email">Email</button><button class="'+(state.authMode==="phone"?"active":"")+'" data-action="auth-mode" data-value="phone">Phone</button></div><button class="google-button" data-action="google-auth"><b>G</b> Continue with Google</button><div class="or-divider"><span>or continue with</span></div><form id="auth-form" class="stack-form"><label>'+ (state.authMode==="email"?"Email address":"Phone number") +'<input name="identity" type="'+(state.authMode==="email"?"email":"tel")+'" required placeholder="'+(state.authMode==="email"?"you@example.com":"+254 7xx xxx xxx")+'"></label>'+(state.authMode==="email"?'<label>Password<input name="password" type="password" minlength="8" required placeholder="At least 8 characters"></label><label>Display name<input name="display_name" maxlength="50" placeholder="How should readers know you?"></label>':'<p class="form-hint">We’ll send a one-time verification code by SMS.</p>'+(state.authPhoneStep?'<label>Verification code<input name="otp" inputmode="numeric" autocomplete="one-time-code" required placeholder="Enter the code"></label>':""))+'<button class="primary-button full-width" type="submit">'+(state.authMode==="phone"?(state.authPhoneStep?"Verify and join":"Send code"):"Continue with email")+'</button><p class="form-hint" id="auth-error"></p></form>'+(state.authMode==="email"?'<button class="text-link" data-action="auth-toggle">'+(state.authTab==="signup"?"Already have an account? Sign in":"New to Chapter? Create an account")+'</button>':"")+'<p class="fine-print">By continuing, you agree to keep Chapter thoughtful: respect creators, tag mature work honestly and share only what you have permission to publish.</p>';
}
function categorySelect(value){
  return '<select name="category">'+CATEGORIES.filter(c=>c!=="All").map(c=>'<option '+(value===c?"selected":"")+'>'+esc(c)+'</option>').join("")+'</select>';
}
function composerMarkup(mode){
  state.postMode=mode || "post";
  return '<div class="modal-heading"><div><span class="eyebrow">'+(state.postMode==="story"?"24-HOUR READER STORY":"CHAPTER COMMUNITY")+'</span><h2>'+(state.postMode==="story"?"Share a story":"Share a reading moment")+'</h2><p>Text, a photograph, a video, a passage or a book worth talking about.</p></div><button class="close-button" data-action="close-modal">×</button></div><form id="post-form" class="stack-form"><div class="v9-composer-tools"><button type="button" class="v9-tool-button" data-v9-action="photo"><span>▧</span><b>Photo</b><small>Tap to capture</small></button><button type="button" class="v9-tool-button v9-record-tool" data-v9-action="camera"><span>●</span><b>Hold for video</b><small>Press and hold</small></button><button type="button" class="v9-tool-button" data-v9-action="handwriting"><span>✎</span><b>Handwriting</b><small>Scan and transcribe</small></button><button type="button" class="v9-tool-button" data-v9-action="gallery"><span>▤</span><b>Gallery</b><small>Choose media</small></button></div><input id="video-capture" type="file" accept="video/*" capture="environment" hidden><input id="handwriting-media" type="file" accept="image/*" hidden><label>Title<input name="title" maxlength="140" placeholder="Give this moment a title"></label><label>Your words<textarea name="body" maxlength="3000" rows="4" placeholder="What stayed with you? What would you tell another reader?"></textarea></label><label>Book (optional)<input name="book_title" placeholder="Title of the book"><input name="book_author" placeholder="Author"></label><label>Chapter category'+categorySelect("Personal growth")+'</label><label>Chapter hot take<textarea name="hot_take" rows="2" maxlength="500" placeholder="What is your take?"></textarea></label><div class="upload-options"><label class="upload-picker"><span class="upload-symbol">◉</span><span><b>Take a photo or video</b><small>Open the camera on a supported device.</small></span><input id="camera-media" type="file" accept="image/*,video/*" capture="environment"></label><label class="upload-picker"><span class="upload-symbol">▧</span><span><b>Choose from gallery</b><small>Select photos or videos. Multiple photos become one swipeable post.</small></span><input id="post-media" name="media" type="file" accept="image/*,video/*" multiple></label></div><label class="upload-picker music-upload-picker"><span class="upload-symbol">♫</span><span><b>Add a soundtrack (optional)</b><small>Choose an audio file to play with this post.</small></span><input id="post-music" name="music" type="file" accept="audio/*"></label><div id="media-preview" class="media-preview"></div><div class="form-row"><label>Season<select name="season">'+SEASONS.filter(x=>x!=="Any").map(x=>'<option '+(state.season===x?"selected":"")+'>'+x+'</option>').join("")+'</select></label><label>Mood<select name="mood">'+MOODS.map(x=>'<option '+(state.mood===x?"selected":"")+'>'+x+'</option>').join("")+'</select></label></div><label class="check-line"><input type="checkbox" name="adult_only"> This is mature content (18+). It will be hidden unless a reader opts in.</label><button class="primary-button full-width" type="submit">'+(state.postMode==="story"?"Publish story":"Publish to Chapter")+'</button><p class="form-hint" id="post-error"></p></form>';
}
function commentsMarkup(post){
  return '<div class="modal-heading"><div><span class="eyebrow">THE READING ROOM</span><h2>Leave a margin note.</h2><p>'+esc(post.title||post.book_title||"A Chapter post")+'</p></div><button class="close-button" data-action="close-modal">×</button></div><div id="comments-list" class="comments-list"><div class="loading-line">Loading conversation…</div></div><form id="comment-form" class="comment-form"><input name="body" maxlength="1000" required placeholder="Write a quote, thought or sticky note…"><button class="primary-button" type="submit">Send</button></form>';
}
function filterPosts(){
  let posts=visiblePosts();
  if(state.feedMode==="Clubs") posts=posts.filter(p=>p.club_id);
  return posts;
}
function render(){
  setTheme();
  const view=state.page==="home"?homePage():state.page==="trending"?trendingPage():state.page==="sound"?soundPage():state.page==="stories"?storyPage():state.page==="discover"?discoverPage():state.page==="shelf"?shelfPage():state.page==="clubs"?clubsPage():state.page==="challenges"?challengesPage():profilePage();
  const app=$("#chapter-app");
  app.innerHTML=shell(view);
  if(state.viewer){
    const post=state.posts.find(p=>getPostId(p)===String(state.viewer));
    if(post) $("#modal-root").innerHTML=viewerMarkup(post);
  }
  v9AfterRender({page:state.page});
}
function go(page){
  state.page=page; state.viewer=null; state.storyViewer=null; closeModal();
  render(); window.scrollTo({top:0,behavior:"smooth"});
}
async function loadPosts(){
  try{
    const rows=await selectRows("posts","select=*,post_likes(count),post_comments(count)&visibility=eq.public&status=eq.published&order=created_at.desc&limit=80");
    const byId=new Map((rows||[]).map(p=>[String(p.id),p]));
    const merged=SEED_POSTS.filter(p=>!byId.has(getPostId(p))).concat(rows||[]);
    state.posts=merged;
  }catch{
    state.posts=SEED_POSTS.slice();
  }
  render();
}
async function loadShelf(){
  if(!getUser()) return;
  const results=await Promise.all([
    selectRows("shelf_items","select=*&user_id=eq."+encodeURIComponent(getUser().id)+"&order=updated_at.desc&limit=200").catch(()=>[]),
    selectRows("custom_shelves","select=*&user_id=eq."+encodeURIComponent(getUser().id)+"&order=name.asc").catch(()=>[])
  ]);
  state.shelf=results[0]||[];state.customShelves=results[1]||[];
}
async function loadSocialState(){
  if(!getUser()) return;
  const uid=getUser().id;
  const [likes,saves,follows,prefs,profile]=await Promise.all([
    selectRows("post_likes","select=post_id&user_id=eq."+uid).catch(()=>[]),
    selectRows("post_bookmarks","select=post_id&user_id=eq."+uid).catch(()=>[]),
    selectRows("follows","select=following_id&follower_id=eq."+uid).catch(()=>[]),
    selectRows("user_preferences","select=*&user_id=eq."+uid+"&limit=1").catch(()=>[]),
    selectRows("profiles","select=*&id=eq."+uid+"&limit=1").catch(()=>[])
  ]);
  state.liked=new Set((likes||[]).map(x=>String(x.post_id)));
  state.bookmarked=new Set((saves||[]).map(x=>String(x.post_id)));
  state.followed=new Set((follows||[]).map(x=>String(x.following_id)));
  state.profile=profile && profile[0] || null;
  if(prefs && prefs[0]){
    state.mood=prefs[0].mood || state.mood; state.weather=prefs[0].weather || state.weather;
    state.season=prefs[0].season || state.season; state.music=prefs[0].music || state.music;
    state.adultOn=Boolean(prefs[0].adult_content_enabled);
  }
}
async function loadCommunity(){
  const uid=getUser() && getUser().id;
  const tasks=[
    selectRows("reading_clubs","select=*,club_members(count)&visibility=eq.public&order=created_at.desc&limit=40").catch(()=>[]),
    selectRows("reading_challenges","select=*,challenge_members(count)&status=eq.open&order=created_at.desc&limit=40").catch(()=>[]),
    selectRows("reader_stories","select=*,reader_story_slides(*)&expires_at=gt."+encodeURIComponent(new Date().toISOString())+"&visibility=eq.public&order=created_at.desc&limit=40").catch(()=>[])
  ];
  const result=await Promise.all(tasks);
  state.clubs=result[0] || []; state.challenges=result[1] || []; state.readerStories=result[2] || [];
}
function visiblePosts(){
  let list=state.posts.slice();
  if(state.category!=="All") list=list.filter(p=>String(p.category||"").toLowerCase()===state.category.toLowerCase());
  if(state.searchQuery.trim()){
    const q=state.searchQuery.toLowerCase();
    list=list.filter(p=>[p.title,p.body,p.book_title,p.book_author,p.category,p.creator_label].join(" ").toLowerCase().includes(q));
  }
  if(state.feedMode==="Following" && getUser()) list=list.filter(p=>state.followed.has(String(p.user_id)));
  if(state.feedMode==="For you"){
    const matches=(tags,value)=>Array.isArray(tags)&&tags.some(tag=>String(tag).toLowerCase()===String(value).toLowerCase());
    const score=post=>{
      const moodFit=matches(post.mood_tags,state.mood)?10:0;
      const seasonFit=state.season!=="Any"&&matches(post.season_tags,state.season)?2:0;
      const weatherFit=state.weather!=="Any"&&matches(post.weather_tags,state.weather)?1:0;
      const musicFit=state.music!=="Any"&&matches(post.music_tags,state.music)?1:0;
      const created=Date.parse(post.created_at||"");
      const ageDays=Number.isFinite(created)?Math.max(0,(Date.now()-created)/86400000):30;
      const freshness=Math.max(0,1.4-Math.log1p(ageDays)/Math.log(31)*1.4);
      const hasVideo=Array.isArray(post.media_items)&&post.media_items.some(item=>mediaType(item)==="video");
      return moodFit+seasonFit+weatherFit+musicFit+freshness+(hasVideo?0.35:0);
    };
    list.sort((a,b)=>score(b)-score(a)||String(getPostId(a)).localeCompare(String(getPostId(b))));
  }
  return list.filter(p=>state.adultOn || !p.adult_only);
}
async function addBook(book,status){
  if(!requireAuth("Adding a book")) return;
  try{
    await upsertRow("shelf_items",{
      user_id:getUser().id,source_key:book.source_key || book.work_key || book.key || book.title,
      work_key:book.work_key || book.key || null,title:book.title,author:book.author || "Author not listed",
      cover_url:book.cover_url || null,status:status || "Want to read",progress:0,isbn:book.isbn || null,
      publication_year:book.publication_year || null,publisher:book.publisher || null,format:book.format || null,
      pages:book.pages || null,notes:"",personal_rating:null
    },"user_id,source_key");
    await loadShelf(); closeModal(); showToast("Added to your shelf."); render();
  }catch(e){showToast(e.message);}
}
function openAuth(mode,message){
  state.authMode=mode || "email"; state.authPhoneStep=false; state.authTab="signin";
  openModal(authMarkup(message),false);
}
function openComposer(mode){
  if(!requireAuth("Posting")) return;
  state.postMode=mode || "post";
  openModal(composerMarkup(state.postMode),true);
}
function openBookEdition(doc,index){
  state.selectedBook=doc; state.editions=[];
  const modal='<div class="modal-heading"><div><span class="eyebrow">OPEN LIBRARY EDITIONS</span><h2>'+esc(doc.title)+'</h2><p>Choose the edition that matches your copy.</p></div><button class="close-button" data-action="close-modal">×</button></div><div id="edition-list" class="edition-list"><div class="loading-line">Looking up editions…</div></div>';
  openModal(modal,true);
  getEditions(doc.key).then(eds=>{
    state.editions=eds;
    const root=$("#edition-list");
    if(!root) return;
    root.innerHTML=eds.length?eds.map((e,i)=>'<article class="edition-option"><div><b>'+esc(e.title || doc.title)+'</b><small>'+esc((e.publishers || []).slice(0,2).join(", ") || "Publisher not listed")+' · '+esc(e.publish_date || "Date not listed")+'</small><small>'+esc(e.physical_format || e.physical_format_detail || "Format not listed")+(e.number_of_pages?" · "+e.number_of_pages+" pages":"")+'</small><small>'+esc((e.isbn_13 || e.isbn_10 || []).slice(0,2).join(" · ") || "ISBN not listed")+'</small></div><button class="secondary-button" data-action="save-edition" data-index="'+i+'">Add this copy</button></article>').join(""):'<div class="empty-state"><h3>No separate editions listed.</h3><button class="primary-button" data-action="save-work">Add available book record</button></div>';
  }).catch(err=>{const root=$("#edition-list");if(root)root.innerHTML='<p class="error-text">'+esc(err.message)+'</p><button class="primary-button" data-action="save-work">Add available book record</button>';});
}
async function searchCatalogue(query){
  state.searchQuery=query; state.searchResults=[];
  const root=$("#book-results");
  if(root) root.innerHTML='<div class="loading-line">Searching the Open Library catalogue…</div>';
  try{
    state.searchResults=await searchBooks(query);
    if(root) root.innerHTML=state.searchResults.length?bookResultsMarkup():'<div class="empty-state compact-empty"><h3>No matching editions found.</h3><p>Try the title, author or ISBN.</p></div>';
  }catch(e){if(root)root.innerHTML='<p class="error-text">'+esc(e.message)+'</p>';}
}
async function toggleLike(id){
  if(!requireAuth("Liking a post")) return;
  const key=String(id),was=state.liked.has(key);
  if(was) state.liked.delete(key); else state.liked.add(key);
  render();
  try{
    if(was) await deleteRows("post_likes","post_id=eq."+encodeURIComponent(key)+"&user_id=eq."+getUser().id);
    else await insertRow("post_likes",{post_id:key,user_id:getUser().id});
  }catch(e){if(was)state.liked.add(key);else state.liked.delete(key);showToast(e.message);render();}
}
async function toggleBookmark(id){
  if(!requireAuth("Saving a post")) return;
  const key=String(id),was=state.bookmarked.has(key);
  if(was) state.bookmarked.delete(key); else state.bookmarked.add(key);
  render();
  try{
    if(was) await deleteRows("post_bookmarks","post_id=eq."+encodeURIComponent(key)+"&user_id=eq."+getUser().id);
    else await insertRow("post_bookmarks",{post_id:key,user_id:getUser().id});
    showToast(was?"Removed from saved posts.":"Saved to your reading list.");
  }catch(e){if(was)state.bookmarked.add(key);else state.bookmarked.delete(key);showToast(e.message);render();}
}
async function toggleFollow(id){
  if(!requireAuth("Following a reader")) return;
  const key=String(id); if(key===getUser().id) return;
  const was=state.followed.has(key);
  if(was)state.followed.delete(key);else state.followed.add(key);
  render();
  try{
    if(was) await deleteRows("follows","follower_id=eq."+getUser().id+"&following_id=eq."+key);
    else await insertRow("follows",{follower_id:getUser().id,following_id:key});
  }catch(e){if(was)state.followed.add(key);else state.followed.delete(key);showToast(e.message);render();}
}
async function openComments(id){
  const post=state.posts.find(p=>getPostId(p)===String(id));
  if(!post) return;
  state.commentsFor=String(id);
  openModal(commentsMarkup(post),false);
  const root=$("#comments-list");
  try{
    const rows=await selectRows("post_comments","select=*&post_id=eq."+encodeURIComponent(id)+"&order=created_at.asc&limit=100");
    if(root)root.innerHTML=rows.length?rows.map(c=>'<article class="comment-item"><span class="reader-avatar">'+esc(String(c.display_name||"R").slice(0,1).toUpperCase())+'</span><div><b>'+esc(c.display_name||"Reader")+'</b><small>'+timeAgo(c.created_at)+'</small><p>'+esc(c.body)+'</p></div></article>').join(""):'<div class="empty-state compact-empty"><p>Be the first to respond with a thoughtful take.</p></div>';
  }catch(e){if(root)root.innerHTML='<p class="error-text">'+esc(e.message)+'</p>';}
}
async function publishPost(form){
  const errorRoot=$("#post-error");
  if(!requireAuth("Publishing")) return;
  const fd=new FormData(form), files=Array.from(state.pendingFiles);
  if(fd.get("adult_only") && !state.adultOn){const er=$("#post-error");if(er)er.textContent="Turn on the 18+ shelf first. Mature posts stay hidden for readers who have not opted in.";return;}
  const body=String(fd.get("body")||"").trim();
  if(!body && !files.length){if(errorRoot)errorRoot.textContent="Write a thought or add a photo/video.";return;}
  const button=$('button[type="submit"]',form); if(button){button.disabled=true;button.textContent="Publishing…";}
  try{
    const uploads=[];
    for(const file of files){
      const result=await uploadMedia(file);
      uploads.push({type:result.type,url:result.url,name:result.name,alt:fd.get("title") || file.name});
    }
    const title=String(fd.get("title")||"").trim() || (fd.get("book_title") ? "A thought about "+fd.get("book_title") : "A reading moment");
    const visualUploads=uploads.filter(x=>x.type!=="audio");
    const mediaKind=visualUploads.some(x=>x.type==="video")?"video":visualUploads.length>1?"carousel":visualUploads.length?"photo":"reading-note";
    const user=getUser(), profile=state.profile || {};
    const post=await insertRow("posts",{
      user_id:user.id,body:body || "Shared a moment from my reading life.",post_type:mediaKind,visibility:"public",
      status:"published",source_kind:"reader",creator_label:profile.display_name || displayName(),
      creator_handle:profile.username ? "@"+profile.username : "",title,category:fd.get("adult_only")?"Erotica (18+)":fd.get("category"),
      book_title:String(fd.get("book_title")||"").trim() || null,book_author:String(fd.get("book_author")||"").trim() || null,
      hot_take:String(fd.get("hot_take")||"").trim() || null,media_items:uploads,adult_only:Boolean(fd.get("adult_only")),
      mood_tags:[String(fd.get("mood")||state.mood)],season_tags:[String(fd.get("season")||state.season)],
      weather_tags:[state.weather],music_tags:[state.music]
    });
    state.posts=[post,...state.posts.filter(p=>getPostId(p)!==getPostId(post))];
    closeModal();state.page=state.postMode==="story"?"stories":"home";render();showToast("Published to Chapter.");
    await loadPosts();
  }catch(e){if(errorRoot)errorRoot.textContent=e.message;else showToast(e.message);if(button){button.disabled=false;button.textContent="Publish to Chapter";}}
}
async function publishStory(form){
  if(!requireAuth("Publishing a story")) return;
  const fd=new FormData(form), files=Array.from(state.pendingFiles);
  if(!files.length){$("#post-error").textContent="Add at least one photo or video to your story.";return;}
  try{
    const uploads=[]; for(const file of files){const result=await uploadMedia(file);uploads.push({type:result.type,url:result.url,caption:String(fd.get("title")||"")});}
    const story=await insertRow("reader_stories",{user_id:getUser().id,display_name:displayName(),caption:String(fd.get("body")||"").trim(),visibility:"public",expires_at:new Date(Date.now()+86400000).toISOString()});
    for(let i=0;i<uploads.length;i++) await insertRow("reader_story_slides",{story_id:story.id,user_id:getUser().id,media_url:uploads[i].url,media_type:uploads[i].type,caption:uploads[i].caption,slide_order:i});
    await loadCommunity();closeModal();render();showToast("Your 24-hour story is live.");
  }catch(e){$("#post-error").textContent=e.message;}
}
async function changeShelfStatus(id,status){
  if(!requireAuth("Updating your shelf")) return;
  const book=state.shelf.find(x=>String(x.id)===String(id));
  try{
    await patchRows("shelf_items","id=eq."+encodeURIComponent(id)+"&user_id=eq."+getUser().id,{status,progress:status==="Read"?100:status==="Re-reading"?0:book && book.progress || 0,updated_at:new Date().toISOString()});
    await loadShelf();render();
  }catch(e){showToast(e.message);}
}
function openBookNote(id){
  const book=state.shelf.find(x=>String(x.id)===String(id)); if(!book)return;
  const shelfOptions=state.customShelves.map(x=>'<option value="'+esc(x.name)+'" '+(book.custom_shelf===x.name?"selected":"")+'>'+esc(x.name)+'</option>').join("");
  openModal('<div class="modal-heading"><div><span class="eyebrow">YOUR READING NOTES</span><h2>'+esc(book.title)+'</h2></div><button class="close-button" data-action="close-modal">×</button></div><form id="book-note-form" data-id="'+esc(id)+'" class="stack-form"><label>Reading progress (%)<input name="progress" type="number" min="0" max="100" value="'+Number(book.progress||0)+'"></label><label>Personal rating (1–5)<input name="rating" type="number" min="1" max="5" value="'+(book.personal_rating||"")+'"></label><label>Custom shelf<select name="custom_shelf"><option value="">No custom shelf</option>'+shelfOptions+'</select></label><label>Notes<textarea name="notes" rows="5">'+esc(book.notes||"")+'</textarea></label><button class="primary-button full-width" type="submit">Save reading details</button></form>');
}
async function saveBookNote(form){
  if(!requireAuth("Saving reading notes"))return;
  const fd=new FormData(form),id=form.dataset.id;
  try{
    await patchRows("shelf_items","id=eq."+encodeURIComponent(id)+"&user_id=eq."+getUser().id,{progress:Math.max(0,Math.min(100,Number(fd.get("progress")||0))),personal_rating:fd.get("rating")?Number(fd.get("rating")):null,notes:String(fd.get("notes")||""),custom_shelf:String(fd.get("custom_shelf")||"")||null,updated_at:new Date().toISOString()});
    await loadShelf();closeModal();render();showToast("Reading details saved.");
  }catch(e){showToast(e.message);}
}
function previewFiles(files){
  state.pendingFiles=files;
  const root=$("#media-preview"); if(!root)return;
  root.innerHTML=files.map((file,i)=>{
    const url=URL.createObjectURL(file);
    const preview=file.type.startsWith("video/")?'<video src="'+url+'" muted playsinline></video>':file.type.startsWith("audio/")?'<div class="audio-preview"><span>♫</span><b>'+esc(file.name)+'</b><small>Post soundtrack</small></div>':'<img src="'+url+'" alt="">';
    return '<div class="preview-item">'+preview+'<button type="button" data-action="remove-file" data-index="'+i+'">×</button></div>';
  }).join("");
}
async function createClub(form){
  if(!requireAuth("Creating a club"))return;
  const fd=new FormData(form);
  try{
    const row=await insertRow("reading_clubs",{owner_id:getUser().id,name:String(fd.get("name")||"").trim(),description:String(fd.get("description")||""),visibility:String(fd.get("visibility")||"public"),category:String(fd.get("category")||"Fiction")});
    await insertRow("club_members",{club_id:row.id,user_id:getUser().id,role:"owner"});
    await loadCommunity();closeModal();render();showToast("Your reading club is open.");
  }catch(e){$("#club-error").textContent=e.message;}
}
async function joinClub(id){
  if(!requireAuth("Joining a reading club"))return;
  try{await insertRow("club_members",{club_id:id,user_id:getUser().id,role:"member"});await loadCommunity();render();showToast("You joined the club.");}
  catch(e){showToast(e.message);}
}
async function createChallenge(form){
  if(!requireAuth("Creating a challenge"))return;
  const fd=new FormData(form);
  try{
    const row=await insertRow("reading_challenges",{creator_id:getUser().id,title:String(fd.get("title")||"").trim(),description:String(fd.get("description")||""),target_type:String(fd.get("target_type")||"pages"),target_value:Number(fd.get("target_value")||10),starts_at:new Date().toISOString(),ends_at:fd.get("ends_at")?new Date(fd.get("ends_at")).toISOString():new Date(Date.now()+30*86400000).toISOString(),status:"open"});
    await insertRow("challenge_members",{challenge_id:row.id,user_id:getUser().id,progress:0});
    await loadCommunity();closeModal();render();showToast("Challenge created.");
  }catch(e){$("#challenge-error").textContent=e.message;}
}
async function joinChallenge(id){
  if(!requireAuth("Joining a challenge"))return;
  try{await insertRow("challenge_members",{challenge_id:id,user_id:getUser().id,progress:0});await loadCommunity();render();showToast("You're in. One page at a time.");}
  catch(e){showToast(e.message);}
}
async function addChallengeProgress(id){
  if(!requireAuth("Updating challenge progress"))return;
  try{
    const rows=await selectRows("challenge_members","select=*&challenge_id=eq."+encodeURIComponent(id)+"&user_id=eq."+getUser().id+"&limit=1");
    if(!rows.length){showToast("Join the challenge first.");return;}
    await patchRows("challenge_members","id=eq."+rows[0].id,{progress:Number(rows[0].progress||0)+10,updated_at:new Date().toISOString()});
    await loadCommunity();render();showToast("Progress saved.");
  }catch(e){showToast(e.message);}
}
function openCreateShelf(){
  if(!requireAuth("Creating a custom shelf"))return;
  openModal('<div class="modal-heading"><div><span class="eyebrow">YOUR PERSONAL LIBRARY</span><h2>Name a new shelf.</h2><p>Make a collection for the books you want to keep together.</p></div><button class="close-button" data-action="close-modal">×</button></div><form id="custom-shelf-form" class="stack-form"><label>Shelf name<input name="name" required maxlength="60" placeholder="e.g. Books to reread"></label><label>Description<textarea name="description" rows="2" placeholder="What belongs here?"></textarea></label><button class="primary-button full-width" type="submit">Create shelf</button><p id="custom-shelf-error" class="error-text"></p></form>');
}
async function createCustomShelf(form){
  const fd=new FormData(form),name=String(fd.get("name")||"").trim();
  if(!name)return;
  try{
    await insertRow("custom_shelves",{user_id:getUser().id,name,description:String(fd.get("description")||"")});
    await loadShelf();state.shelfFilter=name;closeModal();render();showToast("Your new shelf is ready.");
  }catch(e){const root=$("#custom-shelf-error");if(root)root.textContent=e.message;}
}
function openCreateClub(){
  if(!requireAuth("Creating a club"))return;
  openModal('<div class="modal-heading"><div><span class="eyebrow">START A READING ROOM</span><h2>Create a club.</h2></div><button class="close-button" data-action="close-modal">×</button></div><form id="club-form" class="stack-form"><label>Club name<input name="name" required maxlength="80" placeholder="e.g. African Fiction Circle"></label><label>About the club<textarea name="description" rows="3" placeholder="What do you want to read together?"></textarea></label><label>Category'+categorySelect("Fiction")+'</label><label>Who can join<select name="visibility"><option value="public">Public</option><option value="private">Private</option></select></label><button class="primary-button full-width" type="submit">Create club</button><p id="club-error" class="error-text"></p></form>');
}
function openCreateChallenge(){
  if(!requireAuth("Creating a challenge"))return;
  openModal('<div class="modal-heading"><div><span class="eyebrow">MAKE A LITTLE READING PROMISE</span><h2>Create a challenge.</h2></div><button class="close-button" data-action="close-modal">×</button></div><form id="challenge-form" class="stack-form"><label>Challenge name<input name="title" required maxlength="100" placeholder="Ten pages every day"></label><label>Why this challenge?<textarea name="description" rows="3" placeholder="Invite others into the idea."></textarea></label><div class="form-row"><label>Goal<select name="target_type"><option value="pages">Pages</option><option value="books">Books</option><option value="minutes">Minutes</option></select></label><label>Target<input name="target_value" type="number" min="1" max="10000" value="10" required></label></div><label>End date<input name="ends_at" type="date"></label><button class="primary-button full-width" type="submit">Create challenge</button><p id="challenge-error" class="error-text"></p></form>');
}
function storyViewerMarkup(story){
  const slides=(story.reader_story_slides || []).slice().sort((a,b)=>Number(a.slide_order||0)-Number(b.slide_order||0));
  const index=Math.min(state.storyIndex || 0,Math.max(0,slides.length-1));
  const slide=slides[index] || {};
  const media=slide.media_type==="video"?'<video src="'+attr(mediaUrl(slide.media_url))+'" data-feed-video="1" controls autoplay playsinline class="viewer-video"></video>':'<img src="'+attr(slide.media_url)+'" class="viewer-image" alt="">';
  return '<div class="story-viewer"><div class="story-progress-list">'+slides.map((x,i)=>'<i class="'+(i<index?"done":i===index?"current":"")+'"></i>').join("")+'</div><button class="viewer-close" data-action="close-story">×</button><div class="story-view-media">'+media+'<button class="story-hit left" data-action="story-slide" data-dir="-1" aria-label="Previous story slide"></button><button class="story-hit right" data-action="story-slide" data-dir="1" aria-label="Next story slide"></button></div><div class="story-view-copy"><b>'+esc(story.display_name||"Reader")+'</b><p>'+esc(slide.caption||story.caption||"")+'</p><small>'+timeAgo(story.created_at)+' · Expires after 24 hours</small></div></div>';
}
function featuredStoryMarkup(index){
  const story=FEATURED_STORIES[index]||FEATURED_STORIES[0];
  const media=story.kind==="video"
    ? '<video src="'+attr(mediaUrl(story.src))+'" poster="'+attr(mediaUrl(story.cover))+'" controls autoplay playsinline preload="auto" data-feed-video="1" data-v9-tail-trim="2" class="viewer-video featured-story-video" aria-label="'+attr(story.title)+'"></video>'
    : '<img src="'+attr(mediaUrl(story.src))+'" class="viewer-image" alt="'+attr(story.title)+'">';
  return '<div class="featured-story-viewer"><div class="story-progress-list">'+FEATURED_STORIES.map((x,i)=>'<i class="'+(i===index?"current":"")+'"></i>').join("")+'</div><button class="viewer-close" data-action="close-modal" aria-label="Close story">×</button><div class="story-view-media">'+media+'<button class="story-hit left" data-action="featured-story-step" data-dir="-1" aria-label="Previous story"></button><button class="story-hit right" data-action="featured-story-step" data-dir="1" aria-label="Next story"></button></div><div class="story-view-copy"><small>'+esc(story.creator)+' · '+(story.kind==="video"?"VIDEO":"PASSAGE")+'</small><h2>'+esc(story.title)+'</h2><p>'+esc(story.caption)+'</p></div></div>';
}
function stickyNoteMarkup(post){
  const note=state.stickyNotes[getPostId(post)];if(!note)return "";
  const x=Math.max(0,Math.min(55,Number(note.x)||0)),y=Math.max(0,Math.min(88,Number(note.y)||0));
  return '<aside class="chapter-sticky-note" data-sticky-note data-id="'+esc(getPostId(post))+'" style="left:'+x+'%;top:'+y+'%"><div class="sticky-note-tools"><span class="sticky-note-grip" data-sticky-drag title="Drag note anywhere on the card">⠿</span><button data-action="edit-sticky-note" data-id="'+esc(getPostId(post))+'" aria-label="Edit sticky note" title="Edit">✎</button><button data-action="download-sticky-note" data-id="'+esc(getPostId(post))+'" aria-label="Download sticky note" title="Download note">↓</button><button data-action="remove-sticky-note" data-id="'+esc(getPostId(post))+'" aria-label="Remove sticky note" title="Remove">×</button></div><p>'+esc(note.text)+'</p></aside>';
}
function stickyNoteFormMarkup(post,note){
  return '<div class="modal-heading"><div><span class="eyebrow">A NOTE TO KEEP CLOSE</span><h2>Leave yourself a sticky note.</h2><p>'+esc(post.title||"This reading moment")+'</p></div><button class="close-button" data-action="close-modal">×</button></div><form id="sticky-note-form" data-post-id="'+esc(getPostId(post))+'" class="stack-form"><label>Your note<textarea name="body" maxlength="280" rows="5" placeholder="What do you want to remember?">'+esc(note&&note.text||"")+'</textarea></label><p class="form-hint">After saving, drag the note to any spot on the card. Download it as an image anytime.</p><button type="submit" class="primary-button full-width">Stick it on the card</button><p class="form-hint" id="sticky-note-error"></p></form>';
}
let stickyDrag=null;
function beginStickyDrag(e){
  const grip=e.target.closest("[data-sticky-drag]");if(!grip)return;
  const note=grip.closest("[data-sticky-note]"),card=note&&note.closest("[data-post-card]");if(!note||!card)return;
  e.preventDefault();const nr=note.getBoundingClientRect();
  stickyDrag={note,card,offsetX:e.clientX-nr.left,offsetY:e.clientY-nr.top};
  if(grip.setPointerCapture)try{grip.setPointerCapture(e.pointerId)}catch{}
}
function moveStickyDrag(e){
  if(!stickyDrag)return;const {note,card,offsetX,offsetY}=stickyDrag,cr=card.getBoundingClientRect();
  const width=Math.max(1,cr.width),height=Math.max(1,cr.height),maxLeft=Math.max(0,width-note.offsetWidth),maxTop=Math.max(0,height-note.offsetHeight);
  const left=Math.max(0,Math.min(maxLeft,e.clientX-cr.left-offsetX)),top=Math.max(0,Math.min(maxTop,e.clientY-cr.top-offsetY));
  note.style.left=(left/width*100)+"%";note.style.top=(top/height*100)+"%";
}
function endStickyDrag(){
  if(!stickyDrag)return;const {note}=stickyDrag,id=note.dataset.id;
  state.stickyNotes[id]={...(state.stickyNotes[id]||{}),x:Number.parseFloat(note.style.left)||0,y:Number.parseFloat(note.style.top)||0};
  localStorage.setItem("chapter-sticky-notes",JSON.stringify(state.stickyNotes));stickyDrag=null;
}
async function downloadStickyNote(id){
  const note=state.stickyNotes[id];if(!note)return;
  if(document.fonts)try{await document.fonts.load('48px "Caveat"')}catch{}
  const canvas=document.createElement("canvas");canvas.width=1200;canvas.height=900;
  const ctx=canvas.getContext("2d");if(!ctx)throw new Error("Canvas is unavailable.");
  ctx.fillStyle="#ead59b";ctx.fillRect(0,0,1200,900);ctx.fillStyle="rgba(53,42,24,.12)";ctx.fillRect(56,56,1088,790);
  ctx.fillStyle="#fff3c9";ctx.fillRect(38,38,1088,790);ctx.fillStyle="#c98062";ctx.fillRect(38,38,1088,9);
  ctx.fillStyle="#8b7659";ctx.font='700 22px "DM Sans",sans-serif';ctx.fillText("A NOTE TO KEEP CLOSE",88,112);
  ctx.strokeStyle="rgba(110,145,149,.24)";ctx.lineWidth=2;for(let y=176;y<770;y+=58){ctx.beginPath();ctx.moveTo(84,y);ctx.lineTo(1080,y);ctx.stroke();}
  ctx.fillStyle="#263e42";ctx.font='48px "Caveat","Segoe Print","Comic Sans MS",cursive';
  const words=String(note.text||"").split(/\s+/),lines=[];let line="";
  for(const word of words){const candidate=line?line+" "+word:word;if(ctx.measureText(candidate).width>970&&line){lines.push(line);line=word;}else line=candidate;}if(line)lines.push(line);
  lines.slice(0,10).forEach((text,i)=>ctx.fillText(text,90,220+i*58));
  ctx.fillStyle="#947b5c";ctx.font='600 17px "DM Sans",sans-serif';ctx.fillText("CHAPTER · YOUR READING ROOM",88,790);
  const blob=await new Promise((resolve,reject)=>canvas.toBlob(value=>value?resolve(value):reject(new Error("Could not create note image.")),"image/png"));
  const url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download="chapter-sticky-note.png";document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function openStoryViewer(id){
  const story=state.readerStories.find(x=>String(x.id)===String(id)); if(!story)return;
  if(!(story.reader_story_slides||[]).length){showToast("This story has no media yet.");return;}
  state.storyViewer=String(id);state.storyIndex=0;openModal(storyViewerMarkup(story),true);
}
function changeStorySlide(dir){
  const story=state.readerStories.find(x=>String(x.id)===String(state.storyViewer));
  if(!story)return;
  const slides=(story.reader_story_slides||[]).slice().sort((a,b)=>Number(a.slide_order||0)-Number(b.slide_order||0));
  const next=(state.storyIndex||0)+Number(dir);
  if(next<0){state.storyIndex=0;}else if(next>=slides.length){state.storyIndex=0;closeModal();return;}else state.storyIndex=next;
  openModal(storyViewerMarkup(story),true);
}
function switchViewerSlide(id,dir){
  const track=state.viewer && String(state.viewer)===String(id) ? null : $$("[data-carousel-track]").find(el=>el.dataset.carouselTrack===String(id));
  if(track){
    track.scrollBy({left:track.clientWidth*Number(dir),behavior:"smooth"});
    return;
  }
  const p=state.posts.find(x=>getPostId(x)===String(id)); if(!p)return;
  const n=(p.media_items||[]).filter(item=>mediaType(item)!=="audio").length; if(!n)return;
  state.slideIndex[id]=((state.slideIndex[id]||0)+Number(dir)+n)%n;
  render();
}
function openPostOptions(id){
  const post=state.posts.find(x=>getPostId(x)===String(id)); if(!post)return;
  openModal('<div class="modal-heading"><div><span class="eyebrow">POST OPTIONS</span><h2>'+esc(post.title||"Reading moment")+'</h2></div><button class="close-button" data-action="close-modal">×</button></div><div class="option-list"><button data-action="open-viewer" data-id="'+esc(id)+'">Open full screen</button><button data-action="copy-post" data-id="'+esc(id)+'">Copy post link</button><button data-action="report-post" data-id="'+esc(id)+'">Report this post</button></div>');
}
async function reportPost(id){
  if(!requireAuth("Reporting a post"))return;
  const reason=prompt("What should the Chapter team review?"); if(!reason)return;
  try{await insertRow("content_reports",{reporter_id:getUser().id,post_id:id,reason});closeModal();showToast("Thank you. The post has been sent for review.");}
  catch(e){showToast(e.message);}
}
async function handleClick(e){
  const button=e.target.closest("[data-action]");
  if(!button) return;
  const action=button.dataset.action,id=button.dataset.id,value=button.dataset.value;
  if(action==="navigate"){go(button.dataset.page);return;}
  if(action==="compose")return openComposer("post");
  if(action==="compose-story")return openComposer("story");
  if(action==="close-modal"){if(e.target!==button)return;closeModal();return}
  if(action==="close-viewer"){if(e.target!==button)return;state.viewer=null;closeModal();render();return}
  if(action==="close-story"){state.storyViewer=null;closeModal();return}
  if(action==="story-slide"){changeStorySlide(button.dataset.dir);return}
  if(action==="auth")return openAuth("email");
  if(action==="profile")return getUser()?go("profile"):openAuth("email");
  if(action==="sign-out"){await signOut();state.profile=null;state.shelf=[];state.liked.clear();state.bookmarked.clear();state.followed.clear();showToast("Signed out.");go("home");return}
  if(action==="auth-mode"){state.authMode=value;state.authPhoneStep=false;return openModal(authMarkup(),false)}
  if(action==="auth-toggle"){state.authTab=state.authTab==="signup"?"signin":"signup";return openModal(authMarkup(),false)}
  if(action==="google-auth"){signInGoogle();return}
  if(action==="theme-cycle"){state.theme=state.theme==="system"?"dark":state.theme==="dark"?"light":"system";setTheme();render();return}
  if(action==="open-reading-mood"){openModal(readingMoodMarkup(),true);return}
  if(action==="accept-cookies"){state.cookiesAccepted=true;localStorage.setItem("chapter-cookie-choice","accepted");render();return}
  if(action==="set-reading-ritual"){const kind=button.dataset.kind;if(kind==="music")state.music=value;else if(kind==="mood")state.mood=value;else if(kind==="weather")state.weather=value;else if(kind==="low-mood"){state.mood="Low energy";state.music="Silence";state.weather="Any";}persistPrefs();closeModal();render();showToast(kind==="low-mood"?"A gentle, low-energy reading feed is ready.":"Your reading feed is tuned for "+String(value).toLowerCase()+".");return}
  if(action==="open-featured-story"){state.featuredStoryIndex=Number(button.dataset.index)||0;openModal(featuredStoryMarkup(state.featuredStoryIndex),true);v9AfterRender({page:state.page});return}
  if(action==="featured-story-step"){state.featuredStoryIndex=(state.featuredStoryIndex+Number(button.dataset.dir)+FEATURED_STORIES.length)%FEATURED_STORIES.length;openModal(featuredStoryMarkup(state.featuredStoryIndex),true);v9AfterRender({page:state.page});return}
  if(action==="add-sticky-note"||action==="edit-sticky-note"){const post=state.posts.find(item=>getPostId(item)===String(id));if(post)openModal(stickyNoteFormMarkup(post,state.stickyNotes[id]),false);return}
  if(action==="remove-sticky-note"){delete state.stickyNotes[id];localStorage.setItem("chapter-sticky-notes",JSON.stringify(state.stickyNotes));render();showToast("Sticky note removed.");return}
  if(action==="download-sticky-note"){downloadStickyNote(id).catch(()=>showToast("Could not download the sticky note."));return}
  if(action==="set-reading-mood"){state.mood=value;persistPrefs();closeModal();render();showToast("Reading for "+value.toLowerCase()+" stories.");return}
  if(action==="add-post-book"){
    const post=state.posts.find(item=>getPostId(item)===String(id));
    if(post&&post.book_title)await addBook({title:post.book_title,author:post.book_author||"Author not listed",source_key:post.book_title},"Want to read");
    return;
  }
  if(action==="plan-reading"){
    const post=state.posts.find(item=>getPostId(item)===String(id));
    if(post)openModal(readingPlanMarkup(post),false);
    return;
  }
  if(action==="feed-mode"){if(value==="Following" && !requireAuth("Following the feed"))return;state.feedMode=value;render();return}
  if(action==="category"){state.category=value;state.page=state.page==="discover"?"discover":state.page;render();return}
  if(action==="apply-ritual"){persistPrefs();state.page="home";render();showToast("Your reading moment is set.");return}
  if(action==="adult-toggle"){
    if(!getUser()){openAuth("email","Sign in to opt into the separate 18+ shelf.");return;}
    if(!state.adultOn){
      openModal('<div class="modal-heading"><div><span class="eyebrow">READER CONTROL</span><h2>18+ shelves are separate.</h2><p>This opt-in shelf is intended only for adults. You must be at least 18 to enter. Mature posts are hidden unless you turn this on.</p></div><button class="close-button" data-action="close-modal">×</button></div><button class="primary-button full-width" data-action="confirm-adult">I am 18 or older — continue</button>');
    }else{state.adultOn=false;if(state.category==="Erotica (18+)")state.category="All";persistPrefs();render();}
    return;
  }
  if(action==="confirm-adult"){state.adultOn=true;persistPrefs();state.category="Erotica (18+)";closeModal();render();return}
  if(action==="open-viewer"){state.viewer=String(id);const post=state.posts.find(p=>getPostId(p)===String(id));if(post)openModal(viewerMarkup(post),true);return}
  if(action==="slide"){switchViewerSlide(id,button.dataset.dir);return}
  if(action==="like"){toggleLike(id);return}
  if(action==="bookmark"){toggleBookmark(id);return}
  if(action==="comments"){openComments(id);return}
  if(action==="share"){
    if(!requireAuth("Sharing"))return;
    const url=location.origin+"/#post-"+encodeURIComponent(id);
    try{if(navigator.share)await navigator.share({title:"Chapter reading moment",text:"A reading moment from Chapter",url});else{await navigator.clipboard.writeText(url);showToast("Link copied.");}}catch{}
    return;
  }
  if(action==="post-options"){openPostOptions(id);return}
  if(action==="copy-post"){if(!requireAuth("Sharing"))return;const url=location.origin+"/#post-"+encodeURIComponent(id);try{await navigator.clipboard.writeText(url);showToast("Link copied.");}catch{showToast(url);}return}
  if(action==="report-post"){reportPost(id);return}
  if(action==="book-search" || action==="search-recommend"){state.searchQuery=value || "";state.category="All";state.page="discover";render();if(value)searchCatalogue(value);return}
  if(action==="select-book"){const doc=state.searchResults[Number(button.dataset.index)];if(doc)openBookEdition(doc);return}
  if(action==="save-edition"){const edition=state.editions[Number(button.dataset.index)];if(edition && state.selectedBook)await addBook(mapBook(state.selectedBook,edition));return}
  if(action==="save-work"){if(state.selectedBook)await addBook(mapBook(state.selectedBook));return}
  if(action==="add-queue"){const doc=state.searchResults[Number(button.dataset.index)];if(doc)await addBook(mapBook(doc),"Want to read");return}
  if(action==="shelf-filter"){state.shelfFilter=value;render();return}
  if(action==="shelf-view"){state.shelfView=value;render();return}
  if(action==="new-shelf"){openCreateShelf();return}
  if(action==="book-note"){openBookNote(id);return}
  if(action==="reread"){return changeShelfStatus(id,"Re-reading")}
  if(action==="follow"){toggleFollow(id);return}
  if(action==="join-club"){joinClub(id);return}
  if(action==="create-club"){openCreateClub();return}
  if(action==="join-challenge"){joinChallenge(id);return}
  if(action==="challenge-progress"){addChallengeProgress(id);return}
  if(action==="create-challenge"){openCreateChallenge();return}
  if(action==="view-story"){openStoryViewer(id);return}
  if(action==="remove-file"){const idx=Number(button.dataset.index);state.pendingFiles.splice(idx,1);const input=$("#post-media");if(input){const transfer=new DataTransfer();state.pendingFiles.forEach(f=>transfer.items.add(f));input.files=transfer.files;}previewFiles(state.pendingFiles);return}
}
function openAuthWithPhone(){
  state.authMode="phone";state.authPhoneStep=false;openModal(authMarkup(),false);
}
async function handleSubmit(e){
  const form=e.target;
  if(form.id==="auth-form"){
    e.preventDefault();
    const fd=new FormData(form), error=$("#auth-error");
    try{
      if(state.authMode==="email"){
        const email=String(fd.get("identity")||"").trim(),password=String(fd.get("password")||"");
        if(state.authTab==="signup"){
          const data=await signUpEmail(email,password,String(fd.get("display_name")||"").trim());
          if(data.access_token){await ensureProfile(String(fd.get("display_name")||""));await afterSignIn();}
          else if(error)error.textContent="Check your email for the confirmation link, then sign in.";
        }else{await signInEmail(email,password);await ensureProfile();await afterSignIn();}
      }else{
        const phone=String(fd.get("identity")||"").trim();
        if(!state.authPhoneStep){await sendPhoneCode(phone);state.authPhoneStep=true;openModal(authMarkup("A one-time code has been sent to your phone."),false);}
        else{await verifyPhoneCode(phone,String(fd.get("otp")||"").trim());await ensureProfile();await afterSignIn();}
      }
    }catch(err){if(error)error.textContent=err.message;}
    return;
  }
  if(form.id==="post-form"){e.preventDefault();if(state.postMode==="story")await publishStory(form);else await publishPost(form);return;}
  if(form.id==="sticky-note-form"){e.preventDefault();const id=form.dataset.postId,body=String(new FormData(form).get("body")||"").trim();if(!body){$("#sticky-note-error").textContent="Write a little note first.";return;}state.stickyNotes[id]={text:body,x:state.stickyNotes[id]?.x??42,y:state.stickyNotes[id]?.y??44};localStorage.setItem("chapter-sticky-notes",JSON.stringify(state.stickyNotes));closeModal();render();showToast("Sticky note placed. Drag it anywhere on the card.");return;}
  if(form.id==="reading-plan-form"){e.preventDefault();downloadReadingPlan(form);return;}
  if(form.id==="comment-form"){
    e.preventDefault(); if(!requireAuth("Commenting"))return;
    const fd=new FormData(form),body=String(fd.get("body")||"").trim(); if(!body)return;
    try{await insertRow("post_comments",{post_id:state.commentsFor,user_id:getUser().id,display_name:displayName(),body});form.reset();await openComments(state.commentsFor);}catch(err){showToast(err.message);}
    return;
  }
  if(form.id==="book-search-form"){e.preventDefault();const q=$("#book-search-input").value.trim();state.searchQuery=q;searchCatalogue(q);return;}
  if(form.id==="book-note-form"){e.preventDefault();saveBookNote(form);return;}
  if(form.id==="custom-shelf-form"){e.preventDefault();createCustomShelf(form);return;}
  if(form.id==="club-form"){e.preventDefault();createClub(form);return;}
  if(form.id==="challenge-form"){e.preventDefault();createChallenge(form);return;}
}
async function afterSignIn(){
  await Promise.all([loadSocialState(),loadShelf(),loadCommunity()]);
  closeModal();render();showToast("Welcome to Chapter, "+displayName()+".");
}
function handleChange(e){
  const target=e.target;
  if(target.matches("[data-pref]")){
    const key=target.dataset.pref;state[key]=target.value;persistPrefs();return;
  }
  if(target.name==="adult_only" && target.checked && !state.adultOn){target.checked=false;showToast("Turn on the 18+ shelf before publishing mature posts.");return;}
  if(target.id==="post-music"){const picked=Array.from(target.files||[]).slice(0,1);state.pendingFiles=state.pendingFiles.filter(file=>!file.type.startsWith("audio/")).concat(picked);previewFiles(state.pendingFiles);return;}
  if(target.id==="post-media" || target.id==="camera-media" || target.id==="video-capture" || target.id==="handwriting-media"){
    const combined=state.pendingFiles.filter((f)=>!f.__newInput);
    const picked=Array.from(target.files||[]);
    state.pendingFiles=combined.concat(picked);
    previewFiles(state.pendingFiles);return;
  }
  if(target.matches("[data-action=book-status]")){changeShelfStatus(target.dataset.id,target.value);return;}
}
function handleInput(e){
  if(e.target.id==="global-search"){state.searchQuery=e.target.value;}
}
function handleCarouselScroll(e){
  const track=e.target;
  if(!track || !track.matches || !track.matches("[data-carousel-track]"))return;
  const index=Math.round(track.scrollLeft/Math.max(1,track.clientWidth));
  const id=track.dataset.carouselTrack;
  state.slideIndex[id]=index;
  const counter=$$("[data-slide-counter]").find(el=>el.dataset.slideCounter===id);
  const post=state.posts.find(p=>getPostId(p)===id);
  if(counter && post) counter.textContent=(index+1)+" / "+post.media_items.filter(item=>mediaType(item)!=="audio").length;
}
function setupEvents(){
  document.addEventListener("click",e=>{Promise.resolve(handleClick(e)).catch(err=>showToast(err.message || "That action could not be completed."));});
  document.addEventListener("submit",e=>{Promise.resolve(handleSubmit(e)).catch(err=>showToast(err.message || "That action could not be completed."));});
  document.addEventListener("change",handleChange);
  document.addEventListener("input",handleInput);
  document.addEventListener("keydown",e=>{if(e.key==="Enter" && e.target.id==="global-search"){e.preventDefault();state.searchQuery=e.target.value;go("discover");searchCatalogue(state.searchQuery);}});
  
  document.addEventListener("scroll",handleCarouselScroll,true);
  document.addEventListener("pointerdown",beginStickyDrag);
  document.addEventListener("pointermove",moveStickyDrag);
  document.addEventListener("pointerup",endStickyDrag);
  document.addEventListener("pointercancel",endStickyDrag);
  window.addEventListener("hashchange",()=>{const match=location.hash.match(/^#post-(.+)$/);if(match){state.viewer=decodeURIComponent(match[1]);const post=state.posts.find(p=>getPostId(p)===state.viewer);if(post)openModal(viewerMarkup(post),true);}});
}
async function boot(){
  setupEvents();
  setTheme();
  render();
  try{await restoreSession();}catch{}
  if(getUser()){
    await Promise.all([loadSocialState(),loadShelf()]);
    if(!state.profile){await ensureProfile();await loadSocialState();}
  }
  await Promise.all([loadPosts(),loadCommunity()]);
  render();
}
if("serviceWorker" in navigator){window.addEventListener("load",()=>navigator.serviceWorker.register("/sw.js").catch(()=>{}));}
boot();
