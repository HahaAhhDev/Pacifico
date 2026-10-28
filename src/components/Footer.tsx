import React from 'react';
import { Waves } from 'lucide-react';

interface FooterProps {
  onNavigate: (path: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="mt-20 border-t border-slate-800/80 bg-[#030814] text-slate-400 text-xs py-12 px-4 sm:px-6 lg:px-8 pb-24 md:pb-12">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        {/* Brand & Overview */}
        <div className="flex flex-col gap-3 max-w-sm">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg overflow-hidden border border-cyan-500/30 bg-[#08142c] p-0.5 shadow-md shadow-cyan-500/20">
              <img src="icon.svg" alt="Pacifico" className="w-full h-full object-contain" />
            </div>
            <span className="font-display font-black text-lg text-white tracking-tight">
              PACIFICO
            </span>
          </div>
          <p className="text-slate-400 text-xs leading-relaxed">
            High-fidelity oceanic cinema & anime streamer. Fully static, ad-resistant, multi-source streaming hub powered by TMDB and AniList.
          </p>
          <p className="text-[11px] text-slate-500">
            Disclaimer: Pacifico does not host, upload, or store any media files on its servers. All streams are embedded via third-party web services.
          </p>
        </div>

        {/* Quick Nav Links */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-8">
          <div>
            <h4 className="font-semibold text-white uppercase tracking-wider text-[11px] mb-3 text-cyan-400">
              Explore
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button onClick={() => onNavigate('/')} className="hover:text-cyan-300 transition-colors">
                  Home Spotlight
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/movies')} className="hover:text-cyan-300 transition-colors">
                  Top Movies
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/tv')} className="hover:text-cyan-300 transition-colors">
                  Trending Series
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/anime')} className="hover:text-cyan-300 transition-colors">
                  Anime Hub
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white uppercase tracking-wider text-[11px] mb-3 text-cyan-400">
              Vault
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button onClick={() => onNavigate('/vault')} className="hover:text-cyan-300 transition-colors">
                  My Watchlist
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/vault')} className="hover:text-cyan-300 transition-colors">
                  Continue Watching
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/discover')} className="hover:text-cyan-300 transition-colors">
                  Discover Matrix
                </button>
              </li>
            </ul>
          </div>

          <div className="col-span-2 sm:col-span-1">
            <h4 className="font-semibold text-white uppercase tracking-wider text-[11px] mb-3 text-cyan-400">
              Shortcuts
            </h4>
            <ul className="space-y-1.5 text-[11px] text-slate-400">
              <li className="flex items-center justify-between gap-2">
                <span>Search</span>
                <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 font-mono text-[10px]">
                  ⌘K or /
                </kbd>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span>Close modal</span>
                <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 font-mono text-[10px]">
                  ESC
                </kbd>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-10 pt-6 border-t border-slate-800/60 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 gap-2">
        <span>&copy; {new Date().getFullYear()} Pacifico Cinema. All rights reserved.</span>
        <span className="text-cyan-400/80">Static &bull; Fast &bull; Oceanic</span>
      </div>
    </footer>
  );
};
