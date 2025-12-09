import React, { useState, useRef } from 'react';
import VideoFeed, { VideoFeedHandle } from './components/VideoFeed';
import HUD from './components/HUD';
import Controls from './components/Controls';
import Gallery from './components/Gallery';
import { VisionMode, AnalysisResult, RecordedVideo } from './types';
import { analyzeDarkScene } from './services/geminiService';

const App: React.FC = () => {
  const [mode, setMode] = useState<VisionMode>(VisionMode.NIGHT_VISION);
  const [brightness, setBrightness] = useState<number>(2.0);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
  
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [videos, setVideos] = useState<RecordedVideo[]>([]);
  const [isGalleryOpen, setIsGalleryOpen] = useState<boolean>(false);

  const videoFeedRef = useRef<VideoFeedHandle>(null);

  const handleAnalyze = async () => {
    if (isAnalyzing || !videoFeedRef.current) return;

    setIsAnalyzing(true);
    setAnalysis(null);

    // Capture current frame with filters applied
    const base64Image = videoFeedRef.current.captureFrame();

    if (base64Image) {
      const resultText = await analyzeDarkScene(base64Image);
      setAnalysis({
        text: resultText,
        timestamp: Date.now()
      });
    } else {
      alert("Errore cattura fotogramma. Riprova.");
    }

    setIsAnalyzing(false);
  };

  const handleToggleRecord = () => {
    if (!videoFeedRef.current) return;
    
    if (isRecording) {
        videoFeedRef.current.stopRecording();
        setIsRecording(false);
    } else {
        videoFeedRef.current.startRecording();
        setIsRecording(true);
    }
  };

  const handleRecordingComplete = (blob: Blob) => {
    const url = URL.createObjectURL(blob);
    const newVideo: RecordedVideo = {
        id: crypto.randomUUID(),
        url: url,
        timestamp: Date.now()
    };
    setVideos(prev => [newVideo, ...prev]);
  };

  const handleSwitchCamera = () => {
    setFacingMode(prev => prev === 'environment' ? 'user' : 'environment');
  };

  const handleDeleteVideo = (id: string) => {
    setVideos(prev => {
        const video = prev.find(v => v.id === id);
        if (video) URL.revokeObjectURL(video.url); // Memory cleanup
        return prev.filter(v => v.id !== id);
    });
  };

  const closeAnalysis = () => {
    setAnalysis(null);
  };

  return (
    <div className="h-screen w-screen bg-black overflow-hidden relative flex flex-col font-sans">
      
      {/* Main Video Viewport */}
      <div className="flex-1 relative z-0">
        <VideoFeed 
            ref={videoFeedRef} 
            mode={mode} 
            brightness={brightness} 
            facingMode={facingMode}
            onRecordingComplete={handleRecordingComplete}
        />
        <HUD />
        
        {/* Recording Indicator Overlay */}
        {isRecording && (
             <div className="absolute top-20 right-4 z-20 flex items-center gap-2 animate-pulse">
                <div className="w-3 h-3 bg-red-500 rounded-full shadow-[0_0_10px_red]"></div>
                <span className="text-red-500 font-mono font-bold text-xs tracking-widest">REC</span>
             </div>
        )}
      </div>

      {/* Controls Overlay */}
      {!isGalleryOpen && (
        <Controls 
            currentMode={mode} 
            setMode={setMode} 
            brightness={brightness}
            setBrightness={setBrightness}
            onAnalyze={handleAnalyze}
            isAnalyzing={isAnalyzing}
            onToggleRecord={handleToggleRecord}
            isRecording={isRecording}
            onSwitchCamera={handleSwitchCamera}
            onOpenGallery={() => setIsGalleryOpen(true)}
            galleryItemCount={videos.length}
        />
      )}

      {/* Gallery Modal */}
      {isGalleryOpen && (
        <Gallery 
            videos={videos} 
            onClose={() => setIsGalleryOpen(false)} 
            onDelete={handleDeleteVideo}
        />
      )}

      {/* Analysis Modal / Popup */}
      {analysis && !isGalleryOpen && (
        <div className="absolute top-0 left-0 right-0 p-4 z-50 animate-in fade-in slide-in-from-top-10 duration-500">
           <div className="bg-black/90 border border-green-500/50 p-4 rounded-lg shadow-[0_0_30px_rgba(34,197,94,0.3)] backdrop-blur-md max-w-md mx-auto">
              <div className="flex justify-between items-center mb-2 border-b border-green-500/30 pb-2">
                 <h3 className="text-green-400 font-mono font-bold text-sm uppercase flex items-center gap-2">
                   <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M10 12a2 2 0 100-4 2 2 0 000 4z" /><path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" /></svg>
                   Rapporto Tattico
                 </h3>
                 <button onClick={closeAnalysis} className="text-green-600 hover:text-green-400 font-bold px-2">X</button>
              </div>
              <p className="text-green-100 font-mono text-sm leading-relaxed typing-effect">
                {analysis.text}
              </p>
              <div className="mt-3 text-[10px] text-green-700 font-mono text-right">
                ID RILEVAMENTO: {analysis.timestamp}
              </div>
           </div>
        </div>
      )}

      {/* Loading Overlay */}
      {isAnalyzing && (
        <div className="absolute inset-0 z-40 bg-black/50 flex flex-col items-center justify-center pointer-events-none">
           <div className="w-16 h-16 border-4 border-green-900 border-t-green-500 rounded-full animate-spin mb-4"></div>
           <div className="text-green-400 font-mono text-xs tracking-widest animate-pulse">ELABORAZIONE DATI OTTICI...</div>
        </div>
      )}
    </div>
  );
};

export default App;