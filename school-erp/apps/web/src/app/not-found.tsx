import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-screen aurora-canvas flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-3xl bg-white p-8 shadow-xl text-center space-y-4">
        <div className="text-xs font-extrabold uppercase tracking-widest text-[#4F46E5]">404 · Page Not Found</div>
        <h1 className="text-2xl font-black text-[#181824]">Oakridge School ERP</h1>
        <p className="text-sm text-slate-600">The requested page does not exist or has been moved.</p>
        <Link
          href="/login"
          className="inline-flex items-center justify-center rounded-full bg-[#181824] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#3A2557] transition"
        >
          Return to Login
        </Link>
      </div>
    </main>
  );
}
