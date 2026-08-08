import React, { useEffect, useState } from "react";
import { Search, User, X, CreditCard, CheckCircle, Pencil, Printer, Trash2 } from "lucide-react";
import { api } from "../../api";
import { Panel, SectionTitle, Field } from "../shared";
import { currency, numberValue, studentTotals } from "../../utils/helpers";
import EditPaymentModal from "./EditPaymentModal";

export default function PaymentsPage({ students, payments, onPaymentsChange, onStudentsChange }) {
  const [paySearch, setPaySearch] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [amount, setAmount] = useState("");
  const [payDate, setPayDate] = useState(new Date().toISOString().split("T")[0]);
  const [payMethod, setPayMethod] = useState("Cash");
  const [payFeeType, setPayFeeType] = useState("tuition");
  const [editPayment, setEditPayment] = useState(null);
  const [histSearch, setHistSearch] = useState("");
  const [saving, setSaving] = useState(false);

  // Load all payments from MongoDB on mount
  useEffect(() => {
    api
      .getPayments()
      .then((data) => {
        if (data?.length) onPaymentsChange(data);
      })
      .catch(() => {});
  }, []);

  const searchResults =
    paySearch.length >= 1
      ? students.filter(
          (s) =>
            s.name.toLowerCase().includes(paySearch.toLowerCase()) ||
            s.roll_number.includes(paySearch) ||
            s.phone.includes(paySearch)
        )
      : [];

  const s = selectedStudent;
  const totals = s ? studentTotals(s) : null;

  function selectStudent(student) {
    setSelectedStudent(student);
    setPaySearch("");
  }

  async function recordPayment(isFull) {
    if (!s || saving) return;
    const fee = s.fees?.[payFeeType] || { total: 0, paid: 0, balance: 0 };
    const maxPay = fee.balance ?? Math.max(fee.total - fee.paid, 0);
    const actualAmt = isFull ? maxPay : Math.min(Number(amount), maxPay);
    if (actualAmt <= 0) {
      alert("No pending balance for this fee type.");
      return;
    }
    if (!isFull && (!amount || Number(amount) <= 0)) {
      alert("Enter a valid amount.");
      return;
    }

    setSaving(true);
    const feeLabel = { tuition: "Tuition Fee", books: "Books Fee", dress: "Dress Fee", bus: "Bus Fee" };
    const paymentPayload = {
      studentId: s.id,
      studentName: s.name,
      class_name: s.class_name,
      division: s.division || "",
      roll_number: s.roll_number,
      date: payDate,
      feeType: payFeeType,
      feeLabel: feeLabel[payFeeType],
      amount: actualAmt,
      method: payMethod,
    };

    try {
      // 1. Save payment to MongoDB
      const saved = await api.createPayment(paymentPayload);

      // 2. Update student fees in MongoDB
      const updatedFees = {
        ...s.fees,
        [payFeeType]: {
          ...s.fees[payFeeType],
          paid: numberValue(s.fees[payFeeType].paid) + actualAmt,
          balance: Math.max((s.fees[payFeeType].balance ?? 0) - actualAmt, 0),
        },
      };
      const updatedStudent = { ...s, fees: updatedFees };
      await api.updateStudent(s.id, { fees: updatedFees });

      // 3. Update UI
      onStudentsChange((cur) => cur.map((x) => (x.id === s.id ? updatedStudent : x)));
      setSelectedStudent(updatedStudent);
      onPaymentsChange((cur) => [{ ...saved, id: saved.id || saved._id }, ...cur]);
      setAmount("");
    } catch (err) {
      alert("Payment failed: " + err.message);
    } finally {
      setSaving(false);
    }
  }

  async function deletePayment(id) {
    if (!window.confirm("Delete this payment record?")) return;
    try {
      await api.deletePayment(id);
      onPaymentsChange((cur) => cur.filter((p) => p.id !== id));
    } catch (err) {
      alert("Failed to delete: " + err.message);
    }
  }

  const filteredHistory = payments.filter(
    (p) =>
      !histSearch ||
      p.studentName.toLowerCase().includes(histSearch.toLowerCase()) ||
      p.receiptNo?.includes(histSearch.toUpperCase())  );

  return (
    <section className="content-grid">
      <Panel>
        <SectionTitle number="" title="Payments" />

        {/* Student Search */}
        <div className="pay-search-box">
          <div style={{ fontWeight: 700, color: "#8b9ab0", fontSize: 13, marginBottom: 10, textTransform: "uppercase" }}>
            Find Student
          </div>
          <div className="search-box" style={{ maxWidth: 400, marginBottom: 10 }}>
            <input
              value={paySearch}
              onChange={(e) => setPaySearch(e.target.value)}
              placeholder="Search by name, roll number or phone..."
            />
            <Search size={17} />
          </div>
          {searchResults.length > 0 && (
            <table style={{ marginTop: 8 }}>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Class</th>
                  <th>Roll No.</th>
                  <th>Phone</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {searchResults.map((stu) => (
                  <tr key={stu.id}>
                    <td>
                      <User size={15} />
                      {stu.name}
                    </td>
                    <td>{stu.class_name}</td>
                    <td>{stu.roll_number}</td>
                    <td>{stu.phone}</td>
                    <td>
                      <button
                        className="primary-button"
                        style={{ minWidth: 0, padding: "0 14px", minHeight: 32, fontSize: 13 }}
                        onClick={() => selectStudent(stu)}
                      >
                        Select
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Selected Student Card */}
        {s && (
          <div className="pay-student-card">
            <div className="pay-student-header">
              <div>
                <span className="pay-student-name">{s.name}</span>
                <span className="pay-student-meta">
                  {s.class_name} &bull; Roll: {s.roll_number} &bull; {s.phone}
                </span>
              </div>
              <button className="close-button" onClick={() => setSelectedStudent(null)}>
                <X size={18} />
              </button>
            </div>

            {/* Fee summary tiles */}
            <div className="pay-fee-tiles">
              <div className="pay-tile" style={{ borderColor: "rgba(255,179,26,0.3)" }}>
                <span>Total Fee</span>
                <strong style={{ color: "#fff" }}>{currency(totals.total)}</strong>
              </div>
              <div className="pay-tile" style={{ borderColor: "rgba(43,214,111,0.3)" }}>
                <span>Paid</span>
                <strong style={{ color: "#2bd66f" }}>{currency(totals.paid)}</strong>
              </div>
              <div className="pay-tile" style={{ borderColor: "rgba(255,77,109,0.3)" }}>
                <span>Pending</span>
                <strong style={{ color: "#ff4d6d" }}>{currency(totals.balance)}</strong>
              </div>
              <div className="pay-tile" style={{ borderColor: "rgba(255,179,26,0.3)" }}>
                <span>Collection</span>
                <strong style={{ color: "#ffb31a" }}>
                  {totals.total > 0 ? ((totals.paid / totals.total) * 100).toFixed(1) : 0}%
                </strong>
              </div>
            </div>

            {/* Per-fee-type detail */}
            <div className="pay-fee-rows">
              {["tuition", "books", "dress", "bus"].map((type) => {
                const f = s.fees?.[type] || { total: 0, paid: 0, balance: 0 };
                const bal = f.balance ?? Math.max(f.total - f.paid, 0);
                return (
                  <div key={type} className="pay-fee-row-item">
                    <span className="pay-fee-type-label">{type.charAt(0).toUpperCase() + type.slice(1)}</span>
                    <span>
                      Total: <b>{currency(f.total)}</b>
                    </span>
                    <span>
                      Paid: <b style={{ color: "#2bd66f" }}>{currency(f.paid)}</b>
                    </span>
                    <span>
                      Balance: <b style={{ color: "#ff4d6d" }}>{currency(bal)}</b>
                    </span>
                    <div className="pay-mini-bar">
                      <div className="pay-mini-fill" style={{ width: f.total > 0 ? `${(f.paid / f.total) * 100}%` : "0%" }} />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Record Payment */}
            <div className="pay-record-section">
              <div style={{ fontWeight: 700, color: "#8b9ab0", fontSize: 13, marginBottom: 12, textTransform: "uppercase" }}>
                Record Payment
              </div>
              <div className="pay-record-grid">
                <Field label="Fee Type">
                  <select value={payFeeType} onChange={(e) => setPayFeeType(e.target.value)}>
                    <option value="tuition">Tuition Fee</option>
                    <option value="books">Books Fee</option>
                    <option value="dress">Dress Fee</option>
                    <option value="bus">Bus Fee</option>
                  </select>
                </Field>
                <Field label="Amount Paid (₹)">
                  <input type="number" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" />
                </Field>
                <Field label="Payment Date">
                  <input type="date" value={payDate} onChange={(e) => setPayDate(e.target.value)} />
                </Field>
                <Field label="Payment Method">
                  <select value={payMethod} onChange={(e) => setPayMethod(e.target.value)}>
                    <option>Cash</option>
                    <option>UPI</option>
                    <option>Cheque</option>
                    <option>Bank Transfer</option>
                  </select>
                </Field>
              </div>
              <div className="form-actions" style={{ marginTop: 14 }}>
                <button className="modal-cancel-btn" onClick={() => recordPayment(false)} disabled={saving}>
                  <CreditCard size={15} /> {saving ? "Saving..." : "Partial Payment"}
                </button>
                <button className="primary-button" onClick={() => recordPayment(true)} disabled={saving}>
                  <CheckCircle size={15} /> {saving ? "Saving..." : "Full Payment"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Payment History */}
        <div style={{ marginTop: 24 }}>
          <div className="students-header" style={{ marginBottom: 14 }}>
            <h3 style={{ margin: 0, fontSize: 16, textTransform: "uppercase", color: "#fff" }}>Payment History</h3>
            <div className="search-box" style={{ width: 240 }}>
              <input value={histSearch} onChange={(e) => setHistSearch(e.target.value)} placeholder="Search receipt/student..." />
              <Search size={17} />
            </div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Receipt No.</th>
                <th>Student</th>
                <th>Class</th>
                <th>Date</th>
                <th>Fee Type</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredHistory.map((p) => (
                <tr key={p.id}>
                  <td>
                    <span style={{ fontFamily: "monospace", color: "#5ec2ff", fontSize: 13 }}>{p.receiptNo}</span>
                  </td>
                  <td>{p.studentName}</td>
                  <td>{p.class_name}</td>
                  <td>{p.date}</td>
                  <td>{p.feeLabel}</td>
                  <td style={{ color: "#2bd66f", fontWeight: 700 }}>{currency(p.amount)}</td>
                  <td>
                    <span className={`status-badge ${p.method === "Cash" ? "status-paid" : "status-partial"}`}>{p.method}</span>
                  </td>
                  <td>
                    <div className="student-actions">
                      <button className="action-btn edit-btn" onClick={() => setEditPayment(p)}>
                        <Pencil size={13} />
                        Edit
                      </button>
                      <button
                        className="action-btn view-btn"
                        onClick={() =>
                          alert(`Receipt ${p.id}\n${p.studentName} | ${p.feeLabel}\n₹${p.amount} via ${p.method} on ${p.date}`)
                        }
                      >
                        <Printer size={13} />
                        Print
                      </button>
                      <button className="action-btn delete-btn" onClick={() => deletePayment(p.id)}>
                        <Trash2 size={13} />
                        Del
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!filteredHistory.length && (
                <tr>
                  <td colSpan="8" className="empty-state">
                    No payments recorded yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Panel>

      {editPayment && (
        <EditPaymentModal
          payment={editPayment}
          onClose={() => setEditPayment(null)}
          onSave={async (updated) => {
            try {
              await api.updatePayment(updated.id, {
                amount: updated.amount,
                date: updated.date,
                method: updated.method,
              });
              onPaymentsChange((cur) => cur.map((p) => (p.id === updated.id ? updated : p)));
            } catch (err) {
              alert("Failed to update payment: " + err.message);
            }
            setEditPayment(null);
          }}
        />
      )}
    </section>
  );
}