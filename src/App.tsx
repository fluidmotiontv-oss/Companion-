import React, { useState, useEffect } from 'react';
import { HeaderNodeHUD } from './components/HeaderNodeHUD';
import { CompanionChat } from './components/CompanionChat';
import { CreativeProducerStudio } from './components/CreativeProducerStudio';
import { ComedyLocalizationStudio } from './components/ComedyLocalizationStudio';
import { MemoryVaultModal } from './components/MemoryVaultModal';
import { Dragon9TemporalLab } from './components/Dragon9TemporalLab';
import { SettingsModal } from './components/SettingsModal';
import { CodeInputModal } from './components/CodeInputModal';
import { 
  Message, 
  MemoryItem, 
  CompanionSettings, 
  CodePayload, 
  AudioPayload,
  Dragon9TimeState,
  ComedyLocalizationSegment
} from './types/companion';
import { 
  loadMemoriesFromStorage, 
  saveMemoriesToStorage, 
  loadMessagesFromStorage, 
  saveMessagesToStorage, 
  loadSettingsFromStorage, 
  saveSettingsToStorage 
} from './utils/memoryVault';
import { calculateDragon9Time, formatDragon9Short, playHarmonicChime } from './utils/dragon9';
import { CompanionVoiceEngine } from './utils/speech';

export default function App() {
  const [d9Time, setD9Time] = useState<Dragon9TimeState>(calculateDragon9Time());
  const [memories, setMemories] = useState<MemoryItem[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [settings, setSettings] = useState<CompanionSettings>(loadSettingsFromStorage());
  const [activeTab, setActiveTab] = useState<'chat' | 'studio' | 'comedy' | 'vault' | 'temporal'>('chat');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isCodeModalOpen, setIsCodeModalOpen] = useState(false);
  const [attachedCode, setAttachedCode] = useState<CodePayload | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [latestComedySegment, setLatestComedySegment] = useState<ComedyLocalizationSegment | null>(null);

  // Initialize data on mount
  useEffect(() => {
    const loadedMemories = loadMemoriesFromStorage();
    setMemories(loadedMemories);

    const loadedMessages = loadMessagesFromStorage();
    if (loadedMessages.length === 0) {
      // Seed initial welcoming message recognizing Tim & Dragon 9 framework
      const initialD9 = calculateDragon9Time();
      const welcomeMsg: Message = {
        id: 'initial-welcome',
        role: 'assistant',
        content: `Node initialized. Welcome back, Tim.

I am your private, dedicated mobile companion intelligence operating under **the fluid motion of the future** framework.

- **Current Temporal Node**: Synchronized to **${formatDragon9Short(initialD9)}** (Sector ${initialD9.sectorIndex}: *${initialD9.sectorName}*).
- **Persistent Vault**: ${loadedMemories.length} memory blocks loaded with zero leakage.
- **Ready Modalities**: Text, Audio, and Code terminals ready.

Whether we are structuring Dragon 9 temporal workflows, packaging Payhip/Gumroad digital assets, scripting FluidmotionTV media releases, or running the stand-up comedy localization engine, my continuity is absolute.`,
        timestamp: Date.now(),
        dragon9Time: formatDragon9Short(initialD9),
        modality: 'text',
      };
      setMessages([welcomeMsg]);
      saveMessagesToStorage([welcomeMsg]);
    } else {
      setMessages(loadedMessages);
    }

    CompanionVoiceEngine.setOnPlayStateChange((playing) => {
      setIsSpeaking(playing);
    });

    // Dragon 9 Clock Ticker
    const ticker = setInterval(() => {
      setD9Time(calculateDragon9Time());
    }, 1000);

    return () => clearInterval(ticker);
  }, []);

  // Update Settings
  const handleUpdateSettings = (newSettings: CompanionSettings) => {
    setSettings(newSettings);
    saveSettingsToStorage(newSettings);
  };

  // Update Memories
  const handleUpdateMemories = (newMemories: MemoryItem[]) => {
    setMemories(newMemories);
    saveMemoriesToStorage(newMemories);
  };

  // Clear Chat History
  const handleClearChat = () => {
    setMessages([]);
    saveMessagesToStorage([]);
  };

  // Save specific artifact to Vault
  const handleSaveToVault = (
    title: string,
    category: 'projects' | 'economics' | 'workflows' | 'directives',
    content: string
  ) => {
    const newMemory: MemoryItem = {
      id: `mem-${Date.now()}`,
      category,
      title,
      content,
      tags: ['saved-from-companion', category],
      pinned: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      source: 'user',
    };
    const updated = [newMemory, ...memories];
    handleUpdateMemories(updated);
  };

  // Core Send Message Handler
  const handleSendMessage = async (
    content: string,
    modality: 'text' | 'audio' | 'code' | 'multimodal',
    codePayload?: CodePayload,
    audioPayload?: AudioPayload,
    productionMode?: 'general' | 'ebook' | 'storefront' | 'script' | 'social' | 'comedy',
    targetLanguage?: string
  ) => {
    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content,
      timestamp: Date.now(),
      dragon9Time: formatDragon9Short(d9Time),
      modality,
      codeSnippet: codePayload,
      audioData: audioPayload,
      productionType: productionMode,
    };

    const newMessagesList = [...messages, userMessage];
    setMessages(newMessagesList);
    saveMessagesToStorage(newMessagesList);
    setIsGenerating(true);

    try {
      // Prepare memory context
      const memoriesContext = memories
        .map((m) => `[Category: ${m.category}] ${m.title}: ${m.content}`)
        .join('\n\n');

      const dragon9Context = `${formatDragon9Short(d9Time)} — Sector ${d9Time.sectorIndex}: ${d9Time.sectorName} (${d9Time.sectorDescription}). Cycle Progress: ${d9Time.cycleProgress.toFixed(1)}%.`;

      const response = await fetch('/api/companion/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: content,
          history: newMessagesList.slice(-6).map((m) => ({
            role: m.role === 'assistant' ? 'model' : 'user',
            text: m.content,
          })),
          memoriesContext,
          dragon9Context,
          codeContext: codePayload,
          productionMode: productionMode || 'general',
          targetLanguage,
          model: settings.model,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Server responded with ${response.status}`);
      }

      const data = await response.json();
      const assistantText = data.text || 'Directive acknowledged.';

      if (data.comedySegment) {
        setLatestComedySegment(data.comedySegment);
      }

      const assistantMessage: Message = {
        id: `assist-${Date.now()}`,
        role: 'assistant',
        content: assistantText,
        timestamp: Date.now(),
        dragon9Time: formatDragon9Short(d9Time),
        modality: 'text',
        comedySegment: data.comedySegment,
        productionType: productionMode,
      };

      const finalMessages = [...newMessagesList, assistantMessage];
      setMessages(finalMessages);
      saveMessagesToStorage(finalMessages);

      // Auto-read response if enabled
      if (settings.voiceEnabled && settings.autoSpeakResponses) {
        CompanionVoiceEngine.speak(assistantText, {
          rate: settings.speechRate,
          pitch: settings.speechPitch,
          voiceName: settings.voiceName,
        });
      }
    } catch (err: unknown) {
      console.error('Error generating companion response:', err);
      const errorMessageText = err instanceof Error ? err.message : String(err);
      
      const fallbackMsg: Message = {
        id: `error-${Date.now()}`,
        role: 'assistant',
        content: `**Node Connection Alert**: Could not complete request via Gemini server-side route.
*Detail*: ${errorMessageText}

Please ensure your \`GEMINI_API_KEY\` is configured in the **Settings > Secrets** panel of AI Studio. Your local persistent memory vault remains completely intact.`,
        timestamp: Date.now(),
        dragon9Time: formatDragon9Short(d9Time),
        modality: 'text',
      };

      const finalMessages = [...newMessagesList, fallbackMsg];
      setMessages(finalMessages);
      saveMessagesToStorage(finalMessages);
    } finally {
      setIsGenerating(false);
    }
  };

  // Studio Trigger
  const handleStudioSend = (
    prompt: string,
    productionType: 'ebook' | 'storefront' | 'script' | 'social'
  ) => {
    setActiveTab('chat');
    handleSendMessage(prompt, 'text', undefined, undefined, productionType);
  };

  // Comedy Engine Trigger
  const handleComedyLocalize = (
    sourceScript: string,
    targetLang: 'DE' | 'ES' | 'FR' | 'JA',
    segmentId: string
  ) => {
    const prompt = `Adapt this stand-up comedy script chunk into target language: ${targetLang}. Segment ID: ${segmentId}.
Preserve comedic timing, syllable budget (+/- 15%), embedded [pause: X.Xs] tags, cultural swapping of stores/brands/idioms, and the last-word punchline rule.
Source chunk:
"${sourceScript}"`;

    handleSendMessage(prompt, 'text', undefined, undefined, 'comedy', targetLang);
  };

  // Quick Directives
  const handleQuickDirective = (directive: string) => {
    handleSendMessage(directive, 'text');
  };

  // Sync Node to Sector
  const handleSyncSectorWithCompanion = (sectorName: string, d9H: number, d9M: number) => {
    setActiveTab('chat');
    handleSendMessage(
      `Synchronize active cognitive node to Dragon 9 Sector ${d9Time.sectorIndex} (${sectorName}) at D9-H${d9H}:M${d9M}. Outline our immediate production focus vector under the 54-minute hour framework.`,
      'text'
    );
  };

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 flex flex-col font-sans selection:bg-cyan-500/20 selection:text-cyan-300">
      {/* Top HUD Header with Real-Time Dragon 9 Ticker */}
      <HeaderNodeHUD
        d9Time={d9Time}
        memoryCount={memories.length}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenSettings={() => setIsSettingsOpen(true)}
        isSpeaking={isSpeaking}
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col">
        {activeTab === 'chat' && (
          <CompanionChat
            messages={messages}
            onSendMessage={handleSendMessage}
            isGenerating={isGenerating}
            d9Time={d9Time}
            settings={settings}
            onOpenCodeModal={() => setIsCodeModalOpen(true)}
            attachedCode={attachedCode}
            onClearAttachedCode={() => setAttachedCode(null)}
            onSaveToVault={handleSaveToVault}
            onQuickDirective={handleQuickDirective}
          />
        )}

        {activeTab === 'studio' && (
          <CreativeProducerStudio
            onSendToChat={handleStudioSend}
            onSaveToVault={handleSaveToVault}
            isGenerating={isGenerating}
          />
        )}

        {activeTab === 'comedy' && (
          <ComedyLocalizationStudio
            onLocalizeRequest={handleComedyLocalize}
            isGenerating={isGenerating}
            latestSegment={latestComedySegment}
          />
        )}

        {activeTab === 'temporal' && (
          <Dragon9TemporalLab
            d9Time={d9Time}
            onSyncWithCompanion={handleSyncSectorWithCompanion}
          />
        )}

        {activeTab === 'vault' && (
          <MemoryVaultModal
            memories={memories}
            onUpdateMemories={handleUpdateMemories}
          />
        )}
      </main>

      {/* Code Input Modal */}
      <CodeInputModal
        isOpen={isCodeModalOpen}
        onClose={() => setIsCodeModalOpen(false)}
        onAttachCode={(payload) => setAttachedCode(payload)}
        currentCode={attachedCode}
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onClearChatHistory={handleClearChat}
      />
    </div>
  );
}
