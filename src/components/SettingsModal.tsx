import React, { useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { VIDEO_SERVERS } from '../services/servers';
import { storage } from '../services/storage';
import { BandwidthMode, ThemeColor } from '../types';
import { Check, Download, Key, MonitorPlay, Palette, RefreshCw, Server, Trash2, Upload, Wifi, X, Zap } from 'lucide-react';
import { cn } from '../utils/cn';

export const SettingsModal: React.FC = () => {
  const {
    settingsModalOpen,
    setSettingsModalOpen,
    settings,
    updateSettings,
    clearHistory,
    showToast,
  } = useApp();

  const [apiKeyInput, setApiKeyInput] = useState(settings.customTmdbApiKey || '');
  const [testingKey, setTestingKey] = useState(false);
  const [keyStatus, setKeyStatus] = useState<'idle' | 'valid' | 'invalid'>('idle');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!settingsModalOpen) return null;

  const themes: { id: ThemeColor; name: string; desc: string; gradient: string }[] = [
    {
      id: 'pacific',
      name: 'Deep Pacific',
      desc: 'Obsidian navy with electric cyan highlights (Default)',
      gradient: 'from-cyan-400 to-blue-600',
    },
    {
      id: 'bioluminescent',
      name: 'Bioluminescent Aqua',
      desc: 'Abyssal glow with tropical teal & emerald',
      gradient: 'from-teal-300 to-emerald-500',
    },
    {
      id: 'coral',
      name: 'Sunset Coral',
      desc: 'Warm twilight ocean with sunset rose and amber',
      gradient: 'from-rose-400 to-amber-500',
    },
    {
      id: 'abyss',
      name: 'Emerald Abyss',
      desc: 'Deep marine trench with vivid cyan-greens',
      gradient: 'from-emerald-400 to-cyan-600',
    },
    {
      id: 'obsidian',
      name: 'Obsidian Void',
      desc: 'Pure OLED black with frosted monochromatic slate',
      gradient: 'from-slate-200 to-slate-500',
    },
  ];

  const handleTestApiKey = async () => {
    if (!apiKeyInput.trim()) {
      localStorage.removeItem('pacifico_custom_tmdb_key');
      updateSettings({ customTmdbApiKey: '' });
      setKeyStatus('idle');
      showToast('Restored default Pacifico TMDB API key', 'info');
      return;
    }

    setTestingKey(true);
    try {
      const res = await fetch(
        `https://api.themoviedb.org/3/authentication?api_key=${apiKeyInput.trim()}`
      );
      const data = await res.json();
      if (data.success) {
        setKeyStatus('valid');
        localStorage.setItem('pacifico_custom_tmdb_key', apiKeyInput.trim());
        updateSettings({ customTmdbApiKey: apiKeyInput.trim() });
        showToast('Valid TMDB API Key saved successfully!', 'success');
      } else {
        setKeyStatus('invalid');
        showToast('Invalid TMDB API Key. Please verify and retry.', 'error');
      }
    } catch {
      setKeyStatus('invalid');
      showToast('Could not verify API key.', 'error');
    } finally {
      setTestingKey(false);
    }
  };

  const handleExportData = () => {
    const json = storage.exportAllData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pacifico-vault-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Vault backup downloaded', 'success');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = event => {
      const content = event.target?.result as string;
      if (content) {
        const ok = storage.importAllData(content);
        if (ok) {
          showToast('Data imported successfully!', 'success');
        } else {
          showToast('Failed to parse backup JSON file', 'error');
        }
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="fixed inset-0 -z-10" onClick={() => setSettingsModalOpen(false)} />

      <div className="relative w-full max-w-xl bg-[#091124] rounded-3xl border border-cyan-500/20 shadow-2xl shadow-cyan-950/80 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900/80 border-b border-slate-800">
          <div>
            <h3 className="font-display text-lg font-bold text-white">Pacifico Settings</h3>
            <p className="text-xs text-slate-400">Configure theme, streaming engines, and vault sync</p>
          </div>
          <button
            onClick={() => setSettingsModalOpen(false)}
            className="p-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-6 space-y-7 scrollbar-thin">
          {/* Theme Selector */}
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-400 mb-3">
              <Palette className="w-4 h-4" />
              <span>Ocean Theme Aesthetic</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {themes.map(t => (
                <button
                  key={t.id}
                  onClick={() => updateSettings({ theme: t.id })}
                  className={cn(
                    'flex items-center gap-3 p-3 rounded-2xl border text-left transition-all',
                    settings.theme === t.id
                      ? 'bg-cyan-950/40 border-cyan-500/60 shadow-lg shadow-cyan-950/40'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  )}
                >
                  <div className={cn('w-8 h-8 rounded-xl bg-gradient-to-tr shadow shrink-0', t.gradient)} />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold text-white truncate">{t.name}</div>
                    <div className="text-[10px] text-slate-400 truncate">{t.desc}</div>
                  </div>
                  {settings.theme === t.id && <Check className="w-4 h-4 text-cyan-400 shrink-0" />}
                </button>
              ))}
            </div>
          </div>

          {/* Bandwidth Mode (1-3MB/s Optimization) */}
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-400 mb-2">
              <Zap className="w-4 h-4 text-emerald-400" />
              <span>Bandwidth Engine (1-3 MB/s Wi-Fi Optimization)</span>
            </div>
            <p className="text-xs text-slate-400 mb-3">
              Optimize image payloads and prioritize adaptive bitrate streaming to ensure smooth playback without buffering even on slow 1-3 MB/s connections.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {[
                {
                  id: 'auto',
                  title: 'Auto Adaptive',
                  desc: 'Detects connection speed & adapts automatically',
                },
                {
                  id: 'eco',
                  title: '1-3 MB/s Eco Mode',
                  desc: '80% lighter images, skips heavy assets',
                },
                {
                  id: 'high',
                  title: 'Ultra High-Def',
                  desc: 'Uncompressed 4K posters and original backdrops',
                },
              ].map(opt => (
                <button
                  key={opt.id}
                  onClick={() => updateSettings({ bandwidthMode: opt.id as BandwidthMode })}
                  className={cn(
                    'p-3 rounded-2xl border text-left transition-all',
                    settings.bandwidthMode === opt.id
                      ? 'bg-emerald-950/40 border-emerald-500/60 shadow-lg shadow-emerald-950/40'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  )}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-white">{opt.title}</span>
                    {settings.bandwidthMode === opt.id && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                  </div>
                  <div className="text-[10px] text-slate-400">{opt.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Smart TV & Remote 10-Foot UI Mode */}
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-400 mb-2">
              <MonitorPlay className="w-4 h-4 text-cyan-400" />
              <span>Smart TV & Remote Navigation Mode</span>
            </div>
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center justify-between gap-4">
              <div>
                <div className="text-xs font-bold text-white">10-Foot Sofa UI & D-Pad Arrows</div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Enhances focus rings and enables seamless Arrow Keys / Remote navigation for Smart TVs, game controllers, and big screens.
                </div>
              </div>
              <button
                onClick={() => updateSettings({ tvMode: !settings.tvMode })}
                className={cn(
                  'px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0',
                  settings.tvMode
                    ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/30'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                )}
              >
                {settings.tvMode ? 'ENABLED' : 'DISABLED'}
              </button>
            </div>
          </div>

          {/* Default Player Engine */}
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-400 mb-3">
              <Server className="w-4 h-4" />
              <span>Preferred Streaming Engine</span>
            </div>
            <div className="space-y-2">
              {VIDEO_SERVERS.filter(s => !s.supportsAnime).map(server => (
                <button
                  key={server.id}
                  onClick={() => {
                    updateSettings({ defaultServer: server.id });
                    localStorage.setItem('pacifico_player_preference', server.id);
                  }}
                  className={cn(
                    'w-full flex items-center justify-between p-3 rounded-2xl border text-left transition-all',
                    settings.defaultServer === server.id
                      ? 'bg-cyan-950/40 border-cyan-500/60'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  )}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-white">{server.name}</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded font-bold bg-cyan-500/20 text-cyan-300">
                        {server.badge}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">{server.description}</p>
                  </div>
                  {settings.defaultServer === server.id && <Check className="w-4 h-4 text-cyan-400 shrink-0" />}
                </button>
              ))}
            </div>
          </div>

          {/* Custom TMDB Key */}
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-400 mb-2">
              <Key className="w-4 h-4" />
              <span>Custom TMDB API Key (Optional)</span>
            </div>
            <p className="text-xs text-slate-400 mb-3">
              Pacifico includes a high-capacity built-in TMDB key. You can optionally supply your personal key here.
            </p>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={apiKeyInput}
                onChange={e => {
                  setApiKeyInput(e.target.value);
                  setKeyStatus('idle');
                }}
                placeholder="Leave blank for built-in key"
                className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-500 font-mono"
              />
              <button
                onClick={handleTestApiKey}
                disabled={testingKey}
                className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white text-xs font-semibold shrink-0 transition-colors flex items-center gap-1.5"
              >
                {testingKey ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : 'Apply'}
              </button>
            </div>
            {keyStatus === 'valid' && (
              <p className="text-[11px] text-emerald-400 mt-1 flex items-center gap-1">
                <Check className="w-3 h-3" /> Key verified and active
              </p>
            )}
            {keyStatus === 'invalid' && (
              <p className="text-[11px] text-rose-400 mt-1">API Key could not be validated by TMDB.</p>
            )}
          </div>

          {/* Sync & Vault Backup */}
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-400 mb-2">
              <Download className="w-4 h-4" />
              <span>Vault Backup & Portability</span>
            </div>
            <p className="text-xs text-slate-400 mb-3">
              Pacifico runs purely client-side without storing user data on a remote server. You can export or import your Watchlist and History as JSON anytime.
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={handleExportData}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-white text-xs font-semibold border border-slate-700 transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-cyan-400" />
                <span>Export Backup</span>
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-white text-xs font-semibold border border-slate-700 transition-colors"
              >
                <Upload className="w-3.5 h-3.5 text-cyan-400" />
                <span>Import Backup</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>
          </div>

          {/* Danger Zone */}
          <div className="pt-2 border-t border-slate-800/80">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-semibold text-rose-400">Clear Watch History</h4>
                <p className="text-[10px] text-slate-500">Removes all continue-watching records</p>
              </div>
              <button
                onClick={() => {
                  if (confirm('Are you sure you want to clear your watch history?')) {
                    clearHistory();
                  }
                }}
                className="px-3 py-1.5 rounded-lg bg-rose-950/40 hover:bg-rose-900/60 border border-rose-500/30 text-rose-300 text-xs font-medium transition-colors flex items-center gap-1.5"
              >
                <Trash2 className="w-3 h-3" />
                <span>Clear History</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
