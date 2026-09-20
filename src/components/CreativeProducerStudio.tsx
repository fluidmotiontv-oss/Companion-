import React, { useState } from 'react';
import { 
  BookOpen, 
  ShoppingBag, 
  Film, 
  Share2, 
  Sparkles, 
  Copy, 
  Check, 
  Volume2, 
  Send, 
  BookmarkPlus,
  Compass,
  ArrowRight
} from 'lucide-react';
import { CompanionVoiceEngine } from '../utils/speech';

interface CreativeProducerStudioProps {
  onSendToChat: (prompt: string, productionType: 'ebook' | 'storefront' | 'script' | 'social') => void;
  onSaveToVault: (title: string, category: 'projects' | 'economics' | 'workflows', content: string) => void;
  isGenerating: boolean;
}

export const CreativeProducerStudio: React.FC<CreativeProducerStudioProps> = ({
  onSendToChat,
  onSaveToVault,
  isGenerating,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'ebook' | 'storefront' | 'script' | 'social'>('ebook');
  const [topicDraft, setTopicDraft] = useState('');
  const [targetAudience, setTargetAudience] = useState('Digital Creators & Systems Thinkers');
  const [customNotes, setCustomNotes] = useState('');

  const handleGenerate = (type: 'ebook' | 'storefront' | 'script' | 'social') => {
    let prompt = '';
    const draftText = topicDraft.trim() || 'The Fluid Motion of the Future: The Dragon 9 54-Minute Hour and Non-Linear Temporal Frameworks';

    if (type === 'ebook') {
      prompt = `Package an E-Book for platforms like Payhip and Gumroad based on this core concept: "${draftText}". 
Target Audience: ${targetAudience}. 
Additional notes: ${customNotes || 'Focus on user agency, unique value proposition, and seamless digital delivery'}.
Please provide:
1. Three high-converting Book Titles and Subtitles
2. Complete 7-9 Chapter Outline Breakdown with descriptive summaries
3. Compelling Sales Pitch Summary
4. Strategic Pricing Architecture ($17 - $47 tiering + optional video masterclass bump).`;
    } else if (type === 'storefront') {
      prompt = `Generate high-converting storefront landing page copy for Gumroad and Payhip based on: "${draftText}".
Target Audience: ${targetAudience}.
Provide:
1. Above-the-fold Headline & Sub-headline
2. 5 high-converting bullet points emphasizing transformation and agency
3. Objection-handling section
4. High-urgency Call-To-Action (CTA) button text and checkout microcopy.`;
    } else if (type === 'script') {
      prompt = `Create a structured audio/video voiceover script based on: "${draftText}".
Must include:
- Production Directives in brackets: [Audio Cue: ...] (e.g. ambient sub-bass synth, rhythmic ticking) and [Visual Cue: ...] (e.g. motion graphic showing 54-minute clock).
- Pacing notes and atmospheric tone cues.
- Clear spoken voiceover narration ready for screen recording or voice synthesis.`;
    } else if (type === 'social') {
      prompt = `Craft a high-engagement social & promotional teaser package based on: "${draftText}".
Provide:
1. Three provocative teaser hooks for Twitter/X
2. Two high-retention short-form video captions (for YouTube Shorts / TikTok / Reels)
3. One long-form community broadcast post with discussion prompts.`;
    }

    onSendToChat(prompt, type);
  };

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-6 animate-fade-in">
      {/* Studio Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-indigo-950/40 via-slate-900 to-slate-950 border border-indigo-900/40 shadow-xl">
        <div>
          <div className="flex items-center gap-2 text-indigo-400 font-mono text-xs uppercase tracking-wider mb-1">
            <Sparkles className="w-4 h-4" />
            <span>Digital Media Architecture Engine</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-100">
            Creative Producer Studio
          </h2>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Translate raw drafts, temporal systems, and fluid frameworks into high-converting e-books, storefront copy, and production-ready voiceover scripts.
          </p>
        </div>

        {/* Sub-Tabs */}
        <div className="flex flex-wrap gap-1.5 p-1 bg-slate-950/90 rounded-xl border border-slate-800 self-start">
          <button
            onClick={() => setActiveSubTab('ebook')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeSubTab === 'ebook'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>E-Book</span>
          </button>

          <button
            onClick={() => setActiveSubTab('storefront')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeSubTab === 'storefront'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Storefront</span>
          </button>

          <button
            onClick={() => setActiveSubTab('script')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeSubTab === 'script'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Film className="w-3.5 h-3.5" />
            <span>Media Script</span>
          </button>

          <button
            onClick={() => setActiveSubTab('social')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeSubTab === 'social'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Social Hooks</span>
          </button>
        </div>
      </div>

      {/* Input Builder */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4">
        <div>
          <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-1.5">
            Topic, Draft Essay, or Core Concept
          </label>
          <textarea
            value={topicDraft}
            onChange={(e) => setTopicDraft(e.target.value)}
            placeholder="e.g. The Dragon 9 Synchronized 54-Minute Hour: How stepping outside the artificial 60-minute Gregorian clock unlocks peak creative momentum and fluid synthesis..."
            rows={4}
            className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-1.5">
              Target Audience & Tone
            </label>
            <input
              type="text"
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
              placeholder="e.g. Independent creators, media architects, temporal hackers"
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-1.5">
              Platform & Custom Requirements
            </label>
            <input
              type="text"
              value={customNotes}
              onChange={(e) => setCustomNotes(e.target.value)}
              placeholder="e.g. Payhip digital delivery, Gumroad tiering, sub-bass atmospheric cues"
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Preset Concept Chips */}
        <div className="pt-2 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-400 font-mono text-[11px]">Quick Themes:</span>
          {[
            'Dragon 9 54-Minute Hour Manifesto',
            'Fluid Media Architecture & Streaming',
            'Payhip Digital Product Monetization',
            'Non-Linear Creative Production Sprints',
          ].map((theme) => (
            <button
              key={theme}
              type="button"
              onClick={() => setTopicDraft(theme)}
              className="px-2.5 py-1 rounded-full bg-slate-950 border border-slate-800 hover:border-indigo-500/50 text-slate-300 hover:text-indigo-300 transition-colors"
            >
              {theme}
            </button>
          ))}
        </div>

        {/* Trigger Button */}
        <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
          <span className="text-xs text-slate-400 font-mono">
            {activeSubTab === 'ebook' && 'Formats: Titles, Subtitles, 9 Chapters, Payhip/Gumroad Pricing'}
            {activeSubTab === 'storefront' && 'Formats: Headline, 5 Transformation Bullets, Call-To-Action'}
            {activeSubTab === 'script' && 'Formats: [Audio Cue: ...], [Visual Cue: ...], Pacing Notes'}
            {activeSubTab === 'social' && 'Formats: Hooks, Captions, Long-Form Broadcast Post'}
          </span>

          <button
            onClick={() => handleGenerate(activeSubTab)}
            disabled={isGenerating}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm transition-all disabled:opacity-50 shadow-md shadow-indigo-600/30"
          >
            {isGenerating ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Architecting Deliverable...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Generate {activeSubTab.toUpperCase()} Package</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
