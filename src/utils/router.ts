import { useEffect, useState } from 'react';

export interface RouteMatch {
  path: string;
  name: 'home' | 'movies' | 'tv' | 'anime' | 'discover' | 'vault' | 'movie-detail' | 'tv-detail' | 'anime-detail' | 'person-detail' | 'search';
  params: {
    id?: string;
    seasonNumber?: number;
    episodeNumber?: number;
    query?: string;
  };
}

export const parseHash = (hash: string): RouteMatch => {
  // Clean hash e.g. "#/movie/123" -> "/movie/123"
  let clean = hash.replace(/^#\/?/, '/');
  if (!clean.startsWith('/')) clean = '/' + clean;

  const [pathOnly, queryString] = clean.split('?');
  const queryParams = new URLSearchParams(queryString || '');
  const parts = pathOnly.split('/').filter(Boolean);

  if (parts.length === 0) {
    return { path: '/', name: 'home', params: {} };
  }

  // /movies
  if (parts[0] === 'movies') {
    return { path: '/movies', name: 'movies', params: {} };
  }

  // /tv-shows or /tv
  if (parts[0] === 'tv' && parts.length === 1) {
    return { path: '/tv', name: 'tv', params: {} };
  }

  // /anime
  if (parts[0] === 'anime' && parts.length === 1) {
    return { path: '/anime', name: 'anime', params: {} };
  }

  // /discover
  if (parts[0] === 'discover') {
    return { path: '/discover', name: 'discover', params: {} };
  }

  // /vault or /watchlist or /history
  if (parts[0] === 'vault' || parts[0] === 'watchlist' || parts[0] === 'history') {
    return { path: '/vault', name: 'vault', params: {} };
  }

  // /search
  if (parts[0] === 'search') {
    return { path: '/search', name: 'search', params: { query: queryParams.get('q') || '' } };
  }

  // /movie/:id
  if (parts[0] === 'movie' && parts[1]) {
    return {
      path: pathOnly,
      name: 'movie-detail',
      params: { id: parts[1] },
    };
  }

  // /tv/:id or /tv/:id/season/:s/episode/:e
  if (parts[0] === 'tv' && parts[1]) {
    const id = parts[1];
    let seasonNumber: number | undefined;
    let episodeNumber: number | undefined;

    if (parts[2] === 'season' && parts[3]) {
      seasonNumber = parseInt(parts[3], 10) || 1;
      if (parts[4] === 'episode' && parts[5]) {
        episodeNumber = parseInt(parts[5], 10) || 1;
      }
    }

    return {
      path: pathOnly,
      name: 'tv-detail',
      params: { id, seasonNumber, episodeNumber },
    };
  }

  // /anime/:id or /anime/:id/episode/:e
  if (parts[0] === 'anime' && parts[1]) {
    const id = parts[1];
    let episodeNumber: number | undefined;

    if (parts[2] === 'episode' && parts[3]) {
      episodeNumber = parseInt(parts[3], 10) || 1;
    }

    return {
      path: pathOnly,
      name: 'anime-detail',
      params: { id, episodeNumber },
    };
  }

  // /person/:id
  if (parts[0] === 'person' && parts[1]) {
    return {
      path: pathOnly,
      name: 'person-detail',
      params: { id: parts[1] },
    };
  }

  // Fallback to home
  return { path: '/', name: 'home', params: {} };
};

export const useRouter = () => {
  const [route, setRoute] = useState<RouteMatch>(() => parseHash(window.location.hash));

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(parseHash(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.addEventListener('hashchange', handleHashChange);
    if (!window.location.hash) {
      window.location.hash = '#/';
    }

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = (path: string) => {
    const target = path.startsWith('#') ? path : `#${path.startsWith('/') ? path : '/' + path}`;
    if (window.location.hash === target) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.location.hash = target;
    }
  };

  return { route, navigate };
};
