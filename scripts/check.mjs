import {access,readFile,readdir} from "node:fs/promises";
import path from "node:path";
import {spawnSync} from "node:child_process";
import {fileURLToPath} from "node:url";
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
async function walk(dir){
 const out=[];
 for(const entry of await readdir(dir,{withFileTypes:true})){
  const file=path.join(dir,entry.name);
  if(entry.isDirectory()) out.push(...await walk(file));
  else if(entry.name.endsWith(".js")||entry.name.endsWith(".mjs")) out.push(file);
 }
 return out;
}
function fail(message){console.error("Chapter check failed: "+message);process.exit(1);}
const targets=[...await walk(path.join(ROOT,"src")),...await walk(path.join(ROOT,"scripts"))];
for(const file of targets){
 const result=spawnSync(process.execPath,["--check",file],{encoding:"utf8"});
 if(result.status!==0) fail("JavaScript syntax error in "+path.relative(ROOT,file)+"\n"+(result.stderr||result.stdout));
}
const html=await readFile(path.join(ROOT,"index.html"),"utf8");
if(!html.includes('id="chapter-app"') || !html.includes('type="module" src="/src/app.js"') || !html.includes('href="/assets/chapter.css"')) fail("The Chapter entry page is missing its app mount, module or stylesheet.");
const app=await readFile(path.join(ROOT,"src/app.js"),"utf8");
for(const feature of ["function homePage","function trendingPage","function soundPage","function storyPage","function discoverPage","function shelfPage","function clubsPage","function challengesPage","function publishPost","function publishStory","function toggleLike","function openComments","function searchCatalogue","function openCreateShelf"]) {
 if(!app.includes(feature)) fail("Missing app feature: "+feature);
}
const v9=await readFile(path.join(ROOT,"src/v9.js"),"utf8");
for(const feature of ["v9HomePage","v9TrendingPage","v9SoundPage","v9AfterRender","2d19c850bdc01589394d898bec223caa.mp4","initFeedVideos","playbackRate"]){if(!v9.includes(feature))fail("Missing V9 experience: "+feature);}
const v9css=await readFile(path.join(ROOT,"assets/chapter-v9.css"),"utf8");
for(const feature of [".v9-feature",".v9-sound-page",".v9-composer-tools"]){if(!v9css.includes(feature))fail("Missing V9 styling: "+feature);}
const data=await readFile(path.join(ROOT,"src/data.js"),"utf8");
const media=[...data.matchAll(/(?:img|vid)\("([^"]+\.(?:webp|mp4))"/g)].map(m=>m[1]);
for(const url of media){
 const asset=path.join(ROOT,"public",url.replace(/^\/+/,""));
 try{await access(asset);}catch{fail("Missing curated media file: "+url);}
}

const openingMedia=["2d19c850bdc01589394d898bec223caa","31a2de7057aa275fb0925c6f18e64083","6da0d50ea25342464feb55c62f9bbc3a","9529e7464c777b16035f22aa8cae8d53","b9b66431ecf896e50b942e977f421f2d","bbdc5a98d492b371f322fce44c1b9f97","d8ad03c6b4f94076fcac6210e59644d7","fa45576a7e9329b8b686aca1ea81aae3"];
for(const id of openingMedia){try{await access(path.join(ROOT,"assets",id+".mp4"));}catch{fail("Missing V9 reading film: "+id+".mp4");}}
const headers=await readFile(path.join(ROOT,"_headers"),"utf8");
if(!headers.includes("Content-Security-Policy") || !headers.includes("Permissions-Policy")) fail("Cloudflare security headers are missing.");
const config=await readFile(path.join(ROOT,"config.js"),"utf8");
if(!config.includes("sb_publishable_") || config.toLowerCase().includes("service_role")) fail("Browser config must contain only a publishable key.");
const migration=await readFile(path.join(ROOT,"supabase/migrations/202612240002_chapter_v8_social.sql"),"utf8");
for(const table of ["post_likes","post_comments","post_bookmarks","follows","user_preferences","reader_stories","reading_clubs","reading_challenges","custom_shelves","content_reports"]){
 if(!migration.includes("public."+table)) fail("Missing V8 database table: "+table);
}
const manifest=await readFile(path.join(ROOT,"public/manifest.webmanifest"),"utf8");
if(!manifest.includes("chapter-icon.svg")) fail("PWA manifest icon is missing.");
console.log("Chapter V8 checks passed: "+targets.length+" JavaScript files, "+media.length+" curated media references and all six core app views.");
// Chapter V8 release validation.
