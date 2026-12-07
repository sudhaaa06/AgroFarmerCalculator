import { AgriServiceId, CalculatorId, LanguageCode, NavPage } from '../types/calculator';

export interface VoiceCommandAction {
  kind: 'calculator' | 'agri-service' | 'page' | 'language' | 'search' | 'unknown';
  calculatorId?: CalculatorId;
  agriServiceId?: AgriServiceId;
  page?: NavPage;
  language?: LanguageCode;
  query?: string;
  spokenReply: string;
}

const SPEECH_LANG_MAP: Record<LanguageCode, string> = {
  en: 'en-IN',
  ta: 'ta-IN',
  hi: 'hi-IN',
  te: 'te-IN',
  kn: 'kn-IN',
  ml: 'ml-IN',
  mr: 'mr-IN',
  gu: 'gu-IN',
  pa: 'pa-IN',
  bn: 'bn-IN',
};

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as {
    SpeechRecognition?: unknown;
    webkitSpeechRecognition?: unknown;
  };
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function speakText(text: string, lang: LanguageCode = 'en'): boolean {
  if (!isSpeechSynthesisSupported() || !text.trim()) return false;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = SPEECH_LANG_MAP[lang] ?? 'en-IN';
    utterance.rate = 0.96;
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}

export function stopSpeaking(): void {
  if (!isSpeechSynthesisSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}

export function parseVoiceCommand(
  rawTranscript: string,
  lang: LanguageCode = 'en'
): VoiceCommandAction {
  const q = rawTranscript.trim().toLowerCase();
  if (!q) {
    return {
      kind: 'unknown',
      spokenReply:
        lang === 'ta'
          ? 'தயவுசெய்து மீண்டும் பேசவும்.'
          : 'Please speak a command or calculator name.',
    };
  }

  // Language switches
  if (q.includes('switch to tamil') || q.includes('தமிழ் மொழி')) {
    return {
      kind: 'language',
      language: 'ta',
      spokenReply: 'தமிழ் மொழிக்கு மாற்றப்பட்டது.',
    };
  }
  if (q.includes('switch to english') || q.includes('ஆங்கிலம்')) {
    return {
      kind: 'language',
      language: 'en',
      spokenReply: 'Switched to English.',
    };
  }
  if (q.includes('switch to hindi') || q.includes('हिन्दी') || q.includes('hindi')) {
    return {
      kind: 'language',
      language: 'hi',
      spokenReply: 'Switched to Hindi.',
    };
  }

  // Smart Farming Modules & Agri Services
  if (q.includes('weather') || q.includes('rain') || q.includes('வானிலை') || q.includes('மழை')) {
    return {
      kind: 'agri-service',
      agriServiceId: 'weather-advisory',
      spokenReply:
        lang === 'ta'
          ? 'வானிலை மற்றும் விவசாய ஆலோசனை பக்கம் திறக்கப்படுகிறது.'
          : 'Opening Weather Dashboard and Farm Advisory.',
    };
  }
  if (
    q.includes('market') ||
    q.includes('mandi') ||
    q.includes('price') ||
    q.includes('மண்டி') ||
    q.includes('விலை') ||
    q.includes('சந்தை')
  ) {
    return {
      kind: 'agri-service',
      agriServiceId: 'market-price',
      spokenReply:
        lang === 'ta' ? 'மண்டி சந்தை விலை பக்கம் திறக்கப்படுகிறது.' : 'Opening Mandi Market Prices.',
    };
  }
  if (
    q.includes('disease') ||
    q.includes('leaf') ||
    q.includes('pest') ||
    q.includes('நோய்') ||
    q.includes('இலை') ||
    q.includes('பூச்சி')
  ) {
    return {
      kind: 'agri-service',
      agriServiceId: 'crop-disease',
      spokenReply:
        lang === 'ta'
          ? 'பயிர் நோய் கண்டறியும் உதவியாளர் திறக்கப்படுகிறது.'
          : 'Opening AI Crop Disease Assistant.',
    };
  }
  if (
    q.includes('water') ||
    q.includes('irrigation') ||
    q.includes('pump') ||
    q.includes('பாசனம்') ||
    q.includes('தண்ணீர்') ||
    q.includes('உர அளவு')
  ) {
    return {
      kind: 'agri-service',
      agriServiceId: 'water-fertilizer',
      spokenReply:
        lang === 'ta'
          ? 'நீர் மற்றும் உர கணக்கீட்டு பக்கம் திறக்கப்படுகிறது.'
          : 'Opening Water and Fertilizer Calculators.',
    };
  }
  if (q.includes('calendar') || q.includes('reminder') || q.includes('நாட்காட்டி') || q.includes('நினைவூட்டல்')) {
    return {
      kind: 'agri-service',
      agriServiceId: 'crop-calendar',
      spokenReply:
        lang === 'ta' ? 'பயிர் நாட்காட்டி திறக்கப்படுகிறது.' : 'Opening Crop Calendar.',
    };
  }
  if (q.includes('scheme') || q.includes('subsidy') || q.includes('pm-kisan') || q.includes('திட்டம்') || q.includes('மானியம்')) {
    return {
      kind: 'agri-service',
      agriServiceId: 'gov-schemes',
      spokenReply:
        lang === 'ta'
          ? 'அரசு விவசாய திட்டங்கள் பக்கம் திறக்கப்படுகிறது.'
          : 'Opening Government Agricultural Schemes.',
    };
  }
  if (
    q.includes('machinery') ||
    q.includes('rent') ||
    q.includes('marketplace') ||
    q.includes('வாடகை') ||
    q.includes('இயந்திரம்')
  ) {
    return {
      kind: 'agri-service',
      agriServiceId: 'machinery-market',
      spokenReply:
        lang === 'ta'
          ? 'விவசாய இயந்திர வாடகை சந்தை திறக்கப்படுகிறது.'
          : 'Opening Machinery Marketplace.',
    };
  }
  if (q.includes('farm') || q.includes('records') || q.includes('harvest') || q.includes('பண்ணை') || q.includes('அறுவடை')) {
    return {
      kind: 'agri-service',
      agriServiceId: 'farm-management',
      spokenReply:
        lang === 'ta' ? 'பண்ணை மேலாண்மை பக்கம் திறக்கப்படுகிறது.' : 'Opening Farm Management.',
    };
  }
  if (q.includes('report') || q.includes('pdf') || q.includes('அறிக்கை')) {
    return {
      kind: 'agri-service',
      agriServiceId: 'pdf-reports',
      spokenReply:
        lang === 'ta' ? 'பிடிஎஃப் அறிக்கை மையம் திறக்கப்படுகிறது.' : 'Opening PDF Reports center.',
    };
  }
  if (q.includes('fpo') || q.includes('உழவர் உற்பத்தியாளர்')) {
    return {
      kind: 'agri-service',
      agriServiceId: 'fpo-products',
      spokenReply: 'Opening FPO Products.',
    };
  }
  if (q.includes('news') || q.includes('செய்தி')) {
    return {
      kind: 'agri-service',
      agriServiceId: 'agri-news',
      spokenReply: 'Opening Agriculture News.',
    };
  }
  if (q.includes('organic') || q.includes('இயற்கை')) {
    return {
      kind: 'agri-service',
      agriServiceId: 'organic-products',
      spokenReply: 'Opening Organic Products.',
    };
  }
  if (q.includes('fertilizer') || q.includes('urea') || q.includes('dap') || q.includes('உரம்')) {
    return {
      kind: 'agri-service',
      agriServiceId: 'fertilizer-stock',
      spokenReply: 'Opening Fertilizer Stock.',
    };
  }
  if (q.includes('seed') || q.includes('விதை')) {
    return {
      kind: 'agri-service',
      agriServiceId: 'seed-stock',
      spokenReply: 'Opening Seed Stock Position.',
    };
  }

  // 10 Core Calculators
  if (q.includes('tractor area') || q.includes('டிராக்டர் பரப்பளவு')) {
    return {
      kind: 'calculator',
      calculatorId: 'tractor-area',
      spokenReply: 'Opening Tractor Area Calculator.',
    };
  }
  if (q.includes('tractor') || q.includes('டிராக்டர்') || q.includes('உழவு')) {
    return {
      kind: 'calculator',
      calculatorId: 'tractor',
      spokenReply:
        lang === 'ta' ? 'டிராக்டர் செலவு கால்குலேட்டர் திறக்கப்படுகிறது.' : 'Opening Tractor Calculator.',
    };
  }
  if (q.includes('land') || q.includes('acre') || q.includes('cent') || q.includes('kuzhi') || q.includes('நிலம்') || q.includes('ஏக்கர்') || q.includes('சென்ட்') || q.includes('குழி')) {
    return {
      kind: 'calculator',
      calculatorId: 'land-measurement',
      spokenReply:
        lang === 'ta' ? 'நில அளவீடு மற்றும் வரைபட கால்குலேட்டர் திறக்கப்படுகிறது.' : 'Opening Land Measurement Calculator.',
    };
  }
  if (q.includes('jcb') || q.includes('excavator') || q.includes('ஜேசிபி')) {
    return {
      kind: 'calculator',
      calculatorId: 'jcb',
      spokenReply: 'Opening JCB Calculator.',
    };
  }
  if (q.includes('crop expense') || q.includes('profit') || q.includes('பயிர் செலவு') || q.includes('லாபம்')) {
    return {
      kind: 'calculator',
      calculatorId: 'crop-expenses',
      spokenReply: 'Opening Crop Expenses Calculator.',
    };
  }
  if (q.includes('crop') || q.includes('paddy') || q.includes('நெல்') || q.includes('பயிர்')) {
    return {
      kind: 'calculator',
      calculatorId: 'crop',
      spokenReply: 'Opening Crop Yield & Income Calculator.',
    };
  }
  if (q.includes('general expense') || q.includes('expense') || q.includes('செலவு')) {
    return {
      kind: 'calculator',
      calculatorId: 'general-expenses',
      spokenReply: 'Opening General Expenses Calculator.',
    };
  }
  if (q.includes('interest') || q.includes('வட்டி')) {
    return {
      kind: 'calculator',
      calculatorId: 'interest',
      spokenReply: 'Opening Interest Calculator.',
    };
  }
  if (q.includes('emi') || q.includes('loan') || q.includes('கடன்')) {
    return {
      kind: 'calculator',
      calculatorId: 'emi',
      spokenReply: 'Opening Loan EMI Calculator.',
    };
  }
  if (q.includes('sip') || q.includes('saving') || q.includes('சேமிப்பு')) {
    return {
      kind: 'calculator',
      calculatorId: 'sip',
      spokenReply: 'Opening SIP Savings Calculator.',
    };
  }

  // Pages
  if (q.includes('home') || q.includes('முகப்பு')) {
    return { kind: 'page', page: 'home', spokenReply: 'Going to Home.' };
  }
  if (q.includes('saved') || q.includes('சேமித்த')) {
    return { kind: 'page', page: 'saved', spokenReply: 'Opening Saved Calculations.' };
  }
  if (q.includes('setting') || q.includes('அமைப்பு')) {
    return { kind: 'page', page: 'settings', spokenReply: 'Opening Settings.' };
  }

  return {
    kind: 'search',
    query: rawTranscript.trim(),
    spokenReply:
      lang === 'ta'
        ? `${rawTranscript} தேடப்படுகிறது.`
        : `Searching for ${rawTranscript}.`,
  };
}
