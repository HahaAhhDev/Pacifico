import React, { useEffect } from 'react';
import { CommandSearchModal } from './components/CommandSearchModal';
import { Footer } from './components/Footer';
import { MobileNav } from './components/MobileNav';
import { Navbar } from './components/Navbar';
import { SettingsModal } from './components/SettingsModal';
import { TrailerModal } from './components/TrailerModal';
import { useApp } from './context/AppContext';
import { AnimePage } from './pages/AnimePage';
import { DiscoverPage } from './pages/DiscoverPage';
import { HomePage } from './pages/HomePage';
import { MediaDetailPage } from './pages/MediaDetailPage';
import { MoviesPage } from './pages/MoviesPage';
import { PersonDetailPage } from './pages/PersonDetailPage';
import { SearchPage } from './pages/SearchPage';
import { TVShowsPage } from './pages/TVShowsPage';
import { VaultPage } from './pages/VaultPage';
import { useRouter } from './utils/router';
import { cn } from './utils/cn';

export const App: React.FC = () => {
  const { route, navigate } = useRouter();
  const { settings, setSearchModalOpen } = useApp();

  // TV Remote / D-Pad quick navigation handler
  useEffect(() => {
    const handleTvKeys = (e: KeyboardEvent) => {
      // Don't intercept when user is typing in search or input fields
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) {
        return;
      }

      switch (e.key) {
        case '1':
          navigate('/');
          break;
        case '2':
          navigate('/movies');
          break;
        case '3':
          navigate('/tv');
          break;
        case '4':
          navigate('/anime');
          break;
        case '5':
          navigate('/discover');
          break;
        case '6':
          navigate('/vault');
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleTvKeys);
    return () => window.removeEventListener('keydown', handleTvKeys);
  }, [navigate]);

  // Render current page based on active hash route
  const renderPage = () => {
    switch (route.name) {
      case 'home':
        return <HomePage onNavigate={navigate} />;
      case 'movies':
        return <MoviesPage onNavigate={navigate} />;
      case 'tv':
        return <TVShowsPage onNavigate={navigate} />;
      case 'anime':
        return <AnimePage onNavigate={navigate} />;
      case 'discover':
        return <DiscoverPage onNavigate={navigate} />;
      case 'vault':
        return <VaultPage onNavigate={navigate} />;
      case 'search':
        return <SearchPage initialQuery={route.params.query} onNavigate={navigate} />;
      case 'movie-detail':
        return (
          <MediaDetailPage
            key={`movie-${route.params.id}`}
            id={route.params.id!}
            mediaType="movie"
            onNavigate={navigate}
          />
        );
      case 'tv-detail':
        return (
          <MediaDetailPage
            key={`tv-${route.params.id}-s${route.params.seasonNumber || 1}-e${route.params.episodeNumber || 1}`}
            id={route.params.id!}
            mediaType="tv"
            seasonNumber={route.params.seasonNumber}
            episodeNumber={route.params.episodeNumber}
            onNavigate={navigate}
          />
        );
      case 'anime-detail':
        return (
          <MediaDetailPage
            key={`anime-${route.params.id}-e${route.params.episodeNumber || 1}`}
            id={route.params.id!}
            mediaType="anime"
            episodeNumber={route.params.episodeNumber}
            onNavigate={navigate}
          />
        );
      case 'person-detail':
        return (
          <PersonDetailPage
            key={`person-${route.params.id}`}
            id={route.params.id!}
            onNavigate={navigate}
          />
        );
      default:
        return <HomePage onNavigate={navigate} />;
    }
  };

  return (
    <div
      className={cn(
        'min-h-screen flex flex-col bg-[#050a14] text-slate-100 selection:bg-cyan-500 selection:text-white relative',
        settings.tvMode && 'tv-mode-active text-lg'
      )}
    >
      {/* Ambient background glows */}
      <div className="fixed top-0 left-1/4 w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-[140px] pointer-events-none -z-10 animate-ambient-glow" />
      <div className="fixed top-1/3 right-1/4 w-[450px] h-[450px] bg-blue-600/10 rounded-full blur-[140px] pointer-events-none -z-10 animate-ambient-glow" />

      {/* Top Navigation */}
      <Navbar currentPath={route.path} onNavigate={navigate} />

      {/* Main Page Body */}
      <main className="flex-1 w-full">{renderPage()}</main>

      {/* Mobile Bottom Dock Navigation */}
      <MobileNav currentPath={route.path} onNavigate={navigate} />

      {/* Footer */}
      <Footer onNavigate={navigate} />

      {/* Global Interactive Modals */}
      <CommandSearchModal onNavigate={navigate} />
      <SettingsModal />
      <TrailerModal />
    </div>
  );
};
