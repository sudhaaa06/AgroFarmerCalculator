import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  PhoneCall,
  ShieldAlert,
  Sparkles,
  Upload,
} from 'lucide-react';
import {
  analyzeLeafMetrics,
  CropDiseaseCrop,
  DISEASE_CROPS,
  DiseaseMatchResult,
  LeafPixelMetrics,
  matchCropDiseases,
  SYMPTOM_OPTIONS,
  SymptomTag,
} from '../../utils/cropDiseaseEngine';
import { useApp } from '../../context/AppContext';

export const CropDiseaseAssistant: React.FC = () => {
  const { showToast } = useApp();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedCrop, setSelectedCrop] = useState<CropDiseaseCrop>('Paddy');
  const [selectedSymptoms, setSelectedSymptoms] = useState<SymptomTag[]>([
    'brown-spots',
  ]);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [pixelMetrics, setPixelMetrics] = useState<LeafPixelMetrics | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [results, setResults] = useState<DiseaseMatchResult[]>(() =>
    matchCropDiseases('Paddy', ['brown-spots'])
  );

  const toggleSymptom = (tag: SymptomTag) => {
    setSelectedSymptoms((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file (JPG/PNG)', 'error');
      return;
    }

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    setAnalyzing(true);

    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const size = 128;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, size, size);
          const data = ctx.getImageData(0, 0, size, size).data;
          const metrics = analyzeLeafMetrics(data);
          setPixelMetrics(metrics);
          setResults(matchCropDiseases(selectedCrop, selectedSymptoms, metrics));
        }
      } catch {
        setPixelMetrics(null);
      } finally {
        setAnalyzing(false);
      }
    };
    img.onerror = () => {
      setAnalyzing(false);
      showToast('Could not read uploaded photo', 'error');
    };
    img.src = url;
  };

  const handleRunScreening = () => {
    setResults(matchCropDiseases(selectedCrop, selectedSymptoms, pixelMetrics));
    showToast('Crop leaf screening updated');
  };

  return (
    <div className="space-y-5">
      {/* Safety Disclaimer Banner */}
      <div className="rounded-2xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-4 flex items-start gap-3">
        <ShieldAlert className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm text-amber-950 dark:text-amber-100 space-y-1">
          <p className="font-bold">
            Important Agricultural Safety Disclaimer
          </p>
          <p>
            This assistant provides preliminary visual &amp; symptom screening only — never an exact laboratory diagnosis. Always confirm with your nearest{' '}
            <strong>Krishi Vigyan Kendra (KVK)</strong>, Block Agricultural Officer, or call{' '}
            <strong>Kisan Call Centre (1800-180-1551)</strong> before spraying chemical pesticides or fungicides.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Upload + Symptoms Panel */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 space-y-4">
          <h2 className="text-base font-bold text-gray-900 dark:text-white">
            1. Upload Crop / Leaf Photo &amp; Symptoms
          </h2>

          {/* Crop Selector */}
          <div>
            <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 mb-1.5">
              Select Affected Crop
            </label>
            <select
              value={selectedCrop}
              onChange={(e) => {
                const c = e.target.value as CropDiseaseCrop;
                setSelectedCrop(c);
                setResults(matchCropDiseases(c, selectedSymptoms, pixelMetrics));
              }}
              className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3.5 py-2.5 text-sm font-semibold"
            >
              {DISEASE_CROPS.map((crop) => (
                <option key={crop} value={crop}>
                  {crop}
                </option>
              ))}
            </select>
          </div>

          {/* Photo Picker */}
          <div className="rounded-2xl border-2 border-dashed border-emerald-300 dark:border-emerald-800 bg-[#F8FAF7] dark:bg-gray-800/50 p-4 text-center space-y-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleImageUpload}
              className="hidden"
            />
            {previewUrl ? (
              <div className="space-y-2.5">
                <img
                  src={previewUrl}
                  alt="Uploaded crop leaf"
                  className="mx-auto max-h-48 rounded-xl object-contain border border-gray-200 dark:border-gray-700"
                />
                {pixelMetrics && (
                  <div className="grid grid-cols-4 gap-1.5 text-[11px] bg-white dark:bg-gray-900 rounded-xl p-2 border border-gray-100 dark:border-gray-800">
                    <div>
                      <span className="text-gray-400 block">Green</span>
                      <strong className="text-emerald-600">
                        {Math.round(pixelMetrics.greenRatio * 100)}%
                      </strong>
                    </div>
                    <div>
                      <span className="text-gray-400 block">Yellow</span>
                      <strong className="text-amber-500">
                        {Math.round(pixelMetrics.yellowRatio * 100)}%
                      </strong>
                    </div>
                    <div>
                      <span className="text-gray-400 block">Brown Spot</span>
                      <strong className="text-orange-700">
                        {Math.round(pixelMetrics.brownNecroticRatio * 100)}%
                      </strong>
                    </div>
                    <div>
                      <span className="text-gray-400 block">White Patch</span>
                      <strong className="text-sky-600">
                        {Math.round(pixelMetrics.whitePowderyRatio * 100)}%
                      </strong>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="py-3 space-y-1">
                <Camera className="w-8 h-8 text-[#15803D] mx-auto" />
                <p className="text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Capture or upload a clear daylight photo of the affected leaf
                </p>
                <p className="text-[11px] text-gray-500">
                  Works offline using on-device leaf colour &amp; symptom analysis
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-xs sm:text-sm font-bold"
            >
              <Upload className="w-4 h-4" />
              <span>{previewUrl ? 'Change Leaf Photo' : 'Upload / Take Leaf Photo'}</span>
            </button>
          </div>

          {/* Symptom Checklist */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-gray-600 dark:text-gray-300">
              Observed Field Symptoms
            </label>
            <div className="flex flex-wrap gap-2">
              {SYMPTOM_OPTIONS.map((sym) => {
                const active = selectedSymptoms.includes(sym.id);
                return (
                  <button
                    key={sym.id}
                    type="button"
                    onClick={() => toggleSymptom(sym.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                      active
                        ? 'bg-[#15803D] text-white border-[#15803D]'
                        : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700'
                    }`}
                  >
                    {sym.label}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={handleRunScreening}
            disabled={analyzing}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#14532D] hover:bg-[#15803D] text-white text-sm font-bold"
          >
            <Sparkles className="w-4 h-4 text-[#FDE047]" />
            <span>{analyzing ? 'Analyzing photo...' : 'Analyze Crop Symptoms'}</span>
          </button>
        </div>

        {/* Matched Screening Results */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-gray-900 dark:text-white">
              2. Possible Conditions &amp; Prevention Guidance
            </h2>
            <a
              href="tel:18001801551"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300 text-xs font-bold"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>Kisan Helpline 1800-180-1551</span>
            </a>
          </div>

          {results.map((match) => (
            <div
              key={match.profile.id}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4 sm:p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300">
                      {match.profile.crop} • {match.profile.pathogenType}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                      Screening Match: {match.confidencePct}%
                    </span>
                  </div>
                  <h3 className="text-base font-extrabold text-gray-900 dark:text-white mt-1.5">
                    {match.profile.diseaseName}
                  </h3>
                  <p className="text-[11px] text-gray-400 mt-0.5">
                    Basis: {match.analysisBasis}
                  </p>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">
                <strong>Look for:</strong> {match.profile.visualIndicators}
              </p>

              <div className="rounded-xl bg-[#F8FAF7] dark:bg-gray-800/70 p-3 space-y-1.5">
                <p className="text-xs font-bold text-[#15803D] dark:text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Prevention Measures</span>
                </p>
                <ul className="list-disc pl-5 text-xs text-gray-700 dark:text-gray-200 space-y-1">
                  {match.profile.prevention.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-900 p-3 space-y-1.5">
                <p className="text-xs font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Treatment &amp; Expert Confirmation</span>
                </p>
                <ul className="list-disc pl-5 text-xs text-gray-700 dark:text-gray-200 space-y-1">
                  {match.profile.treatmentSuggestions.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
