import React, { useEffect, useState } from 'react';
import { MediaCard } from '../components/MediaCard';
import { tmdb } from '../services/tmdb';
import { Genre, TMDBMedia } from '../types';
import { Compass, Filter, Loader2, RotateCcw, Sliders, Star } from 'lucide-react';
import { cn } from '../utils/cn';

interface DiscoverPageProps {
  onNavigate: (path: string) => void;
}

export const DiscoverPage: React.FC<DiscoverPageProps> = ({ onNavigate }) => {
  const [mediaType, setMediaType] = useState<'movie' | 'tv'>('movie');
  const [genres, setGenres] = useState<Genre[]>([]);
  const [selectedGenre, setSelectedGenre] = useState<number | string>('');
  const [selectedYear, setSelectedYear] = useState<string>('');
  const [minRating, setMinRating] = useState<number>(0);
  const [sortBy, setSortBy] = useState<string>('popularity.desc');
  const [results, setResults] = useState<TMDBMedia[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Load genres when mediaType changes
  useEffect(() => {
    tmdb.getGenres(mediaType).then(setGenres).catch(console.error);
    setSelectedGenre('');
    setPage(1);
  }, [mediaType]);

  // Query discover endpoint
  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    async function query() {
      try {
        const res = await tmdb.discoverMedia(mediaType, {
          genre: selectedGenre || undefined,
          year: selectedYear || undefined,
          minRating: minRating > 0 ? minRating : undefined,
          sortBy,
          page,
        });

        if (isMounted) {
          if (page === 1) {
            setResults(res.results);
          } else {
            setResults(prev => [...prev, ...res.results]);
          }
          setTotalPages(res.totalPages);
        }
      } catch (e) {
        console.error(e);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    query();
    return () => {
      isMounted = false;
    };
  }, [mediaType, selectedGenre, selectedYear, minRating, sortBy, page]);

  const handleResetFilters = () => {
    setSelectedGenre('');
    setSelectedYear('');
    setMinRating(0);
    setSortBy('popularity.desc');
    setPage(1);
  };

  const years = ['2026', '2025', '2024', '2023', '2022', '2021', '2020', '2019', '2018', '2015', '2010', '2000'];

  return (
    <div className="pt-24 pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-wider mb-2">
          <Compass className="w-4 h-4" />
          <span>Interactive Discover Matrix</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Discover & Filter
        </h1>
        <p className="text-sm text-slate-400 mt-1 max-w-xl">
          Zero-in on exactly what you want to watch with multi-criteria filters by genre, release era, rating, and sort algorithms.
        </p>
      </div>

      {/* Control Panel / Filter Matrix */}
      <div className="p-5 sm:p-6 rounded-3xl bg-[#070f22]/90 border border-slate-800 shadow-xl mb-10 space-y-5">
        {/* Row 1: Media Type & Sort */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
          {/* Media Type Toggle */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-900 border border-slate-700/80">
            <button
              onClick={() => setMediaType('movie')}
              className={cn(
                'px-4 py-1.5 rounded-lg text-xs font-bold transition-all',
                mediaType === 'movie'
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              )}
            >
              Movies
            </button>
            <button
              onClick={() => setMediaType('tv')}
              className={cn(
                'px-4 py-1.5 rounded-lg text-xs font-bold transition-all',
                mediaType === 'tv'
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              )}
            >
              TV Shows
            </button>
          </div>

          {/* Sort By Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-semibold">Sort:</span>
            <select
              value={sortBy}
              onChange={e => {
                setSortBy(e.target.value);
                setPage(1);
              }}
              className="bg-slate-900 border border-slate-700 text-white text-xs font-bold rounded-xl px-3 py-1.5 outline-none focus:border-cyan-400 cursor-pointer"
            >
              <option value="popularity.desc">Most Popular</option>
              <option value="vote_average.desc">Highest Rated</option>
              <option value="primary_release_date.desc">Release Date (Newest)</option>
              <option value="vote_count.desc">Most Voted</option>
            </select>

            <button
              onClick={handleResetFilters}
              className="p-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-400 hover:text-white transition-colors"
              title="Reset all filters"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Row 2: Genre Pills */}
        <div>
          <div className="text-xs font-semibold text-slate-400 mb-2.5">Genre:</div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => {
                setSelectedGenre('');
                setPage(1);
              }}
              className={cn(
                'px-3 py-1 rounded-full text-xs font-semibold transition-all border',
                selectedGenre === ''
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white'
              )}
            >
              All
            </button>
            {genres.map(g => (
              <button
                key={g.id}
                onClick={() => {
                  setSelectedGenre(g.id);
                  setPage(1);
                }}
                className={cn(
                  'px-3 py-1 rounded-full text-xs font-semibold transition-all border',
                  selectedGenre === g.id
                    ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white'
                )}
              >
                {g.name}
              </button>
            ))}
          </div>
        </div>

        {/* Row 3: Year & Rating */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {/* Year selector */}
          <div>
            <div className="text-xs font-semibold text-slate-400 mb-2">Release Year:</div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                onClick={() => {
                  setSelectedYear('');
                  setPage(1);
                }}
                className={cn(
                  'px-2.5 py-1 rounded-lg text-xs font-medium border',
                  selectedYear === ''
                    ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                )}
              >
                Any
              </button>
              {years.map(yr => (
                <button
                  key={yr}
                  onClick={() => {
                    setSelectedYear(yr);
                    setPage(1);
                  }}
                  className={cn(
                    'px-2.5 py-1 rounded-lg text-xs font-medium border',
                    selectedYear === yr
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                  )}
                >
                  {yr}
                </button>
              ))}
            </div>
          </div>

          {/* Rating filter */}
          <div>
            <div className="text-xs font-semibold text-slate-400 mb-2">Minimum TMDB Score:</div>
            <div className="flex items-center gap-2">
              {[
                { label: 'Any', value: 0 },
                { label: '★ 6.0+', value: 6 },
                { label: '★ 7.0+', value: 7 },
                { label: '★ 8.0+', value: 8 },
              ].map(opt => (
                <button
                  key={opt.value}
                  onClick={() => {
                    setMinRating(opt.value);
                    setPage(1);
                  }}
                  className={cn(
                    'px-3 py-1 rounded-lg text-xs font-semibold border transition-all',
                    minRating === opt.value
                      ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Results Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5">
        {results.map(item => (
          <MediaCard
            key={item.id}
            item={item}
            mediaType={mediaType}
            onNavigate={onNavigate}
          />
        ))}
      </div>

      {/* Loading */}
      {loading && (
        <div className="py-16 flex items-center justify-center text-cyan-400 gap-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-sm font-medium">Filtering catalog...</span>
        </div>
      )}

      {/* Empty State */}
      {!loading && results.length === 0 && (
        <div className="py-20 text-center text-slate-400">
          <p className="text-base font-semibold">No titles matched your filter combination.</p>
          <button
            onClick={handleResetFilters}
            className="mt-3 text-xs text-cyan-400 hover:underline font-bold"
          >
            Clear filters and reset
          </button>
        </div>
      )}

      {/* Load More */}
      {!loading && page < totalPages && (
        <div className="mt-12 text-center">
          <button
            onClick={() => setPage(p => p + 1)}
            className="px-6 py-2.5 rounded-full bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-cyan-500/50 text-white text-xs font-bold transition-all shadow-lg active:scale-95"
          >
            Load Next Page ({page} of {totalPages})
          </button>
        </div>
      )}
    </div>
  );
};
