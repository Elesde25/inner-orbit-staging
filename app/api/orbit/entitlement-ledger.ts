export type EntitlementGrantInput = {
 userId:string;
 key:string;
 source:'purchase'|'reward'|'sponsor';
 sourceReference:string;
 expiresAt?:number|null;
};

type LedgerStatement = {
 bind(...values:unknown[]):LedgerStatement;
 first<T>():Promise<T|null>;
};

export type EntitlementLedgerDb = {
 prepare(sql:string):LedgerStatement;
};

const KEY=/^(?:tier:(?:astral-bloom|starlight-aura-pro)|module:[a-z0-9-]{1,64}|cosmetic:[a-z0-9-]{1,64})$/;

export async function grantEntitlement(db:EntitlementLedgerDb,input:EntitlementGrantInput,now=Date.now()){
 const expiresAt=input.expiresAt??null;
 if(typeof input.userId!=='string'||input.userId.length<1||input.userId.length>128)throw new Error('Invalid entitlement account.');
 if(!Number.isSafeInteger(now)||now<0)throw new Error('Invalid entitlement grant time.');
 if(!KEY.test(input.key)||!['purchase','reward','sponsor'].includes(input.source))throw new Error('Invalid entitlement grant.');
 if(typeof input.sourceReference!=='string'||!input.sourceReference.trim()||input.sourceReference.length>200||/[\u0000-\u001f\u007f]/.test(input.sourceReference))throw new Error('Invalid entitlement source reference.');
 if(expiresAt!==null&&(!Number.isSafeInteger(expiresAt)||expiresAt<=now))throw new Error('Entitlement expiry must be in the future.');
 if(input.source==='sponsor'&&!input.key.startsWith('module:'))throw new Error('Sponsors can grant functional modules only.');
 if(input.key==='tier:astral-bloom'&&(input.source!=='purchase'||expiresAt!==null))throw new Error('Astral Bloom requires permanent purchase ownership.');
 if(input.key==='tier:starlight-aura-pro'&&(input.source!=='purchase'||expiresAt===null))throw new Error('Starlight Aura Pro requires an active purchase period.');

 const id=crypto.randomUUID();
 const inserted=await db.prepare('INSERT INTO commerce_entitlements (id,user_id,entitlement_key,source,source_reference,status,granted_at,expires_at,revoked_at) VALUES (?,?,?,?,?,\'active\',?,?,NULL) ON CONFLICT DO NOTHING RETURNING id')
  .bind(id,input.userId,input.key,input.source,input.sourceReference,now,expiresAt)
  .first<{id:string}>();
 if(inserted)return {created:true,id};

 const existing=await db.prepare('SELECT user_id FROM commerce_entitlements WHERE source=? AND source_reference=? AND entitlement_key=?')
  .bind(input.source,input.sourceReference,input.key)
  .first<{user_id:string}>();
 if(existing?.user_id!==input.userId)throw new Error('Entitlement source reference is already assigned to another account.');
 return {created:false,id:null};
}

export type EntitlementRevokeInput = Pick<EntitlementGrantInput,'userId'|'key'|'source'|'sourceReference'>;

export async function revokeEntitlement(db:EntitlementLedgerDb,input:EntitlementRevokeInput,now=Date.now()){
 if(typeof input.userId!=='string'||input.userId.length<1||input.userId.length>128)throw new Error('Invalid entitlement account.');
 if(!Number.isSafeInteger(now)||now<0)throw new Error('Invalid entitlement revocation time.');
 if(!KEY.test(input.key)||!['purchase','reward','sponsor'].includes(input.source))throw new Error('Invalid entitlement grant.');
 if(typeof input.sourceReference!=='string'||!input.sourceReference.trim()||input.sourceReference.length>200||/[\u0000-\u001f\u007f]/.test(input.sourceReference))throw new Error('Invalid entitlement source reference.');

 const updated=await db.prepare("UPDATE commerce_entitlements SET status='revoked',revoked_at=? WHERE user_id=? AND entitlement_key=? AND source=? AND source_reference=? AND status='active' RETURNING id")
  .bind(now,input.userId,input.key,input.source,input.sourceReference)
  .first<{id:string}>();
 if(updated)return {revoked:true,id:updated.id};

 const existing=await db.prepare('SELECT id,user_id,status FROM commerce_entitlements WHERE source=? AND source_reference=? AND entitlement_key=?')
  .bind(input.source,input.sourceReference,input.key)
  .first<{id:string,user_id:string,status:string}>();
 if(existing&&existing.user_id!==input.userId)throw new Error('Entitlement source reference belongs to another account.');
 return existing?{revoked:false,id:existing.id}:{revoked:false,id:null};
}
