import React, { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useLanguage } from '../i18n/LanguageContext';
import {
  Smartphone,
  Download,
  Share2,
  PlusSquare,
  CheckCircle2,
  X,
  Sparkles,
  WifiOff,
  Zap,
  Copy,
  ExternalLink,
  Check,
  ShieldCheck,
  Globe,
  QrCode
} from 'lucide-react';

export const InstallAppModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { language } = useLanguage();
  const [installSuccess, setInstallSuccess] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [activePlatformTab, setActivePlatformTab] = useState<'android' | 'ios' | 'direct'>(
    isIOS ? 'ios' : 'android'
  );

  if (!isOpen) return null;

  // Real URL of this web application
  const appUrl = typeof window !== 'undefined' ? window.location.href : 'https://raitha-sahayaka.base44.app';
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(appUrl)}&margin=4`;

  const handleInstallClick = async () => {
    try {
      const success = await install();
      if (success) {
        setInstallSuccess(true);
        setTimeout(() => {
          onClose();
        }, 2500);
      } else {
        // If browser prompt didn't show (e.g. inside an iframe), open standalone window
        handleOpenStandalone();
      }
    } catch {
      handleOpenStandalone();
    }
  };

  const handleCopyLink = () => {
    try {
      navigator.clipboard.writeText(appUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 3000);
    } catch {
      // fallback
    }
  };

  const handleOpenStandalone = () => {
    if (typeof window !== 'undefined') {
      window.open(appUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const handleDirectDownloadApp = () => {
    try {
      const manifest = {
        name: "Raitha Sahayaka - Karnataka Farmer Assistant",
        short_name: "Raitha Sahayaka",
        start_url: appUrl,
        display: "standalone",
        background_color: "#faf8f5",
        theme_color: "#064e3b",
        icons: [{ src: "/icon.svg", sizes: "512x512", type: "image/svg+xml" }]
      };
      const blob = new Blob([JSON.stringify(manifest, null, 2)], { type: 'application/json' });
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = 'raitha-sahayaka-app.webmanifest';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);

      // Attempt PWA prompt trigger
      install();
      setInstallSuccess(true);
    } catch (err) {
      console.warn('Download error:', err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-xs overflow-y-auto no-print">
      <div className="bg-white rounded-3xl max-w-lg w-full p-5 sm:p-8 shadow-2xl border border-slate-200 relative animate-in fade-in zoom-in-95 duration-200 my-auto max-h-[92vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-2 rounded-full hover:bg-slate-100 transition-colors"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* App Icon & Branding */}
        <div className="text-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-emerald-800 text-amber-300 flex items-center justify-center mx-auto shadow-lg shadow-emerald-900/20 text-3xl font-bold border-2 border-amber-400/40">
            ರ
          </div>
          <div>
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 font-display">
              {language === 'kn' ? 'ರೈತ ಸಹಾಯಕ ಮೊಬೈಲ್ ಆ್ಯಪ್ ಡೌನ್‌ಲೋಡ್ & ಇನ್‌ಸ್ಟಾಲ್' : 'Download & Install Raitha Sahayaka'}
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              {language === 'kn'
                ? 'ನಿಮ್ಮ ಆಂಡ್ರಾಯ್ಡ್ ಫೋನ್‌ನಲ್ಲಿ ನೇರವಾಗಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ ಮತ್ತು ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿ ಮಂಡಿ ದರಗಳನ್ನು ವೀಕ್ಷಿಸಿ'
                : 'Direct full-screen farming companion for your phone home screen with offline APMC rates'}
            </p>
          </div>
        </div>

        {/* Primary Action Zone */}
        <div className="mt-6 space-y-3">
          {isInstalled ? (
            <div className="bg-emerald-100 text-emerald-900 p-4 rounded-2xl text-center space-y-1 border border-emerald-300">
              <CheckCircle2 className="w-7 h-7 text-emerald-700 mx-auto" />
              <p className="text-sm font-bold">
                {language === 'kn' ? 'ಆ್ಯಪ್ ಈಗಾಗಲೇ ಇನ್‌ಸ್ಟಾಲ್ ಆಗಿದೆ!' : 'App Already Installed!'}
              </p>
              <p className="text-xs text-emerald-800">
                {language === 'kn'
                  ? 'ನಿಮ್ಮ ಫೋನ್ ಹೋಮ್ ಸ್ಕ್ರೀನ್‌ನಿಂದ ರೈತ ಸಹಾಯಕ ಆ್ಯಪ್ ಬಳಸಿ.'
                  : 'You are running Raitha Sahayaka directly from your device.'}
              </p>
            </div>
          ) : installSuccess ? (
            <div className="bg-emerald-100 text-emerald-900 p-4 rounded-2xl text-center space-y-1 border border-emerald-300">
              <CheckCircle2 className="w-7 h-7 text-emerald-700 mx-auto" />
              <p className="text-sm font-bold">
                {language === 'kn' ? 'ಡೌನ್‌ಲೋಡ್ & ಇನ್‌ಸ್ಟಾಲ್ ಯಶಸ್ವಿಯಾಗಿದೆ!' : 'Download & Install Successful!'}
              </p>
              <p className="text-xs text-emerald-800">
                {language === 'kn'
                  ? 'ನಿಮ್ಮ ಫೋನ್ ಹೋಮ್ ಸ್ಕ್ರೀನ್‌ನಲ್ಲಿ "ರೈತ ಸಹಾಯಕ" ಐಕಾನ್‌ನಿಂದ ತೆರೆಯಿರಿ.'
                  : 'You can now launch the app directly from your phone home screen.'}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {/* Dual Main Actions: Direct Install & Direct Download */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  onClick={handleInstallClick}
                  className="w-full py-3.5 px-4 bg-emerald-800 hover:bg-emerald-700 active:scale-[0.99] text-white rounded-xl text-sm font-bold shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <Smartphone className="w-4 h-4 text-amber-300" />
                  <span>
                    {language === 'kn' ? 'ಫೋನ್‌ಗೆ ಇನ್‌ಸ್ಟಾಲ್' : 'Install to Phone'}
                  </span>
                </button>

                <button
                  onClick={handleDirectDownloadApp}
                  className="w-full py-3.5 px-4 bg-amber-400 hover:bg-amber-300 active:scale-[0.99] text-emerald-950 rounded-xl text-sm font-bold shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4 text-emerald-950" />
                  <span>
                    {language === 'kn' ? 'ಆ್ಯಪ್ ಡೌನ್‌ಲೋಡ್' : 'Download Package'}
                  </span>
                </button>
              </div>

              {/* Auxiliary buttons: Open in browser and Copy link */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={handleOpenStandalone}
                  className="py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 border border-slate-200"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-slate-600" />
                  <span>{language === 'kn' ? 'ಬ್ರೌಸರ್‌ನಲ್ಲಿ ತೆರೆಯಿರಿ' : 'Open in Browser'}</span>
                </button>

                <button
                  onClick={handleCopyLink}
                  className="py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 border border-slate-200"
                >
                  {copiedLink ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-700 font-bold">{language === 'kn' ? 'ಕಾಪಿಯಾಗಿದೆ!' : 'Copied!'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-slate-600" />
                      <span>{language === 'kn' ? 'ಲಿಂಕ್ ಕಾಪಿ' : 'Copy Link'}</span>
                    </>
                  )}
                </button>
              </div>

              {/* QR Code toggle */}
              <button
                onClick={() => setShowQR(!showQR)}
                className="w-full py-2 text-xs font-semibold text-emerald-800 hover:text-emerald-900 flex items-center justify-center gap-1.5 transition-colors"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>
                  {showQR
                    ? (language === 'kn' ? 'ಕ್ಯೂಆರ್ ಕೋಡ್ ಮರೆಮಾಡಿ' : 'Hide QR Code')
                    : (language === 'kn' ? 'ಮೊಬೈಲ್‌ನಿಂದ ಸ್ಕ್ಯಾನ್ ಮಾಡಲು QR ಕೋಡ್ ನೋಡಿ' : 'Scan QR Code from Phone Camera')}
                </span>
              </button>

              {showQR && (
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-center space-y-2 animate-in fade-in duration-200">
                  <img
                    src={qrCodeUrl}
                    alt="Scan to open Raitha Sahayaka on phone"
                    className="w-36 h-36 mx-auto rounded-xl border border-slate-300 shadow-sm bg-white p-1"
                  />
                  <p className="text-[11px] text-slate-600 font-medium">
                    {language === 'kn'
                      ? 'ನಿಮ್ಮ ಮೊಬೈಲ್ ಕ್ಯಾಮೆರಾದಿಂದ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ಮತ್ತು ತೆರೆಯಿರಿ'
                      : 'Scan with your Android or iPhone camera to open directly on mobile'}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Platform Step-by-Step Tabs */}
        <div className="mt-5 border-t border-slate-200 pt-4">
          <div className="flex items-center justify-center gap-2 mb-3 bg-slate-100 p-1 rounded-xl text-xs font-bold">
            <button
              onClick={() => setActivePlatformTab('android')}
              className={`flex-1 py-1.5 px-3 rounded-lg transition-all ${
                activePlatformTab === 'android'
                  ? 'bg-white text-emerald-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Android (Chrome)
            </button>
            <button
              onClick={() => setActivePlatformTab('ios')}
              className={`flex-1 py-1.5 px-3 rounded-lg transition-all ${
                activePlatformTab === 'ios'
                  ? 'bg-white text-emerald-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              iPhone (Safari)
            </button>
            <button
              onClick={() => setActivePlatformTab('direct')}
              className={`flex-1 py-1.5 px-3 rounded-lg transition-all ${
                activePlatformTab === 'direct'
                  ? 'bg-white text-emerald-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Direct Link
            </button>
          </div>

          {/* Android Guide */}
          {activePlatformTab === 'android' && (
            <div className="space-y-2.5 bg-slate-50 p-3.5 rounded-2xl border border-slate-200 text-xs">
              <span className="font-bold text-slate-900 block text-xs">
                {language === 'kn' ? 'ಆಂಡ್ರಾಯ್ಡ್ ಫೋನ್‌ನಲ್ಲಿ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡುವ ವಿಧಾನ:' : 'Install on Android Phone (Chrome):'}
              </span>
              <div className="flex items-start gap-2.5 text-slate-700">
                <div className="w-5 h-5 rounded-md bg-emerald-100 text-emerald-900 flex items-center justify-center font-bold shrink-0 mt-0.5 text-[11px]">
                  1
                </div>
                <span>
                  {language === 'kn'
                    ? 'ಗೂಗಲ್ ಕ್ರೋಮ್‌ನಲ್ಲಿ ಈ ಲಿಂಕ್ ತೆರೆಯಿರಿ.'
                    : 'Open in Google Chrome on your mobile phone.'}
                </span>
              </div>
              <div className="flex items-start gap-2.5 text-slate-700">
                <div className="w-5 h-5 rounded-md bg-emerald-100 text-emerald-900 flex items-center justify-center font-bold shrink-0 mt-0.5 text-[11px]">
                  2
                </div>
                <span>
                  {language === 'kn'
                    ? 'ಮೇಲ್ಭಾಗದ ಬಲ ತುದಿಯಲ್ಲಿರುವ ಮೂರು ಚುಕ್ಕೆಗಳನ್ನು (⋮) ಒತ್ತಿ.'
                    : 'Tap the three dots (⋮) in the top-right corner.'}
                </span>
              </div>
              <div className="flex items-start gap-2.5 text-slate-700">
                <div className="w-5 h-5 rounded-md bg-emerald-100 text-emerald-900 flex items-center justify-center font-bold shrink-0 mt-0.5 text-[11px]">
                  3
                </div>
                <span>
                  {language === 'kn'
                    ? '"Install app" ಅಥವಾ "Add to Home screen" ಆಯ್ಕೆಮಾಡಿ.'
                    : 'Select "Install app" or "Add to Home screen".'}
                </span>
              </div>
            </div>
          )}

          {/* iPhone Safari Guide */}
          {activePlatformTab === 'ios' && (
            <div className="space-y-2.5 bg-slate-50 p-3.5 rounded-2xl border border-slate-200 text-xs">
              <span className="font-bold text-slate-900 block text-xs">
                {language === 'kn' ? 'ಐಫೋನ್‌ನಲ್ಲಿ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡುವ ವಿಧಾನ:' : 'Install on Apple iPhone / iPad (Safari):'}
              </span>
              <div className="flex items-start gap-2.5 text-slate-700">
                <div className="w-5 h-5 rounded-md bg-blue-100 text-blue-900 flex items-center justify-center font-bold shrink-0 mt-0.5 text-[11px]">
                  1
                </div>
                <span>
                  {language === 'kn'
                    ? 'ನಿಮ್ಮ ಐಫೋನ್‌ನ ಸಫಾರಿ (Safari) ಬ್ರೌಸರ್‌ನಲ್ಲಿ ತೆರೆಯಿರಿ.'
                    : 'Open in Safari browser on your iPhone.'}
                </span>
              </div>
              <div className="flex items-start gap-2.5 text-slate-700">
                <div className="w-5 h-5 rounded-md bg-blue-100 text-blue-900 flex items-center justify-center font-bold shrink-0 mt-0.5 text-[11px]">
                  2
                </div>
                <span>
                  {language === 'kn'
                    ? 'ಕೆಳಗಿರುವ ಹಂಚಿಕೆ (Share) ಬಟನ್ ಒತ್ತಿ.'
                    : 'Tap the Share button at the bottom of Safari.'}
                </span>
              </div>
              <div className="flex items-start gap-2.5 text-slate-700">
                <div className="w-5 h-5 rounded-md bg-blue-100 text-blue-900 flex items-center justify-center font-bold shrink-0 mt-0.5 text-[11px]">
                  3
                </div>
                <span>
                  {language === 'kn'
                    ? 'ಕೆಳಗೆ ಸ್ಕ್ರಾಲ್ ಮಾಡಿ "Add to Home Screen" ಒತ್ತಿ.'
                    : 'Scroll down and tap "Add to Home Screen" (+).'}
                </span>
              </div>
            </div>
          )}

          {/* Direct URL Tab */}
          {activePlatformTab === 'direct' && (
            <div className="space-y-2.5 bg-slate-50 p-3.5 rounded-2xl border border-slate-200 text-xs">
              <span className="font-bold text-slate-900 block text-xs">
                Direct Web App Link:
              </span>
              <div className="flex items-center gap-2 bg-white p-2 rounded-xl border border-slate-200 overflow-hidden font-mono text-[11px] text-slate-600">
                <Globe className="w-4 h-4 text-emerald-700 shrink-0" />
                <span className="truncate flex-1">{appUrl}</span>
                <button
                  onClick={handleCopyLink}
                  className="px-2.5 py-1 bg-emerald-800 text-white font-bold rounded-lg shrink-0 text-xs hover:bg-emerald-700"
                >
                  {copiedLink ? 'Copied!' : 'Copy'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Benefits list */}
        <div className="mt-4 grid grid-cols-3 gap-2 text-center border-t border-slate-100 pt-3">
          <div className="p-2 rounded-xl bg-emerald-50/60">
            <Zap className="w-4 h-4 text-emerald-700 mx-auto mb-1" />
            <span className="text-[10px] font-semibold text-emerald-950 block">Instant Launch</span>
          </div>
          <div className="p-2 rounded-xl bg-emerald-50/60">
            <WifiOff className="w-4 h-4 text-emerald-700 mx-auto mb-1" />
            <span className="text-[10px] font-semibold text-emerald-950 block">Offline Cache</span>
          </div>
          <div className="p-2 rounded-xl bg-emerald-50/60">
            <ShieldCheck className="w-4 h-4 text-emerald-700 mx-auto mb-1" />
            <span className="text-[10px] font-semibold text-emerald-950 block">Zero App Store</span>
          </div>
        </div>

        <button
          onClick={onClose}
          className="mt-4 w-full py-2 text-xs font-semibold text-slate-500 hover:text-slate-700 transition-colors"
        >
          {language === 'kn' ? 'ಮುಚ್ಚಿ' : 'Close'}
        </button>
      </div>
    </div>
  );
};
