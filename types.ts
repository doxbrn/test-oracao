
export interface Channel {
  id: string;
  name: string;
  description: string;
  style: string; // The actual prompt text used for generation
  voiceId: string;
  targetLanguage: string;
  coverColor: string;
  defaultStructureId?: string; // Optional link to a ContentStructure
  additionalInstructions?: string; // Custom instructions for the AI scriptwriter
}

export interface ContentStructure {
  id: string;
  name: string;
  content: string; // The detailed outline/template
  description?: string;
}

export interface ImageStyle {
  id: string;
  name: string;
  prompt: string;
  previewColor: string; // CSS class for UI decoration
  imageUrl?: string;
}

export interface Scene {
  id: string;
  narrative: string; // The translated text for this segment
  visualPrompt: string; // The prompt for image generation
  imageUrl?: string;
  audioUrl?: string;
  duration?: number;
}

export interface Content {
  id: string;
  channelId: string;
  topic: string;
  status: 'draft' | 'scripting' | 'translating' | 'scening' | 'assets' | 'rendering' | 'completed';
  currentStep: number; // 1 to 6
  createdAt: number;
  
  // Data generated at each step
  originalScript?: string;
  translatedScript?: string;
  scenes?: Scene[];
  finalVideoUrl?: string;
}

export enum AppStep {
  TOPIC = 1,
  TRANSLATION = 2,
  SCENES = 3,
  AUDIO = 4,
  IMAGES = 5,
  VIDEO = 6
}
