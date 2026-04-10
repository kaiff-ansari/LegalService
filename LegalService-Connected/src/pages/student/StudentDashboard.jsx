import { useState } from "react";
import DashboardLayout from "../../components/dashboard/DashboardLayout";
import StatCard from "../../components/dashboard/StatCard";

const MENU_GROUPS = [
  {
    label: null,
    items: [
      { path: "dashboard",   icon: "📊", label: "Dashboard" },
      { path: "materials",   icon: "📖", label: "Study Materials" },
      { path: "lectures",    icon: "🎓", label: "Lectures" },
      { path: "upcoming",    icon: "📆", label: "Upcoming Lectures" },
      { path: "subscribed",  icon: "💳", label: "Subscribed Classes" },
      { path: "practice",    icon: "📄", label: "Practice Papers" },
      { path: "tests",       icon: "✏️", label: "Tests" },
      { path: "contests",    icon: "🏆", label: "Contests" },
      { path: "results",     icon: "📈", label: "Result" },
    ],
  },
];

function DashboardOverview() {
  const stats = [
    { icon: "📚", label: "Total Courses",  value: "04", sub: "2 Active | 2 Completed", color: "gold"   },
    { icon: "📊", label: "Tests Taken",    value: "12", sub: "Avg. Score: 86%",        color: "blue"   },
    { icon: "🏆", label: "Contests",       value: "07", sub: "Global Rank: #420",      color: "purple" },
    { icon: "⏱️", label: "Study Hours",    value: "84", sub: "This month",             color: "green"  },
  ];

  const upcoming = [
    { title: "Constitutional Law – Lecture 12",  date: "05 Apr 2026", time: "06:00 PM", instructor: "Dr. Gaurav" },
    { title: "CPC Practice Session",             date: "07 Apr 2026", time: "05:00 PM", instructor: "Adv. Ankansha" },
    { title: "Mock Test – IPC",                  date: "09 Apr 2026", time: "10:00 AM", instructor: "System" },
  ];

  const progress = [
    { course: "Constitutional Law",  done: 72 },
    { course: "Code of Civil Procedure", done: 45 },
    { course: "IPC & CrPC",          done: 88 },
    { course: "Evidence Act",         done: 30 },
  ];

  return (
    <div>
      {/* Welcome */}
      <div className="bg-gradient-to-r from-[#0f172a] to-[#1a3c5e] text-white rounded-2xl p-7 mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl mb-1">Welcome Back, Swastika 👋</h1>
          <p className="text-blue-200 text-sm">Track your legal studies progress and upcoming activities.</p>
        </div>
        <div className="text-right hidden sm:block">
          <p className="text-blue-200 text-xs uppercase tracking-wide">Streak</p>
          <p className="text-4xl font-bold text-[#c9a24d]">🔥 14</p>
          <p className="text-xs text-blue-200">days in a row</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        {stats.map((s) => <StatCard key={s.label} {...s} />)}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Upcoming Lectures */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-semibold text-[#0f172a]">Upcoming Lectures</h3>
            <button className="text-sm text-[#c9a24d] hover:underline font-medium">View All</button>
          </div>
          <div className="divide-y divide-gray-50">
            {upcoming.map((l, i) => (
              <div key={i} className="px-6 py-4 flex items-center justify-between gap-3">
                <div>
                  <p className="font-medium text-sm text-[#0f172a]">{l.title}</p>
                  <p className="text-xs text-gray-400">{l.instructor} · {l.time}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-xs font-semibold text-[#0f172a]">{l.date}</p>
                  <button className="text-xs text-[#c9a24d] font-medium mt-0.5 hover:underline">Join</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Course Progress */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h3 className="font-semibold text-[#0f172a]">Course Progress</h3>
          </div>
          <div className="p-6 space-y-5">
            {progress.map((p) => (
              <div key={p.course}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="font-medium text-[#0f172a]">{p.course}</span>
                  <span className="text-gray-400 font-semibold">{p.done}%</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#c9a24d] rounded-full transition-all duration-700"
                    style={{ width: `${p.done}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function StudyMaterialsPage() {
  const materials = [
    { title: "Constitutional Law Notes – Unit 3",  type: "PDF",   size: "2.4 MB",  subject: "Constitutional Law" },
    { title: "IPC Landmark Cases Compilation",      type: "PDF",   size: "3.1 MB",  subject: "IPC & CrPC"        },
    { title: "CPC Summary Sheet",                   type: "PDF",   size: "1.2 MB",  subject: "CPC"               },
    { title: "Evidence Act – Bare Act Annotated",   type: "PDF",   size: "4.7 MB",  subject: "Evidence Act"      },
    { title: "Mock Test Paper – Series 3",          type: "Paper", size: "—",       subject: "General"           },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif text-3xl text-[#0f172a]">Study Materials</h1>
        <p className="text-sm text-gray-400 mt-1">Download PDFs, notes, and reference materials.</p>
      </div>
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="divide-y divide-gray-50">
          {materials.map((m, i) => (
            <div key={i} className="px-6 py-4 flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-red-50 text-red-500 rounded-lg flex items-center justify-center text-lg">
                  📄
                </div>
                <div>
                  <p className="font-medium text-[#0f172a] text-sm">{m.title}</p>
                  <p className="text-xs text-gray-400">{m.subject} · {m.size}</p>
                </div>
              </div>
              <button className="flex items-center gap-1.5 text-sm text-[#c9a24d] font-semibold hover:underline">
                ⬇ Download
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function TestsPage() {
  const tests = [
    { title: "Constitutional Law – Mock 1",  questions: 50, duration: "60 min", status: "Completed", score: "88%" },
    { title: "IPC – Mock 2",                 questions: 50, duration: "60 min", status: "Completed", score: "74%" },
    { title: "CPC – Mock 3",                 questions: 40, duration: "45 min", status: "Available", score: "—"   },
    { title: "Evidence Act – Mock 1",        questions: 30, duration: "40 min", status: "Upcoming",  score: "—"   },
  ];
  const statusColor = (s) => ({ Completed:"bg-green-100 text-green-700", Available:"bg-blue-100 text-blue-700", Upcoming:"bg-gray-100 text-gray-500" }[s]);

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif text-3xl text-[#0f172a]">Tests</h1>
        <p className="text-sm text-gray-400 mt-1">Take timed tests and track your performance.</p>
      </div>
      <div className="space-y-4">
        {tests.map((t, i) => (
          <div key={i} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h3 className="font-semibold text-[#0f172a]">{t.title}</h3>
              <p className="text-sm text-gray-400">{t.questions} Questions · {t.duration}</p>
            </div>
            <div className="flex items-center gap-4">
              {t.score !== "—" && <span className="font-bold text-[#c9a24d]">{t.score}</span>}
              <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${statusColor(t.status)}`}>{t.status}</span>
              {t.status === "Available" && (
                <button className="bg-[#0f172a] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#1e293b] transition-colors">Start Test</button>
              )}
            </div>
          </div>
        ))}
      </div>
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
        <p className="text-lg font-semibold text-gray-400">Content for {title}</p>
      </div>
    </div>
  );
}

const PAGE_MAP = {
  dashboard:  <DashboardOverview />,
  materials:  <StudyMaterialsPage />,
  tests:      <TestsPage />,
  lectures:   <Placeholder title="Lectures"          subtitle="Access recorded and live lectures." />,
  upcoming:   <Placeholder title="Upcoming Lectures" subtitle="See your scheduled lecture sessions." />,
  subscribed: <Placeholder title="Subscribed Classes"subtitle="Manage your active course subscriptions." />,
  practice:   <Placeholder title="Practice Papers"   subtitle="Download previous year papers." />,
  contests:   <Placeholder title="Contests"          subtitle="Compete in legal knowledge contests." />,
  results:    <Placeholder title="Results"           subtitle="View your test and contest results." />,
};

export default function StudentDashboard({ onLogout }) {
  const [activePath, setActivePath] = useState("dashboard");

  return (
    <DashboardLayout
      badge="Student Portal"
      notificationCount={3}
      userName="Swastika"
      userRole="Student"
      userImg="https://randomuser.me/api/portraits/women/44.jpg"
      searchPlaceholder="Search courses, tests, or materials..."
      onProfileClick={() => setActivePath("profile")}
      menuGroups={MENU_GROUPS}
      activePath={activePath}
      onNavigate={setActivePath}
      onLogout={onLogout}
    >
      {PAGE_MAP[activePath] || <DashboardOverview />}
    </DashboardLayout>
  );
}
