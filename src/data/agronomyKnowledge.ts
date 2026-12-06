import type { LeafClass, SoilClass } from '../types.ts';

export interface ClassGuidance {
  displayLabel: string;
  cropOrSubject: string;
  status: 'healthy' | 'unhealthy';
  summary: string;
  symptoms: string[];
  recommendations: string[];
  preventiveMeasures: string[];
  cautionNote: string;
}

export const LEAF_CLASS_ORDER: LeafClass[] = [
  'Pepper__bell___Bacterial_spot',
  'Pepper__bell___healthy',
  'Potato___Early_blight',
  'Potato___Late_blight',
  'Potato___healthy',
];

export const SOIL_CLASS_ORDER: SoilClass[] = ['healthy', 'unhealthy'];

export const LEAF_GUIDANCE: Record<LeafClass, ClassGuidance> = {
  Pepper__bell___Bacterial_spot: {
    displayLabel: 'Bell Pepper — Bacterial Spot',
    cropOrSubject: 'Bell Pepper (Capsicum annuum)',
    status: 'unhealthy',
    summary:
      'Bacterial spot (caused by Xanthomonas campestris pv. vesicatoria) causes water-soaked lesions that turn dark brown or black on pepper foliage and fruit, leading to premature leaf drop and yield reduction.',
    symptoms: [
      'Small, water-soaked circular spots on lower and older leaves',
      'Lesions turn dark brown to black with a thin yellow halo',
      'Shot-hole appearance or tattered leaf margins in humid weather',
      'Early defoliation exposing fruit to sunscald',
    ],
    recommendations: [
      'Remove and dispose of heavily infected lower leaves away from the field.',
      'Avoid overhead sprinkler irrigation; switch to drip or base watering early in the morning.',
      'Consult a local agronomist regarding approved copper-based bactericide sprays if disease pressure is active.',
      'Disinfect pruning tools and avoid working in fields while foliage is wet.',
    ],
    preventiveMeasures: [
      'Use certified disease-free seeds or hot-water treated transplants.',
      'Practice 2–3 year crop rotation away from pepper and tomato crops.',
      'Maintain wide plant spacing to improve air circulation and leaf drying.',
      'Control weeds and clear crop debris thoroughly after harvest.',
    ],
    cautionNote:
      'Bactericide applications should follow regional agricultural label instructions, pre-harvest intervals, and resistance management advice from a certified agronomist.',
  },
  Pepper__bell___healthy: {
    displayLabel: 'Bell Pepper — Healthy Foliage',
    cropOrSubject: 'Bell Pepper (Capsicum annuum)',
    status: 'healthy',
    summary:
      'The sampled bell pepper leaf shows uniform deep-green pigmentation, intact margins, and no visible bacterial spot lesions or necrotic rings.',
    symptoms: [
      'Uniform chlorophyll distribution across the leaf blade',
      'No water-soaked lesions, chlorotic halos, or necrotic spotting',
      'Healthy leaf turgor and intact venation',
    ],
    recommendations: [
      'Continue consistent morning root-zone irrigation to avoid moisture stress.',
      'Scout lower canopy leaves weekly, especially after warm rain or high humidity.',
      'Maintain balanced nutrient feeding guided by periodic soil testing.',
    ],
    preventiveMeasures: [
      'Keep drip lines clean and mulch soil to minimize rain splash onto lower leaves.',
      'Sanitize field tools between blocks to prevent pathogen spread.',
      'Preserve beneficial airflow through proper pruning and spacing.',
    ],
    cautionNote:
      'Visual leaf screening evaluates surface symptoms only; continue routine field scouting across multiple plants in the block.',
  },
  Potato___Early_blight: {
    displayLabel: 'Potato — Early Blight',
    cropOrSubject: 'Potato (Solanum tuberosum)',
    status: 'unhealthy',
    summary:
      'Early blight (caused by Alternaria solani) typically affects older, stressed potato foliage first, forming characteristic concentric target-ring lesions that reduce photosynthetic area.',
    symptoms: [
      'Dark brown circular spots with concentric target-like rings on older leaves',
      'Yellowing (chlorosis) surrounding expanding necrotic lesions',
      'Lesions often bounded by larger leaf veins, creating angular patches',
      'Progressive browning and upward leaf curling under stress',
    ],
    recommendations: [
      'Prune and remove severely affected lower leaves to reduce spore load.',
      'Avoid nitrogen or potassium deficiency, as nutrient-stressed plants are more susceptible.',
      'Water at the soil surface in the morning so leaves dry quickly.',
      'Discuss targeted protectant fungicide timing with a local extension specialist.',
    ],
    preventiveMeasures: [
      'Rotate potatoes with non-solanaceous crops (such as cereals or legumes) for at least 3 years.',
      'Destroy volunteer potato plants and nightshade weeds near field edges.',
      'Select varieties with stronger foliar tolerance where locally available.',
      'Ensure thorough incorporation or removal of infected haulms after harvest.',
    ],
    cautionNote:
      'Fungicide selection and spray intervals depend on regional disease pressure and regulatory approvals; verify with an agricultural advisor before spraying.',
  },
  Potato___Late_blight: {
    displayLabel: 'Potato — Late Blight',
    cropOrSubject: 'Potato (Solanum tuberosum)',
    status: 'unhealthy',
    summary:
      'Late blight (caused by the oomycete Phytophthora infestans) is a fast-moving, high-risk disease in cool, humid conditions that can rapidly defoliate potato canopies and rot tubers.',
    symptoms: [
      'Irregular pale-green to dark water-soaked patches starting near leaf tips or edges',
      'Rapid darkening into purplish-brown or black necrotic blotches',
      'White cottony spore growth visible on the underside of leaves in high humidity',
      'Distinct musty odor when infection is widespread across the canopy',
    ],
    recommendations: [
      'Isolate and remove infected plants immediately; do not compost blighted foliage.',
      'Stop overhead watering immediately to limit sporangia spread.',
      'Contact a local agricultural extension officer urgently for targeted oomycete management.',
      'Inspect neighboring potato or tomato rows daily during cool, wet weather.',
    ],
    preventiveMeasures: [
      'Plant certified blight-free seed tubers and destroy cull piles before emergence.',
      'Hill soil adequately around tubers to shield them from washed-down spores.',
      'Monitor local humidity and temperature forecasts to time preventive scouting.',
      'Ensure complete vine kill before tuber harvest if late blight is present.',
    ],
    cautionNote:
      'Late blight can destroy a field rapidly in wet weather. Treat AI identification as an urgent scouting alert and confirm management immediately with a qualified agronomist.',
  },
  Potato___healthy: {
    displayLabel: 'Potato — Healthy Foliage',
    cropOrSubject: 'Potato (Solanum tuberosum)',
    status: 'healthy',
    summary:
      'The inspected potato leaflet appears vigorous and free from early blight concentric lesions or late blight water-soaked necrosis.',
    symptoms: [
      'Vibrant green compound leaflet with clean surface texture',
      'Absence of concentric rings, water-soaked margins, or fungal sporulation',
      'Firm leaf structure indicating sound hydration',
    ],
    recommendations: [
      'Maintain steady soil moisture during tuber bulking without waterlogging.',
      'Continue regular underside-of-leaf checks during cool or misty mornings.',
      'Keep hills well-formed to protect developing tubers from light and spores.',
    ],
    preventiveMeasures: [
      'Maintain balanced fertility and proper row ventilation.',
      'Follow multi-year crop rotation with non-solanaceous crops.',
      'Monitor weather alerts for prolonged high-humidity periods.',
    ],
    cautionNote:
      'A single healthy leaf sample does not guarantee absence of early infection elsewhere in the field; inspect lower canopy and field borders regularly.',
  },
};

export const SOIL_GUIDANCE: Record<SoilClass, ClassGuidance> = {
  healthy: {
    displayLabel: 'Healthy Soil Condition',
    cropOrSubject: 'Agricultural Soil Surface',
    status: 'healthy',
    summary:
      'Visual analysis indicates dark organic coloration, favorable crumb aggregation, and balanced surface texture typical of biologically active agricultural soil.',
    symptoms: [
      'Dark earthy tone suggestive of present organic matter',
      'Granular, friable crumb structure allowing air and root penetration',
      'No severe surface crusting, salt efflorescence, or waterlogged compaction',
    ],
    recommendations: [
      'Maintain soil organic matter by incorporating compost or well-rotted farmyard manure between cycles.',
      'Keep living roots or organic mulch on the surface to protect structure from heavy rain impact.',
      'Use a laboratory soil test before season planting to verify exact pH and N-P-K levels.',
    ],
    preventiveMeasures: [
      'Minimize heavy tillage to preserve natural soil aggregates and microbial networks.',
      'Rotate deep-rooted and nitrogen-fixing cover crops.',
      'Avoid driving heavy machinery across wet fields to prevent compaction.',
    ],
    cautionNote:
      'Image classification assesses visible soil surface appearance only. It cannot measure exact soil pH, NPK concentrations, electrical conductivity, or subsurface moisture.',
  },
  unhealthy: {
    displayLabel: 'Unhealthy / Degraded Soil Condition',
    cropOrSubject: 'Agricultural Soil Surface',
    status: 'unhealthy',
    summary:
      'Visual indicators suggest stressed soil structure — such as surface crusting, pale organic depletion, excessive cracking, clodding, or poor moisture balance.',
    symptoms: [
      'Pale, washed-out, or overly compacted surface layer',
      'Hardened crusting, deep desiccation cracks, or dense clods',
      'Visible signs of low organic residue or poor water infiltration',
    ],
    recommendations: [
      'Submit representative soil samples to an agricultural lab for pH, salinity, and nutrient analysis.',
      'Incorporate well-decomposed compost, vermicompost, or green manure to rebuild organic carbon and aggregation.',
      'Apply organic mulch (straw, dry leaves) to reduce evaporation and prevent surface crusting.',
      'Check drainage channels if the soil appears compacted or waterlogged.',
    ],
    preventiveMeasures: [
      'Adopt cover cropping (e.g., legumes or mustard) during fallow periods.',
      'Avoid over-application of synthetic salts without organic buffers.',
      'Practice contour farming or raised beds where erosion or pooling occurs.',
    ],
    cautionNote:
      'Visual soil classification cannot diagnose chemical deficiencies, pH imbalances, or salinity numerically. Perform a physical lab soil test before applying lime, gypsum, or corrective fertilizers.',
  },
};
