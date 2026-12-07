import {
  CropExpenseRecord,
  GeneralExpense,
  HarvestRecord,
  LandRecord,
  SavedCalculation,
} from '../types/calculator';
import { formatDateDisplay, formatINR } from './format';

export interface PdfReportSection {
  heading: string;
  rows: Array<{ label: string; value: string }>;
}

export interface PdfTableBlock {
  heading: string;
  columns: string[];
  rows: string[][];
}

export interface PdfReportOptions {
  title: string;
  subtitle?: string;
  farmerName?: string;
  location?: string;
  summaryCards?: Array<{ label: string; value: string; highlight?: boolean }>;
  sections?: PdfReportSection[];
  tables?: PdfTableBlock[];
  footerNote?: string;
}

function escapeHtml(text: string): string {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildPrintableReportHtml(opts: PdfReportOptions): string {
  const generatedAt = new Date().toLocaleString('en-IN');
  const cardsHtml = (opts.summaryCards ?? [])
    .map(
      (c) => `
      <div class="stat-card ${c.highlight ? 'stat-highlight' : ''}">
        <div class="stat-label">${escapeHtml(c.label)}</div>
        <div class="stat-value">${escapeHtml(c.value)}</div>
      </div>`
    )
    .join('');

  const sectionsHtml = (opts.sections ?? [])
    .map(
      (sec) => `
      <div class="block">
        <h2>${escapeHtml(sec.heading)}</h2>
        <div class="kv-grid">
          ${sec.rows
            .map(
              (r) => `
            <div class="kv-row">
              <span class="kv-label">${escapeHtml(r.label)}</span>
              <span class="kv-value">${escapeHtml(r.value)}</span>
            </div>`
            )
            .join('')}
        </div>
      </div>`
    )
    .join('');

  const tablesHtml = (opts.tables ?? [])
    .map(
      (tbl) => `
      <div class="block">
        <h2>${escapeHtml(tbl.heading)}</h2>
        <table>
          <thead>
            <tr>${tbl.columns.map((c) => `<th>${escapeHtml(c)}</th>`).join('')}</tr>
          </thead>
          <tbody>
            ${
              tbl.rows.length === 0
                ? `<tr><td colspan="${tbl.columns.length}" style="text-align:center;color:#6b7280;">No records available</td></tr>`
                : tbl.rows
                    .map(
                      (row) =>
                        `<tr>${row
                          .map((cell) => `<td>${escapeHtml(cell)}</td>`)
                          .join('')}</tr>`
                    )
                    .join('')
            }
          </tbody>
        </table>
      </div>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(opts.title)} — Farmer Calculator PDF Report</title>
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: 'Segoe UI', 'Noto Sans Tamil', 'Noto Sans Devanagari', Arial, sans-serif;
      color: #111827;
      margin: 0;
      padding: 24px;
      background: #ffffff;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 3px solid #15803D;
      padding-bottom: 14px;
      margin-bottom: 18px;
      gap: 16px;
    }
    .brand {
      font-size: 13px;
      font-weight: 800;
      color: #15803D;
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }
    h1 {
      margin: 4px 0 4px 0;
      font-size: 22px;
      color: #14532D;
    }
    .meta {
      font-size: 12px;
      color: #4b5563;
      line-height: 1.5;
    }
    .stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 10px;
      margin-bottom: 18px;
    }
    .stat-card {
      border: 1px solid #d1d5db;
      border-radius: 10px;
      padding: 10px 12px;
      background: #f9fafb;
    }
    .stat-highlight {
      background: #dcfce7;
      border-color: #86efac;
    }
    .stat-label {
      font-size: 11px;
      color: #4b5563;
      font-weight: 600;
    }
    .stat-value {
      font-size: 17px;
      font-weight: 800;
      color: #14532D;
      margin-top: 3px;
    }
    .block {
      margin-bottom: 18px;
    }
    h2 {
      font-size: 14px;
      font-weight: 700;
      color: #14532D;
      margin: 0 0 8px 0;
      border-left: 4px solid #15803D;
      padding-left: 8px;
    }
    .kv-grid {
      border: 1px solid #e5e7eb;
      border-radius: 8px;
      overflow: hidden;
    }
    .kv-row {
      display: flex;
      justify-content: space-between;
      padding: 8px 12px;
      border-bottom: 1px solid #f3f4f6;
      font-size: 13px;
    }
    .kv-row:last-child { border-bottom: none; }
    .kv-label { color: #4b5563; }
    .kv-value { font-weight: 700; color: #111827; }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12px;
    }
    th {
      background: #14532D;
      color: #ffffff;
      text-align: left;
      padding: 8px 10px;
      font-weight: 700;
    }
    td {
      border-bottom: 1px solid #e5e7eb;
      padding: 7px 10px;
      vertical-align: top;
    }
    tr:nth-child(even) td { background: #f8faf7; }
    .footer {
      margin-top: 24px;
      padding-top: 10px;
      border-top: 1px solid #e5e7eb;
      font-size: 11px;
      color: #6b7280;
      display: flex;
      justify-content: space-between;
    }
    @media print {
      body { padding: 8px; }
      .no-print { display: none; }
    }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">Farmer Calculator • Smart Farm Report</div>
      <h1>${escapeHtml(opts.title)}</h1>
      ${opts.subtitle ? `<div class="meta">${escapeHtml(opts.subtitle)}</div>` : ''}
    </div>
    <div class="meta" style="text-align:right">
      ${opts.farmerName ? `<div><strong>Farmer:</strong> ${escapeHtml(opts.farmerName)}</div>` : ''}
      ${opts.location ? `<div><strong>Location:</strong> ${escapeHtml(opts.location)}</div>` : ''}
      <div><strong>Generated:</strong> ${escapeHtml(generatedAt)}</div>
    </div>
  </div>
  ${cardsHtml ? `<div class="stats">${cardsHtml}</div>` : ''}
  ${sectionsHtml}
  ${tablesHtml}
  <div class="footer">
    <span>${escapeHtml(opts.footerNote ?? 'Generated offline-ready by Farmer Calculator')}</span>
    <span>Save as PDF via browser Print → Save as PDF</span>
  </div>
</body>
</html>`;
}

export function exportPdfReport(opts: PdfReportOptions): boolean {
  const html = buildPrintableReportHtml(opts);
  const printWindow = window.open('', '_blank', 'width=900,height=720');
  if (printWindow) {
    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    window.setTimeout(() => {
      try {
        printWindow.print();
      } catch {
        // user can manually print from opened preview
      }
    }, 250);
    return true;
  }

  // Fallback when popup blockers prevent new tab: download standalone printable HTML report
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${opts.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-report.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  return false;
}

export function buildLandReportOptions(
  savedCalcs: SavedCalculation[],
  landRecords: LandRecord[],
  farmerName?: string,
  location?: string
): PdfReportOptions {
  const landCalcs = savedCalcs.filter((c) => c.calculatorId === 'land-measurement');
  const totalAcres = landRecords.reduce((s, r) => s + r.areaAcres, 0);

  return {
    title: 'Land Measurement & Plot Records Report',
    subtitle: 'Verified parcel measurements and unit conversions',
    farmerName,
    location,
    summaryCards: [
      { label: 'Registered Farm Plots', value: `${landRecords.length}`, highlight: true },
      { label: 'Total Tracked Land', value: `${totalAcres.toFixed(2)} Acres` },
      { label: 'Saved Land Measurements', value: `${landCalcs.length}` },
    ],
    tables: [
      {
        heading: 'Registered Land Records',
        columns: ['Plot Name', 'Survey / Patta', 'Location', 'Area (Acres)', 'Soil / Irrigation'],
        rows: landRecords.map((r) => [
          r.plotName,
          r.surveyNumber || '—',
          [r.village, r.district].filter(Boolean).join(', ') || '—',
          `${r.areaAcres.toFixed(2)} ac (${(r.areaAcres * 100).toFixed(0)} cents)`,
          [r.soilType, r.irrigationType].filter(Boolean).join(' • ') || '—',
        ]),
      },
      {
        heading: 'Saved Land Measurement Calculations',
        columns: ['Title', 'Measured Area', 'Details', 'Date'],
        rows: landCalcs.map((c) => [
          c.title,
          c.primaryValue,
          c.resultsSummary.map((r) => `${r.label}: ${r.value}`).join(' | '),
          formatDateDisplay(c.updatedAt),
        ]),
      },
    ],
  };
}

export function buildCropExpenseReportOptions(
  cropExpenses: CropExpenseRecord[],
  generalExpenses: GeneralExpense[],
  farmerName?: string,
  location?: string
): PdfReportOptions {
  const cropTotal = cropExpenses.reduce((s, r) => s + r.totalExpense, 0);
  const genTotal = generalExpenses.reduce((s, e) => s + e.amount, 0);

  return {
    title: 'Crop & Farm Expense Report',
    subtitle: 'Cultivation input breakdown and daily farm expenditure ledger',
    farmerName,
    location,
    summaryCards: [
      { label: 'Total Crop Cultivation Cost', value: formatINR(cropTotal), highlight: true },
      { label: 'General Farm Expenses', value: formatINR(genTotal) },
      { label: 'Combined Expenditure', value: formatINR(cropTotal + genTotal) },
    ],
    tables: [
      {
        heading: 'Crop-Wise Expense Breakdown',
        columns: ['Crop', 'Season', 'Acres', 'Total Cost', 'Cost / Acre', 'Date'],
        rows: cropExpenses.map((r) => [
          r.cropName,
          r.season || '—',
          r.landAreaAcres.toFixed(2),
          formatINR(r.totalExpense),
          formatINR(r.costPerAcre),
          formatDateDisplay(r.date),
        ]),
      },
      {
        heading: 'General Farm Expense Ledger',
        columns: ['Date', 'Category', 'Description', 'Amount'],
        rows: generalExpenses.map((e) => [
          formatDateDisplay(e.date),
          e.category,
          e.description,
          formatINR(e.amount),
        ]),
      },
    ],
  };
}

export function buildIncomeAndProfitLossReportOptions(
  harvestRecords: HarvestRecord[],
  cropExpenses: CropExpenseRecord[],
  generalExpenses: GeneralExpense[],
  farmerName?: string,
  location?: string
): PdfReportOptions {
  const harvestIncome = harvestRecords.reduce((s, h) => s + h.grossIncome, 0);
  const harvestCost = harvestRecords.reduce((s, h) => s + h.totalExpense, 0);
  const cropRecordIncome = cropExpenses.reduce((s, c) => s + c.expectedIncome, 0);
  const cropRecordCost = cropExpenses.reduce((s, c) => s + c.totalExpense, 0);
  const genCost = generalExpenses.reduce((s, e) => s + e.amount, 0);

  const totalIncome = harvestIncome > 0 ? harvestIncome : cropRecordIncome;
  const totalCost = harvestCost + (harvestCost === 0 ? cropRecordCost : 0) + genCost;
  const netPL = totalIncome - totalCost;

  return {
    title: 'Farm Income & Profit/Loss Statement',
    subtitle: 'Harvest yields, revenue realized, cultivation expenses, and net P&L',
    farmerName,
    location,
    summaryCards: [
      { label: 'Gross Farm Income', value: formatINR(totalIncome), highlight: true },
      { label: 'Total Farm Costs', value: formatINR(totalCost) },
      { label: 'Net Profit / Loss', value: formatINR(netPL), highlight: netPL >= 0 },
    ],
    tables: [
      {
        heading: 'Harvest & Income Records',
        columns: ['Crop', 'Plot', 'Status', 'Yield (Qtl)', 'Income', 'Expense', 'Net P&L'],
        rows: harvestRecords.map((h) => [
          h.cropName,
          h.plotName || '—',
          h.status.toUpperCase(),
          h.yieldQuintals.toFixed(1),
          formatINR(h.grossIncome),
          formatINR(h.totalExpense),
          formatINR(h.netProfitOrLoss),
        ]),
      },
      {
        heading: 'Crop Cultivation P&L Estimates',
        columns: ['Crop', 'Acres', 'Total Cost', 'Expected Income', 'Net P&L'],
        rows: cropExpenses.map((c) => [
          c.cropName,
          c.landAreaAcres.toFixed(2),
          formatINR(c.totalExpense),
          formatINR(c.expectedIncome),
          formatINR(c.netProfitOrLoss),
        ]),
      },
    ],
  };
}
