import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

type LoginCardProps = {
  email: string;
  password: string;
  setEmail: (v: string) => void;
  setPassword: (v: string) => void;
  onSubmit: () => void;
  error: string;
  loading: boolean;
};

export default function LoginCard({
  email,
  password,
  setEmail,
  setPassword,
  onSubmit,
  error,
}: LoginCardProps) {
  const { skipLogin } = useAuth();
  const navigate = useNavigate();

  const handleSkip = async () => {
    await skipLogin();
    navigate("/home");
  };

  return (
    <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-white/10 p-8 backdrop-blur-xl">
      <h1 className="text-3xl font-semibold text-white text-center">
        Sign In
      </h1>

      <div className="mt-8 space-y-5">
        <input
          type="email"
          placeholder="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full bg-transparent border-b border-white/30 px-2 py-3 text-white"
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full bg-transparent border-b border-white/30 px-2 py-3 text-white"
        />

        {error && <p className="text-sm text-red-400">{error}</p>}

        <p className="text-left text-sm text-white/70">
          <Link to="/forgot-password" className="text-white hover:underline">
            Forgot password?
          </Link>
        </p>

        <button
          onClick={onSubmit}
          className="group w-full rounded-lg bg-blue-600 py-3 font-medium text-white hover:bg-blue-700 transition flex items-center justify-center gap-2"
        >
          Sign In
          <span className="group-hover:translate-x-1 transition-transform">→</span>
        </button>

        <button
          onClick={handleSkip}
          className="w-full rounded-lg border border-white/30 py-3 text-white/80 hover:bg-white/10 transition"
        >
          Skip for now
        </button>

        <p className="text-center text-sm text-white/70">
          Don’t have an account?{" "}
          <Link to="/register" className="text-white hover:underline">
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
}