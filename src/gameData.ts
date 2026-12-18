export type RoleId =
  | "kepala_sekolah"
  | "guru_mapel"
  | "pedagang"
  | "sahabat"
  | "adik_kelas"
  | "orang_tua"
  | "ketua_osis"
  | "pustakawan"
  | "satpam"
  | "kakak_kelas";

export interface RoleDef {
  id: RoleId;
  label: string;
  shortLabel: string;
  registerHint: string;
  cueSummary: string;
  greetingSample: string;
  conflictLine: string;
}

export interface ChatMessage {
  id: string;
  sender: string;
  roleId: RoleId;
  text: string;
  isUser?: boolean;
  timestamp: string;
}

export interface EvalResult {
  registerScore: number;
  indoPenalty: number;
  feedback: string;
  source?: "gemini" | "local";
}

export interface RoundRecord {
  roundNumber: number;
  actualRoleId: RoleId;
  guessedRoleId: RoleId;
  isCorrect: boolean;
  pointsEarned: number;
  evidence: string;
  chatTurns: number;
  avgRegisterNote: string;
  hadIndoPenalty: boolean;
}

export interface CheatSheetItem {
  indo: string;
  loma: string;
  lemesSorangan: string;
  lemesBatur: string;
  category: "aktivitas" | "sapaan";
}

export interface ConflictScenario {
  id: string;
  title: string;
  description: string;
  sundaPrompt: string;
}

export const POINTS_PER_ROLE = 10;
export const TOTAL_ROLES_COUNT = 10;
export const MAX_TOTAL_SCORE = POINTS_PER_ROLE * TOTAL_ROLES_COUNT; // 100
export const CERTIFICATE_MIN_SCORE = 60; // Minimal 60 poin (6 peran benar)

export const ROLES: RoleDef[] = [
  {
    id: "kepala_sekolah",
    label: "Kepala Sekolah",
    shortLabel: "Kepsek",
    registerHint: "Basa lemes pisan · sapaan Bapa/Ibu pimpinan sakola",
    cueSummary:
      "Lawan bicara memakai basa lemes pisan dan meminta arahan atau keputusan resmi sekolah.",
    greetingSample: "Wilujeng énjing, kumaha kaayaan diajar di kelas ayeuna?",
    conflictLine: "Hapunten, naha kagiatan di luar kelas parantos dikondisikeun?",
  },
  {
    id: "guru_mapel",
    label: "Guru Mapel",
    shortLabel: "Guru",
    registerHint: "Basa lemes · konteks tugas, nilai, jeung ulangan kelas",
    cueSummary:
      "Lawan bicara menanyakan tugas paguneman, nilai ulangan, atau bimbingan pelajaran.",
    greetingSample: "Punten, tugas paguneman téh parantos dugi mana?",
    conflictLine: "Saha waé anu teu acan ngumpulkeun draf dialog paguneman?",
  },
  {
    id: "pedagang",
    label: "Pedagang Kupat Tahu",
    shortLabel: "Pedagang",
    registerHint: "Sapaan Mang/Bi · konteks harga, porsi, jeung antrean",
    cueSummary:
      "Lawan bicara membahas pesanan kupat tahu, sambal, harga, atau antrean kantin.",
    greetingSample: "Mangga, badé meser kupat tahu sabaraha porsi?",
    conflictLine: "Hapunten pisan, kupatna kantun dua porsi deui margi hujan.",
  },
  {
    id: "sahabat",
    label: "Sahabat Dekat",
    shortLabel: "Sahabat",
    registerHint: "Basa loma wajar (henteu kasar) · akrab jeung sapantar",
    cueSummary:
      "Lawan bicara memakai kecap urang/manéh/atuh dengan nada santai tapi sopan.",
    greetingSample: "Eh, jadi teu latihan paguneman téh engké soré?",
    conflictLine: "Gancang atuh, hujan deres pisan di hareup sakola!",
  },
  {
    id: "adik_kelas",
    label: "Adik Kelas",
    shortLabel: "Adik Kelas",
    registerHint: "Lemes sedeng · sapaan Dék/Adi, dibimbing kakak kelas",
    cueSummary:
      "Lawan bicara memanggilmu Dék/Adi atau membimbingmu soal tata tertib & ruang kelas.",
    greetingSample: "Punten Akang/Tétéh, badé naroskeun jadwal piket minggu ieu.",
    conflictLine: "Abdi bingung kedah ka mana heula upami badé ménta idin.",
  },
  {
    id: "orang_tua",
    label: "Orang Tua / Sepuh",
    shortLabel: "Orang Tua",
    registerHint: "Basa lemes pisan · sapaan Mamah/Bapa/Ibu di kulawarga",
    cueSummary:
      "Lawan bicara meminta izin pulang, menanyakan bekal, atau melaporkan kegiatan sekolah dengan hormat.",
    greetingSample: "Mah/Pa, hapunten abdi badé wangsul agak sonten margi latihan.",
    conflictLine: "Upami hujan teu acan raat, ké dipapag ku Bapa nya?",
  },
  {
    id: "ketua_osis",
    label: "Ketua OSIS",
    shortLabel: "Ketua OSIS",
    registerHint: "Loma/lemes organisatoris · konteks acara, rapat, jeung panitia",
    cueSummary:
      "Lawan bicara melaporkan persiapan acara sekolah, rapat pengurus, atau koordinasi lomba.",
    greetingSample: "Hapunten, proposal kagiatan pentas seni parantos ditandatangan?",
    conflictLine: "Panitia butuh kaputusan énggal ngeunaan tempat kagiatan.",
  },
  {
    id: "pustakawan",
    label: "Petugas Perpustakaan",
    shortLabel: "Pustakawan",
    registerHint: "Basa lemes · konteks nginjeum buku, kartu, jeung ruang maca",
    cueSummary:
      "Lawan bicara bertanya soal peminjaman buku, denda keterlambatan, atau katalog bacaan.",
    greetingSample: "Punten Pa/Bu, abdi badé mulangkeun buku carita Sunda.",
    conflictLine: "Dupi kartu perpustakaan abdi tiasa diperpanjang dinten ieu?",
  },
  {
    id: "satpam",
    label: "Satpam Sekolah",
    shortLabel: "Satpam",
    registerHint: "Basa lemes/sopan ka patugas · konteks gerbang, tamu, jeung parkir",
    cueSummary:
      "Lawan bicara menanyakan izin keluar gerbang, titipan barang, atau keamanan area parkir.",
    greetingSample: "Punten Pa, abdi badé nitip payung di pos sakedap.",
    conflictLine: "Gerbang sakola ditutup tabuh sabaraha upami aya tamu?",
  },
  {
    id: "kakak_kelas",
    label: "Kakak Kelas",
    shortLabel: "Kakak Kelas",
    registerHint: "Lemes sedeng · sapaan Akang/Tétéh, tempat ménta arahan",
    cueSummary:
      "Lawan bicara memanggilmu Akang/Tétéh dan meminta bantuan atau petunjuk kegiatan ekskul.",
    greetingSample: "Punten Akang/Tétéh, ruang latihan paguneman di palih mana nya?",
    conflictLine: "Kang/Téh, tiasa ngabantos ningalikeun dialog kelompok abdi?",
  },
];

export const CHEAT_SHEET: CheatSheetItem[] = [
  {
    indo: "datang",
    loma: "datang",
    lemesSorangan: "dongkap",
    lemesBatur: "sumping",
    category: "aktivitas",
  },
  {
    indo: "makan",
    loma: "dahar",
    lemesSorangan: "neda",
    lemesBatur: "tuang",
    category: "aktivitas",
  },
  {
    indo: "pulang",
    loma: "balik",
    lemesSorangan: "wangsul",
    lemesBatur: "mulih",
    category: "aktivitas",
  },
  {
    indo: "berkata",
    loma: "ngomong",
    lemesSorangan: "nyarios",
    lemesBatur: "sasauran",
    category: "aktivitas",
  },
  {
    indo: "pergi",
    loma: "indit",
    lemesSorangan: "mios",
    lemesBatur: "angkat",
    category: "aktivitas",
  },
  {
    indo: "bertanya",
    loma: "tanya",
    lemesSorangan: "naros",
    lemesBatur: "mariksa",
    category: "aktivitas",
  },
  {
    indo: "melihat",
    loma: "tempo",
    lemesSorangan: "ningal",
    lemesBatur: "ningali",
    category: "aktivitas",
  },
  {
    indo: "saya / aku",
    loma: "kuring / urang",
    lemesSorangan: "abdi / sim kuring",
    lemesBatur: "—",
    category: "sapaan",
  },
  {
    indo: "kamu / anda",
    loma: "manéh / anjeun",
    lemesSorangan: "—",
    lemesBatur: "salira / Bapa / Ibu",
    category: "sapaan",
  },
  {
    indo: "maaf / permisi",
    loma: "hampura / punten",
    lemesSorangan: "hapunten / punten",
    lemesBatur: "mangga",
    category: "sapaan",
  },
  {
    indo: "ingin / mau",
    loma: "hayang / rék",
    lemesSorangan: "hoyong / badé",
    lemesBatur: "palay / kersa",
    category: "sapaan",
  },
  {
    indo: "sudah / belum",
    loma: "geus / acan",
    lemesSorangan: "parantos / teu acan",
    lemesBatur: "parantos / teu acan",
    category: "sapaan",
  },
];

export const SAPAAN_CHIPS = [
  "Punten,",
  "Wilujeng énjing,",
  "Hapunten,",
  "Mangga,",
  "Kumaha",
  "Abdi badé",
  "Parantos",
  "Teu acan",
];

export const CONFLICTS: ConflictScenario[] = [
  {
    id: "hujan",
    title: "Hujan Deras Mendadak",
    description:
      "Hujan deras mendadak saat jam istirahat membuat aktivitas di halaman sekolah terhambat.",
    sundaPrompt: "Hujan ageung ngadadak nalika jam istirahat.",
  },
  {
    id: "kantin",
    title: "Antrean Panjang Kantin",
    description:
      "Antrean panjang di kantin sedangkan bel masuk tinggal 5 menit lagi.",
    sundaPrompt: "Antrean di kantin panjang pisan padahal 5 menit deui bél.",
  },
  {
    id: "presentasi",
    title: "Tugas Kelompok Belum Selesai",
    description:
      "Draf dialog kelompok belum lengkap padahal jadwal presentasi segera dimulai.",
    sundaPrompt: "Tugas paguneman kelompok teu acan réngsé sateuacan presentasi.",
  },
];

export const INDO_WORDS = [
  "aku",
  "kamu",
  "saya",
  "makan",
  "pulang",
  "kenapa",
  "sudah",
  "belum",
  "dong",
  "nih",
  "mau",
  "tolong",
  "pergi",
  "bilang",
  "gimana",
  "bisa",
  "tidak",
  "iya",
];

// Clue-rich opening lines directed at the player's secret role (without naming the label)
const OPENING_CLUES: Record<RoleId, [string, string]> = {
  kepala_sekolah: [
    "Wilujeng énjing Pa/Bu, hapunten ngaganggu sakedap. Siswa kelas X nuju ngantosan arahan ngeunaan tata tertib upacara énjing.",
    "Sumuhun Pa/Bu, sadaya guru tos kempel di ruang rapat. Dupi salira badé sumping ayeuna atanapi saatos hujan raat?",
  ],
  guru_mapel: [
    "Punten Pa/Bu, perkawis tugas paguneman basa Sunda téh dikumpulkeunana dinten ayeuna atanapi minggu payun?",
    "Hapunten pisan Pa/Bu, draf dialog kelompok abdi kantun saparagraf deui. Kénging nyusul saatos istirahat?",
  ],
  pedagang: [
    "Mang/Bi, punten meser kupat tahuna dua porsi, nu hiji ulah lada teuing nya!",
    "Aduh rame kénéh geuning antreanna! Kabagian kénéh moal nya saméméh bél asup kelas?",
  ],
  sahabat: [
    "Eh, jadi teu urang latihan paguneman bareng di hareup kelas? Bisi kaburu hujan gedé!",
    "Gancang atuh hayu urang ka kantin heula, beuteung geus kukurubukan ti tatadi!",
  ],
  adik_kelas: [
    "Dék, ulah rusuh teuing lumpat di koridor bisi tisolédat. Kelas sepuluh mah ruanganna di belah wétan, nya.",
    "Adi, geus ngarti can tugas minggu kahiji ti wali kelas? Lamun bingung, naros waé ka Akang atawa Tétéh.",
  ],
  orang_tua: [
    "Mah/Pa, hapunten abdi badé ngabéjaan yén dinten ieu uihna agak sonten margi aya latihan paguneman.",
    "Sateuacan mios tadi énjing, bekal tuangeun parantos dilebetkeun kana kantong ku abdi. Hatur nuhun pisan, Mah/Pa.",
  ],
  ketua_osis: [
    "Punten, kumaha kaputusan rapat pengurus ngeunaan acara Bulan Bahasa minggu payun téh?",
    "Sekretaris tos nyiapkeun proposalna, kantun persetujuan ti pimpinan organisasi siswa hungkul.",
  ],
  pustakawan: [
    "Punten Pa/Bu, abdi badé mulangkeun tilu buku carita Sunda anu diinjeum minggu kamari.",
    "Dupi rak buku sastra Sunda palih mana nya? Abdi badé milarian kamus undak-usuk basa.",
  ],
  satpam: [
    "Punten Pa, abdi badé nitip payung sareng jakét sakedap di pos payun margi rék lebet kelas.",
    "Pa, upami aya sepuh siswa anu badé ngintunkeun tugas ka kelas X, kénging lebet ka jero?",
  ],
  kakak_kelas: [
    "Punten Akang/Tétéh, abdi siswa anyar kelas X. Ruangan latihan drama téh di lantai dua sanés?",
    "Kang/Téh, tiasa nyuhunkeun bongbolongan kumaha carana nyarios basa lemes anu merenah dina panggung?",
  ],
};

// Local contextual replies directed at the player's secret role across 3 conflicts
const FALLBACK_REPLIES: Record<RoleId, Record<number, string[]>> = {
  kepala_sekolah: {
    0: [
      "Muhun Pa/Bu, barudak tos dipiwarang ngiuhan di selasar supados henteu kahujanan.",
      "Mangga Pa/Bu, ku abdi didugikeun ka para wali kelas supados kagiatan dialihkeun ka aula.",
    ],
    1: [
      "Hapunten Pa/Bu, antrean di kantin rada padet margi sakedap deui bél. Ké ku OSIS dibantos ngatur barisan.",
      "Sumuhun Pa/Bu, aturan kantin parantos dilereskeun supados siswa henteu telat lebet kelas.",
    ],
    2: [
      "Mangga Pa/Bu, sadaya kelompok nuju dipantau supados presentasi paguneman tiasa lumangsung luyu jadwal.",
      "Hapunten Pa/Bu, abdi badé mariksa heula kasiapan kelas X supados teu aya nu katinggaleun.",
    ],
  },
  guru_mapel: {
    0: [
      "Hapunten Pa/Bu, margi hujan ageung, abdi sareng réréncangan teu acan tiasa nyitak naskah dialog di koperasi.",
      "Dupi ulangan minggon payun materina ngeunaan undak-usuk basa wungkul, Pa/Bu?",
    ],
    1: [
      "Punten Pa/Bu, upami abdi telat lima menit lebet kelas margi ngantri di kantin, kénging kénéh?",
      "Abdi badé ngumpulkeun tugas paguneman ayeuna sateuacan bél, Pa/Bu.",
    ],
    2: [
      "Pa/Bu, kelompok tilu teu acan réngsé ngalereskeun basa lemesna. Kénging presentasi giliran panungtung?",
      "Hapunten Pa/Bu, dina bagéan sapaan ka kolot téh langkung saé nganggo 'hatur nuhun' atanapi 'nuhun'?",
    ],
  },
  pedagang: {
    0: [
      "Mang/Bi, punten bungkuskeun kupat tahuna sing rapih nya, di luar nuju hujan ageung pisan!",
      "Sabarahaan hiji porsina ayeuna, Mang/Bi? Abdi mésér tilu kanggo réréncangan sakalian.",
    ],
    1: [
      "Aduh Mang/Bi, tiasa langkung énggal sakedik? Lima menit deui bél asup kelas!",
      "Bumbu kacangna tambihan sakedik nya Mang/Bi, artosna pas lima belas rébu.",
    ],
    2: [
      "Mang/Bi, abdi nuju rusuh badé presentasi. Kupatna dikérésekkeun waé nya supados tiasa dibawa ka kelas.",
      "Mangga antreanna diteraskeun, Mang/Bi, asal tahu jeung lontongna masih haneut kénéh.",
    ],
  },
  sahabat: {
    0: [
      "Wah hujan deres kieu mah urang ngiuhan di perpustakaan waé yuk bari ngapalkeun dialog!",
      "Manéh geus mawa payung acan? Balikna bareng jeung urang engké lamun masih girimis.",
    ],
    1: [
      "Hayu atuh gancangan ngantrina, lamun teu kaburu mah meuli roti waé urang bagi dua!",
      "Tong lila teuing milihna euy, guru piket geus ningalian ti tungtung koridor!",
    ],
    2: [
      "Tenang waé, bagian manéh dina paguneman engké dibantuan ku urang ngalemeskeun kecapna!",
      "Geus tenang, ayeuna urang baca sakali deui naskahna saméméh maju ka hareup kelas.",
    ],
  },
  adik_kelas: {
    0: [
      "Dék, lamun teu mawa payung, antosan heula di téras perpustakaan jeung kakak kelas nu séjén nya.",
      "Ulah waka mulih sorangan, Adi. Antosan hujan raat heula ngarah aman di jalan.",
    ],
    1: [
      "Adi, lamun antrean kantin panjang kieu mah pindah ka kios kénca waé, biasana leuwih sepi.",
      "Gancangan mésér jajanna Dék, bisi telat asup jam pelajaran kahiji ti wali kelas!",
    ],
    2: [
      "Tong gugup Dék, sok tingali catetan undak-usuk basa saméméh kelompok anjeun maju.",
      "Lamun aya kecap nu teu acan kahartos, taroskeun waé ayeuna ka Akang/Tétéh sateuacan presentasi.",
    ],
  },
  orang_tua: {
    0: [
      "Mah/Pa, hujan di sakola masih ageung pisan. Abdi ngantosan heula di pos payun dugi ka raat nya.",
      "Hapunten Mah/Pa, upami uihna telat sakedap tong hariwang, abdi aman sareng réréncangan.",
    ],
    1: [
      "Mah/Pa, artos jajan anu énjing téh cekap pisan, abdi teu kedah ngantri lami di kantin.",
      "Engké sonten abdi badé mésér buku catetan basa Sunda sakalian mulih, kénging Mah/Pa?",
    ],
    2: [
      "Mah/Pa, doakeun abdi nya dinten ieu badé presentasi paguneman di payun kelas.",
      "Saatos réngsé tugas kelompok, abdi langsung wangsul ka bumi henteu mampir ka mana-mana.",
    ],
  },
  ketua_osis: {
    0: [
      "Kumaha atuh, upami lapangan baseuh ku hujan, upacara jeung lomba dipindahkeun ka aula waé?",
      "Seksi acara tos ngantosan komando ti anjeun supaya jadwal teu kaganggu ku hujan.",
    ],
    1: [
      "Urang pangaturkeun panitia piket di kantin supaya siswa henteu patumpuk saméméh bél.",
      "Rapat koordinasi pengurus diundur lima menit sanggeus istirahat, kumaha satuju?",
    ],
    2: [
      "Tim dokumentasi siap ngabantu kelas X anu badé presentasi proyek budaya Sunda.",
      "Engké pas istirahat kadua, pengurus kempel sakedap pikeun ngabahas jadwal lomba.",
    ],
  },
  pustakawan: {
    0: [
      "Punten Pa/Bu, margi di luar hujan, seueur siswa anu ngiuhan sareng maca di rohangan ieu.",
      "Abdi badé nginjeum kamus basa Sunda kanggo saminggu, kedah ngeusian buku tamu heula?",
    ],
    1: [
      "Hapunten Pa/Bu, abdi buru-buru mulangkeun buku sateuacan bél asup kelas disada.",
      "Dupi dinten ieu layanan nginjeum buku masih dibuka dugi ka tabuh tilu sonten?",
    ],
    2: [
      "Pa/Bu, kelompok abdi peryogi référénsi conto paguneman basa lemes, aya dina rak nomer sabaraha?",
      "Hatur nuhun Pa/Bu, bukuna parantos dipanggihan sareng kacida ngabantosan tugas presentasi.",
    ],
  },
  satpam: {
    0: [
      "Pa, di payun gerbang rada léngkob sareng leueur ku hujan, abdi nyebrangna kedah ati-ati nya.",
      "Hapunten Pa, kendaraan antar-jemput sepuh parantos kempel di palih mana?",
    ],
    1: [
      "Pa, lima menit deui bél asup, tamu anu badé nepangan wali kelas masih di pos?",
      "Punten Pa, abdi badé nyandak titipan bekal ti kolot anu nembé sumping ka gerbang.",
    ],
    2: [
      "Hatur nuhun Pa parantos ngajagi kaamanan sakola dugi ka acara presentasi réngsé.",
      "Pa, upami aya réréncangan anu kakantun bahan presentasi di bumi, tiasa dititipkeun di pos?",
    ],
  },
  kakak_kelas: {
    0: [
      "Kang/Téh, hujan kieu mah tempat kempel ekskul pindah ka selasar perpustakaan waé nya?",
      "Hapunten Akang/Tétéh, abdi teu acan gaduh payung, tiasa ngiuhan bareng heula?",
    ],
    1: [
      "Akang/Tétéh, kantin ramé pisan! Biasana jajanan anu énggal saeutik antreanna palih mana?",
      "Punten Kang/Téh, bél sakedap deui, ruang kelas XII sareng kelas X béda jalur koridorna?",
    ],
    2: [
      "Kang/Téh, pangmarioskeun naskah paguneman abdi, bilih aya kecap lemes anu masih lepat.",
      "Hatur nuhun Akang/Tétéh kana bongbolonganna, abdi janten langkung pede bade presentasi.",
    ],
  },
};

export function getInitialMessages(
  userRole: RoleDef,
  npcRoles: RoleDef[]
): ChatMessage[] {
  const clues = OPENING_CLUES[userRole.id];
  return [
    {
      id: "m1",
      sender: "Peserta B",
      roleId: npcRoles[0].id,
      text: clues[0],
      timestamp: "08:05",
    },
    {
      id: "m2",
      sender: "Peserta C",
      roleId: npcRoles[1].id,
      text: clues[1],
      timestamp: "08:06",
    },
  ];
}

export function getLocalNpcReply(
  userRoleId: RoleId,
  conflictIdx: number,
  turnCount: number
): string {
  const roleReplies = FALLBACK_REPLIES[userRoleId];
  const options = roleReplies?.[conflictIdx] ?? roleReplies[0];
  return options[turnCount % options.length];
}

export function evaluateLocal(text: string, userRoleId?: RoleId): EvalResult {
  const lower = text.toLowerCase();
  const hits = INDO_WORDS.filter((w) =>
    new RegExp(`\\b${w}\\b`, "i").test(lower)
  );
  const indoPenalty = hits.length > 0 ? -1 : 0;

  const hasLemesMarker =
    /(pun|wilujeng|mangga|sumping|dongkap|wangsul|mulih|abdi|sim kuring|hapunten|parantos|teu acan|kersa|badé|bade|nyarios|sasauran|neda|tuang|hatur nuhun|sumuhun|dupi|salira)/i.test(
      text
    );
  const hasLomaMarker =
    /(kumaha|hayu|atuh|naon|kuring|urang|manéh|maneh|geus|dahar|balik|ngomong|indit|éh|eh|euy)/i.test(
      text
    );

  let registerScore = 1;
  if (userRoleId === "sahabat" || userRoleId === "ketua_osis") {
    registerScore = hasLomaMarker || hasLemesMarker ? 2 : 1;
  } else {
    registerScore = hasLemesMarker ? 2 : hasLomaMarker ? 1 : 1;
  }

  let feedback = "";
  if (hits.length > 0) {
    feedback = `Kapanggih kecap basa Indonesia (${hits
      .slice(0, 3)
      .join(", ")}). Ganti ku kosakata Sunda dina Buku Saku!`;
  } else if (registerScore === 2) {
    feedback =
      "Alus! Undak-usuk basa jeung pilihan kecap Sunda geus merenah pisan.";
  } else {
    feedback =
      "Kalimat Sunda geus kahartos; cobaan tambahkeun kecap panganteb atawa sapaan undak-usuk nu leuwih jelas.";
  }

  return { registerScore, indoPenalty, feedback, source: "local" };
}

export function shuffleRoles(): RoleDef[] {
  const copy = [...ROLES];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
