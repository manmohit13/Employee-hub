import { useAuth } from '../../hooks/useAuth';

export default function Dashboard() {
  const { user } = useAuth();
  const employee = user?.employee;

  return (
    <div className="space-y-4">
      {!employee && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Your account is not linked to an employee profile yet. Please ask HR to link it so you can
          use attendance.
        </div>
      )}

      <div className="rounded-xl bg-white p-6 shadow">
        <h2 className="mb-4 text-lg font-semibold text-slate-800">Your account</h2>
        <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-slate-500">Username</dt>
            <dd className="font-medium text-slate-800">{user?.username}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Email</dt>
            <dd className="font-medium text-slate-800">{user?.email}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Role</dt>
            <dd className="font-medium text-slate-800">{user?.role?.name}</dd>
          </div>
          {employee && (
            <>
              <div>
                <dt className="text-slate-500">Name</dt>
                <dd className="font-medium text-slate-800">
                  {employee.firstName} {employee.lastName}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Designation</dt>
                <dd className="font-medium text-slate-800">{employee.designation}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Department</dt>
                <dd className="font-medium text-slate-800">{employee.department?.name ?? '-'}</dd>
              </div>
            </>
          )}
        </dl>
      </div>
    </div>
  );
}