import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Send,
  Mic,
  MicOff,
  Volume2,
  Square,
  Loader2,
  AlertCircle,
  Sparkles,
  Leaf,
  Sprout,
  Globe,
} from 'lucide-react';
import { LANGUAGE_OPTIONS, TRANSLATIONS } from '../i18n/translations';
import type { ChatMessage, LanguageCode, ScanRecord } from '../types';

interface FarmingAssistantProps {
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  scans: ScanRecord[];
  activeScan: ScanRecord | null;
  onSelectActiveScan: (scan: ScanRecord | null) => void;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
}

export function FarmingAssistant({
  language,
  onLanguageChange,
  scans,
  activeScan,
  onSelectActiveScan,
}: FarmingAssistantProps) {
  const t = TRANSLATIONS[language];
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const SpeechRecognitionCtor =
    typeof window !== 'undefined'
      ? ((window as unknown as { SpeechRecognition?: new () => SpeechRecognitionInstance; webkitSpeechRecognition?: new () => SpeechRecognitionInstance })
          .SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionInstance })
          .webkitSpeechRecognition)
      : undefined;

  const speechInputSupported = Boolean(SpeechRecognitionCtor);
  const speechOutputSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore cleanup error
        }
      }
      if (speechOutputSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [speechOutputSupported]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    setError(null);
    const userMsg: ChatMessage = {
      id: `user_${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: new Date().toISOString(),
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const langMeta = LANGUAGE_OPTIONS.find((l) => l.code === language);
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          language: langMeta?.englishName || language,
          scanType: activeScan?.scanType || null,
          scanResult: activeScan
            ? {
                scanType: activeScan.scanType,
                predictedClass: activeScan.predictedClass,
                displayLabel: activeScan.displayLabel,
                status: activeScan.status,
                confidence: activeScan.confidence,
                summary: activeScan.summary,
              }
            : null,
          history: nextMessages.slice(-10).map((m) => ({
            role: m.role,
            text: m.text,
          })),
        }),
      });

      const data = (await response.json()) as { reply?: string; error?: string };
      if (!response.ok || !data.reply) {
        throw new Error(data.error || 'Assistant service returned an error.');
      }

      const assistantMsg: ChatMessage = {
        id: `assistant_${Date.now()}`,
        role: 'assistant',
        text: data.reply,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to connect to AI Farming Assistant.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const toggleVoiceInput = () => {
    if (!SpeechRecognitionCtor) return;
    setError(null);

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognitionCtor();
      const langMeta = LANGUAGE_OPTIONS.find((l) => l.code === language);
      recognition.lang = langMeta?.speechLocale || 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim();
        if (transcript) {
          setInput(transcript);
          void sendMessage(transcript);
        }
      };

      recognition.onerror = (event) => {
        setListening(false);
        if (event.error !== 'aborted') {
          setError(`Voice recognition error: ${event.error}. Please check microphone permissions.`);
        }
      };

      recognition.onend = () => {
        setListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
      setListening(true);
    } catch {
      setListening(false);
      setError('Unable to start microphone voice recognition.');
    }
  };

  const handleSpeak = (msg: ChatMessage) => {
    if (!speechOutputSupported) return;
    if (speakingId === msg.id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(msg.text);
    const langMeta = LANGUAGE_OPTIONS.find((l) => l.code === language);
    utterance.lang = langMeta?.speechLocale || 'en-US';
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);
    setSpeakingId(msg.id);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="space-y-5">
      {/* Header + Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#26392E]">
            {t.assistant.title}
          </h1>
          <p className="text-sm text-[#34483B]/80 mt-1">{t.assistant.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Language selector synced with app & Gemini prompt */}
          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#26392E] bg-white border border-[#34483B]/15 rounded-xl px-3 py-2">
            <Globe className="w-4 h-4 text-[#BD7052]" />
            <select
              aria-label={t.languageLabel}
              value={language}
              onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
              className="bg-transparent focus:outline-none cursor-pointer"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.nativeLabel}
                </option>
              ))}
            </select>
          </label>

          {/* Attached Scan Context Selector */}
          <select
            aria-label={t.assistant.contextLabel}
            value={activeScan?.id || ''}
            onChange={(e) => {
              const found = scans.find((s) => s.id === e.target.value) || null;
              onSelectActiveScan(found);
            }}
            className="text-xs font-medium text-[#26392E] bg-white border border-[#34483B]/15 rounded-xl px-3 py-2 max-w-[260px] focus:outline-none cursor-pointer"
          >
            <option value="">{t.assistant.noContext}</option>
            {scans.map((scan) => (
              <option key={scan.id} value={scan.id}>
                {scan.displayLabel} ({scan.confidence.toFixed(0)}%)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Chat Surface */}
      <div className="relative bg-white border border-[#34483B]/12 rounded-2xl overflow-hidden flex flex-col min-h-[540px] max-h-[72vh]">
        {/* Attached Scan Context Banner */}
        {activeScan && (
          <div className="bg-[#E5EBDF]/55 border-b border-[#34483B]/10 px-5 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs text-[#26392E] min-w-0">
              {activeScan.scanType === 'leaf' ? (
                <Leaf className="w-4 h-4 text-[#34483B] shrink-0" />
              ) : (
                <Sprout className="w-4 h-4 text-[#A85F43] shrink-0" />
              )}
              <span className="font-medium truncate">
                {t.assistant.contextLabel}: {activeScan.displayLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular shrink-0">{activeScan.confidence.toFixed(1)}%</span>
            </div>
            <button
              type="button"
              onClick={() => onSelectActiveScan(null)}
              className="text-xs text-[#34483B]/75 hover:text-[#26392E] shrink-0 cursor-pointer"
            >
              Clear
            </button>
          </div>
        )}

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 bg-[#FAF7F1]/55">
          {messages.length === 0 ? (
            <div className="py-10 max-w-xl mx-auto text-center space-y-5">
              <div className="w-12 h-12 rounded-2xl bg-[#F1DED1] text-[#A85F43] flex items-center justify-center mx-auto">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-display text-xl font-semibold text-[#26392E] mb-1.5">
                  {t.assistant.title}
                </h2>
                <p className="text-sm text-[#34483B]/80">{t.assistant.subtitle}</p>
              </div>

              <div className="space-y-2 text-left">
                {t.assistant.quickPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendMessage(prompt)}
                    className="w-full text-left rounded-xl bg-white hover:bg-[#F1DED1]/35 border border-[#34483B]/12 px-4 py-3 text-xs sm:text-sm text-[#26392E] transition-colors cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3.5 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[#34483B] text-[#FAF7F1] rounded-br-sm'
                      : 'bg-white border border-[#34483B]/12 text-[#26392E] rounded-bl-sm'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                  <div className="mt-2 flex items-center justify-between gap-4 text-[11px] opacity-75">
                    <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    {msg.role === 'assistant' && speechOutputSupported && (
                      <button
                        type="button"
                        onClick={() => handleSpeak(msg)}
                        className="inline-flex items-center gap-1 font-medium text-[#BD7052] hover:text-[#A85F43] cursor-pointer"
                      >
                        {speakingId === msg.id ? (
                          <>
                            <Square className="w-3 h-3" />
                            <span>{t.assistant.stopSpeech}</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-3.5 h-3.5" />
                            <span>{t.assistant.speakReply}</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}

          {loading && (
            <div className="flex justify-start">
              <div className="inline-flex items-center gap-2 rounded-2xl bg-white border border-[#34483B]/12 px-4 py-3 text-xs text-[#34483B]">
                <Loader2 className="w-4 h-4 animate-spin text-[#BD7052]" />
                <span>Thinking...</span>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Error notice */}
        {error && (
          <div className="mx-5 mb-2 flex items-start gap-2 rounded-xl bg-[#F1DED1]/75 border border-[#BD7052]/35 px-3.5 py-2.5 text-xs text-[#26392E]">
            <AlertCircle className="w-4 h-4 text-[#A85F43] shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Composer */}
        <form onSubmit={handleSubmit} className="p-4 bg-white border-t border-[#34483B]/10 space-y-2.5">
          <div className="flex items-center gap-2.5">
            {speechInputSupported ? (
              <button
                type="button"
                onClick={toggleVoiceInput}
                title={listening ? t.assistant.voiceStop : t.assistant.voiceStart}
                aria-label={listening ? t.assistant.voiceStop : t.assistant.voiceStart}
                className={`min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center border transition-colors cursor-pointer shrink-0 ${
                  listening
                    ? 'bg-[#BD7052] border-[#BD7052] text-white'
                    : 'bg-[#FAF7F1] border-[#34483B]/15 text-[#34483B] hover:bg-[#E5EBDF]'
                }`}
              >
                {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
            ) : (
              <span className="text-[11px] text-[#34483B]/60 hidden sm:inline shrink-0">
                {t.assistant.voiceUnsupported}
              </span>
            )}

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.assistant.inputPlaceholder}
              maxLength={2000}
              className="flex-1 min-h-[44px] rounded-xl border border-[#34483B]/18 bg-[#FAF7F1]/60 px-4 py-2.5 text-sm text-[#26392E] placeholder:text-[#34483B]/45 focus:outline-none focus:ring-2 focus:ring-[#BD7052]/35 focus:border-[#BD7052]"
            />

            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#BD7052] hover:bg-[#A85F43] text-white text-sm font-medium px-4 sm:px-5 py-2.5 transition-colors disabled:opacity-50 whitespace-nowrap cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">{t.assistant.sendBtn}</span>
            </button>
          </div>
          <p className="text-[11px] text-[#34483B]/65 px-1">{t.assistant.disclaimer}</p>
        </form>
      </div>
    </div>
  );
}
