export default function Navbar() {
  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-7">
      <div className="flex items-center gap-3">
        <div className="grid h-9 w-9 place-items-center rounded-xl bg-blue-600 text-sm font-bold text-white">
          LW
        </div>
        <div>
          <p className="font-bold text-slate-900">LoanWise</p>
          <p className="text-xs text-slate-500">Educational ML dashboard</p>
        </div>
      </div>
      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
        Demo
      </span>
    </header>
  );
}
