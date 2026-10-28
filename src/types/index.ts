export type MediaType = 'movie' | 'tv' | 'anime' | 'person';

export interface Genre {
  id: number;
  name: string;
}

export interface TMDBMedia {
  id: number;
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  media_type?: 'movie' | 'tv' | 'person';
  vote_average: number;
  vote_count: number;
  release_date?: string;
  first_air_date?: string;
  popularity: number;
  genre_ids?: number[];
  genres?: Genre[];
  runtime?: number;
  number_of_seasons?: number;
  number_of_episodes?: number;
  seasons?: SeasonSummary[];
  status?: string;
  tagline?: string;
  trailer?: string;
}

export interface SeasonSummary {
  id: number;
  name: string;
  overview: string;
  poster_path: string | null;
  season_number: number;
  episode_count: number;
  air_date: string;
}

export interface Episode {
  id: number;
  name: string;
  overview: string;
  vote_average: number;
  vote_count: number;
  air_date: string;
  episode_number: number;
  season_number: number;
  still_path: string | null;
  runtime?: number;
}

export interface SeasonDetail {
  id: number;
  _id: string;
  name: string;
  overview: string;
  poster_path: string | null;
  season_number: number;
  episodes: Episode[];
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
  known_for_department?: string;
  popularity?: number;
}

export interface CrewMember {
  id: number;
  name: string;
  job: string;
  department: string;
  profile_path: string | null;
}

export interface Credits {
  cast: CastMember[];
  crew: CrewMember[];
}

export interface VideoItem {
  id: string;
  key: string;
  name: string;
  site: string;
  size: number;
  type: string;
  official: boolean;
  published_at: string;
}

export interface PersonDetails {
  id: number;
  name: string;
  biography: string;
  birthday: string | null;
  deathday: string | null;
  place_of_birth: string | null;
  profile_path: string | null;
  known_for_department: string;
  combined_credits?: {
    cast: (TMDBMedia & { character?: string })[];
    crew: (TMDBMedia & { job?: string })[];
  };
}

// AniList Types
export interface AniListTitle {
  romaji?: string;
  english?: string;
  native?: string;
}

export interface AniListMedia {
  id: number;
  title: AniListTitle;
  description?: string;
  format: string;
  status: string;
  episodes?: number;
  duration?: number;
  season?: string;
  seasonYear?: number;
  averageScore?: number;
  popularity?: number;
  genres: string[];
  coverImage?: {
    large?: string;
    medium?: string;
    color?: string;
  };
  bannerImage?: string;
  startDate?: {
    year?: number;
    month?: number;
    day?: number;
  };
  studios?: {
    nodes: Array<{ id: number; name: string }>;
  };
  trailer?: {
    id: string;
    site: string;
    thumbnail?: string;
  };
  characters?: {
    edges: Array<{
      role: string;
      node: {
        id: number;
        name: { full: string; native?: string };
        image?: { large?: string; medium?: string };
      };
      voiceActors?: Array<{
        id: number;
        name: { full: string; native?: string };
        image?: { large?: string; medium?: string };
        language?: string;
      }>;
    }>;
  };
  recommendations?: {
    nodes: Array<{
      mediaRecommendation?: {
        id: number;
        title: AniListTitle;
        format: string;
        averageScore?: number;
        coverImage?: { large?: string; medium?: string };
      };
    }>;
  };
}

// Video Player Server
export interface VideoServer {
  id: string;
  name: string;
  badge: string;
  description: string;
  isAdFree: boolean;
  quality: '4K' | '1080p' | 'Auto';
  supportsAnime?: boolean;
  recommendedForLowBandwidth?: boolean;
  generateUrl: (params: {
    tmdbId?: number | string;
    anilistId?: number | string;
    mediaType: 'movie' | 'tv' | 'anime';
    seasonNumber?: number;
    episodeNumber?: number;
    isDub?: boolean;
  }) => string;
}

// Local Storage History & Watchlist
export interface WatchHistoryItem {
  id: string; // e.g. "movie-123" or "tv-456-s1-e2" or "anime-789-e1"
  mediaId: number | string;
  mediaType: 'movie' | 'tv' | 'anime';
  title: string;
  poster: string | null;
  backdrop: string | null;
  seasonNumber?: number;
  episodeNumber?: number;
  episodeName?: string;
  lastWatchedAt: number;
  progressPercent?: number; // 0 - 100
  durationMinutes?: number;
}

export interface WatchlistItem {
  id: string; // e.g. "movie-123"
  mediaId: number | string;
  mediaType: 'movie' | 'tv' | 'anime';
  title: string;
  poster: string | null;
  backdrop: string | null;
  rating: number;
  releaseYear?: string;
  genres?: string[];
  addedAt: number;
}

// App Settings & Theme
export type ThemeColor = 'pacific' | 'bioluminescent' | 'coral' | 'abyss' | 'obsidian';

export type BandwidthMode = 'auto' | 'eco' | 'high';

export interface AppSettings {
  theme: ThemeColor;
  defaultServer: string;
  customTmdbApiKey: string;
  bandwidthMode: BandwidthMode;
  tvMode: boolean;
  autoPlayNext: boolean;
  autoSkipIntro: boolean;
  showAdultContent: boolean;
  ambientGlow: boolean;
}
