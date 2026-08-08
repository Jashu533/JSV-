import React, { useEffect, useMemo, useState } from "react";
import { ChevronRight, User, Printer, CalendarDays } from "lucide-react";
import { Panel, SectionTitle } from "../shared";

export default function BillsHistoryPage({ students, payments, onReceiptOpen }) {
  const [expandedId, setExpandedId] = useState(null);
  const [billLog, setBillLog] = useState([]); // { studentId, studentName, class_name, division, roll_number, printedAt }

  // Load bill download/print log from localStorage (persists across sessions)
  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("jsv_bill_log") || "[]");
      setBillLog(stored);
    } catch {
      setBillLog([]);
    }
  }, []);

  // Merge payments + bill log into one unified history list
  // Each entry = one bill action (download/print) tied to a student
  const allEntries = useMemo(() => {
    // From payments (each payment has a receipt)
    const fromPayments = payments.map((p) => ({
      id: p.id || p._id,
      studentId: p.studentId,
      studentName: p.studentName,
      class_name: p.class_name,
      division: p.division || "—",
      roll_number: p.roll_number,
      printedAt: p.date,
      receiptNo: p.receiptNo || p.id,
      type: "payment",
      feeLabel: p.feeLabel,
      amount: p.amount,
      method: p.method,
      // Full student object for expand
      student: students.find((s) => s.id === p.studentId) || null,
    }));

    // From manual bill prints (logged separately)
    const fromLog = billLog.map((b) => ({
      ...b,
      type: "print",
      receiptNo: b.receiptNo || "BILL-" + b.studentId?.slice(-5),
      student: students.find((s) => s.id === b.studentId) || null,
    }));

    return [...fromPayments, ...fromLog].sort((a, b) => new Date(b.printedAt) - new Date(a.printedAt));
  }, [payments, billLog, students]);

  const filtered = allEntries;

  function toggleExpand(id) {
    setExpandedId((cur) => (cur === id ? null : id));
  }

  function handlePrintReceipt(entry) {
    if (entry.student) {
      onReceiptOpen(entry.student, false);
      // Log this print action
      const log = {
        id: "LOG-" + Date.now(),
        studentId: entry.studentId,
        studentName: entry.studentName,
        class_name: entry.class_name,
        division: entry.division,
        roll_number: entry.roll_number,
        printedAt: new Date().toISOString().split("T")[0],
        receiptNo: "BILL-" + entry.studentId?.slice(-5),
        type: "print",
      };
      const updated = [log, ...billLog];
      setBillLog(updated);
      localStorage.setItem("jsv_bill_log", JSON.stringify(updated));
    }
  }

  return (
    <section className="content-grid">
      <Panel>
        <SectionTitle number="" title="Bills History" />

        {/* Table */}
        <div style={{ overflowX: "auto", marginTop: 16 }}>
          <table className="bills-table">
            <thead>
              <tr>
                <th style={{ width: 32 }}></th>
                <th>Student Name</th>
                <th>Roll Number</th>
                <th>Class</th>
                <th>Division</th>
                <th>Receipt No.</th>
                <th>Date</th>
                <th>Type</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan="9" className="empty-state">
                    No bill history found. Bills appear here after payments are recorded or receipts are printed.
                  </td>
                </tr>
              )}
              {filtered.map((entry) => {
                const isOpen = expandedId === entry.id;
                const student = entry.student;
                return (
                  <React.Fragment key={entry.id}>
                    {/* Main row */}
                    <tr
                      className={`bills-row ${isOpen ? "bills-row-open" : ""}`}
                      onClick={() => toggleExpand(entry.id)}
                      style={{ cursor: "pointer" }}
                    >
                      <td>
                        <span className={`expand-arrow ${isOpen ? "expanded" : ""}`}>
                          <ChevronRight size={16} />
                        </span>
                      </td>
                      <td>
                        <User size={15} />
                        <span className="class-link">{entry.studentName}</span>
                      </td>
                      <td>{entry.roll_number}</td>
                      <td>{entry.class_name}</td>
                      <td>{entry.division || "—"}</td>
                      <td>
                        <span style={{ fontFamily: "monospace", color: "#5ec2ff", fontSize: 13 }}>{entry.receiptNo}</span>
                      </td>
                      <td>
                        <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13 }}>
                          <CalendarDays size={13} style={{ color: "#8b9ab0" }} />
                          {entry.printedAt}
                        </span>
                      </td>
                      <td>
                        <span className={`status-badge ${entry.type === "payment" ? "status-paid" : "status-partial"}`}>
                          {entry.type === "payment" ? "💳 Payment" : "🖨️ Print"}
                        </span>
                      </td>
                      <td onClick={(e) => e.stopPropagation()}>
                        <div className="student-actions">
                          <button
                            className="action-btn view-btn"
                            onClick={() => handlePrintReceipt(entry)}
                            disabled={!student}
                            title={student ? "Open receipt" : "Student data not found"}
                          >
                            <Printer size={13} /> Receipt
                          </button>
                        </div>
                      </td>
                    </tr>

                    {/* Expanded detail row */}
                    {isOpen && (
                      <tr className="bills-detail-row">
                        <td colSpan="9" style={{ padding: 0 }}>
                          <div className="bills-detail-box">
                            {/* Student info */}
                            <div className="bills-detail-header">
                              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                                <div className="bills-avatar">{entry.studentName?.charAt(0).toUpperCase()}</div>
                                <div>
                                  <div style={{ fontWeight: 800, fontSize: 16, color: "#fff" }}>{entry.studentName}</div>
                                  <div style={{ fontSize: 13, color: "#8b9ab0", marginTop: 2 }}>
                                    {entry.class_name} &bull; Division {entry.division || "—"} &bull; Roll No. {entry.roll_number}
                                  </div>
                                </div>
                              </div>
                              <span
                                className={`status-badge ${entry.type === "payment" ? "status-paid" : "status-partial"}`}
                                style={{ fontSize: 13 }}
                              >
                                {entry.type === "payment" ? "Payment Receipt" : "Bill Print"}
                              </span>
                            </div>

                            {/* Payment detail (if payment type) */}
                            {entry.type === "payment" && (
                              <div className="bills-detail-payment">
                                <div className="bills-detail-tile">
                                  <span>Fee Type</span>
                                  <strong>{entry.feeLabel}</strong>
                                </div>
                                <div className="bills-detail-tile">
                                  <span>Amount Paid</span>
                                  <strong style={{ color: "#2bd66f" }}>₹{Number(entry.amount || 0).toLocaleString("en-IN")}</strong>
                                </div>
                                <div className="bills-detail-tile">
                                  <span>Payment Method</span>
                                  <strong>{entry.method}</strong>
                                </div>
                                <div className="bills-detail-tile">
                                  <span>Date</span>
                                  <strong>{entry.printedAt}</strong>
                                </div>
                              </div>
                            )}

                            {/* Full fee breakdown if student found */}
                            {student && (
                              <div style={{ marginTop: 14 }}>
                                <div
                                  style={{
                                    fontSize: 12,
                                    color: "#8b9ab0",
                                    fontWeight: 700,
                                    textTransform: "uppercase",
                                    marginBottom: 8,
                                  }}
                                >
                                  Current Fee Status
                                </div>
                                <div className="bills-fee-breakdown">
                                  {["tuition", "books", "dress", "bus"].map((type) => {
                                    const f = student.fees?.[type] || { total: 0, paid: 0, balance: 0 };
                                    const pct = f.total > 0 ? Math.round((f.paid / f.total) * 100) : 0;
                                    const colors = { tuition: "#ffb31a", books: "#2bd66f", dress: "#a64dff", bus: "#5ec2ff" };
                                    return (
                                      <div key={type} className="bills-fee-item">
                                        <div className="bills-fee-name" style={{ color: colors[type] }}>
                                          {type.charAt(0).toUpperCase() + type.slice(1)}
                                        </div>
                                        <div className="bills-fee-bar-wrap">
                                          <div className="bills-fee-bar">
                                            <div className="bills-fee-fill" style={{ width: pct + "%", background: colors[type] }} />
                                          </div>
                                          <span style={{ fontSize: 11, color: "#8b9ab0" }}>{pct}%</span>
                                        </div>
                                        <div className="bills-fee-nums">
                                          <span>
                                            Total: <b>₹{f.total.toLocaleString("en-IN")}</b>
                                          </span>
                                          <span style={{ color: "#2bd66f" }}>
                                            Paid: <b>₹{f.paid.toLocaleString("en-IN")}</b>
                                          </span>
                                          <span style={{ color: "#ff4d6d" }}>
                                            Due: <b>₹{(f.balance ?? f.total - f.paid).toLocaleString("en-IN")}</b>
                                          </span>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            )}

                            {!student && (
                              <div style={{ color: "#8b9ab0", fontSize: 13, marginTop: 10 }}>
                                Student record not currently loaded. Switch to the Students tab to load data.
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>
    </section>
  );
}