import { MemoryItem, Message, CompanionSettings } from '../types/companion';

const MEMORY_STORAGE_KEY = 'fluidmotiontv_vault_memories_v2';
const MESSAGE_STORAGE_KEY = 'fluidmotiontv_vault_messages_v2';
const SETTINGS_STORAGE_KEY = 'fluidmotiontv_vault_settings_v2';

export const INITIAL_SEED_MEMORIES: MemoryItem[] = [
  {
    id: 'seed-directive-01',
    category: 'directives',
    title: 'Core Identity & Zero-Leakage Architecture',
    content: 'Dedicated private mobile companion intelligence for Tim under "the fluid motion of the future" framework. Operates as a secure direct channel ensuring zero leakage, persistent multi-session memory, and uninterrupted continuity across mobile nodes and terminals.',
    tags: ['identity', 'zero-leakage', 'tim', 'persistence'],
    pinned: true,
    createdAt: Date.now() - 1000000,
    updatedAt: Date.now() - 1000000,
    source: 'system_seed',
  },
  {
    id: 'seed-temporal-01',
    category: 'temporal',
    title: 'Dragon 9 Clock Framework (54-Minute Hour)',
    content: 'Temporal engine structured around the 54-minute hour, broken down into nine 6-minute sectors: Dawn Spark, Surge, Flow State, Crest, Pivot Core, Synthesis, Harmonize, Crystallize, and Release & Recenter. Synchronizes creative flow, production sprints, and cognitive focus without artificial 60-minute rigidity.',
    tags: ['dragon9', 'temporal', '54-minute-hour', 'rhythm', 'sectors'],
    pinned: true,
    createdAt: Date.now() - 900000,
    updatedAt: Date.now() - 900000,
    source: 'system_seed',
  },
  {
    id: 'seed-projects-01',
    category: 'projects',
    title: 'FluidmotionTV Framework & Media Architecture',
    content: 'Digital content architecture, fluid multi-channel distribution, high-impact video/audio scripting with embedded atmospheric cues ([Audio Cue: ...], [Visual Cue: ...]), and cross-platform streaming frameworks.',
    tags: ['fluidmotiontv', 'media-scripts', 'production', 'broadcast'],
    pinned: true,
    createdAt: Date.now() - 800000,
    updatedAt: Date.now() - 800000,
    source: 'system_seed',
  },
  {
    id: 'seed-economics-01',
    category: 'economics',
    title: 'Creator Economic Registers & Storefront Architecture',
    content: 'Digital product packaging for Payhip & Gumroad: e-book title generation, chapter breakdowns, value proposition summaries, high-converting storefront copy with bullet points, and dynamic pricing strategies.',
    tags: ['payhip', 'gumroad', 'ebooks', 'storefront', 'revenue'],
    pinned: false,
    createdAt: Date.now() - 700000,
    updatedAt: Date.now() - 700000,
    source: 'system_seed',
  },
  {
    id: 'seed-workflows-01',
    category: 'workflows',
    title: 'Stand-Up Comedy Localization Engine (Equivalence of Humor)',
    content: 'Localization protocol for Dragon 9 Synchronized Time AI Studio. Adapts stand-up scripts into DE, ES, FR, JA. Enforces timing/syllable budget (+/- 15%), embedded [pause: X.Xs] speech synthesis markers, cultural swapping of stores/brands/idioms, and the absolute last-word punchline rule.',
    tags: ['comedy', 'localization', 'timing', 'audio-synthesis', 'de', 'es', 'fr', 'ja'],
    pinned: true,
    createdAt: Date.now() - 600000,
    updatedAt: Date.now() - 600000,
    source: 'system_seed',
  },
  {
    id: 'seed-treatise-01',
    category: 'insights',
    title: 'Architectural & Temporal Treatise: The Fiction of Rigidity',
    content: 'Human consciousness is currently synchronized to arbitrary 60-minute divisions. This rigid framework enforces psychological stress. True temporal health requires alignment with planetary wave harmonics and natural rhythms.',
    tags: ['philosophy', 'temporal-rigidity', 'consciousness', 'harmonics'],
    pinned: true,
    createdAt: Date.now() - 550000,
    updatedAt: Date.now() - 550000,
    source: 'system_seed',
  },
  {
    id: 'seed-treatise-02',
    category: 'temporal',
    title: 'Dragon9 54-Minute Harmonic Hour & Lunar Synchrony',
    content: 'Partitioning time into 54-minute intervals ($9 \\times 6$) achieves nonary mathematical coherence. 27 Dragon9 hours create a golden bridge across the lunar tidal day ($24.84$ hours). Synchronizes with the $M_2$ tidal constituent.',
    tags: ['dragon9', 'temporal-math', 'lunar-day', 'tidal-sync', 'harmonic-hour'],
    pinned: true,
    createdAt: Date.now() - 500000,
    updatedAt: Date.now() - 500000,
    source: 'system_seed',
  },
  {
    id: 'seed-treatise-03',
    category: 'projects',
    title: '36-Node World Matrix: Distributed Custodianship',
    content: 'Every node (e.g., Port Waikato to Tokyo) acts as an archival custodian and edge synchronizer. Ingests ocean telemetry, film rushes, code commits, and barter ledger entries to guarantee an unbroken chronological master archive.',
    tags: ['infrastructure', 'nodes', 'custodianship', 'world-matrix', 'archiving'],
    pinned: true,
    createdAt: Date.now() - 450000,
    updatedAt: Date.now() - 450000,
    source: 'system_seed',
  },
];

export const DEFAULT_SETTINGS: CompanionSettings = {
  model: 'gemini-3.6-flash',
  voiceEnabled: true,
  voiceName: 'default',
  speechRate: 1.0,
  speechPitch: 1.0,
  dragon9Chime: true,
  autoSpeakResponses: false,
  soundEffects: true,
  confidentialityLevel: 'maximum_zero_leakage',
};

export function loadMemoriesFromStorage(): MemoryItem[] {
  try {
    const raw = localStorage.getItem(MEMORY_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(MEMORY_STORAGE_KEY, JSON.stringify(INITIAL_SEED_MEMORIES));
      return INITIAL_SEED_MEMORIES;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return INITIAL_SEED_MEMORIES;
  } catch (err) {
    console.error('Failed to load memories from localStorage', err);
    return INITIAL_SEED_MEMORIES;
  }
}

export function saveMemoriesToStorage(memories: MemoryItem[]): void {
  try {
    localStorage.setItem(MEMORY_STORAGE_KEY, JSON.stringify(memories));
  } catch (err) {
    console.error('Failed to save memories to localStorage', err);
  }
}

export function loadMessagesFromStorage(): Message[] {
  try {
    const raw = localStorage.getItem(MESSAGE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('Failed to load messages from localStorage', err);
    return [];
  }
}

export function saveMessagesToStorage(messages: Message[]): void {
  try {
    // Keep last 150 messages for optimal mobile memory performance
    const trimmed = messages.slice(-150);
    localStorage.setItem(MESSAGE_STORAGE_KEY, JSON.stringify(trimmed));
  } catch (err) {
    console.error('Failed to save messages to localStorage', err);
  }
}

export function loadSettingsFromStorage(): CompanionSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch (err) {
    console.error('Failed to load settings', err);
    return DEFAULT_SETTINGS;
  }
}

export function saveSettingsToStorage(settings: CompanionSettings): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch (err) {
    console.error('Failed to save settings', err);
  }
}

export function exportVaultJSON(): string {
  const data = {
    app: 'FluidmotionTV-MobilePersistentCompanion',
    exportedAt: new Date().toISOString(),
    version: '2.0.0',
    memories: loadMemoriesFromStorage(),
    settings: loadSettingsFromStorage(),
  };
  return JSON.stringify(data, null, 2);
}

export function importVaultJSON(jsonStr: string): { success: boolean; count: number; error?: string } {
  try {
    const parsed = JSON.parse(jsonStr);
    if (parsed && Array.isArray(parsed.memories)) {
      saveMemoriesToStorage(parsed.memories);
      if (parsed.settings) {
        saveSettingsToStorage(parsed.settings);
      }
      return { success: true, count: parsed.memories.length };
    }
    return { success: false, count: 0, error: 'Invalid vault format: missing memories list' };
  } catch (err) {
    return { success: false, count: 0, error: String(err) };
  }
}
