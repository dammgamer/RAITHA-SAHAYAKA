import React from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { Phone, ExternalLink, ShieldCheck, Heart } from 'lucide-react';

export const Footer: React.FC<{ setActiveTab: (tab: string) => void }> = ({ setActiveTab }) => {
  const { language, t } = useLanguage();

  return (
    <footer className="bg-emerald-950 text-emerald-200 border-t border-emerald-900/60 pt-12 pb-28 lg:pb-16 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-emerald-900">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-amber-400 text-emerald-950 flex items-center justify-center font-bold text-base">
                ರ
              </div>
              <span className="text-lg font-bold text-white font-display">
                {language === 'kn' ? 'ರೈತ ಸಹಾಯಕ' : 'Raitha Sahayaka'}
              </span>
            </div>
            <p className="text-xs text-emerald-300/80 leading-relaxed">
              Karnataka’s direct farm-to-mandi digital intelligence network. Empowering farmers across all 31 districts with real net price clarity and direct bulk market access.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider mb-3">
              Core Modules
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button onClick={() => setActiveTab('mandi')} className="hover:text-white transition-colors">
                  {t('nav.mandi', 'Live APMC Mandi Rates')}
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('calculator')} className="hover:text-white transition-colors">
                  {t('nav.calculate', 'Net Profit Realisation Calculator')}
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('market')} className="hover:text-white transition-colors">
                  {t('nav.market', 'Produce Marketplace & 8-Stage Tracker')}
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('weather')} className="hover:text-white transition-colors">
                  {t('nav.weather', '31-District Weather & Advisory')}
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('irrigation')} className="hover:text-white transition-colors">
                  {t('nav.irrigation', 'Smart Irrigation & Water Budget')}
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider mb-3">
              Official Karnataka Portals
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a
                  href="https://fruits.karnataka.gov.in"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors flex items-center gap-1"
                >
                  <span>FRUITS Portal (FID Registration)</span>
                  <ExternalLink className="w-3 h-3 text-emerald-400" />
                </a>
              </li>
              <li>
                <a
                  href="https://raitamitra.karnataka.gov.in"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors flex items-center gap-1"
                >
                  <span>Raitha Mitra (Dept of Agriculture)</span>
                  <ExternalLink className="w-3 h-3 text-emerald-400" />
                </a>
              </li>
              <li>
                <a
                  href="https://pmkisan.gov.in"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors flex items-center gap-1"
                >
                  <span>PM-KISAN Samman Nidhi</span>
                  <ExternalLink className="w-3 h-3 text-emerald-400" />
                </a>
              </li>
              <li>
                <a
                  href="https://pmfby.gov.in"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors flex items-center gap-1"
                >
                  <span>PMFBY Crop Insurance</span>
                  <ExternalLink className="w-3 h-3 text-emerald-400" />
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider mb-3">
              Farmer Help Desk
            </h4>
            <div className="space-y-2 text-xs">
              <a
                href="tel:1551"
                className="p-3 bg-emerald-900/60 rounded-xl border border-emerald-800 flex items-center gap-2.5 block hover:bg-emerald-900 transition-colors"
              >
                <Phone className="w-4 h-4 text-amber-400" />
                <div>
                  <span className="font-bold text-white block">Kisan Call Centre (Toll-Free)</span>
                  <span className="font-mono text-amber-300">1551 (All Karnataka Districts)</span>
                </div>
              </a>

              <a
                href="tel:18004253553"
                className="p-3 bg-emerald-900/60 rounded-xl border border-emerald-800 flex items-center gap-2.5 block hover:bg-emerald-900 transition-colors"
              >
                <Phone className="w-4 h-4 text-amber-400" />
                <div>
                  <span className="font-bold text-white block">Karnataka Raitha Sahayavani</span>
                  <span className="font-mono text-amber-300">1800-425-3553</span>
                </div>
              </a>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs text-emerald-400/80 gap-3">
          <span>
            © {new Date().getFullYear()} Raitha Sahayaka · Dedicated to Karnataka's Farming Communities.
          </span>
          <div className="flex items-center gap-4">
            <span>31 Karnataka Districts</span>
            <span>·</span>
            <span>23 Major APMC Mandis</span>
            <span>·</span>
            <span>7 Languages Supported</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
