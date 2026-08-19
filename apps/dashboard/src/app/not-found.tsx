import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-gray-300 mb-4">404</h1>
        <p className="text-gray-600 mb-6">Sayfa bulunamadi.</p>
        <Link href="/" className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">
          Ana Sayfaya Don
        </Link>
      </div>
    </div>
  );
}
