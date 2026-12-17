import React, { useState } from 'react';
import { useLanguage, SUPPORTED_LANGUAGES } from '../i18n/LanguageContext';
import {
  Globe,
  Menu,
  X,
  Bell,
  Mic,
  MicOff,
  User,
  Home,
  Cpu,
  Recycle,
  TrendingUp,
  Calculator,
  ShoppingBag,
  Building2,
  CloudSun,
  Droplet,
  Landmark,
  HeartPulse,
  Bot,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  farmerDistrict: string;
  setFarmerDistrict: (districtId: string) => void;
  onOpenInstallModal?: () => void;
  alertsCount?: number;
  triggeredAlertsCount?: number;
  onOpenAlertsModal: () => void;
  onTriggerVoiceSearch?: () => void;
  isListening?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  alertsCount,
  triggeredAlertsCount,
  onOpenAlertsModal,
  onTriggerVoiceSearch,
  isListening,
}) => {
  const { language, setLanguage, t } = useLanguage();
  const { user, isLoggedIn, openLoginModal } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);

  const navItems = [
    { id: 'home', label: t('nav.home', 'Home'), Icon: Home },
    { id: 'mandi', label: t('nav.mandi', 'Mandi Rates'), Icon: TrendingUp },
    { id: 'calculator', label: t('nav.calculate', 'Net Calculator'), Icon: Calculator },
    { id: 'market', label: t('nav.market', 'Marketplace'), Icon: ShoppingBag },
    { id: 'schemes', label: t('nav.schemes', 'Govt Schemes'), Icon: Landmark },
    { id: 'weather', label: t('nav.weather', 'Weather'), Icon: CloudSun },
    { id: 'irrigation', label: t('nav.irrigation', 'Irrigation'), Icon: Droplet },
    { id: 'precision-ml', label: t('nav.precisionMl', 'Precision ML'), Icon: Cpu },
    { id: 'waste-logs', label: t('nav.waste', 'Waste & Subsidies'), Icon: Recycle },
    { id: 'fpo', label: t('nav.fpo', 'FPO Hub'), Icon: Building2 },
  ];

  const currentLangObj = SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0];

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-emerald-900/10 shadow-xs">
      {/* Single-Row Top Bar: Brand + Inline Icon & Full-Name Nav + Compact Utility Controls */}
      <div className="max-w-[1440px] mx-auto px-3 sm:px-5">
        <div className="flex items-center justify-between h-15 sm:h-16 gap-2 lg:gap-3">
          {/* Left: Brand Zone */}
          <button
            onClick={() => {
              setActiveTab('home');
              setMobileMenuOpen(false);
            }}
            className="flex items-center gap-1.5 sm:gap-2 text-left group focus:outline-hidden shrink-0 cursor-pointer"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-emerald-700 text-amber-300 flex items-center justify-center font-bold text-base sm:text-lg shadow-xs group-hover:bg-emerald-800 transition-colors shrink-0">
              ರ
            </div>
            <span className="text-sm sm:text-base font-bold tracking-tight text-emerald-950 group-hover:text-emerald-700 transition-colors whitespace-nowrap">
              {t('brand.name', 'Raitha Sahayaka')}
            </span>
          </button>

          {/* Center: Clean Icon + Full-Name Feature Row right next to Raitha Sahayaka */}
          <nav
            aria-label="Primary Features"
            className="hidden md:flex flex-1 min-w-0 items-center justify-start xl:justify-center gap-1 overflow-x-auto scrollbar-none py-1 px-1"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              const NavIcon = item.Icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  title={item.label}
                  aria-label={item.label}
                  className={`flex flex-col items-center justify-center gap-0.5 px-2 py-1 rounded-xl transition-all cursor-pointer shrink-0 ${
                    isActive
                      ? 'bg-emerald-800 text-white shadow-xs'
                      : 'text-slate-700 hover:text-emerald-900 hover:bg-emerald-50'
                  }`}
                >
                  <NavIcon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-amber-300' : 'text-emerald-700'
                    }`}
                  />
                  <span className="text-[10px] font-semibold leading-tight whitespace-nowrap">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Right Action Zone: Language, Voice Mic, Alerts Bell, User First-Letter Avatar */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {/* Compact Multilingual Dropdown */}
            <div className="relative">
              <button
                onClick={() => setLangMenuOpen(!langMenuOpen)}
                className="flex items-center gap-1 px-2 py-1.5 text-[11px] sm:text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                title="Change language"
              >
                <Globe className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span className="font-semibold text-[11px] sm:text-xs max-w-[56px] sm:max-w-[72px] truncate">
                  {currentLangObj.nativeName}
                </span>
              </button>

              {langMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setLangMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-52 max-h-80 overflow-y-auto bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50 scrollbar-thin">
                    <div className="sticky top-0 bg-white px-3 py-1.5 border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      Select Language / ಭಾಷೆ
                    </div>
                    {SUPPORTED_LANGUAGES.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => {
                          setLanguage(lang.code);
                          setLangMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 text-left text-xs transition-colors ${
                          language === lang.code
                            ? 'bg-emerald-50 text-emerald-900 font-bold'
                            : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span>{lang.flag}</span>
                          <span>{lang.nativeName}</span>
                        </span>
                        <span className="text-[11px] text-slate-400 font-normal">{lang.name}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Voice Search / Voice Assistant Mic Button */}
            {onTriggerVoiceSearch && (
              <button
                onClick={onTriggerVoiceSearch}
                className={`w-8 h-8 rounded-lg transition-colors flex items-center justify-center cursor-pointer ${
                  isListening
                    ? 'bg-rose-500 text-white animate-pulse shadow-md ring-2 ring-rose-400'
                    : 'text-slate-700 hover:text-emerald-900 hover:bg-emerald-50'
                }`}
                title={language === 'kn' ? 'ಧ್ವನಿ ಹುಡುಕಾಟ (ಹೇಳಿ ಮಾತನಾಡಿ)' : 'Voice Search (Speak crop name)'}
                aria-label="Voice Search"
              >
                {isListening ? (
                  <MicOff className="w-4 h-4" />
                ) : (
                  <Mic className="w-4 h-4 text-emerald-800" />
                )}
              </button>
            )}

            {/* Crop Price Alert Bell Button */}
            <button
              onClick={onOpenAlertsModal}
              className="relative w-8 h-8 flex items-center justify-center text-slate-700 hover:text-emerald-900 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
              title={language === 'kn' ? 'ಬೆಳೆ ದರ ಎಚ್ಚರಿಕೆಗಳು (Price Alerts)' : 'Crop Price Alerts'}
              aria-label="Price Alerts"
            >
              <Bell className={`w-4 h-4 ${triggeredAlertsCount && triggeredAlertsCount > 0 ? 'text-amber-500 animate-bounce' : 'text-slate-700'}`} />
              {alertsCount !== undefined && alertsCount > 0 && (
                <span className={`absolute -top-0.5 -right-0.5 text-[10px] font-bold font-mono px-1.5 py-0.2 rounded-full shadow-xs ${
                  triggeredAlertsCount && triggeredAlertsCount > 0
                    ? 'bg-amber-400 text-emerald-950 ring-2 ring-white animate-pulse'
                    : 'bg-emerald-800 text-white'
                }`}>
                  {alertsCount}
                </span>
              )}
            </button>

            {/* Farmer Profile / Sign In: First-Letter Avatar Only (No full name text) */}
            <button
              onClick={openLoginModal}
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors border shadow-2xs shrink-0 cursor-pointer ${
                isLoggedIn && user
                  ? 'bg-emerald-800 text-amber-300 border-emerald-900 hover:bg-emerald-700 font-bold text-xs'
                  : 'bg-slate-100 text-emerald-800 border-slate-200 hover:bg-emerald-50'
              }`}
              title={
                isLoggedIn && user
                  ? user.name
                  : language === 'kn'
                  ? 'ರೈತ ಲಾಗಿನ್'
                  : 'Farmer Sign In'
              }
              aria-label={isLoggedIn && user ? user.name : 'Farmer Sign In'}
            >
              {isLoggedIn && user ? (
                <span>{user.name.trim().charAt(0).toUpperCase()}</span>
              ) : (
                <User className="w-4 h-4" />
              )}
            </button>

            {/* Mobile menu button (< 768px only) */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden w-8 h-8 flex items-center justify-center rounded-lg text-slate-700 hover:text-slate-900 hover:bg-slate-100 shrink-0 cursor-pointer"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu (< 768px) */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 shadow-lg">
          {/* User Profile Bar in Mobile Menu */}
          <div className="bg-emerald-50 p-3 rounded-2xl border border-emerald-200 mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-emerald-800 text-amber-300 font-bold text-sm flex items-center justify-center shadow-xs">
                {isLoggedIn && user ? user.name.trim().charAt(0).toUpperCase() : <User className="w-4 h-4" />}
              </div>
              <div>
                <span className="text-xs font-bold text-stone-900 block">
                  {isLoggedIn && user ? user.name : language === 'kn' ? 'ರೈತ ಖಾತೆ' : 'Farmer Account'}
                </span>
                <span className="text-[11px] text-stone-500 block">
                  {isLoggedIn && user ? `+91 ${user.phone}` : language === 'kn' ? 'ಬೆಳೆ ಮಾರಾಟ ಮಾಡಲು ಲಾಗಿನ್ ಆಗಿ' : 'Sign in to sell harvest'}
                </span>
              </div>
            </div>

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                openLoginModal();
              }}
              className="px-3 py-1.5 bg-emerald-800 text-white rounded-lg text-xs font-bold shadow-xs hover:bg-emerald-700"
            >
              {isLoggedIn ? (language === 'kn' ? 'ಪ್ರೊಫೈಲ್' : 'Profile') : (language === 'kn' ? 'ಲಾಗಿನ್' : 'Sign In')}
            </button>
          </div>

          <div className="mb-4 bg-slate-50 p-2 rounded-2xl border border-slate-200">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block px-1 mb-1.5">
              Select Language (11 Languages) / ಭಾಷೆ
            </span>
            <div className="grid grid-cols-2 gap-1.5 max-h-48 overflow-y-auto scrollbar-thin pr-1">
              {SUPPORTED_LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => {
                    setLanguage(lang.code);
                    setMobileMenuOpen(false);
                  }}
                  className={`py-2 px-2.5 text-xs rounded-xl border text-left flex items-center justify-between transition-colors ${
                    language === lang.code
                      ? 'border-emerald-600 bg-emerald-600 text-white font-bold shadow-xs'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="truncate">{lang.nativeName}</span>
                  <span className={`text-[10px] font-mono ${language === lang.code ? 'text-emerald-100' : 'text-slate-400'}`}>
                    {lang.code.toUpperCase()}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Mobile Icon Grid for all 12 modules */}
          <div className="grid grid-cols-3 gap-2">
            {navItems.map((item) => {
              const NavIcon = item.Icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex flex-col items-center justify-center gap-1.5 p-2.5 rounded-xl border text-center transition-colors ${
                    isActive
                      ? 'bg-emerald-800 text-white border-emerald-900 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-emerald-50'
                  }`}
                >
                  <NavIcon className={`w-5 h-5 shrink-0 ${isActive ? 'text-amber-300' : 'text-emerald-700'}`} />
                  <span className="text-[11px] font-semibold leading-tight line-clamp-1">{item.label}</span>
                </button>
              );
            })}
          </div>

          <button
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenAlertsModal();
            }}
            className="w-full mt-3 flex items-center justify-between py-2.5 px-4 bg-emerald-50 text-emerald-950 font-bold rounded-xl text-sm border border-emerald-200"
          >
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-emerald-700" />
              <span>{language === 'kn' ? 'ಬೆಳೆ ದರ ಎಚ್ಚರಿಕೆಗಳು' : 'Crop Price Alerts'}</span>
            </div>
            {alertsCount !== undefined && alertsCount > 0 && (
              <span className="bg-emerald-800 text-amber-300 text-xs px-2 py-0.5 rounded-full font-mono font-bold">
                {alertsCount}
              </span>
            )}
          </button>
        </div>
      )}
    </header>
  );
};
