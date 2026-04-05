import React from "react";
import { useApp } from "../context/AppContext";

const NAV = [
  { id: "dashboard", icon: "⬡", label: "Dashboard" },
  { id: "transactions", icon: "↕", label: "Transactions" },
  { id: "insights", icon: "◈", label: "Insights" },
];

export default function Sidebar() {
  const { state, dispatch } = useApp();

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-mark">F</div>
        <span className="logo-text">Finflow</span>
      </div>

      <div className="nav-section-label">Menu</div>

      {NAV.map(item => (
        <button
          key={item.id}
          className={`nav-item ${state.activeTab === item.id ? "active" : ""}`}
          onClick={() => dispatch({ type: "SET_TAB", payload: item.id })}
        >
          <span className="nav-icon" style={{ fontStyle: "normal" }}>{item.icon}</span>
          {item.label}
        </button>
      ))}

      <div className="sidebar-bottom">
        <div className="role-badge">
          <div className={`role-dot ${state.role}`} />
          <span style={{ textTransform: "capitalize", fontWeight: 600 }}>{state.role}</span>
          <span style={{ marginLeft: "auto", fontSize: "0.7rem", opacity: 0.7 }}>Role</span>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          <button
            className={`nav-item ${state.role === "viewer" ? "active" : ""}`}
            style={{ flex: 1, justifyContent: "center", padding: "7px 8px" }}
            onClick={() => dispatch({ type: "SET_ROLE", payload: "viewer" })}
          >
            👁 Viewer
          </button>
          <button
            className={`nav-item ${state.role === "admin" ? "active" : ""}`}
            style={{ flex: 1, justifyContent: "center", padding: "7px 8px" }}
            onClick={() => dispatch({ type: "SET_ROLE", payload: "admin" })}
          >
            ⚙ Admin
          </button>
        </div>
      </div>
    </aside>
  );
}
