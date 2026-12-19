import Link from 'next/link';

export default function UnauthorizedPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-start justify-center gap-4 px-6">
      <p className="text-sm font-medium tracking-[0.2em] text-slate-500 uppercase">403</p>
      <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Unauthorized access</h1>
      <p className="text-slate-600">
        Your account does not have permission to view this page. If you believe this is a mistake,
        contact the platform administrator.
      </p>
      <Link
        href="/"
        className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
      >
        Return home
      </Link>
    </main>
  );
}
