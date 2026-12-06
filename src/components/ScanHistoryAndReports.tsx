import { useState } from 'react';
import {
  Leaf,
  Sprout,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Trash2,
  Eye,
  X,
  MessageSquare,
} from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import { generateScanPdfReport } from '../utils/pdfReport';
import type { LanguageCode, ScanRecord } from '../types';

interface ScanHistoryAndReportsProps {
  mode: 'history' | 'reports';
  language: LanguageCode;
  farmerName: string;
  scans: ScanRecord[];
  selectedScanModal: ScanRecord | null;
  onSelectScanModal: (scan: ScanRecord | null) => void;
  onDeleteScan: (scanId: string) => Promise<void>;
  onDiscussInAssistant: (scan: ScanRecord) => void;
}

export function ScanHistoryAndReports({
  mode,
  language,
  farmerName,
  scans,
  selectedScanModal,
  onSelectScanModal,
  onDeleteScan,
  onDiscussInAssistant,
}: ScanHistoryAndReportsProps) {
  const t = TRANSLATIONS[language];
  const [filter, setFilter] = useState<'all' | 'leaf' | 'soil'>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filteredScans = scans.filter((s) => (filter === 'all' ? true : s.scanType === filter));

  const handleConfirmDelete = async (scanId: string) => {
    setDeletingId(scanId);
    try {
      await onDeleteScan(scanId);
      setConfirmDeleteId(null);
      if (selectedScanModal?.id === scanId) {
        onSelectScanModal(null);
      }
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#26392E]">
            {mode === 'history' ? t.history.title : t.reports.title}
          </h1>
          <p className="text-sm text-[#34483B]/80 mt-1">
            {mode === 'history' ? t.history.subtitle : t.reports.subtitle}
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="inline-flex items-center gap-1 p-1 bg-white border border-[#34483B]/15 rounded-xl self-start">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              filter === 'all'
                ? 'bg-[#34483B] text-[#FAF7F1]'
                : 'text-[#34483B] hover:bg-[#FAF7F1]'
            }`}
          >
            {t.history.filterAll}
          </button>
          <button
            type="button"
            onClick={() => setFilter('leaf')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              filter === 'leaf'
                ? 'bg-[#34483B] text-[#FAF7F1]'
                : 'text-[#34483B] hover:bg-[#FAF7F1]'
            }`}
          >
            {t.history.filterLeaf}
          </button>
          <button
            type="button"
            onClick={() => setFilter('soil')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              filter === 'soil'
                ? 'bg-[#34483B] text-[#FAF7F1]'
                : 'text-[#34483B] hover:bg-[#FAF7F1]'
            }`}
          >
            {t.history.filterSoil}
          </button>
        </div>
      </div>

      {filteredScans.length === 0 ? (
        <div className="bg-white border border-[#34483B]/10 rounded-2xl p-12 text-center">
          <p className="text-sm text-[#34483B]/75">
            {mode === 'history' ? t.history.empty : t.reports.empty}
          </p>
        </div>
      ) : (
        <div className="bg-white border border-[#34483B]/10 rounded-2xl divide-y divide-[#34483B]/10">
          {filteredScans.map((scan) => (
            <div
              key={scan.id}
              className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="flex items-start sm:items-center gap-4 min-w-0">
                {scan.imageThumbnail ? (
                  <img
                    src={scan.imageThumbnail}
                    alt={scan.displayLabel}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-xl object-cover border border-[#34483B]/12 shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-[#E5EBDF] text-[#34483B] flex items-center justify-center shrink-0">
                    {scan.scanType === 'leaf' ? (
                      <Leaf className="w-6 h-6" />
                    ) : (
                      <Sprout className="w-6 h-6" />
                    )}
                  </div>
                )}

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#34483B]/70 mb-1">
                    <span>{scan.scanType === 'leaf' ? 'Crop Leaf' : 'Soil Surface'}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">
                      {new Date(scan.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <h3 className="font-display text-base sm:text-lg font-semibold text-[#26392E] truncate">
                    {scan.displayLabel}
                  </h3>
                  <div className="flex flex-wrap items-center gap-2.5 text-xs mt-1">
                    <span
                      className={`inline-flex items-center gap-1 font-medium ${
                        scan.status === 'healthy' ? 'text-[#34483B]' : 'text-[#A85F43]'
                      }`}
                    >
                      {scan.status === 'healthy' ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {scan.status === 'healthy'
                          ? t.scanner.statusHealthy
                          : t.scanner.statusUnhealthy}
                      </span>
                    </span>
                    <span aria-hidden="true" className="text-[#34483B]/40">
                      ·
                    </span>
                    <span className="font-mono-tabular text-[#26392E]">
                      {scan.confidence.toFixed(1)}%
                    </span>
                    <span aria-hidden="true" className="text-[#34483B]/40">
                      ·
                    </span>
                    <span className="font-mono-tabular text-[#34483B]/70">{scan.predictedClass}</span>
                  </div>
                </div>
              </div>

              {/* Action Controls */}
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onSelectScanModal(scan)}
                  className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl border border-[#34483B]/20 bg-[#FAF7F1] hover:bg-[#E5EBDF]/60 text-[#26392E] text-xs font-medium px-3.5 py-2 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{t.history.viewDetails}</span>
                </button>

                <button
                  type="button"
                  onClick={() => generateScanPdfReport(scan, farmerName)}
                  className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl bg-[#BD7052] hover:bg-[#A85F43] text-white text-xs font-medium px-3.5 py-2 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>{t.reports.downloadBtn}</span>
                </button>

                {mode === 'history' &&
                  (confirmDeleteId === scan.id ? (
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={deletingId === scan.id}
                        onClick={() => void handleConfirmDelete(scan.id)}
                        className="min-h-[38px] rounded-xl bg-[#A85F43] text-white text-xs font-medium px-3 py-2 cursor-pointer"
                      >
                        {deletingId === scan.id ? '...' : 'Confirm'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="min-h-[38px] rounded-xl border border-[#34483B]/20 text-xs px-2.5 py-2 text-[#34483B] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(scan.id)}
                      aria-label={t.history.deleteBtn}
                      className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl border border-[#BD7052]/30 text-[#A85F43] hover:bg-[#F1DED1]/50 text-xs font-medium px-3 py-2 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{t.history.deleteBtn}</span>
                    </button>
                  ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {selectedScanModal && (
        <div
          className="fixed inset-0 z-50 bg-[#26392E]/55 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#34483B]/15 rounded-2xl max-w-2xl w-full max-h-[88vh] overflow-y-auto p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#34483B]/70 font-mono-tabular mb-1">
                  {selectedScanModal.predictedClass} · {selectedScanModal.confidence.toFixed(1)}%
                </p>
                <h2 className="font-display text-2xl font-semibold text-[#26392E]">
                  {selectedScanModal.displayLabel}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onSelectScanModal(null)}
                aria-label="Close"
                className="p-2 rounded-lg text-[#34483B] hover:bg-[#FAF7F1] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {selectedScanModal.imageThumbnail && (
              <div className="rounded-xl overflow-hidden border border-[#34483B]/10 max-h-64 bg-[#FAF7F1]">
                <img
                  src={selectedScanModal.imageThumbnail}
                  alt={selectedScanModal.displayLabel}
                  className="w-full h-full max-h-64 object-contain"
                />
              </div>
            )}

            <p className="text-sm text-[#26392E] leading-relaxed">{selectedScanModal.summary}</p>

            {selectedScanModal.recommendations.length > 0 && (
              <div>
                <h3 className="font-display text-base font-semibold text-[#26392E] mb-2">
                  {t.scanner.recommendationsHeading}
                </h3>
                <ul className="space-y-1.5 text-sm text-[#34483B]">
                  {selectedScanModal.recommendations.map((rec) => (
                    <li key={rec} className="flex items-start gap-2">
                      <span className="text-[#BD7052] font-bold" aria-hidden="true">
                        •
                      </span>
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {selectedScanModal.preventiveMeasures.length > 0 && (
              <div>
                <h3 className="font-display text-base font-semibold text-[#26392E] mb-2">
                  {t.scanner.preventiveHeading}
                </h3>
                <ul className="space-y-1.5 text-sm text-[#34483B]">
                  {selectedScanModal.preventiveMeasures.map((prev) => (
                    <li key={prev} className="flex items-start gap-2">
                      <span className="text-[#34483B] font-bold" aria-hidden="true">
                        •
                      </span>
                      <span>{prev}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#34483B]/10">
              <button
                type="button"
                onClick={() => generateScanPdfReport(selectedScanModal, farmerName)}
                className="inline-flex items-center gap-2 min-h-[42px] rounded-xl bg-[#BD7052] hover:bg-[#A85F43] text-white text-xs sm:text-sm font-medium px-4 py-2 transition-colors cursor-pointer"
              >
                <FileText className="w-4 h-4" />
                <span>{t.scanner.downloadPdfBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = selectedScanModal;
                  onSelectScanModal(null);
                  onDiscussInAssistant(target);
                }}
                className="inline-flex items-center gap-2 min-h-[42px] rounded-xl border border-[#34483B]/20 text-[#26392E] hover:bg-[#E5EBDF]/60 text-xs sm:text-sm font-medium px-4 py-2 transition-colors cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                <span>{t.scanner.askAiAboutScan}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
