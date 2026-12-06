export type LanguageCode = 'en' | 'kn' | 'hi' | 'ta';

export type NavSection =
  | 'overview'
  | 'crop-scanner'
  | 'soil-analysis'
  | 'assistant'
  | 'weather'
  | 'shops'
  | 'history'
  | 'reports'
  | 'calendar'
  | 'settings';

export type LeafClass =
  | 'Pepper__bell___Bacterial_spot'
  | 'Pepper__bell___healthy'
  | 'Potato___Early_blight'
  | 'Potato___Late_blight'
  | 'Potato___healthy';

export type SoilClass = 'healthy' | 'unhealthy';

export interface FarmerProfile {
  uid: string;
  displayName: string;
  email: string;
  farmName?: string;
  locationName?: string;
  preferredLanguage: LanguageCode;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ScanRecord {
  id: string;
  userId: string;
  scanType: 'leaf' | 'soil';
  predictedClass: string;
  displayLabel: string;
  status: 'healthy' | 'unhealthy';
  confidence: number;
  engine: string;
  summary: string;
  symptoms: string[];
  recommendations: string[];
  preventiveMeasures: string[];
  cautionNote?: string;
  imageThumbnail?: string;
  createdAt: string;
}

export type TaskCategory =
  | 'irrigation'
  | 'fertilizing'
  | 'scouting'
  | 'harvest'
  | 'soil_care'
  | 'general';

export interface CalendarTask {
  id: string;
  userId: string;
  title: string;
  taskDate: string;
  category: TaskCategory;
  description: string;
  completed: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export interface WeatherForecastDay {
  date: string;
  weatherCode: number;
  condition: string;
  tempMax: number;
  tempMin: number;
  precipitationSum: number;
  precipitationProb: number;
  evapotranspiration: number;
}

export interface WeatherData {
  location: {
    name: string;
    region?: string;
    country?: string;
    latitude: number;
    longitude: number;
  };
  current: {
    temperature: number;
    apparentTemperature: number;
    humidity: number;
    windSpeed: number;
    windDirection: number;
    precipitation: number;
    weatherCode: number;
    condition: string;
    observedAt: string;
  };
  daily: WeatherForecastDay[];
  guidance: string[];
}

export interface GroundedShopPlace {
  title: string;
  uri: string;
  address?: string;
  placeId?: string;
  reviewSnippets?: string[];
}

export interface ShopSearchResponse {
  summary: string;
  places: GroundedShopPlace[];
  queryUsed: string;
}
