import { useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Sparkles, Volume2, Droplets, Wind, Leaf, Heart, Sun } from 'lucide-react';
import type { IllustratedPage, WonderComfortChoice, WonderSoundItem } from '../data/types';
import { playWonderEffect, type WonderCue } from './WonderAudio';

export interface WonderSceneHandle {
  activate(): void;
}

interface Props {
  page: IllustratedPage;
  soundEnabled: boolean;
  motionSafe: boolean;
  ref?: React.Ref<WonderSceneHandle>;
}

interface SplashEffect {
  id: number;
  x: number;
  y: number;
  big: boolean;
}

interface FloatingLeafItem {
  id: number;
  startY: number;
  hue: number;
}

interface SparkleMote {
  id: number;
  x: number;
  y: number;
  size: number;
}

// Positions match the uncropped window artwork. The SVG uses the same cover crop as the image.
const windowGlints = [
  [44, 148, 9, '#fbbb52'], [162, 174, 12, '#b57bff'], [90, 241, 8, '#44dcd5'],
  [231, 250, 11, '#f66dae'], [55, 322, 12, '#ffd167'], [193, 345, 10, '#52c5ff'],
  [110, 414, 11, '#f891d6'], [28, 447, 7, '#8af0be'], [76, 501, 13, '#ffd467'],
  [181, 538, 9, '#a699ff'], [131, 594, 10, '#45d9f1'], [45, 638, 11, '#f68ebf'],
  [215, 655, 13, '#ffcf62'], [84, 725, 9, '#72eec6'], [169, 764, 11, '#f686a2'],
  [50, 832, 8, '#9baaff'], [113, 866, 10, '#ffd16a'],
] as const;

export default function WonderInteractiveScene({ page, soundEnabled, motionSafe, ref }: Props) {
  const inter = page.interaction;
  const [splashes, setSplashes] = useState<SplashEffect[]>([]);
  const [splashCount, setSplashCount] = useState(0);
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);
  const [leaves, setLeaves] = useState<FloatingLeafItem[]>([]);
  const [leafCount, setLeafCount] = useState(0);
  const [activeSounds, setActiveSounds] = useState<Record<string, boolean>>({});
  const [soundNote, setSoundNote] = useState<string>('');
  const [effectError, setEffectError] = useState('');
  const [selectedChoice, setSelectedChoice] = useState<WonderComfortChoice | null>(null);
  const [breezeLevel, setBreezeLevel] = useState<0 | 1 | 2>(0);
  const [sunGlow, setSunGlow] = useState(false);
  const [sparkles, setSparkles] = useState<SparkleMote[]>([]);
  const [breathingActive, setBreathingActive] = useState(false);
  const [breathPhase, setBreathPhase] = useState<'Breathe in slowly…' | 'Breathe out gently…'>('Breathe in slowly…');
  const nextId = useRef(1);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  // Reset per-page interactive state cleanly whenever the story page turns
  useEffect(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setSplashes([]);
    setSplashCount(0);
    setRipples([]);
    setLeaves([]);
    setLeafCount(0);
    setActiveSounds({});
    setSoundNote('');
    setSelectedChoice(null);
    setBreezeLevel(0);
    setSunGlow(false);
    setSparkles([]);
    setBreathingActive(false);
    setBreathPhase('Breathe in slowly…');
    return () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
  }, [page.passageId]);

  // Breathing phase cadence when active
  useEffect(() => {
    if (!breathingActive) return;
    let inhale = true;
    setBreathPhase('Breathe in slowly…');
    const interval = setInterval(() => {
      inhale = !inhale;
      setBreathPhase(inhale ? 'Breathe in slowly…' : 'Breathe out gently…');
    }, 3200);
    return () => clearInterval(interval);
  }, [breathingActive]);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = setTimeout(fn, ms);
    timers.current.push(id);
  }, []);

  const playEffect = useCallback((cue: WonderCue) => {
    if (!soundEnabled) return;
    setEffectError('');
    playWonderEffect(cue, () => setEffectError('Sound could not play. Tap again to retry.'));
  }, [soundEnabled]);

  const triggerSplash = useCallback(
    (xPct?: number, yPct?: number) => {
      if (!inter) return;
      const x = xPct ?? inter.targetZone?.x ?? 52;
      const y = yPct ?? inter.targetZone?.y ?? 80;
      const big = inter.intensity !== 'soft';
      const id = nextId.current++;
      setSplashes((prev) => [...prev.slice(-5), { id, x, y, big }]);
      setSplashCount((c) => c + 1);
      playEffect(inter.sound ?? (big ? 'splash-big' : 'splash-soft'));
      schedule(() => setSplashes((prev) => prev.filter((s) => s.id !== id)), 1100);
    },
    [inter, playEffect, schedule],
  );

  const triggerRipple = useCallback(
    (xPct?: number, yPct?: number) => {
      if (!inter) return;
      const x = xPct ?? inter.targetZone?.x ?? 52;
      const y = yPct ?? inter.targetZone?.y ?? 82;
      const id = nextId.current++;
      setRipples((prev) => [...prev.slice(-4), { id, x, y }]);
      playEffect(inter.sound ?? 'pond-ripple');
      schedule(() => setRipples((prev) => prev.filter((r) => r.id !== id)), 1900);
    },
    [inter, playEffect, schedule],
  );

  const triggerLeaf = useCallback(() => {
    const id = nextId.current++;
    const startY = 58 + (id % 3) * 6;
    const hue = (id % 3) * 14 - 10;
    setLeaves((prev) => [...prev.slice(-4), { id, startY, hue }]);
    setLeafCount((c) => c + 1);
    playEffect(inter?.sound ?? 'stream-leaf');
    schedule(() => setLeaves((prev) => prev.filter((l) => l.id !== id)), 4600);
  }, [inter?.sound, playEffect, schedule]);

  const triggerSparkles = useCallback(
    (xPct?: number, yPct?: number, withSound = true) => {
      const cx = xPct ?? inter?.targetZone?.x ?? 50;
      const cy = yPct ?? inter?.targetZone?.y ?? 50;
      const burst: SparkleMote[] = Array.from({ length: 9 }, (_, i) => ({
        id: nextId.current++,
        x: Math.max(8, Math.min(92, cx + (Math.random() - 0.5) * 44)),
        y: Math.max(10, Math.min(88, cy + (Math.random() - 0.5) * 38 + (i % 2 === 0 ? -4 : 4))),
        size: 10 + (i % 3) * 5,
      }));
      setSparkles((prev) => [...prev.slice(-12), ...burst]);
      if (withSound) playEffect(inter?.sound ?? 'firefly-ascending');
      const ids = new Set(burst.map((b) => b.id));
      schedule(() => setSparkles((prev) => prev.filter((m) => !ids.has(m.id))), 2400);
    },
    [inter, playEffect, schedule],
  );

  const triggerBreeze = useCallback(() => {
    const next = breezeLevel === 1 ? 2 : 1;
    setBreezeLevel(next);
    playEffect(next === 2 ? 'strong-wind' : 'kite-breeze');
  }, [breezeLevel, playEffect]);

  const triggerSun = useCallback(() => {
    setSunGlow(!sunGlow);
    if (!sunGlow) playEffect(inter?.sound ?? 'forest-birds');
  }, [inter?.sound, playEffect, sunGlow]);

  const toggleSound = useCallback(
    (item: WonderSoundItem) => {
      setActiveSounds((prev) => {
        const next = !prev[item.id];
        return { ...prev, [item.id]: next };
      });
      setSoundNote(item.description);
      if (item.id === 'breath') {
        setBreathingActive((prev) => !prev);
      }
      playEffect(item.id === 'breath' && item.voice === 'male' ? 'breath-male' : item.id);
    },
    [playEffect],
  );

  const pickChoice = useCallback(
    (choice: WonderComfortChoice) => {
      setSelectedChoice(choice);
      playEffect(choice.sound);
      if (choice.mood !== 'prickly') {
        triggerSparkles(52, 48, false);
      }
    },
    [playEffect, triggerSparkles],
  );

  // Keep the right-page prompt in the same user gesture as the sound.
  useImperativeHandle(ref, () => ({ activate() {
    if (!inter) return;
    if (inter.type === 'puddle-splash') triggerSplash();
    else if (inter.type === 'pond-ripple') triggerRipple();
    else if (inter.type === 'floating-leaf') triggerLeaf();
    else if (inter.type === 'firefly-glow') triggerSparkles();
    else if (inter.type === 'gentle-breeze') triggerBreeze();
    else if (inter.type === 'warm-sunbeam') triggerSun();
    else if (inter.type === 'sensory-sounds' && inter.sounds?.[0]) toggleSound(inter.sounds[0]);
    else if (inter.type === 'comfort-choices' && inter.choices?.[0]) pickChoice(inter.choices[0]);
  } }));

  const handleStageTap = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!inter) return;
    if ((e.target as HTMLElement).closest('button')) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    if (inter.type === 'puddle-splash') triggerSplash(x, y);
    else if (inter.type === 'pond-ripple') triggerRipple(x, y);
    else if (inter.type === 'floating-leaf') triggerLeaf();
    else if (inter.type === 'firefly-glow') triggerSparkles(x, y);
    else if (inter.type === 'gentle-breeze') triggerBreeze();
    else if (inter.type === 'warm-sunbeam') triggerSun();
    else if (inter.type === 'sensory-sounds' && inter.sounds?.[0]) toggleSound(inter.sounds[0]);
  };

  return (
    <div
      data-wonder-interactive="true"
      className={`wonder-art-stage relative h-full w-full select-none overflow-hidden rounded-lg ${inter ? 'cursor-pointer' : ''}`}
      onClick={handleStageTap}
      role={inter ? 'region' : undefined}
      aria-label={inter ? `${inter.title}: ${inter.prompt}` : page.imageAlt}
    >
      {/* Crisp original watercolor page artwork */}
      <img
        src={page.image}
        alt={page.imageAlt}
        className="h-full w-full object-cover object-center"
        draggable={false}
      />

      {/* Subtle storybook vignette so overlays read cleanly */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#120b1e]/45 via-transparent to-[#120b1e]/15" />

      {/* Gentle pulsing hotspot cue where the child can tap */}
      {inter?.targetZone && (inter.type === 'puddle-splash' || inter.type === 'pond-ripple' || inter.type === 'floating-leaf' || inter.type === 'firefly-glow' || inter.type === 'warm-sunbeam' || inter.type === 'gentle-breeze') && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (inter.type === 'puddle-splash') triggerSplash();
            else if (inter.type === 'pond-ripple') triggerRipple();
            else if (inter.type === 'floating-leaf') triggerLeaf();
            else if (inter.type === 'firefly-glow') triggerSparkles();
            else if (inter.type === 'gentle-breeze') triggerBreeze();
            else if (inter.type === 'warm-sunbeam') triggerSun();
          }}
          className={`wonder-hotspot ${motionSafe ? 'motion-off' : ''}`}
          style={{ left: `${inter.targetZone.x}%`, top: `${inter.targetZone.y}%` }}
          aria-label={inter.title}
          title={inter.prompt}
        >
          <span className="wonder-hotspot-ring" />
          <span className="wonder-hotspot-core">
            {inter.type === 'puddle-splash' || inter.type === 'pond-ripple' ? (
              <Droplets size={16} />
            ) : inter.type === 'floating-leaf' ? (
              <Leaf size={16} />
            ) : inter.type === 'gentle-breeze' ? (
              <Wind size={16} />
            ) : inter.type === 'warm-sunbeam' ? (
              <Sun size={16} />
            ) : (
              <Sparkles size={16} />
            )}
          </span>
        </button>
      )}

      {/* 1. Puddle Splash visual droplets + rings */}
      {splashes.map((s) => (
        <div key={s.id} className="pointer-events-none absolute" style={{ left: `${s.x}%`, top: `${s.y}%` }}>
          <span className={`wonder-ripple-ring ${s.big ? 'is-big' : ''} ${motionSafe ? 'motion-off' : ''}`} />
          <span className={`wonder-ripple-ring delay ${s.big ? 'is-big' : ''} ${motionSafe ? 'motion-off' : ''}`} />
          {!motionSafe &&
            Array.from({ length: s.big ? 10 : 6 }).map((_, di) => {
              const angle = -155 + di * (130 / (s.big ? 9 : 5));
              const rad = (angle * Math.PI) / 180;
              const dist = s.big ? 48 + (di % 3) * 18 : 26 + (di % 2) * 12;
              return (
                <span
                  key={di}
                  className="wonder-splash-drop"
                  style={
                    {
                      '--dx': `${Math.round(Math.cos(rad) * dist)}px`,
                      '--dy': `${Math.round(Math.sin(rad) * dist)}px`,
                    } as React.CSSProperties
                  }
                />
              );
            })}
          {s.big && (
            <span className="wonder-splash-word">SPLASH!</span>
          )}
        </div>
      ))}

      {/* 2. Pond Ripple expanding rings */}
      {ripples.map((r) => (
        <div key={r.id} className="pointer-events-none absolute" style={{ left: `${r.x}%`, top: `${r.y}%` }}>
          <span className={`wonder-pond-ring ${motionSafe ? 'motion-off' : ''}`} />
          <span className={`wonder-pond-ring second ${motionSafe ? 'motion-off' : ''}`} />
          <span className={`wonder-pond-ring third ${motionSafe ? 'motion-off' : ''}`} />
        </div>
      ))}

      {/* 3. Floating Willow Leaf curving gently around the jagged rock */}
      {inter?.type === 'floating-leaf' && (
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
          {/* Gentle stream flow guide lines curving around the rock */}
          <path
            d="M 4 58 C 18 60, 26 68, 36 74 C 48 81, 64 88, 96 92"
            fill="none"
            stroke="rgba(210, 245, 255, 0.42)"
            strokeWidth="0.6"
            strokeDasharray="2.5 2.5"
            className={motionSafe ? '' : 'wonder-stream-dash'}
          />
          <path
            d="M 2 66 C 14 70, 22 86, 36 88 C 52 90, 70 84, 96 86"
            fill="none"
            stroke="rgba(210, 245, 255, 0.35)"
            strokeWidth="0.5"
            strokeDasharray="2 3"
            className={motionSafe ? '' : 'wonder-stream-dash'}
          />
        </svg>
      )}
      {leaves.map((lf) => (
        <div
          key={lf.id}
          className={`wonder-floating-leaf ${motionSafe ? 'motion-off' : ''}`}
          style={{ top: `${lf.startY}%`, filter: `hue-rotate(${lf.hue}deg)` }}
          aria-hidden="true"
        >
          <svg width="46" height="24" viewBox="0 0 46 24">
            <path
              d="M2 12 C12 2, 30 2, 44 12 C30 22, 12 22, 2 12 Z"
              fill="#72b86d"
              stroke="#35663a"
              strokeWidth="1.5"
            />
            <path d="M5 12 Q23 11 41 12" stroke="#d8f2c8" strokeWidth="1.2" fill="none" />
          </svg>
        </div>
      ))}

      {/* 4. Sensory Nature Sounds visual animations (bee, autumn leaves, steady breath, rain) */}
      {activeSounds.bee && !motionSafe && (
        <div className="wonder-bee-flight pointer-events-none" aria-hidden="true">
          <span>🐝</span>
        </div>
      )}
      {activeSounds.leaves && !motionSafe && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {['18%', '42%', '68%', '82%'].map((left, i) => (
            <span
              key={left}
              className="wonder-autumn-leaf"
              style={{ left, animationDelay: `${i * 0.65}s` }}
            >
              🍂
            </span>
          ))}
        </div>
      )}
      {activeSounds.rain && !motionSafe && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {Array.from({ length: 14 }).map((_, i) => (
            <span
              key={i}
              className="wonder-raindrop"
              style={{ left: `${6 + i * 6.8}%`, animationDelay: `${(i % 5) * 0.25}s` }}
            />
          ))}
        </div>
      )}
      {breathingActive && (
        <div className="pointer-events-none absolute inset-x-0 top-5 flex flex-col items-center justify-center">
          <div className={`wonder-breath-halo ${motionSafe ? 'motion-off' : ''}`}>
            <span className="rounded-full bg-[#0d1922]/75 px-4 py-1.5 text-sm font-semibold text-[#fdf6e3] shadow-lg backdrop-blur">
              {breathPhase}
            </span>
          </div>
        </div>
      )}

      {/* 5. Gentle Breeze swaying willow strands / golden motes */}
      {breezeLevel > 0 && !motionSafe && (
        <div className={`wonder-breeze-layer level-${breezeLevel} pointer-events-none absolute inset-0`} aria-hidden="true">
          {Array.from({ length: 6 }).map((_, i) => (
            <span
              key={i}
              className="wonder-breeze-ribbon"
              style={{ top: `${14 + i * 13}%`, animationDelay: `${i * 0.35}s` }}
            />
          ))}
        </div>
      )}

      {/* 6. Warm Sunbeam / Cozy Steam / Joyful Goggles Prism */}
      {sunGlow && inter?.prismMode && (
        <svg
          className="wonder-window-glints pointer-events-none absolute inset-0 h-full w-full"
          viewBox="0 0 680 1050"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          {windowGlints.map(([x, y, size, color], i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(${size / 11})`}>
              <g className={motionSafe ? '' : 'wonder-window-glint-in'} style={{animationDelay: `${i * 24}ms`}}>
                <circle r="12" fill={color} opacity=".28" />
                <path d="M0 -12 2.7 -3 10 0 2.7 3 0 12 -2.7 3 -10 0 -2.7 -3Z"
                  fill={color} stroke="#382247" strokeWidth="1.2" />
                <circle r="2.6" fill="#fffaf1" />
              </g>
            </g>
          ))}
        </svg>
      )}
      {sunGlow && !inter?.prismMode && (
        <div
          className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${
            inter?.steamMode
              ? 'bg-[radial-gradient(circle_at_68%_45%,rgba(255,244,214,0.34),transparent_42%)]'
                : 'bg-[linear-gradient(125deg,rgba(255,223,130,0.32)_0%,transparent_48%,rgba(255,214,120,0.22)_72%,transparent_100%)]'
          }`}
          aria-hidden="true"
        />
      )}

      {/* 7. Fireflies & Dewdrop Sparkles */}
      {sparkles.map((m) => (
        <span
          key={m.id}
          className={`wonder-sparkle-mote pointer-events-none ${motionSafe ? 'motion-off' : ''}`}
          style={{ left: `${m.x}%`, top: `${m.y}%`, width: m.size, height: m.size }}
          aria-hidden="true"
        />
      ))}

      {/* Interactive control dock gently resting at bottom of illustration */}
      {inter && (
        <div
          className="absolute inset-x-2.5 bottom-2.5 z-10 rounded-2xl border border-[#f5d08a]/45 bg-[#120b24]/82 p-2.5 text-[#fdf6e3] shadow-xl backdrop-blur-md sm:inset-x-3 sm:bottom-3 sm:p-3"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Sensory Nature Sounds buttons */}
          {inter.type === 'sensory-sounds' && inter.sounds && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {inter.sounds.map((item) => {
                  const on = !!activeSounds[item.id];
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleSound(item)}
                      aria-pressed={on}
                      className={`flex min-h-[40px] items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm ${
                        on
                          ? 'border-[#f7dd9a] bg-[#f7dd9a] text-[#1a1030] shadow-[0_0_16px_rgba(247,221,154,.45)]'
                          : 'border-[#f5d08a]/40 bg-white/10 text-[#fdf6e3] hover:bg-white/20'
                      }`}
                    >
                      <span aria-hidden="true">{item.emoji}</span> {item.label}
                    </button>
                  );
                })}
              </div>
              {soundNote && <p className="text-xs leading-snug text-[#f4e5c3]">{soundNote}</p>}
            </div>
          )}

          {/* Comfort Choices cards */}
          {inter.type === 'comfort-choices' && inter.choices && (
            <div className="space-y-2">
              <div className="flex flex-wrap gap-1.5">
                {inter.choices.map((c) => {
                  const chosen = selectedChoice?.id === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => pickChoice(c)}
                      aria-pressed={chosen}
                      className={`flex min-h-[40px] items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition sm:text-sm ${
                        chosen
                          ? c.mood === 'prickly'
                            ? 'border-[#f4a8b8] bg-[#f4a8b8]/25 text-[#ffe3ea]'
                            : 'border-[#8fd6a0] bg-[#8fd6a0] text-[#102418] shadow-[0_0_16px_rgba(143,214,160,.45)]'
                          : 'border-[#f5d08a]/35 bg-white/10 text-[#fdf6e3] hover:bg-white/20'
                      }`}
                    >
                      <span aria-hidden="true">{c.emoji}</span> {c.label}
                    </button>
                  );
                })}
              </div>
              {selectedChoice && (
                <p className="flex items-start gap-1.5 rounded-xl bg-black/35 px-3 py-2 text-xs leading-snug text-[#fdf6e3]" role="status">
                  <Heart size={14} className="mt-0.5 shrink-0 text-[#f4a8b8]" />
                  <span>{selectedChoice.response}</span>
                </p>
              )}
            </div>
          )}

          {/* Puddle Splash / Floating Leaf / Ripple / Breeze / Sun / Fireflies */}
          {inter.type !== 'sensory-sounds' && inter.type !== 'comfort-choices' && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#f7dd9a]">
                  <Sparkles size={13} className="shrink-0" />
                  <span className="truncate">{inter.title}</span>
                  {splashCount > 0 && (
                    <span className="rounded-full bg-[#7ec8f2]/25 px-2 py-0.5 text-[11px] text-[#bfe7ff]">
                      {splashCount} {splashCount === 1 ? 'splash' : 'splashes'}
                    </span>
                  )}
                  {leafCount > 0 && (
                    <span className="rounded-full bg-[#8fd6a0]/25 px-2 py-0.5 text-[11px] text-[#c7f2d0]">
                      {leafCount} {leafCount === 1 ? 'leaf' : 'leaves'}
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-[11.5px] leading-snug text-[#e2d6bc]">{inter.hint}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (inter.type === 'puddle-splash') triggerSplash();
                  else if (inter.type === 'pond-ripple') triggerRipple();
                  else if (inter.type === 'floating-leaf') triggerLeaf();
                  else if (inter.type === 'firefly-glow') triggerSparkles();
                  else if (inter.type === 'gentle-breeze') triggerBreeze();
                  else if (inter.type === 'warm-sunbeam') triggerSun();
                }}
                className="flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#d89e3c] to-[#f7dd9a] px-4 py-2 text-xs font-bold text-[#1a1030] shadow-md transition hover:brightness-110 active:scale-95 sm:text-sm"
              >
                {inter.type === 'puddle-splash' ? (
                  <>
                    <Droplets size={15} /> {inter.sound === 'porch-raindrops' ? 'Play Raindrops' : 'Splash!'}
                  </>
                ) : inter.type === 'floating-leaf' ? (
                  <>
                    <Leaf size={15} /> Float a Leaf
                  </>
                ) : inter.type === 'pond-ripple' ? (
                  <>
                    <Droplets size={15} /> Tap Pond
                  </>
                ) : inter.type === 'gentle-breeze' ? (
                  <>
                    <Wind size={15} /> {breezeLevel === 0 ? 'Soft Breeze' : breezeLevel === 1 ? 'Stronger Wind' : 'Calm Breeze'}
                  </>
                ) : inter.type === 'warm-sunbeam' ? (
                  <>
                    <Sun size={15} /> {sunGlow ? 'Soften Glow' : inter.prismMode ? 'Joyful Goggles' : 'Warm Glow'}
                  </>
                ) : (
                  <>
                    <Sparkles size={15} /> Sparkle!
                  </>
                )}
              </button>
            </div>
          )}

          <p className={effectError ? 'mt-1.5 text-xs text-[#f4e5c3]' : 'sr-only'} role="status">{effectError}</p>

          {!soundEnabled && (
            <div className="mt-1.5 flex items-center gap-1 text-[10.5px] text-[#c9bda0]">
              <Volume2 size={11} className="opacity-70" /> Quiet mode is on — animations still play gently.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
