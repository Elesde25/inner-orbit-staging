'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

type ListeningMode = 'both' | 'music' | 'effects' | 'silence';
type AudioPreferences = { listeningMode: ListeningMode; lastListeningMode: Exclude<ListeningMode, 'silence'>; volume: number; effectsVolume: number };

const preferenceKey = 'inner-orbit-experience-v1';
const celestialTrack = '/assets/audio/celestial-healing.mp3';

const modes: Array<[ListeningMode, string]> = [['both', 'Music + Effects'], ['music', 'Music Only'], ['effects', 'Effects Only'], ['silence', 'Silence']];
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
  const music = useRef<HTMLAudioElement>(null);
  const alternateMusic = useRef<HTMLAudioElement>(null);
  const activeMusic = useRef(0);
  const crossfadeRun = useRef(0);
  const preferencesRef = useRef(defaults);
  const [preferences, setPreferences] = useState<AudioPreferences>(() => readPreferences());
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [status, setStatus] = useState('Audio starts only after you choose a sound control.');

  useEffect(() => { preferencesRef.current = preferences; }, [preferences]);

  useEffect(() => {
    preferencesRef.current = readPreferences();
    setPreferences(preferencesRef.current);
  }, []);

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

  function stopAll() {
    crossfadeRun.current++;
    musicPlayers().forEach(player => player?.pause());
    setMusicPlaying(false);
    setStatus('All sound is off. Your volumes are remembered.');
  }

  async function startMusic() {
    const player = activePlayer();
    if (!player) return;
    player.volume = preferences.volume;
    if (!player.src.endsWith(celestialTrack)) player.src = celestialTrack;
    const ok = await player.play().then(() => true, () => false);
    if (ok) {
      setMusicPlaying(true);
      setStatus('Music playing.');
    } else {
      setMusicPlaying(false);
      setStatus('Playback was blocked. Press Enable sound to retry.');
    }
  }

  const crossfadeTo = useCallback(async (source: string, durationMs = 900) => {
    let target: URL;
    try {
      target = new URL(source, window.location.origin);
      if (target.origin !== window.location.origin || !target.pathname.startsWith('/assets/audio/') || !/\.(mp3|wav|opus|ogg|m4a)$/i.test(target.pathname)) return false;
    } catch {
      return false;
    }
    const players = musicPlayers();
    const fromIndex = activeMusic.current;
    const toIndex = 1 - fromIndex;
    const from = players[fromIndex];
    const to = players[toIndex];
    if (!from || !to) return true;
    if (from.currentSrc === target.href) {
      crossfadeRun.current++;
      to.pause();
      from.volume = preferencesRef.current.volume;
      return true;
    }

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

    const duration = Math.max(150, Math.min(5000, durationMs));
    await new Promise<void>(resolve => {
      let start: number | null = null;
      const step = (now: number) => {
        if (crossfadeRun.current !== run) return resolve();
        if (start === null) start = now;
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
  }, []);

  useEffect(() => {
    const hostWindow = window as typeof window & { innerOrbitAudio?: { crossfadeTo: (source: string, durationMs?: number) => Promise<boolean> } };
    const bridge = { crossfadeTo };
    hostWindow.innerOrbitAudio = bridge;
    return () => { if (hostWindow.innerOrbitAudio === bridge) delete hostWindow.innerOrbitAudio; };
  }, [crossfadeTo]);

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
        await startMusic();
    } else {
      crossfadeRun.current++;
      musicPlayers().forEach(player => player?.pause());
      setMusicPlaying(false);
      setStatus('Effects Only selected. Background music is paused.');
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
        }}/>
      </label>
      <p className="native-audio-status" role="status" aria-live="polite">{status}</p>
    </section>
    <audio ref={music} src={celestialTrack} loop preload="none" onPause={() => { if (musicPlayers().every(player => !player || player.paused)) setMusicPlaying(false); }} onPlay={() => setMusicPlaying(true)} onError={() => setStatus('The music file could not load.')}/>
    <audio ref={alternateMusic} loop preload="none" onPause={() => { if (musicPlayers().every(player => !player || player.paused)) setMusicPlaying(false); }} onPlay={() => setMusicPlaying(true)} onError={() => setStatus('The environment music file could not load.')}/>
  </details>;
}
