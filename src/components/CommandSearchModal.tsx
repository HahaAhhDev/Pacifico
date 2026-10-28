import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { tmdb } from '../services/tmdb';
import { anilist } from '../services/anilist';
import { AniListMedia, TMDBMedia } from '../types';
import { Film, Loader2, Search, Star, Tv, User, Waves, X } from 'lucide-react';
import { cn } from '../utils/cn';

interface CommandSearchModalProps {
  onNavigate: (path: string) => void;
}

export const CommandSearchModal: React.FC<CommandSearchModalProps> = ({ onNavigate }) => {
  const { searchModalOpen, setSearchModalOpen } = useApp();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<{
    movies: TMDBMedia[];
    tv: TMDBMedia[];
    anime: AniListMedia[];
    people: any[];
  }>({
    movies: [],
    tv: [],
    anime: [],
    people: [],
  });

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchModalOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
      setResults({ movies: [], tv: [], anime: [], people: [] });
    }
  }, [searchModalOpen]);

  useEffect(() => {
    if (!query.trim()) {
      setResults({ movies: [], tv: [], anime: [], people: [] });
      setLoading(false);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const [multiData, animeData] = await Promise.allSettled([
          tmdb.searchMulti(query),
          anilist.searchAnime(query, 1, 6),
        ]);

        const tmdbResults = multiData.status === 'fulfilled' ? multiData.value : [];
        const animeResults = animeData.status === 'fulfilled' ? animeData.value : [];

        const movies = tmdbResults.filter(r => r.media_type === 'movie').slice(0, 5);
        const tv = tmdbResults.filter(r => r.media_type === 'tv').slice(0, 5);
        const people = tmdbResults.filter(r => r.media_type === 'person').slice(0, 3);

        setResults({
          movies,
          tv,
          anime: animeResults.slice(0, 5),
          people,
        });
      } catch (e) {
        console.error('Search error', e);
      } finally {
        setLoading(false);
      }
    }, 280);

    return () => clearTimeout(timer);
  }, [query]);

  if (!searchModalOpen) return null;

  const handleSelect = (path: string) => {
    setSearchModalOpen(false);
    onNavigate(path);
  };

  const hasAnyResults =
    results.movies.length > 0 ||
    results.tv.length > 0 ||
    results.anime.length > 0 ||
    results.people.length > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="fixed inset-0 -z-10"
        onClick={() => setSearchModalOpen(false)}
      />

      <div className="relative w-full max-w-2xl bg-[#081024] rounded-2xl border border-cyan-500/30 shadow-2xl shadow-cyan-950/80 overflow-hidden flex flex-col max-h-[80vh]">
        {/* Search Input Bar */}
        <div className="relative flex items-center px-4 py-3.5 border-b border-slate-800 bg-[#060c1d]">
          <Search className="w-5 h-5 text-cyan-400 mr-3 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search movies, TV series, anime, directors, actors..."
            className="w-full bg-transparent text-white placeholder-slate-400 text-sm sm:text-base outline-none font-medium"
          />
          {loading && <Loader2 className="w-4 h-4 text-cyan-400 animate-spin mr-2 shrink-0" />}
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 rounded-full text-slate-400 hover:text-white mr-1"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <kbd className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-mono bg-slate-800 text-slate-400 rounded border border-slate-700">
            ESC
          </kbd>
        </div>

        {/* Results Body */}
        <div className="overflow-y-auto p-4 flex flex-col gap-5 scrollbar-thin">
          {!query.trim() && (
            <div className="py-12 text-center text-slate-500 text-xs sm:text-sm">
              Type to instantly search across millions of movies, TV shows, and anime.
            </div>
          )}

          {query.trim() && !loading && !hasAnyResults && (
            <div className="py-12 text-center text-slate-400 text-xs sm:text-sm">
              No results found for &ldquo;<span className="text-white">{query}</span>&rdquo;.
            </div>
          )}

          {/* Movies Results */}
          {results.movies.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-400 mb-2 px-1">
                <Film className="w-3.5 h-3.5" />
                <span>Movies</span>
              </div>
              <div className="flex flex-col gap-1.5">
                {results.movies.map(movie => (
                  <button
                    key={movie.id}
                    onClick={() => handleSelect(`/movie/${movie.id}`)}
                    className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-800/80 transition-colors text-left group"
                  >
                    <img
                      src={tmdb.getImageUrl(movie.poster_path, 'w300')}
                      alt={movie.title || 'Movie'}
                      className="w-10 h-14 object-cover rounded-lg bg-slate-900 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-semibold text-white group-hover:text-cyan-300 transition-colors truncate">
                        {movie.title}
                      </h4>
                      <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                        <span>{(movie.release_date || '').substring(0, 4) || 'Movie'}</span>
                        {movie.vote_average > 0 && (
                          <span className="flex items-center gap-1 text-amber-400">
                            <Star className="w-3 h-3 fill-amber-400" />
                            {movie.vote_average.toFixed(1)}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* TV Shows Results */}
          {results.tv.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-400 mb-2 px-1">
                <Tv className="w-3.5 h-3.5" />
                <span>TV Shows</span>
              </div>
              <div className="flex flex-col gap-1.5">
                {results.tv.map(tv => (
                  <button
                    key={tv.id}
                    onClick={() => handleSelect(`/tv/${tv.id}`)}
                    className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-800/80 transition-colors text-left group"
                  >
                    <img
                      src={tmdb.getImageUrl(tv.poster_path, 'w300')}
                      alt={tv.name || 'TV Show'}
                      className="w-10 h-14 object-cover rounded-lg bg-slate-900 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-semibold text-white group-hover:text-cyan-300 transition-colors truncate">
                        {tv.name}
                      </h4>
                      <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                        <span>{(tv.first_air_date || '').substring(0, 4) || 'TV'}</span>
                        {tv.vote_average > 0 && (
                          <span className="flex items-center gap-1 text-amber-400">
                            <Star className="w-3 h-3 fill-amber-400" />
                            {tv.vote_average.toFixed(1)}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Anime Results */}
          {results.anime.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-400 mb-2 px-1">
                <Waves className="w-3.5 h-3.5" />
                <span>Anime</span>
              </div>
              <div className="flex flex-col gap-1.5">
                {results.anime.map(anime => (
                  <button
                    key={anime.id}
                    onClick={() => handleSelect(`/anime/${anime.id}`)}
                    className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-800/80 transition-colors text-left group"
                  >
                    <img
                      src={anime.coverImage?.medium || anime.coverImage?.large}
                      alt={anilist.getDisplayTitle(anime)}
                      className="w-10 h-14 object-cover rounded-lg bg-slate-900 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-semibold text-white group-hover:text-cyan-300 transition-colors truncate">
                        {anilist.getDisplayTitle(anime)}
                      </h4>
                      <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                        <span>{anilist.getYear(anime) || 'Anime'}</span>
                        {anime.averageScore && (
                          <span className="flex items-center gap-1 text-amber-400">
                            <Star className="w-3 h-3 fill-amber-400" />
                            {(anime.averageScore / 10).toFixed(1)}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* People / Actors Results */}
          {results.people.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-400 mb-2 px-1">
                <User className="w-3.5 h-3.5" />
                <span>People & Cast</span>
              </div>
              <div className="flex flex-col gap-1.5">
                {results.people.map(person => (
                  <button
                    key={person.id}
                    onClick={() => handleSelect(`/person/${person.id}`)}
                    className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-800/80 transition-colors text-left group"
                  >
                    <img
                      src={tmdb.getProfileUrl(person.profile_path)}
                      alt={person.name}
                      className="w-10 h-10 object-cover rounded-full bg-slate-900 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-semibold text-white group-hover:text-cyan-300 transition-colors truncate">
                        {person.name}
                      </h4>
                      <span className="text-xs text-slate-400">
                        {person.known_for_department || 'Actor'}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="px-4 py-2.5 bg-slate-900/60 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
          <span>Tip: Press ESC to exit or click outside</span>
          <button
            onClick={() => {
              setSearchModalOpen(false);
              onNavigate(`/search?q=${encodeURIComponent(query)}`);
            }}
            className="text-cyan-400 hover:text-cyan-300 font-semibold"
          >
            Full Search Page &rarr;
          </button>
        </div>
      </div>
    </div>
  );
};
