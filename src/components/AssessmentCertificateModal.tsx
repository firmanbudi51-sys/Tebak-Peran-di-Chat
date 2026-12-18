import { useState } from "react";
import {
  Award,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Lock,
  X,
  XCircle,
} from "lucide-react";
import {
  CERTIFICATE_MIN_SCORE,
  MAX_TOTAL_SCORE,
  ROLES,
  TOTAL_ROLES_COUNT,
  type RoundRecord,
} from "../gameData";

interface AssessmentCertificateModalProps {
  initialTab?: "asesmen" | "sertifikat";
  studentName: string;
  onChangeStudentName: (name: string) => void;
  roundHistory: RoundRecord[];
  totalScore: number;
  onClose: () => void;
}

function getPredicate(score: number): string {
  if (score >= 90) return "Pinunjul (Sangat Baik)";
  if (score >= CERTIFICATE_MIN_SCORE) return "Saé (Baik · Lulus)";
  return "Perlu Latihan Lanjutan";
}

function formatDateID(): string {
  return new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function downloadCertificatePng(studentName: string, totalScore: number) {
  const displayName = studentName.trim() || "Siswa Kelas 10 SMA";
  const canvas = document.createElement("canvas");
  canvas.width = 1600;
  canvas.height = 1130;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Warm parchment background
  ctx.fillStyle = "#FCFBF6";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle top/bottom indigo batik bands
  ctx.fillStyle = "#1C2536";
  ctx.fillRect(48, 48, canvas.width - 96, 16);
  ctx.fillRect(48, canvas.height - 64, canvas.width - 96, 16);

  // Outer & inner gold frames
  ctx.strokeStyle = "#B45309";
  ctx.lineWidth = 4;
  ctx.strokeRect(48, 48, canvas.width - 96, canvas.height - 96);

  ctx.strokeStyle = "#D97706";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(68, 68, canvas.width - 136, canvas.height - 136);

  // Corner Sundanese diamond ornaments
  const corners = [
    [92, 92],
    [canvas.width - 92, 92],
    [92, canvas.height - 92],
    [canvas.width - 92, canvas.height - 92],
  ];
  for (const [cx, cy] of corners) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = "#B45309";
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(14, 0);
    ctx.lineTo(0, 14);
    ctx.lineTo(-14, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Crest emblem at top center
  ctx.save();
  ctx.translate(canvas.width / 2, 165);
  ctx.fillStyle = "#1C2536";
  ctx.beginPath();
  ctx.arc(0, 0, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#D97706";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#FCD34D";
  ctx.beginPath();
  ctx.moveTo(0, -22);
  ctx.lineTo(16, 0);
  ctx.lineTo(0, 22);
  ctx.lineTo(-16, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.textAlign = "center";

  // Header label
  ctx.fillStyle = "#92400E";
  ctx.font = "600 22px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText(
    "PEMBELAJARAN PAGUNEMAN BASA SUNDA · KELAS 10 SMA",
    canvas.width / 2,
    255
  );

  // Certificate Title
  ctx.fillStyle = "#1C2536";
  ctx.font = "700 62px 'Fraunces', Georgia, serif";
  ctx.fillText("SERTIFIKAT APRESIASI", canvas.width / 2, 335);

  // Divider line
  ctx.strokeStyle = "#D97706";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(canvas.width / 2 - 210, 365);
  ctx.lineTo(canvas.width / 2 + 210, 365);
  ctx.stroke();

  // Presented to
  ctx.fillStyle = "#475569";
  ctx.font = "500 24px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText("Diberikan dengan bangga kepada:", canvas.width / 2, 430);

  // Student Name
  ctx.fillStyle = "#0F172A";
  ctx.font = "700 58px 'Fraunces', Georgia, serif";
  ctx.fillText(displayName, canvas.width / 2, 515);

  ctx.strokeStyle = "#CBD5E1";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(canvas.width / 2 - 320, 540);
  ctx.lineTo(canvas.width / 2 + 320, 540);
  ctx.stroke();

  // Description
  ctx.fillStyle = "#334155";
  ctx.font = "400 25px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText(
    "Telah menyelesaikan tantangan deduksi peran dan penerapan undak-usuk basa Sunda",
    canvas.width / 2,
    605
  );
  ctx.fillText(
    'pada permainan interaktif "Tebak Peran di Chat" dengan capaian skor:',
    canvas.width / 2,
    645
  );

  // Score Box
  ctx.fillStyle = "#F3EFE4";
  ctx.strokeStyle = "#B45309";
  ctx.lineWidth = 2;
  ctx.fillRect(canvas.width / 2 - 240, 690, 480, 125);
  ctx.strokeRect(canvas.width / 2 - 240, 690, 480, 125);

  ctx.fillStyle = "#0F766E";
  ctx.font = "700 52px 'JetBrains Mono', monospace";
  ctx.fillText(`${totalScore} / ${MAX_TOTAL_SCORE}`, canvas.width / 2, 755);

  ctx.fillStyle = "#78350F";
  ctx.font = "600 22px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText(
    `Predikat: ${getPredicate(totalScore)}`,
    canvas.width / 2,
    795
  );

  // Footer signature columns
  const dateStr = formatDateID();
  ctx.textAlign = "left";
  ctx.fillStyle = "#475569";
  ctx.font = "500 20px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText(`Tanggal Terbit: ${dateStr}`, 160, 935);
  ctx.fillText("Kurikulum Merdeka · Basa Sunda X", 160, 970);

  ctx.textAlign = "right";
  ctx.fillStyle = "#1E293B";
  ctx.font = "600 22px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText("Pembimbing Paguneman Basa Sunda", canvas.width - 160, 930);
  ctx.strokeStyle = "#64748B";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(canvas.width - 490, 985);
  ctx.lineTo(canvas.width - 160, 985);
  ctx.stroke();
  ctx.fillStyle = "#64748B";
  ctx.font = "500 18px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText("Tebak Peran di Chat · SMA", canvas.width - 160, 1015);

  const safeFile = displayName
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, "_")
    .replace(/^_|_$/g, "");

  const link = document.createElement("a");
  link.download = `Sertifikat_Paguneman_${safeFile || "siswa"}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

export function AssessmentCertificateModal({
  initialTab = "asesmen",
  studentName,
  onChangeStudentName,
  roundHistory,
  totalScore,
  onClose,
}: AssessmentCertificateModalProps) {
  const [tab, setTab] = useState<"asesmen" | "sertifikat">(initialTab);
  const isEligible = totalScore >= CERTIFICATE_MIN_SCORE;
  const correctCount = roundHistory.filter((r) => r.isCorrect).length;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/65 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="assessment-modal-title"
    >
      <div className="w-full max-w-4xl bg-white border border-slate-200 rounded-xl shadow-2xl flex flex-col max-h-[90dvh] overflow-hidden">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-slate-200 bg-[#FAF8F3] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <h2
              id="assessment-modal-title"
              className="font-display text-xl font-bold text-slate-900"
            >
              Menu Asesmen &amp; Sertifikat
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div
              className="inline-flex items-center p-0.5 bg-slate-200/80 rounded-lg"
              role="tablist"
            >
              <button
                type="button"
                role="tab"
                aria-selected={tab === "asesmen"}
                onClick={() => setTab("asesmen")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap min-h-[34px] cursor-pointer ${
                  tab === "asesmen"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <ClipboardCheck className="w-3.5 h-3.5" aria-hidden="true" />
                Asesmen Siswa
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "sertifikat"}
                onClick={() => setTab("sertifikat")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap min-h-[34px] cursor-pointer ${
                  tab === "sertifikat"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Award className="w-3.5 h-3.5" aria-hidden="true" />
                Sertifikat
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup menu asesmen"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Student identity & score summary strip */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-[#FCFBF8] border border-slate-200 rounded-xl p-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="modal-student-name"
                className="block text-xs font-semibold text-slate-600 mb-1"
              >
                Nama Siswa
              </label>
              <input
                id="modal-student-name"
                type="text"
                value={studentName}
                onChange={(e) => onChangeStudentName(e.target.value)}
                placeholder="Ketik nama lengkap siswa..."
                className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-900 focus:outline-none focus:border-slate-900"
              />
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-600 mb-1">
                Total Skor Peran
              </div>
              <div className="font-mono-tabular text-2xl font-bold text-teal-800">
                {totalScore}{" "}
                <span className="text-sm font-normal text-slate-500">
                  / {MAX_TOTAL_SCORE}
                </span>
              </div>
              <div className="text-xs text-slate-500 font-mono-tabular">
                {correctCount} benar · {roundHistory.length}/{TOTAL_ROLES_COUNT}{" "}
                ronde
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-600 mb-1">
                Status Sertifikat
              </div>
              <div
                className={`inline-flex items-center gap-1.5 text-sm font-semibold ${
                  isEligible ? "text-teal-800" : "text-amber-800"
                }`}
              >
                {isEligible ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    Memenuhi (&ge; 60)
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
                    Perlu &ge; 60 poin
                  </>
                )}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                10 peran × 10 poin
              </div>
            </div>
          </div>

          {tab === "asesmen" ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900">
                  Rekap Penilaian Per Ronde
                </h3>
                <span className="text-xs text-slate-500">
                  Setiap peran rahasia benar bernilai 10 poin
                </span>
              </div>

              {roundHistory.length === 0 ? (
                <div className="border border-dashed border-slate-300 rounded-xl p-8 text-center text-sm text-slate-500">
                  Belum ada ronde yang diselesaikan. Mainkan ronde paguneman
                  untuk merekam hasil asesmen dan membuka sertifikat.
                </div>
              ) : (
                <div className="border border-slate-200 rounded-xl overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                        <th className="py-2.5 px-3 font-semibold">Ronde</th>
                        <th className="py-2.5 px-3 font-semibold">
                          Peran Rahasia
                        </th>
                        <th className="py-2.5 px-3 font-semibold">
                          Tebakan Siswa
                        </th>
                        <th className="py-2.5 px-3 font-semibold">Skor</th>
                        <th className="py-2.5 px-3 font-semibold">
                          Bukti &amp; Undak-Usuk
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {roundHistory.map((rec) => {
                        const actualLabel =
                          ROLES.find((r) => r.id === rec.actualRoleId)?.label ??
                          rec.actualRoleId;
                        const guessedLabel =
                          ROLES.find((r) => r.id === rec.guessedRoleId)
                            ?.label ?? rec.guessedRoleId;
                        return (
                          <tr key={rec.roundNumber} className="align-top">
                            <td className="py-2.5 px-3 font-mono-tabular font-semibold text-slate-700 whitespace-nowrap">
                              #{rec.roundNumber}
                            </td>
                            <td className="py-2.5 px-3 font-medium text-slate-900">
                              {actualLabel}
                            </td>
                            <td className="py-2.5 px-3 text-slate-700">
                              <span className="inline-flex items-center gap-1.5">
                                {rec.isCorrect ? (
                                  <CheckCircle2
                                    className="w-3.5 h-3.5 text-teal-700 shrink-0"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <XCircle
                                    className="w-3.5 h-3.5 text-red-600 shrink-0"
                                    aria-hidden="true"
                                  />
                                )}
                                {guessedLabel}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 font-mono-tabular font-semibold whitespace-nowrap">
                              {rec.isCorrect ? (
                                <span className="text-teal-800">+10</span>
                              ) : (
                                <span className="text-slate-400">0</span>
                              )}
                            </td>
                            <td className="py-2.5 px-3 text-xs text-slate-600 space-y-1 max-w-xs">
                              {rec.evidence && (
                                <p className="italic text-slate-700">
                                  &ldquo;{rec.evidence}&rdquo;
                                </p>
                              )}
                              <p>{rec.avgRegisterNote}</p>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {/* Live Certificate Preview */}
              <div className="relative rounded-xl border-2 border-amber-700/80 bg-[#FCFBF6] p-6 sm:p-8 text-center space-y-3 shadow-xs">
                <div className="border border-amber-500/50 rounded-lg p-5 sm:p-7 space-y-3">
                  <div className="text-[11px] font-semibold tracking-widest text-amber-900 uppercase">
                    Pembelajaran Paguneman Basa Sunda · Kelas 10 SMA
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#1C2536]">
                    Sertifikat Apresiasi
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600">
                    Diberikan kepada:
                  </p>
                  <div className="font-display text-2xl sm:text-3xl font-bold text-slate-950 border-b border-slate-300 pb-2 max-w-md mx-auto">
                    {studentName.trim() || "Siswa Kelas 10 SMA"}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 max-w-lg mx-auto leading-relaxed">
                    Telah menyelesaikan deduksi peran rahasia dan latihan
                    undak-usuk basa Sunda pada permainan &ldquo;Tebak Peran di
                    Chat&rdquo;.
                  </p>
                  <div className="inline-block px-6 py-3 rounded-lg bg-[#F3EFE4] border border-amber-700/50 mt-2">
                    <div className="font-mono-tabular text-2xl font-bold text-teal-800">
                      {totalScore} / {MAX_TOTAL_SCORE}
                    </div>
                    <div className="text-xs font-semibold text-amber-900">
                      {getPredicate(totalScore)}
                    </div>
                  </div>
                  <div className="pt-3 text-xs text-slate-500">
                    Tanggal Terbit: {formatDateID()}
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-xl p-4">
                <div className="text-xs sm:text-sm text-slate-700">
                  {isEligible ? (
                    <span>
                      Selamat! Skor{" "}
                      <strong className="font-mono-tabular">
                        {totalScore}
                      </strong>{" "}
                      sudah memenuhi syarat minimal 60 poin. Sertifikat siap
                      diunduh.
                    </span>
                  ) : (
                    <span>
                      Sertifikat terkunci. Kumpulkan skor minimal{" "}
                      <strong className="font-mono-tabular">60</strong> (6
                      jawaban peran benar = 60/100) untuk mengunduh.
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  disabled={!isEligible}
                  onClick={() =>
                    downloadCertificatePng(studentName, totalScore)
                  }
                  className="inline-flex items-center justify-center gap-2 px-5 h-11 rounded-xl bg-teal-800 hover:bg-teal-700 disabled:bg-slate-300 disabled:text-slate-500 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
                >
                  {isEligible ? (
                    <Download className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Lock className="w-4 h-4" aria-hidden="true" />
                  )}
                  Unduh Sertifikat (PNG)
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
