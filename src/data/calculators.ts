import { CalculatorMeta } from '../types/calculator';

export const CALCULATORS: CalculatorMeta[] = [
  {
    id: 'tractor',
    name: 'Tractor Calculator',
    shortName: 'Tractor Cost',
    description:
      'Calculate tractor rental, diesel consumption, driver wages, and total operating expense.',
    category: 'machinery',
    categoryLabel: 'Machinery & Field',
    iconName: 'Tractor',
    keywords: ['tractor', 'diesel', 'rental', 'driver', 'ploughing', 'rotavator'],
    badge: 'Popular',
  },
  {
    id: 'land-measurement',
    name: 'Land Measurement',
    shortName: 'Land Units',
    description:
      'Convert Acre, Cent, Hectare, Sq.Ft, Tamil Nadu units (Kuzhi, Ground, Maa) & measure fields on Google Satellite Map.',
    category: 'land',
    categoryLabel: 'Land & Area',
    iconName: 'Ruler',
    keywords: [
      'land',
      'acre',
      'cent',
      'hectare',
      'sqft',
      'kuzhi',
      'ground',
      'maa',
      'tamil nadu',
      'google map',
      'satellite',
      'gps',
    ],
    badge: 'Satellite + TN',
  },
  {
    id: 'jcb',
    name: 'JCB Calculator',
    shortName: 'JCB Cost',
    description:
      'Calculate JCB hourly rental, earthwork hours, diesel expenses, and operator charges.',
    category: 'machinery',
    categoryLabel: 'Machinery & Field',
    iconName: 'HardHat',
    keywords: ['jcb', 'excavator', 'earthwork', 'hourly', 'operator', 'pond', 'bund'],
  },
  {
    id: 'tractor-area',
    name: 'Tractor Area Calculator',
    shortName: 'Tractor Area',
    description:
      'Measure field area, covered area, remaining area, and working time in Acres, Cents & Sq.Ft.',
    category: 'land',
    categoryLabel: 'Land & Area',
    iconName: 'Maximize2',
    keywords: ['area', 'coverage', 'rounds', 'speed', 'width', 'field', 'acre', 'cent'],
  },
  {
    id: 'general-expenses',
    name: 'General Expenses',
    shortName: 'Farm Expenses',
    description:
      'Track daily farm expenses across Labour, Transport, Electricity, Water & Maintenance with monthly totals.',
    category: 'crop',
    categoryLabel: 'Expenses & Crops',
    iconName: 'Wallet',
    keywords: ['expense', 'labour', 'electricity', 'water', 'transport', 'maintenance', 'ledger'],
  },
  {
    id: 'crop',
    name: 'Crop Calculator',
    shortName: 'Crop Income',
    description:
      'Estimate total crop harvest yield and expected gross selling income for Paddy, Sugarcane, Coconut & more.',
    category: 'crop',
    categoryLabel: 'Expenses & Crops',
    iconName: 'Sprout',
    keywords: ['crop', 'paddy', 'sugarcane', 'coconut', 'banana', 'maize', 'groundnut', 'cotton', 'yield'],
    badge: 'Popular',
  },
  {
    id: 'crop-expenses',
    name: 'Crop Expenses Calculator',
    shortName: 'Crop Profit',
    description:
      'Calculate seed-to-harvest cultivation costs per acre, compare expected income, and check profit or loss.',
    category: 'crop',
    categoryLabel: 'Expenses & Crops',
    iconName: 'ClipboardList',
    keywords: ['cultivation', 'fertilizer', 'pesticide', 'harvest', 'profit', 'loss', 'cost per acre'],
  },
  {
    id: 'interest',
    name: 'Interest Calculator',
    shortName: 'Interest',
    description:
      'Compute Simple Interest and Compound Interest for farm loans, hand loans, and savings.',
    category: 'finance',
    categoryLabel: 'Farm Finance',
    iconName: 'Percent',
    keywords: ['interest', 'simple', 'compound', 'loan', 'kcc', 'rate'],
  },
  {
    id: 'emi',
    name: 'EMI Calculator',
    shortName: 'Loan EMI',
    description:
      'Calculate monthly loan installments, total interest payable, and view repayment charts.',
    category: 'finance',
    categoryLabel: 'Farm Finance',
    iconName: 'Landmark',
    keywords: ['emi', 'tractor loan', 'kisan credit', 'bank', 'installment', 'repayment'],
  },
  {
    id: 'sip',
    name: 'SIP Calculator',
    shortName: 'SIP Growth',
    description:
      'Plan future savings through monthly investments with interactive wealth growth charts.',
    category: 'finance',
    categoryLabel: 'Farm Finance',
    iconName: 'TrendingUp',
    keywords: ['sip', 'investment', 'savings', 'mutual fund', 'future value', 'wealth'],
  },
];

export interface FarmingTip {
  id: string;
  title: string;
  tip: string;
  tag: string;
}

export const FARMING_TIPS: FarmingTip[] = [
  {
    id: 'tip-1',
    title: 'Save Diesel on Tractor Passes',
    tip: 'Keep tractor tyre pressure optimal and overlap passes by only 4–6 inches to reduce diesel use by up to 12%.',
    tag: 'Machinery',
  },
  {
    id: 'tip-2',
    title: 'Track Every Cost Per Acre',
    tip: 'Recording small expenses like irrigation power, weeding labour, and gunny bags helps you know your true crop profit before selling.',
    tag: 'Finance',
  },
  {
    id: 'tip-3',
    title: 'Tamil Nadu Land Quick Reference',
    tip: '1 Acre = 100 Cents = 43,560 Sq.Ft = 302.5 Kuzhi (at 144 Sq.Ft/Kuzhi). Always verify local patta/chitta unit conventions before transactions.',
    tag: 'Land Units',
  },
  {
    id: 'tip-4',
    title: 'Soil Moisture Before Tillage',
    tip: 'Ploughing when soil has light moisture (friable state) reduces implement load, saves JCB/tractor hours, and protects soil structure.',
    tag: 'Crop Care',
  },
];
