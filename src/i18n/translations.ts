import { CalculatorId, LanguageCode } from '../types/calculator';

export interface LanguageOption {
  code: LanguageCode;
  name: string;
  nativeName: string;
  region: string;
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'en', name: 'English', nativeName: 'English', region: 'All India' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', region: 'Tamil Nadu' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', region: 'North & Central India' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', region: 'Andhra & Telangana' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', region: 'Karnataka' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', region: 'Kerala' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', region: 'Maharashtra' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', region: 'Gujarat' },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', region: 'Punjab' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', region: 'West Bengal' },
];

export interface TranslationDict {
  appName: string;
  appTagline: string;
  offlineReady: string;
  offlineDesc: string;
  chooseLanguage: string;
  languageDesc: string;

  // Navigation
  navHome: string;
  navCalculators: string;
  navSaved: string;
  navExpenses: string;
  navSettings: string;
  navAbout: string;
  lightMode: string;
  darkMode: string;
  menu: string;

  // Dashboard
  heroBadge: string;
  goodMorning: string;
  goodAfternoon: string;
  goodEvening: string;
  welcomeTitle: string;
  welcomeSubtitle: string;
  savedRecordsLabel: string;
  farmExpensesLabel: string;
  searchPlaceholder: string;
  quickAccess: string;
  browseAll10: string;
  recentlyUsed: string;
  all10Calculators: string;
  savedCalculations: string;
  viewAll: string;
  noSavedYet: string;
  noSavedHint: string;
  smartFarmingTips: string;
  open: string;

  // Common actions
  sample: string;
  reset: string;
  favorite: string;
  favorited: string;
  saveResult: string;
  share: string;
  download: string;
  print: string;
  stepsTitle: string;
  saveModalTitle: string;
  cancel: string;
  saveNow: string;
  saveSharePrompt: string;

  // Pages
  allCalculatorsSubtitle: string;
  savedPageSubtitle: string;
  expensePageTitle: string;
  expensePageSubtitle: string;
  settingsSubtitle: string;
  aboutTitle: string;
  aboutSubtitle: string;

  // Calculator Names & Descriptions
  calcNames: Record<CalculatorId, string>;
  calcShortNames: Record<CalculatorId, string>;
  calcDescriptions: Record<CalculatorId, string>;
  categoryLabels: Record<'machinery' | 'land' | 'crop' | 'finance', string>;
}

const en: TranslationDict = {
  appName: 'Farmer Calculator',
  appTagline: 'Smart Indian Farm Toolkit',
  offlineReady: '100% Offline Ready Storage',
  offlineDesc: 'Your farm calculations & expenses stay saved on your device.',
  chooseLanguage: 'Choose Language',
  languageDesc: 'Select your preferred language (10 Indian & English languages supported).',

  navHome: 'Home',
  navCalculators: 'All Calculators',
  navSaved: 'Saved Calculations',
  navExpenses: 'Expense History',
  navSettings: 'Settings',
  navAbout: 'About App',
  lightMode: 'Light Mode',
  darkMode: 'Dark Mode',
  menu: 'Menu',

  heroBadge: 'All-in-One Indian Agriculture & Farm Finance Toolkit',
  goodMorning: 'Hi, Good Morning',
  goodAfternoon: 'Hi, Good Afternoon',
  goodEvening: 'Hi, Good Evening',
  welcomeTitle: 'Namaste{name}! Welcome to Farmer Calculator',
  welcomeSubtitle:
    'Calculate tractor & JCB costs, convert Acres/Cents/Kuzhi land units, track crop profits, and plan loans or savings — all in Indian Rupees (₹).',
  savedRecordsLabel: 'Saved Records',
  farmExpensesLabel: 'Farm Expenses',
  searchPlaceholder:
    'Search calculators (e.g., tractor, cent, kuzhi, paddy, EMI, diesel)...',
  quickAccess: 'Quick Access',
  browseAll10: 'Browse All 10 →',
  recentlyUsed: 'Recently Used',
  all10Calculators: 'All 10 Farm Calculators',
  savedCalculations: 'Saved Calculations',
  viewAll: 'View All',
  noSavedYet: 'No saved calculations yet',
  noSavedHint: 'Open any calculator and tap "Save Result" to keep a record here.',
  smartFarmingTips: 'Smart Farming Tips',
  open: 'Open',

  sample: 'Sample',
  reset: 'Reset',
  favorite: 'Favorite',
  favorited: 'Favorited',
  saveResult: 'Save Result',
  share: 'Share',
  download: 'Download',
  print: 'Print',
  stepsTitle: 'Step-by-Step Calculation Breakdown',
  saveModalTitle: 'Save Calculation',
  cancel: 'Cancel',
  saveNow: 'Save Now',
  saveSharePrompt: 'Save, share, or download a report for this calculation.',

  allCalculatorsSubtitle:
    'Choose a calculator below for your machinery, land, crop, or farm finance needs.',
  savedPageSubtitle:
    'View, re-open, edit, share, or download your saved farm calculations.',
  expensePageTitle: 'Expense History',
  expensePageSubtitle:
    'Review monthly farm spending and saved crop-wise cultivation records.',
  settingsSubtitle:
    'Personalize your language, theme, default farming rates, and local storage.',
  aboutTitle: 'About Farmer Calculator',
  aboutSubtitle: 'Built for Indian Farmers • Simple, Accurate & Offline-Ready',

  calcNames: {
    tractor: 'Tractor Calculator',
    'land-measurement': 'Land Measurement',
    jcb: 'JCB Calculator',
    'tractor-area': 'Tractor Area Calculator',
    'general-expenses': 'General Expenses',
    crop: 'Crop Calculator',
    'crop-expenses': 'Crop Expenses Calculator',
    interest: 'Interest Calculator',
    emi: 'EMI Calculator',
    sip: 'SIP Calculator',
  },
  calcShortNames: {
    tractor: 'Tractor Cost',
    'land-measurement': 'Land Units',
    jcb: 'JCB Cost',
    'tractor-area': 'Tractor Area',
    'general-expenses': 'Farm Expenses',
    crop: 'Crop Income',
    'crop-expenses': 'Crop Profit',
    interest: 'Interest',
    emi: 'Loan EMI',
    sip: 'SIP Growth',
  },
  calcDescriptions: {
    tractor:
      'Calculate tractor rental, diesel consumption, driver wages, and total operating expense.',
    'land-measurement':
      'Convert Acre, Cent, Hectare, Sq.Ft, Sq.m, Sq.Yd and Tamil Nadu units (Kuzhi, Ground, Maa) & sum plots.',
    jcb: 'Calculate JCB hourly rental, earthwork hours, diesel expenses, and operator charges.',
    'tractor-area':
      'Measure field area, covered area, remaining area, and working time in Acres, Cents & Sq.Ft.',
    'general-expenses':
      'Track daily farm expenses across Labour, Transport, Electricity, Water & Maintenance with monthly totals.',
    crop: 'Estimate total crop harvest yield and expected gross selling income for Paddy, Sugarcane, Coconut & more.',
    'crop-expenses':
      'Calculate seed-to-harvest cultivation costs per acre, compare expected income, and check profit or loss.',
    interest:
      'Compute Simple Interest and Compound Interest for farm loans, hand loans, and savings.',
    emi: 'Calculate monthly loan installments, total interest payable, and view repayment charts.',
    sip: 'Plan future savings through monthly investments with interactive wealth growth charts.',
  },
  categoryLabels: {
    machinery: 'Machinery & Field',
    land: 'Land & Area',
    crop: 'Expenses & Crops',
    finance: 'Farm Finance',
  },
};

const ta: TranslationDict = {
  ...en,
  appName: 'விவசாயி கால்குலேட்டர்',
  appTagline: 'ஸ்மார்ட் இந்திய விவசாய கருவி',
  offlineReady: '100% ஆஃப்லைன் சேமிப்பு',
  offlineDesc: 'உங்கள் கணக்குகள் மற்றும் செலவுகள் உங்கள் சாதனத்தில் பாதுகாப்பாக இருக்கும்.',
  chooseLanguage: 'மொழியைத் தேர்ந்தெடுக்கவும்',
  languageDesc: 'உங்கள் விருப்பமான மொழியைத் தேர்ந்தெடுக்கவும் (10 மொழிகள்).',

  navHome: 'முகப்பு',
  navCalculators: 'அனைத்து கால்குலேட்டர்கள்',
  navSaved: 'சேமித்த கணக்குகள்',
  navExpenses: 'செலவு வரலாறு',
  navSettings: 'அமைப்புகள்',
  navAbout: 'செயலி பற்றி',
  lightMode: 'பகல் திரை',
  darkMode: 'இரவு திரை',
  menu: 'பட்டியல்',

  heroBadge: 'இந்திய விவசாயம் & பண்ணை நிதி முழுத் தொகுப்பு',
  goodMorning: 'வணக்கம், காலை வணக்கம்',
  goodAfternoon: 'வணக்கம், மதிய வணக்கம்',
  goodEvening: 'வணக்கம், மாலை வணக்கம்',
  welcomeTitle: 'வணக்கம்{name}! விவசாயி கால்குலேட்டருக்கு வரவேற்கிறோம்',
  welcomeSubtitle:
    'டிராக்டர் & JCB செலவு, ஏக்கர்/சென்ட்/குழி நில அளவு, பயிர் வருமானம் மற்றும் கடன் EMI ஆகியவற்றை எளிதாகக் கணக்கிடுங்கள் (₹).',
  savedRecordsLabel: 'சேமித்தவை',
  farmExpensesLabel: 'பண்ணை செலவு',
  searchPlaceholder: 'தேடுக (டிராக்டர், சென்ட், குழி, நெல், EMI, டீசல்)...',
  quickAccess: 'விரைவு அணுகல்',
  browseAll10: 'அனைத்தையும் காண்க →',
  recentlyUsed: 'சமீபத்தில் பயன்படுத்தியவை',
  all10Calculators: '10 விவசாய கால்குலேட்டர்கள்',
  savedCalculations: 'சேமித்த கணக்குகள்',
  viewAll: 'அனைத்தும்',
  noSavedYet: 'சேமித்த கணக்குகள் இல்லை',
  noSavedHint: 'எந்தவொரு கால்குலேட்டரிலும் "சேமிக்கவும்" என்பதை அழுத்தவும்.',
  smartFarmingTips: 'விவசாய குறிப்புகள்',
  open: 'திறக்க',

  sample: 'மாதிரி',
  reset: 'மீட்டமை',
  favorite: 'விருப்பம்',
  favorited: 'விருப்பமானது',
  saveResult: 'முடிவை சேமி',
  share: 'பகிர்',
  download: 'பதிவிறக்கு',
  print: 'அச்சிடு',
  stepsTitle: 'படிப்படியான கணக்கீடு',
  saveModalTitle: 'கணக்கீட்டை சேமி',
  cancel: 'ரத்து',
  saveNow: 'சேமிக்கவும்',
  saveSharePrompt: 'இந்த கணக்கீட்டை சேமிக்க, பகிர அல்லது பதிவிறக்கலாம்.',

  allCalculatorsSubtitle: 'இயந்திரம், நிலம், பயிர் அல்லது நிதி கால்குலேட்டரைத் தேர்ந்தெடுக்கவும்.',
  savedPageSubtitle: 'சேமித்த கணக்குகளைப் பார்க்க, திருத்த மற்றும் பகிரலாம்.',
  expensePageTitle: 'செலவு வரலாறு',
  expensePageSubtitle: 'மாதாந்திர பண்ணை செலவு மற்றும் பயிர் சாகுபடி செலவுகளைப் பார்க்கவும்.',
  settingsSubtitle: 'மொழி, திரை வண்ணம், டீசல் விலை மற்றும் இயல்புநிலைகளை மாற்றவும்.',
  aboutTitle: 'விவசாயி கால்குலேட்டர் பற்றி',
  aboutSubtitle: 'இந்திய விவசாயிகளுக்காக உருவாக்கப்பட்டது',

  calcNames: {
    tractor: 'டிராக்டர் கால்குலேட்டர்',
    'land-measurement': 'நில அளவு மாற்றி',
    jcb: 'JCB கால்குலேட்டர்',
    'tractor-area': 'டிராக்டர் பரப்பளவு',
    'general-expenses': 'பொது செலவுகள்',
    crop: 'பயிர் மகசூல் & வருமானம்',
    'crop-expenses': 'பயிர் சாகுபடி செலவு',
    interest: 'வட்டி கால்குலேட்டர்',
    emi: 'கடன் EMI கால்குலேட்டர்',
    sip: 'SIP சேமிப்பு கால்குலேட்டர்',
  },
  calcShortNames: {
    tractor: 'டிராக்டர் செலவு',
    'land-measurement': 'நில அளவு',
    jcb: 'JCB செலவு',
    'tractor-area': 'உழுத பரப்பு',
    'general-expenses': 'பண்ணை செலவு',
    crop: 'பயிர் வருமானம்',
    'crop-expenses': 'பயிர் லாபம்',
    interest: 'வட்டி',
    emi: 'கடன் EMI',
    sip: 'SIP முதலீடு',
  },
  categoryLabels: {
    machinery: 'இயந்திரம் & வயல்',
    land: 'நிலம் & பரப்பளவு',
    crop: 'பயிர் & செலவுகள்',
    finance: 'பண்ணை நிதி',
  },
};

const hi: TranslationDict = {
  ...en,
  appName: 'किसान कैलकुलेटर',
  appTagline: 'स्मार्ट भारतीय कृषि टूलकिट',
  offlineReady: '100% ऑफलाइन स्टोरेज',
  offlineDesc: 'आपकी सभी गणनाएँ और खर्च आपके डिवाइस में सुरक्षित रहते हैं।',
  chooseLanguage: 'भाषा चुनें',
  languageDesc: 'अपनी पसंदीदा भाषा चुनें (10 भाषाएँ उपलब्ध)।',

  navHome: 'होम',
  navCalculators: 'सभी कैलकुलेटर',
  navSaved: 'सहेजे गए हिसाब',
  navExpenses: 'खर्च इतिहास',
  navSettings: 'सेटिंग्स',
  navAbout: 'ऐप के बारे में',
  lightMode: 'लाइट मोड',
  darkMode: 'डार्क मोड',
  menu: 'मेनू',

  heroBadge: 'संपूर्ण भारतीय कृषि और खेती वित्त टूलकिट',
  goodMorning: 'नमस्ते, सुप्रभात',
  goodAfternoon: 'नमस्ते, शुभ दोपहर',
  goodEvening: 'नमस्ते, शुभ संध्या',
  welcomeTitle: 'नमस्ते{name}! किसान कैलकुलेटर में आपका स्वागत है',
  welcomeSubtitle:
    'ट्रैक्टर और JCB खर्च, एकड़/सेंट/हेक्टेयर भूमि माप, फसल मुनाफा और लोन EMI की गणना आसानी से करें (₹)।',
  savedRecordsLabel: 'सहेजे गए रिकॉर्ड',
  farmExpensesLabel: 'खेती खर्च',
  searchPlaceholder: 'कैलकुलेटर खोजें (ट्रैक्टर, जमीन, धान, EMI, डीजल)...',
  quickAccess: 'त्वरित उपयोग',
  browseAll10: 'सभी 10 देखें →',
  recentlyUsed: 'हाल ही में उपयोग किए गए',
  all10Calculators: 'सभी 10 कृषि कैलकुलेटर',
  savedCalculations: 'सहेजे गए हिसाब',
  viewAll: 'सभी देखें',
  noSavedYet: 'अभी कोई सहेजा गया हिसाब नहीं है',
  noSavedHint: 'किसी भी कैलकुलेटर में "Save Result" दबाकर रिकॉर्ड सहेजें।',
  smartFarmingTips: 'स्मार्ट खेती सुझाव',
  open: 'खोलें',

  sample: 'उदाहरण',
  reset: 'रीसेट',
  favorite: 'पसंदीदा',
  favorited: 'पसंदीदा में',
  saveResult: 'परिणाम सहेजें',
  share: 'शेयर करें',
  download: 'डाउनलोड',
  print: 'प्रिंट',
  stepsTitle: 'चरण-दर-चरण गणना',
  saveModalTitle: 'गणना सहेजें',
  cancel: 'रद्द करें',
  saveNow: 'अभी सहेजें',
  saveSharePrompt: 'इस गणना को सहेजें, शेयर करें या रिपोर्ट डाउनलोड करें।',

  allCalculatorsSubtitle: 'मशीनरी, जमीन, फसल या वित्त के लिए कैलकुलेटर चुनें।',
  savedPageSubtitle: 'अपने सहेजे गए कृषि हिसाब देखें, संपादित करें या डाउनलोड करें।',
  expensePageTitle: 'खर्च इतिहास',
  expensePageSubtitle: 'मासिक खेती खर्च और फसल-वार लागत रिकॉर्ड देखें।',
  settingsSubtitle: 'भाषा, थीम, डीजल की डिफ़ॉल्ट कीमत और डेटा बैकअप प्रबंधित करें।',
  aboutTitle: 'किसान कैलकुलेटर के बारे में',
  aboutSubtitle: 'भारतीय किसानों के लिए सरल और सटीक ऐप',

  calcNames: {
    tractor: 'ट्रैक्टर कैलकुलेटर',
    'land-measurement': 'भूमि माप कैलकुलेटर',
    jcb: 'JCB कैलकुलेटर',
    'tractor-area': 'ट्रैक्टर क्षेत्रफल कैलकुलेटर',
    'general-expenses': 'सामान्य खेती खर्च',
    crop: 'फसल उत्पादन व आय',
    'crop-expenses': 'फसल लागत और मुनाफा',
    interest: 'ब्याज कैलकुलेटर',
    emi: 'लोन EMI कैलकुलेटर',
    sip: 'SIP निवेश कैलकुलेटर',
  },
  calcShortNames: {
    tractor: 'ट्रैक्टर खर्च',
    'land-measurement': 'जमीन माप',
    jcb: 'JCB खर्च',
    'tractor-area': 'जुताई क्षेत्र',
    'general-expenses': 'खेती खर्च',
    crop: 'फसल आय',
    'crop-expenses': 'फसल मुनाफा',
    interest: 'ब्याज',
    emi: 'लोन EMI',
    sip: 'SIP बचत',
  },
  categoryLabels: {
    machinery: 'मशीनरी व खेत',
    land: 'भूमि व क्षेत्रफल',
    crop: 'फसल व खर्च',
    finance: 'कृषि वित्त',
  },
};

const te: TranslationDict = {
  ...en,
  appName: 'రైతు కాలిక్యులేటర్',
  appTagline: 'స్మార్ట్ భారతీయ వ్యవసాయ టూల్‌కిట్',
  offlineReady: '100% ఆఫ్‌లైన్ నిల్వ',
  offlineDesc: 'మీ లెక్కలు మరియు ఖర్చులు మీ ఫోన్‌లో సురక్షితంగా ఉంటాయి.',
  chooseLanguage: 'భాషను ఎంచుకోండి',
  languageDesc: 'మీకు కావలసిన భాషను ఎంచుకోండి (10 భాషలు).',

  navHome: 'హోమ్',
  navCalculators: 'అన్ని కాలిక్యులేటర్లు',
  navSaved: 'సేవ్ చేసిన లెక్కలు',
  navExpenses: 'ఖర్చుల చరిత్ర',
  navSettings: 'సెట్టింగ్స్',
  navAbout: 'యాప్ గురించి',
  lightMode: 'లైట్ మోడ్',
  darkMode: 'డార్క్ మోడ్',
  menu: 'మెనూ',

  heroBadge: 'సమగ్ర భారతీయ వ్యవసాయ & ఆర్థిక టూల్‌కిట్',
  goodMorning: 'నమస్తే, శుభోదయం',
  goodAfternoon: 'నమస్తే, శుభ మధ్యాహ్నం',
  goodEvening: 'నమస్తే, శుభ సాయంత్రం',
  welcomeTitle: 'నమస్తే{name}! రైతు కాలిక్యులేటర్‌కు స్వాగతం',
  welcomeSubtitle:
    'ట్రాక్టర్ & JCB ఖర్చులు, ఎకరం/సెంట్ భూమి కొలతలు, పంట ఆదాయం మరియు లోన్ EMI లను సులభంగా లెక్కించండి (₹).',
  savedRecordsLabel: 'సేవ్ చేసినవి',
  farmExpensesLabel: 'వ్యవసాయ ఖర్చు',
  searchPlaceholder: 'కాలిక్యులేటర్ వెతకండి (ట్రాక్టర్, ఎకరం, వరి, EMI)...',
  quickAccess: 'త్వరిత యాక్సెస్',
  browseAll10: 'అన్నీ చూడండి →',
  recentlyUsed: 'ఇటీవల వాడినవి',
  all10Calculators: '10 వ్యవసాయ కాలిక్యులేటర్లు',
  savedCalculations: 'సేవ్ చేసిన లెక్కలు',
  viewAll: 'అన్నీ చూడండి',
  noSavedYet: 'ఇంకా సేవ్ చేసిన లెక్కలు లేవు',
  noSavedHint: 'ఏదైనా కాలిక్యులేటర్‌లో "Save Result" నొక్కి సేవ్ చేయండి.',
  smartFarmingTips: 'వ్యవసాయ చిట్కాలు',
  open: 'తెరవండి',

  sample: 'నమూనా',
  reset: 'రీసెట్',
  favorite: 'ఇష్టమైనది',
  favorited: 'ఇష్టాలలో ఉంది',
  saveResult: 'ఫలితం సేవ్ చేయి',
  share: 'షేర్',
  download: 'డౌన్‌లోడ్',
  print: 'ప్రింట్',
  stepsTitle: 'దశలవారీ లెక్కింపు',
  saveModalTitle: 'లెక్కను సేవ్ చేయండి',
  cancel: 'రద్దు',
  saveNow: 'సేవ్ చేయండి',

  calcNames: {
    tractor: 'ట్రాక్టర్ కాలిక్యులేటర్',
    'land-measurement': 'భూమి కొలత మార్పిడి',
    jcb: 'JCB కాలిక్యులేటర్',
    'tractor-area': 'ట్రాక్టర్ విస్తీర్ణం',
    'general-expenses': 'సాధారణ వ్యవసాయ ఖర్చులు',
    crop: 'పంట దిగుబడి & ఆదాయం',
    'crop-expenses': 'పంట ఖర్చు & లాభం',
    interest: 'వడ్డీ కాలిక్యులేటర్',
    emi: 'లోన్ EMI కాలిక్యులేటర్',
    sip: 'SIP పొదుపు కాలిక్యులేటర్',
  },
  categoryLabels: {
    machinery: 'యంత్రాలు & పొలం',
    land: 'భూమి & విస్తీర్ణం',
    crop: 'పంటలు & ఖర్చులు',
    finance: 'వ్యవసాయ ఆర్థికం',
  },
};

const kn: TranslationDict = {
  ...en,
  appName: 'ರೈತ ಕ್ಯಾಲ್ಕುಲೇಟರ್',
  appTagline: 'ಸ್ಮಾರ್ಟ್ ಭಾರತೀಯ ಕೃಷಿ ಟೂಲ್‌ಕಿಟ್',
  offlineReady: '100% ಆಫ್‌ಲೈನ್ ಸಂಗ್ರಹಣೆ',
  chooseLanguage: 'ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ',
  languageDesc: 'ನಿಮ್ಮ ಆದ್ಯತೆಯ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ (10 ಭಾಷೆಗಳು).',

  navHome: 'ಮುಖಪುಟ',
  navCalculators: 'ಎಲ್ಲಾ ಕ್ಯಾಲ್ಕುಲೇಟರ್‌ಗಳು',
  navSaved: 'ಉಳಿಸಿದ ಲೆಕ್ಕಗಳು',
  navExpenses: 'ಖರ್ಚು ಇತಿಹಾಸ',
  navSettings: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
  navAbout: 'ಆ್ಯಪ್ ಬಗ್ಗೆ',
  lightMode: 'ಲೈಟ್ ಮೋಡ್',
  darkMode: 'ಡಾರ್ಕ್ ಮೋಡ್',
  menu: 'ಮೆನು',

  welcomeTitle: 'ನಮಸ್ಕಾರ{name}! ರೈತ ಕ್ಯಾಲ್ಕುಲೇಟರ್‌ಗೆ ಸ್ವಾಗತ',
  goodMorning: 'ನಮಸ್ಕಾರ, ಶುಭೋದಯ',
  goodAfternoon: 'ನಮಸ್ಕಾರ, ಶುಭ ಮಧ್ಯಾಹ್ನ',
  goodEvening: 'ನಮಸ್ಕಾರ, ಶುಭ ಸಂಜೆ',
  welcomeSubtitle:
    'ಟ್ರ್ಯಾಕ್ಟರ್ ಮತ್ತು JCB ವೆಚ್ಚ, ಎಕರೆ/ಸೆಂಟ್ ಭೂಮಿ ಅಳತೆ, ಬೆಳೆ ಲಾಭ ಮತ್ತು ಸಾಲದ EMI ಅನ್ನು ಸುಲಭವಾಗಿ ಲೆಕ್ಕಹಾಕಿ (₹).',
  savedRecordsLabel: 'ಉಳಿಸಿದ ದಾಖಲೆಗಳು',
  farmExpensesLabel: 'ಕೃಷಿ ಖರ್ಚು',
  searchPlaceholder: 'ಕ್ಯಾಲ್ಕುಲೇಟರ್ ಹುಡುಕಿ (ಟ್ರ್ಯಾಕ್ಟರ್, ಎಕರೆ, ಭತ್ತ, EMI)...',
  quickAccess: 'ತ್ವರಿತ ಪ್ರವೇಶ',
  browseAll10: 'ಎಲ್ಲಾ 10 ನೋಡಿ →',
  recentlyUsed: 'ಇತ್ತೀಚೆಗೆ ಬಳಸಿದ್ದು',
  all10Calculators: 'ಎಲ್ಲಾ 10 ಕೃಷಿ ಕ್ಯಾಲ್ಕುಲೇಟರ್‌ಗಳು',
  savedCalculations: 'ಉಳಿಸಿದ ಲೆಕ್ಕಗಳು',
  viewAll: 'ಎಲ್ಲಾ ನೋಡಿ',
  smartFarmingTips: 'ಕೃಷಿ ಸಲಹೆಗಳು',
  open: 'ತೆರೆಯಿರಿ',

  sample: 'ಮಾದರಿ',
  reset: 'ರೀಸೆಟ್',
  favorite: 'ಮೆಚ್ಚಿನ',
  favorited: 'ಮೆಚ್ಚಿನದು',
  saveResult: 'ಫಲಿತಾಂಶ ಉಳಿಸಿ',
  share: 'ಹಂಚಿರಿ',
  download: 'ಡೌನ್‌ಲೋಡ್',
  print: 'ಪ್ರಿಂಟ್',
  stepsTitle: 'ಹಂತ-ಹಂತದ ಲೆಕ್ಕಾಚಾರ',
  saveModalTitle: 'ಲೆಕ್ಕವನ್ನು ಉಳಿಸಿ',
  cancel: 'ರದ್ದು',
  saveNow: 'ಈಗ ಉಳಿಸಿ',

  calcNames: {
    tractor: 'ಟ್ರ್ಯಾಕ್ಟರ್ ಕ್ಯಾಲ್ಕುಲೇಟರ್',
    'land-measurement': 'ಭೂಮಿ ಅಳತೆ',
    jcb: 'JCB ಕ್ಯಾಲ್ಕುಲೇಟರ್',
    'tractor-area': 'ಟ್ರ್ಯಾಕ್ಟರ್ ಪ್ರದೇಶ',
    'general-expenses': 'ಸಾಮಾನ್ಯ ಖರ್ಚುಗಳು',
    crop: 'ಬೆಳೆ ಆದಾಯ',
    'crop-expenses': 'ಬೆಳೆ ಖರ್ಚು ಮತ್ತು ಲಾಭ',
    interest: 'ಬಡ್ಡಿ ಕ್ಯಾಲ್ಕುಲೇಟರ್',
    emi: 'ಸಾಲದ EMI ಕ್ಯಾಲ್ಕುಲೇಟರ್',
    sip: 'SIP ಹೂಡಿಕೆ ಕ್ಯಾಲ್ಕುಲೇಟರ್',
  },
};

const ml: TranslationDict = {
  ...en,
  appName: 'കർഷക കാൽക്കുലേറ്റർ',
  appTagline: 'സ്മാർട്ട് ഇന്ത്യൻ കാർഷിക ടൂൾകിറ്റ്',
  offlineReady: '100% ഓഫ്‌ലൈൻ സ്റ്റോറേജ്',
  chooseLanguage: 'ഭാഷ തിരഞ്ഞെടുക്കുക',
  languageDesc: 'നിങ്ങളുടെ ഇഷ്ടഭാഷ തിരഞ്ഞെടുക്കുക (10 ഭാഷകൾ).',

  navHome: 'ഹോം',
  navCalculators: 'എല്ലാ കാൽക്കുലേറ്ററുകളും',
  navSaved: 'സേവ് ചെയ്തവ',
  navExpenses: 'ചെലവ് ചരിത്രം',
  navSettings: 'സെറ്റിംഗ്സ്',
  navAbout: 'ആപ്പിനെക്കുറിച്ച്',
  lightMode: 'ലൈറ്റ് മോഡ്',
  darkMode: 'ഡാർക്ക് മോഡ്',
  menu: 'മെനു',

  welcomeTitle: 'നമസ്കാരം{name}! കർഷക കാൽക്കുലേറ്ററിലേക്ക് സ്വാഗതം',
  goodMorning: 'നമസ്കാരം, സുപ്രഭാതം',
  goodAfternoon: 'നമസ്കാരം, ശുഭ ഉച്ചയ്ക്ക്',
  goodEvening: 'നമസ്കാരം, ശുഭ സന്ധ്യ',
  welcomeSubtitle:
    'ട്രാക്ടർ & JCB ചെലവുകൾ, ഏക്കർ/സെന്റ് ഭൂമി അളവുകൾ, വിള ലാഭം, വായ്പാ EMI എന്നിവ എളുപ്പത്തിൽ കണക്കാക്കുക (₹).',
  savedRecordsLabel: 'സേവ് ചെയ്തവ',
  farmExpensesLabel: 'കൃഷി ചെലവ്',
  searchPlaceholder: 'കാൽക്കുലേറ്റർ തിരയുക (ട്രാക്ടർ, സെന്റ്, നെല്ല്, EMI)...',
  quickAccess: 'വേഗത്തിലുള്ള പ്രവേശനം',
  browseAll10: 'എല്ലാം കാണുക →',
  recentlyUsed: 'അടുത്തിടെ ഉപയോഗിച്ചവ',
  all10Calculators: '10 കാർഷിക കാൽക്കുലേറ്ററുകൾ',
  savedCalculations: 'സേവ് ചെയ്ത കണക്കുകൾ',
  viewAll: 'എല്ലാം കാണുക',
  smartFarmingTips: 'കാർഷിക നുറുങ്ങുകൾ',
  open: 'തുറക്കുക',

  sample: 'മാതൃക',
  reset: 'റീസെറ്റ്',
  favorite: 'പ്രിയപ്പെട്ടത്',
  favorited: 'പ്രിയപ്പെട്ടവയിൽ',
  saveResult: 'ഫലം സേവ് ചെയ്യുക',
  share: 'പങ്കിടുക',
  download: 'ഡൗൺലോഡ്',
  print: 'പ്രിന്റ്',
  stepsTitle: 'ഘട്ടം ഘട്ടമായുള്ള കണക്കുകൂട്ടൽ',
  saveModalTitle: 'കണക്ക് സേവ് ചെയ്യുക',
  cancel: 'റദ്ദാക്കുക',
  saveNow: 'സേവ് ചെയ്യുക',

  calcNames: {
    tractor: 'ട്രാക്ടർ കാൽക്കുലേറ്റർ',
    'land-measurement': 'ഭൂമി അളവ്',
    jcb: 'JCB കാൽക്കുലേറ്റർ',
    'tractor-area': 'ട്രാക്ടർ വിസ്തീർണ്ണം',
    'general-expenses': 'പൊതു ചെലവുകൾ',
    crop: 'വിള വരുമാനം',
    'crop-expenses': 'വിള ചെലവും ലാഭവും',
    interest: 'പലിശ കാൽക്കുലേറ്റർ',
    emi: 'വായ്പാ EMI കാൽക്കുലേറ്റർ',
    sip: 'SIP നിക്ഷേപ കാൽക്കുലേറ്റർ',
  },
};

const mr: TranslationDict = {
  ...en,
  appName: 'शेतकरी कॅल्क्युलेटर',
  appTagline: 'स्मार्ट भारतीय शेती टूलकिट',
  offlineReady: '100% ऑफलाइन स्टोरेज',
  chooseLanguage: 'भाषा निवडा',
  languageDesc: 'तुमची पसंतीची भाषा निवडा (10 भाषा उपलब्ध).',

  navHome: 'होम',
  navCalculators: 'सर्व कॅल्क्युलेटर',
  navSaved: 'जतन केलेले हिशोब',
  navExpenses: 'खर्च इतिहास',
  navSettings: 'सेटिंग्ज',
  navAbout: 'ॲपबद्दल',
  lightMode: 'लाईट मोड',
  darkMode: 'डार्क मोड',
  menu: 'मेनू',

  welcomeTitle: 'नमस्कार{name}! शेतकरी कॅल्क्युलेटरमध्ये आपले स्वागत आहे',
  goodMorning: 'नमस्कार, शुभ प्रभात',
  goodAfternoon: 'नमस्कार, शुभ दुपार',
  goodEvening: 'नमस्कार, शुभ संध्याकाळ',
  welcomeSubtitle:
    'ट्रॅक्टर व JCB खर्च, एकर/सेंट जमीन मोजणी, पीक नफा आणि कर्ज EMI सहज मोजा (₹).',
  savedRecordsLabel: 'जतन नोंदी',
  farmExpensesLabel: 'शेती खर्च',
  searchPlaceholder: 'कॅल्क्युलेटर शोधा (ट्रॅक्टर, जमीन, ऊस, EMI)...',
  quickAccess: 'जलद वापर',
  browseAll10: 'सर्व 10 पहा →',
  recentlyUsed: 'अलीकडे वापरलेले',
  all10Calculators: 'सर्व 10 शेती कॅल्क्युलेटर',
  savedCalculations: 'जतन केलेले हिशोब',
  viewAll: 'सर्व पहा',
  smartFarmingTips: 'शेती टिप्स',
  open: 'उघडा',

  sample: 'नमुना',
  reset: 'रीसेट',
  favorite: 'आवडते',
  favorited: 'आवडत्यांमध्ये',
  saveResult: 'निकाल जतन करा',
  share: 'शेअर करा',
  download: 'डाउनलोड',
  print: 'प्रिंट',
  stepsTitle: 'टप्प्याटप्प्याने हिशोब',
  saveModalTitle: 'हिशोब जतन करा',
  cancel: 'रद्द करा',
  saveNow: 'जतन करा',

  calcNames: {
    tractor: 'ट्रॅक्टर कॅल्क्युलेटर',
    'land-measurement': 'जमीन मोजमाप',
    jcb: 'JCB कॅल्क्युलेटर',
    'tractor-area': 'ट्रॅक्टर क्षेत्रफळ',
    'general-expenses': 'सामान्य शेती खर्च',
    crop: 'पीक उत्पादन व उत्पन्न',
    'crop-expenses': 'पीक खर्च व नफा',
    interest: 'व्याज कॅल्क्युलेटर',
    emi: 'कर्ज EMI कॅल्क्युलेटर',
    sip: 'SIP गुंतवणूक कॅल्क्युलेटर',
  },
};

const gu: TranslationDict = {
  ...en,
  appName: 'ખેડૂત કેલ્ક્યુલેટર',
  appTagline: 'સ્માર્ટ ભારતીય કૃષિ ટૂલકિટ',
  offlineReady: '100% ઓફલાઇન સ્ટોરેજ',
  chooseLanguage: 'ભાષા પસંદ કરો',
  languageDesc: 'તમારી પસંદગીની ભાષા પસંદ કરો (10 ભાષાઓ).',

  navHome: 'હોમ',
  navCalculators: 'બધા કેલ્ક્યુલેટર',
  navSaved: 'સાચવેલ હિસાબ',
  navExpenses: 'ખર્ચ ઇતિહાસ',
  navSettings: 'સેટિંગ્સ',
  navAbout: 'એપ વિશે',
  lightMode: 'લાઇટ મોડ',
  darkMode: 'ડાર્ક મોડ',
  menu: 'મેનુ',

  welcomeTitle: 'નમસ્તે{name}! ખેડૂત કેલ્ક્યુલેટરમાં આપનું સ્વાગત છે',
  goodMorning: 'નમસ્તે, શુભ સવાર',
  goodAfternoon: 'નમસ્તે, શુભ બપોર',
  goodEvening: 'નમસ્તે, શુભ સાંજ',
  welcomeSubtitle:
    'ટ્રેક્ટર અને JCB ખર્ચ, એકર/સેન્ટ જમીન માપ, પાક નફો અને લોન EMI સરળતાથી ગણો (₹).',
  savedRecordsLabel: 'સાચવેલ રેકોર્ડ',
  farmExpensesLabel: 'ખેતી ખર્ચ',
  searchPlaceholder: 'કેલ્ક્યુલેટર શોધો (ટ્રેક્ટર, જમીન, કપાસ, EMI)...',
  quickAccess: 'ઝડપી ઍક્સેસ',
  browseAll10: 'બધા 10 જુઓ →',
  recentlyUsed: 'તાજેતરમાં વપરાયેલ',
  all10Calculators: 'બધા 10 ખેતી કેલ્ક્યુલેટર',
  savedCalculations: 'સાચવેલ હિસાબ',
  viewAll: 'બધું જુઓ',
  smartFarmingTips: 'ખેતી ટિપ્સ',
  open: 'ખોલો',

  sample: 'નમૂનો',
  reset: 'રીસેટ',
  favorite: 'મનપસંદ',
  favorited: 'મનપસંદમાં',
  saveResult: 'પરિણામ સાચવો',
  share: 'શેર કરો',
  download: 'ડાઉનલોડ',
  print: 'પ્રિન્ટ',
  stepsTitle: 'પગલાંવાર ગણતરી',
  saveModalTitle: 'હિસાબ સાચવો',
  cancel: 'રદ કરો',
  saveNow: 'સાચવો',

  calcNames: {
    tractor: 'ટ્રેક્ટર કેલ્ક્યુલેટર',
    'land-measurement': 'જમીન માપણી',
    jcb: 'JCB કેલ્ક્યુલેટર',
    'tractor-area': 'ટ્રેક્ટર વિસ્તાર',
    'general-expenses': 'સામાન્ય ખેતી ખર્ચ',
    crop: 'પાક ઉત્પાદન અને આવક',
    'crop-expenses': 'પાક ખર્ચ અને નફો',
    interest: 'વ્યાજ કેલ્ક્યુલેટર',
    emi: 'લોન EMI કેલ્ક્યુલેટર',
    sip: 'SIP બચત કેલ્ક્યુલેટર',
  },
};

const pa: TranslationDict = {
  ...en,
  appName: 'ਕਿਸਾਨ ਕੈਲਕੁਲੇਟਰ',
  appTagline: 'ਸਮਾਰਟ ਭਾਰਤੀ ਖੇਤੀਬਾੜੀ ਟੂਲਕਿੱਟ',
  offlineReady: '100% ਆਫਲਾਈਨ ਸਟੋਰੇਜ',
  chooseLanguage: 'ਭਾਸ਼ਾ ਚੁਣੋ',
  languageDesc: 'ਆਪਣੀ ਪਸੰਦੀਦਾ ਭਾਸ਼ਾ ਚੁਣੋ (10 ਭਾਸ਼ਾਵਾਂ ਉਪਲਬਧ)।',

  navHome: 'ਹੋਮ',
  navCalculators: 'ਸਾਰੇ ਕੈਲਕੁਲੇਟਰ',
  navSaved: 'ਸੰਭਾਲੇ ਹਿਸਾਬ',
  navExpenses: 'ਖਰਚ ਇਤਿਹਾਸ',
  navSettings: 'ਸੈਟਿੰਗਾਂ',
  navAbout: 'ਐਪ ਬਾਰੇ',
  lightMode: 'ਲਾਈਟ ਮੋਡ',
  darkMode: 'ਡਾਰਕ ਮੋਡ',
  menu: 'ਮੇਨੂ',

  welcomeTitle: 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ{name}! ਕਿਸਾਨ ਕੈਲਕੁਲੇਟਰ ਵਿੱਚ ਜੀ ਆਇਆਂ ਨੂੰ',
  goodMorning: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ, ਸ਼ੁਭ ਸਵੇਰ',
  goodAfternoon: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ, ਸ਼ੁਭ ਦੁਪਹਿਰ',
  goodEvening: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ, ਸ਼ੁਭ ਸ਼ਾਮ',
  welcomeSubtitle:
    'ਟਰੈਕਟਰ ਅਤੇ JCB ਖਰਚ, ਏਕੜ/ਸੈਂਟ ਜ਼ਮੀਨ ਮਾਪ, ਫਸਲ ਮੁਨਾਫਾ ਅਤੇ ਕਰਜ਼ EMI ਆਸਾਨੀ ਨਾਲ ਗਿਣੋ (₹)।',
  savedRecordsLabel: 'ਸੰਭਾਲੇ ਰਿਕਾਰਡ',
  farmExpensesLabel: 'ਖੇਤੀ ਖਰਚ',
  searchPlaceholder: 'ਕੈਲਕੁਲੇਟਰ ਲੱਭੋ (ਟਰੈਕਟਰ, ਜ਼ਮੀਨ, ਝੋਨਾ, EMI)...',
  quickAccess: 'ਤੁਰੰਤ ਪਹੁੰਚ',
  browseAll10: 'ਸਾਰੇ 10 ਦੇਖੋ →',
  recentlyUsed: 'ਹਾਲ ਹੀ ਵਿੱਚ ਵਰਤੇ',
  all10Calculators: 'ਸਾਰੇ 10 ਖੇਤੀ ਕੈਲਕੁਲੇਟਰ',
  savedCalculations: 'ਸੰਭਾਲੇ ਹਿਸਾਬ',
  viewAll: 'ਸਾਰੇ ਦੇਖੋ',
  smartFarmingTips: 'ਖੇਤੀਬਾੜੀ ਸੁਝਾਅ',
  open: 'ਖੋਲ੍ਹੋ',

  sample: 'ਨਮੂਨਾ',
  reset: 'ਰੀਸੈੱਟ',
  favorite: 'ਪਸੰਦੀਦਾ',
  favorited: 'ਪਸੰਦੀਦਾ ਵਿੱਚ',
  saveResult: 'ਨਤੀਜਾ ਸੰਭਾਲੋ',
  share: 'ਸਾਂਝਾ ਕਰੋ',
  download: 'ਡਾਊਨਲੋਡ',
  print: 'ਪ੍ਰਿੰਟ',
  stepsTitle: 'ਕਦਮ-ਦਰ-ਕਦਮ ਗਿਣਤੀ',
  saveModalTitle: 'ਹਿਸਾਬ ਸੰਭਾਲੋ',
  cancel: 'ਰੱਦ ਕਰੋ',
  saveNow: 'ਸੰਭਾਲੋ',

  calcNames: {
    tractor: 'ਟਰੈਕਟਰ ਕੈਲਕੁਲੇਟਰ',
    'land-measurement': 'ਜ਼ਮੀਨ ਮਾਪ',
    jcb: 'JCB ਕੈਲਕੁਲੇਟਰ',
    'tractor-area': 'ਟਰੈਕਟਰ ਰਕਬਾ',
    'general-expenses': 'ਆਮ ਖੇਤੀ ਖਰਚੇ',
    crop: 'ਫਸਲ ਝਾੜ ਅਤੇ ਆਮਦਨ',
    'crop-expenses': 'ਫਸਲ ਖਰਚ ਅਤੇ ਮੁਨਾਫਾ',
    interest: 'ਵਿਆਜ ਕੈਲਕੁਲੇਟਰ',
    emi: 'ਕਰਜ਼ EMI ਕੈਲਕੁਲੇਟਰ',
    sip: 'SIP ਬਚਤ ਕੈਲਕੁਲੇਟਰ',
  },
};

const bn: TranslationDict = {
  ...en,
  appName: 'কৃষক ক্যালকুলেটর',
  appTagline: 'স্মার্ট ভারতীয় কৃষি টুলকিট',
  offlineReady: '১০০% অফলাইন স্টোরেজ',
  chooseLanguage: 'ভাষা নির্বাচন করুন',
  languageDesc: 'আপনার পছন্দের ভাষা বেছে নিন (১০টি ভাষা)।',

  navHome: 'হোম',
  navCalculators: 'সব ক্যালকুলেটর',
  navSaved: 'সংরক্ষিত হিসাব',
  navExpenses: 'খরচের ইতিহাস',
  navSettings: 'সেটিংস',
  navAbout: 'অ্যাপ সম্পর্কে',
  lightMode: 'লাইট মোড',
  darkMode: 'ডার্ক মোড',
  menu: 'মেনু',

  welcomeTitle: 'নমস্কার{name}! কৃষক ক্যালকুলেটরে স্বাগতম',
  goodMorning: 'নমস্কার, শুভ সকাল',
  goodAfternoon: 'নমস্কার, শুভ অপরাহ্ন',
  goodEvening: 'নমস্কার, শুভ সন্ধ্যা',
  welcomeSubtitle:
    'ট্রাক্টর ও JCB খরচ, একর/সেন্ট জমির মাপ, ফসলের লাভ এবং ঋণের EMI সহজেই হিসাব করুন (₹)।',
  savedRecordsLabel: 'সংরক্ষিত হিসাব',
  farmExpensesLabel: 'কৃষি খরচ',
  searchPlaceholder: 'ক্যালকুলেটর খুঁজুন (ট্রাক্টর, জমি, ধান, EMI)...',
  quickAccess: 'দ্রুত অ্যাক্সেস',
  browseAll10: 'সব ১০টি দেখুন →',
  recentlyUsed: 'সম্প্রতি ব্যবহৃত',
  all10Calculators: 'সব ১০টি কৃষি ক্যালকুলেটর',
  savedCalculations: 'সংরক্ষিত হিসাব',
  viewAll: 'সব দেখুন',
  smartFarmingTips: 'কৃষি পরামর্শ',
  open: 'খুলুন',

  sample: 'নমুনা',
  reset: 'রিসেট',
  favorite: 'পছন্দ',
  favorited: 'পছন্দের তালিকায়',
  saveResult: 'ফলাফল সংরক্ষণ',
  share: 'শেয়ার',
  download: 'ডাউনলোড',
  print: 'প্রিন্ট',
  stepsTitle: 'ধাপে ধাপে হিসাব',
  saveModalTitle: 'হিসাব সংরক্ষণ করুন',
  cancel: 'বাতিল',
  saveNow: 'সংরক্ষণ করুন',

  calcNames: {
    tractor: 'ট্রাক্টর ক্যালকুলেটর',
    'land-measurement': 'জমি পরিমাপ',
    jcb: 'JCB ক্যালকুলেটর',
    'tractor-area': 'ট্রাক্টর ক্ষেত্রফল',
    'general-expenses': 'সাধারণ কৃষি খরচ',
    crop: 'ফসল ফলন ও আয়',
    'crop-expenses': 'ফসলের খরচ ও লাভ',
    interest: 'সুদ ক্যালকুলেটর',
    emi: 'ঋণ EMI ক্যালকুলেটর',
    sip: 'SIP সঞ্চয় ক্যালকুলেটর',
  },
};

export const TRANSLATIONS: Record<LanguageCode, TranslationDict> = {
  en,
  ta,
  hi,
  te,
  kn,
  ml,
  mr,
  gu,
  pa,
  bn,
};
