import React, { useMemo, useState } from "react";
import { X } from "lucide-react";
import { Field, FeeEditor } from "../shared";
import { withBalances } from "../../utils/helpers";

export default function EditStudentModal({ student, classes, onClose, onSave }) {
  const [form, setForm] = useState({
    ...student,
    fees: {
      tuition: { total: student.fees.tuition?.total ?? "", paid: student.fees.tuition?.paid ?? "" },
      books: { total: student.fees.books?.total ?? "", paid: student.fees.books?.paid ?? "" },
      dress: { total: student.fees.dress?.total ?? "", paid: student.fees.dress?.paid ?? "" },
      bus: { total: student.fees.bus?.total ?? "", paid: student.fees.bus?.paid ?? "" },
    },
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const formFees = useMemo(() => withBalances(form.fees), [form.fees]);

  function updateFee(type, field, value) {
    setForm((cur) => ({ ...cur, fees: { ...cur.fees, [type]: { ...cur.fees[type], [field]: value } } }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      await onSave({ ...form, fees: formFees, fees_revision: student.fees_revision ?? 0 });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal-box">
        <div className="modal-header">
          <h3>Edit Student — {student.name}</h3>
          <button className="close-button" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-grid modal-form-grid">
            <Field label="Student Name">
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </Field>
            <Field label="Class">
              <select value={form.class_name} onChange={(e) => setForm({ ...form, class_name: e.target.value })}>
                {classes.map((item) => (
                  <option key={item.id || item.class_name} value={item.class_name}>
                    {item.class_name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Division">
              <input value={form.division || ""} onChange={(e) => setForm({ ...form, division: e.target.value })} />
            </Field>
            <Field label="Phone">
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
            </Field>
            <Field label="Roll Number">
              <input value={form.roll_number} onChange={(e) => setForm({ ...form, roll_number: e.target.value })} required />
            </Field>
          </div>
          <h3 className="fee-heading">Fee Details</h3>
          <div className="fee-grid">
            {["tuition", "books", "dress", "bus"].map((type) => (
              <FeeEditor
                key={type}
                title={`${type.charAt(0).toUpperCase() + type.slice(1)} Fee`}
                fee={form.fees[type]}
                balance={formFees[type].balance}
                onChange={(f, v) => updateFee(type, f, v)}
              />
            ))}
          </div>
          {error && <p className="modal-error" role="alert">{error}</p>}
          <div className="form-actions" style={{ marginTop: 18 }}>
            <button type="button" className="modal-cancel-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="primary-button" disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}