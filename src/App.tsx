/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Header } from './components/Header';
import { HomeOverview } from './components/HomeOverview';
import { MandiDesk } from './components/MandiDesk';
import { NetProfitCalculator } from './components/NetProfitCalculator';
import { Marketplace } from './components/Marketplace';
import { WeatherAdvisory } from './components/WeatherAdvisory';
import { SmartIrrigation } from './components/SmartIrrigation';
import { GovernmentSchemes } from './components/GovernmentSchemes';
import { CropDoctor } from './components/CropDoctor';
import { Footer } from './components/Footer';
import { InstallAppModal } from './components/InstallAppModal';
import { PriceAlertModal } from './components/PriceAlertModal';
import { PriceAlertToast } from './components/PriceAlertToast';
import { LoginModal } from './components/LoginModal';
import { usePriceAlerts } from './hooks/usePriceAlerts';
import { useVoiceAssistant } from './hooks/useVoiceAssistant';
import { VoiceSpeechBar } from './components/VoiceSpeechBar';
import { FPOHub } from './components/FPOHub';
import { PageVoiceGuideBanner } from './components/PageVoiceGuideBanner';
import { ReadOnlyTransactionView, VerifiedTransactionData } from './components/ReadOnlyTransactionView';
import { GeminiFarmerChat } from './components/GeminiFarmerChat';
import { PrecisionFarmingML } from './components/PrecisionFarmingML';
import { WasteLoggingGamification } from './components/WasteLoggingGamification';
import { CROPS, MANDIS } from './data/raithaData';
import {
  Home,
  TrendingUp,
  Calculator,
  ShoppingBag,
  CloudSun,
  Smartphone,
  Bell,
  Building2,
  User,
  PlusCircle,
  Bot
} from 'lucide-react';

function RaithaSahayakaApp() {
  const { language } = useLanguage();
  const { user, isLoggedIn, openLoginModal } = useAuth();
  const [activeTab, setActiveTab] = useState<string>('home');
  const [selectedCropId, setSelectedCropId] = useState<string>('tomato');
  const [farmerDistrictId, setFarmerDistrictId] = useState<string>('kolar');
  const [harvestQty, setHarvestQty] = useState<number>(1000);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState<boolean>(false);
  const [autoOpenSellModal, setAutoOpenSellModal] = useState<boolean>(false);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState<boolean>(false);

  useEffect(() => {
    const handleQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  const [verifiedTransaction, setVerifiedTransaction] = useState<VerifiedTransactionData | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('verify') === 'ksa') {
        const parsedData: VerifiedTransactionData = {
          ref: params.get('ref') || `KSA-NET-${Date.now()}`,
          cropId: params.get('crop') || 'tomato',
          harvestQtyKg: parseFloat(params.get('qty') || '1000'),
          originDistrictId: params.get('orig') || 'kolar',
          vehicleId: params.get('veh') || 'bolero_pickup',
          mandiId: params.get('mandi') || 'bangalore_binny',
          mandiKn: params.get('mkn') || 'ಬೆಂಗಳೂರು ಬಿನ್ನಿಪೇಟೆ',
          mandiEn: params.get('men') || 'Bangalore Binnypet APMC',
          boardRatePerKg: parseFloat(params.get('rate') || '35'),
          grossRevenue: parseFloat(params.get('gross') || '35000'),
          freightCost: parseFloat(params.get('freight') || '2500'),
          totalDeductions: parseFloat(params.get('deduct') || '3200'),
          netRevenue: parseFloat(params.get('net') || '31800'),
          netPerKg: parseFloat(params.get('npk') || '31.8'),
          distanceKm: parseFloat(params.get('dist') || '68'),
          date: params.get('dt') || new Date().toLocaleDateString('en-IN'),
          time: params.get('tm') || new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        };
        setVerifiedTransaction(parsedData);
      }
    }
  }, []);

  const handleExitVerifiedView = () => {
    setVerifiedTransaction(null);
    if (typeof window !== 'undefined') {
      const cleanUrl = window.location.pathname;
      window.history.replaceState({}, '', cleanUrl);
    }
  };

  const [isAlertsModalOpen, setIsAlertsModalOpen] = useState<boolean>(false);
  const [alertTargetCropId, setAlertTargetCropId] = useState<string | undefined>(undefined);
  const [alertTargetMandiId, setAlertTargetMandiId] = useState<string | undefined>(undefined);

  const priceAlerts = usePriceAlerts();
  const voiceAssistant = useVoiceAssistant();

  if (verifiedTransaction) {
    return (
      <ReadOnlyTransactionView
        data={verifiedTransaction}
        onExit={handleExitVerifiedView}
      />
    );
  }

  const handleVoiceSearchResult = (spokenText: string) => {
    const query = spokenText.toLowerCase().trim();

    if (query.includes('sell') || query.includes('ಮಾರಾಟ') || query.includes('ಬೆಳೆ ಮಾರಾಟ') || query.includes('market')) {
      setActiveTab('market');
      const confirmKn = 'ಖಂಡಿತ ಅಣ್ಣಾವ್ರೇ! ನಿಮ್ಮ ಬೆಳೆ ಮಾರಾಟ ಮಾಡಲು ನೇರ ಮಾರುಕಟ್ಟೆ ವಿಭಾಗ ತೆರೆದಿದ್ದೇನೆ.';
      const confirmEn = 'Certainly Annavre! Opening direct produce marketplace.';
      voiceAssistant.speakText(language === 'kn' ? confirmKn : confirmEn, language);
      return;
    }

    if (query.includes('calc') || query.includes('ಲಾಭ') || query.includes('ಲೆಕ್ಕ') || query.includes('profit') || query.includes('ನಿವ್ವಳ')) {
      setActiveTab('calculator');
      const confirmKn = 'ಆಯ್ತು ಗೌಡ್ರೇ! ನಿಮ್ಮ ಕೈಗೆ ಬರುವ ನಿವ್ವಳ ಲಾಭದ ಲೆಕ್ಕಾಚಾರ ತೆರೆದಿದ್ದೇನೆ.';
      const confirmEn = 'Sure Annavre! Opening Net Profit Calculator.';
      voiceAssistant.speakText(language === 'kn' ? confirmKn : confirmEn, language);
      return;
    }

    if (query.includes('doctor') || query.includes('ರೋಗ') || query.includes('ಹುಳು') || query.includes('ಡಾಕ್ಟರ್') || query.includes('disease') || query.includes('ಔಷಧ')) {
      setActiveTab('crop-doctor');
      const confirmKn = 'ನಮಸ್ಕಾರ ಅಣ್ಣಾವ್ರೇ! ನಿಮ್ಮ ಹೊಲದ ಬೆಳೆಗೆ ಬಂದಿರುವ ರೋಗ ಅಥವಾ ಹುಳುವಿನ ಲಕ್ಷಣಗಳನ್ನು ಪರೀಕ್ಷಿಸಲು ಎಐ ಕ್ರಾಪ್ ಡಾಕ್ಟರ್ ತೆರೆದಿದ್ದೇನೆ.';
      const confirmEn = 'Namaskara Annavre! Opening AI Crop Doctor to diagnose pests and crop diseases.';
      voiceAssistant.speakText(language === 'kn' ? confirmKn : confirmEn, language);
      return;
    }

    if (query.includes('weather') || query.includes('ಹವಾಮಾನ') || query.includes('rain') || query.includes('ಮಳೆ') || query.includes('ಸಿಂಪಡಣೆ')) {
      setActiveTab('weather');
      const confirmKn = 'ಆಯ್ತು ಗೌಡ್ರೇ! ನಿಮ್ಮ ಜಿಲ್ಲೆಯ ಇಂದಿನ ಹವಾಮಾನ ವರದಿ, ಮಳೆ ಮುನ್ಸೂಚನೆ ಹಾಗೂ ಕ್ರಿಮಿನಾಶಕ ಸಿಂಪಡಣೆ ಸಲಹೆಗಳನ್ನು ತೆಗೆದುಕೊಂಡಿದ್ದೇನೆ.';
      const confirmEn = 'Sure Annavre! Showing live 31-district weather and pesticide spray advisories.';
      voiceAssistant.speakText(language === 'kn' ? confirmKn : confirmEn, language);
      return;
    }

    setActiveTab('home');
  };

  const handleToggleVoiceSearch = () => {
    if (voiceAssistant.isListening) {
      voiceAssistant.stopListening();
    } else {
      voiceAssistant.startListening(handleVoiceSearchResult, language);
    }
  };

  const handleSelectCropForCalc = (cropId: string) => {
    setSelectedCropId(cropId);
    setActiveTab('calculator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSellCropNow = (cropId: string) => {
    setSelectedCropId(cropId);
    setAutoOpenSellModal(true);
    setActiveTab('market');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAlertForCrop = (cropId: string, mandiId: string) => {
    setAlertTargetCropId(cropId);
    setAlertTargetMandiId(mandiId);
    setIsAlertsModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {gmpQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. Visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions.
          </span>
        </div>
      )}

      <Header
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          if (tab !== 'market') setAutoOpenSellModal(false);
        }}
        farmerDistrict={farmerDistrictId}
        setFarmerDistrict={setFarmerDistrictId}
        onOpenInstallModal={() => setIsInstallModalOpen(true)}
        alertsCount={priceAlerts.activeAlertsCount}
        triggeredAlertsCount={priceAlerts.triggeredAlertsCount}
        onOpenAlertsModal={() => {
          setAlertTargetCropId(undefined);
          setAlertTargetMandiId(undefined);
          setIsAlertsModalOpen(true);
        }}
        onTriggerVoiceSearch={handleToggleVoiceSearch}
        isListening={voiceAssistant.isListening}
      />

      <VoiceSpeechBar
        isSpeaking={voiceAssistant.isSpeaking}
        speakingText={voiceAssistant.speakingText}
        onStopSpeaking={voiceAssistant.stopSpeaking}
        isListening={voiceAssistant.isListening}
        onStopListening={voiceAssistant.stopListening}
        speechRate={voiceAssistant.speechRate}
        onSetSpeechRate={voiceAssistant.setSpeechRate}
        activeVoiceName={voiceAssistant.activeVoiceName}
      />

      <PriceAlertToast
        notification={priceAlerts.activeToast}
        onDismiss={() => priceAlerts.setActiveToast(null)}
        onNavigateToMarket={(cropId) => handleSellCropNow(cropId)}
        onNavigateToMandi={() => {
          setActiveTab('mandi');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <main className="flex-1 pb-20 md:pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-1">
          <PageVoiceGuideBanner
            activeTab={activeTab}
            isSpeaking={voiceAssistant.isSpeaking}
            speakingText={voiceAssistant.speakingText}
            onSpeakText={voiceAssistant.speakText}
            onStopSpeaking={voiceAssistant.stopSpeaking}
          />
        </div>

        {activeTab === 'home' && (
          <HomeOverview
            setActiveTab={setActiveTab}
            selectedCropId={selectedCropId}
            setSelectedCropId={setSelectedCropId}
            farmerDistrictId={farmerDistrictId}
            setFarmerDistrictId={setFarmerDistrictId}
            harvestQty={harvestQty}
            setHarvestQty={setHarvestQty}
            onOpenInstallModal={() => setIsInstallModalOpen(true)}
            onSpeakText={voiceAssistant.speakText}
          />
        )}

        {activeTab === 'mandi' && (
          <MandiDesk
            selectedCropId={selectedCropId}
            farmerDistrictId={farmerDistrictId}
            onSelectCropForCalc={handleSelectCropForCalc}
            onSellCropNow={handleSellCropNow}
            onOpenAlertForCrop={handleOpenAlertForCrop}
            onSpeakText={voiceAssistant.speakText}
          />
        )}

        {activeTab === 'fpo' && (
          <FPOHub
            onSpeakText={voiceAssistant.speakText}
            onNavigateToMandi={() => setActiveTab('mandi')}
          />
        )}

        {activeTab === 'calculator' && (
          <NetProfitCalculator
            selectedCropId={selectedCropId}
            setSelectedCropId={setSelectedCropId}
            farmerDistrictId={farmerDistrictId}
            setFarmerDistrictId={setFarmerDistrictId}
            harvestQty={harvestQty}
            setHarvestQty={setHarvestQty}
          />
        )}

        {activeTab === 'market' && (
          <Marketplace
            farmerDistrictId={farmerDistrictId}
            initialCropId={selectedCropId}
            autoOpenSellModal={autoOpenSellModal}
            onSpeakText={voiceAssistant.speakText}
          />
        )}

        {activeTab === 'weather' && (
          <WeatherAdvisory
            farmerDistrictId={farmerDistrictId}
            setFarmerDistrictId={setFarmerDistrictId}
            onSpeakText={voiceAssistant.speakText}
          />
        )}

        {activeTab === 'irrigation' && <SmartIrrigation />}

        {activeTab === 'schemes' && <GovernmentSchemes />}

        {activeTab === 'crop-doctor' && <CropDoctor />}



        {activeTab === 'precision-ml' && (
          <PrecisionFarmingML
            farmerDistrictId={farmerDistrictId}
            onOpenCropDoctor={() => {
              setActiveTab('crop-doctor');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectCropForCalc={handleSelectCropForCalc}
            onSpeakText={voiceAssistant.speakText}
          />
        )}

        {activeTab === 'waste-logs' && (
          <WasteLoggingGamification
            onSpeakText={voiceAssistant.speakText}
            onNavigateToFPO={() => setActiveTab('fpo')}
          />
        )}
      </main>


      <PriceAlertModal
        isOpen={isAlertsModalOpen}
        onClose={() => setIsAlertsModalOpen(false)}
        initialCropId={alertTargetCropId}
        initialMandiId={alertTargetMandiId}
        alerts={priceAlerts.alerts}
        onAddAlert={priceAlerts.addAlert}
        onRemoveAlert={priceAlerts.removeAlert}
        onToggleActive={priceAlerts.toggleAlertActive}
        onResetTriggered={priceAlerts.resetTriggeredAlert}
        onTestTrigger={() => priceAlerts.checkAlerts(true)}
        permission={priceAlerts.permission}
        onRequestPermission={priceAlerts.requestNotificationPermission}
        onNavigateToMarket={(cropId) => handleSellCropNow(cropId)}
        onNavigateToMandi={() => {
          setActiveTab('mandi');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <InstallAppModal
        isOpen={isInstallModalOpen}
        onClose={() => setIsInstallModalOpen(false)}
      />

      <LoginModal />

      <Footer setActiveTab={setActiveTab} />

      {/* Mobile Bottom Icon Navigation Bar (< 768px) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-1 py-1.5 flex items-center justify-around shadow-lg no-print">
        {[
          { id: 'home', label: language === 'kn' ? 'ಮುಖಪುಟ' : 'Home', Icon: Home },
          { id: 'mandi', label: language === 'kn' ? 'ಮಂಡಿ' : 'Mandi', Icon: TrendingUp },
          { id: 'calculator', label: language === 'kn' ? 'ಲಾಭ' : 'Profit', Icon: Calculator },
          { id: 'market', label: language === 'kn' ? 'ಮಾರುಕಟ್ಟೆ' : 'Market', Icon: ShoppingBag },
          { id: 'schemes', label: language === 'kn' ? 'ಯೋಜನೆ' : 'Schemes', Icon: Building2 },
        ].map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                setActiveTab(id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`flex flex-col items-center justify-center gap-0.5 px-2 py-1 rounded-xl text-[10px] font-semibold transition-colors ${
                isActive ? 'text-emerald-800 bg-emerald-50' : 'text-slate-500 hover:text-emerald-700'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-700' : 'text-slate-500'}`} />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class AppErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, errorMessage: error?.message || 'Unexpected rendering error' };
  }

  componentDidCatch(error: Error) {
    console.error('[Raitha Sahayaka UI ErrorBoundary]:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-3xl border border-rose-200 shadow-xl p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-700 font-bold text-xl flex items-center justify-center mx-auto">
              !
            </div>
            <h2 className="text-lg font-bold text-slate-900 font-display">
              Something went wrong / ತಾಂತ್ರಿಕ ದೋಷ
            </h2>
            <p className="text-xs text-slate-500">{this.state.errorMessage}</p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, errorMessage: '' });
                window.location.reload();
              }}
              className="px-4 py-2 bg-emerald-800 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold cursor-pointer"
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <AppErrorBoundary>
      <LanguageProvider>
        <AuthProvider>
          <RaithaSahayakaApp />
        </AuthProvider>
      </LanguageProvider>
    </AppErrorBoundary>
  );
}
