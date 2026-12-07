'use client';

import { useEffect, useState } from 'react';
import { ageChoiceKey, readLibraryAgeChoice, saveLibraryAgeChoice, type LibraryAgeChoice } from '../../components/celestial-library/libraryAgeChoice';

export default function LibraryAgePreference() {
  const [choice, setChoice] = useState<LibraryAgeChoice | null>(null);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const refresh = () => setChoice(readLibraryAgeChoice());
    const onStorage = (event: StorageEvent) => {
      if (event.key === ageChoiceKey || event.key === null) refresh();
    };
    refresh();
    setReady(true);
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  function update(answer: LibraryAgeChoice) {
    if (!saveLibraryAgeChoice(answer)) {
      setMessage('This browser couldn’t save your answer.');
      return;
    }
    setChoice(answer);
    setMessage('Library preference saved.');
  }

  return <>
    <h2 id="age-preference-label">Are you 18 or older?</h2>
    <div className="library-age-actions" role="group" aria-labelledby="age-preference-label">
      <button type="button" aria-pressed={choice === 'yes'} disabled={!ready} onClick={() => update('yes')}>Yes</button>
      <button type="button" aria-pressed={choice === 'no'} disabled={!ready} onClick={() => update('no')}>No</button>
    </div>
    <p className="library-age-preference-note" role="status">{message || 'Saved on this browser.'}</p>
    <a className="library-age-continue" href="/library">Open the Library</a>
  </>;
}
