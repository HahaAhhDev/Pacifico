import React from 'react';
import { useApp } from '../context/AppContext';
import { X } from 'lucide-react';

export const TrailerModal: React.FC = () => {
  const { trailerModal, closeTrailer } = useApp();

  if (!trailerModal.isOpen || !trailerModal.videoKey) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="fixed inset-0 -z-10"
        onClick={closeTrailer}
      />

      <div className="relative w-full max-w-4xl bg-slate-950 rounded-2xl border border-cyan-500/30 overflow-hidden shadow-2xl shadow-cyan-950/60">
        {/* Header bar */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-slate-900/90 border-b border-slate-800">
          <h3 className="text-sm font-bold text-white tracking-wide truncate pr-4">
            {trailerModal.title || 'Official Trailer'}
          </h3>
          <button
            onClick={closeTrailer}
            className="p-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 16:9 Video Embed */}
        <div className="relative aspect-video w-full bg-black">
          <iframe
            src={`https://www.youtube.com/embed/${trailerModal.videoKey}?autoplay=1&rel=0&modestbranding=1`}
            title={trailerModal.title || 'YouTube trailer'}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 w-full h-full border-0"
          />
        </div>
      </div>
    </div>
  );
};
