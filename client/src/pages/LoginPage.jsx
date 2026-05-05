import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { login, register, user, initializing } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!initializing && user) {
      navigate("/feed", { replace: true });
    }
  }, [user, initializing, navigate]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (mode === "register") {
        await register(email, password);
        setMode("login");
        setPassword("");
      } else {
        await login(email, password);
        navigate("/feed");
      }
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col gap-8 pt-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-white">Welcome</h1>
        <p className="mt-2 text-slate-400">Sign in or create an account</p>
      </div>

      <div className="flex justify-center gap-2 rounded-xl bg-slate-900 p-1">
        <button
          type="button"
          onClick={() => setMode("login")}
          className={`flex-1 rounded-lg px-4 py-2 text-sm font-medium ${
            mode === "login" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"
          }`}
        >
          Login
        </button>
        <button
          type="button"
          onClick={() => setMode("register")}
          className={`flex-1 rounded-lg px-4 py-2 text-sm font-medium ${
            mode === "register" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"
          }`}
        >
          Register
        </button>
      </div>

      <form
        onSubmit={onSubmit}
        className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-xl"
      >
        {error ? (
          <div className="rounded-lg border border-red-900/60 bg-red-950/40 px-3 py-2 text-sm text-red-200">
            {error}
          </div>
        ) : null}

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-300" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            autoComplete="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-300" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            autoComplete={mode === "register" ? "new-password" : "current-password"}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold text-white shadow hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy ? "Please wait…" : mode === "register" ? "Create account" : "Login"}
        </button>
      </form>

      <p className="text-center text-sm text-slate-500">
        API docs:{" "}
        <a href="/docs" target="_blank" rel="noreferrer" className="text-indigo-400 hover:underline">
          OpenAPI
        </a>
        {" · "}
        Need the feed after login —{" "}
        <Link to="/feed" className="text-indigo-400 hover:underline">
          Feed
        </Link>
      </p>
    </div>
  );
}
