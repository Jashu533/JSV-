const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: "Request failed" }));
    let message = "Request failed";
    if (typeof error.detail === "string") {
      message = error.detail;
    } else if (Array.isArray(error.detail)) {
      // FastAPI 422 validation errors: detail is a list of
      // { loc, msg, type } objects — turn each into "field: message".
      message = error.detail
        .map((e) => `${(e.loc || []).slice(-1)[0] || "field"}: ${e.msg}`)
        .join("; ");
    }
    throw new Error(message);
  }

  if (response.status === 204) return null;
  return response.json();
}

export const api = {
  // ── Classes ────────────────────────────────────────────────────────────────
  getClasses: () => request("/classes"),

  createClass: (payload) =>
    request("/classes", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateClass: (id, payload) =>
    request(`/classes/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  deleteClass: (id) =>
    request(`/classes/${id}`, { method: "DELETE" }),

  // Wipe all classes in DB and re-seed with defaults
  resetClasses: () =>
    request("/classes/reset", { method: "POST" }),

  // ── Students ──────────────────────────────────────────────────────────────
  getStudents: (className, search = "") => {
    const params = new URLSearchParams();
    if (className) params.set("class_name", className);
    if (search) params.set("search", search);
    return request(`/students?${params.toString()}`);
  },

  getStudent: (id) => request(`/students/${id}`),

  createStudent: (payload) =>
    request("/students", { method: "POST", body: JSON.stringify(payload) }),

  updateStudent: (id, payload) =>
    request(`/students/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),

  deleteStudent: (id) =>
    request(`/students/${id}`, { method: "DELETE" }),

  // ── Payments ──────────────────────────────────────────────────────────────
  getPayments: (studentId = "", search = "") => {
    const params = new URLSearchParams();
    if (studentId) params.set("student_id", studentId);
    if (search) params.set("search", search);
    return request(`/payments?${params.toString()}`);
  },

  createPayment: (payload) =>
    request("/payments", { method: "POST", body: JSON.stringify(payload) }),

  updatePayment: (id, payload) =>
    request(`/payments/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),

  deletePayment: (id) =>
    request(`/payments/${id}`, { method: "DELETE" }),

  getBills: () => request("/bills"),

  issueBill: (studentId) =>
    request(`/students/${studentId}/bills`, { method: "POST" }),

  // ── Reports ───────────────────────────────────────────────────────────────
  getSummary: () => request("/reports/summary"),
};