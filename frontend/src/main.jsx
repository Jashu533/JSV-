import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles.css";

createRoot(document.getElementById("root")).render(<App />);


// import React, { useEffect, useMemo, useRef, useState } from "react";
// import { createRoot } from "react-dom/client";
// import {
//   Bell,
//   BookOpen,
//   Bus,
//   ChevronDown,
//   ChevronRight,
//   Download,
//   GraduationCap,
//   Home,
//   Menu,
//   Pencil,
//   Printer,
//   ReceiptText,
//   Search,
//   Settings,
//   Shirt,
//   Trash2,
//   User,
//   UserPlus,
//   Users,
//   WalletCards,
//   X,
//   TrendingUp,
//   CheckCircle,
//   Clock,
//   IndianRupee,
//   Filter,
//   FileText,
//   CreditCard,
//   Save,
//   History,
//   ChevronDown as ChevronDownIcon,
//   Eye,
//   CalendarDays,
// } from "lucide-react";
// import { api } from "./api";
// import "./styles.css";

// const fallbackClasses = [
//   { id: "1", class_name: "1st Class", teacher: "Mrs. Sarah Johnson", division: "A" },
//   { id: "2", class_name: "2nd Class", teacher: "Mr. Michael Brown", division: "A, B" },
//   { id: "3", class_name: "3rd Class", teacher: "Mrs. Emily Davis", division: "A" },
//   { id: "4", class_name: "4th Class", teacher: "Mr. David Wilson", division: "A, B" },
//   { id: "5", class_name: "5th Class", teacher: "Mrs. Jessica Taylor", division: "A" },
// ];

// const schoolInfo = {
//   name: "JEEVANA SAI VIDYALAYA SCHOOL",
//   subtitle: "English Medium Lower Primary School",
//   address: "Itagi Road, 3rd ward, Emmiganuru, Karnataka - 583113.",
//   phone: "99160 19827",
// };

// const receiptParticulars = [
//   { key: "tuition", label: "Tution Fees" },
//   { key: "books", label: "Books Fees" },
//   { key: "dress", label: "Dress Fees" },
//   { key: "bus", label: "Bus Fees" },
// ];

// const fallbackStudents = [
//   {
//     id: "demo-1",
//     name: "John Smith",
//     class_name: "2nd Class",
//     division: "A",
//     roll_number: "01",
//     phone: "9876543210",
//     fees: {
//       tuition: { total: 10000, paid: 6000, balance: 4000 },
//       books: { total: 2000, paid: 1000, balance: 1000 },
//       dress: { total: 1500, paid: 500, balance: 1000 },
//       bus: { total: 3000, paid: 1500, balance: 1500 },
//     },
//   },
// ];

// const emptyForm = {
//   name: "",
//   class_name: "2nd Class",
//   division: "",
//   phone: "",
//   roll_number: "",
//   fees: {
//     tuition: { total: "", paid: "" },
//     books: { total: "", paid: "" },
//     dress: { total: "", paid: "" },
//     bus: { total: "", paid: "" },
//   },
// };

// const navGroups = [
//   {
//     label: "MAIN",
//     items: [
//       { label: "Dashboard", icon: Home },
//       { label: "Add Student", icon: UserPlus },
//       { label: "Classes", icon: GraduationCap },
//       { label: "Students", icon: Users },
//     ],
//   },
//   {
//     label: "REPORTS",
//     items: [
//       { label: "Fee Reports", icon: ReceiptText },
//       { label: "Payments", icon: WalletCards },
//       { label: "Bills History", icon: History },
//     ],
//   },
//   {
//     label: "SETTINGS",
//     items: [
//       { label: "Settings", icon: Settings },
//       { label: "Users", icon: User },
//     ],
//   },
// ];

// function currency(value) {
//   return new Intl.NumberFormat("en-IN", {
//     style: "currency",
//     currency: "INR",
//     maximumFractionDigits: 2,
//   }).format(Number(value || 0));
// }

// function plainCurrency(value) {
//   return Number(value || 0).toLocaleString("en-IN", {
//     maximumFractionDigits: 2,
//     minimumFractionDigits: Number(value || 0) % 1 === 0 ? 0 : 2,
//   });
// }

// function numberValue(value) {
//   return Number(value || 0);
// }

// function withBalances(fees) {
//   return Object.fromEntries(
//     Object.entries(fees).map(([key, fee]) => [
//       key,
//       {
//         total: numberValue(fee.total),
//         paid: numberValue(fee.paid),
//         balance: Math.max(numberValue(fee.total) - numberValue(fee.paid), 0),
//       },
//     ])
//   );
// }

// // ─── helpers ──────────────────────────────────────────────────────────────────
// function studentTotals(student) {
//   const fees = student.fees || {};
//   return Object.values(fees).reduce(
//     (acc, f) => {
//       acc.total += numberValue(f.total);
//       acc.paid += numberValue(f.paid);
//       acc.balance += numberValue(f.balance ?? Math.max(numberValue(f.total) - numberValue(f.paid), 0));
//       return acc;
//     },
//     { total: 0, paid: 0, balance: 0 }
//   );
// }

// // ─── App ──────────────────────────────────────────────────────────────────────
// function App() {
//   const addStudentRef = useRef(null);
//   const classesRef = useRef(null);
//   const studentsRef = useRef(null);

//   const [classes, setClasses] = useState(fallbackClasses);
//   const [students, setStudents] = useState(fallbackStudents);
//   const [allStudents, setAllStudents] = useState(fallbackStudents); // unfiltered, for reports/payments
//   const [selectedClass, setSelectedClass] = useState("2nd Class");
//   const [selectedStudent, setSelectedStudent] = useState(null);
//   const [receiptStudent, setReceiptStudent] = useState(null);
//   const [editStudent, setEditStudent] = useState(null);
//   const [viewStudent, setViewStudent] = useState(null);
//   const [editClass, setEditClass] = useState(null); // { id, class_name, teacher, division }
//   const [activeNav, setActiveNav] = useState("Dashboard");
//   const [search, setSearch] = useState("");
//   const [form, setForm] = useState(emptyForm);
//   const [message, setMessage] = useState("");
//   const [notice, setNotice] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [payments, setPayments] = useState([]);

//   // load classes
//   useEffect(() => {
//     api.getClasses()
//       .then((data) => data.length && setClasses(data))
//       .catch(() => setClasses(fallbackClasses));
//   }, []);

//   // load students for selected class
//   useEffect(() => {
//     api.getStudents(selectedClass, search)
//       .then((data) => {
//         const next = data.length ? data : fallbackStudents.filter((s) => s.class_name === selectedClass);
//         setStudents(next);
//         setSelectedStudent(null);
//       })
//       .catch(() => {
//         setStudents(
//           fallbackStudents.filter(
//             (s) =>
//               s.class_name === selectedClass &&
//               s.name.toLowerCase().includes(search.toLowerCase())
//           )
//         );
//         setSelectedStudent(null);
//       });
//   }, [selectedClass, search]);

//   // load ALL students (for reports & payments)
//   useEffect(() => {
//     api.getStudents()
//       .then((data) => { if (data.length) setAllStudents(data); })
//       .catch(() => setAllStudents(fallbackStudents));
//   }, []);

//   // load all payments for Bills History
//   useEffect(() => {
//     api.getPayments()
//       .then((data) => { if (data?.length) setPayments(data); })
//       .catch(() => {});
//   }, []);

//   const formFees = useMemo(() => withBalances(form.fees), [form.fees]);
//   const visibleStudents = students.filter((s) =>
//     s.name.toLowerCase().includes(search.toLowerCase())
//   );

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

//   // Reset all classes to default seed data
//   async function handleClassReset() {
//     if (!window.confirm("Reset all classes to default teacher names and divisions? This cannot be undone.")) return;
//     try {
//       const res = await api.resetClasses();
//       if (res?.classes?.length) setClasses(res.classes);
//       else {
//         const fresh = await api.getClasses();
//         if (fresh.length) setClasses(fresh);
//       }
//     } catch (err) {
//       alert("Reset failed: " + err.message);
//     }
//   }

//   // Save edited class (teacher + division) — persists to backend
//   async function handleClassSave(updated) {
//     // Optimistically update UI immediately
//     setClasses((cur) => cur.map((c) => (c.id === updated.id ? { ...c, ...updated } : c)));
//     setEditClass(null);
//     try {
//       await api.updateClass(updated.id, {
//         teacher: updated.teacher,
//         division: updated.division,
//       });
//     } catch (err) {
//       // If API fails, revert to old data and re-fetch
//       console.error("Failed to save class:", err);
//       api.getClasses()
//         .then((data) => data.length && setClasses(data))
//         .catch(() => {});
//       alert("Failed to save class changes. Please try again.");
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
//     // Bills History is a full page now — no overlay needed
//     const copy = {
      
//       Settings: "Settings screen is ready for future configuration.",
//       Users: "Users screen is ready for admin account management.",
//     };
//     setNotice(copy[label] || "");
//     window.scrollTo({ top: 0, behavior: "smooth" });
//   }

//   function openReceipt(student, printNow = false) {
//     setReceiptStudent(student);
//     if (printNow) {
//       window.setTimeout(() => { window.print(); setReceiptStudent(null); }, 120);
//     }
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

//         {/* ── DASHBOARD ─────────────────────────────────────────────── */}
//         {showDashboard && (
//           <section className="content-grid">
//             {/* 1. Add Student */}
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
//                         <option key={item.id || item.class_name} value={item.class_name}>{item.class_name}</option>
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
//                     <UserPlus size={18} />{loading ? "Saving..." : "Add Student"}
//                   </button>
//                 </div>
//               </form>
//             </Panel>

//             {/* 2. Classes */}
//             <Panel ref={classesRef}>
//               <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 18 }}>
//                 <SectionTitle number="2" title="Classes" />
//                 <button
//                   className="modal-cancel-btn"
//                   style={{ fontSize: 12, minHeight: 34, padding: "0 14px", marginTop: 2 }}
//                   onClick={handleClassReset}
//                   title="Reset all classes to default teacher names"
//                 >
//                   ↺ Reset to Defaults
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
//                           <button
//                             className="action-btn edit-btn"
//                             onClick={(e) => { e.stopPropagation(); setEditClass(item); }}
//                             aria-label="Edit class"
//                           >
//                             <Pencil size={14} /> Edit
//                           </button>
//                         </td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>
//             </Panel>

//             {/* 3. Students */}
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
//                     <th>Name</th><th>Class</th><th>Roll Number</th><th>Division</th><th>Actions</th>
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
//                           <button className="action-btn edit-btn" onClick={() => setEditStudent(student)}><Pencil size={14} />Edit</button>
//                           <button className="action-btn view-btn" onClick={() => setViewStudent(student)}><User size={14} />View</button>
//                           <button className="action-btn delete-btn" onClick={() => handleDelete(student.id)}><Trash2 size={14} />Delete</button>
//                         </div>
//                       </td>
//                     </tr>
//                   ))}
//                   {!visibleStudents.length && (
//                     <tr><td colSpan="5" className="empty-state">No students found</td></tr>
//                   )}
//                 </tbody>
//               </table>
//             </Panel>
//           </section>
//         )}

//         {/* ── FEE REPORTS ───────────────────────────────────────────── */}
//         {showFeeReports && (
//           <FeeReportsPage students={allStudents} classes={classes} />
//         )}

//         {/* ── PAYMENTS ──────────────────────────────────────────────── */}
//         {showPayments && (
//           <PaymentsPage
//             students={allStudents}
//             payments={payments}
//             onPaymentsChange={setPayments}
//             onStudentsChange={setAllStudents}
//           />
//         )}

//         {/* ── BILLS HISTORY ─────────────────────────────────────── */}
//         {showBillsHistory && (
//           <BillsHistoryPage
//             students={allStudents}
//             payments={payments}
//             onPaymentsChange={setPayments}
//             onReceiptOpen={openReceipt}
//           />
//         )}

//         {/* Overlays */}
//         {selectedStudent && (
//           <FeeDetails student={selectedStudent} onClose={() => setSelectedStudent(null)} onReceipt={openReceipt} />
//         )}
//         {receiptStudent && (
//           <ReceiptPreview student={receiptStudent} onClose={() => setReceiptStudent(null)} onPrint={() => window.print()} />
//         )}
//         {editStudent && (
//           <EditStudentModal student={editStudent} classes={classes} onClose={() => setEditStudent(null)} onSave={handleEditSave} />
//         )}
//         {viewStudent && (
//           <ViewStudentModal student={viewStudent} onClose={() => setViewStudent(null)} />
//         )}
//         {editClass && (
//           <EditClassModal classItem={editClass} classes={classes} onClose={() => setEditClass(null)} onSave={handleClassSave} />
//         )}
//       </main>
//     </div>
//   );
// }


// // ─── BillsHistoryPage ─────────────────────────────────────────────────────────
// function BillsHistoryPage({ students, payments, onPaymentsChange, onReceiptOpen }) {
//   const [expandedId, setExpandedId] = useState(null);
//   const [search, setSearch] = useState("");
//   const [filterClass, setFilterClass] = useState("");
//   const [billLog, setBillLog] = useState([]); // { studentId, studentName, class_name, division, roll_number, printedAt }

//   // Load bill download/print log from localStorage (persists across sessions)
//   useEffect(() => {
//     try {
//       const stored = JSON.parse(localStorage.getItem("jsv_bill_log") || "[]");
//       setBillLog(stored);
//     } catch {
//       setBillLog([]);
//     }
//   }, []);

//   // Merge payments + bill log into one unified history list
//   // Each entry = one bill action (download/print) tied to a student
//   const allEntries = useMemo(() => {
//     // From payments (each payment has a receipt)
//     const fromPayments = payments.map((p) => ({
//       id: p.id || p._id,
//       studentId: p.studentId,
//       studentName: p.studentName,
//       class_name: p.class_name,
//       division: p.division || "—",
//       roll_number: p.roll_number,
//       printedAt: p.date,
//       receiptNo: p.receiptNo || p.id,
//       type: "payment",
//       feeLabel: p.feeLabel,
//       amount: p.amount,
//       method: p.method,
//       // Full student object for expand
//       student: students.find((s) => s.id === p.studentId) || null,
//     }));

//     // From manual bill prints (logged separately)
//     const fromLog = billLog.map((b) => ({
//       ...b,
//       type: "print",
//       receiptNo: b.receiptNo || "BILL-" + b.studentId?.slice(-5),
//       student: students.find((s) => s.id === b.studentId) || null,
//     }));

//     return [...fromPayments, ...fromLog].sort(
//       (a, b) => new Date(b.printedAt) - new Date(a.printedAt)
//     );
//   }, [payments, billLog, students]);

//   const filtered = allEntries.filter((e) => {
//     if (filterClass && e.class_name !== filterClass) return false;
//     if (search) {
//       const q = search.toLowerCase();
//       return (
//         e.studentName?.toLowerCase().includes(q) ||
//         e.roll_number?.includes(q) ||
//         e.receiptNo?.toLowerCase().includes(q)
//       );
//     }
//     return true;
//   });

//   function toggleExpand(id) {
//     setExpandedId((cur) => (cur === id ? null : id));
//   }

//   function handlePrintReceipt(entry) {
//     if (entry.student) {
//       onReceiptOpen(entry.student, false);
//       // Log this print action
//       const log = { 
//         id: "LOG-" + Date.now(),
//         studentId: entry.studentId,
//         studentName: entry.studentName,
//         class_name: entry.class_name,
//         division: entry.division,
//         roll_number: entry.roll_number,
//         printedAt: new Date().toISOString().split("T")[0],
//         receiptNo: "BILL-" + entry.studentId?.slice(-5),
//         type: "print",
//       };
//       const updated = [log, ...billLog];
//       setBillLog(updated);
//       localStorage.setItem("jsv_bill_log", JSON.stringify(updated));
//     }
//   }

//   // Get unique classes for filter
//   const uniqueClasses = [...new Set(allEntries.map((e) => e.class_name).filter(Boolean))].sort();

//   return (
//     <section className="content-grid">
//       <Panel>
//         <SectionTitle number="" title="Bills History" />

//         {/* Summary strip */}
//         <div className="bills-summary-strip">
//           <div className="bills-stat">
//             <span>Total Bills</span>
//             <strong>{allEntries.length}</strong>
//           </div>
//           <div className="bills-stat">
//             <span>Students Covered</span>
//             <strong>{new Set(allEntries.map((e) => e.studentId)).size}</strong>
//           </div>
//           <div className="bills-stat">
//             <span>This Month</span>
//             <strong>
//               {allEntries.filter((e) => {
//                 const d = new Date(e.printedAt);
//                 const now = new Date();
//                 return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
//               }).length}
//             </strong>
//           </div>
//           <div className="bills-stat">
//             <span>Payment Receipts</span>
//             <strong>{allEntries.filter((e) => e.type === "payment").length}</strong>
//           </div>
//         </div>

//         {/* Filters */}
//         <div className="report-filters" style={{ marginTop: 18 }}>
//           <div className="search-box" style={{ flex: 1, minWidth: 200 }}>
//             <input
//               value={search}
//               onChange={(e) => setSearch(e.target.value)}
//               placeholder="Search student name, roll no, receipt..."
//             />
//             <Search size={17} />
//           </div>
//           <select value={filterClass} onChange={(e) => setFilterClass(e.target.value)}>
//             <option value="">All Classes</option>
//             {uniqueClasses.map((c) => <option key={c} value={c}>{c}</option>)}
//           </select>
//           <button
//             className="primary-button"
//             style={{ minWidth: 0, padding: "0 16px", gap: 8 }}
//             onClick={() => window.print()}
//           >
//             <Printer size={15} /> Print
//           </button>
//         </div>

//         {/* Table */}
//         <div style={{ overflowX: "auto", marginTop: 16 }}>
//           <table className="bills-table">
//             <thead>
//               <tr>
//                 <th style={{ width: 32 }}></th>
//                 <th>Student Name</th>
//                 <th>Roll Number</th>
//                 <th>Class</th>
//                 <th>Division</th>
//                 <th>Receipt No.</th>
//                 <th>Date</th>
//                 <th>Type</th>
//                 <th>Actions</th>
//               </tr>
//             </thead>
//             <tbody>
//               {filtered.length === 0 && (
//                 <tr>
//                   <td colSpan="9" className="empty-state">
//                     No bill history found. Bills appear here after payments are recorded or receipts are printed.
//                   </td>
//                 </tr>
//               )}
//               {filtered.map((entry) => {
//                 const isOpen = expandedId === entry.id;
//                 const student = entry.student;
//                 return (
//                   <React.Fragment key={entry.id}>
//                     {/* Main row */}
//                     <tr
//                       className={`bills-row ${isOpen ? "bills-row-open" : ""}`}
//                       onClick={() => toggleExpand(entry.id)}
//                       style={{ cursor: "pointer" }}
//                     >
//                       <td>
//                         <span className={`expand-arrow ${isOpen ? "expanded" : ""}`}>
//                           <ChevronRight size={16} />
//                         </span>
//                       </td>
//                       <td>
//                         <User size={15} />
//                         <span className="class-link">{entry.studentName}</span>
//                       </td>
//                       <td>{entry.roll_number}</td>
//                       <td>{entry.class_name}</td>
//                       <td>{entry.division || "—"}</td>
//                       <td>
//                         <span style={{ fontFamily: "monospace", color: "#5ec2ff", fontSize: 13 }}>
//                           {entry.receiptNo}
//                         </span>
//                       </td>
//                       <td>
//                         <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13 }}>
//                           <CalendarDays size={13} style={{ color: "#8b9ab0" }} />
//                           {entry.printedAt}
//                         </span>
//                       </td>
//                       <td>
//                         <span className={`status-badge ${entry.type === "payment" ? "status-paid" : "status-partial"}`}>
//                           {entry.type === "payment" ? "💳 Payment" : "🖨️ Print"}
//                         </span>
//                       </td>
//                       <td onClick={(e) => e.stopPropagation()}>
//                         <div className="student-actions">
//                           <button
//                             className="action-btn view-btn"
//                             onClick={() => handlePrintReceipt(entry)}
//                             disabled={!student}
//                             title={student ? "Open receipt" : "Student data not found"}
//                           >
//                             <Printer size={13} /> Receipt
//                           </button>
//                         </div>
//                       </td>
//                     </tr>

//                     {/* Expanded detail row */}
//                     {isOpen && (
//                       <tr className="bills-detail-row">
//                         <td colSpan="9" style={{ padding: 0 }}>
//                           <div className="bills-detail-box">
//                             {/* Student info */}
//                             <div className="bills-detail-header">
//                               <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
//                                 <div className="bills-avatar">
//                                   {entry.studentName?.charAt(0).toUpperCase()}
//                                 </div>
//                                 <div>
//                                   <div style={{ fontWeight: 800, fontSize: 16, color: "#fff" }}>{entry.studentName}</div>
//                                   <div style={{ fontSize: 13, color: "#8b9ab0", marginTop: 2 }}>
//                                     {entry.class_name} &bull; Division {entry.division || "—"} &bull; Roll No. {entry.roll_number}
//                                   </div>
//                                 </div>
//                               </div>
//                               <span className={`status-badge ${entry.type === "payment" ? "status-paid" : "status-partial"}`} style={{ fontSize: 13 }}>
//                                 {entry.type === "payment" ? "Payment Receipt" : "Bill Print"}
//                               </span>
//                             </div>

//                             {/* Payment detail (if payment type) */}
//                             {entry.type === "payment" && (
//                               <div className="bills-detail-payment">
//                                 <div className="bills-detail-tile">
//                                   <span>Fee Type</span>
//                                   <strong>{entry.feeLabel}</strong>
//                                 </div>
//                                 <div className="bills-detail-tile">
//                                   <span>Amount Paid</span>
//                                   <strong style={{ color: "#2bd66f" }}>₹{Number(entry.amount || 0).toLocaleString("en-IN")}</strong>
//                                 </div>
//                                 <div className="bills-detail-tile">
//                                   <span>Payment Method</span>
//                                   <strong>{entry.method}</strong>
//                                 </div>
//                                 <div className="bills-detail-tile">
//                                   <span>Date</span>
//                                   <strong>{entry.printedAt}</strong>
//                                 </div>
//                               </div>
//                             )}

//                             {/* Full fee breakdown if student found */}
//                             {student && (
//                               <div style={{ marginTop: 14 }}>
//                                 <div style={{ fontSize: 12, color: "#8b9ab0", fontWeight: 700, textTransform: "uppercase", marginBottom: 8 }}>
//                                   Current Fee Status
//                                 </div>
//                                 <div className="bills-fee-breakdown">
//                                   {["tuition", "books", "dress", "bus"].map((type) => {
//                                     const f = student.fees?.[type] || { total: 0, paid: 0, balance: 0 };
//                                     const pct = f.total > 0 ? Math.round((f.paid / f.total) * 100) : 0;
//                                     const colors = { tuition: "#ffb31a", books: "#2bd66f", dress: "#a64dff", bus: "#5ec2ff" };
//                                     return (
//                                       <div key={type} className="bills-fee-item">
//                                         <div className="bills-fee-name" style={{ color: colors[type] }}>
//                                           {type.charAt(0).toUpperCase() + type.slice(1)}
//                                         </div>
//                                         <div className="bills-fee-bar-wrap">
//                                           <div className="bills-fee-bar">
//                                             <div className="bills-fee-fill" style={{ width: pct + "%", background: colors[type] }} />
//                                           </div>
//                                           <span style={{ fontSize: 11, color: "#8b9ab0" }}>{pct}%</span>
//                                         </div>
//                                         <div className="bills-fee-nums">
//                                           <span>Total: <b>₹{f.total.toLocaleString("en-IN")}</b></span>
//                                           <span style={{ color: "#2bd66f" }}>Paid: <b>₹{f.paid.toLocaleString("en-IN")}</b></span>
//                                           <span style={{ color: "#ff4d6d" }}>Due: <b>₹{(f.balance ?? f.total - f.paid).toLocaleString("en-IN")}</b></span>
//                                         </div>
//                                       </div>
//                                     );
//                                   })}
//                                 </div>
//                               </div>
//                             )}

//                             {!student && (
//                               <div style={{ color: "#8b9ab0", fontSize: 13, marginTop: 10 }}>
//                                 Student record not currently loaded. Switch to the Students tab to load data.
//                               </div>
//                             )}
//                           </div>
//                         </td>
//                       </tr>
//                     )}
//                   </React.Fragment>
//                 );
//               })}
//             </tbody>
//           </table>
//         </div>
//       </Panel>
//     </section>
//   );
// }

// // ─── EditClassModal ────────────────────────────────────────────────────────────
// const DIVISION_OPTIONS = ["A", "B", "C", "D", "A, B", "A, B, C", "A, B, C, D"];

// function EditClassModal({ classItem, classes = [], onClose, onSave }) {
//   // Track which class is currently being edited (can switch via dropdown)
//   const [currentClassId, setCurrentClassId] = useState(classItem.id);
//   const currentClass = classes.find((c) => c.id === currentClassId) || classItem;

//   const normalise = (val) => (DIVISION_OPTIONS.includes(val) ? val : val ? val : "A");

//   const [teacher, setTeacher] = useState(currentClass.teacher || "");
//   const [division, setDivision] = useState(normalise(currentClass.division));

//   // When switching class via dropdown, reset fields to that class's saved values
//   function handleClassChange(id) {
//     setCurrentClassId(id);
//     const target = classes.find((c) => c.id === id);
//     if (target) {
//       setTeacher(target.teacher || "");
//       setDivision(normalise(target.division));
//     }
//   }

//   function handleSave(e) {
//     e.preventDefault();
//     if (!teacher.trim()) return;
//     onSave({ ...currentClass, teacher: teacher.trim(), division });
//   }

//   const originalTeacher = currentClass.teacher || "";
//   const originalDivision = normalise(currentClass.division);
//   const teacherChanged = teacher.trim() !== originalTeacher;
//   const divisionChanged = division !== originalDivision;
//   const hasChanges = teacherChanged || divisionChanged;

//   return (
//     <div className="modal-overlay">
//       <div className="modal-box" style={{ maxWidth: 480 }}>
//         <div className="modal-header">
//           <h3>Edit Class — {currentClass.class_name}</h3>
//           <button className="close-button" onClick={onClose}><X size={20} /></button>
//         </div>
//         <form onSubmit={handleSave}>
//           <div className="form-grid" style={{ gridTemplateColumns: "1fr", gap: 16, marginBottom: 18 }}>
//             <Field label="Class Name">
//               <select value={currentClassId} onChange={(e) => handleClassChange(e.target.value)}>
//                 {classes.map((c) => (
//                   <option key={c.id} value={c.id}>{c.class_name}</option>
//                 ))}
//               </select>
//             </Field>
//             <Field label="Class Teacher">
//               <input
//                 value={teacher}
//                 onChange={(e) => setTeacher(e.target.value)}
//                 placeholder="e.g. Mrs. Sarah Johnson"
//                 required
//               />
//             </Field>
//             <Field label="Division(s)">
//               <select value={division} onChange={(e) => setDivision(e.target.value)}>
//                 {DIVISION_OPTIONS.map((opt) => (
//                   <option key={opt} value={opt}>{opt}</option>
//                 ))}
//               </select>
//             </Field>
//           </div>

//           {/* Change summary: shows current vs new values */}
//           {hasChanges && (
//             <div style={{
//               marginBottom: 18, padding: "14px 16px", borderRadius: 8,
//               background: "rgba(255,179,26,0.06)", border: "1px solid rgba(255,179,26,0.25)"
//             }}>
//               <div style={{ fontSize: 12, color: "#ffb31a", marginBottom: 10, fontWeight: 800, textTransform: "uppercase" }}>
//                 Pending Changes — {currentClass.class_name}
//               </div>
//               {teacherChanged && (
//                 <div className="class-change-row">
//                   <span className="class-change-label">Teacher</span>
//                   <span className="class-change-old">{originalTeacher || "—"}</span>
//                   <ChevronRight size={14} style={{ color: "#8b9ab0", flexShrink: 0 }} />
//                   <span className="class-change-new">{teacher.trim() || "—"}</span>
//                 </div>
//               )}
//               {divisionChanged && (
//                 <div className="class-change-row">
//                   <span className="class-change-label">Division</span>
//                   <span className="class-change-old">{originalDivision}</span>
//                   <ChevronRight size={14} style={{ color: "#8b9ab0", flexShrink: 0 }} />
//                   <span className="class-change-new">{division}</span>
//                 </div>
//               )}
//             </div>
//           )}

//           {/* Division Preview badges */}
//           <div style={{ marginBottom: 18 }}>
//             <div style={{ fontSize: 12, color: "#8b9ab0", marginBottom: 8, fontWeight: 700, textTransform: "uppercase" }}>
//               Division Preview
//             </div>
//             <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
//               {division.split(",").map((d) => d.trim()).filter(Boolean).map((d) => (
//                 <span key={d} style={{
//                   padding: "4px 14px", borderRadius: 20, fontSize: 13, fontWeight: 800,
//                   background: "rgba(255,179,26,0.15)", color: "#ffb31a",
//                   border: "1px solid rgba(255,179,26,0.4)"
//                 }}>
//                   Division {d}
//                 </span>
//               ))}
//             </div>
//           </div>

//           <div className="form-actions" style={{ marginTop: 0 }}>
//             <button type="button" className="modal-cancel-btn" onClick={onClose}>Cancel</button>
//             <button type="submit" className="primary-button" disabled={!hasChanges}>
//               <Save size={16} />Save Changes
//             </button>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// }

// // ─── FeeReportsPage ────────────────────────────────────────────────────────────
// function FeeReportsPage({ students, classes }) {
//   const [filterClass, setFilterClass] = useState("");
//   const [filterType, setFilterType] = useState("");
//   const [searchQ, setSearchQ] = useState("");
//   const [dateFrom, setDateFrom] = useState("");
//   const [dateTo, setDateTo] = useState("");

//   const filtered = students.filter((s) => {
//     if (filterClass && s.class_name !== filterClass) return false;
//     if (searchQ && !s.name.toLowerCase().includes(searchQ.toLowerCase())) return false;
//     return true;
//   });

//   // Summary totals
//   const summary = students.reduce(
//     (acc, s) => {
//       const t = studentTotals(s);
//       acc.total += t.total;
//       acc.paid += t.paid;
//       acc.balance += t.balance;
//       return acc;
//     },
//     { total: 0, paid: 0, balance: 0 }
//   );
//   const collectionPct = summary.total > 0 ? ((summary.paid / summary.total) * 100).toFixed(1) : 0;

//   // Per-student totals respecting fee-type filter
//   function rowTotals(s) {
//     if (filterType) {
//       const f = s.fees?.[filterType] || { total: 0, paid: 0, balance: 0 };
//       return { total: f.total, paid: f.paid, balance: f.balance ?? Math.max(f.total - f.paid, 0) };
//     }
//     return studentTotals(s);
//   }

//   function handleExportPDF() {
//     window.print();
//   }

//   // Mini bar chart data
//   const months = ["Apr", "May", "Jun", "Jul", "Aug", "Sep"];
//   const monthVals = [12000, 18000, 15000, 21000, 19000, summary.paid];
//   const maxMonth = Math.max(...monthVals) || 1;

//   const classVals = classes.map((c) =>
//     students.filter((s) => s.class_name === c.class_name).reduce((a, s) => a + studentTotals(s).paid, 0)
//   );
//   const maxClass = Math.max(...classVals) || 1;

//   const feeTypes = ["tuition", "books", "dress", "bus"];
//   const feeColors = ["#ffb31a", "#2bd66f", "#a64dff", "#5ec2ff"];
//   const feeLabels = ["Tuition", "Books", "Dress", "Bus"];
//   const feeTypeTotals = feeTypes.map((t) =>
//     students.reduce((a, s) => a + numberValue(s.fees?.[t]?.total), 0)
//   );
//   const maxFee = Math.max(...feeTypeTotals) || 1;

//   return (
//     <section className="content-grid">
//       <Panel>
//         <SectionTitle number="" title="Fee Reports" />

//         {/* Summary Cards */}
//         <div className="report-summary-cards">
//           <SummaryCard
//             icon={<Users size={22} color="#5ec2ff" />}
//             label="Total Students"
//             value={students.length}
//             sub="Enrolled"
//             color="#5ec2ff"
//           />
//           <SummaryCard
//             icon={<IndianRupee size={22} color="#ffb31a" />}
//             label="Fees Assigned"
//             value={currency(summary.total)}
//             sub="This year"
//             color="#ffb31a"
//           />
//           <SummaryCard
//             icon={<CheckCircle size={22} color="#2bd66f" />}
//             label="Collected"
//             value={currency(summary.paid)}
//             sub="Paid so far"
//             color="#2bd66f"
//           />
//           <SummaryCard
//             icon={<Clock size={22} color="#ff4d6d" />}
//             label="Pending"
//             value={currency(summary.balance)}
//             sub="Outstanding"
//             color="#ff4d6d"
//           />
//           <div className="report-card pct-card">
//             <div className="report-card-icon"><TrendingUp size={22} color="#ffb31a" /></div>
//             <div className="report-card-label">Collection %</div>
//             <div className="report-card-value" style={{ color: "#ffb31a" }}>{collectionPct}%</div>
//             <div className="pct-bar-wrap">
//               <div className="pct-bar"><div className="pct-bar-fill" style={{ width: `${collectionPct}%` }} /></div>
//             </div>
//           </div>
//         </div>

//         {/* Filters */}
//         <div className="report-filters">
//           <div className="search-box" style={{ flex: 1, minWidth: 180 }}>
//             <input value={searchQ} onChange={(e) => setSearchQ(e.target.value)} placeholder="Search student..." />
//             <Search size={17} />
//           </div>
//           <select value={filterClass} onChange={(e) => setFilterClass(e.target.value)}>
//             <option value="">All Classes</option>
//             {classes.map((c) => <option key={c.id} value={c.class_name}>{c.class_name}</option>)}
//           </select>
//           <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
//             <option value="">All Fee Types</option>
//             {feeTypes.map((t) => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)} Fee</option>)}
//           </select>
//           <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} style={{ minWidth: 140 }} />
//           <span style={{ color: "#8b9ab0", fontSize: 13 }}>to</span>
//           <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} style={{ minWidth: 140 }} />
//           <button className="primary-button" style={{ minWidth: 0, gap: 8, padding: "0 16px" }} onClick={handleExportPDF}>
//             <FileText size={16} /> PDF
//           </button>
//           <button className="primary-button" style={{ minWidth: 0, gap: 8, padding: "0 16px", background: "rgba(94,194,255,0.18)", color: "#5ec2ff", border: "1px solid rgba(94,194,255,0.35)", boxShadow: "none" }} onClick={() => window.print()}>
//             <Printer size={16} /> Print
//           </button>
//         </div>

//         {/* Table */}
//         <div style={{ overflowX: "auto" }}>
//           <table>
//             <thead>
//               <tr>
//                 <th>Student</th>
//                 <th>Class</th>
//                 <th>Division</th>
//                 <th>Total Fee</th>
//                 <th>Paid</th>
//                 <th>Pending</th>
//                 <th>Status</th>
//               </tr>
//             </thead>
//             <tbody>
//               {filtered.map((s) => {
//                 const t = rowTotals(s);
//                 const status =
//                   t.balance === 0 ? "paid" : t.paid === 0 ? "unpaid" : "partial";
//                 return (
//                   <tr key={s.id}>
//                     <td>
//                       <User size={15} />
//                       <span>{s.name}</span>
//                     </td>
//                     <td>{s.class_name}</td>
//                     <td>{s.division || "—"}</td>
//                     <td>{currency(t.total)}</td>
//                     <td style={{ color: "#2bd66f", fontWeight: 700 }}>{currency(t.paid)}</td>
//                     <td style={{ color: "#ff4d6d", fontWeight: 700 }}>{currency(t.balance)}</td>
//                     <td>
//                       <span className={`status-badge status-${status}`}>
//                         {status === "paid" ? "✓ Paid" : status === "unpaid" ? "✕ Unpaid" : "⏳ Partial"}
//                       </span>
//                     </td>
//                   </tr>
//                 );
//               })}
//               {!filtered.length && (
//                 <tr><td colSpan="7" className="empty-state">No records found</td></tr>
//               )}
//             </tbody>
//           </table>
//         </div>

//         {/* Charts */}
//         <div className="charts-row">
//           {/* Monthly */}
//           <div className="chart-box">
//             <h4 className="chart-title">📅 Monthly Fee Collection</h4>
//             <div className="mini-bar-chart">
//               {months.map((m, i) => (
//                 <div key={m} className="mini-bar-col">
//                   <div className="mini-bar-fill" style={{ height: `${(monthVals[i] / maxMonth) * 72}px`, background: "linear-gradient(180deg,#ffb31a,#ff9f0f)" }} />
//                   <div className="mini-bar-label">{m}</div>
//                 </div>
//               ))}
//             </div>
//           </div>

//           {/* Class-wise */}
//           <div className="chart-box">
//             <h4 className="chart-title">🏫 Class-wise Collection</h4>
//             <div className="mini-bar-chart">
//               {classes.map((c, i) => (
//                 <div key={c.id} className="mini-bar-col">
//                   <div className="mini-bar-fill" style={{ height: `${(classVals[i] / maxClass) * 72}px`, background: "linear-gradient(180deg,#5ec2ff,#4ab3f0)" }} />
//                   <div className="mini-bar-label">{c.class_name.replace(" Class", "")}</div>
//                 </div>
//               ))}
//             </div>
//           </div>

//           {/* Pending donut */}
//           <div className="chart-box">
//             <h4 className="chart-title">⏳ Pending Fee Analysis</h4>
//             <div style={{ display: "flex", alignItems: "center", gap: 20, height: 88 }}>
//               <DonutChart paid={summary.paid} total={summary.total} />
//               <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
//                 <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
//                   <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#ffb31a", display: "inline-block" }} />
//                   Paid {currency(summary.paid)}
//                 </div>
//                 <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
//                   <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#ff4d6d", display: "inline-block" }} />
//                   Pending {currency(summary.balance)}
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* Fee type breakdown */}
//           <div className="chart-box">
//             <h4 className="chart-title">💰 Fee Type Breakdown</h4>
//             <div className="mini-bar-chart">
//               {feeTypes.map((t, i) => (
//                 <div key={t} className="mini-bar-col">
//                   <div className="mini-bar-fill" style={{ height: `${(feeTypeTotals[i] / maxFee) * 72}px`, background: feeColors[i] }} />
//                   <div className="mini-bar-label">{feeLabels[i]}</div>
//                 </div>
//               ))}
//             </div>
//           </div>
//         </div>
//       </Panel>
//     </section>
//   );
// }

// function SummaryCard({ icon, label, value, sub, color }) {
//   return (
//     <div className="report-card">
//       <div className="report-card-icon">{icon}</div>
//       <div className="report-card-label">{label}</div>
//       <div className="report-card-value" style={{ color }}>{value}</div>
//       <div className="report-card-sub">{sub}</div>
//     </div>
//   );
// }

// function DonutChart({ paid, total }) {
//   const pct = total > 0 ? (paid / total) * 100 : 0;
//   const r = 28;
//   const circ = 2 * Math.PI * r;
//   const dash = (pct / 100) * circ;
//   return (
//     <svg width="72" height="72" viewBox="0 0 72 72">
//       <circle cx="36" cy="36" r={r} fill="none" stroke="rgba(141,165,202,0.15)" strokeWidth="6" />
//       <circle cx="36" cy="36" r={r} fill="none" stroke="#ffb31a" strokeWidth="6"
//         strokeDasharray={`${dash} ${circ - dash}`} strokeDashoffset={circ * 0.25} strokeLinecap="round" />
//       <text x="36" y="40" textAnchor="middle" fill="#ffb31a" fontSize="12" fontWeight="800">
//         {Math.round(pct)}%
//       </text>
//     </svg>
//   );
// }

// // ─── PaymentsPage ──────────────────────────────────────────────────────────────
// function PaymentsPage({ students, payments, onPaymentsChange, onStudentsChange }) {
//   const [paySearch, setPaySearch] = useState("");
//   const [selectedStudent, setSelectedStudent] = useState(null);
//   const [amount, setAmount] = useState("");
//   const [payDate, setPayDate] = useState(new Date().toISOString().split("T")[0]);
//   const [payMethod, setPayMethod] = useState("Cash");
//   const [payFeeType, setPayFeeType] = useState("tuition");
//   const [editPayment, setEditPayment] = useState(null);
//   const [histSearch, setHistSearch] = useState("");
//   const [saving, setSaving] = useState(false);

//   // Load all payments from MongoDB on mount
//   useEffect(() => {
//     api.getPayments()
//       .then((data) => { if (data?.length) onPaymentsChange(data); })
//       .catch(() => {});
//   }, []);

//   const searchResults = paySearch.length >= 1
//     ? students.filter(
//         (s) =>
//           s.name.toLowerCase().includes(paySearch.toLowerCase()) ||
//           s.roll_number.includes(paySearch) ||
//           s.phone.includes(paySearch)
//       )
//     : [];

//   const s = selectedStudent;
//   const totals = s ? studentTotals(s) : null;

//   function selectStudent(student) {
//     setSelectedStudent(student);
//     setPaySearch("");
//   }

//   async function recordPayment(isFull) {
//     if (!s || saving) return;
//     const fee = s.fees?.[payFeeType] || { total: 0, paid: 0, balance: 0 };
//     const maxPay = fee.balance ?? Math.max(fee.total - fee.paid, 0);
//     const actualAmt = isFull ? maxPay : Math.min(Number(amount), maxPay);
//     if (actualAmt <= 0) { alert("No pending balance for this fee type."); return; }
//     if (!isFull && (!amount || Number(amount) <= 0)) { alert("Enter a valid amount."); return; }

//     setSaving(true);
//     const feeLabel = { tuition: "Tuition Fee", books: "Books Fee", dress: "Dress Fee", bus: "Bus Fee" };
//     const paymentPayload = {
//       studentId: s.id,
//       studentName: s.name,
//       class_name: s.class_name,
//       division: s.division || "",
//       roll_number: s.roll_number,
//       date: payDate,
//       feeType: payFeeType,
//       feeLabel: feeLabel[payFeeType],
//       amount: actualAmt,
//       method: payMethod,
//     };

//     try {
//       // 1. Save payment to MongoDB
//       const saved = await api.createPayment(paymentPayload);

//       // 2. Update student fees in MongoDB
//       const updatedFees = {
//         ...s.fees,
//         [payFeeType]: {
//           ...s.fees[payFeeType],
//           paid: numberValue(s.fees[payFeeType].paid) + actualAmt,
//           balance: Math.max((s.fees[payFeeType].balance ?? 0) - actualAmt, 0),
//         },
//       };
//       const updatedStudent = { ...s, fees: updatedFees };
//       await api.updateStudent(s.id, { fees: updatedFees });

//       // 3. Update UI
//       onStudentsChange((cur) => cur.map((x) => (x.id === s.id ? updatedStudent : x)));
//       setSelectedStudent(updatedStudent);
//       onPaymentsChange((cur) => [{ ...saved, id: saved.id || saved._id }, ...cur]);
//       setAmount("");
//     } catch (err) {
//       alert("Payment failed: " + err.message);
//     } finally {
//       setSaving(false);
//     }
//   }

//   async function deletePayment(id) {
//     if (!window.confirm("Delete this payment record?")) return;
//     try {
//       await api.deletePayment(id);
//       onPaymentsChange((cur) => cur.filter((p) => p.id !== id));
//     } catch (err) {
//       alert("Failed to delete: " + err.message);
//     }
//   }

//   const filteredHistory = payments.filter(
//     (p) =>
//       !histSearch ||
//       p.studentName.toLowerCase().includes(histSearch.toLowerCase()) ||
//       p.id.includes(histSearch.toUpperCase())
//   );

//   return (
//     <section className="content-grid">
//       <Panel>
//         <SectionTitle number="" title="Payments" />

//         {/* Student Search */}
//         <div className="pay-search-box">
//           <div style={{ fontWeight: 700, color: "#8b9ab0", fontSize: 13, marginBottom: 10, textTransform: "uppercase" }}>
//             Find Student
//           </div>
//           <div className="search-box" style={{ maxWidth: 400, marginBottom: 10 }}>
//             <input
//               value={paySearch}
//               onChange={(e) => setPaySearch(e.target.value)}
//               placeholder="Search by name, roll number or phone..."
//             />
//             <Search size={17} />
//           </div>
//           {searchResults.length > 0 && (
//             <table style={{ marginTop: 8 }}>
//               <thead>
//                 <tr><th>Name</th><th>Class</th><th>Roll No.</th><th>Phone</th><th></th></tr>
//               </thead>
//               <tbody>
//                 {searchResults.map((stu) => (
//                   <tr key={stu.id}>
//                     <td><User size={15} />{stu.name}</td>
//                     <td>{stu.class_name}</td>
//                     <td>{stu.roll_number}</td>
//                     <td>{stu.phone}</td>
//                     <td>
//                       <button className="primary-button" style={{ minWidth: 0, padding: "0 14px", minHeight: 32, fontSize: 13 }} onClick={() => selectStudent(stu)}>
//                         Select
//                       </button>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           )}
//         </div>

//         {/* Selected Student Card */}
//         {s && (
//           <div className="pay-student-card">
//             <div className="pay-student-header">
//               <div>
//                 <span className="pay-student-name">{s.name}</span>
//                 <span className="pay-student-meta">{s.class_name} &bull; Roll: {s.roll_number} &bull; {s.phone}</span>
//               </div>
//               <button className="close-button" onClick={() => setSelectedStudent(null)}><X size={18} /></button>
//             </div>

//             {/* Fee summary tiles */}
//             <div className="pay-fee-tiles">
//               <div className="pay-tile" style={{ borderColor: "rgba(255,179,26,0.3)" }}>
//                 <span>Total Fee</span>
//                 <strong style={{ color: "#fff" }}>{currency(totals.total)}</strong>
//               </div>
//               <div className="pay-tile" style={{ borderColor: "rgba(43,214,111,0.3)" }}>
//                 <span>Paid</span>
//                 <strong style={{ color: "#2bd66f" }}>{currency(totals.paid)}</strong>
//               </div>
//               <div className="pay-tile" style={{ borderColor: "rgba(255,77,109,0.3)" }}>
//                 <span>Pending</span>
//                 <strong style={{ color: "#ff4d6d" }}>{currency(totals.balance)}</strong>
//               </div>
//               <div className="pay-tile" style={{ borderColor: "rgba(255,179,26,0.3)" }}>
//                 <span>Collection</span>
//                 <strong style={{ color: "#ffb31a" }}>
//                   {totals.total > 0 ? ((totals.paid / totals.total) * 100).toFixed(1) : 0}%
//                 </strong>
//               </div>
//             </div>

//             {/* Per-fee-type detail */}
//             <div className="pay-fee-rows">
//               {["tuition", "books", "dress", "bus"].map((type) => {
//                 const f = s.fees?.[type] || { total: 0, paid: 0, balance: 0 };
//                 const bal = f.balance ?? Math.max(f.total - f.paid, 0);
//                 return (
//                   <div key={type} className="pay-fee-row-item">
//                     <span className="pay-fee-type-label">{type.charAt(0).toUpperCase() + type.slice(1)}</span>
//                     <span>Total: <b>{currency(f.total)}</b></span>
//                     <span>Paid: <b style={{ color: "#2bd66f" }}>{currency(f.paid)}</b></span>
//                     <span>Balance: <b style={{ color: "#ff4d6d" }}>{currency(bal)}</b></span>
//                     <div className="pay-mini-bar">
//                       <div className="pay-mini-fill" style={{ width: f.total > 0 ? `${(f.paid / f.total) * 100}%` : "0%" }} />
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>

//             {/* Record Payment */}
//             <div className="pay-record-section">
//               <div style={{ fontWeight: 700, color: "#8b9ab0", fontSize: 13, marginBottom: 12, textTransform: "uppercase" }}>
//                 Record Payment
//               </div>
//               <div className="pay-record-grid">
//                 <Field label="Fee Type">
//                   <select value={payFeeType} onChange={(e) => setPayFeeType(e.target.value)}>
//                     <option value="tuition">Tuition Fee</option>
//                     <option value="books">Books Fee</option>
//                     <option value="dress">Dress Fee</option>
//                     <option value="bus">Bus Fee</option>
//                   </select>
//                 </Field>
//                 <Field label="Amount Paid (₹)">
//                   <input type="number" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" />
//                 </Field>
//                 <Field label="Payment Date">
//                   <input type="date" value={payDate} onChange={(e) => setPayDate(e.target.value)} />
//                 </Field>
//                 <Field label="Payment Method">
//                   <select value={payMethod} onChange={(e) => setPayMethod(e.target.value)}>
//                     <option>Cash</option>
//                     <option>UPI</option>
//                     <option>Cheque</option>
//                     <option>Bank Transfer</option>
//                   </select>
//                 </Field>
//               </div>
//               <div className="form-actions" style={{ marginTop: 14 }}>
//                 <button className="modal-cancel-btn" onClick={() => recordPayment(false)} disabled={saving}>
//                   <CreditCard size={15} /> {saving ? "Saving..." : "Partial Payment"}
//                 </button>
//                 <button className="primary-button" onClick={() => recordPayment(true)} disabled={saving}>
//                   <CheckCircle size={15} /> {saving ? "Saving..." : "Full Payment"}
//                 </button>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Payment History */}
//         <div style={{ marginTop: 24 }}>
//           <div className="students-header" style={{ marginBottom: 14 }}>
//             <h3 style={{ margin: 0, fontSize: 16, textTransform: "uppercase", color: "#fff" }}>Payment History</h3>
//             <div className="search-box" style={{ width: 240 }}>
//               <input value={histSearch} onChange={(e) => setHistSearch(e.target.value)} placeholder="Search receipt/student..." />
//               <Search size={17} />
//             </div>
//           </div>
//           <table>
//             <thead>
//               <tr>
//                 <th>Receipt No.</th>
//                 <th>Student</th>
//                 <th>Class</th>
//                 <th>Date</th>
//                 <th>Fee Type</th>
//                 <th>Amount</th>
//                 <th>Method</th>
//                 <th>Actions</th>
//               </tr>
//             </thead>
//             <tbody>
//               {filteredHistory.map((p) => (
//                 <tr key={p.id}>
//                   <td>
//                     <span style={{ fontFamily: "monospace", color: "#5ec2ff", fontSize: 13 }}>{p.id}</span>
//                   </td>
//                   <td>{p.studentName}</td>
//                   <td>{p.class_name}</td>
//                   <td>{p.date}</td>
//                   <td>{p.feeLabel}</td>
//                   <td style={{ color: "#2bd66f", fontWeight: 700 }}>{currency(p.amount)}</td>
//                   <td>
//                     <span className={`status-badge ${p.method === "Cash" ? "status-paid" : "status-partial"}`}>{p.method}</span>
//                   </td>
//                   <td>
//                     <div className="student-actions">
//                       <button className="action-btn edit-btn" onClick={() => setEditPayment(p)}><Pencil size={13} />Edit</button>
//                       <button className="action-btn view-btn" onClick={() => alert(`Receipt ${p.id}\n${p.studentName} | ${p.feeLabel}\n₹${p.amount} via ${p.method} on ${p.date}`)}><Printer size={13} />Print</button>
//                       <button className="action-btn delete-btn" onClick={() => deletePayment(p.id)}><Trash2 size={13} />Del</button>
//                     </div>
//                   </td>
//                 </tr>
//               ))}
//               {!filteredHistory.length && (
//                 <tr><td colSpan="8" className="empty-state">No payments recorded yet</td></tr>
//               )}
//             </tbody>
//           </table>
//         </div>
//       </Panel>

//       {editPayment && (
//         <EditPaymentModal
//           payment={editPayment}
//           onClose={() => setEditPayment(null)}
//           onSave={async (updated) => {
//             try {
//               await api.updatePayment(updated.id, {
//                 amount: updated.amount,
//                 date: updated.date,
//                 method: updated.method,
//               });
//               onPaymentsChange((cur) => cur.map((p) => (p.id === updated.id ? updated : p)));
//             } catch (err) {
//               alert("Failed to update payment: " + err.message);
//             }
//             setEditPayment(null);
//           }}
//         />
//       )}
//     </section>
//   );
// }

// function EditPaymentModal({ payment, onClose, onSave }) {
//   const [form, setForm] = useState({ ...payment });
//   return (
//     <div className="modal-overlay">
//       <div className="modal-box" style={{ maxWidth: 500 }}>
//         <div className="modal-header">
//           <h3>Edit Payment — {payment.id}</h3>
//           <button className="close-button" onClick={onClose}><X size={20} /></button>
//         </div>
//         <div className="modal-form-grid">
//           <Field label="Amount (₹)">
//             <input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} />
//           </Field>
//           <Field label="Date">
//             <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
//           </Field>
//           <Field label="Method">
//             <select value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })}>
//               <option>Cash</option><option>UPI</option><option>Cheque</option><option>Bank Transfer</option>
//             </select>
//           </Field>
//         </div>
//         <div className="form-actions">
//           <button className="modal-cancel-btn" onClick={onClose}>Cancel</button>
//           <button className="primary-button" onClick={() => onSave(form)}><Save size={15} />Save</button>
//         </div>
//       </div>
//     </div>
//   );
// }

// // ─── EditStudentModal ─────────────────────────────────────────────────────────
// function EditStudentModal({ student, classes, onClose, onSave }) {
//   const [form, setForm] = useState({
//     ...student,
//     fees: {
//       tuition: { total: student.fees.tuition?.total ?? "", paid: student.fees.tuition?.paid ?? "" },
//       books: { total: student.fees.books?.total ?? "", paid: student.fees.books?.paid ?? "" },
//       dress: { total: student.fees.dress?.total ?? "", paid: student.fees.dress?.paid ?? "" },
//       bus: { total: student.fees.bus?.total ?? "", paid: student.fees.bus?.paid ?? "" },
//     },
//   });
//   const formFees = useMemo(() => withBalances(form.fees), [form.fees]);

//   function updateFee(type, field, value) {
//     setForm((cur) => ({ ...cur, fees: { ...cur.fees, [type]: { ...cur.fees[type], [field]: value } } }));
//   }

//   return (
//     <div className="modal-overlay">
//       <div className="modal-box">
//         <div className="modal-header">
//           <h3>Edit Student — {student.name}</h3>
//           <button className="close-button" onClick={onClose}><X size={20} /></button>
//         </div>
//         <form onSubmit={(e) => { e.preventDefault(); onSave({ ...form, fees: formFees }); }}>
//           <div className="form-grid modal-form-grid">
//             <Field label="Student Name"><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></Field>
//             <Field label="Class">
//               <select value={form.class_name} onChange={(e) => setForm({ ...form, class_name: e.target.value })}>
//                 {classes.map((item) => <option key={item.id || item.class_name} value={item.class_name}>{item.class_name}</option>)}
//               </select>
//             </Field>
//             <Field label="Division"><input value={form.division || ""} onChange={(e) => setForm({ ...form, division: e.target.value })} /></Field>
//             <Field label="Phone"><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required /></Field>
//             <Field label="Roll Number"><input value={form.roll_number} onChange={(e) => setForm({ ...form, roll_number: e.target.value })} required /></Field>
//           </div>
//           <h3 className="fee-heading">Fee Details</h3>
//           <div className="fee-grid">
//             {["tuition", "books", "dress", "bus"].map((type) => (
//               <FeeEditor key={type} title={`${type.charAt(0).toUpperCase() + type.slice(1)} Fee`} fee={form.fees[type]} balance={formFees[type].balance} onChange={(f, v) => updateFee(type, f, v)} />
//             ))}
//           </div>
//           <div className="form-actions" style={{ marginTop: 18 }}>
//             <button type="button" className="modal-cancel-btn" onClick={onClose}>Cancel</button>
//             <button type="submit" className="primary-button">Save Changes</button>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// }

// // ─── ViewStudentModal ──────────────────────────────────────────────────────────
// function ViewStudentModal({ student, onClose }) {
//   const feeRows = [
//     { key: "tuition", label: "Tuition Fee", icon: GraduationCap },
//     { key: "books", label: "Books Fee", icon: BookOpen },
//     { key: "dress", label: "Dress Fee", icon: Shirt },
//     { key: "bus", label: "Bus Fee", icon: Bus },
//   ];
//   return (
//     <div className="modal-overlay">
//       <div className="modal-box">
//         <div className="modal-header">
//           <h3>Student Info — {student.name}</h3>
//           <button className="close-button" onClick={onClose}><X size={20} /></button>
//         </div>
//         <div className="view-info-grid">
//           <div className="view-info-item"><span>Name</span><b>{student.name}</b></div>
//           <div className="view-info-item"><span>Class</span><b>{student.class_name}</b></div>
//           <div className="view-info-item"><span>Division</span><b>{student.division || "—"}</b></div>
//           <div className="view-info-item"><span>Roll Number</span><b>{student.roll_number}</b></div>
//           <div className="view-info-item"><span>Phone</span><b>{student.phone}</b></div>
//         </div>
//         <h3 className="fee-heading" style={{ marginTop: 18 }}>Fee Details</h3>
//         {feeRows.map((row) => {
//           const Icon = row.icon;
//           const fee = student.fees?.[row.key] || { total: 0, paid: 0, balance: 0 };
//           return (
//             <div className="fee-row" key={row.key}>
//               <div className={`fee-icon ${row.key}`}><Icon size={24} /></div>
//               <div><strong>{row.label}</strong><span>Total Fee</span><b>{currency(fee.total)}</b></div>
//               <div><span>Paid Fee</span><b>{currency(fee.paid)}</b></div>
//               <div><span>Balance</span><b className="gold">{currency(fee.balance)}</b></div>
//             </div>
//           );
//         })}
//         <div className="form-actions" style={{ marginTop: 14 }}>
//           <button className="modal-cancel-btn" onClick={onClose}>Close</button>
//         </div>
//       </div>
//     </div>
//   );
// }

// // ─── Sidebar ──────────────────────────────────────────────────────────────────
// function Sidebar({ activeNav, onNavigate }) {
//   return (
//     <aside className="sidebar">
//       <div className="brand">
//         <GraduationCap size={38} />
//         <div>
//           <strong>JEEVANA SAI VIDYALAYA</strong>
//           <span>School Fee Management</span>
//         </div>
//       </div>
//       <nav className="sidebar-nav">
//         {navGroups.map((group) => (
//           <div className="nav-group" key={group.label}>
//             <p>{group.label}</p>
//             {group.items.map((item) => {
//               const Icon = item.icon;
//               return (
//                 <button
//                   key={item.label}
//                   className={activeNav === item.label ? "active" : ""}
//                   onClick={() => onNavigate(item.label)}
//                 >
//                   <Icon size={20} />
//                   {item.label}
//                 </button>
//               );
//             })}
//           </div>
//         ))}
//       </nav>
//       <div className="quote-box">
//         <GraduationCap size={24} style={{ flexShrink: 0 }} />
//         <span>Education is the key to success</span>
//       </div>
//     </aside>
//   );
// }

// // ─── Topbar ───────────────────────────────────────────────────────────────────
// function Topbar() {
//   return (
//     <header className="topbar">
//       <button className="menu-button" aria-label="Open navigation"><Menu size={24} /></button>
//       <div className="admin-area">
//         <button className="bell-button" aria-label="Notifications">
//           <Bell size={22} />
//           <span>3</span>
//         </button>
//         <div className="avatar">AU</div>
//         <div className="admin-copy">
//           <strong>Admin User</strong>
//           <span>Administrator</span>
//         </div>
//         <ChevronDown size={17} />
//       </div>
//     </header>
//   );
// }

// // ─── Shared UI ────────────────────────────────────────────────────────────────
// const Panel = React.forwardRef(function Panel({ children, className = "" }, ref) {
//   return <section ref={ref} className={`panel ${className}`}>{children}</section>;
// });

// function SectionTitle({ number, title }) {
//   return (
//     <div className="section-title">
//       <h2>{number ? `${number}. ` : ""}{title}</h2>
//       <span />
//     </div>
//   );
// }

// function Field({ label, children }) {
//   return (
//     <label className="field">
//       <span>{label}</span>
//       {children}
//     </label>
//   );
// }

// function FeeEditor({ title, fee, balance, onChange }) {
//   return (
//     <div className="fee-card">
//       <h4>{title}</h4>
//       <div className="fee-inputs">
//         <Field label="Total Fee (₹)">
//           <input type="number" min="0" value={fee.total} onChange={(e) => onChange("total", e.target.value)} placeholder="0.00" />
//         </Field>
//         <Field label="Paid Fee (₹)">
//           <input type="number" min="0" value={fee.paid} onChange={(e) => onChange("paid", e.target.value)} placeholder="0.00" />
//         </Field>
//       </div>
//       <p>Balance: <strong>{currency(balance)}</strong></p>
//     </div>
//   );
// }

// function FeeDetails({ student, onClose, onReceipt }) {
//   const feeRows = [
//     { key: "tuition", label: "Tuition Fee", icon: GraduationCap },
//     { key: "books", label: "Books Fee", icon: BookOpen },
//     { key: "dress", label: "Dress Fee", icon: Shirt },
//     { key: "bus", label: "Bus Fee", icon: Bus },
//   ];
//   const totals = studentTotals(student);
//   return (
//     <aside className="fee-details">
//       <div className="modal-header">
//         <h3>Fee Details - {student.name}</h3>
//         <button className="close-button" onClick={onClose}><X size={20} /></button>
//       </div>
//       {feeRows.map((row) => {
//         const Icon = row.icon;
//         const fee = student.fees?.[row.key] || { total: 0, paid: 0, balance: 0 };
//         return (
//           <div className="fee-row" key={row.key}>
//             <div className={`fee-icon ${row.key}`}><Icon size={24} /></div>
//             <div><strong>{row.label}</strong><span>Total Fee</span><b>{currency(fee.total)}</b></div>
//             <div><span>Paid Fee</span><b>{currency(fee.paid)}</b></div>
//             <div><span>Balance</span><b className="gold">{currency(fee.balance)}</b></div>
//           </div>
//         );
//       })}
//       <div className="totals-row">
//         <div><span>Total Fee</span><strong>{currency(totals.total)}</strong></div>
//         <div><span>Total Paid</span><strong>{currency(totals.paid)}</strong></div>
//         <div><span>Total Balance</span><strong>{currency(totals.balance)}</strong></div>
//       </div>
//       <div className="modal-actions">
//         <button className="primary-button" style={{ width: "100%" }} onClick={() => onReceipt(student, true)}>
//           <Printer size={15} /> Print
//         </button>
//       </div>
//     </aside>
//   );
// }

// function ReceiptPreview({ student, onClose, onPrint }) {
//   return (
//     <div className="receipt-overlay">
//       <div className="receipt-toolbar">
//         <strong>Fees Receipt</strong>
//         <div>
//           <button onClick={onPrint}><Printer size={18} />Print / Save PDF</button>
//           <button onClick={onClose}><X size={18} />Close</button>
//         </div>
//       </div>
//       <FeeReceipt student={student} />
//     </div>
//   );
// }

// function FeeReceipt({ student }) {
//   const feeRows = receiptParticulars.map((item) => ({
//     label: item.label,
//     fee: student.fees?.[item.key] || { total: 0, paid: 0, balance: 0 },
//   }));
//   const totals = feeRows.reduce(
//     (acc, row) => { acc.total += row.fee.total; acc.paid += row.fee.paid; acc.balance += row.fee.balance; return acc; },
//     { total: 0, paid: 0, balance: 0 }
//   );
//   const today = new Date().toLocaleDateString("en-GB").replaceAll("/", "-");
//   const receiptNo = student.id?.startsWith("demo") ? "1" : student.id?.slice(-5).toUpperCase();
//   const standard = student.class_name?.replace(" Class", "") || student.class_name;

//   return (
//     <section className="receipt-print-area">
//       <div className="receipt-paper">
//         <header className="receipt-head">
//           <div className="receipt-logo">
//             <span>FZ</span>
//             <small>School</small>
//           </div>
//           <div className="school-copy">
//             <h1>{schoolInfo.name}</h1>
//             <h2>{schoolInfo.subtitle}</h2>
//             <p>{schoolInfo.address}</p>
//             <p>Phone No. : {schoolInfo.phone}</p>
//           </div>
//         </header>
//         <div className="receipt-meta">
//           <span><b>Receipt No. :</b> {receiptNo || "1"}</span>
//           <span><b>DATE:</b> {today}</span>
//           <span><b>GR No.</b> {student.roll_number}</span>
//         </div>
//         <div className="receipt-student">
//           <span><b>Name :</b> {student.name}</span>
//           <span><b>Std. :</b> {standard}</span>
//           <span><b>Div. :</b> {student.division || "—"}</span>
//         </div>
//         <div className="receipt-months">
//           <span><b>Fee For Month(s)</b> Apr May Jun</span>
//           <span><b>Old Balance</b> 0</span>
//         </div>
//         <table className="receipt-table">
//           <colgroup>
//             <col className="sr-col" />
//             <col className="particular-col" />
//             <col className="amount-col" />
//             <col className="pending-col" />
//           </colgroup>
//           <thead>
//             <tr><th>Sr.</th><th>Particulars</th><th>Amount</th><th>Pending Amount</th></tr>
//           </thead>
//           <tbody>
//             {feeRows.map((row, index) => (
//               <tr key={row.label}>
//                 <td>{index + 1}</td>
//                 <td>{row.label}</td>
//                 <td>{plainCurrency(row.fee.total)}</td>
//                 <td>{plainCurrency(row.fee.balance)}</td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//         <div className="receipt-summary">
//           <div>
//             <p><b>Payment By :</b></p>
//             <p className="receipt-date">{new Date().toLocaleDateString("en-US")}</p>
//           </div>
//           <div>
//             <p>Total Amount&nbsp;&nbsp; Rs. <b>{plainCurrency(totals.total)}</b></p>
//             <p><b>Fees Paid Amount</b> <b>{plainCurrency(totals.paid)}</b></p>
//             <p>Fees Balance Amount <u>{plainCurrency(totals.balance)}</u></p>
//           </div>
//         </div>
//         <footer className="receipt-footer">
//           <p><b>Remarks :</b> test</p>
//           <div>
//             <span>Fees/Amount once paid will not be refundable or transferable.</span>
//             <span className="hm-signature">
//               <img
//                 src="/assets/hm-signature-clean.png"
//                 alt="Head Mistress signature"
//                 onError={(e) => {
//                   // If the signature file 404s, show a blank space
//                   // instead of a broken-image icon (keeps print clean)
//                   e.target.style.visibility = "hidden";
//                 }}
//               />
//               <b>Signature of HM</b>
//             </span>
//           </div>
//         </footer>
//       </div>
//     </section>
//   );
// }

// createRoot(document.getElementById("root")).render(<App />);