import assert from "node:assert/strict";

const origin=(process.env.SHOEFIT_PREVIEW_ORIGIN||"https://shoefit-git-fix-rubric-compliance-shoefit1.vercel.app").replace(/\/$/,"");
async function request(path){
 return fetch(origin+path,{redirect:"manual",cache:"no-store",signal:AbortSignal.timeout(12000)});
}
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
let home;
for(let attempt=0;attempt<12;attempt++){
 try{home=await request("/");if(home.status===200)break;}catch{}
 if(attempt===11)throw new Error("Vercel preview did not become available");
 await pause(5000);
}
assert.equal(home.status,200,"public homepage must be available");
assert.match(await home.text(),/<title>Shoefit\s*\|\s*Inicio<\/title>/i);
const health=await request("/api/health");
assert.equal(health.status,200);
assert.deepEqual(await health.json(),{status:"ok",service:"shoefit-api"});

for(const path of ["/cuenta","/carrito","/pedido","/administracion","/panel-empleado"]){
 const response=await request(path);
 assert.equal(response.status,303,path+" must redirect unauthenticated visitors");
 assert.equal(response.headers.get("location"),"/login",path+" must redirect to login");
}
for(const path of ["/api/session","/api/profile","/api/orders","/api/admin?module=productos"]){
 const response=await request(path);
 assert.equal(response.status,401,path+" must reject unauthenticated visitors");
 assert.deepEqual(await response.json(),{error:"unauthenticated"});
}
console.log("PASS Vercel preview: public home/health work; all customer and staff pages and APIs reject anonymous access.");
