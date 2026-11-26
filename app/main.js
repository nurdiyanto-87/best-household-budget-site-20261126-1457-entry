// Dompet Wijaya — titik masuk situs.
// Memuat state (localStorage atau data contoh), merender rute hash aktif,
// dan mengikat semua kontrol: tambah/ubah/hapus transaksi, saringan,
// tandai tagihan dibayar, tambah setoran tujuan, ganti bulan, dan pulihkan
// data contoh. Tidak ada permintaan jaringan di sini.

import { loadState, saveState, resetState } from './data.js';
import { parseRoute, renderRoute } from './views.js';

const view = document.getElementById('view');
const monthSelect = document.getElementById('month-select');
const resetButton = document.getElementById('reset-data');

let state = loadState();
let filters = { cat: '', q: '', editing: null };

function setActiveNav(route) {
  for (const link of document.querySelectorAll('.mainnav a')) {
    link.classList.toggle('active', link.dataset.route === route);
  }
}

function render() {
  const route = parseRoute(location.hash);
  setActiveNav(route);
  monthSelect.value = state.month;
  view.innerHTML = renderRoute(state, route, filters);
  bindRoute(route);
}

function bindRoute(route) {
  if (route === 'transaksi') {
    const form = document.getElementById('tx-form');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const id = document.getElementById('tx-id').value;
      const entry = {
        id: id || `t-user-${Date.now()}`,
        month: state.month,
        date: document.getElementById('tx-date').value,
        desc: document.getElementById('tx-desc').value.trim(),
        cat: document.getElementById('tx-cat').value,
        amount: Math.round(Number(document.getElementById('tx-amount').value)),
        type: document.getElementById('tx-type').value,
      };
      if (!entry.date || !entry.desc || !(entry.amount > 0)) return;
      if (id) {
        const i = state.transactions.findIndex((t) => t.id === id);
        if (i !== -1) state.transactions[i] = entry;
      } else {
        state.transactions.push(entry);
      }
      filters.editing = null;
      saveState(state);
      render();
    });
    document.getElementById('filter-cat').addEventListener('change', (e) => {
      filters.cat = e.target.value;
      render();
    });
    document.getElementById('filter-q').addEventListener('input', (e) => {
      filters.q = e.target.value;
      // Render ulang tanpa kehilangan fokus pada kolom pencarian.
      const pos = e.target.selectionStart;
      render();
      const again = document.getElementById('filter-q');
      again.focus();
      again.setSelectionRange(pos, pos);
    });
  }
  if (route === 'tujuan') {
    document.getElementById('goal-form').addEventListener('submit', (event) => {
      event.preventDefault();
      const goalId = document.getElementById('goal-select').value;
      const amount = Math.round(Number(document.getElementById('goal-amount').value));
      if (!(amount > 0)) return;
      const goal = state.goals.find((g) => g.id === goalId);
      if (!goal) return;
      goal.saved += amount;
      saveState(state);
      render();
    });
  }
}

view.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  const id = button.dataset.id;
  if (action === 'delete-tx') {
    state.transactions = state.transactions.filter((t) => t.id !== id);
    if (filters.editing === id) filters.editing = null;
    saveState(state);
    render();
  }
  if (action === 'edit-tx') {
    filters.editing = id;
    render();
    const form = document.getElementById('tx-form');
    if (form) form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  if (action === 'cancel-edit') {
    filters.editing = null;
    render();
  }
  if (action === 'toggle-bill') {
    const bill = state.bills.find((b) => b.id === id);
    if (bill) {
      bill.paid = !bill.paid;
      saveState(state);
      render();
    }
  }
});

monthSelect.addEventListener('change', (event) => {
  state.month = event.target.value;
  filters.editing = null;
  saveState(state);
  render();
});

resetButton.addEventListener('click', () => {
  if (!window.confirm('Pulihkan data contoh Keluarga Wijaya? Perubahan Anda akan hilang.')) return;
  state = resetState();
  filters = { cat: '', q: '', editing: null };
  render();
});

window.addEventListener('hashchange', () => {
  filters.editing = null;
  render();
});

render();
