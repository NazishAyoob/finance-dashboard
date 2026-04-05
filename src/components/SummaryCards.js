import React from "react";
import { useApp } from "../context/AppContext";
import { getSummary, getInsights, formatCurrency } from "../utils/dataUtils";
import { subMonths, startOfMonth, endOfMonth, isWithinInterval, parseISO } from "date-fns";

export default function SummaryCards() {
  const { state } = useApp();
  const { transactions } = state;

  const now = new Date();
  const thisMonthTxns = transactions.filter(t =>
    isWithinInterval(parseISO(t.date), { start: startOfMonth(now), end: endOfMonth(now) })
  );
  const lastMonthTxns = transactions.filter(t =>
    isWithinInterval(parseISO(t.date), { start: startOfMonth(subMonths(now, 1)), end: endOfMonth(subMonths(now, 1)) })
  );

  const all = getSummary(transactions);
  const thisMonth = getSummary(thisMonthTxns);
  const lastMonth = getSummary(lastMonthTxns);

  const incomeChange = lastMonth.income > 0 ? ((thisMonth.income - lastMonth.income) / lastMonth.income) * 100 : 0;
  const expenseChange = lastMonth.expenses > 0 ? ((thisMonth.expenses - lastMonth.expenses) / lastMonth.expenses) * 100 : 0;

  const cards = [
    {
      label: "Net Balance",
      amount: formatCurrency(all.balance),
      footer: `${formatCurrency(thisMonth.balance)} this month`,
      color: "var(--accent)",
      change: null,
    },
    {
      label: "Total Income",
      amount: formatCurrency(thisMonth.income),
      footer: "vs last month",
      color: "var(--green)",
      change: incomeChange,
      changeDir: incomeChange >= 0 ? "up" : "down",
    },
    {
      label: "Total Expenses",
      amount: formatCurrency(thisMonth.expenses),
      footer: "vs last month",
      color: "var(--red)",
      change: expenseChange,
      changeDir: expenseChange > 0 ? "down" : "up",
    },
  ];

  return (
    <div className="summary-grid">
      {cards.map((c, i) => (
        <div key={i} className="card summary-card">
          <div className="card-accent-bar" style={{ background: c.color }} />
          <div className="summary-card-label">{c.label}</div>
          <div className="summary-card-amount">{c.amount}</div>
          <div className="summary-card-footer">
            {c.change !== null && (
              <span className={`change-badge ${c.changeDir}`}>
                {c.changeDir === "up" ? "↑" : "↓"} {Math.abs(c.change).toFixed(1)}%
              </span>
            )}
            <span>{c.footer}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
