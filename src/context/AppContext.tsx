import React, { createContext, useContext, useEffect, useState } from 'react';
import { storage } from '../services/storage';
import { AppSettings, WatchHistoryItem, WatchlistItem } from '../types';

interface Toast {
  id: number;
  message: string;
  type: 'success' | 'info' | 'error';
}

interface AppContextType {
  history: WatchHistoryItem[];
  watchlist: WatchlistItem[];
  favorites: WatchlistItem[];
  settings: AppSettings;
  saveToHistory: (item: Omit<WatchHistoryItem, 'lastWatchedAt'>) => void;
  removeFromHistory: (id: string) => void;
  clearHistory: () => void;
  addToWatchlist: (item: Omit<WatchlistItem, 'addedAt'>) => void;
  removeFromWatchlist: (id: string) => void;
  isInWatchlist: (id: string) => boolean;
  toggleFavorite: (item: Omit<WatchlistItem, 'addedAt'>) => boolean;
  isFavorite: (id: string) => boolean;
  updateSettings: (partial: Partial<AppSettings>) => void;
  trailerModal: { isOpen: boolean; videoKey: string | null; title: string | null };
  openTrailer: (videoKey: string, title?: string) => void;
  closeTrailer: () => void;
  searchModalOpen: boolean;
  setSearchModalOpen: (open: boolean) => void;
  settingsModalOpen: boolean;
  setSettingsModalOpen: (open: boolean) => void;
  toasts: Toast[];
  showToast: (message: string, type?: 'success' | 'info' | 'error') => void;
  stats: ReturnType<typeof storage.getStats>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [history, setHistory] = useState<WatchHistoryItem[]>(storage.getHistory);
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>(storage.getWatchlist);
  const [favorites, setFavorites] = useState<WatchlistItem[]>(storage.getFavorites);
  const [settings, setSettings] = useState<AppSettings>(storage.getSettings);
  const [trailerModal, setTrailerModal] = useState<{ isOpen: boolean; videoKey: string | null; title: string | null }>({
    isOpen: false,
    videoKey: null,
    title: null,
  });
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Listen for storage events (multi-tab sync & instant updates)
  useEffect(() => {
    const handleHistory = () => setHistory(storage.getHistory());
    const handleWatchlist = () => setWatchlist(storage.getWatchlist());
    const handleFavorites = () => setFavorites(storage.getFavorites());
    const handleSettings = () => {
      const s = storage.getSettings();
      setSettings(s);
      document.documentElement.setAttribute('data-theme', s.theme);
    };

    // Initialize theme attribute
    document.documentElement.setAttribute('data-theme', settings.theme);

    window.addEventListener('pacifico_history_updated', handleHistory);
    window.addEventListener('pacifico_watchlist_updated', handleWatchlist);
    window.addEventListener('pacifico_favorites_updated', handleFavorites);
    window.addEventListener('pacifico_settings_updated', handleSettings);

    // Global keyboard shortcuts
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd/Ctrl + K to open search
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchModalOpen(prev => !prev);
      }
      // '/' to open search if not in input
      if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) {
        e.preventDefault();
        setSearchModalOpen(true);
      }
      // Escape to close modals
      if (e.key === 'Escape') {
        setSearchModalOpen(false);
        setSettingsModalOpen(false);
        setTrailerModal({ isOpen: false, videoKey: null, title: null });
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('pacifico_history_updated', handleHistory);
      window.removeEventListener('pacifico_watchlist_updated', handleWatchlist);
      window.removeEventListener('pacifico_favorites_updated', handleFavorites);
      window.removeEventListener('pacifico_settings_updated', handleSettings);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [settings.theme]);

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3200);
  };

  const saveToHistory = (item: Omit<WatchHistoryItem, 'lastWatchedAt'>) => {
    storage.saveHistoryItem(item);
  };

  const removeFromHistory = (id: string) => {
    storage.removeHistoryItem(id);
    showToast('Removed from watch history', 'info');
  };

  const clearHistory = () => {
    storage.clearHistory();
    showToast('Watch history cleared', 'info');
  };

  const addToWatchlist = (item: Omit<WatchlistItem, 'addedAt'>) => {
    storage.addToWatchlist(item);
    showToast(`Added "${item.title}" to Watchlist`, 'success');
  };

  const removeFromWatchlist = (id: string) => {
    storage.removeFromWatchlist(id);
    showToast('Removed from Watchlist', 'info');
  };

  const isInWatchlist = (id: string) => storage.isInWatchlist(id);

  const toggleFavorite = (item: Omit<WatchlistItem, 'addedAt'>): boolean => {
    const isNowFav = storage.toggleFavorite(item);
    showToast(
      isNowFav ? `Saved "${item.title}" to Favorites` : `Removed "${item.title}" from Favorites`,
      isNowFav ? 'success' : 'info'
    );
    return isNowFav;
  };

  const isFavorite = (id: string) => storage.isFavorite(id);

  const updateSettings = (partial: Partial<AppSettings>) => {
    const updated = storage.saveSettings(partial);
    setSettings(updated);
    showToast('Settings saved', 'success');
  };

  const openTrailer = (videoKey: string, title?: string) => {
    setTrailerModal({ isOpen: true, videoKey, title: title || 'Official Trailer' });
  };

  const closeTrailer = () => {
    setTrailerModal({ isOpen: false, videoKey: null, title: null });
  };

  const stats = storage.getStats();

  return (
    <AppContext.Provider
      value={{
        history,
        watchlist,
        favorites,
        settings,
        saveToHistory,
        removeFromHistory,
        clearHistory,
        addToWatchlist,
        removeFromWatchlist,
        isInWatchlist,
        toggleFavorite,
        isFavorite,
        updateSettings,
        trailerModal,
        openTrailer,
        closeTrailer,
        searchModalOpen,
        setSearchModalOpen,
        settingsModalOpen,
        setSettingsModalOpen,
        toasts,
        showToast,
        stats,
      }}
    >
      {children}

      {/* Floating Global Toasts */}
      <div className="fixed bottom-20 sm:bottom-6 right-6 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map(toast => (
          <div
            key={toast.id}
            className={`pointer-events-auto px-4 py-3 rounded-xl backdrop-blur-xl border shadow-2xl flex items-center gap-3 text-sm font-medium transition-all duration-300 animate-in fade-in slide-in-from-bottom-2 ${
              toast.type === 'success'
                ? 'bg-emerald-950/80 border-emerald-500/30 text-emerald-200 shadow-emerald-950/50'
                : toast.type === 'error'
                ? 'bg-rose-950/80 border-rose-500/30 text-rose-200 shadow-rose-950/50'
                : 'bg-slate-900/90 border-cyan-500/30 text-cyan-100 shadow-cyan-950/50'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                toast.type === 'success' ? 'bg-emerald-400' : toast.type === 'error' ? 'bg-rose-400' : 'bg-cyan-400'
              }`}
            />
            {toast.message}
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
