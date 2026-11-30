import test from "node:test";
import assert from "node:assert/strict";
import {serveCustomerPage} from "../src/services/customer-page.js";

const uid="12345678-1234-1234-1234-123456789abc";
const cookie="__Host-shoefit_session=abc.def.ghi";
const req=(page,authenticated=true)=>new Request("https://shoefit.test/api/customer-page?page="+page,{headers:authenticated?{cookie}:{}});

function transport(role,status=200){
 return async path=>{
  if(path==="/auth/v1/user")return new Response(null,{status});
  if(path.startsWith("/rest/v1/usuario?"))return Response.json([{id_user:7,nombre:"Cliente",rolez:role}]);
  throw Error("Unexpected request: "+path);
 };
}
function reader(){
 const calls=[];
 const read=async path=>{
  calls.push(String(path));
  if(String(path).endsWith("header.html"))return '<header class="site-header"><a class="brand" href="/">Shoefit</a></header>';
  return '<!doctype html><html lang="es-MX"><head><link rel="stylesheet" href="css/ui.css"></head><body><!-- SHARED_HEADER --><main>Private content</main></body></html>';
 };
 return {read,calls};
}

test("protected customer pages redirect guests before reading private HTML",async()=>{
 for(const page of ["cuenta","carrito","pedido"]){
  const files=reader();
  const response=await serveCustomerPage(req(page,false),transport("cliente"),files.read);
  assert.equal(response.status,303);
  assert.equal(response.headers.get("location"),"/login");
  assert.equal(files.calls.length,0);
 }
});

test("protected customer pages serve HTML only to a verified customer session",async()=>{
 for(const page of ["cuenta","carrito","pedido"]){
  const files=reader();
  const response=await serveCustomerPage(req(page),async path=>{
   if(path==="/auth/v1/user")return Response.json({id:uid});
   return transport("cliente")(path);
  },files.read);
  const html=await response.text();
  assert.equal(response.status,200);
  assert.equal(response.headers.get("cache-control"),"private, no-store");
  assert.equal(response.headers.get("x-robots-tag"),"noindex");
  assert.match(html,/class="site-header"/);
  assert.doesNotMatch(html,/SHARED_HEADER/);
  assert.match(html,/css\/ui\.css\?v=20261126-20/);
  assert.match(html,/\/js\/language\.js\?v=20261126-20/);
  assert.match(html,/Private content/);
 }
});

test("employees and administrators are redirected to their own panels",async()=>{
 for(const [role,destination] of [["empleado","/panel-empleado"],["administrador","/administracion"]]){
  const files=reader();
  const response=await serveCustomerPage(req("cuenta"),async path=>{
   if(path==="/auth/v1/user")return Response.json({id:uid});
   return transport(role)(path);
  },files.read);
  assert.equal(response.status,303);
  assert.equal(response.headers.get("location"),destination);
  assert.equal(files.calls.length,0);
 }
});

test("expired sessions redirect to login and unknown page keys are rejected",async()=>{
 const expired=await serveCustomerPage(req("cuenta"),async()=>new Response(null,{status:401}),reader().read);
 assert.equal(expired.status,303);
 assert.equal(expired.headers.get("location"),"/login");
 await assert.rejects(serveCustomerPage(req("admin"),transport("cliente"),reader().read),{code:"page_not_found"});
});
