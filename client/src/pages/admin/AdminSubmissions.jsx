import { useState, useEffect } from 'react';
import { submissionsAPI } from '../../services/api';
import Card from '../../components/Card';
import { RiskBadge, StatusBadge } from '../../components/Badges';

export default function AdminSubmissions() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ officerStatus: '', page: 1 });
  const [pagination, setPagination] = useState({});

  useEffect(() => {
    setLoading(true);
    submissionsAPI
      .list(filters)
      .then(({ data }) => {
        setList(data.data || []);
        setPagination(data.pagination || {});
      })
      .catch(() => setList([]))
      .finally(() => setLoading(false));
  }, [filters.officerStatus, filters.page]);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-800">All Submissions</h1>
      <Card>
        <div className="flex flex-wrap gap-3">
          <select
            value={filters.officerStatus}
            onChange={(e) => setFilters((f) => ({ ...f, officerStatus: e.target.value, page: 1 }))}
            className="px-3 py-1.5 border rounded-lg text-sm"
          >
            <option value="">All status</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </Card>
      {loading ? (
        <p className="text-slate-600">Loading...</p>
      ) : list.length === 0 ? (
        <Card><p className="text-slate-600">No submissions.</p></Card>
      ) : (
        <div className="space-y-4">
          {list.map((s) => (
            <Card key={s._id}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-medium">{s.beneficiaryId?.name}</p>
                  <p className="text-sm text-slate-600">{s.loanId?.loanType} – {s.loanId?.assetType}</p>
                  <p className="text-xs text-slate-500">{new Date(s.timestamp).toLocaleString()}</p>
                </div>
                <div className="flex items-center gap-2">
                  <RiskBadge score={s.aiRiskScore} />
                  <StatusBadge status={s.officerStatus} />
                </div>
              </div>
            </Card>
          ))}
          {pagination.total > (pagination.limit || 20) && (
            <div className="flex justify-center gap-2">
              <button
                disabled={pagination.page <= 1}
                onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}
                className="px-3 py-1 border rounded disabled:opacity-50"
              >
                Previous
              </button>
              <span className="py-1 text-sm">Page {pagination.page}</span>
              <button
                disabled={pagination.page * (pagination.limit || 20) >= pagination.total}
                onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
                className="px-3 py-1 border rounded disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
