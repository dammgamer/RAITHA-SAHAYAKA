import React from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { Phone, ExternalLink, TrendingUp, Calculator, ShoppingBag, CloudSun, Droplet, Landmark } from 'lucide-react';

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
                {t('brand.name', 'Raitha Sahayaka')}
              </span>
            </div>
            <p className="text-xs text-emerald-300/80 leading-relaxed">
              {t('footer.desc', "Karnataka’s direct farm-to-mandi digital intelligence network. Empowering farmers across all 31 districts with real net price clarity and direct bulk market access.")}
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider mb-3">
              {t('footer.core', 'Core Modules')}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button onClick={() => setActiveTab('mandi')} className="hover:text-white transition-colors flex items-center gap-2">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{t('nav.mandi', 'Live APMC Mandi Rates')}</span>
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('calculator')} className="hover:text-white transition-colors flex items-center gap-2">
                  <Calculator className="w-3.5 h-3.5 text-amber-300" />
                  <span>{t('nav.calculate', 'Net Profit Realisation Calculator')}</span>
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('market')} className="hover:text-white transition-colors flex items-center gap-2">
                  <ShoppingBag className="w-3.5 h-3.5 text-blue-300" />
                  <span>{t('nav.market', 'Produce Marketplace & 8-Stage Tracker')}</span>
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('schemes')} className="hover:text-white transition-colors flex items-center gap-2">
                  <Landmark className="w-3.5 h-3.5 text-teal-300" />
                  <span>{t('nav.schemes', 'Karnataka Government Schemes')}</span>
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('weather')} className="hover:text-white transition-colors flex items-center gap-2">
                  <CloudSun className="w-3.5 h-3.5 text-sky-300" />
                  <span>{t('nav.weather', '31-District Weather & Advisory')}</span>
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('irrigation')} className="hover:text-white transition-colors flex items-center gap-2">
                  <Droplet className="w-3.5 h-3.5 text-cyan-300" />
                  <span>{t('nav.irrigation', 'Smart Irrigation & Water Budget')}</span>
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider mb-3">
              {t('footer.portals', 'Official Karnataka Portals')}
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
              {t('footer.helpdesk', 'Farmer Help Desk')}
            </h4>
            <div className="space-y-2 text-xs">
              <a
                href="tel:1551"
                className="p-3 bg-emerald-900/60 rounded-xl border border-emerald-800 flex items-center gap-2.5 block hover:bg-emerald-900 transition-colors"
              >
                <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <span className="font-bold text-white block">{t('footer.kisan', 'Kisan Call Centre (Toll-Free)')}</span>
                  <span className="font-mono text-amber-300">1551</span>
                </div>
              </a>

              <a
                href="tel:18004253553"
                className="p-3 bg-emerald-900/60 rounded-xl border border-emerald-800 flex items-center gap-2.5 block hover:bg-emerald-900 transition-colors"
              >
                <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <span className="font-bold text-white block">{t('footer.sahayavani', 'Karnataka Raitha Sahayavani')}</span>
                  <span className="font-mono text-amber-300">1800-425-3553</span>
                </div>
              </a>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs text-emerald-400/80 gap-3">
          <span>
            © {new Date().getFullYear()} {t('brand.name', 'Raitha Sahayaka')} · {t('footer.rights', "Dedicated to Karnataka's Farming Communities.")}
          </span>
          <div className="flex items-center gap-4 flex-wrap">
            <span>{t('footer.districts', '31 Karnataka Districts')}</span>
            <span>·</span>
            <span>{t('footer.mandis', '23 Major APMC Mandis')}</span>
            <span>·</span>
            <span>{language === 'kn' ? '18 ಭಾಷೆಗಳು ಬೆಂಬಲಿತ' : '18 Languages Supported'}</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
