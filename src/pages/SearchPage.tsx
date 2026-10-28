import React, { useEffect, useState } from 'react';
import { MediaCard } from '../components/MediaCard';
import { anilist } from '../services/anilist';
import { tmdb } from '../services/tmdb';
import { AniListMedia, TMDBMedia } from '../types';
import { Film, Loader2, Search, Tv, Waves, X } from 'lucide-react';
import { cn } from '../utils/cn';

interface SearchPageProps {
  initialQuery?: string;
  onNavigate: (path: string) => void;
}

export const SearchPage: React.FC<SearchPageProps> = ({ initialQuery = '', onNavigate }) => {
  const [query, setQuery] = useState(initialQuery);
  const [filter, setFilter] = useState<'all' | 'movie' | 'tv' | 'anime'>('all');
  const [loading, setLoading] = useState(false);
  const [movies, setMovies] = useState<TMDBMedia[]>([]);
  const [tvShows, setTvShows] = useState<TMDBMedia[]>([]);
  const [anime, setAnime] = useState<AniListMedia[]>([]);

  useEffect(() => {
    if (!query.trim()) {
      setMovies([]);
      setTvShows([]);
      setAnime([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const [multiData, animeData] = await Promise.allSettled([
          tmdb.searchMulti(query),
          anilist.searchAnime(query, 1, 20),
        ]);

        const tmdbResults = multiData.status === 'fulfilled' ? multiData.value : [];
        const animeResults = animeData.status === 'fulfilled' ? animeData.value : [];

        setMovies(tmdbResults.filter(r => r.media_type === 'movie'));
        setTvShows(tmdbResults.filter(r => r.media_type === 'tv'));
        setAnime(animeResults);
      } catch (e) {
        console.error('Search query error', e);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  // Aggregate results based on selected filter
  const displayedItems = [
    ...(filter === 'all' || filter === 'movie' ? movies : []),
    ...(filter === 'all' || filter === 'tv' ? tvShows : []),
    ...(filter === 'all' || filter === 'anime' ? anime : []),
  ];

  return (
    <div className="pt-24 pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-screen">
      {/* Header & Big Search Input */}
      <div className="max-w-2xl mx-auto mb-10 text-center">
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-4">
          Universal Search
        </h1>
        <div className="relative">
          <Search className="w-5 h-5 text-cyan-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Type a title, series, actor, or anime..."
            className="w-full bg-[#070f22] border border-cyan-500/30 rounded-2xl pl-12 pr-12 py-3.5 text-sm sm:text-base text-white placeholder-slate-400 outline-none focus:border-cyan-400 shadow-xl focus:shadow-cyan-950/50 transition-all"
            autoFocus
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filter Pills */}
        <div className="flex items-center justify-center gap-2 mt-4">
          {[
            { id: 'all', label: `All (${movies.length + tvShows.length + anime.length})` },
            { id: 'movie', label: `Movies (${movies.length})` },
            { id: 'tv', label: `TV (${tvShows.length})` },
            { id: 'anime', label: `Anime (${anime.length})` },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id as any)}
              className={cn(
                'px-3.5 py-1 rounded-full text-xs font-semibold transition-all border',
                filter === tab.id
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="py-20 flex items-center justify-center text-cyan-400 gap-2">
          <Loader2 className="w-6 h-6 animate-spin" />
          <span className="text-sm font-semibold">Searching multi-catalog...</span>
        </div>
      )}

      {/* Results grid */}
      {!loading && query.trim() && displayedItems.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5">
          {displayedItems.map((item, idx) => (
            <MediaCard
              key={'id' in item ? `${item.id}-${idx}` : idx}
              item={item}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && query.trim() && displayedItems.length === 0 && (
        <div className="py-20 text-center text-slate-400">
          <p className="text-base font-semibold">
            No matches found for &ldquo;<span className="text-white">{query}</span>&rdquo;.
          </p>
          <p className="text-xs text-slate-500 mt-1">Try checking your spelling or searching for a different keyword.</p>
        </div>
      )}
    </div>
  );
};
