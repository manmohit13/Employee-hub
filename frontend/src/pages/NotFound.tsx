import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-2 bg-slate-100">
      <h1 className="text-4xl font-bold text-slate-800">404</h1>
      <p className="text-slate-600">Page not found</p>
      <Link to="/" className="text-indigo-600 hover:underline">
        Go home
      </Link>
    </div>
  );
}