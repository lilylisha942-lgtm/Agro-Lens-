import express from 'express';
import dotenv from 'dotenv';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import {
  LEAF_CLASS_ORDER,
  LEAF_GUIDANCE,
  SOIL_CLASS_ORDER,
  SOIL_GUIDANCE,
} from './src/data/agronomyKnowledge.ts';
import type { LeafClass, SoilClass } from './src/types.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const PYTHON_BACKEND_URL = (process.env.PYTHON_BACKEND_URL || 'http://127.0.0.1:5002').replace(/\/$/, '');
const GEMINI_MODEL = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function isValidImageMagicBytes(buffer: Buffer): 'image/jpeg' | 'image/png' | null {
  if (buffer.length < 8) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'image/png';
  }
  return null;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 8 * 1024 * 1024, // 8 MB max
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/jpg', 'image/png'];
    if (allowed.includes(file.mimetype.toLowerCase())) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, JPEG, and PNG images are supported.'));
    }
  },
});

async function tryPythonBackend(
  endpointPath: string,
  buffer: Buffer,
  filename: string,
  mimeType: string
): Promise<Record<string, unknown> | null> {
  try {
    const form = new FormData();
    const blob = new Blob([new Uint8Array(buffer)], { type: mimeType });
    form.append('image', blob, filename || 'upload.jpg');

    const response = await fetch(`${PYTHON_BACKEND_URL}${endpointPath}`, {
      method: 'POST',
      body: form,
      signal: AbortSignal.timeout(1800),
    });

    if (!response.ok) {
      return null;
    }
    const json = (await response.json()) as Record<string, unknown>;
    return json;
  } catch {
    return null;
  }
}

const WEATHER_CODE_LABELS: Record<number, string> = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Foggy',
  48: 'Depositing rime fog',
  51: 'Light drizzle',
  53: 'Moderate drizzle',
  55: 'Dense drizzle',
  56: 'Light freezing drizzle',
  57: 'Dense freezing drizzle',
  61: 'Slight rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  66: 'Light freezing rain',
  67: 'Heavy freezing rain',
  71: 'Slight snow',
  73: 'Moderate snow',
  75: 'Heavy snow',
  80: 'Slight rain showers',
  81: 'Moderate rain showers',
  82: 'Violent rain showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm with hail',
  99: 'Heavy thunderstorm with hail',
};

function buildFarmingWeatherGuidance(
  temp: number,
  humidity: number,
  windSpeed: number,
  precipToday: number,
  nextRainProb: number
): string[] {
  const tips: string[] = [];
  if (precipToday > 2 || nextRainProb >= 60) {
    tips.push(
      `Significant rainfall expected (${nextRainProb}% chance). Delay foliar sprays and pause routine irrigation to prevent runoff and root waterlogging.`
    );
  } else {
    tips.push(
      'Low near-term rainfall probability. Schedule drip or root-zone irrigation early in the morning to minimize evaporative loss.'
    );
  }

  if (humidity >= 80) {
    tips.push(
      `High relative humidity (${humidity}%) increases fungal and oomycete pressure (such as potato blight). Scout lower leaves and avoid overhead watering.`
    );
  } else if (humidity <= 35) {
    tips.push(
      `Low humidity (${humidity}%) accelerates transpiration. Monitor young transplants for moisture stress and consider organic mulch.`
    );
  }

  if (windSpeed >= 18) {
    tips.push(
      `Elevated wind speed (${windSpeed} km/h). Avoid spraying crop protection products to prevent drift.`
    );
  }

  if (temp >= 34) {
    tips.push(
      `High daytime heat (${temp}°C). Irrigate before mid-morning and inspect fruiting crops for blossom drop or sunscald.`
    );
  }
  return tips;
}

const LANGUAGE_MAP: Record<string, string> = {
  en: 'English',
  english: 'English',
  kn: 'Kannada (ಕನ್ನಡ)',
  kannada: 'Kannada (ಕನ್ನಡ)',
  hi: 'Hindi (हिन्दी)',
  hindi: 'Hindi (हिन्दी)',
  ta: 'Tamil (தமிழ்)',
  tamil: 'Tamil (தமிழ்)',
};

function formatFriendlyError(error: unknown, fallbackMsg: string): string {
  if (!(error instanceof Error)) return fallbackMsg;
  const raw = error.message || fallbackMsg;
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return 'AI service rate limit reached temporarily. Please wait a moment and try again.';
  }
  if (raw.includes('UNAVAILABLE') || raw.includes('503')) {
    return 'AI service is temporarily busy. Please retry in a few seconds.';
  }
  return raw;
}

async function callWithRetry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient = msg.includes('503') || msg.includes('UNAVAILABLE');
      if (!isTransient || attempt === retries) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 700 * (attempt + 1)));
    }
  }
  throw lastErr;
}

async function searchShopsViaOpenStreetMap(
  category: string,
  locationText: string,
  lat?: number,
  lng?: number
): Promise<{
  summary: string;
  places: Array<{ title: string; uri: string; address?: string }>;
}> {
  let centerLat = lat;
  let centerLng = lng;
  let resolvedLabel = locationText;

  if (centerLat === undefined || centerLng === undefined || Number.isNaN(centerLat) || Number.isNaN(centerLng)) {
    const nomUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
      locationText
    )}&format=json&limit=1`;
    const nomRes = await fetch(nomUrl, {
      headers: { 'User-Agent': 'AgroLensAI/1.0' },
      signal: AbortSignal.timeout(6000),
    });
    if (!nomRes.ok) {
      throw new Error('Unable to geocode the requested location.');
    }
    const nomJson = (await nomRes.json()) as Array<{ lat: string; lon: string; display_name: string }>;
    if (!nomJson.length) {
      return {
        summary: `No location match found for "${locationText}".`,
        places: [],
      };
    }
    centerLat = Number(nomJson[0].lat);
    centerLng = Number(nomJson[0].lon);
    resolvedLabel = nomJson[0].display_name;
  }

  // Query real agricultural, garden, nursery, seed, and hardware/supply points via Overpass
  const radius = 15000;
  const overpassQuery = `
    [out:json][timeout:12];
    (
      node["shop"~"agrarian|garden_centre|farm|hardware|trade|florist"](around:${radius},${centerLat},${centerLng});
      way["shop"~"agrarian|garden_centre|farm|hardware|trade|florist"](around:${radius},${centerLat},${centerLng});
      node["name"~"agro|agri|fertilizer|seed|nursery|kisan|krishi|farm",i](around:${radius},${centerLat},${centerLng});
    );
    out center 18;
  `;

  const ovRes = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'User-Agent': 'AgroLensAI/1.0',
    },
    body: `data=${encodeURIComponent(overpassQuery)}`,
    signal: AbortSignal.timeout(9000),
  }).catch(() => null);

  if (!ovRes || !ovRes.ok) {
    // Fast Nominatim POI fallback when Overpass is busy
    const nomPoiUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
      `${category} ${locationText || ''}`.trim()
    )}&format=json&addressdetails=1&limit=10`;
    const nomPoiRes = await fetch(nomPoiUrl, {
      headers: { 'User-Agent': 'AgroLensAI/1.0' },
      signal: AbortSignal.timeout(6000),
    });
    if (!nomPoiRes.ok) {
      throw new Error('Geospatial directory services are temporarily unavailable. Please try again.');
    }
    const nomPlaces = (await nomPoiRes.json()) as Array<{
      display_name: string;
      name?: string;
      lat: string;
      lon: string;
    }>;
    const mapped = nomPlaces.map((p) => {
      const title = p.name?.trim() || p.display_name.split(',')[0].trim();
      return {
        title,
        address: p.display_name,
        uri: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${title} ${p.lat},${p.lon}`)}`,
      };
    });
    return {
      summary:
        mapped.length > 0
          ? `Showing ${mapped.length} verified listings for ${category} near ${resolvedLabel} from OpenStreetMap.`
          : `No mapped ${category} listings were found near ${resolvedLabel} in OpenStreetMap. Try searching a larger nearby city or district.`,
      places: mapped,
    };
  }

  const ovJson = (await ovRes.json()) as {
    elements?: Array<{
      id: number;
      lat?: number;
      lon?: number;
      center?: { lat: number; lon: number };
      tags?: Record<string, string>;
    }>;
  };

  const elements = ovJson.elements || [];
  const places: Array<{ title: string; uri: string; address?: string }> = [];
  const seenTitles = new Set<string>();

  for (const el of elements) {
    const tags = el.tags || {};
    const name = tags.name?.trim();
    if (!name || seenTitles.has(name.toLowerCase())) continue;
    seenTitles.add(name.toLowerCase());

    const pLat = el.lat ?? el.center?.lat;
    const pLng = el.lon ?? el.center?.lon;
    if (pLat === undefined || pLng === undefined) continue;

    const addrParts = [
      tags['addr:housenumber'],
      tags['addr:street'],
      tags['addr:suburb'],
      tags['addr:city'] || tags['addr:town'] || tags['addr:district'],
      tags['addr:postcode'],
    ].filter(Boolean);

    places.push({
      title: name,
      address: addrParts.length ? addrParts.join(', ') : tags.shop ? `Category: ${tags.shop.replace(/_/g, ' ')}` : undefined,
      uri: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${pLat},${pLng}`)}`,
    });
    if (places.length >= 12) break;
  }

  return {
    summary:
      places.length > 0
        ? `Showing ${places.length} verified agricultural, nursery, and supply listings near ${resolvedLabel} from OpenStreetMap.`
        : `No mapped ${category} listings were found within 15 km of ${resolvedLabel} in OpenStreetMap. Try searching a nearby district center or opening Google Maps directly.`,
    places,
  };
}

async function startServer() {
  const app = express();

  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'AgroLens AI API',
      geminiConfigured: Boolean(getGeminiClient()),
      pythonBackendUrl: PYTHON_BACKEND_URL,
    });
  });

  // Leaf Disease Prediction
  app.post('/api/predict/leaf', (req, res, next) => {
    upload.single('image')(req, res, (err) => {
      if (err) {
        return res.status(400).json({ error: err.message || 'Invalid image upload.' });
      }
      next();
    });
  }, async (req, res) => {
    try {
      const file = req.file;
      if (!file) {
        return res.status(400).json({ error: 'No leaf image file provided. Upload a JPG or PNG image.' });
      }

      const detectedMime = isValidImageMagicBytes(file.buffer);
      if (!detectedMime) {
        return res.status(400).json({ error: 'Invalid file signature. Please upload a genuine JPG or PNG image.' });
      }

      // 1. Try existing Python Flask ML backend if available
      const flaskResult = await tryPythonBackend(
        '/api/predict/leaf',
        file.buffer,
        file.originalname,
        detectedMime
      );

      if (flaskResult) {
        const rawClass = String(
          flaskResult.predictedClass || flaskResult.prediction || flaskResult.class || ''
        ) as LeafClass;
        if (LEAF_CLASS_ORDER.includes(rawClass)) {
          const guidance = LEAF_GUIDANCE[rawClass];
          const confidenceNum = Number(flaskResult.confidence ?? 0);
          const normalizedConfidence = confidenceNum <= 1 ? Math.round(confidenceNum * 1000) / 10 : Math.round(confidenceNum * 10) / 10;
          return res.json({
            scanType: 'leaf',
            predictedClass: rawClass,
            displayLabel: guidance.displayLabel,
            cropOrSubject: guidance.cropOrSubject,
            status: guidance.status,
            confidence: normalizedConfidence,
            engine: 'flask_keras',
            summary: guidance.summary,
            symptoms: guidance.symptoms,
            recommendations: guidance.recommendations,
            preventiveMeasures: guidance.preventiveMeasures,
            cautionNote: guidance.cautionNote,
          });
        }
      }

      // 2. Fallback to real Gemini Vision inference strictly constrained to the trained model classes
      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error:
            'Neither the Python Flask prediction service (127.0.0.1:5002) nor the Gemini AI backend is currently available.',
        });
      }

      const base64Data = file.buffer.toString('base64');
      const response = await callWithRetry(() =>
        ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType: detectedMime,
                  data: base64Data,
                },
              },
              {
                text:
                  'You are a plant pathology image classifier for AgroLens AI. ' +
                  'Examine this uploaded image carefully. ' +
                  'First determine if this image actually shows a plant leaf (specifically bell pepper or potato foliage, or closely related agricultural leaf foliage). ' +
                  'If it is clearly NOT a plant leaf (for example a person, car, building, soil, blank screen, or unrelated object), set isSupportedLeaf to false and explain why in visualObservations. ' +
                  'If it IS a plant leaf, classify it into the single closest class from this exact list: ' +
                  'Pepper__bell___Bacterial_spot, Pepper__bell___healthy, Potato___Early_blight, Potato___Late_blight, Potato___healthy. ' +
                  'Provide an honest confidence percentage between 50 and 99 based on visual clarity and diagnostic symptom match.',
              },
            ],
          },
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                isSupportedLeaf: {
                  type: Type.BOOLEAN,
                  description: 'True only if the image shows plant leaf foliage suitable for bell pepper or potato leaf diagnosis.',
                },
                predictedClass: {
                  type: Type.STRING,
                  enum: LEAF_CLASS_ORDER,
                },
                confidence: {
                  type: Type.NUMBER,
                  description: 'Confidence score from 0 to 100.',
                },
                visualObservations: {
                  type: Type.STRING,
                  description: 'Concise factual description of the visible leaf color, lesions, spots, or reason if unsupported.',
                },
              },
              required: ['isSupportedLeaf', 'predictedClass', 'confidence', 'visualObservations'],
            },
          },
        })
      );

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        isSupportedLeaf?: boolean;
        predictedClass?: LeafClass;
        confidence?: number;
        visualObservations?: string;
      };

      if (!parsed.isSupportedLeaf) {
        return res.status(422).json({
          error:
            parsed.visualObservations ||
            'The uploaded image does not appear to contain a bell pepper or potato leaf. Please upload a clear, close-up crop leaf photo.',
        });
      }

      const predictedClass = LEAF_CLASS_ORDER.includes(parsed.predictedClass as LeafClass)
        ? (parsed.predictedClass as LeafClass)
        : 'Potato___healthy';
      const guidance = LEAF_GUIDANCE[predictedClass];
      const confidence = Math.max(0, Math.min(99.9, Math.round((Number(parsed.confidence) || 80) * 10) / 10));

      return res.json({
        scanType: 'leaf',
        predictedClass,
        displayLabel: guidance.displayLabel,
        cropOrSubject: guidance.cropOrSubject,
        status: guidance.status,
        confidence,
        engine: 'gemini_vision',
        visualObservations: parsed.visualObservations || '',
        summary: guidance.summary,
        symptoms: guidance.symptoms,
        recommendations: guidance.recommendations,
        preventiveMeasures: guidance.preventiveMeasures,
        cautionNote: guidance.cautionNote,
      });
    } catch (error) {
      console.error('Leaf prediction error:', error);
      return res.status(500).json({
        error: formatFriendlyError(error, 'Failed to analyze leaf image.'),
      });
    }
  });

  // Soil Condition Prediction
  app.post('/api/predict/soil', (req, res, next) => {
    upload.single('image')(req, res, (err) => {
      if (err) {
        return res.status(400).json({ error: err.message || 'Invalid image upload.' });
      }
      next();
    });
  }, async (req, res) => {
    try {
      const file = req.file;
      if (!file) {
        return res.status(400).json({ error: 'No soil image file provided. Upload a JPG or PNG image.' });
      }

      const detectedMime = isValidImageMagicBytes(file.buffer);
      if (!detectedMime) {
        return res.status(400).json({ error: 'Invalid file signature. Please upload a genuine JPG or PNG image.' });
      }

      // 1. Try existing Python Flask ML backend if available
      const flaskResult = await tryPythonBackend(
        '/api/predict/soil',
        file.buffer,
        file.originalname,
        detectedMime
      );

      if (flaskResult) {
        const rawClass = String(
          flaskResult.predictedClass || flaskResult.prediction || flaskResult.class || ''
        ).toLowerCase() as SoilClass;
        if (SOIL_CLASS_ORDER.includes(rawClass)) {
          const guidance = SOIL_GUIDANCE[rawClass];
          const confidenceNum = Number(flaskResult.confidence ?? 0);
          const normalizedConfidence = confidenceNum <= 1 ? Math.round(confidenceNum * 1000) / 10 : Math.round(confidenceNum * 10) / 10;
          return res.json({
            scanType: 'soil',
            predictedClass: rawClass,
            displayLabel: guidance.displayLabel,
            cropOrSubject: guidance.cropOrSubject,
            status: guidance.status,
            confidence: normalizedConfidence,
            engine: 'flask_keras',
            summary: guidance.summary,
            symptoms: guidance.symptoms,
            recommendations: guidance.recommendations,
            preventiveMeasures: guidance.preventiveMeasures,
            cautionNote: guidance.cautionNote,
          });
        }
      }

      // 2. Fallback to real Gemini Vision inference strictly constrained to healthy / unhealthy
      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error:
            'Neither the Python Flask soil service (127.0.0.1:5002) nor the Gemini AI backend is currently available.',
        });
      }

      const base64Data = file.buffer.toString('base64');
      const response = await callWithRetry(() =>
        ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType: detectedMime,
                  data: base64Data,
                },
              },
              {
                text:
                  'You are an agricultural soil surface visual classifier for AgroLens AI. ' +
                  'Inspect this image. Determine if it shows agricultural soil, dirt, or field earth. ' +
                  'If it is clearly NOT soil (for example a leaf closeup, indoor screen, person, vehicle), set isSoilImage to false and explain in visualObservations. ' +
                  'If it IS soil, classify its visual condition strictly as either "healthy" (rich organic color, friable crumb aggregation, good texture) or "unhealthy" (crusted, severely cracked, eroded, pale/depleted, compacted, or waterlogged). ' +
                  'Do NOT invent pH numbers, NPK readings, or exact moisture percentages.',
              },
            ],
          },
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                isSoilImage: {
                  type: Type.BOOLEAN,
                  description: 'True only if the uploaded image depicts soil or field earth.',
                },
                predictedClass: {
                  type: Type.STRING,
                  enum: SOIL_CLASS_ORDER,
                },
                confidence: {
                  type: Type.NUMBER,
                  description: 'Confidence score from 0 to 100.',
                },
                visualObservations: {
                  type: Type.STRING,
                  description: 'Factual description of visible soil structure, color, organic residue, or crusting.',
                },
              },
              required: ['isSoilImage', 'predictedClass', 'confidence', 'visualObservations'],
            },
          },
        })
      );

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        isSoilImage?: boolean;
        predictedClass?: SoilClass;
        confidence?: number;
        visualObservations?: string;
      };

      if (!parsed.isSoilImage) {
        return res.status(422).json({
          error:
            parsed.visualObservations ||
            'The uploaded image does not appear to show soil. Please upload a clear close-up photo of agricultural soil.',
        });
      }

      const predictedClass = SOIL_CLASS_ORDER.includes(parsed.predictedClass as SoilClass)
        ? (parsed.predictedClass as SoilClass)
        : 'healthy';
      const guidance = SOIL_GUIDANCE[predictedClass];
      const confidence = Math.max(0, Math.min(99.9, Math.round((Number(parsed.confidence) || 82) * 10) / 10));

      return res.json({
        scanType: 'soil',
        predictedClass,
        displayLabel: guidance.displayLabel,
        cropOrSubject: guidance.cropOrSubject,
        status: guidance.status,
        confidence,
        engine: 'gemini_vision',
        visualObservations: parsed.visualObservations || '',
        summary: guidance.summary,
        symptoms: guidance.symptoms,
        recommendations: guidance.recommendations,
        preventiveMeasures: guidance.preventiveMeasures,
        cautionNote: guidance.cautionNote,
      });
    } catch (error) {
      console.error('Soil prediction error:', error);
      return res.status(500).json({
        error: formatFriendlyError(error, 'Failed to analyze soil image.'),
      });
    }
  });

  // Gemini AI Farming Assistant
  app.post('/api/assistant', async (req, res) => {
    try {
      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error: 'Gemini AI assistant is unavailable because GEMINI_API_KEY is not configured.',
        });
      }

      const { message, language, scanResult, scanType, history } = req.body as {
        message?: string;
        language?: string;
        scanResult?: Record<string, unknown> | null;
        scanType?: string | null;
        history?: Array<{ role: string; text: string }>;
      };

      if (!message || typeof message !== 'string' || !message.trim()) {
        return res.status(400).json({ error: 'Message is required.' });
      }
      if (message.length > 2000) {
        return res.status(400).json({ error: 'Message must be 2000 characters or fewer.' });
      }

      const langKey = (language || 'en').toLowerCase().trim();
      const targetLanguage = LANGUAGE_MAP[langKey] || 'English';

      let scanContextBlock = 'No recent scan result was attached by the user.';
      if (scanResult && typeof scanResult === 'object') {
        scanContextBlock = `Latest user scan (${scanType || scanResult.scanType || 'unknown'}):
- Prediction: ${String(scanResult.displayLabel || scanResult.predictedClass || 'N/A')}
- Raw Model Class: ${String(scanResult.predictedClass || 'N/A')}
- Status: ${String(scanResult.status || 'N/A')}
- Confidence: ${String(scanResult.confidence ?? 'N/A')}%
- Summary: ${String(scanResult.summary || '')}`;
      }

      const systemInstruction = `You are AgroLens AI, a practical, trustworthy agricultural advisor helping farmers with crop diseases, crop health, soil improvement, fertilizers, irrigation, water management, preventive measures, and sustainable agriculture.

CRITICAL RULES:
1. You MUST write your ENTIRE response in ${targetLanguage}. Do not switch back to English if another language was selected (except standard chemical active-ingredient names if helpful in parentheses).
2. Ground your advice in the user's actual question and the attached scan context below if present. NEVER invent scan results, soil pH values, or NPK numbers that were not provided.
3. Keep recommendations clear, structured, actionable, and safe. Avoid unsafe pesticide dosing claims; advise checking local product labels.
4. End every response with a brief, clear disclaimer in ${targetLanguage} stating that AI recommendations are informational and serious crop or soil issues should be verified with a qualified agricultural expert or local extension officer.

${scanContextBlock}`;

      const safeHistory = Array.isArray(history)
        ? history
            .slice(-10)
            .filter((m) => m && typeof m.text === 'string' && m.text.trim())
            .map((m) => ({
              role: m.role === 'assistant' ? 'model' : 'user',
              parts: [{ text: m.text.slice(0, 1500) }],
            }))
        : [];

      const contents = [
        ...safeHistory,
        { role: 'user', parts: [{ text: message.trim() }] },
      ];

      const response = await callWithRetry(() =>
        ai.models.generateContent({
          model: GEMINI_MODEL,
          contents,
          config: {
            systemInstruction,
          },
        })
      );

      const reply = response.text?.trim();
      if (!reply) {
        return res.status(502).json({ error: 'Received an empty response from the AI assistant.' });
      }

      return res.json({
        reply,
        language: targetLanguage,
      });
    } catch (error) {
      console.error('Assistant error:', error);
      return res.status(500).json({
        error: formatFriendlyError(error, 'Assistant request failed.'),
      });
    }
  });

  // Live Weather Insights via Open-Meteo
  app.get('/api/weather', async (req, res) => {
    try {
      const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
      const latParam = req.query.lat ? Number(req.query.lat) : NaN;
      const lonParam = req.query.lon ? Number(req.query.lon) : NaN;

      let latitude: number;
      let longitude: number;
      let locationName = 'Selected Coordinates';
      let region = '';
      let country = '';

      if (!Number.isNaN(latParam) && !Number.isNaN(lonParam)) {
        latitude = latParam;
        longitude = lonParam;
        locationName = q || `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`;
      } else {
        const searchName = q || 'Bengaluru';
        const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          searchName
        )}&count=1&language=en&format=json`;
        const geoRes = await fetch(geoUrl, { signal: AbortSignal.timeout(6000) });
        if (!geoRes.ok) {
          return res.status(502).json({ error: 'Unable to reach weather geocoding service.' });
        }
        const geoJson = (await geoRes.json()) as {
          results?: Array<{
            name: string;
            admin1?: string;
            country?: string;
            latitude: number;
            longitude: number;
          }>;
        };
        const first = geoJson.results?.[0];
        if (!first) {
          return res.status(404).json({ error: `Location "${searchName}" was not found.` });
        }
        latitude = first.latitude;
        longitude = first.longitude;
        locationName = first.name;
        region = first.admin1 || '';
        country = first.country || '';
      }

      const forecastUrl =
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
        `&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_direction_10m` +
        `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,et0_fao_evapotranspiration` +
        `&timezone=auto`;

      const wxRes = await fetch(forecastUrl, { signal: AbortSignal.timeout(6000) });
      if (!wxRes.ok) {
        return res.status(502).json({ error: 'Weather data service returned an error.' });
      }

      const wx = (await wxRes.json()) as {
        current: {
          temperature_2m: number;
          apparent_temperature: number;
          relative_humidity_2m: number;
          wind_speed_10m: number;
          wind_direction_10m: number;
          precipitation: number;
          weather_code: number;
          time: string;
        };
        daily: {
          time: string[];
          weather_code: number[];
          temperature_2m_max: number[];
          temperature_2m_min: number[];
          precipitation_sum: number[];
          precipitation_probability_max: number[];
          et0_fao_evapotranspiration: number[];
        };
      };

      const daily = wx.daily.time.map((date, idx) => {
        const code = wx.daily.weather_code[idx] ?? 0;
        return {
          date,
          weatherCode: code,
          condition: WEATHER_CODE_LABELS[code] || 'Variable conditions',
          tempMax: wx.daily.temperature_2m_max[idx] ?? 0,
          tempMin: wx.daily.temperature_2m_min[idx] ?? 0,
          precipitationSum: wx.daily.precipitation_sum[idx] ?? 0,
          precipitationProb: wx.daily.precipitation_probability_max[idx] ?? 0,
          evapotranspiration: wx.daily.et0_fao_evapotranspiration[idx] ?? 0,
        };
      });

      const currentCode = wx.current.weather_code ?? 0;
      const guidance = buildFarmingWeatherGuidance(
        wx.current.temperature_2m,
        wx.current.relative_humidity_2m,
        wx.current.wind_speed_10m,
        wx.current.precipitation,
        daily[0]?.precipitationProb ?? 0
      );

      return res.json({
        location: {
          name: locationName,
          region,
          country,
          latitude,
          longitude,
        },
        current: {
          temperature: wx.current.temperature_2m,
          apparentTemperature: wx.current.apparent_temperature,
          humidity: wx.current.relative_humidity_2m,
          windSpeed: wx.current.wind_speed_10m,
          windDirection: wx.current.wind_direction_10m,
          precipitation: wx.current.precipitation,
          weatherCode: currentCode,
          condition: WEATHER_CODE_LABELS[currentCode] || 'Variable conditions',
          observedAt: wx.current.time,
        },
        daily,
        guidance,
      });
    } catch (error) {
      console.error('Weather API error:', error);
      return res.status(502).json({
        error:
          error instanceof Error
            ? `Failed to fetch live weather data: ${error.message}`
            : 'Weather service unavailable.',
      });
    }
  });

  // Nearby Agriculture Shops via Gemini Google Maps Grounding (with OpenStreetMap Overpass fallback)
  app.post('/api/shops', async (req, res) => {
    try {
      const { category, locationText, lat, lng } = req.body as {
        category?: string;
        locationText?: string;
        lat?: number;
        lng?: number;
      };

      const cleanCategory = (category || 'agriculture supply store, fertilizer and seed shop').trim().slice(0, 120);
      const cleanLocation = (locationText || '').trim().slice(0, 120);

      const hasCoords = typeof lat === 'number' && typeof lng === 'number' && !Number.isNaN(lat) && !Number.isNaN(lng);
      if (!hasCoords && !cleanLocation) {
        return res.status(400).json({
          error: 'Please enter a city/region or allow browser location access to search nearby agriculture shops.',
        });
      }

      const queryUsed = cleanLocation ? `${cleanCategory} · ${cleanLocation}` : cleanCategory;
      const ai = getGeminiClient();

      if (ai) {
        try {
          const prompt = hasCoords
            ? `Find real nearby ${cleanCategory} near coordinates (${lat}, ${lng})${cleanLocation ? ` around ${cleanLocation}` : ''}. List only verified places found via Google Maps with their names and context. Do not invent addresses or phone numbers.`
            : `Find real ${cleanCategory} in or near ${cleanLocation}. List only verified places found via Google Maps with their names and context. Do not invent addresses or phone numbers.`;

          const config: Record<string, unknown> = {
            tools: [{ googleMaps: {} }],
          };
          if (hasCoords) {
            config.toolConfig = {
              retrievalConfig: {
                latLng: {
                  latitude: lat,
                  longitude: lng,
                },
              },
            };
          }

          const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: prompt,
            config,
          });

          const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
          const places: Array<{
            title: string;
            uri: string;
            placeId?: string;
            reviewSnippets?: string[];
          }> = [];

          const seen = new Set<string>();
          for (const chunk of chunks) {
            const mapsInfo = (chunk as { maps?: { uri?: string; title?: string; placeId?: string; placeAnswerSources?: { reviewSnippets?: Array<{ content?: string }> } } }).maps;
            if (mapsInfo?.uri && mapsInfo?.title && !seen.has(mapsInfo.uri)) {
              seen.add(mapsInfo.uri);
              const snippets = mapsInfo.placeAnswerSources?.reviewSnippets
                ?.map((r) => r.content)
                .filter((s): s is string => Boolean(s))
                .slice(0, 2);
              places.push({
                title: mapsInfo.title,
                uri: mapsInfo.uri,
                placeId: mapsInfo.placeId,
                reviewSnippets: snippets,
              });
            }
          }

          if (places.length > 0 || response.text?.trim()) {
            return res.json({
              summary: response.text?.trim() || '',
              places,
              queryUsed,
            });
          }
        } catch (mapsErr) {
          console.warn('Gemini Maps Grounding fallback to OpenStreetMap:', mapsErr instanceof Error ? mapsErr.message : mapsErr);
        }
      }

      // Real geospatial directory fallback via OpenStreetMap Nominatim + Overpass
      const osmResult = await searchShopsViaOpenStreetMap(cleanCategory, cleanLocation, lat, lng);
      return res.json({
        summary: osmResult.summary,
        places: osmResult.places,
        queryUsed,
      });
    } catch (error) {
      console.error('Nearby shops search error:', error);
      return res.status(500).json({
        error: formatFriendlyError(error, 'Unable to search nearby agriculture shops.'),
      });
    }
  });

  // Vite Dev Middleware or Static Production Build
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AgroLens AI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
