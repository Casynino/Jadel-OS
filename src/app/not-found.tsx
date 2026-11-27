import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-4 text-center">
      <div>
        <p className="text-sm font-semibold text-muted">404</p>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight">Page not found</h1>
        <p className="mt-3 text-muted">The page you’re looking for doesn’t exist or has moved.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/academy" className="rounded-md bg-ac-navy px-5 py-2.5 text-sm font-semibold text-white">Football Academy</Link>
          <Link href="/showroom" className="rounded-md bg-sr-red px-5 py-2.5 text-sm font-semibold text-white">Showroom</Link>
        </div>
      </div>
    </main>
  );
}
