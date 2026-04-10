import { useState, useEffect } from "react";
import DashboardLayout from "../../components/dashboard/DashboardLayout";
import StatCard from "../../components/dashboard/StatCard";
import { useAuth } from "../../context/AuthContext";
import { caseApi, serviceApi, blogApi, courseApi, subjectApi, materialApi } from "../../services/api";

const MENU_GROUPS = [
  {
    label: null,
    items: [
      { path: "overview", icon: "📊", label: "Overview" },
    ],
  },
  {
    label: "Case Management",
    items: [
      { path: "tracking",  icon: "🔎", label: "Track Case Status" },
      { path: "hearings",  icon: "⚖️", label: "Hearing Dates" },
    ],
  },
  {
    label: "Services",
    items: [
      { path: "request",    icon: "📥", label: "Request a Service" },
      { path: "myrequests", icon: "📋", label: "My Requests" },
    ],
  },
  {
    label: "Courses",
    items: [
      { path: "courses", icon: "🎓", label: "Browse Courses" },
    ],
  },
  {
    label: "Resources",
    items: [
      { path: "blogs",     icon: "📰", label: "Blogs & News" },
      { path: "documents", icon: "📁", label: "My Documents" },
    ],
  },
];

function Loader() {
  return <div className="flex items-center justify-center h-32 text-gray-400 text-sm">Loading…</div>;
}

// ─── OVERVIEW ─────────────────────────────────────────────────────────────────
function OverviewPage() {
  const { user } = useAuth();
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    caseApi.getMyCases()
      .then(r => setCases(r.cases || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const active = cases.filter(c => c.status === "Active");
  const nextHearing = cases.reduce((soonest, c) => {
    if (!c.nextDate) return soonest;
    const d = new Date(c.nextDate);
    return (!soonest || d < soonest) ? d : soonest;
  }, null);
  const daysUntil = nextHearing
    ? Math.max(0, Math.ceil((nextHearing - Date.now()) / 86400000))
    : null;

  const statusColor = s => ({
    Active:  "bg-green-100 text-green-700",
    Pending: "bg-yellow-100 text-yellow-700",
    Closed:  "bg-gray-100 text-gray-600",
    Inactive:"bg-red-100 text-red-700",
  }[s] || "bg-gray-100");

  const stats = [
    { icon: "⚖️", label: "Active Cases",    value: String(active.length),                                          color: "blue"  },
    { icon: "📅", label: "Next Hearing In", value: daysUntil !== null ? `${daysUntil}d` : "—",                    color: "gold"  },
    { icon: "✅", label: "Cases Resolved",  value: String(cases.filter(c => c.stageCase === "Closed").length),    color: "green" },
    { icon: "📁", label: "Total Cases",     value: String(cases.length),                                           color: "red"   },
  ];

  return (
    <div>
      <div className="bg-gradient-to-r from-[#0f172a] to-[#1e3a5f] rounded-2xl p-7 mb-8 flex items-center justify-between text-white">
        <div>
          <h1 className="font-serif text-3xl mb-1">Welcome, {user?.username} 👋</h1>
          <p className="text-blue-200 text-sm">Here's what's happening with your cases today.</p>
        </div>
        {daysUntil !== null && (
          <div className="text-center bg-white/10 rounded-xl px-6 py-4 hidden sm:block">
            <p className="text-blue-200 text-xs uppercase tracking-wide">Next Hearing In</p>
            <p className="text-4xl font-bold text-[#c9a24d] mt-1">{daysUntil} Days</p>
          </div>
        )}
      </div>

      {loading ? <Loader /> : (
        <>
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
            {stats.map(s => <StatCard key={s.label} {...s} />)}
          </div>

          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-semibold text-[#0f172a]">Your Cases</h3>
            </div>
            <div className="divide-y divide-gray-50">
              {cases.length === 0 ? (
                <div className="px-6 py-10 text-center text-gray-300">
                  <p className="text-4xl mb-3">⚖️</p>
                  <p className="font-semibold text-gray-400">No cases yet</p>
                  <p className="text-sm mt-1">Request a service to get started</p>
                </div>
              ) : cases.map(c => (
                <div key={c._id} className="px-6 py-4 flex items-center justify-between gap-4 flex-wrap">
                  <div>
                    <p className="font-mono text-xs text-gray-400 mb-0.5">{c.caseFileNumber}</p>
                    <p className="font-semibold text-[#0f172a]">{c.title}</p>
                    <p className="text-sm text-gray-400">{c.court}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${statusColor(c.status)}`}>{c.stageCase}</span>
                    {c.nextDate && (
                      <div className="text-right">
                        <p className="text-xs text-gray-400">Next Hearing</p>
                        <p className="text-sm font-semibold text-[#0f172a]">{new Date(c.nextDate).toLocaleDateString("en-IN")}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// ─── TRACK CASE STATUS ────────────────────────────────────────────────────────
function TrackingPage() {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    caseApi.getMyCases()
      .then(r => setCases(r.cases || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const stageColor = s => ({
    Filing: "bg-blue-100 text-blue-700",
    "Under Investigation": "bg-purple-100 text-purple-700",
    "Pre-Trial": "bg-yellow-100 text-yellow-700",
    Trial: "bg-orange-100 text-orange-700",
    Judgement: "bg-green-100 text-green-700",
    Closed: "bg-gray-100 text-gray-600",
    Appeal: "bg-red-100 text-red-700",
  }[s] || "bg-gray-100");

  const stages = ["Filing", "Under Investigation", "Pre-Trial", "Trial", "Judgement", "Closed"];

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif text-3xl text-[#0f172a]">Track Case Status</h1>
        <p className="text-sm text-gray-400 mt-1">Live status and progress of your cases.</p>
      </div>
      {loading ? <Loader /> : cases.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-16 text-center text-gray-300">
          <p className="text-5xl mb-4">🔎</p>
          <p className="text-lg font-semibold text-gray-400">No cases to track yet</p>
        </div>
      ) : (
        <div className="space-y-6">
          {cases.map(c => {
            const currentIdx = stages.indexOf(c.stageCase);
            return (
              <div key={c._id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                <div className="flex items-start justify-between gap-4 mb-5 flex-wrap">
                  <div>
                    <p className="font-mono text-xs text-gray-400 mb-1">{c.caseFileNumber}</p>
                    <h3 className="font-semibold text-[#0f172a]">{c.title}</h3>
                    <p className="text-sm text-gray-400">{c.court} · Judge: {c.judge}</p>
                  </div>
                  <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${stageColor(c.stageCase)}`}>{c.stageCase}</span>
                </div>
                <div className="flex items-center gap-1">
                  {stages.map((stage, idx) => (
                    <div key={stage} className="flex-1 flex flex-col items-center gap-1">
                      <div className={`w-full h-2 rounded-full ${idx <= currentIdx ? "bg-[#c9a24d]" : "bg-gray-100"}`} />
                      <span className="text-[9px] text-gray-400 text-center hidden sm:block">{stage.split(" ")[0]}</span>
                    </div>
                  ))}
                </div>
                {c.assignedTo && (
                  <p className="text-xs text-gray-400 mt-3">Handled by: <strong className="text-[#0f172a]">{c.assignedTo.username}</strong></p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── HEARING DATES ────────────────────────────────────────────────────────────
function HearingsPage() {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    caseApi.getMyCases()
      .then(r => setCases(r.cases || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const withDates = cases.filter(c => c.nextDate);

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif text-3xl text-[#0f172a]">Hearing Dates</h1>
        <p className="text-sm text-gray-400 mt-1">All upcoming court hearing schedules.</p>
      </div>
      {loading ? <Loader /> : withDates.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-16 text-center text-gray-300">
          <p className="text-5xl mb-4">📅</p>
          <p className="text-lg font-semibold text-gray-400">No upcoming hearings</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  {["Case #", "Title", "Court", "Next Hearing", "Days Left"].map(h => (
                    <th key={h} className="text-left px-6 py-3 text-xs text-gray-400 uppercase tracking-wide font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {withDates.map(c => {
                  const days = Math.max(0, Math.ceil((new Date(c.nextDate) - Date.now()) / 86400000));
                  return (
                    <tr key={c._id} className="border-b border-gray-50 hover:bg-gray-50/50">
                      <td className="px-6 py-4 font-mono text-xs text-gray-400">{c.caseFileNumber}</td>
                      <td className="px-6 py-4 font-semibold text-[#0f172a]">{c.title}</td>
                      <td className="px-6 py-4 text-gray-500">{c.court}</td>
                      <td className="px-6 py-4 text-gray-600">{new Date(c.nextDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</td>
                      <td className="px-6 py-4">
                        <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${days <= 3 ? "bg-red-100 text-red-700" : days <= 7 ? "bg-yellow-100 text-yellow-700" : "bg-green-100 text-green-700"}`}>
                          {days === 0 ? "Today" : `${days} days`}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── REQUEST SERVICE ──────────────────────────────────────────────────────────
function RequestServicePage() {
  const [form, setForm] = useState({ serviceType: "", description: "", preferredDate: "" });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!form.serviceType || !form.description || !form.preferredDate) {
      setError("All fields are required"); return;
    }
    setLoading(true); setError(""); setSuccess("");
    try {
      await serviceApi.create(form);
      setSuccess("Service request submitted! Our team will contact you soon.");
      setForm({ serviceType: "", description: "", preferredDate: "" });
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  const inputCls = "w-full px-4 py-3 border border-gray-200 rounded-lg text-sm bg-gray-50 focus:border-[#C9A24D] focus:bg-white focus:outline-none transition-all";

  const services = [
    { value: "Civil Cases",     icon: "⚖️", desc: "Civil disputes, injunctions, and legal relief" },
    { value: "Criminal Cases",  icon: "🛡️", desc: "Defense representation and criminal proceedings" },
    { value: "Drafting",        icon: "✍️", desc: "Legal documents, agreements, and contracts" },
    { value: "Property Cases",  icon: "🏠", desc: "Real estate disputes and property transfers" },
    { value: "Family Cases",    icon: "👨‍👩‍👧", desc: "Divorce, custody, and family matters" },
    { value: "Corporate Cases", icon: "💼", desc: "Business law, compliance, and corporate matters" },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif text-3xl text-[#0f172a]">Request a Service</h1>
        <p className="text-sm text-gray-400 mt-1">Select a service and tell us about your legal matter.</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8">
        {services.map(s => (
          <button
            key={s.value}
            onClick={() => setForm(f => ({ ...f, serviceType: s.value }))}
            className={`p-4 rounded-xl border-2 text-left transition-all ${
              form.serviceType === s.value
                ? "border-[#c9a24d] bg-amber-50"
                : "border-gray-100 bg-white hover:border-gray-200"
            }`}
          >
            <p className="text-2xl mb-2">{s.icon}</p>
            <p className="font-semibold text-[#0f172a] text-sm">{s.value}</p>
            <p className="text-xs text-gray-400 mt-1">{s.desc}</p>
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-8 max-w-lg">
        {error   && <div className="bg-red-50 text-red-600 rounded-lg p-3 text-sm mb-4">{error}</div>}
        {success && <div className="bg-green-50 text-green-600 rounded-lg p-3 text-sm mb-4">{success}</div>}

        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1 block">Selected Service *</label>
            <select className={inputCls} value={form.serviceType} onChange={e => setForm(f => ({ ...f, serviceType: e.target.value }))}>
              <option value="">Select a service…</option>
              {services.map(s => <option key={s.value} value={s.value}>{s.value}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1 block">Describe Your Matter *</label>
            <textarea
              className={inputCls + " h-28 resize-none"}
              placeholder="Briefly explain your legal issue…"
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1 block">Preferred Consultation Date *</label>
            <input
              type="date"
              className={inputCls}
              value={form.preferredDate}
              min={new Date().toISOString().split("T")[0]}
              onChange={e => setForm(f => ({ ...f, preferredDate: e.target.value }))}
            />
          </div>
        </div>

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="mt-6 w-full bg-[#0f172a] text-white py-3 rounded-lg font-semibold text-sm hover:bg-[#1e293b] transition-colors disabled:opacity-50"
        >
          {loading ? "Submitting…" : "Submit Request"}
        </button>
      </div>
    </div>
  );
}

// ─── MY REQUESTS ──────────────────────────────────────────────────────────────
function MyRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    serviceApi.getMyRequests()
      .then(r => setRequests(r.requests || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const statusColor = s => ({
    Pending:  "bg-yellow-100 text-yellow-700",
    Accepted: "bg-green-100 text-green-700",
    Rejected: "bg-red-100 text-red-700",
  }[s] || "bg-gray-100");

  const statusIcon = s => ({ Pending:"⏳", Accepted:"✅", Rejected:"❌" }[s] || "•");

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif text-3xl text-[#0f172a]">My Requests</h1>
        <p className="text-sm text-gray-400 mt-1">Track all your submitted service requests.</p>
      </div>
      {loading ? <Loader /> : requests.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-16 text-center text-gray-300">
          <p className="text-5xl mb-4">📋</p>
          <p className="text-lg font-semibold text-gray-400">No requests yet</p>
          <p className="text-sm mt-1">Use "Request a Service" to get started</p>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map(req => (
            <div key={req._id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-lg">{statusIcon(req.status)}</span>
                    <p className="font-semibold text-[#0f172a]">{req.serviceType}</p>
                  </div>
                  <p className="text-sm text-gray-400 mt-1">{req.description}</p>
                  <p className="text-xs text-gray-400 mt-2">
                    Submitted: {new Date(req.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    {req.preferredDate && ` · Preferred: ${new Date(req.preferredDate).toLocaleDateString("en-IN")}`}
                  </p>
                  {req.adminNote && req.adminNote.trim() && (
                    <p className="text-xs text-gray-500 mt-2 bg-gray-50 rounded-lg px-3 py-2">
                      📝 Admin Note: {req.adminNote}
                    </p>
                  )}
                </div>
                <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${statusColor(req.status)}`}>{req.status}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


// ─── COURSES (Client) ─────────────────────────────────────────────────────────
// Converts YouTube/Drive links to embeddable iframes so users can watch inline.

function getEmbedUrl(url) {
  if (!url) return null;
  // YouTube: watch?v=ID or youtu.be/ID or /embed/ID
  const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}`;
  // Google Drive: /file/d/ID/view  → /file/d/ID/preview
  const driveMatch = url.match(/drive\.google\.com\/file\/d\/([^/]+)/);
  if (driveMatch) return `https://drive.google.com/file/d/${driveMatch[1]}/preview`;
  // Already an embed or other direct URL — return as-is
  return url;
}

function MaterialItem({ mat }) {
  const [playing, setPlaying] = useState(false);
  const embedUrl = mat.type === "Lecture" ? getEmbedUrl(mat.lectureUrl) : null;

  return (
    <li className="bg-white rounded-xl border border-gray-100 overflow-hidden">
      {/* Header row */}
      <div className="flex items-center gap-3 px-4 py-3">
        <span className="text-xl shrink-0">{mat.type === "PDF" ? "📄" : "🎬"}</span>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-[#0f172a] truncate">{mat.title}</p>
          <p className="text-[10px] text-gray-400 uppercase tracking-wide">{mat.type}</p>
        </div>

        {mat.type === "PDF" && mat.fileUrl && (
          <a
            href={mat.fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 px-3 py-1.5 bg-[#0f172a] text-white text-xs font-semibold rounded-lg hover:bg-[#1e293b] transition-colors"
          >
            Open PDF
          </a>
        )}

        {mat.type === "Lecture" && (
          <button
            onClick={() => setPlaying(p => !p)}
            className="shrink-0 px-3 py-1.5 bg-[#c9a24d] text-white text-xs font-semibold rounded-lg hover:bg-[#b8912e] transition-colors"
          >
            {playing ? "▲ Hide" : "▶ Watch"}
          </button>
        )}
      </div>

      {/* Inline video player */}
      {mat.type === "Lecture" && playing && (
        <div className="border-t border-gray-100">
          {embedUrl ? (
            <div className="relative w-full" style={{ paddingTop: "56.25%" }}>
              <iframe
                src={embedUrl}
                title={mat.title}
                className="absolute inset-0 w-full h-full"
                allowFullScreen
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              />
            </div>
          ) : (
            <div className="p-4 text-center">
              <p className="text-sm text-gray-500 mb-2">Cannot embed this link directly.</p>
              <a href={mat.lectureUrl} target="_blank" rel="noopener noreferrer"
                 className="text-sm text-[#c9a24d] font-semibold hover:underline">
                Open in new tab →
              </a>
            </div>
          )}
        </div>
      )}
    </li>
  );
}

function SubjectAccordion({ subject, index }) {
  const [open, setOpen]         = useState(false);
  const [mats, setMats]         = useState([]);
  const [loaded, setLoaded]     = useState(false);
  const [loading, setLoading]   = useState(false);

  const toggle = async () => {
    const next = !open;
    setOpen(next);
    if (next && !loaded) {
      setLoading(true);
      try { const r = await materialApi.getBySubject(subject._id); setMats(r.materials || []); setLoaded(true); }
      catch {} finally { setLoading(false); }
    }
  };

  return (
    <div className="border-b border-gray-100 last:border-b-0">
      <button
        onClick={toggle}
        className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50/60 transition-colors"
      >
        <div className="flex items-center gap-3">
          <span className="w-7 h-7 rounded-full bg-[#0f172a] text-white text-xs flex items-center justify-center font-bold shrink-0">
            {index + 1}
          </span>
          <span className="font-semibold text-[#0f172a] text-sm text-left">{subject.name}</span>
        </div>
        <span className="text-gray-400 text-sm shrink-0 ml-4">{open ? "▲" : "▼"}</span>
      </button>

      {open && (
        <div className="bg-gray-50 px-6 pb-5 pt-2">
          {loading ? (
            <p className="text-xs text-gray-400 py-3">Loading materials…</p>
          ) : mats.length === 0 ? (
            <p className="text-xs text-gray-400 py-3">No materials uploaded for this subject yet.</p>
          ) : (
            <ul className="space-y-3">
              {mats.map(mat => <MaterialItem key={mat._id} mat={mat} />)}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

function CoursesPage() {
  const [courses, setCourses]     = useState([]);
  const [loading, setLoading]     = useState(true);
  const [selected, setSelected]   = useState(null); // opened course
  const [subjects, setSubjects]   = useState([]);
  const [subLoading, setSubLoading] = useState(false);

  useEffect(() => {
    courseApi.getAll()
      .then(r => setCourses(r.courses || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const openCourse = async (course) => {
    setSelected(course);
    setSubjects([]);
    setSubLoading(true);
    try { const r = await subjectApi.getByCourse(course._id); setSubjects(r.subjects || []); }
    catch {} finally { setSubLoading(false); }
  };

  const back = () => { setSelected(null); setSubjects([]); };

  // ── Course detail ──
  if (selected) return (
    <div>
      <button onClick={back} className="flex items-center gap-2 text-sm text-gray-400 hover:text-[#0f172a] mb-6 transition-colors">
        ← Back to Courses
      </button>

      {/* Course banner */}
      <div className="bg-gradient-to-r from-[#0f172a] to-[#1e3a5f] rounded-2xl p-7 mb-6 text-white">
        {selected.thumbnail && (
          <img src={selected.thumbnail} alt={selected.title}
               className="w-full h-44 object-cover rounded-xl mb-5 opacity-90" />
        )}
        <h1 className="font-serif text-3xl mb-2">{selected.title}</h1>
        <p className="text-blue-200 text-sm mb-4 leading-relaxed">{selected.description}</p>
        <div className="flex items-center gap-4 flex-wrap">
          {selected.discount > 0 ? (
            <>
              <span className="line-through text-gray-400 text-sm">₹{selected.price}</span>
              <span className="text-2xl font-bold text-[#c9a24d]">₹{selected.finalPrice}</span>
              <span className="bg-green-500/20 text-green-300 text-xs font-bold px-2.5 py-1 rounded-full">
                {selected.discount}% OFF
              </span>
            </>
          ) : (
            <span className="text-2xl font-bold text-[#c9a24d]">₹{selected.price}</span>
          )}
          {selected.createdBy?.username && (
            <span className="text-blue-300 text-xs ml-auto">by {selected.createdBy.username}</span>
          )}
        </div>
      </div>

      {/* Subjects + Study Materials */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-[#0f172a]">Course Content</h3>
          <p className="text-xs text-gray-400 mt-0.5">
            {subjects.length} subject{subjects.length !== 1 ? "s" : ""} — expand to view PDFs and lectures
          </p>
        </div>

        {subLoading ? <Loader /> : subjects.length === 0 ? (
          <div className="p-14 text-center text-gray-300">
            <p className="text-4xl mb-3">📂</p>
            <p className="text-sm font-semibold text-gray-400">No subjects added yet</p>
          </div>
        ) : (
          <div>
            {subjects.map((sub, idx) => (
              <SubjectAccordion key={sub._id} subject={sub} index={idx} />
            ))}
          </div>
        )}
      </div>
    </div>
  );

  // ── Course listing ──
  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif text-3xl text-[#0f172a]">Browse Courses</h1>
        <p className="text-sm text-gray-400 mt-1">Expand your legal knowledge with expert-led courses.</p>
      </div>

      {loading ? <Loader /> : courses.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-16 text-center text-gray-300">
          <p className="text-5xl mb-4">🎓</p>
          <p className="text-lg font-semibold text-gray-400">No courses available yet</p>
          <p className="text-sm mt-1">Check back soon — new courses are being added</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {courses.map(course => (
            <button
              key={course._id}
              onClick={() => openCourse(course)}
              className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow text-left overflow-hidden group flex flex-col"
            >
              {course.thumbnail ? (
                <img src={course.thumbnail} alt={course.title}
                     className="w-full h-36 object-cover group-hover:opacity-90 transition-opacity" />
              ) : (
                <div className="w-full h-36 bg-gradient-to-br from-[#0f172a] to-[#1e3a5f] flex items-center justify-center">
                  <span className="text-5xl">🎓</span>
                </div>
              )}
              <div className="p-5 flex flex-col flex-1">
                <h3 className="font-semibold text-[#0f172a] mb-1 group-hover:text-[#c9a24d] transition-colors line-clamp-2 flex-1">
                  {course.title}
                </h3>
                <p className="text-xs text-gray-400 mb-4 line-clamp-2">{course.description}</p>
                <div className="flex items-center justify-between mt-auto">
                  <div>
                    {course.discount > 0 ? (
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-bold text-[#0f172a]">₹{course.finalPrice}</span>
                        <span className="line-through text-gray-400 text-xs">₹{course.price}</span>
                        <span className="bg-green-100 text-green-700 text-[10px] font-bold px-1.5 py-0.5 rounded-full">{course.discount}% off</span>
                      </div>
                    ) : (
                      <span className="text-lg font-bold text-[#0f172a]">₹{course.price}</span>
                    )}
                  </div>
                  <span className="text-xs text-[#c9a24d] font-semibold group-hover:underline">View →</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function BlogsPage() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    blogApi.getAll()
      .then(r => setBlogs(r.blogs || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif text-3xl text-[#0f172a]">Blogs & Legal Insights</h1>
        <p className="text-sm text-gray-400 mt-1">Latest articles and updates from our legal team.</p>
      </div>
      {loading ? <Loader /> : blogs.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-16 text-center text-gray-300">
          <p className="text-5xl mb-4">📰</p>
          <p className="text-lg font-semibold text-gray-400">No blogs published yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {blogs.map(blog => (
            <div
              key={blog._id}
              onClick={() => setSelected(blog)}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 cursor-pointer hover:shadow-md transition-shadow group"
            >
              <div className="flex items-center gap-2 mb-3">
                <div className="w-7 h-7 rounded-full bg-[#0f172a] flex items-center justify-center text-[#c9a24d] text-xs font-bold">
                  {blog.author?.username?.[0]?.toUpperCase() || "J"}
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#0f172a]">{blog.author?.username}</p>
                  <p className="text-[10px] text-gray-400">{new Date(blog.createdAt).toLocaleDateString("en-IN")}</p>
                </div>
              </div>
              <h3 className="font-serif font-bold text-[#0f172a] mb-2 group-hover:text-[#c9a24d] transition-colors">{blog.title}</h3>
              <p className="text-sm text-gray-500 line-clamp-3">{blog.content}</p>
            </div>
          ))}
        </div>
      )}

      {selected && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9999] flex items-center justify-center p-4"
          onClick={e => e.target === e.currentTarget && setSelected(null)}
        >
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto p-8 relative">
            <button onClick={() => setSelected(null)} className="absolute top-4 right-4 text-2xl text-gray-400 hover:text-[#0f172a]">×</button>
            <p className="text-xs text-gray-400 mb-1">{new Date(selected.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</p>
            <h2 className="font-serif text-2xl font-bold text-[#0f172a] mb-4">{selected.title}</h2>
            <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-wrap">{selected.content}</p>
          </div>
        </div>
      )}
    </div>
  );
}

function Placeholder({ title, subtitle }) {
  return (
    <div>
      <h1 className="font-serif text-3xl text-[#0f172a] mb-2">{title}</h1>
      <p className="text-sm text-gray-400 mb-8">{subtitle}</p>
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-16 text-center">
        <p className="text-5xl mb-4">📋</p>
        <p className="text-lg font-semibold text-gray-400">Coming soon</p>
      </div>
    </div>
  );
}

const PAGE_MAP = {
  overview:   OverviewPage,
  tracking:   TrackingPage,
  hearings:   HearingsPage,
  request:    RequestServicePage,
  myrequests: MyRequestsPage,
  courses:    CoursesPage,
  blogs:      BlogsPage,
  documents:  () => <Placeholder title="My Documents" subtitle="Access case files and legal documents." />,
};

export default function ClientDashboard({ onLogout }) {
  const { user } = useAuth();
  const [activePath, setActivePath] = useState("overview");
  const ActivePage = PAGE_MAP[activePath] || OverviewPage;

  return (
    <DashboardLayout
      badge="Client Portal"
      notificationCount={0}
      userName={user?.username || "Client"}
      userRole="Client"
      userImg="https://randomuser.me/api/portraits/men/45.jpg"
      searchPlaceholder="Search cases, documents…"
      onProfileClick={() => {}}
      menuGroups={MENU_GROUPS}
      activePath={activePath}
      onNavigate={setActivePath}
      onLogout={onLogout}
    >
      <ActivePage />
    </DashboardLayout>
  );
}
