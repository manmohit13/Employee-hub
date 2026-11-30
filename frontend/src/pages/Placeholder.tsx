export default function Placeholder({ title }: { title: string }) {
  return (
    <div className="rounded-xl bg-white p-6 shadow">
      <h2 className="text-lg font-semibold text-slate-800">{title}</h2>
      <p className="mt-1 text-sm text-slate-500">This page is built in Phase 7.</p>
    </div>
  );
}