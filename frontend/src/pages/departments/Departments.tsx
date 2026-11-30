import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '../../api/axiosClient';
import { deleteDepartment, getDepartments } from '../../api/department.api';
import Modal from '../../components/Modal';
import { useAuth } from '../../hooks/useAuth';
import type { Department } from '../../types';
import DepartmentForm from './DepartmentForm';

export default function Departments() {
  const { hasRole } = useAuth();
  const canManage = hasRole('Admin', 'HR'); // add + edit
  const canDelete = hasRole('Admin'); // delete

  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);

  const load = useCallback(async () => {
    try {
      setError('');
      setDepartments(await getDepartments());
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (department: Department) => {
    setEditing(department);
    setModalOpen(true);
  };

  const closeModal = () => setModalOpen(false);

  const handleSaved = async () => {
    setMessage(editing ? 'Department updated' : 'Department created');
    closeModal();
    await load();
  };

  const handleDelete = async (department: Department) => {
    if (!window.confirm(`Delete "${department.name}"? Employees in it will be left without a department.`)) {
      return;
    }
    try {
      await deleteDepartment(department.documentId);
      setMessage('Department deleted');
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-slate-800">Departments</h2>
        {canManage && (
          <button
            onClick={openCreate}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            + Add department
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

      <div className="overflow-x-auto rounded-xl bg-white shadow">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Description</th>
              {(canManage || canDelete) && (
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              )}
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={3} className="px-4 py-6 text-center text-slate-500">
                  Loading...
                </td>
              </tr>
            )}

            {!loading && departments.length === 0 && (
              <tr>
                <td colSpan={3} className="px-4 py-6 text-center text-slate-500">
                  No departments yet.
                </td>
              </tr>
            )}

            {departments.map((department) => (
              <tr key={department.documentId} className="border-b border-slate-100 last:border-0">
                <td className="px-4 py-3 font-medium text-slate-800">{department.name}</td>
                <td className="px-4 py-3 text-slate-600">{department.description || '-'}</td>
                {(canManage || canDelete) && (
                  <td className="px-4 py-3 text-right">
                    {canManage && (
                      <button
                        onClick={() => openEdit(department)}
                        className="mr-3 text-indigo-600 hover:underline"
                      >
                        Edit
                      </button>
                    )}
                    {canDelete && (
                      <button
                        onClick={() => handleDelete(department)}
                        className="text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <Modal title={editing ? 'Edit department' : 'Add department'} onClose={closeModal}>
          <DepartmentForm department={editing} onSaved={handleSaved} onCancel={closeModal} />
        </Modal>
      )}
    </div>
  );
}