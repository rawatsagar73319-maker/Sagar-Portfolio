import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileDown,
  Globe,
  History,
  Loader2,
  LogIn,
  LogOut,
  Mic,
  RotateCcw,
  Send,
  Square,
  Trash2,
  Upload,
} from 'lucide-react';
import { FadeIn } from './FadeIn';
import {
  ASSISTANT_MODES,
  SAGAR_PROFILE,
  type AssistantModeConfig,
} from '../data/portfolioData';
import { useAuth } from '../contexts/AuthContext';
import {
  deleteChatSession,
  listUserChatSessions,
  sanitizeId,
  saveChatSession,
  type GroundingSource,
  type ModelTier,
  type PersistedChatMessage,
  type SavedChatSession,
} from '../lib/firestoreStore';

interface AssistantSectionProps {
  requestedModeId?: string | null;
  onContactClick: () => void;
}

const LANGUAGES = ['Simple English', 'Hinglish', 'Hindi'] as const;
const OUTPUT_STYLES = ['Finished Output', 'Step-by-Step Guide'] as const;
const TARGET_TOOLS = [
  'Google AI Studio',
  'Gemini',
  'ChatGPT',
  'Claude',
  'Canva AI',
  'Manus',
] as const;

const MODEL_TIERS: Array<{ id: ModelTier; label: string; badge: string }> = [
  { id: 'fast', label: 'Fast', badge: 'Flash Lite' },
  { id: 'general', label: 'General', badge: 'Hydrogen' },
  { id: 'complex', label: 'Complex', badge: 'High' },
  { id: 'deep', label: 'Deep', badge: 'XHigh' },
];

function buildStandaloneSlideDeckHtml(title: string, markdownContent: string): string {
  const rawSlides = markdownContent
    .split(/(?=^#{1,3}\s*Slide\s+\d+|^##\s+)/im)
    .map((s) => s.trim())
    .filter(Boolean);

  const slides = rawSlides.length > 0 ? rawSlides : [markdownContent];

  const escapeHtml = (str: string) =>
    str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const slidesMarkup = slides
    .map((slide, idx) => {
      const lines = slide.split('\n').filter((l) => l.trim().length > 0);
      const heading = lines[0]?.replace(/^#+\s*/, '') || `Slide ${idx + 1}`;
      const bodyLines = lines.slice(1).map((line) => {
        const clean = line.replace(/^[-*]\s*/, '');
        return `<li>${escapeHtml(clean)}</li>`;
      });
      return `
        <section class="slide">
          <div class="slide-index">${String(idx + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}</div>
          <h2>${escapeHtml(heading)}</h2>
          <ul>${bodyLines.join('')}</ul>
        </section>`;
    })
    .join('\n');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(title)} — Sagar Presentation Deck</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: #FAFBF9; color: #1C2E1E; font-family: Inter, system-ui, sans-serif; padding: 32px; }
    .deck-header { max-width: 960px; margin: 0 auto 32px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #EAECE9; padding-bottom: 16px; }
    .deck-header h1 { font-size: 18px; text-transform: uppercase; letter-spacing: 0.08em; }
    .deck-header span { font-size: 12px; color: #5A635A; }
    .slide { max-width: 960px; margin: 0 auto 28px; background: #FFFFFF; border: 1px solid #EAECE9; border-radius: 24px; padding: 40px; page-break-after: always; }
    .slide-index { font-size: 12px; letter-spacing: 0.14em; color: #4D6D47; margin-bottom: 12px; }
    .slide h2 { font-size: 28px; margin-bottom: 20px; color: #1C2E1E; }
    .slide ul { list-style: none; display: flex; flex-direction: column; gap: 10px; }
    .slide li { font-size: 16px; line-height: 1.6; color: #5A635A; }
  </style>
</head>
<body>
  <header class="deck-header">
    <h1>${escapeHtml(title)}</h1>
    <span>Prepared with Personal AI Assistant — Sagar®</span>
  </header>
  ${slidesMarkup}
</body>
</html>`;
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to read audio recording.'));
    reader.readAsDataURL(blob);
  });
}

export function AssistantSection({
  requestedModeId,
  onContactClick,
}: AssistantSectionProps) {
  const { user, isSigningIn, signInWithGoogle, signOut } = useAuth();

  const [activeMode, setActiveMode] = useState<AssistantModeConfig>(
    ASSISTANT_MODES[0]
  );
  const [language, setLanguage] =
    useState<(typeof LANGUAGES)[number]>('Simple English');
  const [outputStyle, setOutputStyle] =
    useState<(typeof OUTPUT_STYLES)[number]>('Finished Output');
  const [targetTool, setTargetTool] =
    useState<(typeof TARGET_TOOLS)[number]>('Google AI Studio');
  const [modelTier, setModelTier] = useState<ModelTier>('general');
  const [useSearch, setUseSearch] = useState(false);

  const [promptInput, setPromptInput] = useState('');
  const [messages, setMessages] = useState<PersistedChatMessage[]>([]);
  const [sessionId, setSessionId] = useState<string>(() =>
    sanitizeId(`sess-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`)
  );
  const [isPersistedSession, setIsPersistedSession] = useState(false);
  const [savedSessions, setSavedSessions] = useState<SavedChatSession[]>([]);
  const [showSavedPanel, setShowSavedPanel] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!requestedModeId) return;
    const matched = ASSISTANT_MODES.find((m) => m.id === requestedModeId);
    if (matched) setActiveMode(matched);
  }, [requestedModeId]);

  useEffect(() => {
    if (messages.length === 0 && !isLoading) return;
    const container = chatContainerRef.current;
    if (container) {
      container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
    }
  }, [messages.length, isLoading]);

  useEffect(() => {
    if (!user) {
      setSavedSessions([]);
      setShowSavedPanel(false);
      return;
    }

    let cancelled = false;
    listUserChatSessions(user.uid)
      .then((sessions) => {
        if (!cancelled) setSavedSessions(sessions);
      })
      .catch((err) => {
        console.error('Could not load saved chats:', err);
      });

    return () => {
      cancelled = true;
    };
  }, [user]);

  useEffect(() => {
    return () => {
      mediaStreamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const refreshSavedSessions = async (uid: string) => {
    try {
      const sessions = await listUserChatSessions(uid);
      setSavedSessions(sessions);
    } catch (err) {
      console.error('Could not refresh saved sessions:', err);
    }
  };

  const transcribeBlob = async (blob: Blob, mimeType: string) => {
    setIsTranscribing(true);
    setErrorMsg(null);
    try {
      const audioBase64 = await blobToBase64(blob);
      const res = await fetch('/api/assistant/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ audioBase64, mimeType }),
      });
      const data = (await res.json()) as { transcript?: string; error?: string };
      if (!res.ok || !data.transcript) {
        throw new Error(data.error || 'Could not transcribe audio clip.');
      }
      setPromptInput((prev) =>
        prev.trim() ? `${prev.trim()} ${data.transcript}` : data.transcript!
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unexpected audio transcription error.'
      );
    } finally {
      setIsTranscribing(false);
    }
  };

  const handleToggleRecording = async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setErrorMsg('Microphone recording is not supported in this browser.');
      return;
    }

    setErrorMsg(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      const preferredMime = MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : '';
      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      audioChunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const mime = recorder.mimeType || 'audio/webm';
        const blob = new Blob(audioChunksRef.current, { type: mime });
        stream.getTracks().forEach((track) => track.stop());
        mediaStreamRef.current = null;
        if (blob.size > 0) {
          void transcribeBlob(blob, mime);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      setErrorMsg('Microphone permission was denied or unavailable.');
    }
  };

  const handleAudioFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    await transcribeBlob(file, file.type || 'audio/mpeg');
  };

  const handleSubmit = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = promptInput.trim();
    if (!trimmed || isLoading) return;

    const nextUserMsg: PersistedChatMessage = {
      role: 'user',
      text: trimmed,
      modeLabel: activeMode.label,
    };

    const previousHistory = messages.map((m) => ({ role: m.role, text: m.text }));
    const optimisticMessages = [...messages, nextUserMsg];
    setMessages(optimisticMessages);
    setPromptInput('');
    setErrorMsg(null);
    setIsLoading(true);

    try {
      const response = await fetch('/api/assistant/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: activeMode.id,
          language,
          outputStyle,
          targetTool,
          modelTier,
          useSearch,
          prompt: trimmed,
          history: previousHistory,
        }),
      });

      const data = (await response.json()) as {
        output?: string;
        modelUsed?: string;
        sources?: GroundingSource[];
        error?: string;
      };

      if (!response.ok || !data.output) {
        throw new Error(
          data.error || 'Unable to reach Sagar Personal AI Assistant right now.'
        );
      }

      const modelMsg: PersistedChatMessage = {
        role: 'model',
        text: data.output,
        modeLabel: activeMode.label,
        modelUsed: data.modelUsed,
        sources: data.sources,
      };

      const updatedThread = [...optimisticMessages, modelMsg];
      setMessages(updatedThread);

      if (user && user.emailVerified) {
        const sessionTitle =
          updatedThread.find((m) => m.role === 'user')?.text.slice(0, 72) ||
          activeMode.label;
        await saveChatSession({
          uid: user.uid,
          sessionId,
          title: sessionTitle,
          modeId: activeMode.id,
          modelTier,
          messages: updatedThread,
          isNew: !isPersistedSession,
        });
        setIsPersistedSession(true);
        void refreshSavedSessions(user.uid);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'An unexpected error occurred while generating output.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartNewSession = () => {
    setMessages([]);
    setErrorMsg(null);
    setSessionId(
      sanitizeId(`sess-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`)
    );
    setIsPersistedSession(false);
  };

  const handleLoadSession = (sess: SavedChatSession) => {
    const matchedMode = ASSISTANT_MODES.find((m) => m.id === sess.modeId);
    if (matchedMode) setActiveMode(matchedMode);
    setModelTier(sess.modelTier || 'general');
    setSessionId(sess.sessionId);
    setMessages(sess.messages || []);
    setIsPersistedSession(true);
    setShowSavedPanel(false);
    setErrorMsg(null);
  };

  const handleDeleteSession = async (targetSessionId: string) => {
    if (!user) return;
    try {
      await deleteChatSession(user.uid, targetSessionId);
      setSavedSessions((prev) => prev.filter((s) => s.sessionId !== targetSessionId));
      if (targetSessionId === sessionId) {
        handleStartNewSession();
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to delete saved session.');
    }
  };

  const handleCopy = async (text: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 2000);
    } catch {
      setCopiedIdx(null);
    }
  };

  const handleDownloadMarkdown = (text: string, idx: number) => {
    const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sagar-${activeMode.id}-${idx + 1}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadSlideDeck = (text: string) => {
    const html = buildStandaloneSlideDeckHtml(activeMode.label, text);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sagar-presentation-deck.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <div className="w-full bg-[#FAFBF9]">
        <section
          id="assistant"
          className="scroll-mt-16 relative z-10 w-full bg-white text-[#1C2E1E] rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px] px-5 sm:px-8 md:px-10 pt-20 sm:pt-24 md:pt-28 pb-20 sm:pb-24"
        >
          <div className="max-w-6xl mx-auto">
            <FadeIn delay={0} y={30}>
              <div className="flex flex-col items-center text-center gap-4 mb-10 sm:mb-14">
                <p className="text-xs sm:text-sm uppercase tracking-widest text-[#4D6D47]">
                  Personal AI Assistant — Sagar
                </p>
                <h2
                  className="font-display moss-heading font-black uppercase leading-none tracking-tight"
                  style={{ fontSize: 'clamp(2.6rem, 8.5vw, 110px)' }}
                >
                  AI Studio
                </h2>
                <p className="text-sm sm:text-base font-normal text-[#5A635A] max-w-2xl leading-relaxed">
                  {SAGAR_PROFILE.philosophy} Multi-turn AI workspace with live Google Search grounding, voice transcription, and saved cloud sessions.
                </p>

                {/* Google Sign-In & Saved Session Bar */}
                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                  {user ? (
                    <>
                      <div className="inline-flex items-center gap-2 rounded-full bg-[#FAFBF9] border border-[#EAECE9] pl-2 pr-3.5 py-1.5 text-xs text-[#1C2E1E]">
                        {user.photoURL ? (
                          <img
                            src={user.photoURL}
                            alt={user.displayName || 'User'}
                            className="w-5 h-5 rounded-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <span className="w-5 h-5 rounded-full bg-[#1C2E1E] text-white flex items-center justify-center text-[10px] font-medium">
                            {(user.displayName || 'S').charAt(0).toUpperCase()}
                          </span>
                        )}
                        <span className="font-medium max-w-[160px] truncate">
                          {user.displayName || user.email}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setShowSavedPanel((prev) => !prev)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#EAECE9] bg-white px-3.5 py-1.5 text-xs uppercase tracking-wider text-[#1C2E1E] hover:border-[#4D6D47] transition-colors cursor-pointer"
                      >
                        <History className="w-3.5 h-3.5 text-[#4D6D47]" />
                        <span>Saved Chats ({savedSessions.length})</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => void signOut()}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#EAECE9] bg-white px-3.5 py-1.5 text-xs uppercase tracking-wider text-[#5A635A] hover:text-[#1C2E1E] transition-colors cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign out</span>
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      disabled={isSigningIn}
                      onClick={() => void signInWithGoogle()}
                      className="inline-flex items-center gap-2 rounded-full bg-[#1C2E1E] text-white px-5 py-2 text-xs uppercase tracking-widest font-medium hover:bg-[#27402A] transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {isSigningIn ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <LogIn className="w-3.5 h-3.5" />
                      )}
                      <span>Sign in with Google to Sync Chats</span>
                    </button>
                  )}
                </div>
              </div>
            </FadeIn>

            {/* Saved Sessions Collapsible Strip */}
            {user && showSavedPanel && (
              <div className="mb-6 rounded-3xl border border-[#EAECE9] bg-[#FAFBF9] p-4 sm:p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold uppercase tracking-widest text-[#4D6D47]">
                    Saved Cloud Sessions
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowSavedPanel(false)}
                    className="text-xs text-[#5A635A] hover:text-[#1C2E1E] cursor-pointer"
                  >
                    Close
                  </button>
                </div>
                {savedSessions.length === 0 ? (
                  <p className="text-xs text-[#5A635A]">
                    No saved sessions yet. Start a conversation below to save it automatically.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {savedSessions.map((sess) => {
                      const isCurrent = sess.sessionId === sessionId;
                      return (
                        <div
                          key={sess.sessionId}
                          className={`flex items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 text-left transition-colors ${
                            isCurrent
                              ? 'bg-[#1C2E1E] text-white border-[#1C2E1E]'
                              : 'bg-white text-[#1C2E1E] border-[#EAECE9] hover:border-[#4D6D47]/50'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => handleLoadSession(sess)}
                            className="flex-1 min-w-0 text-left cursor-pointer"
                          >
                            <p className="text-xs font-medium truncate">{sess.title}</p>
                            <p
                              className={`text-[11px] uppercase tracking-wider mt-0.5 ${
                                isCurrent ? 'text-[#88A882]' : 'text-[#738273]'
                              }`}
                            >
                              {sess.messages?.length || 0} turns · {sess.modelTier}
                            </p>
                          </button>
                          <button
                            type="button"
                            aria-label="Delete saved session"
                            onClick={() => void handleDeleteSession(sess.sessionId)}
                            className={`p-1.5 rounded-lg cursor-pointer ${
                              isCurrent
                                ? 'text-white/70 hover:text-white'
                                : 'text-[#738273] hover:text-[#1C2E1E]'
                            }`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Daylight Botanical AI Workspace Card */}
            <div className="rounded-[32px] sm:rounded-[40px] border border-[#EAECE9] bg-[#FAFBF9] p-4 sm:p-6 md:p-8 flex flex-col gap-6 shadow-sm">
              {/* 8 Domain Mode Tabs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
                {ASSISTANT_MODES.map((mode) => {
                  const isSelected = activeMode.id === mode.id;
                  return (
                    <motion.button
                      key={mode.id}
                      type="button"
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setActiveMode(mode)}
                      className={`flex flex-col items-start text-left rounded-2xl p-3 sm:p-4 border transition-colors duration-200 cursor-pointer ${
                        isSelected
                          ? 'bg-[#1C2E1E] text-white border-[#1C2E1E] shadow-md shadow-emerald-950/10'
                          : 'bg-white text-[#1C2E1E] border-[#EAECE9] hover:border-[#4D6D47]/50 hover:bg-[#F1F3F1]/50'
                      }`}
                    >
                      <span
                        className={`text-[11px] font-semibold uppercase tracking-widest ${
                          isSelected ? 'text-[#88A882]' : 'text-[#738273]'
                        }`}
                      >
                        {mode.code}
                      </span>
                      <span className="text-xs sm:text-sm font-medium uppercase tracking-wide mt-1 whitespace-nowrap truncate w-full">
                        {mode.label}
                      </span>
                    </motion.button>
                  );
                })}
              </div>

              {/* Preferences & Model Routing Toolbar */}
              <div className="flex flex-col gap-3 py-4 border-y border-[#EAECE9]">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-col gap-0.5 max-w-md">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#1C2E1E]">
                      {activeMode.label}
                    </span>
                    <span className="text-xs text-[#5A635A]">
                      {activeMode.subtitle}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {/* Reasoning / Model Tier Selector */}
                    <div className="flex items-center gap-1 p-1 rounded-xl bg-white border border-[#EAECE9]">
                      {MODEL_TIERS.map((tier) => (
                        <button
                          key={tier.id}
                          type="button"
                          onClick={() => setModelTier(tier.id)}
                          title={`Reasoning tier: ${tier.label} (${tier.badge})`}
                          className={`px-2.5 py-1.5 rounded-lg text-[11px] uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
                            modelTier === tier.id
                              ? 'bg-[#1C2E1E] text-white font-medium'
                              : 'text-[#5A635A] hover:text-[#1C2E1E]'
                          }`}
                        >
                          {tier.label}
                        </button>
                      ))}
                    </div>

                    {/* Live Google Search Grounding Toggle */}
                    <button
                      type="button"
                      onClick={() => setUseSearch((prev) => !prev)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-[11px] uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
                        useSearch
                          ? 'bg-[#4D6D47] text-white border-[#4D6D47] font-medium'
                          : 'bg-white text-[#5A635A] border-[#EAECE9] hover:border-[#4D6D47]/50'
                      }`}
                    >
                      <Globe className="w-3.5 h-3.5" />
                      <span>Search Grounding</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {/* Language Selector */}
                  <div className="flex items-center gap-1 p-1 rounded-xl bg-white border border-[#EAECE9]">
                    {LANGUAGES.map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => setLanguage(lang)}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
                          language === lang
                            ? 'bg-[#1C2E1E] text-white font-medium'
                            : 'text-[#5A635A] hover:text-[#1C2E1E]'
                        }`}
                      >
                        {lang}
                      </button>
                    ))}
                  </div>

                  {/* Output Style Selector */}
                  <div className="flex items-center gap-1 p-1 rounded-xl bg-white border border-[#EAECE9]">
                    {OUTPUT_STYLES.map((style) => (
                      <button
                        key={style}
                        type="button"
                        onClick={() => setOutputStyle(style)}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
                          outputStyle === style
                            ? 'bg-[#1C2E1E] text-white font-medium'
                            : 'text-[#5A635A] hover:text-[#1C2E1E]'
                        }`}
                      >
                        {style}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Target AI Tool (Prompt Engineering) */}
              {activeMode.id === 'prompt_engineering' && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs uppercase tracking-wider text-[#5A635A] mr-1">
                    Target AI Tool:
                  </span>
                  {TARGET_TOOLS.map((tool) => (
                    <button
                      key={tool}
                      type="button"
                      onClick={() => setTargetTool(tool)}
                      className={`px-3 py-1.5 rounded-lg text-xs uppercase tracking-wider border transition-colors cursor-pointer whitespace-nowrap ${
                        targetTool === tool
                          ? 'bg-[#1C2E1E] text-white border-[#1C2E1E] font-medium'
                          : 'bg-white text-[#5A635A] border-[#EAECE9] hover:border-[#1C2E1E]/40'
                      }`}
                    >
                      {tool}
                    </button>
                  ))}
                </div>
              )}

              {/* Scrollable Multi-Turn Conversation Thread */}
              <div
                ref={chatContainerRef}
                className="rounded-2xl bg-white border border-[#EAECE9] p-4 sm:p-6 min-h-[280px] max-h-[540px] overflow-y-auto flex flex-col gap-5"
              >
                {messages.length === 0 ? (
                  <div className="flex flex-col gap-4 my-auto">
                    <p className="text-xs uppercase tracking-widest text-[#738273]">
                      Quick Starter Prompts · {activeMode.label}
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {activeMode.starters.map((starter) => (
                        <motion.button
                          key={starter}
                          type="button"
                          whileHover={{ y: -2 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setPromptInput(starter)}
                          className="text-left p-4 rounded-2xl border border-[#EAECE9] bg-[#FAFBF9] hover:border-[#4D6D47]/60 hover:bg-white transition-colors text-xs sm:text-sm font-normal text-[#1C2E1E] leading-relaxed cursor-pointer"
                        >
                          {starter}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                ) : (
                  messages.map((msg, idx) => (
                    <motion.div
                      key={`msg-${idx}`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                      className={`flex flex-col gap-2 ${
                        msg.role === 'user'
                          ? 'items-end'
                          : 'items-start border-t border-[#EAECE9] pt-4 first:border-t-0 first:pt-0'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full gap-3">
                        <span className="text-[11px] uppercase tracking-widest text-[#738273]">
                          {msg.role === 'user'
                            ? `${user?.displayName || 'Sagar'} · ${msg.modeLabel || activeMode.label}`
                            : `Personal AI Assistant${msg.modelUsed ? ` · ${msg.modelUsed}` : ''}`}
                        </span>

                        {msg.role === 'model' && (
                          <div className="flex items-center gap-2">
                            {activeMode.id === 'presentation' && (
                              <button
                                type="button"
                                onClick={() => handleDownloadSlideDeck(msg.text)}
                                className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[#1C2E1E] hover:bg-[#FAFBF9] px-2.5 py-1 rounded-lg border border-[#EAECE9] cursor-pointer"
                              >
                                <FileDown className="w-3.5 h-3.5" />
                                <span>Slides (.html)</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleDownloadMarkdown(msg.text, idx)}
                              className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[#1C2E1E] hover:bg-[#FAFBF9] px-2.5 py-1 rounded-lg border border-[#EAECE9] cursor-pointer"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>.md</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCopy(msg.text, idx)}
                              className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[#1C2E1E] hover:bg-[#FAFBF9] px-2.5 py-1 rounded-lg border border-[#EAECE9] cursor-pointer"
                            >
                              {copiedIdx === idx ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-[#4D6D47]" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          </div>
                        )}
                      </div>

                      {msg.role === 'user' ? (
                        <div className="rounded-2xl bg-[#1C2E1E] text-white px-4 py-3 text-sm max-w-2xl leading-relaxed">
                          {msg.text}
                        </div>
                      ) : (
                        <div className="w-full flex flex-col gap-3">
                          <div className="w-full text-sm sm:text-[15px] font-normal text-neutral-800 leading-relaxed whitespace-pre-wrap">
                            {msg.text}
                          </div>

                          {msg.sources && msg.sources.length > 0 && (
                            <div className="pt-2 border-t border-[#EAECE9]/80 flex flex-col gap-1.5">
                              <span className="text-[11px] uppercase tracking-widest text-[#4D6D47]">
                                Grounded Web Sources
                              </span>
                              <div className="flex flex-wrap gap-2">
                                {msg.sources.map((src) => (
                                  <a
                                    key={src.uri}
                                    href={src.uri}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAECE9] bg-[#FAFBF9] px-2.5 py-1 text-xs text-[#1C2E1E] hover:border-[#4D6D47] transition-colors max-w-[280px]"
                                  >
                                    <ExternalLink className="w-3 h-3 shrink-0 text-[#4D6D47]" />
                                    <span className="truncate">{src.title}</span>
                                  </a>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </motion.div>
                  ))
                )}

                {isLoading && (
                  <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-[#4D6D47] pt-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>
                      Generating {activeMode.label}
                      {useSearch ? ' with Google Search' : ''}...
                    </span>
                  </div>
                )}

                {errorMsg && (
                  <div
                    role="alert"
                    className="rounded-xl border border-[#EAECE9] bg-[#FAFBF9] px-4 py-3 text-xs sm:text-sm text-[#1C2E1E]"
                  >
                    {errorMsg}
                  </div>
                )}
              </div>

              {/* Prompt Composer + Voice Transcription */}
              <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <textarea
                  rows={3}
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                      void handleSubmit();
                    }
                  }}
                  placeholder={activeMode.placeholder}
                  className="w-full rounded-2xl border border-[#EAECE9] bg-white px-4 py-3.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-[#1C2E1E] focus:outline-none resize-none"
                />

                <input
                  ref={uploadInputRef}
                  type="file"
                  accept="audio/*"
                  onChange={(e) => void handleAudioFileUpload(e)}
                  className="hidden"
                />

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={isTranscribing || isLoading}
                      onClick={() => void handleToggleRecording()}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-45 ${
                        isRecording
                          ? 'bg-[#1C2E1E] text-white border-[#1C2E1E]'
                          : 'bg-white text-[#1C2E1E] border-[#EAECE9] hover:border-[#4D6D47]'
                      }`}
                    >
                      {isTranscribing ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Transcribing...</span>
                        </>
                      ) : isRecording ? (
                        <>
                          <Square className="w-3.5 h-3.5" />
                          <span>Stop Voice</span>
                        </>
                      ) : (
                        <>
                          <Mic className="w-3.5 h-3.5 text-[#4D6D47]" />
                          <span>Voice Input</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={isTranscribing || isRecording || isLoading}
                      onClick={() => uploadInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#EAECE9] bg-white px-3 py-2 text-xs uppercase tracking-wider text-[#5A635A] hover:text-[#1C2E1E] hover:border-[#4D6D47] transition-colors cursor-pointer disabled:opacity-45"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Upload Audio</span>
                    </button>

                    {messages.length > 0 && (
                      <button
                        type="button"
                        onClick={handleStartNewSession}
                        className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#5A635A] hover:text-[#1C2E1E] transition-colors cursor-pointer px-2"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>New Session</span>
                      </button>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading || !promptInput.trim()}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1C2E1E] text-white px-7 py-3 text-xs sm:text-sm font-medium uppercase tracking-widest cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed hover:bg-[#27402A] transition-colors"
                  >
                    {isLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                    <span>Generate</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </section>
      </div>

      {/* Deep Forest-Moss Closing Band (Mindset, Future Goals & Brand) */}
      <div className="w-full bg-white">
        <footer
          id="journey"
          className="scroll-mt-16 relative z-10 w-full bg-[#1C2E1E] text-[#FAFBF9] rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px] px-5 sm:px-8 md:px-10 py-20 sm:py-24"
        >
          <div className="max-w-6xl mx-auto flex flex-col gap-12">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16">
              <FadeIn delay={0.05} y={20}>
                <div className="flex flex-col gap-4">
                  <span className="text-xs uppercase tracking-widest text-[#88A882]">
                    Mindset &amp; Philosophy
                  </span>
                  <ul className="flex flex-col gap-2 text-xl sm:text-2xl font-medium uppercase tracking-tight text-white">
                    {SAGAR_PROFILE.mindset.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                  <p className="text-sm font-light text-[#E8EFE9]/85 pt-2">
                    &ldquo;{SAGAR_PROFILE.philosophy}&rdquo;
                  </p>
                </div>
              </FadeIn>

              <FadeIn delay={0.1} y={20}>
                <div className="flex flex-col gap-4">
                  <span className="text-xs uppercase tracking-widest text-[#88A882]">
                    Future Goals &amp; Career Roadmap
                  </span>
                  <p className="text-sm font-light text-[#E8EFE9]/85 leading-relaxed">
                    {SAGAR_PROFILE.futureGoals.join(' · ')}
                  </p>
                </div>
              </FadeIn>
            </div>

            <div className="pt-8 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="flex flex-col gap-1">
                <p className="text-sm sm:text-base font-medium uppercase tracking-wider text-white">
                  {SAGAR_PROFILE.name}&reg; — {SAGAR_PROFILE.identity}
                </p>
                <p className="text-xs uppercase tracking-widest text-[#E8EFE9]/70">
                  {SAGAR_PROFILE.location} · {SAGAR_PROFILE.tagline}
                </p>
              </div>

              <button
                type="button"
                onClick={onContactClick}
                className="inline-flex items-center gap-2 rounded-full bg-white text-[#1C2E1E] px-7 py-3.5 text-xs sm:text-sm font-semibold uppercase tracking-widest hover:bg-[#FAFBF9]/90 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Get in touch</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
