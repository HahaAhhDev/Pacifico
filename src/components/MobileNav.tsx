import React from 'react';
import { useApp } from '../context/AppContext';
import { cn } from '../utils/cn';
import { Compass, Film, Heart, Home, Tv, Waves } from 'lucide-react';

interface MobileNavProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({ currentPath, onNavigate }) => {
  const { watchlist } = useApp();

  const navLinks = [
    { label: 'Home', path: '/', icon: Home },
    { label: 'Movies', path: '/movies', icon: Film },
    { label: 'TV', path: '/tv', icon: Tv },
    { label: 'Anime', path: '/anime', icon: Waves },
    { label: 'Discover', path: '/discover', icon: Compass },
    { label: 'Vault', path: '/vault', icon: Heart, badge: watchlist.length > 0 ? watchlist.length : null },
  ];

  return (
    <nav className="md:hidden fixed bottom-3 left-4 right-4 z-40">
      <div className="flex items-center justify-around py-2 px-2 rounded-2xl bg-[#070f22]/90 backdrop-blur-2xl border border-cyan-500/20 shadow-2xl shadow-black/80">
        {navLinks.map(link => {
          const Icon = link.icon;
          const active = currentPath === link.path || (link.path !== '/' && currentPath.startsWith(link.path));
          return (
            <button
              key={link.path}
              onClick={() => onNavigate(link.path)}
              className={cn(
                'relative flex flex-col items-center justify-center p-2 rounded-xl transition-all duration-200',
                active
                  ? 'text-cyan-400 scale-105'
                  : 'text-slate-400 hover:text-slate-200'
              )}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium mt-1">{link.label}</span>
              {link.badge !== null && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-cyan-400 text-slate-950 font-bold text-[9px] flex items-center justify-center">
                  {link.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
