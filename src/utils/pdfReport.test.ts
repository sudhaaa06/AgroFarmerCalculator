import { describe, expect, it } from 'vitest';
import { buildPrintableReportHtml, buildLandReportOptions } from './pdfReport';

describe('PDF printable report builder', () => {
  it('escapes HTML and renders land records report cleanly', () => {
    const opts = buildLandReportOptions(
      [],
      [
        {
          id: 'l1',
          plotName: 'East Field <A>',
          areaAcres: 3.5,
          district: 'Thanjavur',
          createdAt: '2026-12-01T00:00:00Z',
          updatedAt: '2026-12-01T00:00:00Z',
        },
      ],
      'Murugan'
    );
    const html = buildPrintableReportHtml(opts);
    expect(html).toContain('East Field &lt;A&gt;');
    expect(html).toContain('3.50 Acres');
    expect(html).toContain('Murugan');
  });
});
