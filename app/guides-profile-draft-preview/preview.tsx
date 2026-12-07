'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import '../../public/preview-destination.css';

type Offering = { name: string; description: string; price: string };
type Draft = { bio: string; photo: string; uploadedPhoto?: string; offerings: Offering[] };
const KEY = 'io-dev-guide-profile-draft-preview-v1';
const choices = [
  { id: 'moon', label: 'Moonlight', icon: '☾' },
  { id: 'sun', label: 'Sunrise', icon: '☼' },
  { id: 'star', label: 'Starlight', icon: '✦' },
];
const isLocalPortrait = (value: unknown): value is string =>
  typeof value === 'string' && value.length <= 400_000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(value);
const externalLink = /(?:https?:\/\/|www\.|\b[\w-]+(?:\.[\w-]+)*\.(?:com|net|org|io|app|co|me|biz|info)\b)/i;

function parseDraft(raw: string): Draft {
  const draft = JSON.parse(raw) as Draft;
  if (typeof draft.bio !== 'string' || !choices.some(choice => choice.id === draft.photo) || !Array.isArray(draft.offerings)) {
    throw new Error('Invalid local draft');
  }
  return { ...draft, uploadedPhoto: isLocalPortrait(draft.uploadedPhoto) ? draft.uploadedPhoto : undefined };
}

async function preparePortrait(file: File) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024) {
    throw new Error('Choose a JPEG, PNG, or WebP photo up to 8 MB.');
  }
  const photo = await createImageBitmap(file);
  try {
    const size = Math.min(photo.width, photo.height);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = Math.min(size, 480);
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Photo processing is unavailable.');
    context.fillStyle = '#21152f';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(photo, (photo.width - size) / 2, (photo.height - size) / 2, size, size, 0, 0, canvas.width, canvas.height);
    const portrait = canvas.toDataURL('image/jpeg', 0.86);
    if (!isLocalPortrait(portrait)) throw new Error('This photo could not be saved in the local draft.');
    return portrait;
  } finally {
    photo.close();
  }
}

const empty: Draft = { bio: '', photo: 'moon', offerings: [{ name: '', description: '', price: '' }] };

export default function GuideProfileDraftPreview() {
  const [draft, setDraft] = useState<Draft>(empty);
  const [message, setMessage] = useState('Unsaved local draft.');
  const photoRequest = useRef(0);
  const [processingPhoto, setProcessingPhoto] = useState(false);
  const [photoMessage, setPhotoMessage] = useState('');
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = localStorage.getItem(KEY);
        if (saved) setDraft(parseDraft(saved));
      } catch { setMessage('Couldn’t open the saved draft. You can start a new one.'); }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  const set = (patch: Partial<Draft>) => setDraft(current => ({ ...current, ...patch }));
  const updateOffering = (index: number, patch: Partial<Offering>) => set({ offerings: draft.offerings.map((item, i) => i === index ? { ...item, ...patch } : item) });
  const addOffering = () => set({ offerings: [...draft.offerings, { name: '', description: '', price: '' }] });
  const selectPhoto = async (file?: File) => {
    if (!file) return;
    const request = ++photoRequest.current;
    setProcessingPhoto(true);
    setPhotoMessage('Preparing your photo…');
    try {
      const uploadedPhoto = await preparePortrait(file);
      if (request !== photoRequest.current) return;
      set({ uploadedPhoto });
      setPhotoMessage('Photo added.');
    } catch (error) {
      if (request === photoRequest.current) setPhotoMessage(error instanceof Error ? error.message : 'Could not open this photo.');
    } finally {
      if (request === photoRequest.current) setProcessingPhoto(false);
    }
  };
  const removePhoto = (motif = draft.photo) => {
    photoRequest.current++;
    setProcessingPhoto(false);
    setPhotoMessage('');
    set({ photo: motif, uploadedPhoto: undefined });
  };
  const save = () => {
    const bio = draft.bio.trim();
    const invalid = draft.offerings.findIndex(item => !item.name.trim() || !item.description.trim() || !/^\d+(?:\.\d{1,2})?$/.test(item.price));
    if (bio.length < 20 || bio.length > 1200) { setMessage('Bio must be 20–1,200 characters.'); return; }
    if (invalid >= 0) { setMessage(`Offering ${invalid + 1}: enter a name, description, and price (up to two decimal places).`); return; }
    if ([bio, ...draft.offerings.flatMap(item => [item.name, item.description])].some(text => externalLink.test(text))) {
      setMessage('Remove external links from your bio and offerings. Keep bookings and payments on Inner Orbit.');
      return;
    }
    try { localStorage.setItem(KEY, JSON.stringify({ ...draft, bio })); setMessage('Saved privately in this browser only.'); }
    catch { setMessage('Could not save in this browser.'); }
  };
  const reload = () => {
    try { const saved = localStorage.getItem(KEY); if (!saved) { setMessage('No saved local draft found.'); return; } photoRequest.current++; setProcessingPhoto(false); setPhotoMessage(''); setDraft(parseDraft(saved)); setMessage('Reloaded saved local draft.'); }
    catch { setMessage('Could not reload this local draft.'); }
  };
  return <main className="io-destination">
    <header className="io-hero" style={{'--io-art': "url('/assets/destinations-v22/journey.webp')"} as React.CSSProperties}>
      <div className="io-wide">
        <Link className="io-brand" href="/#home"><span aria-hidden="true">✧</span> Inner Orbit</Link>
        <div className="io-intro"><p className="io-kicker">Spirit Guides · Your studio</p><h1>Introduce <em>yourself.</em></h1>
          <p>Tell seekers what you bring to the work and give them a clear picture of what a session with you feels like.</p></div>
      </div>
    </header>
    <div className="io-wide io-content">
      <section className="io-panel" aria-labelledby="guide-guidelines">
        <h2 id="guide-guidelines">How the studio works</h2>
        <p>Add a clear description, price, and photo. Seekers can use your listing to decide whether your practice is a fit.</p>
        <ul>
          <li>Keep bookings and payments for services found through Inner Orbit on the platform. Links or instructions that route seekers elsewhere to avoid the platform fee are prohibited.</li>
          <li>Use a current photo of yourself and describe your qualifications, session format, and fees accurately.</li>
        </ul>
      </section>
      <div className="io-split">
        <div className="grid gap-5">
          <section className="io-panel">
            <span className="io-kicker">01 · Introduction</span><h2>Your profile</h2>
            <label htmlFor="guide-bio">Bio</label><textarea id="guide-bio" rows={5} maxLength={1200} value={draft.bio} onChange={event => set({ bio: event.target.value })} placeholder="What guides your practice? What can someone expect?"/>
            <p className="io-subtle">{draft.bio.length}/1200 characters</p>
            <label htmlFor="guide-photo">Profile photo</label>
            <input id="guide-photo" type="file" accept="image/jpeg,image/png,image/webp" aria-describedby="guide-photo-help" onChange={event => { void selectPhoto(event.target.files?.[0]); event.target.value = ''; }}/>
            <p id="guide-photo-help" className="io-subtle">JPEG, PNG, or WebP up to 8 MB. The studio crops the photo to a square and saves it in this browser with your draft.</p>
            {draft.uploadedPhoto && <button type="button" className="io-control" onClick={() => removePhoto()}>Remove photo</button>}
            <p role="status" className="io-subtle">{photoMessage}</p>
            <fieldset><legend>Portrait motif</legend><div className="io-actions">{choices.map(choice => <button type="button" key={choice.id} aria-pressed={!draft.uploadedPhoto && draft.photo === choice.id} className="io-control" onClick={() => removePhoto(choice.id)}>{choice.icon} {choice.label}</button>)}</div></fieldset>
          </section>
          <section className="io-panel">
            <span className="io-kicker">02 · Sessions</span><h2>Your offerings</h2>
            {draft.offerings.map((item, index) => <fieldset key={index} className="io-tile mb-4"><legend>Offering {index + 1}</legend>
              <label>Name<input maxLength={100} value={item.name} onChange={event => updateOffering(index, { name: event.target.value })}/></label>
              <label>Description<textarea rows={3} maxLength={1000} value={item.description} onChange={event => updateOffering(index, { description: event.target.value })}/></label>
              <label>Session price<input inputMode="decimal" value={item.price} onChange={event => updateOffering(index, { price: event.target.value })} placeholder="e.g. 40.00"/></label>
            </fieldset>)}
            <button type="button" className="io-control" onClick={addOffering}>Add offering</button>
          </section>
        </div>
        <section className="io-panel io-panel--gold md:sticky md:top-8">
          <span className="io-kicker">Private draft</span><h2>Your listing preview</h2>
          <div className="io-tile">
            {draft.uploadedPhoto ? <img alt="Your profile photo" src={draft.uploadedPhoto} className="mb-3 size-24 rounded-full border border-amber-200/40 object-cover"/> : <span className="mb-3 grid size-16 place-items-center rounded-full border border-amber-200/40 bg-purple-950/60 text-3xl text-amber-200" aria-hidden="true">{choices.find(choice => choice.id === draft.photo)?.icon}</span>}
            <p className="whitespace-pre-wrap break-words">{draft.bio || 'Your introduction will appear here as you write.'}</p>
            {draft.offerings.filter(item => item.name || item.description || item.price).map((item, index) => <article key={index} className="mt-4 border-t border-purple-200/25 pt-4"><h3>{item.name || 'Untitled offering'}</h3><p>{item.description || 'Description preview'}</p><span className="text-amber-200">{item.price ? `$${item.price}` : 'Price preview'}</span></article>)}
          </div>
          <div className="io-actions"><button type="button" className="io-control io-control--primary" disabled={processingPhoto} onClick={save}>Save draft</button><button type="button" className="io-control" onClick={reload}>Reload saved draft</button></div>
          <p className="io-subtle" role="status" aria-live="polite">{message}</p>
        </section>
      </div>
    </div>
  </main>;
}
