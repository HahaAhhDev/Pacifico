import { BandwidthMode } from '../types';
import { tmdb } from './tmdb';

export interface NetworkStatus {
  downlinkMbps?: number;
  effectiveType?: string;
  rttMs?: number;
  saveData?: boolean;
}

export const getNetworkStatus = (): NetworkStatus => {
  if (typeof navigator !== 'undefined' && 'connection' in navigator) {
    const conn = (navigator as any).connection;
    if (conn) {
      return {
        downlinkMbps: conn.downlink,
        effectiveType: conn.effectiveType,
        rttMs: conn.rtt,
        saveData: conn.saveData,
      };
    }
  }
  return {};
};

export const isEcoBandwidthActive = (mode: BandwidthMode): boolean => {
  if (mode === 'eco') return true;
  if (mode === 'high') return false;

  // 'auto' mode: inspect device connection
  const status = getNetworkStatus();
  if (status.saveData) return true;
  if (status.downlinkMbps !== undefined && status.downlinkMbps <= 3.0) return true;
  if (status.effectiveType === '2g' || status.effectiveType === '3g' || status.effectiveType === 'slow-2g') {
    return true;
  }
  return false;
};

// Returns ultra-light poster URL on slow network (e.g. 1-3MB/s)
export const getSmartPosterUrl = (
  path: string | null | undefined,
  mode: BandwidthMode = 'auto'
): string => {
  const isEco = isEcoBandwidthActive(mode);
  // w185 / w342 are ~25-45KB vs w500 at ~150-200KB
  return tmdb.getImageUrl(path, isEco ? 'w342' : 'w500');
};

// Returns optimized backdrop (w780 ~80KB vs original 2-3MB)
export const getSmartBackdropUrl = (
  path: string | null | undefined,
  mode: BandwidthMode = 'auto'
): string => {
  const isEco = isEcoBandwidthActive(mode);
  return tmdb.getBackdropUrl(path, isEco ? 'w780' : 'w1280');
};
