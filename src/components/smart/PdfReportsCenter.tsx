import React from 'react';
import { FileText, LandPlot, Share2, TrendingUp, Wallet } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatINR } from '../../utils/format';
import {
  buildCropExpenseReportOptions,
  buildIncomeAndProfitLossReportOptions,
  buildLandReportOptions,
  exportPdfReport,
} from '../../utils/pdfReport';
import { shareCalculationText } from '../../utils/storage';

export const PdfReportsCenter: React.FC = () => {
  const {
    savedCalculations,
    landRecords,
    harvestRecords,
    cropExpenses,
    generalExpenses,
    settings,
    showToast,
  } = useApp();

  const totalLandAcres = landRecords.reduce((s, r) => s + r.areaAcres, 0);
  const totalExpenses =
    cropExpenses.reduce((s, r) => s + r.totalExpense, 0) +
    generalExpenses.reduce((s, e) => s + e.amount, 0);
  const totalIncome =
    harvestRecords.reduce((s, h) => s + h.grossIncome, 0) ||
    cropExpenses.reduce((s, c) => s + c.expectedIncome, 0);
  const netPL = totalIncome - totalExpenses;

  const cards = [
    {
      id: 'land',
      title: 'Land Measurement Report (PDF)',
      subtitle: `${landRecords.length} farm plot(s) • ${totalLandAcres.toFixed(2)} acres + saved GPS/unit measurements`,
      icon: LandPlot,
      onDownload: () =>
        exportPdfReport(
          buildLandReportOptions(
            savedCalculations,
            landRecords,
            settings.farmerName,
            settings.location
          )
        ),
      onShare: () =>
        void shareCalculationText('Land Measurement Report', [
          `Registered Farm Plots: ${landRecords.length}`,
          `Total Area: ${totalLandAcres.toFixed(2)} Acres`,
        ]).then((res) => {
          if (res === 'copied') showToast('Summary copied to clipboard');
        }),
    },
    {
      id: 'expense',
      title: 'Crop & General Expense Report (PDF)',
      subtitle: `Combined expenditure: ${formatINR(totalExpenses)} across ${cropExpenses.length} crop + ${generalExpenses.length} ledger records`,
      icon: Wallet,
      onDownload: () =>
        exportPdfReport(
          buildCropExpenseReportOptions(
            cropExpenses,
            generalExpenses,
            settings.farmerName,
            settings.location
          )
        ),
      onShare: () =>
        void shareCalculationText('Crop & Farm Expense Report', [
          `Total Expenditure: ${formatINR(totalExpenses)}`,
          `Crop Records: ${cropExpenses.length}`,
          `Daily Farm Entries: ${generalExpenses.length}`,
        ]).then((res) => {
          if (res === 'copied') showToast('Summary copied to clipboard');
        }),
    },
    {
      id: 'income-pl',
      title: 'Income & Profit/Loss Statement (PDF)',
      subtitle: `Gross Income: ${formatINR(totalIncome)} • Net Profit/Loss: ${formatINR(netPL)}`,
      icon: TrendingUp,
      onDownload: () =>
        exportPdfReport(
          buildIncomeAndProfitLossReportOptions(
            harvestRecords,
            cropExpenses,
            generalExpenses,
            settings.farmerName,
            settings.location
          )
        ),
      onShare: () =>
        void shareCalculationText('Farm Profit & Loss Report', [
          `Gross Income: ${formatINR(totalIncome)}`,
          `Total Expenditure: ${formatINR(totalExpenses)}`,
          `Net Profit / Loss: ${formatINR(netPL)}`,
        ]).then((res) => {
          if (res === 'copied') showToast('Summary copied to clipboard');
        }),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-[#DCFCE7]/60 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 p-4 text-xs sm:text-sm text-[#14532D] dark:text-emerald-200">
        Generate clean print-ready PDF reports with full Tamil, Hindi &amp; English Unicode support — works 100% offline. Click <strong>Print / Save PDF</strong> and choose <em>Save as PDF</em> in your browser or mobile print dialog.
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.id}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="w-11 h-11 rounded-2xl bg-[#DCFCE7] dark:bg-emerald-950 text-[#15803D] dark:text-emerald-300 flex items-center justify-center">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-base font-extrabold text-gray-900 dark:text-white">
                  {card.title}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                  {card.subtitle}
                </p>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={card.onDownload}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-xs font-bold"
                >
                  <FileText className="w-4 h-4" />
                  <span>Print / Save PDF</span>
                </button>
                <button
                  type="button"
                  onClick={card.onShare}
                  className="p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200"
                  title="Share summary"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
