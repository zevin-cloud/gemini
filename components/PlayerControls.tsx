import React from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Repeat, Shuffle } from 'lucide-react';
import { AudioState, Song } from '../types';

interface PlayerControlsProps {
  currentSong: Song | null;
  audioState: AudioState;
  onPlayPause: () => void;
  onNext: () => void;
  onPrev: () => void;
  onSeek: (time: number) => void;
  onVolumeChange: (volume: number) => void;
  onToggleMute: () => void;
}

const formatTime = (seconds: number) => {
  if (!seconds) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
};

export const PlayerControls: React.FC<PlayerControlsProps> = ({
  currentSong,
  audioState,
  onPlayPause,
  onNext,
  onPrev,
  onSeek,
  onVolumeChange,
  onToggleMute,
}) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-slate-900/90 backdrop-blur-xl border-t border-white/10 p-4 pb-6 z-50">
      <div className="max-w-7xl mx-auto flex flex-col gap-4">
        
        {/* Progress Bar */}
        <div className="flex items-center gap-3 w-full group">
          <span className="text-xs text-gray-400 w-10 text-right font-mono">
            {formatTime(audioState.currentTime)}
          </span>
          <div className="relative flex-1 h-1 bg-gray-600 rounded-full cursor-pointer group-hover:h-1.5 transition-all">
             <input
              type="range"
              min="0"
              max={audioState.duration || 100}
              value={audioState.currentTime}
              onChange={(e) => onSeek(Number(e.target.value))}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            />
            <div 
              className="absolute top-0 left-0 h-full bg-violet-500 rounded-full"
              style={{ width: `${(audioState.currentTime / (audioState.duration || 1)) * 100}%` }}
            >
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>
          <span className="text-xs text-gray-400 w-10 font-mono">
            {formatTime(audioState.duration)}
          </span>
        </div>

        {/* Controls Row */}
        <div className="flex items-center justify-between">
          
          {/* Track Info (Left) */}
          <div className="flex items-center gap-4 w-1/3 overflow-hidden">
            {currentSong ? (
              <>
                <img 
                  src={currentSong.cover} 
                  alt="Album Art" 
                  className="w-14 h-14 rounded-md shadow-lg object-cover"
                />
                <div className="flex flex-col truncate">
                  <h4 className="text-white font-medium truncate">{currentSong.title}</h4>
                  <p className="text-gray-400 text-sm truncate">{currentSong.artist}</p>
                </div>
              </>
            ) : (
              <div className="text-gray-500 text-sm italic">Select a song to play</div>
            )}
          </div>

          {/* Main Controls (Center) */}
          <div className="flex items-center justify-center gap-6 w-1/3">
            <button className="text-gray-400 hover:text-white transition">
              <Shuffle size={18} />
            </button>
            <button onClick={onPrev} className="text-gray-200 hover:text-violet-400 transition hover:scale-110">
              <SkipBack size={28} fill="currentColor" />
            </button>
            <button 
              onClick={onPlayPause}
              className="w-14 h-14 rounded-full bg-violet-600 hover:bg-violet-500 text-white flex items-center justify-center shadow-lg shadow-violet-900/50 transition-all hover:scale-105 active:scale-95"
            >
              {audioState.isPlaying ? (
                <Pause size={28} fill="currentColor" />
              ) : (
                <Play size={28} fill="currentColor" className="ml-1" />
              )}
            </button>
            <button onClick={onNext} className="text-gray-200 hover:text-violet-400 transition hover:scale-110">
              <SkipForward size={28} fill="currentColor" />
            </button>
            <button className="text-gray-400 hover:text-white transition">
              <Repeat size={18} />
            </button>
          </div>

          {/* Volume (Right) */}
          <div className="flex items-center justify-end gap-3 w-1/3">
            <button onClick={onToggleMute} className="text-gray-400 hover:text-white">
              {audioState.isMuted || audioState.volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
            </button>
            <div className="w-24 h-1 bg-gray-600 rounded-full relative group">
              <div 
                className="absolute top-0 left-0 h-full bg-white rounded-full"
                style={{ width: `${audioState.isMuted ? 0 : audioState.volume * 100}%` }}
              />
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={audioState.isMuted ? 0 : audioState.volume}
                onChange={(e) => onVolumeChange(Number(e.target.value))}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};