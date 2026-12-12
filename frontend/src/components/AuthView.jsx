import { useState } from "react";
import ActionButton from "./ActionButton";
import TickSeeLogo from "./TickSeeLogo";

export default function AuthView({ onLogin, onRegister }) {
  const [mode, setMode] = useState("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isRegister = mode === "register";

  function switchMode(nextMode) {
    setMode(nextMode);
    setError("");
    setNotice("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    setSubmitting(true);

    try {
      if (isRegister) {
        await onRegister({ username: username.trim(), email: email.trim(), password });
        setMode("login");
        setPassword("");
        setNotice("Account created! Sign in with your email and password.");
      } else {
        await onLogin({ email: email.trim(), password });
      }
    } catch (err) {
      setError(err.message || "Authentication failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-5xl flex-col justify-center px-4 py-10 lg:grid lg:grid-cols-12 lg:items-center lg:gap-12">
      {/* Left Hero Column */}
      <div className="mb-10 lg:col-span-6 lg:mb-0">
        <TickSeeLogo size="lg" />
        <p className="mt-4 text-xl font-semibold tracking-tight text-slate-800 dark:text-slate-100">
          Book. Attend. Enjoy.
        </p>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          Discover live concerts, conferences, sports matches, and theatre shows. Reserve seats
          instantly with real-time availability and hassle-free cancellation.
        </p>

        <div className="mt-8 grid max-w-md grid-cols-3 gap-3 text-center">
          <div className="rounded-xl border border-slate-200 bg-white/80 p-3 dark:border-slate-800 dark:bg-slate-900/70">
            <p className="text-lg font-bold text-slate-900 dark:text-white">Live</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Seat Locking</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white/80 p-3 dark:border-slate-800 dark:bg-slate-900/70">
            <p className="text-lg font-bold text-slate-900 dark:text-white">4</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Categories</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white/80 p-3 dark:border-slate-800 dark:bg-slate-900/70">
            <p className="text-lg font-bold text-slate-900 dark:text-white">JWT</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Secured API</p>
          </div>
        </div>
      </div>

      {/* Right Auth Card */}
      <div className="lg:col-span-6">
        <div className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm backdrop-blur-md sm:p-8 dark:border-slate-800 dark:bg-slate-900/85">
          <div className="mb-6 flex rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-950/70">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className={`flex-1 rounded-md py-2 text-sm font-medium transition ${
                !isRegister
                  ? "bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              Log In
            </button>
            <button
              type="button"
              onClick={() => switchMode("register")}
              className={`flex-1 rounded-md py-2 text-sm font-medium transition ${
                isRegister
                  ? "bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
            >
              {error}
            </div>
          )}

          {notice && (
            <div
              role="status"
              className="mb-4 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300"
            >
              {notice}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <div>
                <label
                  htmlFor="auth-username"
                  className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-600 dark:text-slate-400"
                >
                  Username
                </label>
                <input
                  id="auth-username"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="drishti"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-600 dark:text-slate-400"
              >
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-600 dark:text-slate-400"
              >
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div className="pt-2">
              <ActionButton
                type="submit"
                variant={isRegister ? "expand" : "shine"}
                disabled={submitting}
                className="w-full"
              >
                {submitting
                  ? "Please wait..."
                  : isRegister
                    ? "Register"
                    : "Sign In"}
              </ActionButton>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
