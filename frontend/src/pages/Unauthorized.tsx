import { Link } from 'react-router-dom';

export default function Unauthorized() {
  return (
    <div className="rounded-xl bg-white p-8 text-center shadow">
      <h2 className="text-2xl font-bold text-red-600">403 - Access denied</h2>
      <p className="mt-2 text-slate-600">You don't have permission to view this page.</p>
      <Link to="/" className="mt-4 inline-block text-indigo-600 hover:underline">
        Back to dashboard
      </Link>
    </div>
  );
}