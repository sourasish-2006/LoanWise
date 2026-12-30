export default function Sidebar() {
  return (
    <aside className="hidden w-56 shrink-0 border-r border-slate-200 bg-white p-5 lg:block">
      <nav className="space-y-2" aria-label="Dashboard navigation">
        <a href="#dashboard" className="block rounded-xl bg-blue-50 px-4 py-3 text-sm font-bold text-blue-700">
          Dashboard
        </a>
        <a href="#history" className="block rounded-xl px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50">
          Applications
        </a>
      </nav>
      <div className="mt-8 border-t border-slate-100 pt-5">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Model</p>
        <p className="mt-2 text-sm font-semibold text-slate-700">Historical classifier</p>
        <p className="mt-1 text-xs text-slate-500">Random Forest</p>
      </div>
    </aside>
  );
}
