import { useState, type FormEvent } from 'react';
import {
  CloudSun,
  MapPin,
  Search,
  Droplets,
  Wind,
  Thermometer,
  CloudRain,
  AlertCircle,
  Loader2,
  Compass,
} from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import type { LanguageCode, WeatherData } from '../types';

interface WeatherInsightsProps {
  language: LanguageCode;
  weather: WeatherData | null;
  loading: boolean;
  error: string | null;
  onFetchByCity: (city: string) => Promise<void>;
  onFetchByCoords: (lat: number, lon: number) => Promise<void>;
}

export function WeatherInsights({
  language,
  weather,
  loading,
  error,
  onFetchByCity,
  onFetchByCoords,
}: WeatherInsightsProps) {
  const t = TRANSLATIONS[language];
  const [cityQuery, setCityQuery] = useState('');
  const [geoError, setGeoError] = useState<string | null>(null);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    if (!cityQuery.trim()) return;
    setGeoError(null);
    void onFetchByCity(cityQuery.trim());
  };

  const handleUseLocation = () => {
    setGeoError(null);
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported by your browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        void onFetchByCoords(pos.coords.latitude, pos.coords.longitude);
      },
      (err) => {
        setGeoError(`Location access error: ${err.message}`);
      },
      { timeout: 8000 }
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#26392E]">
          {t.weather.title}
        </h1>
        <p className="text-sm text-[#34483B]/80 mt-1">{t.weather.subtitle}</p>
      </div>

      {/* Search Bar */}
      <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#34483B]/55 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={cityQuery}
            onChange={(e) => setCityQuery(e.target.value)}
            placeholder={t.weather.searchPlaceholder}
            className="w-full min-h-[44px] rounded-xl border border-[#34483B]/18 bg-white pl-10 pr-4 py-2.5 text-sm text-[#26392E] focus:outline-none focus:ring-2 focus:ring-[#BD7052]/35 focus:border-[#BD7052]"
          />
        </div>
        <button
          type="submit"
          disabled={loading || !cityQuery.trim()}
          className="min-h-[44px] rounded-xl bg-[#BD7052] hover:bg-[#A85F43] text-white text-sm font-medium px-5 py-2.5 transition-colors disabled:opacity-50 whitespace-nowrap cursor-pointer"
        >
          {t.weather.searchBtn}
        </button>
        <button
          type="button"
          onClick={handleUseLocation}
          disabled={loading}
          className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#34483B]/20 bg-white hover:bg-[#E5EBDF]/60 text-[#26392E] text-sm font-medium px-4 py-2.5 transition-colors whitespace-nowrap cursor-pointer"
        >
          <Compass className="w-4 h-4 text-[#BD7052]" />
          <span>{t.weather.useMyLocation}</span>
        </button>
      </form>

      {(error || geoError) && (
        <div
          role="alert"
          className="flex items-center justify-between gap-4 rounded-xl bg-[#F1DED1]/75 border border-[#BD7052]/35 px-4 py-3 text-sm text-[#26392E]"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-[#A85F43] shrink-0 mt-0.5" />
            <span>{geoError || error}</span>
          </div>
          {error && (
            <button
              type="button"
              onClick={() => void onFetchByCity(cityQuery.trim() || 'Bengaluru')}
              className="text-xs font-semibold text-[#A85F43] hover:underline shrink-0 cursor-pointer"
            >
              {t.weather.retry}
            </button>
          )}
        </div>
      )}

      {loading && !weather && (
        <div className="bg-white border border-[#34483B]/10 rounded-2xl p-10 flex items-center justify-center gap-3 text-sm text-[#34483B]">
          <Loader2 className="w-5 h-5 animate-spin text-[#BD7052]" />
          <span>{t.weather.loading}</span>
        </div>
      )}

      {weather && (
        <>
          {/* Current Weather Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-[#34483B] text-[#FAF7F1] rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs text-[#F1DED1] mb-2">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>
                    {weather.location.name}
                    {weather.location.region ? `, ${weather.location.region}` : ''}
                    {weather.location.country ? `, ${weather.location.country}` : ''}
                  </span>
                </div>
                <div className="flex items-baseline gap-4 mt-3">
                  <span className="font-mono-tabular text-5xl font-semibold">
                    {Math.round(weather.current.temperature)}°C
                  </span>
                  <span className="text-base text-[#E5EBDF]">{weather.current.condition}</span>
                </div>
                <p className="text-xs text-[#E5EBDF]/75 mt-2">
                  Feels like {Math.round(weather.current.apparentTemperature)}°C · Observed{' '}
                  {new Date(weather.current.observedAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-5 mt-6 border-t border-[#FAF7F1]/15 text-xs">
                <div>
                  <p className="text-[#E5EBDF]/70 flex items-center gap-1">
                    <Droplets className="w-3.5 h-3.5" />
                    <span>{t.weather.humidityLabel}</span>
                  </p>
                  <p className="font-mono-tabular text-base font-semibold mt-1">
                    {weather.current.humidity}%
                  </p>
                </div>
                <div>
                  <p className="text-[#E5EBDF]/70 flex items-center gap-1">
                    <Wind className="w-3.5 h-3.5" />
                    <span>{t.weather.windLabel}</span>
                  </p>
                  <p className="font-mono-tabular text-base font-semibold mt-1">
                    {weather.current.windSpeed} km/h
                  </p>
                </div>
                <div>
                  <p className="text-[#E5EBDF]/70 flex items-center gap-1">
                    <CloudRain className="w-3.5 h-3.5" />
                    <span>{t.weather.precipLabel}</span>
                  </p>
                  <p className="font-mono-tabular text-base font-semibold mt-1">
                    {weather.current.precipitation} mm
                  </p>
                </div>
              </div>
            </div>

            {/* Farming Weather Guidance */}
            <div className="lg:col-span-7 bg-white border border-[#34483B]/10 rounded-2xl p-6">
              <div className="flex items-center gap-2.5 mb-4">
                <CloudSun className="w-5 h-5 text-[#BD7052]" />
                <h2 className="font-display text-lg font-semibold text-[#26392E]">
                  {t.weather.guidanceTitle}
                </h2>
              </div>
              <ul className="space-y-3 text-sm text-[#34483B] leading-relaxed">
                {weather.guidance.map((tip) => (
                  <li key={tip} className="flex items-start gap-2.5">
                    <span className="text-[#BD7052] font-bold" aria-hidden="true">
                      •
                    </span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 7-Day Forecast Table */}
          <div className="bg-white border border-[#34483B]/10 rounded-2xl p-6 overflow-x-auto">
            <h2 className="font-display text-lg font-semibold text-[#26392E] mb-4">
              {t.weather.forecastTitle}
            </h2>
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#34483B]/12 text-xs text-[#34483B]/70">
                  <th className="pb-3 font-medium">Date</th>
                  <th className="pb-3 font-medium">Condition</th>
                  <th className="pb-3 font-medium text-right">
                    <span className="inline-flex items-center gap-1">
                      <Thermometer className="w-3.5 h-3.5" />
                      High / Low
                    </span>
                  </th>
                  <th className="pb-3 font-medium text-right">Rain Prob.</th>
                  <th className="pb-3 font-medium text-right">Rain Vol.</th>
                  <th className="pb-3 font-medium text-right">ET₀</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#34483B]/10">
                {weather.daily.map((day) => (
                  <tr key={day.date} className="hover:bg-[#FAF7F1]/70">
                    <td className="py-3 font-medium text-[#26392E]">
                      {new Date(`${day.date}T00:00:00`).toLocaleDateString(undefined, {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>
                    <td className="py-3 text-[#34483B]">{day.condition}</td>
                    <td className="py-3 text-right font-mono-tabular text-[#26392E]">
                      {Math.round(day.tempMax)}° / {Math.round(day.tempMin)}°
                    </td>
                    <td className="py-3 text-right font-mono-tabular text-[#34483B]">
                      {day.precipitationProb}%
                    </td>
                    <td className="py-3 text-right font-mono-tabular text-[#34483B]">
                      {day.precipitationSum.toFixed(1)} mm
                    </td>
                    <td className="py-3 text-right font-mono-tabular text-[#34483B]">
                      {day.evapotranspiration.toFixed(1)} mm
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
