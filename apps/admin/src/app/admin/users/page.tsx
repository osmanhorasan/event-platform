"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Input } from "@repo/ui";
import { adminApi, type User } from "@/lib/api";

export default function UsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchUsers = () => {
    const token = sessionStorage.getItem("accessToken");
    if (!token) {
      router.push("/login");
      return;
    }

    adminApi
      .getUsers(page, 20, undefined, search || undefined)
      .then((res) => {
        setUsers(res.users);
        setTotalPages(res.totalPages);
      })
      .catch(() => router.push("/login"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchUsers();
  }, [page, search, router]);

  const handleToggleActive = async (userId: string, isActive: boolean) => {
    try {
      const token = sessionStorage.getItem("accessToken");
      await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1"}/admin/users/${userId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isActive: !isActive }),
      });
      fetchUsers();
    } catch {}
  };

  const handleRoleChange = async (userId: string, role: string) => {
    try {
      const token = sessionStorage.getItem("accessToken");
      await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1"}/admin/users/${userId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ role }),
      });
      fetchUsers();
    } catch {}
  };

  const roleLabels: Record<string, string> = {
    CUSTOMER: "Müşteri",
    ORGANIZER: "Organizatör",
    ADMIN: "Admin",
  };

  return (
    <main className="min-h-screen p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Kullanıcı Yönetimi</h1>
          <Button variant="outline" onClick={() => router.push("/admin")}>Geri</Button>
        </div>

        <Input
          placeholder="Kullanıcı ara..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="max-w-sm"
        />

        {loading ? (
          <div className="py-12 text-center text-gray-500">Yükleniyor...</div>
        ) : (
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="p-3">Ad Soyad</th>
                  <th className="p-3">E-posta</th>
                  <th className="p-3">Rol</th>
                  <th className="p-3">Durum</th>
                  <th className="p-3">Kayıt Tarihi</th>
                  <th className="p-3">İşlem</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-b">
                    <td className="p-3 font-medium">
                      {user.firstName} {user.lastName}
                    </td>
                    <td className="p-3">{user.email}</td>
                    <td className="p-3">
                      <select
                        value={user.role}
                        onChange={(e) => handleRoleChange(user.id, e.target.value)}
                        className="rounded border px-2 py-1 text-sm"
                      >
                        <option value="CUSTOMER">Müşteri</option>
                        <option value="ORGANIZER">Organizatör</option>
                        <option value="ADMIN">Admin</option>
                      </select>
                    </td>
                    <td className="p-3">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        user.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                      }`}>
                        {user.isActive ? "Aktif" : "Pasif"}
                      </span>
                    </td>
                    <td className="p-3">
                      {new Date(user.createdAt).toLocaleDateString("tr-TR")}
                    </td>
                    <td className="p-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleToggleActive(user.id, user.isActive)}
                      >
                        {user.isActive ? "Pasif Yap" : "Aktif Yap"}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              Önceki
            </Button>
            <span className="text-sm text-gray-500">Sayfa {page} / {totalPages}</span>
            <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
              Sonraki
            </Button>
          </div>
        )}
      </div>
    </main>
  );
}
