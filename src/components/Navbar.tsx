import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { cn } from '../utils/cn';
import { Compass, Film, Heart, Home, Palette, Search, Settings, Tv, Waves } from 'lucide-react';
import { ThemeColor } from '../types';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPath, onNavigate }) => {
  const { watchlist, setSearchModalOpen, setSettingsModalOpen, settings, updateSettings } = useApp();
  const [isScrolled, setIsScrolled] = useState(false);
  const [themeDropdownOpen, setThemeDropdownOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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
        {/* Brand Logo */}
        <button
          onClick={() => onNavigate('/')}
          className="flex items-center gap-2.5 group text-left focus:outline-none"
        >
          <div className="relative w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-blue-500 p-0.5 shadow-lg shadow-cyan-500/20 group-hover:shadow-cyan-400/40 transition-all duration-300 group-hover:scale-105">
            <div className="w-full h-full bg-[#070e1e] rounded-[10px] flex items-center justify-center">
              <Waves className="w-5 h-5 text-cyan-400 group-hover:rotate-12 transition-transform duration-300" />
            </div>
            <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-xl blur opacity-30 group-hover:opacity-75 transition duration-300 -z-10" />
          </div>
          <div className="flex flex-col">
            <span className="font-display font-extrabold text-xl tracking-tight bg-gradient-to-r from-white via-cyan-100 to-cyan-400 bg-clip-text text-transparent">
              PACIFICO
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-widest text-cyan-400/70 -mt-1">
              Cinema Hub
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
        <div className="flex items-center gap-2.5">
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
