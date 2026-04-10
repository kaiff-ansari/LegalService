import { useState, useEffect } from "react";
import DashboardLayout from "../../components/dashboard/DashboardLayout";
import StatCard from "../../components/dashboard/StatCard";
import { useAuth } from "../../context/AuthContext";
import { internApi } from "../../services/api";

const MENU_GROUPS = [
  {
    label: null,
    items: [
      { path: "overview", icon: "⚖️", label: "My Cases" },
      { path: "profile",  icon: "👤", label: "My Profile" },
    ],
  },
];

function Loader() { return <div className="flex items-center justify-center h-32 text-gray-400 text-sm">Loading…</div>; }

function OverviewPage() {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [stageMap, setStageMap] = useState({});
  const [uploading, setUploading] = useState({});

  useEffect(() => {
    internApi.getMyCases()
      .then(r => setCases(r.cases || []))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const handleStageUpdate = async (caseId) => {
    const stage = stageMap[caseId];
    if (!stage) return alert("Select a stage");
    try {
      await internApi.updateStage(caseId, stage);
      setCases(c => c.map(x => x._id === caseId ? { ...x, stageCase: stage } : x));
      alert("Stage updated!");
    } catch (e) { alert(e.message); }
  };

  const handleFileUpload = async (caseId, file) => {
    setUploading(u => ({ ...u, [caseId]: true }));
    try {
      await internApi.uploadFile(caseId, file);
      alert("File uploaded successfully!");
    } catch (e) { alert(e.message); }
    finally { setUploading(u => ({ ...u, [caseId]: false })); }
  };

  const stageColor = s => ({
    Filing:"bg-blue-100 text-blue-700", "Under Investigation":"bg-purple-100 text-purple-700",
    "Pre-Trial":"bg-yellow-100 text-yellow-700", Trial:"bg-orange-100 text-orange-700",
    Judgement:"bg-green-100 text-green-700", Closed:"bg-gray-100 text-gray-600", Appeal:"bg-red-100 text-red-700"
  }[s] || "bg-gray-100");

  const stats = [
    { icon: "⚖️", label: "Assigned Cases", value: String(cases.length), color: "gold" },
    { icon: "✅", label: "Closed",  value: String(cases.filter(c => c.stageCase === "Closed").length), color: "green" },
    { icon: "⏳", label: "In Progress", value: String(cases.filter(c => c.stageCase !== "Closed").length), color: "blue" },
  ];

  if (loading) return <Loader />;

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif text-3xl text-[#0f172a]">My Assigned Cases</h1>
        <p className="text-sm text-gray-400 mt-1">Cases assigned to you by the admin.</p>
      </div>

      {error && <div className="bg-red-50 text-red-600 rounded-xl p-4 text-sm mb-6">{error}</div>}

      <div className="grid grid-cols-3 gap-5 mb-8">
        {stats.map(s => <StatCard key={s.label} {...s} />)}
      </div>

      {cases.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-16 text-center text-gray-300">
          <p className="text-5xl mb-4">📭</p>
          <p className="text-lg font-semibold text-gray-400">No cases assigned yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {cases.map(c => (
            <div key={c._id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <p className="font-mono text-xs text-gray-400 mb-1">{c.caseFileNumber}</p>
                  <h3 className="font-semibold text-[#0f172a]">{c.title}</h3>
                  <p className="text-sm text-gray-400">Client: {c.client?.username}</p>
                  <p className="text-sm text-gray-400">Court: {c.court} · Judge: {c.judge}</p>
                </div>
                <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${stageColor(c.stageCase)}`}>{c.stageCase}</span>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-50 flex flex-wrap items-center gap-3">
                {/* Update Stage */}
                <select
                  className="text-xs border border-gray-200 rounded-lg px-3 py-2 bg-white"
                  value={stageMap[c._id] || ""}
                  onChange={e => setStageMap(m => ({ ...m, [c._id]: e.target.value }))}
                >
                  <option value="">Update stage…</option>
                  {["Filing","Under Investigation","Pre-Trial","Trial","Judgement","Closed","Appeal"].map(s => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
                <button
                  onClick={() => handleStageUpdate(c._id)}
                  className="bg-[#0f172a] text-white px-3 py-2 rounded-lg text-xs font-semibold hover:bg-[#1e293b] transition-colors"
                >Update Stage</button>

                {/* Upload File */}
                <label className="cursor-pointer bg-[#c9a24d] text-[#0f172a] px-3 py-2 rounded-lg text-xs font-semibold hover:bg-[#b8963e] transition-colors">
                  {uploading[c._id] ? "Uploading…" : "📎 Upload File"}
                  <input type="file" className="hidden" onChange={e => e.target.files[0] && handleFileUpload(c._id, e.target.files[0])} />
                </label>

                {c.nextDate && (
                  <span className="text-xs text-gray-400 ml-auto">Next Hearing: <strong className="text-[#0f172a]">{new Date(c.nextDate).toLocaleDateString()}</strong></span>
                )}
              </div>

              {/* Legal Resources */}
              {c.legalResources?.length > 0 && (
                <div className="mt-3 pt-3 border-t border-gray-50">
                  <p className="text-xs font-semibold text-gray-500 mb-2">Legal Resources ({c.legalResources.length})</p>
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

function ProfilePage() {
  const { user } = useAuth();
  return (
    <div>
      <h1 className="font-serif text-3xl text-[#0f172a] mb-8">My Profile</h1>
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-8 max-w-md">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-14 h-14 rounded-full bg-[#0f172a] flex items-center justify-center text-white text-xl font-bold">
            {user?.username?.[0]?.toUpperCase() || "U"}
          </div>
          <div>
            <p className="font-semibold text-[#0f172a] text-lg">{user?.username}</p>
            <p className="text-gray-400 text-sm">{user?.email}</p>
          </div>
        </div>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between py-2 border-b border-gray-50">
            <span className="text-gray-500">Role</span>
            <span className="font-semibold capitalize text-[#0f172a]">{user?.role}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-50">
            <span className="text-gray-500">ID</span>
            <span className="font-mono text-xs text-gray-400">{user?.id}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

const PAGE_MAP = { overview: OverviewPage, profile: ProfilePage };

export default function InternDashboard({ onLogout }) {
  const { user } = useAuth();
  const [activePath, setActivePath] = useState("overview");
  const ActivePage = PAGE_MAP[activePath] || OverviewPage;

  return (
    <DashboardLayout
      badge={user?.role === "associate" ? "Associate Panel" : "Intern Panel"}
      notificationCount={0}
      userName={user?.username || "Intern"}
      userRole={user?.role || "intern"}
      userImg="https://randomuser.me/api/portraits/women/44.jpg"
      searchPlaceholder="Search your cases…"
      onProfileClick={() => setActivePath("profile")}
      menuGroups={MENU_GROUPS}
      activePath={activePath}
      onNavigate={setActivePath}
      onLogout={onLogout}
    >
      <ActivePage />
    </DashboardLayout>
  );
}
