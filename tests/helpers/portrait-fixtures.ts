import { buildCosmicPortrait } from '../../observatory/src/lib/portrait/engine';
import { loadSamples } from '../../observatory/src/lib/samples';

export const portraits = loadSamples().map(sample => {
  const portrait = buildCosmicPortrait(sample.chart, { isDemo: true });
  return {
    id: sample.meta.id,
    words: portrait.words,
    minutes: portrait.minutes,
    chapters: portrait.chapters.map(chapter => chapter.words),
  };
});
