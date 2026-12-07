#!/usr/bin/env node
// Fix explicit any types in orbit route

import { readFileSync, writeFileSync } from 'fs';

const filePath = 'app/api/orbit/[...path]/route.ts';
const content = readFileSync(filePath, 'utf-8');

// Fix 1: connections map callback
const oldConnections = `const connections=rows.results.map((row:any)=>{const you=row.requester_id===user.id?!!row.requester_chart_consent:!!row.recipient_chart_consent,other=row.requester_id===user.id?!!row.recipient_chart_consent:!!row.requester_chart_consent,milestoneYou=row.requester_id===user.id?!!row.requester_milestone_consent:!!row.recipient_milestone_consent,milestoneOther=row.requester_id===user.id?!!row.recipient_milestone_consent:!!row.requester_milestone_consent;return{id:row.id,status:row.status,direction:row.recipient_id===user.id?'incoming':'outgoing',created:row.created,chartSharing:{you,other,mutual:you&&other},milestoneSharing:{you:milestoneYou,other:milestoneOther,mutual:milestoneYou&&milestoneOther},profile:{slug:row.published&&(row.share_name||row.share_avatar)?row.slug:null,displayName:row.published&&row.share_name?row.display_name:null,avatarForm:row.published&&row.share_avatar?row.avatar_form:null}}});`;

// The actual line might have the closing semicolon on the next line or same line
const oldConnectionsAlt = oldConnections.replace('});', '};\n');

const newConnections = `const connections=rows.results.map((row:{id:string;requester_id:string;recipient_id:string;status:string;requester_chart_consent:number;recipient_chart_consent:number;requester_milestone_consent:number;recipient_milestone_consent:number;created:number;updated:number;slug:string|null;display_name:string|null;avatar_form:string|null;share_name:number|null;share_avatar:number|null;published:number|null})=>{const you=row.requester_id===user.id?!!row.requester_chart_consent:!!row.recipient_chart_consent,other=row.requester_id===user.id?!!row.recipient_chart_consent:!!row.requester_chart_consent,milestoneYou=row.requester_id===user.id?!!row.requester_milestone_consent:!!row.recipient_milestone_consent,milestoneOther=row.requester_id===user.id?!!row.recipient_milestone_consent:!!row.requester_milestone_consent;return{id:row.id,status:row.status,direction:row.recipient_id===user.id?'incoming':'outgoing',created:row.created,chartSharing:{you,other,mutual:you&&other},milestoneSharing:{you:milestoneYou,other:milestoneOther,mutual:milestoneYou&&milestoneOther},profile:{slug:row.published&&(row.share_name||row.share_avatar)?row.slug:null,displayName:row.published&&row.share_name?row.display_name:null,avatarForm:row.published&&row.share_avatar?row.avatar_form:null}}});`;

// Fix 2: discover map callback
const oldDiscover = `return json({profiles:rows.results.map((row:any)=>({slug:row.slug,displayName:row.share_name?row.display_name:null,avatarForm:row.share_avatar?row.avatar_form:null}))});`;

const newDiscover = `return json({profiles:rows.results.map((row:{slug:string;display_name:string;avatar_form:string|null;share_name:number;share_avatar:number})=>({slug:row.slug,displayName:row.share_name?row.display_name:null,avatarForm:row.share_avatar?row.avatar_form:null}))});`;

// Fix 3: login/register row type
const oldRow = `let row=await db.prepare('SELECT * FROM accounts WHERE email=?').bind(email).first<any>();`;
const newRow = `let row=await db.prepare('SELECT id, email, hash, salt, created FROM accounts WHERE email=?').bind(email).first<{id:string;email:string;hash:string;salt:string;created:number}>();`;

let newContent = content;
let replaced = 0;

if (newContent.includes(oldConnections)) {
  newContent = newContent.replace(oldConnections, newConnections);
  replaced++;
  console.log('Fixed connections map');
} else if (newContent.includes(oldConnectionsAlt)) {
  newContent = newContent.replace(oldConnectionsAlt, newConnections);
  replaced++;
  console.log('Fixed connections map (alt)');
} else {
  console.error('Could not find oldConnections pattern');
  // Try to find it with a more flexible search
  const idx = newContent.indexOf('const connections=rows.results.map((row:any)');
  if (idx >= 0) {
    console.log('Found at index:', idx);
    console.log('Context:', newContent.substring(idx, idx + 200));
  }
  process.exit(1);
}

if (newContent.includes(oldDiscover)) {
  newContent = newContent.replace(oldDiscover, newDiscover);
  replaced++;
  console.log('Fixed discover map');
} else {
  console.error('Could not find oldDiscover pattern');
  process.exit(1);
}

if (newContent.includes(oldRow)) {
  newContent = newContent.replace(oldRow, newRow);
  replaced++;
  console.log('Fixed login row type');
} else {
  console.error('Could not find oldRow pattern');
  process.exit(1);
}

writeFileSync(filePath, newContent);
console.log(`Fixed ${replaced} patterns in orbit route`);