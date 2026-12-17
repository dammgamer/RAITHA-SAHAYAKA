import React, { useState } from 'react';
import { useLanguage, SUPPORTED_LANGUAGES, SupportedLanguage } from '../i18n/LanguageContext';
import { Phone, Globe, Menu, X, ArrowUpRight, Smartphone, Download, Bell, Mic, MicOff, User, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  farmerDistrict: string;
  setFarmerDistrict: (districtId: string) => void;
  onOpenInstallModal: () => void;
  alertsCount?: number;
  triggeredAlertsCount?: number;
  onOpenAlertsModal: () => void;
  onTriggerVoiceSearch?: () => void;
  isListening?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  onOpenInstallModal,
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
    { id: 'home', label: t('nav.home', 'Home') },
    { id: 'precision-ml', label: language === 'kn' ? 'AI/ML ಲ್ಯಾಬ್' : 'Precision ML' },
    { id: 'waste-logs', label: language === 'kn' ? 'ತ್ಯಾಜ್ಯ & ಸಹಾಯಧನ' : 'Waste & Subsidies' },
    { id: 'mandi', label: t('nav.mandi', 'Mandi Rates') },
    { id: 'calculator', label: t('nav.calculate', 'Net Calculator') },
    { id: 'market', label: t('nav.market', 'Marketplace') },
    { id: 'fpo', label: language === 'kn' ? 'ಎಫ್‌ಪಿಒ ಹಬ್' : 'FPO Hub' },
    { id: 'weather', label: t('nav.weather', 'Weather') },
    { id: 'irrigation', label: t('nav.irrigation', 'Irrigation') },
    { id: 'schemes', label: t('nav.schemes', 'Govt Schemes') },
    { id: 'crop-doctor', label: t('nav.diagnosis', 'AI Crop Doctor') },
    { id: 'ai-advisor', label: language === 'kn' ? 'ಎಐ ಸಲಹೆಗಾರ' : 'AI Advisor' },
  ];

  const currentLangObj = SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0];

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-emerald-900/10 shadow-xs">
      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-15 sm:h-16 gap-2 sm:gap-4">
          {/* Brand Zone */}
          <button
            onClick={() => {
              setActiveTab('home');
              setMobileMenuOpen(false);
            }}
            className="flex items-center gap-2 sm:gap-2.5 text-left group focus:outline-hidden shrink-0"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-emerald-700 text-amber-300 flex items-center justify-center font-bold text-base sm:text-lg shadow-xs group-hover:bg-emerald-800 transition-colors">
              ರ
            </div>
            <div className="flex flex-col">
              <span className="text-base sm:text-lg font-bold tracking-tight text-emerald-950 group-hover:text-emerald-700 transition-colors whitespace-nowrap">
                {language === 'kn' ? 'ರೈತ ಸಹಾಯಕ' : 'Raitha Sahayaka'}
              </span>
              <span className="text-[10px] sm:text-[11px] text-slate-500 font-medium whitespace-nowrap -mt-0.5 hidden xs:block">
                {language === 'kn' ? 'ಕರ್ನಾಟಕ ಕೃಷಿ ಮಾರುಕಟ್ಟೆ' : "Karnataka's Farm Market Desk"}
              </span>
            </div>
          </button>

          {/* Nav Links: Clean typography */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2 text-sm font-medium">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`px-2.5 xl:px-3 py-1.5 rounded-md transition-all whitespace-nowrap text-xs xl:text-sm font-medium ${
                    isActive
                      ? 'bg-emerald-800 text-white shadow-xs'
                      : 'text-slate-700 hover:text-emerald-900 hover:bg-emerald-50'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Action Zone */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Single Clean Multilingual Dropdown */}
            <div className="relative">
              <button
                onClick={() => setLangMenuOpen(!langMenuOpen)}
                className="flex items-center gap-1 px-2 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                title="Change language"
              >
                <Globe className="w-3.5 h-3.5 text-emerald-700" />
                <span className="font-semibold text-xs">{currentLangObj.nativeName}</span>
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
                className={`p-2 rounded-lg transition-colors flex items-center justify-center ${
                  isListening
                    ? 'bg-rose-500 text-white animate-pulse shadow-md ring-2 ring-rose-400'
                    : 'text-slate-700 hover:text-emerald-900 hover:bg-emerald-50'
                }`}
                title={language === 'kn' ? 'ಧ್ವನಿ ಹುಡುಕಾಟ (ಹೇಳಿ ಮಾತನಾಡಿ)' : 'Voice Search (Speak crop name)'}
                aria-label="Voice Search"
              >
                {isListening ? (
                  <MicOff className="w-5 h-5" />
                ) : (
                  <Mic className="w-5 h-5 text-emerald-800" />
                )}
              </button>
            )}

            {/* Crop Price Alert Bell Button */}
            <button
              onClick={onOpenAlertsModal}
              className="relative p-2 text-slate-700 hover:text-emerald-900 hover:bg-emerald-50 rounded-lg transition-colors"
              title={language === 'kn' ? 'ಬೆಳೆ ದರ ಎಚ್ಚರಿಕೆಗಳು (Price Alerts)' : 'Crop Price Alerts'}
              aria-label="Price Alerts"
            >
              <Bell className={`w-5 h-5 ${triggeredAlertsCount && triggeredAlertsCount > 0 ? 'text-amber-500 animate-bounce' : 'text-slate-700'}`} />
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

            {/* Farmer Profile / Sign In Button */}
            <button
              onClick={openLoginModal}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors border shadow-2xs whitespace-nowrap ${
                isLoggedIn && user
                  ? 'bg-emerald-50 text-emerald-950 border-emerald-300 hover:bg-emerald-100'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
              title={isLoggedIn ? (language === 'kn' ? 'ನನ್ನ ಪ್ರೊಫೈಲ್' : 'Farmer Profile') : (language === 'kn' ? 'ರೈತ ಲಾಗಿನ್' : 'Farmer Sign In')}
            >
              {isLoggedIn && user ? (
                <>
                  <div className="w-5 h-5 rounded-full bg-emerald-800 text-amber-300 font-bold text-[10px] flex items-center justify-center shrink-0">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden sm:inline font-bold truncate max-w-[80px]">
                    {user.name.split(' ')[0]}
                  </span>
                </>
              ) : (
                <>
                  <User className="w-3.5 h-3.5 text-emerald-700" />
                  <span>{language === 'kn' ? 'ಲಾಗಿನ್' : 'Sign In'}</span>
                </>
              )}
            </button>

            {/* Install App Button */}
            <button
              onClick={onOpenInstallModal}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-emerald-800 hover:bg-emerald-700 rounded-lg shadow-xs transition-colors whitespace-nowrap"
              title="Install app on your phone"
            >
              <Smartphone className="w-3.5 h-3.5 text-amber-400" />
              <span>{language === 'kn' ? 'ಆ್ಯಪ್ ಇನ್‌ಸ್ಟಾಲ್' : 'Install App'}</span>
            </button>

            {/* Quick Action Button */}
            <button
              onClick={() => setActiveTab('calculator')}
              className="hidden md:flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold text-emerald-950 bg-amber-400 hover:bg-amber-300 rounded-lg shadow-xs transition-colors whitespace-nowrap"
            >
              <span>{t('home.ctaCalculate', 'Work out my net')}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 shadow-lg">
          {/* User Profile Bar in Mobile Menu */}
          <div className="bg-emerald-50 p-3 rounded-2xl border border-emerald-200 mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-800 text-amber-300 font-bold text-base flex items-center justify-center shadow-xs">
                {isLoggedIn && user ? user.name.charAt(0).toUpperCase() : <User className="w-5 h-5" />}
              </div>
              <div>
                <span className="text-xs font-bold text-stone-900 block">
                  {isLoggedIn && user ? user.name : language === 'kn' ? 'ರೈತ ಖಾತೆ / ಲಾಗಿನ್' : 'Farmer Sign In'}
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

          <div className="space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === item.id
                    ? 'bg-emerald-800 text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {item.label}
              </button>
            ))}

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

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenInstallModal();
              }}
              className="w-full mt-2 flex items-center justify-center gap-2 py-3 px-4 bg-amber-400 text-emerald-950 font-bold rounded-xl text-sm shadow-sm"
            >
              <Smartphone className="w-4 h-4" />
              <span>{language === 'kn' ? 'ಫೋನ್‌ಗೆ ಆ್ಯಪ್ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿ' : 'Install App on Phone'}</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
