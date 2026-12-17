import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../i18n/LanguageContext';
import { DISTRICTS } from '../data/raithaData';
import { getTaluksForDistrict } from '../data/karnatakaTaluks';
import { FARM_LOCATION_STORAGE_KEY } from './WeatherAdvisory';
import {
  User,
  Phone,
  MapPin,
  CheckCircle2,
  X,
  Tractor,
  Store,
  Users,
  ShieldCheck,
  KeyRound,
  LogOut,
  Edit3,
  Sparkles,
  ArrowRight
} from 'lucide-react';

export const LoginModal: React.FC = () => {
  const { user, isLoggedIn, login, signInWithGoogle, logout, isLoginModalOpen, closeLoginModal } = useAuth();
  const { language } = useLanguage();

  const [step, setStep] = useState<'details' | 'otp'>('details');
  const [role, setRole] = useState<'farmer' | 'buyer' | 'fpo_member'>('farmer');
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [districtId, setDistrictId] = useState(user?.districtId || 'kolar');
  const [talukVillage, setTalukVillage] = useState(user?.talukVillage || '');
  const [fruitsId, setFruitsId] = useState(user?.fruitsId || '');
  const [otp, setOtp] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('4821');
  const [errorMsg, setErrorMsg] = useState('');
  const [googleLoading, setGoogleLoading] = useState(false);

  if (!isLoginModalOpen) return null;

  const handleGoogleLogin = async () => {
    setErrorMsg('');
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
    } catch (err: any) {
      setErrorMsg(
        language === 'kn'
          ? 'ಗೂಗಲ್ ಲಾಗಿನ್ ವಿಫಲವಾಗಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಬಳಸಿ.'
          : err?.message || 'Google Sign-In failed. Please try again or use mobile OTP below.'
      );
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg(language === 'kn' ? 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಹೆಸರು ನಮೂದಿಸಿ' : 'Please enter your name');
      return;
    }
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      setErrorMsg(
        language === 'kn'
          ? 'ದಯವಿಟ್ಟು 10 ಅಂಕಿಗಳ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ'
          : 'Please enter a valid 10-digit mobile number'
      );
      return;
    }

    setErrorMsg('');
    const randomCode = String(Math.floor(1000 + Math.random() * 9000));
    setGeneratedOtp(randomCode);
    setOtp(randomCode); // auto-fill for frictionless test
    setStep('otp');
  };

  const handleVerifyAndLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp !== generatedOtp && otp !== '1234') {
      setErrorMsg(language === 'kn' ? 'ತಪ್ಪಾದ ಒಟಿಪಿ ಸಂಖ್ಯೆ' : 'Invalid OTP code');
      return;
    }

    const resolvedTalukVillage = talukVillage.trim() || 'Karnataka';
    login({
      name: name.trim(),
      email: '',
      phone: phone.trim(),
      role,
      districtId,
      talukVillage: resolvedTalukVillage,
      fruitsId: fruitsId.trim() || undefined,
    });

    // Also remember this location in FARM_LOCATION_STORAGE_KEY for hyper-local weather
    try {
      if (typeof window !== 'undefined') {
        const d = DISTRICTS.find((item) => item.id === districtId) || DISTRICTS[0];
        const taluks = getTaluksForDistrict(d.id, d.en, d.kn, d.lat, d.lng);
        const firstTaluk = taluks[0];
        const vName = resolvedTalukVillage !== 'Karnataka' ? resolvedTalukVillage : (firstTaluk.villages[0]?.en || `${firstTaluk.en} Grama`);
        const savedLoc = {
          districtId: d.id,
          districtEn: d.en,
          districtKn: d.kn,
          talukId: firstTaluk.id,
          talukEn: firstTaluk.en,
          talukKn: firstTaluk.kn,
          villageName: vName,
          lat: firstTaluk.lat,
          lng: firstTaluk.lng,
          isGpsDetected: false,
        };
        localStorage.setItem(FARM_LOCATION_STORAGE_KEY, JSON.stringify(savedLoc));
      }
    } catch {
      // ignore
    }

    setStep('details');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto no-print animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl max-w-md w-full p-5 sm:p-7 shadow-2xl border border-stone-200 relative my-auto max-h-[92vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={closeLoginModal}
          className="absolute top-4 right-4 p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-full transition-colors"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {isLoggedIn && user ? (
          /* Profile Overview View when already logged in */
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-emerald-800 text-amber-300 font-bold text-2xl flex items-center justify-center shadow-md border border-emerald-700">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full inline-block">
                  {user.role === 'farmer'
                    ? language === 'kn' ? 'ನೋಂದಾಯಿತ ರೈತರು' : 'Verified Farmer'
                    : user.role === 'buyer'
                    ? language === 'kn' ? 'ಸಗಟು ವ್ಯಾಪಾರಿ' : 'Wholesale Buyer'
                    : language === 'kn' ? 'ಎಫ್‌ಪಿಒ ಪ್ರತಿನಿಧಿ' : 'FPO Representative'}
                </span>
                <h3 className="text-xl font-serif font-bold text-stone-900 mt-1">
                  {user.name}
                </h3>
                <p className="text-xs text-stone-500 font-mono">
                  {user.phone ? `+91 ${user.phone}` : user.email}
                </p>
              </div>
            </div>

            <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200 text-xs space-y-2">
              <div className="flex justify-between py-1 border-b border-stone-200/60">
                <span className="text-stone-500">{language === 'kn' ? 'ಜಿಲ್ಲೆ / ತಾಲೂಕು' : 'Location'}:</span>
                <span className="font-semibold text-stone-800">
                  {user.talukVillage}, {DISTRICTS.find((d) => d.id === user.districtId)?.en || user.districtId}
                </span>
              </div>
              {user.fruitsId && (
                <div className="flex justify-between py-1 border-b border-stone-200/60">
                  <span className="text-stone-500">FRUITS FID:</span>
                  <span className="font-mono font-bold text-emerald-800">{user.fruitsId}</span>
                </div>
              )}
              <div className="flex justify-between py-1">
                <span className="text-stone-500">{language === 'kn' ? 'ಖಾತೆ ಸ್ಥಿತಿ' : 'Account Status'}:</span>
                <span className="font-semibold text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{language === 'kn' ? 'ಸಕ್ರಿಯ (Active)' : 'Active Profile'}</span>
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => {
                  logout();
                }}
                className="w-full py-2.5 px-4 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-xl text-xs flex items-center justify-center gap-2 border border-rose-200 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>{language === 'kn' ? 'ಲಾಗ್ ಔಟ್ (Sign Out)' : 'Log Out of Profile'}</span>
              </button>
            </div>
          </div>
        ) : step === 'details' ? (
          /* Step 1: User Profile Form */
          <div className="space-y-4">
            <div className="text-center space-y-1">
              <div className="w-12 h-12 rounded-2xl bg-emerald-800 text-amber-300 font-bold text-xl flex items-center justify-center mx-auto shadow-md">
                <User className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-serif font-bold text-stone-900">
                {language === 'kn' ? 'ರೈತ ಖಾತೆ / ಲಾಗಿನ್' : 'Farmer & Trader Sign In'}
              </h3>
              <p className="text-xs text-stone-500">
                {language === 'kn'
                  ? 'ಬೆಳೆ ಮಾರಾಟ, ಬೆಲೆ ಅಲರ್ಟ್ ಮತ್ತು ಎಫ್‌ಪಿಒ ಖರೀದಿಗೆ ಸುಲಭ ಪ್ರವೇಶ'
                  : 'Fast access to sell harvest lots, price alerts, and FPO trade'}
              </p>
            </div>

            {errorMsg && (
              <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-medium">
                {errorMsg}
              </div>
            )}

            {/* Google Sign-In (Firebase Authentication + Cloud SQL Sync) */}
            <div className="space-y-3">
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={googleLoading}
                className="w-full py-2.5 px-4 bg-white hover:bg-stone-50 active:scale-99 text-stone-800 font-bold text-xs sm:text-sm rounded-xl border border-stone-300 shadow-xs flex items-center justify-center gap-2.5 transition-all cursor-pointer disabled:opacity-60"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                  />
                </svg>
                <span>
                  {googleLoading
                    ? language === 'kn'
                      ? 'ಗೂಗಲ್ ಸಂಪರ್ಕಿಸಲಾಗುತ್ತಿದೆ...'
                      : 'Signing in with Google...'
                    : language === 'kn'
                    ? 'ಗೂಗಲ್ ಖಾತೆಯೊಂದಿಗೆ ಮುಂದುವರಿಯಿರಿ (Cloud Sync)'
                    : 'Continue with Google (Cloud Sync)'}
                </span>
              </button>

              <div className="relative flex items-center py-0.5">
                <div className="flex-grow border-t border-stone-200" />
                <span className="shrink mx-3 text-[10px] font-bold uppercase tracking-wider text-stone-400">
                  {language === 'kn' ? 'ಅಥವಾ ಮೊಬೈಲ್ ಒಟಿಪಿ' : 'or mobile OTP'}
                </span>
                <div className="flex-grow border-t border-stone-200" />
              </div>
            </div>

            <form onSubmit={handleSendOtp} className="space-y-3.5">
              {/* Role Selector */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  {language === 'kn' ? 'ನನ್ನ ಪಾತ್ರ (Select Role)' : 'Account Role'}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('farmer')}
                    className={`py-2 px-1.5 rounded-xl border text-center transition-all ${
                      role === 'farmer'
                        ? 'border-emerald-700 bg-emerald-50 text-emerald-950 font-bold ring-1 ring-emerald-700'
                        : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                    }`}
                  >
                    <Tractor className="w-4 h-4 mx-auto mb-1 text-emerald-700" />
                    <span className="text-[11px] block">{language === 'kn' ? 'ರೈತ' : 'Farmer'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRole('buyer')}
                    className={`py-2 px-1.5 rounded-xl border text-center transition-all ${
                      role === 'buyer'
                        ? 'border-emerald-700 bg-emerald-50 text-emerald-950 font-bold ring-1 ring-emerald-700'
                        : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                    }`}
                  >
                    <Store className="w-4 h-4 mx-auto mb-1 text-emerald-700" />
                    <span className="text-[11px] block">{language === 'kn' ? 'ಖರೀದಿದಾರ' : 'Buyer'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRole('fpo_member')}
                    className={`py-2 px-1.5 rounded-xl border text-center transition-all ${
                      role === 'fpo_member'
                        ? 'border-emerald-700 bg-emerald-50 text-emerald-950 font-bold ring-1 ring-emerald-700'
                        : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                    }`}
                  >
                    <Users className="w-4 h-4 mx-auto mb-1 text-emerald-700" />
                    <span className="text-[11px] block">FPO</span>
                  </button>
                </div>
              </div>

              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  {language === 'kn' ? 'ಪೂರ್ಣ ಹೆಸರು (Full Name)' : 'Full Name'} *
                </label>
                <input
                  type="text"
                  placeholder={language === 'kn' ? 'ಉದಾ. ಮಂಜುನಾಥ್ ಗೌಡ' : 'e.g. Manjunath Gowda'}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-700 focus:bg-white text-stone-900 font-medium"
                  required
                />
              </div>

              {/* Mobile Phone */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  {language === 'kn' ? 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ (Phone Number)' : 'Mobile Phone (10 digits)'} *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-stone-400">
                    +91
                  </span>
                  <input
                    type="tel"
                    maxLength={10}
                    placeholder="98450 12345"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-11 pr-3 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm font-mono font-medium focus:ring-2 focus:ring-emerald-700 focus:bg-white text-stone-900"
                    required
                  />
                </div>
              </div>

              {/* District & Taluk */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    {language === 'kn' ? 'ಜಿಲ್ಲೆ' : 'District'}
                  </label>
                  <select
                    value={districtId}
                    onChange={(e) => setDistrictId(e.target.value)}
                    className="w-full px-2.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-emerald-700 focus:bg-white text-stone-900"
                  >
                    {DISTRICTS.map((d) => (
                      <option key={d.id} value={d.id}>
                        {language === 'kn' ? d.kn : d.en}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    {language === 'kn' ? 'ತಾಲೂಕು / ಊರು' : 'Taluk / Village'}
                  </label>
                  <input
                    type="text"
                    placeholder={language === 'kn' ? 'ಉದಾ. ಶ್ರೀನಿವಾಸಪುರ' : 'e.g. Srinivaspur'}
                    value={talukVillage}
                    onChange={(e) => setTalukVillage(e.target.value)}
                    className="w-full px-2.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-700 focus:bg-white text-stone-900"
                  />
                </div>
              </div>

              {/* Optional Karnataka FRUITS FID */}
              {role === 'farmer' && (
                <div>
                  <label className="block text-xs font-medium text-stone-500 mb-1">
                    {language === 'kn'
                      ? 'ಕರ್ನಾಟಕ ಫ್ರೂಟ್ಸ್ ಐಡಿ (FID - ಐಚ್ಛಿಕ)'
                      : 'Karnataka FRUITS FID (Optional)'}
                  </label>
                  <input
                    type="text"
                    placeholder="FID-KA-12345"
                    value={fruitsId}
                    onChange={(e) => setFruitsId(e.target.value)}
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono focus:ring-2 focus:ring-emerald-700 text-stone-900"
                  />
                </div>
              )}

              <button
                type="submit"
                className="w-full mt-2 py-3 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-sm font-bold shadow-md transition-all flex items-center justify-center gap-1.5"
              >
                <span>{language === 'kn' ? 'ಒಟಿಪಿ ಪಡೆಯಿರಿ ಮತ್ತು ಮುಂದುವರಿಯಿರಿ' : 'Continue to OTP Verification'}</span>
                <ArrowRight className="w-4 h-4 text-amber-300" />
              </button>
            </form>
          </div>
        ) : (
          /* Step 2: OTP Verification */
          <div className="space-y-4">
            <div className="text-center space-y-1">
              <div className="w-12 h-12 rounded-2xl bg-amber-400 text-emerald-950 font-bold text-xl flex items-center justify-center mx-auto shadow-md">
                <KeyRound className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-serif font-bold text-stone-900">
                {language === 'kn' ? 'ಒಟಿಪಿ ದೃಢೀಕರಣ' : 'Verify Mobile OTP'}
              </h3>
              <p className="text-xs text-stone-500">
                {language === 'kn'
                  ? `+91 ${phone} ಸಂಖ್ಯೆಗೆ ಕಳುಹಿಸಲಾದ 4 ಅಂಕಿಗಳ ಕೋಡ್ ನಮೂದಿಸಿ`
                  : `Enter the 4-digit verification code sent to +91 ${phone}`}
              </p>
            </div>

            {/* Simulated instant OTP note for convenience */}
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-1">
              <span className="text-[11px] text-emerald-800 font-semibold block">
                {language === 'kn' ? 'ದೃಢೀಕರಣ ಒಟಿಪಿ ಕೋಡ್:' : 'Verification OTP Code:'}
              </span>
              <span className="text-lg font-mono font-bold tracking-widest text-emerald-950">
                {generatedOtp}
              </span>
              <span className="text-[10px] text-emerald-700 block">
                ({language === 'kn' ? 'ಸ್ವಯಂ ದೃಢೀಕರಣ ಕೋಡ್' : 'Auto-detected verification code'})
              </span>
            </div>

            {errorMsg && (
              <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-medium text-center">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleVerifyAndLogin} className="space-y-3.5">
              <div>
                <input
                  type="text"
                  maxLength={4}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="• • • •"
                  className="w-full text-center tracking-widest text-2xl font-mono font-bold py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-emerald-700 focus:bg-white text-stone-900"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-sm font-bold shadow-md transition-all flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4 text-amber-300" />
                <span>{language === 'kn' ? 'ಖಚಿತಪಡಿಸಿ ಮತ್ತು ಲಾಗಿನ್ ಆಗಿ' : 'Confirm & Sign In'}</span>
              </button>

              <button
                type="button"
                onClick={() => setStep('details')}
                className="w-full py-2 text-xs font-semibold text-stone-500 hover:text-stone-700"
              >
                {language === 'kn' ? '← ವಿವರಗಳನ್ನು ಬದಲಾಯಿಸಿ' : '← Edit Mobile / Name'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
