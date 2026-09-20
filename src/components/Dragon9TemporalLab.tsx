import React, { useState } from 'react';
import { 
  Clock, 
  Compass, 
  Sparkles, 
  Volume2, 
  Radio, 
  ArrowRight, 
  CheckCircle2, 
  Zap,
  Activity,
  Layers
} from 'lucide-react';
import { Dragon9TimeState } from '../types/companion';
import { DRAGON_9_SECTORS, playHarmonicChime } from '../utils/dragon9';

interface Dragon9TemporalLabProps {
  d9Time: Dragon9TimeState;
  onSyncWithCompanion: (sectorName: string, d9Hour: number, d9Minute: number) => void;
}

export const Dragon9TemporalLab: React.FC<Dragon9TemporalLabProps> = ({
  d9Time,
  onSyncWithCompanion,
}) => {
  const [playedChime, setPlayedChime] = useState(false);

  const handleChime = (freq: number) => {
    playHarmonicChime(freq);
    setPlayedChime(true);
    setTimeout(() => setPlayedChime(false), 1500);
  };

  const minutesRemaining = Math.floor(d9Time.nextTransitionSeconds / 60);
  const secondsRemaining = d9Time.nextTransitionSeconds % 60;

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-6 animate-fade-in">
      {/* Top Banner */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-cyan-950/40 via-slate-900 to-slate-950 border border-cyan-900/40 shadow-xl">
        <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs uppercase tracking-wider mb-1">
          <Compass className="w-4 h-4" />
          <span>Non-Linear Temporal Architecture</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-100">
          Dragon 9 Synchronized Time Lab
        </h2>
        <p className="text-sm text-slate-400 mt-1 max-w-3xl">
          The 54-minute hour temporal framework. Dissolves artificial 60-minute mechanical rigidity into nine 6-minute resonance sectors for fluid production, cognitive pacing, and synchronous workflows.
        </p>
      </div>

      {/* Main Clock Chronometer Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="md:col-span-2 p-6 rounded-2xl bg-slate-900/80 border border-cyan-900/60 flex flex-col justify-between shadow-xl">
          <div>
            <div className="flex items-center justify-between text-xs font-mono text-slate-400 pb-3 border-b border-slate-800">
              <span className="flex items-center gap-1.5 text-cyan-400">
                <Activity className="w-4 h-4" />
                <span>CHRONOMETER // 54-MIN HOUR</span>
              </span>
              <span>Earth Time: {d9Time.earthTimeStr}</span>
            </div>

            {/* Giant Clock Readout */}
            <div className="my-6 text-center">
              <div className="inline-block p-4 sm:p-6 rounded-2xl bg-slate-950 border border-cyan-950 shadow-inner">
                <div className="font-mono text-4xl sm:text-6xl font-bold tracking-tight text-cyan-300">
                  D9-H{d9Time.d9Hour} : {d9Time.d9Minute.toString().padStart(2, '0')} : {d9Time.d9Second.toString().padStart(2, '0')}
                </div>
                <div className="text-xs sm:text-sm font-mono text-slate-400 mt-2 flex items-center justify-center gap-2">
                  <span className="text-cyan-400 font-semibold">54m Cycle Progress:</span>
                  <span>{d9Time.cycleProgress.toFixed(1)}%</span>
                  <span>·</span>
                  <span>Epoch Cycle #{d9Time.totalEpochCycle}</span>
                </div>
              </div>
            </div>

            {/* 54m Cycle Progress Bar with 9 Sector Markers */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span>0m (Dawn)</span>
                <span className="text-cyan-400 font-semibold">
                  Sector {d9Time.sectorIndex}: {d9Time.sectorName}
                </span>
                <span>54m (Release)</span>
              </div>
              <div className="h-3 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800 relative">
                <div
                  className="h-full bg-gradient-to-r from-cyan-500 via-indigo-500 to-amber-500 transition-all duration-1000"
                  style={{ width: `${d9Time.cycleProgress}%` }}
                />
                {/* 9 sector dividers */}
                <div className="absolute inset-0 flex justify-between px-1 pointer-events-none opacity-30">
                  {[...Array(9)].map((_, i) => (
                    <div key={i} className="w-[1px] h-full bg-white" />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Action Row */}
          <div className="mt-6 pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs font-mono text-slate-400">
              Next Sector Transition in:{' '}
              <strong className="text-cyan-300">
                {minutesRemaining}m {secondsRemaining.toString().padStart(2, '0')}s
              </strong>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleChime(432)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono transition-colors"
                title="Play 432Hz Harmonic Frequency"
              >
                <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
                <span>432Hz Tone</span>
              </button>

              <button
                onClick={() => onSyncWithCompanion(d9Time.sectorName, d9Time.d9Hour, d9Time.d9Minute)}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-semibold text-xs transition-colors shadow-md shadow-cyan-600/30"
              >
                <Radio className="w-3.5 h-3.5" />
                <span>Sync Node to Current Sector</span>
              </button>
            </div>
          </div>
        </div>

        {/* Current Active Sector Deep Dive */}
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col justify-between shadow-xl">
          <div>
            <div className="text-xs font-mono text-cyan-400 uppercase tracking-wider mb-2">
              Active Focus Vector
            </div>
            <div className="p-3 rounded-xl bg-slate-950 border border-cyan-900/40 mb-4">
              <span className="text-xs font-mono text-slate-500">Sector #{d9Time.sectorIndex} of 9</span>
              <h3 className="text-lg font-bold text-slate-100 mt-0.5">{d9Time.sectorName}</h3>
              <p className="text-xs text-cyan-300 mt-1">{d9Time.sectorDescription}</p>
            </div>

            <div className="space-y-3 text-xs text-slate-300 leading-relaxed font-sans">
              <p>
                Under the Dragon 9 architecture, energy cycles naturally peak and reset within 54 minutes rather than artificial hour boundaries.
              </p>
              <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800/80 text-[11px] font-mono text-slate-400 space-y-1">
                <div>• Duration: 6 minutes (360 seconds)</div>
                <div>• Resonance: S{d9Time.sectorIndex} Harmonic Vector</div>
                <div>• Temporal Delta: -6 min/Earth Hour</div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 text-[11px] font-mono text-slate-500 flex items-center justify-between">
            <span>Fluidmotion TV Sync</span>
            <span className="text-emerald-400">Locked // Stable</span>
          </div>
        </div>
      </div>

      {/* 9 Sectors Architecture Grid */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-slate-300">
          <Layers className="w-4 h-4 text-cyan-400" />
          <span>The 9 Cyclic Sectors (6 Minutes Each)</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {DRAGON_9_SECTORS.map((sector) => {
            const isCurrent = sector.index === d9Time.sectorIndex;
            return (
              <div
                key={sector.index}
                className={`p-3.5 rounded-xl border transition-all ${
                  isCurrent
                    ? 'bg-cyan-950/40 border-cyan-500 shadow-md shadow-cyan-950/40'
                    : 'bg-slate-900/60 border-slate-800/80'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-950 text-slate-400">
                    {(sector.index - 1) * 6}m – {sector.index * 6}m
                  </span>
                  {isCurrent && (
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 animate-pulse">
                      ACTIVE NOW
                    </span>
                  )}
                </div>
                <h4 className="text-sm font-semibold text-slate-100 flex items-center gap-1.5">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: sector.color }}
                  />
                  Sector {sector.index}: {sector.name}
                </h4>
                <p className="text-xs text-slate-400 mt-1 font-sans">{sector.tagline}</p>
                <div className="mt-2 text-[10px] font-mono text-slate-500">
                  Cadence: <strong className="text-slate-300">{sector.energy}</strong>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
