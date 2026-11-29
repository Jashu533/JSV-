import React from "react";
import { Users, IndianRupee, CheckCircle, Clock, TrendingUp, User } from "lucide-react";
import { Panel, SectionTitle } from "../shared";
import { currency, numberValue, studentTotals } from "../../utils/helpers";
import SummaryCard from "./SummaryCard";
import DonutChart from "./DonutChart";

export default function FeeReportsPage({ students, classes, payments }) {
  const filtered = students;

  // Summary totals
  const summary = students.reduce(
    (acc, s) => {
      const t = studentTotals(s);
      acc.total += t.total;
      acc.paid += t.paid;
      acc.balance += t.balance;
      return acc;
    },
    { total: 0, paid: 0, balance: 0 }
  );
  const collectionPct = summary.total > 0 ? ((summary.paid / summary.total) * 100).toFixed(1) : 0;

  const now = new Date();
  const monthlyPayments = new Map();
  for (const payment of payments) {
    const month = payment.date?.slice(0, 7);
    monthlyPayments.set(month, (monthlyPayments.get(month) || 0) + numberValue(payment.amount));
  }
  const months = Array.from({ length: 6 }, (_, index) => {
    const month = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
    const key = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}`;
    return {
      label: month.toLocaleDateString("en", { month: "short" }),
      amount: monthlyPayments.get(key) || 0,
    };
  });
  const maxMonth = Math.max(...months.map(({ amount }) => amount)) || 1;

  const classVals = classes.map((c) =>
    students.filter((s) => s.class_name === c.class_name).reduce((a, s) => a + studentTotals(s).paid, 0)
  );
  const maxClass = Math.max(...classVals) || 1;

  const feeTypes = ["tuition", "books", "dress", "bus"];
  const feeColors = ["#ffb31a", "#2bd66f", "#a64dff", "#5ec2ff"];
  const feeLabels = ["Tuition", "Books", "Dress", "Bus"];
  const feeTypeTotals = feeTypes.map((t) => students.reduce((a, s) => a + numberValue(s.fees?.[t]?.total), 0));
  const maxFee = Math.max(...feeTypeTotals) || 1;

  return (
    <section className="content-grid">
      <Panel>
        <SectionTitle number="" title="Fee Reports" />

        {/* Summary Cards */}
        <div className="report-summary-cards">
          <SummaryCard icon={<Users size={22} color="#5ec2ff" />} label="Total Students" value={students.length} sub="Enrolled" color="#5ec2ff" />
          <SummaryCard
            icon={<IndianRupee size={22} color="#ffb31a" />}
            label="Fees Assigned"
            value={currency(summary.total)}
            sub="This year"
            color="#ffb31a"
          />
          <SummaryCard
            icon={<CheckCircle size={22} color="#2bd66f" />}
            label="Collected"
            value={currency(summary.paid)}
            sub="Paid so far"
            color="#2bd66f"
          />
          <SummaryCard
            icon={<Clock size={22} color="#ff4d6d" />}
            label="Pending"
            value={currency(summary.balance)}
            sub="Outstanding"
            color="#ff4d6d"
          />
          <div className="report-card pct-card">
            <div className="report-card-icon">
              <TrendingUp size={22} color="#ffb31a" />
            </div>
            <div className="report-card-label">Collection %</div>
            <div className="report-card-value" style={{ color: "#ffb31a" }}>
              {collectionPct}%
            </div>
            <div className="pct-bar-wrap">
              <div className="pct-bar">
                <div className="pct-bar-fill" style={{ width: `${collectionPct}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* Table */}
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Class</th>
                <th>Division</th>
                <th>Total Fee</th>
                <th>Paid</th>
                <th>Pending</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => {
                const t = studentTotals(s);
                const status = t.balance === 0 ? "paid" : t.paid === 0 ? "unpaid" : "partial";
                return (
                  <tr key={s.id}>
                    <td>
                      <User size={15} />
                      <span>{s.name}</span>
                    </td>
                    <td>{s.class_name}</td>
                    <td>{s.division || "—"}</td>
                    <td>{currency(t.total)}</td>
                    <td style={{ color: "#2bd66f", fontWeight: 700 }}>{currency(t.paid)}</td>
                    <td style={{ color: "#ff4d6d", fontWeight: 700 }}>{currency(t.balance)}</td>
                    <td>
                      <span className={`status-badge status-${status}`}>
                        {status === "paid" ? "✓ Paid" : status === "unpaid" ? "✕ Unpaid" : "⏳ Partial"}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {!filtered.length && (
                <tr>
                  <td colSpan="7" className="empty-state">
                    No records found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Charts */}
        <div className="charts-row">
          <div className="chart-box">
            <h4 className="chart-title">📅 Monthly Fee Collection</h4>
            <div className="mini-bar-chart">
              {months.map(({ label, amount }) => (
                <div key={label} className="mini-bar-col" title={`${label} ${currency(amount)}`}>
                  <div
                    className="mini-bar-fill"
                    style={{ height: `${(amount / maxMonth) * 72}px`, background: "linear-gradient(180deg,#ffb31a,#ff9f0f)" }}
                  />
                  <div className="mini-bar-label" aria-label={`${label} ${currency(amount)}`}>{label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Class-wise */}
          <div className="chart-box">
            <h4 className="chart-title">🏫 Class-wise Collection</h4>
            <div className="mini-bar-chart">
              {classes.map((c, i) => (
                <div key={c.id} className="mini-bar-col">
                  <div
                    className="mini-bar-fill"
                    style={{ height: `${(classVals[i] / maxClass) * 72}px`, background: "linear-gradient(180deg,#5ec2ff,#4ab3f0)" }}
                  />
                  <div className="mini-bar-label">{c.class_name.replace(" Class", "")}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Pending donut */}
          <div className="chart-box">
            <h4 className="chart-title">⏳ Pending Fee Analysis</h4>
            <div style={{ display: "flex", alignItems: "center", gap: 20, height: 88 }}>
              <DonutChart paid={summary.paid} total={summary.total} />
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
                  <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#ffb31a", display: "inline-block" }} />
                  Paid {currency(summary.paid)}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
                  <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#ff4d6d", display: "inline-block" }} />
                  Pending {currency(summary.balance)}
                </div>
              </div>
            </div>
          </div>

          {/* Fee type breakdown */}
          <div className="chart-box">
            <h4 className="chart-title">💰 Fee Type Breakdown</h4>
            <div className="mini-bar-chart">
              {feeTypes.map((t, i) => (
                <div key={t} className="mini-bar-col">
                  <div className="mini-bar-fill" style={{ height: `${(feeTypeTotals[i] / maxFee) * 72}px`, background: feeColors[i] }} />
                  <div className="mini-bar-label">{feeLabels[i]}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Panel>
    </section>
  );
}
