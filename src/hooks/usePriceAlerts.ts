import { useState, useEffect } from 'react';
import { CROPS, MANDIS } from '../data/raithaData';

export interface PriceAlertItem {
  id: string;
  cropId: string;
  mandiId: string;
  targetPrice: number;
  condition: 'above' | 'below';
  isActive: boolean;
  triggered?: boolean;
}

export type PriceAlert = PriceAlertItem;

export interface TriggeredNotification {
  alertId: string;
  cropId: string;
  cropGlyph: string;
  cropName: string;
  mandiName: string;
  currentPrice: number;
  targetPrice: number;
  condition: 'above' | 'below';
}

export function usePriceAlerts() {
  const [alerts, setAlerts] = useState<PriceAlertItem[]>(() => {
    try {
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem('raitha_price_alerts_v1');
        if (saved) return JSON.parse(saved);
      }
    } catch {
      // ignore
    }
    return [
      { id: 'al-1', cropId: 'tomato', mandiId: 'kolar', targetPrice: 38, condition: 'above', isActive: true, triggered: false },
      { id: 'al-2', cropId: 'onion', mandiId: 'yeshwanthpur', targetPrice: 30, condition: 'above', isActive: true, triggered: false },
    ];
  });

  const [activeToast, setActiveToast] = useState<TriggeredNotification | null>(null);
  const [permission, setPermission] = useState<NotificationPermission>('default');

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setPermission(Notification.permission);
    }
  }, []);

  const requestNotificationPermission = async (): Promise<boolean> => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      const res = await Notification.requestPermission();
      setPermission(res);
      return res === 'granted';
    }
    return false;
  };

  useEffect(() => {
    try {
      localStorage.setItem('raitha_price_alerts_v1', JSON.stringify(alerts));
    } catch {
      // ignore
    }
  }, [alerts]);

  const addAlert = (alert: Omit<PriceAlertItem, 'id'>) => {
    const newItem: PriceAlertItem = {
      ...alert,
      id: `al-${Date.now()}`,
      triggered: false,
    };
    setAlerts((prev) => [newItem, ...prev]);
  };

  const removeAlert = (id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  };

  const toggleAlertActive = (id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, isActive: !a.isActive } : a)));
  };

  const resetTriggeredAlert = (id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, triggered: false } : a)));
  };

  const checkAlerts = (forceTriggerTest: boolean = false) => {
    if (forceTriggerTest && alerts.length > 0) {
      const first = alerts[0];
      const crop = CROPS.find((c) => c.id === first.cropId) || CROPS[0];
      const mandi = MANDIS.find((m) => m.id === first.mandiId) || MANDIS[0];
      const curPrice = Math.round(crop.base * mandi.priceModifier) + 4;
      setActiveToast({
        alertId: first.id,
        cropId: first.cropId,
        cropGlyph: crop.glyph,
        cropName: crop.en,
        mandiName: mandi.nameEn,
        currentPrice: curPrice,
        targetPrice: first.targetPrice,
        condition: first.condition,
      });
      if (permission === 'granted') {
        new Notification('Raitha Sahayaka Price Alert!', {
          body: `${crop.en} reached target price at ${mandi.nameEn}!`,
        });
      }
    }
  };

  const activeAlertsCount = alerts.filter((a) => a.isActive).length;
  const triggeredAlertsCount = alerts.filter((a) => a.triggered).length;

  return {
    alerts,
    addAlert,
    removeAlert,
    toggleAlertActive,
    resetTriggeredAlert,
    checkAlerts,
    activeAlertsCount,
    triggeredAlertsCount,
    activeToast,
    setActiveToast,
    permission,
    requestNotificationPermission,
  };
}
