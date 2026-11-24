import { env } from 'cloudflare:workers';
export const dynamic='force-dynamic';
const enc=new TextEncoder();
const hex=(a:ArrayBuffer)=>Array.from(new Uint8Array(a),b=>b.toString(16).padStart(2,'0')).join('');
const random=()=>hex(crypto.getRandomValues(new Uint8Array(32)).buffer);
const digest=async(s:string)=>hex(await crypto.subtle.digest('SHA-256',enc.encode(s)));
async function password(s:string,salt:string){const key=await crypto.subtle.importKey('raw',enc.encode(s),'PBKDF2',false,['deriveBits']);return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode(salt),iterations:100000},key,256));}
function json(data:unknown,status=200,cookie?:string){return Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...(cookie?{'Set-Cookie':cookie}:{})}});}
async function api(req:Request){
 const db=env.DB;if(!db)return json({error:'Journal storage is temporarily unavailable.'},503);
 const url=new URL(req.url),action=url.pathname.split('/').pop();
 const mut=req.method!=='GET';
 if(mut&&(req.headers.get('Origin')!==url.origin||req.headers.get('Content-Type')!=='application/json'))return json({error:'Please submit from Inner Orbit.'},403);
 if(Number(req.headers.get('content-length')||0)>24000)return json({error:'Entry is too long.'},413);
 const token=req.headers.get('cookie')?.match(/(?:^|;\s*)io_session=([a-f0-9]{64})(?:;|$)/)?.[1];
 const tokenHash=token?await digest(token):'';
 const user=token?await db.prepare('SELECT accounts.id, accounts.email FROM sessions JOIN accounts ON accounts.id=sessions.user_id WHERE token=? AND expires>?').bind(tokenHash,Date.now()).first<{id:string,email:string}>():null;
 if(req.method==='GET'&&action==='session'){await db.prepare('SELECT 1 FROM accounts LIMIT 1').first();return json({user});}
 const cookie=(value:string,max=2592000)=>`io_session=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${max}${url.protocol==='https:'?'; Secure':''}`;
 let body:any={};if(mut){const raw=await req.text();if(raw.length>24000)return json({error:'Entry is too long.'},413);try{body=JSON.parse(raw)}catch{return json({error:'Invalid request.'},400)}}
 if(req.method==='POST'&&action==='logout'){
  if(typeof body.userId!=='string')return json({error:'Confirm the account before signing out.'},400);
  if(!user)return json({error:'Your session has changed. Refresh account status before signing out.'},401);
  if(user.id!==body.userId)return json({error:'Your session has changed. Refresh account status before signing out.'},409);
  await db.prepare('DELETE FROM sessions WHERE token=? AND user_id=?').bind(tokenHash,user.id).run();return json({ok:true},200,cookie('',0));
 }
 if(req.method==='POST'&&(action==='login'||action==='register')){
  const email=typeof body.email==='string'?body.email.trim().toLowerCase():'',pass=body.password;
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||typeof pass!=='string'||pass.length<12||pass.length>128)return json({error:'Use a valid email and a password of 12–128 characters.'},400);
  const key=await digest(`${req.headers.get('cf-connecting-ip')||'local'}:${Math.floor(Date.now()/900000)}`);
  const rate=await db.prepare('INSERT INTO attempts (key,count,expires) VALUES (?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1 RETURNING count').bind(key,Date.now()+900000).first<{count:number}>();
  if((rate?.count||0)>20)return json({error:'Too many attempts. Please try again in 15 minutes.'},429);
  let row=await db.prepare('SELECT * FROM accounts WHERE email=?').bind(email).first<any>();
  const salt=row?.salt||random(),hash=await password(pass,salt);
  if(action==='register'){
   if(row)return json({error:'Unable to create this account. Try signing in with your existing details.'},400);
   row={id:crypto.randomUUID(),email};
   try{await db.prepare('INSERT INTO accounts (id,email,hash,salt,created) VALUES (?,?,?,?,?)').bind(row.id,email,hash,salt,Date.now()).run()}catch{return json({error:'Unable to create this account. Try signing in.'},400)}
  }else if(!row||hash!==row.hash)return json({error:'Email or password is incorrect.'},401);
  const next=random();await db.prepare('INSERT INTO sessions (token,user_id,expires) VALUES (?,?,?)').bind(await digest(next),row.id,Date.now()+2592000000).run();
  await db.batch([db.prepare('DELETE FROM sessions WHERE expires<?').bind(Date.now()),db.prepare('DELETE FROM attempts WHERE expires<?').bind(Date.now())]);
  return json({user:{id:row.id,email}},200,cookie(next));
 }
 if(!user)return json({error:'Sign in to access your Soul Journal.'},401);
 if(action==='journal'&&req.method==='GET'){const rows=await db.prepare('SELECT id,question,answer,context,created FROM journal WHERE user_id=? ORDER BY created DESC LIMIT 500').bind(user.id).all();return json({entries:rows.results});}
 if(action==='journal'&&req.method==='POST'){
  const {question,answer,context}=body;
  if(typeof question!=='string'||!question.trim()||question.length>1500||typeof answer!=='string'||!answer.trim()||answer.length>10000||typeof context!=='string'||context.length>1000)return json({error:'Add a response (up to 10,000 characters).'},400);
  const id=crypto.randomUUID(),created=Date.now();await db.prepare('INSERT INTO journal (id,user_id,question,answer,context,created) VALUES (?,?,?,?,?,?)').bind(id,user.id,question.trim(),answer.trim(),context,created).run();return json({entry:{id,question,answer,context,created}},201);
 }
 if(action==='journal'&&req.method==='DELETE'){await db.prepare('DELETE FROM journal WHERE id=? AND user_id=?').bind(String(body.id),user.id).run();return json({ok:true});}
 return json({error:'Not found.'},404);
}
async function safe(req:Request){try{return await api(req)}catch{return json({error:'The journal could not be reached. Your text has not been cleared; please try again.'},503)}}
export {safe as GET,safe as POST,safe as DELETE};
