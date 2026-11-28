export interface GrowthLevelInfo {
  level: number;
  title: string;
  minXp: number;
  nextXp: number | null;
  treeStage: 1 | 2 | 3 | 4 | 5;
  treeStageName: '씨앗' | '새싹' | '어린 나무' | '성장 나무' | '꿈의 나무';
  progressPercent: number;
  remainingXp: number;
}

export const GROWTH_LEVELS: Array<{
  level: number;
  title: string;
  minXp: number;
  treeStage: 1 | 2 | 3 | 4 | 5;
  treeStageName: '씨앗' | '새싹' | '어린 나무' | '성장 나무' | '꿈의 나무';
}> = [
  { level: 1, title: '성장 씨앗', minXp: 0, treeStage: 1, treeStageName: '씨앗' },
  { level: 2, title: '새싹 연구원', minXp: 500, treeStage: 2, treeStageName: '새싹' },
  { level: 3, title: '어린이 연구원', minXp: 1500, treeStage: 3, treeStageName: '어린 나무' },
  { level: 4, title: '성장 탐험가', minXp: 3000, treeStage: 4, treeStageName: '성장 나무' },
  { level: 5, title: '꿈나무 연구원', minXp: 5000, treeStage: 4, treeStageName: '성장 나무' },
  { level: 6, title: '성장 마스터', minXp: 10000, treeStage: 5, treeStageName: '꿈의 나무' },
  { level: 7, title: '성장 챔피언', minXp: 20000, treeStage: 5, treeStageName: '꿈의 나무' },
  { level: 8, title: '명예의 전당', minXp: 50000, treeStage: 5, treeStageName: '꿈의 나무' },
];

export function getLevelInfo(xp: number): GrowthLevelInfo {
  const safeXp = Math.max(0, xp);
  let currentIdx = 0;
  for (let i = 0; i < GROWTH_LEVELS.length; i++) {
    if (safeXp >= GROWTH_LEVELS[i].minXp) {
      currentIdx = i;
    }
  }
  const curr = GROWTH_LEVELS[currentIdx];
  const next = GROWTH_LEVELS[currentIdx + 1] ?? null;
  if (!next) {
    return {
      ...curr,
      nextXp: null,
      progressPercent: 100,
      remainingXp: 0,
    };
  }
  const span = next.minXp - curr.minXp;
  const gained = safeXp - curr.minXp;
  const progressPercent = Math.min(100, Math.max(0, Math.round((gained / span) * 100)));
  return {
    ...curr,
    nextXp: next.minXp,
    progressPercent,
    remainingXp: Math.max(0, next.minXp - safeXp),
  };
}

/** Play a gentle celebration or timer chime via Web Audio API without external audio files */
export function playGentleChime(kind: 'complete' | 'levelup' | 'timer' = 'complete') {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes =
      kind === 'levelup'
        ? [523.25, 659.25, 783.99, 1046.5]
        : kind === 'timer'
        ? [587.33, 880, 587.33]
        : [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.11;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.08, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.3);
    });
  } catch {
    // Audio playback blocked or unavailable
  }
}
