import React, { useEffect, useState } from 'react';
import { MediaCard } from '../components/MediaCard';
import { tmdb } from '../services/tmdb';
import { Genre, TMDBMedia } from '../types';
import { Film, Filter, Loader2, Sparkles, TrendingUp } from 'lucide-react';
import { cn } from '../utils/cn';

interface MoviesPageProps {
  onNavigate: (path: string) => void;
}

export const MoviesPage: React.FC<MoviesPageProps> = ({ onNavigate }) => {
  const [category, setCategory] = useState<'trending' | 'popular' | 'top_rated' | 'upcoming'>('trending');
  const [genres, setGenres] = useState<Genre[]>([]);
  const [selectedGenre, setSelectedGenre] = useState<number | null>(null);
  const [movies, setMovies] = useState<TMDBMedia[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // Load genres
  useEffect(() => {
    tmdb.getGenres('movie').then(setGenres).catch(console.error);
  }, []);

  // Load movies
  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    async function fetchMovies() {
      try {
        let results: TMDBMedia[] = [];
        if (selectedGenre) {
          const res = await tmdb.discoverMedia('movie', {
            genre: selectedGenre,
            page,
            sortBy: category === 'top_rated' ? 'vote_average.desc' : 'popularity.desc',
          });
          results = res.results;
          setHasMore(page < res.totalPages);
        } else {
          if (category === 'trending') {
            results = await tmdb.getTrendingMovies('week', page);
          } else if (category === 'popular') {
            results = await tmdb.getPopularMovies(page);
          } else if (category === 'top_rated') {
            results = await tmdb.getTopRatedMovies(page);
          } else if (category === 'upcoming') {
            results = await tmdb.getUpcomingMovies(page);
          }
          setHasMore(results.length > 0);
        }

        if (isMounted) {
          if (page === 1) {
            setMovies(results);
          } else {
            setMovies(prev => [...prev, ...results]);
          }
        }
      } catch (e) {
        console.error(e);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchMovies();
    return () => {
      isMounted = false;
    };
  }, [category, selectedGenre, page]);

  return (
    <div className="pt-24 pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-wider mb-2">
            <Film className="w-4 h-4" />
            <span>Pacifico Cinema Vault</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Movies Explorer
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-xl">
            Stream full feature films in high definition across multiple servers with zero advertisements.
          </p>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-slate-900/80 border border-slate-800 self-start md:self-auto overflow-x-auto max-w-full">
          {[
            { id: 'trending', label: 'Trending' },
            { id: 'popular', label: 'Popular' },
            { id: 'top_rated', label: 'Top Rated' },
            { id: 'upcoming', label: 'Upcoming' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => {
                setCategory(tab.id as any);
                setPage(1);
              }}
              className={cn(
                'px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0',
                category === tab.id
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-white'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Genre Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 scrollbar-none">
        <button
          onClick={() => {
            setSelectedGenre(null);
            setPage(1);
          }}
          className={cn(
            'px-3.5 py-1.5 rounded-full text-xs font-semibold shrink-0 transition-all border',
            selectedGenre === null
              ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
              : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white'
          )}
        >
          All Genres
        </button>
        {genres.map(genre => (
          <button
            key={genre.id}
            onClick={() => {
              setSelectedGenre(genre.id);
              setPage(1);
            }}
            className={cn(
              'px-3.5 py-1.5 rounded-full text-xs font-semibold shrink-0 transition-all border',
              selectedGenre === genre.id
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white'
            )}
          >
            {genre.name}
          </button>
        ))}
      </div>

      {/* Movies Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5">
        {movies.map(movie => (
          <MediaCard
            key={movie.id}
            item={movie}
            mediaType="movie"
            onNavigate={onNavigate}
          />
        ))}
      </div>

      {/* Loading Indicator */}
      {loading && (
        <div className="py-16 flex items-center justify-center text-cyan-400 gap-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-sm font-medium">Fetching movies...</span>
        </div>
      )}

      {/* Load More Button */}
      {!loading && hasMore && (
        <div className="mt-12 text-center">
          <button
            onClick={() => setPage(p => p + 1)}
            className="px-6 py-2.5 rounded-full bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-cyan-500/50 text-white text-xs font-bold transition-all shadow-lg active:scale-95"
          >
            Load More Movies
          </button>
        </div>
      )}
    </div>
  );
};
