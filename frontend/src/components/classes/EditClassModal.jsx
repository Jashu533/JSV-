import React, { useState } from "react";
import { X, Save } from "lucide-react";

// Keep in sync with CLASS_ORDER in backend/app/main.py
const CLASS_NAME_OPTIONS = [
  "1st Class",
  "2nd Class",
  "3rd Class",
  "4th Class",
  "5th Class",
  "6th Class",
  "7th Class",
];

const DIVISION_OPTIONS = ["A", "B", "C", "D"];

export default function EditClassModal({ mode = "add", initialData, onClose, onSave }) {
  const isEdit = mode === "edit";

  const [className, setClassName] = useState(initialData?.class_name || CLASS_NAME_OPTIONS[0]);
  const [teacher, setTeacher] = useState(initialData?.teacher || "");
  const [division, setDivision] = useState(initialData?.division || DIVISION_OPTIONS[0]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async () => {
    if (!teacher.trim()) {
      setError("Class teacher is required.");
      return;
    }
    setError("");
    setSaving(true);
    try {
      await onSave({
        id: initialData?.id,
        class_name: className,
        teacher: teacher.trim(),
        division,
      });
    } catch (err) {
      // FastAPI returns { detail: "..." } on 409/400/404
      const detail = err?.response?.data?.detail;
      setError(detail || err?.message || "Something went wrong. Try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-card">
        <div className="modal-header">
          <h2>{isEdit ? `EDIT CLASS — ${initialData.class_name.toUpperCase()}` : "ADD CLASS"}</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <label className="modal-label">Class Name</label>
        <select
          value={className}
          disabled={isEdit}
          onChange={(e) => setClassName(e.target.value)}
          className="modal-select"
        >
          {CLASS_NAME_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>

        <label className="modal-label">Class Teacher</label>
        <input
          type="text"
          value={teacher}
          onChange={(e) => setTeacher(e.target.value)}
          placeholder="Enter teacher name"
          className="modal-input"
        />

        <label className="modal-label">Division(s)</label>
        <select
          value={division}
          onChange={(e) => setDivision(e.target.value)}
          className="modal-select"
        >
          {DIVISION_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>

        <div className="modal-preview">
          <div className="modal-preview-label">DIVISION PREVIEW</div>
          <span className="division-pill">Division {division}</span>
        </div>

        {error && <p className="modal-error">{error}</p>}

        <div className="modal-actions">
          <button className="btn-cancel" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button className="btn-save" onClick={handleSave} disabled={saving}>
            <Save size={15} />
            {saving ? "Saving..." : isEdit ? "Save Changes" : "Save Class"}
          </button>
        </div>
      </div>
    </div>
  );
}