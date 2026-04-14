import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { authApi } from "../../services/api";

export default function AuthModal({ role, onClose, onLoginSuccess }) {
  const { login } = useAuth();
  const [view, setView] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [guardianPhone, setGuardianPhone] = useState("");
  const [pincode, setPincode] = useState("");
  const [aadharImage, setAadharImage] = useState(null);
  const [resetEmail, setResetEmail] = useState("");
  const [resetRequested, setResetRequested] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setView("login");
    setError("");
    setResetEmail("");
    setResetRequested(false);
  }, [role]);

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
    if (!username || !email || !password || !phone || !address || !guardianPhone || !pincode || !aadharImage) {
      setError("All fields are required, including Aadhar image.");
      return;
    }

    const formData = new FormData();
    formData.append("username", username);
    formData.append("email", email);
    formData.append("password", password);
    formData.append("phone", phone);
    formData.append("address", address);
    formData.append("guardianPhone", guardianPhone);
    formData.append("pincode", pincode);
    formData.append("aadharImage", aadharImage);

    setLoading(true); setError("");
    try {
      await authApi.register(formData);
      setView("login");
      setError("");
      alert("Account created! Please login.");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    if (!resetEmail) { setError("Please enter your email."); return; }
    setLoading(true); setError("");
    try {
      await authApi.forgotPassword(resetEmail);
      setResetRequested(true);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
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
            <p className="text-sm text-gray-500 mb-6">Register as a new client and get started with legal support.</p>
            {error && <p className="text-red-500 text-sm mb-4 bg-red-50 rounded-lg px-4 py-2">{error}</p>}
            <div className="space-y-4">
              <div className="grid gap-4">
                <input className="w-full px-4 py-3.5 border border-gray-200 rounded-2xl text-[15px] bg-gray-50 focus:border-[#C9A24D] focus:bg-white focus:outline-none transition-all shadow-sm" placeholder="Full Name" value={username} onChange={(e) => setUsername(e.target.value)} />
                <input className="w-full px-4 py-3.5 border border-gray-200 rounded-2xl text-[15px] bg-gray-50 focus:border-[#C9A24D] focus:bg-white focus:outline-none transition-all shadow-sm" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} />
                <input type="password" className="w-full px-4 py-3.5 border border-gray-200 rounded-2xl text-[15px] bg-gray-50 focus:border-[#C9A24D] focus:bg-white focus:outline-none transition-all shadow-sm" placeholder="Password (min 6 chars)" value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <input className="w-full px-4 py-3.5 border border-gray-200 rounded-2xl text-[15px] bg-gray-50 focus:border-[#C9A24D] focus:bg-white focus:outline-none transition-all shadow-sm" placeholder="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} />
                <input className="w-full px-4 py-3.5 border border-gray-200 rounded-2xl text-[15px] bg-gray-50 focus:border-[#C9A24D] focus:bg-white focus:outline-none transition-all shadow-sm" placeholder="Pincode" value={pincode} onChange={(e) => setPincode(e.target.value)} />
              </div>
              <div className="grid gap-4">
                <input className="w-full px-4 py-3.5 border border-gray-200 rounded-2xl text-[15px] bg-gray-50 focus:border-[#C9A24D] focus:bg-white focus:outline-none transition-all shadow-sm" placeholder="Address" value={address} onChange={(e) => setAddress(e.target.value)} />
                <input className="w-full px-4 py-3.5 border border-gray-200 rounded-2xl text-[15px] bg-gray-50 focus:border-[#C9A24D] focus:bg-white focus:outline-none transition-all shadow-sm" placeholder="Guardian Phone Number" value={guardianPhone} onChange={(e) => setGuardianPhone(e.target.value)} />
              </div>
              <div className="text-left">
                <label className="block text-sm font-medium text-gray-600 mb-2">Upload Document</label>
                <label className="inline-flex items-center justify-center w-full px-4 py-3 text-sm font-medium text-[#0B1C2D] bg-white border border-gray-200 rounded-2xl shadow-sm cursor-pointer transition-colors hover:bg-gray-50">
                  <span>Upload Aadhar</span>
                  <input type="file" accept="image/png,image/jpeg" className="hidden" onChange={(e) => setAadharImage(e.target.files?.[0] || null)} />
                </label>
                <p className="text-xs text-gray-400 mt-2">Upload JPG or PNG. Max 5MB.</p>
                {aadharImage && <p className="text-xs text-gray-500 mt-2">Selected: {aadharImage.name}</p>}
              </div>
            </div>
            <button onClick={handleRegister} disabled={loading} className="w-full py-3.5 mt-5 bg-[#0B1C2D] text-white font-semibold text-base rounded-2xl hover:bg-[#1a3c5e] transition-all shadow-xl disabled:opacity-50">{loading ? "Creating..." : "Create Account"}</button>
            <button onClick={() => { setView("login"); setError(""); }} className="mt-4 text-sm text-[#0B1C2D] font-semibold hover:text-[#4b5f74] transition-colors">← Back to Login</button>
          </>
        )}

        {view === "forgot" && (
          <>
            <h3 className="font-serif text-3xl text-[#0B1C2D] mb-1">Reset Password</h3>
            <p className="text-sm text-gray-500 mb-6">Enter your registered email to receive a reset link.</p>
            {resetRequested && (
              <div className="rounded-lg bg-green-50 text-green-700 text-sm p-3 mb-4">
                A password reset email has been sent. Please check your inbox and follow the link.
              </div>
            )}
            <input type="email" value={resetEmail} onChange={(e) => setResetEmail(e.target.value)} className="w-full px-4 py-3.5 mb-4 border-2 border-gray-200 rounded-lg text-[15px] bg-gray-50 focus:border-[#C9A24D] focus:bg-white focus:outline-none transition-all" placeholder="name@example.com" />
            <button onClick={handleReset} disabled={loading} className="w-full py-3.5 bg-[#0B1C2D] text-white font-semibold text-base rounded-lg hover:bg-[#1a3c5e] transition-all shadow-md disabled:opacity-50">{loading ? "Sending..." : "Send Reset Email"}</button>
            <button onClick={() => { setView("login"); setError(""); setResetRequested(false); }} className="mt-5 text-sm text-[#C9A24D] font-semibold hover:text-[#B8963E] transition-colors">← Back to Login</button>
          </>
        )}
      </div>
    </div>
  );
}
