import { useState, useEffect } from "react";


import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

// Sections
import HeroSection from "../components/sections/HeroSection";
import StatsBar from "../components/sections/StatsBar";
import PracticeAreas from "../components/sections/PracticeAreas";
import BoardOfDirectors from "../components/sections/BoardOfDirectors";
import ContactSection from "../components/sections/ContactSection";

// Modals
import AuthModal from "../components/ui/AuthModal";
import DirectorModal from "../components/ui/DirectorModal";

// API
import { blogApi } from "../services/api";

// ─── Blogs Section ────────────────────────────────────────────────────────────
function BlogsSection() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    blogApi.getPublic()
      .then(r => setBlogs(r.blogs || []))
      .catch(() => setBlogs([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="text-center py-12 text-gray-400 text-sm">Loading blogs…</div>
    );
  }

  if (blogs.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400 text-sm">
        No blogs published yet.
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {blogs.map((blog) => (
          <div
            key={blog._id}
            className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow cursor-pointer group"
            onClick={() => setSelected(blog)}
          >
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-full bg-[#0B1C2D] flex items-center justify-center text-[#C9A24D] text-xs font-bold">
                {blog.author?.username?.[0]?.toUpperCase() || "J"}
              </div>
              <div>
                <p className="text-xs font-semibold text-[#0B1C2D]">{blog.author?.username || "Jagatmitra"}</p>
                <p className="text-[10px] text-gray-400">{new Date(blog.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
              </div>
            </div>
            <h3 className="font-serif text-lg font-bold text-[#0B1C2D] mb-2 group-hover:text-[#C9A24D] transition-colors line-clamp-2">
              {blog.title}
            </h3>
            <p className="text-sm text-gray-500 line-clamp-3">{blog.content}</p>
            <button className="mt-4 text-xs font-semibold text-[#C9A24D] hover:underline">
              Read More →
            </button>
          </div>
        ))}
      </div>

      {/* Blog Modal */}
      {selected && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9999] flex items-center justify-center p-4"
          onClick={(e) => e.target === e.currentTarget && setSelected(null)}
        >
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto p-8 relative">
            <button
              onClick={() => setSelected(null)}
              className="absolute top-4 right-4 text-2xl text-gray-400 hover:text-[#0B1C2D] transition-colors"
            >×</button>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-full bg-[#0B1C2D] flex items-center justify-center text-[#C9A24D] text-xs font-bold">
                {selected.author?.username?.[0]?.toUpperCase() || "J"}
              </div>
              <div>
                <p className="text-xs font-semibold text-[#0B1C2D]">{selected.author?.username || "Jagatmitra"}</p>
                <p className="text-[10px] text-gray-400">{new Date(selected.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</p>
              </div>
            </div>
            <h2 className="font-serif text-2xl font-bold text-[#0B1C2D] mb-4">{selected.title}</h2>
            <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-wrap">{selected.content}</p>
          </div>
        </div>
      )}
    </>
  );
}

// ─── Main Landing Page ────────────────────────────────────────────────────────
export default function LandingPage() {
  const [loginRole, setLoginRole] = useState(null);
  const [activeDirector, setActiveDirector] = useState(null);

  return (
    <div className="font-sans bg-gradient-to-br from-[#FAF7F2] via-[#F5F1EB] to-[#E8E3D8] text-[#0B1C2D] min-h-screen overflow-x-hidden">
      <Navbar onLoginOpen={setLoginRole} />

      <main className="relative">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=%2760%27 height=%2760%27 viewBox=%270 0 60 60%27 xmlns=%27http://www.w3.org/2000/svg%27%3E%3Cg fill=%27none%27 fill-rule=%27evenodd%27%3E%3Cg fill=%27%230B1C2D%27 fill-opacity=%270.03%27%3E%3Ccircle cx=%2730%27 cy=%2730%27 r=%272%27/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-50"></div>

        <div className="relative z-10">
          <HeroSection onConsultClick={() => setLoginRole("Client")} />

          <div className="py-16">
            <StatsBar />
          </div>

          <div className="py-20 bg-white/30 backdrop-blur-sm">
            <PracticeAreas />
          </div>

          {/* ── Blogs Section ── */}
          <div id="blogs" className="py-20 max-w-screen-xl mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="font-serif text-4xl font-bold text-[#0B1C2D] mb-3">Blogs & Legal Insights</h2>
              <p className="text-gray-500 text-sm max-w-xl mx-auto">Stay updated with the latest legal news, case insights, and expert opinions from our team.</p>
              <div className="w-16 h-0.5 bg-[#C9A24D] mx-auto mt-4"></div>
            </div>
            <BlogsSection />
          </div>

          <div className="py-16">
            <BoardOfDirectors onViewProfile={setActiveDirector} />
          </div>

          <div className="py-20 bg-gradient-to-r from-[#0B1C2D]/5 to-[#0B1C2D]/10">
            <ContactSection onBookConsultation={() => setLoginRole("Client")} />
          </div>
        </div>
      </main>

      <Footer />

      <AuthModal
        role={loginRole}
        onClose={() => setLoginRole(null)}
      />
      <DirectorModal
        director={activeDirector}
        onClose={() => setActiveDirector(null)}
      />
    </div>
  );
}
