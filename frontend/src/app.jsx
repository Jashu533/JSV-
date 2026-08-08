import React, { useEffect, useMemo, useRef, useState } from "react";
import { Pencil, ChevronRight, User, UserPlus, Search, Trash2, Plus } from "lucide-react";
import { api } from "./api";

import { fallbackClasses, fallbackStudents, emptyForm } from "./constants/data";
import { withBalances } from "./utils/helpers";

import Sidebar from "./components/layout/Sidebar";
import Topbar from "./components/layout/Topbar";
import { Panel, SectionTitle, Field, FeeEditor } from "./components/shared";
import { FeeDetails, EditStudentModal, ViewStudentModal } from "./components/students";
import { EditClassModal } from "./components/classes";
import { PaymentsPage } from "./components/payments";
import { FeeReportsPage } from "./components/reports";
import { BillsHistoryPage } from "./components/bills";
import { ReceiptPreview } from "./components/receipt";

export default function App() {
  const addStudentRef = useRef(null);
  const classesRef = useRef(null);
  const studentsRef = useRef(null);

  const [classes, setClasses] = useState(fallbackClasses);
  const [students, setStudents] = useState(fallbackStudents);
  const [allStudents, setAllStudents] = useState(fallbackStudents); // unfiltered, for reports/payments
  const [selectedClass, setSelectedClass] = useState("2nd Class");
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [receiptStudent, setReceiptStudent] = useState(null);
  const [receiptNumber, setReceiptNumber] = useState(null);
  const [editStudent, setEditStudent] = useState(null);
  const [viewStudent, setViewStudent] = useState(null);
  const [editClass, setEditClass] = useState(null); // { id, class_name, teacher, division }
  const [addingClass, setAddingClass] = useState(false);
  const [deletingClass, setDeletingClass] = useState(null); // classItem pending delete confirm
  const [activeNav, setActiveNav] = useState("Dashboard");
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [payments, setPayments] = useState([]);

  // load classes
  useEffect(() => {
    api
      .getClasses()
      .then((data) => data.length && setClasses(data))
      .catch(() => setClasses(fallbackClasses));
  }, []);

  // load students for selected class
  useEffect(() => {
    api
      .getStudents(selectedClass, search)
      .then((data) => {
        const next = data.length ? data : fallbackStudents.filter((s) => s.class_name === selectedClass);
        setStudents(next);
        setSelectedStudent(null);
      })
      .catch(() => {
        setStudents(
          fallbackStudents.filter(
            (s) => s.class_name === selectedClass && s.name.toLowerCase().includes(search.toLowerCase())
          )
        );
        setSelectedStudent(null);
      });
  }, [selectedClass, search]);

  // load ALL students (for reports & payments)
  useEffect(() => {
    api
      .getStudents()
      .then((data) => {
        if (data.length) setAllStudents(data);
      })
      .catch(() => setAllStudents(fallbackStudents));
  }, []);

  // load all payments for Bills History
  useEffect(() => {
    api
      .getPayments()
      .then((data) => {
        if (data?.length) setPayments(data);
      })
      .catch(() => {});
  }, []);

  const formFees = useMemo(() => withBalances(form.fees), [form.fees]);
  const visibleStudents = students.filter((s) => s.name.toLowerCase().includes(search.toLowerCase()));

  function updateFee(type, field, value) {
    setForm((cur) => ({
      ...cur,
      fees: { ...cur.fees, [type]: { ...cur.fees[type], [field]: value } },
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    const payload = { ...form, fees: formFees };
    try {
      const created = await api.createStudent(payload);
      if (created.class_name === selectedClass) {
        setStudents((cur) => [created, ...cur.filter((s) => !s.id?.startsWith("demo-"))]);
      }
      setAllStudents((cur) => [created, ...cur.filter((s) => !s.id?.startsWith("demo-"))]);
      setForm({ ...emptyForm, class_name: form.class_name });
      setMessage("Student added successfully.");
    } catch (err) {
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleEditSave(updated) {
    try {
      const saved = await api.updateStudent(updated.id, updated);
      setStudents((cur) => cur.map((s) => (s.id === saved.id ? saved : s)));
      setAllStudents((cur) => cur.map((s) => (s.id === saved.id ? saved : s)));
      if (selectedStudent?.id === saved.id) setSelectedStudent(saved);
      setEditStudent(null);
    } catch {
      setStudents((cur) => cur.map((s) => (s.id === updated.id ? updated : s)));
      setAllStudents((cur) => cur.map((s) => (s.id === updated.id ? updated : s)));
      if (selectedStudent?.id === updated.id) setSelectedStudent(updated);
      setEditStudent(null);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete this student?")) return;
    try {
      await api.deleteStudent(id);
      setStudents((cur) => cur.filter((s) => s.id !== id));
      setAllStudents((cur) => cur.filter((s) => s.id !== id));
      if (selectedStudent?.id === id) setSelectedStudent(null);
    } catch {
      alert("Failed to delete student. Please try again.");
    }
  }

  // Save edited class (teacher + division) — persists to backend
  async function handleClassSave(updated) {
    // Optimistically update UI immediately
    setClasses((cur) => cur.map((c) => (c.id === updated.id ? { ...c, ...updated } : c)));
    setEditClass(null);
    try {
      await api.updateClass(updated.id, {
        teacher: updated.teacher,
        division: updated.division,
      });
    } catch (err) {
      // If API fails, revert to old data and re-fetch
      console.error("Failed to save class:", err);
      api
        .getClasses()
        .then((data) => data.length && setClasses(data))
        .catch(() => {});
      alert("Failed to save class changes. Please try again.");
    }
  }

  // Create a new class — persists to backend, then re-fetches so the table
  // reflects the server's sort order (see class_sort_key in main.py).
  async function handleClassAdd(newClass) {
    try {
      const created = await api.createClass(newClass);
      setClasses((cur) => [...cur, created]);
      setAddingClass(false);
      api
        .getClasses()
        .then((data) => data.length && setClasses(data))
        .catch(() => {});
    } catch (err) {
      // Let the modal show the error (e.g. duplicate class + division) and
      // stay open so the user can adjust and retry.
      throw err;
    }
  }

  // Delete a class — optimistic remove, revert + refetch on failure.
  async function handleClassDelete(classItem) {
    const previous = classes;
    setClasses((cur) => cur.filter((c) => c.id !== classItem.id));
    setDeletingClass(null);
    try {
      await api.deleteClass(classItem.id);
    } catch (err) {
      console.error("Failed to delete class:", err);
      setClasses(previous);
      alert("Failed to delete class. Please try again.");
    }
  }

  function handleNav(label) {
    setActiveNav(label);
    const targets = {
      Dashboard: addStudentRef,
      "Add Student": addStudentRef,
      Classes: classesRef,
      Students: studentsRef,
    };
    if (targets[label]?.current) {
      targets[label].current.scrollIntoView({ behavior: "smooth", block: "start" });
      setNotice("");
      return;
    }
    // Bills History is a full page now — no overlay needed
    const copy = {
      Settings: "Settings screen is ready for future configuration.",
      Users: "Users screen is ready for admin account management.",
    };
    setNotice(copy[label] || "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Persistent, always-incrementing receipt number — starts at 1 and never
  // resets, so receipts read 1, 2, 3... instead of a random id fragment.
  function getNextReceiptNo() {
    try {
      const current = parseInt(localStorage.getItem("jsv_receipt_counter") || "0", 10);
      const next = current + 1;
      localStorage.setItem("jsv_receipt_counter", String(next));
      return next;
    } catch (err) {
      console.error("Failed to read/update receipt counter:", err);
      return null;
    }
  }

  function openReceipt(student, printNow = false) {
    const receiptNo = getNextReceiptNo();
    setReceiptStudent(student);
    setReceiptNumber(receiptNo);
    if (printNow) {
      window.setTimeout(() => {
        window.print();
        logBillPrint(student, receiptNo);
        setReceiptStudent(null);
      }, 1000);
    }
  }

  // Logs a receipt print/download to the same localStorage key BillsHistoryPage
  // reads from, so any print — whether triggered from Students, Payments, or
  // elsewhere — shows up in Bills History.
  function logBillPrint(student, receiptNo) {
    if (!student) return;
    try {
      const stored = JSON.parse(localStorage.getItem("jsv_bill_log") || "[]");
      const entry = {
        id: "LOG-" + Date.now(),
        studentId: student.id,
        studentName: student.name,
        class_name: student.class_name,
        division: student.division || "—",
        roll_number: student.roll_number,
        printedAt: new Date().toISOString().split("T")[0],
        receiptNo: receiptNo != null ? String(receiptNo) : "BILL-" + (student.id ? student.id.slice(-5).toUpperCase() : "00000"),
        type: "print",
      };
      localStorage.setItem("jsv_bill_log", JSON.stringify([entry, ...stored]));
    } catch (err) {
      console.error("Failed to log bill print:", err);
    }
  }

  // ── render ──────────────────────────────────────────────────────────────────
  const showDashboard = ["Dashboard", "Add Student", "Classes", "Students"].includes(activeNav);
  const showFeeReports = activeNav === "Fee Reports";
  const showPayments = activeNav === "Payments";
  const showBillsHistory = activeNav === "Bills History";

  return (
    <div className="app-shell">
      <Sidebar activeNav={activeNav} onNavigate={handleNav} />
      <main className="main-area">
        <Topbar />
        {notice && (
          <div className="notice-bar">
            <span>{notice}</span>
            <button onClick={() => setNotice("")}>Dismiss</button>
          </div>
        )}

        {/* ── DASHBOARD ─────────────────────────────────────────────── */}
        {showDashboard && (
          <section className="content-grid">
            {/* 1. Add Student */}
            <Panel className="student-panel" ref={addStudentRef}>
              <SectionTitle number="1" title="Add New Student" />
              <form onSubmit={handleSubmit} className="student-form">
                <div className="form-grid">
                  <Field label="Student Name">
                    <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Enter full name" required />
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
                    <input value={form.division} onChange={(e) => setForm({ ...form, division: e.target.value })} placeholder="e.g. A, B, C" required />
                  </Field>
                  <Field label="Phone Number">
                    <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Enter phone number" required />
                  </Field>
                  <Field label="Roll Number">
                    <input value={form.roll_number} onChange={(e) => setForm({ ...form, roll_number: e.target.value })} placeholder="Enter roll number" required />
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
                      onChange={(field, val) => updateFee(type, field, val)}
                    />
                  ))}
                </div>
                <div className="form-actions">
                  <span className="message">{message}</span>
                  <button className="primary-button" type="submit" disabled={loading}>
                    <UserPlus size={18} />
                    {loading ? "Saving..." : "Add Student"}
                  </button>
                </div>
              </form>
            </Panel>

            {/* 2. Classes */}
            <Panel ref={classesRef}>
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 18 }}>
                <SectionTitle number="2" title="Classes" />
                <button
                  className="modal-cancel-btn"
                  style={{ fontSize: 12, minHeight: 34, padding: "0 14px", marginTop: 2 }}
                  onClick={() => setAddingClass(true)}
                  title="Add a new class"
                >
                  <Plus size={14} style={{ marginRight: 4 }} />
                  Add Class
                </button>
              </div>
              <div className="classes-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Class</th>
                      <th>Class Teacher</th>
                      <th>Division</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {classes.map((item) => (
                      <tr
                        key={item.id || item.class_name}
                        className={selectedClass === item.class_name ? "selected-row" : ""}
                        onClick={() => setSelectedClass(item.class_name)}
                      >
                        <td>
                          <span className="class-link">{item.class_name}</span>
                          <ChevronRight size={18} />
                        </td>
                        <td>{item.teacher}</td>
                        <td>{item.division || "—"}</td>
                        <td>
                          <div className="student-actions">
                            <button
                              className="action-btn edit-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditClass(item);
                              }}
                              aria-label="Edit class"
                            >
                              <Pencil size={14} /> Edit
                            </button>
                            <button
                              className="action-btn delete-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                setDeletingClass(item);
                              }}
                              aria-label="Delete class"
                            >
                              <Trash2 size={14} /> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>

            {/* 3. Students */}
            <Panel ref={studentsRef}>
              <div className="students-header">
                <SectionTitle number="3" title={`Students In ${selectedClass}`} />
                <label className="search-box">
                  <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search student..." />
                  <Search size={18} />
                </label>
              </div>
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Class</th>
                    <th>Roll Number</th>
                    <th>Division</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleStudents.map((student) => (
                    <tr key={student.id}>
                      <td onClick={() => setSelectedStudent(student)}>
                        <User size={18} />
                        <span className="class-link">{student.name}</span>
                      </td>
                      <td onClick={() => setSelectedStudent(student)}>{student.class_name}</td>
                      <td onClick={() => setSelectedStudent(student)}>{student.roll_number}</td>
                      <td onClick={() => setSelectedStudent(student)}>{student.division || "—"}</td>
                      <td>
                        <div className="student-actions">
                          <button className="action-btn edit-btn" onClick={() => setEditStudent(student)}>
                            <Pencil size={14} />
                            Edit
                          </button>
                          <button className="action-btn view-btn" onClick={() => setViewStudent(student)}>
                            <User size={14} />
                            View
                          </button>
                          <button className="action-btn delete-btn" onClick={() => handleDelete(student.id)}>
                            <Trash2 size={14} />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {!visibleStudents.length && (
                    <tr>
                      <td colSpan="5" className="empty-state">
                        No students found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </Panel>
          </section>
        )}

        {/* ── FEE REPORTS ───────────────────────────────────────────── */}
        {showFeeReports && <FeeReportsPage students={allStudents} classes={classes} />}

        {/* ── PAYMENTS ──────────────────────────────────────────────── */}
        {showPayments && (
          <PaymentsPage students={allStudents} payments={payments} onPaymentsChange={setPayments} onStudentsChange={setAllStudents} />
        )}

        {/* ── BILLS HISTORY ─────────────────────────────────────── */}
        {showBillsHistory && (
          <BillsHistoryPage students={allStudents} payments={payments} onPaymentsChange={setPayments} onReceiptOpen={openReceipt} />
        )}

        {/* Overlays */}
        {selectedStudent && <FeeDetails student={selectedStudent} onClose={() => setSelectedStudent(null)} onReceipt={openReceipt} />}
        {receiptStudent && (
          <ReceiptPreview
            student={receiptStudent}
            receiptNo={receiptNumber}
            onClose={() => setReceiptStudent(null)}
            onPrint={() => {
              window.print();
              logBillPrint(receiptStudent, receiptNumber);
            }}
          />
        )}
        {editStudent && (
          <EditStudentModal student={editStudent} classes={classes} onClose={() => setEditStudent(null)} onSave={handleEditSave} />
        )}
        {viewStudent && <ViewStudentModal student={viewStudent} onClose={() => setViewStudent(null)} />}
        {editClass && (
          <EditClassModal classItem={editClass} classes={classes} onClose={() => setEditClass(null)} onSave={handleClassSave} />
        )}
        {addingClass && (
          <EditClassModal mode="add" onClose={() => setAddingClass(false)} onSave={handleClassAdd} />
        )}
        {deletingClass && (
          <div className="modal-overlay">
            <div className="modal-box" style={{ maxWidth: 380 }}>
              <div className="modal-header">
                <h3>Delete {deletingClass.class_name}?</h3>
                <button className="close-button" onClick={() => setDeletingClass(null)}>
                  <X size={20} />
                </button>
              </div>
              <p style={{ color: "#8b9ab0", fontSize: 14, lineHeight: 1.5, marginBottom: 20 }}>
                This will permanently remove {deletingClass.class_name} ({deletingClass.teacher}) from your class
                list. This action cannot be undone.
              </p>
              <div className="form-actions" style={{ marginTop: 0 }}>
                <button className="modal-cancel-btn" onClick={() => setDeletingClass(null)}>
                  Cancel
                </button>
                <button
                  className="primary-button"
                  style={{ background: "#c0392b", borderColor: "#c0392b" }}
                  onClick={() => handleClassDelete(deletingClass)}
                >
                  <Trash2 size={16} />
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}







// import React, { useEffect, useMemo, useRef, useState } from "react";
// import { Pencil, ChevronRight, User, UserPlus, Search, Trash2, Plus, X } from "lucide-react";
// import { api } from "./api";

// import { fallbackClasses, fallbackStudents, emptyForm } from "./constants/data";
// import { withBalances } from "./utils/helpers";

// import Sidebar from "./components/layout/Sidebar";
// import Topbar from "./components/layout/Topbar";
// import { Panel, SectionTitle, Field, FeeEditor } from "./components/shared";
// import { FeeDetails, EditStudentModal, ViewStudentModal } from "./components/students";
// import { EditClassModal } from "./components/classes";
// import { PaymentsPage } from "./components/payments";
// import { FeeReportsPage } from "./components/reports";
// import { BillsHistoryPage } from "./components/bills";
// import { ReceiptPreview } from "./components/receipt";

// export default function App() {
//   const addStudentRef = useRef(null);
//   const classesRef = useRef(null);
//   const studentsRef = useRef(null);

//   const [classes, setClasses] = useState(fallbackClasses);
//   const [students, setStudents] = useState(fallbackStudents);
//   const [allStudents, setAllStudents] = useState(fallbackStudents); // unfiltered, for reports/payments
//   const [selectedClass, setSelectedClass] = useState("2nd Class");
//   const [selectedStudent, setSelectedStudent] = useState(null);
//   const [receiptStudent, setReceiptStudent] = useState(null);
//   const [receiptNumber, setReceiptNumber] = useState(null);
//   const [editStudent, setEditStudent] = useState(null);
//   const [viewStudent, setViewStudent] = useState(null);
//   const [editClass, setEditClass] = useState(null); // { id, class_name, teacher, division }
//   const [addingClass, setAddingClass] = useState(false);
//   const [deletingClass, setDeletingClass] = useState(null); // classItem pending delete confirm
//   const [activeNav, setActiveNav] = useState("Dashboard");
//   const [search, setSearch] = useState("");
//   const [form, setForm] = useState(emptyForm);
//   const [message, setMessage] = useState("");
//   const [notice, setNotice] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [payments, setPayments] = useState([]);

//   // load classes
//   useEffect(() => {
//     api
//       .getClasses()
//       .then((data) => data.length && setClasses(data))
//       .catch(() => setClasses(fallbackClasses));
//   }, []);

//   // load students for selected class
//   useEffect(() => {
//     api
//       .getStudents(selectedClass, search)
//       .then((data) => {
//         const next = data.length ? data : fallbackStudents.filter((s) => s.class_name === selectedClass);
//         setStudents(next);
//         setSelectedStudent(null);
//       })
//       .catch(() => {
//         setStudents(
//           fallbackStudents.filter(
//             (s) => s.class_name === selectedClass && s.name.toLowerCase().includes(search.toLowerCase())
//           )
//         );
//         setSelectedStudent(null);
//       });
//   }, [selectedClass, search]);

//   // load ALL students (for reports & payments)
//   useEffect(() => {
//     api
//       .getStudents()
//       .then((data) => {
//         if (data.length) setAllStudents(data);
//       })
//       .catch(() => setAllStudents(fallbackStudents));
//   }, []);

//   // load all payments for Bills History
//   useEffect(() => {
//     api
//       .getPayments()
//       .then((data) => {
//         if (data?.length) setPayments(data);
//       })
//       .catch(() => {});
//   }, []);

//   const formFees = useMemo(() => withBalances(form.fees), [form.fees]);
//   const visibleStudents = students.filter((s) => s.name.toLowerCase().includes(search.toLowerCase()));

//   function updateFee(type, field, value) {
//     setForm((cur) => ({
//       ...cur,
//       fees: { ...cur.fees, [type]: { ...cur.fees[type], [field]: value } },
//     }));
//   }

//   async function handleSubmit(e) {
//     e.preventDefault();
//     setLoading(true);
//     setMessage("");
//     const payload = { ...form, fees: formFees };
//     try {
//       const created = await api.createStudent(payload);
//       if (created.class_name === selectedClass) {
//         setStudents((cur) => [created, ...cur.filter((s) => !s.id?.startsWith("demo-"))]);
//       }
//       setAllStudents((cur) => [created, ...cur.filter((s) => !s.id?.startsWith("demo-"))]);
//       setForm({ ...emptyForm, class_name: form.class_name });
//       setMessage("Student added successfully.");
//     } catch (err) {
//       setMessage(err.message);
//     } finally {
//       setLoading(false);
//     }
//   }

//   async function handleEditSave(updated) {
//     try {
//       const saved = await api.updateStudent(updated.id, updated);
//       setStudents((cur) => cur.map((s) => (s.id === saved.id ? saved : s)));
//       setAllStudents((cur) => cur.map((s) => (s.id === saved.id ? saved : s)));
//       if (selectedStudent?.id === saved.id) setSelectedStudent(saved);
//       setEditStudent(null);
//     } catch {
//       setStudents((cur) => cur.map((s) => (s.id === updated.id ? updated : s)));
//       setAllStudents((cur) => cur.map((s) => (s.id === updated.id ? updated : s)));
//       if (selectedStudent?.id === updated.id) setSelectedStudent(updated);
//       setEditStudent(null);
//     }
//   }

//   async function handleDelete(id) {
//     if (!window.confirm("Are you sure you want to delete this student?")) return;
//     try {
//       await api.deleteStudent(id);
//       setStudents((cur) => cur.filter((s) => s.id !== id));
//       setAllStudents((cur) => cur.filter((s) => s.id !== id));
//       if (selectedStudent?.id === id) setSelectedStudent(null);
//     } catch {
//       alert("Failed to delete student. Please try again.");
//     }
//   }

//   // Save edited class (teacher + division) — persists to backend
//   async function handleClassSave(updated) {
//     setClasses((cur) => cur.map((c) => (c.id === updated.id ? { ...c, ...updated } : c)));
//     setEditClass(null);
//     try {
//       await api.updateClass(updated.id, {
//         teacher: updated.teacher,
//         division: updated.division,
//       });
//     } catch (err) {
//       console.error("Failed to save class:", err);
//       api
//         .getClasses()
//         .then((data) => data.length && setClasses(data))
//         .catch(() => {});
//       alert("Failed to save class changes. Please try again.");
//     }
//   }

//   async function handleClassAdd(newClass) {
//     try {
//       const created = await api.createClass(newClass);
//       setClasses((cur) => [...cur, created]);
//       setAddingClass(false);
//       api
//         .getClasses()
//         .then((data) => data.length && setClasses(data))
//         .catch(() => {});
//     } catch (err) {
//       throw err;
//     }
//   }

//   async function handleClassDelete(classItem) {
//     const previous = classes;
//     setClasses((cur) => cur.filter((c) => c.id !== classItem.id));
//     setDeletingClass(null);
//     try {
//       await api.deleteClass(classItem.id);
//     } catch (err) {
//       console.error("Failed to delete class:", err);
//       setClasses(previous);
//       alert("Failed to delete class. Please try again.");
//     }
//   }

//   // Persistent, always-incrementing receipt number — starts at 1 and never
//   // resets, so receipts read 1, 2, 3... instead of a random id fragment.
//   function getNextReceiptNo() {
//     try {
//       const current = parseInt(localStorage.getItem("jsv_receipt_counter") || "0", 10);
//       const next = current + 1;
//       localStorage.setItem("jsv_receipt_counter", String(next));
//       return next;
//     } catch (err) {
//       console.error("Failed to read/update receipt counter:", err);
//       return null;
//     }
//   }

//   function openReceipt(student, printNow = false) {
//     const receiptNo = getNextReceiptNo();
//     setReceiptStudent(student);
//     setReceiptNumber(receiptNo);
//     if (printNow) {
//       window.setTimeout(() => {
//         // window.print(); // TEMP: disabled for debugging the flash issue
//         logBillPrint(student, receiptNo);
//         setReceiptStudent(null);
//       }, 12000);
//     }
//   }

//   function logBillPrint(student, receiptNo) {
//     if (!student) return;
//     try {
//       const stored = JSON.parse(localStorage.getItem("jsv_bill_log") || "[]");
//       const entry = {
//         id: "LOG-" + Date.now(),
//         studentId: student.id,
//         studentName: student.name,
//         class_name: student.class_name,
//         division: student.division || "—",
//         roll_number: student.roll_number,
//         printedAt: new Date().toISOString().split("T")[0],
//         receiptNo: receiptNo != null ? String(receiptNo) : "BILL-" + (student.id ? student.id.slice(-5).toUpperCase() : "00000"),
//         type: "print",
//       };
//       localStorage.setItem("jsv_bill_log", JSON.stringify([entry, ...stored]));
//     } catch (err) {
//       console.error("Failed to log bill print:", err);
//     }
//   }

//   function handleNav(label) {
//     setActiveNav(label);
//     const targets = {
//       Dashboard: addStudentRef,
//       "Add Student": addStudentRef,
//       Classes: classesRef,
//       Students: studentsRef,
//     };
//     if (targets[label]?.current) {
//       targets[label].current.scrollIntoView({ behavior: "smooth", block: "start" });
//       setNotice("");
//       return;
//     }
//     const copy = {
//       Settings: "Settings screen is ready for future configuration.",
//       Users: "Users screen is ready for admin account management.",
//     };
//     setNotice(copy[label] || "");
//     window.scrollTo({ top: 0, behavior: "smooth" });
//   }

//   // ── render ──────────────────────────────────────────────────────────────────
//   const showDashboard = ["Dashboard", "Add Student", "Classes", "Students"].includes(activeNav);
//   const showFeeReports = activeNav === "Fee Reports";
//   const showPayments = activeNav === "Payments";
//   const showBillsHistory = activeNav === "Bills History";

//   return (
//     <div className="app-shell">
//       <Sidebar activeNav={activeNav} onNavigate={handleNav} />
//       <main className="main-area">
//         <Topbar />
//         {notice && (
//           <div className="notice-bar">
//             <span>{notice}</span>
//             <button onClick={() => setNotice("")}>Dismiss</button>
//           </div>
//         )}

//         {showDashboard && (
//           <section className="content-grid">
//             <Panel className="student-panel" ref={addStudentRef}>
//               <SectionTitle number="1" title="Add New Student" />
//               <form onSubmit={handleSubmit} className="student-form">
//                 <div className="form-grid">
//                   <Field label="Student Name">
//                     <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Enter full name" required />
//                   </Field>
//                   <Field label="Class">
//                     <select value={form.class_name} onChange={(e) => setForm({ ...form, class_name: e.target.value })}>
//                       {classes.map((item) => (
//                         <option key={item.id || item.class_name} value={item.class_name}>
//                           {item.class_name}
//                         </option>
//                       ))}
//                     </select>
//                   </Field>
//                   <Field label="Division">
//                     <input value={form.division} onChange={(e) => setForm({ ...form, division: e.target.value })} placeholder="e.g. A, B, C" required />
//                   </Field>
//                   <Field label="Phone Number">
//                     <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Enter phone number" required />
//                   </Field>
//                   <Field label="Roll Number">
//                     <input value={form.roll_number} onChange={(e) => setForm({ ...form, roll_number: e.target.value })} placeholder="Enter roll number" required />
//                   </Field>
//                 </div>
//                 <h3 className="fee-heading">Fee Details</h3>
//                 <div className="fee-grid">
//                   {["tuition", "books", "dress", "bus"].map((type) => (
//                     <FeeEditor
//                       key={type}
//                       title={`${type.charAt(0).toUpperCase() + type.slice(1)} Fee`}
//                       fee={form.fees[type]}
//                       balance={formFees[type].balance}
//                       onChange={(field, val) => updateFee(type, field, val)}
//                     />
//                   ))}
//                 </div>
//                 <div className="form-actions">
//                   <span className="message">{message}</span>
//                   <button className="primary-button" type="submit" disabled={loading}>
//                     <UserPlus size={18} />
//                     {loading ? "Saving..." : "Add Student"}
//                   </button>
//                 </div>
//               </form>
//             </Panel>

//             <Panel ref={classesRef}>
//               <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 18 }}>
//                 <SectionTitle number="2" title="Classes" />
//                 <button
//                   className="modal-cancel-btn"
//                   style={{ fontSize: 12, minHeight: 34, padding: "0 14px", marginTop: 2 }}
//                   onClick={() => setAddingClass(true)}
//                   title="Add a new class"
//                 >
//                   <Plus size={14} style={{ marginRight: 4 }} />
//                   Add Class
//                 </button>
//               </div>
//               <div className="classes-wrap">
//                 <table>
//                   <thead>
//                     <tr>
//                       <th>Class</th>
//                       <th>Class Teacher</th>
//                       <th>Division</th>
//                       <th>Actions</th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {classes.map((item) => (
//                       <tr
//                         key={item.id || item.class_name}
//                         className={selectedClass === item.class_name ? "selected-row" : ""}
//                         onClick={() => setSelectedClass(item.class_name)}
//                       >
//                         <td>
//                           <span className="class-link">{item.class_name}</span>
//                           <ChevronRight size={18} />
//                         </td>
//                         <td>{item.teacher}</td>
//                         <td>{item.division || "—"}</td>
//                         <td>
//                           <div className="student-actions">
//                             <button
//                               className="action-btn edit-btn"
//                               onClick={(e) => {
//                                 e.stopPropagation();
//                                 setEditClass(item);
//                               }}
//                               aria-label="Edit class"
//                             >
//                               <Pencil size={14} /> Edit
//                             </button>
//                             <button
//                               className="action-btn delete-btn"
//                               onClick={(e) => {
//                                 e.stopPropagation();
//                                 setDeletingClass(item);
//                               }}
//                               aria-label="Delete class"
//                             >
//                               <Trash2 size={14} /> Delete
//                             </button>
//                           </div>
//                         </td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>
//             </Panel>

//             <Panel ref={studentsRef}>
//               <div className="students-header">
//                 <SectionTitle number="3" title={`Students In ${selectedClass}`} />
//                 <label className="search-box">
//                   <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search student..." />
//                   <Search size={18} />
//                 </label>
//               </div>
//               <table>
//                 <thead>
//                   <tr>
//                     <th>Name</th>
//                     <th>Class</th>
//                     <th>Roll Number</th>
//                     <th>Division</th>
//                     <th>Actions</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {visibleStudents.map((student) => (
//                     <tr key={student.id}>
//                       <td onClick={() => setSelectedStudent(student)}>
//                         <User size={18} />
//                         <span className="class-link">{student.name}</span>
//                       </td>
//                       <td onClick={() => setSelectedStudent(student)}>{student.class_name}</td>
//                       <td onClick={() => setSelectedStudent(student)}>{student.roll_number}</td>
//                       <td onClick={() => setSelectedStudent(student)}>{student.division || "—"}</td>
//                       <td>
//                         <div className="student-actions">
//                           <button className="action-btn edit-btn" onClick={() => setEditStudent(student)}>
//                             <Pencil size={14} />
//                             Edit
//                           </button>
//                           <button className="action-btn view-btn" onClick={() => setViewStudent(student)}>
//                             <User size={14} />
//                             View
//                           </button>
//                           <button className="action-btn delete-btn" onClick={() => handleDelete(student.id)}>
//                             <Trash2 size={14} />
//                             Delete
//                           </button>
//                         </div>
//                       </td>
//                     </tr>
//                   ))}
//                   {!visibleStudents.length && (
//                     <tr>
//                       <td colSpan="5" className="empty-state">
//                         No students found
//                       </td>
//                     </tr>
//                   )}
//                 </tbody>
//               </table>
//             </Panel>
//           </section>
//         )}

//         {showFeeReports && <FeeReportsPage students={allStudents} classes={classes} />}

//         {showPayments && (
//           <PaymentsPage students={allStudents} payments={payments} onPaymentsChange={setPayments} onStudentsChange={setAllStudents} />
//         )}

//         {showBillsHistory && (
//           <BillsHistoryPage students={allStudents} payments={payments} onPaymentsChange={setPayments} onReceiptOpen={openReceipt} />
//         )}

//         {selectedStudent && <FeeDetails student={selectedStudent} onClose={() => setSelectedStudent(null)} onReceipt={openReceipt} />}
//         {receiptStudent && (
//           <ReceiptPreview
//             student={receiptStudent}
//             receiptNo={receiptNumber}
//             onClose={() => setReceiptStudent(null)}
//             onPrint={() => {
//               // window.print(); // TEMP: disabled for debugging the flash issue
//               logBillPrint(receiptStudent, receiptNumber);
//             }}
//           />
//         )}
//         {editStudent && (
//           <EditStudentModal student={editStudent} classes={classes} onClose={() => setEditStudent(null)} onSave={handleEditSave} />
//         )}
//         {viewStudent && <ViewStudentModal student={viewStudent} onClose={() => setViewStudent(null)} />}
//         {editClass && (
//           <EditClassModal classItem={editClass} classes={classes} onClose={() => setEditClass(null)} onSave={handleClassSave} />
//         )}
//         {addingClass && (
//           <EditClassModal mode="add" onClose={() => setAddingClass(false)} onSave={handleClassAdd} />
//         )}
//         {deletingClass && (
//           <div className="modal-overlay">
//             <div className="modal-box" style={{ maxWidth: 380 }}>
//               <div className="modal-header">
//                 <h3>Delete {deletingClass.class_name}?</h3>
//                 <button className="close-button" onClick={() => setDeletingClass(null)}>
//                   <X size={20} />
//                 </button>
//               </div>
//               <p style={{ color: "#8b9ab0", fontSize: 14, lineHeight: 1.5, marginBottom: 20 }}>
//                 This will permanently remove {deletingClass.class_name} ({deletingClass.teacher}) from your class
//                 list. This action cannot be undone.
//               </p>
//               <div className="form-actions" style={{ marginTop: 0 }}>
//                 <button className="modal-cancel-btn" onClick={() => setDeletingClass(null)}>
//                   Cancel
//                 </button>
//                 <button
//                   className="primary-button"
//                   style={{ background: "#c0392b", borderColor: "#c0392b" }}
//                   onClick={() => handleClassDelete(deletingClass)}
//                 >
//                   <Trash2 size={16} />
//                   Delete
//                 </button>
//               </div>
//             </div>
//           </div>
//         )}
//       </main>
//     </div>
//   );
// }