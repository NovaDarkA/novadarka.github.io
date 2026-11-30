// Server-render protected customer pages only after validating the HttpOnly session cookie.
// @ts-ignore Node built-in provided by Vercel's Node.js runtime.
import {readFile} from "node:fs/promises";
// @ts-ignore Node built-in provided by Vercel's Node.js runtime.
import {resolve} from "node:path";
import {HttpError} from "../lib/http.js";
import {createSupabaseTransport} from "./supabase-transport.js";
import {readSession,sessionToken} from "./session.js";
import {renderHeader} from "../../scripts/frontend-manifest.mjs";

/** @type {Readonly<Record<string,{file:string,name:string}>>} */
const pages=Object.freeze({
 cuenta:{file:"frontend/pages/cuenta/cuenta.html",name:"cuenta.html"},
 carrito:{file:"frontend/pages/compra/carrito.html",name:"carrito.html"},
 pedido:{file:"frontend/pages/compra/pedido.html",name:"pedido.html"}
});
const runtime=/** @type {{process:{cwd:()=>string}}} */(/** @type {unknown} */(globalThis));
/** @param {string} location */
function redirect(location){
 return new Response(null,{status:303,headers:{Location:location,"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
}
/** @param {Request} req @param {ReturnType<typeof createSupabaseTransport>} [request] @param {typeof readFile} [read] */
export async function serveCustomerPage(req,request=createSupabaseTransport(),read=readFile){
 const key=new URL(req.url).searchParams.get("page")||"";
 const page=Object.hasOwn(pages,key)?pages[key]:undefined;
 if(!page)throw new HttpError(404,"page_not_found");
 const token=sessionToken(req);
 if(!token)return redirect("/login");
 let profile;
 try{profile=await readSession(token,request);}
 catch(error){if(error instanceof HttpError&&error.status===401)return redirect("/login");throw error;}
 if(profile.rolez!=="cliente")return redirect(profile.rolez==="administrador"?"/administracion":profile.rolez==="empleado"?"/panel-empleado":"/login");
 const root=runtime.process.cwd();
 const [source,header]=await Promise.all([
  read(resolve(root,page.file),"utf8"),
  read(resolve(root,"frontend/components/header.html"),"utf8")
 ]);
 let html=source.replace("<!-- SHARED_HEADER -->",renderHeader(header,page.name));
 html=html.replace(/href="\/?index\.html(?:#inicio)?"/g,'href="/"').replace(/href="\/?index\.html#/g,'href="/#');
 html=html.replace(/(href|action)="\/?(coleccion|sorprendeme|carrito|pedido|login|registro|cuenta|recuperar|administracion|informacion|404)\.html(?=["?#])/g,'$1="/$2').replace(/(url=)\/?(coleccion|login|sorprendeme)\.html(?=")/g,'$1/$2');
 html=html.replace(/(href|src)="((?:css|js)\/[^"?]+\.(?:css|js))"/g,'$1="$2?v=20261126-20"');
 html=html.replace("</head>",'<script type="module" src="/js/language.js?v=20261126-20"></script>\n</head>');
 return new Response(html,{headers:{
  "Content-Type":"text/html; charset=utf-8",
  "Cache-Control":"private, no-store",
  "Vary":"Cookie",
  "X-Content-Type-Options":"nosniff",
  "Referrer-Policy":"no-referrer",
  "X-Robots-Tag":"noindex"
 }});
}
