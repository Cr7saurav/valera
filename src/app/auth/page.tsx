"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Sparkles, Loader2, ArrowRight } from "lucide-react";
import { ValeraLogo } from "@/components/ValeraLogo";

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "login"
            ? { email, password }
            : { name, email, phone, city, password }
        ),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed");
        return;
      }
      window.dispatchEvent(new Event("valera:auth-changed"));
      router.push("/portfolio");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoLogin() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "investor@theholr.in",
          password: "HolrInvestor@2026",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Demo login failed");
        return;
      }
      window.dispatchEvent(new Event("valera:auth-changed"));
      router.push("/portfolio");
      router.refresh();
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="grid items-center gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="mb-4">
            <ValeraLogo size={46} />
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#B99A61]/45 bg-[#310D19] px-3.5 py-1 text-xs font-semibold text-[#E2C188]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Luxmi Raadha Private Wealth Access
          </div>
          <h1 className="font-display mt-4 text-4xl font-semibold text-white sm:text-5xl">
            Your Private Real Estate Wealth Terminal
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-zinc-300">
            Create an investor account to save deals to your watchlist, reserve
            property allocations across Sector 144/145/150 Noida, Jattari (Jewar),
            Garhmukteshwar &amp; Uttarakhand, and track live rental yields.
          </p>

          <div className="mt-6 rounded-2xl border border-white/10 bg-[#0A1411] p-4 text-xs text-zinc-300">
            <div className="font-semibold text-white">
              What unlocks after sign in:
            </div>
            <ul className="mt-2 space-y-1.5 text-zinc-400">
              <li>• Live portfolio tracking with blended IRR &amp; monthly rent</li>
              <li>• Instant deal allocation reservations with ROI lock-in</li>
              <li>• Saved watchlist &amp; scheduled site-visit briefings</li>
            </ul>
          </div>
        </div>

        <div className="valera-surface rounded-3xl p-6 sm:p-8 lg:col-span-6">
          <div className="mb-5 flex rounded-full border border-white/10 bg-[#050A08] p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className={`flex-1 rounded-full py-2 transition ${
                mode === "login"
                  ? "bg-emerald-500 text-zinc-950"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError("");
              }}
              className={`flex-1 rounded-full py-2 transition ${
                mode === "register"
                  ? "bg-emerald-500 text-zinc-950"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Create Account
            </button>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={handleDemoLogin}
            className="mb-5 flex w-full items-center justify-center gap-2 rounded-xl border border-[#D9B664]/45 bg-[#D9B664]/10 px-4 py-2.5 text-xs font-semibold text-[#E6CA82] transition hover:bg-[#D9B664]/20"
          >
            <Sparkles className="h-4 w-4" />
            1-Click Demo Investor Login (Aarav Mehta)
          </button>

          <form onSubmit={handleSubmit} className="space-y-3">
            {mode === "register" && (
              <>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full rounded-xl border border-white/10 bg-[#050A08] px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Phone (+91...)"
                    className="w-full rounded-xl border border-white/10 bg-[#050A08] px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
                  />
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City (e.g. Noida)"
                    className="w-full rounded-xl border border-white/10 bg-[#050A08] px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
                  />
                </div>
              </>
            )}

            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Address"
              className="w-full rounded-xl border border-white/10 bg-[#050A08] px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
            />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (min 6 chars)"
              className="w-full rounded-xl border border-white/10 bg-[#050A08] px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
            />

            {error && (
              <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-bold text-zinc-950 transition hover:bg-emerald-400"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {mode === "login" ? "Access Portfolio" : "Register & Enter Desk"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
