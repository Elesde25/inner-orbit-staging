'use client';
import { useEffect, useState } from 'react';

type BlockedProfile = { slug: string; created: number };
export default function BlockedProfilesSettings() {
  const [profiles, setProfiles] = useState<BlockedProfile[]>([]);
  const [status, setStatus] = useState('Loading blocked profiles…');
  const [busy, setBusy] = useState('');

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const response = await fetch('/api/orbit/blocked-profiles', { cache: 'no-store' });
        const data = await response.json() as { error?: string; profiles?: BlockedProfile[] };
        if (!response.ok) throw Error(data.error || 'Blocked profiles are unavailable.');
        if (isMounted) {
          setProfiles(data.profiles || []);
          setStatus('');
        }
      } catch (error) {
        if (isMounted) setStatus((error as Error).message);
      }
    })();
    return () => { isMounted = false; };
  }, []);

  async function unblock(slug: string) {
    setBusy(slug);
    try {
      const response = await fetch('/api/orbit/block-profile', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug }),
      });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw Error(data.error || 'Profile could not be unblocked.');
      setProfiles(items => items.filter(item => item.slug !== slug));
    } catch (error) {
      setStatus((error as Error).message);
    } finally {
      setBusy('');
    }
  }

  return <details><summary>Blocked profiles · {profiles.length}</summary><p>Blocked profiles cannot see your shared profile. You cannot see theirs. Unblock here.</p>{status && <p role="status">{status}</p>}{profiles.map(profile => <p key={profile.slug}>Profile ending in {profile.slug.slice(-8)} <button disabled={!!busy} onClick={() => void unblock(profile.slug)}>Unblock</button></p>)}</details>;
}