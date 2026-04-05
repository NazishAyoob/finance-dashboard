import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { getFilteredTransactions, sortTransactions, formatCurrency, formatDate } from "../utils/dataUtils";
import { categories, categoryColors, categoryIcons } from "../data/transactions";

export default function TransactionsPage() {
  const { state, dispatch } = useApp();
  const { filters, sortBy, role } = state;

  const filtered = getFilteredTransactions(state.transactions, filters);
  const sorted = sortTransactions(filtered, sortBy);

  function setFilter(key, val) {
    dispatch({ type: "SET_FILTER", payload: { [key]: val } });
  }

  function setSort(field) {
    const dir = sortBy.field === field && sortBy.dir === "asc" ? "desc" : "asc";
    dispatch({ type: "SET_SORT", payload: { field, dir } });
  }

  function sortIcon(field) {
    if (sortBy.field !== field) return " ↕";
    return sortBy.dir === "asc" ? " ↑" : " ↓";
  }

  function handleDelete(id) {
    if (window.confirm("Delete this transaction?")) {
      dispatch({ type: "DELETE_TRANSACTION", payload: id });
    }
  }

  function exportCSV() {
    const header = ["ID", "Date", "Merchant", "Category", "Type", "Amount"].join(",");
    const rows = sorted.map(t =>
      [t.id, t.date, `"${t.merchant}"`, t.category, t.type, t.amount].join(",")
    );
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "transactions.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const income = sorted.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const expenses = sorted.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);

  return (
    <div className="page">
      <div className="section-header">
        <div>
          <div className="section-title">All Transactions</div>
          <div style={{ fontSize: "0.76rem", color: "var(--text-muted)", marginTop: 3 }}>
            {sorted.length} records · {formatCurrency(income)} in · {formatCurrency(expenses)} out
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="export-btn" onClick={exportCSV} title="Export CSV">
            ↓ CSV
          </button>
          {role === "admin" && (
            <button className="btn btn-primary" onClick={() => dispatch({ type: "OPEN_MODAL" })}>
              + Add
            </button>
          )}
        </div>
      </div>

      <div className="card">
        {/* Filters */}
        <div className="filters-bar">
          <div className="search-wrap">
            <span className="search-icon">🔍</span>
            <input
              className="filter-input"
              placeholder="Search merchant, category..."
              value={filters.search}
              onChange={e => setFilter("search", e.target.value)}
            />
          </div>

          <select className="filter-select" value={filters.category} onChange={e => setFilter("category", e.target.value)}>
            <option value="all">All Categories</option>
            {categories.map(c => <option key={c}>{c}</option>)}
          </select>

          <select className="filter-select" value={filters.type} onChange={e => setFilter("type", e.target.value)}>
            <option value="all">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>

          <select className="filter-select" value={filters.dateRange} onChange={e => setFilter("dateRange", e.target.value)}>
            <option value="all">All Time</option>
            <option value="1m">Last Month</option>
            <option value="3m">Last 3 Months</option>
            <option value="6m">Last 6 Months</option>
          </select>
        </div>

        {/* Table */}
        {sorted.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🔍</div>
            <div className="empty-title">No transactions found</div>
            <div className="empty-desc">Try adjusting your filters or add new transactions.</div>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table>
              <thead>
                <tr>
                  <th className={`sort-th ${sortBy.field === "date" ? "active" : ""}`} onClick={() => setSort("date")}>
                    Date{sortIcon("date")}
                  </th>
                  <th className="sort-th">Merchant</th>
                  <th className="sort-th">Category</th>
                  <th className={`sort-th ${sortBy.field === "type" ? "active" : ""}`} onClick={() => setSort("type")}>
                    Type{sortIcon("type")}
                  </th>
                  <th className={`sort-th ${sortBy.field === "amount" ? "active" : ""}`} onClick={() => setSort("amount")} style={{ textAlign: "right" }}>
                    Amount{sortIcon("amount")}
                  </th>
                  {role === "admin" && <th className="sort-th" style={{ textAlign: "right" }}>Actions</th>}
                </tr>
              </thead>
              <tbody className="table-body">
                {sorted.map(t => (
                  <tr key={t.id}>
                    <td style={{ color: "var(--text-muted)", whiteSpace: "nowrap", fontSize: "0.8rem" }}>
                      {formatDate(t.date)}
                    </td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <span
                          style={{
                            width: 30, height: 30, borderRadius: 8, display: "inline-flex",
                            alignItems: "center", justifyContent: "center", fontSize: "0.9rem",
                            background: `${categoryColors[t.category]}22`, flexShrink: 0,
                          }}
                        >
                          {categoryIcons[t.category] || "💳"}
                        </span>
                        <span style={{ fontWeight: 500 }}>{t.merchant}</span>
                      </div>
                    </td>
                    <td>
                      <span className="txn-category-tag" style={{ color: categoryColors[t.category], borderColor: `${categoryColors[t.category]}33`, background: `${categoryColors[t.category]}15` }}>
                        {t.category}
                      </span>
                    </td>
                    <td>
                      <span
                        className="change-badge"
                        style={{
                          background: t.type === "income" ? "var(--green-bg)" : "var(--bg-4)",
                          color: t.type === "income" ? "var(--green)" : "var(--text-secondary)",
                          textTransform: "capitalize",
                        }}
                      >
                        {t.type === "income" ? "↑" : "↓"} {t.type}
                      </span>
                    </td>
                    <td style={{ textAlign: "right", fontWeight: 600, color: t.type === "income" ? "var(--green)" : "var(--text-primary)" }}>
                      {t.type === "income" ? "+" : "-"}{formatCurrency(t.amount)}
                    </td>
                    {role === "admin" && (
                      <td style={{ textAlign: "right" }}>
                        <div style={{ display: "flex", gap: 5, justifyContent: "flex-end" }}>
                          <button
                            className="txn-action-btn"
                            title="Edit"
                            onClick={() => dispatch({ type: "OPEN_MODAL", payload: t })}
                          >
                            ✎
                          </button>
                          <button
                            className="txn-action-btn danger"
                            title="Delete"
                            onClick={() => handleDelete(t.id)}
                          >
                            ✕
                          </button>
                        </div>
                      </td>
                    )}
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
