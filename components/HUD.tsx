import React, { useEffect, useState } from 'react';

const HUD: React.FC = () => {
  const [time, setTime] = useState(new Date());
  
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none p-4 flex flex-col justify-between text-xs md:text-sm tracking-widest font-mono text-green-500 opacity-80 z-20">
      {/* Top Bar */}
      <div className="flex justify-between items-start">
        <div className="space-y-1">
          <div className="border border-green-500/50 px-2 py-1 bg-black/40">REC ●</div>
          <div>FPS: 60</div>
          <div>ISO: AUTO</div>
        </div>
        
        {/* Compass / Center */}
        <div className="flex flex-col items-center opacity-70">
           <div className="w-0.5 h-4 bg-green-500 mb-1"></div>
           <div className="text-[10px]">N</div>
        </div>

        <div className="text-right space-y-1">
          <div className="text-lg font-bold">{time.toLocaleTimeString()}</div>
          <div className="text-[10px]">{time.toLocaleDateString()}</div>
          <div>BATT: 87%</div>
        </div>
      </div>

      {/* Center Crosshair */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
        <svg width="60" height="60" viewBox="0 0 100 100" className="opacity-60">
           <line x1="50" y1="20" x2="50" y2="35" stroke="currentColor" strokeWidth="2" />
           <line x1="50" y1="65" x2="50" y2="80" stroke="currentColor" strokeWidth="2" />
           <line x1="20" y1="50" x2="35" y2="50" stroke="currentColor" strokeWidth="2" />
           <line x1="65" y1="50" x2="80" y2="50" stroke="currentColor" strokeWidth="2" />
           <circle cx="50" cy="50" r="4" stroke="currentColor" strokeWidth="2" fill="none" />
        </svg>
      </div>

      {/* Bottom Data */}
      <div className="flex justify-between items-end">
        <div className="flex gap-4">
           <div>
             <span className="opacity-50">LAT</span> 41.9028 N
           </div>
           <div>
             <span className="opacity-50">LON</span> 12.4964 E
           </div>
        </div>
        <div>
           SYS: <span className="text-green-400 font-bold">ONLINE</span>
        </div>
      </div>
    </div>
  );
};

export default HUD;