#!/usr/bin/env node
// Fix remaining explicit any types in orbit route

import { readFileSync, writeFileSync } from 'fs';

const filePath = 'app/api/orbit/[...path]/route.ts';
const content = readFileSync(filePath, 'utf-8');

let newContent = content;
let replaced = 0;

// Fix 1: validAccountData function parameter and internal any
const oldValidAccountData = `function validAccountData(value:any){if(value?.version!==1||typeof value.profile?.displayName!=='string'||value.profile.displayName.length>80||(value.profile.avatarForm!==null&&!['feminine','masculine','androgynous'].includes(value.profile.avatarForm))||!value.preferences?.sync||!value.records||typeof value.records!=='object'||Array.isArray(value.records)||!Array.isArray(value.conflicts)||value.conflicts.length>100)return false;for(const category of ['progress','birthChart','appearanceAudio','alchemy'])if(typeof value.preferences.sync[category]!=='boolean')return false;for(const [key,record] of Object.entries(value.records) as [string,any][]){if(!dataCategory[key]||!value.preferences.sync[dataCategory[key]]||typeof record?.value!=='string'||record.value.length>120000||!Number.isSafeInteger(record.updatedAt)||record.updatedAt<0)return false}for(const conflict of value.conflicts)if(!dataCategory[conflict?.key]||!value.preferences.sync[dataCategory[conflict.key]]||!['device','account'].includes(conflict.source)||typeof conflict.value!=='string'||conflict.value.length>120000||!Number.isSafeInteger(conflict.updatedAt)||conflict.updatedAt<0||(conflict.deleted!==undefined&&typeof conflict.deleted!=='boolean'))return false;return JSON.stringify(value).length<=240000}`;

const newValidAccountData = `interface AccountRecord { value: string; updatedAt: number; }
interface AccountConflict { key: string; source: 'device' | 'account'; value: string; updatedAt: number; deleted?: boolean; }
interface AccountSnapshot { version: number; profile: { displayName: string; avatarForm: 'feminine' | 'masculine' | 'androgynous' | null }; preferences: { sync: Record<string, boolean> }; records: Record<string, AccountRecord>; conflicts: AccountConflict[]; }
function validAccountData(value: unknown): value is AccountSnapshot { if (!value || typeof value !== 'object') return false; const v = value as Record<string, unknown>; if (v.version !== 1) return false; if (typeof v.profile?.displayName !== 'string' || v.profile.displayName.length > 80) return false; if (v.profile.avatarForm !== null && !['feminine', 'masculine', 'androgynous'].includes(v.profile.avatarForm as string)) return false; if (!v.preferences?.sync || typeof v.preferences.sync !== 'object') return false; if (!v.records || typeof v.records !== 'object' || Array.isArray(v.records)) return false; if (!Array.isArray(v.conflicts) || v.conflicts.length > 100) return false; for (const category of ['progress', 'birthChart', 'appearanceAudio', 'alchemy']) { if (typeof v.preferences.sync[category] !== 'boolean') return false; } for (const [key, record] of Object.entries(v.records as Record<string, AccountRecord>)) { if (!dataCategory[key] || !v.preferences.sync[dataCategory[key]] || typeof record?.value !== 'string' || record.value.length > 120000 || !Number.isSafeInteger(record.updatedAt) || record.updatedAt < 0) return false; } for (const conflict of v.conflicts) { if (!dataCategory[conflict?.key] || !v.preferences.sync[dataCategory[conflict.key]] || !['device', 'account'].includes(conflict.source) || typeof conflict.value !== 'string' || conflict.value.length > 120000 || !Number.isSafeInteger(conflict.updatedAt) || conflict.updatedAt < 0 || (conflict.deleted !== undefined && typeof conflict.deleted !== 'boolean')) return false; } return JSON.stringify(value).length <= 240000 }`;

if (newContent.includes(oldValidAccountData)) {
  newContent = newContent.replace(oldValidAccountData, newValidAccountData);
  replaced++;
  console.log('Fixed validAccountData');
} else {
  console.error('Could not find oldValidAccountData pattern');
  const idx = newContent.indexOf('function validAccountData(value:any)');
  if (idx >= 0) {
    console.log('Found at index:', idx);
    console.log('Context:', newContent.substring(idx, idx + 200));
  }
  process.exit(1);
}

// Fix 2: changed function
const oldChanged = `const changed=(result:any)=>Number(result?.meta?.changes??result?.changes??0)>0;`;
const newChanged = `interface DBResult { meta?: { changes?: number }; changes?: number; }
const changed = (result: DBResult | null | undefined) => Number(result?.meta?.changes ?? result?.changes ?? 0) > 0;`;

if (newContent.includes(oldChanged)) {
  newContent = newContent.replace(oldChanged, newChanged);
  replaced++;
  console.log('Fixed changed function');
} else {
  console.error('Could not find oldChanged pattern');
  process.exit(1);
}

// Fix 3: body variable
const oldBody = `let body:any={};if(mut){const raw=await req.text();if(raw.length>maxBody)return json({error:'Entry is too long.'},413);try{body=JSON.parse(raw)}catch{return json({error:'Invalid request.'},400)}}`;
const newBody = `let body: unknown = {}; if (mut) { const raw = await req.text(); if (raw.length > maxBody) return json({ error: 'Entry is too long.' }, 413); try { body = JSON.parse(raw) } catch { return json({ error: 'Invalid request.' }, 400) } }`;

if (newContent.includes(oldBody)) {
  newContent = newContent.replace(oldBody, newBody);
  replaced++;
  console.log('Fixed body variable');
} else {
  console.error('Could not find oldBody pattern');
  const idx = newContent.indexOf('let body:any={}');
  if (idx >= 0) {
    console.log('Found at index:', idx);
    console.log('Context:', newContent.substring(idx, idx + 100));
  }
  process.exit(1);
}

// Fix 4: profile row type
const oldProfileRow = `const row=await db.prepare("SELECT p.slug,p.display_name,p.avatar_form,p.share_name,p.share_avatar,p.published,p.discoverable,(SELECT r.status FROM profile_reports r WHERE r.target_slug=p.slug AND r.status IN ('actioned','appeal_restored') ORDER BY r.reviewed_at DESC LIMIT 1) AS moderation_status,(SELECT a.status FROM profile_appeals a WHERE a.target_user_id=p.user_id ORDER BY a.created DESC LIMIT 1) AS appeal_status FROM public_profiles p WHERE p.user_id=?").bind(user.id).first<any>();`;
const newProfileRow = `const row=await db.prepare("SELECT p.slug,p.display_name,p.avatar_form,p.share_name,p.share_avatar,p.published,p.discoverable,(SELECT r.status FROM profile_reports r WHERE r.target_slug=p.slug AND r.status IN ('actioned','appeal_restored') ORDER BY r.reviewed_at DESC LIMIT 1) AS moderation_status,(SELECT a.status FROM profile_appeals a WHERE a.target_user_id=p.user_id ORDER BY a.created DESC LIMIT 1) AS appeal_status FROM public_profiles p WHERE p.user_id=?").bind(user.id).first<{slug:string;display_name:string;avatar_form:string;share_name:number;share_avatar:number;published:number;discoverable:number;moderation_status:string;appeal_status:string}>();`;

if (newContent.includes(oldProfileRow)) {
  newContent = newContent.replace(oldProfileRow, newProfileRow);
  replaced++;
  console.log('Fixed profile row type');
} else {
  console.error('Could not find oldProfileRow pattern');
  const idx = newContent.indexOf('.first<any>()');
  if (idx >= 0) {
    console.log('Found at index:', idx);
    console.log('Context:', newContent.substring(idx - 100, idx + 100));
  }
  process.exit(1);
}

writeFileSync(filePath, newContent);
console.log(`Fixed ${replaced} patterns in orbit route`);