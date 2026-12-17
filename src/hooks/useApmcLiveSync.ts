import { useState, useEffect, useCallback } from 'react';
import type { LiveApmcPayload } from '../utils/apmcRates';

export function useApmcLiveSync(intervalMs: number = 30000) {
  const [data, setData] = useState<LiveApmcPayload | null>(null);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [lastSyncTime, setLastSyncTime] = useState<string>('Just now');
  const [recentNotification, setRecentNotification] = useState<any>(null);
  const [recentlyUpdatedCropId, setRecentlyUpdatedCropId] = useState<string | null>(null);

  const fetchLiveRates = useCallback(async (forceRefresh: boolean = false) => {
    try {
      setIsSyncing(true);
      const url = forceRefresh ? `/api/apmc/live-rates?force=1&t=${Date.now()}` : '/api/apmc/live-rates';
      const res = await fetch(url);
      const json: LiveApmcPayload = await res.json();
      if (json.success || json.status === 'connected') {
        setData(json);
        const nowStr = new Date().toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        });
        setLastSyncTime(nowStr);

        if (json.activeTickers && json.activeTickers.length > 0) {
          const picked =
            json.activeTickers.find((t) => t.source?.includes('Mandya')) ||
            json.activeTickers[Math.floor(Math.random() * json.activeTickers.length)];
          setRecentlyUpdatedCropId(picked.cropId);
          setRecentNotification({
            cropName: picked.cropNameEn,
            mandiName: picked.mandiEn,
            delta: picked.delta,
            time: nowStr,
            source: picked.source,
          });
          setTimeout(() => {
            setRecentlyUpdatedCropId(null);
          }, 4000);
        }
      }
    } catch {
      // Keep current rates silently on transient network error
    } finally {
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    fetchLiveRates(false);
    const interval = setInterval(() => fetchLiveRates(false), intervalMs);
    return () => clearInterval(interval);
  }, [fetchLiveRates, intervalMs]);

  return {
    data,
    isSyncing,
    lastSyncTime,
    recentNotification,
    recentlyUpdatedCropId,
    syncNow: () => fetchLiveRates(true),
  };
}
