export type EntitlementRow = {
 entitlement_key:string;
 source:string;
 status:string;
 granted_at:number;
 expires_at:number|null;
 revoked_at:number|null;
};

export type ResolvedEntitlement = {
 key:string;
 source:'purchase'|'reward'|'sponsor';
 grantedAt:number;
 expiresAt:number|null;
};

const KEY=/^(?:tier:(?:astral-bloom|starlight-aura-pro)|module:[a-z0-9-]{1,64}|cosmetic:[a-z0-9-]{1,64})$/;

export function resolveEntitlements(rows:EntitlementRow[],now=Date.now()){
 const grants:ResolvedEntitlement[]=rows.flatMap(row=>{
  if(!KEY.test(row.entitlement_key)||!['purchase','reward','sponsor'].includes(row.source)||row.status!=='active'||row.revoked_at!==null||!Number.isSafeInteger(row.granted_at)||row.granted_at>now||row.expires_at!==null&&(!Number.isSafeInteger(row.expires_at)||row.expires_at<=now||row.expires_at<=row.granted_at))return [];
  if(row.source==='sponsor'&&!row.entitlement_key.startsWith('module:'))return [];
  if(row.entitlement_key==='tier:astral-bloom'&&(row.source!=='purchase'||row.expires_at!==null))return [];
  if(row.entitlement_key==='tier:starlight-aura-pro'&&(row.source!=='purchase'||row.expires_at===null))return [];
  return [{key:row.entitlement_key,source:row.source as ResolvedEntitlement['source'],grantedAt:row.granted_at,expiresAt:row.expires_at}];
 });
 const tier=grants.some(grant=>grant.key==='tier:starlight-aura-pro')?'starlight-aura-pro':grants.some(grant=>grant.key==='tier:astral-bloom')?'astral-bloom':'soulseed';
 return {tier,grants};
}

export function hasActiveEntitlement(rows:EntitlementRow[],key:string,now=Date.now()){
 if(!Array.isArray(rows)||!Number.isSafeInteger(now)||now<0||typeof key!=='string'||!KEY.test(key))return false;
 return resolveEntitlements(rows,now).grants.some(grant=>grant.key===key);
}
