import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getErrorMessage } from '../../api/axiosClient';
import { getDepartments } from '../../api/department.api';
import { deleteEmployee, getEmployees } from '../../api/employee.api';
import Avatar from '../../components/Avatar';
import Pagination from '../../components/Pagination';
import { useAuth } from '../../hooks/useAuth';
import { useDebounce } from '../../hooks/useDebounce';
import type { Department, Employee, Pagination as PaginationMeta } from '../../types';

const inputClass =
  'rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500';

export default function Employees() {
  const { hasRole } = useAuth();
  const canManage = hasRole('Admin', 'HR');
  const canDelete = hasRole('Admin');

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // Search / filter / pagination state
  const [search, setSearch] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [reloadKey, setReloadKey] = useState(0);

  const debouncedSearch = useDebounce(search, 400);

  useEffect(() => {
    getDepartments()
      .then(setDepartments)
      .catch(() => setDepartments([]));
  }, []);

  useEffect(() => {
    let ignore = false;
    setLoading(true);

    getEmployees({ page, pageSize, search: debouncedSearch, departmentId, status })
      .then((response) => {
        if (ignore) return;
        setEmployees(response.data);
        setMeta(response.meta.pagination);
        setError('');
      })
      .catch((err) => {
        if (!ignore) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    // If the user changes a filter quickly, the older response is ignored
    return () => {
      ignore = true;
    };
  }, [page, pageSize, debouncedSearch, departmentId, status, reloadKey]);

  const hasFilters = search !== '' || departmentId !== '' || status !== '';

  const clearFilters = () => {
    setSearch('');
    setDepartmentId('');
    setStatus('');
    setPage(1);
  };

  const handleDelete = async (employee: Employee) => {
    if (!window.confirm(`Delete ${employee.firstName} ${employee.lastName}? This cannot be undone.`)) {
      return;
    }
    try {
      await deleteEmployee(employee.documentId);
      setMessage('Employee deleted');
      // If that was the only row on this page, go back one page
      if (employees.length === 1 && page > 1) setPage(page - 1);
      else setReloadKey((key) => key + 1);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-slate-800">Employees</h2>
        {canManage && (
          <Link
            to="/employees/new"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            + Add employee
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl bg-white p-4 shadow">
        <input
          type="search"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
          placeholder="Search name, email or designation..."
          className={`${inputClass} w-full sm:w-72`}
        />

        <select
          value={departmentId}
          onChange={(event) => {
            setDepartmentId(event.target.value);
            setPage(1);
          }}
          className={inputClass}
        >
          <option value="">All departments</option>
          {departments.map((department) => (
            <option key={department.documentId} value={department.documentId}>
              {department.name}
            </option>
          ))}
        </select>

        <select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
          className={inputClass}
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>

        <select
          value={pageSize}
          onChange={(event) => {
            setPageSize(Number(event.target.value));
            setPage(1);
          }}
          className={inputClass}
        >
          <option value={5}>5 per page</option>
          <option value={10}>10 per page</option>
          <option value={20}>20 per page</option>
        </select>

        {hasFilters && (
          <button onClick={clearFilters} className="text-sm text-indigo-600 hover:underline">
            Clear filters
          </button>
        )}
      </div>

      {message && (
        <div className="flex items-center justify-between rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
          {message}
          <button onClick={() => setMessage('')} aria-label="Dismiss">
            ✕
          </button>
        </div>
      )}
      {error && <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}

      {/* Table */}
      <div className="overflow-x-auto rounded-xl bg-white shadow">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3 font-medium">Employee</th>
              <th className="px-4 py-3 font-medium">Designation</th>
              <th className="px-4 py-3 font-medium">Department</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className={loading ? 'opacity-50' : ''}>
            {!loading && employees.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  No employees found.
                </td>
              </tr>
            )}

            {employees.map((employee) => (
              <tr key={employee.documentId} className="border-b border-slate-100 last:border-0">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Avatar
                      photo={employee.photo}
                      firstName={employee.firstName}
                      lastName={employee.lastName}
                    />
                    <div>
                      <p className="font-medium text-slate-800">
                        {employee.firstName} {employee.lastName}
                      </p>
                      <p className="text-xs text-slate-500">{employee.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-700">{employee.designation}</td>
                <td className="px-4 py-3 text-slate-700">{employee.department?.name ?? '-'}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      employee.employmentStatus === 'active'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {employee.employmentStatus}
                  </span>
                </td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <Link
                    to={`/employees/${employee.documentId}`}
                    className="mr-3 text-slate-700 hover:underline"
                  >
                    View
                  </Link>
                  {canManage && (
                    <Link
                      to={`/employees/${employee.documentId}/edit`}
                      className="mr-3 text-indigo-600 hover:underline"
                    >
                      Edit
                    </Link>
                  )}
                  {canDelete && (
                    <button
                      onClick={() => handleDelete(employee)}
                      className="text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {meta && (
          <Pagination
            page={meta.page}
            pageCount={meta.pageCount}
            total={meta.total}
            pageSize={meta.pageSize}
            onPageChange={setPage}
          />
        )}
      </div>
    </div>
  );
}