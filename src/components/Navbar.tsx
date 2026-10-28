import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { cn } from '../utils/cn';
import { Compass, Film, Heart, Home, MonitorPlay, Palette, Search, Settings, Tv, Waves, Wifi, Zap } from 'lucide-react';
import { BandwidthMode, ThemeColor } from '../types';
import { isEcoBandwidthActive } from '../services/network';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPath, onNavigate }) => {
  const { watchlist, setSearchModalOpen, setSettingsModalOpen, settings, updateSettings, showToast } = useApp();
  const [isScrolled, setIsScrolled] = useState(false);
  const [themeDropdownOpen, setThemeDropdownOpen] = useState(false);

  const isEcoActive = isEcoBandwidthActive(settings.bandwidthMode);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleEcoBandwidth = () => {
    const nextMode: BandwidthMode = settings.bandwidthMode === 'eco' ? 'auto' : 'eco';
    updateSettings({ bandwidthMode: nextMode });
    showToast(
      nextMode === 'eco'
        ? '1-3 MB/s Data Saver Mode Activated (Lightweight posters & backdrops)'
        : 'Auto Bandwidth Mode Activated',
      'success'
    );
  };

  const toggleTvMode = () => {
    const next = !settings.tvMode;
    updateSettings({ tvMode: next });
    showToast(
      next
        ? 'Smart TV / 10-Foot UI Mode Activated (Enhanced focus & D-pad navigation)'
        : 'Desktop / Mobile Mode Activated',
      'info'
    );
  };

  const navLinks = [
    { label: 'Home', path: '/', icon: Home },
    { label: 'Movies', path: '/movies', icon: Film },
    { label: 'TV Shows', path: '/tv', icon: Tv },
    { label: 'Anime', path: '/anime', icon: Waves },
    { label: 'Discover', path: '/discover', icon: Compass },
    { label: 'Vault', path: '/vault', icon: Heart, badge: watchlist.length > 0 ? watchlist.length : null },
  ];

  const themes: { id: ThemeColor; name: string; color: string }[] = [
    { id: 'pacific', name: 'Deep Pacific', color: 'from-cyan-400 to-blue-600' },
    { id: 'bioluminescent', name: 'Bioluminescent', color: 'from-emerald-400 to-teal-600' },
    { id: 'coral', name: 'Sunset Coral', color: 'from-rose-400 to-amber-500' },
    { id: 'abyss', name: 'Emerald Abyss', color: 'from-teal-400 to-emerald-700' },
    { id: 'obsidian', name: 'Obsidian Void', color: 'from-slate-300 to-slate-600' },
  ];

  return (
    <header
      className={cn(
        'fixed top-0 left-0 right-0 z-40 transition-all duration-300',
        isScrolled
          ? 'bg-[#050a14]/85 backdrop-blur-xl border-b border-cyan-500/10 shadow-2xl shadow-[#020610]/80 py-3'
          : 'bg-gradient-to-b from-[#030712]/90 via-[#050a14]/60 to-transparent py-5'
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Brand Logo with Custom SVG */}
        <button
          onClick={() => onNavigate('/')}
          className="flex items-center gap-2.5 group text-left focus:outline-none"
        >
          <div className="relative w-10 h-10 rounded-xl overflow-hidden p-0.5 shadow-lg shadow-cyan-500/25 group-hover:shadow-cyan-400/50 transition-all duration-300 group-hover:scale-105 border border-cyan-500/40 bg-[#08142c]">
            <img src="icon.svg" alt="Pacifico Logo" className="w-full h-full object-contain" />
          </div>
          <div className="flex flex-col">
            <span className="font-display font-black text-xl tracking-tight bg-gradient-to-r from-white via-cyan-100 to-cyan-400 bg-clip-text text-transparent">
              PACIFICO
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-widest text-cyan-400/80 -mt-1">
              Oceanic Cinema
            </span>
          </div>
        </button>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-1.5 p-1 rounded-full bg-slate-900/60 backdrop-blur-lg border border-slate-800/80 shadow-inner">
          {navLinks.map(link => {
            const Icon = link.icon;
            const active = currentPath === link.path || (link.path !== '/' && currentPath.startsWith(link.path));
            return (
              <button
                key={link.path}
                onClick={() => onNavigate(link.path)}
                className={cn(
                  'relative flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold tracking-wide transition-all duration-200',
                  active
                    ? 'text-white bg-gradient-to-r from-cyan-500 to-blue-600 shadow-lg shadow-cyan-500/25'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                )}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{link.label}</span>
                {link.badge !== null && link.badge !== undefined && (
                  <span className="ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-cyan-400 text-slate-950">
                    {link.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* Quick Eco Bandwidth Toggle (1-3MB/s) */}
          <button
            onClick={toggleEcoBandwidth}
            className={cn(
              'flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-bold transition-all border shadow-sm select-none',
              isEcoActive
                ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-300 shadow-emerald-950/40'
                : 'bg-slate-900/80 border-slate-700/60 text-slate-400 hover:text-white'
            )}
            title="Toggle 1-3MB/s Data Saver Eco Mode (Reduces image payloads by 80%)"
          >
            <Zap className={cn('w-3.5 h-3.5', isEcoActive ? 'text-emerald-400 fill-emerald-400' : 'text-slate-400')} />
            <span className="hidden sm:inline">{isEcoActive ? '1-3 MB/s ECO' : 'Data Mode'}</span>
          </button>

          {/* TV / 10-Foot Mode Toggle */}
          <button
            onClick={toggleTvMode}
            className={cn(
              'p-2 rounded-full border transition-all select-none',
              settings.tvMode
                ? 'bg-cyan-500/25 border-cyan-400 text-cyan-300 shadow-lg shadow-cyan-500/20'
                : 'bg-slate-900/80 border-slate-700/60 text-slate-400 hover:text-white'
            )}
            title="Toggle TV / D-Pad Remote Navigation Mode"
          >
            <MonitorPlay className="w-4 h-4" />
          </button>

          {/* Quick Search Button */}
          <button
            onClick={() => setSearchModalOpen(true)}
            className="flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-slate-900/80 hover:bg-slate-800/90 border border-slate-700/60 text-slate-300 hover:text-cyan-300 text-xs font-medium transition-all duration-200 group shadow-sm"
            title="Search movies, TV shows, anime (Ctrl+K or /)"
          >
            <Search className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
            <span className="hidden sm:inline">Search...</span>
            <kbd className="hidden lg:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono font-medium rounded bg-slate-800 text-slate-400 border border-slate-700">
              ⌘K
            </kbd>
          </button>

          {/* Theme Selector Popover */}
          <div className="relative">
            <button
              onClick={() => setThemeDropdownOpen(prev => !prev)}
              className="p-2 rounded-full bg-slate-900/80 hover:bg-slate-800 border border-slate-700/60 text-slate-300 hover:text-cyan-400 transition-colors"
              title="Change Theme"
            >
              <Palette className="w-4 h-4" />
            </button>

            {themeDropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 py-2 rounded-2xl bg-slate-900/95 backdrop-blur-2xl border border-cyan-500/20 shadow-2xl shadow-black z-50 animate-in fade-in zoom-in-95">
                <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800">
                  Select Theme
                </div>
                {themes.map(t => (
                  <button
                    key={t.id}
                    onClick={() => {
                      updateSettings({ theme: t.id });
                      setThemeDropdownOpen(false);
                    }}
                    className={cn(
                      'w-full flex items-center justify-between px-3 py-2 text-xs font-medium text-left transition-colors',
                      settings.theme === t.id
                        ? 'text-cyan-300 bg-cyan-950/40'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    )}
                  >
                    <span>{t.name}</span>
                    <span className={cn('w-3 h-3 rounded-full bg-gradient-to-tr shadow-sm', t.color)} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Settings Modal Toggle */}
          <button
            onClick={() => setSettingsModalOpen(true)}
            className="p-2 rounded-full bg-slate-900/80 hover:bg-slate-800 border border-slate-700/60 text-slate-300 hover:text-cyan-400 transition-colors"
            title="Pacifico Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
