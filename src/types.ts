export interface Wallpaper {
  id: string;
  title: string;
  prompt: string;
  category: string;
  url: string;
  size: "1K" | "2K" | "4K";
  aspectRatio: string;
  date: string;
  likes: number;
  tags: string[];
  isLocal?: boolean;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  modelUsed?: string;
}

export interface CategoryOption {
  id: string;
  name: string;
  nameAr: string;
  icon: string;
  placeholderPrompt: string;
  placeholderPromptAr: string;
}

export interface SizePreset {
  id: "1K" | "2K" | "4K";
  name: string;
  resolution: string;
  badge: string;
}
