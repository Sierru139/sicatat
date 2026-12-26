const STORAGE_KEY = 'sicatat-umkm-transactions';
const transactionNames = { income: 'Pemasukan', expense: 'Pengeluaran' };
const currencyFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0
});

function localDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function makeId() {
  return `tx-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function createSampleTransactions() {
  const today = new Date();
  const dateOffset = (days) => {
    const date = new Date(today);
    date.setDate(date.getDate() - days);
    return localDateString(date);
  };
  return [
    { id: makeId(), type: 'income', date: dateOffset(0), amount: 850000, description: 'Penjualan menu makan siang' },
    { id: makeId(), type: 'expense', date: dateOffset(0), amount: 275000, description: 'Belanja bahan baku segar' },
    { id: makeId(), type: 'income', date: dateOffset(1), amount: 625000, description: 'Pesanan nasi kotak' },
    { id: makeId(), type: 'expense', date: dateOffset(2), amount: 120000, description: 'Gas dan kebutuhan dapur' },
    { id: makeId(), type: 'income', date: dateOffset(3), amount: 540000, description: 'Penjualan minuman dan camilan' }
  ];
}

let toastTimer;

function loadTransactions() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === null) {
    const samples = createSampleTransactions();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(samples));
    return samples;
  }

  try {
    const transactions = JSON.parse(saved);
    if (!Array.isArray(transactions)) throw new Error('Format data transaksi tidak valid.');
    return transactions;
  } catch (error) {
    console.error('Gagal membaca data transaksi:', error);
    showToast('Data transaksi tidak dapat dibaca. Periksa penyimpanan browser Anda.', true);
    return [];
  }
}

let transactions = loadTransactions();

const views = {
  dashboard: 'Dashboard',
  income: 'Tambah Pemasukan',
  expense: 'Tambah Pengeluaran',
  history: 'Riwayat Transaksi',
  reports: 'Rekap Keuangan'
};

const toast = document.getElementById('toast');
const editDialog = document.getElementById('edit-dialog');

function formatCurrency(amount) {
  return currencyFormatter.format(amount).replace(/\u00a0/g, '');
}

function formatDate(dateString) {
  const [year, month, day] = dateString.split('-').map(Number);
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
    .format(new Date(year, month - 1, day));
}

function showToast(message, isError = false) {
  toast.textContent = message;
  toast.classList.toggle('error', isError);
  toast.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('show'), 3200);
}

function saveTransactions(successMessage) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  } catch (error) {
    console.error('Gagal menyimpan data transaksi:', error);
    showToast('Data gagal disimpan ke penyimpanan browser.', true);
    return false;
  }
  renderAll();
  if (successMessage) showToast(successMessage);
  return true;
}

function calculateTotals(items) {
  return items.reduce((totals, transaction) => {
    totals[transaction.type] += transaction.amount;
    return totals;
  }, { income: 0, expense: 0 });
}

function sortedTransactions(items) {
  return [...items].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
}

function setProfitNote(element, profit) {
  if (profit < 0) {
    element.textContent = 'Pengeluaran lebih besar daripada pemasukan';
  } else if (profit > 0) {
    element.textContent = 'Usaha memperoleh keuntungan';
  } else {
    element.textContent = 'Pemasukan dan pengeluaran seimbang';
  }
}

function makeTransactionRow(transaction, index, includeActions = false) {
  const row = document.createElement('tr');
  const cells = includeActions
    ? [
        String(index + 1),
        formatDate(transaction.date),
        `<span class="type-badge ${transaction.type}"><span aria-hidden="true">${transaction.type === 'income' ? '↙' : '↗'}</span>${transactionNames[transaction.type]}</span>`,
        escapeHtml(transaction.description),
        formatCurrency(transaction.amount)
      ]
    : [
        formatDate(transaction.date),
        escapeHtml(transaction.description),
        `<span class="type-badge ${transaction.type}"><span aria-hidden="true">${transaction.type === 'income' ? '↙' : '↗'}</span>${transactionNames[transaction.type]}</span>`,
        formatCurrency(transaction.amount)
      ];

  cells.forEach((content, cellIndex) => {
    const cell = document.createElement('td');
    if (includeActions && cellIndex === 3) cell.className = 'transaction-description';
    if ((!includeActions && cellIndex === 1) || (includeActions && cellIndex === 4)) cell.className = 'amount-cell align-right';
    if (typeof content === 'string' && content.startsWith('<')) cell.innerHTML = content;
    else cell.textContent = content;
    row.appendChild(cell);
  });

  if (includeActions) {
    const actions = document.createElement('td');
    actions.className = 'align-center';
    actions.innerHTML = `<div class="row-actions"><button class="action-button" type="button" data-edit-id="${escapeHtml(transaction.id)}" aria-label="Edit ${escapeHtml(transaction.description)}" title="Edit">✎</button><button class="action-button delete" type="button" data-delete-id="${escapeHtml(transaction.id)}" aria-label="Hapus ${escapeHtml(transaction.description)}" title="Hapus">×</button></div>`;
    row.appendChild(actions);
  }
  return row;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

function renderDashboard() {
  const totals = calculateTotals(transactions);
  const profit = totals.income - totals.expense;
  document.getElementById('dashboard-income').textContent = formatCurrency(totals.income);
  document.getElementById('dashboard-expense').textContent = formatCurrency(totals.expense);
  document.getElementById('dashboard-profit').textContent = formatCurrency(profit);
  document.getElementById('dashboard-count').textContent = `${transactions.length.toLocaleString('id-ID')} transaksi`;
  setProfitNote(document.getElementById('dashboard-profit-note'), profit);

  const recentBody = document.getElementById('recent-transactions');
  recentBody.replaceChildren();
  sortedTransactions(transactions).slice(0, 5).forEach((transaction) => {
    recentBody.appendChild(makeTransactionRow(transaction));
  });
  document.getElementById('recent-empty').classList.toggle('hidden', transactions.length > 0);
}

function renderHistory() {
  const search = document.getElementById('search-input').value.trim().toLocaleLowerCase('id-ID');
  const type = document.getElementById('type-filter').value;
  const filtered = sortedTransactions(transactions).filter((transaction) => {
    const matchesSearch = transaction.description.toLocaleLowerCase('id-ID').includes(search);
    return matchesSearch && (type === 'all' || transaction.type === type);
  });
  const body = document.getElementById('history-transactions');
  body.replaceChildren();
  filtered.forEach((transaction, index) => body.appendChild(makeTransactionRow(transaction, index, true)));
  document.getElementById('history-empty').classList.toggle('hidden', filtered.length > 0);
  document.getElementById('transaction-count').textContent = `${filtered.length} transaksi`;
}

function isInPeriod(transaction, period) {
  if (period === 'all') return true;
  const today = localDateString();
  if (period === 'today') return transaction.date === today;
  const [year, month] = today.split('-');
  if (period === 'month') return transaction.date.startsWith(`${year}-${month}`);
  return transaction.date.startsWith(year);
}

function renderReport() {
  const period = document.getElementById('period-filter').value;
  const filtered = transactions.filter((transaction) => isInPeriod(transaction, period));
  const totals = calculateTotals(filtered);
  const profit = totals.income - totals.expense;
  document.getElementById('report-income').textContent = formatCurrency(totals.income);
  document.getElementById('report-expense').textContent = formatCurrency(totals.expense);
  document.getElementById('report-profit').textContent = formatCurrency(profit);
  setProfitNote(document.getElementById('report-profit-note'), profit);
  document.getElementById('report-count').textContent = `${filtered.length} transaksi`;

  const periodNames = { all: 'Semua periode', today: 'Hari ini', month: 'Bulan ini', year: 'Tahun ini' };
  const detail = {
    all: 'Perhitungan berdasarkan seluruh transaksi yang tersimpan.',
    today: `Perhitungan untuk tanggal ${formatDate(localDateString())}.`,
    month: `Perhitungan untuk bulan ${new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(new Date())}.`,
    year: `Perhitungan untuk tahun ${new Date().getFullYear()}.`
  };
  document.getElementById('report-period-title').textContent = `Rekap ${periodNames[period].toLocaleLowerCase('id-ID')}`;
  document.getElementById('report-detail-text').textContent = detail[period];
}

function renderAll() {
  renderDashboard();
  renderHistory();
  renderReport();
}

function openView(viewName) {
  if (!views[viewName]) return;
  document.querySelectorAll('.view').forEach((view) => view.classList.remove('active'));
  document.getElementById(`view-${viewName}`).classList.add('active');
  document.querySelectorAll('.nav-link').forEach((link) => {
    link.classList.toggle('active', link.dataset.viewLink === viewName);
  });
  document.getElementById('page-name').textContent = views[viewName];
  closeSidebar();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebar-backdrop').classList.remove('visible');
  document.getElementById('menu-toggle').setAttribute('aria-expanded', 'false');
}

function validateTransaction(formData, defaultType = '') {
  const type = formData.get('type') || defaultType;
  const date = formData.get('date');
  const amount = Number(formData.get('amount'));
  const description = String(formData.get('description') || '').trim();
  if (!date || !Number.isFinite(Date.parse(`${date}T00:00:00`))) {
    showToast('Tanggal transaksi wajib diisi dengan benar.', true);
    return null;
  }
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    showToast('Nominal harus berupa angka bulat lebih dari nol.', true);
    return null;
  }
  if (!description) {
    showToast('Keterangan transaksi wajib diisi.', true);
    return null;
  }
  if (type !== 'income' && type !== 'expense') {
    showToast('Jenis transaksi tidak valid.', true);
    return null;
  }
  return { type, date, amount, description };
}

function handleAddTransaction(event, type) {
  event.preventDefault();
  const form = event.currentTarget;
  const transaction = validateTransaction(new FormData(form), type);
  if (!transaction) return;
  transactions.push({ id: makeId(), ...transaction });
  if (saveTransactions(`${transactionNames[type]} berhasil disimpan.`)) {
    form.reset();
    form.elements.date.value = localDateString();
    openView('dashboard');
  }
}

function openEditDialog(id) {
  const transaction = transactions.find((item) => item.id === id);
  if (!transaction) {
    showToast('Transaksi tidak ditemukan.', true);
    return;
  }
  const form = document.getElementById('edit-form');
  form.elements.id.value = transaction.id;
  form.elements.type.value = transaction.type;
  form.elements.date.value = transaction.date;
  form.elements.amount.value = transaction.amount;
  form.elements.description.value = transaction.description;
  editDialog.showModal();
}

function handleEditTransaction(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const id = form.elements.id.value;
  const updated = validateTransaction(new FormData(form));
  if (!updated) return;
  const index = transactions.findIndex((item) => item.id === id);
  if (index === -1) {
    showToast('Transaksi tidak ditemukan.', true);
    editDialog.close();
    return;
  }
  transactions[index] = { ...transactions[index], ...updated };
  if (saveTransactions('Transaksi berhasil diperbarui.')) editDialog.close();
}

function handleDeleteTransaction(id) {
  const transaction = transactions.find((item) => item.id === id);
  if (!transaction) {
    showToast('Transaksi tidak ditemukan.', true);
    return;
  }
  if (!window.confirm(`Hapus transaksi "${transaction.description}"? Tindakan ini tidak dapat dibatalkan.`)) return;
  transactions = transactions.filter((item) => item.id !== id);
  saveTransactions('Transaksi berhasil dihapus.');
}

document.querySelectorAll('[data-view-link]').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    openView(link.dataset.viewLink);
  });
});

document.getElementById('income-form').addEventListener('submit', (event) => handleAddTransaction(event, 'income'));
document.getElementById('expense-form').addEventListener('submit', (event) => handleAddTransaction(event, 'expense'));
document.getElementById('edit-form').addEventListener('submit', handleEditTransaction);
document.getElementById('history-transactions').addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.editId) openEditDialog(button.dataset.editId);
  if (button.dataset.deleteId) handleDeleteTransaction(button.dataset.deleteId);
});
document.getElementById('search-input').addEventListener('input', renderHistory);
document.getElementById('type-filter').addEventListener('change', renderHistory);
document.getElementById('period-filter').addEventListener('change', renderReport);
document.getElementById('close-dialog').addEventListener('click', () => editDialog.close());
document.getElementById('cancel-edit').addEventListener('click', () => editDialog.close());
editDialog.addEventListener('click', (event) => {
  if (event.target === editDialog) editDialog.close();
});
document.getElementById('menu-toggle').addEventListener('click', (event) => {
  const sidebar = document.getElementById('sidebar');
  const isOpen = sidebar.classList.toggle('open');
  document.getElementById('sidebar-backdrop').classList.toggle('visible', isOpen);
  event.currentTarget.setAttribute('aria-expanded', String(isOpen));
});
document.getElementById('sidebar-backdrop').addEventListener('click', closeSidebar);

document.getElementById('today-label').textContent = new Intl.DateTimeFormat('id-ID', {
  weekday: 'long', day: 'numeric', month: 'short', year: 'numeric'
}).format(new Date());
document.querySelectorAll('#income-form, #expense-form').forEach((form) => {
  form.elements.date.value = localDateString();
});
renderAll();
