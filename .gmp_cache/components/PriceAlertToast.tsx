import React from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { TriggeredNotification } from '../hooks/usePriceAlerts';
import { BellRing, TrendingUp, TrendingDown, X, ShoppingBag, ArrowRight } from 'lucide-react';

interface PriceAlertToastProps {
  notification: TriggeredNotification | null;
  onDismiss: () => void;
  onNavigateToMarket?: (cropId: string) => void;
  onNavigateToMandi?: () => void;
}

export const PriceAlertToast: React.FC<PriceAlertToastProps> = ({
  notification,
  onDismiss,
  onNavigateToMarket,
  onNavigateToMandi,
}) => {
  const { language } = useLanguage();

  if (!notification) return null;

  return (
    <div className="fixed top-16 sm:top-20 left-3 right-3 sm:left-auto sm:right-4 z-50 max-w-sm sm:w-full animate-in slide-in-from-top-4 fade-in duration-300 no-print">
      <div className="bg-slate-900 text-white rounded-2xl p-4 shadow-2xl border border-amber-400/50 relative overflow-hidden ring-2 ring-amber-400/20">
        {/* Amber Accent Glow */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-400 via-emerald-400 to-amber-300" />

        <button
          onClick={onDismiss}
          className="absolute top-3 right-3 text-slate-400 hover:text-white p-1 rounded-full transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-400 text-emerald-950 flex items-center justify-center text-xl shrink-0 font-bold shadow-md">
            {notification.cropGlyph}
          </div>

          <div className="flex-1 pr-4">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-300 uppercase tracking-wider mb-0.5">
              <BellRing className="w-3 h-3 text-amber-300 animate-bounce" />
              <span>
                {notification.condition === 'above' ? 'Market Target Reached' : 'Floor Price Alert'}
              </span>
            </div>

            <h4 className="font-bold text-white text-sm">
              {notification.cropName} at ₹{notification.currentPrice}/kg!
            </h4>

            <p className="text-xs text-slate-300 mt-0.5">
              {notification.mandiName}: Rate {notification.condition === 'above' ? 'has surged above' : 'has dropped to'} your target of ₹{notification.targetPrice}/kg.
            </p>

            <div className="mt-3 flex items-center gap-2">
              {onNavigateToMarket && (
                <button
                  onClick={() => {
                    onDismiss();
                    onNavigateToMarket(notification.alertId);
                  }}
                  className="px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-emerald-950 font-bold rounded-lg text-xs flex items-center gap-1 shadow-sm transition-colors"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Sell Harvest Now</span>
                </button>
              )}

              {onNavigateToMandi && (
                <button
                  onClick={() => {
                    onDismiss();
                    onNavigateToMandi();
                  }}
                  className="px-2.5 py-1.5 bg-white/10 hover:bg-white/20 text-slate-200 font-semibold rounded-lg text-xs transition-colors"
                >
                  View Mandi
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
