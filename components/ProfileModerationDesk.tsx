'use client';
import { useEffect, useRef, useState, useCallback } from 'react';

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

  const load = useCallback(async () => {
    try {
      const response = await fetch('/api/orbit/moderation');
      if (!response.ok) throw new Error('Failed to load moderation data');
      const data = await response.json() as Queue;
      if (mounted.current) {
        setQueue(data);
        setStatus('');
      }
    } catch (error) {
      if (mounted.current) setStatus((error as Error).message);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const response = await fetch('/api/orbit/moderation');
        if (!response.ok) throw new Error('Failed to load moderation data');
        const data = await response.json() as Queue;
        if (isMounted) {
          setQueue(data);
          setStatus('');
        }
      } catch (error) {
        if (isMounted) setStatus((error as Error).message);
      }
    })();
    return () => { isMounted = false; };
  }, []);

  const decide = useCallback(async (item: { reportId?: string; appealId?: string; decision: string }) => {
    const id = item.reportId || item.appealId || '';
    setBusy(id);
    setStatus('Saving review decision…');
    try {
      const response = await fetch('/api/orbit/moderation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...item, note: '' }),
      });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw Error(data.error || 'Decision could not be saved.');
      await load();
    } catch (error) {
      setStatus((error as Error).message);
    } finally {
      setBusy('');
    }
  }, [load]);
 return <main style={{minHeight:'70vh',maxWidth:'58rem',margin:'clamp(1rem,3vw,2.5rem) auto',padding:'clamp(1.5rem,5vw,4rem)',background:'#140b24',border:'1px solid #b79b6a44',borderRadius:'18px',color:'#f4ecff'}}><p style={{letterSpacing:'.18em',color:'#d8bb7d'}}>INNER ORBIT · TRUST & SAFETY</p><h1>Profile moderation</h1><p>Reports stay private. Review each report and appeal. Removal unpublishes a profile; restoration republishes only fields the owner chose to share.</p>{status&&<p role="status" aria-live="polite">{status}</p>}{!status&&<><section><h2>Reports · {queue.reports.length}</h2>{queue.reports.length===0?<p>No reports await review.</p>:queue.reports.map(report=><article key={report.id} style={{padding:'1rem',margin:'1rem 0',border:'1px solid #b79b6a66',borderRadius:'.75rem'}}><p>Reason: {report.reason}</p><p><a href={`/profile/${report.target_slug}`}>Open reported profile</a></p><button disabled={!!busy} onClick={()=>void decide({reportId:report.id,decision:'dismiss'})}>Dismiss report</button><button disabled={!!busy} onClick={()=>void decide({reportId:report.id,decision:'remove'})}>Unpublish profile</button></article>)}</section><section><h2>Appeals · {queue.appeals.length}</h2>{queue.appeals.length===0?<p>No appeals await review.</p>:queue.appeals.map(appeal=><article key={appeal.id} style={{padding:'1rem',margin:'1rem 0',border:'1px solid #b79b6a66',borderRadius:'.75rem'}}><p>{appeal.statement}</p><p><a href={`/profile/${appeal.slug}`}>Open profile</a></p><button disabled={!!busy} onClick={()=>void decide({appealId:appeal.id,decision:'restore'})}>Restore profile</button><button disabled={!!busy} onClick={()=>void decide({appealId:appeal.id,decision:'uphold'})}>Uphold removal</button></article>)}</section></>}</main>;
}