"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authApi } from "@/lib/api";
import { useAuth } from "@/providers/auth-provider";

export default function RegisterPage() {
  const router = useRouter();
  const { setSession } = useAuth();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await authApi.register({ email, password, firstName, lastName });
      const loginData = await authApi.login({ email, password });
      setSession(loginData.accessToken, loginData.user);
      router.push("/events");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Kayit basarisiz.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-md">
        <h1 className="mb-2 text-2xl font-bold text-center">Kayit Ol</h1>
        <p className="mb-6 text-center text-gray-500">Event Platform'a katilin</p>

        {error && (
          <div className="mb-4 rounded bg-red-50 p-3 text-sm text-red-600">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium">Ad</label>
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full rounded border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Soyad</label>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full rounded border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
                required
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">E-posta</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Sifre</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
              minLength={8}
              required
            />
            <div className="mt-1 space-y-1">
              <p className="text-xs text-gray-400">
                En az 8 karakter, 1 buyuk harf, 1 kucuk harf, 1 rakam ve 1 ozel karakter
              </p>
              {password.length > 0 && (
                <div className="flex gap-1">
                  <div className={`h-1 flex-1 rounded ${password.length >= 8 ? 'bg-green-500' : 'bg-gray-200'}`} />
                  <div className={`h-1 flex-1 rounded ${/[A-Z]/.test(password) ? 'bg-green-500' : 'bg-gray-200'}`} />
                  <div className={`h-1 flex-1 rounded ${/[a-z]/.test(password) ? 'bg-green-500' : 'bg-gray-200'}`} />
                  <div className={`h-1 flex-1 rounded ${/\d/.test(password) ? 'bg-green-500' : 'bg-gray-200'}`} />
                  <div className={`h-1 flex-1 rounded ${/[@$!%*?&]/.test(password) ? 'bg-green-500' : 'bg-gray-200'}`} />
                </div>
              )}
            </div>
          </div>
          <label className="flex items-start gap-2">
            <input
              type="checkbox"
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
              className="mt-1 rounded"
              required
            />
            <span className="text-sm text-gray-600">
              <Link href="/terms" className="text-blue-600 hover:underline" target="_blank">
                Kullanim Sartlari
              </Link>{" "}
              ve{" "}
              <Link href="/privacy" className="text-blue-600 hover:underline" target="_blank">
                Gizlilik Politikasi
              </Link>
              'ni okudum, kabul ediyorum.
            </span>
          </label>
          <button
            type="submit"
            disabled={loading || !acceptTerms}
            className="w-full rounded bg-blue-600 px-4 py-2 text-white font-medium hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Kayit yapiliyor..." : "Kayit Ol"}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-gray-500">
          Zaten hesabiniz var mi?{" "}
          <Link href="/login" className="text-blue-600 hover:underline">
            Giris Yapin
          </Link>
        </p>
      </div>
    </div>
  );
}
