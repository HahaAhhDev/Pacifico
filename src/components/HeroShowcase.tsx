import React, { useEffect, useState } from 'react';
import { Bookmark, Info, Play, Star, Volume2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { tmdb } from '../services/tmdb';
import { getSmartBackdropUrl, getSmartPosterUrl } from '../services/network';
import { TMDBMedia } from '../types';
import { cn } from '../utils/cn';

interface HeroShowcaseProps {
  items: TMDBMedia[];
  onNavigate: (path: string) => void;
}

export const HeroShowcase: React.FC<HeroShowcaseProps> = ({ items, onNavigate }) => {
  const { isInWatchlist, addToWatchlist, removeFromWatchlist, openTrailer, settings } = useApp();
  const [currentIndex, setCurrentIndex] = useState(0);

  const showcaseItems = items.slice(0, 6);
  const active = showcaseItems[currentIndex];

  useEffect(() => {
    if (showcaseItems.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % showcaseItems.length);
    }, 7500);
    return () => clearInterval(interval);
  }, [showcaseItems.length]);

  if (!active) return null;

  const id = active.id;
  const isTV = active.media_type === 'tv' || active.first_air_date !== undefined;
  const resolvedType = isTV ? 'tv' : 'movie';
  const title = active.title || active.name || 'Untitled';
  const year = (active.release_date || active.first_air_date || '').substring(0, 4);
  const rating = active.vote_average || 0;
  const backdropUrl = getSmartBackdropUrl(active.backdrop_path, settings.bandwidthMode);
  const cardKey = `${resolvedType}-${id}`;
  const inWatchlist = isInWatchlist(cardKey);

  const handleWatchNow = () => {
    onNavigate(`/${resolvedType}/${id}`);
  };

  const handleWatchlistToggle = () => {
    if (inWatchlist) {
      removeFromWatchlist(cardKey);
    } else {
      addToWatchlist({
        id: cardKey,
        mediaId: id,
        mediaType: resolvedType,
        title,
        poster: getSmartPosterUrl(active.poster_path, settings.bandwidthMode),
        backdrop: backdropUrl,
        rating,
        releaseYear: year,
      });
    }
  };

  const handleTrailerClick = async () => {
    try {
      const videos = isTV ? await tmdb.getTVVideos(id) : await tmdb.getMovieVideos(id);
      const trailerKey = tmdb.extractTrailerKey(videos);
      if (trailerKey) {
        openTrailer(trailerKey, `${title} - Official Trailer`);
      } else {
        alert('Trailer not available for this title.');
      }
    } catch {
      alert('Could not load trailer at this time.');
    }
  };

  return (
    <div className="relative w-full h-[65vh] sm:h-[75vh] lg:h-[82vh] overflow-hidden select-none bg-[#050a14]">
      {/* High-Resolution Backdrop Image */}
      <div className="absolute inset-0">
        <img
          key={active.id}
          src={backdropUrl}
          alt={title}
          className="w-full h-full object-cover object-top opacity-60 animate-in fade-in duration-1000 scale-100 transition-all"
        />
        {/* Cinematic Ocean Vignette and Gradients */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#050a14] via-[#050a14]/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050a14] via-[#050a14]/80 to-transparent w-full md:w-3/4" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#050a14] to-transparent" />
      </div>

      {/* Hero Content Information */}
      <div className="relative h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-end pb-12 sm:pb-16 z-10">
        <div className="max-w-2xl flex flex-col gap-3.5">
          {/* Metadata Badges */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              {resolvedType === 'tv' ? 'Series' : 'Movie'}
            </span>

            {rating > 0 && (
              <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                <Star className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
                {rating.toFixed(1)} TMDB
              </span>
            )}

            {year && (
              <span className="text-xs font-semibold text-slate-300 bg-slate-800/60 backdrop-blur-md px-2.5 py-0.5 rounded-full border border-slate-700/60">
                {year}
              </span>
            )}

            <span className="text-xs font-semibold text-cyan-400 bg-cyan-950/40 px-2.5 py-0.5 rounded-full border border-cyan-800/40">
              Ultra HD 4K
            </span>
          </div>

          {/* Title */}
          <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white line-clamp-2 leading-none drop-shadow-md">
            {title}
          </h1>

          {/* Overview summary */}
          <p className="text-sm sm:text-base text-slate-300/90 line-clamp-3 leading-relaxed drop-shadow font-normal max-w-xl">
            {active.overview || 'Experience this cinematic masterwork streamed in high definition on Pacifico.'}
          </p>

          {/* Action CTAs */}
          <div className="flex items-center gap-3 pt-2 flex-wrap">
            {/* Watch Now Button */}
            <button
              onClick={handleWatchNow}
              className="flex items-center gap-2.5 px-6 py-3 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-sm tracking-wide shadow-xl shadow-cyan-500/30 hover:shadow-cyan-400/50 transition-all duration-300 active:scale-95"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Watch Now</span>
            </button>

            {/* Trailer Button */}
            <button
              onClick={handleTrailerClick}
              className="flex items-center gap-2 px-5 py-3 rounded-full bg-slate-900/80 hover:bg-slate-800/90 text-slate-200 hover:text-white font-semibold text-sm border border-slate-700/80 backdrop-blur-md transition-all active:scale-95"
            >
              <Volume2 className="w-4 h-4 text-cyan-400" />
              <span>Trailer</span>
            </button>

            {/* Watchlist Button */}
            <button
              onClick={handleWatchlistToggle}
              className={cn(
                'flex items-center gap-2 px-4 py-3 rounded-full font-semibold text-sm border backdrop-blur-md transition-all active:scale-95',
                inWatchlist
                  ? 'bg-cyan-500/25 border-cyan-400 text-cyan-300'
                  : 'bg-slate-900/60 border-slate-700/80 text-slate-300 hover:text-white hover:border-slate-500'
              )}
            >
              <Bookmark className={cn('w-4 h-4', inWatchlist && 'fill-cyan-400')} />
              <span className="hidden sm:inline">{inWatchlist ? 'In Vault' : 'Watchlist'}</span>
            </button>

            {/* Details Button */}
            <button
              onClick={() => onNavigate(`/${resolvedType}/${id}`)}
              className="p-3 rounded-full bg-slate-900/60 hover:bg-slate-800 border border-slate-700/80 text-slate-300 hover:text-white backdrop-blur-md transition-all active:scale-95"
              title="More info"
            >
              <Info className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Carousel Slide Indicators */}
        <div className="absolute bottom-6 right-4 sm:right-6 lg:right-8 flex items-center gap-2">
          {showcaseItems.map((item, idx) => (
            <button
              key={item.id}
              onClick={() => setCurrentIndex(idx)}
              className={cn(
                'h-1.5 rounded-full transition-all duration-300',
                currentIndex === idx
                  ? 'w-8 bg-gradient-to-r from-cyan-400 to-blue-500'
                  : 'w-2 bg-slate-700 hover:bg-slate-500'
              )}
              aria-label={`Slide ${idx + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
