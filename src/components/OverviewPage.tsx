import {
  Leaf,
  Sprout,
  MessageSquare,
  CalendarDays,
  CloudSun,
  FileText,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Droplets,
  Wind,
} from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import { generateScanPdfReport } from '../utils/pdfReport';
import type {
  FarmerProfile,
  LanguageCode,
  NavSection,
  ScanRecord,
  WeatherData,
} from '../types';

interface OverviewPageProps {
  profile: FarmerProfile;
  language: LanguageCode;
  scans: ScanRecord[];
  weather: WeatherData | null;
  weatherError: string | null;
  onNavigate: (section: NavSection) => void;
  onSelectScan: (scan: ScanRecord) => void;
}

export function OverviewPage({
  profile,
  language,
  scans,
  weather,
  weatherError,
  onNavigate,
  onSelectScan,
}: OverviewPageProps) {
  const t = TRANSLATIONS[language];
  const cropScans = scans.filter((s) => s.scanType === 'leaf').length;
  const soilScans = scans.filter((s) => s.scanType === 'soil').length;
  const healthyCount = scans.filter((s) => s.status === 'healthy').length;
  const unhealthyCount = scans.filter((s) => s.status === 'unhealthy').length;
  const recentScans = scans.slice(0, 5);

  return (
    <div className="space-y-7">
      {/* Cinematic Agricultural Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-[#26392E] text-[#FAF7F1] shadow-[0_20px_50px_-24px_rgba(38,57,46,0.45)]">
        <img
          src="/src/assets/images/hero_farmland_mist_1796585519311.jpg"
          alt="Terraced crop fields bathed in golden hour sunlight and morning mist"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#26392E]/92 via-[#34483B]/78 to-[#26392E]/45"
          aria-hidden="true"
        />
        <svg
          className="pointer-events-none absolute right-6 bottom-0 w-56 h-56 text-[#F1DED1] opacity-15 hidden md:block"
          viewBox="0 0 220 220"
          fill="none"
          aria-hidden="true"
        >
          <path d="M180 210C150 135 105 85 35 45" stroke="currentColor" strokeWidth="1.4" />
          <path d="M125 110C85 95 55 108 42 138C78 148 108 135 125 110Z" stroke="currentColor" strokeWidth="1.2" />
          <path d="M148 152C180 136 205 148 214 176C182 184 158 174 148 152Z" stroke="currentColor" strokeWidth="1.2" />
        </svg>

        <div className="relative z-10 p-6 sm:p-9 lg:p-11 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm text-[#F1DED1] font-medium mb-2">
              {t.overview.welcomePrefix} {profile.displayName}
              {profile.farmName ? ` · ${profile.farmName}` : ''}
            </p>
            <h1 className="font-display text-2xl sm:text-4xl font-semibold leading-tight text-[#FAF7F1] mb-3">
              {t.overview.heroHeadline}
            </h1>
            <p className="text-sm sm:text-base text-[#E5EBDF]/90 leading-relaxed max-w-xl">
              {t.overview.heroDescription}
            </p>
          </div>
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('crop-scanner')}
              className="inline-flex items-center gap-2.5 min-h-[44px] rounded-xl bg-[#BD7052] hover:bg-[#A85F43] text-white font-medium text-sm px-5 py-3 transition-colors shadow-sm whitespace-nowrap cursor-pointer"
            >
              <Leaf className="w-4 h-4 shrink-0" />
              <span>{t.overview.heroCta}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>
      </section>

      {/* 4-Column KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#34483B]/10 rounded-xl p-5">
          <p className="text-xs text-[#34483B]/75 mb-2">{t.overview.totalCropScans}</p>
          <p className="font-mono-tabular text-2xl sm:text-3xl font-semibold text-[#26392E]">
            {cropScans}
          </p>
        </div>
        <div className="bg-white border border-[#34483B]/10 rounded-xl p-5">
          <p className="text-xs text-[#34483B]/75 mb-2">{t.overview.totalSoilScans}</p>
          <p className="font-mono-tabular text-2xl sm:text-3xl font-semibold text-[#26392E]">
            {soilScans}
          </p>
        </div>
        <div className="bg-[#E5EBDF]/55 border border-[#34483B]/12 rounded-xl p-5">
          <p className="text-xs text-[#34483B]/80 mb-2">{t.overview.healthyResults}</p>
          <p className="font-mono-tabular text-2xl sm:text-3xl font-semibold text-[#34483B]">
            {healthyCount}
          </p>
        </div>
        <div className="bg-[#F1DED1]/50 border border-[#BD7052]/20 rounded-xl p-5">
          <p className="text-xs text-[#A85F43] mb-2">{t.overview.unhealthyResults}</p>
          <p className="font-mono-tabular text-2xl sm:text-3xl font-semibold text-[#A85F43]">
            {unhealthyCount}
          </p>
        </div>
      </section>

      {/* Quick Actions */}
      <section>
        <h2 className="font-display text-lg font-semibold text-[#26392E] mb-3">
          {t.overview.quickActionsTitle}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <button
            type="button"
            onClick={() => onNavigate('crop-scanner')}
            className="flex items-center justify-between gap-3 bg-white hover:bg-[#F1DED1]/35 border border-[#34483B]/12 rounded-xl px-4 py-3.5 text-left transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-[#E5EBDF] text-[#34483B] flex items-center justify-center shrink-0">
                <Leaf className="w-4 h-4" />
              </div>
              <span className="text-sm font-medium text-[#26392E] truncate">
                {t.overview.scanLeafAction}
              </span>
            </div>
            <ArrowRight className="w-4 h-4 text-[#34483B]/50 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('soil-analysis')}
            className="flex items-center justify-between gap-3 bg-white hover:bg-[#F1DED1]/35 border border-[#34483B]/12 rounded-xl px-4 py-3.5 text-left transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-[#F1DED1] text-[#A85F43] flex items-center justify-center shrink-0">
                <Sprout className="w-4 h-4" />
              </div>
              <span className="text-sm font-medium text-[#26392E] truncate">
                {t.overview.scanSoilAction}
              </span>
            </div>
            <ArrowRight className="w-4 h-4 text-[#34483B]/50 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('assistant')}
            className="flex items-center justify-between gap-3 bg-white hover:bg-[#F1DED1]/35 border border-[#34483B]/12 rounded-xl px-4 py-3.5 text-left transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-[#34483B] text-[#FAF7F1] flex items-center justify-center shrink-0">
                <MessageSquare className="w-4 h-4" />
              </div>
              <span className="text-sm font-medium text-[#26392E] truncate">
                {t.overview.askAssistantAction}
              </span>
            </div>
            <ArrowRight className="w-4 h-4 text-[#34483B]/50 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('calendar')}
            className="flex items-center justify-between gap-3 bg-white hover:bg-[#F1DED1]/35 border border-[#34483B]/12 rounded-xl px-4 py-3.5 text-left transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-[#E5EBDF] text-[#34483B] flex items-center justify-center shrink-0">
                <CalendarDays className="w-4 h-4" />
              </div>
              <span className="text-sm font-medium text-[#26392E] truncate">
                {t.overview.openCalendarAction}
              </span>
            </div>
            <ArrowRight className="w-4 h-4 text-[#34483B]/50 shrink-0" />
          </button>
        </div>
      </section>

      {/* Main Two-Column Overview Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Scans & Recent Reports */}
        <div className="lg:col-span-7 bg-white border border-[#34483B]/10 rounded-2xl p-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="font-display text-lg font-semibold text-[#26392E]">
              {t.overview.recentScansTitle}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="text-xs font-medium text-[#BD7052] hover:text-[#A85F43] whitespace-nowrap cursor-pointer"
            >
              {t.overview.viewAll}
            </button>
          </div>

          {recentScans.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm text-[#34483B]/75 max-w-md mx-auto mb-4">
                {t.overview.noScansYet}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('crop-scanner')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#34483B] hover:bg-[#26392E] text-[#FAF7F1] text-xs font-medium px-4 py-2.5 transition-colors cursor-pointer"
              >
                <Leaf className="w-3.5 h-3.5" />
                <span>{t.overview.scanLeafAction}</span>
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#34483B]/10">
              {recentScans.map((scan) => (
                <div
                  key={scan.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => onSelectScan(scan)}
                    className="flex items-center gap-3.5 text-left min-w-0 flex-1 cursor-pointer group"
                  >
                    {scan.imageThumbnail ? (
                      <img
                        src={scan.imageThumbnail}
                        alt={scan.displayLabel}
                        referrerPolicy="no-referrer"
                        className="w-12 h-12 rounded-lg object-cover border border-[#34483B]/12 shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-[#E5EBDF] text-[#34483B] flex items-center justify-center shrink-0">
                        {scan.scanType === 'leaf' ? (
                          <Leaf className="w-5 h-5" />
                        ) : (
                          <Sprout className="w-5 h-5" />
                        )}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#26392E] group-hover:text-[#BD7052] transition-colors truncate">
                        {scan.displayLabel}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#34483B]/70 mt-0.5">
                        <span className="inline-flex items-center gap-1">
                          {scan.status === 'healthy' ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#34483B]" />
                          ) : (
                            <AlertTriangle className="w-3.5 h-3.5 text-[#A85F43]" />
                          )}
                          <span>
                            {scan.status === 'healthy'
                              ? t.scanner.statusHealthy
                              : t.scanner.statusUnhealthy}
                          </span>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{scan.confidence.toFixed(1)}%</span>
                        <span aria-hidden="true">·</span>
                        <span>{new Date(scan.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => generateScanPdfReport(scan, profile.displayName)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#34483B] hover:text-[#BD7052] border border-[#34483B]/15 rounded-lg px-3 py-1.5 self-start sm:self-center shrink-0 whitespace-nowrap cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>PDF</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Weather Summary + AI Assistant Shortcut */}
        <div className="lg:col-span-5 space-y-6">
          {/* Weather Summary */}
          <div className="bg-white border border-[#34483B]/10 rounded-2xl p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-2">
                <CloudSun className="w-5 h-5 text-[#BD7052]" />
                <h2 className="font-display text-lg font-semibold text-[#26392E]">
                  {t.overview.weatherSummaryTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('weather')}
                className="text-xs font-medium text-[#BD7052] hover:text-[#A85F43] whitespace-nowrap cursor-pointer"
              >
                {t.overview.viewAll}
              </button>
            </div>

            {weather ? (
              <div>
                <div className="flex items-baseline justify-between gap-4 mb-4">
                  <div>
                    <p className="font-mono-tabular text-3xl font-semibold text-[#26392E]">
                      {Math.round(weather.current.temperature)}°C
                    </p>
                    <p className="text-sm text-[#34483B]/80 mt-0.5">
                      {weather.current.condition} · {weather.location.name}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#34483B]/10 text-xs text-[#34483B]">
                  <div className="flex items-center gap-2">
                    <Droplets className="w-4 h-4 text-[#BD7052]" />
                    <span>
                      {t.weather.humidityLabel}:{' '}
                      <strong className="font-mono-tabular">{weather.current.humidity}%</strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Wind className="w-4 h-4 text-[#34483B]" />
                    <span>
                      {t.weather.windLabel}:{' '}
                      <strong className="font-mono-tabular">{weather.current.windSpeed} km/h</strong>
                    </span>
                  </div>
                </div>
              </div>
            ) : weatherError ? (
              <p className="text-xs text-[#A85F43]">{weatherError}</p>
            ) : (
              <p className="text-xs text-[#34483B]/70">{t.weather.loading}</p>
            )}
          </div>

          {/* AI Assistant Shortcut */}
          <div className="bg-[#34483B] text-[#FAF7F1] rounded-2xl p-6 relative overflow-hidden">
            <svg
              className="pointer-events-none absolute -right-6 -bottom-6 w-36 h-36 text-[#F1DED1] opacity-15"
              viewBox="0 0 160 160"
              fill="none"
              aria-hidden="true"
            >
              <path d="M140 150C115 95 80 60 25 30" stroke="currentColor" strokeWidth="1.4" />
              <path d="M88 78C56 68 35 78 24 102C56 110 78 98 88 78Z" stroke="currentColor" strokeWidth="1.2" />
            </svg>
            <div className="relative z-10">
              <div className="flex items-center gap-2.5 mb-2.5">
                <MessageSquare className="w-5 h-5 text-[#F1DED1]" />
                <h2 className="font-display text-lg font-semibold text-[#FAF7F1]">
                  {t.overview.assistantShortcutTitle}
                </h2>
              </div>
              <p className="text-sm text-[#E5EBDF]/90 leading-relaxed mb-4">
                {t.overview.assistantShortcutDesc}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('assistant')}
                className="inline-flex items-center gap-2 min-h-[40px] rounded-xl bg-[#BD7052] hover:bg-[#A85F43] text-white text-xs font-medium px-4 py-2 transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>{t.overview.askAssistantAction}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
