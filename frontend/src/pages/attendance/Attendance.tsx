import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import MyAttendance from './MyAttendance';
import TeamAttendance from './TeamAttendance';

type Tab = 'mine' | 'team';

export default function Attendance() {
  const { hasRole } = useAuth();
  const canViewTeam = hasRole('Admin', 'HR');
  const [tab, setTab] = useState<Tab>('mine');

  const tabClass = (name: Tab) =>
    `rounded-lg px-4 py-2 text-sm font-medium ${
      tab === name ? 'bg-indigo-600 text-white' : 'bg-white text-slate-700 hover:bg-slate-100'
    }`;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-slate-800">Attendance</h2>
        {canViewTeam && (
          <div className="flex gap-2">
            <button className={tabClass('mine')} onClick={() => setTab('mine')}>
              My attendance
            </button>
            <button className={tabClass('team')} onClick={() => setTab('team')}>
              Team attendance
            </button>
          </div>
        )}
      </div>

      {tab === 'team' && canViewTeam ? <TeamAttendance /> : <MyAttendance />}
    </div>
  );
}