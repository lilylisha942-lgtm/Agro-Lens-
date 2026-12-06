import type { LanguageCode, NavSection } from '../types';

export interface TranslationBundle {
  brandName: string;
  tagline: string;
  languageLabel: string;
  nav: Record<NavSection, string> & { logout: string };
  auth: {
    heroTitle: string;
    heroSubtitle: string;
    heroPoints: string[];
    signInHeading: string;
    signUpHeading: string;
    resetHeading: string;
    signInSub: string;
    signUpSub: string;
    resetSub: string;
    nameLabel: string;
    emailLabel: string;
    passwordLabel: string;
    signInBtn: string;
    signUpBtn: string;
    resetBtn: string;
    googleBtn: string;
    forgotLink: string;
    backToSignIn: string;
    switchToSignUp: string;
    switchToSignIn: string;
    resetSent: string;
    orDivider: string;
  };
  overview: {
    welcomePrefix: string;
    heroHeadline: string;
    heroDescription: string;
    heroCta: string;
    totalCropScans: string;
    totalSoilScans: string;
    healthyResults: string;
    unhealthyResults: string;
    quickActionsTitle: string;
    scanLeafAction: string;
    scanSoilAction: string;
    askAssistantAction: string;
    openCalendarAction: string;
    recentScansTitle: string;
    recentReportsTitle: string;
    weatherSummaryTitle: string;
    assistantShortcutTitle: string;
    assistantShortcutDesc: string;
    viewAll: string;
    noScansYet: string;
  };
  scanner: {
    cropTitle: string;
    cropSubtitle: string;
    soilTitle: string;
    soilSubtitle: string;
    supportedClassesLabel: string;
    uploadPrompt: string;
    uploadHint: string;
    analyzeLeafBtn: string;
    analyzeSoilBtn: string;
    analyzing: string;
    clearBtn: string;
    predictionHeading: string;
    confidenceLabel: string;
    statusHealthy: string;
    statusUnhealthy: string;
    symptomsHeading: string;
    recommendationsHeading: string;
    preventiveHeading: string;
    downloadPdfBtn: string;
    askAiAboutScan: string;
    savedNotice: string;
  };
  assistant: {
    title: string;
    subtitle: string;
    contextLabel: string;
    noContext: string;
    inputPlaceholder: string;
    sendBtn: string;
    voiceStart: string;
    voiceStop: string;
    voiceUnsupported: string;
    speakReply: string;
    stopSpeech: string;
    disclaimer: string;
    quickPrompts: string[];
  };
  weather: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    searchBtn: string;
    useMyLocation: string;
    tempLabel: string;
    humidityLabel: string;
    windLabel: string;
    precipLabel: string;
    guidanceTitle: string;
    forecastTitle: string;
    loading: string;
    retry: string;
  };
  shops: {
    title: string;
    subtitle: string;
    locationPlaceholder: string;
    searchBtn: string;
    useMyLocation: string;
    categories: {
      fertilizer: string;
      seeds: string;
      equipment: string;
      nursery: string;
      general: string;
    };
    openInMaps: string;
    noResults: string;
  };
  history: {
    title: string;
    subtitle: string;
    filterAll: string;
    filterLeaf: string;
    filterSoil: string;
    viewDetails: string;
    deleteBtn: string;
    confirmDelete: string;
    empty: string;
  };
  reports: {
    title: string;
    subtitle: string;
    downloadBtn: string;
    empty: string;
  };
  calendar: {
    title: string;
    subtitle: string;
    addTaskBtn: string;
    titleLabel: string;
    dateLabel: string;
    categoryLabel: string;
    descLabel: string;
    saveTask: string;
    cancel: string;
    upcomingTitle: string;
    completedTitle: string;
    empty: string;
  };
  settings: {
    title: string;
    subtitle: string;
    profileSection: string;
    nameLabel: string;
    emailLabel: string;
    farmLabel: string;
    locationLabel: string;
    languageLabel: string;
    saveBtn: string;
    savedToast: string;
    appInfoTitle: string;
    logoutBtn: string;
  };
}

export const LANGUAGE_OPTIONS: { code: LanguageCode; nativeLabel: string; englishName: string; speechLocale: string }[] = [
  { code: 'en', nativeLabel: 'English', englishName: 'English', speechLocale: 'en-US' },
  { code: 'kn', nativeLabel: 'ಕನ್ನಡ', englishName: 'Kannada', speechLocale: 'kn-IN' },
  { code: 'hi', nativeLabel: 'हिन्दी', englishName: 'Hindi', speechLocale: 'hi-IN' },
  { code: 'ta', nativeLabel: 'தமிழ்', englishName: 'Tamil', speechLocale: 'ta-IN' },
];

export const TRANSLATIONS: Record<LanguageCode, TranslationBundle> = {
  en: {
    brandName: 'AgroLens AI',
    tagline: 'Intelligence for Agriculture.',
    languageLabel: 'Language',
    nav: {
      overview: 'Overview',
      'crop-scanner': 'Crop Disease Scanner',
      'soil-analysis': 'Soil Analysis',
      assistant: 'AI Farming Assistant',
      weather: 'Weather Insights',
      shops: 'Nearby Agriculture Shops',
      history: 'Scan History',
      reports: 'Reports',
      calendar: 'Farming Calendar',
      settings: 'Settings',
      logout: 'Logout',
    },
    auth: {
      heroTitle: 'Precision crop intelligence, rooted in agronomic science.',
      heroSubtitle:
        'Screen bell pepper and potato leaves, inspect soil surface health, consult a multilingual AI advisor, and track field weather in one serene workspace.',
      heroPoints: [
        'Leaf pathology & soil condition image diagnostics',
        'Multilingual Gemini agricultural advisory with voice support',
        'Live weather guidance, nearby suppliers & PDF field reports',
      ],
      signInHeading: 'Welcome back',
      signUpHeading: 'Create your farm account',
      resetHeading: 'Reset your password',
      signInSub: 'Sign in to access your field scans, reports, and agronomic calendar.',
      signUpSub: 'Start preserving crop and soil diagnostics in your private cloud workspace.',
      resetSub: 'Enter your account email to receive a password reset link.',
      nameLabel: 'Full Name',
      emailLabel: 'Email Address',
      passwordLabel: 'Password',
      signInBtn: 'Sign In',
      signUpBtn: 'Create Account',
      resetBtn: 'Send Reset Email',
      googleBtn: 'Continue with Google',
      forgotLink: 'Forgot password?',
      backToSignIn: 'Back to sign in',
      switchToSignUp: 'New to AgroLens AI? Create an account',
      switchToSignIn: 'Already have an account? Sign in',
      resetSent: 'Password reset link sent. Please check your inbox.',
      orDivider: 'or continue with email',
    },
    overview: {
      welcomePrefix: 'Good day,',
      heroHeadline: 'Cultivate clarity across every field block.',
      heroDescription:
        'Analyze leaf symptoms, evaluate soil structure, and translate diagnostics into clear daily field actions.',
      heroCta: 'Launch Crop Scanner',
      totalCropScans: 'Total Crop Scans',
      totalSoilScans: 'Total Soil Scans',
      healthyResults: 'Healthy Results',
      unhealthyResults: 'Attention Needed',
      quickActionsTitle: 'Quick Actions',
      scanLeafAction: 'Scan Crop Leaf',
      scanSoilAction: 'Analyze Soil',
      askAssistantAction: 'Ask AI Advisor',
      openCalendarAction: 'Farming Calendar',
      recentScansTitle: 'Recent Scan History',
      recentReportsTitle: 'Recent Reports',
      weatherSummaryTitle: 'Live Field Weather',
      assistantShortcutTitle: 'AI Farming Assistant',
      assistantShortcutDesc: 'Ask about disease prevention, irrigation timing, or soil care in 4 languages.',
      viewAll: 'View all',
      noScansYet: 'No scans recorded yet. Run your first crop leaf or soil diagnostic to populate insights.',
    },
    scanner: {
      cropTitle: 'Crop Disease Scanner',
      cropSubtitle: 'Upload a bell pepper or potato leaf photo (JPG or PNG, up to 8 MB) for pathology classification.',
      soilTitle: 'Soil Condition Analysis',
      soilSubtitle: 'Upload a clear surface photo of agricultural soil (JPG or PNG, up to 8 MB) for condition screening.',
      supportedClassesLabel: 'Supported Model Classes',
      uploadPrompt: 'Select or drop a field photograph',
      uploadHint: 'JPG, JPEG, or PNG · Maximum 8 MB',
      analyzeLeafBtn: 'Analyze Leaf Health',
      analyzeSoilBtn: 'Analyze Soil Condition',
      analyzing: 'Analyzing image...',
      clearBtn: 'Clear Image',
      predictionHeading: 'Diagnostic Result',
      confidenceLabel: 'Model Confidence',
      statusHealthy: 'Healthy',
      statusUnhealthy: 'Unhealthy',
      symptomsHeading: 'Observed & Typical Indicators',
      recommendationsHeading: 'Recommended Field Actions',
      preventiveHeading: 'Preventive Measures',
      downloadPdfBtn: 'Download PDF Report',
      askAiAboutScan: 'Discuss with AI Assistant',
      savedNotice: 'Saved to Scan History',
    },
    assistant: {
      title: 'AI Farming Assistant',
      subtitle: 'Context-aware agronomic guidance powered by Gemini in English, Kannada, Hindi, and Tamil.',
      contextLabel: 'Attached Scan Context',
      noContext: 'No recent scan attached — general agronomic mode active.',
      inputPlaceholder: 'Ask about leaf blight, irrigation scheduling, composting, or crop care...',
      sendBtn: 'Send',
      voiceStart: 'Start Voice Input',
      voiceStop: 'Stop Listening',
      voiceUnsupported: 'Voice recognition is not supported in this browser.',
      speakReply: 'Listen',
      stopSpeech: 'Stop Audio',
      disclaimer:
        'AI recommendations are informational only. Consult a qualified agronomist or local agricultural extension officer for critical crop decisions.',
      quickPrompts: [
        'How should I manage irrigation to reduce fungal leaf spots?',
        'What organic steps improve compacted or pale agricultural soil?',
        'Explain preventive practices for potato early and late blight.',
      ],
    },
    weather: {
      title: 'Weather Insights',
      subtitle: 'Real-time conditions, 7-day forecast, and practical irrigation & spraying guidance.',
      searchPlaceholder: 'Search town, district, or city (e.g., Bengaluru, Nashik)...',
      searchBtn: 'Check Weather',
      useMyLocation: 'Use My Location',
      tempLabel: 'Temperature',
      humidityLabel: 'Humidity',
      windLabel: 'Wind Speed',
      precipLabel: 'Precipitation',
      guidanceTitle: 'Agricultural Weather Guidance',
      forecastTitle: '7-Day Field Forecast',
      loading: 'Fetching live weather conditions...',
      retry: 'Retry',
    },
    shops: {
      title: 'Nearby Agriculture Shops',
      subtitle: 'Locate verified fertilizer dealers, seed stores, nurseries, and equipment suppliers via Google Maps.',
      locationPlaceholder: 'Enter town, district, or PIN/postal area...',
      searchBtn: 'Search Shops',
      useMyLocation: 'Use My Location',
      categories: {
        fertilizer: 'Fertilizer Shops',
        seeds: 'Seed Stores',
        equipment: 'Farm Equipment',
        nursery: 'Plant Nurseries',
        general: 'Agri Supply Stores',
      },
      openInMaps: 'Open in Google Maps',
      noResults: 'Search a location or allow GPS access to view verified agricultural suppliers nearby.',
    },
    history: {
      title: 'Scan History',
      subtitle: 'Persistent cloud log of your crop leaf and soil diagnostics stored in your account.',
      filterAll: 'All Scans',
      filterLeaf: 'Crop Leaves',
      filterSoil: 'Soil Samples',
      viewDetails: 'View Details',
      deleteBtn: 'Delete',
      confirmDelete: 'Delete this scan record permanently?',
      empty: 'No scan records match this filter yet.',
    },
    reports: {
      title: 'Diagnostic PDF Reports',
      subtitle: 'Generate and download structured field reports for records, cooperatives, or agronomic advisors.',
      downloadBtn: 'Download PDF',
      empty: 'Complete a crop leaf or soil scan first to generate downloadable PDF reports.',
    },
    calendar: {
      title: 'Farming Calendar',
      subtitle: 'Schedule and track irrigation, fertilizing, field scouting, and soil care tasks.',
      addTaskBtn: 'Add Task',
      titleLabel: 'Task Title',
      dateLabel: 'Scheduled Date',
      categoryLabel: 'Category',
      descLabel: 'Notes & Instructions',
      saveTask: 'Save Task',
      cancel: 'Cancel',
      upcomingTitle: 'Upcoming Field Tasks',
      completedTitle: 'Completed Tasks',
      empty: 'No tasks scheduled yet. Add your next field task above.',
    },
    settings: {
      title: 'Settings & Profile',
      subtitle: 'Manage your farmer profile, preferred language, and account session.',
      profileSection: 'Farmer Profile',
      nameLabel: 'Farmer Name',
      emailLabel: 'Account Email',
      farmLabel: 'Farm / Block Name',
      locationLabel: 'Default Weather & Field Location',
      languageLabel: 'Preferred Interface & AI Language',
      saveBtn: 'Save Changes',
      savedToast: 'Profile settings saved.',
      appInfoTitle: 'Platform Information',
      logoutBtn: 'Sign Out of AgroLens AI',
    },
  },
  kn: {
    brandName: 'AgroLens AI',
    tagline: 'ಕೃಷಿಗಾಗಿ ಬುದ್ಧಿವಂತ ತಂತ್ರಜ್ಞಾನ.',
    languageLabel: 'ಭಾಷೆ',
    nav: {
      overview: 'ಅವಲೋಕನ',
      'crop-scanner': 'ಬೆಳೆ ರೋಗ ಸ್ಕ್ಯಾನರ್',
      'soil-analysis': 'ಮಣ್ಣಿನ ವಿಶ್ಲೇಷಣೆ',
      assistant: 'AI ಕೃಷಿ ಸಹಾಯಕ',
      weather: 'ಹವಾಮಾನ ಮಾಹಿತಿ',
      shops: 'ಹತ್ತಿರದ ಕೃಷಿ ಅಂಗಡಿಗಳು',
      history: 'ಸ್ಕ್ಯಾನ್ ಇತಿಹಾಸ',
      reports: 'ವರದಿಗಳು',
      calendar: 'ಕೃಷಿ ಕ್ಯಾಲೆಂಡರ್',
      settings: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
      logout: 'ಲಾಗ್ ಔಟ್',
    },
    auth: {
      heroTitle: 'ಕೃಷಿ ವಿಜ್ಞಾನದ ಆಧಾರದ ಮೇಲೆ ನಿಖರ ಬೆಳೆ ವಿಶ್ಲೇಷಣೆ.',
      heroSubtitle:
        'ಮೆಣಸಿನಕಾಯಿ ಮತ್ತು ಆಲೂಗಡ್ಡೆ ಎಲೆಗಳ ರೋಗ ತಪಾಸಣೆ, ಮಣ್ಣಿನ ಸ್ಥಿತಿ ಪರಿಶೀಲನೆ, ಬಹುಭಾಷಾ AI ಸಲಹೆ ಹಾಗೂ ಹವಾಮಾನ ಮಾಹಿತಿಯನ್ನು ಒಂದೇ ವೇದಿಕೆಯಲ್ಲಿ ಪಡೆಯಿರಿ.',
      heroPoints: [
        'ಎಲೆ ರೋಗ ಮತ್ತು ಮಣ್ಣಿನ ಸ್ಥಿತಿಯ AI ಚಿತ್ರ ವಿಶ್ಲೇಷಣೆ',
        'ಧ್ವನಿ ಸೌಲಭ್ಯದೊಂದಿಗೆ ಬಹುಭಾಷಾ Gemini ಕೃಷಿ ಮಾರ್ಗದರ್ಶನ',
        'ಲೈವ್ ಹವಾಮಾನ, ಹತ್ತಿರದ ಅಂಗಡಿಗಳು ಮತ್ತು PDF ವರದಿಗಳು',
      ],
      signInHeading: 'ಮತ್ತೆ ಸ್ವಾಗತ',
      signUpHeading: 'ನಿಮ್ಮ ಕೃಷಿ ಖಾತೆ ರಚಿಸಿ',
      resetHeading: 'ಪಾಸ್‌ವರ್ಡ್ ಮರುಹೊಂದಿಸಿ',
      signInSub: 'ನಿಮ್ಮ ಸ್ಕ್ಯಾನ್ ವರದಿಗಳು ಮತ್ತು ಕೃಷಿ ಕ್ಯಾಲೆಂಡರ್ ಪ್ರವೇಶಿಸಲು ಸೈನ್ ಇನ್ ಮಾಡಿ.',
      signUpSub: 'ನಿಮ್ಮ ಖಾಸಗಿ ಕ್ಲೌಡ್ ಖಾತೆಯಲ್ಲಿ ಬೆಳೆ ಮತ್ತು ಮಣ್ಣಿನ ದಾಖಲೆಗಳನ್ನು ಉಳಿಸಿ.',
      resetSub: 'ಪಾಸ್‌ವರ್ಡ್ ಮರುಹೊಂದಿಸುವ ಲಿಂಕ್ ಪಡೆಯಲು ನಿಮ್ಮ ಇಮೇಲ್ ನಮೂದಿಸಿ.',
      nameLabel: 'ಪೂರ್ಣ ಹೆಸರು',
      emailLabel: 'ಇಮೇಲ್ ವಿಳಾಸ',
      passwordLabel: 'ಪಾಸ್‌ವರ್ಡ್',
      signInBtn: 'ಸೈನ್ ಇನ್',
      signUpBtn: 'ಖಾತೆ ರಚಿಸಿ',
      resetBtn: 'ರೀಸೆಟ್ ಲಿಂಕ್ ಕಳುಹಿಸಿ',
      googleBtn: 'Google ಮೂಲಕ ಮುಂದುವರಿಯಿರಿ',
      forgotLink: 'ಪಾಸ್‌ವರ್ಡ್ ಮರೆತಿದ್ದೀರಾ?',
      backToSignIn: 'ಸೈನ್ ಇನ್‌ಗೆ ಹಿಂತಿರುಗಿ',
      switchToSignUp: 'ಹೊಸಬರೇ? ಖಾತೆ ರಚಿಸಿ',
      switchToSignIn: 'ಈಗಾಗಲೇ ಖಾತೆ ಇದೆಯೇ? ಸೈನ್ ಇನ್ ಮಾಡಿ',
      resetSent: 'ಪಾಸ್‌ವರ್ಡ್ ಮರುಹೊಂದಿಸುವ ಲಿಂಕ್ ಕಳುಹಿಸಲಾಗಿದೆ.',
      orDivider: 'ಅಥವಾ ಇಮೇಲ್ ಮೂಲಕ',
    },
    overview: {
      welcomePrefix: 'ನಮಸ್ಕಾರ,',
      heroHeadline: 'ಪ್ರತಿ ಹೊಲಕ್ಕೂ ಸ್ಪಷ್ಟ ಕೃಷಿ ಮಾರ್ಗದರ್ಶನ.',
      heroDescription: 'ಎಲೆಗಳ ರೋಗ ಲಕ್ಷಣಗಳನ್ನು ಪರಿಶೀಲಿಸಿ, ಮಣ್ಣಿನ ಗುಣಮಟ್ಟ ತಿಳಿಯಿರಿ ಮತ್ತು ದೈನಂದಿನ ಕೃಷಿ ನಿರ್ಧಾರಗಳನ್ನು ತೆಗೆದುಕೊಳ್ಳಿ.',
      heroCta: 'ಬೆಳೆ ಸ್ಕ್ಯಾನರ್ ತೆರೆಯಿರಿ',
      totalCropScans: 'ಒಟ್ಟು ಬೆಳೆ ಸ್ಕ್ಯಾನ್‌ಗಳು',
      totalSoilScans: 'ಒಟ್ಟು ಮಣ್ಣು ಸ್ಕ್ಯಾನ್‌ಗಳು',
      healthyResults: 'ಆರೋಗ್ಯಕರ ಫಲಿತಾಂಶಗಳು',
      unhealthyResults: 'ಗಮನ ಅಗತ್ಯವಿರುವವು',
      quickActionsTitle: 'ತ್ವರಿತ ಕ್ರಿಯೆಗಳು',
      scanLeafAction: 'ಎಲೆ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ',
      scanSoilAction: 'ಮಣ್ಣು ವಿಶ್ಲೇಷಿಸಿ',
      askAssistantAction: 'AI ಸಲಹೆಗಾರ',
      openCalendarAction: 'ಕೃಷಿ ಕ್ಯಾಲೆಂಡರ್',
      recentScansTitle: 'ಇತ್ತೀಚಿನ ಸ್ಕ್ಯಾನ್ ಇತಿಹಾಸ',
      recentReportsTitle: 'ಇತ್ತೀಚಿನ ವರದಿಗಳು',
      weatherSummaryTitle: 'ಪ್ರಸ್ತುತ ಹವಾಮಾನ',
      assistantShortcutTitle: 'AI ಕೃಷಿ ಸಹಾಯಕ',
      assistantShortcutDesc: 'ಬೆಳೆ ರೋಗ ತಡೆಗಟ್ಟುವಿಕೆ, ನೀರಾವರಿ ಮತ್ತು ಮಣ್ಣಿನ ಆರೈಕೆ ಬಗ್ಗೆ ಪ್ರಶ್ನೆ ಕೇಳಿ.',
      viewAll: 'ಎಲ್ಲಾ ನೋಡಿ',
      noScansYet: 'ಇನ್ನೂ ಯಾವುದೇ ಸ್ಕ್ಯಾನ್ ದಾಖಲಾಗಿಲ್ಲ. ಪ್ರಾರಂಭಿಸಲು ಎಲೆ ಅಥವಾ ಮಣ್ಣಿನ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ.',
    },
    scanner: {
      cropTitle: 'ಬೆಳೆ ರೋಗ ಸ್ಕ್ಯಾನರ್',
      cropSubtitle: 'ದೊಡ್ಡ ಮೆಣಸಿನಕಾಯಿ ಅಥವಾ ಆಲೂಗಡ್ಡೆ ಎಲೆಯ ಚಿತ್ರವನ್ನು (JPG/PNG, ಗರಿಷ್ಠ 8 MB) ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.',
      soilTitle: 'ಮಣ್ಣಿನ ಸ್ಥಿತಿ ವಿಶ್ಲೇಷಣೆ',
      soilSubtitle: 'ಕೃಷಿ ಮಣ್ಣಿನ ಸ್ಪಷ್ಟ ಚಿತ್ರವನ್ನು (JPG/PNG, ಗರಿಷ್ಠ 8 MB) ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.',
      supportedClassesLabel: 'ಬೆಂಬಲಿತ ಮಾದರಿ ವರ್ಗಗಳು',
      uploadPrompt: 'ಹೊಲದ ಚಿತ್ರವನ್ನು ಆಯ್ಕೆಮಾಡಿ ಅಥವಾ ಇಲ್ಲಿ ಬಿಡಿ',
      uploadHint: 'JPG, JPEG ಅಥವಾ PNG · ಗರಿಷ್ಠ 8 MB',
      analyzeLeafBtn: 'ಎಲೆ ಆರೋಗ್ಯ ವಿಶ್ಲೇಷಿಸಿ',
      analyzeSoilBtn: 'ಮಣ್ಣಿನ ಸ್ಥಿತಿ ವಿಶ್ಲೇಷಿಸಿ',
      analyzing: 'ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ...',
      clearBtn: 'ತೆರವುಗೊಳಿಸಿ',
      predictionHeading: 'ತಪಾಸಣೆ ಫಲಿತಾಂಶ',
      confidenceLabel: 'ವಿಶ್ವಾಸಾರ್ಹತೆ',
      statusHealthy: 'ಆರೋಗ್ಯಕರ',
      statusUnhealthy: 'ಅನಾರೋಗ್ಯಕರ',
      symptomsHeading: 'ಲಕ್ಷಣಗಳು ಮತ್ತು ಸೂಚನೆಗಳು',
      recommendationsHeading: 'ಶಿಫಾರಸು ಮಾಡಿದ ಕ್ರಮಗಳು',
      preventiveHeading: 'ತಡೆಗಟ್ಟುವ ಕ್ರಮಗಳು',
      downloadPdfBtn: 'PDF ವರದಿ ಡೌನ್‌ಲೋಡ್',
      askAiAboutScan: 'AI ಸಹಾಯಕರೊಂದಿಗೆ ಚರ್ಚಿಸಿ',
      savedNotice: 'ಸ್ಕ್ಯಾನ್ ಇತಿಹಾಸದಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ',
    },
    assistant: {
      title: 'AI ಕೃಷಿ ಸಹಾಯಕ',
      subtitle: 'ಕನ್ನಡ, ಇಂಗ್ಲಿಷ್, ಹಿಂದಿ ಮತ್ತು ತಮಿಳು ಭಾಷೆಗಳಲ್ಲಿ Gemini ಕೃಷಿ ಮಾರ್ಗದರ್ಶನ.',
      contextLabel: 'ಸಂಪರ್ಕಿತ ಸ್ಕ್ಯಾನ್ ಮಾಹಿತಿ',
      noContext: 'ಇತ್ತೀಚಿನ ಸ್ಕ್ಯಾನ್ ಆಯ್ಕೆಯಾಗಿಲ್ಲ — ಸಾಮಾನ್ಯ ಕೃಷಿ ಮೋಡ್ ಸಕ್ರಿಯವಾಗಿದೆ.',
      inputPlaceholder: 'ಬೆಳೆ ರೋಗ, ನೀರಾವರಿ, ಗೊಬ್ಬರ ಅಥವಾ ಮಣ್ಣಿನ ಬಗ್ಗೆ ಕೇಳಿ...',
      sendBtn: 'ಕಳುಹಿಸಿ',
      voiceStart: 'ಧ್ವನಿ ಇನ್‌ಪುಟ್ ಪ್ರಾರಂಭಿಸಿ',
      voiceStop: 'ಕೇಳುವುದನ್ನು ನಿಲ್ಲಿಸಿ',
      voiceUnsupported: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ಬೆಂಬಲಿತವಾಗಿಲ್ಲ.',
      speakReply: 'ಕೇಳಿ',
      stopSpeech: 'ಧ್ವನಿ ನಿಲ್ಲಿಸಿ',
      disclaimer: 'AI ಸಲಹೆಗಳು ಮಾಹಿತಿಗಾಗಿ ಮಾತ್ರ. ಗಂಭೀರ ಬೆಳೆ ಸಮಸ್ಯೆಗಳಿಗೆ ಕೃಷಿ ತಜ್ಞರನ್ನು ಸಂಪರ್ಕಿಸಿ.',
      quickPrompts: [
        'ಎಲೆ ಚುಕ್ಕೆ ರೋಗ ತಡೆಯಲು ನೀರಾವರಿಯನ್ನು ಹೇಗೆ ನಿರ್ವಹಿಸಬೇಕು?',
        'ಮಣ್ಣಿನ ಫಲವತ್ತತೆಯನ್ನು ಸಾವಯವ ರೀತಿಯಲ್ಲಿ ಹೇಗೆ ಹೆಚ್ಚಿಸುವುದು?',
        'ಆಲೂಗಡ್ಡೆ ಬ್ಲೈಟ್ ರೋಗ ತಡೆಗಟ್ಟುವ ಕ್ರಮಗಳು ಯಾವುವು?',
      ],
    },
    weather: {
      title: 'ಹವಾಮಾನ ಮಾಹಿತಿ',
      subtitle: 'ಲೈವ್ ಹವಾಮಾನ, 7-ದಿನದ ಮುನ್ಸೂಚನೆ ಮತ್ತು ಕೃಷಿ ನೀರಾವರಿ ಮಾರ್ಗದರ್ಶನ.',
      searchPlaceholder: 'ನಗರ ಅಥವಾ ತಾಲ್ಲೂಕು ಹೆಸರನ್ನು ಹುಡುಕಿ...',
      searchBtn: 'ಹವಾಮಾನ ನೋಡಿ',
      useMyLocation: 'ನನ್ನ ಸ್ಥಳ ಬಳಸಿ',
      tempLabel: 'ತಾಪಮಾನ',
      humidityLabel: 'ಆರ್ದ್ರತೆ',
      windLabel: 'ಗಾಳಿಯ ವೇಗ',
      precipLabel: 'ಮಳೆ',
      guidanceTitle: 'ಕೃಷಿ ಹವಾಮಾನ ಸಲಹೆಗಳು',
      forecastTitle: '7-ದಿನದ ಮುನ್ಸೂಚನೆ',
      loading: 'ಹವಾಮಾನ ಮಾಹಿತಿ ತರಲಾಗುತ್ತಿದೆ...',
      retry: 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ',
    },
    shops: {
      title: 'ಹತ್ತಿರದ ಕೃಷಿ ಅಂಗಡಿಗಳು',
      subtitle: 'Google Maps ಮೂಲಕ ಗೊಬ್ಬರ, ಬೀಜ, ನರ್ಸರಿ ಮತ್ತು ಕೃಷಿ ಉಪಕರಣ ಅಂಗಡಿಗಳನ್ನು ಹುಡುಕಿ.',
      locationPlaceholder: 'ನಿಮ್ಮ ಊರು ಅಥವಾ ಜಿಲ್ಲೆಯ ಹೆಸರನ್ನು ನಮೂದಿಸಿ...',
      searchBtn: 'ಹುಡುಕಿ',
      useMyLocation: 'ನನ್ನ ಸ್ಥಳ ಬಳಸಿ',
      categories: {
        fertilizer: 'ಗೊಬ್ಬರ ಅಂಗಡಿಗಳು',
        seeds: 'ಬೀಜ ಅಂಗಡಿಗಳು',
        equipment: 'ಕೃಷಿ ಉಪಕರಣಗಳು',
        nursery: 'ಸಸ್ಯ ನರ್ಸರಿಗಳು',
        general: 'ಕೃಷಿ ಸಾಮಗ್ರಿ ಅಂಗಡಿಗಳು',
      },
      openInMaps: 'Google Maps ನಲ್ಲಿ ತೆರೆಯಿರಿ',
      noResults: 'ಹತ್ತಿರದ ಕೃಷಿ ಅಂಗಡಿಗಳನ್ನು ನೋಡಲು ಸ್ಥಳವನ್ನು ಹುಡುಕಿ.',
    },
    history: {
      title: 'ಸ್ಕ್ಯಾನ್ ಇತಿಹಾಸ',
      subtitle: 'ನಿಮ್ಮ ಖಾತೆಯಲ್ಲಿ ಉಳಿಸಲಾದ ಎಲ್ಲಾ ಬೆಳೆ ಮತ್ತು ಮಣ್ಣಿನ ಸ್ಕ್ಯಾನ್ ದಾಖಲೆಗಳು.',
      filterAll: 'ಎಲ್ಲಾ ಸ್ಕ್ಯಾನ್‌ಗಳು',
      filterLeaf: 'ಬೆಳೆ ಎಲೆಗಳು',
      filterSoil: 'ಮಣ್ಣಿನ ಮಾದರಿಗಳು',
      viewDetails: 'ವಿವರ ನೋಡಿ',
      deleteBtn: 'ಅಳಿಸಿ',
      confirmDelete: 'ಈ ಸ್ಕ್ಯಾನ್ ದಾಖಲೆಯನ್ನು ಶಾಶ್ವತವಾಗಿ ಅಳಿಸಬೇಕೇ?',
      empty: 'ಈ ಫಿಲ್ಟರ್‌ಗೆ ಯಾವುದೇ ಸ್ಕ್ಯಾನ್ ದಾಖಲೆಗಳಿಲ್ಲ.',
    },
    reports: {
      title: 'PDF ವರದಿಗಳು',
      subtitle: 'ನಿಮ್ಮ ಸ್ಕ್ಯಾನ್ ಫಲಿತಾಂಶಗಳ ವೃತ್ತಿಪರ PDF ವರದಿಗಳನ್ನು ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ.',
      downloadBtn: 'PDF ಡೌನ್‌ಲೋಡ್',
      empty: 'PDF ವರದಿ ರಚಿಸಲು ಮೊದಲು ಬೆಳೆ ಅಥವಾ ಮಣ್ಣಿನ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ.',
    },
    calendar: {
      title: 'ಕೃಷಿ ಕ್ಯಾಲೆಂಡರ್',
      subtitle: 'ನೀರಾವರಿ, ಗೊಬ್ಬರ ಮತ್ತು ಹೊಲದ ಕೆಲಸಗಳನ್ನು ಯೋಜಿಸಿ.',
      addTaskBtn: 'ಕೆಲಸ ಸೇರಿಸಿ',
      titleLabel: 'ಕೆಲಸದ ಶೀರ್ಷಿಕೆ',
      dateLabel: 'ದಿನಾಂಕ',
      categoryLabel: 'ವರ್ಗ',
      descLabel: 'ಟಿಪ್ಪಣಿಗಳು',
      saveTask: 'ಉಳಿಸಿ',
      cancel: 'ರದ್ದುಮಾಡಿ',
      upcomingTitle: 'ಮುಂಬರುವ ಕೆಲಸಗಳು',
      completedTitle: 'ಪೂರ್ಣಗೊಂಡ ಕೆಲಸಗಳು',
      empty: 'ಇನ್ನೂ ಯಾವುದೇ ಕೆಲಸಗಳನ್ನು ಸೇರಿಸಲಾಗಿಲ್ಲ.',
    },
    settings: {
      title: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು ಮತ್ತು ಪ್ರೊಫೈಲ್',
      subtitle: 'ನಿಮ್ಮ ರೈತ ಪ್ರೊಫೈಲ್ ಮತ್ತು ಆದ್ಯತೆಯ ಭಾಷೆಯನ್ನು ನಿರ್ವಹಿಸಿ.',
      profileSection: 'ರೈತ ಪ್ರೊಫೈಲ್',
      nameLabel: 'ಹೆಸರು',
      emailLabel: 'ಇಮೇಲ್',
      farmLabel: 'ಹೊಲದ ಹೆಸರು',
      locationLabel: 'ಡೀಫಾಲ್ಟ್ ಸ್ಥಳ',
      languageLabel: 'ಆದ್ಯತೆಯ ಭಾಷೆ',
      saveBtn: 'ಉಳಿಸಿ',
      savedToast: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳನ್ನು ಉಳಿಸಲಾಗಿದೆ.',
      appInfoTitle: 'ವೇದಿಕೆ ಮಾಹಿತಿ',
      logoutBtn: 'ಲಾಗ್ ಔಟ್ ಮಾಡಿ',
    },
  },
  hi: {
    brandName: 'AgroLens AI',
    tagline: 'कृषि के लिए बुद्धिमत्ता।',
    languageLabel: 'भाषा',
    nav: {
      overview: 'अवलोकन',
      'crop-scanner': 'फसल रोग स्कैनर',
      'soil-analysis': 'मृदा विश्लेषण',
      assistant: 'AI कृषि सहायक',
      weather: 'मौसम जानकारी',
      shops: 'नजदीकी कृषि दुकानें',
      history: 'स्कैन इतिहास',
      reports: 'रिपोर्ट्स',
      calendar: 'कृषि कैलेंडर',
      settings: 'सेटिंग्स',
      logout: 'लॉग आउट',
    },
    auth: {
      heroTitle: 'कृषि विज्ञान पर आधारित सटीक फसल विश्लेषण।',
      heroSubtitle:
        'शिमला मिर्च और आलू की पत्तियों की जांच, मिट्टी की स्थिति का मूल्यांकन, बहुभाषी AI सलाह और खेत का मौसम एक ही स्थान पर प्राप्त करें।',
      heroPoints: [
        'पत्ती रोग और मिट्टी की स्थिति का AI इमेज परीक्षण',
        'वॉयस सपोर्ट के साथ बहुभाषी Gemini कृषि सलाहकार',
        'लाइव मौसम मार्गदर्शन, नजदीकी दुकानें और PDF रिपोर्ट',
      ],
      signInHeading: 'पुनः स्वागत है',
      signUpHeading: 'अपना कृषि खाता बनाएं',
      resetHeading: 'पासवर्ड रीसेट करें',
      signInSub: 'अपने फील्ड स्कैन, रिपोर्ट और कृषि कैलेंडर देखने के लिए साइन इन करें।',
      signUpSub: 'अपने क्लाउड खाते में फसल और मिट्टी की जांच सुरक्षित रखें।',
      resetSub: 'पासवर्ड रीसेट लिंक प्राप्त करने के लिए अपना ईमेल दर्ज करें।',
      nameLabel: 'पूरा नाम',
      emailLabel: 'ईमेल पता',
      passwordLabel: 'पासवर्ड',
      signInBtn: 'साइन इन करें',
      signUpBtn: 'खाता बनाएं',
      resetBtn: 'रीसेट लिंक भेजें',
      googleBtn: 'Google के साथ जारी रखें',
      forgotLink: 'पासवर्ड भूल गए?',
      backToSignIn: 'साइन इन पर वापस जाएं',
      switchToSignUp: 'नए उपयोगकर्ता? खाता बनाएं',
      switchToSignIn: 'पहले से खाता है? साइन इन करें',
      resetSent: 'पासवर्ड रीसेट लिंक भेज दिया गया है।',
      orDivider: 'या ईमेल से जारी रखें',
    },
    overview: {
      welcomePrefix: 'नमस्ते,',
      heroHeadline: 'हर खेत के लिए स्पष्ट कृषि मार्गदर्शन।',
      heroDescription: 'पत्तियों के रोग लक्षणों की पहचान करें, मिट्टी की स्थिति जांचें और दैनिक कृषि निर्णय लें।',
      heroCta: 'फसल स्कैनर खोलें',
      totalCropScans: 'कुल फसल स्कैन',
      totalSoilScans: 'कुल मिट्टी स्कैन',
      healthyResults: 'स्वस्थ परिणाम',
      unhealthyResults: 'ध्यान आवश्यक',
      quickActionsTitle: 'त्वरित कार्य',
      scanLeafAction: 'पत्ती स्कैन करें',
      scanSoilAction: 'मिट्टी जांचें',
      askAssistantAction: 'AI सलाहकार',
      openCalendarAction: 'कृषि कैलेंडर',
      recentScansTitle: 'हाल के स्कैन',
      recentReportsTitle: 'हाल की रिपोर्ट्स',
      weatherSummaryTitle: 'लाइव खेत मौसम',
      assistantShortcutTitle: 'AI कृषि सहायक',
      assistantShortcutDesc: '4 भाषाओं में रोग रोकथाम, सिंचाई और मिट्टी सुधार के बारे में पूछें।',
      viewAll: 'सभी देखें',
      noScansYet: 'अभी तक कोई स्कैन नहीं है। शुरू करने के लिए पत्ती या मिट्टी का स्कैन करें।',
    },
    scanner: {
      cropTitle: 'फसल रोग स्कैनर',
      cropSubtitle: 'शिमला मिर्च या आलू की पत्ती की फोटो (JPG/PNG, अधिकतम 8 MB) अपलोड करें।',
      soilTitle: 'मृदा स्थिति विश्लेषण',
      soilSubtitle: 'खेत की मिट्टी की स्पष्ट फोटो (JPG/PNG, अधिकतम 8 MB) अपलोड करें।',
      supportedClassesLabel: 'समर्थित मॉडल श्रेणियां',
      uploadPrompt: 'फोटो चुनें या यहां ड्रॉप करें',
      uploadHint: 'JPG, JPEG या PNG · अधिकतम 8 MB',
      analyzeLeafBtn: 'पत्ती स्वास्थ्य जांचें',
      analyzeSoilBtn: 'मिट्टी स्थिति जांचें',
      analyzing: 'विश्लेषण हो रहा है...',
      clearBtn: 'हटाएं',
      predictionHeading: 'जांच परिणाम',
      confidenceLabel: 'मॉडल विश्वास',
      statusHealthy: 'स्वस्थ',
      statusUnhealthy: 'अस्वस्थ',
      symptomsHeading: 'मुख्य लक्षण और संकेत',
      recommendationsHeading: 'सुझाए गए कृषि उपाय',
      preventiveHeading: 'रोकथाम के उपाय',
      downloadPdfBtn: 'PDF रिपोर्ट डाउनलोड करें',
      askAiAboutScan: 'AI सहायक से चर्चा करें',
      savedNotice: 'स्कैन इतिहास में सहेजा गया',
    },
    assistant: {
      title: 'AI कृषि सहायक',
      subtitle: 'हिंदी, अंग्रेजी, कन्नड़ और तमिल में Gemini आधारित कृषि सलाह।',
      contextLabel: 'संलग्न स्कैन संदर्भ',
      noContext: 'कोई स्कैन संलग्न नहीं — सामान्य कृषि मोड सक्रिय।',
      inputPlaceholder: 'फसल रोग, सिंचाई, खाद या मिट्टी के बारे में पूछें...',
      sendBtn: 'भेजें',
      voiceStart: 'वॉयस इनपुट शुरू करें',
      voiceStop: 'सुनना बंद करें',
      voiceUnsupported: 'इस ब्राउज़र में वॉयस इनपुट समर्थित नहीं है।',
      speakReply: 'सुनें',
      stopSpeech: 'ऑडियो रोकें',
      disclaimer: 'AI सुझाव केवल जानकारी के लिए हैं। गंभीर फसल समस्याओं के लिए कृषि विशेषज्ञ से परामर्श लें।',
      quickPrompts: [
        'पत्ती के धब्बों को कम करने के लिए सिंचाई का प्रबंधन कैसे करें?',
        'कमजोर या सख्त मिट्टी को जैविक तरीके से कैसे सुधारें?',
        'आलू में अर्ली और लेट ब्लाइट की रोकथाम कैसे करें?',
      ],
    },
    weather: {
      title: 'मौसम जानकारी',
      subtitle: 'लाइव मौसम, 7-दिन का पूर्वानुमान और सिंचाई व छिड़काव मार्गदर्शन।',
      searchPlaceholder: 'शहर या जिला खोजें (जैसे: नासिक, इंदौर)...',
      searchBtn: 'मौसम देखें',
      useMyLocation: 'मेरा स्थान उपयोग करें',
      tempLabel: 'तापमान',
      humidityLabel: 'नमी',
      windLabel: 'हवा की गति',
      precipLabel: 'वर्षा',
      guidanceTitle: 'कृषि मौसम मार्गदर्शन',
      forecastTitle: '7-दिन का पूर्वानुमान',
      loading: 'ताजा मौसम जानकारी लोड हो रही है...',
      retry: 'पुनः प्रयास करें',
    },
    shops: {
      title: 'नजदीकी कृषि दुकानें',
      subtitle: 'Google Maps के माध्यम से खाद, बीज, नर्सरी और कृषि उपकरण की दुकानें खोजें।',
      locationPlaceholder: 'शहर, तहसील या क्षेत्र का नाम लिखें...',
      searchBtn: 'दुकानें खोजें',
      useMyLocation: 'मेरा स्थान उपयोग करें',
      categories: {
        fertilizer: 'खाद की दुकानें',
        seeds: 'बीज भंडार',
        equipment: 'कृषि उपकरण',
        nursery: 'पौध नर्सरी',
        general: 'कृषि आपूर्ति केंद्र',
      },
      openInMaps: 'Google Maps में खोलें',
      noResults: 'नजदीकी कृषि दुकानें देखने के लिए स्थान खोजें या GPS अनुमति दें।',
    },
    history: {
      title: 'स्कैन इतिहास',
      subtitle: 'आपके खाते में सहेजे गए सभी फसल और मिट्टी स्कैन रिकॉर्ड।',
      filterAll: 'सभी स्कैन',
      filterLeaf: 'फसल पत्तियां',
      filterSoil: 'मिट्टी के नमूने',
      viewDetails: 'विवरण देखें',
      deleteBtn: 'हटाएं',
      confirmDelete: 'क्या आप इस स्कैन रिकॉर्ड को स्थायी रूप से हटाना चाहते हैं?',
      empty: 'इस फ़िल्टर के लिए कोई स्कैन उपलब्ध नहीं है।',
    },
    reports: {
      title: 'PDF रिपोर्ट्स',
      subtitle: 'अपने स्कैन परिणामों की व्यवस्थित PDF रिपोर्ट डाउनलोड करें।',
      downloadBtn: 'PDF डाउनलोड करें',
      empty: 'PDF रिपोर्ट बनाने के लिए पहले फसल या मिट्टी का स्कैन करें।',
    },
    calendar: {
      title: 'कृषि कैलेंडर',
      subtitle: 'सिंचाई, खाद, खेत निरीक्षण और मिट्टी की देखभाल के कार्य निर्धारित करें।',
      addTaskBtn: 'कार्य जोड़ें',
      titleLabel: 'कार्य का शीर्षक',
      dateLabel: 'निर्धारित तिथि',
      categoryLabel: 'श्रेणी',
      descLabel: 'विवरण व निर्देश',
      saveTask: 'सहेजें',
      cancel: 'रद्द करें',
      upcomingTitle: 'आगामी कृषि कार्य',
      completedTitle: 'पूर्ण कार्य',
      empty: 'अभी तक कोई कार्य नहीं जोड़ा गया है।',
    },
    settings: {
      title: 'सेटिंग्स और प्रोफ़ाइल',
      subtitle: 'अपनी किसान प्रोफ़ाइल और पसंदीदा भाषा प्रबंधित करें।',
      profileSection: 'किसान प्रोफ़ाइल',
      nameLabel: 'किसान का नाम',
      emailLabel: 'ईमेल',
      farmLabel: 'खेत का नाम',
      locationLabel: 'डिफ़ॉल्ट स्थान',
      languageLabel: 'पसंदीदा भाषा',
      saveBtn: 'परिवर्तन सहेजें',
      savedToast: 'सेटिंग्स सहेजी गईं।',
      appInfoTitle: 'प्लेटफ़ॉर्म जानकारी',
      logoutBtn: 'लॉग आउट करें',
    },
  },
  ta: {
    brandName: 'AgroLens AI',
    tagline: 'வேளாண்மைக்கான நுண்ணறிவு.',
    languageLabel: 'மொழி',
    nav: {
      overview: 'கண்ணோட்டம்',
      'crop-scanner': 'பயிர் நோய் ஸ்கேனர்',
      'soil-analysis': 'மண் பகுப்பாய்வு',
      assistant: 'AI வேளாண் உதவியாளர்',
      weather: 'வானிலை தகவல்',
      shops: 'அருகிலுள்ள வேளாண் கடைகள்',
      history: 'ஸ்கேன் வரலாறு',
      reports: 'அறிக்கைகள்',
      calendar: 'வேளாண் நாட்காட்டி',
      settings: 'அமைப்புகள்',
      logout: 'வெளியேறு',
    },
    auth: {
      heroTitle: 'வேளாண் அறிவியல் அடிப்படையிலான துல்லியப் பயிர் பகுப்பாய்வு.',
      heroSubtitle:
        'குடைமிளகாய் மற்றும் உருளைக்கிழங்கு இலை நோய் கண்டறிதல், மண் நிலை ஆய்வு, பன்மொழி AI ஆலோசனை மற்றும் வானிலை தகவல்களை ஒரே இடத்தில் பெறுங்கள்.',
      heroPoints: [
        'இலை நோய் மற்றும் மண் நிலை AI படப் பகுப்பாய்வு',
        'குரல் வசதியுடன் பன்மொழி Gemini வேளாண் வழிகாட்டுதல்',
        'நேரடி வானிலை, அருகிலுள்ள கடைகள் மற்றும் PDF அறிக்கைகள்',
      ],
      signInHeading: 'மீண்டும் வருக',
      signUpHeading: 'உங்கள் கணக்கை உருவாக்கவும்',
      resetHeading: 'கடவுச்சொல்லை மீட்டமைக்கவும்',
      signInSub: 'உங்கள் ஸ்கேன் அறிக்கைகள் மற்றும் வேளாண் நாட்காட்டியை அணுக உள்நுழையவும்.',
      signUpSub: 'உங்கள் தனிப்பட்ட கிளவுட் கணக்கில் பயிர் மற்றும் மண் பதிவுகளை சேமிக்கவும்.',
      resetSub: 'கடவுச்சொல் மீட்டமைப்பு இணைப்பைப் பெற உங்கள் மின்னஞ்சலை உள்ளிடவும்.',
      nameLabel: 'முழு பெயர்',
      emailLabel: 'மின்னஞ்சல் முகவரி',
      passwordLabel: 'கடவுச்சொல்',
      signInBtn: 'உள்நுழைக',
      signUpBtn: 'கணக்கை உருவாக்கு',
      resetBtn: 'மீட்டமைப்பு இணைப்பை அனுப்பு',
      googleBtn: 'Google மூலம் தொடரவும்',
      forgotLink: 'கடவுச்சொல் மறந்துவிட்டதா?',
      backToSignIn: 'உள்நுழைவுக்குத் திரும்பு',
      switchToSignUp: 'புதிய பயனரா? கணக்கை உருவாக்கவும்',
      switchToSignIn: 'ஏற்கனவே கணக்கு உள்ளதா? உள்நுழையவும்',
      resetSent: 'கடவுச்சொல் மீட்டமைப்பு இணைப்பு அனுப்பப்பட்டது.',
      orDivider: 'அல்லது மின்னஞ்சல் மூலம்',
    },
    overview: {
      welcomePrefix: 'வணக்கம்,',
      heroHeadline: 'ஒவ்வொரு வயலுக்கும் தெளிவான வேளாண் வழிகாட்டுதல்.',
      heroDescription: 'இலை நோய் அறிகுறிகளைக் கண்டறிந்து, மண் வளத்தை ஆய்வு செய்து சரியான நடவடிக்கை எடுங்கள்.',
      heroCta: 'பயிர் ஸ்கேனரைத் திறக்கவும்',
      totalCropScans: 'மொத்த பயிர் ஸ்கேன்கள்',
      totalSoilScans: 'மொத்த மண் ஸ்கேன்கள்',
      healthyResults: 'ஆரோக்கியமான முடிவுகள்',
      unhealthyResults: 'கவனம் தேவைப்படுபவை',
      quickActionsTitle: 'விரைவு செயல்கள்',
      scanLeafAction: 'இலை ஸ்கேன் செய்',
      scanSoilAction: 'மண் ஆய்வு செய்',
      askAssistantAction: 'AI ஆலோசகர்',
      openCalendarAction: 'வேளாண் நாட்காட்டி',
      recentScansTitle: 'சமீபத்திய ஸ்கேன் வரலாறு',
      recentReportsTitle: 'சமீபத்திய அறிக்கைகள்',
      weatherSummaryTitle: 'நேரடி வயல் வானிலை',
      assistantShortcutTitle: 'AI வேளாண் உதவியாளர்',
      assistantShortcutDesc: '4 மொழிகளில் நோய் தடுப்பு, நீர்ப்பாசனம் மற்றும் மண் பராமரிப்பு குறித்து கேளுங்கள்.',
      viewAll: 'அனைத்தையும் காண்க',
      noScansYet: 'இதுவரை ஸ்கேன்கள் எதுவும் இல்லை. தொடங்க இலை அல்லது மண் ஸ்கேன் செய்யவும்.',
    },
    scanner: {
      cropTitle: 'பயிர் நோய் ஸ்கேனர்',
      cropSubtitle: 'குடைமிளகாய் அல்லது உருளைக்கிழங்கு இலையின் படத்தை (JPG/PNG, அதிகபட்சம் 8 MB) பதிவேற்றவும்.',
      soilTitle: 'மண் நிலை பகுப்பாய்வு',
      soilSubtitle: 'வேளாண் மண்ணின் தெளிவான படத்தை (JPG/PNG, அதிகபட்சம் 8 MB) பதிவேற்றவும்.',
      supportedClassesLabel: 'ஆதரிக்கப்படும் மாதிரி வகைகள்',
      uploadPrompt: 'படத்தைத் தேர்ந்தெடுக்கவும் அல்லது இங்கே விடவும்',
      uploadHint: 'JPG, JPEG அல்லது PNG · அதிகபட்சம் 8 MB',
      analyzeLeafBtn: 'இலை ஆரோக்கியத்தை ஆய்வு செய்',
      analyzeSoilBtn: 'மண் நிலையை ஆய்வு செய்',
      analyzing: 'ஆய்வு செய்யப்படுகிறது...',
      clearBtn: 'அழி',
      predictionHeading: 'ஆய்வு முடிவு',
      confidenceLabel: 'மாதிரி நம்பகத்தன்மை',
      statusHealthy: 'ஆரோக்கியமானது',
      statusUnhealthy: 'ஆரோக்கியமற்றது',
      symptomsHeading: 'காணப்பட்ட மற்றும் பொதுவான அறிகுறிகள்',
      recommendationsHeading: 'பரிந்துரைக்கப்பட்ட நடவடிக்கைகள்',
      preventiveHeading: 'தடுப்பு நடவடிக்கைகள்',
      downloadPdfBtn: 'PDF அறிக்கையைப் பதிவிறக்கவும்',
      askAiAboutScan: 'AI உதவியாளருடன் விவாதிக்கவும்',
      savedNotice: 'ஸ்கேன் வரலாற்றில் சேமிக்கப்பட்டது',
    },
    assistant: {
      title: 'AI வேளாண் உதவியாளர்',
      subtitle: 'தமிழ், ஆங்கிலம், கன்னடம் மற்றும் இந்தியில் Gemini வேளாண் ஆலோசனை.',
      contextLabel: 'இணைக்கப்பட்ட ஸ்கேன் விவரம்',
      noContext: 'சமீபத்திய ஸ்கேன் இணைக்கப்படவில்லை — பொது வேளாண் முறை.',
      inputPlaceholder: 'பயிர் நோய், நீர்ப்பாசனம், உரம் அல்லது மண் குறித்து கேளுங்கள்...',
      sendBtn: 'அனுப்பு',
      voiceStart: 'குரல் உள்ளீட்டைத் தொடங்கு',
      voiceStop: 'நிறுத்து',
      voiceUnsupported: 'இந்த உலாவியில் குரல் உள்ளீடு ஆதரிக்கப்படவில்லை.',
      speakReply: 'கேளுங்கள்',
      stopSpeech: 'ஒலியை நிறுத்து',
      disclaimer: 'AI பரிந்துரைகள் தகவலுக்கு மட்டுமே. முக்கிய பயிர் பிரச்சினைகளுக்கு வேளாண் நிபுணரை அணுகவும்.',
      quickPrompts: [
        'இலைப் புள்ளி நோய்களைக் குறைக்க நீர்ப்பாசனத்தை எப்படி நிர்வகிப்பது?',
        'மண் வளத்தை இயற்கை முறையில் மேம்படுத்துவது எப்படி?',
        'உருளைக்கிழங்கு பிளைட் நோயைத் தடுக்கும் வழிகள் என்ன?',
      ],
    },
    weather: {
      title: 'வானிலை தகவல்',
      subtitle: 'நேரடி வானிலை, 7-நாள் முன்னறிவிப்பு மற்றும் நீர்ப்பாசன வழிகாட்டுதல்.',
      searchPlaceholder: 'நகரம் அல்லது மாவட்டத்தைத் தேடுங்கள்...',
      searchBtn: 'வானிலை பார்',
      useMyLocation: 'என் இடத்தைப் பயன்படுத்து',
      tempLabel: 'வெப்பநிலை',
      humidityLabel: 'ஈரப்பதம்',
      windLabel: 'காற்றின் வேகம்',
      precipLabel: 'மழைப்பொழிவு',
      guidanceTitle: 'வேளாண் வானிலை ஆலோசனை',
      forecastTitle: '7-நாள் முன்னறிவிப்பு',
      loading: 'வானிலை தகவல் பெறப்படுகிறது...',
      retry: 'மீண்டும் முயற்சி',
    },
    shops: {
      title: 'அருகிலுள்ள வேளாண் கடைகள்',
      subtitle: 'Google Maps மூலம் உரம், விதை, நர்சரி மற்றும் வேளாண் உபகரணக் கடைகளைக் கண்டறியுங்கள்.',
      locationPlaceholder: 'ஊர் அல்லது மாவட்டப் பெயரை உள்ளிடவும்...',
      searchBtn: 'கடைகளைத் தேடு',
      useMyLocation: 'என் இடத்தைப் பயன்படுத்து',
      categories: {
        fertilizer: 'உரக் கடைகள்',
        seeds: 'விதைக் கடைகள்',
        equipment: 'வேளாண் கருவிகள்',
        nursery: 'நாற்றங்கால்',
        general: 'வேளாண் பொருட்கள் கடை',
      },
      openInMaps: 'Google Maps-ல் திறக்கவும்',
      noResults: 'அருகிலுள்ள கடைகளைப் பார்க்க இடத்தைத் தேடவும்.',
    },
    history: {
      title: 'ஸ்கேன் வரலாறு',
      subtitle: 'உங்கள் கணக்கில் சேமிக்கப்பட்ட அனைத்து பயிர் மற்றும் மண் ஸ்கேன் பதிவுகள்.',
      filterAll: 'அனைத்து ஸ்கேன்கள்',
      filterLeaf: 'பயிர் இலைகள்',
      filterSoil: 'மண் மாதிரிகள்',
      viewDetails: 'விவரங்கள்',
      deleteBtn: 'நீக்கு',
      confirmDelete: 'இந்த ஸ்கேன் பதிவை நிரந்தரமாக நீக்கவா?',
      empty: 'இந்த வடிகட்டிக்குப் பொருந்தும் ஸ்கேன்கள் இல்லை.',
    },
    reports: {
      title: 'PDF அறிக்கைகள்',
      subtitle: 'உங்கள் ஸ்கேன் முடிவுகளின் PDF அறிக்கைகளைப் பதிவிறக்கவும்.',
      downloadBtn: 'PDF பதிவிறக்கம்',
      empty: 'PDF அறிக்கை உருவாக்க முதலில் பயிர் அல்லது மண் ஸ்கேன் செய்யவும்.',
    },
    calendar: {
      title: 'வேளாண் நாட்காட்டி',
      subtitle: 'நீர்ப்பாசனம், உரமிடுதல் மற்றும் வயல் ஆய்வுப் பணிகளைத் திட்டமிடுங்கள்.',
      addTaskBtn: 'பணி சேர்',
      titleLabel: 'பணியின் தலைப்பு',
      dateLabel: 'தேதி',
      categoryLabel: 'வகை',
      descLabel: 'குறிப்புகள்',
      saveTask: 'சேமி',
      cancel: 'ரத்து செய்',
      upcomingTitle: 'வரவிருக்கும் பணிகள்',
      completedTitle: 'முடிந்த பணிகள்',
      empty: 'இதுவரை பணிகள் எதுவும் சேர்க்கப்படவில்லை.',
    },
    settings: {
      title: 'அமைப்புகள் & சுயவிவரம்',
      subtitle: 'உங்கள் விவசாயி சுயவிவரம் மற்றும் விருப்ப மொழியை நிர்வகிக்கவும்.',
      profileSection: 'விவசாயி சுயவிவரம்',
      nameLabel: 'பெயர்',
      emailLabel: 'மின்னஞ்சல்',
      farmLabel: 'பண்ணை பெயர்',
      locationLabel: 'இயல்புநிலை இடம்',
      languageLabel: 'விருப்ப மொழி',
      saveBtn: 'மாற்றங்களைச் சேமி',
      savedToast: 'அமைப்புகள் சேமிக்கப்பட்டன.',
      appInfoTitle: 'தளம் குறித்த தகவல்',
      logoutBtn: 'வெளியேறு',
    },
  },
};
