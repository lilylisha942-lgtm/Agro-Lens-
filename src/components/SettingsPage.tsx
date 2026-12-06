import { useState, type FormEvent } from 'react';
import { Check, Loader2, LogOut, ShieldCheck, Info } from 'lucide-react';
import { LANGUAGE_OPTIONS, TRANSLATIONS } from '../i18n/translations';
import type { FarmerProfile, LanguageCode } from '../types';

interface SettingsPageProps {
  profile: FarmerProfile;
  language: LanguageCode;
  onSaveProfile: (updates: {
    displayName: string;
    farmName: string;
    locationName: string;
    preferredLanguage: LanguageCode;
  }) => Promise<void>;
  onLogout: () => Promise<void>;
}

export function SettingsPage({
  profile,
  language,
  onSaveProfile,
  onLogout,
}: SettingsPageProps) {
  const t = TRANSLATIONS[language];
  const [displayName, setDisplayName] = useState(profile.displayName || '');
  const [farmName, setFarmName] = useState(profile.farmName || '');
  const [locationName, setLocationName] = useState(profile.locationName || '');
  const [preferredLanguage, setPreferredLanguage] = useState<LanguageCode>(language);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    setSaving(true);
    setSavedNotice(false);
    try {
      await onSaveProfile({
        displayName: displayName.trim(),
        farmName: farmName.trim(),
        locationName: locationName.trim(),
        preferredLanguage,
      });
      setSavedNotice(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#26392E]">
          {t.settings.title}
        </h1>
        <p className="text-sm text-[#34483B]/80 mt-1">{t.settings.subtitle}</p>
      </div>

      {/* Farmer Profile Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#34483B]/10 rounded-2xl p-6 sm:p-7 space-y-5"
      >
        <div className="flex items-center gap-4 pb-5 border-b border-[#34483B]/10">
          <img
            src="/src/assets/images/farmer_avatar_portrait_1796585520180.jpg"
            alt={profile.displayName}
            referrerPolicy="no-referrer"
            className="w-14 h-14 rounded-full object-cover border border-[#34483B]/15 shrink-0"
          />
          <div>
            <h2 className="font-display text-lg font-semibold text-[#26392E]">
              {t.settings.profileSection}
            </h2>
            <p className="text-xs text-[#34483B]/75">{profile.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#34483B] mb-1.5" htmlFor="set-name">
              {t.settings.nameLabel}
            </label>
            <input
              id="set-name"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={120}
              required
              className="w-full min-h-[42px] rounded-xl border border-[#34483B]/20 bg-[#FAF7F1]/55 px-3.5 py-2 text-sm text-[#26392E] focus:outline-none focus:ring-2 focus:ring-[#BD7052]/35"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#34483B] mb-1.5" htmlFor="set-email">
              {t.settings.emailLabel}
            </label>
            <input
              id="set-email"
              type="email"
              value={profile.email}
              disabled
              className="w-full min-h-[42px] rounded-xl border border-[#34483B]/12 bg-[#FAF7F1] px-3.5 py-2 text-sm text-[#34483B]/70 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#34483B] mb-1.5" htmlFor="set-farm">
              {t.settings.farmLabel}
            </label>
            <input
              id="set-farm"
              type="text"
              value={farmName}
              onChange={(e) => setFarmName(e.target.value)}
              maxLength={140}
              placeholder="Green Valley Plot 4"
              className="w-full min-h-[42px] rounded-xl border border-[#34483B]/20 bg-[#FAF7F1]/55 px-3.5 py-2 text-sm text-[#26392E] focus:outline-none focus:ring-2 focus:ring-[#BD7052]/35"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#34483B] mb-1.5" htmlFor="set-loc">
              {t.settings.locationLabel}
            </label>
            <input
              id="set-loc"
              type="text"
              value={locationName}
              onChange={(e) => setLocationName(e.target.value)}
              maxLength={140}
              placeholder="Bengaluru"
              className="w-full min-h-[42px] rounded-xl border border-[#34483B]/20 bg-[#FAF7F1]/55 px-3.5 py-2 text-sm text-[#26392E] focus:outline-none focus:ring-2 focus:ring-[#BD7052]/35"
            />
          </div>
        </div>

        <div className="max-w-sm">
          <label className="block text-xs font-medium text-[#34483B] mb-1.5" htmlFor="set-lang">
            {t.settings.languageLabel}
          </label>
          <select
            id="set-lang"
            value={preferredLanguage}
            onChange={(e) => setPreferredLanguage(e.target.value as LanguageCode)}
            className="w-full min-h-[42px] rounded-xl border border-[#34483B]/20 bg-[#FAF7F1]/55 px-3.5 py-2 text-sm text-[#26392E] focus:outline-none focus:ring-2 focus:ring-[#BD7052]/35"
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <option key={opt.code} value={opt.code}>
                {opt.nativeLabel} ({opt.englishName})
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 min-h-[42px] rounded-xl bg-[#BD7052] hover:bg-[#A85F43] text-white text-sm font-medium px-5 py-2.5 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            <span>{t.settings.saveBtn}</span>
          </button>

          {savedNotice && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#34483B]">
              <Check className="w-4 h-4" />
              <span>{t.settings.savedToast}</span>
            </span>
          )}
        </div>
      </form>

      {/* Platform Info & Security Note */}
      <div className="bg-white border border-[#34483B]/10 rounded-2xl p-6 space-y-3">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-[#BD7052]" />
          <h2 className="font-display text-base font-semibold text-[#26392E]">
            {t.settings.appInfoTitle}
          </h2>
        </div>
        <div className="text-xs sm:text-sm text-[#34483B]/85 space-y-1.5 leading-relaxed">
          <p>
            <strong>AgroLens AI</strong> — Intelligence for Agriculture.
          </p>
          <p>
            Supported leaf pathology classes: Bell Pepper Bacterial Spot, Bell Pepper Healthy, Potato
            Early Blight, Potato Late Blight, and Potato Healthy.
          </p>
          <p>
            Supported soil condition screening: Healthy and Unhealthy surface visual classification.
          </p>
          <p className="inline-flex items-center gap-1.5 text-xs text-[#34483B]/70 pt-1">
            <ShieldCheck className="w-3.5 h-3.5 text-[#34483B]" />
            <span>
              All AI service keys remain secured server-side and all farm records are protected by
              authenticated user ownership rules.
            </span>
          </p>
        </div>

        <div className="pt-3 border-t border-[#34483B]/10">
          <button
            type="button"
            onClick={() => void onLogout()}
            className="inline-flex items-center gap-2 min-h-[42px] rounded-xl border border-[#BD7052]/40 text-[#A85F43] hover:bg-[#F1DED1]/50 text-sm font-medium px-4 py-2 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>{t.settings.logoutBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
