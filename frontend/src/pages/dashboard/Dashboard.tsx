import { useAuth } from '../../hooks/useAuth';
import PageHeading from '../../components/PageHeading';

export default function Dashboard() {
  const { user } = useAuth();
  const employee = user?.employee;
  const displayName = employee ? `${employee.firstName} ${employee.lastName}` : user?.username;

  return (
    <div className="space-y-6">
      <PageHeading
        title={`Welcome, ${displayName}`}
        description="Here’s a quick overview of your Employee Hub account."
      />

      {!employee && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Your account is not linked to an employee profile yet. Please ask HR to link it so you can
          use attendance.
        </div>
      )}

      <section className="app-card p-5 sm:p-7">
        <div className="mb-5 flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
            <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
              <path
                d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm8 9v-2a6 6 0 0 0-6-6h-4a6 6 0 0 0-6 6v2"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <div>
            <h2 className="font-semibold text-slate-900">Account overview</h2>
            <p className="mt-0.5 text-sm text-slate-500">Your profile and organization details.</p>
          </div>
        </div>
        <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2 xl:grid-cols-3">
          <div className="rounded-xl bg-slate-50 p-4">
            <dt className="text-slate-500">Username</dt>
            <dd className="mt-1 font-medium text-slate-900">{user?.username}</dd>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <dt className="text-slate-500">Email</dt>
            <dd className="mt-1 font-medium text-slate-900">{user?.email}</dd>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <dt className="text-slate-500">Role</dt>
            <dd className="mt-1 font-medium text-slate-900">{user?.role?.name}</dd>
          </div>
          {employee && (
            <>
              <div className="rounded-xl bg-slate-50 p-4">
                <dt className="text-slate-500">Name</dt>
                <dd className="mt-1 font-medium text-slate-900">
                  {employee.firstName} {employee.lastName}
                </dd>
              </div>
              <div className="rounded-xl bg-slate-50 p-4">
                <dt className="text-slate-500">Designation</dt>
                <dd className="mt-1 font-medium text-slate-900">{employee.designation}</dd>
              </div>
              <div className="rounded-xl bg-slate-50 p-4">
                <dt className="text-slate-500">Department</dt>
                <dd className="mt-1 font-medium text-slate-900">{employee.department?.name ?? '-'}</dd>
              </div>
            </>
          )}
        </dl>
      </section>
    </div>
  );
}