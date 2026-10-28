import { AniListMedia } from '../types';

const ANILIST_API_URL = 'https://graphql.anilist.co';
const CACHE_TTL = 15 * 60 * 1000; // 15 mins
const memoryCache = new Map<string, { data: any; timestamp: number }>();

function getCached<T>(key: string): T | null {
  const now = Date.now();
  const mem = memoryCache.get(key);
  if (mem && now - mem.timestamp < CACHE_TTL) {
    return mem.data as T;
  }
  try {
    const raw = localStorage.getItem(`pacifico_al_${key}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (now - parsed.timestamp < CACHE_TTL) {
        memoryCache.set(key, { data: parsed.data, timestamp: parsed.timestamp });
        return parsed.data as T;
      }
    }
  } catch (e) {
    // ignore
  }
  return null;
}

function setCache(key: string, data: any) {
  const item = { data, timestamp: Date.now() };
  memoryCache.set(key, item);
  try {
    localStorage.setItem(`pacifico_al_${key}`, JSON.stringify(item));
  } catch (e) {
    // ignore
  }
}

async function queryAniList<T>(query: string, variables: Record<string, any> = {}): Promise<T> {
  const res = await fetch(ANILIST_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!res.ok) {
    throw new Error(`AniList error ${res.status}: ${res.statusText}`);
  }

  const json = await res.json();
  if (json.errors && json.errors.length > 0) {
    throw new Error(json.errors[0]?.message || 'AniList query error');
  }

  return json.data;
}

export const anilist = {
  // Helper to extract title in best language
  getDisplayTitle: (media?: AniListMedia): string => {
    if (!media || !media.title) return 'Unknown Title';
    return media.title.english || media.title.romaji || media.title.native || 'Unknown Title';
  },

  getYear: (media?: AniListMedia): string => {
    if (!media) return '';
    if (media.startDate?.year) {
      return String(media.startDate.year);
    }
    if (media.seasonYear) {
      return String(media.seasonYear);
    }
    return '';
  },

  formatScore: (score?: number): string => {
    if (!score) return 'N/A';
    return (score / 10).toFixed(1);
  },

  // Trending Anime
  getTrendingAnime: async (page = 1, perPage = 20): Promise<{ media: AniListMedia[]; hasNextPage: boolean }> => {
    const cacheKey = `trending_${page}_${perPage}`;
    const cached = getCached<{ media: AniListMedia[]; hasNextPage: boolean }>(cacheKey);
    if (cached) return cached;

    const query = `
      query ($page: Int, $perPage: Int) {
        Page(page: $page, perPage: $perPage) {
          pageInfo {
            hasNextPage
            currentPage
            lastPage
          }
          media(type: ANIME, sort: TRENDING_DESC) {
            id
            title {
              romaji
              english
              native
            }
            format
            status
            episodes
            duration
            season
            seasonYear
            averageScore
            popularity
            genres
            coverImage {
              large
              medium
              color
            }
            bannerImage
            startDate {
              year
              month
              day
            }
            studios {
              nodes {
                id
                name
              }
            }
          }
        }
      }
    `;

    const data = await queryAniList<{
      Page: {
        pageInfo: { hasNextPage: boolean };
        media: AniListMedia[];
      };
    }>(query, { page, perPage });

    const result = {
      media: data.Page.media,
      hasNextPage: data.Page.pageInfo.hasNextPage,
    };

    setCache(cacheKey, result);
    return result;
  },

  // Popular Anime of All Time
  getPopularAnime: async (page = 1, perPage = 20): Promise<{ media: AniListMedia[]; hasNextPage: boolean }> => {
    const cacheKey = `popular_${page}_${perPage}`;
    const cached = getCached<{ media: AniListMedia[]; hasNextPage: boolean }>(cacheKey);
    if (cached) return cached;

    const query = `
      query ($page: Int, $perPage: Int) {
        Page(page: $page, perPage: $perPage) {
          pageInfo {
            hasNextPage
          }
          media(type: ANIME, sort: POPULARITY_DESC) {
            id
            title {
              romaji
              english
              native
            }
            format
            status
            episodes
            duration
            season
            seasonYear
            averageScore
            popularity
            genres
            coverImage {
              large
              medium
              color
            }
            bannerImage
            startDate {
              year
            }
          }
        }
      }
    `;

    const data = await queryAniList<{
      Page: {
        pageInfo: { hasNextPage: boolean };
        media: AniListMedia[];
      };
    }>(query, { page, perPage });

    const result = {
      media: data.Page.media,
      hasNextPage: data.Page.pageInfo.hasNextPage,
    };

    setCache(cacheKey, result);
    return result;
  },

  // Top Rated Anime
  getTopRatedAnime: async (page = 1, perPage = 20): Promise<{ media: AniListMedia[]; hasNextPage: boolean }> => {
    const cacheKey = `top_${page}_${perPage}`;
    const cached = getCached<{ media: AniListMedia[]; hasNextPage: boolean }>(cacheKey);
    if (cached) return cached;

    const query = `
      query ($page: Int, $perPage: Int) {
        Page(page: $page, perPage: $perPage) {
          pageInfo {
            hasNextPage
          }
          media(type: ANIME, sort: SCORE_DESC) {
            id
            title {
              romaji
              english
              native
            }
            format
            status
            episodes
            duration
            seasonYear
            averageScore
            genres
            coverImage {
              large
              medium
              color
            }
            bannerImage
          }
        }
      }
    `;

    const data = await queryAniList<{
      Page: {
        pageInfo: { hasNextPage: boolean };
        media: AniListMedia[];
      };
    }>(query, { page, perPage });

    const result = {
      media: data.Page.media,
      hasNextPage: data.Page.pageInfo.hasNextPage,
    };

    setCache(cacheKey, result);
    return result;
  },

  // Search Anime
  searchAnime: async (search: string, page = 1, perPage = 20): Promise<AniListMedia[]> => {
    if (!search.trim()) return [];
    const query = `
      query ($search: String, $page: Int, $perPage: Int) {
        Page(page: $page, perPage: $perPage) {
          media(search: $search, type: ANIME, sort: [POPULARITY_DESC, SCORE_DESC]) {
            id
            title {
              romaji
              english
              native
            }
            format
            status
            episodes
            duration
            seasonYear
            averageScore
            popularity
            genres
            coverImage {
              large
              medium
              color
            }
            bannerImage
          }
        }
      }
    `;

    const data = await queryAniList<{ Page: { media: AniListMedia[] } }>(query, { search, page, perPage });
    return data.Page.media;
  },

  // Detailed Anime info
  getAnimeDetails: async (id: number | string): Promise<AniListMedia> => {
    const cacheKey = `detail_${id}`;
    const cached = getCached<AniListMedia>(cacheKey);
    if (cached) return cached;

    const query = `
      query ($id: Int) {
        Media(id: $id, type: ANIME) {
          id
          title {
            romaji
            english
            native
          }
          description(asHtml: false)
          format
          status
          episodes
          duration
          season
          seasonYear
          averageScore
          popularity
          genres
          studios {
            nodes {
              id
              name
            }
          }
          coverImage {
            large
            medium
            color
          }
          bannerImage
          startDate {
            year
            month
            day
          }
          trailer {
            id
            site
            thumbnail
          }
          characters(sort: [ROLE, RELEVANCE], perPage: 10) {
            edges {
              role
              node {
                id
                name {
                  full
                  native
                }
                image {
                  large
                  medium
                }
              }
              voiceActors(language: JAPANESE, sort: [RELEVANCE]) {
                id
                name {
                  full
                  native
                }
                image {
                  large
                  medium
                }
                language
              }
            }
          }
          recommendations(sort: [RATING_DESC], perPage: 6) {
            nodes {
              mediaRecommendation {
                id
                title {
                  romaji
                  english
                  native
                }
                format
                averageScore
                coverImage {
                  large
                  medium
                }
              }
            }
          }
        }
      }
    `;

    const data = await queryAniList<{ Media: AniListMedia }>(query, { id: Number(id) });
    setCache(cacheKey, data.Media);
    return data.Media;
  }
};
