export type CropDiseaseCrop =
  | 'Paddy'
  | 'Tomato'
  | 'Banana'
  | 'Coconut'
  | 'Groundnut'
  | 'Cotton'
  | 'Chilli'
  | 'Maize';

export type SymptomTag =
  | 'brown-spots'
  | 'yellow-leaves'
  | 'white-powder'
  | 'leaf-blight'
  | 'rust-pustules'
  | 'holes-chewing';

export interface LeafPixelMetrics {
  greenRatio: number;
  yellowRatio: number;
  brownNecroticRatio: number;
  whitePowderyRatio: number;
}

export interface CropDiseaseProfile {
  id: string;
  crop: CropDiseaseCrop;
  diseaseName: string;
  pathogenType: 'Fungal' | 'Bacterial' | 'Viral / Vector' | 'Nutrient / Physiological';
  symptoms: SymptomTag[];
  visualIndicators: string;
  prevention: string[];
  treatmentSuggestions: string[];
}

export interface DiseaseMatchResult {
  profile: CropDiseaseProfile;
  confidencePct: number;
  analysisBasis: string;
}

export const DISEASE_CROPS: CropDiseaseCrop[] = [
  'Paddy',
  'Tomato',
  'Banana',
  'Coconut',
  'Groundnut',
  'Cotton',
  'Chilli',
  'Maize',
];

export const SYMPTOM_OPTIONS: Array<{ id: SymptomTag; label: string }> = [
  { id: 'brown-spots', label: 'Brown / Diamond Spots' },
  { id: 'yellow-leaves', label: 'Yellowing / Chlorosis' },
  { id: 'white-powder', label: 'White Powdery Coating' },
  { id: 'leaf-blight', label: 'Leaf Tip Drying / Blight' },
  { id: 'rust-pustules', label: 'Orange / Rust Pustules' },
  { id: 'holes-chewing', label: 'Holes / Pest Damage' },
];

export const CROP_DISEASE_KB: CropDiseaseProfile[] = [
  {
    id: 'paddy-blast',
    crop: 'Paddy',
    diseaseName: 'Rice Blast (Pyricularia oryzae)',
    pathogenType: 'Fungal',
    symptoms: ['brown-spots', 'leaf-blight'],
    visualIndicators: 'Spindle / diamond-shaped spots with grey centers and brown margins on leaves or neck.',
    prevention: [
      'Avoid excessive nitrogen/urea top dressing during cloudy weather.',
      'Use Pseudomonas fluorescens seed treatment (10 g/kg seed).',
      'Maintain clean field bunds and proper plant spacing.',
    ],
    treatmentSuggestions: [
      'Consult local KVK / Block Agri Officer before spraying Tricyclazole or Azoxystrobin as per label dose.',
      'Spray Neem Seed Kernel Extract (5%) or Pseudomonas fluorescens (0.5%) in early stage.',
    ],
  },
  {
    id: 'paddy-blb',
    crop: 'Paddy',
    diseaseName: 'Bacterial Leaf Blight (BLB)',
    pathogenType: 'Bacterial',
    symptoms: ['yellow-leaves', 'leaf-blight'],
    visualIndicators: 'Water-soaked yellow stripes starting at leaf tips and margins, turning straw-yellow.',
    prevention: [
      'Drain excess standing water and avoid splashing nitrogen fertilizer.',
      'Spray fresh cow dung extract (20%) or Copper-based formulation only if verified by an agronomist.',
    ],
    treatmentSuggestions: [
      'Confirm bacterial ooze test with Block Agriculture Extension Center before bactericide spray.',
      'Apply potassium (MOP) balance if crop shows weak stalks.',
    ],
  },
  {
    id: 'tomato-early-blight',
    crop: 'Tomato',
    diseaseName: 'Early Blight (Alternaria solani)',
    pathogenType: 'Fungal',
    symptoms: ['brown-spots', 'yellow-leaves', 'leaf-blight'],
    visualIndicators: 'Dark brown concentric target-ring spots on older lower leaves with yellow halos.',
    prevention: [
      'Stake plants cleanly and remove infected lower leaves touching soil.',
      'Mulch ridges to stop soil splash during irrigation or rain.',
    ],
    treatmentSuggestions: [
      'Apply Trichoderma viride soil drench + Neem Oil 1500 ppm preventive foliar spray.',
      'Verify severe infection with horticulture officer for approved Mancozeb / Azoxystrobin spray.',
    ],
  },
  {
    id: 'chilli-powdery',
    crop: 'Chilli',
    diseaseName: 'Powdery Mildew / Leaf Curl Complex',
    pathogenType: 'Fungal',
    symptoms: ['white-powder', 'yellow-leaves'],
    visualIndicators: 'White powdery patches on leaf undersides and curling/yellowing upper foliage.',
    prevention: [
      'Install yellow/blue sticky traps for thrips and mites.',
      'Ensure morning aeration and avoid drought stress.',
    ],
    treatmentSuggestions: [
      'Apply wettable sulphur (2 g/L) or Neem Oil 3 ml/L under calm morning hours.',
      'Confirm viral curl vs powdery mildew with a crop specialist.',
    ],
  },
  {
    id: 'groundnut-tikka',
    crop: 'Groundnut',
    diseaseName: 'Tikka Leaf Spot (Early & Late Leaf Spot)',
    pathogenType: 'Fungal',
    symptoms: ['brown-spots', 'rust-pustules'],
    visualIndicators: 'Circular dark brown/black spots on leaflets causing premature defoliation.',
    prevention: [
      'Practice crop rotation with cereals (maize/ragi) and clear volunteer plants.',
      'Treat seeds with Trichoderma viride (4 g/kg) prior to sowing.',
    ],
    treatmentSuggestions: [
      'Inspect lower canopy at 35–45 DAS; consult KVK for targeted fungicide schedule if spread exceeds 15%.',
    ],
  },
  {
    id: 'banana-sigatoka',
    crop: 'Banana',
    diseaseName: 'Yellow / Black Sigatoka Leaf Spot',
    pathogenType: 'Fungal',
    symptoms: ['yellow-leaves', 'brown-spots', 'leaf-blight'],
    visualIndicators: 'Pale yellow streaks parallel to veins that turn dark brown/necrotic along margins.',
    prevention: [
      'Trim heavily necrotic leaves cleanly and bury/compost away from orchard.',
      'Ensure good sub-surface drainage to avoid waterlogging.',
    ],
    treatmentSuggestions: [
      'Foliar Pseudomonas bio-spray + horticultural mineral oil under guidance from Horticulture Officer.',
    ],
  },
  {
    id: 'coconut-leaf-rot',
    crop: 'Coconut',
    diseaseName: 'Coconut Leaf Blight / Bud Stress & Nutrient Deficiency',
    pathogenType: 'Nutrient / Physiological',
    symptoms: ['leaf-blight', 'yellow-leaves', 'holes-chewing'],
    visualIndicators: 'Spindle/frond necrosis, yellowing palms, or V-shaped chewed cuts (Rhinoceros beetle).',
    prevention: [
      'Apply balanced Boron + Potash + 50 kg compost/palm annually.',
      'Inspect crown periodically for Rhinoceros beetle entry holes and place naphthalene/neem cake.',
    ],
    treatmentSuggestions: [
      'Confirm stem bleeding or bud rot with Coconut Development Board / Agri Officer immediately.',
    ],
  },
  {
    id: 'cotton-maize-chewing',
    crop: 'Maize',
    diseaseName: 'Fall Armyworm / Leaf Feeding Pest + Turcicum Blight',
    pathogenType: 'Viral / Vector',
    symptoms: ['holes-chewing', 'leaf-blight', 'brown-spots'],
    visualIndicators: 'Ragged pinholes in whorl leaves, sawdust-like frass, or elongated cigar-shaped grey-brown lesions.',
    prevention: [
      'Install 5 pheromone traps/acre and apply Neem Oil / Bacillus thuringiensis early in whorl.',
      'Remove egg masses manually during first 25 days.',
    ],
    treatmentSuggestions: [
      'Apply Metarhizium / Neem formulation in leaf whorl; seek local Agri Dept advice for severe infestation.',
    ],
  },
];

export function analyzeLeafMetrics(
  imageData: Uint8ClampedArray
): LeafPixelMetrics {
  let total = 0;
  let green = 0;
  let yellow = 0;
  let brown = 0;
  let white = 0;

  for (let i = 0; i < imageData.length; i += 4) {
    const r = imageData[i];
    const g = imageData[i + 1];
    const b = imageData[i + 2];
    const a = imageData[i + 3];
    if (a < 128) continue;
    total++;

    if (r > 205 && g > 205 && b > 205) {
      white++;
    } else if (g > r + 15 && g > b + 15) {
      green++;
    } else if (r > 150 && g > 130 && b < 110) {
      yellow++;
    } else if (r > 70 && r > g && g >= b * 0.8 && r < 185 && g < 140) {
      brown++;
    }
  }

  if (total === 0) {
    return { greenRatio: 0, yellowRatio: 0, brownNecroticRatio: 0, whitePowderyRatio: 0 };
  }

  return {
    greenRatio: green / total,
    yellowRatio: yellow / total,
    brownNecroticRatio: brown / total,
    whitePowderyRatio: white / total,
  };
}

export function matchCropDiseases(
  crop: CropDiseaseCrop,
  selectedSymptoms: SymptomTag[],
  pixelMetrics?: LeafPixelMetrics | null
): DiseaseMatchResult[] {
  const candidates = CROP_DISEASE_KB.filter((d) => d.crop === crop);
  const pool = candidates.length > 0 ? candidates : CROP_DISEASE_KB.slice(0, 3);

  return pool
    .map((profile) => {
      let score = 38;
      let reasons: string[] = [];

      const symptomHits = profile.symptoms.filter((s) =>
        selectedSymptoms.includes(s)
      ).length;
      if (symptomHits > 0) {
        score += symptomHits * 18;
        reasons.push(`${symptomHits} observed symptom match(es)`);
      }

      if (pixelMetrics) {
        if (
          profile.symptoms.includes('brown-spots') &&
          pixelMetrics.brownNecroticRatio > 0.06
        ) {
          score += 14;
          reasons.push('brown/necrotic leaf lesions detected in photo');
        }
        if (
          profile.symptoms.includes('yellow-leaves') &&
          pixelMetrics.yellowRatio > 0.08
        ) {
          score += 12;
          reasons.push('chlorosis/yellowing detected in photo');
        }
        if (
          profile.symptoms.includes('white-powder') &&
          pixelMetrics.whitePowderyRatio > 0.12
        ) {
          score += 12;
          reasons.push('pale/powdery surface area detected');
        }
      }

      const confidencePct = Math.min(89, Math.max(28, Math.round(score)));
      return {
        profile,
        confidencePct,
        analysisBasis:
          reasons.length > 0
            ? reasons.join('; ')
            : `Baseline crop-specific screening for ${crop}`,
      };
    })
    .sort((a, b) => b.confidencePct - a.confidencePct);
}
