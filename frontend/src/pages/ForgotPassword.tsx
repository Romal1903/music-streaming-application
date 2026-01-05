import { Link } from "react-router-dom";
import { useState } from "react";
import { supabase } from "../lib/supabase";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const handleSend = async () => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: "http://localhost:5173/reset-password",
    });

    if (error) {
      alert(error.message);
      return;
    }

    setSent(true);
  };

  return (
    <main className="relative flex h-screen w-screen items-center justify-center overflow-hidden bg-black">
      
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-900 via-black to-blue-800 blur-3xl opacity-80" />

      {/* Card */}
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-white/10 bg-white/10 p-8 backdrop-blur-xl">
        
        <h1 className="text-3xl font-semibold text-white text-center">
          Forgot Password
        </h1>

        <p className="mt-2 text-center text-sm text-white/70">
          Enter your email and we’ll send you a reset link
        </p>

        <div className="mt-8 space-y-5">
          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-transparent border-b border-white/30 px-2 py-3 text-white placeholder-white/60 focus:outline-none focus:border-white"
          />

          <button
            onClick={handleSend}
            className="group w-full rounded-lg bg-blue-600 py-3 font-medium text-white hover:bg-blue-700 transition flex items-center justify-center gap-2"
          >
            {sent ? "Link Sent" : "Send Reset Link"}
            <span className="group-hover:translate-x-1 transition-transform">→</span>
          </button>

          {sent && (
            <p className="text-center text-sm text-green-400">
              Password reset link sent to your email
            </p>
          )}

          <p className="text-center text-sm text-white/70">
            Remember your password?{" "}
            <Link to="/login" className="text-white hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}