import React from "react";
import { useApp } from "../context/AppContext";

const PAGE_TITLES = {
  dashboard: "Dashboard",
  transactions: "Transactions",
  insights: "Insights",
};

export default function Topbar() {
  const { state, dispatch } = useApp();
  const today = new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

  return (
    <div className="topbar">
      <div>
        <div className="topbar-title">{PAGE_TITLES[state.activeTab]}</div>
        <div style={{ fontSize: "0.73rem", color: "var(--text-muted)", marginTop: 2 }}>{today}</div>
      </div>
      <div className="topbar-right">
        {/* Role switcher */}
        <div className="role-select-wrap">
          <span className="role-select-label">Role</span>
          <select
            className="role-select"
            value={state.role}
            onChange={e => dispatch({ type: "SET_ROLE", payload: e.target.value })}
          >
            <option value="viewer">Viewer</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        {/* Dark mode */}
        <button
          className="icon-btn"
          title="Toggle theme"
          onClick={() => dispatch({ type: "TOGGLE_DARK" })}
        >
          {state.darkMode ? "☀" : "◑"}
        </button>

        {/* Add transaction — admin only */}
        {state.role === "admin" && (
          <button
            className="btn btn-primary"
            onClick={() => dispatch({ type: "OPEN_MODAL" })}
          >
            + Add
          </button>
        )}
      </div>
    </div>
  );
}
