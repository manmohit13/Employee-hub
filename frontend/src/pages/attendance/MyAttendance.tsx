import { useEffect, useState } from 'react';
import { getErrorMessage } from '../../api/axiosClient';
import { checkIn, checkOut, getAttendances, getToday } from '../../api/attendance.api';
import AttendanceBadge from '../../components/AttendanceBadge';
import Pagination from '../../components/Pagination';
import { useAuth } from '../../hooks/useAuth';
import type { Attendance, Pagination as PaginationMeta } from '../../types';
import { formatDate, formatTime, monthRange, todayString, workedDuration } from '../../utils/datetime';

const PAGE_SIZE = 10;

export default function MyAttendance() {
  const { user } = useAuth();
  const employeeId = user?.employee?.documentId ?? '';

  const [now, setNow] = useState(new Date());
  const [today, setToday] = useState<Attendance | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [month, setMonth] = useState(todayString().slice(0, 7));
  const [page, setPage] = useState(1);
  const [records, setRecords] = useState<Attendance[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [loading, setLoading] = useState(true);

  // Live clock
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Today's record (decides which button to show)
  useEffect(() => {
    if (!employeeId) return;
    let ignore = false;

    getToday()
      .then((record) => {
        if (!ignore) setToday(record);
      })
      .catch((err) => {
        if (!ignore) setError(getErrorMessage(err));
      });

    return () => {
      ignore = true;
    };
  }, [employeeId, reloadKey]);

  // History for the selected month
  useEffect(() => {
    if (!employeeId || !month) return;
    let ignore = false;
    setLoading(true);

    const { from, to } = monthRange(month);
    getAttendances({ page, pageSize: PAGE_SIZE, dateFrom: from, dateTo: to, employeeId, status: '' })
      .then((response) => {
        if (ignore) return;
        setRecords(response.data);
        setMeta(response.meta.pagination);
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
  }, [employeeId, month, page, reloadKey]);

  const runAction = async (action: () => Promise<unknown>) => {
    setActionLoading(true);
    setError('');
    try {
      await action();
      setReloadKey((key) => key + 1);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  if (!employeeId) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        Your account is not linked to an employee profile yet, so attendance is not available. Please
        ask HR to link it.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Check in / out card */}
      <div className="flex flex-col items-center gap-3 rounded-xl bg-white p-6 text-center shadow">
        <p className="text-sm text-slate-500">
          {now.toLocaleDateString(undefined, {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        </p>
        <p className="text-4xl font-bold tabular-nums text-slate-800">
          {now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
        </p>

        {!today && (
          <button
            onClick={() => runAction(checkIn)}
            disabled={actionLoading}
            className="rounded-lg bg-green-600 px-8 py-3 font-medium text-white hover:bg-green-700 disabled:opacity-60"
          >
            {actionLoading ? 'Please wait...' : 'Check in'}
          </button>
        )}

        {today && !today.checkOut && (
          <>
            <p className="text-sm text-slate-600">
              Checked in at <strong>{formatTime(today.checkIn)}</strong>{' '}
              <AttendanceBadge status={today.attendanceStatus} />
            </p>
            <button
              onClick={() => runAction(checkOut)}
              disabled={actionLoading}
              className="rounded-lg bg-red-600 px-8 py-3 font-medium text-white hover:bg-red-700 disabled:opacity-60"
            >
              {actionLoading ? 'Please wait...' : 'Check out'}
            </button>
          </>
        )}

        {today?.checkOut && (
          <p className="text-sm text-slate-600">
            Done for today: {formatTime(today.checkIn)} to {formatTime(today.checkOut)} (
            {workedDuration(today.checkIn, today.checkOut)})
          </p>
        )}
      </div>

      {error && <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}

      {/* History */}
      <div className="rounded-xl bg-white shadow">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <h3 className="font-semibold text-slate-800">My history</h3>
          <input
            type="month"
            value={month}
            onChange={(event) => {
              setMonth(event.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Check in</th>
                <th className="px-4 py-3 font-medium">Check out</th>
                <th className="px-4 py-3 font-medium">Hours</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className={loading ? 'opacity-50' : ''}>
              {!loading && records.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                    No records for this month.
                  </td>
                </tr>
              )}
              {records.map((record) => (
                <tr key={record.documentId} className="border-t border-slate-100">
                  <td className="px-4 py-3 text-slate-800">{formatDate(record.date)}</td>
                  <td className="px-4 py-3">{formatTime(record.checkIn)}</td>
                  <td className="px-4 py-3">{formatTime(record.checkOut)}</td>
                  <td className="px-4 py-3">{workedDuration(record.checkIn, record.checkOut)}</td>
                  <td className="px-4 py-3">
                    <AttendanceBadge status={record.attendanceStatus} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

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