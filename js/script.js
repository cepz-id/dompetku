const STORAGE_KEY = "dompetku_transactions_v1";

const form = document.getElementById("transaction-form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const dateInput = document.getElementById("date");
const listEl = document.getElementById("transaction-list");
const clearAllBtn = document.getElementById("clear-all");

const totalBalanceEl = document.getElementById("total-balance");
const totalIncomeEl = document.getElementById("total-income");
const totalExpenseEl = document.getElementById("total-expense");

let transactions = loadTransactions();

function formatRupiah(value) {
  return "Rp " + Number(value).toLocaleString("id-ID");
}

function loadTransactions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function render() {
  let income = 0;
  let expense = 0;

  for (const tx of transactions) {
    if (tx.type === "income") income += tx.amount;
    else expense += tx.amount;
  }

  const balance = income - expense;

  totalBalanceEl.textContent = formatRupiah(balance);
  totalIncomeEl.textContent = formatRupiah(income);
  totalExpenseEl.textContent = formatRupiah(expense);

  listEl.innerHTML = "";

  if (transactions.length === 0) {
    listEl.innerHTML = '<li class="tx-meta">Belum ada transaksi.</li>';
    return;
  }

  for (const tx of transactions) {
    const li = document.createElement("li");
    li.className = "transaction-item";

    const isIncome = tx.type === "income";
    li.innerHTML = `
      <div>
        <div>${escapeHtml(tx.description)}</div>
        <div class="tx-meta">${escapeHtml(tx.date)} • ${isIncome ? "Pemasukan" : "Pengeluaran"}</div>
      </div>
      <div style="display:flex;align-items:center;gap:8px;">
        <span class="tx-amount ${isIncome ? "income" : "expense"}">
          ${isIncome ? "+" : "-"}${formatRupiah(tx.amount)}
        </span>
        <button class="btn-delete" title="Hapus" data-id="${tx.id}">✕</button>
      </div>
    `;
    listEl.appendChild(li);
  }
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const description = descriptionInput.value.trim();
  const amount = Number(amountInput.value);
  const type = typeInput.value;
  const date = dateInput.value;

  if (!description || !Number.isFinite(amount) || amount <= 0 || !date) return;

  transactions.unshift({
    id: Date.now().toString(),
    description,
    amount,
    type,
    date,
  });

  saveTransactions();
  render();

  descriptionInput.value = "";
  amountInput.value = "";
  descriptionInput.focus();
});

listEl.addEventListener("click", (e) => {
  const btn = e.target.closest(".btn-delete");
  if (!btn) return;

  const id = btn.dataset.id;
  transactions = transactions.filter((tx) => tx.id !== id);
  saveTransactions();
  render();
});

clearAllBtn.addEventListener("click", () => {
  if (transactions.length === 0) return;
  if (!confirm("Hapus semua riwayat transaksi?")) return;

  transactions = [];
  saveTransactions();
  render();
});

dateInput.valueAsDate = new Date();
render();
