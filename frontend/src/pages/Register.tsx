import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleRegister = async () => {
    if (!email || !password) return;

    try {
      await register(email, password);
      navigate("/home");
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <main className="relative flex h-screen w-screen items-center justify-center overflow-hidden bg-black">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-blue-900 via-black to-blue-800 blur-3xl opacity-80" />

      <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-white/10 p-8 backdrop-blur-xl">
        <h1 className="text-3xl font-semibold text-white text-center">
          Create Account
        </h1>

        <div className="mt-8 space-y-5">
          <input
            placeholder="Email Address"
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-transparent border-b border-white/30 px-2 py-3 text-white"
          />

          <input
            type="password"
            placeholder="Password"
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-transparent border-b border-white/30 px-2 py-3 text-white"
          />

          <button
            onClick={handleRegister}
            className="group w-full rounded-lg bg-blue-600 py-3 font-medium text-white hover:bg-blue-700 transition flex items-center justify-center gap-2"
          >
            Sign Up
            <span className="group-hover:translate-x-1 transition-transform">→</span>
          </button>

          <p className="text-center text-sm text-white/70">
            Already have an account?{" "}
            <Link to="/login" className="text-white hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}