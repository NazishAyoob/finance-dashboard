import React from "react";
import { AppProvider, useApp } from "./context/AppContext";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import DashboardPage from "./components/DashboardPage";
import TransactionsPage from "./components/TransactionsPage";
import InsightsPage from "./components/InsightsPage";
import TransactionModal from "./components/TransactionModal";
import "./index.css";

function AppShell() {
  const { state } = useApp();

  const PAGE = {
    dashboard: <DashboardPage />,
    transactions: <TransactionsPage />,
    insights: <InsightsPage />,
  };

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-content">
        <Topbar />
        {PAGE[state.activeTab] || <DashboardPage />}
      </div>
      {state.modalOpen && <TransactionModal />}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
