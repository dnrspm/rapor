export type SummaryIndicator = {
  id: string;
  name: string;
  level: "kurang" | "sedang" | "baik";
  score: number;
  previous: number;
  /** "%" untuk persentase peserta didik; kosong untuk nilai indeks. */
  unit: "%" | "";
  /** Indikator dengan label "(x% peserta didik sudah mencapai kompetensi minimum)". */
  percentMinimum: boolean;
  definition: string;
  achievementDefinition: string;
  rankProvince: string;
  rankNational: string;
};

/**
 * CONTOH DATA: disalin dari prototipe platform-spmp (Rapor Pendidikan 2025).
 * Ganti dengan data sebenarnya dari API.
 */
export const summaryIndicators: SummaryIndicator[] = [
  {
    "id": "literasi",
    "name": "Kemampuan literasi",
    "level": "kurang",
    "score": 8.33,
    "previous": 26.09,
    "unit": "%",
    "percentMinimum": true,
    "definition": "Persentase peserta didik berdasarkan kemampuan dalam memahami, menggunakan, merefleksi, dan mengevaluasi beragam jenis teks (teks informasional dan teks fiksi).",
    "achievementDefinition": "Kurang dari 40% peserta didik telah mencapai kompetensi minimum untuk literasi membaca perlu upaya mendorong peserta didik dalam mencapai kompetensi minimum.",
    "rankProvince": "Peringkat bawah (81-100%)",
    "rankNational": "Peringkat bawah (81-100%)"
  },
  {
    "id": "numerasi",
    "name": "Kemampuan numerasi",
    "level": "kurang",
    "score": 29.17,
    "previous": 27.27,
    "unit": "%",
    "percentMinimum": true,
    "definition": "Persentase peserta didik berdasarkan kemampuan dalam berpikir menggunakan konsep, prosedur, fakta, dan alat matematika untuk menyelesaikan masalah sehari-hari pada berbagai jenis konteks yang relevan.",
    "achievementDefinition": "Kurang dari 40% peserta didik telah mencapai kompetensi minimum untuk numerasi perlu upaya mendorong peserta didik dalam mencapai kompetensi minimum.",
    "rankProvince": "Peringkat bawah (81-100%)",
    "rankNational": "Peringkat bawah (81-100%)"
  },
  {
    "id": "karakter",
    "name": "Karakter (8 DPL)",
    "level": "sedang",
    "score": 49.92,
    "previous": 49.9,
    "unit": "",
    "percentMinimum": false,
    "definition": "Nilai rerata karakter peserta didik berdasarkan nilai akhlak pada manusia, akhlak pada alam, akhlak bernegara, gotong royong, kreativitias, nalar kritis, kebinekaan global dan kemandirian pada survei karakter.",
    "achievementDefinition": "Peserta didik telah menyadari pentingnya nilai-nilai karakter pelajar pancasila yang berakhlak mulia, bergotong royong, mandiri, kreatif dan bernalar kritis serta berkebinekaan global, namun masih perlu dukungan untuk menerapkannya dalam kehidupan sehari-hari.",
    "rankProvince": "Peringkat bawah (81-100%)",
    "rankNational": "Peringkat bawah (81-100%)"
  },
  {
    "id": "iklim-keamanan",
    "name": "Iklim keamanan satuan pendidikan",
    "level": "kurang",
    "score": 50.28,
    "previous": 47,
    "unit": "",
    "percentMinimum": false,
    "definition": "Nilai komposit nilai indeks rasa aman, perundungan, hukuman fisik, kekerasan seksual, rokok, minuman keras, dan narkoba berdasarkan survei lingkungan belajar.",
    "achievementDefinition": "Satuan pendidikan belum mendukung terciptanya iklim keamanan dalam aspek kesejahteraan psikologis, perundungan, hukuman fisik, kekerasan seksual, dan penyalahgunaan narkoba di lingkungan satuan pendidikan. Oleh karena itu, satuan pendidikan harus melakukan intervensi dengan memberikan pengetahuan dan kapasitas kepala satuan pendidikan dan guru untuk mendukung terciptanya iklim keamanan di lingkungan satuan pendidikan.",
    "rankProvince": "Peringkat bawah (81-100%)",
    "rankNational": "Peringkat bawah (81-100%)"
  },
  {
    "id": "iklim-kebinekaan",
    "name": "Iklim Kebinekaan",
    "level": "kurang",
    "score": 50.1,
    "previous": 54,
    "unit": "",
    "percentMinimum": false,
    "definition": "Nilai rerata iklim kebhinekaan di satuan pendidikan berdasarkan survei lingkungan belajar",
    "achievementDefinition": "Satuan pendidikan belum mampu menghadirkan suasana proses pembelajaran yang menjunjung tinggi toleransi agama/kepercayaan dan budaya; mendapatkan pengalaman belajar yang berkualitas; mendukung kesetaraan agama/kepercayaan, budaya, dan gender; memperkuat nasionalisme.",
    "rankProvince": "Peringkat bawah (81-100%)",
    "rankNational": "Peringkat bawah (81-100%)"
  },
  {
    "id": "kualitas-pembelajaran",
    "name": "Kualitas Pembelajaran",
    "level": "sedang",
    "score": 55.13,
    "previous": 59,
    "unit": "",
    "percentMinimum": false,
    "definition": "Nilai rerata untuk kualitas pembelajaran meliputi manajemen kelas, dukungan psikologi, dan metode pembelajaran di survei lingkungan belajar.",
    "achievementDefinition": "Pembelajaran mengarah pada peningkatan kualitas yang ditunjukkan dengan suasana kelas yang mulai kondusif dan adanya dukungan afektif serta aktivasi kognitif dari guru.",
    "rankProvince": "Peringkat bawah (81-100%)",
    "rankNational": "Peringkat bawah (81-100%)"
  }
];

export const school = {
  name: "SMA Rakyat 3",
  npsn: "20260001",
  address: "Jl. Merdeka No. 12, Kec. Menteng",
  region: "Kota Jakarta Pusat, DKI Jakarta",
  accreditation: "A",
  dataYear: 2025,
  availableYears: [2025],
  otherYears: [2024, 2023, 2022],
};

export const highlights = [
  {
    label: "Peningkatan Tertinggi",
    value: "Iklim keamanan satuan pendidikan",
    icon: "/assets/ringkasan/peningkatan-tertinggi.svg",
  },
  {
    label: "Capaian Terbaik",
    value: "Karakter",
    icon: "/assets/ringkasan/capaian-terbaik.svg",
  },
  {
    label: "Capaian Terendah",
    value: "Kemampuan literasi",
    icon: "/assets/ringkasan/capaian-terendah.svg",
  },
];

export const improvementTip = {
  title: "Contoh cara membenahi Kemampuan Literasi",
  text: "Kemampuan untuk memahami teks informasi berkaitan erat dengan kemampuan literasi siswa secara keseluruhan.",
};

export const HELP_URL =
  "https://pusatinformasi.rumahpendidikan.kemendikdasmen.go.id/hc/id/categories/52399027095193-Rapor-Pendidikan";

/** Halaman akar masalah yang sudah tersedia. */
export const rootCausePages: Record<string, string> = {
  literasi: "/",
};
