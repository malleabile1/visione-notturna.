import React from 'react';
import { RecordedVideo } from '../types';

interface GalleryProps {
  videos: RecordedVideo[];
  onClose: () => void;
  onDelete: (id: string) => void;
}

const Gallery: React.FC<GalleryProps> = ({ videos, onClose, onDelete }) => {
  return (
    <div className="absolute inset-0 z-50 bg-black flex flex-col animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex justify-between items-center p-4 border-b border-green-900 bg-gray-900/50">
        <h2 className="text-green-500 font-mono font-bold text-lg tracking-widest flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
          ARCHIVIO VIDEO
        </h2>
        <button 
          onClick={onClose}
          className="text-green-500 hover:text-green-300 font-mono font-bold border border-green-500/30 px-3 py-1 rounded hover:bg-green-500/10 transition-colors"
        >
          CHIUDI [X]
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 scrollbar-thin scrollbar-thumb-green-900 scrollbar-track-black">
        {videos.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-green-700 opacity-50 font-mono">
            <svg className="w-16 h-16 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
            <p>NESSUN FILMATO IN MEMORIA</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {videos.map((video) => (
              <div key={video.id} className="bg-gray-900/40 border border-green-900/50 rounded-sm overflow-hidden flex flex-col">
                <div className="relative aspect-video bg-black">
                   <video 
                     src={video.url} 
                     controls 
                     className="w-full h-full object-contain"
                   />
                </div>
                <div className="p-3 flex justify-between items-center bg-black/60">
                   <div className="text-xs text-green-600 font-mono">
                      <div>ID: {video.id.slice(0,8)}</div>
                      <div>{new Date(video.timestamp).toLocaleString()}</div>
                   </div>
                   <button 
                     onClick={() => onDelete(video.id)}
                     className="text-red-500 hover:text-red-400 p-2 hover:bg-red-500/10 rounded"
                     title="Elimina"
                   >
                     <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                   </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* Footer Status */}
      <div className="p-2 text-[10px] font-mono text-green-800 text-center border-t border-green-900/30">
        MEMORIA DISPONIBILE: SCONOSCIUTA // MODALITÀ ARCHIVIO LOCALE
      </div>
    </div>
  );
};

export default Gallery;