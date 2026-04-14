import { useState, useEffect, useCallback } from "react";
import DashboardLayout from "../../components/dashboard/DashboardLayout";
import StatCard from "../../components/dashboard/StatCard";
import { useAuth } from "../../context/AuthContext";
import { caseApi, userApi, serviceApi, blogApi, logApi, courseApi, subjectApi, materialApi } from "../../services/api";

const MENU_GROUPS = [
  { label: null, items: [{ path: "overview", icon: "⊞", label: "Dashboard Overview" }] },
  {
    label: "Team Management",
    items: [
      { path: "interns", icon: "🎓", label: "Intern List" },
      { path: "usercontrol", icon: "🛡️", label: "User Control" },
    ],
  },
  {
    label: "Case Management",
    items: [
      { path: "requests", icon: "📥", label: "Case Requests" },
      { path: "allcases", icon: "⚖️", label: "All Cases" },
      { path: "upcoming", icon: "📅", label: "Upcoming Hearings" },
      { path: "createcase", icon: "➕", label: "Create Case" },
    ],
  },
  {
    label: "Content",
    items: [
      { path: "blogs", icon: "📰", label: "Blogs" },
      { path: "courses", icon: "🎓", label: "Courses" },
    ],
  },
  {
    label: "Monitoring",
    items: [
      { path: "audit", icon: "🔍", label: "Global Audit Trail" },
    ],
  },
];

function Loader() {
  return <div className="flex items-center justify-center h-32 text-gray-400 text-sm">Loading…</div>;
}
function ErrorMsg({ msg }) {
  return <div className="bg-red-50 text-red-600 rounded-xl p-4 text-sm">{msg}</div>;
}
function statusColor(s) {
  return { Active: "bg-green-100 text-green-700", Closed: "bg-gray-100 text-gray-600", Inactive: "bg-yellow-100 text-yellow-700", Pending: "bg-yellow-100 text-yellow-700" }[s] || "bg-gray-100 text-gray-500";
}

// ─── OVERVIEW ─────────────────────────────────────────────────────────────────
function OverviewPage({ onNavigate }) {
  const [stats, setStats] = useState({ cases: 0, interns: 0, clients: 0, requests: 0 });
  const [upcoming, setUpcoming] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      caseApi.getAll().catch(() => ({ cases: [] })),
      userApi.getAll("intern").catch(() => ({ users: [] })),
      userApi.getAll("client").catch(() => ({ users: [] })),
      serviceApi.getAll().catch(() => ({ serviceRequests: [] })),
    ]).then(([casesRes, internsRes, clientsRes, svcRes]) => {
      const allCases = casesRes.cases || [];
      setStats({
        cases: allCases.length,
        interns: internsRes.users?.length || 0,
        clients: clientsRes.users?.length || 0,
        requests: svcRes.serviceRequests?.filter(r => r.status === "Pending").length || 0,
      });

      // Upcoming hearings in next 7 days
      const now = Date.now();
      const week = now + 7 * 24 * 60 * 60 * 1000;
      const soon = allCases
        .filter(c => c.nextDate && new Date(c.nextDate) >= now && new Date(c.nextDate) <= week)
        .sort((a, b) => new Date(a.nextDate) - new Date(b.nextDate));
      setUpcoming(soon);
    }).finally(() => setLoading(false));
  }, []);

  const cards = [
    { icon: "👥", label: "Total Interns", value: String(stats.interns), color: "blue" },
    { icon: "⚖️", label: "Active Cases", value: String(stats.cases), color: "gold" },
    { icon: "❗", label: "New Requests", value: String(stats.requests), color: "red" },
    { icon: "💼", label: "Total Clients", value: String(stats.clients), color: "green" },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-3xl text-[#0f172a]">Dashboard Overview</h1>
          <p className="text-sm text-gray-400 mt-1">Live data from your backend.</p>
        </div>
      </div>

      {loading ? <Loader /> : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
            {cards.map(s => <StatCard key={s.label} {...s} />)}
          </div>

          {/* Upcoming hearings reminder banner */}
          {upcoming.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 mb-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-amber-800 flex items-center gap-2">
                  🔔 Upcoming Hearings This Week
                  <span className="bg-amber-200 text-amber-800 text-xs font-bold px-2 py-0.5 rounded-full">{upcoming.length}</span>
                </h3>
                <button onClick={() => onNavigate("upcoming")} className="text-xs text-amber-700 font-semibold hover:underline">View All →</button>
              </div>
              <div className="space-y-2">
                {upcoming.slice(0, 3).map(c => {
                  const days = Math.ceil((new Date(c.nextDate) - Date.now()) / 86400000);
                  return (
                    <div key={c._id} className="flex items-center justify-between bg-white rounded-lg px-4 py-2.5 border border-amber-100">
                      <div>
                        <span className="font-mono text-xs text-gray-400 mr-2">{c.caseFileNumber}</span>
                        <span className="font-semibold text-[#0f172a] text-sm">{c.title}</span>
                        <span className="text-gray-400 text-xs ml-2">· {c.court}</span>
                      </div>
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${days <= 1 ? "bg-red-100 text-red-700" : days <= 3 ? "bg-orange-100 text-orange-700" : "bg-green-100 text-green-700"}`}>
                        {days === 0 ? "Today!" : days === 1 ? "Tomorrow!" : `In ${days} days`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ─── UPCOMING HEARINGS ────────────────────────────────────────────────────────
function UpcomingHearingsPage() {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all"); // all | today | week | month
  const [uploadMap, setUploadMap] = useState({}); // caseId → file
  const [uploading, setUploading] = useState({});
  const [nextDateMap, setNextDateMap] = useState({});
  const [updatingDate, setUpdatingDate] = useState({});

  useEffect(() => {
    caseApi.getAll()
      .then(r => {
        const sorted = (r.cases || [])
          .filter(c => c.nextDate)
          .sort((a, b) => new Date(a.nextDate) - new Date(b.nextDate));
        setCases(sorted);
      })
      .catch(() => { })
      .finally(() => setLoading(false));
  }, []);

  const now = Date.now();
  const filtered = cases.filter(c => {
    const d = new Date(c.nextDate);
    if (filter === "today") return d.toDateString() === new Date().toDateString();
    if (filter === "week") return d >= now && d <= now + 7 * 86400000;
    if (filter === "month") return d >= now && d <= now + 30 * 86400000;
    return true;
  });

  const handleUploadLegal = async (caseId) => {
    const file = uploadMap[caseId];
    if (!file) return alert("Select a file first");
    setUploading(u => ({ ...u, [caseId]: true }));
    try {
      await caseApi.uploadLegalResource(caseId, file);
      alert("Legal document uploaded!");
      setUploadMap(m => { const n = { ...m }; delete n[caseId]; return n; });
    } catch (e) { alert(e.message); }
    finally { setUploading(u => ({ ...u, [caseId]: false })); }
  };

  const handleUpdateDate = async (caseId) => {
    const date = nextDateMap[caseId];
    if (!date) return alert("Pick a date first");
    setUpdatingDate(u => ({ ...u, [caseId]: true }));
    try {
      await caseApi.updateNextDate(caseId, date);
      setCases(prev => prev.map(c => c._id === caseId ? { ...c, nextDate: date } : c));
      setNextDateMap(m => { const n = { ...m }; delete n[caseId]; return n; });
      alert("Hearing date updated!");
    } catch (e) { alert(e.message); }
    finally { setUpdatingDate(u => ({ ...u, [caseId]: false })); }
  };

  const daysUntil = (d) => Math.ceil((new Date(d) - Date.now()) / 86400000);

  const urgencyColor = (d) => {
    const days = daysUntil(d);
    if (days < 0) return "bg-gray-100 text-gray-500";
    if (days === 0) return "bg-red-100 text-red-700";
    if (days <= 3) return "bg-orange-100 text-orange-700";
    if (days <= 7) return "bg-yellow-100 text-yellow-700";
    return "bg-green-100 text-green-700";
  };

  const urgencyLabel = (d) => {
    const days = daysUntil(d);
    if (days < 0) return "Past";
    if (days === 0) return "Today!";
    if (days === 1) return "Tomorrow!";
    return `${days} days`;
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-3xl text-[#0f172a]">Upcoming Hearings</h1>
          <p className="text-sm text-gray-400 mt-1">Cases sorted by next hearing date. Upload legal documents here.</p>
        </div>
        <div className="flex gap-2">
          {["all", "today", "week", "month"].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${filter === f ? "bg-[#0f172a] text-white" : "bg-white border border-gray-200 text-gray-600 hover:border-gray-300"}`}
            >{f === "all" ? "All" : f === "today" ? "Today" : f === "week" ? "This Week" : "This Month"}</button>
          ))}
        </div>
      </div>

      {loading ? <Loader /> : filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-16 text-center text-gray-300">
          <p className="text-5xl mb-4">📅</p>
          <p className="text-lg font-semibold text-gray-400">No hearings in this period</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(c => (
            <div key={c._id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
              {/* Header Row */}
              <div className="flex items-start justify-between gap-4 flex-wrap mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xs text-gray-400">{c.caseFileNumber}</span>
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${urgencyColor(c.nextDate)}`}>
                      {urgencyLabel(c.nextDate)}
                    </span>
                  </div>
                  <h3 className="font-semibold text-[#0f172a]">{c.title}</h3>
                  <p className="text-sm text-gray-400 mt-0.5">
                    {c.court} · Judge: {c.judge}
                    {c.client && <span> · Client: <strong>{c.client.username}</strong></span>}
                    {c.caseFileDate && <span> · Case File: {new Date(c.caseFileDate).toLocaleDateString("en-IN")}</span>}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-400">Next Hearing</p>
                  <p className="font-bold text-[#0f172a]">
                    {new Date(c.nextDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </p>
                  {c.assignedTo && <p className="text-xs text-gray-400 mt-0.5">Assigned: {c.assignedTo.username}</p>}
                </div>
              </div>

              {/* Action Row */}
              <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-50">

                {/* Upload Legal Document */}
                <div className="flex items-center gap-2">
                  <label className="cursor-pointer flex items-center gap-1.5 bg-gray-50 border border-gray-200 text-gray-600 px-3 py-2 rounded-lg text-xs font-semibold hover:border-[#c9a24d] hover:text-[#c9a24d] transition-colors">
                    📎 {uploadMap[c._id] ? uploadMap[c._id].name.slice(0, 20) + "…" : "Choose Legal Doc"}
                    <input
                      type="file"
                      className="hidden"
                      accept=".pdf,.doc,.docx"
                      onChange={e => e.target.files[0] && setUploadMap(m => ({ ...m, [c._id]: e.target.files[0] }))}
                    />
                  </label>
                  {uploadMap[c._id] && (
                    <button
                      onClick={() => handleUploadLegal(c._id)}
                      disabled={uploading[c._id]}
                      className="bg-[#0f172a] text-white px-3 py-2 rounded-lg text-xs font-semibold hover:bg-[#1e293b] disabled:opacity-50 transition-colors"
                    >
                      {uploading[c._id] ? "Uploading…" : "Upload"}
                    </button>
                  )}
                </div>

                {/* Update Next Date */}
                <div className="flex items-center gap-2 ml-auto">
                  <input
                    type="date"
                    className="border border-gray-200 rounded-lg px-3 py-2 text-xs bg-white focus:border-[#c9a24d] focus:outline-none"
                    value={nextDateMap[c._id] || ""}
                    min={new Date().toISOString().split("T")[0]}
                    onChange={e => setNextDateMap(m => ({ ...m, [c._id]: e.target.value }))}
                  />
                  <button
                    onClick={() => handleUpdateDate(c._id)}
                    disabled={updatingDate[c._id]}
                    className="bg-[#c9a24d] text-[#0f172a] px-3 py-2 rounded-lg text-xs font-semibold hover:bg-[#b8963e] disabled:opacity-50 transition-colors"
                  >
                    {updatingDate[c._id] ? "Saving…" : "Update Date"}
                  </button>
                </div>
              </div>

              {/* Case files uploaded by intern/associate */}
              {c.caseFiles?.length > 0 && (
                <div className="mt-3 pt-3 border-t border-gray-50">
                  <p className="text-xs font-semibold text-gray-400 mb-2">Case Updates ({c.caseFiles.length})</p>
                  <div className="flex flex-wrap gap-2">
                    {c.caseFiles.map((f, i) => (
                      <a key={i} href={f.filePath} target="_blank" rel="noopener noreferrer"
                        className="text-xs bg-green-50 text-green-700 hover:bg-green-100 px-3 py-1 rounded-lg transition-colors flex items-center gap-1">
                        📎 {f.fileName}
                        {f.uploadedBy?.username && <span className="text-[10px] text-gray-500">by {f.uploadedBy.username}</span>}
                      </a>
                    ))}
                  </div>
                </div>
              )}
              {/* Legal Resources already uploaded */}
              {c.legalResources?.length > 0 && (
                <div className="mt-3 pt-3 border-t border-gray-50">
                  <p className="text-xs font-semibold text-gray-400 mb-2">Uploaded Documents ({c.legalResources.length})</p>
                  <div className="flex flex-wrap gap-2">
                    {c.legalResources.map((r, i) => (
                      <a key={i} href={r.filePath} target="_blank" rel="noopener noreferrer"
                        className="text-xs bg-blue-50 text-blue-600 hover:bg-blue-100 px-3 py-1 rounded-lg transition-colors">
                        📄 {r.fileName}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── ALL CASES (with date sort + search + legal doc upload) ───────────────────
function AllCasesPage({ searchQuery }) {
  const [cases, setCases] = useState([]);
  const [allCases, setAllCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [assignMap, setAssignMap] = useState({});
  const [staff, setStaff] = useState([]);
  const [sortBy, setSortBy] = useState("nextDate"); // nextDate | caseDate | title
  const [sortDir, setSortDir] = useState("asc");
  const [uploadMap, setUploadMap] = useState({});
  const [uploading, setUploading] = useState({});
  const [expandedCase, setExpandedCase] = useState(null);

  useEffect(() => {
    Promise.all([caseApi.getAll(), userApi.getAll("intern"), userApi.getAll("associate")])
      .then(([caseRes, internRes, assocRes]) => {
        setAllCases(caseRes.cases || []);
        setCases(caseRes.cases || []);
        setStaff([...(internRes.users || []), ...(assocRes.users || [])]);
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  // Apply search filter
  useEffect(() => {
    if (!searchQuery) { setCases(allCases); return; }
    const q = searchQuery.toLowerCase();
    setCases(allCases.filter(c =>
      c.caseFileNumber?.toLowerCase().includes(q) ||
      c.title?.toLowerCase().includes(q) ||
      c.client?.username?.toLowerCase().includes(q) ||
      c.court?.toLowerCase().includes(q) ||
      c.judge?.toLowerCase().includes(q) ||
      c.stageCase?.toLowerCase().includes(q)
    ));
  }, [searchQuery, allCases]);

  const sorted = [...cases].sort((a, b) => {
    let va, vb;
    if (sortBy === "nextDate") { va = a.nextDate ? new Date(a.nextDate) : new Date("9999"); vb = b.nextDate ? new Date(b.nextDate) : new Date("9999"); }
    else if (sortBy === "caseDate") { va = new Date(a.caseDate); vb = new Date(b.caseDate); }
    else { va = a.title?.toLowerCase(); vb = b.title?.toLowerCase(); return sortDir === "asc" ? va?.localeCompare(vb) : vb?.localeCompare(va); }
    return sortDir === "asc" ? va - vb : vb - va;
  });

  const toggleSort = (col) => {
    if (sortBy === col) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortBy(col); setSortDir("asc"); }
  };

  const SortIcon = ({ col }) => sortBy === col ? (sortDir === "asc" ? " ↑" : " ↓") : " ↕";

  const handleAssign = async (caseId) => {
    const userId = assignMap[caseId];
    if (!userId) return alert("Select a staff member first");
    try {
      await caseApi.assign(caseId, userId);
      const res = await caseApi.getAll();
      setAllCases(res.cases || []);
    } catch (e) { alert("Error: " + e.message); }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this case?")) return;
    try {
      await caseApi.delete(id);
      setAllCases(p => p.filter(x => x._id !== id));
    } catch (e) { alert("Error: " + e.message); }
  };

  const handleUploadLegal = async (caseId) => {
    const file = uploadMap[caseId];
    if (!file) return alert("Select a file first");
    setUploading(u => ({ ...u, [caseId]: true }));
    try {
      await caseApi.uploadLegalResource(caseId, file);
      alert("Legal document uploaded!");
      setUploadMap(m => { const n = { ...m }; delete n[caseId]; return n; });
      // Refresh
      const res = await caseApi.getAll();
      setAllCases(res.cases || []);
    } catch (e) { alert(e.message); }
    finally { setUploading(u => ({ ...u, [caseId]: false })); }
  };

  if (loading) return <Loader />;
  if (error) return <ErrorMsg msg={error} />;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-3xl text-[#0f172a]">All Cases</h1>
          <p className="text-sm text-gray-400 mt-1">
            {searchQuery ? `${sorted.length} results for "${searchQuery}"` : `${sorted.length} total cases`}
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-500">
          Sort by:
          {["nextDate", "caseDate", "title"].map(col => (
            <button key={col} onClick={() => toggleSort(col)}
              className={`px-2.5 py-1.5 rounded-lg border font-semibold transition-colors ${sortBy === col ? "bg-[#0f172a] text-white border-[#0f172a]" : "bg-white border-gray-200 text-gray-600 hover:border-gray-300"}`}
            >
              {col === "nextDate" ? "Hearing Date" : col === "caseDate" ? "Case Date" : "Title"}
              <SortIcon col={col} />
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {sorted.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-16 text-center text-gray-300">
            <p className="text-5xl mb-4">🔍</p>
            <p className="text-lg font-semibold text-gray-400">
              {searchQuery ? `No cases match "${searchQuery}"` : "No cases found"}
            </p>
          </div>
        ) : sorted.map(c => {
          const isExpanded = expandedCase === c._id;
          const daysLeft = c.nextDate ? Math.ceil((new Date(c.nextDate) - Date.now()) / 86400000) : null;

          return (
            <div key={c._id} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              {/* Main row */}
              <div className="p-5 flex items-center gap-4 flex-wrap">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-mono text-xs text-gray-400">{c.caseFileNumber}</span>
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${statusColor(c.status)}`}>{c.status}</span>
                    {daysLeft !== null && daysLeft >= 0 && daysLeft <= 7 && (
                      <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${daysLeft <= 1 ? "bg-red-100 text-red-700" : daysLeft <= 3 ? "bg-orange-100 text-orange-700" : "bg-yellow-100 text-yellow-700"}`}>
                        🔔 {daysLeft === 0 ? "Hearing Today!" : daysLeft === 1 ? "Hearing Tomorrow!" : `Hearing in ${daysLeft}d`}
                      </span>
                    )}
                  </div>
                  <p className="font-semibold text-[#0f172a] truncate">{c.title}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {c.client?.username && <span>Client: {c.client.username} · </span>}
                    {c.court} · {c.stageCase}
                  </p>
                </div>

                <div className="flex flex-col text-right text-xs text-gray-400 gap-0.5">
                  {c.caseDate && <span>Filed: {new Date(c.caseDate).toLocaleDateString("en-IN")}</span>}
                  {c.caseFileDate && <span>Case File Date: {new Date(c.caseFileDate).toLocaleDateString("en-IN")}</span>}
                  {c.nextDate && (
                    <span className="font-semibold text-[#0f172a]">
                      Hearing: {new Date(c.nextDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </span>
                  )}
                  {c.assignedTo
                    ? <span className="text-green-600">✓ {c.assignedTo.username}</span>
                    : <span className="text-yellow-500">⚠ Unassigned</span>
                  }
                </div>

                <div className="flex gap-2 items-center">
                  <button
                    onClick={() => setExpandedCase(isExpanded ? null : c._id)}
                    className="text-xs text-[#0f172a] border border-gray-200 px-3 py-1.5 rounded-lg hover:border-[#c9a24d] hover:text-[#c9a24d] transition-colors font-semibold"
                  >
                    {isExpanded ? "Collapse ▲" : "Manage ▼"}
                  </button>
                  <button onClick={() => handleDelete(c._id)} className="text-xs text-red-400 hover:text-red-600 transition-colors">✕</button>
                </div>
              </div>

              {/* Expanded management panel */}
              {isExpanded && (
                <div className="border-t border-gray-100 bg-gray-50 p-5 space-y-4">

                  {/* Assign */}
                  <div>
                    <p className="text-xs font-semibold text-gray-500 mb-2">Assign to Staff</p>
                    <div className="flex gap-2">
                      <select
                        className="text-xs border border-gray-200 rounded-lg px-3 py-2 bg-white focus:border-[#c9a24d] focus:outline-none"
                        value={assignMap[c._id] || ""}
                        onChange={e => setAssignMap(m => ({ ...m, [c._id]: e.target.value }))}
                      >
                        <option value="">Select intern / associate…</option>
                        {staff.map(s => <option key={s._id} value={s._id}>{s.username} ({s.role})</option>)}
                      </select>
                      <button onClick={() => handleAssign(c._id)} className="bg-[#0f172a] text-white px-3 py-2 rounded-lg text-xs font-semibold hover:bg-[#1e293b] transition-colors">
                        Assign
                      </button>
                    </div>
                  </div>

                  {/* Upload Legal Document */}
                  <div>
                    <p className="text-xs font-semibold text-gray-500 mb-2">Upload Legal Document</p>
                    <div className="flex gap-2 items-center">
                      <label className="cursor-pointer flex items-center gap-1.5 bg-white border border-gray-200 text-gray-600 px-3 py-2 rounded-lg text-xs font-semibold hover:border-[#c9a24d] hover:text-[#c9a24d] transition-colors">
                        📎 {uploadMap[c._id] ? uploadMap[c._id].name.slice(0, 25) + "…" : "Choose File (PDF/DOC)"}
                        <input
                          type="file"
                          className="hidden"
                          accept=".pdf,.doc,.docx"
                          onChange={e => e.target.files[0] && setUploadMap(m => ({ ...m, [c._id]: e.target.files[0] }))}
                        />
                      </label>
                      {uploadMap[c._id] && (
                        <button
                          onClick={() => handleUploadLegal(c._id)}
                          disabled={uploading[c._id]}
                          className="bg-[#c9a24d] text-[#0f172a] px-3 py-2 rounded-lg text-xs font-semibold hover:bg-[#b8963e] disabled:opacity-50 transition-colors"
                        >
                          {uploading[c._id] ? "Uploading…" : "Upload"}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Existing case file uploads by intern/associate */}
                  {c.caseFiles?.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-gray-500 mb-2">Case Updates ({c.caseFiles.length})</p>
                      <div className="flex flex-wrap gap-2">
                        {c.caseFiles.map((f, i) => (
                          <a key={i} href={f.filePath} target="_blank" rel="noopener noreferrer"
                            className="text-xs bg-green-50 text-green-700 hover:bg-green-100 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1">
                            📎 {f.fileName}
                            {f.uploadedBy?.username && <span className="text-[10px] text-gray-500">by {f.uploadedBy.username}</span>}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Existing legal resources */}
                  {c.legalResources?.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-gray-500 mb-2">Uploaded Documents ({c.legalResources.length})</p>
                      <div className="flex flex-wrap gap-2">
                        {c.legalResources.map((r, i) => (
                          <a key={i} href={r.filePath} target="_blank" rel="noopener noreferrer"
                            className="text-xs bg-blue-50 text-blue-600 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1">
                            📄 {r.fileName}
                            {r.description && <span className="text-blue-400">· {r.description}</span>}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── CREATE CASE ──────────────────────────────────────────────────────────────
function CreateCasePage() {
  const [clients, setClients] = useState([]);
  const [form, setForm] = useState({ caseFileNumber: "", title: "", description: "", judge: "", court: "", caseDate: "", caseFileDate: "", nextDate: "", deal: "", stageCase: "Filing", client: "" });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  useEffect(() => { userApi.getAll("client").then(r => setClients(r.users || [])).catch(() => { }); }, []);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const inputCls = "w-full px-4 py-3 border border-gray-200 rounded-lg text-sm bg-gray-50 focus:border-[#C9A24D] focus:bg-white focus:outline-none transition-all";

  const handleSubmit = async () => {
    setLoading(true); setError(""); setSuccess("");
    try {
      await caseApi.create({ ...form, deal: Number(form.deal) });
      setSuccess("Case created successfully!");
      setForm({ caseFileNumber: "", title: "", description: "", judge: "", court: "", caseDate: "", caseFileDate: "", nextDate: "", deal: "", stageCase: "Filing", client: "" });
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif text-3xl text-[#0f172a]">Create New Case</h1>
        <p className="text-sm text-gray-400 mt-1">Fill in details to open a new case file.</p>
      </div>
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-8 max-w-2xl">
        {error && <div className="bg-red-50 text-red-600 rounded-lg p-3 text-sm mb-6">{error}</div>}
        {success && <div className="bg-green-50 text-green-600 rounded-lg p-3 text-sm mb-6">{success}</div>}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label className="text-xs font-semibold text-gray-500 mb-1 block">Case File Number *</label><input className={inputCls} value={form.caseFileNumber} onChange={e => set("caseFileNumber", e.target.value)} /></div>
          <div><label className="text-xs font-semibold text-gray-500 mb-1 block">Title *</label><input className={inputCls} value={form.title} onChange={e => set("title", e.target.value)} /></div>
          <div className="sm:col-span-2"><label className="text-xs font-semibold text-gray-500 mb-1 block">Description *</label><textarea className={inputCls + " h-24 resize-none"} value={form.description} onChange={e => set("description", e.target.value)} /></div>
          <div><label className="text-xs font-semibold text-gray-500 mb-1 block">Judge *</label><input className={inputCls} value={form.judge} onChange={e => set("judge", e.target.value)} /></div>
          <div><label className="text-xs font-semibold text-gray-500 mb-1 block">Court *</label><input className={inputCls} value={form.court} onChange={e => set("court", e.target.value)} /></div>
          <div><label className="text-xs font-semibold text-gray-500 mb-1 block">Case Date *</label><input type="date" className={inputCls} value={form.caseDate} onChange={e => set("caseDate", e.target.value)} /></div>
          <div><label className="text-xs font-semibold text-gray-500 mb-1 block">Case File Date</label><input type="date" className={inputCls} value={form.caseFileDate} onChange={e => set("caseFileDate", e.target.value)} /></div>
          <div><label className="text-xs font-semibold text-gray-500 mb-1 block">Next Hearing Date</label><input type="date" className={inputCls} value={form.nextDate} onChange={e => set("nextDate", e.target.value)} /></div>
          <div><label className="text-xs font-semibold text-gray-500 mb-1 block">Deal Amount (₹)</label><input type="number" className={inputCls} value={form.deal} onChange={e => set("deal", e.target.value)} /></div>
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1 block">Stage *</label>
            <select className={inputCls} value={form.stageCase} onChange={e => set("stageCase", e.target.value)}>
              {["Filing", "Under Investigation", "Pre-Trial", "Trial", "Judgement", "Closed", "Appeal"].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-gray-500 mb-1 block">Client *</label>
            <select className={inputCls} value={form.client} onChange={e => set("client", e.target.value)}>
              <option value="">Select a client…</option>
              {clients.map(c => <option key={c._id} value={c._id}>{c.username} ({c.email})</option>)}
            </select>
          </div>
        </div>
        <button onClick={handleSubmit} disabled={loading} className="mt-6 bg-[#0f172a] text-white px-6 py-3 rounded-lg font-semibold text-sm hover:bg-[#1e293b] transition-colors disabled:opacity-50">
          {loading ? "Creating…" : "Create Case"}
        </button>
      </div>
    </div>
  );
}

// ─── INTERNS PAGE ─────────────────────────────────────────────────────────────
function InternsPage({ searchQuery }) {
  const [interns, setInterns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ username: "", email: "", password: "", role: "intern", phone: "", address: "", pincode: "" });
  const [creating, setCreating] = useState(false);

  const fetchInterns = () => {
    setLoading(true);
    Promise.all([userApi.getAll("intern"), userApi.getAll("associate")])
      .then(([i, a]) => setInterns([...(i.users || []), ...(a.users || [])]))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(fetchInterns, []);

  const filtered = interns.filter(u => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return u.username?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q);
  });

  const handleCreate = async () => {
    const requiresContact = ["intern", "associate", "student"].includes(form.role);
    if (!form.username || !form.email || !form.password || (requiresContact && (!form.phone || !form.address || !form.pincode))) {
      return alert("Name, email, password, phone, address and pincode are required for this account");
    }
    setCreating(true);
    try {
      await userApi.create(form);
      setShowCreate(false);
      setForm({ username: "", email: "", password: "", role: "intern", phone: "", address: "", pincode: "" });
      fetchInterns();
    } catch (e) { alert(e.message); }
    finally { setCreating(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this user?")) return;
    try { await userApi.delete(id); setInterns(i => i.filter(x => x._id !== id)); }
    catch (e) { alert(e.message); }
  };

  const roleColor = r => ({ intern: "bg-blue-100 text-blue-700", associate: "bg-purple-100 text-purple-700" }[r] || "bg-gray-100 text-gray-600");

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-3xl text-[#0f172a]">Team Members</h1>
          <p className="text-sm text-gray-400 mt-1">{searchQuery ? `${filtered.length} results for "${searchQuery}"` : "Interns and Associates in the system."}</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="bg-[#c9a24d] text-[#0f172a] px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-[#b8963e] transition-colors">+ Add Member</button>
      </div>
      {showCreate && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 mb-6 max-w-lg">
          <h3 className="font-semibold text-[#0f172a] mb-4">Add New Team Member</h3>
          <div className="space-y-3">
            <input className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm" placeholder="Full Name" value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))} />
            <input className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm" placeholder="Email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
            <input type="password" className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm" placeholder="Password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
            <select className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
              <option value="intern">Intern</option>
              <option value="associate">Associate</option>
              <option value="client">Client</option>
              <option value="student">Student</option>
            </select>
            {["intern", "associate", "student"].includes(form.role) && (
              <>
                <input className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm" placeholder="Phone Number *" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
                <input className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm" placeholder="Address *" value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} />
                <input className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm" placeholder="Pincode *" value={form.pincode} onChange={e => setForm(f => ({ ...f, pincode: e.target.value }))} />
              </>
            )}
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={handleCreate} disabled={creating} className="bg-[#0f172a] text-white px-4 py-2 rounded-lg text-sm font-semibold disabled:opacity-50">{creating ? "Creating…" : "Create"}</button>
            <button onClick={() => setShowCreate(false)} className="bg-gray-100 text-gray-600 px-4 py-2 rounded-lg text-sm font-semibold">Cancel</button>
          </div>
        </div>
      )}
      {loading ? <Loader /> : error ? <ErrorMsg msg={error} /> : (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  {["Name", "Email", "Role", "Actions"].map(h => (
                    <th key={h} className="text-left px-6 py-3 text-xs text-gray-400 uppercase tracking-wide font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={4} className="text-center py-10 text-gray-300">No team members found</td></tr>
                ) : filtered.map(intern => (
                  <tr key={intern._id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-[#0f172a]">{intern.username}</td>
                    <td className="px-6 py-4 text-gray-500">{intern.email}</td>
                    <td className="px-6 py-4"><span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${roleColor(intern.role)}`}>{intern.role}</span></td>
                    <td className="px-6 py-4">
                      <button onClick={() => handleDelete(intern._id)} className="text-xs text-red-500 hover:underline">Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── USER CONTROL ─────────────────────────────────────────────────────────────
function UserControlPage({ searchQuery }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ username: "", email: "", password: "", role: "client", phone: "", address: "", pincode: "" });
  const [creating, setCreating] = useState(false);

  const fetchUsers = () => {
    setLoading(true);
    userApi.getAll().then(r => setUsers(r.users || [])).catch(() => { }).finally(() => setLoading(false));
  };

  useEffect(fetchUsers, []);

  const handleDelete = async (id) => {
    if (!confirm("Delete this user?")) return;
    try { await userApi.delete(id); setUsers(u => u.filter(x => x._id !== id)); }
    catch (e) { alert(e.message); }
  };

  const handleCreate = async () => {
    const requiresContact = ["intern", "associate", "student"].includes(form.role);
    if (!form.username || !form.email || !form.password || (requiresContact && (!form.phone || !form.address || !form.pincode))) {
      return alert("Name, email, password, phone, address and pincode are required for this account");
    }
    setCreating(true);
    try {
      await userApi.create(form);
      setShowCreate(false);
      setForm({ username: "", email: "", password: "", role: "client", phone: "", address: "", pincode: "" });
      fetchUsers();
    } catch (e) { alert(e.message); }
    finally { setCreating(false); }
  };

  const roleColor = r => ({
    admin: "bg-red-100 text-red-700", techadmin: "bg-orange-100 text-orange-700",
    intern: "bg-blue-100 text-blue-700", associate: "bg-purple-100 text-purple-700",
    client: "bg-green-100 text-green-700", student: "bg-yellow-100 text-yellow-700",
  }[r] || "bg-gray-100 text-gray-600");

  const roles = ["all", "admin", "intern", "associate", "client", "student", "techadmin"];

  const filtered = users.filter(u => {
    const matchRole = filter === "all" || u.role === filter;
    const q = searchQuery?.toLowerCase();
    const matchSearch = !q || u.username?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q);
    return matchRole && matchSearch;
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-3xl text-[#0f172a]">User Control</h1>
          <p className="text-sm text-gray-400 mt-1">{searchQuery ? `${filtered.length} results for "${searchQuery}"` : "Manage all users across every role."}</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="bg-[#c9a24d] text-[#0f172a] px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-[#b8963e] transition-colors">+ Add User</button>
      </div>

      {showCreate && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 mb-6 max-w-lg">
          <h3 className="font-semibold text-[#0f172a] mb-4">Create New User</h3>
          <div className="space-y-3">
            <input className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm" placeholder="Full Name" value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))} />
            <input className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm" placeholder="Email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
            <input type="password" className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm" placeholder="Password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
            <select className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
              <option value="client">Client</option>
              <option value="intern">Intern</option>
              <option value="associate">Associate</option>
              <option value="student">Student</option>
            </select>
            {["intern", "associate", "student"].includes(form.role) && (
              <>
                <input className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm" placeholder="Phone Number *" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
                <input className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm" placeholder="Address *" value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} />
                <input className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm" placeholder="Pincode *" value={form.pincode} onChange={e => setForm(f => ({ ...f, pincode: e.target.value }))} />
              </>
            )}
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={handleCreate} disabled={creating} className="bg-[#0f172a] text-white px-4 py-2 rounded-lg text-sm font-semibold disabled:opacity-50">{creating ? "Creating…" : "Create"}</button>
            <button onClick={() => setShowCreate(false)} className="bg-gray-100 text-gray-600 px-4 py-2 rounded-lg text-sm font-semibold">Cancel</button>
          </div>
        </div>
      )}

      <div className="flex gap-2 flex-wrap mb-4">
        {roles.map(r => (
          <button key={r} onClick={() => setFilter(r)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${filter === r ? "bg-[#0f172a] text-white" : "bg-white border border-gray-200 text-gray-600 hover:border-gray-300"}`}
          >{r}</button>
        ))}
      </div>

      {loading ? <Loader /> : (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-3 border-b border-gray-100">
            <span className="text-xs text-gray-400">{filtered.length} users</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  {["Name", "Email", "Role", "Joined", "Actions"].map(h => (
                    <th key={h} className="text-left px-6 py-3 text-xs text-gray-400 uppercase tracking-wide font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={5} className="text-center py-10 text-gray-300">No users found</td></tr>
                ) : filtered.map(u => (
                  <tr key={u._id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-[#0f172a]">{u.username}</td>
                    <td className="px-6 py-4 text-gray-500">{u.email}</td>
                    <td className="px-6 py-4"><span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${roleColor(u.role)}`}>{u.role}</span></td>
                    <td className="px-6 py-4 text-gray-400 text-xs">{new Date(u.createdAt).toLocaleDateString("en-IN")}</td>
                    <td className="px-6 py-4">
                      <button onClick={() => handleDelete(u._id)} className="text-xs text-red-500 hover:underline">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── CASE REQUESTS ────────────────────────────────────────────────────────────
function CaseRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    serviceApi.getAll().then(r => setRequests(r.serviceRequests || [])).catch(() => { }).finally(() => setLoading(false));
  }, []);

  const handle = async (id, action) => {
    try {
      if (action === "accept") await serviceApi.accept(id);
      else await serviceApi.reject(id);
      setRequests(r => r.map(x => x._id === id ? { ...x, status: action === "accept" ? "Accepted" : "Rejected" } : x));
    } catch (e) { alert(e.message); }
  };

  const pending = requests.filter(r => r.status === "Pending");
  const sColor = s => ({ Pending: "bg-yellow-100 text-yellow-700", Accepted: "bg-green-100 text-green-700", Rejected: "bg-red-100 text-red-700" }[s] || "bg-gray-100");

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-3xl text-[#0f172a]">Case Requests</h1>
          <p className="text-sm text-gray-400 mt-1">Review incoming service requests from clients.</p>
        </div>
        {pending.length > 0 && <span className="bg-red-100 text-red-700 font-bold px-3 py-1 rounded-full text-sm">{pending.length} Pending</span>}
      </div>
      {loading ? <Loader /> : requests.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-16 text-center text-gray-300">
          <p className="text-5xl mb-4">📥</p><p className="text-lg font-semibold text-gray-400">No requests yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map(req => (
            <div key={req._id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 flex items-center justify-between gap-4 flex-wrap">
              <div>
                <p className="font-semibold text-[#0f172a]">{req.serviceType}</p>
                <p className="text-sm text-gray-500">{req.client?.username || "Unknown"} · {new Date(req.createdAt).toLocaleDateString()}</p>
                <p className="text-sm text-gray-400 mt-1">{req.description}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${sColor(req.status)}`}>{req.status}</span>
                {req.status === "Pending" && (
                  <>
                    <button onClick={() => handle(req._id, "accept")} className="bg-[#0f172a] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#1e293b] transition-colors">Accept</button>
                    <button onClick={() => handle(req._id, "reject")} className="bg-gray-100 text-gray-600 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-gray-200 transition-colors">Decline</button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── BLOGS ────────────────────────────────────────────────────────────────────
function BlogsPage() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ title: "", content: "" });
  const [creating, setCreating] = useState(false);
  const [selected, setSelected] = useState(null);

  const fetchBlogs = () => {
    setLoading(true);
    blogApi.getAll().then(r => setBlogs(r.blogs || [])).catch(() => { }).finally(() => setLoading(false));
  };

  useEffect(fetchBlogs, []);

  const handleCreate = async () => {
    if (!form.title || !form.content) return alert("Title and content are required");
    setCreating(true);
    try { await blogApi.create(form); setShowCreate(false); setForm({ title: "", content: "" }); fetchBlogs(); }
    catch (e) { alert(e.message); }
    finally { setCreating(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this blog?")) return;
    try { await blogApi.delete(id); setBlogs(b => b.filter(x => x._id !== id)); }
    catch (e) { alert(e.message); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div><h1 className="font-serif text-3xl text-[#0f172a]">Blogs</h1><p className="text-sm text-gray-400 mt-1">Publish and manage legal blog posts.</p></div>
        <button onClick={() => setShowCreate(true)} className="bg-[#c9a24d] text-[#0f172a] px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-[#b8963e] transition-colors">+ New Blog</button>
      </div>
      {showCreate && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 mb-6 max-w-2xl">
          <h3 className="font-semibold text-[#0f172a] mb-4">Write New Blog</h3>
          <div className="space-y-3">
            <input className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm bg-gray-50 focus:border-[#C9A24D] focus:outline-none" placeholder="Blog Title" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
            <textarea className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm bg-gray-50 focus:border-[#C9A24D] focus:outline-none h-48 resize-none" placeholder="Write your blog content here…" value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} />
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={handleCreate} disabled={creating} className="bg-[#0f172a] text-white px-4 py-2 rounded-lg text-sm font-semibold disabled:opacity-50">{creating ? "Publishing…" : "Publish"}</button>
            <button onClick={() => setShowCreate(false)} className="bg-gray-100 text-gray-600 px-4 py-2 rounded-lg text-sm font-semibold">Cancel</button>
          </div>
        </div>
      )}
      {loading ? <Loader /> : blogs.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-16 text-center text-gray-300">
          <p className="text-5xl mb-4">📰</p><p className="text-lg font-semibold text-gray-400">No blogs yet — publish your first one!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {blogs.map(blog => (
            <div key={blog._id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-start justify-between gap-2 mb-2">
                <h3 className="font-serif font-bold text-[#0f172a] cursor-pointer hover:text-[#c9a24d] transition-colors" onClick={() => setSelected(blog)}>{blog.title}</h3>
                <button onClick={() => handleDelete(blog._id)} className="text-xs text-red-400 hover:text-red-600 shrink-0">Delete</button>
              </div>
              <p className="text-xs text-gray-400 mb-2">{new Date(blog.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
              <p className="text-sm text-gray-500 line-clamp-3">{blog.content}</p>
              <button onClick={() => setSelected(blog)} className="mt-3 text-xs font-semibold text-[#c9a24d] hover:underline">Read →</button>
            </div>
          ))}
        </div>
      )}
      {selected && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9999] flex items-center justify-center p-4" onClick={e => e.target === e.currentTarget && setSelected(null)}>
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

// ─── AUDIT ────────────────────────────────────────────────────────────────────
function AuditPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    logApi.getAll().then(r => setLogs(r.logs || [])).catch(() => { }).finally(() => setLoading(false));
  }, []);

  const typeColor = t => ({ Success: "bg-green-100 text-green-700", Warning: "bg-yellow-100 text-yellow-700", Failed: "bg-red-100 text-red-700" }[t] || "bg-blue-100 text-blue-700");

  return (
    <div>
      <div className="mb-8"><h1 className="font-serif text-3xl text-[#0f172a]">Global Audit Trail</h1><p className="text-sm text-gray-400 mt-1">Complete log of all system activities.</p></div>
      {loading ? <Loader /> : (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  {["Time", "User", "Role", "Action", "Description", "IP", "Status"].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs text-gray-400 uppercase tracking-wide font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {logs.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-10 text-gray-300">No logs yet</td></tr>
                ) : logs.map((log, i) => (
                  <tr key={i} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                    <td className="px-4 py-3 text-gray-400 text-xs">{new Date(log.createdAt).toLocaleString()}</td>
                    <td className="px-4 py-3 font-semibold text-[#0f172a]">{log.username}</td>
                    <td className="px-4 py-3 text-gray-500 text-xs capitalize">{log.role}</td>
                    <td className="px-4 py-3 text-xs font-mono text-gray-600">{log.action}</td>
                    <td className="px-4 py-3 text-gray-500 text-xs">{log.description}</td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-400">{log.ip}</td>
                    <td className="px-4 py-3"><span className={`text-[11px] font-bold px-2 py-1 rounded-full ${typeColor(log.status)}`}>{log.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── MAIN EXPORT ──────────────────────────────────────────────────────────────

// ─── COURSES (Admin) ──────────────────────────────────────────────────────────
// Completely self-contained. Three views: "list" | "add" | "detail"
// Each subject has its own independent upload form (no shared state bugs).

function SubjectRow({ subject, index, courseId, onDelete }) {
  const [open, setOpen] = useState(false);
  const [mats, setMats] = useState([]);
  const [matsLoaded, setMatsLoaded] = useState(false);
  const [matsLoading, setMatsLoading] = useState(false);

  // Per-subject upload form — completely isolated
  const [matTitle, setMatTitle] = useState("");
  const [matType, setMatType] = useState("PDF");
  const [matFile, setMatFile] = useState(null);
  const [lectureUrl, setLectureUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState({ type: "", text: "" });

  const fileInputRef = useState(null);

  const loadMaterials = async () => {
    if (matsLoaded) return;
    setMatsLoading(true);
    try {
      const r = await materialApi.getBySubject(subject._id);
      setMats(r.materials || []);
      setMatsLoaded(true);
    } catch { }
    finally { setMatsLoading(false); }
  };

  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (next) loadMaterials();
  };

  const handleUpload = async () => {
    if (!matTitle.trim()) { setUploadMsg({ type: "error", text: "Enter a title" }); return; }
    if (matType === "PDF" && !matFile) { setUploadMsg({ type: "error", text: "Select a PDF file" }); return; }
    if (matType === "Lecture" && !lectureUrl.trim()) { setUploadMsg({ type: "error", text: "Enter a lecture URL" }); return; }

    setUploading(true); setUploadMsg({ type: "", text: "" });
    try {
      const fd = new FormData();
      fd.append("title", matTitle.trim());
      fd.append("type", matType);
      fd.append("subjectId", subject._id);
      fd.append("courseId", courseId);
      if (matType === "PDF" && matFile) fd.append("file", matFile);
      if (matType === "Lecture") fd.append("lectureUrl", lectureUrl.trim());

      const r = await materialApi.upload(fd);
      setMats(prev => [...prev, r.material]);
      setMatTitle(""); setMatFile(null); setLectureUrl("");
      setUploadMsg({ type: "success", text: "Material uploaded!" });
      setTimeout(() => setUploadMsg({ type: "", text: "" }), 2500);
    } catch (e) { setUploadMsg({ type: "error", text: e.message }); }
    finally { setUploading(false); }
  };

  const handleDeleteMat = async (matId) => {
    if (!confirm("Delete this material?")) return;
    try {
      await materialApi.delete(matId);
      setMats(prev => prev.filter(m => m._id !== matId));
    } catch (e) { alert(e.message); }
  };

  const inputCls = "w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50 focus:border-[#C9A24D] focus:bg-white focus:outline-none transition-all";

  return (
    <div className="border-b border-gray-100 last:border-b-0">
      {/* Subject header row */}
      <div className="flex items-center px-6 py-4 hover:bg-gray-50/60 transition-colors">
        <button onClick={toggle} className="flex items-center gap-3 flex-1 text-left">
          <span className="w-7 h-7 rounded-full bg-[#0f172a] text-white text-xs flex items-center justify-center font-bold shrink-0">
            {index + 1}
          </span>
          <span className="font-semibold text-[#0f172a] text-sm">{subject.name}</span>
          <span className="text-gray-400 text-xs ml-1">{open ? "▲" : "▼"}</span>
        </button>
        <button
          onClick={() => onDelete(subject._id)}
          className="text-xs text-red-400 hover:text-red-600 ml-4 px-2 py-1 rounded hover:bg-red-50 transition-colors"
        >
          🗑 Delete
        </button>
      </div>

      {/* Expanded materials panel */}
      {open && (
        <div className="bg-gray-50 px-6 py-4 border-t border-gray-100">

          {/* Material list */}
          {matsLoading ? (
            <p className="text-xs text-gray-400 py-2">Loading materials…</p>
          ) : mats.length === 0 ? (
            <p className="text-xs text-gray-400 py-2 mb-3">No materials yet — upload one below.</p>
          ) : (
            <ul className="space-y-2 mb-4">
              {mats.map(mat => (
                <li key={mat._id} className="flex items-center gap-3 bg-white rounded-lg px-4 py-3 border border-gray-100">
                  <span className="text-xl shrink-0">{mat.type === "PDF" ? "📄" : "🎬"}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[#0f172a] truncate">{mat.title}</p>
                    <p className="text-[10px] text-gray-400 uppercase tracking-wide">{mat.type}</p>
                  </div>
                  {mat.type === "PDF" && mat.fileUrl && (
                    <a href={mat.fileUrl} target="_blank" rel="noopener noreferrer"
                      className="text-xs text-[#c9a24d] hover:underline font-semibold shrink-0">
                      Open PDF
                    </a>
                  )}
                  {mat.type === "Lecture" && mat.lectureUrl && (
                    <a href={mat.lectureUrl} target="_blank" rel="noopener noreferrer"
                      className="text-xs text-[#c9a24d] hover:underline font-semibold shrink-0">
                      Open Link
                    </a>
                  )}
                  <button onClick={() => handleDeleteMat(mat._id)}
                    className="text-xs text-red-400 hover:text-red-600 ml-1 shrink-0">🗑</button>
                </li>
              ))}
            </ul>
          )}

          {/* Upload form */}
          <div className="bg-white rounded-xl border border-dashed border-gray-300 p-4 space-y-3">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">+ Upload Material</p>

            {uploadMsg.text && (
              <div className={`rounded-lg px-3 py-2 text-xs ${uploadMsg.type === "error" ? "bg-red-50 text-red-600" : "bg-green-50 text-green-600"}`}>
                {uploadMsg.text}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-semibold text-gray-400 mb-1 block">Material Title *</label>
                <input
                  className={inputCls}
                  placeholder="e.g. Introduction to IPC"
                  value={matTitle}
                  onChange={e => setMatTitle(e.target.value)}
                />
              </div>
              <div>
                <label className="text-[10px] font-semibold text-gray-400 mb-1 block">Type *</label>
                <select
                  className={inputCls}
                  value={matType}
                  onChange={e => { setMatType(e.target.value); setMatFile(null); setLectureUrl(""); }}
                >
                  <option value="PDF">📄 PDF Document</option>
                  <option value="Lecture">🎬 Lecture (Video URL)</option>
                </select>
              </div>
            </div>

            {matType === "PDF" ? (
              <div>
                <label className="text-[10px] font-semibold text-gray-400 mb-1 block">PDF File *</label>
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={e => setMatFile(e.target.files[0] || null)}
                  className="text-sm text-gray-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-[#0f172a] file:text-white file:text-xs file:font-semibold cursor-pointer"
                />
                {matFile && <p className="text-[10px] text-green-600 mt-1">✓ {matFile.name}</p>}
              </div>
            ) : (
              <div>
                <label className="text-[10px] font-semibold text-gray-400 mb-1 block">Video / Lecture URL * (YouTube, Drive, etc.)</label>
                <input
                  className={inputCls}
                  placeholder="https://youtube.com/watch?v=..."
                  value={lectureUrl}
                  onChange={e => setLectureUrl(e.target.value)}
                />
              </div>
            )}

            <button
              onClick={handleUpload}
              disabled={uploading}
              className="px-5 py-2 bg-[#c9a24d] text-white rounded-lg text-xs font-bold hover:bg-[#b8912e] disabled:opacity-50 transition-colors"
            >
              {uploading ? "Uploading…" : "Upload Material"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function CoursesPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("list"); // "list" | "add" | "detail"
  const [selected, setSelected] = useState(null);

  // Add-course form state — isolated from everything else
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [price, setPrice] = useState("");
  const [discount, setDiscount] = useState("0");
  const [thumbnail, setThumbnail] = useState("");
  const [formLoading, setFormLoading] = useState(false);
  const [formMsg, setFormMsg] = useState({ type: "", text: "" });

  // Subject state for detail view
  const [subjects, setSubjects] = useState([]);
  const [subLoading, setSubLoading] = useState(false);
  const [newSubName, setNewSubName] = useState("");
  const [addingSub, setAddingSub] = useState(false);
  const [toggling, setToggling] = useState({});

  const inputCls = "w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm bg-gray-50 focus:border-[#C9A24D] focus:bg-white focus:outline-none transition-all";

  const fetchCourses = async () => {
    setLoading(true);
    try { const r = await courseApi.getAllAdmin(); setCourses(r.courses || []); }
    catch { } finally { setLoading(false); }
  };

  useEffect(() => { fetchCourses(); }, []);

  const openDetail = async (course) => {
    setSelected(course);
    setSubjects([]);
    setNewSubName("");
    setView("detail");
    setSubLoading(true);
    try { const r = await subjectApi.getByCourse(course._id); setSubjects(r.subjects || []); }
    catch { } finally { setSubLoading(false); }
  };

  const goList = () => { setView("list"); setSelected(null); };

  const handleAddCourse = async () => {
    if (!title.trim() || !desc.trim() || !price) {
      setFormMsg({ type: "error", text: "Title, description and price are required" }); return;
    }
    const discountNum = Number(discount);
    if (discountNum < 0 || discountNum > 100) {
      setFormMsg({ type: "error", text: "Discount must be between 0 and 100" }); return;
    }
    setFormLoading(true); setFormMsg({ type: "", text: "" });
    try {
      await courseApi.addCourse({ title: title.trim(), description: desc.trim(), price: Number(price), discount: discountNum, thumbnail: thumbnail.trim() });
      setFormMsg({ type: "success", text: "Course created! You can now manage it from the list." });
      setTitle(""); setDesc(""); setPrice(""); setDiscount("0"); setThumbnail("");
      fetchCourses();
    } catch (e) { setFormMsg({ type: "error", text: e.message }); }
    finally { setFormLoading(false); }
  };

  const handleTogglePublish = async (courseId, e) => {
    e?.stopPropagation();
    setToggling(t => ({ ...t, [courseId]: true }));
    try {
      await courseApi.togglePublish(courseId);
      setCourses(prev => prev.map(c => c._id === courseId ? { ...c, isPublished: !c.isPublished } : c));
      if (selected?._id === courseId) setSelected(s => ({ ...s, isPublished: !s.isPublished }));
    } catch (e) { alert(e.message); }
    finally { setToggling(t => ({ ...t, [courseId]: false })); }
  };

  const handleDeleteCourse = async (courseId, e) => {
    e?.stopPropagation();
    if (!confirm("Delete this course? All subjects and materials will be lost.")) return;
    try {
      await courseApi.deleteCourse(courseId);
      fetchCourses();
      if (view === "detail") goList();
    } catch (e) { alert(e.message); }
  };

  const handleAddSubject = async () => {
    if (!newSubName.trim()) return;
    setAddingSub(true);
    try {
      const r = await subjectApi.addSubject({ name: newSubName.trim(), course: selected._id });
      setSubjects(prev => [...prev, r.subject]);
      setNewSubName("");
    } catch (e) { alert(e.message); }
    finally { setAddingSub(false); }
  };

  const handleDeleteSubject = async (subId) => {
    if (!confirm("Delete this subject and all its materials?")) return;
    try {
      await subjectApi.deleteSubject(subId);
      setSubjects(prev => prev.filter(s => s._id !== subId));
    } catch (e) { alert(e.message); }
  };

  // ── ADD COURSE VIEW ──────────────────────────────────────────────────────────
  if (view === "add") return (
    <div>
      <button onClick={() => { goList(); setFormMsg({ type: "", text: "" }); }}
        className="flex items-center gap-2 text-sm text-gray-400 hover:text-[#0f172a] mb-6 transition-colors">
        ← Back to Courses
      </button>
      <h1 className="font-serif text-3xl text-[#0f172a] mb-2">Add New Course</h1>
      <p className="text-sm text-gray-400 mb-8">Fill in the details below. You can add subjects and materials after creating the course.</p>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-8 max-w-xl">
        {formMsg.text && (
          <div className={`rounded-lg p-3 text-sm mb-5 ${formMsg.type === "error" ? "bg-red-50 text-red-600" : "bg-green-50 text-green-600"}`}>
            {formMsg.text}
          </div>
        )}
        <div className="space-y-5">
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1.5 block">Course Title *</label>
            <input className={inputCls} placeholder="e.g. Introduction to Criminal Law" value={title} onChange={e => setTitle(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1.5 block">Description *</label>
            <textarea
              className={inputCls + " h-28 resize-none"}
              placeholder="What will students learn in this course?"
              value={desc}
              onChange={e => setDesc(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-gray-500 mb-1.5 block">Price (₹) *</label>
              <input type="number" min="0" className={inputCls} placeholder="999" value={price} onChange={e => setPrice(e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 mb-1.5 block">Discount (%)</label>
              <input type="number" min="0" max="100" className={inputCls} placeholder="0" value={discount} onChange={e => setDiscount(e.target.value)} />
              {discount > 0 && price > 0 && (
                <p className="text-[10px] text-green-600 mt-1">
                  Final price: ₹{Math.round(Number(price) - (Number(price) * Number(discount) / 100))}
                </p>
              )}
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1.5 block">Thumbnail URL <span className="text-gray-400 font-normal">(optional)</span></label>
            <input className={inputCls} placeholder="https://example.com/image.jpg" value={thumbnail} onChange={e => setThumbnail(e.target.value)} />
          </div>
        </div>
        <button
          onClick={handleAddCourse}
          disabled={formLoading}
          className="mt-6 w-full bg-[#0f172a] text-white py-3 rounded-lg font-semibold text-sm hover:bg-[#1e293b] disabled:opacity-50 transition-colors"
        >
          {formLoading ? "Creating Course…" : "Create Course"}
        </button>
      </div>
    </div>
  );

  // ── DETAIL / MANAGE VIEW ─────────────────────────────────────────────────────
  if (view === "detail" && selected) return (
    <div>
      <button onClick={goList} className="flex items-center gap-2 text-sm text-gray-400 hover:text-[#0f172a] mb-6 transition-colors">
        ← Back to Courses
      </button>

      {/* Course info card */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 mb-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-start gap-4">
            {selected.thumbnail ? (
              <img src={selected.thumbnail} alt="" className="w-20 h-20 rounded-xl object-cover border border-gray-100 shrink-0" />
            ) : (
              <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-[#0f172a] to-[#1e3a5f] flex items-center justify-center shrink-0">
                <span className="text-3xl">🎓</span>
              </div>
            )}
            <div>
              <h1 className="font-serif text-2xl text-[#0f172a] leading-tight">{selected.title}</h1>
              <p className="text-sm text-gray-400 mt-1 max-w-lg">{selected.description}</p>
              <div className="flex items-center gap-3 mt-3 flex-wrap">
                <span className="text-xl font-bold text-[#0f172a]">₹{selected.finalPrice ?? selected.price}</span>
                {selected.discount > 0 && <>
                  <span className="text-sm text-gray-400 line-through">₹{selected.price}</span>
                  <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-0.5 rounded-full">{selected.discount}% OFF</span>
                </>}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={(e) => handleTogglePublish(selected._id, e)}
              disabled={!!toggling[selected._id]}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors ${selected.isPublished
                ? "bg-green-100 text-green-700 hover:bg-green-200"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
            >
              {toggling[selected._id] ? "…" : selected.isPublished ? "✅ Published — Click to Unpublish" : "⚪ Draft — Click to Publish"}
            </button>
            <button
              onClick={(e) => handleDeleteCourse(selected._id, e)}
              className="px-4 py-2 rounded-lg text-xs font-bold bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
            >
              🗑 Delete Course
            </button>
          </div>
        </div>
      </div>

      {/* Add subject */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 mb-5">
        <h3 className="font-semibold text-[#0f172a] mb-1">Add Subject</h3>
        <p className="text-xs text-gray-400 mb-3">Subjects organise your course into topics. After adding a subject, expand it to upload PDFs or lecture videos.</p>
        <div className="flex gap-3">
          <input
            className="flex-1 px-4 py-2.5 border border-gray-200 rounded-lg text-sm bg-gray-50 focus:border-[#C9A24D] focus:bg-white focus:outline-none transition-all"
            placeholder="Subject name, e.g. Introduction to IPC"
            value={newSubName}
            onChange={e => setNewSubName(e.target.value)}
            onKeyDown={e => e.key === "Enter" && !addingSub && handleAddSubject()}
          />
          <button
            onClick={handleAddSubject}
            disabled={addingSub || !newSubName.trim()}
            className="px-6 py-2.5 bg-[#0f172a] text-white rounded-lg text-sm font-semibold hover:bg-[#1e293b] disabled:opacity-50 transition-colors shrink-0"
          >
            {addingSub ? "Adding…" : "Add Subject"}
          </button>
        </div>
      </div>

      {/* Subjects list */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-[#0f172a]">Subjects & Study Materials</h3>
            <p className="text-xs text-gray-400 mt-0.5">{subjects.length} subject{subjects.length !== 1 ? "s" : ""} — click any subject to expand and manage its materials</p>
          </div>
        </div>

        {subLoading ? <Loader /> : subjects.length === 0 ? (
          <div className="p-14 text-center">
            <p className="text-4xl mb-3">📂</p>
            <p className="text-sm font-semibold text-gray-400">No subjects yet</p>
            <p className="text-xs text-gray-400 mt-1">Add a subject above to get started</p>
          </div>
        ) : (
          <div>
            {subjects.map((sub, idx) => (
              <SubjectRow
                key={sub._id}
                subject={sub}
                index={idx}
                courseId={selected._id}
                onDelete={handleDeleteSubject}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );

  // ── LIST VIEW ────────────────────────────────────────────────────────────────
  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-3xl text-[#0f172a]">Courses</h1>
          <p className="text-sm text-gray-400 mt-1">Create and manage courses, subjects and study materials.</p>
        </div>
        <button
          onClick={() => { setFormMsg({ type: "", text: "" }); setView("add"); }}
          className="px-5 py-2.5 bg-[#0f172a] text-white rounded-lg text-sm font-semibold hover:bg-[#1e293b] transition-colors"
        >
          + Add Course
        </button>
      </div>

      {loading ? <Loader /> : courses.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-16 text-center text-gray-300">
          <p className="text-5xl mb-4">🎓</p>
          <p className="text-lg font-semibold text-gray-400">No courses yet</p>
          <p className="text-sm mt-1">Click "+ Add Course" to create your first one</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {courses.map(course => (
            <div key={course._id} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
              {course.thumbnail ? (
                <img src={course.thumbnail} alt={course.title} className="w-full h-36 object-cover" />
              ) : (
                <div className="w-full h-36 bg-gradient-to-br from-[#0f172a] to-[#1e3a5f] flex items-center justify-center">
                  <span className="text-5xl">🎓</span>
                </div>
              )}
              <div className="p-5 flex flex-col flex-1">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <h3 className="font-semibold text-[#0f172a] text-sm leading-snug flex-1">{course.title}</h3>
                  <span className={`shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full ${course.isPublished ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                    {course.isPublished ? "Live" : "Draft"}
                  </span>
                </div>
                <p className="text-xs text-gray-400 mb-3 line-clamp-2 flex-1">{course.description}</p>
                <div className="flex items-center gap-2 mb-4">
                  <span className="font-bold text-[#0f172a]">₹{course.finalPrice ?? course.price}</span>
                  {course.discount > 0 && <>
                    <span className="text-xs text-gray-400 line-through">₹{course.price}</span>
                    <span className="text-[10px] bg-green-100 text-green-700 font-bold px-1.5 py-0.5 rounded-full">{course.discount}% off</span>
                  </>}
                </div>
                <div className="flex gap-2 mt-auto">
                  <button
                    onClick={() => openDetail(course)}
                    className="flex-1 text-xs font-semibold py-2 rounded-lg bg-[#0f172a] text-white hover:bg-[#1e293b] transition-colors"
                  >
                    ⚙ Manage
                  </button>
                  <button
                    onClick={(e) => handleTogglePublish(course._id, e)}
                    disabled={!!toggling[course._id]}
                    className={`flex-1 text-xs font-semibold py-2 rounded-lg transition-colors ${course.isPublished
                      ? "bg-red-50 text-red-600 hover:bg-red-100"
                      : "bg-green-50 text-green-700 hover:bg-green-100"
                      }`}
                  >
                    {toggling[course._id] ? "…" : course.isPublished ? "Unpublish" : "Publish"}
                  </button>
                  <button
                    onClick={(e) => handleDeleteCourse(course._id, e)}
                    className="px-3 py-2 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 text-xs transition-colors"
                  >
                    🗑
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdminDashboard({ onLogout }) {
  const { user } = useAuth();
  const [activePath, setActivePath] = useState("overview");
  const [searchQuery, setSearchQuery] = useState("");

  // Clear search when changing pages
  const handleNavigate = useCallback((path) => {
    setActivePath(path);
    setSearchQuery("");
  }, []);

  const pageProps = { searchQuery, onNavigate: handleNavigate };

  const PAGE_MAP = {
    overview: () => <OverviewPage    {...pageProps} />,
    interns: () => <InternsPage     {...pageProps} />,
    usercontrol: () => <UserControlPage {...pageProps} />,
    requests: () => <CaseRequestsPage />,
    allcases: () => <AllCasesPage    {...pageProps} />,
    upcoming: () => <UpcomingHearingsPage />,
    createcase: () => <CreateCasePage />,
    blogs: () => <BlogsPage />,
    courses: () => <CoursesPage />,
    audit: () => <AuditPage />,
  };

  const ActivePage = PAGE_MAP[activePath] || PAGE_MAP.overview;

  return (
    <DashboardLayout
      badge="Admin Panel"
      notificationCount={0}
      userName={user?.username || "Admin"}
      userRole="Admin"
      userImg="https://randomuser.me/api/portraits/men/32.jpg"
      searchPlaceholder="Search cases, interns, clients…"
      onProfileClick={() => { }}
      menuGroups={MENU_GROUPS}
      activePath={activePath}
      onNavigate={handleNavigate}
      onLogout={onLogout}
      onSearch={setSearchQuery}
    >
      <ActivePage />
    </DashboardLayout>
  );
}
