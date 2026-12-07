import React, { useRef, useState } from 'react';
import { Mic, MicOff, Volume2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  isSpeechRecognitionSupported,
  parseVoiceCommand,
  speakText,
} from '../../utils/voiceAssistant';

interface VoiceAssistantButtonProps {
  onVoiceSearchQuery?: (query: string) => void;
  compact?: boolean;
}

export const VoiceAssistantButton: React.FC<VoiceAssistantButtonProps> = ({
  onVoiceSearchQuery,
  compact = false,
}) => {
  const {
    settings,
    openCalculator,
    openAgriService,
    navigateTo,
    setLanguage,
    showToast,
  } = useApp();

  const [open, setOpen] = useState(false);
  const [voiceLang, setVoiceLang] = useState<'ta-IN' | 'en-IN'>(
    settings.language === 'ta' ? 'ta-IN' : 'en-IN'
  );
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [manualText, setManualText] = useState('');
  const [replyText, setReplyText] = useState('');
  const recognitionRef = useRef<{ stop?: () => void } | null>(null);

  const supported = isSpeechRecognitionSupported();

  const handleAction = (text: string) => {
    const cmd = parseVoiceCommand(text, voiceLang === 'ta-IN' ? 'ta' : 'en');
    setReplyText(cmd.spokenReply);
    speakText(cmd.spokenReply, voiceLang === 'ta-IN' ? 'ta' : 'en');

    if (cmd.kind === 'calculator' && cmd.calculatorId) {
      openCalculator(cmd.calculatorId);
      setOpen(false);
    } else if (cmd.kind === 'agri-service' && cmd.agriServiceId) {
      openAgriService(cmd.agriServiceId);
      setOpen(false);
    } else if (cmd.kind === 'page' && cmd.page) {
      navigateTo(cmd.page);
      setOpen(false);
    } else if (cmd.kind === 'language' && cmd.language) {
      setLanguage(cmd.language);
    } else if (cmd.kind === 'search' && cmd.query && onVoiceSearchQuery) {
      onVoiceSearchQuery(cmd.query);
      setOpen(false);
    }
  };

  const startListening = () => {
    if (!supported) {
      showToast('Browser mic recognition unavailable — type a command below', 'info');
      return;
    }

    try {
      const w = window as unknown as {
        SpeechRecognition?: new () => {
          lang: string;
          interimResults: boolean;
          maxAlternatives: number;
          onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
          onerror: () => void;
          onend: () => void;
          start: () => void;
          stop: () => void;
        };
        webkitSpeechRecognition?: new () => {
          lang: string;
          interimResults: boolean;
          maxAlternatives: number;
          onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
          onerror: () => void;
          onend: () => void;
          start: () => void;
          stop: () => void;
        };
      };
      const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
      if (!Ctor) return;
      const rec = new Ctor();
      recognitionRef.current = rec;
      rec.lang = voiceLang;
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      setListening(true);
      setTranscript('');

      rec.onresult = (event) => {
        const spoken = event.results?.[0]?.[0]?.transcript ?? '';
        setTranscript(spoken);
        handleAction(spoken);
      };
      rec.onerror = () => {
        setListening(false);
        showToast('Could not hear clearly. Try again or tap a quick command.', 'info');
      };
      rec.onend = () => {
        setListening(false);
      };
      rec.start();
    } catch {
      setListening(false);
      showToast('Voice recognition could not start', 'error');
    }
  };

  const stopListening = () => {
    try {
      recognitionRef.current?.stop?.();
    } catch {
      // ignore
    }
    setListening(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={
          compact
            ? 'inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300 text-xs font-bold'
            : 'inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#DCFCE7] hover:bg-emerald-200/80 text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300 text-xs sm:text-sm font-bold transition-colors'
        }
        title="Tamil & English Voice Assistant"
        aria-label="Open Tamil and English Voice Assistant"
      >
        <Mic className="w-4 h-4 text-[#15803D] dark:text-emerald-400" />
        <span>{compact ? 'Voice' : 'தமிழ் / Voice'}</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-[#DCFCE7] dark:bg-emerald-950 text-[#15803D] dark:text-emerald-300 flex items-center justify-center">
                  <Volume2 className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-gray-900 dark:text-white">
                    Tamil &amp; English Voice Assistant
                  </h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Search calculators or open tools by speaking
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  stopListening();
                  setOpen(false);
                }}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Language Switcher */}
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-gray-100 dark:bg-gray-800">
              <button
                type="button"
                onClick={() => setVoiceLang('ta-IN')}
                className={`py-2 rounded-lg text-xs font-bold ${
                  voiceLang === 'ta-IN'
                    ? 'bg-[#15803D] text-white'
                    : 'text-gray-600 dark:text-gray-300'
                }`}
              >
                தமிழ் (ta-IN)
              </button>
              <button
                type="button"
                onClick={() => setVoiceLang('en-IN')}
                className={`py-2 rounded-lg text-xs font-bold ${
                  voiceLang === 'en-IN'
                    ? 'bg-[#15803D] text-white'
                    : 'text-gray-600 dark:text-gray-300'
                }`}
              >
                English (en-IN)
              </button>
            </div>

            {/* Mic Trigger */}
            <div className="flex flex-col items-center gap-3 py-3 rounded-2xl bg-[#F8FAF7] dark:bg-gray-800/70 border border-gray-100 dark:border-gray-800">
              <button
                type="button"
                onClick={listening ? stopListening : startListening}
                className={`w-16 h-16 rounded-full flex items-center justify-center text-white shadow-md transition-transform active:scale-95 ${
                  listening
                    ? 'bg-red-600 animate-pulse'
                    : 'bg-[#15803D] hover:bg-[#14532D]'
                }`}
              >
                {listening ? <MicOff className="w-7 h-7" /> : <Mic className="w-7 h-7" />}
              </button>
              <p className="text-xs font-semibold text-gray-600 dark:text-gray-300 text-center px-4">
                {listening
                  ? voiceLang === 'ta-IN'
                    ? 'கேட்கிறது... இப்போது பேசவும்'
                    : 'Listening... speak now'
                  : supported
                    ? voiceLang === 'ta-IN'
                      ? 'மைக் பொத்தானை அழுத்தி “டிராக்டர்”, “வானிலை”, “மண்டி விலை” என கூறவும்'
                      : 'Tap mic & say “Tractor”, “Land measurement”, “Weather”, “Mandi price”'
                    : 'Voice mic is unavailable on this browser — type or tap a command below'}
              </p>
              {transcript && (
                <p className="text-xs font-bold text-[#15803D] dark:text-emerald-400">
                  Heard: &ldquo;{transcript}&rdquo;
                </p>
              )}
              {replyText && (
                <p className="text-xs text-gray-500 dark:text-gray-400">{replyText}</p>
              )}
            </div>

            {/* Quick Voice/Text Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!manualText.trim()) return;
                handleAction(manualText);
                setManualText('');
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={manualText}
                onChange={(e) => setManualText(e.target.value)}
                placeholder="Type voice command (e.g., வானிலை, Tractor, Schemes)..."
                className="flex-1 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-xs sm:text-sm"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-[#15803D] text-white text-xs font-bold"
              >
                Go
              </button>
            </form>

            {/* Quick Tap Suggestions */}
            <div className="flex flex-wrap gap-1.5">
              {[
                'டிராக்டர்',
                'நிலம்',
                'வானிலை',
                'மண்டி விலை',
                'Crop Disease',
                'Crop Calendar',
                'Water Calculator',
                'Schemes',
              ].map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => handleAction(cmd)}
                  className="px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-[#DCFCE7] text-xs font-semibold text-gray-700 dark:text-gray-200"
                >
                  {cmd}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
