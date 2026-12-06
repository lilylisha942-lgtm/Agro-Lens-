import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  LayoutDashboard,
  Leaf,
  Sprout,
  MessageSquare,
  CloudSun,
  Store,
  History,
  FileText,
  CalendarDays,
  Settings,
  LogOut,
  Menu,
  X,
  Globe,
  Loader2,
} from 'lucide-react';
import {
  auth,
  createCalendarTask,
  deleteCalendarTask,
  deleteScanRecord,
  ensureFarmerProfile,
  loadUserScans,
  loadUserTasks,
  logoutUser,
  saveScanRecord,
  updateCalendarTask,
  updateFarmerProfile,
} from './services/firebase';
import { LANGUAGE_OPTIONS, TRANSLATIONS } from './i18n/translations';
import { AgroLensLogoMark, BotanicalBackdrop } from './components/BotanicalBackdrop';
import { LoginPage } from './components/LoginPage';
import { OverviewPage } from './components/OverviewPage';
import { CropSoilScanner } from './components/CropSoilScanner';
import { FarmingAssistant } from './components/FarmingAssistant';
import { WeatherInsights } from './components/WeatherInsights';
import { NearbyShops } from './components/NearbyShops';
import { ScanHistoryAndReports } from './components/ScanHistoryAndReports';
import { FarmingCalendar } from './components/FarmingCalendar';
import { SettingsPage } from './components/SettingsPage';
import { ErrorBoundary } from './components/ErrorBoundary';
import type {
  CalendarTask,
  FarmerProfile,
  LanguageCode,
  NavSection,
  ScanRecord,
  WeatherData,
} from './types';

function AgroLensDashboard() {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<FarmerProfile | null>(null);
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [scans, setScans] = useState<ScanRecord[]>([]);
  const [tasks, setTasks] = useState<CalendarTask[]>([]);
  const [activeAssistantScan, setActiveAssistantScan] = useState<ScanRecord | null>(null);
  const [selectedScanModal, setSelectedScanModal] = useState<ScanRecord | null>(null);

  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  const fetchWeatherByCity = useCallback(async (city: string) => {
    setWeatherLoading(true);
    setWeatherError(null);
    try {
      const res = await fetch(`/api/weather?q=${encodeURIComponent(city)}`);
      const data = (await res.json()) as WeatherData & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Weather service unavailable.');
      }
      setWeather(data);
    } catch (err) {
      setWeatherError(err instanceof Error ? err.message : 'Unable to fetch weather.');
    } finally {
      setWeatherLoading(false);
    }
  }, []);

  const fetchWeatherByCoords = useCallback(async (lat: number, lon: number) => {
    setWeatherLoading(true);
    setWeatherError(null);
    try {
      const res = await fetch(`/api/weather?lat=${lat}&lon=${lon}`);
      const data = (await res.json()) as WeatherData & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Weather service unavailable.');
      }
      setWeather(data);
    } catch (err) {
      setWeatherError(err instanceof Error ? err.message : 'Unable to fetch weather.');
    } finally {
      setWeatherLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setProfile(null);
        setScans([]);
        setTasks([]);
        setAuthReady(true);
        return;
      }

      try {
        const ensured = await ensureFarmerProfile(user);
        setProfile(ensured);
        setLanguage(ensured.preferredLanguage || 'en');

        const [loadedScans, loadedTasks] = await Promise.all([
          loadUserScans(user.uid),
          loadUserTasks(user.uid),
        ]);
        setScans(loadedScans);
        setTasks(loadedTasks);
        if (loadedScans.length > 0) {
          setActiveAssistantScan(loadedScans[0]);
        }

        void fetchWeatherByCity(ensured.locationName || 'Bengaluru');
      } finally {
        setAuthReady(true);
      }
    });

    return unsubscribe;
  }, [fetchWeatherByCity]);

  const handleLanguageChange = async (newLang: LanguageCode) => {
    setLanguage(newLang);
    if (firebaseUser) {
      setProfile((prev) => (prev ? { ...prev, preferredLanguage: newLang } : prev));
      try {
        await updateFarmerProfile(firebaseUser.uid, { preferredLanguage: newLang });
      } catch {
        // Keep responsive client language even if offline
      }
    }
  };

  const handleSaveScan = async (
    scanData: Omit<ScanRecord, 'id' | 'userId' | 'createdAt'>
  ): Promise<ScanRecord> => {
    if (!firebaseUser) {
      throw new Error('You must be signed in to save scans.');
    }
    const saved = await saveScanRecord(firebaseUser.uid, scanData);
    setScans((prev) => [saved, ...prev]);
    setActiveAssistantScan(saved);
    return saved;
  };

  const handleDeleteScan = async (scanId: string) => {
    if (!firebaseUser) return;
    await deleteScanRecord(firebaseUser.uid, scanId);
    setScans((prev) => prev.filter((s) => s.id !== scanId));
    if (activeAssistantScan?.id === scanId) {
      setActiveAssistantScan(null);
    }
  };

  const handleCreateTask = async (
    task: Omit<CalendarTask, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
  ) => {
    if (!firebaseUser) return;
    const created = await createCalendarTask(firebaseUser.uid, task);
    setTasks((prev) =>
      [...prev, created].sort((a, b) => a.taskDate.localeCompare(b.taskDate))
    );
  };

  const handleUpdateTask = async (
    taskId: string,
    updates: Partial<
      Pick<CalendarTask, 'title' | 'taskDate' | 'category' | 'description' | 'completed'>
    >
  ) => {
    if (!firebaseUser) return;
    await updateCalendarTask(firebaseUser.uid, taskId, updates);
    setTasks((prev) =>
      prev
        .map((t) => (t.id === taskId ? { ...t, ...updates } : t))
        .sort((a, b) => a.taskDate.localeCompare(b.taskDate))
    );
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!firebaseUser) return;
    await deleteCalendarTask(firebaseUser.uid, taskId);
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  const handleSaveProfile = async (updates: {
    displayName: string;
    farmName: string;
    locationName: string;
    preferredLanguage: LanguageCode;
  }) => {
    if (!firebaseUser) return;
    await updateFarmerProfile(firebaseUser.uid, updates);
    setProfile((prev) => (prev ? { ...prev, ...updates } : prev));
    setLanguage(updates.preferredLanguage);
    if (updates.locationName && updates.locationName !== profile?.locationName) {
      void fetchWeatherByCity(updates.locationName);
    }
  };

  const handleLogout = async () => {
    await logoutUser();
    setActiveSection('overview');
    setMobileMenuOpen(false);
  };

  const navigateTo = (section: NavSection) => {
    setActiveSection(section);
    setMobileMenuOpen(false);
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#FAF7F1] flex flex-col items-center justify-center gap-3 text-[#34483B]">
        <Loader2 className="w-7 h-7 animate-spin text-[#BD7052]" />
        <p className="font-display text-lg text-[#26392E]">AgroLens AI</p>
      </div>
    );
  }

  if (!firebaseUser || !profile) {
    return <LoginPage language={language} onLanguageChange={(l) => void handleLanguageChange(l)} />;
  }

  const t = TRANSLATIONS[language];

  const navItems: { id: NavSection; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: t.nav.overview, icon: LayoutDashboard },
    { id: 'crop-scanner', label: t.nav['crop-scanner'], icon: Leaf },
    { id: 'soil-analysis', label: t.nav['soil-analysis'], icon: Sprout },
    { id: 'assistant', label: t.nav.assistant, icon: MessageSquare },
    { id: 'weather', label: t.nav.weather, icon: CloudSun },
    { id: 'shops', label: t.nav.shops, icon: Store },
    { id: 'history', label: t.nav.history, icon: History },
    { id: 'reports', label: t.nav.reports, icon: FileText },
    { id: 'calendar', label: t.nav.calendar, icon: CalendarDays },
    { id: 'settings', label: t.nav.settings, icon: Settings },
  ];

  return (
    <div className="min-h-screen flex bg-[#FAF7F1] text-[#26392E] relative">
      <BotanicalBackdrop />

      {/* Desktop Deep Olive Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 xl:w-72 shrink-0 bg-[#34483B] text-[#FAF7F1] relative z-20 min-h-screen sticky top-0 max-h-screen">
        {/* Brand Header */}
        <div className="px-6 py-6 border-b border-[#FAF7F1]/10 flex items-center gap-3">
          <AgroLensLogoMark className="w-9 h-9 shrink-0" />
          <div className="min-w-0">
            <span className="font-display text-lg font-semibold tracking-tight text-[#FAF7F1] block truncate">
              {t.brandName}
            </span>
            <span className="text-[11px] text-[#F1DED1]/80 block truncate">{t.tagline}</span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3.5 py-4 space-y-1" aria-label="Primary">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors text-left cursor-pointer ${
                  active
                    ? 'bg-[#26392E] text-[#FAF7F1] shadow-xs'
                    : 'text-[#E5EBDF]/85 hover:bg-[#26392E]/55 hover:text-[#FAF7F1]'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${active ? 'text-[#BD7052]' : 'text-[#F1DED1]/75'}`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Farmer Profile Footer & Logout */}
        <div className="p-4 border-t border-[#FAF7F1]/10 bg-[#26392E]/60 space-y-3">
          <div className="flex items-center gap-3">
            <img
              src="/src/assets/images/farmer_avatar_portrait_1796585520180.jpg"
              alt={profile.displayName}
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-full object-cover border border-[#F1DED1]/30 shrink-0"
            />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#FAF7F1] truncate">{profile.displayName}</p>
              <p className="text-[11px] text-[#E5EBDF]/70 truncate">{profile.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleLogout()}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#F1DED1] hover:bg-[#26392E] transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>{t.nav.logout}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#26392E]/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-[#34483B] text-[#FAF7F1] flex flex-col h-full z-10 shadow-2xl">
            <div className="px-5 py-5 border-b border-[#FAF7F1]/10 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <AgroLensLogoMark className="w-8 h-8 shrink-0" />
                <span className="font-display text-lg font-semibold">{t.brandName}</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation"
                className="p-2 text-[#FAF7F1] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTo(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors text-left cursor-pointer ${
                      active
                        ? 'bg-[#26392E] text-[#FAF7F1]'
                        : 'text-[#E5EBDF]/85 hover:bg-[#26392E]/50'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#BD7052]' : ''}`} />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="p-4 border-t border-[#FAF7F1]/10 bg-[#26392E]/60">
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium text-[#F1DED1] hover:bg-[#26392E] cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>{t.nav.logout}</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Canvas */}
      <div className="flex-1 flex flex-col min-w-0 agrolens-canvas relative z-10">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-[#FAF7F1]/90 backdrop-blur-md border-b border-[#34483B]/10 px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2 -ml-2 rounded-lg text-[#26392E] hover:bg-[#E5EBDF]/60 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-display text-base sm:text-lg font-semibold text-[#26392E] truncate">
              {navItems.find((n) => n.id === activeSection)?.label || t.brandName}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#26392E] bg-white border border-[#34483B]/15 rounded-xl px-3 py-1.5">
              <Globe className="w-3.5 h-3.5 text-[#BD7052] shrink-0" />
              <select
                aria-label={t.languageLabel}
                value={language}
                onChange={(e) => void handleLanguageChange(e.target.value as LanguageCode)}
                className="bg-transparent focus:outline-none cursor-pointer"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.nativeLabel}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </header>

        {/* Active Section Viewport */}
        <main className="flex-1 px-4 sm:px-8 py-6 sm:py-8 max-w-6xl w-full mx-auto">
          {activeSection === 'overview' && (
            <OverviewPage
              profile={profile}
              language={language}
              scans={scans}
              weather={weather}
              weatherError={weatherError}
              onNavigate={navigateTo}
              onSelectScan={(scan) => {
                setSelectedScanModal(scan);
                setActiveSection('history');
              }}
            />
          )}

          {activeSection === 'crop-scanner' && (
            <CropSoilScanner
              mode="leaf"
              language={language}
              farmerName={profile.displayName}
              onSaveScan={handleSaveScan}
              onDiscussInAssistant={(scan) => {
                setActiveAssistantScan(scan);
                navigateTo('assistant');
              }}
            />
          )}

          {activeSection === 'soil-analysis' && (
            <CropSoilScanner
              mode="soil"
              language={language}
              farmerName={profile.displayName}
              onSaveScan={handleSaveScan}
              onDiscussInAssistant={(scan) => {
                setActiveAssistantScan(scan);
                navigateTo('assistant');
              }}
            />
          )}

          {activeSection === 'assistant' && (
            <FarmingAssistant
              language={language}
              onLanguageChange={(l) => void handleLanguageChange(l)}
              scans={scans}
              activeScan={activeAssistantScan}
              onSelectActiveScan={setActiveAssistantScan}
            />
          )}

          {activeSection === 'weather' && (
            <WeatherInsights
              language={language}
              weather={weather}
              loading={weatherLoading}
              error={weatherError}
              onFetchByCity={fetchWeatherByCity}
              onFetchByCoords={fetchWeatherByCoords}
            />
          )}

          {activeSection === 'shops' && (
            <NearbyShops language={language} defaultLocation={profile.locationName || ''} />
          )}

          {(activeSection === 'history' || activeSection === 'reports') && (
            <ScanHistoryAndReports
              mode={activeSection}
              language={language}
              farmerName={profile.displayName}
              scans={scans}
              selectedScanModal={selectedScanModal}
              onSelectScanModal={setSelectedScanModal}
              onDeleteScan={handleDeleteScan}
              onDiscussInAssistant={(scan) => {
                setActiveAssistantScan(scan);
                navigateTo('assistant');
              }}
            />
          )}

          {activeSection === 'calendar' && (
            <FarmingCalendar
              language={language}
              tasks={tasks}
              onCreateTask={handleCreateTask}
              onUpdateTask={handleUpdateTask}
              onDeleteTask={handleDeleteTask}
            />
          )}

          {activeSection === 'settings' && (
            <SettingsPage
              profile={profile}
              language={language}
              onSaveProfile={handleSaveProfile}
              onLogout={handleLogout}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AgroLensDashboard />
    </ErrorBoundary>
  );
}
