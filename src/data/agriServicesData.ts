import { AgriServiceId } from '../types/calculator';

export interface AgriServiceMeta {
  id: AgriServiceId;
  title: string;
  shortTitle: string;
  subtitle: string;
  badge: string;
  keywords: string[];
  accentBg: string;
  accentText: string;
}

export const AGRI_SERVICES: AgriServiceMeta[] = [
  {
    id: 'fpo-products',
    title: 'FPO Products',
    shortTitle: 'FPO Products',
    subtitle: 'Direct FPO value-added grains, oils, honey & bulk farm supply',
    badge: 'FPO',
    keywords: ['fpo', 'farmer producer', 'millet', 'oil', 'turmeric', 'honey', 'bulk'],
    accentBg: 'from-emerald-100 via-lime-50 to-amber-100 dark:from-emerald-950 dark:to-amber-950/60',
    accentText: 'text-emerald-700 dark:text-emerald-300',
  },
  {
    id: 'agri-news',
    title: 'Agriculture News',
    shortTitle: 'Agri News',
    subtitle: 'Latest schemes, MSP updates, subsidies & TNAU/ICAR bulletins',
    badge: 'Updates',
    keywords: ['news', 'scheme', 'msp', 'pm-kisan', 'subsidy', 'crop insurance', 'policy'],
    accentBg: 'from-sky-100 via-blue-50 to-indigo-100 dark:from-sky-950 dark:to-indigo-950/60',
    accentText: 'text-sky-700 dark:text-sky-300',
  },
  {
    id: 'organic-products',
    title: 'Organic Products',
    shortTitle: 'Organic Inputs',
    subtitle: 'Panchagavya, vermicompost, bio-fertilizers & dosage estimator',
    badge: 'Organic',
    keywords: ['organic', 'bio', 'panchagavya', 'vermicompost', 'neem', 'jeevamrutham', 'npop'],
    accentBg: 'from-lime-100 via-green-50 to-emerald-100 dark:from-lime-950 dark:to-emerald-950/60',
    accentText: 'text-lime-700 dark:text-lime-300',
  },
  {
    id: 'fertilizer-stock',
    title: 'Fertilizer Stock',
    shortTitle: 'Fertilizer Stock',
    subtitle: 'Urea, DAP, MOP & NPK bag availability across PACCS & depots',
    badge: 'Stock',
    keywords: ['fertilizer', 'urea', 'dap', 'mop', 'npk', 'potash', 'ssp', 'paccs', 'stock'],
    accentBg: 'from-amber-100 via-yellow-50 to-orange-100 dark:from-amber-950 dark:to-orange-950/60',
    accentText: 'text-amber-700 dark:text-amber-300',
  },
  {
    id: 'seed-stock',
    title: 'Seed Stock Position',
    shortTitle: 'Seed Stock',
    subtitle: 'Certified paddy, groundnut, pulses & millet seed availability',
    badge: 'Seeds',
    keywords: ['seed', 'paddy', 'adt', 'groundnut', 'pulses', 'germination', 'subsidy', 'depot'],
    accentBg: 'from-teal-100 via-emerald-50 to-cyan-100 dark:from-teal-950 dark:to-cyan-950/60',
    accentText: 'text-teal-700 dark:text-teal-300',
  },
  {
    id: 'market-price',
    title: 'Market Price',
    shortTitle: 'Market Price',
    subtitle: 'Daily Mandi & Uzhavar Sandhai crop rates with revenue calc',
    badge: 'Mandi ₹',
    keywords: ['market', 'price', 'mandi', 'uzhavar sandhai', 'rate', 'quintal', 'paddy', 'onion'],
    accentBg: 'from-orange-100 via-amber-50 to-rose-100 dark:from-orange-950 dark:to-rose-950/60',
    accentText: 'text-orange-700 dark:text-orange-300',
  },
  {
    id: 'weather-advisory',
    title: 'Weather Dashboard',
    shortTitle: 'Weather 7-Day',
    subtitle: 'Live 7-day forecast, rain alert, spray window & humidity',
    badge: 'Live 7-Day',
    keywords: ['weather', 'wheather', 'rain', 'wind', 'advisory', 'spray', 'forecast', 'humidity'],
    accentBg: 'from-cyan-100 via-sky-50 to-blue-100 dark:from-cyan-950 dark:to-blue-950/60',
    accentText: 'text-cyan-700 dark:text-cyan-300',
  },
  {
    id: 'crop-disease',
    title: 'AI Crop Disease Assistant',
    shortTitle: 'Crop Disease',
    subtitle: 'Upload leaf photo for disease screening, prevention & safety guide',
    badge: 'Photo Check',
    keywords: ['disease', 'leaf', 'blight', 'blast', 'pest', 'fungal', 'photo', 'ai'],
    accentBg: 'from-rose-100 via-pink-50 to-amber-100 dark:from-rose-950 dark:to-amber-950/60',
    accentText: 'text-rose-700 dark:text-rose-300',
  },
  {
    id: 'farm-management',
    title: 'Farm & Land Management',
    shortTitle: 'Farm Records',
    subtitle: 'Multiple land plots, crop cycles, harvest history & P&L charts',
    badge: 'P&L',
    keywords: ['farm', 'land record', 'patta', 'harvest', 'profit', 'loss', 'income'],
    accentBg: 'from-emerald-100 via-green-50 to-teal-100 dark:from-emerald-950 dark:to-teal-950/60',
    accentText: 'text-emerald-700 dark:text-emerald-300',
  },
  {
    id: 'water-fertilizer',
    title: 'Water & Fertilizer Calculator',
    shortTitle: 'Water & NPK',
    subtitle: 'Irrigation litres, pump running cost, Urea/DAP/MOP bag calculator',
    badge: 'Calculator',
    keywords: ['water', 'irrigation', 'pump', 'drip', 'fertilizer', 'urea', 'dap', 'npk'],
    accentBg: 'from-sky-100 via-cyan-50 to-emerald-100 dark:from-sky-950 dark:to-emerald-950/60',
    accentText: 'text-sky-700 dark:text-sky-300',
  },
  {
    id: 'crop-calendar',
    title: 'Crop Calendar & Reminders',
    shortTitle: 'Crop Calendar',
    subtitle: 'Sowing, fertilizer, irrigation & harvest schedule alerts',
    badge: 'Alerts',
    keywords: ['calendar', 'reminder', 'sowing', 'harvest', 'schedule', 'notification'],
    accentBg: 'from-violet-100 via-indigo-50 to-emerald-100 dark:from-violet-950 dark:to-emerald-950/60',
    accentText: 'text-indigo-700 dark:text-indigo-300',
  },
  {
    id: 'gov-schemes',
    title: 'Government Agri Schemes',
    shortTitle: 'Govt Schemes',
    subtitle: 'Verified Central & Tamil Nadu schemes, eligibility & official portals',
    badge: 'Official',
    keywords: ['scheme', 'government', 'pm-kisan', 'pmfby', 'kcc', 'tnagrisnet', 'subsidy'],
    accentBg: 'from-blue-100 via-indigo-50 to-sky-100 dark:from-blue-950 dark:to-sky-950/60',
    accentText: 'text-blue-700 dark:text-blue-300',
  },
  {
    id: 'machinery-market',
    title: 'Machinery Marketplace',
    shortTitle: 'Rentals',
    subtitle: 'Tractor, JCB, harvester & drone rental listings + booking requests',
    badge: 'Rent / Hire',
    keywords: ['machinery', 'tractor', 'jcb', 'harvester', 'drone', 'rent', 'hire', 'booking'],
    accentBg: 'from-amber-100 via-orange-50 to-yellow-100 dark:from-amber-950 dark:to-yellow-950/60',
    accentText: 'text-amber-700 dark:text-amber-300',
  },
  {
    id: 'pdf-reports',
    title: 'Farm PDF Reports',
    shortTitle: 'PDF Reports',
    subtitle: 'Print & share Land, Expense, Income & Profit/Loss PDF statements',
    badge: 'PDF Export',
    keywords: ['pdf', 'report', 'print', 'statement', 'export', 'share'],
    accentBg: 'from-slate-100 via-gray-50 to-emerald-100 dark:from-slate-900 dark:to-emerald-950/60',
    accentText: 'text-slate-700 dark:text-emerald-300',
  },
];

export type FpoCategory =
  | 'Grains & Millets'
  | 'Cold-Pressed Oils'
  | 'Spices & Pulses'
  | 'Farm Bio-Inputs';

export interface FpoProductItem {
  id: string;
  name: string;
  fpoName: string;
  district: string;
  category: FpoCategory;
  unitLabel: string;
  retailPrice: number;
  memberPrice: number;
  availableUnits: number;
  grade: string;
  isCustom?: boolean;
}

export const INITIAL_FPO_PRODUCTS: FpoProductItem[] = [
  {
    id: 'fpo-1',
    name: 'Cold-Pressed Gingelly (Sesame) Oil',
    fpoName: 'Erode Nallennai Farmers FPO',
    district: 'Erode',
    category: 'Cold-Pressed Oils',
    unitLabel: '1 Litre Bottle',
    retailPrice: 360,
    memberPrice: 325,
    availableUnits: 185,
    grade: 'Chekku / AGMARK',
  },
  {
    id: 'fpo-2',
    name: 'Traditional Mapillai Samba Rice',
    fpoName: 'Cauvery Delta Heritage FPO',
    district: 'Thanjavur',
    category: 'Grains & Millets',
    unitLabel: '25 kg Bag',
    retailPrice: 2250,
    memberPrice: 2050,
    availableUnits: 92,
    grade: 'Single Polish',
  },
  {
    id: 'fpo-3',
    name: 'Erode Finger Turmeric Powder',
    fpoName: 'Kodumudi Turmeric Producers FPO',
    district: 'Erode',
    category: 'Spices & Pulses',
    unitLabel: '1 kg Pack',
    retailPrice: 290,
    memberPrice: 255,
    availableUnits: 240,
    grade: 'High Curcumin (4.2%)',
  },
  {
    id: 'fpo-4',
    name: 'Foxtail & Little Millet Combo',
    fpoName: 'Dharmapuri Dryland Millets FPO',
    district: 'Dharmapuri',
    category: 'Grains & Millets',
    unitLabel: '5 kg Pack',
    retailPrice: 540,
    memberPrice: 485,
    availableUnits: 140,
    grade: 'Dehusked Unpolished',
  },
  {
    id: 'fpo-5',
    name: 'Virgin Coconut Oil (Cold Process)',
    fpoName: 'Pollachi Green Coconut FPO',
    district: 'Coimbatore',
    category: 'Cold-Pressed Oils',
    unitLabel: '1 Litre Bottle',
    retailPrice: 410,
    memberPrice: 365,
    availableUnits: 110,
    grade: 'Export Grade',
  },
  {
    id: 'fpo-6',
    name: 'VBN-8 Black Gram (Ulundhu) Dal',
    fpoName: 'Villupuram Pulses Grower FPO',
    district: 'Villupuram',
    category: 'Spices & Pulses',
    unitLabel: '10 kg Pack',
    retailPrice: 1380,
    memberPrice: 1260,
    availableUnits: 76,
    grade: 'Cleaned Sortex',
  },
  {
    id: 'fpo-7',
    name: 'FPO Enriched Vermicompost',
    fpoName: 'Madurai Agro Eco FPO',
    district: 'Madurai',
    category: 'Farm Bio-Inputs',
    unitLabel: '50 kg Bag',
    retailPrice: 420,
    memberPrice: 360,
    availableUnits: 320,
    grade: 'Sieved Moist-Balanced',
  },
  {
    id: 'fpo-8',
    name: 'Wild Forest Multi-Flora Honey',
    fpoName: 'Kolli Hills Tribal Farmers FPO',
    district: 'Namakkal',
    category: 'Spices & Pulses',
    unitLabel: '500 g Glass Jar',
    retailPrice: 350,
    memberPrice: 310,
    availableUnits: 95,
    grade: 'Raw Unheated',
  },
];

export type NewsCategory =
  | 'Schemes & Subsidies'
  | 'MSP & Market'
  | 'Tech & Machinery'
  | 'Crop & Monsoon';

export interface AgriNewsArticle {
  id: string;
  title: string;
  category: NewsCategory;
  source: string;
  dateLabel: string;
  summary: string;
  keyTakeaways: string[];
  officialUrl: string;
}

export const AGRI_NEWS_ARTICLES: AgriNewsArticle[] = [
  {
    id: 'news-1',
    title: 'PM-KISAN e-KYC & Direct Benefit Installment Verification',
    category: 'Schemes & Subsidies',
    source: 'Ministry of Agriculture',
    dateLabel: 'Updated Bulletin',
    summary:
      'Farmers are advised to ensure Aadhaar seeding, land record linking, and active bank NPCI mapping so ₹2,000 seasonal installments credit without delay.',
    keyTakeaways: [
      'Verify beneficiary status using Aadhaar or registered mobile number.',
      'Complete e-KYC via OTP or nearest CSC / e-Sevai center.',
      'Ensure land patta / chitta details match bank account name.',
    ],
    officialUrl: 'https://pmkisan.gov.in/',
  },
  {
    id: 'news-2',
    title: 'SMAM Farm Machinery & Rotavator Subsidy Guidelines',
    category: 'Tech & Machinery',
    source: 'Agri Mechanization Portal',
    dateLabel: 'Scheme Advisory',
    summary:
      'Small, marginal, and FPO custom hiring centres can avail 40%–50% capital subsidy on tractors, power tillers, laser land levellers, and drone sprayers.',
    keyTakeaways: [
      'FPOs and Co-ops get higher assistance under Custom Hiring Centres (CHC).',
      'Apply online with Aadhaar, patta/adangal, and dealer quotation.',
      'Prioritize verified BIS-certified implements from empanelled suppliers.',
    ],
    officialUrl: 'https://agrimachinery.nic.in/',
  },
  {
    id: 'news-3',
    title: 'e-NAM Inter-Mandi Trading & Digital Gate Pass Benefits',
    category: 'MSP & Market',
    source: 'e-NAM National Market',
    dateLabel: 'Market Bulletin',
    summary:
      'Regulated markets connected to e-NAM allow FPOs and farmers to assay produce lots digitally and receive transparent competitive bids directly into bank accounts.',
    keyTakeaways: [
      'Get moisture and quality assaying before lot bidding.',
      'Compare modal prices across nearby districts before dispatching.',
      'FPOs can aggregate small farmer lots for stronger bulk pricing.',
    ],
    officialUrl: 'https://www.enam.gov.in/',
  },
  {
    id: 'news-4',
    title: 'Micro-Irrigation (Drip & Sprinkler) Subsidy for Water Conservation',
    category: 'Schemes & Subsidies',
    source: 'PMKSY / Horticulture Dept',
    dateLabel: 'Water Advisory',
    summary:
      'Up to 100% subsidy support for small and marginal farmers and 75% for other farmers on drip and sprinkler installations for sugarcane, banana, coconut, and vegetables.',
    keyTakeaways: [
      'Saves 40%–55% irrigation water and enables fertigation.',
      'Keep chitta, adangal, soil/water test report, and field sketch ready.',
      'Submit application through block horticulture/agriculture office.',
    ],
    officialUrl: 'https://www.tnagrisnet.tn.gov.in/',
  },
  {
    id: 'news-5',
    title: 'Integrated Pest & Nutrient Advisory for Kharif / Samba Paddy',
    category: 'Crop & Monsoon',
    source: 'TNAU / ICAR Crop Advisory',
    dateLabel: 'Seasonal Alert',
    summary:
      'Use Leaf Colour Chart (LCC) to split nitrogen top-dressing and avoid excess urea during cloudy monsoon spells to prevent blast and brown planthopper outbreaks.',
    keyTakeaways: [
      'Apply Neem Coated Urea only when LCC reading drops below threshold.',
      'Maintain 30 cm alleyways every 2 metres in paddy fields for aeration.',
      'Install 4–5 pheromone traps per acre for stem borer monitoring.',
    ],
    officialUrl: 'https://agritech.tnau.ac.in/',
  },
  {
    id: 'news-6',
    title: 'PMFBY Crop Insurance Enrollment Before Cut-Off Dates',
    category: 'Schemes & Subsidies',
    source: 'PM Fasal Bima Yojana',
    dateLabel: 'Risk Protection',
    summary:
      'Insure notified crops against unseasonal rainfall, cyclone, hailstorm, and localized inundation at subsidized farmer premium rates (2% Kharif, 1.5% Rabi).',
    keyTakeaways: [
      'Report localized crop loss within 72 hours via helpline or app.',
      'Both loanee and non-loanee farmers can enroll through PACCS/CSC.',
      'Keep sowing certificate (Adangal) accurate for notified firka/block.',
    ],
    officialUrl: 'https://pmfby.gov.in/',
  },
];

export type OrganicRole =
  | 'Soil Enricher'
  | 'Growth Promoter'
  | 'Bio-Fertilizer'
  | 'Bio-Pest Control';

export interface OrganicProductItem {
  id: string;
  name: string;
  role: OrganicRole;
  dosagePerAcre: number;
  dosageUnit: 'kg' | 'Litres';
  pricePerUnit: number;
  certification: string;
  applicationMethod: string;
  benefits: string;
}

export const ORGANIC_PRODUCTS: OrganicProductItem[] = [
  {
    id: 'org-1',
    name: 'Panchagavya (Aged 21 Days)',
    role: 'Growth Promoter',
    dosagePerAcre: 6,
    dosageUnit: 'Litres',
    pricePerUnit: 130,
    certification: 'NPOP / PGS Friendly',
    applicationMethod: '3% foliar spray (30 ml/L water) at active tillering & pre-flowering',
    benefits: 'Boosts branching, chlorophyll density, root vigour, and immunity.',
  },
  {
    id: 'org-2',
    name: 'Enriched Vermicompost',
    role: 'Soil Enricher',
    dosagePerAcre: 500,
    dosageUnit: 'kg',
    pricePerUnit: 8,
    certification: 'FCO Organic Grade',
    applicationMethod: 'Basal soil incorporation before final ploughing or around root zone',
    benefits: 'Improves humus, water-holding capacity, and beneficial earthworm microbes.',
  },
  {
    id: 'org-3',
    name: 'Cold-Pressed Neem Cake (Azadirachtin Rich)',
    role: 'Bio-Pest Control',
    dosagePerAcre: 100,
    dosageUnit: 'kg',
    pricePerUnit: 28,
    certification: '100% Pure Seed Cake',
    applicationMethod: 'Mix into basal soil; acts as slow-release organic N & nematode barrier',
    benefits: 'Suppresses root-knot nematodes, white grubs, and soil-borne wilts.',
  },
  {
    id: 'org-4',
    name: 'Jeevamrutham Microbial Culture',
    role: 'Soil Enricher',
    dosagePerAcre: 200,
    dosageUnit: 'Litres',
    pricePerUnit: 12,
    certification: 'Natural Farming Input',
    applicationMethod: 'Apply via irrigation water channel or soil drench every 15 days',
    benefits: 'Multiplies native nitrogen-fixers and phosphate-solubilizing soil bacteria.',
  },
  {
    id: 'org-5',
    name: 'Azospirillum + Phosphobacteria Liquid Consortium',
    role: 'Bio-Fertilizer',
    dosagePerAcre: 2,
    dosageUnit: 'Litres',
    pricePerUnit: 220,
    certification: 'TNAU / FCO Standard',
    applicationMethod: 'Seed treatment, seedling root dip, or mix with 50 kg FYM at basal stage',
    benefits: 'Fixes atmospheric nitrogen & unlocks bound soil phosphorus naturally.',
  },
  {
    id: 'org-6',
    name: 'Trichoderma viride + Pseudomonas fluorescens',
    role: 'Bio-Pest Control',
    dosagePerAcre: 2.5,
    dosageUnit: 'kg',
    pricePerUnit: 180,
    certification: 'CIBRC Bio-Control',
    applicationMethod: 'Incubate with 50 kg moist compost for 7 days, then broadcast at evening',
    benefits: 'Protects against root rot, damping-off, blast, and bacterial leaf blight.',
  },
  {
    id: 'org-7',
    name: 'Neem Oil 1500 ppm Emulsified',
    role: 'Bio-Pest Control',
    dosagePerAcre: 1,
    dosageUnit: 'Litres',
    pricePerUnit: 340,
    certification: 'CIBRC Approved Botanical',
    applicationMethod: '3 ml/Litre foliar spray during early morning or late evening',
    benefits: 'Controls aphids, thrips, whiteflies, and leaf-eating caterpillars safely.',
  },
  {
    id: 'org-8',
    name: 'Fish Amino Acid (Meen Amilam)',
    role: 'Growth Promoter',
    dosagePerAcre: 4,
    dosageUnit: 'Litres',
    pricePerUnit: 160,
    certification: 'Traditional Bio-Stimulant',
    applicationMethod: '10 ml/Litre water foliar spray during vegetative growth flush',
    benefits: 'Supplies natural amino acids and organic nitrogen for lush leaf canopy.',
  },
];

export type StockStatus = 'in-stock' | 'limited' | 'out-of-stock';
export type OutletType = 'PACCS Co-op' | 'TANFED / FPO Depot' | 'Private Dealer';

export interface FertilizerStockItem {
  id: string;
  productName: string;
  gradeNpk: string;
  bagWeightKg: number;
  mrpPerBag: number;
  district: string;
  depotName: string;
  outletType: OutletType;
  bagsAvailable: number;
  updatedLabel: string;
  isCustom?: boolean;
}

export const INITIAL_FERTILIZER_STOCK: FertilizerStockItem[] = [
  {
    id: 'fert-1',
    productName: 'Neem Coated Urea',
    gradeNpk: '46-0-0 (46% N)',
    bagWeightKg: 45,
    mrpPerBag: 266.5,
    district: 'Thanjavur',
    depotName: 'Orathanadu PACCS Co-op Society',
    outletType: 'PACCS Co-op',
    bagsAvailable: 480,
    updatedLabel: 'Today, 09:30 AM',
  },
  {
    id: 'fert-2',
    productName: 'DAP (Di-Ammonium Phosphate)',
    gradeNpk: '18-46-0',
    bagWeightKg: 50,
    mrpPerBag: 1350,
    district: 'Erode',
    depotName: 'Gobichettipalayam TANFED Kendra',
    outletType: 'TANFED / FPO Depot',
    bagsAvailable: 145,
    updatedLabel: 'Today, 10:15 AM',
  },
  {
    id: 'fert-3',
    productName: 'MOP (Muriate of Potash)',
    gradeNpk: '0-0-60 (60% K)',
    bagWeightKg: 50,
    mrpPerBag: 1700,
    district: 'Madurai',
    depotName: 'Melur PACCS Fertilizer Depot',
    outletType: 'PACCS Co-op',
    bagsAvailable: 38,
    updatedLabel: 'Today, 08:45 AM',
  },
  {
    id: 'fert-4',
    productName: 'NPK Complex 17:17:17',
    gradeNpk: '17-17-17',
    bagWeightKg: 50,
    mrpPerBag: 1470,
    district: 'Coimbatore',
    depotName: 'Pollachi Agro FPO Hub',
    outletType: 'TANFED / FPO Depot',
    bagsAvailable: 210,
    updatedLabel: 'Today, 11:00 AM',
  },
  {
    id: 'fert-5',
    productName: 'NPK 20:20:0:13 (Factamfos)',
    gradeNpk: '20-20-0 + 13% S',
    bagWeightKg: 50,
    mrpPerBag: 1300,
    district: 'Salem',
    depotName: 'Attur Primary Agri Co-op',
    outletType: 'PACCS Co-op',
    bagsAvailable: 165,
    updatedLabel: 'Today, 09:00 AM',
  },
  {
    id: 'fert-6',
    productName: 'SSP (Single Super Phosphate)',
    gradeNpk: '0-16-0 + 11% S',
    bagWeightKg: 50,
    mrpPerBag: 520,
    district: 'Villupuram',
    depotName: 'Tindivanam Green Agro Store',
    outletType: 'Private Dealer',
    bagsAvailable: 290,
    updatedLabel: 'Today, 10:40 AM',
  },
  {
    id: 'fert-7',
    productName: 'Zinc Sulphate Monohydrate',
    gradeNpk: '33% Zn Micronutrient',
    bagWeightKg: 10,
    mrpPerBag: 680,
    district: 'Tiruchirappalli',
    depotName: 'Lalgudi Cauvery Agri Kendra',
    outletType: 'TANFED / FPO Depot',
    bagsAvailable: 22,
    updatedLabel: 'Yesterday',
  },
  {
    id: 'fert-8',
    productName: 'Liquid Nano Urea (500 ml)',
    gradeNpk: '4% Nano Nitrogen',
    bagWeightKg: 0.5,
    mrpPerBag: 225,
    district: 'Thanjavur',
    depotName: 'Kumbakonam IFFCO Bazaar',
    outletType: 'TANFED / FPO Depot',
    bagsAvailable: 310,
    updatedLabel: 'Today, 10:00 AM',
  },
];

export interface SeedStockItem {
  id: string;
  crop: string;
  variety: string;
  seedClass: 'Foundation' | 'Certified' | 'Truthfully Labelled';
  germinationPct: number;
  stockKg: number;
  seedRateKgPerAcre: number;
  regularPricePerKg: number;
  subsidyPricePerKg: number;
  district: string;
  centerName: string;
  durationDays: string;
  isCustom?: boolean;
}

export const INITIAL_SEED_STOCK: SeedStockItem[] = [
  {
    id: 'seed-1',
    crop: 'Paddy',
    variety: 'ADT 43 (Kuruvai Short)',
    seedClass: 'Certified',
    germinationPct: 88,
    stockKg: 4200,
    seedRateKgPerAcre: 25,
    regularPricePerKg: 46,
    subsidyPricePerKg: 26,
    district: 'Thanjavur',
    centerName: 'Aduthurai AEC Seed Depot',
    durationDays: '110 days',
  },
  {
    id: 'seed-2',
    crop: 'Paddy',
    variety: 'CO 51 (Fine Grain)',
    seedClass: 'Certified',
    germinationPct: 90,
    stockKg: 3600,
    seedRateKgPerAcre: 25,
    regularPricePerKg: 48,
    subsidyPricePerKg: 28,
    district: 'Coimbatore',
    centerName: 'TNAU / Perur Agri Extension Center',
    durationDays: '105-110 days',
  },
  {
    id: 'seed-3',
    crop: 'Paddy',
    variety: 'CR 1009 Sub-1 (Samba)',
    seedClass: 'Foundation',
    germinationPct: 86,
    stockKg: 1450,
    seedRateKgPerAcre: 20,
    regularPricePerKg: 52,
    subsidyPricePerKg: 32,
    district: 'Tiruvarur',
    centerName: 'Mannargudi State Seed Farm',
    durationDays: '155 days',
  },
  {
    id: 'seed-4',
    crop: 'Groundnut',
    variety: 'TMV 7 / VRI 8',
    seedClass: 'Certified',
    germinationPct: 82,
    stockKg: 1850,
    seedRateKgPerAcre: 45,
    regularPricePerKg: 125,
    subsidyPricePerKg: 90,
    district: 'Villupuram',
    centerName: 'Tindivanam Oilseeds Seed Hub',
    durationDays: '105 days',
  },
  {
    id: 'seed-5',
    crop: 'Blackgram',
    variety: 'VBN 8 (YMV Resistant)',
    seedClass: 'Certified',
    germinationPct: 85,
    stockKg: 980,
    seedRateKgPerAcre: 8,
    regularPricePerKg: 145,
    subsidyPricePerKg: 105,
    district: 'Pudukkottai',
    centerName: 'Vamban Pulses Seed Center',
    durationDays: '70-75 days',
  },
  {
    id: 'seed-6',
    crop: 'Maize',
    variety: 'CO(H)M 8 Hybrid',
    seedClass: 'Certified',
    germinationPct: 92,
    stockKg: 640,
    seedRateKgPerAcre: 8,
    regularPricePerKg: 280,
    subsidyPricePerKg: 210,
    district: 'Perambalur',
    centerName: 'Perambalur AEC Seed Counter',
    durationDays: '100-105 days',
  },
  {
    id: 'seed-7',
    crop: 'Ragi (Finger Millet)',
    variety: 'CO 15',
    seedClass: 'Certified',
    germinationPct: 87,
    stockKg: 520,
    seedRateKgPerAcre: 2.5,
    regularPricePerKg: 82,
    subsidyPricePerKg: 52,
    district: 'Dharmapuri',
    centerName: 'Paiyur Millet Seed Unit',
    durationDays: '115-120 days',
  },
  {
    id: 'seed-8',
    crop: 'Cotton',
    variety: 'MCU 5 (Long Staple)',
    seedClass: 'Truthfully Labelled',
    germinationPct: 80,
    stockKg: 290,
    seedRateKgPerAcre: 4,
    regularPricePerKg: 340,
    subsidyPricePerKg: 260,
    district: 'Virudhunagar',
    centerName: 'Srivilliputtur Cotton Seed Depot',
    durationDays: '165 days',
  },
];

export type MarketCommodityCategory =
  | 'Cereals & Pulses'
  | 'Vegetables'
  | 'Spices & Oilseeds'
  | 'Cash Crops';

export interface MarketPriceItem {
  id: string;
  commodity: string;
  variety: string;
  category: MarketCommodityCategory;
  marketName: string;
  district: string;
  minPerQuintal: number;
  modalPerQuintal: number;
  maxPerQuintal: number;
  changePct: number;
  arrivalTonnes: number;
}

export const INITIAL_MARKET_PRICES: MarketPriceItem[] = [
  {
    id: 'mkt-1',
    commodity: 'Paddy (Common)',
    variety: 'ADT / IR20',
    category: 'Cereals & Pulses',
    marketName: 'Thanjavur Direct Purchase / Mandi',
    district: 'Thanjavur',
    minPerQuintal: 2240,
    modalPerQuintal: 2365,
    maxPerQuintal: 2450,
    changePct: 1.8,
    arrivalTonnes: 142,
  },
  {
    id: 'mkt-2',
    commodity: 'Paddy (Fine / Grade A)',
    variety: 'BPT 5204 / Ponni',
    category: 'Cereals & Pulses',
    marketName: 'Arni Regulated Market',
    district: 'Tiruvannamalai',
    minPerQuintal: 2580,
    modalPerQuintal: 2740,
    maxPerQuintal: 2910,
    changePct: 2.4,
    arrivalTonnes: 98,
  },
  {
    id: 'mkt-3',
    commodity: 'Turmeric (Finger)',
    variety: 'Erode Salem Double Polish',
    category: 'Spices & Oilseeds',
    marketName: 'Erode Turmeric Market Committee',
    district: 'Erode',
    minPerQuintal: 13200,
    modalPerQuintal: 14650,
    maxPerQuintal: 15800,
    changePct: 3.1,
    arrivalTonnes: 64,
  },
  {
    id: 'mkt-4',
    commodity: 'Groundnut (Pods)',
    variety: 'Dry Pod TMV-7',
    category: 'Spices & Oilseeds',
    marketName: 'Villupuram Regulated Market',
    district: 'Villupuram',
    minPerQuintal: 6150,
    modalPerQuintal: 6680,
    maxPerQuintal: 7050,
    changePct: 1.1,
    arrivalTonnes: 54,
  },
  {
    id: 'mkt-5',
    commodity: 'Small Onion (Shallot)',
    variety: 'Nattu Vengayam',
    category: 'Vegetables',
    marketName: 'Oddanchatram Vegetable Mandi',
    district: 'Dindigul',
    minPerQuintal: 3400,
    modalPerQuintal: 4200,
    maxPerQuintal: 4900,
    changePct: -2.6,
    arrivalTonnes: 118,
  },
  {
    id: 'mkt-6',
    commodity: 'Tomato',
    variety: 'Nattu / Hybrid Crate',
    category: 'Vegetables',
    marketName: 'Koyambedu / Kinathukadavu Mandi',
    district: 'Coimbatore',
    minPerQuintal: 1800,
    modalPerQuintal: 2450,
    maxPerQuintal: 3100,
    changePct: 4.5,
    arrivalTonnes: 195,
  },
  {
    id: 'mkt-7',
    commodity: 'Dry Copra (Coconut)',
    variety: 'Milling Grade',
    category: 'Spices & Oilseeds',
    marketName: 'Pollachi Regulated Market',
    district: 'Coimbatore',
    minPerQuintal: 10900,
    modalPerQuintal: 11650,
    maxPerQuintal: 12200,
    changePct: 1.9,
    arrivalTonnes: 73,
  },
  {
    id: 'mkt-8',
    commodity: 'Maize',
    variety: 'Yellow Feed Grain',
    category: 'Cereals & Pulses',
    marketName: 'Perambalur Maize Mandi',
    district: 'Perambalur',
    minPerQuintal: 2150,
    modalPerQuintal: 2290,
    maxPerQuintal: 2410,
    changePct: 0.4,
    arrivalTonnes: 82,
  },
  {
    id: 'mkt-9',
    commodity: 'Blackgram (Ulundhu)',
    variety: 'FAQ Bold',
    category: 'Cereals & Pulses',
    marketName: 'Mayiladuthurai / Tiruvarur Mandi',
    district: 'Tiruvarur',
    minPerQuintal: 7600,
    modalPerQuintal: 8150,
    maxPerQuintal: 8550,
    changePct: 0.0,
    arrivalTonnes: 31,
  },
  {
    id: 'mkt-10',
    commodity: 'Cotton (Kapas)',
    variety: 'MCU-5 Long Staple',
    category: 'Cash Crops',
    marketName: 'Tiruchengode / Attur Auction',
    district: 'Salem',
    minPerQuintal: 6900,
    modalPerQuintal: 7350,
    maxPerQuintal: 7780,
    changePct: -0.9,
    arrivalTonnes: 46,
  },
  {
    id: 'mkt-11',
    commodity: 'Red Chilli (Dry)',
    variety: 'Samba / Mundu',
    category: 'Spices & Oilseeds',
    marketName: 'Ramanathapuram Chilli Market',
    district: 'Ramanathapuram',
    minPerQuintal: 15400,
    modalPerQuintal: 17200,
    maxPerQuintal: 18900,
    changePct: 2.2,
    arrivalTonnes: 27,
  },
  {
    id: 'mkt-12',
    commodity: 'Sugarcane (Mill FRP + Incentive)',
    variety: 'CO 86032',
    category: 'Cash Crops',
    marketName: 'Cuddalore Sugar Mill Zone',
    district: 'Cuddalore',
    minPerQuintal: 315,
    modalPerQuintal: 340,
    maxPerQuintal: 355,
    changePct: 0.0,
    arrivalTonnes: 410,
  },
];

export function getStockStatus(quantity: number, lowThreshold = 50): StockStatus {
  if (quantity <= 0) return 'out-of-stock';
  if (quantity <= lowThreshold) return 'limited';
  return 'in-stock';
}

export function calculateFpoOrderTotal(
  items: Array<{ product: FpoProductItem; qty: number }>,
  useMemberPrice: boolean
): { subtotal: number; memberSavings: number; totalUnits: number } {
  let subtotal = 0;
  let retailTotal = 0;
  let totalUnits = 0;

  for (const { product, qty } of items) {
    const cleanQty = Math.max(0, Number.isFinite(qty) ? qty : 0);
    if (cleanQty <= 0) continue;
    totalUnits += cleanQty;
    retailTotal += product.retailPrice * cleanQty;
    subtotal += (useMemberPrice ? product.memberPrice : product.retailPrice) * cleanQty;
  }

  return {
    subtotal: Math.round(subtotal),
    memberSavings: Math.max(0, Math.round(retailTotal - subtotal)),
    totalUnits,
  };
}

export function calculateOrganicInputNeed(
  product: OrganicProductItem,
  acres: number
): { requiredQuantity: number; estimatedCost: number } {
  const safeAcres = Math.max(0, Number.isFinite(acres) ? acres : 0);
  const requiredQuantity = Math.round(product.dosagePerAcre * safeAcres * 100) / 100;
  const estimatedCost = Math.round(requiredQuantity * product.pricePerUnit);
  return { requiredQuantity, estimatedCost };
}

export function calculateMarketRevenue(
  modalPerQuintal: number,
  quantityQuintals: number
): { grossRevenue: number; perKgRate: number } {
  const safePrice = Math.max(0, Number.isFinite(modalPerQuintal) ? modalPerQuintal : 0);
  const safeQty = Math.max(0, Number.isFinite(quantityQuintals) ? quantityQuintals : 0);
  return {
    grossRevenue: Math.round(safePrice * safeQty),
    perKgRate: Math.round((safePrice / 100) * 100) / 100,
  };
}

export interface WeatherConditionsInput {
  temperatureC: number;
  humidityPct: number;
  windKmh: number;
  rainProbabilityPct: number;
  precipMm: number;
}

export interface FarmWeatherAdvisory {
  id: string;
  title: string;
  level: 'good' | 'caution' | 'alert';
  message: string;
}

export function mapWmoWeatherCode(code: number): { label: string; kind: 'clear' | 'cloudy' | 'rain' | 'storm' } {
  if (code === 0 || code === 1) return { label: 'Clear & Sunny', kind: 'clear' };
  if (code === 2 || code === 3 || code === 45 || code === 48) {
    return { label: 'Partly Cloudy', kind: 'cloudy' };
  }
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return { label: 'Rain / Showers', kind: 'rain' };
  }
  if (code >= 95) return { label: 'Thunderstorm Alert', kind: 'storm' };
  return { label: 'Mixed Weather', kind: 'cloudy' };
}

export function buildFarmWeatherAdvisories(w: WeatherConditionsInput): FarmWeatherAdvisory[] {
  const advisories: FarmWeatherAdvisory[] = [];

  // Spraying window advisory
  if (w.rainProbabilityPct >= 55 || w.precipMm >= 2) {
    advisories.push({
      id: 'spray',
      title: 'Pesticide & Foliar Spraying',
      level: 'alert',
      message: `Hold foliar spraying today — ${w.rainProbabilityPct}% rain chance can wash off chemicals and reduce efficacy.`,
    });
  } else if (w.windKmh >= 16) {
    advisories.push({
      id: 'spray',
      title: 'Pesticide & Foliar Spraying',
      level: 'caution',
      message: `High wind (${Math.round(w.windKmh)} km/h) causes spray drift. Wait for calm morning hours (6–9 AM) below 12 km/h.`,
    });
  } else {
    advisories.push({
      id: 'spray',
      title: 'Pesticide & Foliar Spraying',
      level: 'good',
      message: `Good spraying window: low wind (${Math.round(w.windKmh)} km/h) and low rain risk (${w.rainProbabilityPct}%). Best between 6–9 AM or 4–6 PM.`,
    });
  }

  // Irrigation advisory
  if (w.precipMm >= 5 || w.rainProbabilityPct >= 70) {
    advisories.push({
      id: 'irrigation',
      title: 'Irrigation & Drainage',
      level: 'caution',
      message: `Postpone scheduled irrigation and clear field bund drainage channels ahead of expected rainfall.`,
    });
  } else if (w.temperatureC >= 35 && w.humidityPct <= 50) {
    advisories.push({
      id: 'irrigation',
      title: 'Irrigation & Moisture',
      level: 'alert',
      message: `Hot dry weather (${w.temperatureC.toFixed(1)}°C). Irrigate early morning or late evening to cut evaporation loss.`,
    });
  } else {
    advisories.push({
      id: 'irrigation',
      title: 'Irrigation & Moisture',
      level: 'good',
      message: `Normal moisture demand (${Math.round(w.humidityPct)}% RH). Continue regular drip or alternate-furrow schedule.`,
    });
  }

  // Harvest & fungal pest watch
  if (w.humidityPct >= 80) {
    advisories.push({
      id: 'pest',
      title: 'Pest & Grain Drying Watch',
      level: 'caution',
      message: `High humidity (${Math.round(w.humidityPct)}%) favours paddy blast, sheath blight & fungal mildew. Monitor leaves and cover threshed grain.`,
    });
  } else {
    advisories.push({
      id: 'harvest',
      title: 'Harvesting & Sun Drying',
      level: 'good',
      message: `Suitable sunshine & moderate humidity (${Math.round(w.humidityPct)}%) for paddy/pulse harvesting and yard sun-drying.`,
    });
  }

  return advisories;
}
