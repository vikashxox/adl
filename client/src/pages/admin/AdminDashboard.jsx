import { useState, useEffect } from 'react';
import Card from '../../components/Card';
import { adminAPI } from '../../services/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    adminAPI.stats().then(({ data }) => setStats(data.data)).catch(() => setStats(null));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-800">Admin Dashboard</h1>
      <p className="text-slate-600">Overview of the system.</p>
      {stats ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <p className="text-sm text-slate-600">Beneficiaries</p>
            <p className="text-2xl font-bold text-gov-blue">{stats.users?.beneficiary ?? 0}</p>
          </Card>
          <Card>
            <p className="text-sm text-slate-600">Officers</p>
            <p className="text-2xl font-bold text-gov-blue">{stats.users?.officer ?? 0}</p>
          </Card>
          <Card>
            <p className="text-sm text-slate-600">Active loans</p>
            <p className="text-2xl font-bold text-gov-blue">{stats.loans?.Active ?? 0}</p>
          </Card>
          <Card>
            <p className="text-sm text-slate-600">Submissions</p>
            <p className="text-2xl font-bold text-gov-blue">{stats.submissions?.total ?? 0}</p>
          </Card>
        </div>
      ) : (
        <Card>
          <p className="text-slate-600">Loading stats...</p>
        </Card>
      )}
    </div>
  );
}
