import {spawnSync} from "node:child_process";
import {readFile,readdir} from "node:fs/promises";
import assert from "node:assert/strict";

function build(...args){
 const result=spawnSync(process.execPath,["scripts/build-static.mjs",...args],{stdio:"inherit"});
 if(result.status!==0)throw new Error("Protected build failed with exit code "+result.status);
}
try{
 build("--protected");
 const entries=await readdir("dist");
 for(const page of ["administracion.html","cuenta.html","carrito.html","pedido.html"])assert.ok(!entries.includes(page),page+" must not be publicly emitted");
 for(const asset of ["css","js","img"])assert.ok(entries.includes(asset),"Missing public asset directory: "+asset);
 const config=JSON.parse(await readFile("vercel.json","utf8"));
 const routes=new Map(config.rewrites.map(r=>[r.source,r.destination]));
 for(const [route,page] of [["/cuenta","cuenta"],["/carrito","carrito"],["/pedido","pedido"]])assert.equal(routes.get(route),"/api/customer-page?page="+page);
 assert.equal(config.functions["api/customer-page.ts"].includeFiles,"frontend/**/*.html");
 console.log("Protected build verified: account, cart, order and administration HTML are not public static files.");
}finally{
 build();
}
