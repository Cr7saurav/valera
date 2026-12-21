"use client";

import Link from "next/link";
import { useState } from "react";
import { X, ShieldCheck, Sparkles, Loader2 } from "lucide-react";
import type { User } from "@/lib/types";
import { ValeraLogo } from "./ValeraLogo";

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (user: User) => void;
}

export function AuthModal({ open, onClose, onSuccess }: AuthModalProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!open) return null;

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
      onSuccess(data.user);
      onClose();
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
          email: "investor@valera.in",
          password: "Valera@2026",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Demo login failed");
        return;
      }
      onSuccess(data.user);
      onClose();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#D9B664]/35 bg-[#0A1411] p-6 shadow-2xl">
        <button
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 rounded-lg p-1.5 text-zinc-400 hover:bg-white/5 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-5">
          <div className="mb-3 flex items-center gap-2.5">
            <ValeraLogo size={32} showWordmark={false} />
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#B99A61]/45 bg-[#310D19] px-3 py-1 text-xs font-medium text-[#E2C188]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Luxmi Raadha Private Advisory Desk
            </div>
          </div>
          <h2 className="font-display text-2xl font-semibold text-white">
            {mode === "login" ? "Sign in to your portfolio" : "Create investor account"}
          </h2>
          <p className="mt-1 text-xs text-zinc-400">
            Save deals, track monthly rental yields, and reserve property allocations.
          </p>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={handleDemoLogin}
          className="mb-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[#D9B664]/45 bg-[#D9B664]/10 px-4 py-2.5 text-xs font-semibold text-[#E6CA82] transition hover:bg-[#D9B664]/20 disabled:opacity-60"
        >
          <Sparkles className="h-4 w-4" />
          1-Click Demo Customer Login (Aarav Mehta)
        </button>

        <div className="mb-4 grid grid-cols-3 gap-1.5 text-center text-[11px] font-semibold">
          <Link
            href="/partner"
            onClick={onClose}
            className="rounded-lg border border-white/15 bg-white/5 px-2 py-2 text-[#E2C188] hover:border-[#E2C188]"
          >
            Broker / Owner
          </Link>
          <Link
            href="/crm"
            onClick={onClose}
            className="rounded-lg border border-white/15 bg-white/5 px-2 py-2 text-[#E2C188] hover:border-[#E2C188]"
          >
            CRM Desk
          </Link>
          <Link
            href="/admin"
            onClick={onClose}
            className="rounded-lg border border-white/15 bg-white/5 px-2 py-2 text-[#E2C188] hover:border-[#E2C188]"
          >
            Admin
          </Link>
        </div>

        <div className="mb-4 flex items-center gap-3">
          <div className="h-px flex-1 bg-white/10" />
          <span className="text-[11px] uppercase tracking-wider text-zinc-500">
            or with email
          </span>
          <div className="h-px flex-1 bg-white/10" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === "register" && (
            <>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-300">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Rohan Sharma"
                  className="w-full rounded-xl border border-white/10 bg-[#050A08] px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-300">
                    Phone
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98XXXXXXXX"
                    className="w-full rounded-xl border border-white/10 bg-[#050A08] px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-300">
                    City
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Noida / Delhi"
                    className="w-full rounded-xl border border-white/10 bg-[#050A08] px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-300">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              className="w-full rounded-xl border border-white/10 bg-[#050A08] px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-300">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full rounded-xl border border-white/10 bg-[#050A08] px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
            />
          </div>

          {error && (
            <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="valera-gold-pill flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === "login" ? "Sign In" : "Create Investor Account"}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-zinc-400">
          {mode === "login" ? "New to Luxmi Raadha?" : "Already have an account?"}{" "}
          <button
            type="button"
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setError("");
            }}
            className="font-semibold text-[#E6CA82] hover:underline"
          >
            {mode === "login" ? "Create an account" : "Sign in"}
          </button>
        </p>
      </div>
    </div>
  );
}
