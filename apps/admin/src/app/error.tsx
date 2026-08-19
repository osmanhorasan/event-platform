"use client";

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-red-600 mb-4">Hata!</h1>
        <p className="text-gray-600 mb-4">{error.message ?? "Beklenmeyen bir hata olustu."}</p>
        <button onClick={reset} className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">
          Tekrar Dene
        </button>
      </div>
    </div>
  );
}
