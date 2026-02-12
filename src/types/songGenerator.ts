export interface SongInput {
  language: string;
  genre: string;
  customGenre: string;
  mood: string;
  customMood: string;
  topic: string;
  hook: string;
  artistVibe: string;
  vocalType: string;
  tempo: string;
  songStructure: string;
  lengthTarget: string;
  perspective: string;
  storyArc: string;
  keyImagery: string;
  languageStyle: string;
  rhymeDensity: string;
  chorusCatchiness: string;
  includeAdlibs: boolean;
  includeRap: boolean;
  rapIntensity: string;
  explicitAllowed: boolean;
}

export interface MvScene {
  scene: number;
  location: string;
  time: string;
  action: string;
  camera: string;
  mood: string;
}

export interface SongResult {
  titles: { text: string; topPick?: boolean }[];
  lyrics: string;
  sunoStyle: string;
  mvScenes: MvScene[];
  mvImagePrompts: string[];
}

export interface HistoryEntry {
  id: string;
  timestamp: number;
  input: Partial<SongInput>;
  result: SongResult;
}

export const GENRES = [
  "Pop", "R&B", "Hip Hop", "Rock", "Ballad", "EDM", "Jazz",
  "Classical", "Folk", "Country", "Reggae", "Lo-fi", "Trap",
  "Indie", "Soul", "Afrobeat", "K-Pop", "Latin Pop",
];

export const MOODS = [
  "Happy", "Sad", "Romantic", "Energetic", "Chill", "Dark",
  "Hopeful", "Nostalgic", "Angry", "Dreamy", "Melancholic",
  "Empowering", "Mysterious", "Playful",
];

export const DEFAULT_INPUT: SongInput = {
  language: "english",
  genre: "",
  customGenre: "",
  mood: "",
  customMood: "",
  topic: "",
  hook: "",
  artistVibe: "",
  vocalType: "Male",
  tempo: "medium",
  songStructure: "Verse/Chorus/Verse/Chorus/Bridge/Final Chorus",
  lengthTarget: "normal",
  perspective: "1st",
  storyArc: "",
  keyImagery: "",
  languageStyle: "clean",
  rhymeDensity: "medium",
  chorusCatchiness: "high",
  includeAdlibs: false,
  includeRap: false,
  rapIntensity: "soft",
  explicitAllowed: false,
};
