import React from "react";
import { GraduationCap, BookOpen, Shirt, Bus, X } from "lucide-react";
import { currency } from "../../utils/helpers";

export default function ViewStudentModal({ student, onClose }) {
  const feeRows = [
    { key: "tuition", label: "Tuition Fee", icon: GraduationCap },
    { key: "books", label: "Books Fee", icon: BookOpen },
    { key: "dress", label: "Dress Fee", icon: Shirt },
    { key: "bus", label: "Bus Fee", icon: Bus },
  ];
  return (
    <div className="modal-overlay">
      <div className="modal-box">
        <div className="modal-header">
          <h3>Student Info — {student.name}</h3>
          <button className="close-button" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        <div className="view-info-grid">
          <div className="view-info-item">
            <span>Name</span>
            <b>{student.name}</b>
          </div>
          <div className="view-info-item">
            <span>Class</span>
            <b>{student.class_name}</b>
          </div>
          <div className="view-info-item">
            <span>Division</span>
            <b>{student.division || "—"}</b>
          </div>
          <div className="view-info-item">
            <span>Roll Number</span>
            <b>{student.roll_number}</b>
          </div>
          <div className="view-info-item">
            <span>Phone</span>
            <b>{student.phone}</b>
          </div>
        </div>
        <h3 className="fee-heading" style={{ marginTop: 18 }}>
          Fee Details
        </h3>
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
        <div className="form-actions" style={{ marginTop: 14 }}>
          <button className="modal-cancel-btn" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}