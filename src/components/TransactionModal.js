import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { categories } from "../data/transactions";
import { format } from "date-fns";

function generateId() {
  return `txn_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

export default function TransactionModal() {
  const { state, dispatch } = useApp();
  const editing = state.editingTxn;

  const [form, setForm] = useState({
    merchant: "",
    amount: "",
    category: "Food & Dining",
    type: "expense",
    date: format(new Date(), "yyyy-MM-dd"),
    note: "",
  });

  useEffect(() => {
    if (editing) {
      setForm({
        merchant: editing.merchant,
        amount: String(editing.amount),
        category: editing.category,
        type: editing.type,
        date: editing.date,
        note: editing.note || "",
      });
    } else {
      setForm({
        merchant: "",
        amount: "",
        category: "Food & Dining",
        type: "expense",
        date: format(new Date(), "yyyy-MM-dd"),
        note: "",
      });
    }
  }, [editing]);

  function set(key, val) {
    setForm(f => ({ ...f, [key]: val }));
  }

  function handleSubmit() {
    if (!form.merchant.trim() || !form.amount || isNaN(Number(form.amount))) return;
    const payload = {
      id: editing?.id || generateId(),
      merchant: form.merchant.trim(),
      amount: Math.abs(Number(form.amount)),
      category: form.category,
      type: form.type,
      date: form.date,
      note: form.note,
    };
    dispatch({ type: editing ? "EDIT_TRANSACTION" : "ADD_TRANSACTION", payload });
    dispatch({ type: "CLOSE_MODAL" });
  }

  function handleOverlayClick(e) {
    if (e.target === e.currentTarget) dispatch({ type: "CLOSE_MODAL" });
  }

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal">
        <div className="modal-title">{editing ? "Edit Transaction" : "New Transaction"}</div>
        <div className="modal-subtitle">
          {editing ? "Update the transaction details below." : "Add a new transaction to your records."}
        </div>

        <div className="form-grid">
          <div className="form-field full">
            <label className="form-label">Merchant / Description</label>
            <input
              className="form-input"
              placeholder="e.g. Swiggy, Salary"
              value={form.merchant}
              onChange={e => set("merchant", e.target.value)}
              autoFocus
            />
          </div>

          <div className="form-field">
            <label className="form-label">Amount (₹)</label>
            <input
              className="form-input"
              type="number"
              placeholder="0"
              value={form.amount}
              onChange={e => set("amount", e.target.value)}
            />
          </div>

          <div className="form-field">
            <label className="form-label">Date</label>
            <input
              className="form-input"
              type="date"
              value={form.date}
              onChange={e => set("date", e.target.value)}
            />
          </div>

          <div className="form-field">
            <label className="form-label">Category</label>
            <select className="form-input" value={form.category} onChange={e => set("category", e.target.value)}>
              {categories.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>

          <div className="form-field">
            <label className="form-label">Type</label>
            <select className="form-input" value={form.type} onChange={e => set("type", e.target.value)}>
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>

          <div className="form-field full">
            <label className="form-label">Note (optional)</label>
            <input
              className="form-input"
              placeholder="Any note..."
              value={form.note}
              onChange={e => set("note", e.target.value)}
            />
          </div>
        </div>

        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={() => dispatch({ type: "CLOSE_MODAL" })}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={handleSubmit}>
            {editing ? "Save Changes" : "Add Transaction"}
          </button>
        </div>
      </div>
    </div>
  );
}
