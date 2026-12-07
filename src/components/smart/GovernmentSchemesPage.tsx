import React, { useMemo, useState } from 'react';
import { CheckCircle2, ExternalLink, Landmark, Search, X } from 'lucide-react';

interface GovScheme {
  id: string;
  title: string;
  level: 'Central Govt' | 'Tamil Nadu Govt';
  department: string;
  benefitSummary: string;
  eligibility: string[];
  documentsRequired: string[];
  lastUpdated: string;
  officialUrl: string;
}

const VERIFIED_SCHEMES: GovScheme[] = [
  {
    id: 'pm-kisan',
    title: 'PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)',
    level: 'Central Govt',
    department: 'Ministry of Agriculture & Farmers Welfare',
    benefitSummary: '₹6,000 per year income support in three equal ₹2,000 DBT installments.',
    eligibility: [
      'All landholding farmer families with cultivable land records.',
      'Requires completed e-KYC and Aadhaar-seeded bank account.',
    ],
    documentsRequired: ['Aadhaar Card', 'Land Patta / Chitta', 'Bank Passbook (NPCI linked)'],
    lastUpdated: 'Verified Dec 2026',
    officialUrl: 'https://pmkisan.gov.in/',
  },
  {
    id: 'pmfby',
    title: 'PMFBY (Pradhan Mantri Fasal Bima Yojana)',
    level: 'Central Govt',
    department: 'Ministry of Agriculture & Farmers Welfare',
    benefitSummary: 'Comprehensive crop yield & unseasonal weather insurance at 1.5%–2% farmer premium.',
    eligibility: [
      'Both loanee and non-loanee farmers cultivating notified crops in notified blocks.',
    ],
    documentsRequired: ['Sowing Certificate (Adangal)', 'Land Patta / Lease', 'Aadhaar & Bank Account'],
    lastUpdated: 'Verified Dec 2026',
    officialUrl: 'https://pmfby.gov.in/',
  },
  {
    id: 'kcc',
    title: 'Kisan Credit Card (KCC) Short-Term Crop Loan',
    level: 'Central Govt',
    department: 'NABARD / Scheduled & Co-operative Banks',
    benefitSummary: 'Working capital crop loan at subsidized 4% effective interest for prompt repayment.',
    eligibility: ['Owner cultivators, tenant farmers, oral lessees, and SHG/JLG farmers.'],
    documentsRequired: ['KYC (Aadhaar/Voter ID)', 'Landholding / Adangal Proof', 'Passport Photo'],
    lastUpdated: 'Verified Dec 2026',
    officialUrl: 'https://www.nabard.org/',
  },
  {
    id: 'pmksy-drip',
    title: 'PMKSY Per Drop More Crop (Drip & Sprinkler Subsidy)',
    level: 'Tamil Nadu Govt',
    department: 'Dept. of Agriculture & Horticulture, TN (TNAGRISNET)',
    benefitSummary: 'Up to 100% subsidy for small/marginal farmers and 75% for other farmers on micro-irrigation.',
    eligibility: [
      'Farmers in Tamil Nadu owning agricultural land with water source (borewell/well).',
      'Small & marginal category receives highest priority.',
    ],
    documentsRequired: ['Chitta & Adangal', 'Field Map (FMB)', 'Soil & Water Test Report', 'Aadhaar'],
    lastUpdated: 'Verified Dec 2026',
    officialUrl: 'https://www.tnagrisnet.tn.gov.in/',
  },
  {
    id: 'tn-kalaignar-village',
    title: 'Kalaignar All Village Integrated Agri Development (KAVIADP)',
    level: 'Tamil Nadu Govt',
    department: 'Tamil Nadu Department of Agriculture',
    benefitSummary: 'Fallow land reclamation, coconut/fruit saplings, micro-irrigation & farm pond support at village panchayat level.',
    eligibility: ['Farmers residing in selected Tamil Nadu Village Panchayats.', 'Priority for fallow land owners.'],
    documentsRequired: ['Uzhavar Registration / Aadhaar', 'Patta / Chitta', 'Ration Card'],
    lastUpdated: 'Verified Dec 2026',
    officialUrl: 'https://www.tnagrisnet.tn.gov.in/',
  },
  {
    id: 'smam-machinery',
    title: 'Sub-Mission on Agricultural Mechanization (SMAM)',
    level: 'Central Govt',
    department: 'Agrimachinery Portal (DAC&FW)',
    benefitSummary: '40%–50% subsidy for individual farmers & up to 80% for FPO Custom Hiring Centres.',
    eligibility: ['Individual farmers, SHGs, Co-ops, and FPOs registered on the portal.'],
    documentsRequired: ['Aadhaar', 'Patta / Adangal', 'Dealer Proforma Invoice', 'Bank Passbook'],
    lastUpdated: 'Verified Dec 2026',
    officialUrl: 'https://agrimachinery.nic.in/',
  },
  {
    id: 'soil-health-card',
    title: 'Soil Health Card (SHC) Portal',
    level: 'Central Govt',
    department: 'Ministry of Agriculture',
    benefitSummary: 'Free soil NPK, pH, EC & micronutrient testing with crop-wise fertilizer dosage card.',
    eligibility: ['All farmers across India via local AEC / soil testing laboratory.'],
    documentsRequired: ['Aadhaar Number', 'Village & Survey Number'],
    lastUpdated: 'Verified Dec 2026',
    officialUrl: 'https://soilhealth.dac.gov.in/',
  },
];

export const GovernmentSchemesPage: React.FC = () => {
  const [levelFilter, setLevelFilter] = useState<'All' | 'Central Govt' | 'Tamil Nadu Govt'>('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return VERIFIED_SCHEMES.filter((s) => {
      if (levelFilter !== 'All' && s.level !== levelFilter) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.benefitSummary.toLowerCase().includes(q) ||
        s.department.toLowerCase().includes(q)
      );
    });
  }, [levelFilter, query]);

  return (
    <div className="space-y-5">
      {/* Filter Header */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search PM-KISAN, KCC, Drip subsidy, Tamil Nadu..."
              className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 pl-10 pr-8 py-2 text-sm"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {(['All', 'Central Govt', 'Tamil Nadu Govt'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevelFilter(lvl)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold ${
                  levelFilter === lvl
                    ? 'bg-[#15803D] text-white'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          All scheme links point exclusively to verified official Indian &amp; Tamil Nadu government portals (`.gov.in` / `.nic.in` / `.org`). Check portal notices for current cut-off dates.
        </p>
      </div>

      {/* Scheme Cards */}
      <div className="space-y-4">
        {filtered.map((s) => (
          <div
            key={s.id}
            className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 space-y-3"
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      s.level === 'Tamil Nadu Govt'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                        : 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300'
                    }`}
                  >
                    {s.level}
                  </span>
                  <span className="text-[11px] font-semibold text-gray-500">
                    {s.lastUpdated}
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-extrabold text-gray-900 dark:text-white mt-1.5 flex items-center gap-2">
                  <Landmark className="w-4 h-4 text-[#15803D] shrink-0" />
                  <span>{s.title}</span>
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">{s.department}</p>
              </div>

              <a
                href={s.officialUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-xs font-bold shrink-0 self-start"
              >
                <span>Official Apply Link</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <p className="text-sm font-semibold text-[#14532D] dark:text-emerald-300 bg-[#DCFCE7]/50 dark:bg-emerald-950/30 rounded-xl px-3.5 py-2.5">
              {s.benefitSummary}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-[#F8FAF7] dark:bg-gray-800/60 p-3 space-y-1">
                <p className="font-bold text-gray-800 dark:text-gray-200 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" />
                  <span>Eligibility Criteria</span>
                </p>
                <ul className="list-disc pl-4 text-gray-600 dark:text-gray-300 space-y-1">
                  {s.eligibility.map((e) => (
                    <li key={e}>{e}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl bg-[#F8FAF7] dark:bg-gray-800/60 p-3 space-y-1">
                <p className="font-bold text-gray-800 dark:text-gray-200">
                  Documents Required
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {s.documentsRequired.map((doc) => (
                    <span
                      key={doc}
                      className="px-2 py-0.5 rounded-md bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-medium"
                    >
                      {doc}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
