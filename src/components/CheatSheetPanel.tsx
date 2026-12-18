import { useState } from "react";
import { BookOpen, Users } from "lucide-react";
import { CHEAT_SHEET, ROLES } from "../gameData";
import { RoleEmblem } from "./RoleEmblems";

interface CheatSheetPanelProps {
  onInsertWord: (word: string) => void;
  canInsert: boolean;
}

export function CheatSheetPanel({
  onInsertWord,
  canInsert,
}: CheatSheetPanelProps) {
  const [activeTab, setActiveTab] = useState<"kamus" | "peran">("kamus");
  const [category, setCategory] = useState<"semua" | "aktivitas" | "sapaan">(
    "semua"
  );

  const filteredItems = CHEAT_SHEET.filter((item) =>
    category === "semua" ? true : item.category === category
  );

  return (
    <aside className="flex flex-col h-full bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-200 bg-[#FAF8F3] flex items-center justify-between gap-2">
        <h2 className="font-display text-base font-semibold text-slate-900">
          Buku Saku Paguneman
        </h2>
        <div
          className="inline-flex items-center p-0.5 bg-slate-200/75 rounded-lg"
          role="tablist"
          aria-label="Panel referensi"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "kamus"}
            onClick={() => setActiveTab("kamus")}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[32px] ${
              activeTab === "kamus"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            Undak-Usuk
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "peran"}
            onClick={() => setActiveTab("peran")}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[32px] ${
              activeTab === "peran"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Users className="w-3.5 h-3.5" aria-hidden="true" />
            10 Peran
          </button>
        </div>
      </div>

      {activeTab === "kamus" ? (
        <div className="flex flex-col flex-1 min-h-0">
          <div className="px-4 py-2.5 border-b border-slate-100 flex items-center justify-between gap-2 bg-white">
            <div className="flex items-center gap-1">
              {(["semua", "aktivitas", "sapaan"] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[30px] ${
                    category === cat
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {cat === "semua"
                    ? "Semua"
                    : cat === "aktivitas"
                    ? "Kecap Pagawéan"
                    : "Sapaan & Kecap"}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-3">
            <p className="text-xs text-slate-500 mb-2.5">
              {canInsert
                ? "Klik kosakata Sunda untuk menyisipkannya ke kolom obrolan."
                : "Referensi kosakata loma dan lemes basa Sunda."}
            </p>
            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <th className="py-2 px-2.5 font-semibold">Indonesia</th>
                    <th className="py-2 px-2.5 font-semibold">Loma</th>
                    <th className="py-2 px-2.5 font-semibold">Lemes (Diri / Batur)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredItems.map((row) => {
                    const primaryLemes =
                      row.lemesSorangan !== "—"
                        ? row.lemesSorangan.split("/")[0].trim()
                        : row.lemesBatur.split("/")[0].trim();
                    const primaryLoma = row.loma.split("/")[0].trim();
                    return (
                      <tr key={row.indo} className="hover:bg-slate-50/80">
                        <td className="py-2 px-2.5 font-medium text-slate-800">
                          {row.indo}
                        </td>
                        <td className="py-2 px-2.5">
                          {canInsert ? (
                            <button
                              type="button"
                              onClick={() => onInsertWord(primaryLoma)}
                              className="text-left text-slate-700 hover:text-amber-800 underline decoration-slate-300 underline-offset-2 transition-colors"
                              title={`Sisipkan "${primaryLoma}"`}
                            >
                              {row.loma}
                            </button>
                          ) : (
                            <span className="text-slate-700">{row.loma}</span>
                          )}
                        </td>
                        <td className="py-2 px-2.5">
                          {canInsert ? (
                            <button
                              type="button"
                              onClick={() => onInsertWord(primaryLemes)}
                              className="text-left font-medium text-teal-800 hover:text-amber-800 underline decoration-teal-200 underline-offset-2 transition-colors"
                              title={`Sisipkan "${primaryLemes}"`}
                            >
                              {row.lemesSorangan === row.lemesBatur
                                ? row.lemesSorangan
                                : `${row.lemesSorangan} / ${row.lemesBatur}`}
                            </button>
                          ) : (
                            <span className="font-medium text-teal-800">
                              {row.lemesSorangan === row.lemesBatur
                                ? row.lemesSorangan
                                : `${row.lemesSorangan} / ${row.lemesBatur}`}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5">
          <p className="text-xs text-slate-500">
            Perhatikan sapaan jeung undak-usuk basa lawan bicara untuk
            mengenali peran rahasiamu:
          </p>
          {ROLES.map((role) => (
            <div
              key={role.id}
              className="flex items-start gap-3 p-2.5 rounded-lg border border-slate-200 bg-[#FCFBF8]"
            >
              <RoleEmblem roleId={role.id} className="w-9 h-9 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-900">
                  {role.label}
                </div>
                <div className="text-xs text-amber-800 font-medium mt-0.5">
                  {role.registerHint}
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {role.cueSummary}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </aside>
  );
}
