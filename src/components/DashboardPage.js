import React from "react";
import SummaryCards from "./SummaryCards";
import TrendChart from "./TrendChart";
import SpendingBreakdown from "./SpendingBreakdown";
import RecentTransactions from "./RecentTransactions";

export default function DashboardPage() {
  return (
    <div className="page">
      <SummaryCards />

      <div className="charts-grid">
        <TrendChart />
        <SpendingBreakdown />
      </div>

      <RecentTransactions />
    </div>
  );
}
