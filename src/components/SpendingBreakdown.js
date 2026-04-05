import React from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { useApp } from "../context/AppContext";
import { getCategoryBreakdown, formatCurrency } from "../utils/dataUtils";
import { categoryColors, categoryIcons } from "../data/transactions";
import { subMonths, startOfMonth, endOfMonth, isWithinInterval, parseISO } from "date-fns";

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0];
  return (
    <div className="custom-tooltip">
      <div className="tooltip-label">{d.name}</div>
      <div className="tooltip-row">
        <div className="tooltip-dot" style={{ background: d.payload.fill }} />
        <span style={{ fontWeight: 600, color: "var(--text-primary)" }}>{formatCurrency(d.value)}</span>
      </div>
    </div>
  );
}

export default function SpendingBreakdown() {
  const { state } = useApp();
  const now = new Date();
  const monthTxns = state.transactions.filter(t =>
    isWithinInterval(parseISO(t.date), { start: startOfMonth(now), end: endOfMonth(now) })
  );
  const breakdown = getCategoryBreakdown(monthTxns).slice(0, 6);
  const total = breakdown.reduce((s, c) => s + c.amount, 0);

  const data = breakdown.map(c => ({
    name: c.category,
    value: c.amount,
    fill: categoryColors[c.category] || "#8b91a8",
  }));

  if (!data.length) {
    return (
      <div className="card chart-card">
        <div className="card-title">Spending Breakdown</div>
        <div className="card-subtitle">This month by category</div>
        <div className="empty-state">
          <div className="empty-icon">📊</div>
          <div className="empty-title">No expenses yet</div>
        </div>
      </div>
    );
  }

  return (
    <div className="card chart-card">
      <div className="card-title">Spending Breakdown</div>
      <div className="card-subtitle">This month by category</div>

      <ResponsiveContainer width="100%" height={150}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={45}
            outerRadius={70}
            paddingAngle={2}
            dataKey="value"
            stroke="none"
          >
            {data.map((entry, i) => (
              <Cell key={i} fill={entry.fill} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>

      <div className="cat-legend">
        {breakdown.map((c, i) => (
          <div key={i} className="cat-legend-item">
            <div className="cat-dot" style={{ background: categoryColors[c.category] || "#8b91a8" }} />
            <span className="cat-label">{categoryIcons[c.category]} {c.category}</span>
            <div className="cat-bar-wrap" style={{ maxWidth: 60 }}>
              <div
                className="cat-bar"
                style={{
                  width: `${(c.amount / breakdown[0].amount) * 100}%`,
                  background: categoryColors[c.category] || "#8b91a8",
                }}
              />
            </div>
            <span className="cat-pct">{total > 0 ? ((c.amount / total) * 100).toFixed(0) : 0}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
