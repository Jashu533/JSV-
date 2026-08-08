import React from "react";

export default function DonutChart({ paid, total }) {
  const pct = total > 0 ? (paid / total) * 100 : 0;
  const r = 28;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  return (
    <svg width="72" height="72" viewBox="0 0 72 72">
      <circle cx="36" cy="36" r={r} fill="none" stroke="rgba(141,165,202,0.15)" strokeWidth="6" />
      <circle
        cx="36"
        cy="36"
        r={r}
        fill="none"
        stroke="#ffb31a"
        strokeWidth="6"
        strokeDasharray={`${dash} ${circ - dash}`}
        strokeDashoffset={circ * 0.25}
        strokeLinecap="round"
      />
      <text x="36" y="40" textAnchor="middle" fill="#ffb31a" fontSize="12" fontWeight="800">
        {Math.round(pct)}%
      </text>
    </svg>
  );
}