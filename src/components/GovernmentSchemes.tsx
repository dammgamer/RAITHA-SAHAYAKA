import React, { useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { GOVERNMENT_SCHEMES, GovernmentScheme } from '../data/raithaData';
import {
  FileText,
  Search,
  ExternalLink,
  CheckCircle2,
  HelpCircle,
  Building,
  Award,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';

export const GovernmentSchemes: React.FC = () => {
  const { language, t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = [
    { id: 'all', label: 'All 12 Portals & Schemes (ಎಲ್ಲಾ ಯೋಜನೆಗಳು)' },
    { id: 'income', label: 'Income & Scholarships' },
    { id: 'irrigation', label: 'Irrigation & Farm Ponds' },
    { id: 'subsidy', label: 'Subsidies & Portals' },
    { id: 'insurance', label: 'Crop & Accident Insurance' },
  ];

  const filteredSchemes = GOVERNMENT_SCHEMES.filter((scheme) => {
    const matchesCategory = selectedCategory === 'all' || scheme.category === selectedCategory;
    const matchesSearch =
      scheme.titleEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      scheme.titleKn.includes(searchQuery) ||
      scheme.benefit.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 uppercase tracking-wider mb-1">
          <Building className="w-4 h-4" />
          <span>Karnataka Agriculture Welfare Desk</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 font-display">
          {t('schemes.title', 'Government Schemes & Subsidies')}
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          {t('schemes.sub', 'Support Karnataka farmers can claim right now directly into their bank accounts.')}
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Category Tabs */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl overflow-x-auto scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors ${
                selectedCategory === cat.id
                  ? 'bg-white text-emerald-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={t('schemes.search', 'Search scheme, subsidy, documents...')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
          />
        </div>
      </div>

      {/* Schemes List */}
      <div className="space-y-6">
        {filteredSchemes.map((scheme) => (
          <div
            key={scheme.id}
            className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 hover:border-emerald-400 transition-all space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
                    {scheme.sponsor}
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                    {scheme.category.toUpperCase()}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-slate-900">
                  {language === 'kn' ? scheme.titleKn : scheme.titleEn}
                </h3>
              </div>

              <a
                href={scheme.officialUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-800 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors self-start sm:self-auto shrink-0"
              >
                <span>{t('schemes.applyNow', 'Apply on Official Portal')}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Benefits & Eligibility */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-emerald-50/70 p-4 rounded-xl border border-emerald-100">
                <span className="text-xs font-bold text-emerald-900 uppercase tracking-wider block mb-1">
                  {t('schemes.benefit', 'What you get (ಸೌಲಭ್ಯ)')}
                </span>
                <p className="text-xs text-slate-700 leading-relaxed font-medium">
                  {scheme.benefit}
                </p>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/70">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
                  {t('schemes.eligibility', 'Who can apply (ಅರ್ಹತೆ)')}
                </span>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {scheme.eligibility}
                </p>
              </div>
            </div>

            {/* Required Documents Checklist */}
            <div>
              <span className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-2">
                Mandatory Documents for Verification
              </span>
              <div className="flex flex-wrap gap-2">
                {scheme.documents.map((doc, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 text-xs bg-slate-100 text-slate-700 px-3 py-1 rounded-lg border border-slate-200"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{doc}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}

        {filteredSchemes.length === 0 && (
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
            <p className="text-slate-600 font-medium">
              {t('schemes.empty', 'No schemes match your search.')}
            </p>
          </div>
        )}
      </div>

      {/* FRUITS Karnataka Portal Callout */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <span className="text-xs font-bold text-amber-300 uppercase tracking-wider block mb-1">
            Unified Karnataka Beneficiary ID
          </span>
          <h3 className="text-xl font-bold font-display text-white">
            Register for Karnataka FRUITS ID (FID)
          </h3>
          <p className="text-xs text-slate-400 mt-1 max-w-xl">
            Having an active Farmer Registration and Unified Beneficiary Information System (FRUITS) ID links your Aadhaar, RTC Pahani, and bank account for instant subsidy disbursements without paperwork.
          </p>
        </div>

        <a
          href="https://fruits.karnataka.gov.in"
          target="_blank"
          rel="noreferrer"
          className="px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-emerald-950 font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-md self-start sm:self-auto shrink-0 transition-colors"
        >
          <span>Open FRUITS Portal</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
};
