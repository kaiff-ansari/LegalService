import { useEffect, useMemo, useState } from "react";
import LoginDropdown from "../ui/LoginDropdown";
import { NAV_LINKS, SERVICE_LINKS, LOGIN_ROLES } from "../../data/constants";
import { courseApi, subjectApi } from "../../services/api";

export default function Navbar({ onLoginOpen }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [publicCourses, setPublicCourses] = useState([]);
  const [coursesLoading, setCoursesLoading] = useState(false);
  const [activeCourseId, setActiveCourseId] = useState(null);
  const [subjectsByCourse, setSubjectsByCourse] = useState({});
  const [subjectsLoadingId, setSubjectsLoadingId] = useState(null);

  // Services: each item opens the Client login modal
  const serviceItems = SERVICE_LINKS.map((s) => ({
    label: s,
    href: "#",
    onClick: () => onLoginOpen("Client"),
  }));

  useEffect(() => {
    let mounted = true;
    setCoursesLoading(true);
    courseApi.getPublic()
      .then((r) => {
        if (!mounted) return;
        setPublicCourses(Array.isArray(r.courses) ? r.courses : []);
      })
      .catch(() => {
        if (!mounted) return;
        setPublicCourses([]);
      })
      .finally(() => {
        if (!mounted) return;
        setCoursesLoading(false);
      });
    return () => { mounted = false; };
  }, []);

  const publicCourseItems = useMemo(() => {
    if (coursesLoading) return [];
    if (!publicCourses || publicCourses.length === 0) return [];
    return publicCourses.map((c) => ({ id: c._id, title: c.title }));
  }, [coursesLoading, publicCourses]);

  const ensureSubjectsLoaded = async (courseId) => {
    if (!courseId) return;
    if (subjectsByCourse[courseId]) return;
    setSubjectsLoadingId(courseId);
    try {
      const r = await subjectApi.getPublicByCourse(courseId);
      const subjects = Array.isArray(r.subjects) ? r.subjects : [];
      setSubjectsByCourse((prev) => ({ ...prev, [courseId]: subjects }));
    } catch {
      setSubjectsByCourse((prev) => ({ ...prev, [courseId]: [] }));
    } finally {
      setSubjectsLoadingId(null);
    }
  };

  return (
    <header className="sticky top-0 bg-[#FAF7F2] border-b border-[#e6e1d8] z-[1000]">
      <div className="max-w-screen-xl mx-auto px-4 py-3 flex items-center">

        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-[#0B1C2D] flex items-center justify-center text-[#C9A24D] font-serif font-bold text-lg select-none">
            JL
          </div>
          <span className="font-serif text-xl font-bold leading-tight hidden sm:block">
            Jagatmitra Legal Services
          </span>
        </div>

        {/* Desktop Nav */}
        <nav className="ml-auto hidden lg:flex items-center gap-6">
          {NAV_LINKS.map((l) => (
            <a
              key={l.label}
              href={l.href}
              className="gold-underline font-medium text-[#0B1C2D] hover:text-[#C9A24D] transition-colors pb-1 relative"
            >
              {l.label}
            </a>
          ))}
          <StudyMaterialDropdown
            coursesLoading={coursesLoading}
            courses={publicCourseItems}
            activeCourseId={activeCourseId}
            setActiveCourseId={async (id) => { setActiveCourseId(id); await ensureSubjectsLoaded(id); }}
            subjectsByCourse={subjectsByCourse}
            subjectsLoadingId={subjectsLoadingId}
            onSubjectClick={(courseId, subjectId) => {
              try {
                localStorage.setItem("selectedCourseId", courseId);
                localStorage.setItem("selectedSubjectId", subjectId);
              } catch {}
              onLoginOpen("Student");
            }}
          />
          {/* Services dropdown — each item opens Client login */}
          <ServiceDropdown items={serviceItems} onLoginOpen={onLoginOpen} />
          <LoginDropdown onOpen={onLoginOpen} />
        </nav>

        {/* Mobile Hamburger */}
        <button
          className="ml-auto lg:hidden text-3xl"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="lg:hidden bg-[#FAF7F2] border-t border-[#e6e1d8] px-4 py-4 flex flex-col gap-4 shadow-lg">
          {NAV_LINKS.map((l) => (
            <a
              key={l.label}
              href={l.href}
              onClick={() => setMenuOpen(false)}
              className="font-medium text-[#0B1C2D] hover:text-[#C9A24D] transition-colors"
            >
              {l.label}
            </a>
          ))}

          {/* Mobile Study Links */}
          <details className="group">
            <summary className="font-medium text-[#0B1C2D] cursor-pointer list-none flex items-center justify-between">
              Study Material <span>▾</span>
            </summary>
            <div className="mt-2 pl-3 flex flex-col gap-2">
              {coursesLoading && (
                <div className="text-sm text-gray-400">Loading courses…</div>
              )}
              {!coursesLoading && (!publicCourseItems || publicCourseItems.length === 0) && (
                <div className="text-sm text-gray-400">No courses available</div>
              )}
              {!coursesLoading && publicCourseItems.map((c) => (
                <details key={c.id} className="group">
                  <summary
                    className="text-sm text-gray-700 cursor-pointer list-none flex items-center justify-between hover:text-[#C9A24D] transition-colors"
                    onClick={async () => { setActiveCourseId(c.id); await ensureSubjectsLoaded(c.id); }}
                  >
                    {c.title} <span className="text-xs">▸</span>
                  </summary>
                  <div className="mt-2 pl-3 flex flex-col gap-2">
                    {subjectsLoadingId === c.id && (
                      <div className="text-xs text-gray-400">Loading subjects…</div>
                    )}
                    {(subjectsByCourse[c.id] || []).map((s) => (
                      <button
                        key={s._id}
                        type="button"
                        onClick={() => { 
                          try { localStorage.setItem("selectedCourseId", c.id); localStorage.setItem("selectedSubjectId", s._id); } catch {}
                          onLoginOpen("Student"); 
                          setMenuOpen(false);
                        }}
                        className="text-xs text-left text-gray-600 hover:text-[#C9A24D] transition-colors"
                      >
                        {s.name}
                      </button>
                    ))}
                    {subjectsLoadingId !== c.id && subjectsByCourse[c.id] && subjectsByCourse[c.id].length === 0 && (
                      <div className="text-xs text-gray-400">No subjects</div>
                    )}
                  </div>
                </details>
              ))}
            </div>
          </details>

          {/* Mobile Services */}
          <details className="group">
            <summary className="font-medium text-[#0B1C2D] cursor-pointer list-none flex items-center justify-between">
              Services <span>▾</span>
            </summary>
            <div className="mt-2 pl-3 flex flex-col gap-2">
              {SERVICE_LINKS.map((s) => (
                <button
                  key={s}
                  onClick={() => { onLoginOpen("Client"); setMenuOpen(false); }}
                  className="text-sm text-left text-gray-600 hover:text-[#C9A24D] transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </details>

          <div className="pt-2 border-t border-gray-200 flex gap-3 flex-wrap">
            {LOGIN_ROLES.map((role) => (
              <button
                key={role}
                onClick={() => { onLoginOpen(role); setMenuOpen(false); }}
                className="text-sm px-3 py-1.5 border border-[#C9A24D] text-[#C9A24D] rounded-lg hover:bg-amber-50 transition-colors"
              >
                {role} Login
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}

function StudyMaterialDropdown({
  coursesLoading,
  courses,
  activeCourseId,
  setActiveCourseId,
  subjectsByCourse,
  subjectsLoadingId,
  onSubjectClick,
}) {
  const [open, setOpen] = useState(false);
  const activeSubjects = activeCourseId ? (subjectsByCourse[activeCourseId] || []) : [];

  return (
    <div
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <span className="cursor-pointer font-medium text-[#0B1C2D] hover:text-[#C9A24D] transition-colors flex items-center gap-1 select-none">
        Study Material <span className="text-xs">▾</span>
      </span>

      {open && (
        <div className="absolute top-full right-0 mt-1 w-[520px] bg-white rounded-xl shadow-2xl border border-gray-100 z-50 overflow-hidden">
          <div className="grid grid-cols-2">
            <div className="py-2 border-r border-gray-100">
              <div className="px-4 pt-2 pb-1 text-[11px] font-bold text-gray-400 uppercase tracking-wide">
                Courses
              </div>
              {coursesLoading && (
                <div className="px-4 py-3 text-sm text-gray-400">Loading courses…</div>
              )}
              {!coursesLoading && (!courses || courses.length === 0) && (
                <div className="px-4 py-3 text-sm text-gray-400">No courses available</div>
              )}
              {!coursesLoading && courses.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onMouseEnter={() => setActiveCourseId(c.id)}
                  onClick={() => setActiveCourseId(c.id)}
                  className={[
                    "w-full text-left px-4 py-2.5 text-sm transition-colors",
                    c.id === activeCourseId ? "bg-amber-50 text-[#C9A24D] font-semibold" : "text-[#0B1C2D] hover:bg-amber-50 hover:text-[#C9A24D]",
                  ].join(" ")}
                >
                  {c.title}
                </button>
              ))}
            </div>

            <div className="py-2">
              <div className="px-4 pt-2 pb-1 text-[11px] font-bold text-gray-400 uppercase tracking-wide">
                Subjects
              </div>
              {!activeCourseId && (
                <div className="px-4 py-3 text-sm text-gray-400">Select a course</div>
              )}
              {activeCourseId && subjectsLoadingId === activeCourseId && (
                <div className="px-4 py-3 text-sm text-gray-400">Loading subjects…</div>
              )}
              {activeCourseId && subjectsLoadingId !== activeCourseId && activeSubjects.length === 0 && (
                <div className="px-4 py-3 text-sm text-gray-400">No subjects</div>
              )}
              {activeCourseId && activeSubjects.map((s) => (
                <button
                  key={s._id}
                  type="button"
                  onClick={() => onSubjectClick(activeCourseId, s._id)}
                  className="w-full text-left px-4 py-2.5 text-sm text-[#0B1C2D] hover:bg-amber-50 hover:text-[#C9A24D] transition-colors"
                >
                  {s.name}
                </button>
              ))}

              <div className="border-t border-gray-100 mt-2 pt-2 px-4 pb-2">
                <p className="text-xs text-gray-400">Login required to open study materials</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Services Dropdown ────────────────────────────────────────────────────────
function ServiceDropdown({ items, onLoginOpen }) {
  const [open, setOpen] = useState(false);

  return (
    <div
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <span className="cursor-pointer font-medium text-[#0B1C2D] hover:text-[#C9A24D] transition-colors flex items-center gap-1 select-none">
        Services <span className="text-xs">▾</span>
      </span>

      {open && (
        <div className="absolute top-full right-0 mt-1 min-w-[220px] bg-white rounded-xl shadow-2xl border border-gray-100 py-2 z-50">
          {items.map((item) => (
            <button
              key={item.label}
              onClick={() => { onLoginOpen("Client"); setOpen(false); }}
              className="w-full text-left block px-4 py-2.5 text-sm text-[#0B1C2D] hover:bg-amber-50 hover:text-[#C9A24D] transition-colors"
            >
              {item.label}
            </button>
          ))}
          <div className="border-t border-gray-100 mt-2 pt-2 px-4 pb-1">
            <p className="text-xs text-gray-400">Login as a client to request a service</p>
          </div>
        </div>
      )}
    </div>
  );
}
