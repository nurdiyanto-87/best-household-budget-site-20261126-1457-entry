// Dompet Wijaya — data awal dan penyimpanan lokal.
//
// Keluarga Wijaya (fiktif, Jakarta): Budi (ayah, staf logistik), Sari (ibu,
// guru), Nara (12) dan Dimas (8). Semua angka dalam Rupiah. Data ini hanya
// contoh awal: setiap perubahan pengguna disimpan di localStorage dan
// menimpa salinan ini.

export const FAMILY = {
  name: 'Keluarga Wijaya',
  members: 'Budi, Sari, Nara (12) & Dimas (8)',
  city: 'Jakarta',
  monthIncome: 18500000,
};

export const CATEGORIES = {
  belanja:    { label: 'Belanja Harian',      color: '#2f9e6e' },
  makan:      { label: 'Makan & Jajan',       color: '#e07840' },
  transport:  { label: 'Transportasi',        color: '#2f6fb2' },
  tagihan:    { label: 'Tagihan & Utilitas',  color: '#7c6bb3' },
  pendidikan: { label: 'Pendidikan',          color: '#c49a2b' },
  kesehatan:  { label: 'Kesehatan',          color: '#d45d7a' },
  hiburan:    { label: 'Hiburan & Langganan', color: '#4aa8a0' },
  lainnya:    { label: 'Lainnya',             color: '#8a94a6' },
};

export const MONTHS = [
  { id: '2026-11', label: 'November 2026' },
  { id: '2026-10', label: 'Oktober 2026' },
];

export const BUDGETS = {
  belanja: 3500000,
  makan: 1800000,
  transport: 1200000,
  tagihan: 2400000,
  pendidikan: 2000000,
  kesehatan: 800000,
  hiburan: 600000,
  lainnya: 500000,
};

const nov = (id, day, desc, cat, amount) => ({
  id, month: '2026-11', date: `2026-11-${String(day).padStart(2, '0')}`,
  desc, cat, amount, type: 'expense',
});
const novIn = (id, day, desc, amount) => ({
  id, month: '2026-11', date: `2026-11-${String(day).padStart(2, '0')}`,
  desc, cat: 'lainnya', amount, type: 'income',
});
const okt = (id, day, desc, cat, amount) => ({
  id, month: '2026-10', date: `2026-10-${String(day).padStart(2, '0')}`,
  desc, cat, amount, type: 'expense',
});
const oktIn = (id, day, desc, amount) => ({
  id, month: '2026-10', date: `2026-10-${String(day).padStart(2, '0')}`,
  desc, cat: 'lainnya', amount, type: 'income',
});

export const SEED_TRANSACTIONS = [
  // --- Pemasukan November ---
  novIn('t-nov-in1', 1, 'Gaji Budi — PT Sinar Logistik', 12500000),
  novIn('t-nov-in2', 1, 'Gaji Sari — SD Pelita Bangsa', 4500000),
  novIn('t-nov-in3', 14, 'Freelance desain Sari (poster acara RT)', 1500000),
  // --- Pengeluaran November ---
  nov('t-nov-01', 1, 'Belanja mingguan — Pasar Minggu', 'belanja', 486000),
  nov('t-nov-02', 2, 'Bensin motor — Pertamina', 'transport', 62000),
  nov('t-nov-03', 3, 'GoFood makan siang keluarga', 'makan', 128000),
  nov('t-nov-04', 4, 'SPP Nara — SMP Pelita (November)', 'pendidikan', 850000),
  nov('t-nov-05', 5, 'SPP Dimas — SD Pelita (November)', 'pendidikan', 400000),
  nov('t-nov-06', 5, 'Listrik PLN — token 500 kWh', 'tagihan', 685000),
  nov('t-nov-07', 6, 'Belanja mingguan — Super Indo', 'belanja', 542000),
  nov('t-nov-08', 7, 'Jajan anak — kantin & warung', 'makan', 75000),
  nov('t-nov-09', 8, 'Internet rumah — IndiHome 50 Mbps', 'tagihan', 350000),
  nov('t-nov-10', 9, 'Ojek online — Budi ke gudang', 'transport', 48000),
  nov('t-nov-11', 10, 'BPJS Kesehatan keluarga', 'kesehatan', 300000),
  nov('t-nov-12', 11, 'Buku & alat tulis Nara', 'pendidikan', 186000),
  nov('t-nov-13', 12, 'Belanja mingguan — Pasar Minggu', 'belanja', 511000),
  nov('t-nov-14', 13, 'Makan malam — Warteg Bahari', 'makan', 96000),
  nov('t-nov-15', 14, 'Cicilan motor — Honda Beat', 'tagihan', 850000),
  nov('t-nov-16', 15, 'Air PDAM — tagihan November', 'tagihan', 212000),
  nov('t-nov-17', 16, 'Bensin mobil — Pertamina', 'transport', 250000),
  nov('t-nov-18', 17, 'Les privat matematika Nara (2x)', 'pendidikan', 400000),
  nov('t-nov-19', 18, 'Belanja mingguan — Super Indo', 'belanja', 498000),
  nov('t-nov-20', 19, 'Obat flu Dimas — Apotek K24', 'kesehatan', 124000),
  nov('t-nov-21', 20, 'Langganan streaming keluarga', 'hiburan', 54000),
  nov('t-nov-22', 21, 'Makan siang — Ayam Geprek Sambal', 'makan', 87000),
  nov('t-nov-23', 22, 'Parkir & tol — tol Jagorawi', 'transport', 95000),
  nov('t-nov-24', 23, 'Belanja mingguan — Pasar Minggu', 'belanja', 523000),
  nov('t-nov-25', 24, 'Mainan edukasi Dimas — ulang tahun', 'hiburan', 215000),
  nov('t-nov-26', 25, 'Iuran RT & keamanan', 'tagihan', 50000),
  nov('t-nov-27', 25, 'Jajan anak — es krim & roti', 'makan', 68000),
  // --- Pemasukan Oktober ---
  oktIn('t-okt-in1', 1, 'Gaji Budi — PT Sinar Logistik', 12500000),
  oktIn('t-okt-in2', 1, 'Gaji Sari — SD Pelita Bangsa', 4500000),
  oktIn('t-okt-in3', 20, 'Freelance desain Sari (undangan)', 900000),
  // --- Pengeluaran Oktober ---
  okt('t-okt-01', 2, 'Belanja mingguan — Pasar Minggu', 'belanja', 472000),
  okt('t-okt-02', 4, 'SPP Nara — SMP Pelita (Oktober)', 'pendidikan', 850000),
  okt('t-okt-03', 5, 'SPP Dimas — SD Pelita (Oktober)', 'pendidikan', 400000),
  okt('t-okt-04', 6, 'Listrik PLN — token 500 kWh', 'tagihan', 712000),
  okt('t-okt-05', 8, 'Internet rumah — IndiHome 50 Mbps', 'tagihan', 350000),
  okt('t-okt-06', 9, 'Belanja mingguan — Super Indo', 'belanja', 558000),
  okt('t-okt-07', 11, 'Makan malam — Sate Taichan Senayan', 'makan', 184000),
  okt('t-okt-08', 13, 'Servis motor — ganti oli', 'transport', 185000),
  okt('t-okt-09', 15, 'Cicilan motor — Honda Beat', 'tagihan', 850000),
  okt('t-okt-10', 16, 'Belanja mingguan — Pasar Minggu', 'belanja', 505000),
  okt('t-okt-11', 18, 'Buku paket Dimas semester ganjil', 'pendidikan', 320000),
  okt('t-okt-12', 21, 'Cek gigi Nara — klinik gigi', 'kesehatan', 260000),
  okt('t-okt-13', 24, 'Belanja mingguan — Super Indo', 'belanja', 491000),
  okt('t-okt-14', 27, 'Nonton bioskop keluarga', 'hiburan', 240000),
  okt('t-okt-15', 29, 'Air PDAM — tagihan Oktober', 'tagihan', 198000),
];

export const SEED_BILLS = [
  { id: 'b1', name: 'Internet rumah — IndiHome 50 Mbps', amount: 350000, dueDay: 1, note: 'Tagihan bulanan, auto-debit tanggal 1', paid: true },
  { id: 'b2', name: 'SPP Nara — SMP Pelita', amount: 850000, dueDay: 5, note: 'Dibayar via transfer sekolah', paid: true },
  { id: 'b3', name: 'SPP Dimas — SD Pelita', amount: 400000, dueDay: 5, note: 'Dibayar via transfer sekolah', paid: true },
  { id: 'b4', name: 'Listrik PLN — token', amount: 685000, dueDay: 7, note: 'Token 500 kWh, isi sebelum habis', paid: true },
  { id: 'b5', name: 'BPJS Kesehatan keluarga', amount: 300000, dueDay: 10, note: '4 anggota keluarga', paid: true },
  { id: 'b6', name: 'Cicilan motor — Honda Beat', amount: 850000, dueDay: 15, note: 'Sisa 14x cicilan dari 35x', paid: true },
  { id: 'b7', name: 'Air PDAM', amount: 212000, dueDay: 16, note: 'Pemakaian Oktober', paid: true },
  { id: 'b8', name: 'Iuran RT & keamanan', amount: 50000, dueDay: 25, note: 'Diserahkan ke bendahara RT', paid: false },
  { id: 'b9', name: 'Langganan streaming keluarga', amount: 54000, dueDay: 28, note: 'Paket keluarga, 4 profil', paid: false },
  { id: 'b10', name: 'Iuran sampah & kebersihan', amount: 75000, dueDay: 30, note: 'Petugas keliling tiap akhir bulan', paid: false },
];

export const SEED_GOALS = [
  { id: 'g1', name: 'Dana darurat keluarga', target: 20000000, saved: 12400000, color: '#2f9e6e', deadline: 'Juni 2027', note: 'Setoran rutin Rp 1.000.000 tiap gajian. Target: 6x pengeluaran bulanan.' },
  { id: 'g2', name: 'Liburan keluarga ke Yogyakarta', target: 8000000, saved: 3250000, color: '#2f6fb2', deadline: 'Juni 2027', note: 'Kereta + penginapan 4 hari untuk 4 orang. Berangkat saat libur sekolah.' },
  { id: 'g3', name: 'Laptop untuk Nara', target: 9500000, saved: 1800000, color: '#7c6bb3', deadline: 'Desember 2027', note: 'Untuk tugas sekolah dan belajar coding. Nara ikut menabung dari uang saku.' },
  { id: 'g4', name: 'Renovasi dapur', target: 15000000, saved: 4600000, color: '#c49a2b', deadline: 'Maret 2028', note: 'Ganti meja dapur dan pasang exhaust. Tukang sudah disurvei bulan lalu.' },
];

// ---------- penyimpanan lokal ----------

const STORAGE_KEY = 'dompet-wijaya-v1';

export function defaultState() {
  return {
    month: '2026-11',
    transactions: structuredClone(SEED_TRANSACTIONS),
    bills: structuredClone(SEED_BILLS),
    goals: structuredClone(SEED_GOALS),
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions)) return defaultState();
    return parsed;
  } catch {
    return defaultState();
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetState() {
  localStorage.removeItem(STORAGE_KEY);
  return defaultState();
}

// ---------- format & hitung ----------

export function fmt(n) {
  return 'Rp ' + Math.round(n).toLocaleString('id-ID');
}

export function monthLabel(monthId) {
  const found = MONTHS.find((m) => m.id === monthId);
  return found ? found.label : monthId;
}

export function totalsFor(state, monthId) {
  let income = 0;
  let expense = 0;
  const byCat = {};
  for (const key of Object.keys(CATEGORIES)) byCat[key] = 0;
  for (const t of state.transactions) {
    if (t.month !== monthId) continue;
    if (t.type === 'income') income += t.amount;
    else {
      expense += t.amount;
      if (byCat[t.cat] !== undefined) byCat[t.cat] += t.amount;
    }
  }
  return { income, expense, remaining: income - expense, byCat };
}

export function budgetTotal() {
  return Object.values(BUDGETS).reduce((a, b) => a + b, 0);
}
