import React, { useState } from 'react';
import { 
  Languages, 
  Play, 
  Square, 
  Copy, 
  Check, 
  Volume2, 
  Sparkles, 
  Clock, 
  Globe, 
  FileText,
  AlertCircle
} from 'lucide-react';
import { ComedyLocalizationSegment } from '../types/companion';
import { CompanionVoiceEngine } from '../utils/speech';

interface ComedyLocalizationStudioProps {
  onLocalizeRequest: (
    sourceScript: string,
    targetLang: 'DE' | 'ES' | 'FR' | 'JA',
    segmentId: string
  ) => void;
  isGenerating: boolean;
  latestSegment?: ComedyLocalizationSegment | null;
}

const PRESET_BITS = [
  {
    title: 'Self-Checkout Rebellion',
    source: "I went to Walmart at 2 AM. The automated self-checkout shouted: 'Unexpected item in bagging area!' It was a singular grape. [pause: 0.6s] Now the machine treats me like an international jewel thief.",
  },
  {
    title: 'The 54-Minute Dragon 9 Clock',
    source: "My boss scheduled a 60-minute meeting during my 54-minute Dragon 9 block. [pause: 0.5s] So for the last six minutes, I just maintained unbroken eye contact until he logged off.",
  },
  {
    title: 'Smart Fridge Interrogation',
    source: "My smart refrigerator sent a push notification to my phone: 'Low on leafy greens.' [pause: 0.7s] I didn't ask to be parented by an appliance that consumes twelve kilowatt-hours a day.",
  },
];

export const ComedyLocalizationStudio: React.FC<ComedyLocalizationStudioProps> = ({
  onLocalizeRequest,
  isGenerating,
  latestSegment,
}) => {
  const [targetLang, setTargetLang] = useState<'DE' | 'ES' | 'FR' | 'JA'>('DE');
  const [sourceText, setSourceText] = useState(PRESET_BITS[0].source);
  const [segmentId, setSegmentId] = useState('001');
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [copiedJSON, setCopiedJSON] = useState(false);

  const handlePlayVoice = (textWithTiming: string) => {
    if (isPlayingAudio) {
      CompanionVoiceEngine.stop();
      setIsPlayingAudio(false);
      return;
    }

    setIsPlayingAudio(true);
    CompanionVoiceEngine.speak(textWithTiming, {
      rate: 1.0,
      pitch: 1.0,
      onEnd: () => setIsPlayingAudio(false),
    });
  };

  const handleCopyJSON = (segment: ComedyLocalizationSegment) => {
    navigator.clipboard.writeText(JSON.stringify(segment, null, 2));
    setCopiedJSON(true);
    setTimeout(() => setCopiedJSON(false), 2000);
  };

  // Rough syllable counter heuristic
  const estimateSyllables = (text: string): number => {
    const cleaned = text.toLowerCase().replace(/[^a-zäöüßáéíóú]/gi, ' ');
    const words = cleaned.split(/\s+/).filter(Boolean);
    let count = 0;
    for (const w of words) {
      const matches = w.match(/[aeiouyäöüáéíóú]{1,2}/gi);
      count += matches ? Math.max(1, matches.length) : 1;
    }
    return count;
  };

  const sourceSyllables = estimateSyllables(sourceText);
  const localizedSyllables = latestSegment ? estimateSyllables(latestSegment.localized_text) : 0;
  const syllableRatio = sourceSyllables > 0 && localizedSyllables > 0 
    ? Math.round(((localizedSyllables - sourceSyllables) / sourceSyllables) * 100) 
    : 0;

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-6 animate-fade-in">
      {/* Header Banner */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-pink-950/40 via-slate-900 to-slate-950 border border-pink-900/40 shadow-xl">
        <div className="flex items-center gap-2 text-pink-400 font-mono text-xs uppercase tracking-wider mb-1">
          <Languages className="w-4 h-4" />
          <span>Equivalence of Humor // Timing & Cultural Engine</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-100">
          Stand-Up Comedy Localization Engine
        </h2>
        <p className="text-sm text-slate-400 mt-1 max-w-3xl">
          Automated comedy adaptation for Dragon 9 Synchronized Time. Enforces the Last-Word Punchline Rule, Syllable Budget (±15%), embedded [pause: X.Xs] timing markers, and cultural swap equivalents.
        </p>

        {/* Target Language Selection Pills */}
        <div className="flex flex-wrap items-center gap-2 mt-4 pt-3 border-t border-slate-800">
          <span className="text-xs font-mono text-slate-400">Target Language:</span>
          {(['DE', 'ES', 'FR', 'JA'] as const).map((lang) => (
            <button
              key={lang}
              onClick={() => setTargetLang(lang)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
                targetLang === lang
                  ? 'bg-pink-600 text-white shadow-sm shadow-pink-600/30'
                  : 'bg-slate-900 border border-slate-800 text-slate-300 hover:border-pink-500/40'
              }`}
            >
              {lang === 'DE' && 'DE (German: Umgangssprache & SOV)'}
              {lang === 'ES' && 'ES (Spanish: High Pace & Final Accent)'}
              {lang === 'FR' && 'FR (French: Verlan & Fillers genre/du coup)'}
              {lang === 'JA' && 'JA (Japanese: Punchy Spoken Rhythm)'}
            </button>
          ))}
        </div>
      </div>

      {/* Script Input & Presets */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <label className="text-xs font-mono uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <FileText className="w-3.5 h-3.5 text-pink-400" />
            Source Stand-Up Chunk (Setup & Punchline)
          </label>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono text-slate-400">Segment ID:</span>
            <input
              type="text"
              value={segmentId}
              onChange={(e) => setSegmentId(e.target.value)}
              className="w-16 px-2 py-0.5 bg-slate-950 border border-slate-800 rounded font-mono text-xs text-center text-cyan-300"
            />
          </div>
        </div>

        <textarea
          value={sourceText}
          onChange={(e) => setSourceText(e.target.value)}
          placeholder="Paste comedy bit with optional [pause: 0.5s] markers..."
          rows={3}
          className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-pink-500 transition-colors font-sans"
        />

        {/* Preset Bits */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-400 font-mono text-[11px]">Load Sample Bit:</span>
          {PRESET_BITS.map((bit) => (
            <button
              key={bit.title}
              type="button"
              onClick={() => setSourceText(bit.source)}
              className="px-2.5 py-1 rounded-full bg-slate-950 border border-slate-800 hover:border-pink-500/40 text-slate-300 hover:text-pink-300 transition-colors"
            >
              {bit.title}
            </button>
          ))}
        </div>

        {/* Action Button */}
        <div className="pt-2 flex items-center justify-between border-t border-slate-800/80">
          <div className="text-xs font-mono text-slate-400 flex items-center gap-2">
            <span>Est. Syllables: <strong className="text-slate-200">{sourceSyllables}</strong></span>
          </div>

          <button
            onClick={() => onLocalizeRequest(sourceText, targetLang, segmentId)}
            disabled={isGenerating || !sourceText.trim()}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-medium text-sm transition-all disabled:opacity-50 shadow-md shadow-pink-600/30"
          >
            {isGenerating ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Adapting Rhythm & Cultural Equivalents...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Localize to {targetLang}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Output Segment Card */}
      {latestSegment && (
        <div className="bg-slate-900/90 border border-pink-500/40 rounded-2xl p-5 space-y-4 shadow-2xl animate-fade-in">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-pink-500/20 border border-pink-500/40 text-pink-300 font-mono text-xs font-semibold">
                Segment #{latestSegment.segment_id}
              </span>
              <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono text-xs">
                {latestSegment.target_language}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handlePlayVoice(latestSegment.timing_markers || latestSegment.localized_text)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  isPlayingAudio
                    ? 'bg-rose-600 text-white animate-pulse'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-semibold'
                }`}
              >
                {isPlayingAudio ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlayingAudio ? 'Stop Speech' : 'Play with Timing Pauses'}</span>
              </button>

              <button
                onClick={() => handleCopyJSON(latestSegment)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono transition-colors"
              >
                {copiedJSON ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedJSON ? 'Copied' : 'JSON'}</span>
              </button>
            </div>
          </div>

          {/* Side by Side Comparison */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800">
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 block mb-1">
                Source Script
              </span>
              <p className="text-sm text-slate-300 leading-relaxed font-sans">
                {latestSegment.source_text}
              </p>
              <div className="mt-2 text-[11px] font-mono text-slate-500">
                Syllables: ~{sourceSyllables}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-pink-900/50">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-mono uppercase tracking-wider text-pink-400 block">
                  Localized Adaptation ({latestSegment.target_language})
                </span>
                <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                  Math.abs(syllableRatio) <= 15 ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' : 'bg-amber-950 text-amber-300 border border-amber-800'
                }`}>
                  Budget: {syllableRatio > 0 ? `+${syllableRatio}%` : `${syllableRatio}%`}
                </span>
              </div>
              <p className="text-sm text-slate-100 font-medium leading-relaxed font-sans">
                {latestSegment.localized_text}
              </p>
              <div className="mt-2 text-[11px] font-mono text-slate-500">
                Syllables: ~{localizedSyllables} (Target: ±15%)
              </div>
            </div>
          </div>

          {/* Timing Markers View */}
          <div className="p-3.5 rounded-xl bg-slate-950/90 border border-slate-800/80">
            <div className="flex items-center gap-1.5 text-xs font-mono text-cyan-400 mb-1.5">
              <Clock className="w-3.5 h-3.5" />
              <span>Timing Markers for Audio Synthesis</span>
            </div>
            <div className="font-mono text-xs text-slate-300 bg-slate-900/60 p-2.5 rounded-lg overflow-x-auto">
              {latestSegment.timing_markers}
            </div>
          </div>

          {/* Cultural Adaptation Notes */}
          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80">
            <div className="flex items-center gap-1.5 text-xs font-mono text-amber-400 mb-1">
              <Globe className="w-3.5 h-3.5" />
              <span>Cultural Adaptation & Punchline Strategy</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed font-sans">
              {latestSegment.adaptation_notes}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
