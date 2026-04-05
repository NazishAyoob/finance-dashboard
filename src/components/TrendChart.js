import React from "react";
import {
  ComposedChart, Area, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from "recharts";
import { useApp } from "../context/AppContext";
import { getMonthlyData, formatCurrency } from "../utils/dataUtils";

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip">
      <div className="tooltip-label">{label}</div>
      {payload.map((p, i) => (
        <div key={i} className="tooltip-row">
          <div className="tooltip-dot" style={{ background: p.color }} />
          <span style={{ color: "var(--text-secondary)", textTransform: "capitalize" }}>{p.name}:</span>
          <span style={{ fontWeight: 600, color: "var(--text-primary)" }}>{formatCurrency(p.value)}</span>
        </div>
      ))}
    </div>
  );
}

export default function TrendChart() {
  const { state } = useApp();
  const data = getMonthlyData(state.transactions);

  return (
    <div className="card chart-card">
      <div className="card-title">Cash Flow Trend</div>
      <div className="card-subtitle">6-month income vs expense overview</div>
      <ResponsiveContainer width="100%" height={220}>
        <ComposedChart data={data} margin={{ top: 4, right: 4, left: -10, bottom: 0 }}>
          <defs>
            <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--green)" stopOpacity={0.25} />
              <stop offset="95%" stopColor="var(--green)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis
            dataKey="month"
            tick={{ fill: "var(--text-muted)", fontSize: 11, fontFamily: "var(--font-body)" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "var(--text-muted)", fontSize: 10, fontFamily: "var(--font-body)" }}
            axisLine={false}
            tickLine={false}
            tickFormatter={v => v >= 1000 ? `${(v/1000).toFixed(0)}k` : v}
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="expenses" name="Expenses" fill="var(--accent)" opacity={0.7} radius={[4, 4, 0, 0]} barSize={22} />
          <Area
            type="monotone"
            dataKey="income"
            name="Income"
            stroke="var(--green)"
            strokeWidth={2.5}
            fill="url(#incomeGrad)"
            dot={{ fill: "var(--green)", r: 3, strokeWidth: 0 }}
            activeDot={{ r: 5, fill: "var(--green)", strokeWidth: 0 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
