"use client";

import Link from "next/link";

export default function PublicLanding() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="mx-auto max-w-5xl px-6 py-20">
        <div className="text-center">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            Etkinlik Bilet Satis Platformu
          </h1>
          <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
            Konserler, tiyatrolar, spor etkinlikleri ve daha fazlasi.
            Binlerce etkinlik arasindan seciminizi yapin, biletinizi hemen alin.
          </p>
          <div className="flex justify-center gap-4">
            <Link
              href="/events"
              className="rounded-lg bg-blue-600 px-8 py-3 text-white font-semibold hover:bg-blue-700 transition"
            >
              Etkinlikleri Kesfet
            </Link>
            <Link
              href="/register"
              className="rounded-lg border border-gray-300 px-8 py-3 text-gray-700 font-semibold hover:bg-gray-50 transition"
            >
              Kayit Ol
            </Link>
          </div>
        </div>

        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="rounded-xl bg-white p-6 shadow-sm border">
            <div className="text-3xl mb-3">🎵</div>
            <h3 className="font-semibold text-lg mb-2">Konserler</h3>
            <p className="text-gray-500 text-sm">Turkce ve uluslararasi sanatcilarin konserleri</p>
          </div>
          <div className="rounded-xl bg-white p-6 shadow-sm border">
            <div className="text-3xl mb-3">🎭</div>
            <h3 className="font-semibold text-lg mb-2">Tiyatro</h3>
            <p className="text-gray-500 text-sm">Oyunlar, muzikaller ve sahne sanatlari</p>
          </div>
          <div className="rounded-xl bg-white p-6 shadow-sm border">
            <div className="text-3xl mb-3">⚽</div>
            <h3 className="font-semibold text-lg mb-2">Spor</h3>
            <p className="text-gray-500 text-sm">Futbol, basketbol ve diger spor etkinlikleri</p>
          </div>
        </div>

        <div className="mt-16 text-center">
          <p className="text-gray-400 text-sm">
            Organizator musunuz?{" "}
            <a
              href={process.env.NEXT_PUBLIC_DASHBOARD_URL ?? "http://localhost:3001"}
              className="text-blue-600 hover:underline"
            >
              Organizator Paneli
            </a>
          </p>
        </div>
      </div>
    </main>
  );
}
