import React, { useRef, useState } from 'react';
import { MediaCard } from '../components/MediaCard';
import { useApp } from '../context/AppContext';
import { storage } from '../services/storage';
import {
  Clock,
  Download,
  Film,
  Heart,
  History,
  Sparkles,
  Trash2,
  Tv,
  Upload,
  Waves,
} from 'lucide-react';
import { cn } from '../utils/cn';

interface VaultPageProps {
  onNavigate: (path: string) => void;
}

export const VaultPage: React.FC<VaultPageProps> = ({ onNavigate }) => {
  const {
    history,
    watchlist,
    favorites,
    clearHistory,
    stats,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'watchlist' | 'history' | 'favorites'>('watchlist');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const json = storage.exportAllData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pacifico-vault-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Vault exported to JSON', 'success');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = ev => {
      const text = ev.target?.result as string;
      if (text) {
        if (storage.importAllData(text)) {
          showToast('Vault restored successfully!', 'success');
        } else {
          showToast('Failed to parse backup JSON', 'error');
        }
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="pt-24 pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-wider mb-2">
            <Heart className="w-4 h-4" />
            <span>Personal Collection & History</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            The Pacific Vault
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-xl">
            Everything you save and stream is stored strictly in your browser. Zero tracking, zero remote database, 100% private.
          </p>
        </div>

        {/* Portability / Backup Buttons */}
        <div className="flex items-center gap-2 self-start md:self-auto">
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold transition-colors"
            title="Download backup file"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>Export</span>
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold transition-colors"
            title="Restore from backup file"
          >
            <Upload className="w-3.5 h-3.5 text-cyan-400" />
            <span>Import</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImport}
            className="hidden"
          />
        </div>
      </div>

      {/* Stats Dashboard Banner */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-8">
        <div className="p-4 rounded-2xl bg-[#070f22]/90 border border-slate-800 flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-cyan-950/60 text-cyan-400 border border-cyan-800/40">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-black text-white">{stats.estimatedHours}h</div>
            <div className="text-[11px] text-slate-400 font-medium">Estimated Streamed</div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#070f22]/90 border border-slate-800 flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-blue-950/60 text-blue-400 border border-blue-800/40">
            <Heart className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-black text-white">{watchlist.length}</div>
            <div className="text-[11px] text-slate-400 font-medium">In Watchlist</div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#070f22]/90 border border-slate-800 flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-rose-950/60 text-rose-400 border border-rose-800/40">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-black text-white">{favorites.length}</div>
            <div className="text-[11px] text-slate-400 font-medium">Favorites</div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#070f22]/90 border border-slate-800 flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-emerald-950/60 text-emerald-400 border border-emerald-800/40">
            <History className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-black text-white">{history.length}</div>
            <div className="text-[11px] text-slate-400 font-medium">Titles Watched</div>
          </div>
        </div>
      </div>

      {/* Vault Tabs */}
      <div className="flex items-center justify-between border-b border-slate-800 mb-8 pb-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('watchlist')}
            className={cn(
              'px-4 py-2 rounded-xl text-xs font-bold transition-all',
              activeTab === 'watchlist'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-white'
            )}
          >
            Watchlist ({watchlist.length})
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={cn(
              'px-4 py-2 rounded-xl text-xs font-bold transition-all',
              activeTab === 'history'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-white'
            )}
          >
            Continue Watching ({history.length})
          </button>
          <button
            onClick={() => setActiveTab('favorites')}
            className={cn(
              'px-4 py-2 rounded-xl text-xs font-bold transition-all',
              activeTab === 'favorites'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-white'
            )}
          >
            Favorites ({favorites.length})
          </button>
        </div>

        {activeTab === 'history' && history.length > 0 && (
          <button
            onClick={() => {
              if (confirm('Clear all watch history?')) clearHistory();
            }}
            className="flex items-center gap-1.5 text-xs text-rose-400 hover:text-rose-300 font-medium transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Clear History</span>
          </button>
        )}
      </div>

      {/* Tab Content */}
      {activeTab === 'watchlist' && (
        <>
          {watchlist.length === 0 ? (
            <div className="py-20 text-center text-slate-400">
              <p className="text-base font-semibold">Your Watchlist is empty.</p>
              <p className="text-xs text-slate-500 mt-1">
                Browse movies, TV series, or anime and tap the bookmark icon to save titles here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5">
              {watchlist.map(item => (
                <MediaCard
                  key={item.id}
                  item={{
                    id: item.mediaId as any,
                    title: item.title,
                    poster_path: item.poster,
                    backdrop_path: item.backdrop,
                    vote_average: item.rating,
                    release_date: item.releaseYear,
                    media_type: item.mediaType === 'anime' ? 'movie' : (item.mediaType as any),
                  } as any}
                  mediaType={item.mediaType}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          )}
        </>
      )}

      {activeTab === 'history' && (
        <>
          {history.length === 0 ? (
            <div className="py-20 text-center text-slate-400">
              <p className="text-base font-semibold">No streaming history yet.</p>
              <p className="text-xs text-slate-500 mt-1">
                Titles you watch will automatically save here so you can continue effortlessly.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5">
              {history.map(item => (
                <MediaCard
                  key={item.id}
                  item={item}
                  mediaType={item.mediaType}
                  onNavigate={onNavigate}
                  progress={item.progressPercent}
                  seasonNumber={item.seasonNumber}
                  episodeNumber={item.episodeNumber}
                />
              ))}
            </div>
          )}
        </>
      )}

      {activeTab === 'favorites' && (
        <>
          {favorites.length === 0 ? (
            <div className="py-20 text-center text-slate-400">
              <p className="text-base font-semibold">No favorites designated yet.</p>
              <p className="text-xs text-slate-500 mt-1">
                Mark your absolute all-time favorites to build your personal cinema hall of fame.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5">
              {favorites.map(item => (
                <MediaCard
                  key={item.id}
                  item={{
                    id: item.mediaId as any,
                    title: item.title,
                    poster_path: item.poster,
                    backdrop_path: item.backdrop,
                    vote_average: item.rating,
                    release_date: item.releaseYear,
                    media_type: item.mediaType === 'anime' ? 'movie' : (item.mediaType as any),
                  } as any}
                  mediaType={item.mediaType}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};
