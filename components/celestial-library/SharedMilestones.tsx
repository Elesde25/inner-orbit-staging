'use client';

import { useEffect, useState } from 'react';

type Kind = 'journey' | 'reading' | 'practice';
type Milestone = { id: string; kind: Kind; from: 'you' | 'connection'; created: number };
const kinds: { id: Kind; label: string }[] = [
 { id: 'journey', label: 'Journey milestone' },
 { id: 'reading', label: 'Reading milestone' },
 { id: 'practice', label: 'Practice milestone' },
];

export default function SharedMilestones({ connectionId }: { connectionId: string }) {
 const [milestones, setMilestones] = useState<Milestone[]>([]);
 const [status, setStatus] = useState('Loading celebrations…');
 const [busy, setBusy] = useState('');

 useEffect(() => {
  let isMounted = true;
  (async () => {
   try {
    const response = await fetch(`/api/orbit/connection-milestones?id=${encodeURIComponent(connectionId)}`, { cache: 'no-store' });
    const data = await response.json() as { error?: string; milestones: Milestone[] };
    if (!response.ok) throw Error(data.error || 'Shared celebrations are unavailable.');
    if (isMounted) {
     setMilestones(data.milestones);
     setStatus('');
    }
   } catch (error) {
    if (isMounted) setStatus((error as Error).message);
   }
  })();
  return () => { isMounted = false; };
 }, [connectionId]);

 async function load() {
  try {
   const response = await fetch(`/api/orbit/connection-milestones?id=${encodeURIComponent(connectionId)}`, { cache: 'no-store' });
   const data = await response.json() as { error?: string; milestones: Milestone[] };
   if (!response.ok) throw Error(data.error || 'Shared celebrations are unavailable.');
   setMilestones(data.milestones);
   setStatus('');
  } catch (error) {
   setStatus((error as Error).message);
  }
 }

 async function change(kind: Kind, action: 'add' | 'remove', milestoneId?: string) {
  setBusy(milestoneId || kind);
  setStatus(action === 'add' ? 'Sharing celebration…' : 'Removing celebration…');
  try {
   const response = await fetch('/api/orbit/connection-milestones', {
    method: action === 'add' ? 'POST' : 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(action === 'add' ? { id: connectionId, kind } : { id: connectionId, milestoneId }),
   });
   const data = await response.json() as { error?: string };
   if (!response.ok) throw Error(data.error || 'Celebration could not be updated.');
   await load();
   setStatus(action === 'add' ? 'Celebration shared.' : 'Celebration removed.');
  } catch (error) {
   setStatus((error as Error).message);
  } finally {
   setBusy('');
  }
 }

 return <details className="mt-2">
  <summary>Shared celebrations · {milestones.length}</summary>
  <p>Share a fixed milestone category and date only. No reflections, notes or account progress are included.</p>
  <div className="flex flex-wrap gap-2">
   {kinds.map((kind) => <button key={kind.id} disabled={!!busy} onClick={() => void change(kind.id, 'add')}>
    {busy === kind.id ? 'Sharing…' : `Celebrate ${kind.label.toLowerCase()}`}
   </button>)}
  </div>
  {status && <p role="status" aria-live="polite">{status}</p>}
  <ul>
   {milestones.map((milestone) => <li key={milestone.id}>
    {kinds.find((kind) => kind.id === milestone.kind)?.label} · {new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(milestone.created)} · {milestone.from === 'you' ? 'You' : 'Connection'}
    {milestone.from === 'you' && <button disabled={!!busy} onClick={() => void change(milestone.kind, 'remove', milestone.id)}>Remove</button>}
   </li>)}
  </ul>
 </details>;
}