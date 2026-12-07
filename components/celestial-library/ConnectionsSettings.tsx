'use client';

import { useEffect, useState } from 'react';
import SharedMilestones from './SharedMilestones';

type Connection = {
 id: string;
 status: 'pending' | 'accepted';
 direction: 'incoming' | 'outgoing';
 profile: { slug: string | null; displayName: string | null; avatarForm: string | null };
 chartSharing: { you: boolean; other: boolean; mutual: boolean };
 milestoneSharing: { you: boolean; other: boolean; mutual: boolean };
};
type ErrorResponse = { error?: string };
type ConnectionListResponse = ErrorResponse & { connections: Connection[] };
type ChartConsentResponse = ErrorResponse & { chartSharing: Connection['chartSharing'] };

export default function ConnectionsSettings() {
 const [connections, setConnections] = useState<Connection[]>([]);
 const [status, setStatus] = useState('Loading connection requests…');
 const [busy, setBusy] = useState('');

 useEffect(() => {
  let isMounted = true;
  (async () => {
   try {
    const response = await fetch('/api/orbit/connections', { cache: 'no-store' });
    const data = await response.json() as ConnectionListResponse;
    if (!response.ok) throw Error(data.error || 'Connections are unavailable.');
    if (isMounted) {
     setConnections(data.connections);
     setStatus('');
    }
   } catch (error) {
    if (isMounted) setStatus((error as Error).message);
   }
  })();
  return () => { isMounted = false; };
 }, []);

 async function load() {
  try {
   const response = await fetch('/api/orbit/connections', { cache: 'no-store' });
   const data = await response.json() as ConnectionListResponse;
   if (!response.ok) throw Error(data.error || 'Connections are unavailable.');
   setConnections(data.connections);
   setStatus('');
  } catch (error) {
   setStatus((error as Error).message);
  }
 }

 async function act(id: string, action: 'accept' | 'decline' | 'end') {
  setBusy(id);
  setStatus('Updating connection…');
  try {
   const response = await fetch(`/api/orbit/${action === 'end' ? 'connection-end' : 'connection-response'}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(action === 'end' ? { id } : { id, decision: action }),
   });
   const data = await response.json() as ErrorResponse;
   if (!response.ok) throw Error(data.error || 'Connection could not be updated.');
   await load();
  } catch (error) {
   setStatus((error as Error).message);
  } finally {
   setBusy('');
  }
 }

 async function setChartConsent(id: string, enabled: boolean) {
  setBusy(id);
  setStatus('Updating chart-sharing consent…');
  try {
   const response = await fetch('/api/orbit/connection-chart-consent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, enabled }),
   });
   const data = await response.json() as ChartConsentResponse;
   if (!response.ok) throw Error(data.error || 'Chart-sharing consent could not be updated.');
   setConnections((current) => current.map((connection) => connection.id === id
    ? { ...connection, chartSharing: data.chartSharing }
    : connection));
   setStatus('Your consent was updated.');
  } catch (error) {
   setStatus((error as Error).message);
  } finally {
   setBusy('');
  }
 }

 async function setMilestoneConsent(id: string, enabled: boolean) {
  setBusy(id);
  setStatus('Updating celebration-sharing consent…');
  try {
   const response = await fetch('/api/orbit/connection-milestone-consent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, enabled }),
   });
   const data = await response.json() as { error?: string; milestoneSharing: Connection['milestoneSharing'] };
   if (!response.ok) throw Error(data.error || 'Celebration-sharing consent could not be updated.');
   setConnections((current) => current.map((connection) => connection.id === id
    ? { ...connection, milestoneSharing: data.milestoneSharing }
    : connection));
   setStatus('Your celebration-sharing consent was updated.');
  } catch (error) {
   setStatus((error as Error).message);
  } finally {
   setBusy('');
  }
 }

 const incoming = connections.filter((item) => item.status === 'pending' && item.direction === 'incoming');
 const outgoing = connections.filter((item) => item.status === 'pending' && item.direction === 'outgoing');
 const accepted = connections.filter((item) => item.status === 'accepted');

 const card = (item: Connection) => (
  <li key={item.id}>
   <span>{item.profile.displayName || 'Private celestial profile'}</span>
   {item.status === 'accepted' && item.profile.slug && <a href={`/profile/${item.profile.slug}`}>Visit profile</a>}
   {item.profile.avatarForm && <span> · {item.profile.avatarForm} form</span>}
   {item.status === 'pending' && item.direction === 'incoming' ? <>
    <button disabled={!!busy} onClick={() => void act(item.id, 'accept')}>Accept</button>
    <button disabled={!!busy} onClick={() => void act(item.id, 'decline')}>Decline</button>
   </> : <button disabled={!!busy} onClick={() => void act(item.id, 'end')}>
    {item.status === 'pending' ? 'Cancel request' : 'Remove connection'}
   </button>}
   {item.status === 'accepted' && <div>
    <label>
     <input type="checkbox" checked={item.chartSharing.you} disabled={!!busy}
      onChange={(event) => void setChartConsent(item.id, event.target.checked)} />
     Allow relationship chart comparison for this connection
    </label>
    <p>Both people must opt in. This setting does not share birth details or chart placements.</p>
    {item.chartSharing.mutual && <p role="status">Both people opted in. Open a non-demo chart in the Observatory to share or view planetary comparisons.</p>}
    <label>
     <input type="checkbox" checked={item.milestoneSharing.you} disabled={!!busy}
      onChange={(event) => void setMilestoneConsent(item.id, event.target.checked)} />
     Allow optional shared celebrations for this connection
    </label>
    <p>Both people must opt in separately. You choose each celebration; only a fixed category and date are shared.</p>
    {item.milestoneSharing.mutual && <SharedMilestones connectionId={item.id} />}
   </div>}
  </li>
 );

 return <details>
  <summary>Connections · {accepted.length}</summary>
  <p>Requests share only profile fields already selected for public sharing. No birth details or charts are included.</p>
  {status && <p role="status">{status}</p>}
  <h4>Incoming · {incoming.length}</h4><ul>{incoming.map(card)}</ul>
  <h4>Sent · {outgoing.length}</h4><ul>{outgoing.map(card)}</ul>
  <h4>Connected · {accepted.length}</h4><ul>{accepted.map(card)}</ul>
 </details>;
}