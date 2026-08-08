import React from "react";

export default function SummaryCard({ icon, label, value, sub, color }) {
  return (
    <div className="report-card">
      <div className="report-card-icon">{icon}</div>
      <div className="report-card-label">{label}</div>
      <div className="report-card-value" style={{ color }}>
        {value}
      </div>
      <div className="report-card-sub">{sub}</div>
    </div>
  );
}