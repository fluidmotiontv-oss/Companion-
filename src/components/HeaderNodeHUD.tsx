import React from 'react';
import { 
  Radio, 
  Clock, 
  Database, 
  Settings as SettingsIcon, 
  Sparkles, 
  Languages, 
  Code, 
  Volume2, 
  Compass, 
  ShieldCheck,
  Zap
} from 'lucide-react';
import { Dragon9TimeState } from '../types/companion';
import { formatDragon9Short } from '../utils/dragon9';

interface HeaderNodeHUDProps {
  d9Time: Dragon9TimeState;
  memoryCount: number;
  activeTab: 'chat' | 'studio' | 'comedy' | 'vault' | 'temporal';
  setActiveTab: (tab: 'chat' | 'studio' | 'comedy' | 'vault' | 'temporal') => void;
  onOpenSettings: () => void;
  isSpeaking: boolean;
}

export const HeaderNodeHUD: React.FC<HeaderNodeHUDProps> = ({
  d9Time,
  memoryCount,
  activeTab,
  setActiveTab,
  onOpenSettings,
  isSpeaking,
}) => {
  return (
    <header className="sticky top-0 z-30 w-full bg-[#0a0f1d]/95 backdrop-blur-md border-b border-cyan-950/60 shadow-xl">
      {/* Top Telemetry Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2 flex items-center justify-between border-b border-slate-800/40 text-[11px] font-mono tracking-wider">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-cyan-950/80 border border-cyan-800/60 text-cyan-300">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
            </span>
            <span className="font-semibold uppercase tracking-tight">Node 01 // Tim's Companion</span>
          </div>

          <div className="hidden md:flex items-center gap-1.5 text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Zero-Leakage Active</span>
          </div>

          {isSpeaking && (
            <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-700/60 text-emerald-300 animate-pulse">
              <Volume2 className="w-3 h-3" />
              <span>Voice Transmitting</span>
            </div>
          )}
        </div>

        {/* Dragon 9 Clock Compact Pill */}
        <div className="flex items-center gap-2">
          <button
            id="header-d9-quick-btn"
            onClick={() => setActiveTab('temporal')}
            title="Open Dragon 9 Temporal Lab"
            className="flex items-center gap-2 px-2.5 py-1 rounded-md bg-slate-900/90 border border-indigo-900/60 hover:border-cyan-500/50 transition-all text-slate-200 group"
          >
            <Clock className="w-3.5 h-3.5 text-cyan-400 group-hover:rotate-45 transition-transform" />
            <span className="font-mono text-cyan-300 font-medium">
              {formatDragon9Short(d9Time)}
            </span>
            <span className="text-[10px] text-slate-400 hidden sm:inline px-1 py-0.2 rounded bg-slate-800">
              S{d9Time.sectorIndex}: {d9Time.sectorName}
            </span>
            <div className="w-12 h-1.5 bg-slate-800 rounded-full overflow-hidden hidden sm:block">
              <div 
                className="h-full bg-cyan-400 transition-all duration-1000"
                style={{ width: `${d9Time.cycleProgress}%` }}
              />
            </div>
          </button>

          <button
            id="header-vault-badge-btn"
            onClick={() => setActiveTab('vault')}
            title="Open Memory Vault"
            className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-slate-900/80 border border-slate-800 hover:border-cyan-500/40 text-slate-300 transition-colors"
          >
            <Database className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline font-mono">{memoryCount} Memories</span>
            <span className="sm:hidden font-mono">{memoryCount}</span>
          </button>

          <button
            id="header-settings-btn"
            onClick={onOpenSettings}
            title="System Settings"
            className="p-1.5 rounded-md bg-slate-900/80 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200 transition-colors"
          >
            <SettingsIcon className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            id="nav-tab-companion"
            onClick={() => setActiveTab('chat')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
              activeTab === 'chat'
                ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/50 shadow-sm shadow-cyan-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent'
            }`}
          >
            <Radio className="w-3.5 h-3.5 text-cyan-400" />
            <span>Companion Node</span>
          </button>

          <button
            id="nav-tab-studio"
            onClick={() => setActiveTab('studio')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
              activeTab === 'studio'
                ? 'bg-indigo-500/20 text-indigo-200 border border-indigo-500/50 shadow-sm shadow-indigo-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Creator Studio</span>
          </button>

          <button
            id="nav-tab-comedy"
            onClick={() => setActiveTab('comedy')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
              activeTab === 'comedy'
                ? 'bg-pink-500/20 text-pink-200 border border-pink-500/50 shadow-sm shadow-pink-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent'
            }`}
          >
            <Languages className="w-3.5 h-3.5 text-pink-400" />
            <span>Comedy Engine</span>
          </button>

          <button
            id="nav-tab-temporal"
            onClick={() => setActiveTab('temporal')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
              activeTab === 'temporal'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 shadow-sm shadow-cyan-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent'
            }`}
          >
            <Compass className="w-3.5 h-3.5 text-cyan-400" />
            <span>Dragon 9 Clock</span>
          </button>

          <button
            id="nav-tab-vault"
            onClick={() => setActiveTab('vault')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
              activeTab === 'vault'
                ? 'bg-amber-500/20 text-amber-200 border border-amber-500/50 shadow-sm shadow-amber-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent'
            }`}
          >
            <Database className="w-3.5 h-3.5 text-amber-400" />
            <span>Memory Vault</span>
          </button>
        </div>

        {/* Modal Inputs Indicator Badge */}
        <div className="hidden lg:flex items-center gap-1.5 text-[11px] font-mono text-slate-500">
          <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400">TEXT</span>
          <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400">AUDIO</span>
          <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400">CODE</span>
        </div>
      </div>
    </header>
  );
};
