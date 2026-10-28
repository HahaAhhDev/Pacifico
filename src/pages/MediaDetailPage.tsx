import React, { useEffect, useState } from 'react';
import { MediaCarousel } from '../components/MediaCarousel';
import { VideoPlayerView } from '../components/VideoPlayerView';
import { useApp } from '../context/AppContext';
import { anilist } from '../services/anilist';
import { tmdb } from '../services/tmdb';
import { getSmartBackdropUrl, getSmartPosterUrl } from '../services/network';
import { AniListMedia, Credits, TMDBMedia, VideoItem } from '../types';
import {
  Bookmark,
  Calendar,
  Clock,
  Heart,
  Loader2,
  Play,
  Share2,
  Sparkles,
  Star,
  Users,
  Volume2,
} from 'lucide-react';
import { cn } from '../utils/cn';

interface MediaDetailPageProps {
  id: string | number;
  mediaType: 'movie' | 'tv' | 'anime';
  seasonNumber?: number;
  episodeNumber?: number;
  onNavigate: (path: string) => void;
}

export const MediaDetailPage: React.FC<MediaDetailPageProps> = ({
  id,
  mediaType,
  seasonNumber = 1,
  episodeNumber = 1,
  onNavigate,
}) => {
  const {
    isInWatchlist,
    addToWatchlist,
    removeFromWatchlist,
    isFavorite,
    toggleFavorite,
    openTrailer,
    showToast,
    settings,
  } = useApp();

  const [tmdbData, setTmdbData] = useState<TMDBMedia | null>(null);
  const [animeData, setAnimeData] = useState<AniListMedia | null>(null);
  const [credits, setCredits] = useState<Credits | null>(null);
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [recommendations, setRecommendations] = useState<TMDBMedia[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);

  // Fetch media details
  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    async function load() {
      try {
        if (mediaType === 'anime') {
          const anime = await anilist.getAnimeDetails(id);
          if (isMounted) setAnimeData(anime);
        } else if (mediaType === 'tv') {
          const [details, creds, vids, recs] = await Promise.allSettled([
            tmdb.getTVDetails(id),
            tmdb.getTVCredits(id),
            tmdb.getTVVideos(id),
            tmdb.getTVRecommendations(id),
          ]);
          if (isMounted) {
            if (details.status === 'fulfilled') setTmdbData(details.value);
            if (creds.status === 'fulfilled') setCredits(creds.value);
            if (vids.status === 'fulfilled') setVideos(vids.value);
            if (recs.status === 'fulfilled') setRecommendations(recs.value);
          }
        } else {
          const [details, creds, vids, recs] = await Promise.allSettled([
            tmdb.getMovieDetails(id),
            tmdb.getMovieCredits(id),
            tmdb.getMovieVideos(id),
            tmdb.getMovieRecommendations(id),
          ]);
          if (isMounted) {
            if (details.status === 'fulfilled') setTmdbData(details.value);
            if (creds.status === 'fulfilled') setCredits(creds.value);
            if (vids.status === 'fulfilled') setVideos(vids.value);
            if (recs.status === 'fulfilled') setRecommendations(recs.value);
          }
        }
      } catch (e) {
        console.error('Error fetching detail data', e);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    load();
    return () => {
      isMounted = false;
    };
  }, [id, mediaType]);

  if (loading) {
    return (
      <div className="min-h-screen pt-32 flex flex-col items-center justify-center text-cyan-400 gap-3">
        <Loader2 className="w-8 h-8 animate-spin" />
        <span className="text-sm font-semibold tracking-wide">Preparing Pacifico Cinema Stream...</span>
      </div>
    );
  }

  // Normalize details
  const isAnime = mediaType === 'anime';
  const title = isAnime ? anilist.getDisplayTitle(animeData || undefined) : tmdbData?.title || tmdbData?.name || 'Untitled';
  const overview = isAnime ? animeData?.description?.replace(/<[^>]*>?/gm, '') : tmdbData?.overview;
  const rating = isAnime ? (animeData?.averageScore ? animeData.averageScore / 10 : 0) : tmdbData?.vote_average || 0;
  const posterUrl = isAnime
    ? animeData?.coverImage?.large || animeData?.coverImage?.medium || ''
    : getSmartPosterUrl(tmdbData?.poster_path, settings.bandwidthMode);
  const backdropUrl = isAnime
    ? animeData?.bannerImage || ''
    : getSmartBackdropUrl(tmdbData?.backdrop_path, settings.bandwidthMode);
  const dateStr = isAnime ? anilist.getYear(animeData || undefined) : (tmdbData?.release_date || tmdbData?.first_air_date || '').substring(0, 4);
  const runtime = isAnime ? `${animeData?.duration || 24} min` : tmdbData?.runtime ? `${tmdbData.runtime} min` : null;
  const genresList = isAnime ? animeData?.genres : tmdbData?.genres?.map(g => g.name);

  const cardKey = `${mediaType}-${id}`;
  const inWatchlist = isInWatchlist(cardKey);
  const isFav = isFavorite(cardKey);

  const handleWatchlistToggle = () => {
    if (inWatchlist) {
      removeFromWatchlist(cardKey);
    } else {
      addToWatchlist({
        id: cardKey,
        mediaId: id,
        mediaType,
        title,
        poster: posterUrl,
        backdrop: backdropUrl,
        rating,
        releaseYear: dateStr,
      });
    }
  };

  const handleFavoriteToggle = () => {
    toggleFavorite({
      id: cardKey,
      mediaId: id,
      mediaType,
      title,
      poster: posterUrl,
      backdrop: backdropUrl,
      rating,
      releaseYear: dateStr,
    });
  };

  const handleTrailer = () => {
    if (isAnime && animeData?.trailer?.id) {
      openTrailer(animeData.trailer.id, `${title} - Official Trailer`);
    } else {
      const key = tmdb.extractTrailerKey(videos);
      if (key) {
        openTrailer(key, `${title} - Official Trailer`);
      } else {
        showToast('Trailer not available for this title.', 'info');
      }
    }
  };

  return (
    <div className="pt-20 pb-20 min-h-screen">
      {/* Stream Player View */}
      {isPlaying && (
        <div className="mb-10">
          <VideoPlayerView
            mediaId={id}
            mediaType={mediaType}
            title={title}
            poster={posterUrl}
            backdrop={backdropUrl}
            seasonNumber={seasonNumber}
            episodeNumber={episodeNumber}
            totalSeasons={tmdbData?.number_of_seasons || 1}
            totalEpisodes={isAnime ? animeData?.episodes || 24 : 24}
            onEpisodeChange={(s, e) => onNavigate(`/tv/${id}/season/${s}/episode/${e}`)}
            onAnimeEpisodeChange={e => onNavigate(`/anime/${id}/episode/${e}`)}
          />
        </div>
      )}

      {/* Main Details Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row gap-8 items-start">
          {/* Poster Card */}
          <div className="w-48 sm:w-60 md:w-64 rounded-2xl overflow-hidden border border-slate-800 shadow-2xl shrink-0 hidden md:block bg-slate-950">
            <img src={posterUrl} alt={title} className="w-full aspect-[2/3] object-cover" />
          </div>

          {/* Info Details */}
          <div className="flex-1 flex flex-col gap-4">
            {/* Title & Badges */}
            <div>
              <div className="flex items-center gap-2.5 flex-wrap mb-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  {mediaType === 'tv' ? 'TV Series' : mediaType === 'anime' ? 'Anime' : 'Movie'}
                </span>

                {rating > 0 && (
                  <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    <Star className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
                    {rating.toFixed(1)}
                  </span>
                )}

                {dateStr && (
                  <span className="flex items-center gap-1 text-xs font-semibold text-slate-300 bg-slate-900 px-2.5 py-0.5 rounded-full border border-slate-800">
                    <Calendar className="w-3 h-3 text-slate-400" />
                    {dateStr}
                  </span>
                )}

                {runtime && (
                  <span className="flex items-center gap-1 text-xs font-semibold text-slate-300 bg-slate-900 px-2.5 py-0.5 rounded-full border border-slate-800">
                    <Clock className="w-3 h-3 text-slate-400" />
                    {runtime}
                  </span>
                )}
              </div>

              <h1 className="font-display text-2xl sm:text-4xl font-black text-white tracking-tight">
                {title}
              </h1>

              {tmdbData?.tagline && (
                <p className="text-xs sm:text-sm italic text-cyan-400/80 mt-1">
                  &ldquo;{tmdbData.tagline}&rdquo;
                </p>
              )}
            </div>

            {/* Action Bar */}
            <div className="flex items-center gap-3 flex-wrap py-2 border-y border-slate-800/80">
              <button
                onClick={handleWatchlistToggle}
                className={cn(
                  'flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition-all active:scale-95',
                  inWatchlist
                    ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white hover:border-slate-500'
                )}
              >
                <Bookmark className={cn('w-4 h-4', inWatchlist && 'fill-cyan-400')} />
                <span>{inWatchlist ? 'In Watchlist' : 'Add to Watchlist'}</span>
              </button>

              <button
                onClick={handleFavoriteToggle}
                className={cn(
                  'flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition-all active:scale-95',
                  isFav
                    ? 'bg-rose-500/20 border-rose-400 text-rose-300'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white hover:border-slate-500'
                )}
              >
                <Heart className={cn('w-4 h-4', isFav && 'fill-rose-400 text-rose-400')} />
                <span>{isFav ? 'Favorited' : 'Favorite'}</span>
              </button>

              <button
                onClick={handleTrailer}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white text-xs font-bold transition-all active:scale-95"
              >
                <Volume2 className="w-4 h-4 text-cyan-400" />
                <span>Trailer</span>
              </button>

              <button
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                  showToast('Direct stream link copied!', 'success');
                }}
                className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white transition-colors"
                title="Share stream link"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>

            {/* Genres */}
            {genresList && genresList.length > 0 && (
              <div className="flex items-center gap-1.5 flex-wrap">
                {genresList.map((g, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-900 text-slate-300 border border-slate-800"
                  >
                    {g}
                  </span>
                ))}
              </div>
            )}

            {/* Overview */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Overview
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed max-w-3xl">
                {overview || 'No synopsis available for this title.'}
              </p>
            </div>
          </div>
        </div>

        {/* Cast & Character Voices */}
        {credits?.cast && credits.cast.length > 0 && (
          <div className="mt-14">
            <h3 className="font-display text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-cyan-400" />
              <span>Top Cast & Characters</span>
            </h3>
            <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-none">
              {credits.cast.slice(0, 14).map(c => (
                <button
                  key={c.id}
                  onClick={() => onNavigate(`/person/${c.id}`)}
                  className="flex-shrink-0 w-28 text-left group focus:outline-none"
                >
                  <div className="w-28 h-36 rounded-xl overflow-hidden bg-slate-900 border border-slate-800 group-hover:border-cyan-500/50 transition-colors mb-2">
                    <img
                      src={tmdb.getProfileUrl(c.profile_path)}
                      alt={c.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  </div>
                  <div className="text-xs font-bold text-white group-hover:text-cyan-300 transition-colors truncate">
                    {c.name}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">{c.character}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Anime Character Voices (AniList) */}
        {isAnime && animeData?.characters?.edges && animeData.characters.edges.length > 0 && (
          <div className="mt-14">
            <h3 className="font-display text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-cyan-400" />
              <span>Characters & Voice Actors</span>
            </h3>
            <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-none">
              {animeData.characters.edges.map((edge, i) => {
                const char = edge.node;
                const va = edge.voiceActors?.[0];
                return (
                  <div
                    key={i}
                    className="flex-shrink-0 w-32 p-2 rounded-xl bg-slate-900/60 border border-slate-800"
                  >
                    <img
                      src={char.image?.medium || char.image?.large}
                      alt={char.name.full}
                      className="w-full h-32 object-cover rounded-lg mb-2"
                    />
                    <div className="text-xs font-bold text-white truncate">{char.name.full}</div>
                    {va && (
                      <div className="text-[10px] text-cyan-400 truncate mt-0.5">
                        VA: {va.name.full}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Recommendations */}
        {recommendations.length > 0 && (
          <div className="mt-16">
            <MediaCarousel
              title="You May Also Like"
              subtitle="Titles frequently watched alongside this production"
              items={recommendations}
              mediaType={mediaType as any}
              onNavigate={onNavigate}
            />
          </div>
        )}
      </div>
    </div>
  );
};
