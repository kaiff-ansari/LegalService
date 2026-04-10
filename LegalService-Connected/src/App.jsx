import { useState, useEffect } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import LandingPage from "./pages/LandingPage";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ClientDashboard from "./pages/client/ClientDashboard";
import InternDashboard from "./pages/intern/InternDashboard";
import StudentDashboard from "./pages/student/StudentDashboard";

const ROLE_TO_PAGE = {
  admin:     "admin",
  techadmin: "admin",
  client:    "client",
  intern:    "intern",
  associate: "intern",
  student:   "student",
};

const PAGES = {
  landing: LandingPage,
  admin:   AdminDashboard,
  client:  ClientDashboard,
  intern:  InternDashboard,
  student: StudentDashboard,
};

function AppInner() {
  const { user, logout, loading } = useAuth();
  const [page, setPage] = useState("landing");

  // When auth state changes, redirect to right dashboard
  useEffect(() => {
    if (!loading) {
      if (user) {
        const dest = ROLE_TO_PAGE[user.role] || "landing";
        setPage(dest);
      } else {
        setPage("landing");
      }
    }
  }, [user, loading]);

  const handleLogout = () => { logout(); setPage("landing"); };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0f172a]">
        <div className="text-white text-xl font-serif">Loading…</div>
      </div>
    );
  }

  const Page = PAGES[page] || LandingPage;
  return <Page onLogout={handleLogout} />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  );
}
