import test from "node:test";import assert from "node:assert/strict";import {manage} from "../src/services/admin.js";import {myOrders} from "../src/services/orders.js";
const uid="12345678-1234-1234-1234-123456789abc";
const req=(path,method="GET",body,role=true)=>new Request("https://example.com"+path,{method,headers:{origin:"https://example.com","content-type":"application/json",...(role?{cookie:"__Host-shoefit_session=abc.def.ghi"}:{})},body:body===undefined?undefined:JSON.stringify(body)});
const transport=(role,callback)=>async(path,opts,token)=>{assert.equal(token,"abc.def.ghi");if(path==="/auth/v1/user")return Response.json({id:uid});if(path==="/rest/v1/rpc/shoefit_mi_perfil")return Response.json([{id_user:7,nombre:"Test",mail:"test@example.com",rolez:role}]);return callback(path,opts);};
test("admin access requires authenticated administrator",async()=>{await assert.rejects(manage(req("/api/admin?module=productos","GET",undefined,false),transport("administrador",()=>{throw Error("unreachable")})),{code:"unauthenticated"});await assert.rejects(manage(req("/api/admin?module=productos"),transport("cliente",()=>{throw Error("unreachable")})),{code:"forbidden"});});
test("admin lists allowlisted module",async()=>{const r=await manage(req("/api/admin?module=productos&page=2"),transport("administrador",(path)=>{const u=new URL(path,"https://example.com");assert.equal(u.pathname,"/rest/v1/producto");assert.equal(u.searchParams.get("offset"),"50");return Response.json([{id_producto:2}]);}));assert.deepEqual((await r.json()).data,[{id_producto:2}]);});
test("admin rejects arbitrary table and role fields",async()=>{const no=transport("administrador",()=>{throw Error("unreachable")});await assert.rejects(manage(req("/api/admin?module=auth.users"),no),{code:"invalid_module"});await assert.rejects(manage(req("/api/admin?module=productos","POST",{rolez:"administrador"}),no),{code:"unknown_field"});await assert.rejects(manage(req("/api/admin?module=usuarios&id=3","PATCH",{rolez:"administrador"}),no),{code:"read_only_module"});});
test("validated create/update/delete use caller token, exact record and representation",async()=>{for(const [method,path,body] of [["POST","/api/admin?module=productos",{nom_prod:"Zapato",slug:"zapato",precio:30}],["PATCH","/api/admin?module=productos&id=2",{precio:31}],["DELETE","/api/admin?module=productos&id=2",undefined]]){const r=await manage(req(path,method,body),transport("administrador",(p,o)=>{assert.equal(o.method,method);assert.equal(o.headers.Prefer,"return=representation");assert.equal(new URL(p,"https://example.com").searchParams.get("id_producto"),method==="POST"?null:"eq.2");return Response.json([{id_producto:2}]);}));assert.equal(r.status,method==="POST"?201:200);}});
test("reject negative prices, missing ids and mass deletes",async()=>{const no=transport("administrador",()=>{throw Error("unreachable")});await assert.rejects(manage(req("/api/admin?module=productos&id=2","PATCH",{precio:-1}),no),{code:"invalid_field_precio"});await assert.rejects(manage(req("/api/admin?module=productos","DELETE"),no),{code:"invalid_id"});await assert.rejects(manage(req("/api/admin?module=productos&id=2","PATCH",{img:"img/../private"}),no),{code:"invalid_field_img"});});
test("database conflicts mapped without exposing details",async()=>{await assert.rejects(manage(req("/api/admin?module=productos&id=2","DELETE"),transport("administrador",()=>new Response("private",{status:409}))),{code:"record_conflict"});});
test("orders use authenticated customer's own ID",async()=>{const r=await myOrders(req("/api/orders?cliente=999"),transport("cliente",path=>{const u=new URL(path,"https://example.com");if(u.pathname.endsWith("/cliente")){assert.equal(u.searchParams.get("id_doe"),"eq.7");return Response.json([{id_cliente:9}]);}assert.equal(u.searchParams.get("id_cliente"),"eq.9");return Response.json([]);}));assert.deepEqual(await r.json(),{data:[]});});

test("sales and inventory list linked product names while retaining numeric references",async()=>{for(const [module,table,fk] of [["ventas","venta","venta_id_producto_fkey"],["variantes","producto_variante","producto_variante_id_producto_fkey"]]){const record={id_producto:1,producto:{nom_prod:"Tenis de ejemplo"}};const r=await manage(req("/api/admin?module="+module),transport("administrador",path=>{const u=new URL(path,"https://example.com");assert.equal(u.pathname,"/rest/v1/"+table);assert.ok(u.searchParams.get("select").includes("producto!"+fk+"(nom_prod)"));return Response.json([record]);}));assert.deepEqual((await r.json()).data,[record]);}});

test("products no longer expose or accept the legacy size field in admin CRUD",async()=>{await manage(req("/api/admin?module=productos"),transport("administrador",path=>{assert.ok(!new URL(path,"https://example.com").searchParams.get("select").split(",").includes("talla"));return Response.json([]);}));await assert.rejects(manage(req("/api/admin?module=productos&id=1","PATCH",{talla:26}),transport("administrador",()=>{throw Error("unreachable")})),{code:"unknown_field"});});

test("registered staff may read employees and operate products, but cannot mutate staff",async()=>{const make=linked=>transport("empleado",(path,opts)=>{const u=new URL(path,"https://example.com");if(u.pathname.endsWith("/empleado")&&u.searchParams.has("id_doe"))return Response.json(linked?[{id_empleado:5}]:[]);return Response.json([{id_producto:1}]);});const staff=make(true);assert.equal((await manage(req("/api/admin?module=empleados"),staff)).status,200);assert.equal((await manage(req("/api/admin?module=productos&id=1","PATCH",{precio:50}),staff)).status,200);for(const method of ["POST","PATCH","DELETE"]){await assert.rejects(manage(req("/api/admin?module=empleados&id=5",method,method==="DELETE"?undefined:{salario:100}),staff),{code:"forbidden"});}await assert.rejects(manage(req("/api/admin?module=productos"),make(false)),{code:"forbidden"});});

 test("order list embeds only customer names for administrator and employee",async()=>{for(const role of ["administrador","empleado"]){const record={id_pedido:123,id_cliente:31,cliente:{usuario:{nombre:"Ana",ap:"Pérez",am:"López"}}};const r=await manage(req("/api/admin?module=pedidos"),transport(role,path=>{const u=new URL(path,"https://example.com");if(u.pathname.endsWith("/empleado"))return Response.json([{id_empleado:5}]);assert.equal(u.pathname,"/rest/v1/pedido");assert.equal(u.searchParams.get("select"),"id_pedido,id_cliente,estado,costo,creado_en,cliente!pedido_id_cliente_fkey(usuario!cliente_id_doe_fkey(nombre,ap,am))");return Response.json([record]);}));assert.deepEqual((await r.json()).data,[record]);}});

test("client list embeds only linked user names for both staff roles",async()=>{for(const role of ["administrador","empleado"]){const record={id_cliente:31,id_doe:36,usuario:{nombre:"Ana",ap:"Pérez",am:"López"}};const r=await manage(req("/api/admin?module=clientes"),transport(role,path=>{const u=new URL(path,"https://example.com");if(u.pathname.endsWith("/empleado"))return Response.json([{id_empleado:5}]);assert.equal(u.pathname,"/rest/v1/cliente");assert.equal(u.searchParams.get("select"),"id_cliente,id_doe,calle,numero,colonia,cp,talla,usuario!cliente_id_doe_fkey(nombre,ap,am)");return Response.json([record]);}));assert.deepEqual((await r.json()).data,[record]);}});


test("employees see only their own employee record without salary or colleague email",async()=>{
 const own={id_empleado:5,id_doe:7,genero:"",puesto:"Ventas",usuario:{nombre:"Empleado",ap:"Prueba",am:""}};
 const response=await manage(req("/api/admin?module=empleados"),transport("empleado",path=>{
  const u=new URL(path,"https://example.com");
  assert.equal(u.pathname,"/rest/v1/empleado");
  if(u.searchParams.get("select")==="id_empleado")return Response.json([{id_empleado:5}]);
  assert.equal(u.searchParams.get("id_doe"),"eq.7");
  assert.equal(u.searchParams.get("select"),"id_empleado,id_doe,genero,puesto,usuario!empleado_id_doe_fkey(nombre,ap,am)");
  assert.doesNotMatch(u.searchParams.get("select"),/salario|mail/);
  return Response.json([own]);
 }));
 assert.deepEqual((await response.json()).data,[own]);
});

test("only administrators read salary through the guarded employee RPC",async()=>{
 const employee={id_empleado:5,id_doe:7,genero:"",puesto:"Ventas",salario:12000,usuario:{nombre:"Empleado",ap:"Prueba",am:"",mail:"employee@example.com"}};
 const response=await manage(req("/api/admin?module=empleados&page=2"),transport("administrador",(path,options)=>{
  const u=new URL(path,"https://example.com");
  assert.equal(u.pathname,"/rest/v1/rpc/shoefit_admin_empleados");
  assert.equal(options.method,"POST");
  assert.deepEqual(JSON.parse(options.body),{p_id:null,p_offset:50,p_limit:51});
  return Response.json([employee]);
 }));
 assert.deepEqual((await response.json()).data,[employee]);
});

test("employees may read customer records but cannot mutate them through the API",async()=>{
 const staff=transport("empleado",path=>{
  const u=new URL(path,"https://example.com");
  if(u.pathname.endsWith("/empleado"))return Response.json([{id_empleado:5}]);
  throw Error("unexpected database write");
 });
 await assert.rejects(manage(req("/api/admin?module=clientes&id=31","PATCH",{calle:"Nueva calle"}),staff),{code:"forbidden"});
});


test("administrators list user emails only through the guarded users RPC",async()=>{
 const record={id_user:36,nombre:"Ana",ap:"Pérez",am:"López",mail:"ana@example.com",rolez:"cliente"};
 const response=await manage(req("/api/admin?module=usuarios&page=2"),transport("administrador",(path,options)=>{
  const u=new URL(path,"https://example.com");
  assert.equal(u.pathname,"/rest/v1/rpc/shoefit_admin_usuarios");
  assert.equal(options.method,"POST");
  assert.deepEqual(JSON.parse(options.body),{p_offset:50,p_limit:51});
  return Response.json([record]);
 }));
 assert.deepEqual((await response.json()).data,[record]);
});

test("employees list customer names without requesting email columns",async()=>{
 const record={id_user:36,nombre:"Ana",ap:"Pérez",am:"López"};
 const response=await manage(req("/api/admin?module=usuarios"),transport("empleado",path=>{
  const u=new URL(path,"https://example.com");
  if(u.pathname.endsWith("/empleado"))return Response.json([{id_empleado:5}]);
  assert.equal(u.pathname,"/rest/v1/usuario");
  assert.equal(u.searchParams.get("select"),"id_user,nombre,ap,am");
  assert.doesNotMatch(u.searchParams.get("select"),/mail|auth_id/);
  return Response.json([record]);
 }));
 assert.deepEqual((await response.json()).data,[record]);
});
