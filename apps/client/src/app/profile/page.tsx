"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<{ id: string; email: string; firstName: string; lastName: string; role: string } | null>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem("user");
    if (!stored) { router.push("/login"); return; }
    const parsed = JSON.parse(stored);
    setUser(parsed);
    setFirstName(parsed.firstName);
    setLastName(parsed.lastName);
  }, []);

  async function handleProfileUpdate(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1";
      const token = sessionStorage.getItem("accessToken");
      const res = await fetch(`${API_URL}/auth/me`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ firstName, lastName }),
      });
      const body = await res.json();
      if (!res.ok || !body.success) throw new Error(body.error?.message ?? "Guncelleme basarisiz.");
      const updated = { ...user!, firstName, lastName };
      setUser(updated);
      sessionStorage.setItem("user", JSON.stringify(updated));
      setMessage("Profil basariyla guncellendi.");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Bir hata olustu.");
    }
    setLoading(false);
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-lg mx-auto">
        <div className="mb-6">
          <a href="/" className="text-sm text-blue-600 hover:underline">← Ana Sayfa</a>
        </div>
        <h1 className="text-2xl font-bold mb-6">Profil Ayarlari</h1>

        {message && <div className="mb-4 rounded bg-green-50 p-3 text-sm text-green-600">{message}</div>}
        {error && <div className="mb-4 rounded bg-red-50 p-3 text-sm text-red-600">{error}</div>}

        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="font-semibold mb-4">Kullanici Bilgileri</h2>
          <form onSubmit={handleProfileUpdate} className="space-y-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1">E-posta</label>
              <input value={user.email} disabled className="w-full rounded border border-gray-200 px-3 py-2 text-sm bg-gray-50" />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Rol</label>
              <input value={user.role} disabled className="w-full rounded border border-gray-200 px-3 py-2 text-sm bg-gray-50" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Ad</label>
                <input value={firstName} onChange={(e) => setFirstName(e.target.value)} className="w-full rounded border px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Soyad</label>
                <input value={lastName} onChange={(e) => setLastName(e.target.value)} className="w-full rounded border px-3 py-2 text-sm" />
              </div>
            </div>
            <button type="submit" disabled={loading} className="rounded bg-blue-600 px-4 py-2 text-white text-sm hover:bg-blue-700 disabled:opacity-50">
              {loading ? "Kaydediliyor..." : "Kaydet"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
