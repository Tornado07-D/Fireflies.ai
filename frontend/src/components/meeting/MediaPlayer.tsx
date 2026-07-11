import { useState, useEffect, useRef } from "react";
import { Play, Pause, SkipBack, SkipForward, Volume2, Settings } from "lucide-react";
import { formatTime } from "@/lib/utils";
import { getAudioUrl } from "@/lib/config";

interface Props {
  meetingId: string;
  duration: number;
  currentTime: number;
  onTimeUpdate: (time: number) => void;
  isPlaying: boolean;
  onPlayPause: (playing: boolean) => void;
}

export default function MediaPlayer({ meetingId, duration, currentTime, onTimeUpdate, isPlaying, onPlayPause }: Props) {
  const [volume, setVolume] = useState(0.8);
  const [showVolume, setShowVolume] = useState(false);
  const [speed, setSpeed] = useState(1);
  const audioRef = useRef<HTMLAudioElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const [localDuration, setLocalDuration] = useState(duration);

  // Calculate ratio: Real Audio Duration / Backend Simulated Duration
  const getRatio = () => {
    if (audioRef.current && audioRef.current.duration && audioRef.current.duration > 0 && duration > 0) {
      // If audio is SoundHelix mock, it's 360 seconds. Our backend is variable. 
      return audioRef.current.duration / duration;
    }
    return 1;
  };

  // Sync isPlaying prop with actual audio element
  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.error("Audio playback error:", e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying]);

  // Sync external currentTime prop to audio element IF it deviates significantly
  useEffect(() => {
    if (audioRef.current) {
      const ratio = getRatio();
      const targetRealTime = currentTime * ratio;
      // Allow 0.5s deviation before forcing a seek to prevent fighting with timeupdate
      if (Math.abs(audioRef.current.currentTime - targetRealTime) > 0.5) {
        audioRef.current.currentTime = targetRealTime;
      }
    }
  }, [currentTime, duration]);

  // Sync internal volume & speed
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
      audioRef.current.playbackRate = speed;
    }
  }, [volume, speed]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const ratio = getRatio();
      onTimeUpdate(audioRef.current.currentTime / ratio);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setLocalDuration(audioRef.current.duration);
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!progressRef.current || !audioRef.current) return;
    const rect = progressRef.current.getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;
    
    // Calculate new backend time based on position
    const newBackendTime = Math.max(0, Math.min(pos * duration, duration));
    const ratio = getRatio();
    
    audioRef.current.currentTime = newBackendTime * ratio;
    onTimeUpdate(newBackendTime);
  };

  return (
    <div className="bg-slate-900 text-white rounded-xl shadow-lg border border-slate-800 overflow-hidden sticky top-6">
      
      {/* Hidden Audio Element */}
      <audio 
        ref={audioRef}
        src={getAudioUrl(meetingId)}
        onError={(e) => {
          const target = e.target as HTMLAudioElement;
          if (target.src !== "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3") {
            target.src = "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3";
          }
        }}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={() => onPlayPause(false)}
        preload="metadata"
      />

      {/* Audio Waveform / Visualizer Mock */}
      <div className="h-32 bg-slate-800 dark:bg-slate-900/50 relative flex items-center justify-center overflow-hidden transition-colors">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-slate-900/50 pointer-events-none z-10"></div>
        {/* Simple CSS waveform mock */}
        <div className="flex items-end gap-1 h-16 px-4 opacity-50">
          {[...Array(40)].map((_, i) => (
            <div 
              key={i} 
              className="w-1.5 bg-blue-500 rounded-t-sm"
              style={{ 
                height: isPlaying ? `${Math.random() * 100}%` : '10%',
                transition: 'height 0.2s ease'
              }}
            ></div>
          ))}
        </div>
      </div>

      <div className="p-4">
        {/* Timeline */}
        <div 
          className="group h-4 mb-4 flex items-center cursor-pointer" 
          onClick={handleSeek}
          ref={progressRef}
        >
          <div className="w-full h-1.5 bg-slate-700 dark:bg-slate-800 rounded-full overflow-hidden relative group-hover:h-2 transition-all">
            <div 
              className="h-full bg-blue-500 transition-all ease-linear"
              style={{ width: `${Math.min(100, (currentTime / duration) * 100)}%` }}
            ></div>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs font-medium text-slate-400 mb-4">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 group relative">
            <button 
              onClick={() => setVolume(v => v > 0 ? 0 : 0.8)}
              className="p-2 text-slate-400 hover:text-white transition-colors"
            >
              <Volume2 size={18} />
            </button>
            <input 
              type="range" 
              min="0" max="1" step="0.05" 
              value={volume} 
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="w-16 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500" 
            />
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => {
                if (audioRef.current) {
                  const newRealTime = Math.max(0, audioRef.current.currentTime - (10 * getRatio()));
                  audioRef.current.currentTime = newRealTime;
                }
              }}
              className="p-2 text-slate-400 hover:text-white transition-colors"
            >
              <SkipBack size={20} />
            </button>
            
            <button 
              onClick={() => onPlayPause(!isPlaying)}
              className="w-12 h-12 flex items-center justify-center bg-white text-slate-900 rounded-full hover:scale-105 transition-all shadow-md active:scale-95"
            >
              {isPlaying ? <Pause size={24} className="fill-current" /> : <Play size={24} className="fill-current ml-1" />}
            </button>

            <button 
              onClick={() => {
                if (audioRef.current) {
                  const newRealTime = Math.min(audioRef.current.duration || Infinity, audioRef.current.currentTime + (10 * getRatio()));
                  audioRef.current.currentTime = newRealTime;
                }
              }}
              className="p-2 text-slate-400 hover:text-white transition-colors"
            >
              <SkipForward size={20} />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={() => setSpeed(s => s >= 2 ? 1 : s + 0.5)}
              className="px-2 py-1 bg-slate-800 rounded text-xs font-medium text-slate-300 hover:bg-slate-700 transition-colors"
            >
              {speed}x
            </button>
            <button className="p-2 text-slate-400 hover:text-white transition-colors">
              <Settings size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
