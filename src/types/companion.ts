export type ModalityType = 'text' | 'audio' | 'code' | 'multimodal';

export type MemoryCategory = 
  | 'temporal' 
  | 'projects' 
  | 'economics' 
  | 'workflows' 
  | 'directives' 
  | 'insights';

export interface CodePayload {
  language: string;
  code: string;
  title?: string;
  output?: string;
}

export interface AudioPayload {
  duration?: number;
  transcript?: string;
  audioBlobUrl?: string;
  isVoiceInput?: boolean;
}

export interface ComedyLocalizationSegment {
  segment_id: string;
  target_language: string;
  source_text: string;
  localized_text: string;
  timing_markers: string;
  adaptation_notes: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  dragon9Time?: string;
  modality: ModalityType;
  codeSnippet?: CodePayload;
  audioData?: AudioPayload;
  comedySegment?: ComedyLocalizationSegment;
  productionType?: 'ebook' | 'storefront' | 'script' | 'social' | 'comedy' | 'general';
  isAudioPlaying?: boolean;
}

export interface MemoryItem {
  id: string;
  category: MemoryCategory;
  title: string;
  content: string;
  tags: string[];
  pinned: boolean;
  createdAt: number;
  updatedAt: number;
  source: 'user' | 'assistant_extracted' | 'system_seed';
}

export interface Dragon9TimeState {
  earthTimeStr: string;
  d9Hour: number;
  d9Minute: number;
  d9Second: number;
  sectorIndex: number;
  sectorName: string;
  sectorDescription: string;
  cycleProgress: number; // 0 to 100%
  nextTransitionSeconds: number;
  totalEpochCycle: number;
}

export interface CompanionSettings {
  model: string;
  voiceEnabled: boolean;
  voiceName: string;
  speechRate: number;
  speechPitch: number;
  dragon9Chime: boolean;
  autoSpeakResponses: boolean;
  soundEffects: boolean;
  confidentialityLevel: 'standard' | 'maximum_zero_leakage';
}
