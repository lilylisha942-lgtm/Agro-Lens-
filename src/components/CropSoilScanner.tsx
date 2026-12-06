import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import {
  Upload,
  Leaf,
  Sprout,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  FileText,
  MessageSquare,
  X,
  AlertCircle,
  ShieldAlert,
} from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import { LEAF_CLASS_ORDER, SOIL_CLASS_ORDER } from '../data/agronomyKnowledge';
import { createCompactThumbnail, validateImageFile } from '../utils/imageUtils';
import { generateScanPdfReport } from '../utils/pdfReport';
import type { LanguageCode, ScanRecord } from '../types';

interface CropSoilScannerProps {
  mode: 'leaf' | 'soil';
  language: LanguageCode;
  farmerName: string;
  onSaveScan: (scan: Omit<ScanRecord, 'id' | 'userId' | 'createdAt'>) => Promise<ScanRecord>;
  onDiscussInAssistant: (scan: ScanRecord) => void;
}

export function CropSoilScanner({
  mode,
  language,
  farmerName,
  onSaveScan,
  onDiscussInAssistant,
}: CropSoilScannerProps) {
  const t = TRANSLATIONS[language];
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ScanRecord | null>(null);
  const [savedConfirmed, setSavedConfirmed] = useState(false);

  const isLeaf = mode === 'leaf';
  const referencePhoto = isLeaf
    ? '/src/assets/images/scanner_leaf_sample_1796585520509.jpg'
    : '/src/assets/images/scanner_soil_sample_1796585519988.jpg';
  const supportedClasses = isLeaf ? LEAF_CLASS_ORDER : SOIL_CLASS_ORDER;

  const handleFilePicked = (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setResult(null);
    setSavedConfirmed(false);

    const validationError = validateImageFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    handleFilePicked(e.target.files?.[0]);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    handleFilePicked(e.dataTransfer.files?.[0]);
  };

  const handleClear = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    setResult(null);
    setError(null);
    setSavedConfirmed(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;
    setAnalyzing(true);
    setError(null);
    setSavedConfirmed(false);

    try {
      const formData = new FormData();
      formData.append('image', selectedFile);

      const endpoint = isLeaf ? '/api/predict/leaf' : '/api/predict/soil';
      const response = await fetch(endpoint, {
        method: 'POST',
        body: formData,
      });

      const data = (await response.json()) as Record<string, unknown>;
      if (!response.ok) {
        throw new Error(
          typeof data.error === 'string'
            ? data.error
            : `Prediction service returned status ${response.status}.`
        );
      }

      const thumbnail = await createCompactThumbnail(selectedFile).catch(() => '');

      const scanPayload: Omit<ScanRecord, 'id' | 'userId' | 'createdAt'> = {
        scanType: isLeaf ? 'leaf' : 'soil',
        predictedClass: String(data.predictedClass || ''),
        displayLabel: String(data.displayLabel || data.predictedClass || ''),
        status: data.status === 'unhealthy' ? 'unhealthy' : 'healthy',
        confidence: Number(data.confidence ?? 0),
        engine: String(data.engine || 'gemini_vision'),
        summary: String(data.visualObservations ? `${data.visualObservations} ${data.summary || ''}` : data.summary || '').trim(),
        symptoms: Array.isArray(data.symptoms) ? data.symptoms.map(String) : [],
        recommendations: Array.isArray(data.recommendations) ? data.recommendations.map(String) : [],
        preventiveMeasures: Array.isArray(data.preventiveMeasures)
          ? data.preventiveMeasures.map(String)
          : [],
        cautionNote: typeof data.cautionNote === 'string' ? data.cautionNote : undefined,
        imageThumbnail: thumbnail || undefined,
      };

      const saved = await onSaveScan(scanPayload);
      setResult(saved);
      setSavedConfirmed(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to reach the AI prediction backend. Please verify connection and retry.'
      );
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#26392E]">
            {isLeaf ? t.scanner.cropTitle : t.scanner.soilTitle}
          </h1>
          <p className="text-sm text-[#34483B]/80 mt-1 max-w-2xl">
            {isLeaf ? t.scanner.cropSubtitle : t.scanner.soilSubtitle}
          </p>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Upload & Preview Column */}
        <div className="lg:col-span-5 bg-white border border-[#BD7052]/25 rounded-2xl p-6 space-y-5">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className={`relative rounded-xl border-2 border-dashed transition-colors cursor-pointer overflow-hidden ${
              dragging
                ? 'border-[#BD7052] bg-[#F1DED1]/35'
                : 'border-[#BD7052]/40 bg-[#FAF7F1]/65 hover:border-[#BD7052]'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,.jpg,.jpeg,.png"
              onChange={handleInputChange}
              className="hidden"
              aria-label={t.scanner.uploadPrompt}
            />

            {previewUrl ? (
              <div className="relative aspect-[4/3] w-full bg-[#26392E]/5">
                <img
                  src={previewUrl}
                  alt="Selected sample preview"
                  className="w-full h-full object-contain"
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleClear();
                  }}
                  aria-label={t.scanner.clearBtn}
                  className="absolute top-3 right-3 w-9 h-9 rounded-lg bg-[#26392E]/85 hover:bg-[#26392E] text-[#FAF7F1] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="p-6 text-center">
                <div className="aspect-[16/9] w-full rounded-lg overflow-hidden mb-4 border border-[#34483B]/10 relative">
                  <img
                    src={referencePhoto}
                    alt={isLeaf ? 'Reference bell pepper and potato leaves' : 'Reference rich organic soil'}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover opacity-85"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#26392E]/65 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3 flex items-center gap-2 text-xs text-[#FAF7F1] font-medium">
                    {isLeaf ? <Leaf className="w-4 h-4" /> : <Sprout className="w-4 h-4" />}
                    <span>{isLeaf ? 'Bell Pepper & Potato Foliage' : 'Agricultural Soil Surface'}</span>
                  </div>
                </div>
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#F1DED1] text-[#A85F43] mb-2.5">
                  <Upload className="w-5 h-5" />
                </div>
                <p className="text-sm font-medium text-[#26392E]">{t.scanner.uploadPrompt}</p>
                <p className="text-xs text-[#34483B]/70 mt-1">{t.scanner.uploadHint}</p>
              </div>
            )}
          </div>

          {selectedFile && (
            <div className="flex items-center justify-between text-xs text-[#34483B]/80 px-1">
              <span className="truncate max-w-[70%]">{selectedFile.name}</span>
              <span className="font-mono-tabular shrink-0">
                {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
              </span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl bg-[#F1DED1]/75 border border-[#BD7052]/40 px-4 py-3 text-xs sm:text-sm text-[#26392E]"
            >
              <AlertCircle className="w-4 h-4 text-[#A85F43] shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={!selectedFile || analyzing}
              className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#BD7052] hover:bg-[#A85F43] text-white text-sm font-medium px-5 py-2.5 transition-colors disabled:opacity-50 cursor-pointer"
            >
              {analyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{t.scanner.analyzing}</span>
                </>
              ) : (
                <>
                  {isLeaf ? <Leaf className="w-4 h-4" /> : <Sprout className="w-4 h-4" />}
                  <span>{isLeaf ? t.scanner.analyzeLeafBtn : t.scanner.analyzeSoilBtn}</span>
                </>
              )}
            </button>

            {selectedFile && !analyzing && (
              <button
                type="button"
                onClick={handleClear}
                className="min-h-[44px] rounded-xl border border-[#34483B]/20 bg-[#FAF7F1] hover:bg-[#E5EBDF]/60 text-[#26392E] text-sm font-medium px-4 py-2.5 transition-colors cursor-pointer"
              >
                {t.scanner.clearBtn}
              </button>
            )}
          </div>

          {/* Supported Model Classes */}
          <div className="pt-4 border-t border-[#34483B]/10">
            <p className="text-xs font-medium text-[#34483B] mb-2">
              {t.scanner.supportedClassesLabel}
            </p>
            <div className="text-xs text-[#34483B]/75 leading-relaxed space-y-1 font-mono-tabular">
              {supportedClasses.map((cls) => (
                <div key={cls}>{cls}</div>
              ))}
            </div>
          </div>
        </div>

        {/* Diagnostic Output Column */}
        <div className="lg:col-span-7 bg-white border border-[#34483B]/10 rounded-2xl p-6 sm:p-7">
          {!result ? (
            <div className="py-16 text-center max-w-md mx-auto">
              <div className="w-12 h-12 rounded-2xl bg-[#E5EBDF] text-[#34483B] flex items-center justify-center mx-auto mb-4">
                {isLeaf ? <Leaf className="w-6 h-6" /> : <Sprout className="w-6 h-6" />}
              </div>
              <h2 className="font-display text-xl font-semibold text-[#26392E] mb-2">
                {t.scanner.predictionHeading}
              </h2>
              <p className="text-sm text-[#34483B]/75 leading-relaxed">
                {isLeaf
                  ? 'Upload a close-up image of a bell pepper or potato leaf to receive class classification, confidence score, symptom breakdown, and field care guidance.'
                  : 'Upload a clear photograph of field soil surface to classify healthy vs. unhealthy condition and receive organic soil care recommendations.'}
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Top Result Header */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#34483B]/10">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#34483B]/75 mb-1.5">
                    <span>{t.scanner.predictionHeading}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">{result.predictedClass}</span>
                    {savedConfirmed && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#34483B] font-medium">{t.scanner.savedNotice}</span>
                      </>
                    )}
                  </div>
                  <h2 className="font-display text-2xl font-semibold text-[#26392E]">
                    {result.displayLabel}
                  </h2>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <div className="text-right">
                    <p className="text-xs text-[#34483B]/70">{t.scanner.confidenceLabel}</p>
                    <p className="font-mono-tabular text-2xl font-semibold text-[#26392E]">
                      {result.confidence.toFixed(1)}%
                    </p>
                  </div>
                  <div
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold ${
                      result.status === 'healthy'
                        ? 'bg-[#E5EBDF] text-[#26392E]'
                        : 'bg-[#F1DED1] text-[#A85F43]'
                    }`}
                  >
                    {result.status === 'healthy' ? (
                      <CheckCircle2 className="w-4 h-4 text-[#34483B]" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-[#A85F43]" />
                    )}
                    <span>
                      {result.status === 'healthy'
                        ? t.scanner.statusHealthy
                        : t.scanner.statusUnhealthy}
                    </span>
                  </div>
                </div>
              </div>

              {/* Summary */}
              <p className="text-sm text-[#26392E]/90 leading-relaxed">{result.summary}</p>

              {/* Symptoms / Indicators */}
              {result.symptoms.length > 0 && (
                <div>
                  <h3 className="font-display text-base font-semibold text-[#26392E] mb-2.5">
                    {t.scanner.symptomsHeading}
                  </h3>
                  <ul className="space-y-1.5 text-sm text-[#34483B]">
                    {result.symptoms.map((sym) => (
                      <li key={sym} className="flex items-start gap-2.5">
                        <span className="text-[#BD7052] font-bold leading-5" aria-hidden="true">
                          •
                        </span>
                        <span>{sym}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Recommendations & Preventive Measures */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                <div className="rounded-xl bg-[#FAF7F1] border border-[#34483B]/10 p-4">
                  <h3 className="font-display text-base font-semibold text-[#26392E] mb-2.5">
                    {t.scanner.recommendationsHeading}
                  </h3>
                  <ul className="space-y-2 text-xs sm:text-sm text-[#34483B] leading-relaxed">
                    {result.recommendations.map((rec) => (
                      <li key={rec} className="flex items-start gap-2">
                        <span className="text-[#BD7052] font-bold" aria-hidden="true">
                          •
                        </span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl bg-[#E5EBDF]/45 border border-[#34483B]/10 p-4">
                  <h3 className="font-display text-base font-semibold text-[#26392E] mb-2.5">
                    {t.scanner.preventiveHeading}
                  </h3>
                  <ul className="space-y-2 text-xs sm:text-sm text-[#34483B] leading-relaxed">
                    {result.preventiveMeasures.map((prev) => (
                      <li key={prev} className="flex items-start gap-2">
                        <span className="text-[#34483B] font-bold" aria-hidden="true">
                          •
                        </span>
                        <span>{prev}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Caution Note */}
              {result.cautionNote && (
                <div className="flex items-start gap-2.5 rounded-xl bg-[#F1DED1]/60 border border-[#BD7052]/25 px-4 py-3 text-xs text-[#26392E]">
                  <ShieldAlert className="w-4 h-4 text-[#A85F43] shrink-0 mt-0.5" />
                  <span>{result.cautionNote}</span>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#34483B]/10">
                <button
                  type="button"
                  onClick={() => generateScanPdfReport(result, farmerName)}
                  className="inline-flex items-center gap-2 min-h-[42px] rounded-xl bg-[#34483B] hover:bg-[#26392E] text-[#FAF7F1] text-xs sm:text-sm font-medium px-4 py-2.5 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <FileText className="w-4 h-4" />
                  <span>{t.scanner.downloadPdfBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onDiscussInAssistant(result)}
                  className="inline-flex items-center gap-2 min-h-[42px] rounded-xl border border-[#BD7052] text-[#A85F43] hover:bg-[#F1DED1]/50 text-xs sm:text-sm font-medium px-4 py-2.5 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>{t.scanner.askAiAboutScan}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
