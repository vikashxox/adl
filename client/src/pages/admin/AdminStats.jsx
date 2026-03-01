import { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import Card from '../../components/Card';
import toast from 'react-hot-toast';

export default function AdminStats() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI
      .stats()
      .then(({ data }) => setStats(data.data))
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, []);

  const handleExport = async () => {
    try {
      const { data } = await adminAPI.exportSubmissions();
      const url = URL.createObjectURL(new Blob([data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'submissions-export.csv';
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Export downloaded');
    } catch (err) {
      toast.error('Export failed');
    }
  };

  if (loading) return <p className="text-slate-600">Loading...</p>;
  if (!stats) return <Card><p className="text-slate-600">Could not load statistics.</p></Card>;

  const sub = stats.submissions || {};
  const loanDist = stats.loanTypeDistribution || {};
  const fraudByType = stats.fraudByLoanType || {};

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-bold text-slate-800">Statistics</h1>
        <button
          onClick={handleExport}
          className="px-3 py-2 bg-gov-blue text-white text-sm rounded-lg hover:bg-gov-dark"
        >
          Export CSV
        </button>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <p className="text-sm text-slate-600">Total submissions</p>
          <p className="text-2xl font-bold text-gov-blue">{sub.total ?? 0}</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-600">Approved</p>
          <p className="text-2xl font-bold text-green-600">{sub.approved ?? 0}</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-600">Rejected</p>
          <p className="text-2xl font-bold text-red-600">{sub.rejected ?? 0}</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-600">Fraud flagged</p>
          <p className="text-2xl font-bold text-amber-600">{sub.fraudFlagged ?? 0}</p>
        </Card>
      </div>
      <Card title="Users by role">
        <ul className="space-y-1 text-sm">
          {Object.entries(stats.users || {}).map(([role, count]) => (
            <li key={role} className="flex justify-between capitalize">
              <span>{role}</span>
              <span className="font-medium">{count}</span>
            </li>
          ))}
        </ul>
      </Card>
      <Card title="Loan type distribution">
        <ul className="space-y-1 text-sm">
          {Object.entries(loanDist).map(([type, count]) => (
            <li key={type} className="flex justify-between">
              <span>{type}</span>
              <span className="font-medium">{count}</span>
            </li>
          ))}
        </ul>
      </Card>
      <Card title="Fraud flagged by loan type">
        <ul className="space-y-1 text-sm">
          {Object.entries(fraudByType).map(([type, count]) => (
            <li key={type} className="flex justify-between">
              <span>{type}</span>
              <span className="font-medium">{count}</span>
            </li>
          ))}
          {Object.keys(fraudByType).length === 0 && <p className="text-slate-500">None</p>}
        </ul>
      </Card>
    </div>
  );
}
