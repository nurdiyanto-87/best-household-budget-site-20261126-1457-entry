// Dompet Wijaya — perute dan perender tiap halaman.
// Setiap fungsi render mengembalikan string HTML untuk satu rute hash:
// #/ (dasbor), #/transaksi, #/anggaran, #/tagihan, #/tujuan, #/laporan.
// Semua kontrol memakai atribut data-action; pengikatannya ada di main.js.

import { CATEGORIES, BUDGETS, MONTHS, fmt, monthLabel, totalsFor, budgetTotal } from './data.js';
import { donutChart, barChart, lineChart } from './charts.js';

export function escapeHtml(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function parseRoute(hash) {
  const clean = (hash || '#/').replace(/^#/, '');
  const parts = clean.split('/').filter(Boolean);
  return parts[0] || '';
}

function progressBar(pct, note, forceClass) {
  const clamped = Math.max(0, Math.min(100, pct));
  const cls = forceClass || (pct > 100 ? 'bar-fill over' : pct >= 85 ? 'bar-fill near' : 'bar-fill');
  return `<div class="bar-track"><div class="${cls}" style="width:${clamped}%"></div></div>${note ? `<p class="progress-note">${note}</p>` : ''}`;
}

function budgetRows(state, monthId) {
  const t = totalsFor(state, monthId);
  return Object.entries(BUDGETS)
    .map(([key, budget]) => {
      const spent = t.byCat[key] || 0;
      const pct = budget > 0 ? (spent / budget) * 100 : 0;
      const cat = CATEGORIES[key];
      const left = budget - spent;
      const pill = pct > 100
        ? `<span class="pill red">Lewat ${fmt(-left)}</span>`
        : pct >= 85
          ? `<span class="pill amber">Hampir habis</span>`
          : `<span class="pill">${fmt(left)} tersisa</span>`;
      return `<div class="progress-row">
        <div class="progress-top"><span><span class="dot" style="background:${cat.color}"></span><b>${cat.label}</b></span>
        <span class="num">${fmt(spent)} / ${fmt(budget)} &middot; ${Math.round(pct)}% ${pill}</span></div>
        ${progressBar(pct, '')}
      </div>`;
    })
    .join('');
}

function txTableRows(list) {
  return list
    .map((t) => {
      const cat = CATEGORIES[t.cat];
      const sign = t.type === 'income' ? '+' : '−';
      return `<tr class="${t.type}">
        <td>${t.date.slice(8)} ${monthShort(t.date)}</td>
        <td>${escapeHtml(t.desc)}<br><span class="small muted"><span class="dot" style="background:${cat.color}"></span>${cat.label}</span></td>
        <td class="amount num">${sign} ${fmt(t.amount)}</td>
        <td><button type="button" class="btn small secondary" data-action="edit-tx" data-id="${t.id}">Ubah</button>
        <button type="button" class="btn small danger" data-action="delete-tx" data-id="${t.id}">Hapus</button></td>
      </tr>`;
    })
    .join('');
}

function monthShort(dateStr) {
  const m = Number(dateStr.slice(5, 7));
  return ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][m - 1];
}

function upcomingBills(state) {
  const unpaid = state.bills.filter((b) => !b.paid);
  if (unpaid.length === 0) return '<p class="empty">Semua tagihan bulan ini sudah dibayar. Bagus sekali!</p>';
  return `<ul class="bill-list">${unpaid
    .map((b) => `<li><div class="bill-row">
      <div><div class="bill-name">${escapeHtml(b.name)}</div>
      <div class="bill-meta">Jatuh tempo tanggal ${b.dueDay} &middot; ${escapeHtml(b.note)}</div></div>
      <div style="text-align:right"><div class="bill-amount num">${fmt(b.amount)}</div>
      <button type="button" class="btn small" data-action="toggle-bill" data-id="${b.id}">Tandai dibayar</button></div>
    </div></li>`)
    .join('')}</ul>`;
}

// ---------- Dasbor ----------

export function renderDashboard(state) {
  const monthId = state.month;
  const t = totalsFor(state, monthId);
  const spentPct = t.income > 0 ? Math.round((t.expense / t.income) * 100) : 0;
  const savings = state.goals.reduce((a, g) => a + g.saved, 0);
  const savingsTarget = state.goals.reduce((a, g) => a + g.target, 0);
  const slices = Object.entries(t.byCat)
    .filter(([, v]) => v > 0)
    .map(([key, value]) => ({ label: CATEGORIES[key].label, value, color: CATEGORIES[key].color }))
    .sort((a, b) => b.value - a.value);
  const recent = state.transactions
    .filter((x) => x.month === monthId)
    .slice()
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 6);
  const topCats = slices.slice(0, 3);
  return `
  <div class="page-head">
    <h1>Dasbor ${monthLabel(monthId)}</h1>
    <p>Halo, Keluarga Wijaya — ini ringkasan uang bulan ini. Pemasukan ${fmt(t.income)},
    sudah terpakai ${spentPct}% untuk kebutuhan rumah tangga, sisanya ${fmt(t.remaining)}.</p>
  </div>
  <div class="grid kpi" style="margin-bottom:1rem">
    <div class="card kpi-card good"><div class="kpi-label">Pemasukan</div><div class="kpi-value num">${fmt(t.income)}</div><p class="kpi-note">Gaji Budi + Sari + freelance</p></div>
    <div class="card kpi-card"><div class="kpi-label">Pengeluaran</div><div class="kpi-value num">${fmt(t.expense)}</div><p class="kpi-note">${spentPct}% dari pemasukan bulan ini</p></div>
    <div class="card kpi-card ${t.remaining < 0 ? 'bad' : 'good'}"><div class="kpi-label">Sisa Uang</div><div class="kpi-value num">${fmt(t.remaining)}</div><p class="kpi-note">${t.remaining < 0 ? 'Pengeluaran melebihi pemasukan — cek anggaran.' : 'Masih aman, bisa ditabung.'}</p></div>
    <div class="card kpi-card good"><div class="kpi-label">Total Tabungan Tujuan</div><div class="kpi-value num">${fmt(savings)}</div><p class="kpi-note">dari target ${fmt(savingsTarget)} (${Math.round((savings / savingsTarget) * 100)}%)</p></div>
  </div>
  <div class="grid two">
    <div class="card">
      <div class="section-title"><h2>Pengeluaran per kategori</h2><a href="#/laporan">Lihat laporan &rarr;</a></div>
      ${donutChart(slices)}
      <ul class="legend">${slices.map((s) => `<li><span class="dot" style="background:${s.color}"></span>${s.label}<span class="amt num">${fmt(s.value)}</span></li>`).join('')}</ul>
    </div>
    <div>
      <div class="card" style="margin-bottom:1rem">
        <div class="section-title"><h2>Anggaran bulan ini</h2><a href="#/anggaran">Semua kategori &rarr;</a></div>
        ${topCats.map((s) => {
          const key = Object.keys(CATEGORIES).find((k) => CATEGORIES[k].label === s.label);
          const pct = (s.value / BUDGETS[key]) * 100;
          return `<div class="progress-row"><div class="progress-top"><span><b>${s.label}</b></span><span class="num">${fmt(s.value)} / ${fmt(BUDGETS[key])}</span></div>${progressBar(pct, '')}</div>`;
        }).join('')}
        <p class="small muted" style="margin:0">Total anggaran belanja ${fmt(budgetTotal())} dari pemasukan ${fmt(t.income)}.</p>
      </div>
      <div class="card">
        <div class="section-title"><h2>Tagihan belum dibayar</h2><a href="#/tagihan">Semua tagihan &rarr;</a></div>
        ${upcomingBills(state)}
      </div>
    </div>
  </div>
  <div class="card" style="margin-top:1rem">
    <div class="section-title"><h2>Transaksi terbaru</h2><a href="#/transaksi">Semua transaksi &rarr;</a></div>
    <div class="table-wrap"><table>
      <thead><tr><th>Tanggal</th><th>Keterangan</th><th class="amount">Jumlah</th><th></th></tr></thead>
      <tbody>${txTableRows(recent)}</tbody>
    </table></div>
  </div>`;
}

// ---------- Transaksi ----------

export function renderTransactions(state, filters) {
  const monthId = state.month;
  let list = state.transactions.filter((x) => x.month === monthId);
  if (filters.cat) list = list.filter((x) => x.cat === filters.cat);
  if (filters.q) {
    const q = filters.q.toLowerCase();
    list = list.filter((x) => x.desc.toLowerCase().includes(q));
  }
  list = list.slice().sort((a, b) => (a.date < b.date ? 1 : -1));
  const t = totalsFor(state, monthId);
  const editing = filters.editing ? state.transactions.find((x) => x.id === filters.editing) : null;
  const catOptions = Object.entries(CATEGORIES)
    .map(([k, c]) => `<option value="${k}"${editing && editing.cat === k ? ' selected' : ''}>${c.label}</option>`)
    .join('');
  return `
  <div class="page-head">
    <h1>Transaksi ${monthLabel(monthId)}</h1>
    <p>Catat setiap uang masuk dan keluar. Pemasukan ${fmt(t.income)}, pengeluaran ${fmt(t.expense)},
    sisa ${fmt(t.remaining)}. Semua yang Anda tambah langsung tersimpan di peramban.</p>
  </div>
  <div class="grid two" style="align-items:start">
    <div class="card">
      <h2>${editing ? 'Ubah transaksi' : 'Tambah transaksi'}</h2>
      <form id="tx-form">
        <input type="hidden" id="tx-id" value="${editing ? editing.id : ''}">
        <div class="form-row">
          <div class="field"><label for="tx-date">Tanggal</label><input type="date" id="tx-date" required value="${editing ? editing.date : '2026-11-26'}"></div>
          <div class="field"><label for="tx-type">Jenis</label><select id="tx-type"><option value="expense"${editing && editing.type === 'expense' ? ' selected' : ''}>Pengeluaran</option><option value="income"${editing && editing.type === 'income' ? ' selected' : ''}>Pemasukan</option></select></div>
        </div>
        <div class="field"><label for="tx-desc">Keterangan</label><input type="text" id="tx-desc" required maxlength="120" placeholder="cth. Belanja mingguan — Pasar Minggu" value="${editing ? escapeHtml(editing.desc) : ''}"></div>
        <div class="form-row">
          <div class="field"><label for="tx-cat">Kategori</label><select id="tx-cat">${catOptions}</select></div>
          <div class="field"><label for="tx-amount">Jumlah (Rp)</label><input type="number" id="tx-amount" required min="100" step="100" placeholder="50000" value="${editing ? editing.amount : ''}"></div>
        </div>
        <button type="submit" class="btn">${editing ? 'Simpan perubahan' : 'Tambah transaksi'}</button>
        ${editing ? '<button type="button" class="btn secondary" data-action="cancel-edit">Batal</button>' : ''}
      </form>
    </div>
    <div class="card">
      <h2>Ringkasan bulan ini</h2>
      <div class="progress-row"><div class="progress-top"><span><b>Pemasukan</b></span><span class="num">${fmt(t.income)}</span></div>${progressBar(100, '', 'bar-fill')}</div>
      <div class="progress-row"><div class="progress-top"><span><b>Pengeluaran</b></span><span class="num">${fmt(t.expense)} (${t.income ? Math.round((t.expense / t.income) * 100) : 0}% pemasukan)</span></div>${progressBar(t.income ? (t.expense / t.income) * 100 : 0, '')}</div>
      <p class="muted small">Kategori terbesar bulan ini: <b>${Object.entries(t.byCat).sort((a, b) => b[1] - a[1])[0] ? CATEGORIES[Object.entries(t.byCat).sort((a, b) => b[1] - a[1])[0][0]].label : '—'}</b>.
      Anggaran total ${fmt(budgetTotal())} — <a href="#/anggaran">cek per kategori</a>.</p>
    </div>
  </div>
  <div class="card" style="margin-top:1rem">
    <div class="filter-row">
      <div class="field"><label for="filter-cat">Kategori</label><select id="filter-cat"><option value="">Semua kategori</option>${Object.entries(CATEGORIES).map(([k, c]) => `<option value="${k}"${filters.cat === k ? ' selected' : ''}>${c.label}</option>`).join('')}</select></div>
      <div class="field"><label for="filter-q">Cari keterangan</label><input type="search" id="filter-q" placeholder="cth. pasar, SPP, listrik" value="${escapeHtml(filters.q || '')}"></div>
    </div>
    ${list.length === 0
      ? '<p class="empty">Tidak ada transaksi yang cocok dengan saringan ini.</p>'
      : `<div class="table-wrap"><table>
        <thead><tr><th>Tanggal</th><th>Keterangan</th><th class="amount">Jumlah</th><th>Aksi</th></tr></thead>
        <tbody>${txTableRows(list)}</tbody>
      </table></div>
      <p class="small muted" style="margin-top:0.6rem">${list.length} transaksi ditampilkan.</p>`}
  </div>`;
}

// ---------- Anggaran ----------

export function renderBudget(state) {
  const monthId = state.month;
  const t = totalsFor(state, monthId);
  const totalBudget = budgetTotal();
  const over = Object.entries(BUDGETS).filter(([k]) => (t.byCat[k] || 0) > BUDGETS[k]);
  return `
  <div class="page-head">
    <h1>Anggaran ${monthLabel(monthId)}</h1>
    <p>Anggaran keluarga Wijaya dibuat tiap awal bulan dari gaji Budi dan Sari.
    Total anggaran belanja ${fmt(totalBudget)}; sudah terpakai ${fmt(t.expense)}
    (${totalBudget ? Math.round((t.expense / totalBudget) * 100) : 0}%). ${over.length > 0
      ? `<b>${over.length} kategori melewati anggaran:</b> ${over.map(([k]) => CATEGORIES[k].label).join(', ')} — pindahkan dari kategori yang masih longgar.`
      : 'Semua kategori masih dalam anggaran. Pertahankan!'}</p>
  </div>
  <div class="grid two" style="align-items:start">
    <div class="card"><h2>Per kategori</h2>${budgetRows(state, monthId)}</div>
    <div>
      <div class="card" style="margin-bottom:1rem">
        <h2>Aturan 50 / 30 / 20 keluarga Wijaya</h2>
        <p>Keluarga Wijaya membagi pemasukan ${fmt(t.income)} jadi tiga kantong:
        kebutuhan pokok 50%, keinginan 30%, dan tabungan 20%.</p>
        <div class="progress-row"><div class="progress-top"><span><b>Kebutuhan</b> (belanja, tagihan, transport, pendidikan)</span><span class="num">${fmt((t.byCat.belanja || 0) + (t.byCat.tagihan || 0) + (t.byCat.transport || 0) + (t.byCat.pendidikan || 0))}</span></div>${progressBar(((((t.byCat.belanja || 0) + (t.byCat.tagihan || 0) + (t.byCat.transport || 0) + (t.byCat.pendidikan || 0)) / t.income) * 100), 'Target: 50% dari pemasukan.')}</div>
        <div class="progress-row"><div class="progress-top"><span><b>Keinginan</b> (makan &amp; jajan, hiburan)</span><span class="num">${fmt((t.byCat.makan || 0) + (t.byCat.hiburan || 0))}</span></div>${progressBar((((t.byCat.makan || 0) + (t.byCat.hiburan || 0)) / t.income) * 100, 'Target: 30% dari pemasukan.')}</div>
        <div class="progress-row"><div class="progress-top"><span><b>Tabungan</b> (dana darurat + tujuan)</span><span class="num">${fmt(t.remaining)}</span></div>${progressBar((t.remaining / t.income) * 100, 'Target: 20% dari pemasukan.')}</div>
      </div>
      <div class="card">
        <h2>Cara keluarga Wijaya menghemat</h2>
        <p class="small">Tiga kebiasaan yang paling terasa di dompet bulan ini:</p>
        <ul class="small">
          <li><b>Belanja mingguan di pasar</b> — Rp 486.000–523.000 seminggu, lebih murah Rp 150.000 dibanding belanja harian di minimarket.</li>
          <li><b>Bekal makan siang Budi</b> — Sari menyiapkan bekal 3x seminggu, menghemat sekitar Rp 200.000 sebulan.</li>
          <li><b>Token listrik 500 kWh</b> — AC dimatikan pukul 22.00; tagihan turun dari Rp 712.000 (Oktober) ke Rp 685.000.</li>
        </ul>
      </div>
    </div>
  </div>`;
}

// ---------- Tagihan ----------

export function renderBills(state) {
  const paid = state.bills.filter((b) => b.paid);
  const unpaid = state.bills.filter((b) => !b.paid);
  const unpaidTotal = unpaid.reduce((a, b) => a + b.amount, 0);
  const paidTotal = paid.reduce((a, b) => a + b.amount, 0);
  const sorted = [...state.bills].sort((a, b) => a.dueDay - b.dueDay);
  return `
  <div class="page-head">
    <h1>Tagihan &amp; Pembayaran Rutin</h1>
    <p>Tagihan tetap Keluarga Wijaya untuk ${monthLabel(state.month)}. Masih menunggak
    <b>${fmt(unpaidTotal)}</b> (${unpaid.length} tagihan); sudah dibayar ${fmt(paidTotal)}
    (${paid.length} tagihan). Ketuk “Tandai dibayar” saat sudah lunas — status tersimpan.</p>
  </div>
  <div class="grid two" style="align-items:start">
    <div class="card">
      <h2>Belum dibayar (${unpaid.length})</h2>
      ${unpaid.length === 0 ? '<p class="empty">Semua tagihan sudah lunas bulan ini.</p>' : `<ul class="bill-list">${unpaid
        .sort((a, b) => a.dueDay - b.dueDay)
        .map((b) => `<li><div class="bill-row">
          <div><div class="bill-name">${escapeHtml(b.name)}</div><div class="bill-meta">Jatuh tempo tanggal ${b.dueDay} &middot; ${escapeHtml(b.note)}</div></div>
          <div style="text-align:right"><div class="bill-amount num">${fmt(b.amount)}</div>
          <button type="button" class="btn small" data-action="toggle-bill" data-id="${b.id}">Tandai dibayar</button></div>
        </div></li>`).join('')}</ul>`}
    </div>
    <div class="card">
      <h2>Sudah dibayar (${paid.length})</h2>
      <ul class="bill-list">${paid
        .sort((a, b) => a.dueDay - b.dueDay)
        .map((b) => `<li><div class="bill-row paid">
          <div><div class="bill-name">${escapeHtml(b.name)}</div><div class="bill-meta">Jatuh tempo tanggal ${b.dueDay} &middot; ${escapeHtml(b.note)}</div></div>
          <div style="text-align:right"><div class="bill-amount num">${fmt(b.amount)}</div>
          <span class="pill">Lunas</span>
          <button type="button" class="btn small secondary" data-action="toggle-bill" data-id="${b.id}">Batalkan</button></div>
        </div></li>`).join('')}</ul>
      <p class="small muted" style="margin-top:0.8rem">Urutan di atas mengikuti tanggal jatuh tempo. Total tagihan rutin bulan ini: ${fmt(unpaidTotal + paidTotal)}.</p>
    </div>
  </div>
  <div class="card" style="margin-top:1rem">
    <h2>Jadwal jatuh tempo bulan ini</h2>
    <div class="table-wrap"><table>
      <thead><tr><th>Tgl</th><th>Tagihan</th><th class="amount">Jumlah</th><th>Status</th></tr></thead>
      <tbody>${sorted.map((b) => `<tr><td>${b.dueDay} Nov</td><td>${escapeHtml(b.name)}</td><td class="amount num">${fmt(b.amount)}</td><td>${b.paid ? '<span class="pill">Lunas</span>' : '<span class="pill amber">Belum dibayar</span>'}</td></tr>`).join('')}</tbody>
    </table></div>
  </div>`;
}

// ---------- Tujuan ----------

export function renderGoals(state) {
  const totalSaved = state.goals.reduce((a, g) => a + g.saved, 0);
  const totalTarget = state.goals.reduce((a, g) => a + g.target, 0);
  return `
  <div class="page-head">
    <h1>Tujuan Tabungan</h1>
    <p>Empat tujuan Keluarga Wijaya. Total sudah terkumpul ${fmt(totalSaved)} dari
    target ${fmt(totalTarget)} (${Math.round((totalSaved / totalTarget) * 100)}%).
    Tambah setoran kapan pun ada sisa uang — progres langsung berubah.</p>
  </div>
  <div class="grid two" style="align-items:start">
    <div class="card">
      <h2>Tambah setoran</h2>
      <form id="goal-form">
        <div class="field"><label for="goal-select">Tujuan</label><select id="goal-select">${state.goals.map((g) => `<option value="${g.id}">${escapeHtml(g.name)}</option>`).join('')}</select></div>
        <div class="field"><label for="goal-amount">Jumlah setoran (Rp)</label><input type="number" id="goal-amount" required min="1000" step="1000" placeholder="250000"></div>
        <button type="submit" class="btn">Tambah ke tabungan</button>
      </form>
      <p class="small muted" style="margin-top:0.8rem">Setoran dicatat sebagai tabungan tujuan, bukan pengeluaran —
      uangnya tetap milik keluarga, hanya dipindah ke kantong tujuan.</p>
    </div>
    <div class="card">
      <h2>Aturan menabung keluarga Wijaya</h2>
      <ul class="small">
        <li><b>Bayar diri sendiri dulu:</b> Rp 1.000.000 pindah ke dana darurat tiap tanggal 1, sebelum belanja apa pun.</li>
        <li><b>Sisa anggaran = setoran:</b> kategori yang tersisa di akhir bulan dipindah ke tujuan terdekat.</li>
        <li><b>Uang saku anak ikut menabung:</b> Nara menyisihkan Rp 20.000/minggu untuk laptopnya.</li>
      </ul>
    </div>
  </div>
  <div class="grid two" style="margin-top:1rem">
    ${state.goals.map((g) => {
      const pct = (g.saved / g.target) * 100;
      return `<div class="card">
        <div class="section-title"><h2>${escapeHtml(g.name)}</h2><span class="pill" style="background:${g.color}22;color:${g.color}">${Math.round(pct)}%</span></div>
        <p class="muted small">${escapeHtml(g.note)}</p>
        <div class="progress-row"><div class="progress-top"><span class="num"><b>${fmt(g.saved)}</b> dari ${fmt(g.target)}</span><span class="num">kurang ${fmt(g.target - g.saved)}</span></div>
        <div class="bar-track"><div class="bar-fill" style="width:${Math.min(100, pct)}%;background:${g.color}"></div></div>
        <p class="progress-note">Target tercapai: ${escapeHtml(g.deadline)}.</p></div>
      </div>`;
    }).join('')}
  </div>`;
}

// ---------- Laporan ----------

export function renderReports(state) {
  const cur = totalsFor(state, '2026-11');
  const prev = totalsFor(state, '2026-10');
  const slices = Object.entries(cur.byCat)
    .filter(([, v]) => v > 0)
    .map(([key, value]) => ({ label: CATEGORIES[key].label, value, color: CATEGORIES[key].color }))
    .sort((a, b) => b.value - a.value);
  const topKeys = slices.slice(0, 5).map((s) => Object.keys(CATEGORIES).find((k) => CATEGORIES[k].label === s.label));
  const groups = topKeys.map((k) => ({
    label: CATEGORIES[k].label.split(' ')[0],
    a: prev.byCat[k] || 0,
    b: cur.byCat[k] || 0,
  }));
  const daysInNov = 30;
  const daily = Array.from({ length: daysInNov }, (_, i) => {
    const day = i + 1;
    const value = state.transactions
      .filter((t) => t.month === '2026-11' && t.type === 'expense' && Number(t.date.slice(8)) === day)
      .reduce((a, t) => a + t.amount, 0);
    return { label: String(day), value };
  });
  const delta = cur.expense - prev.expense;
  const deltaPct = prev.expense ? Math.round((delta / prev.expense) * 100) : 0;
  const biggest = slices[0];
  const insights = [
    `Pengeluaran November ${fmt(cur.expense)}, ${delta < 0 ? 'turun' : 'naik'} ${fmt(Math.abs(delta))} (${Math.abs(deltaPct)}%) dibanding Oktober (${fmt(prev.expense)}).`,
    `Kategori terbesar bulan ini: ${biggest.label} sebesar ${fmt(biggest.value)} — ${Math.round((biggest.value / cur.expense) * 100)}% dari semua pengeluaran.`,
    `Sisa uang November ${fmt(cur.remaining)} dari pemasukan ${fmt(cur.income)}. Bila sisa ini masuk dana darurat, target Rp 20.000.000 tercapai lebih cepat sekitar ${Math.max(1, Math.round((20000000 - 12400000) / Math.max(1, cur.remaining)))} bulan.`,
    'Hari belanja terbesar: tanggal 5 (SPP + listrik, total Rp 2.535.000) — dua tagihan besar jatuh di minggu pertama, jadi sisihkan dananya sejak tanggal 1.',
  ];
  return `
  <div class="page-head">
    <h1>Laporan November 2026</h1>
    <p>Perbandingan dengan Oktober 2026, pengeluaran harian, dan apa yang bisa
    dihemat bulan depan. Semua grafik digambar dari data transaksi keluarga Wijaya.</p>
  </div>
  <div class="grid kpi" style="margin-bottom:1rem">
    <div class="card kpi-card"><div class="kpi-label">Pengeluaran Nov</div><div class="kpi-value num">${fmt(cur.expense)}</div><p class="kpi-note">Oktober: ${fmt(prev.expense)}</p></div>
    <div class="card kpi-card ${delta <= 0 ? 'good' : 'warn'}"><div class="kpi-label">Selisih vs Oktober</div><div class="kpi-value num">${delta <= 0 ? '−' : '+'} ${fmt(Math.abs(delta))}</div><p class="kpi-note">${delta <= 0 ? 'Lebih hemat dari bulan lalu' : 'Lebih boros dari bulan lalu'}</p></div>
    <div class="card kpi-card good"><div class="kpi-label">Pemasukan Nov</div><div class="kpi-value num">${fmt(cur.income)}</div><p class="kpi-note">Oktober: ${fmt(prev.income)}</p></div>
    <div class="card kpi-card good"><div class="kpi-label">Sisa Nov</div><div class="kpi-value num">${fmt(cur.remaining)}</div><p class="kpi-note">Oktober: ${fmt(prev.remaining)}</p></div>
  </div>
  <div class="grid two">
    <div class="card">
      <h2>Porsi pengeluaran November</h2>
      ${donutChart(slices)}
      <ul class="legend">${slices.map((s) => `<li><span class="dot" style="background:${s.color}"></span>${s.label}<span class="amt num">${fmt(s.value)}</span></li>`).join('')}</ul>
    </div>
    <div class="card">
      <h2>Oktober vs November — 5 kategori terbesar</h2>
      ${barChart(groups)}
      <p class="small muted"><span class="dot" style="background:#b9cdbd"></span>Oktober &nbsp; <span class="dot" style="background:#2f9e6e"></span>November</p>
      <div class="table-wrap"><table>
        <thead><tr><th>Kategori</th><th class="amount">Oktober</th><th class="amount">November</th><th class="amount">Selisih</th></tr></thead>
        <tbody>${topKeys.map((k) => {
          const d = (cur.byCat[k] || 0) - (prev.byCat[k] || 0);
          return `<tr><td>${CATEGORIES[k].label}</td><td class="amount num">${fmt(prev.byCat[k] || 0)}</td><td class="amount num">${fmt(cur.byCat[k] || 0)}</td><td class="amount num">${d <= 0 ? '−' : '+'} ${fmt(Math.abs(d))}</td></tr>`;
        }).join('')}</tbody>
      </table></div>
    </div>
  </div>
  <div class="card" style="margin-top:1rem">
    <h2>Pengeluaran harian November (1–30)</h2>
    ${lineChart(daily)}
    <p class="small muted">Puncak di awal bulan saat SPP dan listrik dibayar; hari tanpa belanja menunjukkan angka nol.</p>
  </div>
  <div class="card" style="margin-top:1rem">
    <h2>Wawasan bulan ini</h2>
    ${insights.map((s) => `<div class="insight">${escapeHtml(s)}</div>`).join('')}
  </div>`;
}

export function renderNotFound() {
  return `<div class="page-head"><h1>Halaman tidak ditemukan</h1>
  <p>Halaman yang Anda cari tidak ada. Kembali ke <a href="#/">Dasbor</a> atau pilih menu di atas.</p></div>`;
}

export function renderRoute(state, route, filters) {
  switch (route) {
    case '': return renderDashboard(state);
    case 'transaksi': return renderTransactions(state, filters);
    case 'anggaran': return renderBudget(state);
    case 'tagihan': return renderBills(state);
    case 'tujuan': return renderGoals(state);
    case 'laporan': return renderReports(state);
    default: return renderNotFound();
  }
}

export { MONTHS };
