import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Upload, Music, Sparkles, Plus, Loader2 } from 'lucide-react';
import { Song, AudioState, PlaylistAnalysis } from './types';
import { PlayerControls } from './components/PlayerControls';
import { Visualizer } from './components/Visualizer';
import { analyzePlaylist } from './services/geminiService';

// Initial Demo Data
const DEMO_SONGS: Song[] = [
  {
    id: '1',
    title: 'Electronic Vibes',
    artist: 'SoundHelix',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    cover: 'https://picsum.photos/id/145/300/300'
  },
  {
    id: '2',
    title: 'Melodic Texture',
    artist: 'SoundHelix',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    cover: 'https://picsum.photos/id/39/300/300'
  },
  {
    id: '3',
    title: 'Rhythmic Journey',
    artist: 'SoundHelix',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    cover: 'https://picsum.photos/id/65/300/300'
  }
];

const App: React.FC = () => {
  // State
  const [playlist, setPlaylist] = useState<Song[]>(DEMO_SONGS);
  const [currentSong, setCurrentSong] = useState<Song | null>(DEMO_SONGS[0]);
  const [audioState, setAudioState] = useState<AudioState>({
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    volume: 0.7,
    isMuted: false,
  });
  
  // Gemini State
  const [analysis, setAnalysis] = useState<PlaylistAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Refs
  const audioRef = useRef<HTMLAudioElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Effects
  useEffect(() => {
    if (audioRef.current) {
      if (audioState.isPlaying) {
        audioRef.current.play().catch(e => console.warn("Autoplay blocked", e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [audioState.isPlaying, currentSong]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = audioState.isMuted ? 0 : audioState.volume;
    }
  }, [audioState.volume, audioState.isMuted]);

  // Handlers
  const handlePlayPause = () => {
    setAudioState(prev => ({ ...prev, isPlaying: !prev.isPlaying }));
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setAudioState(prev => ({
        ...prev,
        currentTime: audioRef.current?.currentTime || 0,
        duration: audioRef.current?.duration || 0,
      }));
    }
  };

  const handleEnded = () => {
    handleNext();
  };

  const handleNext = useCallback(() => {
    if (!currentSong) return;
    const currentIndex = playlist.findIndex(s => s.id === currentSong.id);
    const nextIndex = (currentIndex + 1) % playlist.length;
    setCurrentSong(playlist[nextIndex]);
    setAudioState(prev => ({ ...prev, isPlaying: true }));
  }, [currentSong, playlist]);

  const handlePrev = useCallback(() => {
    if (!currentSong) return;
    const currentIndex = playlist.findIndex(s => s.id === currentSong.id);
    const prevIndex = (currentIndex - 1 + playlist.length) % playlist.length;
    setCurrentSong(playlist[prevIndex]);
    setAudioState(prev => ({ ...prev, isPlaying: true }));
  }, [currentSong, playlist]);

  const handleSeek = (time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setAudioState(prev => ({ ...prev, currentTime: time }));
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    const newSongs: Song[] = Array.from(files).map((file, index) => ({
      id: `local-${Date.now()}-${index}`,
      title: file.name.replace(/\.[^/.]+$/, ""),
      artist: 'Unknown Artist',
      url: URL.createObjectURL(file),
      cover: `https://picsum.photos/seed/${file.name}/300/300`
    }));

    setPlaylist(prev => [...prev, ...newSongs]);
  };

  const handleAnalyzePlaylist = async () => {
    setIsAnalyzing(true);
    const result = await analyzePlaylist(playlist);
    setAnalysis(result);
    setIsAnalyzing(false);
  };

  // Render Helpers
  const currentSongIndex = playlist.findIndex(s => s.id === currentSong?.id);

  return (
    <div className="min-h-screen bg-slate-900 text-white selection:bg-violet-500/30 pb-32">
      
      {/* Hidden Audio Element */}
      <audio
        ref={audioRef}
        src={currentSong?.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
        onLoadedMetadata={handleTimeUpdate}
      />

      {/* Main Layout */}
      <div className="flex flex-col lg:flex-row h-[calc(100vh-120px)] overflow-hidden">
        
        {/* Left Side: Now Playing & Visuals */}
        <div className="flex-1 p-8 flex flex-col items-center justify-center relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-violet-900/20">
          
          {/* Background Ambient Glow */}
          <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-violet-600/20 rounded-full blur-[120px] pointer-events-none transition-all duration-1000 ${audioState.isPlaying ? 'scale-110 opacity-70' : 'scale-100 opacity-40'}`} />

          <div className="relative z-10 w-full max-w-md flex flex-col items-center gap-8">
            {/* Album Art Container */}
            <div className={`relative group w-72 h-72 md:w-96 md:h-96 rounded-2xl shadow-2xl transition-all duration-500 ease-out ${audioState.isPlaying ? 'scale-100' : 'scale-95 grayscale-[30%]'}`}>
              <img 
                src={currentSong?.cover || 'https://picsum.photos/300/300'} 
                alt="Album Art"
                className="w-full h-full object-cover rounded-2xl border border-white/10"
              />
              <div className="absolute inset-0 bg-black/20 rounded-2xl" />
            </div>

            {/* Song Details */}
            <div className="text-center space-y-2">
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white drop-shadow-md">
                {currentSong?.title || "No Song Selected"}
              </h1>
              <p className="text-xl text-violet-200/80 font-medium">
                {currentSong?.artist || "Unknown Artist"}
              </p>
            </div>

            <Visualizer isPlaying={audioState.isPlaying} />
          </div>
        </div>

        {/* Right Side: Playlist & Gemini */}
        <div className="w-full lg:w-[450px] bg-slate-900/50 backdrop-blur-md border-l border-white/5 flex flex-col">
          
          {/* Header */}
          <div className="p-6 border-b border-white/5 bg-slate-900/80 sticky top-0 z-20">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <Music size={20} className="text-violet-400" />
                Your Queue
              </h2>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="p-2 rounded-full hover:bg-white/10 transition-colors text-violet-300"
                title="Add Local Songs"
              >
                <Plus size={24} />
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                className="hidden" 
                multiple 
                accept="audio/*" 
              />
            </div>

            {/* Gemini Analysis Card */}
            <div className="bg-gradient-to-r from-violet-900/40 to-fuchsia-900/40 rounded-xl p-4 border border-white/10 relative overflow-hidden">
              <div className="relative z-10">
                {!analysis ? (
                  <div className="text-center py-2">
                    <p className="text-sm text-violet-200 mb-3">
                      Let AI analyze your playlist vibe.
                    </p>
                    <button 
                      onClick={handleAnalyzePlaylist}
                      disabled={isAnalyzing}
                      className="inline-flex items-center gap-2 bg-white text-violet-900 px-4 py-2 rounded-full text-sm font-semibold hover:bg-violet-100 transition disabled:opacity-50"
                    >
                      {isAnalyzing ? <Loader2 className="animate-spin" size={16} /> : <Sparkles size={16} />}
                      {isAnalyzing ? 'Analyzing...' : 'Generate Vibe'}
                    </button>
                  </div>
                ) : (
                  <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                    <div className="flex items-center justify-between mb-1">
                        <h3 className="font-bold text-white text-lg">{analysis.title}</h3>
                        <Sparkles size={14} className="text-yellow-300" />
                    </div>
                    <p className="text-xs text-violet-200 mb-2 italic">"{analysis.description}"</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <span className="px-2 py-0.5 rounded bg-white/10 text-[10px] uppercase tracking-wider text-violet-200 border border-white/10">
                        {analysis.mood}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-white/10 text-[10px] uppercase tracking-wider text-violet-200 border border-white/10">
                        {analysis.suggestedGenre}
                      </span>
                    </div>
                    <button 
                      onClick={() => setAnalysis(null)} 
                      className="absolute top-2 right-2 text-white/50 hover:text-white"
                    >
                      ×
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Playlist Scroll Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {playlist.map((song, index) => (
              <div 
                key={song.id}
                onClick={() => {
                  setCurrentSong(song);
                  setAudioState(prev => ({ ...prev, isPlaying: true }));
                }}
                className={`group flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all border border-transparent ${
                  currentSong?.id === song.id 
                    ? 'bg-violet-600/20 border-violet-500/30' 
                    : 'hover:bg-white/5 border-white/5'
                }`}
              >
                <div className="relative w-10 h-10 rounded overflow-hidden flex-shrink-0">
                  <img src={song.cover} alt="" className="w-full h-full object-cover" />
                  {currentSong?.id === song.id && audioState.isPlaying && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <div className="w-1 h-3 bg-white mx-[1px] animate-pulse" style={{ animationDelay: '0s' }}/>
                      <div className="w-1 h-4 bg-white mx-[1px] animate-pulse" style={{ animationDelay: '0.2s' }}/>
                      <div className="w-1 h-2 bg-white mx-[1px] animate-pulse" style={{ animationDelay: '0.4s' }}/>
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className={`text-sm font-medium truncate ${currentSong?.id === song.id ? 'text-violet-300' : 'text-gray-200'}`}>
                    {song.title}
                  </h4>
                  <p className="text-xs text-gray-500 truncate">{song.artist}</p>
                </div>
                {currentSong?.id === song.id && (
                  <span className="text-xs text-violet-400 font-medium">Playing</span>
                )}
              </div>
            ))}
            
            {playlist.length === 0 && (
              <div className="text-center py-10 text-gray-500">
                <Music size={40} className="mx-auto mb-2 opacity-50" />
                <p>No songs in queue</p>
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-4 text-violet-400 hover:underline text-sm"
                >
                  Upload some tracks
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <PlayerControls 
        currentSong={currentSong}
        audioState={audioState}
        onPlayPause={handlePlayPause}
        onNext={handleNext}
        onPrev={handlePrev}
        onSeek={handleSeek}
        onVolumeChange={(val) => setAudioState(p => ({ ...p, volume: val }))}
        onToggleMute={() => setAudioState(p => ({ ...p, isMuted: !p.isMuted }))}
      />
    </div>
  );
};

export default App;