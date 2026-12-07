import { isPublicGalaxyTheme, type PublicGalaxyTheme } from '../../../../lib/public-galaxy';
import { env } from 'cloudflare:workers';
export const dynamic='force-dynamic';

export async function GET(req:Request){
 const url=new URL(req.url),slug=url.pathname.split('/').pop()||'';
 const hidden=()=>Response.json({error:'This celestial profile is unavailable.'},{status:404,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
 if(!/^[a-f0-9]{64}$/.test(slug)||!env.DB)return hidden();
 const token=req.headers.get('cookie')?.match(/(?:^|;\s*)io_session=([a-f0-9]{64})(?:;|$)/)?.[1];
 const tokenHash=token?Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))),b=>b.toString(16).padStart(2,'0')).join(''):'';
 const viewer=tokenHash?await env.DB.prepare('SELECT user_id FROM sessions WHERE token=? AND expires>?').bind(tokenHash,Date.now()).first<{user_id:string}>():null;
 const row=await env.DB.prepare('SELECT user_id,display_name,avatar_form,share_name,share_avatar,galaxy_theme FROM public_profiles WHERE slug=? AND published=1').bind(slug).first<{user_id:string;display_name:string;avatar_form:string;share_name:number;share_avatar:number;galaxy_theme:string|null}>();
 if(!row||(!row.share_name&&!row.share_avatar))return hidden();
 if(viewer){const blocked=await env.DB.prepare('SELECT 1 AS blocked FROM profile_blocks WHERE (blocker_id=? AND blocked_id=?) OR (blocker_id=? AND blocked_id=?) LIMIT 1').bind(viewer.user_id,row.user_id,row.user_id,viewer.user_id).first();if(blocked)return hidden()}
 const profile: { displayName?: string; avatarForm?: string; galaxyTheme?: PublicGalaxyTheme } = {};
 if (isPublicGalaxyTheme(row.galaxy_theme)) profile.galaxyTheme = row.galaxy_theme;
 if (row.share_name) profile.displayName = row.display_name;
 if (row.share_avatar) profile.avatarForm = row.avatar_form;
 return Response.json({profile},{headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
}
