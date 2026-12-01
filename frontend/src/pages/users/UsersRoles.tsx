import { useEffect, useState } from 'react';
import { getErrorMessage } from '../../api/axiosClient';
import { changeUserRole, getAssignableRoles, getUsers } from '../../api/userAdmin.api';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import { useAuth } from '../../hooks/useAuth';
import { useDebounce } from '../../hooks/useDebounce';
import type { ManagedUser, Pagination as PaginationMeta, Role } from '../../types';
import LinkEmployeeForm from './LinkEmployeeForm';

const PAGE_SIZE = 10;

export default function UsersRoles() {
  const { user: me } = useAuth();

  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search, 400);

  const [linkTarget, setLinkTarget] = useState<ManagedUser | null>(null);

  useEffect(() => {
    getAssignableRoles()
      .then(setRoles)
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  useEffect(() => {
    let ignore = false;
    setLoading(true);

    getUsers({ page, pageSize: PAGE_SIZE, search: debouncedSearch })
      .then((response) => {
        if (ignore) return;
        setUsers(response.data);
        setMeta(response.meta.pagination);
        setError('');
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
  }, [page, debouncedSearch, reloadKey]);

  const handleRoleChange = async (target: ManagedUser, roleId: number) => {
    const newRole = roles.find((role) => role.id === roleId);
    if (!newRole) return;
    if (!window.confirm(`Change ${target.username}'s role to ${newRole.name}?`)) return;

    try {
      await changeUserRole(target.id, roleId);
      setMessage(`${target.username} is now ${newRole.name}. They will see the change on their next login or refresh.`);
      setReloadKey((key) => key + 1);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleLinked = (text: string) => {
    setLinkTarget(null);
    setMessage(text);
    setReloadKey((key) => key + 1);
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-slate-800">Users & Roles</h2>

      <div className="rounded-xl bg-white p-4 shadow">
        <input
          type="search"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
          placeholder="Search username or email..."
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500 sm:w-80"
        />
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
              <th className="px-4 py-3 font-medium">User</th>
              <th className="px-4 py-3 font-medium">Role</th>
              <th className="px-4 py-3 font-medium">Linked employee</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className={loading ? 'opacity-50' : ''}>
            {!loading && users.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                  No users found.
                </td>
              </tr>
            )}

            {users.map((user) => {
              const isMe = user.id === me?.id;
              return (
                <tr key={user.id} className="border-b border-slate-100 last:border-0">
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800">
                      {user.username} {isMe && <span className="text-xs text-slate-500">(you)</span>}
                    </p>
                    <p className="text-xs text-slate-500">{user.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={user.role?.id ?? ''}
                      disabled={isMe}
                      title={isMe ? 'You cannot change your own role' : undefined}
                      onChange={(event) => handleRoleChange(user, Number(event.target.value))}
                      className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm disabled:bg-slate-100"
                    >
                      {!user.role && <option value="">No role</option>}
                      {roles.map((role) => (
                        <option key={role.id} value={role.id}>
                          {role.name}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    {user.employee ? (
                      <span className="text-slate-800">
                        {user.employee.firstName} {user.employee.lastName}
                      </span>
                    ) : (
                      <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-700">
                        Not linked
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => setLinkTarget(user)}
                      className="text-indigo-600 hover:underline"
                    >
                      {user.employee ? 'Change link' : 'Link employee'}
                    </button>
                  </td>
                </tr>
              );
            })}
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

      {linkTarget && (
        <Modal title="Link account to employee" onClose={() => setLinkTarget(null)}>
          <LinkEmployeeForm
            user={linkTarget}
            onSaved={handleLinked}
            onCancel={() => setLinkTarget(null)}
          />
        </Modal>
      )}
    </div>
  );
}