import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Mic, 
  MicOff, 
  Code, 
  Volume2, 
  Square, 
  Copy, 
  Check, 
  Sparkles, 
  Clock, 
  BookmarkPlus, 
  Trash2, 
  Play, 
  Pause, 
  FileCode,
  Languages,
  ShieldCheck,
  ChevronDown
} from 'lucide-react';
import { Message, CodePayload, AudioPayload, Dragon9TimeState, CompanionSettings } from '../types/companion';
import { CompanionVoiceEngine, VoiceRecognitionEngine } from '../utils/speech';

interface CompanionChatProps {
  messages: Message[];
  onSendMessage: (
    content: string,
    modality: 'text' | 'audio' | 'code' | 'multimodal',
    codePayload?: CodePayload,
    audioPayload?: AudioPayload
  ) => void;
  isGenerating: boolean;
  d9Time: Dragon9TimeState;
  settings: CompanionSettings;
  onOpenCodeModal: () => void;
  attachedCode: CodePayload | null;
  onClearAttachedCode: () => void;
  onSaveToVault: (title: string, category: 'projects' | 'economics' | 'workflows' | 'directives', content: string) => void;
  onQuickDirective: (directive: string) => void;
}

export const CompanionChat: React.FC<CompanionChatProps> = ({
  messages,
  onSendMessage,
  isGenerating,
  d9Time,
  settings,
  onOpenCodeModal,
  attachedCode,
  onClearAttachedCode,
  onSaveToVault,
  onQuickDirective,
}) => {
  const [inputText, setInputText] = useState('');
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [activeAudioMessageId, setActiveAudioMessageId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savedVaultId, setSavedVaultId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const voiceRecRef = useRef<VoiceRecognitionEngine | null>(null);

  useEffect(() => {
    voiceRecRef.current = new VoiceRecognitionEngine();
    return () => {
      voiceRecRef.current?.stop();
      CompanionVoiceEngine.stop();
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isGenerating]);

  // Voice Recording Toggle
  const toggleVoiceRecording = () => {
    if (isRecordingVoice) {
      voiceRecRef.current?.stop();
      setIsRecordingVoice(false);
      if (liveTranscript.trim()) {
        setInputText((prev) => (prev ? `${prev} ${liveTranscript}` : liveTranscript));
      }
      setLiveTranscript('');
    } else {
      if (!voiceRecRef.current?.isAvailable()) {
        alert('Voice recognition is not supported in this browser. Please use text input or standard microphone permissions.');
        return;
      }
      setLiveTranscript('');
      setIsRecordingVoice(true);
      voiceRecRef.current.start(
        (transcript, isFinal) => {
          setLiveTranscript(transcript);
          if (isFinal) {
            setInputText((prev) => (prev ? `${prev} ${transcript}` : transcript));
            setLiveTranscript('');
            voiceRecRef.current?.stop();
            setIsRecordingVoice(false);
          }
        },
        (err) => {
          console.warn('Speech recognition notice:', err);
          setIsRecordingVoice(false);
        }
      );
    }
  };

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() && !attachedCode && !liveTranscript) return;

    const content = inputText.trim() || liveTranscript.trim() || 'Review attached code snippet';
    const modality = attachedCode ? 'code' : isRecordingVoice ? 'audio' : 'text';

    onSendMessage(
      content,
      modality,
      attachedCode || undefined,
      liveTranscript ? { transcript: liveTranscript, isVoiceInput: true } : undefined
    );

    setInputText('');
    setLiveTranscript('');
    if (isRecordingVoice) {
      voiceRecRef.current?.stop();
      setIsRecordingVoice(false);
    }
    onClearAttachedCode();
  };

  const handlePlayMessageAudio = (messageId: string, text: string) => {
    if (activeAudioMessageId === messageId) {
      CompanionVoiceEngine.stop();
      setActiveAudioMessageId(null);
      return;
    }

    setActiveAudioMessageId(messageId);
    CompanionVoiceEngine.speak(text, {
      rate: settings.speechRate,
      pitch: settings.speechPitch,
      voiceName: settings.voiceName,
      onEnd: () => setActiveAudioMessageId(null),
    });
  };

  const handleCopyMessage = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSaveMessageToVault = (msg: Message) => {
    const title = msg.content.slice(0, 45).replace(/[#*`]/g, '') + '...';
    let cat: 'projects' | 'economics' | 'workflows' | 'directives' = 'projects';
    if (msg.productionType === 'ebook' || msg.productionType === 'storefront') cat = 'economics';
    if (msg.productionType === 'script' || msg.productionType === 'comedy') cat = 'workflows';
    onSaveToVault(title, cat, msg.content);
    setSavedVaultId(msg.id);
    setTimeout(() => setSavedVaultId(null), 2000);
  };

  // Render text with highlighting for atmospheric cues [Audio Cue: ...] and [Visual Cue: ...]
  const renderMessageContent = (content: string) => {
    // Split lines
    const lines = content.split('\n');

    return (
      <div className="space-y-2 text-sm leading-relaxed text-slate-100 font-sans">
        {lines.map((line, idx) => {
          // Check for Audio Cue
          if (line.includes('[Audio Cue:') || line.includes('[Visual Cue:')) {
            const parts = line.split(/(\[Audio Cue:[^\]]+\]|\[Visual Cue:[^\]]+\]|\[pause:[^\]]+\])/g);
            return (
              <p key={idx} className="my-1.5 flex flex-wrap items-center gap-1.5">
                {parts.map((part, pIdx) => {
                  if (part.startsWith('[Audio Cue:')) {
                    return (
                      <span key={pIdx} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-950/80 border border-amber-800 text-amber-300 font-mono text-xs">
                        <Volume2 className="w-3 h-3" />
                        {part}
                      </span>
                    );
                  }
                  if (part.startsWith('[Visual Cue:')) {
                    return (
                      <span key={pIdx} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-950/80 border border-indigo-800 text-indigo-300 font-mono text-xs">
                        <Sparkles className="w-3 h-3" />
                        {part}
                      </span>
                    );
                  }
                  if (part.startsWith('[pause:')) {
                    return (
                      <span key={pIdx} className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-pink-950/80 border border-pink-800 text-pink-300 font-mono text-[11px]">
                        <Clock className="w-3 h-3" />
                        {part}
                      </span>
                    );
                  }
                  return <span key={pIdx}>{part}</span>;
                })}
              </p>
            );
          }

          // Headers
          if (line.startsWith('### ')) {
            return <h4 key={idx} className="text-base font-semibold text-cyan-300 pt-2">{line.replace('### ', '')}</h4>;
          }
          if (line.startsWith('## ')) {
            return <h3 key={idx} className="text-lg font-bold text-slate-100 pt-3 border-b border-slate-800 pb-1">{line.replace('## ', '')}</h3>;
          }
          if (line.startsWith('# ')) {
            return <h2 key={idx} className="text-xl font-bold text-white pt-3">{line.replace('# ', '')}</h2>;
          }

          // Bullets
          if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
            return (
              <div key={idx} className="flex items-start gap-2 pl-2">
                <span className="text-cyan-400 mt-1">•</span>
                <span>{line.replace(/^[-*]\s*/, '')}</span>
              </div>
            );
          }

          if (!line.trim()) {
            return <div key={idx} className="h-1" />;
          }

          return <p key={idx}>{line}</p>;
        })}
      </div>
    );
  };

  return (
    <div className="flex-1 flex flex-col h-[calc(100vh-105px)] max-w-5xl mx-auto w-full">
      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-cyan-950/50 border border-cyan-800/60 flex items-center justify-center text-cyan-400 shadow-xl shadow-cyan-950/30">
              <Sparkles className="w-7 h-7" />
            </div>
            <div className="max-w-md space-y-1.5">
              <h3 className="text-lg font-bold text-slate-100">
                FluidmotionTV Companion Active
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Dedicated mobile node for Tim under the fluid motion of the future framework. Memory vault initialized with Dragon 9 temporal mechanics and zero-leakage persistence.
              </p>
            </div>

            {/* Quick Directive Pills */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-lg pt-2 text-xs">
              <button
                onClick={() => onQuickDirective('Dragon 9 temporal check: Provide current sector focus, alignment delta, and synchronization directive.')}
                className="p-3 text-left rounded-xl bg-slate-900/80 border border-slate-800 hover:border-cyan-500/50 hover:bg-slate-900 text-slate-300 transition-all flex items-center justify-between group"
              >
                <span>Sync with Dragon 9 Temporal Sector</span>
                <Clock className="w-3.5 h-3.5 text-cyan-400 group-hover:translate-x-0.5 transition-transform" />
              </button>

              <button
                onClick={() => onQuickDirective('Package an E-Book for Payhip & Gumroad covering the 54-minute hour and fluid media architectures.')}
                className="p-3 text-left rounded-xl bg-slate-900/80 border border-slate-800 hover:border-indigo-500/50 hover:bg-slate-900 text-slate-300 transition-all flex items-center justify-between group"
              >
                <span>Package Payhip / Gumroad E-Book</span>
                <Sparkles className="w-3.5 h-3.5 text-indigo-400 group-hover:translate-x-0.5 transition-transform" />
              </button>

              <button
                onClick={() => onQuickDirective('Draft a 90-second video voiceover script for FluidmotionTV with embedded [Audio Cue: ...] and [Visual Cue: ...] brackets.')}
                className="p-3 text-left rounded-xl bg-slate-900/80 border border-slate-800 hover:border-cyan-500/50 hover:bg-slate-900 text-slate-300 transition-all flex items-center justify-between group"
              >
                <span>Draft Media Script with Atmospheric Cues</span>
                <Volume2 className="w-3.5 h-3.5 text-cyan-400 group-hover:translate-x-0.5 transition-transform" />
              </button>

              <button
                onClick={() => onQuickDirective('Localize stand-up comedy bit into German (DE) and Japanese (JA) preserving syllable budget and timing pauses.')}
                className="p-3 text-left rounded-xl bg-slate-900/80 border border-slate-800 hover:border-pink-500/50 hover:bg-slate-900 text-slate-300 transition-all flex items-center justify-between group"
              >
                <span>Localize Stand-Up Comedy Bit</span>
                <Languages className="w-3.5 h-3.5 text-pink-400 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            const isUser = msg.role === 'user';
            const isPlayingThis = activeAudioMessageId === msg.id;

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-1.5 animate-fade-in`}
              >
                {/* Meta Header */}
                <div className="flex items-center gap-2 px-1 text-[11px] font-mono text-slate-500">
                  <span className={isUser ? 'text-slate-400 font-semibold' : 'text-cyan-400 font-semibold'}>
                    {isUser ? 'Tim // User' : 'Companion // Fluidmotion'}
                  </span>
                  {msg.dragon9Time && <span>· {msg.dragon9Time}</span>}
                  {msg.modality !== 'text' && (
                    <span className="px-1 py-0.2 rounded bg-slate-900 border border-slate-800 text-[10px] text-slate-400 uppercase">
                      {msg.modality}
                    </span>
                  )}
                </div>

                {/* Message Bubble */}
                <div
                  className={`max-w-[90%] sm:max-w-[85%] rounded-2xl p-4 sm:p-5 transition-all shadow-lg ${
                    isUser
                      ? 'bg-slate-900 border border-slate-800 text-slate-100 rounded-tr-none'
                      : 'bg-[#0d1424] border border-cyan-950/80 text-slate-100 rounded-tl-none shadow-cyan-950/20'
                  }`}
                >
                  {/* Attached Code Snippet view in user message */}
                  {msg.codeSnippet && (
                    <div className="mb-3 p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs">
                      <div className="flex items-center justify-between text-slate-400 pb-1.5 mb-1.5 border-b border-slate-800 text-[11px]">
                        <span className="flex items-center gap-1.5 text-cyan-300">
                          <FileCode className="w-3.5 h-3.5" />
                          {msg.codeSnippet.title || 'Code Snippet'}
                        </span>
                        <span className="uppercase text-slate-500">{msg.codeSnippet.language}</span>
                      </div>
                      <pre className="overflow-x-auto text-cyan-200/90 leading-relaxed max-h-48">
                        <code>{msg.codeSnippet.code}</code>
                      </pre>
                    </div>
                  )}

                  {/* Body Content */}
                  {renderMessageContent(msg.content)}

                  {/* Comedy Localization Segment Card (if present) */}
                  {msg.comedySegment && (
                    <div className="mt-3 p-3.5 rounded-xl bg-slate-950 border border-pink-900/60 space-y-2">
                      <div className="flex items-center justify-between text-xs font-mono text-pink-300">
                        <span>Local Comedy Segment #{msg.comedySegment.segment_id} ({msg.comedySegment.target_language})</span>
                        <span className="text-[10px] text-slate-400">Equivalence of Humor</span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-slate-900 text-xs text-slate-200 font-sans">
                        {msg.comedySegment.localized_text}
                      </div>
                      <div className="text-[11px] font-mono text-slate-400 bg-slate-900/50 p-2 rounded">
                        {msg.comedySegment.timing_markers}
                      </div>
                    </div>
                  )}

                  {/* Assistant Toolbar (Voice, Copy, Save to Vault) */}
                  {!isUser && (
                    <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono text-slate-400">
                      <div className="flex items-center gap-2">
                        {settings.voiceEnabled && (
                          <button
                            onClick={() => handlePlayMessageAudio(msg.id, msg.content)}
                            className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition-colors ${
                              isPlayingThis
                                ? 'bg-rose-950 border border-rose-700 text-rose-300 animate-pulse'
                                : 'bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-cyan-300 border border-slate-800'
                            }`}
                          >
                            {isPlayingThis ? <Square className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                            <span>{isPlayingThis ? 'Stop Voice' : 'Voice Playback'}</span>
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleSaveMessageToVault(msg)}
                          title="Save this output to Persistent Memory Vault"
                          className="flex items-center gap-1 px-2 py-1 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-amber-300 transition-colors"
                        >
                          {savedVaultId === msg.id ? (
                            <Check className="w-3 h-3 text-emerald-400" />
                          ) : (
                            <BookmarkPlus className="w-3 h-3" />
                          )}
                          <span>{savedVaultId === msg.id ? 'Saved' : 'Vault'}</span>
                        </button>

                        <button
                          onClick={() => handleCopyMessage(msg.id, msg.content)}
                          title="Copy message"
                          className="flex items-center gap-1 px-2 py-1 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
                        >
                          {copiedId === msg.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}

        {/* Loading Indicator */}
        {isGenerating && (
          <div className="flex items-start space-y-1 animate-fade-in">
            <div className="p-4 rounded-2xl rounded-tl-none bg-[#0d1424] border border-cyan-900/60 text-slate-300 flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                <span className="w-2 h-2 rounded-full bg-cyan-500 animate-bounce" />
                <span className="w-2 h-2 rounded-full bg-cyan-600 animate-pulse" />
              </div>
              <span className="text-xs font-mono text-cyan-300">
                Companion Synthesizing // Zero-Leakage Channel...
              </span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Dock Area */}
      <div className="p-3 sm:p-4 bg-[#0a0f1d]/90 backdrop-blur-md border-t border-slate-800/80">
        {/* Attached Code Snippet Banner */}
        {attachedCode && (
          <div className="mb-2 p-2.5 rounded-xl bg-slate-900 border border-cyan-900/60 flex items-center justify-between text-xs font-mono text-cyan-300">
            <div className="flex items-center gap-2">
              <FileCode className="w-4 h-4 text-cyan-400" />
              <span>Attached: <strong>{attachedCode.title || 'Code Snippet'}</strong> ({attachedCode.language})</span>
            </div>
            <button
              onClick={onClearAttachedCode}
              className="text-slate-400 hover:text-rose-400 transition-colors"
            >
              Remove
            </button>
          </div>
        )}

        {/* Live Audio Transcript Preview */}
        {isRecordingVoice && (
          <div className="mb-2 p-3 rounded-xl bg-rose-950/40 border border-rose-900/60 flex items-center justify-between text-xs text-rose-200 animate-pulse font-mono">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
              <span>Voice Transcribing: &ldquo;{liveTranscript || 'Listening...'}&rdquo;</span>
            </div>
            <button
              onClick={toggleVoiceRecording}
              className="px-2 py-0.5 rounded bg-rose-900 text-white text-[11px]"
            >
              Done
            </button>
          </div>
        )}

        {/* Input Form */}
        <form onSubmit={handleSend} className="flex items-end gap-2">
          {/* Code Attach Trigger */}
          <button
            type="button"
            id="chat-code-trigger-btn"
            onClick={onOpenCodeModal}
            title="Attach Code Snippet"
            className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500/50 text-slate-400 hover:text-cyan-300 transition-colors shrink-0"
          >
            <Code className="w-4 h-4" />
          </button>

          {/* Voice Mic Trigger */}
          <button
            type="button"
            id="chat-mic-trigger-btn"
            onClick={toggleVoiceRecording}
            title={isRecordingVoice ? 'Stop recording' : 'Voice input'}
            className={`p-2.5 rounded-xl transition-all shrink-0 ${
              isRecordingVoice
                ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/30 animate-pulse'
                : 'bg-slate-900 border border-slate-800 hover:border-cyan-500/50 text-slate-400 hover:text-cyan-300'
            }`}
          >
            {isRecordingVoice ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>

          {/* Text Area */}
          <div className="flex-1 relative">
            <textarea
              id="companion-main-textarea"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Direct communication channel to Tim's companion..."
              rows={1}
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-cyan-500 resize-none max-h-32 leading-relaxed"
            />
          </div>

          {/* Send Button */}
          <button
            type="submit"
            id="chat-send-btn"
            disabled={(!inputText.trim() && !attachedCode && !liveTranscript) || isGenerating}
            className="p-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold transition-all disabled:opacity-40 disabled:hover:bg-cyan-600 shrink-0 shadow-md shadow-cyan-600/30"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
