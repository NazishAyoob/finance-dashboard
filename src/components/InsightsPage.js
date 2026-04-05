import React from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { useApp } from "../context/AppContext";
import { getInsights, getMonthlyData, getCategoryBreakdown, formatCurrency } from "../utils/dataUtils";
import { categoryColors, categoryIcons } from "../data/transactions";
import { subMonths, startOfMonth, endOfMonth, isWithinInterval, parseISO } from "date-fns";

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip">
      <div className="tooltip-label">{label}</div>
      {payload.map((p, i) => (
        <div key={i} className="tooltip-row">
          <div className="tooltip-dot" style={{ background: p.fill || p.color }} />
          <span style={{ color: "var(--text-secondary)", textTransform: "capitalize" }}>{p.name}:</span>
          <span style={{ fontWeight: 600, color: "var(--text-primary)" }}>{formatCurrency(p.value)}</span>
        </div>
      ))}
    </div>
  );
}

function SavingsRing({ rate }) {
  const clamped = Math.min(100, Math.max(0, rate));
  const r = 38, cx = 50, cy = 50;
  const circ = 2 * Math.PI * r;
  const fill = circ * (clamped / 100);
  const color = clamped >= 30 ? "var(--green)" : clamped >= 15 ? "var(--amber)" : "var(--red)";

  return (
    <div className="savings-ring-wrap">
      <svg width="100" height="100" viewBox="0 0 100 100">
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--bg-4)" strokeWidth="8" />
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeDasharray={`${fill} ${circ}`}
          strokeLinecap="round"
          transform="rotate(-90 50 50)"
          style={{ transition: "stroke-dasharray 0.6s ease" }}
        />
        <text x="50" y="54" textAnchor="middle" fill="var(--text-primary)" fontSize="14" fontWeight="700" fontFamily="DM Serif Display, serif">
          {clamped.toFixed(0)}%
        </text>
      </svg>
      <div>
        <div style={{ fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--text-muted)" }}>Savings Rate</div>
        <div style={{ fontSize: "0.82rem", color: "var(--text-secondary)", marginTop: 4, lineHeight: 1.4 }}>
          {clamped >= 30 ? "Excellent! You're saving well." : clamped >= 15 ? "Decent — aim for 30%+" : "Below target — reduce expenses."}
        </div>
      </div>
    </div>
  );
}

export default function InsightsPage() {
  const { state } = useApp();
  const insights = getInsights(state.transactions);
  const monthlyData = getMonthlyData(state.transactions);

  const now = new Date();
  const monthTxns = state.transactions.filter(t =>
    isWithinInterval(parseISO(t.date), { start: startOfMonth(now), end: endOfMonth(now) })
  );
  const breakdown = getCategoryBreakdown(monthTxns);
  const total = breakdown.reduce((s, c) => s + c.amount, 0);

  return (
    <div className="page">
      <div className="section-header">
        <div className="section-title">Spending Insights</div>
      </div>

      {/* Top insight cards */}
      <div className="insights-grid" style={{ marginBottom: 24 }}>
        <div className="card insight-card">
          <div className="insight-icon">🏆</div>
          <div className="insight-title">Top Spending Category</div>
          <div className="insight-value">
            {insights.topCategory ? `${categoryIcons[insights.topCategory.category] || ""} ${insights.topCategory.category}` : "—"}
          </div>
          <div className="insight-desc">
            {insights.topCategory ? `${formatCurrency(insights.topCategory.amount)} spent this month` : "No expenses this month"}
          </div>
        </div>

        <div className="card insight-card">
          <SavingsRing rate={insights.savingsRate} />
        </div>

        <div className="card insight-card">
          <div className="insight-icon">{insights.expenseChange > 0 ? "📈" : "📉"}</div>
          <div className="insight-title">Expense Change</div>
          <div className="insight-value" style={{ color: insights.expenseChange > 0 ? "var(--red)" : "var(--green)" }}>
            {insights.expenseChange > 0 ? "+" : ""}{insights.expenseChange.toFixed(1)}%
          </div>
          <div className="insight-desc">
            vs last month · {formatCurrency(insights.thisExpenses)} this month vs {formatCurrency(insights.lastExpenses)} last
          </div>
        </div>

        <div className="card insight-card">
          <div className="insight-icon">{insights.incomeChange >= 0 ? "💹" : "⚠️"}</div>
          <div className="insight-title">Income Change</div>
          <div className="insight-value" style={{ color: insights.incomeChange >= 0 ? "var(--green)" : "var(--red)" }}>
            {insights.incomeChange >= 0 ? "+" : ""}{insights.incomeChange.toFixed(1)}%
          </div>
          <div className="insight-desc">
            {formatCurrency(insights.thisIncome)} this month vs {formatCurrency(insights.lastIncome)} last
          </div>
        </div>
      </div>

      {/* Monthly comparison chart */}
      <div className="card chart-card" style={{ marginBottom: 24 }}>
        <div className="card-title">Monthly Comparison</div>
        <div className="card-subtitle">Income vs Expenses across last 6 months</div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={monthlyData} margin={{ top: 4, right: 4, left: -10, bottom: 0 }} barCategoryGap="30%">
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <XAxis
              dataKey="month"
              tick={{ fill: "var(--text-muted)", fontSize: 11, fontFamily: "var(--font-body)" }}
              axisLine={false} tickLine={false}
            />
            <YAxis
              tick={{ fill: "var(--text-muted)", fontSize: 10, fontFamily: "var(--font-body)" }}
              axisLine={false} tickLine={false}
              tickFormatter={v => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="income" name="Income" fill="var(--green)" radius={[4, 4, 0, 0]} barSize={16} opacity={0.85} />
            <Bar dataKey="expenses" name="Expenses" fill="var(--accent)" radius={[4, 4, 0, 0]} barSize={16} opacity={0.85} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Category breakdown table */}
      <div className="card">
        <div style={{ padding: "18px 20px 0" }}>
          <div className="card-title">Category Breakdown</div>
          <div className="card-subtitle">This month's expense distribution</div>
        </div>
        {breakdown.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📊</div>
            <div className="empty-title">No expenses this month</div>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table>
              <thead>
                <tr>
                  <th className="sort-th">Category</th>
                  <th className="sort-th" style={{ textAlign: "right" }}>Amount</th>
                  <th className="sort-th" style={{ textAlign: "right" }}>Share</th>
                  <th className="sort-th" style={{ width: 160 }}>Distribution</th>
                </tr>
              </thead>
              <tbody className="table-body">
                {breakdown.map((c, i) => (
                  <tr key={i}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <span style={{
                          width: 30, height: 30, borderRadius: 8, display: "inline-flex",
                          alignItems: "center", justifyContent: "center", fontSize: "0.9rem",
                          background: `${categoryColors[c.category]}20`, flexShrink: 0,
                        }}>
                          {categoryIcons[c.category] || "💳"}
                        </span>
                        {c.category}
                      </div>
                    </td>
                    <td style={{ textAlign: "right", fontWeight: 600 }}>{formatCurrency(c.amount)}</td>
                    <td style={{ textAlign: "right", color: "var(--text-muted)", fontSize: "0.82rem" }}>
                      {total > 0 ? ((c.amount / total) * 100).toFixed(1) : 0}%
                    </td>
                    <td>
                      <div className="cat-bar-wrap">
                        <div
                          className="cat-bar"
                          style={{
                            width: `${total > 0 ? (c.amount / breakdown[0].amount) * 100 : 0}%`,
                            background: categoryColors[c.category] || "var(--accent)",
                          }}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
