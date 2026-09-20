import React, { useState } from 'react';
import { X, Code, Play, Check, Copy, Terminal, FileCode } from 'lucide-react';
import { CodePayload } from '../types/companion';

interface CodeInputModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAttachCode: (payload: CodePayload) => void;
  currentCode?: CodePayload | null;
}

const PRESET_SNIPPETS: Array<{ title: string; language: string; code: string }> = [
  {
    title: 'Dragon 9 Chronometer Sync',
    language: 'typescript',
    code: `// Dragon 9 Synchronized 54-Minute Hour Engine
export function getDragon9Hour(date: Date = new Date()): { d9Hour: number; d9Min: number; sector: number } {
  const totalSeconds = date.getHours() * 3600 + date.getMinutes() * 60 + date.getSeconds();
  const d9SecondsPerHour = 54 * 60; // 3240s
  const d9Hour = (Math.floor(totalSeconds / d9SecondsPerHour) % 9) + 1;
  const currentSec = totalSeconds % d9SecondsPerHour;
  const d9Min = Math.floor(currentSec / 60);
  const sector = Math.min(9, Math.floor(d9Min / 6) + 1);
  return { d9Hour, d9Min, sector };
}`,
  },
  {
    title: 'Fluid Media Audio Cue Parser',
    language: 'typescript',
    code: `// Parses [Audio Cue: ...] and [Visual Cue: ...] from Media Scripts
export function parseAtmosphericCues(scriptText: string) {
  const audioCues = scriptText.match(/\\[Audio Cue:\\s*([^\\]]+)\\]/gi) || [];
  const visualCues = scriptText.match(/\\[Visual Cue:\\s*([^\\]]+)\\]/gi) || [];
  return {
    audioCount: audioCues.length,
    visualCount: visualCues.length,
    cues: { audioCues, visualCues }
  };
}`,
  },
  {
    title: 'Payhip / Gumroad Webhook Handler',
    language: 'typescript',
    code: `// Creator Economic Register: Storefront Sale Listener
export async function handleStorefrontPurchase(eventPayload: {
  product_name: string;
  price: number;
  buyer_email: string;
  currency: string;
}) {
  console.log(\`[Economic Register] Sale recorded: \${eventPayload.product_name} - \${eventPayload.price} \${eventPayload.currency}\`);
  return { status: 'recorded_in_vault', timestamp: Date.now() };
}`,
  },
];

export const CodeInputModal: React.FC<CodeInputModalProps> = ({
  isOpen,
  onClose,
  onAttachCode,
  currentCode,
}) => {
  const [title, setTitle] = useState(currentCode?.title || 'Fluidmotion Code Snippet');
  const [language, setLanguage] = useState(currentCode?.language || 'typescript');
  const [code, setCode] = useState(currentCode?.code || PRESET_SNIPPETS[0].code);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleApplyPreset = (snippet: typeof PRESET_SNIPPETS[0]) => {
    setTitle(snippet.title);
    setLanguage(snippet.language);
    setCode(snippet.code);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    onAttachCode({
      title: title.trim() || 'Code Snippet',
      language,
      code,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-2xl bg-[#0c1322] border border-cyan-900/60 rounded-xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between bg-slate-900/80">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-cyan-400" />
            <span className="font-mono text-sm font-semibold text-slate-100">
              Code Input Terminal
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-200 rounded-md hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Preset Selector */}
        <div className="px-4 py-2 bg-slate-950/70 border-b border-slate-800/80 flex items-center gap-2 overflow-x-auto no-scrollbar text-xs">
          <span className="text-slate-400 font-mono text-[11px] shrink-0">Presets:</span>
          {PRESET_SNIPPETS.map((snippet) => (
            <button
              key={snippet.title}
              type="button"
              onClick={() => handleApplyPreset(snippet)}
              className="px-2 py-1 rounded bg-slate-900 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-cyan-300 whitespace-nowrap transition-colors"
            >
              {snippet.title}
            </button>
          ))}
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-mono text-slate-400 mb-1">Snippet Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Dragon 9 Scheduler Algorithm"
                className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1">Language</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
              >
                <option value="typescript">TypeScript</option>
                <option value="javascript">JavaScript</option>
                <option value="python">Python</option>
                <option value="json">JSON</option>
                <option value="bash">Bash / Shell</option>
                <option value="html">HTML / CSS</option>
                <option value="glsl">GLSL Shader</option>
              </select>
            </div>
          </div>

          <div className="flex-1 flex flex-col min-h-[220px]">
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-mono text-slate-400 flex items-center gap-1.5">
                <FileCode className="w-3.5 h-3.5 text-cyan-400" />
                Source Code Editor
              </label>
              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-1 text-[11px] font-mono text-slate-400 hover:text-cyan-300 transition-colors"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Paste code or script here..."
              rows={9}
              className="w-full flex-1 p-3 bg-slate-950 border border-slate-800 rounded-lg font-mono text-xs text-cyan-200/90 leading-relaxed focus:outline-none focus:border-cyan-500 resize-none selection:bg-cyan-900/50"
              spellCheck={false}
            />
          </div>

          {/* Action Bar */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-semibold text-xs transition-colors"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Attach Code to Prompt</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
