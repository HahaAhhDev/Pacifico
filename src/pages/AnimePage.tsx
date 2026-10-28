import React, { useEffect, useState } from 'react';
import { MediaCard } from '../components/MediaCard';
import { anilist } from '../services/anilist';
import { AniListMedia } from '../types';
import { Loader2, Search, Sparkles, Waves } from 'lucide-react';
import { cn } from '../utils/cn';

interface AnimePageProps {
  onNavigate: (path: string) => void;
}

export const AnimePage: React.FC<AnimePageProps> = ({ onNavigate }) => {
  const [category, setCategory] = useState<'trending' | 'popular' | 'top_rated'>('trending');
  const [searchQuery, setSearchQuery] = useState('');
  const [animeList, setAnimeList] = useState<AniListMedia[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    async function fetchAnime() {
      try {
        if (searchQuery.trim()) {
          const results = await anilist.searchAnime(searchQuery, page, 24);
          if (isMounted) {
            setAnimeList(page === 1 ? results : prev => [...prev, ...results]);
            setHasMore(results.length >= 24);
          }
        } else {
          let res: { media: AniListMedia[]; hasNextPage: boolean };
          if (category === 'trending') {
            res = await anilist.getTrendingAnime(page, 24);
          } else if (category === 'popular') {
            res = await anilist.getPopularAnime(page, 24);
          } else {
            res = await anilist.getTopRatedAnime(page, 24);
          }

          if (isMounted) {
            setAnimeList(page === 1 ? res.media : prev => [...prev, ...res.media]);
            setHasMore(res.hasNextPage);
          }
        }
      } catch (e) {
        console.error('Anime fetch error', e);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    const timer = setTimeout(fetchAnime, searchQuery ? 300 : 0);
    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [category, searchQuery, page]);

  return (
    <div className="pt-24 pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-wider mb-2">
            <Waves className="w-4 h-4" />
            <span>Powered by AniList GraphQL</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Anime Realm
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-xl">
            Stream Japanese anime with full Sub & English Dub support, episode catalogs, and character voice actor directories.
          </p>
        </div>

        {/* Categories */}
        <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-slate-900/80 border border-slate-800 self-start md:self-auto overflow-x-auto max-w-full">
          {[
            { id: 'trending', label: 'Trending' },
            { id: 'popular', label: 'All-Time Popular' },
            { id: 'top_rated', label: 'Top Rated' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => {
                setSearchQuery('');
                setCategory(tab.id as any);
                setPage(1);
              }}
              className={cn(
                'px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0',
                category === tab.id && !searchQuery
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-white'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Anime Search Bar */}
      <div className="relative mb-8 max-w-md">
        <Search className="w-4 h-4 text-cyan-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={e => {
            setSearchQuery(e.target.value);
            setPage(1);
          }}
          placeholder="Filter anime titles (e.g. Solo Leveling, Bleach, Frieren)..."
          className="w-full bg-slate-900/80 border border-slate-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-500 transition-colors"
        />
      </div>

      {/* Anime Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5">
        {animeList.map(anime => (
          <MediaCard
            key={anime.id}
            item={anime}
            mediaType="anime"
            onNavigate={onNavigate}
          />
        ))}
      </div>

      {/* Loading */}
      {loading && (
        <div className="py-16 flex items-center justify-center text-cyan-400 gap-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-sm font-medium">Summoning anime catalog...</span>
        </div>
      )}

      {/* Load More */}
      {!loading && hasMore && (
        <div className="mt-12 text-center">
          <button
            onClick={() => setPage(p => p + 1)}
            className="px-6 py-2.5 rounded-full bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-cyan-500/50 text-white text-xs font-bold transition-all shadow-lg active:scale-95"
          >
            Load More Anime
          </button>
        </div>
      )}
    </div>
  );
};
