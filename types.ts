export enum VisionMode {
  NORMAL = 'Normal',
  NIGHT_VISION = 'Night Vision',
  THERMAL = 'Thermal',
  HIGH_CONTRAST = 'High Contrast'
}

export interface AnalysisResult {
  text: string;
  timestamp: number;
}

export interface RecordedVideo {
  id: string;
  url: string;
  timestamp: number;
  thumbnail?: string;
}