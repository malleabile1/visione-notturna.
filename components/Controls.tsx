import React from 'react';
import { VisionMode } from '../types';

interface ControlsProps {
  currentMode: VisionMode;
  setMode: (mode: VisionMode) => void;
  brightness: number;
  setBrightness: (val: number) => void;
  onAnalyze: () => void;
  isAnalyzing: boolean;
  onToggleRecord: () => void;
  isRecording: boolean;
  onSwitchCamera: () => void;
  onOpenGallery: () => void;
  galleryItemCount: number;
}

const Controls: React.FC<ControlsProps> = ({ 
  currentMode, 
  setMode, 
  brightness, 
  setBrightness,
  onAnalyze,
  isAnalyzing,
  onToggleRecord,
  isRecording,
  onSwitchCamera,
  onOpenGallery,
  galleryItemCount
}) => {
  
  const modes = [
    { id: VisionMode.NORMAL, label: 'STD', color: 'bg-gray-600' },
    { id: VisionMode.NIGHT_VISION, label: 'NVG', color: 'bg-green-600' },
    { id: VisionMode.THERMAL, label: 'THR', color: 'bg-orange-600' },
    { id: VisionMode.HIGH_CONTRAST, label: 'B/W', color: 'bg-white text-black' },
  ];

  return (
    <div className="absolute bottom-0 left-0 right-0 p-4 pb-8 bg-gradient-to-t from-black via-black/95 to-transparent z-30 pointer-events-auto">
      <div className="max-w-md mx-auto space-y-4">
        
        {/* Row 1: Brightness & Mode */}
        <div className="space-y-3 p-3 rounded-lg border border-gray-800 bg-black/40 backdrop-blur-sm">
            <div className="flex items-center gap-3">
            <span className="text-[10px] font-mono text-green-500 w-8">GAIN</span>
            <input 
                type="range" 
                min="1" 
                max="5" 
                step="0.1" 
                value={brightness}
                onChange={(e) => setBrightness(parseFloat(e.target.value))}
                className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-green-500"
            />
            </div>

            <div className="flex justify-between gap-1">
            {modes.map((m) => (
                <button
                key={m.id}
                onClick={() => setMode(m.id)}
                className={`flex-1 py-2 px-1 rounded-sm text-[10px] font-bold font-mono border border-gray-800 transition-all ${
                    currentMode === m.id 
                    ? `${m.color} text-white shadow-[0_0_10px_rgba(34,197,94,0.4)] border-transparent` 
                    : 'bg-black/40 text-gray-500 hover:bg-gray-900'
                }`}
                >
                {m.label}
                </button>
            ))}
            </div>
        </div>

        {/* Row 2: Main Actions */}
        <div className="flex items-center justify-between gap-4">
            
            {/* Gallery Button */}
            <button 
                onClick={onOpenGallery}
                className="flex flex-col items-center gap-1 text-green-500 opacity-80 hover:opacity-100 transition-opacity"
            >
                <div className="relative p-3 rounded-full border border-green-500/30 bg-green-900/10">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    {galleryItemCount > 0 && (
                        <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 text-black text-[8px] font-bold flex items-center justify-center rounded-full">
                            {galleryItemCount}
                        </span>
                    )}
                </div>
                <span className="text-[9px] font-mono tracking-wider">GALLERY</span>
            </button>

            {/* Record Button */}
            <button 
                onClick={onToggleRecord}
                className={`relative w-16 h-16 rounded-full border-2 flex items-center justify-center transition-all ${
                    isRecording 
                        ? 'border-red-500 bg-red-900/20 animate-pulse scale-110' 
                        : 'border-white/20 hover:border-white/50 bg-white/5'
                }`}
            >
                <div className={`transition-all duration-300 ${
                    isRecording 
                        ? 'w-6 h-6 bg-red-500 rounded-sm' 
                        : 'w-12 h-12 bg-red-600 rounded-full hover:scale-90'
                }`}></div>
            </button>

            {/* Switch Camera */}
            <button 
                onClick={onSwitchCamera}
                className="flex flex-col items-center gap-1 text-green-500 opacity-80 hover:opacity-100 transition-opacity"
            >
                <div className="p-3 rounded-full border border-green-500/30 bg-green-900/10">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                </div>
                <span className="text-[9px] font-mono tracking-wider">FLIP</span>
            </button>
        </div>

        {/* Row 3: AI Analysis (Secondary Action) */}
        <button
          onClick={onAnalyze}
          disabled={isAnalyzing}
          className={`w-full py-2 font-mono font-bold text-xs tracking-widest uppercase border border-green-500/30 
            ${isAnalyzing ? 'bg-green-900/50' : 'bg-green-500/5 hover:bg-green-500/10'} 
            text-green-600 transition-all rounded-sm`}
        >
          {isAnalyzing ? 'ANALISI AI IN CORSO...' : 'AI SCAN [GEMINI]'}
        </button>

      </div>
    </div>
  );
};

export default Controls;