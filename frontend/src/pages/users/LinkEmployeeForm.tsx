import { useEffect, useState } from 'react';
import { getErrorMessage } from '../../api/axiosClient';
import { getUnlinkedEmployees, linkEmployee } from '../../api/userAdmin.api';
import type { ManagedUser, UnlinkedEmployee } from '../../types';

interface LinkEmployeeFormProps {
  user: ManagedUser;
  onSaved: (message: string) => void;
  onCancel: () => void;
}

export default function LinkEmployeeForm({ user, onSaved, onCancel }: LinkEmployeeFormProps) {
  const [employees, setEmployees] = useState<UnlinkedEmployee[]>([]);
  const [selected, setSelected] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getUnlinkedEmployees()
      .then(setEmployees)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const save = async (employeeId: string | null, message: string) => {
    setSaving(true);
    setError('');
    try {
      await linkEmployee(user.id, employeeId);
      onSaved(message);
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">
        Account: <strong>{user.username}</strong> ({user.email})
      </p>

      {error && <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}

      {user.employee && (
        <div className="rounded-lg bg-slate-50 p-3 text-sm">
          Currently linked to{' '}
          <strong>
            {user.employee.firstName} {user.employee.lastName}
          </strong>
          .{' '}
          <button
            onClick={() => save(null, 'Employee unlinked')}
            disabled={saving}
            className="text-red-600 hover:underline disabled:opacity-60"
          >
            Unlink
          </button>
        </div>
      )}

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">
          {user.employee ? 'Link to a different employee' : 'Link to employee'}
        </label>
        <select
          value={selected}
          onChange={(event) => setSelected(event.target.value)}
          disabled={loading}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="">{loading ? 'Loading...' : 'Select employee...'}</option>
          {employees.map((employee) => (
            <option key={employee.documentId} value={employee.documentId}>
              {employee.firstName} {employee.lastName} ({employee.email})
            </option>
          ))}
        </select>
        {!loading && employees.length === 0 && (
          <p className="mt-1 text-xs text-slate-500">
            Every employee already has an account. Add a new employee first.
          </p>
        )}
      </div>

      <div className="flex justify-end gap-2">
        <button
          onClick={onCancel}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
        >
          Cancel
        </button>
        <button
          onClick={() => save(selected, 'Employee linked')}
          disabled={!selected || saving}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Link employee'}
        </button>
      </div>
    </div>
  );
}