import React, { useEffect, useState } from 'react';
import { HeroShowcase } from '../components/HeroShowcase';
import { MediaCarousel } from '../components/MediaCarousel';
import { useApp } from '../context/AppContext';
import { anilist } from '../services/anilist';
import { tmdb } from '../services/tmdb';
import { AniListMedia, TMDBMedia } from '../types';
import { Film, PlayCircle, Sparkles, Tv, Waves } from 'lucide-react';

interface HomePageProps {
  onNavigate: (path: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const { history } = useApp();
  const [trendingMovies, setTrendingMovies] = useState<TMDBMedia[]>([]);
  const [trendingTV, setTrendingTV] = useState<TMDBMedia[]>([]);
  const [topRated, setTopRated] = useState<TMDBMedia[]>([]);
  const [trendingAnime, setTrendingAnime] = useState<AniListMedia[]>([]);
  const [popularMovies, setPopularMovies] = useState<TMDBMedia[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      try {
        const [trendingM, trendingT, topR, animeRes, popM] = await Promise.allSettled([
          tmdb.getTrendingMovies('week'),
          tmdb.getTrendingTV('week'),
          tmdb.getTopRatedMovies(),
          anilist.getTrendingAnime(1, 16),
          tmdb.getPopularMovies(),
        ]);

        if (!isMounted) return;

        if (trendingM.status === 'fulfilled') setTrendingMovies(trendingM.value);
        if (trendingT.status === 'fulfilled') setTrendingTV(trendingT.value);
        if (topR.status === 'fulfilled') setTopRated(topR.value);
        if (animeRes.status === 'fulfilled') setTrendingAnime(animeRes.value.media);
        if (popM.status === 'fulfilled') setPopularMovies(popM.value);
      } catch (err) {
        console.error('Failed to load homepage data', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadData();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="min-h-screen">
      {/* Hero Showcase Carousel */}
      {trendingMovies.length > 0 ? (
        <HeroShowcase items={trendingMovies} onNavigate={onNavigate} />
      ) : (
        <div className="w-full h-[65vh] bg-[#050a14] animate-pulse flex items-center justify-center text-slate-500">
          Loading Pacifico Spotlight...
        </div>
      )}

      {/* Continue Watching Section (if user has watch history) */}
      {history.length > 0 && (
        <MediaCarousel
          title="Continue Watching"
          subtitle="Pick up right where you left off"
          items={history}
          onNavigate={onNavigate}
          seeAllPath="/vault"
        />
      )}

      {/* Trending Movies */}
      <MediaCarousel
        title="Trending Movies"
        subtitle="The most-watched cinema across the globe this week"
        items={trendingMovies}
        mediaType="movie"
        onNavigate={onNavigate}
        seeAllPath="/movies"
      />

      {/* Trending TV Series */}
      <MediaCarousel
        title="Binge-Worthy TV Shows"
        subtitle="Critically acclaimed and fan-favorite television series"
        items={trendingTV}
        mediaType="tv"
        onNavigate={onNavigate}
        seeAllPath="/tv"
      />

      {/* Trending Anime (AniList) */}
      <MediaCarousel
        title="Popular Anime Hits"
        subtitle="Simulcasts and top trending series powered by AniList"
        items={trendingAnime}
        mediaType="anime"
        onNavigate={onNavigate}
        seeAllPath="/anime"
      />

      {/* Top Rated Masterpieces */}
      <MediaCarousel
        title="All-Time Masterpieces"
        subtitle="The highest user-rated films in cinematic history"
        items={topRated}
        mediaType="movie"
        onNavigate={onNavigate}
        seeAllPath="/discover"
      />

      {/* Popular Movies */}
      <MediaCarousel
        title="Popular Today"
        subtitle="Crowd favorites currently dominating the charts"
        items={popularMovies}
        mediaType="movie"
        onNavigate={onNavigate}
        seeAllPath="/movies"
      />
    </div>
  );
};
