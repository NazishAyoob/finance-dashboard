import React from "react";
import { useApp } from "../context/AppContext";
import { formatCurrency, formatShortDate } from "../utils/dataUtils";
import { categoryColors, categoryIcons } from "../data/transactions";

export default function RecentTransactions() {
  const { state, dispatch } = useApp();
  const recent = state.transactions.slice(0, 8);

  return (
    <div className="card" style={{ marginBottom: 0 }}>
      <div style={{ padding: "18px 20px 0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div className="card-title">Recent Transactions</div>
          <div className="card-subtitle" style={{ marginBottom: 0 }}>Latest activity</div>
        </div>
        <button
          className="btn btn-ghost"
          style={{ fontSize: "0.76rem", padding: "5px 12px" }}
          onClick={() => dispatch({ type: "SET_TAB", payload: "transactions" })}
        >
          View all →
        </button>
      </div>

      <div className="txn-list" style={{ marginTop: 12 }}>
        {recent.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">💸</div>
            <div className="empty-title">No transactions yet</div>
          </div>
        ) : recent.map(t => (
          <div key={t.id} className="txn-row">
            <div
              className="txn-icon"
              style={{ background: `${categoryColors[t.category]}20` }}
            >
              {categoryIcons[t.category] || "💳"}
            </div>
            <div>
              <div className="txn-merchant">{t.merchant}</div>
              <div className="txn-meta">
                <span>{formatShortDate(t.date)}</span>
                <span className="txn-category-tag">{t.category}</span>
              </div>
            </div>
            <div className={`txn-amount ${t.type}`}>
              {t.type === "income" ? "+" : "-"}{formatCurrency(t.amount)}
            </div>
            <div style={{ width: 4 }} />
          </div>
        ))}
      </div>
    </div>
  );
}
