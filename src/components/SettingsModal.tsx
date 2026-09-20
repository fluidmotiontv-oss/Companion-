import React from 'react';
import { X, Settings as SettingsIcon, ShieldCheck, Volume2, Cpu, Check, Trash2 } from 'lucide-react';
import { CompanionSettings } from '../types/companion';
import { CompanionVoiceEngine } from '../utils/speech';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: CompanionSettings;
  onUpdateSettings: (newSettings: CompanionSettings) => void;
  onClearChatHistory: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onClearChatHistory,
}) => {
  if (!isOpen) return null;

  const voices = CompanionVoiceEngine.getVoices();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-lg bg-[#0c1322] border border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden max-h-[90vh]">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/80">
          <div className="flex items-center gap-2">
            <SettingsIcon className="w-4 h-4 text-cyan-400" />
            <span className="font-mono text-sm font-semibold text-slate-100">
              Companion Node Settings
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-200 rounded-md hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 text-sm">
          {/* AI Model Architecture */}
          <div className="space-y-2">
            <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <Cpu className="w-3.5 h-3.5 text-cyan-400" />
              Intelligence Core (Gemini SDK)
            </label>
            <select
              value={settings.model}
              onChange={(e) => onUpdateSettings({ ...settings, model: e.target.value })}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500"
            >
              <option value="gemini-1.5-flash">gemini-1.5-flash (Standard Intelligence)</option>
              <option value="gemini-3.6-flash">gemini-3.6-flash (New Directive Standard)</option>
              <option value="gemini-3.8-flash">gemini-3.8-flash (High Throughput & Speed)</option>
            </select>
            <p className="text-[11px] text-slate-500 font-mono">
              Server-side authenticated via Google GenAI SDK. Zero client key exposure.
            </p>
          </div>

          {/* Voice Engine Settings */}
          <div className="space-y-3 pt-3 border-t border-slate-800">
            <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
              Voice Synthesis & Timing Engine
            </label>

            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-300">Text-to-Speech Engine</span>
              <input
                type="checkbox"
                checked={settings.voiceEnabled}
                onChange={(e) => onUpdateSettings({ ...settings, voiceEnabled: e.target.checked })}
                className="rounded bg-slate-900 border-slate-700 text-cyan-500 focus:ring-0 w-4 h-4"
              />
            </div>

            {settings.voiceEnabled && (
              <>
                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">Preferred Voice</label>
                  <select
                    value={settings.voiceName}
                    onChange={(e) => onUpdateSettings({ ...settings, voiceName: e.target.value })}
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="default">Default Companion Voice</option>
                    {voices.map((v) => (
                      <option key={v.name} value={v.name}>
                        {v.name} ({v.lang})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-1">
                      <span>Rate</span>
                      <span>{settings.speechRate.toFixed(2)}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.75"
                      max="1.5"
                      step="0.05"
                      value={settings.speechRate}
                      onChange={(e) => onUpdateSettings({ ...settings, speechRate: parseFloat(e.target.value) })}
                      className="w-full accent-cyan-500"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-1">
                      <span>Pitch</span>
                      <span>{settings.speechPitch.toFixed(2)}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.8"
                      max="1.3"
                      step="0.05"
                      value={settings.speechPitch}
                      onChange={(e) => onUpdateSettings({ ...settings, speechPitch: parseFloat(e.target.value) })}
                      className="w-full accent-cyan-500"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs text-slate-300">Auto-read Companion Responses</span>
                  <input
                    type="checkbox"
                    checked={settings.autoSpeakResponses}
                    onChange={(e) => onUpdateSettings({ ...settings, autoSpeakResponses: e.target.checked })}
                    className="rounded bg-slate-900 border-slate-700 text-cyan-500 focus:ring-0 w-4 h-4"
                  />
                </div>
              </>
            )}
          </div>

          {/* Zero Leakage Security Protocol */}
          <div className="p-3 rounded-xl bg-slate-950/80 border border-emerald-950/80 space-y-1.5 pt-3">
            <div className="flex items-center gap-1.5 text-xs font-mono text-emerald-400 font-semibold">
              <ShieldCheck className="w-4 h-4" />
              <span>Zero-Leakage Memory Protocol Active</span>
            </div>
            <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
              Memories, project histories, and temporal states are held strictly in local terminal/node storage with zero third-party telemetry or cloud database leakage.
            </p>
          </div>

          {/* Reset / Clear Chat */}
          <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-300 block">Clear Chat Session</span>
              <span className="text-[11px] text-slate-500">Memory Vault remains preserved</span>
            </div>
            <button
              onClick={() => {
                if (confirm('Clear current chat stream? (Your Memory Vault remains safe)')) {
                  onClearChatHistory();
                  onClose();
                }
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-950/40 hover:bg-rose-900/60 border border-rose-900/60 text-rose-300 text-xs transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Stream</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-800 bg-slate-950 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-semibold text-xs transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
