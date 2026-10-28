import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { getDefaultServer, VIDEO_SERVERS } from '../services/servers';
import { tmdb } from '../services/tmdb';
import { Episode, SeasonDetail, VideoServer } from '../types';
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  Lightbulb,
  Maximize2,
  Minimize2,
  RefreshCw,
  Server,
  Share2,
  Sliders,
  Volume2,
} from 'lucide-react';
import { cn } from '../utils/cn';

interface VideoPlayerViewProps {
  mediaId: number | string;
  mediaType: 'movie' | 'tv' | 'anime';
  title: string;
  poster: string | null;
  backdrop: string | null;
  seasonNumber?: number;
  episodeNumber?: number;
  totalSeasons?: number;
  totalEpisodes?: number;
  onEpisodeChange?: (season: number, episode: number) => void;
  onAnimeEpisodeChange?: (episode: number) => void;
}

export const VideoPlayerView: React.FC<VideoPlayerViewProps> = ({
  mediaId,
  mediaType,
  title,
  poster,
  backdrop,
  seasonNumber = 1,
  episodeNumber = 1,
  totalSeasons = 1,
  totalEpisodes = 12,
  onEpisodeChange,
  onAnimeEpisodeChange,
}) => {
  const { saveToHistory, showToast, settings } = useApp();

  const [activeServer, setActiveServer] = useState<VideoServer>(() => getDefaultServer(mediaType));
  const [isDub, setIsDub] = useState(false);
  const [lightsOut, setLightsOut] = useState(false);
  const [theaterMode, setTheaterMode] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0); // for reload
  const [seasonsData, setSeasonsData] = useState<SeasonDetail | null>(null);
  const [loadingEpisodes, setLoadingEpisodes] = useState(false);
  const [selectedSeason, setSelectedSeason] = useState(seasonNumber);

  // Sync selected season if prop changes
  useEffect(() => {
    setSelectedSeason(seasonNumber);
  }, [seasonNumber]);

  // Load TV season episodes if TV show
  useEffect(() => {
    if (mediaType === 'tv') {
      setLoadingEpisodes(true);
      tmdb
        .getTVSeasonDetails(mediaId, selectedSeason)
        .then(data => setSeasonsData(data))
        .catch(err => console.error('Failed to load season details', err))
        .finally(() => setLoadingEpisodes(false));
    }
  }, [mediaId, mediaType, selectedSeason]);

  // Save progress to history
  useEffect(() => {
    saveToHistory({
      id:
        mediaType === 'tv'
          ? `tv-${mediaId}-s${seasonNumber}-e${episodeNumber}`
          : mediaType === 'anime'
          ? `anime-${mediaId}-e${episodeNumber}`
          : `movie-${mediaId}`,
      mediaId,
      mediaType,
      title,
      poster,
      backdrop,
      seasonNumber: mediaType === 'tv' ? seasonNumber : undefined,
      episodeNumber: mediaType !== 'movie' ? episodeNumber : undefined,
      progressPercent: 10,
    });
  }, [mediaId, mediaType, seasonNumber, episodeNumber, title, poster, backdrop]);

  // Generate embed URL
  const playerUrl = useMemo(() => {
    try {
      return activeServer.generateUrl({
        tmdbId: mediaType !== 'anime' ? mediaId : undefined,
        anilistId: mediaType === 'anime' ? mediaId : undefined,
        mediaType,
        seasonNumber: selectedSeason,
        episodeNumber,
        isDub,
      });
    } catch (e) {
      console.error('Error generating player URL', e);
      return '';
    }
  }, [activeServer, mediaId, mediaType, selectedSeason, episodeNumber, isDub]);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    showToast('Direct stream link copied to clipboard!', 'success');
  };

  const handleNextEpisode = () => {
    if (mediaType === 'tv' && seasonsData && onEpisodeChange) {
      if (episodeNumber < seasonsData.episodes.length) {
        onEpisodeChange(selectedSeason, episodeNumber + 1);
      } else if (selectedSeason < totalSeasons) {
        onEpisodeChange(selectedSeason + 1, 1);
      }
    } else if (mediaType === 'anime' && onAnimeEpisodeChange) {
      onAnimeEpisodeChange(episodeNumber + 1);
    }
  };

  const handlePrevEpisode = () => {
    if (mediaType === 'tv' && episodeNumber > 1 && onEpisodeChange) {
      onEpisodeChange(selectedSeason, episodeNumber - 1);
    } else if (mediaType === 'anime' && episodeNumber > 1 && onAnimeEpisodeChange) {
      onAnimeEpisodeChange(episodeNumber - 1);
    }
  };

  // Toggle fullscreen for player container
  const toggleFullscreen = () => {
    const el = document.getElementById('pacifico-player-container');
    if (!el) return;

    if (!document.fullscreenElement) {
      el.requestFullscreen?.()
        .then(() => setIsFullscreen(true))
        .catch(err => console.error(err));
    } else {
      document.exitFullscreen?.()
        .then(() => setIsFullscreen(false))
        .catch(err => console.error(err));
    }
  };

  const availableServers = VIDEO_SERVERS.filter(s =>
    mediaType === 'anime' ? s.supportsAnime || s.id === 'videasy' : !s.supportsAnime
  );

  return (
    <div
      className={cn(
        'relative transition-colors duration-500',
        lightsOut ? 'bg-black text-slate-300' : ''
      )}
    >
      {/* Lights out curtain */}
      {lightsOut && (
        <div
          className="fixed inset-0 bg-black/95 z-40 cursor-pointer backdrop-blur-sm"
          onClick={() => setLightsOut(false)}
          title="Click to turn lights back on"
        />
      )}

      <div
        className={cn(
          'mx-auto transition-all duration-300 z-40 relative',
          theaterMode ? 'max-w-[100vw] px-0' : 'max-w-7xl px-4 sm:px-6 lg:px-8'
        )}
      >
        {/* Player Container */}
        <div
          id="pacifico-player-container"
          className={cn(
            'relative bg-black rounded-2xl overflow-hidden border border-cyan-500/20 shadow-2xl shadow-cyan-950/60 aspect-video w-full transition-all',
            theaterMode && 'rounded-none border-x-0'
          )}
        >
          {/* Iframe Stream */}
          {playerUrl ? (
            <iframe
              key={`${playerUrl}-${key}`}
              src={playerUrl}
              title={`${title} stream player`}
              className="w-full h-full border-0 absolute inset-0"
              allowFullScreen
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-slate-400">
              Generating stream connection...
            </div>
          )}
        </div>

        {/* Player Controls Bar */}
        <div className="mt-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 py-3 px-4 rounded-2xl bg-[#081226]/80 border border-slate-800/80 backdrop-blur-lg">
          {/* Current Title & Episode info */}
          <div className="flex items-center gap-3">
            <div>
              <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                <span>{title}</span>
                {mediaType === 'tv' && (
                  <span className="text-cyan-400 text-xs font-semibold px-2 py-0.5 rounded-full bg-cyan-950/60 border border-cyan-800/40">
                    S{selectedSeason} E{episodeNumber}
                  </span>
                )}
                {mediaType === 'anime' && (
                  <span className="text-cyan-400 text-xs font-semibold px-2 py-0.5 rounded-full bg-cyan-950/60 border border-cyan-800/40">
                    Episode {episodeNumber}
                  </span>
                )}
              </h2>
              <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                <span className="text-cyan-300 font-medium">{activeServer.name}</span>
                <span>&bull;</span>
                <span>{activeServer.quality}</span>
                {activeServer.isAdFree && (
                  <>
                    <span>&bull;</span>
                    <span className="text-emerald-400 font-semibold">Ad-Free</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-2 flex-wrap self-end md:self-auto">
            {/* Anime Sub/Dub Toggle */}
            {mediaType === 'anime' && (
              <div className="flex items-center rounded-xl bg-slate-900 border border-slate-700 p-0.5 text-xs font-bold">
                <button
                  onClick={() => setIsDub(false)}
                  className={cn(
                    'px-2.5 py-1 rounded-lg transition-colors',
                    !isDub ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
                  )}
                >
                  SUB
                </button>
                <button
                  onClick={() => setIsDub(true)}
                  className={cn(
                    'px-2.5 py-1 rounded-lg transition-colors',
                    isDub ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
                  )}
                >
                  DUB
                </button>
              </div>
            )}

            {/* Next / Prev Episode buttons for TV or Anime */}
            {(mediaType === 'tv' || mediaType === 'anime') && (
              <div className="flex items-center gap-1">
                <button
                  onClick={handlePrevEpisode}
                  disabled={episodeNumber <= 1}
                  className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 disabled:opacity-40 border border-slate-800 text-slate-300 hover:text-white transition-colors"
                  title="Previous Episode"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={handleNextEpisode}
                  className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition-colors"
                  title="Next Episode"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Lights Out Toggle */}
            <button
              onClick={() => setLightsOut(prev => !prev)}
              className={cn(
                'p-2 rounded-xl border transition-colors',
                lightsOut
                  ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                  : 'bg-slate-900/80 hover:bg-slate-800 border-slate-800 text-slate-300 hover:text-white'
              )}
              title="Lights Out (Cinema Mode)"
            >
              <Lightbulb className="w-4 h-4" />
            </button>

            {/* Theater Mode Toggle */}
            <button
              onClick={() => setTheaterMode(prev => !prev)}
              className={cn(
                'p-2 rounded-xl border transition-colors',
                theaterMode
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                  : 'bg-slate-900/80 hover:bg-slate-800 border-slate-800 text-slate-300 hover:text-white'
              )}
              title="Theater Mode"
            >
              <Expand className="w-4 h-4" />
            </button>

            {/* Fullscreen Toggle */}
            <button
              onClick={toggleFullscreen}
              className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition-colors"
              title="Fullscreen"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            {/* Reload Stream */}
            <button
              onClick={() => setKey(k => k + 1)}
              className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition-colors"
              title="Reload Stream Player"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            {/* Share Link */}
            <button
              onClick={handleShare}
              className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition-colors"
              title="Share Stream URL"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Server Switcher Pill Bar */}
        <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 shrink-0 mr-1">
            <Server className="w-3.5 h-3.5 text-cyan-400" />
            <span>Servers:</span>
          </div>
          {availableServers.map(server => (
            <button
              key={server.id}
              onClick={() => {
                setActiveServer(server);
                showToast(`Switched streaming server to ${server.name}`, 'info');
              }}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition-all border',
                activeServer.id === server.id
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white border-cyan-400 shadow-md shadow-cyan-500/20'
                  : 'bg-slate-900/60 hover:bg-slate-800 text-slate-300 border-slate-800'
              )}
            >
              <span>{server.name}</span>
              {server.recommendedForLowBandwidth && (
                <span className="text-[9px] px-1 rounded bg-emerald-950/80 text-emerald-400 border border-emerald-500/30 font-bold">
                  1-3 MB/s
                </span>
              )}
              <span
                className={cn(
                  'text-[10px] px-1 rounded',
                  activeServer.id === server.id ? 'bg-black/30 text-white' : 'bg-slate-800 text-cyan-400'
                )}
              >
                {server.badge}
              </span>
            </button>
          ))}
        </div>

        {/* TV Show Season & Episode Explorer */}
        {mediaType === 'tv' && (
          <div className="mt-8 bg-[#070f22]/90 rounded-2xl border border-slate-800 p-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-5 pb-3 border-b border-slate-800">
              <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
                <span>Episodes</span>
                {seasonsData && (
                  <span className="text-xs font-medium text-slate-400">
                    ({seasonsData.episodes.length} episodes)
                  </span>
                )}
              </h3>

              {/* Season Selector Dropdown */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400 font-semibold">Season:</span>
                <select
                  value={selectedSeason}
                  onChange={e => {
                    const s = parseInt(e.target.value, 10);
                    setSelectedSeason(s);
                    if (onEpisodeChange) onEpisodeChange(s, 1);
                  }}
                  className="bg-slate-900 border border-slate-700 text-white text-xs font-bold rounded-xl px-3 py-1.5 outline-none focus:border-cyan-400 cursor-pointer"
                >
                  {Array.from({ length: totalSeasons }, (_, i) => i + 1).map(sNum => (
                    <option key={sNum} value={sNum}>
                      Season {sNum}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Episode Grid / List */}
            {loadingEpisodes ? (
              <div className="py-12 text-center text-slate-400 text-xs">
                Loading Season {selectedSeason} episodes...
              </div>
            ) : seasonsData?.episodes ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[500px] overflow-y-auto pr-2 scrollbar-thin">
                {seasonsData.episodes.map(ep => {
                  const isActive = episodeNumber === ep.episode_number;
                  return (
                    <button
                      key={ep.id}
                      onClick={() => onEpisodeChange && onEpisodeChange(selectedSeason, ep.episode_number)}
                      className={cn(
                        'flex items-start gap-3 p-3 rounded-xl border text-left transition-all group',
                        isActive
                          ? 'bg-cyan-950/40 border-cyan-500/70 shadow-lg shadow-cyan-950/50'
                          : 'bg-slate-900/50 border-slate-800/80 hover:border-slate-700 hover:bg-slate-800/50'
                      )}
                    >
                      {/* Episode Thumbnail */}
                      <div className="relative w-24 aspect-video rounded-lg overflow-hidden bg-slate-950 shrink-0">
                        <img
                          src={tmdb.getImageUrl(ep.still_path, 'w300')}
                          alt={ep.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          onError={e => {
                            (e.target as HTMLImageElement).src =
                              'https://images.unsplash.com/photo-1518173946687-a4c8a383392e?auto=format&fit=crop&w=300&q=80';
                          }}
                        />
                        <span className="absolute bottom-1 right-1 text-[9px] font-bold px-1 rounded bg-black/75 text-cyan-300">
                          E{ep.episode_number}
                        </span>
                      </div>

                      {/* Episode Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <h4
                            className={cn(
                              'text-xs font-bold truncate group-hover:text-cyan-300 transition-colors',
                              isActive ? 'text-cyan-300' : 'text-white'
                            )}
                          >
                            {ep.episode_number}. {ep.name || `Episode ${ep.episode_number}`}
                          </h4>
                        </div>
                        <p className="text-[11px] text-slate-400 line-clamp-2 mt-1">
                          {ep.overview || 'No description available for this episode.'}
                        </p>
                        {ep.air_date && (
                          <div className="text-[10px] text-slate-500 mt-1 font-medium">
                            {ep.air_date}
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>
        )}

        {/* Anime Episode Selector */}
        {mediaType === 'anime' && totalEpisodes > 1 && (
          <div className="mt-8 bg-[#070f22]/90 rounded-2xl border border-slate-800 p-5">
            <h3 className="font-display text-lg font-bold text-white mb-4">
              Episodes ({totalEpisodes})
            </h3>
            <div className="flex flex-wrap gap-2 max-h-60 overflow-y-auto pr-2 scrollbar-thin">
              {Array.from({ length: totalEpisodes }, (_, i) => i + 1).map(epNum => (
                <button
                  key={epNum}
                  onClick={() => onAnimeEpisodeChange && onAnimeEpisodeChange(epNum)}
                  className={cn(
                    'w-11 h-11 rounded-xl text-xs font-bold transition-all border flex items-center justify-center',
                    episodeNumber === epNum
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white border-cyan-400 shadow-md shadow-cyan-500/30'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-white hover:border-slate-700'
                  )}
                >
                  {epNum}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
