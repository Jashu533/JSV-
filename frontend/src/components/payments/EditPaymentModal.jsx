import React, { useState } from "react";
import { X, ChevronRight, Save } from "lucide-react";
import { Field } from "../shared";
import { DIVISION_OPTIONS } from "../../constants/data";

// Only used in "add" mode, where there's no existing class list to switch
// between — keep in sync with backend/app/main.py CLASS_ORDER.
const CLASS_NAME_OPTIONS = [
  "1st Class",
  "2nd Class",
  "3rd Class",
  "4th Class",
  "5th Class",
  "6th Class",
  "7th Class",
];

export default function EditClassModal({ mode = "edit", classItem, classes = [], onClose, onSave }) {
  const isAdd = mode === "add";

  const normalise = (val) => (DIVISION_OPTIONS.includes(val) ? val : val ? val : "A");

  // ── Edit mode: track which class is being edited (switchable via dropdown) ──
  const [currentClassId, setCurrentClassId] = useState(classItem?.id);
  const currentClass = !isAdd ? classes.find((c) => c.id === currentClassId) || classItem : null;

  const [teacher, setTeacher] = useState(currentClass?.teacher || "");
  const [division, setDivision] = useState(normalise(currentClass?.division));

  // ── Add mode: pick class name from the fixed grade list ─────────────────────
  const [newClassName, setNewClassName] = useState(CLASS_NAME_OPTIONS[0]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function handleClassChange(id) {
    setCurrentClassId(id);
    const target = classes.find((c) => c.id === id);
    if (target) {
      setTeacher(target.teacher || "");
      setDivision(normalise(target.division));
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!teacher.trim()) return;
    setError("");

    if (isAdd) {
      setSaving(true);
      try {
        await onSave({
          class_name: newClassName,
          teacher: teacher.trim(),
          division,
        });
      } catch (err) {
        setError(err.message || "Something went wrong. Try again.");
      } finally {
        setSaving(false);
      }
      return;
    }

    onSave({ ...currentClass, teacher: teacher.trim(), division });
  }

  const originalTeacher = currentClass?.teacher || "";
  const originalDivision = normalise(currentClass?.division);
  const teacherChanged = teacher.trim() !== originalTeacher;
  const divisionChanged = division !== originalDivision;
  const hasChanges = teacherChanged || divisionChanged;

  return (
    <div className="modal-overlay">
      <div className="modal-box" style={{ maxWidth: 480 }}>
        <div className="modal-header">
          <h3>{isAdd ? "Add Class" : `Edit Class — ${currentClass.class_name}`}</h3>
          <button className="close-button" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        <form onSubmit={handleSave}>
          <div className="form-grid" style={{ gridTemplateColumns: "1fr", gap: 16, marginBottom: 18 }}>
            <Field label="Class Name">
              {isAdd ? (
                <select value={newClassName} onChange={(e) => setNewClassName(e.target.value)}>
                  {CLASS_NAME_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              ) : (
                <select value={currentClassId} onChange={(e) => handleClassChange(e.target.value)}>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.class_name}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            <Field label="Class Teacher">
              <input
                value={teacher}
                onChange={(e) => setTeacher(e.target.value)}
                placeholder="e.g. Mrs. Sarah Johnson"
                required
              />
            </Field>
            <Field label="Division(s)">
              <select value={division} onChange={(e) => setDivision(e.target.value)}>
                {DIVISION_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          {/* Change summary: edit mode only */}
          {!isAdd && hasChanges && (
            <div
              style={{
                marginBottom: 18,
                padding: "14px 16px",
                borderRadius: 8,
                background: "rgba(255,179,26,0.06)",
                border: "1px solid rgba(255,179,26,0.25)",
              }}
            >
              <div style={{ fontSize: 12, color: "#ffb31a", marginBottom: 10, fontWeight: 800, textTransform: "uppercase" }}>
                Pending Changes — {currentClass.class_name}
              </div>
              {teacherChanged && (
                <div className="class-change-row">
                  <span className="class-change-label">Teacher</span>
                  <span className="class-change-old">{originalTeacher || "—"}</span>
                  <ChevronRight size={14} style={{ color: "#8b9ab0", flexShrink: 0 }} />
                  <span className="class-change-new">{teacher.trim() || "—"}</span>
                </div>
              )}
              {divisionChanged && (
                <div className="class-change-row">
                  <span className="class-change-label">Division</span>
                  <span className="class-change-old">{originalDivision}</span>
                  <ChevronRight size={14} style={{ color: "#8b9ab0", flexShrink: 0 }} />
                  <span className="class-change-new">{division}</span>
                </div>
              )}
            </div>
          )}

          {/* Division Preview badges */}
          <div style={{ marginBottom: 18 }}>
            <div style={{ fontSize: 12, color: "#8b9ab0", marginBottom: 8, fontWeight: 700, textTransform: "uppercase" }}>
              Division Preview
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {division
                .split(",")
                .map((d) => d.trim())
                .filter(Boolean)
                .map((d) => (
                  <span
                    key={d}
                    style={{
                      padding: "4px 14px",
                      borderRadius: 20,
                      fontSize: 13,
                      fontWeight: 800,
                      background: "rgba(255,179,26,0.15)",
                      color: "#ffb31a",
                      border: "1px solid rgba(255,179,26,0.4)",
                    }}
                  >
                    Division {d}
                  </span>
                ))}
            </div>
          </div>

          {error && (
            <p style={{ color: "#ff6b6b", fontSize: 13, marginBottom: 14 }}>{error}</p>
          )}

          <div className="form-actions" style={{ marginTop: 0 }}>
            <button type="button" className="modal-cancel-btn" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className="primary-button"
              disabled={isAdd ? saving || !teacher.trim() : !hasChanges}
            >
              <Save size={16} />
              {isAdd ? (saving ? "Saving..." : "Save Class") : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}