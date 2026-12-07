import { isPublicGalaxyTheme } from '../../../../lib/public-galaxy';
import { ACCOUNT_CHARTS_KEY, parseAccountCharts } from '../../../../observatory/src/lib/account-charts';
import { env } from 'cloudflare:workers';
import { resolveEntitlements, type EntitlementRow } from '../entitlement-model';
export const dynamic='force-dynamic';
const enc=new TextEncoder();
const hex=(a:ArrayBuffer)=>Array.from(new Uint8Array(a),b=>b.toString(16).padStart(2,'0')).join('');
const random=()=>hex(crypto.getRandomValues(new Uint8Array(32)).buffer);
const digest=async(s:string)=>hex(await crypto.subtle.digest('SHA-256',enc.encode(s)));
const dataCategory:Record<string,string>={'inner-orbit-universe-v2':'progress','inner-orbit-demo-v1':'progress','inner-orbit-world-v1':'progress','inner-orbit-natal-input':'birthChart','inner-orbit-chart-view':'birthChart','inner-orbit-numerology-v1':'birthChart','inner-orbit:imported-birth:v1':'birthChart','inner-orbit-experience-v1':'appearanceAudio','inner-orbit:alchemy:journey:v1':'alchemy'};
const chartPlanetNames=['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto'];
const pairKey=(a:string,b:string)=>a<b?`${a}:${b}`:`${b}:${a}`;
const emptyAccountData=()=>({version:1,profile:{displayName:'',avatarForm:null},preferences:{sync:{progress:false,birthChart:false,appearanceAudio:false,alchemy:false}},records:{},conflicts:[]});
interface AccountRecord { value: string; updatedAt: number; }
interface AccountConflict { key: string; source: 'device' | 'account'; value: string; updatedAt: number; deleted?: boolean; }
interface AccountSnapshot { version: number; profile: { displayName: string; avatarForm: 'feminine' | 'masculine' | 'androgynous' | null }; preferences: { sync: Record<string, boolean> }; records: Record<string, AccountRecord>; conflicts: AccountConflict[]; }
function validAccountData(value: unknown): value is AccountSnapshot {
 if (!value || typeof value !== 'object') return false;
 const v = value as Record<string, unknown>;
 if (v.version !== 1) return false;
 const profile = v.profile as { displayName?: unknown; avatarForm?: unknown } | undefined;
 if (typeof profile?.displayName !== 'string' || profile.displayName.length > 80) return false;
 if (profile.avatarForm !== null && !['feminine', 'masculine', 'androgynous'].includes(profile.avatarForm as string)) return false;
 const preferences = v.preferences as { sync?: Record<string, unknown> } | undefined;
 if (!preferences?.sync || typeof preferences.sync !== 'object') return false;
 if (!v.records || typeof v.records !== 'object' || Array.isArray(v.records)) return false;
 if (!Array.isArray(v.conflicts) || v.conflicts.length > 100) return false;
 for (const category of ['progress', 'birthChart', 'appearanceAudio', 'alchemy']) { if (typeof preferences.sync[category] !== 'boolean') return false; }
 for (const [key, record] of Object.entries(v.records as Record<string, AccountRecord>)) {
  if (typeof record?.value !== 'string' || !Number.isSafeInteger(record.updatedAt) || record.updatedAt < 0) return false;
  if (key === ACCOUNT_CHARTS_KEY) { if (record.value.length > 16000) return false; try { parseAccountCharts(record.value); } catch { return false; } }
  else if (!dataCategory[key] || !preferences.sync[dataCategory[key]] || record.value.length > 120000) return false;
 }
 for (const conflict of v.conflicts as AccountConflict[]) { if (!dataCategory[conflict?.key] || !preferences.sync[dataCategory[conflict.key]] || !['device', 'account'].includes(conflict.source) || typeof conflict.value !== 'string' || conflict.value.length > 120000 || !Number.isSafeInteger(conflict.updatedAt) || conflict.updatedAt < 0 || (conflict.deleted !== undefined && typeof conflict.deleted !== 'boolean')) return false; }
 return JSON.stringify(value).length <= 240000;
}
async function password(s:string,salt:string){const key=await crypto.subtle.importKey('raw',enc.encode(s),'PBKDF2',false,['deriveBits']);return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode(salt),iterations:100000},key,256));}
function json(data:unknown,status=200,cookie?:string){return Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...(cookie?{'Set-Cookie':cookie}:{})}});}
interface DBResult { meta?: { changes?: number }; changes?: number; }
const changed = (result: DBResult | null | undefined) => Number(result?.meta?.changes ?? result?.changes ?? 0) > 0;
async function api(req:Request){
 const db=env.DB;if(!db)return json({error:'Journal storage is temporarily unavailable.'},503);
 const url=new URL(req.url),action=url.pathname.split('/').pop();
 const mut=req.method!=='GET';
 if(mut&&(req.headers.get('Origin')!==url.origin||req.headers.get('Content-Type')!=='application/json'))return json({error:'Please submit from Inner Orbit.'},403);
 const maxBody=action==='data'?260000:24000;
 if(Number(req.headers.get('content-length')||0)>maxBody)return json({error:'Entry is too long.'},413);
 const token=req.headers.get('cookie')?.match(/(?:^|;\s*)io_session=([a-f0-9]{64})(?:;|$)/)?.[1];
 const tokenHash=token?await digest(token):'';
 const user=token?await db.prepare('SELECT accounts.id, accounts.email FROM sessions JOIN accounts ON accounts.id=sessions.user_id WHERE token=? AND expires>?').bind(tokenHash,Date.now()).first<{id:string,email:string}>():null;
 if(req.method==='GET'&&action==='session'){await db.prepare('SELECT 1 FROM accounts LIMIT 1').first();return json({user});}
 if(req.method==='GET'&&action==='entitlements'){
  if(!user)return json({tier:'soulseed',grants:[]});
  const rows=await db.prepare("SELECT entitlement_key,source,status,granted_at,expires_at,revoked_at FROM commerce_entitlements WHERE user_id=? AND status='active' AND granted_at<=? AND (expires_at IS NULL OR expires_at>?)").bind(user.id,Date.now(),Date.now()).all<EntitlementRow>();
  return json(resolveEntitlements(rows.results));
 }
 if(req.method==='GET'&&action==='stardust'){
  if(!user)return json({balance:0,activity:[]});
  const [row,activity]=await Promise.all([
   db.prepare('SELECT COALESCE(SUM(amount),0) AS balance FROM stardust_transactions WHERE user_id=?').bind(user.id).first<{balance:number}>(),
   db.prepare('SELECT event_type,amount,created_at FROM stardust_transactions WHERE user_id=? ORDER BY created_at DESC,id DESC LIMIT 50').bind(user.id).all<{event_type:'earn'|'redeem',amount:number,created_at:number}>()
  ]);
  return json({balance:row?.balance??0,activity:activity.results.map(entry=>({type:entry.event_type,amount:entry.amount,createdAt:entry.created_at}))});
 }
 const cookie=(value:string,max=2592000)=>`io_session=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${max}${url.protocol==='https:'?'; Secure':''}`;
 let body: Record<string, unknown> = {}; if (mut) { const raw = await req.text(); if (raw.length > maxBody) return json({ error: 'Entry is too long.' }, 413); try { body = JSON.parse(raw) as Record<string, unknown> } catch { return json({ error: 'Invalid request.' }, 400) } }
 if(req.method==='POST'&&action==='logout'){
  if(typeof body.userId!=='string')return json({error:'Confirm the account before signing out.'},400);
  if(!user)return json({error:'Your session has changed. Refresh account status before signing out.'},401);
  if(user.id!==body.userId)return json({error:'Your session has changed. Refresh account status before signing out.'},409);
  await db.prepare('DELETE FROM sessions WHERE token=? AND user_id=?').bind(tokenHash,user.id).run();return json({ok:true},200,cookie('',0));
 }
 if(req.method==='POST'&&action==='delete-account'){
  if(!user)return json({error:'Sign in again before deleting this account.'},401);
  if(body.confirmation!=='DELETE'||typeof body.password!=='string'||body.password.length<12||body.password.length>128)return json({error:'Confirm deletion and re-enter your password.'},400);
  const key=await digest(`${req.headers.get('cf-connecting-ip')||'local'}:delete:${Math.floor(Date.now()/900000)}`);
  const rate=await db.prepare('INSERT INTO attempts (key,count,expires) VALUES (?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1 RETURNING count').bind(key,Date.now()+900000).first<{count:number}>();
  if((rate?.count||0)>20)return json({error:'Too many attempts. Please try again in 15 minutes.'},429);
  const account=await db.prepare('SELECT hash,salt FROM accounts WHERE id=?').bind(user.id).first<{hash:string,salt:string}>();
  if(!account||await password(body.password,account.salt)!==account.hash)return json({error:'Password is incorrect. No account data was deleted.'},403);
  await db.batch([
   db.prepare('DELETE FROM sessions WHERE user_id=?').bind(user.id),
   db.prepare('DELETE FROM journal WHERE user_id=?').bind(user.id),
   db.prepare('DELETE FROM library_accounts WHERE user_id=?').bind(user.id),
   db.prepare('DELETE FROM account_data WHERE user_id=?').bind(user.id),
   db.prepare('DELETE FROM commerce_entitlements WHERE user_id=?').bind(user.id),
   db.prepare('DELETE FROM stardust_transactions WHERE user_id=?').bind(user.id),
   db.prepare('DELETE FROM public_profiles WHERE user_id=?').bind(user.id),
   db.prepare('DELETE FROM accounts WHERE id=?').bind(user.id)
  ]);
  return json({ok:true,deleted:['account','sessions','journal','library','accountData','commerceEntitlements','stardust','publicProfile']},200,cookie('',0));
 }
 if(req.method==='POST'&&action==='report-profile'){
  if(!user)return json({error:'Sign in before reporting a celestial profile.'},401);
  const slug=typeof body.slug==='string'?body.slug:'';
  const reason=body.reason;
  if(!/^[a-f0-9]{64}$/.test(slug)||!['impersonation','harassment','spam','other'].includes(reason as string))return json({error:'Choose a profile and report reason.'},400);
  const target=await db.prepare('SELECT user_id FROM public_profiles WHERE slug=? AND published=1 AND (share_name=1 OR share_avatar=1)').bind(slug).first<{user_id:string}>();
  if(!target)return json({error:'This celestial profile is unavailable.'},404);
  if(target.user_id===user.id)return json({error:'You cannot report your own profile.'},400);
  const key=await digest(`${user.id}:profile-report:${Math.floor(Date.now()/86400000)}`);
  const rate=await db.prepare('INSERT INTO attempts (key,count,expires) VALUES (?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1 RETURNING count').bind(key,Date.now()+86400000).first<{count:number}>();
  if((rate?.count||0)>5)return json({error:'Report limit reached. Try again tomorrow.'},429);
  await db.prepare('INSERT INTO profile_reports (id,reporter_id,target_slug,reason,created) VALUES (?,?,?,?,?)').bind(crypto.randomUUID(),user.id,slug,reason,Date.now()).run();
  return json({ok:true},201);
 }
 if((req.method==='POST'||req.method==='DELETE')&&action==='block-profile'){
  if(!user)return json({error:'Sign in before blocking a celestial profile.'},401);
  const slug=typeof body.slug==='string'?body.slug:'';
  if(!/^[a-f0-9]{64}$/.test(slug))return json({error:'Choose a valid celestial profile.'},400);
  const target=await db.prepare('SELECT user_id FROM public_profiles WHERE slug=?').bind(slug).first<{user_id:string}>();
  if(!target)return json({error:'This celestial profile is unavailable.'},404);
  if(target.user_id===user.id)return json({error:'You cannot block your own profile.'},400);
  if(req.method==='DELETE')await db.prepare('DELETE FROM profile_blocks WHERE blocker_id=? AND blocked_id=?').bind(user.id,target.user_id).run();
  else await db.batch([
   db.prepare('INSERT INTO profile_blocks (blocker_id,blocked_id,created) VALUES (?,?,?) ON CONFLICT(blocker_id,blocked_id) DO NOTHING').bind(user.id,target.user_id,Date.now()),
   db.prepare("UPDATE profile_connections SET status='revoked',updated=? WHERE pair_key=? AND status IN ('pending','accepted')").bind(Date.now(),pairKey(user.id,target.user_id)),
   db.prepare('DELETE FROM profile_connection_charts WHERE connection_id IN (SELECT id FROM profile_connections WHERE pair_key=?)').bind(pairKey(user.id,target.user_id)),
   db.prepare('DELETE FROM profile_connection_milestones WHERE connection_id IN (SELECT id FROM profile_connections WHERE pair_key=?)').bind(pairKey(user.id,target.user_id))
  ]);
  return json({ok:true,blocked:req.method==='POST'});
 }
 if(req.method==='GET'&&action==='connection-state'){
  if(!user)return json({error:'Sign in to request a connection.'},401);
  const slug=url.searchParams.get('slug')||'';
  if(!/^[a-f0-9]{64}$/.test(slug))return json({error:'Choose a valid celestial profile.'},400);
  const target=await db.prepare('SELECT user_id FROM public_profiles WHERE slug=? AND published=1 AND (share_name=1 OR share_avatar=1)').bind(slug).first<{user_id:string}>();
  if(!target)return json({error:'This celestial profile is unavailable.'},404);
  if(target.user_id===user.id)return json({state:'self'});
  const blocked=await db.prepare('SELECT 1 FROM profile_blocks WHERE (blocker_id=? AND blocked_id=?) OR (blocker_id=? AND blocked_id=?)').bind(user.id,target.user_id,target.user_id,user.id).first();
  if(blocked)return json({error:'This celestial profile is unavailable.'},404);
  const active=await db.prepare("SELECT requester_id,status FROM profile_connections WHERE pair_key=? AND status IN ('pending','accepted')").bind(pairKey(user.id,target.user_id)).first<{requester_id:string,status:string}>();
  return json({state:active?.status==='accepted'?'connected':active?.requester_id===user.id?'sent':active?'received':'none'});
 }
 if(req.method==='POST'&&action==='connection-request'){
  if(!user)return json({error:'Sign in before requesting a connection.'},401);
  const slug=typeof body.slug==='string'?body.slug:'';
  if(!/^[a-f0-9]{64}$/.test(slug))return json({error:'Choose a valid celestial profile.'},400);
  const target=await db.prepare('SELECT user_id FROM public_profiles WHERE slug=? AND published=1 AND (share_name=1 OR share_avatar=1)').bind(slug).first<{user_id:string}>();
  if(!target)return json({error:'This celestial profile is unavailable.'},404);
  if(target.user_id===user.id)return json({error:'You cannot connect to your own profile.'},400);
  const blocked=await db.prepare('SELECT 1 FROM profile_blocks WHERE (blocker_id=? AND blocked_id=?) OR (blocker_id=? AND blocked_id=?)').bind(user.id,target.user_id,target.user_id,user.id).first();
  if(blocked)return json({error:'This celestial profile is unavailable.'},404);
  const key=pairKey(user.id,target.user_id),active=await db.prepare("SELECT id FROM profile_connections WHERE pair_key=? AND status IN ('pending','accepted')").bind(key).first();
  if(active)return json({error:'A connection request or connection already exists.'},409);
  const declined=await db.prepare("SELECT requester_id FROM profile_connections WHERE pair_key=? AND status='declined' ORDER BY updated DESC LIMIT 1").bind(key).first<{requester_id:string}>();
  if(declined?.requester_id===user.id)return json({error:'This person declined the earlier request. They can choose to send you a request later.'},409);
  const rateKey=await digest(`${user.id}:connection-request:${Math.floor(Date.now()/86400000)}`);
  const rate=await db.prepare('INSERT INTO attempts (key,count,expires) VALUES (?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1 RETURNING count').bind(rateKey,Date.now()+86400000).first<{count:number}>();
  if((rate?.count||0)>10)return json({error:'Connection request limit reached. Try again tomorrow.'},429);
  const id=crypto.randomUUID(),now=Date.now();
  const created=await db.prepare("INSERT INTO profile_connections (id,pair_key,requester_id,recipient_id,status,created,updated) VALUES (?,?,?,?,'pending',?,?) ON CONFLICT DO NOTHING RETURNING id").bind(id,key,user.id,target.user_id,now,now).first<{id:string}>();
  if(!created)return json({error:'A connection request or connection already exists.'},409);
  return json({ok:true,id},201);
 }
 if(req.method==='POST'&&action==='connection-response'){
  if(!user)return json({error:'Sign in to respond to connection requests.'},401);
  const id=typeof body.id==='string'?body.id:'',decision=body.decision;
  if(!id||!['accept','decline'].includes(decision as string))return json({error:'Choose a request and accept or decline it.'},400);
  const request=await db.prepare("SELECT requester_id,recipient_id FROM profile_connections WHERE id=? AND status='pending'").bind(id).first<{requester_id:string,recipient_id:string}>();
  if(!request||request.recipient_id!==user.id)return json({error:'This connection request is unavailable.'},404);
  if(decision==='accept'){
   const blocked=await db.prepare('SELECT 1 FROM profile_blocks WHERE (blocker_id=? AND blocked_id=?) OR (blocker_id=? AND blocked_id=?)').bind(user.id,request.requester_id,request.requester_id,user.id).first();
   if(blocked)return json({error:'This connection request is unavailable.'},404);
  }
  const status=decision==='accept'?'accepted':'declined',updated=await db.prepare('UPDATE profile_connections SET status=?,updated=? WHERE id=? AND recipient_id=? AND status=\'pending\'').bind(status,Date.now(),id,user.id).run();
  if(!changed(updated))return json({error:'This connection request was already answered.'},409);
  return json({ok:true,status});
 }
 if(req.method==='POST'&&action==='connection-end'){
  if(!user)return json({error:'Sign in to manage connections.'},401);
  const id=typeof body.id==='string'?body.id:'';
  const connection=await db.prepare("SELECT requester_id,status FROM profile_connections WHERE id=? AND (requester_id=? OR recipient_id=?) AND status IN ('pending','accepted')").bind(id,user.id,user.id).first<{requester_id:string,status:string}>();
  if(!connection||connection.status==='pending'&&connection.requester_id!==user.id)return json({error:'This connection is unavailable.'},404);
  const results=await db.batch([
   db.prepare("UPDATE profile_connections SET status='revoked',updated=? WHERE id=? AND (requester_id=? OR recipient_id=?) AND status IN ('pending','accepted')").bind(Date.now(),id,user.id,user.id),
   db.prepare('DELETE FROM profile_connection_charts WHERE connection_id=?').bind(id),
   db.prepare('DELETE FROM profile_connection_milestones WHERE connection_id=?').bind(id)
  ]);
  if(!changed(results[0]))return json({error:'This connection was already closed.'},409);
  return json({ok:true,status:'revoked'});
 }
 if(req.method==='POST'&&action==='connection-chart-consent'){
  if(!user)return json({error:'Sign in to manage chart-sharing consent.'},401);
  const id=typeof body.id==='string'?body.id:'',enabled=body.enabled;
  if(!id||typeof enabled!=='boolean')return json({error:'Choose a connection and set chart-sharing consent.'},400);
  const connection=await db.prepare("SELECT requester_id,recipient_id FROM profile_connections WHERE id=? AND status='accepted' AND (requester_id=? OR recipient_id=?) AND NOT EXISTS (SELECT 1 FROM profile_blocks b WHERE (b.blocker_id=profile_connections.requester_id AND b.blocked_id=profile_connections.recipient_id) OR (b.blocker_id=profile_connections.recipient_id AND b.blocked_id=profile_connections.requester_id))").bind(id,user.id,user.id).first<{requester_id:string,recipient_id:string}>();
  if(!connection)return json({error:'This connection is unavailable.'},404);
  const column=connection.requester_id===user.id?'requester_chart_consent':'recipient_chart_consent',statements=[db.prepare(`UPDATE profile_connections SET ${column}=?,updated=? WHERE id=? AND status='accepted'`).bind(enabled?1:0,Date.now(),id)];
  if(!enabled)statements.push(db.prepare('DELETE FROM profile_connection_charts WHERE connection_id=?').bind(id));
  const results=await db.batch(statements);
  if(!changed(results[0]))return json({error:'This connection is unavailable.'},404);
  const latest=await db.prepare('SELECT requester_id,requester_chart_consent,recipient_chart_consent FROM profile_connections WHERE id=?').bind(id).first<{requester_id:string,requester_chart_consent:number,recipient_chart_consent:number}>();
  if(!latest)return json({error:'This connection is unavailable.'},404);
  const you=latest.requester_id===user.id?!!latest.requester_chart_consent:!!latest.recipient_chart_consent,other=latest.requester_id===user.id?!!latest.recipient_chart_consent:!!latest.requester_chart_consent;
  return json({ok:true,chartSharing:{you,other,mutual:you&&other}});
 }
 if(action==='connection-chart-data'&&(req.method==='GET'||req.method==='POST')){
  if(!user)return json({error:'Sign in to manage shared chart placements.'},401);
  const id=req.method==='GET'?url.searchParams.get('id')||'':typeof body.id==='string'?body.id:'';
  if(!/^[a-f0-9-]{36}$/i.test(id))return json({error:'Choose a valid connection.'},400);
  let placements:number[]|null=null;
  if(req.method==='POST'){
   if(Object.keys(body).some(key=>!['id','placements'].includes(key))||Object.keys(body).length!==2||!Array.isArray(body.placements)||body.placements.length!==chartPlanetNames.length||body.placements.some((value:unknown)=>typeof value!=='number'||!Number.isFinite(value)||value<0||value>=360))return json({error:'Send exactly ten numeric planetary longitudes and no other chart data.'},400);
   placements=body.placements;
  }
  const connection=await db.prepare("SELECT requester_id,recipient_id FROM profile_connections WHERE id=? AND status='accepted' AND requester_chart_consent=1 AND recipient_chart_consent=1 AND (requester_id=? OR recipient_id=?) AND NOT EXISTS (SELECT 1 FROM profile_blocks b WHERE (b.blocker_id=profile_connections.requester_id AND b.blocked_id=profile_connections.recipient_id) OR (b.blocker_id=profile_connections.recipient_id AND b.blocked_id=profile_connections.requester_id))").bind(id,user.id,user.id).first<{requester_id:string,recipient_id:string}>();
  if(!connection)return json({error:'This shared chart is unavailable.'},404);
  if(req.method==='POST'){
   const updated=Date.now();
   await db.prepare('INSERT INTO profile_connection_charts (connection_id,user_id,placements,updated) VALUES (?,?,?,?) ON CONFLICT(connection_id,user_id) DO UPDATE SET placements=excluded.placements,updated=excluded.updated').bind(id,user.id,JSON.stringify(placements),updated).run();
   return json({ok:true,updatedAt:updated});
  }
  const otherUser=connection.requester_id===user.id?connection.recipient_id:connection.requester_id;
  const row=await db.prepare('SELECT placements,updated FROM profile_connection_charts WHERE connection_id=? AND user_id=?').bind(id,otherUser).first<{placements:string,updated:number}>();
  const values=row?JSON.parse(row.placements) as number[]:null;
  return json({chart:row&&values?{planets:chartPlanetNames.map((name,index)=>({name,longitude:values[index]})),updatedAt:row.updated}:null});
 }
 if(req.method==='POST'&&action==='connection-milestone-consent'){
  if(!user)return json({error:'Sign in to manage milestone-sharing consent.'},401);
  const id=typeof body.id==='string'?body.id:'',enabled=body.enabled;
  if(Object.keys(body).some(key=>!['id','enabled'].includes(key))||Object.keys(body).length!==2||!id||typeof enabled!=='boolean')return json({error:'Choose a connection and set milestone-sharing consent.'},400);
  const connection=await db.prepare("SELECT requester_id,recipient_id FROM profile_connections WHERE id=? AND status='accepted' AND (requester_id=? OR recipient_id=?) AND NOT EXISTS (SELECT 1 FROM profile_blocks b WHERE (b.blocker_id=profile_connections.requester_id AND b.blocked_id=profile_connections.recipient_id) OR (b.blocker_id=profile_connections.recipient_id AND b.blocked_id=profile_connections.requester_id))").bind(id,user.id,user.id).first<{requester_id:string,recipient_id:string}>();
  if(!connection)return json({error:'This connection is unavailable.'},404);
  const column=connection.requester_id===user.id?'requester_milestone_consent':'recipient_milestone_consent',statements=[db.prepare(`UPDATE profile_connections SET ${column}=?,updated=? WHERE id=? AND status='accepted'`).bind(enabled?1:0,Date.now(),id)];
  if(!enabled)statements.push(db.prepare('DELETE FROM profile_connection_milestones WHERE connection_id=?').bind(id));
  const results=await db.batch(statements);
  if(!changed(results[0]))return json({error:'This connection is unavailable.'},404);
  const latest=await db.prepare('SELECT requester_id,requester_milestone_consent,recipient_milestone_consent FROM profile_connections WHERE id=?').bind(id).first<{requester_id:string,requester_milestone_consent:number,recipient_milestone_consent:number}>();
  if(!latest)return json({error:'This connection is unavailable.'},404);
  const you=latest.requester_id===user.id?!!latest.requester_milestone_consent:!!latest.recipient_milestone_consent,other=latest.requester_id===user.id?!!latest.recipient_milestone_consent:!!latest.requester_milestone_consent;
  return json({ok:true,milestoneSharing:{you,other,mutual:you&&other}});
 }
 if(action==='connection-milestones'&&(req.method==='GET'||req.method==='POST'||req.method==='DELETE')){
  if(!user)return json({error:'Sign in to manage shared celebrations.'},401);
  const id=req.method==='GET'?url.searchParams.get('id')||'':typeof body.id==='string'?body.id:'';
  if(!/^[a-f0-9-]{36}$/i.test(id))return json({error:'Choose a valid connection.'},400);
  if(req.method==='POST'&&(Object.keys(body).some(key=>!['id','kind'].includes(key))||Object.keys(body).length!==2||!['journey','reading','practice'].includes(body.kind as string)))return json({error:'Choose a listed celebration without adding personal details.'},400);
  if(req.method==='DELETE'&&(Object.keys(body).some(key=>!['id','milestoneId'].includes(key))||Object.keys(body).length!==2||typeof body.milestoneId!=='string'))return json({error:'Choose a celebration to remove.'},400);
  const connection=await db.prepare("SELECT 1 FROM profile_connections WHERE id=? AND status='accepted' AND requester_milestone_consent=1 AND recipient_milestone_consent=1 AND (requester_id=? OR recipient_id=?) AND NOT EXISTS (SELECT 1 FROM profile_blocks b WHERE (b.blocker_id=profile_connections.requester_id AND b.blocked_id=profile_connections.recipient_id) OR (b.blocker_id=profile_connections.recipient_id AND b.blocked_id=profile_connections.requester_id))").bind(id,user.id,user.id).first();
  if(!connection)return json({error:'Shared celebrations are unavailable.'},404);
  if(req.method==='POST'){
   const rateKey=await digest(`${user.id}:${id}:connection-milestones:${Math.floor(Date.now()/86400000)}`);
   const rate=await db.prepare('INSERT INTO attempts (key,count,expires) VALUES (?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1 RETURNING count').bind(rateKey,Date.now()+86400000).first<{count:number}>();
   if((rate?.count||0)>20)return json({error:'Celebration sharing limit reached for this connection today.'},429);
   const milestoneId=crypto.randomUUID(),created=Date.now();
   const inserted=await db.prepare("INSERT INTO profile_connection_milestones (id,connection_id,creator_user_id,kind,created) SELECT ?,c.id,?,?,? FROM profile_connections c WHERE c.id=? AND c.status='accepted' AND c.requester_milestone_consent=1 AND c.recipient_milestone_consent=1 AND (c.requester_id=? OR c.recipient_id=?) AND NOT EXISTS (SELECT 1 FROM profile_blocks b WHERE (b.blocker_id=c.requester_id AND b.blocked_id=c.recipient_id) OR (b.blocker_id=c.recipient_id AND b.blocked_id=c.requester_id)) AND (SELECT COUNT(*) FROM profile_connection_milestones m WHERE m.connection_id=c.id)<100").bind(milestoneId,user.id,body.kind,created,id,user.id,user.id).run();
   if(!changed(inserted)){
    const total=await db.prepare('SELECT COUNT(*) AS count FROM profile_connection_milestones WHERE connection_id=?').bind(id).first<{count:number}>();
    if((total?.count||0)>=100)return json({error:'This connection has reached 100 shared celebrations. The entry creator must remove an older one first.'},409);
    return json({error:'Shared celebrations are unavailable.'},404);
   }
   return json({ok:true,milestone:{id:milestoneId,kind:body.kind,from:'you',created}},201);
  }
  if(req.method==='DELETE'){
   const result=await db.prepare('DELETE FROM profile_connection_milestones WHERE id=? AND connection_id=? AND creator_user_id=?').bind(body.milestoneId,id,user.id).run();
   return changed(result)?json({ok:true}):json({error:'This celebration is unavailable.'},404);
  }
  const rows=await db.prepare('SELECT id,creator_user_id,kind,created FROM profile_connection_milestones WHERE connection_id=? ORDER BY created DESC LIMIT 100').bind(id).all<{id:string,creator_user_id:string,kind:string,created:number}>();
  return json({milestones:rows.results.map(row=>({id:row.id,kind:row.kind,from:row.creator_user_id===user.id?'you':'connection',created:row.created}))});
 }
 if(req.method==='GET'&&action==='connections'){
  if(!user)return json({error:'Sign in to manage connections.'},401);
  const rows=await db.prepare("SELECT c.id,c.requester_id,c.recipient_id,c.status,c.requester_chart_consent,c.recipient_chart_consent,c.requester_milestone_consent,c.recipient_milestone_consent,c.created,c.updated,p.slug,p.display_name,p.avatar_form,p.share_name,p.share_avatar,p.published FROM profile_connections c LEFT JOIN public_profiles p ON p.user_id=CASE WHEN c.requester_id=? THEN c.recipient_id ELSE c.requester_id END WHERE (c.requester_id=? OR c.recipient_id=?) AND c.status IN ('pending','accepted') AND NOT EXISTS (SELECT 1 FROM profile_blocks b WHERE (b.blocker_id=c.requester_id AND b.blocked_id=c.recipient_id) OR (b.blocker_id=c.recipient_id AND b.blocked_id=c.requester_id)) ORDER BY c.updated DESC LIMIT 100").bind(user.id,user.id,user.id).all();
  const connections=rows.results.map((row)=>{const you=row.requester_id===user.id?!!row.requester_chart_consent:!!row.recipient_chart_consent,other=row.requester_id===user.id?!!row.recipient_chart_consent:!!row.requester_chart_consent,milestoneYou=row.requester_id===user.id?!!row.requester_milestone_consent:!!row.recipient_milestone_consent,milestoneOther=row.requester_id===user.id?!!row.recipient_milestone_consent:!!row.requester_milestone_consent;return{id:row.id,status:row.status,direction:row.recipient_id===user.id?'incoming':'outgoing',created:row.created,chartSharing:{you,other,mutual:you&&other},milestoneSharing:{you:milestoneYou,other:milestoneOther,mutual:milestoneYou&&milestoneOther},profile:{slug:row.published&&(row.share_name||row.share_avatar)?row.slug:null,displayName:row.published&&row.share_name?row.display_name:null,avatarForm:row.published&&row.share_avatar?row.avatar_form:null}}});
  return json({connections});
 }
 if(req.method==='GET'&&action==='discover'){
  if(!user)return json({error:'Sign in to discover celestial profiles.'},401);
  const query=(url.searchParams.get('query')||'').trim();
  if(query.length===1||query.length>60)return json({error:'Search with at least two characters, or leave the field empty to browse.'},400);
  const rateKey=await digest(`${user.id}:profile-discovery:${Math.floor(Date.now()/3600000)}`);
  const rate=await db.prepare('INSERT INTO attempts (key,count,expires) VALUES (?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1 RETURNING count').bind(rateKey,Date.now()+3600000).first<{count:number}>();
  if((rate?.count||0)>30)return json({error:'Discovery search limit reached. Try again in an hour.'},429);
  const rows=await db.prepare("SELECT p.slug,p.display_name,p.avatar_form,p.share_name,p.share_avatar FROM public_profiles p WHERE p.user_id<>? AND p.published=1 AND p.discoverable=1 AND (?=1 OR (p.share_name=1 AND instr(lower(p.display_name),lower(?))>0)) AND NOT EXISTS (SELECT 1 FROM profile_blocks b WHERE (b.blocker_id=? AND b.blocked_id=p.user_id) OR (b.blocker_id=p.user_id AND b.blocked_id=?)) AND NOT EXISTS (SELECT 1 FROM profile_connections c WHERE ((c.requester_id=? AND c.recipient_id=p.user_id) OR (c.requester_id=p.user_id AND c.recipient_id=?)) AND c.status IN ('pending','accepted')) ORDER BY CASE WHEN p.share_name=1 THEN p.display_name ELSE '' END COLLATE NOCASE,p.updated DESC LIMIT 20").bind(user.id,query?0:1,query,user.id,user.id,user.id,user.id).all();
  return json({profiles:rows.results.map((row)=>({slug:row.slug,displayName:row.share_name?row.display_name:null,avatarForm:row.share_avatar?row.avatar_form:null}))});
 }
 if(req.method==='GET'&&action==='blocked-profiles'){
  if(!user)return json({error:'Sign in to view blocked profiles.'},401);
  const rows=await db.prepare('SELECT p.slug,b.created FROM profile_blocks b JOIN public_profiles p ON p.user_id=b.blocked_id WHERE b.blocker_id=? ORDER BY b.created DESC').bind(user.id).all();
  return json({profiles:rows.results});
 }
 if(req.method==='POST'&&action==='public-profile-appeal'){
  if(!user)return json({error:'Sign in before appealing a profile decision.'},401);
  const statement=typeof body.statement==='string'?body.statement.trim():'';
  if(statement.length<20||statement.length>2000)return json({error:'Write an appeal of 20–2,000 characters. Do not include private or sensitive information.'},400);
  const profile=await db.prepare('SELECT slug FROM public_profiles WHERE user_id=?').bind(user.id).first<{slug:string}>();
  if(!profile)return json({error:'No profile decision is available to appeal.'},404);
  const report=await db.prepare("SELECT id FROM profile_reports WHERE target_slug=? AND status='actioned' ORDER BY reviewed_at DESC LIMIT 1").bind(profile.slug).first<{id:string}>();
  if(!report)return json({error:'No profile decision is available to appeal.'},404);
  const prior=await db.prepare("SELECT id,status FROM profile_appeals WHERE report_id=? AND status IN ('open','upheld','restored')").bind(report.id).first<{id:string,status:string}>();
  if(prior)return json({error:prior.status==='open'?'Your appeal is already under review.':'This profile decision already has a completed appeal.'},409);
  const id=crypto.randomUUID();
  const inserted=await db.prepare("INSERT INTO profile_appeals (id,target_user_id,report_id,statement,status,created) VALUES (?,?,?,?,'open',?) ON CONFLICT(report_id) DO NOTHING RETURNING id").bind(id,user.id,report.id,statement,Date.now()).first<{id:string}>();
  if(!inserted)return json({error:'This profile decision already has an appeal.'},409);
  return json({ok:true,appealId:id},201);
 }
 if(req.method==='GET'&&action==='moderation'){
  if(!user)return json({error:'Sign in to access moderation.'},401);
  const moderators=String((env as unknown as {IO_MODERATOR_ACCOUNT_IDS?:string}).IO_MODERATOR_ACCOUNT_IDS||'').split(',').map(value=>value.trim()).filter(Boolean);
  if(!moderators.includes(user.id))return json({error:'Moderation access is not configured for this account.'},403);
  const reports=await db.prepare("SELECT r.id,r.target_slug,r.reason,r.created FROM profile_reports r WHERE r.status='open' ORDER BY r.created ASC LIMIT 100").all();
  const appeals=await db.prepare("SELECT a.id,a.statement,a.created,a.report_id,p.slug FROM profile_appeals a JOIN public_profiles p ON p.user_id=a.target_user_id WHERE a.status='open' ORDER BY a.created ASC LIMIT 100").all();
  return json({reports:reports.results,appeals:appeals.results});
 }
 if(req.method==='POST'&&action==='moderation'){
  if(!user)return json({error:'Sign in to access moderation.'},401);
  const moderators=String((env as unknown as {IO_MODERATOR_ACCOUNT_IDS?:string}).IO_MODERATOR_ACCOUNT_IDS||'').split(',').map(value=>value.trim()).filter(Boolean);
  if(!moderators.includes(user.id))return json({error:'Moderation access is not configured for this account.'},403);
  const note=typeof body.note==='string'?body.note.trim():'';
  if(note.length>1000)return json({error:'Decision note must be 1,000 characters or fewer.'},400);
  if(typeof body.reportId==='string'){
   if(!['dismiss','remove'].includes(body.decision as string))return json({error:'Choose dismiss or remove.'},400);
   const report=await db.prepare("SELECT target_slug FROM profile_reports WHERE id=? AND status='open'").bind(body.reportId).first<{target_slug:string}>();
   if(!report)return json({error:'This report is already reviewed or unavailable.'},404);
   const now=Date.now(),status=body.decision==='remove'?'actioned':'dismissed';
   if(body.decision==='remove'){
    const results=await db.batch([
    db.prepare('UPDATE profile_reports SET status=?,reviewer_id=?,reviewed_at=?,resolution=? WHERE id=? AND status=\'open\'').bind(status,user.id,now,note||'Profile unpublished after review.',body.reportId),
    db.prepare("UPDATE public_profiles SET published=0,updated=? WHERE slug=? AND EXISTS (SELECT 1 FROM profile_reports WHERE id=? AND status='actioned' AND reviewer_id=?)").bind(now,report.target_slug,body.reportId,user.id)
    ]);
    if(!changed(results[0]))return json({error:'This report was already reviewed.'},409);
   }else{
    const result=await db.prepare('UPDATE profile_reports SET status=?,reviewer_id=?,reviewed_at=?,resolution=? WHERE id=? AND status=\'open\'').bind(status,user.id,now,note||'Report reviewed and dismissed.',body.reportId).run();
    if(!changed(result))return json({error:'This report was already reviewed.'},409);
   }
   return json({ok:true,status});
  }
  if(typeof body.appealId==='string'){
   if(!['restore','uphold'].includes(body.decision as string))return json({error:'Choose restore or uphold.'},400);
   const appeal=await db.prepare("SELECT a.target_user_id,a.report_id FROM profile_appeals a WHERE a.id=? AND a.status='open'").bind(body.appealId).first<{target_user_id:string,report_id:string}>();
   if(!appeal)return json({error:'This appeal is already reviewed or unavailable.'},404);
   const now=Date.now(),status=body.decision==='restore'?'restored':'upheld';
   if(body.decision==='restore'){
    const results=await db.batch([
    db.prepare('UPDATE profile_appeals SET status=?,reviewer_id=?,reviewed_at=?,decision_note=? WHERE id=? AND status=\'open\'').bind(status,user.id,now,note||'Profile restored after appeal.',body.appealId),
    db.prepare("UPDATE public_profiles SET published=CASE WHEN (share_name=1 AND display_name<>'') OR (share_avatar=1 AND avatar_form IS NOT NULL) THEN 1 ELSE 0 END,updated=? WHERE user_id=? AND EXISTS (SELECT 1 FROM profile_appeals WHERE id=? AND status='restored' AND reviewer_id=?)").bind(now,appeal.target_user_id,body.appealId,user.id),
    db.prepare("UPDATE profile_reports SET status='appeal_restored',reviewer_id=?,reviewed_at=?,resolution=? WHERE id=? AND EXISTS (SELECT 1 FROM profile_appeals WHERE id=? AND status='restored' AND reviewer_id=?)").bind(user.id,now,note||'Profile restored after appeal.',appeal.report_id,body.appealId,user.id)
    ]);
    if(!changed(results[0]))return json({error:'This appeal was already reviewed.'},409);
   }else{
    const result=await db.prepare('UPDATE profile_appeals SET status=?,reviewer_id=?,reviewed_at=?,decision_note=? WHERE id=? AND status=\'open\'').bind(status,user.id,now,note||'Removal upheld after appeal.',body.appealId).run();
    if(!changed(result))return json({error:'This appeal was already reviewed.'},409);
   }
   return json({ok:true,status});
  }
  return json({error:'Choose a report or appeal.'},400);
 }
 if(req.method==='POST'&&(action==='login'||action==='register')){
  const email=typeof body.email==='string'?body.email.trim().toLowerCase():'',pass=body.password;
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||typeof pass!=='string'||pass.length<12||pass.length>128)return json({error:'Use a valid email and a password of 12–128 characters.'},400);
  const key=await digest(`${req.headers.get('cf-connecting-ip')||'local'}:${Math.floor(Date.now()/900000)}`);
  const rate=await db.prepare('INSERT INTO attempts (key,count,expires) VALUES (?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1 RETURNING count').bind(key,Date.now()+900000).first<{count:number}>();
  if((rate?.count||0)>20)return json({error:'Too many attempts. Please try again in 15 minutes.'},429);
  let row=await db.prepare('SELECT id, email, hash, salt, created FROM accounts WHERE email=?').bind(email).first<{id:string;email:string;hash:string;salt:string;created:number}>();
  const salt=row?.salt||random(),hash=await password(pass,salt);
  if(action==='register'){
   if(row)return json({error:'Unable to create this account. Try signing in with your existing details.'},400);
   row={id:crypto.randomUUID(),email,hash,salt,created:Date.now()};
   try{await db.prepare('INSERT INTO accounts (id,email,hash,salt,created) VALUES (?,?,?,?,?)').bind(row.id,email,hash,salt,row.created).run()}catch{return json({error:'Unable to create this account. Try signing in.'},400)}
  }else if(!row||hash!==row.hash)return json({error:'Email or password is incorrect.'},401);
  const next=random();await db.prepare('INSERT INTO sessions (token,user_id,expires) VALUES (?,?,?)').bind(await digest(next),row.id,Date.now()+2592000000).run();
  await db.batch([db.prepare('DELETE FROM sessions WHERE expires<?').bind(Date.now()),db.prepare('DELETE FROM attempts WHERE expires<?').bind(Date.now())]);
  return json({user:{id:row.id,email}},200,cookie(next));
 }
 if(!user)return json({error:'Sign in to access your Soul Journal.'},401);
 if(action==='data'&&req.method==='GET'){
  const row=await db.prepare('SELECT revision,snapshot,updated FROM account_data WHERE user_id=?').bind(user.id).first<{revision:number,snapshot:string,updated:number}>();
  return json({userId:user.id,revision:row?.revision||0,updated:row?.updated||null,snapshot:row?JSON.parse(row.snapshot):emptyAccountData()});
 }
 if(action==='data'&&req.method==='PUT'){
  if(body.userId!==user.id||typeof body.revision!=='number'||!Number.isSafeInteger(body.revision)||body.revision<0||!validAccountData(body.snapshot))return json({error:'Account data is invalid or belongs to another account.'},400);
  for(const [key] of Object.entries(body.snapshot.records) as [string,unknown][]){const category=dataCategory[key];if(key!==ACCOUNT_CHARTS_KEY&&!body.snapshot.preferences.sync[category])return json({error:'Enable this data category before syncing it.'},403)}
  const encoded=JSON.stringify(body.snapshot),updated=Date.now();let result;
  if(body.revision===0)result=await db.prepare('INSERT INTO account_data (user_id,revision,snapshot,updated) VALUES (?,1,?,?) ON CONFLICT(user_id) DO NOTHING RETURNING revision').bind(user.id,encoded,updated).first<{revision:number}>();
  else result=await db.prepare('UPDATE account_data SET snapshot=?,revision=revision+1,updated=? WHERE user_id=? AND revision=? RETURNING revision').bind(encoded,updated,user.id,body.revision).first<{revision:number}>();
  if(!result){const latest=await db.prepare('SELECT revision,snapshot,updated FROM account_data WHERE user_id=?').bind(user.id).first<{revision:number,snapshot:string,updated:number}>();return json({error:'Another device changed account data.',revision:latest?.revision||0,snapshot:latest?JSON.parse(latest.snapshot):emptyAccountData()},409)}
  return json({revision:result.revision,updated});
 }
 if(action==='public-profile'&&req.method==='GET'){
  if(!user)return json({error:'Sign in to manage your public profile.'},401);
  const row=await db.prepare("SELECT p.slug,p.display_name,p.avatar_form,p.share_name,p.share_avatar,p.published,p.discoverable,p.galaxy_theme,(SELECT r.status FROM profile_reports r WHERE r.target_slug=p.slug AND r.status IN ('actioned','appeal_restored') ORDER BY r.reviewed_at DESC LIMIT 1) AS moderation_status,(SELECT a.status FROM profile_appeals a WHERE a.target_user_id=p.user_id ORDER BY a.created DESC LIMIT 1) AS appeal_status FROM public_profiles p WHERE p.user_id=?").bind(user.id).first<{slug:string;display_name:string;avatar_form:string;share_name:number;share_avatar:number;published:number;discoverable:number;galaxy_theme:string|null;moderation_status:string;appeal_status:string}>();
  return json({profile:row?{slug:row.slug,displayName:row.display_name,avatarForm:row.avatar_form,shareName:!!row.share_name,shareAvatar:!!row.share_avatar,published:!!row.published,discoverable:!!row.discoverable,galaxyTheme:row.galaxy_theme,url:row.published?`/profile/${row.slug}`:null,moderationStatus:row.moderation_status,appealStatus:row.appeal_status}:null});
 }
 if(action==='public-profile'&&req.method==='PUT'){
  if(!user)return json({error:'Sign in to manage your public profile.'},401);
  const displayName=typeof body.displayName==='string'?body.displayName.trim():null;
  const avatarForm=body.avatarForm===null?null:body.avatarForm as 'feminine'|'masculine'|'androgynous'|null;
  if(displayName===null||displayName.length>60||!['feminine','masculine','androgynous',null].includes(avatarForm)||typeof body.shareName!=='boolean'||typeof body.shareAvatar!=='boolean'||typeof body.published!=='boolean'||body.discoverable!==undefined&&typeof body.discoverable!=='boolean')return json({error:'Choose a public name, avatar, sharing fields and profile visibility.'},400);
  if(body.published&&(!body.shareName&&!body.shareAvatar||body.shareName&&!displayName||body.shareAvatar&&!avatarForm))return json({error:'Choose at least one complete field before publishing.'},400);
  if(body.galaxyTheme!==undefined&&body.galaxyTheme!==null&&!isPublicGalaxyTheme(body.galaxyTheme))return json({error:'Choose a listed galaxy theme or keep your galaxy private.'},400);
  const existing=await db.prepare('SELECT slug,discoverable,galaxy_theme FROM public_profiles WHERE user_id=?').bind(user.id).first<{slug:string,discoverable:number,galaxy_theme:string|null}>(),slug=existing?.slug||random(),updated=Date.now(),discoverable=body.discoverable??!!existing?.discoverable,canDiscover=discoverable&&body.published&&(body.shareName&&!!displayName||body.shareAvatar&&!!avatarForm);
  const galaxyTheme=body.published?(body.galaxyTheme===undefined?existing?.galaxy_theme??null:body.galaxyTheme):null;
  if(body.published){const restriction=await db.prepare("SELECT id FROM profile_reports WHERE target_slug=? AND status='actioned' LIMIT 1").bind(slug).first();if(restriction)return json({error:'This profile stays unpublished while its removal is active. Submit an appeal from these settings.'},403)}
  await db.prepare('INSERT INTO public_profiles (user_id,slug,display_name,avatar_form,share_name,share_avatar,published,discoverable,galaxy_theme,updated) VALUES (?,?,?,?,?,?,?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET display_name=excluded.display_name,avatar_form=excluded.avatar_form,share_name=excluded.share_name,share_avatar=excluded.share_avatar,published=excluded.published,discoverable=excluded.discoverable,galaxy_theme=excluded.galaxy_theme,updated=excluded.updated').bind(user.id,slug,displayName,avatarForm,body.shareName?1:0,body.shareAvatar?1:0,body.published?1:0,canDiscover?1:0,galaxyTheme,updated).run();
  return json({profile:{slug,displayName,avatarForm,shareName:body.shareName,shareAvatar:body.shareAvatar,published:body.published,discoverable:!!canDiscover,galaxyTheme,url:body.published?`/profile/${slug}`:null}});
 }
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
export {safe as GET,safe as POST,safe as PUT,safe as DELETE};
