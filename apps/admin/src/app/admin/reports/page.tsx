"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { adminApi, AdminReports } from "@/lib/api";

export default function AdminReportsPage() {
  const router = useRouter();
  const [reports, setReports] = useState<AdminReports | null>(null);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  useEffect(() => {
    const user = sessionStorage.getItem("user");
    if (!user) { router.push("/login"); return; }
    const parsed = JSON.parse(user);
    if (parsed.role !== "ADMIN") { router.push("/login"); return; }
    loadReports();
  }, []);

  async function loadReports() {
    setLoading(true);
    try {
      const data = await adminApi.getReports(startDate || undefined, endDate || undefined);
      setReports(data);
    } catch { /* empty */ }
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Genel Raporlar</h1>
          <a href="/" className="text-sm text-blue-600 hover:underline">Ana Sayfa</a>
        </div>

        <div className="flex gap-4 mb-6">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Baslangic</label>
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="rounded border px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Bitis</label>
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="rounded border px-3 py-2 text-sm" />
          </div>
          <button onClick={loadReports} className="rounded bg-blue-600 px-4 py-2 text-white text-sm hover:bg-blue-700 self-end">Filtrele</button>
        </div>

        {loading ? (
          <p className="text-gray-500">Yukleniyor...</p>
        ) : reports ? (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-white rounded-lg shadow p-4">
                <p className="text-sm text-gray-500">Toplam Siparis</p>
                <p className="text-2xl font-bold">{reports.totalOrders}</p>
              </div>
              <div className="bg-white rounded-lg shadow p-4">
                <p className="text-sm text-gray-500">Toplam Gelir</p>
                <p className="text-2xl font-bold">{Number(reports.totalRevenue).toLocaleString("tr-TR")} TL</p>
              </div>
              <div className="bg-white rounded-lg shadow p-4">
                <p className="text-sm text-gray-500">Platform Fee</p>
                <p className="text-2xl font-bold text-blue-600">
                  {Number(reports.totalPlatformFee || 0).toLocaleString("tr-TR")} TL
                </p>
              </div>
              <div className="bg-white rounded-lg shadow p-4">
                <p className="text-sm text-gray-500">Yeni Kullanici</p>
                <p className="text-2xl font-bold">{reports.newUsers}</p>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow overflow-hidden">
              <h2 className="font-semibold p-4 border-b">Etkinlige Gore Satis</h2>
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left">Etkinlik</th>
                    <th className="px-4 py-3 text-left">Kategori</th>
                    <th className="px-4 py-3 text-left">Siparis</th>
                    <th className="px-4 py-3 text-left">Gelir</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.byEvent.map((item, i) => (
                    <tr key={i} className="border-t hover:bg-gray-50">
                      <td className="px-4 py-3">{item.event?.title ?? "-"}</td>
                      <td className="px-4 py-3">{item.event?.category?.name ?? "-"}</td>
                      <td className="px-4 py-3">{item.orders}</td>
                      <td className="px-4 py-3">{Number(item.revenue).toLocaleString("tr-TR")} TL</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
