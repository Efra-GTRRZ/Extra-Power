const COOKIE='__Host-power_session';
const SESSION_TTL=60*60*8;
const enc=new TextEncoder();
const json=(data,status=200,extra={})=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...extra}});
const fail=(error,status=400)=>json({error},status);
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function hash(s){return new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(s)))}
const hex=a=>Array.from(a,x=>x.toString(16).padStart(2,'0')).join('');
async function equals(a,b){const [x,y]=await Promise.all([hash(a),hash(b)]);let d=0;for(let i=0;i<x.length;i++)d|=x[i]^y[i];return d===0;}
const now=()=>Math.floor(Date.now()/1000);
const configured=e=>typeof e.ADMIN_USERNAME==='string'&&e.ADMIN_USERNAME.length>0&&typeof e.ADMIN_PASSWORD==='string'&&e.ADMIN_PASSWORD.length>=12&&!!e.BLOG_DB;
function cookieToken(r){const v=(r.headers.get('Cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(COOKIE+'='))?.slice(COOKIE.length+1);return /^[a-f0-9]{64}$/.test(v||'')?v:null}
const cookie=(token,maxAge)=>COOKIE+'='+token+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+maxAge;
const sessionHash=async (t,e)=>hex(await hash(t+'\0'+e.ADMIN_PASSWORD));
async function authorized(r,e){if(!configured(e))return false;const t=cookieToken(r);if(!t)return false;return !!await e.BLOG_DB.prepare('SELECT token_hash FROM sessions WHERE token_hash=? AND expires_at>?').bind(await sessionHash(t,e),now()).first();}
async function data(r){const length=Number(r.headers.get('Content-Length')||0);if(length>100000)throw new Error('Datos demasiado grandes.');const text=await r.text();if(text.length>100000)throw new Error('Datos demasiado grandes.');try{return JSON.parse(text)}catch{throw new Error('Datos inválidos.');}}
function clean(p){if(!p||typeof p!=='object')throw Error('Datos inválidos.');const out={};for(const [k,max] of Object.entries({title:160,category:70,summary:350,image:1200,body:40000})){if(typeof p[k]!=='string'||p[k].length>max)throw Error('Revisa el campo '+k+'.');out[k]=p[k].trim();if(k!=='image'&&!out[k])throw Error('Completa todos los campos requeridos.');}if(out.image){let u;try{u=new URL(out.image)}catch{throw Error('La imagen debe ser una URL HTTPS válida.')}if(u.protocol!=='https:'||u.username||u.password)throw Error('La imagen debe ser una URL HTTPS válida.');out.image=u.href;}if(!['draft','published'].includes(p.status))throw Error('Estado inválido.');out.status=p.status;return out;}
function slug(t,id){return (t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,85)||'articulo')+'-'+id.slice(0,8);}
async function login(r,e){const t=now();const ip=r.headers.get('CF-Connecting-IP')||'local';const key=hex(await hash(ip+'\0'+e.ADMIN_PASSWORD));
const attempt=await e.BLOG_DB.prepare('INSERT INTO login_attempts(ip_hash,window_start,attempts) VALUES(?,?,1) ON CONFLICT(ip_hash) DO UPDATE SET attempts=CASE WHEN window_start<=? THEN 1 ELSE attempts+1 END,window_start=CASE WHEN window_start<=? THEN excluded.window_start ELSE window_start END RETURNING attempts').bind(key,t,t-900,t-900).first();
if(attempt.attempts>6)return fail('Demasiados intentos. Espera 15 minutos.',429);
const b=await data(r);const u=typeof b?.username==='string'?b.username:'';const p=typeof b?.password==='string'?b.password:'';
const [userOK,passOK]=await Promise.all([equals(u,e.ADMIN_USERNAME),equals(p,e.ADMIN_PASSWORD)]);
if(!userOK||!passOK)return fail('Usuario o contraseña incorrectos.',401);
const token=hex(crypto.getRandomValues(new Uint8Array(32)));
await e.BLOG_DB.batch([
e.BLOG_DB.prepare('DELETE FROM login_attempts WHERE ip_hash=? OR window_start<?').bind(key,t-86400),
e.BLOG_DB.prepare('DELETE FROM sessions WHERE expires_at<=?').bind(t),
e.BLOG_DB.prepare('INSERT INTO sessions(token_hash,expires_at) VALUES(?,?)').bind(await sessionHash(token,e),t+SESSION_TTL)]);
return json({authenticated:true},200,{'Set-Cookie':cookie(token,SESSION_TTL)});}
async function api(r,e,url){const path=url.pathname,method=r.method;if(!e.BLOG_DB)return fail('La base de datos aún no está configurada.',503);
if(path==='/api/posts'&&method==='GET'){const {results}=await e.BLOG_DB.prepare("SELECT slug,title,category,summary,image,published_at FROM posts WHERE status='published' ORDER BY published_at DESC LIMIT 100").all();return json(results)}
if(!path.startsWith('/api/admin/'))return fail('No encontrado.',404);
if(!configured(e))return fail('Configura el usuario y contraseña privados en Cloudflare.',503);
if(!['GET','HEAD'].includes(method)){if(r.headers.get('Origin')!==url.origin)return fail('Origen no autorizado.',403);if(method!=='DELETE'&&!r.headers.get('Content-Type')?.startsWith('application/json'))return fail('Formato no admitido.',415);}
if(path==='/api/admin/login'&&method==='POST')return login(r,e);
if(path==='/api/admin/session'&&method==='GET')return json({authenticated:await authorized(r,e)});
if(!await authorized(r,e))return fail('Inicia sesión.',401);
if(path==='/api/admin/logout'&&method==='POST'){await e.BLOG_DB.prepare('DELETE FROM sessions WHERE token_hash=?').bind(await sessionHash(cookieToken(r),e)).run();return json({ok:true},200,{'Set-Cookie':cookie('',0)});}
if(path==='/api/admin/posts'&&method==='GET'){const {results}=await e.BLOG_DB.prepare('SELECT * FROM posts ORDER BY updated_at DESC LIMIT 500').all();return json(results)}
if(path==='/api/admin/posts'&&method==='POST'){const p=clean(await data(r)),id=crypto.randomUUID(),t=now(),s=slug(p.title,id);await e.BLOG_DB.prepare('INSERT INTO posts(id,slug,title,category,summary,image,body,status,created_at,updated_at,published_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)').bind(id,s,p.title,p.category,p.summary,p.image,p.body,p.status,t,t,p.status==='published'?t:null).run();return json({id,slug:s},201);}
const m=path.match(/^\/api\/admin\/posts\/([a-f0-9-]{36})$/);
if(m){const id=m[1];const old=await e.BLOG_DB.prepare('SELECT id,slug,published_at FROM posts WHERE id=?').bind(id).first();if(!old)return fail('Artículo no encontrado.',404);
if(method==='PUT'){const p=clean(await data(r)),t=now();await e.BLOG_DB.prepare('UPDATE posts SET title=?,category=?,summary=?,image=?,body=?,status=?,updated_at=?,published_at=? WHERE id=?').bind(p.title,p.category,p.summary,p.image,p.body,p.status,t,p.status==='published'?(old.published_at||t):null,id).run();return json({id,slug:old.slug});}
if(method==='DELETE'){await e.BLOG_DB.prepare('DELETE FROM posts WHERE id=?').bind(id).run();return json({ok:true});}}
return fail('No encontrado.',404);}
async function article(e,url){if(!e.BLOG_DB)return new Response('Blog sin configurar.',{status:503});const slug=url.pathname.slice(6);if(!/^[a-z0-9-]+$/.test(slug))return new Response('Artículo no encontrado.',{status:404});const p=await e.BLOG_DB.prepare("SELECT * FROM posts WHERE slug=? AND status='published'").bind(slug).first();if(!p)return new Response('Artículo no encontrado.',{status:404});
const date=new Intl.DateTimeFormat('es-PE',{dateStyle:'long',timeZone:'America/Lima'}).format(new Date(p.published_at*1000));
return new Response('<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escape(p.title)+' | Power Blog</title><meta name="description" content="'+escape(p.summary)+'"><link rel="canonical" href="'+escape(url.origin+'/blog/'+slug)+'"><link rel="stylesheet" href="/assets/css/blog.css"></head><body><header class="top"><div class="wrap"><a class="brand" href="/efra.html">EFRA EXTRA <span>POWER</span></a><a class="back" href="/power-blog.html">← Power Blog</a></div></header><main class="wrap"><article class="article"><div class="tag">'+escape(p.category)+' · '+escape(date)+'</div><h1>'+escape(p.title)+'</h1><p class="summary">'+escape(p.summary)+'</p>'+(p.image?'<img src="'+escape(p.image)+'" alt="" referrerpolicy="no-referrer">':'')+'<div class="article-content">'+escape(p.body)+'</div><p><a class="btn secondary" href="/power-blog.html">Volver al blog</a></p></article></main><footer class="footer">© Efra Extra Power</footer></body></html>',{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; style-src 'self'; img-src 'self' https:; base-uri 'none'; frame-ancestors 'none'"}});
}
const ADMIN_HOST='vl.extra-power.pro';
const ADMIN_ASSETS=new Set(['/assets/css/blog.css','/assets/js/blog-admin.js']);
const PUBLIC_PAGES=new Map([['/','/index.html'],['/index','/index.html'],['/index.html','/index.html'],['/efra','/efra.html'],['/efra.html','/efra.html'],['/power-blog','/power-blog.html'],['/power-blog.html','/power-blog.html']]);
const notFound=()=>new Response('No encontrado.',{status:404,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
function privateResponse(res){
 const h=new Headers(res.headers);
 h.set('Cache-Control','no-store');h.set('X-Robots-Tag','noindex, nofollow');h.set('X-Frame-Options','DENY');h.set('X-Content-Type-Options','nosniff');h.set('Referrer-Policy','no-referrer');
 h.set('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' https:; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");
 return new Response(res.body,{status:res.status,headers:h});
}
export default {async fetch(request,env){
 const url=new URL(request.url),path=url.pathname,admin=url.hostname===ADMIN_HOST;
 try{
  if(admin){
   if(url.protocol!=='https:')return new Response('Usa HTTPS para acceder al panel.',{status:403,headers:{'Cache-Control':'no-store'}});
   if(path.startsWith('/api/admin/'))return privateResponse(await api(request,env,url));
   if(!['GET','HEAD'].includes(request.method))return notFound();
   if(path==='/')return privateResponse(await env.ASSETS.fetch(new Request(new URL('/vl.html',url),request)));
   if(ADMIN_ASSETS.has(path))return privateResponse(await env.ASSETS.fetch(request));
   return notFound();
  }
  // Fuera del subdominio administrativo, solo se exponen rutas públicas explícitas.
  if(path==='/api/posts')return await api(request,env,url);
  if(!['GET','HEAD'].includes(request.method))return notFound();
  if(path.startsWith('/blog/'))return await article(env,url);
  if(path==='/blog')return Response.redirect(url.origin+'/power-blog.html',302);
  if(PUBLIC_PAGES.has(path))return env.ASSETS.fetch(new Request(new URL(PUBLIC_PAGES.get(path),url),request));
  if(/^\/assets\/(css|js|images)\/[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*\.[A-Za-z0-9]+$/.test(path)&&path!=='/assets/js/blog-admin.js')return env.ASSETS.fetch(request);
  return notFound();
 }catch(err){
  if(path.startsWith('/api/')){const m=err?.message||'';if(/^(Datos |Completa |Revisa |La imagen |Estado inválido)/.test(m))return fail(m,400);return fail('No se pudo completar la operación. Revisa la configuración de Power Blog.',503)}
  return new Response('Servicio temporalmente no disponible.',{status:503});
 }
}};
