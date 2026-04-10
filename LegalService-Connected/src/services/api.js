// ─── API BASE CONFIG ──────────────────────────────────────────────────────────
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const getToken = () => localStorage.getItem("token");

const headers = (multipart = false) => {
  const h = { Authorization: `Bearer ${getToken()}` };
  if (!multipart) h["Content-Type"] = "application/json";
  return h;
};

// Public request — no auth token
const publicRequest = async (method, path) => {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
};

const request = async (method, path, body = null, multipart = false) => {
  const options = { method, headers: headers(multipart) };
  if (body) options.body = multipart ? body : JSON.stringify(body);
  const res = await fetch(`${BASE_URL}${path}`, options);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
};

// ─── AUTH ─────────────────────────────────────────────────────────────────────
export const authApi = {
  login:    (email, password)           => request("POST", "/auth/login",    { email, password }),
  register: (username, email, password) => request("POST", "/auth/register", { username, email, password }),
};

// ─── USERS (Admin) ────────────────────────────────────────────────────────────
export const userApi = {
  getAll:  (role = "") => request("GET", `/users${role ? `?role=${role}` : ""}`),
  getById: (id)        => request("GET", `/users/${id}`),
  create:  (data)      => request("POST", "/users/create", data),
  delete:  (id)        => request("DELETE", `/users/${id}`),
};

// ─── CASES ────────────────────────────────────────────────────────────────────
export const caseApi = {
  getAll:    ()                      => request("GET",    "/all"),
  create:    (data)                  => request("POST",   "/create", data),
  getById:   (id)                    => request("GET",    `/${id}`),
  delete:    (id)                    => request("DELETE", `/${id}`),
  assign:    (caseId, assignedTo)    => request("PATCH",  `/${caseId}/assign`, { assignedTo }),
  updateNextDate: (caseId, nextDate) => request("PATCH",  `/${caseId}/next-date`, { nextDate }),
  uploadFile: (caseId, file) => {
    const form = new FormData();
    form.append("caseFile", file);
    return request("PATCH", `/${caseId}/upload-file`, form, true);
  },
  uploadLegalResource: (caseId, file, description = "") => {
    const form = new FormData();
    form.append("legalResource", file);
    form.append("description", description);
    return request("POST", `/${caseId}/legal-resources`, form, true);
  },
  getLegalResources: (caseId) => request("GET", `/${caseId}/legal-resources`),
  getMyCases: ()               => request("GET", "/client-cases"),
};

// ─── INTERN / ASSOCIATE ───────────────────────────────────────────────────────
export const internApi = {
  getMyCases:        ()              => request("GET",   "/intern/my-cases"),
  getCaseById:       (id)            => request("GET",   `/intern/${id}`),
  getLegalResources: (caseId)        => request("GET",   `/intern/${caseId}/legal-resources`),
  updateStage:       (caseId, stage) => request("PATCH", `/intern/${caseId}/stage`, { stageCase: stage }),
  uploadFile: (caseId, file) => {
    const form = new FormData();
    form.append("caseFile", file);
    return request("PATCH", `/intern/${caseId}/upload-file`, form, true);
  },
};

// ─── SERVICES ─────────────────────────────────────────────────────────────────
export const serviceApi = {
  create:        (data)        => request("POST",  "/service/requests", data),
  getAll:        ()            => request("GET",   "/service/requests"),
  getMyRequests: ()            => request("GET",   "/service/myrequests"),
  accept:        (id, note="") => request("PATCH", `/service/requests/${id}/accept`, { adminNote: note }),
  reject:        (id, note="") => request("PATCH", `/service/requests/${id}/reject`, { adminNote: note }),
};

// ─── BLOGS ────────────────────────────────────────────────────────────────────
export const blogApi = {
  // Public - no auth needed, used on landing page
  getPublic: ()     => publicRequest("GET", "/blog/public"),
  // Auth required
  getAll:  ()       => request("GET",    "/blog/all"),
  getById: (id)     => request("GET",    `/blog/${id}`),
  create:  (data)   => request("POST",   "/blog/create", data),
  delete:  (id)     => request("DELETE", `/blog/${id}`),
};

// ─── LOGS ─────────────────────────────────────────────────────────────────────
export const logApi = {
  getAll: () => request("GET", "/logs"),
};

// ─── EDUCATION ────────────────────────────────────────────────────────────────
export const educationApi = {
  getAll:       ()    => request("GET",   "/education"),
  getById:      (id)  => request("GET",   `/education/${id}`),
  markComplete: (id)  => request("PATCH", `/education/${id}/complete`),
  delete:       (id)  => request("DELETE",`/education/${id}`),
  upload: (formData)  => request("POST",  "/education", formData, true),
};

// ─── COURSES ──────────────────────────────────────────────────────────────────
export const courseApi = {
  // Admin
  addCourse:     (data)     => request("POST",   "/courses/add", data),
  updateCourse:  (id, data) => request("PATCH",  `/courses/${id}`, data),
  togglePublish: (id)       => request("PATCH",  `/courses/${id}/publish`),
  getAllAdmin:    ()         => request("GET",    "/courses/admin/all"),
  deleteCourse:  (id)       => request("DELETE", `/courses/${id}`),
  // Public (landing page navigation only)
  getPublic:     ()         => publicRequest("GET", "/courses/public"),
  // All roles (published only)
  getAll:        ()         => request("GET",    "/courses/all"),
  getById:       (id)       => request("GET",    `/courses/${id}`),
};

// ─── SUBJECTS ─────────────────────────────────────────────────────────────────
export const subjectApi = {
  addSubject:    (data)     => request("POST",   "/subjects/add", data),
  getByCourse:   (courseId) => request("GET",    `/subjects/${courseId}/subjects`),
  // Public (landing page navigation only)
  getPublicByCourse: (courseId) => publicRequest("GET", `/subjects/public/${courseId}/subjects`),
  deleteSubject: (id)       => request("DELETE", `/subjects/${id}`),
};

// ─── MATERIALS (Lectures / PDFs) ──────────────────────────────────────────────
export const materialApi = {
  upload:       (formData)  => request("POST",   "/materials/upload", formData, true),
  getBySubject: (subjectId) => request("GET",    `/materials/subject/${subjectId}`),
  getByCourse:  (courseId)  => request("GET",    `/materials/course/${courseId}`),
  delete:       (id)        => request("DELETE", `/materials/${id}`),
};
