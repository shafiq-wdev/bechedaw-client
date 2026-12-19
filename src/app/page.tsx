export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-4 px-6 py-24">
      <p className="text-sm font-medium tracking-[0.2em] text-slate-500 uppercase">Bechedaw.com</p>
      <h1 className="text-4xl font-semibold tracking-tight text-slate-900">
        Client scaffold ready
      </h1>
      <p className="max-w-xl text-slate-600">
        This is the project skeleton only. Branding, public pages and dashboards are built in Phases
        1–3 of the implementation roadmap.
      </p>
      <p className="text-sm text-slate-500">Next.js App Router · TypeScript · Tailwind CSS</p>
    </main>
  );
}
