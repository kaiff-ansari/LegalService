import { useState, useEffect } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { authApi } from "./services/api";
import LandingPage from "./pages/LandingPage";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ClientDashboard from "./pages/client/ClientDashboard";
import InternDashboard from "./pages/intern/InternDashboard";
import StudentDashboard from "./pages/student/StudentDashboard";

const ROLE_TO_PAGE = {
  admin: "admin",
  techadmin: "admin",
  client: "client",
  intern: "intern",
  associate: "intern",
  student: "student",
};

const PAGES = {
  landing: LandingPage,
  admin: AdminDashboard,
  client: ClientDashboard,
  intern: InternDashboard,
  student: StudentDashboard,
  reset: null,
};

function ResetPasswordPage({ onBackToLogin }) {
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setToken(params.get("token") || "");
  }, []);

  const handleSubmit = async () => {
    if (!token || !newPassword) {
      setError("Reset token and new password are required.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await authApi.resetPassword(token, newPassword);
      setMessage("Password reset successful. Please sign in.");
      setTimeout(() => {
        onBackToLogin();
        window.history.replaceState({}, document.title, "/");
      }, 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-10 text-center">
        <h1 className="text-3xl font-serif text-[#0f172a] mb-3">Reset Password</h1>
        <p className="text-sm text-gray-500 mb-6">Your password reset link includes a token automatically. Just choose a new password.</p>
        {message && <div className="mb-4 rounded-lg bg-green-50 text-green-700 px-4 py-3 text-sm">{message}</div>}
        {error && <div className="mb-4 rounded-lg bg-red-50 text-red-700 px-4 py-3 text-sm">{error}</div>}
        <input
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="New password"
          className="w-full px-4 py-3.5 mb-4 border rounded-2xl text-sm border-gray-200 focus:border-[#C9A24D] focus:outline-none"
        />
        <button onClick={handleSubmit} disabled={loading} className="w-full py-3.5 bg-[#0B1C2D] text-white rounded-2xl font-semibold disabled:opacity-50">
          {loading ? "Resetting..." : "Reset Password"}
        </button>
        <button onClick={onBackToLogin} className="mt-4 text-sm text-[#0B1C2D] underline">Back to Login</button>
      </div>
    </div>
  );
}

function AppInner() {
  const { user, logout, loading } = useAuth();
  const [page, setPage] = useState(() => window.location.pathname.toLowerCase().startsWith("/reset-password") ? "reset" : "landing");

  // When auth state changes, redirect to right dashboard
  useEffect(() => {
    const path = window.location.pathname.toLowerCase();
    if (path.startsWith("/reset-password")) {
      setPage("reset");
      return;
    }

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

  if (page === "reset") {
    return <ResetPasswordPage onBackToLogin={() => setPage("landing")} />;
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
