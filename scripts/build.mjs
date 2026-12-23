import {cp,mkdir,readdir,rm,stat} from "node:fs/promises";
import path from "node:path";
import {fileURLToPath} from "node:url";
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const DIST=path.join(ROOT,"dist");
await rm(DIST,{recursive:true,force:true});
await mkdir(DIST,{recursive:true});
for(const name of ["index.html","config.js","_headers"]) await cp(path.join(ROOT,name),path.join(DIST,name));
for(const folder of ["assets","src"]) await cp(path.join(ROOT,folder),path.join(DIST,folder),{recursive:true});
const publicDir=path.join(ROOT,"public");
for(const name of await readdir(publicDir)){
  const source=path.join(publicDir,name),info=await stat(source);
  if(info.isFile()) await cp(source,path.join(DIST,name));
  else if(info.isDirectory()) await cp(source,path.join(DIST,name),{recursive:true});
}
console.log("Chapter V8 static build created at dist/");