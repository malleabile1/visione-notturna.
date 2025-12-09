import React, { useEffect, useRef, forwardRef, useImperativeHandle, useState } from 'react';
import { VisionMode } from '../types';

interface VideoFeedProps {
  mode: VisionMode;
  brightness: number;
  facingMode: 'user' | 'environment';
  onRecordingComplete: (blob: Blob) => void;
}

export interface VideoFeedHandle {
  captureFrame: () => string | null;
  startRecording: () => void;
  stopRecording: () => void;
}

const VideoFeed = forwardRef<VideoFeedHandle, VideoFeedProps>(({ mode, brightness, facingMode, onRecordingComplete }, ref) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const animationFrameRef = useRef<number | null>(null);
  
  // Ref to access latest props inside animation loop without dependency issues
  const propsRef = useRef({ mode, brightness });

  useEffect(() => {
    propsRef.current = { mode, brightness };
  }, [mode, brightness]);

  useImperativeHandle(ref, () => ({
    captureFrame: () => {
      if (!videoRef.current || !canvasRef.current) return null;
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      
      if (context) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        context.filter = getFilterString(propsRef.current.mode, propsRef.current.brightness);
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        return canvas.toDataURL('image/jpeg', 0.8);
      }
      return null;
    },
    startRecording: () => {
      if (!videoRef.current || !canvasRef.current || !streamRef.current) return;
      
      const canvas = canvasRef.current;
      const video = videoRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      // 1. Start rendering loop to draw filtered video to canvas
      const draw = () => {
        if (video.readyState === video.HAVE_ENOUGH_DATA) {
            ctx.filter = getFilterString(propsRef.current.mode, propsRef.current.brightness);
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        }
        animationFrameRef.current = requestAnimationFrame(draw);
      };
      draw();

      // 2. Capture stream from canvas (video visual)
      const canvasStream = canvas.captureStream(30); // 30 FPS

      // 3. Add audio track from original stream if available
      const audioTracks = streamRef.current.getAudioTracks();
      if (audioTracks.length > 0) {
        canvasStream.addTrack(audioTracks[0]);
      }

      // 4. Start Recorder
      recordedChunksRef.current = [];
      try {
        const recorder = new MediaRecorder(canvasStream, {
            mimeType: MediaRecorder.isTypeSupported('video/webm;codecs=vp9') 
                ? 'video/webm;codecs=vp9' 
                : 'video/webm'
        });

        recorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            recordedChunksRef.current.push(event.data);
          }
        };

        recorder.onstop = () => {
          const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
          onRecordingComplete(blob);
          if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
          
          // Clear canvas after stop to save memory
          ctx.clearRect(0,0, canvas.width, canvas.height);
        };

        recorder.start();
        mediaRecorderRef.current = recorder;
      } catch (e) {
        console.error("MediaRecorder error:", e);
        alert("Errore avvio registrazione. Il tuo browser potrebbe non supportare questo formato.");
        if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      }
    },
    stopRecording: () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
    }
  }));

  useEffect(() => {
    const startCamera = async () => {
      // Stop previous stream tracks
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: facingMode,
            width: { ideal: 1920 },
            height: { ideal: 1080 }
          },
          audio: true // Request audio for recording
        });
        
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error("Error accessing camera:", err);
        // Handle audio permission denial gracefully (try video only)
        if (err instanceof DOMException && err.name === 'NotAllowedError') {
             try {
                const videoOnlyStream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: facingMode, width: { ideal: 1920 }, height: { ideal: 1080 } },
                    audio: false
                });
                streamRef.current = videoOnlyStream;
                if (videoRef.current) videoRef.current.srcObject = videoOnlyStream;
             } catch (e) {
                 alert("Impossibile accedere alla fotocamera.");
             }
        }
      }
    };

    startCamera();

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [facingMode]);

  const getFilterString = (m: VisionMode, b: number) => {
    switch (m) {
      case VisionMode.NIGHT_VISION:
        return `brightness(${b * 1.5}) contrast(1.4) sepia(1) hue-rotate(60deg) saturate(2.5)`;
      case VisionMode.THERMAL:
        return `brightness(${b * 1.2}) contrast(1.5) invert(1) hue-rotate(180deg) saturate(3)`;
      case VisionMode.HIGH_CONTRAST:
        return `brightness(${b * 1.3}) contrast(2.5) grayscale(1)`;
      case VisionMode.NORMAL:
      default:
        return `brightness(${b})`;
    }
  };

  return (
    <div className="relative w-full h-full bg-black overflow-hidden flex items-center justify-center">
      {/* 
         We show the video element for the live preview because it is more performant than drawing to canvas every frame.
         The canvas is only used during recording or capture.
      */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted // Muted in preview to prevent feedback loop
        className="absolute min-w-full min-h-full object-cover transition-all duration-300"
        style={{ filter: getFilterString(mode, brightness) }}
      />
      
      {/* Hidden canvas for recording/capture */}
      <canvas ref={canvasRef} className="hidden" />
      
      {/* Noise overlay for realism */}
      <div className="absolute inset-0 opacity-10 pointer-events-none mix-blend-overlay"
           style={{
             backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.5'/%3E%3C/svg%3E")`
           }}
      ></div>
      
      {/* Scanline overlay */}
      <div className="scanlines"></div>
      
      {/* Vignette */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle,transparent_50%,rgba(0,0,0,0.8)_100%)]"></div>
    </div>
  );
});

export default VideoFeed;