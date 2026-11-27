'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

type ListeningMode = 'both' | 'music' | 'effects' | 'silence';
type AudioPreferences = { listeningMode: ListeningMode; lastListeningMode: Exclude<ListeningMode, 'silence'>; volume: number; effectsVolume: number };

const preferenceKey = 'inner-orbit-experience-v1';
const environmentLayers: Record<string, string> = {
  '/library': '/assets/audio/library-ambient.wav',
  '/alchemy': '/assets/audio/alchemy-ambient.wav',
};
const modes: Array<[ListeningMode, string]> = [['both', 'Music + Effects'], ['music', 'Music Only'], ['effects', 'Effects Only'], ['silence', 'Silence']];
const cues = [
  ['crystal-selection.wav', 'Crystal selection'],
  ['star-glimmer.wav', 'Star glimmer'],
  ['focus-whoosh.wav', 'Airy focus whoosh'],
  ['realm-travel.wav', 'Stellar travel'],
  ['gateway-arrival.wav', 'Gateway arrival'],
  ['milestone-light.wav', 'Milestone illumination'],
  ['chart-focus.wav', 'Chart focus'],
  ['starforge-customize.wav', 'Starforge customization'],
];

const defaults: AudioPreferences = { listeningMode: 'silence', lastListeningMode: 'both', volume: 0.2, effectsVolume: 0.2 };

function readPreferences(): AudioPreferences {
  try {
    const saved = JSON.parse(localStorage.getItem(preferenceKey) || '{}');
    const listeningMode = modes.some(([mode]) => mode === saved.listeningMode)
      ? saved.listeningMode as ListeningMode
      : saved.sound === true ? 'both' : 'silence';
    const lastListeningMode = ['both', 'music', 'effects'].includes(saved.lastListeningMode)
      ? saved.lastListeningMode as AudioPreferences['lastListeningMode']
      : listeningMode === 'silence' ? 'both' : listeningMode;
    const volume = Number(saved.volume);
    const effectsVolume = Number(saved.effectsVolume);
    return {
      listeningMode,
      lastListeningMode,
      volume: Number.isFinite(volume) ? Math.max(0, Math.min(1, volume)) : defaults.volume,
      effectsVolume: Number.isFinite(effectsVolume) ? Math.max(0, Math.min(1, effectsVolume)) : defaults.effectsVolume,
    };
  } catch {
    return defaults;
  }
}

export default function NativeAudioControls() {
  const pathname = usePathname();
  const music = useRef<HTMLAudioElement>(null);
  const alternateMusic = useRef<HTMLAudioElement>(null);
  const activeMusic = useRef(0);
  const crossfadeRun = useRef(0);
  const preferencesRef = useRef(defaults);
  const effect = useRef<HTMLAudioElement>(null);
  const [preferences, setPreferences] = useState<AudioPreferences>(defaults);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [cue, setCue] = useState(cues[1][0]);
  const [status, setStatus] = useState('Audio starts only after you choose a sound control.');

  useEffect(() => {
    const saved = readPreferences();
    preferencesRef.current = saved;
    setPreferences(saved);
  }, []);

  useEffect(() => { preferencesRef.current = preferences; }, [preferences]);

  function musicPlayers() {
    return [music.current, alternateMusic.current];
  }

  function activePlayer() {
    return musicPlayers()[activeMusic.current];
  }

  function save(next: AudioPreferences) {
    setPreferences(next);
    try {
      const previous = JSON.parse(localStorage.getItem(preferenceKey) || '{}');
      localStorage.setItem(preferenceKey, JSON.stringify({
        ...previous,
        ...next,
        sound: next.listeningMode !== 'silence',
      }));
    } catch {
      setStatus('Preferences last for this visit. Browser storage is unavailable.');
    }
  }

  function stopEffects() {
    const player = effect.current;
    if (!player) return;
    player.pause();
    player.currentTime = 0;
  }

  function stopAll() {
    crossfadeRun.current++;
    musicPlayers().forEach(player => player?.pause());
    setMusicPlaying(false);
    stopEffects();
    setStatus('All sound is off. Your volumes are remembered.');
  }

  async function startMusic() {
    const player = activePlayer();
    if (!player) return;
    player.volume = preferences.volume;
    try {
      await player.play();
      setMusicPlaying(true);
      setStatus('Music playing.');
    } catch {
      setMusicPlaying(false);
      setStatus('Playback was blocked. Press Enable sound to retry.');
    }
  }

  async function crossfadeTo(source: string, durationMs = 900) {
    let target: URL;
    try {
      target = new URL(source, window.location.origin);
      if (target.origin !== window.location.origin || !target.pathname.startsWith('/assets/audio/') || !/\.(mp3|wav|ogg|m4a)$/i.test(target.pathname)) return false;
    } catch {
      return false;
    }
    const players = musicPlayers();
    const fromIndex = activeMusic.current;
    const toIndex = 1 - fromIndex;
    const from = players[fromIndex];
    const to = players[toIndex];
    if (!from || !to || from.currentSrc === target.href) return true;

    crossfadeRun.current++;
    const run = crossfadeRun.current;
    to.pause();
    to.src = target.href;
    to.volume = 0;
    if (from.paused || !['both', 'music'].includes(preferencesRef.current.listeningMode)) {
      activeMusic.current = toIndex;
      to.volume = preferencesRef.current.volume;
      return true;
    }

    try {
      await to.play();
    } catch {
      setStatus('Environment audio could not start. The current music continues.');
      return false;
    }

    const start = performance.now();
    const duration = Math.max(150, Math.min(5000, durationMs));
    await new Promise<void>(resolve => {
      const step = (now: number) => {
        if (crossfadeRun.current !== run) return resolve();
        const progress = Math.max(0, Math.min(1, (now - start) / duration));
        const volume = preferencesRef.current.volume;
        from.volume = volume * (1 - progress);
        to.volume = volume * progress;
        if (progress >= 1) return resolve();
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    if (crossfadeRun.current !== run) return false;
    from.pause();
    from.currentTime = 0;
    from.volume = 0;
    activeMusic.current = toIndex;
    setMusicPlaying(true);
    setStatus('Environment music changed smoothly.');
    return true;
  }

  useEffect(() => {
    const hostWindow = window as typeof window & { innerOrbitAudio?: { crossfadeTo: (source: string, durationMs?: number) => Promise<boolean> } };
    const bridge = { crossfadeTo };
    hostWindow.innerOrbitAudio = bridge;
    return () => { if (hostWindow.innerOrbitAudio === bridge) delete hostWindow.innerOrbitAudio; };
  }, []);

  useEffect(() => {
    const source = environmentLayers[pathname || ''];
    if (!source) return;
    const hostWindow = window as typeof window & { innerOrbitAudio?: { crossfadeTo: (source: string, durationMs?: number) => Promise<boolean> } };
    void hostWindow.innerOrbitAudio?.crossfadeTo(source);
  }, [pathname]);

  async function chooseMode(mode: ListeningMode) {
    const next = {
      ...preferences,
      listeningMode: mode,
      lastListeningMode: mode === 'silence' ? preferences.lastListeningMode : mode,
    };
    save(next);
    if (mode === 'silence') {
      stopAll();
    } else if (mode === 'music' || mode === 'both') {
      stopEffects();
      await startMusic();
    } else {
      crossfadeRun.current++;
      musicPlayers().forEach(player => player?.pause());
      setMusicPlaying(false);
      setStatus('Effects Only selected. Play an effect when you choose.');
    }
  }

  async function toggleMusic() {
    if (musicPlaying) {
      crossfadeRun.current++;
      musicPlayers().forEach(player => player?.pause());
      setMusicPlaying(false);
      setStatus('Music paused.');
      return;
    }
    if (preferences.listeningMode === 'silence' || preferences.listeningMode === 'effects') {
      await chooseMode('both');
      return;
    }
    await startMusic();
  }

  async function playEffect() {
    if (preferences.listeningMode === 'silence' || preferences.listeningMode === 'music') {
      await chooseMode('effects');
    }
    const player = effect.current;
    if (!player) return;
    stopEffects();
    player.src = `/assets/audio/${cue}`;
    player.volume = preferences.effectsVolume;
    try {
      await player.play();
      setStatus(`Playing ${cues.find(([file]) => file === cue)?.[1] || 'sound effect'}.`);
    } catch {
      setStatus('Playback was blocked. Select Play effect to retry.');
    }
  }

  return <details className="native-audio-controls">
    <summary aria-label="Open sound controls">♫ Sound</summary>
    <section className="native-audio-panel" aria-label="Sound controls">
      <p className="native-audio-eyebrow">CELESTIAL SOUND</p>
      <div className="native-audio-modes" role="group" aria-label="Listening mode">
        {modes.map(([mode, label]) => <button key={mode} type="button" aria-pressed={preferences.listeningMode === mode} onClick={() => void chooseMode(mode)}>{label}</button>)}
      </div>
      <button type="button" className="native-audio-main" onClick={() => void toggleMusic()}>{musicPlaying ? 'Pause music' : 'Enable sound'}</button>
      <label>Music volume <output>{Math.round(preferences.volume * 100)}%</output>
        <input type="range" min="0" max="100" step="1" value={Math.round(preferences.volume * 100)} onChange={event => {
          const volume = Number(event.target.value) / 100;
          const next = { ...preferences, volume };
          save(next);
          crossfadeRun.current++;
          musicPlayers().forEach((player, index) => {
            if (!player) return;
            if (index === activeMusic.current) player.volume = volume;
            else { player.pause(); player.volume = 0; }
          });
        }}/>
      </label>
      <label>Effects volume <output>{Math.round(preferences.effectsVolume * 100)}%</output>
        <input type="range" min="0" max="100" step="1" value={Math.round(preferences.effectsVolume * 100)} onChange={event => {
          const effectsVolume = Number(event.target.value) / 100;
          save({ ...preferences, effectsVolume });
          if (effect.current) effect.current.volume = effectsVolume;
        }}/>
      </label>
      <label>Preview an original sound
        <select value={cue} onChange={event => setCue(event.target.value)}>
          {cues.map(([file, label]) => <option key={file} value={file}>{label}</option>)}
        </select>
      </label>
      <button type="button" className="native-audio-main" onClick={() => void playEffect()} disabled={preferences.listeningMode === 'silence'}>Play effect</button>
      <p className="native-audio-status" role="status" aria-live="polite">{status}</p>
    </section>
    <audio ref={music} src="/assets/audio/celestial-ambient.wav" loop preload="none" onPause={() => { if (musicPlayers().every(player => !player || player.paused)) setMusicPlaying(false); }} onPlay={() => setMusicPlaying(true)} onError={() => setStatus('The music file could not load.')}/>
    <audio ref={alternateMusic} loop preload="none" onPause={() => { if (musicPlayers().every(player => !player || player.paused)) setMusicPlaying(false); }} onPlay={() => setMusicPlaying(true)} onError={() => setStatus('The environment music file could not load.')}/>
    <audio ref={effect} preload="none" onEnded={() => setStatus('Effect finished.') } onError={() => setStatus('The sound effect could not load.')}/>
  </details>;
}
