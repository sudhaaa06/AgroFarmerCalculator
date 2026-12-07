import React, { useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  ChevronDown,
  ChevronUp,
  Download,
  FileText,
  Printer,
  RotateCcw,
  Share2,
  Sparkles,
  Star,
  Volume2,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CALCULATORS } from '../../data/calculators';
import { CalculatorId } from '../../types/calculator';
import { exportPdfReport } from '../../utils/pdfReport';
import { downloadTextReport, shareCalculationText } from '../../utils/storage';
import { speakText } from '../../utils/voiceAssistant';
import { ColorfulCalcBadge } from './ColorfulIllustrations';

interface CalculatorShellProps {
  calculatorId: CalculatorId;
  onReset: () => void;
  onFillSample?: () => void;
  canSave?: boolean;
  saveData?: {
    defaultTitle: string;
    primaryLabel: string;
    primaryValue: string;
    inputsSummary: Array<{ label: string; value: string }>;
    resultsSummary: Array<{ label: string; value: string }>;
    rawData?: Record<string, unknown>;
  };
  steps?: string[];
  children: React.ReactNode;
}

export const CalculatorShell: React.FC<CalculatorShellProps> = ({
  calculatorId,
  onReset,
  onFillSample,
  canSave = false,
  saveData,
  steps,
  children,
}) => {
  const {
    closeCalculator,
    favorites,
    toggleFavorite,
    saveCalculation,
    settings,
    dict,
    showToast,
  } = useApp();

  const meta = CALCULATORS.find((c) => c.id === calculatorId)!;
  const isFav = favorites.includes(calculatorId);

  const [showSteps, setShowSteps] = useState(settings.showCalculationSteps);
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customNotes, setCustomNotes] = useState('');

  const handleOpenSave = () => {
    if (!saveData) return;
    setCustomTitle(saveData.defaultTitle);
    setCustomNotes('');
    setSaveModalOpen(true);
  };

  const handleConfirmSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!saveData) return;
    saveCalculation({
      calculatorId,
      calculatorName: meta.name,
      title: customTitle.trim() || saveData.defaultTitle,
      primaryLabel: saveData.primaryLabel,
      primaryValue: saveData.primaryValue,
      inputsSummary: saveData.inputsSummary,
      resultsSummary: saveData.resultsSummary,
      rawData: saveData.rawData,
      notes: customNotes.trim() || undefined,
    });
    setSaveModalOpen(false);
  };

  const buildReportLines = () => {
    if (!saveData) return [];
    return [
      `${saveData.primaryLabel}: ${saveData.primaryValue}`,
      '',
      'Inputs:',
      ...saveData.inputsSummary.map((i) => `  • ${i.label}: ${i.value}`),
      '',
      'Results:',
      ...saveData.resultsSummary.map((r) => `  • ${r.label}: ${r.value}`),
    ];
  };

  const handleShare = async () => {
    if (!saveData) return;
    const status = await shareCalculationText(meta.name, buildReportLines());
    if (status === 'copied') {
      showToast('Calculation copied to clipboard');
    } else if (status === 'failed') {
      showToast('Sharing not supported on this browser', 'error');
    }
  };

  const handleDownload = () => {
    if (!saveData) return;
    downloadTextReport(
      `${calculatorId}-report.txt`,
      saveData.defaultTitle,
      buildReportLines()
    );
    showToast('Report downloaded');
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportPdf = () => {
    if (!saveData) return;
    exportPdfReport({
      title: saveData.defaultTitle || meta.name,
      subtitle: meta.description,
      farmerName: settings.farmerName || undefined,
      location: settings.location || undefined,
      summaryCards: [
        {
          label: saveData.primaryLabel,
          value: saveData.primaryValue,
          highlight: true,
        },
      ],
      sections: [
        { heading: 'Input Values', rows: saveData.inputsSummary },
        { heading: 'Calculation Summary', rows: saveData.resultsSummary },
      ],
    });
  };

  const handleSpeakResult = () => {
    if (!saveData) return;
    const summarySentence = `${dict.calcNames[calculatorId] ?? meta.name}. ${saveData.primaryLabel}: ${saveData.primaryValue}. ${saveData.resultsSummary
      .slice(0, 3)
      .map((r) => `${r.label} ${r.value}`)
      .join('. ')}`;
    const ok = speakText(summarySentence, settings.language);
    if (!ok) {
      showToast('Voice playback unavailable on this browser', 'info');
    } else {
      showToast('Reading result aloud...');
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Action Header */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4 sm:p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <button
              type="button"
              onClick={closeCalculator}
              className="no-print inline-flex items-center justify-center w-10 h-10 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 transition-colors shrink-0"
              aria-label="Back to calculators"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <ColorfulCalcBadge id={calculatorId} className="w-12 h-12" />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                  {dict.calcNames[calculatorId] ?? meta.name}
                </h1>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300">
                  {dict.categoryLabels[meta.category] ?? meta.categoryLabel}
                </span>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                {dict.calcDescriptions[calculatorId] ?? meta.description}
              </p>
            </div>
          </div>

          <div className="no-print flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => toggleFavorite(calculatorId)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold border transition-all ${
                isFav
                  ? 'bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-300'
                  : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-300'
              }`}
              title={isFav ? 'Remove from favorites' : 'Add to favorites'}
            >
              <Star className={`w-4 h-4 ${isFav ? 'fill-[#EAB308] text-[#EAB308]' : ''}`} />
              <span className="hidden md:inline">{isFav ? dict.favorited : dict.favorite}</span>
            </button>

            {onFillSample && (
              <button
                type="button"
                onClick={onFillSample}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold border border-emerald-200 bg-emerald-50/70 text-[#14532D] hover:bg-[#DCFCE7] dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-300 transition-colors"
                title="Load realistic sample values"
              >
                <Sparkles className="w-4 h-4" />
                <span>{dict.sample}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-700 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{dict.reset}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Calculator Content */}
      {children}

      {/* Action Footer & Calculation Steps */}
      {(canSave || (steps && steps.length > 0)) && (
        <div className="space-y-4">
          {canSave && saveData && (
            <div className="no-print bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm text-gray-600 dark:text-gray-300">
                {dict.saveSharePrompt}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleOpenSave}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold bg-[#15803D] hover:bg-[#14532D] text-white shadow-xs transition-colors"
                >
                  <Bookmark className="w-4 h-4" />
                  <span>{dict.saveResult}</span>
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <Share2 className="w-4 h-4" />
                  <span>{dict.share}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>{dict.download}</span>
                </button>
                <button
                  type="button"
                  onClick={handlePrint}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <Printer className="w-4 h-4" />
                  <span>{dict.print}</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportPdf}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <FileText className="w-4 h-4 text-[#15803D]" />
                  <span>PDF</span>
                </button>
                <button
                  type="button"
                  onClick={handleSpeakResult}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold border border-emerald-200 dark:border-emerald-800 bg-[#DCFCE7]/70 dark:bg-emerald-950/60 text-[#14532D] dark:text-emerald-300 hover:bg-[#DCFCE7] transition-colors"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Speak</span>
                </button>
              </div>
            </div>
          )}

          {steps && steps.length > 0 && (
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 overflow-hidden">
              <button
                type="button"
                onClick={() => setShowSteps((prev) => !prev)}
                className="w-full flex items-center justify-between px-5 py-3.5 text-left hover:bg-gray-50 dark:hover:bg-gray-800/60 transition-colors"
              >
                <span className="text-sm font-bold text-gray-800 dark:text-gray-100">
                  {dict.stepsTitle}
                </span>
                {showSteps ? (
                  <ChevronUp className="w-4 h-4 text-gray-500" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-gray-500" />
                )}
              </button>
              {showSteps && (
                <div className="px-5 pb-4 pt-1 border-t border-gray-100 dark:border-gray-800 space-y-2">
                  {steps.map((step, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-2.5 text-sm text-gray-700 dark:text-gray-300"
                    >
                      <span className="w-5 h-5 rounded-full bg-[#DCFCE7] dark:bg-emerald-950 text-[#14532D] dark:text-emerald-300 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {index + 1}
                      </span>
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Save Modal */}
      {saveModalOpen && (
        <div className="no-print fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 w-full max-w-md p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                {dict.saveModalTitle}
              </h3>
              <button
                type="button"
                onClick={() => setSaveModalOpen(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleConfirmSave} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder="e.g., East Field Ploughing"
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-[#15803D]"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-1">
                  Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  value={customNotes}
                  onChange={(e) => setCustomNotes(e.target.value)}
                  placeholder="Add village, field name, or remark..."
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-[#15803D]"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setSaveModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  {dict.cancel}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-sm font-semibold bg-[#15803D] hover:bg-[#14532D] text-white"
                >
                  {dict.saveNow}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
