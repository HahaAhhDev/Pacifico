import { AppSettings, ThemeColor, WatchHistoryItem, WatchlistItem } from '../types';

const STORAGE_KEYS = {
  HISTORY: 'pacifico_watch_history',
  WATCHLIST: 'pacifico_watchlist',
  FAVORITES: 'pacifico_favorites',
  SETTINGS: 'pacifico_app_settings',
  PLAYER: 'pacifico_player_preference',
};

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'pacific',
  defaultServer: 'videasy',
  customTmdbApiKey: '',
  bandwidthMode: 'auto',
  tvMode: false,
  autoPlayNext: true,
  autoSkipIntro: true,
  showAdultContent: false,
  ambientGlow: true,
};

export const storage = {
  // Watch History
  getHistory: (): WatchHistoryItem[] => {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.HISTORY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  saveHistoryItem: (item: Omit<WatchHistoryItem, 'lastWatchedAt'> & { lastWatchedAt?: number }) => {
    try {
      const list = storage.getHistory();
      const updated: WatchHistoryItem = {
        ...item,
        lastWatchedAt: item.lastWatchedAt || Date.now(),
      };
      // Remove any existing entry for this item
      const filtered = list.filter(h => h.id !== item.id);
      filtered.unshift(updated);
      // Keep up to 60 recent items
      const truncated = filtered.slice(0, 60);
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(truncated));
      window.dispatchEvent(new Event('pacifico_history_updated'));
      return truncated;
    } catch (e) {
      console.error('Failed to save watch history', e);
      return [];
    }
  },

  removeHistoryItem: (id: string) => {
    try {
      const list = storage.getHistory().filter(h => h.id !== id);
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(list));
      window.dispatchEvent(new Event('pacifico_history_updated'));
      return list;
    } catch {
      return [];
    }
  },

  clearHistory: () => {
    localStorage.removeItem(STORAGE_KEYS.HISTORY);
    window.dispatchEvent(new Event('pacifico_history_updated'));
  },

  // Watchlist
  getWatchlist: (): WatchlistItem[] => {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.WATCHLIST);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  addToWatchlist: (item: Omit<WatchlistItem, 'addedAt'>) => {
    try {
      const list = storage.getWatchlist();
      if (list.some(w => w.id === item.id)) return list;
      const updated: WatchlistItem = { ...item, addedAt: Date.now() };
      list.unshift(updated);
      localStorage.setItem(STORAGE_KEYS.WATCHLIST, JSON.stringify(list));
      window.dispatchEvent(new Event('pacifico_watchlist_updated'));
      return list;
    } catch {
      return [];
    }
  },

  removeFromWatchlist: (id: string) => {
    try {
      const list = storage.getWatchlist().filter(w => w.id !== id);
      localStorage.setItem(STORAGE_KEYS.WATCHLIST, JSON.stringify(list));
      window.dispatchEvent(new Event('pacifico_watchlist_updated'));
      return list;
    } catch {
      return [];
    }
  },

  isInWatchlist: (id: string): boolean => {
    return storage.getWatchlist().some(w => w.id === id);
  },

  // Favorites
  getFavorites: (): WatchlistItem[] => {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.FAVORITES);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  toggleFavorite: (item: Omit<WatchlistItem, 'addedAt'>): boolean => {
    try {
      const list = storage.getFavorites();
      const exists = list.some(f => f.id === item.id);
      let updated: WatchlistItem[];
      if (exists) {
        updated = list.filter(f => f.id !== item.id);
      } else {
        updated = [{ ...item, addedAt: Date.now() }, ...list];
      }
      localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(updated));
      window.dispatchEvent(new Event('pacifico_favorites_updated'));
      return !exists;
    } catch {
      return false;
    }
  },

  isFavorite: (id: string): boolean => {
    return storage.getFavorites().some(f => f.id === id);
  },

  // Settings
  getSettings: (): AppSettings => {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      return data ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  },

  saveSettings: (settings: Partial<AppSettings>): AppSettings => {
    try {
      const current = storage.getSettings();
      const updated = { ...current, ...settings };
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated));
      if (settings.theme) {
        document.documentElement.setAttribute('data-theme', settings.theme);
      }
      window.dispatchEvent(new Event('pacifico_settings_updated'));
      return updated;
    } catch {
      return DEFAULT_SETTINGS;
    }
  },

  // Export / Import
  exportAllData: (): string => {
    const data = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      history: storage.getHistory(),
      watchlist: storage.getWatchlist(),
      favorites: storage.getFavorites(),
      settings: storage.getSettings(),
    };
    return JSON.stringify(data, null, 2);
  },

  importAllData: (jsonStr: string): boolean => {
    try {
      const data = JSON.parse(jsonStr);
      if (data.history && Array.isArray(data.history)) {
        localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(data.history));
      }
      if (data.watchlist && Array.isArray(data.watchlist)) {
        localStorage.setItem(STORAGE_KEYS.WATCHLIST, JSON.stringify(data.watchlist));
      }
      if (data.favorites && Array.isArray(data.favorites)) {
        localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(data.favorites));
      }
      if (data.settings && typeof data.settings === 'object') {
        localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(data.settings));
      }
      window.dispatchEvent(new Event('pacifico_history_updated'));
      window.dispatchEvent(new Event('pacifico_watchlist_updated'));
      window.dispatchEvent(new Event('pacifico_favorites_updated'));
      window.dispatchEvent(new Event('pacifico_settings_updated'));
      return true;
    } catch (e) {
      console.error('Import failed', e);
      return false;
    }
  },

  // Stats calculation
  getStats: () => {
    const history = storage.getHistory();
    const watchlist = storage.getWatchlist();
    const favorites = storage.getFavorites();

    const moviesWatched = history.filter(h => h.mediaType === 'movie').length;
    const tvWatched = history.filter(h => h.mediaType === 'tv').length;
    const animeWatched = history.filter(h => h.mediaType === 'anime').length;

    // Estimate watched hours (approx 2h per movie, 45m per tv, 24m per anime)
    const totalMinutes = moviesWatched * 115 + tvWatched * 45 + animeWatched * 24;
    const hours = Math.round(totalMinutes / 60);

    return {
      totalWatched: history.length,
      moviesWatched,
      tvWatched,
      animeWatched,
      estimatedHours: hours,
      watchlistCount: watchlist.length,
      favoritesCount: favorites.length,
    };
  },
};
