import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { authApi } from "../../services/api";

export default function AuthModal({ role, onClose, onLoginSuccess }) {
  const { login } = useAuth();
  const [view, setView]       = useState("login");
  const [email, setEmail]     = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [resetEmail, setResetEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");

  useEffect(() => { setView("login"); setError(""); }, [role]);

  if (!role) return null;

  const handleLogin = async () => {
    if (!email || !password) { setError("Email and password are required."); return; }
    setLoading(true); setError("");
    try {
      const user = await login(email, password);
      onLoginSuccess?.(user);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!username || !email || !password) { setError("All fields are required."); return; }
    setLoading(true); setError("");
    try {
      await authApi.register(username, email, password);
      setView("login");
      setError("");
      alert("Account created! Please login.");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    if (!resetEmail) { setError("Please enter your email."); return; }
    alert("Reset link sent to " + resetEmail);
    setView("login");
  };

  return (
    <div
      className="fixed inset-0 bg-[#0B1C2D]/65 backdrop-blur-sm z-[9999] flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-10 relative text-center">
        <button onClick={onClose} className="absolute top-4 right-4 text-2xl text-gray-400 hover:text-[#0B1C2D] leading-none transition-colors">×</button>

        {view === "login" && (
          <>
            <h3 className="font-serif text-3xl text-[#0B1C2D] mb-1">{role} Login</h3>
            <p className="text-sm text-gray-500 mb-6">Access your dashboard securely</p>
            {error && <p className="text-red-500 text-sm mb-4 bg-red-50 rounded-lg px-4 py-2">{error}</p>}
            <input className="w-full px-4 py-3.5 mb-4 border-2 border-gray-200 rounded-lg text-[15px] bg-gray-50 focus:border-[#C9A24D] focus:bg-white focus:outline-none transition-all" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input type="password" className="w-full px-4 py-3.5 mb-2 border-2 border-gray-200 rounded-lg text-[15px] bg-gray-50 focus:border-[#C9A24D] focus:bg-white focus:outline-none transition-all" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleLogin()} />
            <div className="text-right mb-4">
              <button onClick={() => setView("forgot")} className="text-sm text-gray-500 hover:text-[#C9A24D] transition-colors font-medium">Forgot Password?</button>
            </div>
            <button onClick={handleLogin} disabled={loading} className="w-full py-3.5 bg-[#0B1C2D] text-white font-semibold text-base rounded-lg hover:bg-[#1a3c5e] transition-all shadow-md disabled:opacity-50">{loading ? "Logging in..." : "Login Securely"}</button>
            {role === "Client" && (
              <button onClick={() => { setView("register"); setError(""); }} className="mt-5 text-sm text-[#C9A24D] font-semibold hover:text-[#B8963E] underline block w-full">Don't have an account? Register</button>
            )}
          </>
        )}

        {view === "register" && (
          <>
            <h3 className="font-serif text-3xl text-[#0B1C2D] mb-1">Create Account</h3>
            <p className="text-sm text-gray-500 mb-6">Register as a new client</p>
            {error && <p className="text-red-500 text-sm mb-4 bg-red-50 rounded-lg px-4 py-2">{error}</p>}
            <input className="w-full px-4 py-3.5 mb-4 border-2 border-gray-200 rounded-lg text-[15px] bg-gray-50 focus:border-[#C9A24D] focus:bg-white focus:outline-none transition-all" placeholder="Full Name" value={username} onChange={(e) => setUsername(e.target.value)} />
            <input className="w-full px-4 py-3.5 mb-4 border-2 border-gray-200 rounded-lg text-[15px] bg-gray-50 focus:border-[#C9A24D] focus:bg-white focus:outline-none transition-all" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input type="password" className="w-full px-4 py-3.5 mb-4 border-2 border-gray-200 rounded-lg text-[15px] bg-gray-50 focus:border-[#C9A24D] focus:bg-white focus:outline-none transition-all" placeholder="Password (min 6 chars)" value={password} onChange={(e) => setPassword(e.target.value)} />
            <button onClick={handleRegister} disabled={loading} className="w-full py-3.5 bg-[#0B1C2D] text-white font-semibold text-base rounded-lg hover:bg-[#1a3c5e] transition-all shadow-md disabled:opacity-50">{loading ? "Creating..." : "Create Account"}</button>
            <button onClick={() => { setView("login"); setError(""); }} className="mt-5 text-sm text-[#C9A24D] font-semibold hover:text-[#B8963E] transition-colors">← Back to Login</button>
          </>
        )}

        {view === "forgot" && (
          <>
            <h3 className="font-serif text-3xl text-[#0B1C2D] mb-1">Reset Password</h3>
            <p className="text-sm text-gray-500 mb-6">Enter your registered email to receive a reset link.</p>
            <input type="email" value={resetEmail} onChange={(e) => setResetEmail(e.target.value)} className="w-full px-4 py-3.5 mb-4 border-2 border-gray-200 rounded-lg text-[15px] bg-gray-50 focus:border-[#C9A24D] focus:bg-white focus:outline-none transition-all" placeholder="name@example.com" />
            <button onClick={handleReset} className="w-full py-3.5 bg-[#0B1C2D] text-white font-semibold text-base rounded-lg hover:bg-[#1a3c5e] transition-all shadow-md">Send Reset Link</button>
            <button onClick={() => setView("login")} className="mt-5 text-sm text-[#C9A24D] font-semibold hover:text-[#B8963E] transition-colors">← Back to Login</button>
          </>
        )}
      </div>
    </div>
  );
}
