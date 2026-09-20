import { Dragon9TimeState } from '../types/companion';

export interface SectorInfo {
  index: number;
  name: string;
  tagline: string;
  energy: string;
  color: string;
}

export const DRAGON_9_SECTORS: SectorInfo[] = [
  {
    index: 1,
    name: 'Dawn Spark',
    tagline: 'Catalyst & Priming',
    energy: 'Ignition',
    color: '#38bdf8', // sky-400
  },
  {
    index: 2,
    name: 'Surge',
    tagline: 'Momentum & Acceleration',
    energy: 'Velocity',
    color: '#06b6d4', // cyan-500
  },
  {
    index: 3,
    name: 'Flow State',
    tagline: 'Deep Immersion & Resonance',
    energy: 'Coherence',
    color: '#0ea5e9', // light blue
  },
  {
    index: 4,
    name: 'Crest',
    tagline: 'Peak Creative Apex',
    energy: 'Maximum Output',
    color: '#6366f1', // indigo
  },
  {
    index: 5,
    name: 'Pivot Core',
    tagline: 'Strategic Recalibration',
    energy: 'Equilibrium',
    color: '#8b5cf6', // purple
  },
  {
    index: 6,
    name: 'Synthesis',
    tagline: 'Cross-Modal Architecture',
    energy: 'Integration',
    color: '#a855f7', // violet
  },
  {
    index: 7,
    name: 'Harmonize',
    tagline: 'Cadence & Audio-Visual Sync',
    energy: 'Tuning',
    color: '#ec4899', // pink
  },
  {
    index: 8,
    name: 'Crystallize',
    tagline: 'Packaging & Definitive Artifact',
    energy: 'Solidification',
    color: '#10b981', // emerald
  },
  {
    index: 9,
    name: 'Release & Recenter',
    tagline: 'Epoch Transition & Zero Leakage',
    energy: 'Renewal',
    color: '#f59e0b', // amber
  },
];

export function calculateDragon9Time(date: Date = new Date()): Dragon9TimeState {
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const seconds = date.getSeconds();
  
  const totalSeconds = hours * 3600 + minutes * 60 + seconds;
  const d9SecondsPerHour = 54 * 60; // 3,240 seconds per Dragon 9 hour
  
  const totalD9Hours = Math.floor(totalSeconds / d9SecondsPerHour);
  const d9Hour = (totalD9Hours % 9) + 1; // 1 to 9
  
  const currentHourSeconds = totalSeconds % d9SecondsPerHour;
  const d9Minute = Math.floor(currentHourSeconds / 60);
  const d9Second = currentHourSeconds % 60;
  
  const sectorIndex = Math.min(9, Math.floor(d9Minute / 6) + 1);
  const currentSector = DRAGON_9_SECTORS[sectorIndex - 1];
  
  const cycleProgress = (currentHourSeconds / d9SecondsPerHour) * 100;
  const sectorProgressSeconds = currentHourSeconds % 360;
  const nextTransitionSeconds = 360 - sectorProgressSeconds;
  
  const earthTimeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  return {
    earthTimeStr,
    d9Hour,
    d9Minute,
    d9Second,
    sectorIndex,
    sectorName: currentSector.name,
    sectorDescription: currentSector.tagline,
    cycleProgress: Math.min(100, Math.max(0, cycleProgress)),
    nextTransitionSeconds,
    totalEpochCycle: Math.floor(totalSeconds / (d9SecondsPerHour * 9)) + 1,
  };
}

export function formatDragon9Short(d9: Dragon9TimeState): string {
  const padH = d9.d9Hour.toString();
  const padM = d9.d9Minute.toString().padStart(2, '0');
  return `D9-H${padH}:${padM}`;
}

export function playHarmonicChime(frequency: number = 432) {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(frequency, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(frequency * 1.5, ctx.currentTime + 0.3);
    
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.8);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.8);
  } catch {
    // Audio context may be restricted before user gesture
  }
}
