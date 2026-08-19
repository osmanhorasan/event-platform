"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { categoriesApi, Category } from "@/lib/api";

export default function AdminCategoriesPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [icon, setIcon] = useState("");

  useEffect(() => {
    const user = sessionStorage.getItem("user");
    if (!user) { router.push("/login"); return; }
    const parsed = JSON.parse(user);
    if (parsed.role !== "ADMIN") { router.push("/login"); return; }
    loadCategories();
  }, []);

  async function loadCategories() {
    setLoading(true);
    try {
      const data = await categoriesApi.findAll();
      setCategories(data);
    } catch { /* empty */ }
    setLoading(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      if (editId) {
        await categoriesApi.update(editId, { name, slug, icon });
      } else {
        await categoriesApi.create({ name, slug, icon });
      }
      setShowForm(false);
      setEditId(null);
      setName(""); setSlug(""); setIcon("");
      loadCategories();
    } catch { /* empty */ }
  }

  async function handleDelete(id: string) {
    if (!confirm("Kategoriyi silmek istediginize emin misiniz?")) return;
    try {
      await categoriesApi.remove(id);
      loadCategories();
    } catch { /* empty */ }
  }

  function startEdit(cat: Category) {
    setEditId(cat.id);
    setName(cat.name);
    setSlug(cat.slug);
    setIcon(cat.icon ?? "");
    setShowForm(true);
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Kategori Yonetimi</h1>
          <div className="flex gap-3">
            <button onClick={() => { setShowForm(!showForm); setEditId(null); setName(""); setSlug(""); setIcon(""); }}
              className="rounded bg-blue-600 px-4 py-2 text-white text-sm hover:bg-blue-700">
              {showForm ? "Kapat" : "+ Yeni Kategori"}
            </button>
            <a href="/" className="text-sm text-blue-600 hover:underline self-center">Ana Sayfa</a>
          </div>
        </div>

        {showForm && (
          <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-4 mb-6 flex gap-4 items-end">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Kategori Adi</label>
              <input value={name} onChange={(e) => setName(e.target.value)} className="rounded border px-3 py-2 text-sm" required />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Slug</label>
              <input value={slug} onChange={(e) => setSlug(e.target.value)} className="rounded border px-3 py-2 text-sm" required />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Ikon</label>
              <input value={icon} onChange={(e) => setIcon(e.target.value)} className="rounded border px-3 py-2 text-sm w-16" placeholder="🎵" />
            </div>
            <button type="submit" className="rounded bg-green-600 px-4 py-2 text-white text-sm hover:bg-green-700">
              {editId ? "Guncelle" : "Olustur"}
            </button>
          </form>
        )}

        {loading ? (
          <p className="text-gray-500">Yukleniyor...</p>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-4 py-3 text-left">Ikon</th>
                  <th className="px-4 py-3 text-left">Ad</th>
                  <th className="px-4 py-3 text-left">Slug</th>
                  <th className="px-4 py-3 text-left">Etkinlik Sayisi</th>
                  <th className="px-4 py-3 text-left">Durum</th>
                  <th className="px-4 py-3 text-left">Islem</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((cat) => (
                  <tr key={cat.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3 text-lg">{cat.icon ?? "-"}</td>
                    <td className="px-4 py-3 font-medium">{cat.name}</td>
                    <td className="px-4 py-3 text-gray-500">{cat.slug}</td>
                    <td className="px-4 py-3">{cat._count?.events ?? 0}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded text-xs ${cat.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                        {cat.isActive ? "Aktif" : "Pasif"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => startEdit(cat)} className="text-blue-600 hover:underline text-xs mr-2">Duzenle</button>
                      <button onClick={() => handleDelete(cat.id)} className="text-red-600 hover:underline text-xs">Sil</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
