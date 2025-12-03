import React from 'react';

interface VisualizerProps {
  isPlaying: boolean;
}

export const Visualizer: React.FC<VisualizerProps> = ({ isPlaying }) => {
  return (
    <div className="flex items-end justify-center gap-1 h-12 w-full opacity-60">
      {[...Array(12)].map((_, i) => (
        <div
          key={i}
          className={`w-1.5 bg-violet-400 rounded-t-sm transition-all duration-300 ease-in-out ${
            isPlaying ? 'animate-pulse' : 'h-1'
          }`}
          style={{
            height: isPlaying ? `${Math.max(20, Math.random() * 100)}%` : '10%',
            animationDuration: `${0.4 + Math.random() * 0.5}s`,
            animationDelay: `${i * 0.1}s`
          }}
        />
      ))}
    </div>
  );
};