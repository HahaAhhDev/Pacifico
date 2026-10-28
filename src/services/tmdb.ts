import { Credits, Episode, Genre, PersonDetails, SeasonDetail, TMDBMedia, VideoItem } from '../types';

const BASE_URL = 'https://api.themoviedb.org/3';
const DEFAULT_API_KEY = 'cc21f5a42a6ebd44a66d427b32e8a924';

// Retrieve active API key (custom if set by user, else default)
export const getTmdbApiKey = (): string => {
  try {
    const custom = localStorage.getItem('pacifico_custom_tmdb_key');
    if (custom && custom.trim().length > 10) {
      return custom.trim();
    }
  } catch (e) {
    // ignore
  }
  return DEFAULT_API_KEY;
};

// Safe fetch wrapper with error handling and caching
const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

async function fetchFromTmdb<T>(endpoint: string, params: Record<string, string | number> = {}): Promise<T> {
  const apiKey = getTmdbApiKey();
  const queryParams = new URLSearchParams({
    api_key: apiKey,
    include_adult: 'false',
    language: 'en-US',
    ...Object.fromEntries(Object.entries(params).map(([k, v]) => [k, String(v)])),
  });

  const url = `${BASE_URL}${endpoint}?${queryParams.toString()}`;
  const cacheKey = url;

  // Check in-memory cache
  const cached = cache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data as T;
  }

  try {
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`TMDB error ${res.status}: ${res.statusText}`);
    }
    const data = await res.json();
    cache.set(cacheKey, { data, timestamp: Date.now() });
    return data;
  } catch (err) {
    console.error(`Failed to fetch from TMDB endpoint: ${endpoint}`, err);
    throw err;
  }
}

export const tmdb = {
  // Image URL helper
  getImageUrl: (
    path: string | null | undefined,
    size: 'w92' | 'w154' | 'w185' | 'w300' | 'w342' | 'w500' | 'w780' | 'w1280' | 'original' = 'w500'
  ): string => {
    if (!path) {
      return 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=600&q=80';
    }
    return `https://image.tmdb.org/t/p/${size}${path}`;
  },

  // Backdrops
  getBackdropUrl: (path: string | null | undefined, size: 'w780' | 'w1280' | 'original' = 'w1280'): string => {
    if (!path) {
      return 'https://images.unsplash.com/photo-1518173946687-a4c8a383392e?auto=format&fit=crop&w=1920&q=80';
    }
    return `https://image.tmdb.org/t/p/${size}${path}`;
  },

  // Profile avatar
  getProfileUrl: (path: string | null | undefined): string => {
    if (!path) {
      return 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80';
    }
    return `https://image.tmdb.org/t/p/w185${path}`;
  },

  // Trending
  getTrendingMovies: async (timeWindow: 'day' | 'week' = 'week', page = 1) => {
    const data = await fetchFromTmdb<{ results: TMDBMedia[]; total_pages: number }>(`/trending/movie/${timeWindow}`, { page });
    return data.results.map(m => ({ ...m, media_type: 'movie' as const }));
  },

  getTrendingTV: async (timeWindow: 'day' | 'week' = 'week', page = 1) => {
    const data = await fetchFromTmdb<{ results: TMDBMedia[]; total_pages: number }>(`/trending/tv/${timeWindow}`, { page });
    return data.results.map(m => ({ ...m, media_type: 'tv' as const }));
  },

  getTrendingAll: async (timeWindow: 'day' | 'week' = 'day', page = 1) => {
    const data = await fetchFromTmdb<{ results: TMDBMedia[]; total_pages: number }>(`/trending/all/${timeWindow}`, { page });
    return data.results.filter(m => m.media_type === 'movie' || m.media_type === 'tv');
  },

  // Movies
  getPopularMovies: async (page = 1) => {
    const data = await fetchFromTmdb<{ results: TMDBMedia[] }>('/movie/popular', { page });
    return data.results.map(m => ({ ...m, media_type: 'movie' as const }));
  },

  getTopRatedMovies: async (page = 1) => {
    const data = await fetchFromTmdb<{ results: TMDBMedia[] }>('/movie/top_rated', { page });
    return data.results.map(m => ({ ...m, media_type: 'movie' as const }));
  },

  getUpcomingMovies: async (page = 1) => {
    const data = await fetchFromTmdb<{ results: TMDBMedia[] }>('/movie/upcoming', { page });
    return data.results.map(m => ({ ...m, media_type: 'movie' as const }));
  },

  getNowPlayingMovies: async (page = 1) => {
    const data = await fetchFromTmdb<{ results: TMDBMedia[] }>('/movie/now_playing', { page });
    return data.results.map(m => ({ ...m, media_type: 'movie' as const }));
  },

  getMovieDetails: async (id: number | string): Promise<TMDBMedia> => {
    const data = await fetchFromTmdb<TMDBMedia>(`/movie/${id}`, {
      append_to_response: 'credits,videos,recommendations,similar',
    });
    return { ...data, media_type: 'movie' };
  },

  getMovieCredits: async (id: number | string): Promise<Credits> => {
    return fetchFromTmdb<Credits>(`/movie/${id}/credits`);
  },

  getMovieVideos: async (id: number | string): Promise<VideoItem[]> => {
    const data = await fetchFromTmdb<{ results: VideoItem[] }>(`/movie/${id}/videos`);
    return data.results || [];
  },

  getMovieRecommendations: async (id: number | string): Promise<TMDBMedia[]> => {
    const data = await fetchFromTmdb<{ results: TMDBMedia[] }>(`/movie/${id}/recommendations`);
    return data.results.map(m => ({ ...m, media_type: 'movie' as const }));
  },

  // TV Shows
  getPopularTV: async (page = 1) => {
    const data = await fetchFromTmdb<{ results: TMDBMedia[] }>('/tv/popular', { page });
    return data.results.map(m => ({ ...m, media_type: 'tv' as const }));
  },

  getTopRatedTV: async (page = 1) => {
    const data = await fetchFromTmdb<{ results: TMDBMedia[] }>('/tv/top_rated', { page });
    return data.results.map(m => ({ ...m, media_type: 'tv' as const }));
  },

  getAiringTodayTV: async (page = 1) => {
    const data = await fetchFromTmdb<{ results: TMDBMedia[] }>('/tv/airing_today', { page });
    return data.results.map(m => ({ ...m, media_type: 'tv' as const }));
  },

  getTVDetails: async (id: number | string): Promise<TMDBMedia> => {
    const data = await fetchFromTmdb<TMDBMedia>(`/tv/${id}`, {
      append_to_response: 'credits,videos,recommendations,similar',
    });
    return { ...data, media_type: 'tv' };
  },

  getTVSeasonDetails: async (id: number | string, seasonNumber: number): Promise<SeasonDetail> => {
    return fetchFromTmdb<SeasonDetail>(`/tv/${id}/season/${seasonNumber}`);
  },

  getTVCredits: async (id: number | string): Promise<Credits> => {
    return fetchFromTmdb<Credits>(`/tv/${id}/credits`);
  },

  getTVVideos: async (id: number | string): Promise<VideoItem[]> => {
    const data = await fetchFromTmdb<{ results: VideoItem[] }>(`/tv/${id}/videos`);
    return data.results || [];
  },

  getTVRecommendations: async (id: number | string): Promise<TMDBMedia[]> => {
    const data = await fetchFromTmdb<{ results: TMDBMedia[] }>(`/tv/${id}/recommendations`);
    return data.results.map(m => ({ ...m, media_type: 'tv' as const }));
  },

  // Search
  searchMulti: async (query: string, page = 1) => {
    if (!query.trim()) return [];
    const data = await fetchFromTmdb<{ results: any[] }>('/search/multi', { query, page });
    return data.results.filter(
      item => item.media_type === 'movie' || item.media_type === 'tv' || item.media_type === 'person'
    );
  },

  searchMovies: async (query: string, page = 1) => {
    if (!query.trim()) return [];
    const data = await fetchFromTmdb<{ results: TMDBMedia[] }>('/search/movie', { query, page });
    return data.results.map(m => ({ ...m, media_type: 'movie' as const }));
  },

  searchTV: async (query: string, page = 1) => {
    if (!query.trim()) return [];
    const data = await fetchFromTmdb<{ results: TMDBMedia[] }>('/search/tv', { query, page });
    return data.results.map(m => ({ ...m, media_type: 'tv' as const }));
  },

  // Discover & Filtering
  discoverMedia: async (type: 'movie' | 'tv', params: {
    genre?: number | string;
    year?: number | string;
    sortBy?: string;
    minRating?: number;
    page?: number;
  }) => {
    const endpoint = `/discover/${type}`;
    const queryParams: Record<string, string | number> = {
      page: params.page || 1,
      sort_by: params.sortBy || 'popularity.desc',
    };

    if (params.genre) {
      queryParams.with_genres = params.genre;
    }

    if (params.year) {
      if (type === 'movie') {
        queryParams.primary_release_year = params.year;
      } else {
        queryParams.first_air_date_year = params.year;
      }
    }

    if (params.minRating && params.minRating > 0) {
      queryParams['vote_average.gte'] = params.minRating;
      queryParams['vote_count.gte'] = 50; // Ensure quality results
    }

    const data = await fetchFromTmdb<{ results: TMDBMedia[]; total_pages: number; total_results: number }>(
      endpoint,
      queryParams
    );

    return {
      results: data.results.map(m => ({ ...m, media_type: type })),
      totalPages: data.total_pages,
      totalResults: data.total_results,
    };
  },

  // Genres
  getGenres: async (type: 'movie' | 'tv'): Promise<Genre[]> => {
    const data = await fetchFromTmdb<{ genres: Genre[] }>(`/genre/${type}/list`);
    return data.genres || [];
  },

  // Person Details
  getPersonDetails: async (id: number | string): Promise<PersonDetails> => {
    return fetchFromTmdb<PersonDetails>(`/person/${id}`, {
      append_to_response: 'combined_credits',
    });
  },

  // Helper to extract best official YouTube trailer
  extractTrailerKey: (videos: VideoItem[]): string | null => {
    if (!videos || !videos.length) return null;
    const trailer = videos.find(v => v.site === 'YouTube' && v.type === 'Trailer' && v.official)
      || videos.find(v => v.site === 'YouTube' && v.type === 'Trailer')
      || videos.find(v => v.site === 'YouTube' && v.type === 'Teaser')
      || videos.find(v => v.site === 'YouTube');
    return trailer ? trailer.key : null;
  }
};
