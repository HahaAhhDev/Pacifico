import { VideoServer } from '../types';

export const VIDEO_SERVERS: VideoServer[] = [
  {
    id: 'videasy',
    name: 'Videasy',
    badge: 'Fast HD',
    description: 'High-speed buffer with auto-next episode and custom player overlay.',
    isAdFree: false,
    quality: '1080p',
    recommendedForLowBandwidth: true,
    generateUrl: ({ tmdbId, seasonNumber, episodeNumber, mediaType }) => {
      const params = new URLSearchParams({
        color: '38bdf8',
        overlay: 'true',
        nextEpisode: 'true',
        autoplayNextEpisode: 'true',
        episodeSelector: 'true',
      });
      if (mediaType === 'movie' && tmdbId) {
        return `https://player.videasy.to/movie/${tmdbId}?${params.toString()}`;
      }
      if (mediaType === 'tv' && tmdbId && seasonNumber && episodeNumber) {
        return `https://player.videasy.to/tv/${tmdbId}/${seasonNumber}/${episodeNumber}?${params.toString()}`;
      }
      return `https://player.videasy.to/movie/${tmdbId}`;
    },
  },
  {
    id: 'vidsuper',
    name: 'VidSuper',
    badge: 'Ad-Light',
    description: 'Minimal ads with skip-intro and ultra crisp audio stream.',
    isAdFree: true,
    quality: '1080p',
    generateUrl: ({ tmdbId, seasonNumber, episodeNumber, mediaType }) => {
      const params = new URLSearchParams({
        color: '38bdf8',
        overlay: 'true',
        skip_intro: 'true',
        nextEpisode: 'true',
      });
      if (mediaType === 'movie' && tmdbId) {
        return `https://vidsuper.net/movie/${tmdbId}?${params.toString()}`;
      }
      if (mediaType === 'tv' && tmdbId && seasonNumber && episodeNumber) {
        return `https://vidsuper.net/tv/${tmdbId}/${seasonNumber}/${episodeNumber}?${params.toString()}`;
      }
      return `https://vidsuper.net/movie/${tmdbId}`;
    },
  },
  {
    id: 'vidlink',
    name: 'VidLink Pro',
    badge: 'Ultra 4K',
    description: 'Modern player interface with multi-audio, subtitle tracks and rapid loading.',
    isAdFree: false,
    quality: '4K',
    recommendedForLowBandwidth: true,
    generateUrl: ({ tmdbId, seasonNumber, episodeNumber, mediaType }) => {
      const params = new URLSearchParams({
        primaryColor: '38bdf8',
        secondaryColor: '0284c7',
        iconColor: '38bdf8',
        title: 'true',
        poster: 'true',
        nextbutton: 'true',
        autoplay: 'false',
      });
      if (mediaType === 'movie' && tmdbId) {
        return `https://vidlink.pro/movie/${tmdbId}?${params.toString()}`;
      }
      if (mediaType === 'tv' && tmdbId && seasonNumber && episodeNumber) {
        return `https://vidlink.pro/tv/${tmdbId}/${seasonNumber}/${episodeNumber}?${params.toString()}`;
      }
      return `https://vidlink.pro/movie/${tmdbId}`;
    },
  },
  {
    id: 'vidfun',
    name: 'VidFun',
    badge: 'Reliable',
    description: 'Ad-free multi-server cluster with Luna high-performance mirrors.',
    isAdFree: true,
    quality: '1080p',
    generateUrl: ({ tmdbId, seasonNumber, episodeNumber, mediaType }) => {
      const params = new URLSearchParams({
        color: '38bdf8',
        subtitle: 'en',
        cast: 'false',
        adverse: 'false',
        pauseOverlay: 'true',
        server: 'Luna',
      });
      if (mediaType === 'movie' && tmdbId) {
        return `https://vidfun.xyz/movie/${tmdbId}?${params.toString()}`;
      }
      if (mediaType === 'tv' && tmdbId && seasonNumber && episodeNumber) {
        return `https://vidfun.xyz/tv/${tmdbId}/${seasonNumber}/${episodeNumber}?${params.toString()}`;
      }
      return `https://vidfun.xyz/movie/${tmdbId}`;
    },
  },
  {
    id: 'cinesrc',
    name: 'CineSrc',
    badge: 'Backup',
    description: 'Rock-solid backup source with wide catalog availability for rare media.',
    isAdFree: false,
    quality: '1080p',
    generateUrl: ({ tmdbId, seasonNumber, episodeNumber, mediaType }) => {
      if (mediaType === 'movie' && tmdbId) {
        return `https://cinesrc.st/embed/movie/${tmdbId}`;
      }
      if (mediaType === 'tv' && tmdbId && seasonNumber && episodeNumber) {
        return `https://cinesrc.st/embed/tv/${tmdbId}?s=${seasonNumber}&e=${episodeNumber}`;
      }
      return `https://cinesrc.st/embed/movie/${tmdbId}`;
    },
  },
  {
    id: 'vidfast',
    name: 'VidFast',
    badge: 'Instant Play',
    description: 'Instant playback initiation with automated playlist sequencing.',
    isAdFree: false,
    quality: 'Auto',
    recommendedForLowBandwidth: true,
    generateUrl: ({ tmdbId, seasonNumber, episodeNumber, mediaType }) => {
      const params = new URLSearchParams({
        autoPlay: 'true',
        nextButton: 'true',
        autoNext: 'true',
        theme: '38bdf8',
        chromecast: 'false',
      });
      if (mediaType === 'movie' && tmdbId) {
        return `https://vidfast.pro/movie/${tmdbId}?${params.toString()}`;
      }
      if (mediaType === 'tv' && tmdbId && seasonNumber && episodeNumber) {
        return `https://vidfast.pro/tv/${tmdbId}/${seasonNumber}/${episodeNumber}?${params.toString()}`;
      }
      return `https://vidfast.pro/movie/${tmdbId}`;
    },
  },
  {
    id: 'vidsrc',
    name: 'VidSrc v2',
    badge: 'Classic',
    description: 'Comprehensive archival library with multiple fallback internal servers.',
    isAdFree: false,
    quality: '1080p',
    generateUrl: ({ tmdbId, seasonNumber, episodeNumber, mediaType }) => {
      if (mediaType === 'movie' && tmdbId) {
        return `https://vidsrc.cc/v2/embed/movie/${tmdbId}`;
      }
      if (mediaType === 'tv' && tmdbId && seasonNumber && episodeNumber) {
        return `https://vidsrc.cc/v2/embed/tv/${tmdbId}/${seasonNumber}/${episodeNumber}`;
      }
      return `https://vidsrc.cc/v2/embed/movie/${tmdbId}`;
    },
  },
  {
    id: 'vidnest',
    name: 'Vidnest Anime',
    badge: 'Anime Sub/Dub',
    description: 'Specialized high definition anime streaming engine supporting Sub & English Dub.',
    isAdFree: false,
    quality: '1080p',
    supportsAnime: true,
    generateUrl: ({ anilistId, episodeNumber = 1, isDub = false }) => {
      return `https://vidnest.fun/anime/${anilistId}/${episodeNumber}/${isDub ? 'dub' : 'sub'}`;
    },
  },
];

export const getDefaultServer = (mediaType: 'movie' | 'tv' | 'anime'): VideoServer => {
  if (mediaType === 'anime') {
    return VIDEO_SERVERS.find(s => s.id === 'vidnest') || VIDEO_SERVERS[0];
  }
  const saved = localStorage.getItem('pacifico_player_preference');
  if (saved) {
    const found = VIDEO_SERVERS.find(s => s.id === saved);
    if (found) return found;
  }
  return VIDEO_SERVERS[0]; // videasy
};
