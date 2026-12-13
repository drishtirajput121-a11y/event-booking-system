import { useState } from "react";
import authBgGif from "../../../images/gif.gif";
import ActionButton from "./ActionButton";
import { StageArt } from "./Artwork";
import Icon from "./Icons";
import TickSeeLogo from "./TickSeeLogo";

const ENJOY_LETTERS = "Enjoy.".split("");

const HIGHLIGHTS = [
  { icon: "bolt", text: "Instant confirmation with live seat counts" },
  { icon: "ticket", text: "Concerts, conferences, sports and theatre in one place" },
  { icon: "check", text: "Cancel any booking before the event starts" },
];

export default function AuthView({ onLogin, onRegister }) {
  const [mode, setMode] = useState("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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

  const tabClass = (active) =>
    `flex-1 rounded-full py-2.5 text-sm font-semibold transition ${
      active ? "bg-brand-500 text-white" : "text-ink-300 hover:text-white"
    }`;

  return (
    <div className="relative isolate grid min-h-screen w-full lg:grid-cols-2">
      <div aria-hidden="true" className="fixed inset-0 -z-10 overflow-hidden">
        <img src={authBgGif} alt="" className="h-full w-full scale-105 object-cover blur-xs" />
        <div className="absolute inset-0 bg-ink-950/35" />
      </div>
      <section className="relative flex flex-col justify-center overflow-hidden border-b border-white/15 bg-ink-950/45 px-6 py-12 backdrop-blur-xl lg:min-h-screen lg:border-b-0 lg:border-r lg:border-white/15 lg:px-14 lg:py-16">
        <StageArt className="absolute inset-0 hidden h-full w-full lg:block" />
        <div className="relative mx-auto w-full max-w-xl">
          <TickSeeLogo size="lg" />
          <h1 className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 text-4xl font-extrabold tracking-tight text-white lg:text-[2.6rem] xl:text-5xl">
            <span className="sr-only">Book. Attend. Enjoy.</span>
            <span aria-hidden="true">Book. Attend.{" "}</span>
            <span aria-hidden="true" className="inline-flex gap-1 font-mono text-2xl font-semibold leading-none sm:text-3xl">
              {ENJOY_LETTERS.map((char, idx) => (
                <b
                  key={`enjoy-${idx}`}
                  className={`fx-ransom-tile grid place-items-center rounded-[3px] px-[0.3em] py-[0.28em] font-semibold fx-delay-${idx % 6}`}
                >
                  {char}
                </b>
              ))}
            </span>
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-ink-300">
            Find your next live event, pick your tickets and get a confirmed booking in seconds.
          </p>
          <ul className="mt-8 hidden max-w-md space-y-3 lg:block">
            {HIGHLIGHTS.map((item) => (
              <li key={item.text} className="flex items-center gap-3 text-sm text-ink-100">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-500/20 text-brand-300">
                  <Icon name={item.icon} className="size-4" />
                </span>
                {item.text}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="flex items-center justify-center px-5 py-10 sm:px-10 lg:px-14">
        <section className="w-full max-w-md rounded-2xl border border-white/15 bg-ink-950/50 p-6 backdrop-blur-xl sm:p-8">
        <h2 className="text-2xl font-bold text-white">{isRegister ? "Create your account" : "Welcome back"}</h2>
        <p className="mt-1 text-sm text-ink-300">
          {isRegister ? "It takes less than a minute." : "Log in to book tickets and manage your bookings."}
        </p>

        <div className="mt-6 flex rounded-full border border-ink-700 bg-ink-800 p-1">
          <button type="button" onClick={() => switchMode("login")} className={tabClass(!isRegister)}>
            Log In
          </button>
          <button type="button" onClick={() => switchMode("register")} className={tabClass(isRegister)}>
            Create Account
          </button>
        </div>

        <div className="mt-5 space-y-3">
          {error && <div role="alert" className="alert-bad">{error}</div>}
          {notice && <div role="status" className="alert-ok">{notice}</div>}
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {isRegister && (
            <div>
              <label htmlFor="auth-username" className="label">Username</label>
              <input
                id="auth-username"
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="yourname"
                className="field"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="label">Email</label>
            <input
              id="auth-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="field"
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="label">Password</label>
            <div className="relative">
              <input
                id="auth-password"
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                autoComplete={isRegister ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="field pr-16"
              />
              <button
                type="button"
                aria-pressed={showPassword}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-4 text-xs font-semibold text-brand-300 hover:text-white"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <ActionButton type="submit" disabled={submitting} className="mt-2 w-full">
            {submitting ? "Please wait..." : isRegister ? "Register" : "Sign In"}
          </ActionButton>
        </form>
        </section>
      </div>
    </div>
  );
}
