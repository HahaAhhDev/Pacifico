import React from 'react';
import { useApp } from '../context/AppContext';
import { tmdb } from '../services/tmdb';
import { anilist } from '../services/anilist';
import { getSmartPosterUrl } from '../services/network';
import { AniListMedia, TMDBMedia, WatchHistoryItem } from '../types';
import { Bookmark, Film, Play, Star, Tv, Waves } from 'lucide-react';
import { cn } from '../utils/cn';

interface MediaCardProps {
  item: TMDBMedia | AniListMedia | WatchHistoryItem;
  mediaType?: 'movie' | 'tv' | 'anime';
  onNavigate: (path: string) => void;
  progress?: number;
  seasonNumber?: number;
  episodeNumber?: number;
}

export const MediaCard: React.FC<MediaCardProps> = ({
  item,
  mediaType: propType,
  onNavigate,
  progress,
  seasonNumber,
  episodeNumber,
}) => {
  const { isInWatchlist, addToWatchlist, removeFromWatchlist, settings } = useApp();

  // Determine media details based on data source
  const isAniList = 'title' in item && typeof item.title === 'object' && item.title !== null && ('romaji' in item.title || 'english' in item.title);
  const isHistory = 'lastWatchedAt' in item;

  let id: number | string;
  let title = 'Untitled';
  let posterUrl: string;
  let rating = 0;
  let year = '';
  let resolvedType: 'movie' | 'tv' | 'anime' = propType || 'movie';

  if (isAniList) {
    const anime = item as AniListMedia;
    id = anime.id;
    title = anilist.getDisplayTitle(anime);
    posterUrl = anime.coverImage?.large || anime.coverImage?.medium || '';
    rating = anime.averageScore ? anime.averageScore / 10 : 0;
    year = anilist.getYear(anime);
    resolvedType = 'anime';
  } else if (isHistory) {
    const hist = item as WatchHistoryItem;
    id = hist.mediaId;
    title = hist.title;
    posterUrl = hist.poster || '';
    rating = 0;
    resolvedType = hist.mediaType;
  } else {
    const tmdbItem = item as TMDBMedia;
    id = tmdbItem.id;
    title = tmdbItem.title || tmdbItem.name || 'Untitled';
    posterUrl = getSmartPosterUrl(tmdbItem.poster_path, settings.bandwidthMode);
    rating = tmdbItem.vote_average || 0;
    const dateStr = tmdbItem.release_date || tmdbItem.first_air_date;
    year = dateStr ? dateStr.substring(0, 4) : '';
    resolvedType = tmdbItem.media_type === 'tv' || tmdbItem.first_air_date ? 'tv' : 'movie';
    if (propType) resolvedType = propType;
  }

  const cardKey = `${resolvedType}-${id}`;
  const inWatchlist = isInWatchlist(cardKey);

  const handleCardClick = () => {
    if (resolvedType === 'anime') {
      if (episodeNumber) {
        onNavigate(`/anime/${id}/episode/${episodeNumber}`);
      } else {
        onNavigate(`/anime/${id}`);
      }
    } else if (resolvedType === 'tv') {
      if (seasonNumber && episodeNumber) {
        onNavigate(`/tv/${id}/season/${seasonNumber}/episode/${episodeNumber}`);
      } else {
        onNavigate(`/tv/${id}`);
      }
    } else {
      onNavigate(`/movie/${id}`);
    }
  };

  const handleWatchlistToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (inWatchlist) {
      removeFromWatchlist(cardKey);
    } else {
      addToWatchlist({
        id: cardKey,
        mediaId: id,
        mediaType: resolvedType,
        title,
        poster: posterUrl,
        backdrop: null,
        rating,
        releaseYear: year,
      });
    }
  };

  return (
    <div
      onClick={handleCardClick}
      tabIndex={0}
      onKeyDown={e => {
        if (e.key === 'Enter') handleCardClick();
      }}
      className={cn(
        'group relative flex flex-col rounded-2xl overflow-hidden bg-slate-900/40 border border-slate-800/80 hover:border-cyan-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-cyan-950/40 hover:-translate-y-1.5 cursor-pointer select-none focus:outline-none focus:ring-4 focus:ring-cyan-400 focus:scale-105',
        settings.tvMode && 'ring-2 ring-cyan-500/30'
      )}
    >
      {/* Poster Aspect Ratio Container */}
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-slate-950">
        <img
          src={posterUrl}
          alt={title}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={e => {
            (e.target as HTMLImageElement).src =
              'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=600&q=80';
          }}
        />

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
          {/* Type Badge */}
          <span className="flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider backdrop-blur-md bg-black/60 border border-white/10 text-cyan-300">
            {resolvedType === 'anime' ? (
              <Waves className="w-2.5 h-2.5" />
            ) : resolvedType === 'tv' ? (
              <Tv className="w-2.5 h-2.5" />
            ) : (
              <Film className="w-2.5 h-2.5" />
            )}
            {resolvedType}
          </span>

          {/* Rating Badge */}
          {rating > 0 && (
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold backdrop-blur-md bg-black/60 border border-amber-500/20 text-amber-400">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              {rating.toFixed(1)}
            </span>
          )}
        </div>

        {/* Hover Overlay with Action Buttons */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3 pointer-events-auto">
          <div className="flex items-center justify-between gap-2">
            <button
              onClick={handleCardClick}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-semibold shadow-lg shadow-cyan-500/30 transition-transform active:scale-95"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Watch</span>
            </button>

            <button
              onClick={handleWatchlistToggle}
              title={inWatchlist ? 'Remove from Watchlist' : 'Add to Watchlist'}
              className={cn(
                'p-2 rounded-xl backdrop-blur-md border transition-all active:scale-90',
                inWatchlist
                  ? 'bg-cyan-500/30 border-cyan-400 text-cyan-300'
                  : 'bg-black/60 border-white/20 text-slate-300 hover:text-white hover:border-white/40'
              )}
            >
              <Bookmark className={cn('w-4 h-4', inWatchlist && 'fill-cyan-400')} />
            </button>
          </div>
        </div>

        {/* Continue Watching Progress Bar */}
        {progress !== undefined && progress > 0 && (
          <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-slate-800">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 rounded-r-full"
              style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
            />
          </div>
        )}
      </div>

      {/* Card Info */}
      <div className="p-3 flex flex-col gap-1">
        <h3
          title={title}
          className="text-xs sm:text-sm font-semibold text-slate-100 group-hover:text-cyan-300 transition-colors line-clamp-1"
        >
          {title}
        </h3>
        <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium">
          <span>{year || '2025'}</span>
          {seasonNumber && episodeNumber ? (
            <span className="text-cyan-400 text-[10px] font-semibold">
              S{seasonNumber} E{episodeNumber}
            </span>
          ) : (
            <span className="capitalize text-slate-500">{resolvedType}</span>
          )}
        </div>
      </div>
    </div>
  );
};
