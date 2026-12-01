import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getErrorMessage } from '../../api/axiosClient';
import { deleteEmployee, getEmployee } from '../../api/employee.api';
import Avatar from '../../components/Avatar';
import { useAuth } from '../../hooks/useAuth';
import type { Employee } from '../../types';

export default function EmployeeDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, hasRole } = useAuth();

  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    let ignore = false;

    getEmployee(id)
      .then((data) => {
        if (!ignore) setEmployee(data);
      })
      .catch((err) => {
        if (!ignore) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [id]);

  if (loading) return <p className="text-slate-500">Loading...</p>;
  if (error) return <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>;
  if (!employee) return <p className="text-slate-500">Employee not found.</p>;

  const isOwnProfile = user?.employee?.documentId === employee.documentId;
  const canEdit = hasRole('Admin', 'HR') || isOwnProfile;
  const canDelete = hasRole('Admin');

  const handleDelete = async () => {
    if (!window.confirm(`Delete ${employee.firstName} ${employee.lastName}? This cannot be undone.`)) {
      return;
    }
    try {
      await deleteEmployee(employee.documentId);
      navigate('/employees');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const details: { label: string; value: string }[] = [
    { label: 'Email', value: employee.email },
    { label: 'Phone', value: employee.phone || '-' },
    { label: 'Designation', value: employee.designation },
    { label: 'Department', value: employee.department?.name ?? '-' },
    {
      label: 'Joining date',
      value: new Date(employee.joiningDate).toLocaleDateString(undefined, { timeZone: 'UTC' }),
    },
    { label: 'Status', value: employee.employmentStatus },
  ];
  // The API only sends salary to Admin, HR, or the employee themselves
  if (employee.salary != null) {
    details.push({ label: 'Salary', value: Number(employee.salary).toLocaleString() });
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Link to="/employees" className="text-sm text-indigo-600 hover:underline">
        ← Back to employees
      </Link>

      <div className="rounded-xl bg-white p-6 shadow">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar
              photo={employee.photo}
              firstName={employee.firstName}
              lastName={employee.lastName}
              size={80}
            />
            <div>
              <h2 className="text-xl font-semibold text-slate-800">
                {employee.firstName} {employee.lastName}
              </h2>
              <p className="text-sm text-slate-500">{employee.designation}</p>
            </div>
          </div>

          <div className="flex gap-2">
            {canEdit && (
              <Link
                to={`/employees/${employee.documentId}/edit`}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                Edit
              </Link>
            )}
            {canDelete && (
              <button
                onClick={handleDelete}
                className="rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
              >
                Delete
              </button>
            )}
          </div>
        </div>

        <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          {details.map((item) => (
            <div key={item.label}>
              <dt className="text-slate-500">{item.label}</dt>
              <dd className="font-medium text-slate-800">{item.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}