import { format, subMonths, parseISO, isAfter, startOfMonth, endOfMonth, isWithinInterval } from "date-fns";

export function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateStr) {
  return format(parseISO(dateStr), "dd MMM yyyy");
}

export function formatShortDate(dateStr) {
  return format(parseISO(dateStr), "dd MMM");
}

export function getFilteredTransactions(transactions, filters) {
  const now = new Date();
  let cutoff = null;

  if (filters.dateRange === "1m") cutoff = subMonths(now, 1);
  else if (filters.dateRange === "3m") cutoff = subMonths(now, 3);
  else if (filters.dateRange === "6m") cutoff = subMonths(now, 6);

  return transactions.filter(t => {
    const date = parseISO(t.date);
    if (cutoff && !isAfter(date, cutoff)) return false;
    if (filters.category !== "all" && t.category !== filters.category) return false;
    if (filters.type !== "all" && t.type !== filters.type) return false;
    if (filters.search) {
      const q = filters.search.toLowerCase();
      if (
        !t.merchant.toLowerCase().includes(q) &&
        !t.category.toLowerCase().includes(q) &&
        !String(t.amount).includes(q)
      ) return false;
    }
    return true;
  });
}

export function sortTransactions(transactions, sortBy) {
  return [...transactions].sort((a, b) => {
    let va = a[sortBy.field];
    let vb = b[sortBy.field];
    if (sortBy.field === "date") {
      va = new Date(va);
      vb = new Date(vb);
    }
    if (sortBy.field === "amount") {
      va = Number(va);
      vb = Number(vb);
    }
    if (va < vb) return sortBy.dir === "asc" ? -1 : 1;
    if (va > vb) return sortBy.dir === "asc" ? 1 : -1;
    return 0;
  });
}

export function getMonthlyData(transactions) {
  const months = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const month = subMonths(now, i);
    const start = startOfMonth(month);
    const end = endOfMonth(month);
    const inMonth = transactions.filter(t => isWithinInterval(parseISO(t.date), { start, end }));
    const income = inMonth.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const expenses = inMonth.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    months.push({
      month: format(month, "MMM"),
      fullMonth: format(month, "MMMM yyyy"),
      income,
      expenses,
      balance: income - expenses,
    });
  }
  return months;
}

export function getCategoryBreakdown(transactions) {
  const expense = transactions.filter(t => t.type === "expense");
  const map = {};
  expense.forEach(t => {
    map[t.category] = (map[t.category] || 0) + t.amount;
  });
  return Object.entries(map)
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
}

export function getSummary(transactions) {
  const income = transactions.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const expenses = transactions.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  return { income, expenses, balance: income - expenses };
}

export function getInsights(transactions) {
  const now = new Date();
  const thisMonth = transactions.filter(t => isWithinInterval(parseISO(t.date), { start: startOfMonth(now), end: endOfMonth(now) }));
  const lastMonth = transactions.filter(t => isWithinInterval(parseISO(t.date), { start: startOfMonth(subMonths(now, 1)), end: endOfMonth(subMonths(now, 1)) }));

  const thisExpenses = thisMonth.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const lastExpenses = lastMonth.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const expenseChange = lastExpenses > 0 ? ((thisExpenses - lastExpenses) / lastExpenses) * 100 : 0;

  const thisIncome = thisMonth.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const lastIncome = lastMonth.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const incomeChange = lastIncome > 0 ? ((thisIncome - lastIncome) / lastIncome) * 100 : 0;

  const breakdown = getCategoryBreakdown(transactions.filter(t => isWithinInterval(parseISO(t.date), { start: startOfMonth(now), end: endOfMonth(now) })));
  const topCategory = breakdown[0];

  const savingsRate = thisIncome > 0 ? ((thisIncome - thisExpenses) / thisIncome) * 100 : 0;

  return { thisExpenses, lastExpenses, expenseChange, thisIncome, lastIncome, incomeChange, topCategory, savingsRate };
}
