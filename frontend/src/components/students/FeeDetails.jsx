import React from "react";
import { GraduationCap, BookOpen, Shirt, Bus, X, Printer } from "lucide-react";
import { currency, studentTotals } from "../../utils/helpers";

export default function FeeDetails({ student, onClose, onReceipt }) {
  const feeRows = [
    { key: "tuition", label: "Tuition Fee", icon: GraduationCap },
    { key: "books", label: "Books Fee", icon: BookOpen },
    { key: "dress", label: "Dress Fee", icon: Shirt },
    { key: "bus", label: "Bus Fee", icon: Bus },
  ];
  const totals = studentTotals(student);
  return (
    <aside className="fee-details">
      <div className="modal-header">
        <h3>Fee Details - {student.name}</h3>
        <button className="close-button" onClick={onClose}>
          <X size={20} />
        </button>
      </div>
      {feeRows.map((row) => {
        const Icon = row.icon;
        const fee = student.fees?.[row.key] || { total: 0, paid: 0, balance: 0 };
        return (
          <div className="fee-row" key={row.key}>
            <div className={`fee-icon ${row.key}`}>
              <Icon size={24} />
            </div>
            <div>
              <strong>{row.label}</strong>
              <span>Total Fee</span>
              <b>{currency(fee.total)}</b>
            </div>
            <div>
              <span>Paid Fee</span>
              <b>{currency(fee.paid)}</b>
            </div>
            <div>
              <span>Balance</span>
              <b className="gold">{currency(fee.balance)}</b>
            </div>
          </div>
        );
      })}
      <div className="totals-row">
        <div>
          <span>Total Fee</span>
          <strong>{currency(totals.total)}</strong>
        </div>
        <div>
          <span>Total Paid</span>
          <strong>{currency(totals.paid)}</strong>
        </div>
        <div>
          <span>Total Balance</span>
          <strong>{currency(totals.balance)}</strong>
        </div>
      </div>
      <div className="modal-actions">
        <button className="primary-button" style={{ width: "100%" }} onClick={() => onReceipt(student, true)}>
          <Printer size={15} /> Print
        </button>
      </div>
    </aside>
  );
}