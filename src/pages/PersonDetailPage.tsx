import React, { useEffect, useState } from 'react';
import { MediaCard } from '../components/MediaCard';
import { tmdb } from '../services/tmdb';
import { PersonDetails, TMDBMedia } from '../types';
import { Calendar, Film, Loader2, MapPin, User } from 'lucide-react';

interface PersonDetailPageProps {
  id: string | number;
  onNavigate: (path: string) => void;
}

export const PersonDetailPage: React.FC<PersonDetailPageProps> = ({ id, onNavigate }) => {
  const [person, setPerson] = useState<PersonDetails | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    tmdb
      .getPersonDetails(id)
      .then(data => {
        if (isMounted) setPerson(data);
      })
      .catch(console.error)
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen pt-32 flex flex-col items-center justify-center text-cyan-400 gap-3">
        <Loader2 className="w-8 h-8 animate-spin" />
        <span className="text-sm font-semibold tracking-wide">Loading Artist Filmography...</span>
      </div>
    );
  }

  if (!person) {
    return (
      <div className="min-h-screen pt-32 text-center text-slate-400">
        <p>Artist details not found.</p>
      </div>
    );
  }

  // Combined credits sorted by popularity
  const creditsList = (person.combined_credits?.cast || [])
    .filter(c => c.poster_path)
    .sort((a, b) => (b.popularity || 0) - (a.popularity || 0));

  return (
    <div className="pt-24 pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-screen">
      {/* Profile Overview */}
      <div className="flex flex-col md:flex-row gap-8 items-start mb-12">
        <div className="w-48 sm:w-60 rounded-2xl overflow-hidden border border-slate-800 shadow-2xl shrink-0 bg-slate-950">
          <img
            src={tmdb.getProfileUrl(person.profile_path)}
            alt={person.name}
            className="w-full aspect-[2/3] object-cover"
          />
        </div>

        <div className="flex-1 flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              {person.known_for_department || 'Artist'}
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            {person.name}
          </h1>

          <div className="flex items-center gap-4 text-xs text-slate-400 flex-wrap">
            {person.birthday && (
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                <span>Born: {person.birthday}</span>
              </div>
            )}
            {person.place_of_birth && (
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                <span>{person.place_of_birth}</span>
              </div>
            )}
          </div>

          {person.biography && (
            <div className="mt-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Biography
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed max-w-3xl line-clamp-6">
                {person.biography}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Filmography Grid */}
      <div>
        <h2 className="font-display text-2xl font-bold text-white mb-6 flex items-center gap-2">
          <Film className="w-5 h-5 text-cyan-400" />
          <span>Known For & Filmography ({creditsList.length})</span>
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5">
          {creditsList.map(item => (
            <MediaCard
              key={`${item.media_type}-${item.id}`}
              item={item}
              mediaType={item.media_type as any}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
