import { useState, type FormEvent } from 'react';
import {
  MapPin,
  Search,
  ExternalLink,
  Compass,
  Loader2,
  AlertCircle,
  Store,
} from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import type { LanguageCode, ShopSearchResponse } from '../types';

interface NearbyShopsProps {
  language: LanguageCode;
  defaultLocation?: string;
}

type ShopCategoryKey = 'fertilizer' | 'seeds' | 'equipment' | 'nursery' | 'general';

const CATEGORY_QUERY_MAP: Record<ShopCategoryKey, string> = {
  fertilizer: 'fertilizer and agrochemical shop',
  seeds: 'agricultural seed store',
  equipment: 'farm equipment and agricultural tools store',
  nursery: 'plant nursery and seedlings center',
  general: 'agriculture supply store',
};

export function NearbyShops({ language, defaultLocation = '' }: NearbyShopsProps) {
  const t = TRANSLATIONS[language];
  const [category, setCategory] = useState<ShopCategoryKey>('fertilizer');
  const [locationText, setLocationText] = useState(defaultLocation);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<ShopSearchResponse | null>(null);

  const runSearch = async (opts: { lat?: number; lng?: number; text?: string; cat?: ShopCategoryKey }) => {
    const activeCat = opts.cat ?? category;
    const textVal = (opts.text ?? locationText).trim();
    if (!textVal && opts.lat === undefined) {
      setError('Please enter a town, city, or district, or use your current location.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/shops', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: CATEGORY_QUERY_MAP[activeCat],
          locationText: textVal,
          lat: opts.lat,
          lng: opts.lng,
        }),
      });
      const data = (await response.json()) as ShopSearchResponse & { error?: string };
      if (!response.ok) {
        throw new Error(data.error || 'Shop search failed.');
      }
      setResults(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to search nearby agriculture shops.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void runSearch({});
  };

  const handleUseMyLocation = () => {
    setError(null);
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        void runSearch({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      },
      (err) => {
        setLoading(false);
        setError(`Location access error: ${err.message}`);
      },
      { timeout: 8000 }
    );
  };

  const categoryKeys: ShopCategoryKey[] = ['fertilizer', 'seeds', 'equipment', 'nursery', 'general'];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#26392E]">
          {t.shops.title}
        </h1>
        <p className="text-sm text-[#34483B]/80 mt-1">{t.shops.subtitle}</p>
      </div>

      {/* Category Segmented Controls */}
      <div className="flex flex-wrap gap-2">
        {categoryKeys.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              setCategory(key);
              if (locationText.trim()) {
                void runSearch({ cat: key });
              }
            }}
            className={`min-h-[38px] rounded-xl px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              category === key
                ? 'bg-[#34483B] text-[#FAF7F1]'
                : 'bg-white border border-[#34483B]/15 text-[#26392E] hover:bg-[#E5EBDF]/60'
            }`}
          >
            {t.shops.categories[key]}
          </button>
        ))}
      </div>

      {/* Location Search */}
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#34483B]/55 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={locationText}
            onChange={(e) => setLocationText(e.target.value)}
            placeholder={t.shops.locationPlaceholder}
            className="w-full min-h-[44px] rounded-xl border border-[#34483B]/18 bg-white pl-10 pr-4 py-2.5 text-sm text-[#26392E] focus:outline-none focus:ring-2 focus:ring-[#BD7052]/35 focus:border-[#BD7052]"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="min-h-[44px] rounded-xl bg-[#BD7052] hover:bg-[#A85F43] text-white text-sm font-medium px-5 py-2.5 transition-colors disabled:opacity-50 whitespace-nowrap cursor-pointer"
        >
          {t.shops.searchBtn}
        </button>
        <button
          type="button"
          onClick={handleUseMyLocation}
          disabled={loading}
          className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#34483B]/20 bg-white hover:bg-[#E5EBDF]/60 text-[#26392E] text-sm font-medium px-4 py-2.5 transition-colors whitespace-nowrap cursor-pointer"
        >
          <Compass className="w-4 h-4 text-[#BD7052]" />
          <span>{t.shops.useMyLocation}</span>
        </button>
      </form>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl bg-[#F1DED1]/75 border border-[#BD7052]/35 px-4 py-3 text-sm text-[#26392E]"
        >
          <AlertCircle className="w-4 h-4 text-[#A85F43] shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {loading && (
        <div className="bg-white border border-[#34483B]/10 rounded-2xl p-10 flex items-center justify-center gap-3 text-sm text-[#34483B]">
          <Loader2 className="w-5 h-5 animate-spin text-[#BD7052]" />
          <span>Searching Google Maps for verified agricultural suppliers...</span>
        </div>
      )}

      {!loading && !results && !error && (
        <div className="bg-white border border-[#34483B]/10 rounded-2xl p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#E5EBDF] text-[#34483B] flex items-center justify-center mx-auto mb-4">
            <Store className="w-6 h-6" />
          </div>
          <p className="text-sm text-[#34483B]/80 max-w-md mx-auto">{t.shops.noResults}</p>
        </div>
      )}

      {!loading && results && (
        <div className="space-y-5">
          {/* Grounded Google Maps Place Cards */}
          {results.places.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {results.places.map((place) => (
                <div
                  key={place.uri}
                  className="bg-white border border-[#34483B]/12 rounded-2xl p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start gap-2.5">
                      <MapPin className="w-4 h-4 text-[#BD7052] shrink-0 mt-1" />
                      <div>
                        <h3 className="font-display text-base font-semibold text-[#26392E]">
                          {place.title}
                        </h3>
                        {place.address && (
                          <p className="text-xs text-[#34483B]/75 mt-1">{place.address}</p>
                        )}
                        {place.reviewSnippets && place.reviewSnippets.length > 0 && (
                          <p className="text-xs text-[#34483B]/80 mt-2 leading-relaxed">
                            &ldquo;{place.reviewSnippets[0]}&rdquo;
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <a
                    href={place.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#BD7052] hover:text-[#A85F43] self-start"
                  >
                    <span>{t.shops.openInMaps}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              ))}
            </div>
          )}

          {/* Grounded Narrative Summary */}
          {results.summary && (
            <div className="bg-white border border-[#34483B]/10 rounded-2xl p-6">
              <h2 className="font-display text-base font-semibold text-[#26392E] mb-2.5">
                {results.queryUsed}
              </h2>
              <p className="text-sm text-[#34483B] leading-relaxed whitespace-pre-wrap">
                {results.summary}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
