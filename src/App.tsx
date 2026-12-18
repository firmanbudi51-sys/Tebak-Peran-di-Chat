import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Award,
  Check,
  Clock,
  Pause,
  Play,
  Quote,
  RefreshCw,
  RotateCcw,
  Send,
  User,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  CERTIFICATE_MIN_SCORE,
  CONFLICTS,
  MAX_TOTAL_SCORE,
  POINTS_PER_ROLE,
  ROLES,
  SAPAAN_CHIPS,
  TOTAL_ROLES_COUNT,
  evaluateLocal,
  getInitialMessages,
  getLocalNpcReply,
  shuffleRoles,
  type ChatMessage,
  type EvalResult,
  type RoleDef,
  type RoleId,
  type RoundRecord,
} from "./gameData";
import { soundFX } from "./sound";
import { CheatSheetPanel } from "./components/CheatSheetPanel";
import { AssessmentCertificateModal } from "./components/AssessmentCertificateModal";
import {
  MysteryEmblem,
  RoleEmblem,
  TitleLockup,
} from "./components/RoleEmblems";

type GameState =
  | "TITLE_MENU"
  | "PLAYING"
  | "PAUSED"
  | "GUESSING"
  | "ROUND_SUMMARY";

interface StoredSession {
  studentName: string;
  sessionRoleIds: RoleId[];
  currentRoundIdx: number;
  roundHistory: RoundRecord[];
  bestScore: number;
}

const SESSION_KEY = "tebak_peran_sunda_session_v2";
const ROUND_SECONDS = 90;
const TITLE_ART_URL =
  "/src/assets/images/sunda_classroom_backdrop_1797602431156.jpg";

function resolveRolesFromIds(ids?: RoleId[]): RoleDef[] {
  if (!ids || ids.length !== TOTAL_ROLES_COUNT) {
    return shuffleRoles();
  }
  const mapped = ids
    .map((id) => ROLES.find((r) => r.id === id))
    .filter((r): r is RoleDef => Boolean(r));
  return mapped.length === TOTAL_ROLES_COUNT ? mapped : shuffleRoles();
}

function loadSession(): StoredSession {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) {
      return {
        studentName: "",
        sessionRoleIds: shuffleRoles().map((r) => r.id),
        currentRoundIdx: 0,
        roundHistory: [],
        bestScore: 0,
      };
    }
    const parsed = JSON.parse(raw) as Partial<StoredSession>;
    const validRoles = resolveRolesFromIds(parsed.sessionRoleIds);
    const history = Array.isArray(parsed.roundHistory)
      ? parsed.roundHistory
      : [];
    const idx =
      typeof parsed.currentRoundIdx === "number"
        ? Math.max(0, Math.min(TOTAL_ROLES_COUNT - 1, parsed.currentRoundIdx))
        : 0;
    return {
      studentName: typeof parsed.studentName === "string" ? parsed.studentName : "",
      sessionRoleIds: validRoles.map((r) => r.id),
      currentRoundIdx: idx,
      roundHistory: history,
      bestScore: typeof parsed.bestScore === "number" ? parsed.bestScore : 0,
    };
  } catch {
    return {
      studentName: "",
      sessionRoleIds: shuffleRoles().map((r) => r.id),
      currentRoundIdx: 0,
      roundHistory: [],
      bestScore: 0,
    };
  }
}

function saveSession(session: StoredSession) {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage errors in private mode
  }
}

function formatTimer(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function App() {
  const initialSession = useMemo(() => loadSession(), []);

  const [gameState, setGameState] = useState<GameState>("TITLE_MENU");
  const [studentName, setStudentName] = useState<string>(
    initialSession.studentName
  );
  const [sessionRoles, setSessionRoles] = useState<RoleDef[]>(() =>
    resolveRolesFromIds(initialSession.sessionRoleIds)
  );
  const [currentRoundIdx, setCurrentRoundIdx] = useState<number>(
    initialSession.currentRoundIdx
  );
  const [roundHistory, setRoundHistory] = useState<RoundRecord[]>(
    initialSession.roundHistory
  );
  const [bestScore, setBestScore] = useState<number>(initialSession.bestScore);

  const userRole = sessionRoles[currentRoundIdx] || sessionRoles[0];
  const npcRoles = useMemo(() => {
    const others = sessionRoles.filter((r) => r.id !== userRole.id);
    return others.slice(0, 3);
  }, [sessionRoles, userRole]);

  const [secondsLeft, setSecondsLeft] = useState(ROUND_SECONDS);
  const [conflictIdx, setConflictIdx] = useState(0);
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    getInitialMessages(userRole, npcRoles)
  );
  const [input, setInput] = useState("");
  const [loadingNpc, setLoadingNpc] = useState(false);

  const [roundEvals, setRoundEvals] = useState<EvalResult[]>([]);
  const [lastEval, setLastEval] = useState<EvalResult | null>(null);
  const [lastRoundResult, setLastRoundResult] = useState<RoundRecord | null>(
    null
  );

  const [guessRoleId, setGuessRoleId] = useState<RoleId>(ROLES[0].id);
  const [evidence, setEvidence] = useState("");
  const [muted, setMuted] = useState(false);
  const [aiAvailable, setAiAvailable] = useState<boolean | null>(null);
  const [resetToast, setResetToast] = useState(false);

  const [modalTab, setModalTab] = useState<"asesmen" | "sertifikat" | null>(
    null
  );

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const evidenceRef = useRef<HTMLTextAreaElement | null>(null);

  const totalScore = useMemo(
    () => roundHistory.reduce((sum, r) => sum + r.pointsEarned, 0),
    [roundHistory]
  );

  const isSessionComplete = roundHistory.length >= TOTAL_ROLES_COUNT;

  useEffect(() => {
    saveSession({
      studentName,
      sessionRoleIds: sessionRoles.map((r) => r.id),
      currentRoundIdx,
      roundHistory,
      bestScore,
    });
  }, [studentName, sessionRoles, currentRoundIdx, roundHistory, bestScore]);

  useEffect(() => {
    fetch("/api/health")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { aiEnabled?: boolean } | null) => {
        if (data && typeof data.aiEnabled === "boolean") {
          setAiAvailable(data.aiEnabled);
        }
      })
      .catch(() => setAiAvailable(false));
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loadingNpc]);

  const prepareRoundBoard = useCallback(
    (targetRole: RoleDef, allRoles: RoleDef[], nextConflictIdx: number) => {
      const npcs = allRoles.filter((r) => r.id !== targetRole.id).slice(0, 3);
      setMessages(getInitialMessages(targetRole, npcs));
      setSecondsLeft(ROUND_SECONDS);
      setConflictIdx(nextConflictIdx);
      setInput("");
      setRoundEvals([]);
      setLastEval(null);
      setLastRoundResult(null);
      setGuessRoleId(ROLES[0].id);
      setEvidence("");
      setLoadingNpc(false);
    },
    []
  );

  const handleStartOrContinue = useCallback(() => {
    if (isSessionComplete) {
      const freshRoles = shuffleRoles();
      setSessionRoles(freshRoles);
      setCurrentRoundIdx(0);
      setRoundHistory([]);
      prepareRoundBoard(freshRoles[0], freshRoles, 0);
    } else {
      const nextIdx = roundHistory.length;
      setCurrentRoundIdx(nextIdx);
      const nextRole = sessionRoles[nextIdx] || sessionRoles[0];
      prepareRoundBoard(nextRole, sessionRoles, nextIdx % CONFLICTS.length);
    }
    setGameState("PLAYING");
    soundFX.playClick();
  }, [isSessionComplete, roundHistory.length, sessionRoles, prepareRoundBoard]);

  const handleStartFreshCampaign = useCallback(() => {
    const freshRoles = shuffleRoles();
    setSessionRoles(freshRoles);
    setCurrentRoundIdx(0);
    setRoundHistory([]);
    prepareRoundBoard(freshRoles[0], freshRoles, 0);
    setGameState("PLAYING");
    soundFX.playClick();
  }, [prepareRoundBoard]);

  const handleResetAll = useCallback(() => {
    const freshRoles = shuffleRoles();
    setSessionRoles(freshRoles);
    setCurrentRoundIdx(0);
    setRoundHistory([]);
    setBestScore(0);
    setStudentName("");
    prepareRoundBoard(freshRoles[0], freshRoles, 0);
    soundFX.playClick();
    setResetToast(true);
    window.setTimeout(() => setResetToast(false), 2400);
  }, [prepareRoundBoard]);

  // Keyboard shortcuts: Enter/Space on Title (when not typing in input), Esc to Pause/Resume
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (modalTab !== null) {
        if (e.key === "Escape") {
          setModalTab(null);
        }
        return;
      }

      const target = e.target as HTMLElement | null;
      const isTyping =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target?.isContentEditable;

      if (gameState === "TITLE_MENU" && !isTyping) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleStartOrContinue();
        }
      } else if (e.key === "Escape") {
        if (gameState === "PLAYING") {
          setGameState("PAUSED");
          soundFX.playClick();
        } else if (gameState === "PAUSED") {
          setGameState("PLAYING");
          soundFX.playClick();
        }
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [gameState, modalTab, handleStartOrContinue]);

  // Countdown timer during active chat
  useEffect(() => {
    if (gameState !== "PLAYING" || modalTab !== null) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setGameState("GUESSING");
          soundFX.playTick();
          return 0;
        }
        if (prev <= 11) {
          soundFX.playTick();
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [gameState, modalTab]);

  function toggleMute() {
    const next = !muted;
    setMuted(next);
    soundFX.setMuted(next);
  }

  function handleInsertWord(word: string) {
    if (gameState !== "PLAYING") return;
    setInput((prev) => {
      const trimmed = prev.trimEnd();
      return trimmed ? `${trimmed} ${word} ` : `${word} `;
    });
    soundFX.playClick();
    inputRef.current?.focus();
  }

  function handleQuoteMessage(text: string) {
    setEvidence(text);
    soundFX.playClick();
    if (gameState === "PLAYING") {
      setGameState("GUESSING");
    }
    setTimeout(() => evidenceRef.current?.focus(), 60);
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || gameState !== "PLAYING" || loadingNpc) return;

    const nowStr = new Date().toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: studentName.trim() ? `${studentName.trim()} (Rahasia)` : "Kamu (Peran Rahasia)",
      roleId: userRole.id,
      text: trimmed,
      isUser: true,
      timestamp: nowStr,
    };

    const nextNpc = npcRoles[messages.length % npcRoles.length];
    const updatedHistory = [...messages, userMsg];
    setMessages(updatedHistory);
    setInput("");
    setLoadingNpc(true);
    soundFX.playSend();

    const evalPromise = fetch("/api/evaluate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: trimmed, userRoleId: userRole.id }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .catch(() => null);

    const npcPromise = fetch("/api/npc-reply", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userText: trimmed,
        npcRoleId: nextNpc.id,
        userRoleId: userRole.id,
        conflictIdx,
        turnCount: messages.length,
        history: updatedHistory.slice(-4).map((m) => ({
          sender: m.sender,
          text: m.text,
        })),
      }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .catch(() => null);

    const [evalData, npcData] = await Promise.all([evalPromise, npcPromise]);

    const finalEval: EvalResult =
      evalData && typeof evalData.registerScore === "number"
        ? evalData
        : evaluateLocal(trimmed, userRole.id);

    setLastEval(finalEval);
    setRoundEvals((prev) => [...prev, finalEval]);

    const replyText =
      npcData && typeof npcData.reply === "string" && npcData.reply.trim()
        ? npcData.reply.trim()
        : getLocalNpcReply(userRole.id, conflictIdx, messages.length);

    const npcLabels = ["Peserta B", "Peserta C", "Peserta D"];
    const npcIdx = npcRoles.findIndex((r) => r.id === nextNpc.id);
    const senderName = npcLabels[npcIdx >= 0 ? npcIdx : 0];

    const npcMsg: ChatMessage = {
      id: `n-${Date.now()}`,
      sender: senderName,
      roleId: nextNpc.id,
      text: replyText,
      timestamp: new Date().toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setMessages((prev) => [...prev, npcMsg]);
    setLoadingNpc(false);
    soundFX.playReceive();
  }

  function handleReveal(e: React.FormEvent) {
    e.preventDefault();
    const isCorrect = guessRoleId === userRole.id;
    const pointsEarned = isCorrect ? POINTS_PER_ROLE : 0;

    const hadPenalty = roundEvals.some((ev) => ev.indoPenalty < 0);
    const avgReg =
      roundEvals.length > 0
        ? (
            roundEvals.reduce((sum, ev) => sum + ev.registerScore, 0) /
            roundEvals.length
          ).toFixed(1)
        : "0.0";

    const avgRegisterNote =
      roundEvals.length === 0
        ? "Langsung menebak tanpa giliran chat."
        : hadPenalty
        ? `Rata-rata register ${avgReg}/2 · sempat terdeteksi kata Indonesia`
        : `Rata-rata register ${avgReg}/2 · kosakata Sunda terjaga`;

    const record: RoundRecord = {
      roundNumber: currentRoundIdx + 1,
      actualRoleId: userRole.id,
      guessedRoleId: guessRoleId,
      isCorrect,
      pointsEarned,
      evidence: evidence.trim(),
      chatTurns: roundEvals.length,
      avgRegisterNote,
      hadIndoPenalty: hadPenalty,
    };

    const nextHistory = [
      ...roundHistory.filter((r) => r.roundNumber !== record.roundNumber),
      record,
    ].sort((a, b) => a.roundNumber - b.roundNumber);

    const nextTotal = nextHistory.reduce((sum, r) => sum + r.pointsEarned, 0);

    setRoundHistory(nextHistory);
    setLastRoundResult(record);
    setBestScore((prev) => Math.max(prev, nextTotal));
    setGameState("ROUND_SUMMARY");

    if (isCorrect) {
      soundFX.playRevealWin();
    } else {
      soundFX.playRevealMiss();
    }
  }

  function handleNextRound() {
    if (roundHistory.length >= TOTAL_ROLES_COUNT) {
      setModalTab("asesmen");
      return;
    }
    const nextIdx = roundHistory.length;
    setCurrentRoundIdx(nextIdx);
    const nextRole = sessionRoles[nextIdx] || sessionRoles[0];
    prepareRoundBoard(nextRole, sessionRoles, nextIdx % CONFLICTS.length);
    setGameState("PLAYING");
    soundFX.playClick();
  }

  const activeConflict = CONFLICTS[conflictIdx];
  const isTimerLow = secondsLeft <= 15 && gameState === "PLAYING";

  return (
    <>
      {gameState === "TITLE_MENU" ? (
        <main className="relative w-full h-dvh min-h-[620px] overflow-hidden bg-[#0F172A] text-slate-50 flex items-center">
          <img
            src={TITLE_ART_URL}
            alt="Serambi sekolah Sunda di pagi hari dengan buku catatan terbuka"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#0F172A]/95 via-[#0F172A]/80 to-[#0F172A]/40"
            aria-hidden="true"
          />

          {/* Top-Right Home Controls: Input Nama Siswa + Menu Asesmen & Sertifikat + Tombol Reset */}
          <div className="absolute top-4 right-4 left-4 sm:top-6 sm:right-8 sm:left-auto z-20 flex flex-wrap items-center justify-end gap-2.5">
            <div className="relative flex items-center">
              <User
                className="w-4 h-4 text-amber-300 absolute left-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Nama siswa..."
                aria-label="Input nama siswa"
                className="h-10 pl-9 pr-3 w-48 sm:w-56 rounded-lg bg-slate-900/85 border border-slate-400/40 text-sm text-white placeholder:text-slate-300 focus:outline-none focus:border-amber-400"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                setModalTab("asesmen");
                soundFX.playClick();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 h-10 rounded-lg bg-slate-900/85 hover:bg-slate-800 border border-slate-400/40 text-slate-100 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Award className="w-4 h-4 text-amber-300" aria-hidden="true" />
              Asesmen &amp; Sertifikat
            </button>

            <button
              type="button"
              onClick={handleResetAll}
              title="Reset skor, ronde, dan data siswa"
              className="inline-flex items-center gap-1.5 px-3.5 h-10 rounded-lg bg-slate-900/85 hover:bg-red-950/90 border border-slate-400/40 hover:border-red-400/60 text-slate-100 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Reset
            </button>
          </div>

          {resetToast && (
            <div
              role="status"
              className="absolute top-18 right-4 sm:right-8 z-20 px-3.5 py-2 rounded-lg bg-slate-900/95 border border-amber-400/50 text-xs font-medium text-amber-200 shadow-lg"
            >
              Progres, skor, dan nama siswa telah direset.
            </div>
          )}

          {/* Left Hero Lockup & CTA */}
          <div className="relative z-10 w-full max-w-[1200px] mx-auto px-6 sm:px-12 py-12 mt-10 sm:mt-0">
            <div className="max-w-lg space-y-6">
              <TitleLockup className="w-full max-w-[420px] h-auto" />

              <p className="text-slate-200 text-base sm:text-lg leading-relaxed">
                Tebak 10 peran rahasia melalui sapaan dan undak-usuk basa lawan
                bicara di ruang chat. Setiap tebakan tepat bernilai 10 poin
                (skor maksimal 100); raih minimal 60 poin untuk mengunduh
                sertifikat.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={handleStartOrContinue}
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-[0.99] text-slate-950 font-semibold text-base shadow-lg transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                >
                  <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                  {roundHistory.length > 0 && !isSessionComplete
                    ? `Lanjut Ronde ${roundHistory.length + 1}/10`
                    : isSessionComplete
                    ? "Mulai Sesi Baru (10 Peran)"
                    : "Mulai Bermain"}
                </button>

                {(roundHistory.length > 0 || bestScore > 0) && (
                  <div className="text-sm text-slate-200 font-mono-tabular">
                    Skor Sesi:{" "}
                    <strong className="text-amber-300">
                      {totalScore}/{MAX_TOTAL_SCORE}
                    </strong>
                    <span className="mx-2 text-slate-500" aria-hidden="true">
                      ·
                    </span>
                    Ronde: <strong>{roundHistory.length}/10</strong>
                  </div>
                )}
              </div>

              <p className="text-xs text-slate-300/90 tracking-wide pt-1">
                Enter Mulai · Kirim Pesan · Esc Jeda
              </p>
            </div>
          </div>
        </main>
      ) : (
        <div className="h-dvh w-full flex flex-col bg-[#F6F4EE] text-slate-900 overflow-hidden">
          {/* Compact Perimeter Game HUD */}
          <header className="h-14 shrink-0 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="font-display font-bold text-lg text-slate-900 whitespace-nowrap shrink-0">
                Tebak Peran
              </span>
              <span
                className="text-slate-300 hidden sm:inline"
                aria-hidden="true"
              >
                ·
              </span>
              <span className="text-xs sm:text-sm text-slate-600 hidden sm:inline whitespace-nowrap truncate">
                Ronde {currentRoundIdx + 1}/{TOTAL_ROLES_COUNT}
                {studentName.trim() ? ` · ${studentName.trim()}` : ""}
                {aiAvailable !== null &&
                  ` · ${aiAvailable ? "NPC Gemini AI" : "NPC Lokal"}`}
              </span>
            </div>

            <div className="flex items-center gap-3 sm:gap-5 shrink-0">
              <div
                className={`flex items-center gap-1.5 font-mono-tabular text-sm font-semibold ${
                  isTimerLow ? "text-red-700" : "text-slate-800"
                }`}
                aria-live="polite"
              >
                <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{formatTimer(secondsLeft)}</span>
                {isTimerLow && (
                  <span className="text-xs font-sans font-semibold hidden md:inline">
                    (Méh Séép)
                  </span>
                )}
              </div>

              <div className="font-mono-tabular text-sm font-semibold text-slate-900 whitespace-nowrap">
                Skor:{" "}
                <span className="text-teal-800">
                  {totalScore}/{MAX_TOTAL_SCORE}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setModalTab(
                      totalScore >= CERTIFICATE_MIN_SCORE
                        ? "sertifikat"
                        : "asesmen"
                    );
                    soundFX.playClick();
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 h-10 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Award
                    className={`w-3.5 h-3.5 ${
                      totalScore >= CERTIFICATE_MIN_SCORE
                        ? "text-teal-700"
                        : "text-amber-700"
                    }`}
                    aria-hidden="true"
                  />
                  <span className="hidden md:inline">
                    Asesmen &amp; Sertifikat
                  </span>
                </button>

                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={muted ? "Aktifkan suara" : "Matikan suara"}
                  title={muted ? "Aktifkan suara" : "Matikan suara"}
                  className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition-colors cursor-pointer"
                >
                  {muted ? (
                    <VolumeX className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Volume2 className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (gameState === "PLAYING") setGameState("PAUSED");
                    else if (gameState === "PAUSED") setGameState("PLAYING");
                    soundFX.playClick();
                  }}
                  disabled={
                    gameState === "GUESSING" || gameState === "ROUND_SUMMARY"
                  }
                  className="inline-flex items-center gap-1.5 px-3 h-10 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 text-slate-800 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                  Jeda
                </button>
              </div>
            </div>
          </header>

          {/* Main 2-Column Game Arena */}
          <div className="flex-1 min-h-0 max-w-[1320px] w-full mx-auto p-3 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
            {/* Left/Primary: Chat Room */}
            <section
              aria-label="Ruang Obrolan Paguneman"
              className="lg:col-span-7 xl:col-span-8 flex flex-col min-h-0 bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden"
            >
              {/* Secret Role + Conflict Scenario Header */}
              <div className="px-4 py-3 border-b border-slate-200 bg-[#FAF8F3] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  {gameState === "ROUND_SUMMARY" ? (
                    <RoleEmblem
                      roleId={userRole.id}
                      className="w-10 h-10 shrink-0"
                    />
                  ) : (
                    <MysteryEmblem className="w-10 h-10 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900">
                      {gameState === "ROUND_SUMMARY"
                        ? `Peran Aslimu: ${userRole.label}`
                        : `Peran Rahasiamu (${currentRoundIdx + 1}/10): Terkunci`}
                    </div>
                    <p className="text-xs text-slate-600 truncate">
                      Konflik: {activeConflict.title} —{" "}
                      {activeConflict.description}
                    </p>
                  </div>
                </div>

                {gameState === "PLAYING" && (
                  <button
                    type="button"
                    onClick={() => {
                      setConflictIdx((i) => (i + 1) % CONFLICTS.length);
                      soundFX.playClick();
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[38px] self-start sm:self-center cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                    Ganti Konflik
                  </button>
                )}
              </div>

              {/* Scrollable Messages */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5 bg-[#FCFBF8]">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex flex-col animate-msg-enter ${
                      m.isUser ? "items-end" : "items-start"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1 px-1 text-xs text-slate-500">
                      <span className="font-semibold text-slate-700">
                        {m.sender}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">{m.timestamp}</span>
                    </div>

                    <div
                      className={`max-w-[85%] sm:max-w-[78%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                        m.isUser
                          ? "bg-[#1C2536] text-slate-50"
                          : "bg-white border border-slate-200 text-slate-800 shadow-2xs"
                      }`}
                    >
                      <p>{m.text}</p>

                      {!m.isUser &&
                        (gameState === "PLAYING" ||
                          gameState === "GUESSING") && (
                          <div className="mt-2 pt-2 border-t border-slate-100 flex justify-end">
                            <button
                              type="button"
                              onClick={() => handleQuoteMessage(m.text)}
                              className="inline-flex items-center gap-1 text-xs font-medium text-teal-800 hover:text-amber-800 transition-colors cursor-pointer"
                            >
                              <Quote className="w-3 h-3" aria-hidden="true" />
                              Jadikan Bukti
                            </button>
                          </div>
                        )}
                    </div>
                  </div>
                ))}

                {loadingNpc && (
                  <div className="text-xs text-slate-500 italic px-1">
                    Lawan bicara nuju ngetik...
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Last Evaluation Banner */}
              {lastEval && (
                <div
                  className="px-4 py-2.5 border-t border-slate-200 bg-slate-50 text-xs sm:text-sm flex flex-wrap items-center justify-between gap-2 shrink-0"
                  aria-live="polite"
                >
                  <span className="text-slate-800">{lastEval.feedback}</span>
                  <span className="font-mono-tabular font-semibold whitespace-nowrap text-slate-900">
                    Undak-usuk: +{lastEval.registerScore} · Penalti{" "}
                    {lastEval.indoPenalty}
                  </span>
                </div>
              )}

              {/* Chat Composer */}
              {gameState === "PLAYING" && (
                <div className="p-3 sm:p-4 border-t border-slate-200 bg-white space-y-2.5 shrink-0">
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                    {SAPAAN_CHIPS.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => handleInsertWord(chip)}
                        className="px-2.5 py-1.5 rounded-md border border-slate-200 bg-[#FAF8F3] hover:bg-amber-50 hover:border-amber-300 text-xs font-medium text-slate-700 transition-colors whitespace-nowrap shrink-0 min-h-[32px] cursor-pointer"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>

                  <form
                    onSubmit={handleSend}
                    className="flex items-center gap-2"
                  >
                    <input
                      ref={inputRef}
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Tulis 1-2 kalimat paguneman basa Sunda..."
                      aria-label="Tulis pesan bahasa Sunda"
                      className="flex-1 min-w-0 h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900"
                    />
                    <button
                      type="submit"
                      disabled={loadingNpc || !input.trim()}
                      className="inline-flex items-center gap-1.5 px-4 h-11 rounded-lg bg-[#1C2536] hover:bg-slate-800 disabled:opacity-45 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Send className="w-4 h-4" aria-hidden="true" />
                      Kirim
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setGameState("GUESSING");
                        soundFX.playClick();
                      }}
                      className="inline-flex items-center px-3.5 h-11 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Masuk Tebakan
                    </button>
                  </form>
                </div>
              )}

              {gameState === "GUESSING" && (
                <div className="px-4 py-3 border-t border-slate-200 bg-amber-50/70 text-xs sm:text-sm text-slate-800 flex items-center justify-between gap-3 shrink-0">
                  <span>
                    Fase Tebakan aktif. Pilih 1 dari 10 peran rahasia dan
                    sertakan bukti kalimat di panel kanan.
                  </span>
                  {secondsLeft > 0 && (
                    <button
                      type="button"
                      onClick={() => setGameState("PLAYING")}
                      className="text-xs font-semibold text-slate-900 underline underline-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Kembali ke Chat
                    </button>
                  )}
                </div>
              )}
            </section>

            {/* Right Column: Cheat Sheet OR 10-Role Deduction Form */}
            <div className="lg:col-span-5 xl:col-span-4 min-h-0 flex flex-col">
              {gameState === "GUESSING" ? (
                <section
                  aria-label="Formulir Tebak Peran"
                  className="flex flex-col h-full bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden"
                >
                  <div className="px-4 py-3 border-b border-slate-200 bg-[#FAF8F3] flex items-center justify-between gap-2">
                    <div>
                      <h2 className="font-display text-base font-semibold text-slate-900">
                        Tebak Peranmu Sendiri
                      </h2>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Jawaban benar bernilai +10 poin.
                      </p>
                    </div>
                  </div>

                  <form
                    onSubmit={handleReveal}
                    className="flex-1 overflow-y-auto p-4 space-y-4 flex flex-col justify-between"
                  >
                    <div className="space-y-3.5">
                      <div>
                        <span className="block text-xs font-semibold text-slate-700 mb-2">
                          1. Pilih 1 dari 10 Peran Rahasia
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-1.5">
                          {ROLES.map((role) => {
                            const selected = guessRoleId === role.id;
                            return (
                              <button
                                key={role.id}
                                type="button"
                                onClick={() => {
                                  setGuessRoleId(role.id);
                                  soundFX.playClick();
                                }}
                                className={`flex items-center justify-between gap-2 px-2.5 py-2 min-h-[44px] rounded-lg border text-left transition-colors cursor-pointer ${
                                  selected
                                    ? "border-amber-600 bg-amber-50/80 text-slate-950"
                                    : "border-slate-200 bg-white hover:bg-slate-50 text-slate-800"
                                }`}
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <RoleEmblem
                                    roleId={role.id}
                                    className="w-7 h-7 shrink-0"
                                  />
                                  <span className="text-xs font-semibold truncate">
                                    {role.label}
                                  </span>
                                </div>
                                {selected && (
                                  <Check
                                    className="w-3.5 h-3.5 text-amber-700 shrink-0"
                                    aria-hidden="true"
                                  />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="evidence-input"
                          className="block text-xs font-semibold text-slate-700 mb-1.5"
                        >
                          2. Bukti kalimat dari obrolan
                        </label>
                        <textarea
                          id="evidence-input"
                          ref={evidenceRef}
                          rows={2}
                          required
                          value={evidence}
                          onChange={(e) => setEvidence(e.target.value)}
                          placeholder='Klik "Jadikan Bukti" pada pesan di sebelah kiri atau ketik kutipan kalimat...'
                          className="w-full p-2.5 rounded-lg border border-slate-300 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900 resize-none"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full h-11 rounded-xl bg-teal-800 hover:bg-teal-700 text-white font-semibold text-sm transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Buka Peran (Reveal)
                    </button>
                  </form>
                </section>
              ) : (
                <CheatSheetPanel
                  onInsertWord={handleInsertWord}
                  canInsert={gameState === "PLAYING"}
                />
              )}
            </div>
          </div>

          {/* Pause Modal */}
          {gameState === "PAUSED" && (
            <div
              className="fixed inset-0 z-40 bg-slate-950/60 flex items-center justify-center p-4"
              role="dialog"
              aria-modal="true"
              aria-labelledby="pause-title"
            >
              <div className="w-full max-w-sm bg-white border border-slate-200 rounded-xl p-6 shadow-xl space-y-5">
                <div>
                  <h2
                    id="pause-title"
                    className="font-display text-xl font-bold text-slate-900"
                  >
                    Permainan Dijeda
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Timer konflik dihentikan sementara. Tekan Esc atau
                    Lanjutkan untuk kembali ke obrolan.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setGameState("PLAYING");
                      soundFX.playClick();
                    }}
                    className="w-full h-11 rounded-lg bg-[#1C2536] hover:bg-slate-800 text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Lanjutkan
                  </button>
                  <button
                    type="button"
                    onClick={handleStartFreshCampaign}
                    className="w-full h-11 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-800 text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Mulai Sesi Baru (10 Peran)
                  </button>
                  <button
                    type="button"
                    onClick={() => setGameState("TITLE_MENU")}
                    className="w-full h-11 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-50 text-sm font-medium transition-colors cursor-pointer"
                  >
                    Kembali ke Layar Judul
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Round Summary / Reveal Modal */}
          {gameState === "ROUND_SUMMARY" && lastRoundResult && (
            <div
              className="fixed inset-0 z-40 bg-slate-950/65 flex items-center justify-center p-4"
              role="dialog"
              aria-modal="true"
              aria-labelledby="reveal-title"
            >
              <div className="w-full max-w-lg bg-white border border-slate-200 rounded-xl p-6 shadow-xl space-y-5 max-h-[90dvh] overflow-y-auto">
                <div className="flex items-start gap-4">
                  <RoleEmblem
                    roleId={userRole.id}
                    className="w-14 h-14 shrink-0"
                  />
                  <div>
                    <div
                      className={`text-xs font-semibold ${
                        lastRoundResult.isCorrect
                          ? "text-teal-800"
                          : "text-amber-800"
                      }`}
                    >
                      {lastRoundResult.isCorrect
                        ? `Tebakan Tepat · +${POINTS_PER_ROLE} Poin`
                        : "Belum Tepat · 0 Poin"}
                    </div>
                    <h2
                      id="reveal-title"
                      className="font-display text-2xl font-bold text-slate-900 mt-0.5"
                    >
                      Peranmu: {userRole.label}
                    </h2>
                    <p className="text-sm text-slate-600 mt-1">
                      {userRole.registerHint}
                    </p>
                  </div>
                </div>

                <div className="rounded-lg border border-slate-200 bg-[#FAF8F3] p-4 space-y-2 text-sm">
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-600">Tebakanmu</span>
                    <span className="font-semibold text-slate-900">
                      {
                        ROLES.find((r) => r.id === lastRoundResult.guessedRoleId)
                          ?.label
                      }
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-600">Poin Ronde Ini</span>
                    <span className="font-mono-tabular font-semibold text-slate-900">
                      +{lastRoundResult.pointsEarned}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-600">Catatan Undak-Usuk</span>
                    <span className="text-xs text-slate-700 text-right max-w-[230px]">
                      {lastRoundResult.avgRegisterNote}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-slate-200 flex justify-between gap-2 text-base">
                    <span className="font-semibold text-slate-900">
                      Akumulasi Skor ({roundHistory.length}/{TOTAL_ROLES_COUNT})
                    </span>
                    <span className="font-mono-tabular font-bold text-teal-800">
                      {totalScore} / {MAX_TOTAL_SCORE}
                    </span>
                  </div>
                </div>

                {lastRoundResult.evidence && (
                  <div className="text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-3">
                    <div className="text-xs font-semibold text-slate-500 mb-1">
                      Bukti kalimat yang kamu kutip:
                    </div>
                    <p className="italic">
                      &ldquo;{lastRoundResult.evidence}&rdquo;
                    </p>
                  </div>
                )}

                <div className="text-xs text-slate-600 space-y-1">
                  <div className="font-semibold text-slate-800">
                    Identitas lawan bicara pada ronde ini:
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1">
                    {npcRoles.map((npc, idx) => (
                      <span key={npc.id}>
                        Peserta {["B", "C", "D"][idx]}:{" "}
                        <strong className="text-slate-900">{npc.label}</strong>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  {roundHistory.length < TOTAL_ROLES_COUNT ? (
                    <button
                      type="button"
                      onClick={handleNextRound}
                      className="flex-1 inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Lanjut Ronde {roundHistory.length + 1}/10
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleStartFreshCampaign}
                      className="flex-1 inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" aria-hidden="true" />
                      Main Sesi Baru (10 Peran)
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setModalTab(
                        totalScore >= CERTIFICATE_MIN_SCORE
                          ? "sertifikat"
                          : "asesmen"
                      );
                      soundFX.playClick();
                    }}
                    className="inline-flex items-center justify-center gap-1.5 h-11 px-4 rounded-xl bg-teal-800 hover:bg-teal-700 text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Award className="w-4 h-4" aria-hidden="true" />
                    {totalScore >= CERTIFICATE_MIN_SCORE
                      ? "Unduh Sertifikat"
                      : "Lihat Asesmen"}
                  </button>

                  <button
                    type="button"
                    onClick={() => setGameState("TITLE_MENU")}
                    className="h-11 px-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Layar Judul
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Assessment & Certificate Modal */}
      {modalTab !== null && (
        <AssessmentCertificateModal
          initialTab={modalTab}
          studentName={studentName}
          onChangeStudentName={setStudentName}
          roundHistory={roundHistory}
          totalScore={totalScore}
          onClose={() => setModalTab(null)}
        />
      )}
    </>
  );
}
