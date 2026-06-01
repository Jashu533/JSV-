import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Bell,
  BookOpen,
  Bus,
  ChevronDown,
  ChevronRight,
  Download,
  GraduationCap,
  Home,
  Menu,
  Pencil,
  Printer,
  ReceiptText,
  Search,
  Settings,
  Shirt,
  Trash2,
  User,
  UserPlus,
  Users,
  WalletCards,
  X,
} from "lucide-react";
import { api } from "./api";
import "./styles.css";

const fallbackClasses = [
  { id: "1", class_name: "1st Class", teacher: "Mrs. Sarah Johnson" },
  { id: "2", class_name: "2nd Class", teacher: "Mr. Michael Brown" },
  { id: "3", class_name: "3rd Class", teacher: "Mrs. Emily Davis" },
  { id: "4", class_name: "4th Class", teacher: "Mr. David Wilson" },
  { id: "5", class_name: "5th Class", teacher: "Mrs. Jessica Taylor" },
];

const schoolInfo = {
  name: "JEEVANA SAI VIDYALAYA SCHOOL",
  subtitle: "English Medium Lower Primary School",
  address: "Itagi Road, 3rd ward, Emmiganuru, Karnataka - 583113.",
  phone: "99160 19827",
};

const receiptParticulars = [
  { key: "tuition", label: "Tution Fees" },
  { key: "books", label: "Books Fees" },
  { key: "dress", label: "Dress Fees" },
  { key: "bus", label: "Bus Fees" },
];

const fallbackStudents = [
  {
    id: "demo-1",
    name: "John Smith",
    class_name: "2nd Class",
    division: "A",
    roll_number: "01",
    phone: "9876543210",
    fees: {
      tuition: { total: 10000, paid: 6000, balance: 4000 },
      books: { total: 2000, paid: 1000, balance: 1000 },
      dress: { total: 1500, paid: 500, balance: 1000 },
      bus: { total: 3000, paid: 1500, balance: 1500 },
    },
  }
];

const emptyForm = {
  name: "",
  class_name: "2nd Class",
  division: "",
  phone: "",
  roll_number: "",
  fees: {
    tuition: { total: "", paid: "" },
    books: { total: "", paid: "" },
    dress: { total: "", paid: "" },
    bus: { total: "", paid: "" },
  },
};

const navGroups = [
  {
    label: "MAIN",
    items: [
      { label: "Dashboard", icon: Home },
      { label: "Add Student", icon: UserPlus },
      { label: "Classes", icon: GraduationCap },
      { label: "Students", icon: Users },
    ],
  },
  {
    label: "REPORTS",
    items: [
      { label: "Fee Reports", icon: ReceiptText },
      { label: "Payments", icon: WalletCards },
      { label: "Download Bills", icon: Download },
    ],
  },
  {
    label: "SETTINGS",
    items: [
      { label: "Settings", icon: Settings },
      { label: "Users", icon: User },
    ],
  },
];

function currency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
}

function plainCurrency(value) {
  return Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
    minimumFractionDigits: Number(value || 0) % 1 === 0 ? 0 : 2,
  });
}

function numberValue(value) {
  return Number(value || 0);
}

function withBalances(fees) {
  return Object.fromEntries(
    Object.entries(fees).map(([key, fee]) => [
      key,
      {
        total: numberValue(fee.total),
        paid: numberValue(fee.paid),
        balance: Math.max(numberValue(fee.total) - numberValue(fee.paid), 0),
      },
    ]),
  );
}

function App() {
  const addStudentRef = useRef(null);
  const classesRef = useRef(null);
  const studentsRef = useRef(null);
  const [classes, setClasses] = useState(fallbackClasses);
  const [students, setStudents] = useState(fallbackStudents);
  const [selectedClass, setSelectedClass] = useState("2nd Class");
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [receiptStudent, setReceiptStudent] = useState(null);
  const [editStudent, setEditStudent] = useState(null);
  const [viewStudent, setViewStudent] = useState(null);
  const [activeNav, setActiveNav] = useState("Dashboard");
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api
      .getClasses()
      .then((data) => data.length && setClasses(data))
      .catch(() => setClasses(fallbackClasses));
  }, []);

  useEffect(() => {
    api
      .getStudents(selectedClass, search)
      .then((data) => {
        const nextStudents = data.length ? data : fallbackStudents.filter((s) => s.class_name === selectedClass);
        setStudents(nextStudents);
        setSelectedStudent(null);
      })
      .catch(() => {
        const nextStudents = fallbackStudents.filter(
          (s) =>
            s.class_name === selectedClass &&
            s.name.toLowerCase().includes(search.toLowerCase()),
        );
        setStudents(nextStudents);
        setSelectedStudent(null);
      });
  }, [selectedClass, search]);

  const formFees = useMemo(() => withBalances(form.fees), [form.fees]);

  const visibleStudents = students.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase()),
  );

  function updateFee(type, field, value) {
    setForm((current) => ({
      ...current,
      fees: {
        ...current.fees,
        [type]: { ...current.fees[type], [field]: value },
      },
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    const payload = { ...form, fees: formFees };
    try {
      const created = await api.createStudent(payload);
      if (created.class_name === selectedClass) {
        setStudents((current) => [created, ...current.filter((s) => !s.id?.startsWith("demo-"))]);
      }
      setForm({ ...emptyForm, class_name: form.class_name });
      setMessage("Student added successfully.");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleEditSave(updatedStudent) {
    try {
      const saved = await api.updateStudent(updatedStudent.id, updatedStudent);
      setStudents((current) => current.map((s) => (s.id === saved.id ? saved : s)));
      if (selectedStudent?.id === saved.id) setSelectedStudent(saved);
      setEditStudent(null);
    } catch {
      setStudents((current) => current.map((s) => (s.id === updatedStudent.id ? updatedStudent : s)));
      if (selectedStudent?.id === updatedStudent.id) setSelectedStudent(updatedStudent);
      setEditStudent(null);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete this student?")) return;
    try {
      await api.deleteStudent(id);
      setStudents((current) => current.filter((s) => s.id !== id));
      if (selectedStudent?.id === id) setSelectedStudent(null);
    } catch (error) {
      alert("Failed to delete student. Please try again.");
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
    const copy = {
      "Fee Reports": "Fee report totals are shown in each student fee panel.",
      Payments: "Payments will use the same student fee records.",
      "Download Bills": selectedStudent ? "Receipt is ready. Use Print / Save PDF from the receipt window." : "Select a student first.",
      Settings: "Settings screen is ready for future configuration.",
      Users: "Users screen is ready for admin account management.",
    };
    if (label === "Download Bills" && selectedStudent) openReceipt(selectedStudent);
    setNotice(copy[label] || "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openReceipt(student, printNow = false) {
    setReceiptStudent(student);
    if (printNow) {
      window.setTimeout(() => {
        window.print();
        setReceiptStudent(null);
      }, 120);
    }
  }

  return (
    <div className="app-shell">
      <Sidebar activeNav={activeNav} onNavigate={handleNav} />
      <main className="main-area">
        <Topbar />
        <section className="content-grid">
          {notice && (
            <div className="notice-bar">
              <span>{notice}</span>
              <button onClick={() => setNotice("")}>Dismiss</button>
            </div>
          )}

          <Panel className="student-panel" ref={addStudentRef}>
            <SectionTitle number="1" title="Add New Student" />
            <form onSubmit={handleSubmit} className="student-form">
              <div className="form-grid">
                <Field label="Student Name">
                  <input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Enter full name"
                    required
                  />
                </Field>
                <Field label="Class">
                  <select
                    value={form.class_name}
                    onChange={(e) => setForm({ ...form, class_name: e.target.value })}
                  >
                    {classes.map((item) => (
                      <option key={item.id || item.class_name} value={item.class_name}>
                        {item.class_name}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Division">
                  <input
                    value={form.division}
                    onChange={(e) => setForm({ ...form, division: e.target.value })}
                    placeholder="e.g. A, B, C"
                    required
                  />
                </Field>
                <Field label="Phone Number">
                  <input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="Enter phone number"
                    required
                  />
                </Field>
                <Field label="Roll Number">
                  <input
                    value={form.roll_number}
                    onChange={(e) => setForm({ ...form, roll_number: e.target.value })}
                    placeholder="Enter roll number"
                    required
                  />
                </Field>
              </div>

              <h3 className="fee-heading">Fee Details</h3>
              <div className="fee-grid">
                <FeeEditor
                  title="Tuition Fee"
                  fee={form.fees.tuition}
                  balance={formFees.tuition.balance}
                  onChange={(field, value) => updateFee("tuition", field, value)}
                />
                <FeeEditor
                  title="Books Fee"
                  fee={form.fees.books}
                  balance={formFees.books.balance}
                  onChange={(field, value) => updateFee("books", field, value)}
                />
                <FeeEditor
                  title="Dress Fee"
                  fee={form.fees.dress}
                  balance={formFees.dress.balance}
                  onChange={(field, value) => updateFee("dress", field, value)}
                />
                <FeeEditor
                  title="Bus Fee"
                  fee={form.fees.bus}
                  balance={formFees.bus.balance}
                  onChange={(field, value) => updateFee("bus", field, value)}
                />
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

          <Panel ref={classesRef}>
            <SectionTitle number="2" title="Classes" />
            <div className="classes-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Class</th>
                    <th>Class Teacher</th>
                    <th></th>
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
                      <td>
                        <button className="icon-button" aria-label={`View ${item.class_name}`}>
                          <User size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>

          <Panel ref={studentsRef}>
            <div className="students-header">
              <SectionTitle number="3" title={`Students In ${selectedClass}`} />
              <label className="search-box">
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search student..."
                />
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
                        <button
                          className="action-btn edit-btn"
                          onClick={() => setEditStudent(student)}
                          aria-label="Edit student"
                        >
                          <Pencil size={14} />
                          Edit
                        </button>
                        <button
                          className="action-btn view-btn"
                          onClick={() => setViewStudent(student)}
                          aria-label="View student"
                        >
                          <User size={14} />
                          View
                        </button>
                        <button
                          className="action-btn delete-btn"
                          onClick={() => handleDelete(student.id)}
                          aria-label="Delete student"
                        >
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

        {selectedStudent && (
          <FeeDetails
            student={selectedStudent}
            onClose={() => setSelectedStudent(null)}
            onReceipt={openReceipt}
          />
        )}

        {receiptStudent && (
          <ReceiptPreview
            student={receiptStudent}
            onClose={() => setReceiptStudent(null)}
            onPrint={() => window.print()}
          />
        )}

        {editStudent && (
          <EditStudentModal
            student={editStudent}
            classes={classes}
            onClose={() => setEditStudent(null)}
            onSave={handleEditSave}
          />
        )}

        {viewStudent && (
          <ViewStudentModal
            student={viewStudent}
            onClose={() => setViewStudent(null)}
          />
        )}
      </main>
    </div>
  );
}

function EditStudentModal({ student, classes, onClose, onSave }) {
  const [form, setForm] = useState({
    ...student,
    fees: {
      tuition: { total: student.fees.tuition?.total ?? "", paid: student.fees.tuition?.paid ?? "" },
      books: { total: student.fees.books?.total ?? "", paid: student.fees.books?.paid ?? "" },
      dress: { total: student.fees.dress?.total ?? "", paid: student.fees.dress?.paid ?? "" },
      bus: { total: student.fees.bus?.total ?? "", paid: student.fees.bus?.paid ?? "" },
    },
  });

  const formFees = useMemo(() => withBalances(form.fees), [form.fees]);

  function updateFee(type, field, value) {
    setForm((current) => ({
      ...current,
      fees: { ...current.fees, [type]: { ...current.fees[type], [field]: value } },
    }));
  }

  function handleSave(e) {
    e.preventDefault();
    onSave({ ...form, fees: formFees });
  }

  return (
    <div className="modal-overlay">
      <div className="modal-box">
        <div className="modal-header">
          <h3>Edit Student — {student.name}</h3>
          <button className="close-button" onClick={onClose}><X size={20} /></button>
        </div>
        <form onSubmit={handleSave}>
          <div className="form-grid modal-form-grid">
            <Field label="Student Name">
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </Field>
            <Field label="Class">
              <select value={form.class_name} onChange={(e) => setForm({ ...form, class_name: e.target.value })}>
                {classes.map((item) => (
                  <option key={item.id || item.class_name} value={item.class_name}>{item.class_name}</option>
                ))}
              </select>
            </Field>
            <Field label="Division">
              <input value={form.division || ""} onChange={(e) => setForm({ ...form, division: e.target.value })} placeholder="e.g. A, B, C" />
            </Field>
            <Field label="Phone Number">
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
            </Field>
            <Field label="Roll Number">
              <input value={form.roll_number} onChange={(e) => setForm({ ...form, roll_number: e.target.value })} required />
            </Field>
          </div>
          <h3 className="fee-heading">Fee Details</h3>
          <div className="fee-grid">
            <FeeEditor title="Tuition Fee" fee={form.fees.tuition} balance={formFees.tuition.balance} onChange={(f, v) => updateFee("tuition", f, v)} />
            <FeeEditor title="Books Fee" fee={form.fees.books} balance={formFees.books.balance} onChange={(f, v) => updateFee("books", f, v)} />
            <FeeEditor title="Dress Fee" fee={form.fees.dress} balance={formFees.dress.balance} onChange={(f, v) => updateFee("dress", f, v)} />
            <FeeEditor title="Bus Fee" fee={form.fees.bus} balance={formFees.bus.balance} onChange={(f, v) => updateFee("bus", f, v)} />
          </div>
          <div className="form-actions" style={{ marginTop: "18px" }}>
            <button type="button" className="modal-cancel-btn" onClick={onClose}>Cancel</button>
            <button type="submit" className="primary-button">Save Changes</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ViewStudentModal({ student, onClose }) {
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
          <button className="close-button" onClick={onClose}><X size={20} /></button>
        </div>
        <div className="view-info-grid">
          <div className="view-info-item"><span>Name</span><b>{student.name}</b></div>
          <div className="view-info-item"><span>Class</span><b>{student.class_name}</b></div>
          <div className="view-info-item"><span>Division</span><b>{student.division || "—"}</b></div>
          <div className="view-info-item"><span>Roll Number</span><b>{student.roll_number}</b></div>
          <div className="view-info-item"><span>Phone</span><b>{student.phone}</b></div>
        </div>
        <h3 className="fee-heading" style={{ marginTop: "18px" }}>Fee Details</h3>
        {feeRows.map((row) => {
          const Icon = row.icon;
          const fee = student.fees?.[row.key] || { total: 0, paid: 0, balance: 0 };
          return (
            <div className="fee-row" key={row.key}>
              <div className={`fee-icon ${row.key}`}><Icon size={24} /></div>
              <div><strong>{row.label}</strong><span>Total Fee</span><b>{currency(fee.total)}</b></div>
              <div><span>Paid Fee</span><b>{currency(fee.paid)}</b></div>
              <div><span>Balance</span><b className="gold">{currency(fee.balance)}</b></div>
            </div>
          );
        })}
        <div className="form-actions" style={{ marginTop: "14px" }}>
          <button type="button" className="modal-cancel-btn" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

function Sidebar({ activeNav, onNavigate }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <GraduationCap size={42} />
        <div>
          <strong>JEEVANA SAI VIDYALAYA</strong>
          <span>School Fee Management</span>
        </div>
      </div>
      <nav>
        {navGroups.map((group) => (
          <div className="nav-group" key={group.label}>
            <p>{group.label}</p>
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  className={activeNav === item.label ? "active" : ""}
                  onClick={() => onNavigate(item.label)}
                >
                  <Icon size={21} />
                  {item.label}
                </button>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="quote-box">
        <GraduationCap size={28} />
        <span>Education is the key to success</span>
      </div>
    </aside>
  );
}

function Topbar() {
  return (
    <header className="topbar">
      <button className="menu-button" aria-label="Open navigation"><Menu size={25} /></button>
      <div className="admin-area">
        <button className="bell-button" aria-label="Notifications">
          <Bell size={23} />
          <span>3</span>
        </button>
        <div className="avatar">AU</div>
        <div className="admin-copy">
          <strong>Admin User</strong>
          <span>Administrator</span>
        </div>
        <ChevronDown size={18} />
      </div>
    </header>
  );
}

const Panel = React.forwardRef(function Panel({ children, className = "" }, ref) {
  return (
    <section ref={ref} className={`panel ${className}`}>
      {children}
    </section>
  );
});

function SectionTitle({ number, title }) {
  return (
    <div className="section-title">
      <h2>{number}. {title}</h2>
      <span />
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

function FeeEditor({ title, fee, balance, onChange }) {
  return (
    <div className="fee-card">
      <h4>{title}</h4>
      <div className="fee-inputs">
        <Field label="Total Fee (₹)">
          <input type="number" min="0" value={fee.total} onChange={(e) => onChange("total", e.target.value)} placeholder="0.00" />
        </Field>
        <Field label="Paid Fee (₹)">
          <input type="number" min="0" value={fee.paid} onChange={(e) => onChange("paid", e.target.value)} placeholder="0.00" />
        </Field>
      </div>
      <p>Balance: <strong>{currency(balance)}</strong></p>
    </div>
  );
}

function FeeDetails({ student, onClose, onReceipt }) {
  const feeRows = [
    { key: "tuition", label: "Tuition Fee", icon: GraduationCap },
    { key: "books", label: "Books Fee", icon: BookOpen },
    { key: "dress", label: "Dress Fee", icon: Shirt },
    { key: "bus", label: "Bus Fee", icon: Bus },
  ];

  const totals = feeRows.reduce(
    (acc, row) => {
      const fee = student.fees?.[row.key] || { total: 0, paid: 0, balance: 0 };
      acc.total += fee.total;
      acc.paid += fee.paid;
      acc.balance += fee.balance;
      return acc;
    },
    { total: 0, paid: 0, balance: 0 },
  );

  return (
    <aside className="fee-details">
      <div className="modal-header">
        <h3>Fee Details - {student.name}</h3>
        <button className="close-button" onClick={onClose} aria-label="Close fee details"><X size={20} /></button>
      </div>
      {feeRows.map((row) => {
        const Icon = row.icon;
        const fee = student.fees?.[row.key] || { total: 0, paid: 0, balance: 0 };
        return (
          <div className="fee-row" key={row.key}>
            <div className={`fee-icon ${row.key}`}><Icon size={24} /></div>
            <div><strong>{row.label}</strong><span>Total Fee</span><b>{currency(fee.total)}</b></div>
            <div><span>Paid Fee</span><b>{currency(fee.paid)}</b></div>
            <div><span>Balance</span><b className="gold">{currency(fee.balance)}</b></div>
          </div>
        );
      })}
      <div className="totals-row">
        <div><span>Total Fee</span><strong>{currency(totals.total)}</strong></div>
        <div><span>Total Paid</span><strong>{currency(totals.paid)}</strong></div>
        <div><span>Total Balance</span><strong>{currency(totals.balance)}</strong></div>
      </div>
      <div className="modal-actions">
        <button className="primary-button" style={{ width: "100%" }} onClick={() => onReceipt(student, true)}>
          <Printer size={10} />Print
        </button>
      </div>
    </aside>
  );
}

function ReceiptPreview({ student, onClose, onPrint }) {
  return (
    <div className="receipt-overlay">
      <div className="receipt-toolbar">
        <strong>Fees Receipt</strong>
        <div>
          <button onClick={onPrint}><Printer size={18} />Print / Save PDF</button>
          <button onClick={onClose}><X size={18} />Close</button>
        </div>
      </div>
      <FeeReceipt student={student} />
    </div>
  );
}

function FeeReceipt({ student }) {
  const feeRows = receiptParticulars.map((item) => ({
    label: item.label,
    fee: student.fees?.[item.key] || { total: 0, paid: 0, balance: 0 },
  }));
  const totals = feeRows.reduce(
    (acc, row) => {
      acc.total += row.fee.total;
      acc.paid += row.fee.paid;
      acc.balance += row.fee.balance;
      return acc;
    },
    { total: 0, paid: 0, balance: 0 },
  );
  const today = new Date().toLocaleDateString("en-GB").replaceAll("/", "-");
  const receiptNo = student.id?.startsWith("demo") ? "1" : student.id?.slice(-5).toUpperCase();
  const standard = student.class_name?.replace(" Class", "") || student.class_name;

  return (
    <section className="receipt-print-area">
      <div className="receipt-paper">
        <header className="receipt-head">
          <div className="receipt-logo">
            <span>FZ</span>
            <small>School</small>
          </div>
          <div className="school-copy">
            <h1>{schoolInfo.name}</h1>
            <h2>{schoolInfo.subtitle}</h2>
            <p>{schoolInfo.address}</p>
            <p>Phone No. : {schoolInfo.phone}</p>
          </div>
        </header>

        <div className="receipt-meta">
          <span><b>Receipt No. :</b> {receiptNo || "1"}</span>
          <span><b>DATE:</b> {today}</span>
          <span><b>GR No.</b> {student.roll_number}</span>
        </div>

        <div className="receipt-student">
          <span><b>Name :</b> {student.name}</span>
          <span><b>Std. :</b> {standard}</span>
          <span><b>Div. :</b> {student.division || "—"}</span>
        </div>

        <div className="receipt-months">
          <span><b>Fee For Month(s)</b> Apr May Jun</span>
          <span><b>Old Balance</b> 0</span>
        </div>

        <table className="receipt-table">
          <colgroup>
            <col className="sr-col" />
            <col className="particular-col" />
            <col className="amount-col" />
            <col className="pending-col" />
          </colgroup>
          <thead>
            <tr>
              <th>Sr.</th>
              <th>Particulars</th>
              <th>Amount</th>
              <th>Pending Amount</th>
            </tr>
          </thead>
          <tbody>
            {feeRows.map((row, index) => (
              <tr key={row.label}>
                <td>{index + 1}</td>
                <td>{row.label}</td>
                <td>{plainCurrency(row.fee.total)}</td>
                <td>{plainCurrency(row.fee.balance)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="receipt-summary">
          <div>
            <p><b>Payment By :</b></p>
            <p className="receipt-date">{new Date().toLocaleDateString("en-US")}</p>
          </div>
          <div>
            <p>Total Amount&nbsp;&nbsp; Rs. <b>{plainCurrency(totals.total)}</b></p>
            <p><b>Fees Paid Amount</b> <b>{plainCurrency(totals.paid)}</b></p>
            <p>Fees Balance Amount <u>{plainCurrency(totals.balance)}</u></p>
          </div>
        </div>

        <footer className="receipt-footer">
          <p><b>Remarks :</b> test</p>
          <div>
            <span>Fees/Amount once paid will not be refundable or transferable.</span>
            <span className="hm-signature">
              <img src="/assets/hm-signature-clean.png" alt="Head Mistress signature" />
              <b>Signature of HM</b>
            </span>
          </div>
        </footer>
      </div>
    </section>
  );
}

createRoot(document.getElementById("root")).render(<App />);