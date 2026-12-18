import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, Phone, UserRound } from "lucide-react";
import AuthLayout from "../components/AuthLayout";
import { api, setToken } from "../api";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    password: "",
    confirm: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function update(field) {
    return (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (form.password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (form.password !== form.confirm) {
      setError("The two passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      await api.register({
        full_name: form.full_name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim() || null,
        password: form.password,
      });

      const login = await api.login(form.email.trim(), form.password);
      setToken(login.access_token);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <div className="mb-8">
        <p className="mb-2 text-xs font-medium uppercase tracking-widest text-emerald-400">
          Get started
        </p>
        <h2 className="text-3xl font-bold tracking-tight text-white">Create your account</h2>
        <p className="mt-2 text-sm text-zinc-400">
          One account is all you need. Open a bank account in one click after that.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="field-label" htmlFor="full_name">
            Full name
          </label>
          <div className="relative">
            <UserRound
              size={16}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500"
            />
            <input
              id="full_name"
              type="text"
              required
              minLength={2}
              maxLength={100}
              autoComplete="name"
              value={form.full_name}
              onChange={update("full_name")}
              placeholder="Your full name"
              className="field-input pl-11"
            />
          </div>
        </div>

        <div>
          <label className="field-label" htmlFor="email">
            Email address
          </label>
          <div className="relative">
            <Mail
              size={16}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500"
            />
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={form.email}
              onChange={update("email")}
              placeholder="you@example.com"
              className="field-input pl-11"
            />
          </div>
        </div>

        <div>
          <label className="field-label" htmlFor="phone">
            Phone number <span className="normal-case text-zinc-600">(optional)</span>
          </label>
          <div className="relative">
            <Phone
              size={16}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500"
            />
            <input
              id="phone"
              type="tel"
              maxLength={20}
              autoComplete="tel"
              value={form.phone}
              onChange={update("phone")}
              placeholder="+91 98765 43210"
              className="field-input pl-11"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="field-label" htmlFor="password">
              Password
            </label>
            <div className="relative">
              <LockKeyhole
                size={16}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500"
              />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                maxLength={72}
                autoComplete="new-password"
                value={form.password}
                onChange={update("password")}
                placeholder="8+ characters"
                className="field-input pl-10 pr-3"
              />
            </div>
          </div>

          <div>
            <label className="field-label" htmlFor="confirm">
              Confirm password
            </label>
            <div className="relative">
              <LockKeyhole
                size={16}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500"
              />
              <input
                id="confirm"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="new-password"
                value={form.confirm}
                onChange={update("confirm")}
                placeholder="Repeat password"
                className="field-input pl-10 pr-3"
              />
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowPassword((value) => !value)}
          className="inline-flex cursor-pointer items-center gap-2 text-xs text-zinc-400 transition hover:text-zinc-200"
        >
          {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
          {showPassword ? "Hide passwords" : "Show passwords"}
        </button>

        {error && (
          <p
            className="rounded-xl border border-rose-500/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
            role="alert"
          >
            {error}
          </p>
        )}

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? "Creating account..." : "Create account"}
          {!loading && <ArrowRight size={16} />}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-zinc-400">
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-medium text-emerald-400 transition hover:text-emerald-300"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
