import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MediaCard } from './MediaCard';
import { AniListMedia, TMDBMedia, WatchHistoryItem } from '../types';

interface MediaCarouselProps {
  title: string;
  items: (TMDBMedia | AniListMedia | WatchHistoryItem)[];
  mediaType?: 'movie' | 'tv' | 'anime';
  onNavigate: (path: string) => void;
  seeAllPath?: string;
  subtitle?: string;
}

export const MediaCarousel: React.FC<MediaCarouselProps> = ({
  title,
  items,
  mediaType,
  onNavigate,
  seeAllPath,
  subtitle,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  if (!items || items.length === 0) return null;

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const { scrollLeft, clientWidth } = scrollContainerRef.current;
      const scrollAmount = clientWidth * 0.75;
      scrollContainerRef.current.scrollTo({
        left: direction === 'left' ? scrollLeft - scrollAmount : scrollLeft + scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  return (
    <section className="relative my-8 sm:my-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Header Row */}
      <div className="flex items-end justify-between mb-4">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <span>{title}</span>
          </h2>
          {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-2">
          {seeAllPath && (
            <button
              onClick={() => onNavigate(seeAllPath)}
              className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 transition-colors mr-2"
            >
              See all &rarr;
            </button>
          )}

          {/* Navigation Arrows */}
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              onClick={() => scroll('left')}
              className="p-1.5 rounded-full bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition-colors active:scale-95"
              aria-label="Scroll left"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => scroll('right')}
              className="p-1.5 rounded-full bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition-colors active:scale-95"
              aria-label="Scroll right"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Carousel Track */}
      <div
        ref={scrollContainerRef}
        className="flex gap-4 sm:gap-5 overflow-x-auto scrollbar-none scroll-smooth pb-3 pt-1 -mx-4 px-4 sm:mx-0 sm:px-0"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {items.map((item, idx) => {
          const key = 'id' in item ? `${item.id}-${idx}` : idx;
          const hist = 'lastWatchedAt' in item ? (item as WatchHistoryItem) : undefined;
          return (
            <div
              key={key}
              className="flex-shrink-0 w-36 sm:w-44 md:w-48 lg:w-52 snap-start"
            >
              <MediaCard
                item={item}
                mediaType={mediaType}
                onNavigate={onNavigate}
                progress={hist?.progressPercent}
                seasonNumber={hist?.seasonNumber}
                episodeNumber={hist?.episodeNumber}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
};
