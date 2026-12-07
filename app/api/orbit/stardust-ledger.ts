type StardustStatement = {
 bind(...values:unknown[]):StardustStatement;
 first<T>():Promise<T|null>;
};

export type StardustLedgerDb = {
 prepare(sql:string):StardustStatement;
};

type StardustEventInput = {
 userId:string;
 amount:number;
 sourceReference:string;
};

function validate(input:StardustEventInput,now:number){
 if(typeof input.userId!=='string'||input.userId.length<1||input.userId.length>128)throw new Error('Invalid Stardust account.');
 if(!Number.isSafeInteger(now)||now<0)throw new Error('Invalid Stardust event time.');
 if(!Number.isSafeInteger(input.amount)||input.amount<=0)throw new Error('Stardust amount must be a positive integer.');
 if(typeof input.sourceReference!=='string'||!input.sourceReference.trim()||input.sourceReference.length>200||/[\u0000-\u001f\u007f]/.test(input.sourceReference))throw new Error('Invalid Stardust source reference.');
}

export async function stardustBalance(db:StardustLedgerDb,userId:string){
 if(typeof userId!=='string'||userId.length<1||userId.length>128)throw new Error('Invalid Stardust account.');
 const row=await db.prepare('SELECT COALESCE(SUM(amount),0) AS balance FROM stardust_transactions WHERE user_id=?').bind(userId).first<{balance:number}>();
 return row?.balance??0;
}

export async function earnStardust(db:StardustLedgerDb,input:StardustEventInput,now=Date.now()){
 validate(input,now);
 const id=crypto.randomUUID();
 const inserted=await db.prepare("INSERT INTO stardust_transactions (id,user_id,event_type,source_reference,amount,created_at) VALUES (?,?,'earn',?,?,?) ON CONFLICT DO NOTHING RETURNING id")
  .bind(id,input.userId,input.sourceReference,input.amount,now)
  .first<{id:string}>();
 if(!inserted){
  const existing=await db.prepare("SELECT user_id,amount FROM stardust_transactions WHERE event_type='earn' AND source_reference=?").bind(input.sourceReference).first<{user_id:string,amount:number}>();
  if(existing?.user_id!==input.userId)throw new Error('Stardust source reference belongs to another account.');
  if(existing.amount!==input.amount)throw new Error('Stardust source reference was reused with a different amount.');
 }
 return {created:Boolean(inserted),balance:await stardustBalance(db,input.userId)};
}

export async function redeemStardust(db:StardustLedgerDb,input:StardustEventInput,now=Date.now()){
 validate(input,now);
 const id=crypto.randomUUID();
 const inserted=await db.prepare("INSERT INTO stardust_transactions (id,user_id,event_type,source_reference,amount,created_at) SELECT ?,?,'redeem',?,?,? WHERE COALESCE((SELECT SUM(amount) FROM stardust_transactions WHERE user_id=?),0)>=? ON CONFLICT DO NOTHING RETURNING id")
  .bind(id,input.userId,input.sourceReference,-input.amount,now,input.userId,input.amount)
  .first<{id:string}>();
 if(!inserted){
  const existing=await db.prepare("SELECT user_id,amount FROM stardust_transactions WHERE event_type='redeem' AND source_reference=?").bind(input.sourceReference).first<{user_id:string,amount:number}>();
  if(existing){
   if(existing.user_id!==input.userId)throw new Error('Stardust source reference belongs to another account.');
   if(existing.amount!==-input.amount)throw new Error('Stardust source reference was reused with a different amount.');
   return {redeemed:false,reason:'duplicate',balance:await stardustBalance(db,input.userId)};
  }
  return {redeemed:false,reason:'insufficient',balance:await stardustBalance(db,input.userId)};
 }
 return {redeemed:true,reason:null,balance:await stardustBalance(db,input.userId)};
}
