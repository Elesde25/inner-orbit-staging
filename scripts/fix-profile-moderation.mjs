#!/usr/bin/env node
// Fix ProfileModerationDesk.tsx lint issues

import { readFileSync, writeFileSync } from 'fs';

const filePath = 'components/ProfileModerationDesk.tsx';
const content = readFileSync(filePath, 'utf-8');

const oldCode = `'use client';
import { useEffect,useState } from 'react';

type Report={id:string;target_slug:string;reason:string;created:number};
type Appeal={id:string;statement:string;created:number;slug:string};
type Queue={reports:Report[];appeals:Appeal[]};
export default function ProfileModerationDesk(){
 const [queue,setQueue]=useState<Queue>({reports:[],appeals:[]}),[status,setStatus]=useState('Loading moderation queue…'),[busy,setBusy]=useState('');
 async function load(){try{const response=await fetch('/api/orbit/moderation',{cache:'no-store'}),data=await response.json();if(!response.ok)throw Error(data.error||'Moderation queue is unavailable.');setQueue(data);setStatus('')}catch(error){setStatus((error as Error).message)}}
 useEffect(()=>{void load()},[]);`;

const newCode = `'use client';
import { useEffect, useRef, useState } from 'react';

type Report = { id: string; target_slug: string; reason: string; created: number };
type Appeal = { id: string; statement: string; created: number; slug: string };
type Queue = { reports: Report[]; appeals: Appeal[] };
export default function ProfileModerationDesk() {
  const [queue, setQueue] = useState<Queue>({ reports: [], appeals: [] });
  const [status, setStatus] = useState('Loading moderation queue…');
  const [busy, setBusy] = useState('');
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  async function load() {
    try {
      const response = await fetch('/api/orbit/moderation', { cache: 'no-store' });
      const data = await response.json();
      if (!response.ok) throw Error(data.error || 'Moderation queue is unavailable.');
      if (mounted.current) {
        setQueue(data);
        setStatus('');
      }
    } catch (error) {
      if (mounted.current) setStatus((error as Error).message);
    }
  }

  useEffect(() => {
    void load();
  }, []);`;

if (!content.includes(oldCode)) {
  console.error('Could not find old code pattern');
  const idx = content.indexOf('useEffect(()=>{void load()},[])');
  if (idx >= 0) {
    console.log('Found at index:', idx);
    console.log('Context:', content.substring(Math.max(0, idx - 200), idx + 100));
  }
  process.exit(1);
}

const newContent = content.replace(oldCode, newCode);
writeFileSync(filePath, newContent);
console.log('Fixed ProfileModerationDesk.tsx');